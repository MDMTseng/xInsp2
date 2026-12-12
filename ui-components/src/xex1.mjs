// xex1.mjs — the expose plugin's XEX1 frame decoder, VERBATIM, as an ES module.
//
// The region between the XEX1-DECODER markers is a byte-for-byte copy of the
// decoder shipped in toolbox/expose/ui/index.html (the one test/xex1-golden.mjs
// proves against protocol/fixtures/binary). Copied, not re-implemented, so
// ui-components decodes expose frames exactly like the expose webUI does.
// test/xi-step-map.dom.mjs fails if the copies drift (re-copy the region from
// index.html to fix) and test/xex1-golden.mjs runs the v3 goldens through it.
// Consumer: <xi-step-map> (the "xi.steps" channel). ws-client.mjs stays
// protocol-generic; decoding an application frame is the consumer's job.
/* eslint-disable */
  // <XEX1-DECODER>
  function MsgpackReader(bytes, off) {
    this.b = bytes;
    this.o = off || 0;
    this.dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }
  MsgpackReader.prototype.u8  = function () { return this.b[this.o++]; };
  MsgpackReader.prototype.u16 = function () { const v = this.dv.getUint16(this.o, false); this.o += 2; return v; };
  MsgpackReader.prototype.u32 = function () { const v = this.dv.getUint32(this.o, false); this.o += 4; return v; };
  MsgpackReader.prototype.u64 = function () {
    const hi = this.dv.getUint32(this.o, false), lo = this.dv.getUint32(this.o + 4, false);
    this.o += 8; return hi * 4294967296 + lo;   // safe for our small seq values
  };
  MsgpackReader.prototype.str = function (n) {
    const s = new TextDecoder().decode(this.b.subarray(this.o, this.o + n)); this.o += n; return s;
  };
  MsgpackReader.prototype.bin = function (n) {
    const v = this.b.subarray(this.o, this.o + n); this.o += n; return v;   // Uint8Array view
  };
  MsgpackReader.prototype.i8  = function () { const v = this.dv.getInt8(this.o); this.o += 1; return v; };
  MsgpackReader.prototype.i16 = function () { const v = this.dv.getInt16(this.o, false); this.o += 2; return v; };
  MsgpackReader.prototype.i32 = function () { const v = this.dv.getInt32(this.o, false); this.o += 4; return v; };
  MsgpackReader.prototype.i64 = function () {
    const hi = this.dv.getInt32(this.o, false), lo = this.dv.getUint32(this.o + 4, false);
    this.o += 8; return hi * 4294967296 + lo;   // exact for our |v| < 2^53 (seq/dims)
  };
  MsgpackReader.prototype.f32 = function () { const v = this.dv.getFloat32(this.o, false); this.o += 4; return v; };
  MsgpackReader.prototype.f64 = function () { const v = this.dv.getFloat64(this.o, false); this.o += 8; return v; };
  MsgpackReader.prototype.arr = function (n) { const a = new Array(n); for (let i = 0; i < n; i++) a[i] = this.read(); return a; };
  MsgpackReader.prototype.map = function (n) { const m = {}; for (let i = 0; i < n; i++) { const k = this.read(); m[k] = this.read(); } return m; };
  MsgpackReader.prototype.read = function () {
    const c = this.u8();
    if (c <= 0x7f) return c;                              // positive fixint
    if (c >= 0xe0) return c - 0x100;                      // negative fixint
    if (c >= 0x80 && c <= 0x8f) return this.map(c & 0x0f); // fixmap
    if (c >= 0x90 && c <= 0x9f) return this.arr(c & 0x0f); // fixarray
    if (c >= 0xa0 && c <= 0xbf) return this.str(c & 0x1f); // fixstr
    switch (c) {
      case 0xc0: return null;
      case 0xc2: return false;
      case 0xc3: return true;
      case 0xc4: return this.bin(this.u8());
      case 0xc5: return this.bin(this.u16());
      case 0xc6: return this.bin(this.u32());
      case 0xca: return this.f32();
      case 0xcb: return this.f64();              // canonical float64 (pack plane)
      case 0xcc: return this.u8();
      case 0xcd: return this.u16();
      case 0xce: return this.u32();
      case 0xcf: return this.u64();
      case 0xd0: return this.i8();
      case 0xd1: return this.i16();
      case 0xd2: return this.i32();
      case 0xd3: return this.i64();              // canonical int64 (pack plane)
      case 0xd9: return this.str(this.u8());
      case 0xda: return this.str(this.u16());
      case 0xdb: return this.str(this.u32());
      case 0xdc: return this.arr(this.u16());
      case 0xdd: return this.arr(this.u32());
      case 0xde: return this.map(this.u16());   // map16 — a frame with >15 top-level keys
      case 0xdf: return this.map(this.u32());   // map32
      default: throw new Error("unsupported msgpack byte 0x" + c.toString(16));
    }
  };

  // Normalize an XEX1-v3 canonical frame dump { v:3, channel, seq, frame:{...} }
  // into the same shape the UI renders. v3 (the finalized dump) carries every
  // entry as a [tag, value] pair — tag is the pack-plane XI_PACK_TAG_* — so an
  // entry's type is identified by ITS TAG, never by shape: tag 8 (BLOB, spec 30)
  // -> blobs[] (+ images[] for xi/image blobs, rasterized lossless); every other
  // tag -> values (a bin entry surfaces as a Uint8Array value). The retired
  // IMAGE(4)/TENSOR(7) tags are permanent gaps.
  //
  // A BLOB value is EITHER the entire self-describing buffer verbatim (a
  // Uint8Array — record_save/disk + the non-preview WS path) OR, on expose's
  // WS-SEND path for an xi/image blob, a map { preview:{w,h,c,enc:"jpeg",q,
  // data:<jpeg bin>} } — a full-resolution compressed substitution (never
  // persisted), the same nested preview map the old IMAGE path emitted.
  const XEX1_TAG_BLOB = 8;

  // Validate + split a self-describing blob buffer (spec 30) into { t, desc,
  // descBytes, payload }. Throws on a bad head — the fail-loud discipline the
  // C++ blob_head_validate seam enforces at ingress.
  function parseBlobBuffer(buf) {
    if (!(buf instanceof Uint8Array) || buf.length < 8) throw new Error("blob too short");
    // magic 'XBD1' (bytes X,B,D,1)
    if (buf[0] !== 0x58 || buf[1] !== 0x42 || buf[2] !== 0x44 || buf[3] !== 0x31) throw new Error("bad blob magic");
    const descLen = (buf[4] | (buf[5] << 8) | (buf[6] << 16) | (buf[7] << 24)) >>> 0;  // u32 LE
    if (8 + descLen > buf.length) throw new Error("blob desc_len overrun");
    const payloadOff = (8 + descLen + 63) & ~63;                                       // align_up(8+desc_len, 64)
    if (payloadOff > buf.length) throw new Error("blob payload_off out of range");
    const descBytes = buf.subarray(8, 8 + descLen);
    const desc = new MsgpackReader(descBytes, 0).read();
    if (!desc || typeof desc !== "object") throw new Error("blob descriptor is not a map");
    return { t: desc.t, desc, descBytes, payload: buf.subarray(payloadOff) };
  }

  function normalizeXEX1v3(body) {
    const frame = (body && body.frame) || {};
    const values = {}, images = [], blobs = [];
    for (const k in frame) {
      const e = frame[k];
      if (!Array.isArray(e) || e.length !== 2) continue;   // not a [tag, value] pair
      const tag = e[0], v = e[1];
      if (tag !== XEX1_TAG_BLOB) { values[k] = v; continue; }
      if (v instanceof Uint8Array) {
        // Verbatim buffer (disk / non-preview wire).
        let b;
        try { b = parseBlobBuffer(v); } catch (err) { console.warn("XEX1 bad blob", k, err); continue; }
        blobs.push({ key: k, t: b.t, descBytes: b.descBytes, payload: b.payload, desc: b.desc });
        if (b.t === "xi/image" && b.desc)
          images.push({ key: k, t: "xi/image", w: b.desc.w, h: b.desc.h, c: b.desc.c,
                        dt: b.desc.dt, pixels: b.payload });
      } else if (v && typeof v === "object" && v.preview && typeof v.preview === "object") {
        // WS-SEND preview arm: { preview:{w,h,c,enc,q,data} } — the same nested
        // preview map the old IMAGE path emitted (behavior-equivalent).
        const pv = v.preview;
        const im = { key: k, w: pv.w, h: pv.h, c: pv.c };
        if (pv.data instanceof Uint8Array)
          im.preview = { w: pv.w, h: pv.h, c: pv.c, enc: pv.enc, q: pv.q, data: pv.data };
        images.push(im);
        blobs.push({ key: k });
      } else {
        values[k] = v;
      }
    }
    return { v: 3, channel: body.channel, seq: body.seq, values, images, blobs, frame };
  }

  // Decode an XEX1 frame. v1 -> the raw map { v:1, channel, seq, json,
  // images:[{key,jpeg}] }; v3 -> the normalized canonical dump (values+images).
  // null on bad magic / unreadable body.
  function decodeXEX1(bytes) {
    if (!bytes || bytes.length < 5) return null;
    if (bytes[0] !== 0x58 || bytes[1] !== 0x45 || bytes[2] !== 0x58 || bytes[3] !== 0x31) return null; // 'XEX1'
    let body;
    try { body = new MsgpackReader(bytes, 4).read(); }
    catch (e) { console.warn("XEX1 decode failed", e); return null; }
    if (body && body.v === 3) return normalizeXEX1v3(body);
    return body;
  }

  function b64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function bytesToB64(u8) {
    let s = "";
    const CH = 0x8000;
    for (let i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH));
    return btoa(s);
  }

  // Restore the non-finite sentinels the producer emits as JSON strings
  // ("NaN" / "Infinity" / "-Infinity") back to real numbers, recursively.
  function restoreNonFinite(v) {
    if (typeof v === "string") {
      if (v === "NaN") return NaN;
      if (v === "Infinity") return Infinity;
      if (v === "-Infinity") return -Infinity;
      return v;
    }
    if (Array.isArray(v)) return v.map(restoreNonFinite);
    if (v && typeof v === "object") { const o = {}; for (const k in v) o[k] = restoreNonFinite(v[k]); return o; }
    return v;
  }
  // </XEX1-DECODER>

export { decodeXEX1, restoreNonFinite };
