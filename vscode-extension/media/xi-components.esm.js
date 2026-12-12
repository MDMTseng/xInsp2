var ka = Object.defineProperty;
var ds = (t) => {
  throw TypeError(t);
};
var Ca = (t, e, n) => e in t ? ka(t, e, { enumerable: !0, configurable: !0, writable: !0, value: n }) : t[e] = n;
var J = (t, e, n) => Ca(t, typeof e != "symbol" ? e + "" : e, n), dr = (t, e, n) => e.has(t) || ds("Cannot " + n);
var b = (t, e, n) => (dr(t, e, "read from private field"), n ? n.call(t) : e.get(t)), B = (t, e, n) => e.has(t) ? ds("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, n), L = (t, e, n, r) => (dr(t, e, "write to private field"), r ? r.call(t, n) : e.set(t, n), n), F = (t, e, n) => (dr(t, e, "access private method"), n);
var Ys;
typeof window < "u" && ((Ys = window.__svelte ?? (window.__svelte = {})).v ?? (Ys.v = /* @__PURE__ */ new Set())).add("5");
const $a = 1, Ta = 2, Js = 4, Sa = 8, Na = 16, Aa = 1, Ma = 4, Ia = 8, Oa = 16, La = 1, Da = 2, Zs = "[", Hr = "[!", hs = "[?", zr = "]", rn = {}, re = Symbol("uninitialized"), Ra = "http://www.w3.org/1999/xhtml", Qs = !1;
var Fr = Array.isArray, Pa = Array.prototype.indexOf, Xn = Array.prototype.includes, ar = Array.from, Yn = Object.keys, Gn = Object.defineProperty, Dt = Object.getOwnPropertyDescriptor, Ba = Object.getOwnPropertyDescriptors, Ha = Object.prototype, za = Array.prototype, ei = Object.getPrototypeOf, ps = Object.isExtensible;
const Fa = () => {
};
function ja(t) {
  for (var e = 0; e < t.length; e++)
    t[e]();
}
function ti() {
  var t, e, n = new Promise((r, s) => {
    t = r, e = s;
  });
  return { promise: n, resolve: t, reject: e };
}
const ce = 2, sn = 4, or = 8, ni = 1 << 24, Ve = 16, Ge = 32, mt = 64, xr = 128, Pe = 512, se = 1024, ie = 2048, nt = 4096, me = 8192, Ne = 16384, jt = 32768, _r = 1 << 25, an = 65536, Kn = 1 << 17, qa = 1 << 18, qt = 1 << 19, Ua = 1 << 20, Qe = 1 << 25, zt = 65536, Jn = 1 << 21, Gt = 1 << 22, kt = 1 << 23, Rt = Symbol("$state"), ri = Symbol("legacy props"), Wa = Symbol(""), zn = Symbol("attributes"), yr = Symbol("class"), wr = Symbol("style"), vn = Symbol("text"), si = Symbol("form reset"), lr = new class extends Error {
  constructor() {
    super(...arguments);
    J(this, "name", "StaleReactionError");
    J(this, "message", "The reaction that called `getAbortSignal()` was re-run or destroyed");
  }
}();
var Gs;
const ii = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!((Gs = globalThis.document) != null && Gs.contentType) && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
), jr = 3, Mn = 8;
function Va() {
  throw new Error("https://svelte.dev/e/async_derived_orphan");
}
function Xa(t, e, n) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function Ya(t) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function Ga() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function Ka(t) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function Ja() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function Za() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function Qa(t) {
  throw new Error("https://svelte.dev/e/props_invalid_value");
}
function eo() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function to() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function no() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function ro() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
function so() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function cr(t) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function io() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function ao() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let j = !1;
function Xe(t) {
  j = t;
}
let G;
function Ae(t) {
  if (t === null)
    throw cr(), rn;
  return G = t;
}
function In() {
  return Ae(/* @__PURE__ */ xt(G));
}
function D(t) {
  if (j) {
    if (/* @__PURE__ */ xt(G) !== null)
      throw cr(), rn;
    G = t;
  }
}
function oo(t = 1) {
  if (j) {
    for (var e = t, n = G; e--; )
      n = /** @type {TemplateNode} */
      /* @__PURE__ */ xt(n);
    G = n;
  }
}
function Zn(t = !0) {
  for (var e = 0, n = G; ; ) {
    if (n.nodeType === Mn) {
      var r = (
        /** @type {Comment} */
        n.data
      );
      if (r === zr) {
        if (e === 0) return n;
        e -= 1;
      } else (r === Zs || r === Hr || // "[1", "[2", etc. for if blocks
      r[0] === "[" && !isNaN(Number(r.slice(1)))) && (e += 1);
    }
    var s = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ xt(n)
    );
    t && n.remove(), n = s;
  }
}
function ai(t) {
  if (!t || t.nodeType !== Mn)
    throw cr(), rn;
  return (
    /** @type {Comment} */
    t.data
  );
}
function oi(t) {
  return t === this.v;
}
function lo(t, e) {
  return t != t ? e == e : t !== e || t !== null && typeof t == "object" || typeof t == "function";
}
function li(t) {
  return !lo(t, this.v);
}
let co = !1, ge = null;
function on(t) {
  ge = t;
}
function ae(t, e = !1, n) {
  ge = {
    p: ge,
    i: !1,
    c: null,
    e: null,
    s: t,
    x: null,
    r: (
      /** @type {Effect} */
      H
    ),
    l: null
  };
}
function oe(t) {
  var e = (
    /** @type {ComponentContext} */
    ge
  ), n = e.e;
  if (n !== null) {
    e.e = null;
    for (var r of n)
      Di(r);
  }
  return t !== void 0 && (e.x = t), e.i = !0, ge = e.p, t ?? /** @type {T} */
  {};
}
function ci() {
  return !0;
}
let $t = [];
function ui() {
  var t = $t;
  $t = [], ja(t);
}
function vt(t) {
  if ($t.length === 0 && !yn) {
    var e = $t;
    queueMicrotask(() => {
      e === $t && ui();
    });
  }
  $t.push(t);
}
function uo() {
  for (; $t.length > 0; )
    ui();
}
function fi(t) {
  var e = H;
  if (e === null)
    return z.f |= kt, t;
  if ((e.f & jt) === 0 && (e.f & sn) === 0)
    throw t;
  Et(t, e);
}
function Et(t, e) {
  if (!(e !== null && (e.f & Ne) !== 0)) {
    for (; e !== null; ) {
      if ((e.f & xr) !== 0) {
        if ((e.f & jt) === 0)
          throw t;
        try {
          e.b.error(t);
          return;
        } catch (n) {
          t = n;
        }
      }
      e = e.parent;
    }
    throw t;
  }
}
const fo = -7169;
function Q(t, e) {
  t.f = t.f & fo | e;
}
function qr(t) {
  (t.f & Pe) !== 0 || t.deps === null ? Q(t, se) : Q(t, nt);
}
function di(t) {
  if (t !== null)
    for (const e of t)
      (e.f & ce) === 0 || (e.f & zt) === 0 || (e.f ^= zt, di(
        /** @type {Derived} */
        e.deps
      ));
}
function hi(t, e, n) {
  (t.f & ie) !== 0 ? e.add(t) : (t.f & nt) !== 0 && n.add(t), di(t.deps), Q(t, se);
}
let Pn = !1;
function ho(t) {
  var e = Pn;
  try {
    return Pn = !1, [t(), Pn];
  } finally {
    Pn = e;
  }
}
function po(t) {
  let e = 0, n = Ft(0), r;
  return () => {
    Gr() && (I(n), Jr(() => (e === 0 && (r = ts(() => t(() => wn(n)))), e += 1, () => {
      vt(() => {
        e -= 1, e === 0 && (r == null || r(), r = void 0, wn(n));
      });
    })));
  };
}
var vo = an | qt;
function mo(t, e, n, r) {
  new go(t, e, n, r);
}
var Ce, Cn, Oe, At, _e, Le, pe, $e, lt, Mt, yt, Kt, $n, Tn, ct, rr, K, pi, vi, mi, Er, Fn, jn, kr, Cr;
class go {
  /**
   * @param {TemplateNode} node
   * @param {BoundaryProps} props
   * @param {((anchor: Node) => void)} children
   * @param {((error: unknown) => unknown) | undefined} [transform_error]
   */
  constructor(e, n, r, s) {
    B(this, K);
    /** @type {Boundary | null} */
    J(this, "parent");
    J(this, "is_pending", !1);
    /**
     * API-level transformError transform function. Transforms errors before they reach the `failed` snippet.
     * Inherited from parent boundary, or defaults to identity.
     * @type {(error: unknown) => unknown}
     */
    J(this, "transform_error");
    /** @type {TemplateNode} */
    B(this, Ce);
    /** @type {TemplateNode | null} */
    B(this, Cn, j ? G : null);
    /** @type {BoundaryProps} */
    B(this, Oe);
    /** @type {((anchor: Node) => void)} */
    B(this, At);
    /** @type {Effect} */
    B(this, _e);
    /** @type {Effect | null} */
    B(this, Le, null);
    /** @type {Effect | null} */
    B(this, pe, null);
    /** @type {Effect | null} */
    B(this, $e, null);
    /** @type {DocumentFragment | null} */
    B(this, lt, null);
    B(this, Mt, 0);
    B(this, yt, 0);
    B(this, Kt, !1);
    /** @type {Set<Effect>} */
    B(this, $n, /* @__PURE__ */ new Set());
    /** @type {Set<Effect>} */
    B(this, Tn, /* @__PURE__ */ new Set());
    /**
     * A source containing the number of pending async deriveds/expressions.
     * Only created if `$effect.pending()` is used inside the boundary,
     * otherwise updating the source results in needless `Batch.ensure()`
     * calls followed by no-op flushes
     * @type {Source<number> | null}
     */
    B(this, ct, null);
    B(this, rr, po(() => (L(this, ct, Ft(b(this, Mt))), () => {
      L(this, ct, null);
    })));
    var i;
    L(this, Ce, e), L(this, Oe, n), L(this, At, (a) => {
      var l = (
        /** @type {Effect} */
        H
      );
      l.b = this, l.f |= xr, r(a);
    }), this.parent = /** @type {Effect} */
    H.b, this.transform_error = s ?? ((i = this.parent) == null ? void 0 : i.transform_error) ?? ((a) => a), L(this, _e, Zr(() => {
      if (j) {
        const a = (
          /** @type {Comment} */
          b(this, Cn)
        );
        In();
        const l = a.data === Hr;
        if (a.data.startsWith(hs)) {
          const c = JSON.parse(a.data.slice(hs.length));
          F(this, K, vi).call(this, c);
        } else l ? F(this, K, mi).call(this) : F(this, K, pi).call(this);
      } else
        F(this, K, Er).call(this);
    }, vo)), j && L(this, Ce, G);
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(e) {
    hi(e, b(this, $n), b(this, Tn));
  }
  /**
   * Returns `false` if the effect exists inside a boundary whose pending snippet is shown
   * @returns {boolean}
   */
  is_rendered() {
    return !this.is_pending && (!this.parent || this.parent.is_rendered());
  }
  has_pending_snippet() {
    return !!b(this, Oe).pending;
  }
  /**
   * Update the source that powers `$effect.pending()` inside this boundary,
   * and controls when the current `pending` snippet (if any) is removed.
   * Do not call from inside the class
   * @param {1 | -1} d
   * @param {Batch} batch
   */
  update_pending_count(e, n) {
    F(this, K, kr).call(this, e, n), L(this, Mt, b(this, Mt) + e), !(!b(this, ct) || b(this, Kt)) && (L(this, Kt, !0), vt(() => {
      L(this, Kt, !1), b(this, ct) && ln(b(this, ct), b(this, Mt));
    }));
  }
  get_effect_pending() {
    return b(this, rr).call(this), I(
      /** @type {Source<number>} */
      b(this, ct)
    );
  }
  /** @param {unknown} error */
  error(e) {
    if (!b(this, Oe).onerror && !b(this, Oe).failed)
      throw e;
    R != null && R.is_fork ? (b(this, Le) && R.skip_effect(b(this, Le)), b(this, pe) && R.skip_effect(b(this, pe)), b(this, $e) && R.skip_effect(b(this, $e)), R.oncommit(() => {
      F(this, K, Cr).call(this, e);
    })) : F(this, K, Cr).call(this, e);
  }
}
Ce = new WeakMap(), Cn = new WeakMap(), Oe = new WeakMap(), At = new WeakMap(), _e = new WeakMap(), Le = new WeakMap(), pe = new WeakMap(), $e = new WeakMap(), lt = new WeakMap(), Mt = new WeakMap(), yt = new WeakMap(), Kt = new WeakMap(), $n = new WeakMap(), Tn = new WeakMap(), ct = new WeakMap(), rr = new WeakMap(), K = new WeakSet(), pi = function() {
  try {
    L(this, Le, Re(() => b(this, At).call(this, b(this, Ce))));
  } catch (e) {
    this.error(e);
  }
}, /**
 * @param {unknown} error The deserialized error from the server's hydration comment
 */
vi = function(e) {
  const n = b(this, Oe).failed;
  n && L(this, $e, Re(() => {
    n(
      b(this, Ce),
      () => e,
      () => () => {
      }
    );
  }));
}, mi = function() {
  const e = b(this, Oe).pending;
  e && (this.is_pending = !0, L(this, pe, Re(() => e(b(this, Ce)))), vt(() => {
    var n = L(this, lt, document.createDocumentFragment()), r = et();
    n.append(r), L(this, Le, F(this, K, jn).call(this, () => Re(() => b(this, At).call(this, r)))), b(this, yt) === 0 && (b(this, Ce).before(n), L(this, lt, null), Bt(
      /** @type {Effect} */
      b(this, pe),
      () => {
        L(this, pe, null);
      }
    ), F(this, K, Fn).call(
      this,
      /** @type {Batch} */
      R
    ));
  }));
}, Er = function() {
  try {
    if (this.is_pending = this.has_pending_snippet(), L(this, yt, 0), L(this, Mt, 0), L(this, Le, Re(() => {
      b(this, At).call(this, b(this, Ce));
    })), b(this, yt) > 0) {
      var e = L(this, lt, document.createDocumentFragment());
      es(b(this, Le), e);
      const n = (
        /** @type {(anchor: Node) => void} */
        b(this, Oe).pending
      );
      L(this, pe, Re(() => n(b(this, Ce))));
    } else
      F(this, K, Fn).call(
        this,
        /** @type {Batch} */
        R
      );
  } catch (n) {
    this.error(n);
  }
}, /**
 * @param {Batch} batch
 */
Fn = function(e) {
  this.is_pending = !1, e.transfer_effects(b(this, $n), b(this, Tn));
}, /**
 * @template T
 * @param {() => T} fn
 */
jn = function(e) {
  var n = H, r = z, s = ge;
  Be(b(this, _e)), Ee(b(this, _e)), on(b(this, _e).ctx);
  try {
    return Ct.ensure(), e();
  } catch (i) {
    return fi(i), null;
  } finally {
    Be(n), Ee(r), on(s);
  }
}, /**
 * Updates the pending count associated with the currently visible pending snippet,
 * if any, such that we can replace the snippet with content once work is done
 * @param {1 | -1} d
 * @param {Batch} batch
 */
kr = function(e, n) {
  var r;
  if (!this.has_pending_snippet()) {
    this.parent && F(r = this.parent, K, kr).call(r, e, n);
    return;
  }
  L(this, yt, b(this, yt) + e), b(this, yt) === 0 && (F(this, K, Fn).call(this, n), b(this, pe) && Bt(b(this, pe), () => {
    L(this, pe, null);
  }), b(this, lt) && (b(this, Ce).before(b(this, lt)), L(this, lt, null)));
}, /**
 * @param {unknown} error
 */
Cr = function(e) {
  b(this, Le) && (be(b(this, Le)), L(this, Le, null)), b(this, pe) && (be(b(this, pe)), L(this, pe, null)), b(this, $e) && (be(b(this, $e)), L(this, $e, null)), j && (Ae(
    /** @type {TemplateNode} */
    b(this, Cn)
  ), oo(), Ae(Zn()));
  var n = b(this, Oe).onerror;
  let r = b(this, Oe).failed;
  var s = !1, i = !1;
  const a = () => {
    if (s) {
      ao();
      return;
    }
    s = !0, i && ro(), b(this, $e) !== null && Bt(b(this, $e), () => {
      L(this, $e, null);
    }), F(this, K, jn).call(this, () => {
      F(this, K, Er).call(this);
    });
  }, l = (o) => {
    try {
      i = !0, n == null || n(o, a), i = !1;
    } catch (c) {
      Et(c, b(this, _e) && b(this, _e).parent);
    }
    r && L(this, $e, F(this, K, jn).call(this, () => {
      try {
        return Re(() => {
          var c = (
            /** @type {Effect} */
            H
          );
          c.b = this, c.f |= xr, r(
            b(this, Ce),
            () => o,
            () => a
          );
        });
      } catch (c) {
        return Et(
          c,
          /** @type {Effect} */
          b(this, _e).parent
        ), null;
      }
    }));
  };
  vt(() => {
    var o;
    try {
      o = this.transform_error(e);
    } catch (c) {
      Et(c, b(this, _e) && b(this, _e).parent);
      return;
    }
    o !== null && typeof o == "object" && typeof /** @type {any} */
    o.then == "function" ? o.then(
      l,
      /** @param {unknown} e */
      (c) => Et(c, b(this, _e) && b(this, _e).parent)
    ) : l(o);
  });
};
function bo(t, e, n, r) {
  const s = En;
  var i = t.filter((x) => !x.settled), a = e.map(s);
  if (n.length === 0 && i.length === 0) {
    r(a);
    return;
  }
  var l = (
    /** @type {Effect} */
    H
  ), o = xo(), c = i.length === 1 ? i[0].promise : i.length > 1 ? Promise.all(i.map((x) => x.promise)) : null;
  function u(x) {
    if ((l.f & Ne) === 0) {
      o();
      try {
        r([...a, ...x]);
      } catch (_) {
        Et(_, l);
      }
      Qn();
    }
  }
  var h = gi();
  if (n.length === 0) {
    c.then(() => u([])).finally(h);
    return;
  }
  function d() {
    Promise.all(n.map((x) => /* @__PURE__ */ _o(x))).then(u).catch((x) => Et(x, l)).finally(h);
  }
  c ? c.then(() => {
    o(), d(), Qn();
  }) : d();
}
function xo() {
  var t = (
    /** @type {Effect} */
    H
  ), e = z, n = ge, r = (
    /** @type {Batch} */
    R
  );
  return function(i = !0) {
    Be(t), Ee(e), on(n), i && (t.f & Ne) === 0 && (r == null || r.activate(), r == null || r.apply());
  };
}
function Qn(t = !0) {
  Be(null), Ee(null), on(null), t && (R == null || R.deactivate());
}
function gi() {
  var t = (
    /** @type {Effect} */
    H
  ), e = t.b, n = (
    /** @type {Batch} */
    R
  ), r = !!(e != null && e.is_rendered());
  return e == null || e.update_pending_count(1, n), n.increment(r, t), () => {
    e == null || e.update_pending_count(-1, n), n.decrement(r, t);
  };
}
// @__NO_SIDE_EFFECTS__
function En(t) {
  var e = ce | ie;
  return H !== null && (H.f |= qt), {
    ctx: ge,
    deps: null,
    effects: null,
    equals: oi,
    f: e,
    fn: t,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      re
    ),
    wv: 0,
    parent: H,
    ac: null
  };
}
const mn = Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function _o(t, e, n) {
  let r = (
    /** @type {Effect | null} */
    H
  );
  r === null && Va();
  var s = (
    /** @type {Promise<V>} */
    /** @type {unknown} */
    void 0
  ), i = Ft(
    /** @type {V} */
    re
  ), a = !z, l = /* @__PURE__ */ new Set();
  return Oo(() => {
    var x, _;
    var o = (
      /** @type {Effect} */
      H
    ), c = ti();
    s = c.promise;
    try {
      Promise.resolve(t()).then(c.resolve, (m) => {
        m !== lr && c.reject(m);
      }).finally(Qn);
    } catch (m) {
      c.reject(m), Qn();
    }
    var u = (
      /** @type {Batch} */
      R
    );
    if (a) {
      if ((o.f & jt) !== 0)
        var h = gi();
      if (
        // boundary can be null if the async derived is inside an $effect.root not connected to the component render tree
        (x = r.b) != null && x.is_rendered()
      )
        (_ = u.async_deriveds.get(o)) == null || _.reject(mn);
      else
        for (const m of l.values())
          m.reject(mn);
      l.add(c), u.async_deriveds.set(o, c);
    }
    const d = (m, f = void 0) => {
      h == null || h(), l.delete(c), f !== mn && (u.activate(), f ? (i.f |= kt, ln(i, f)) : ((i.f & kt) !== 0 && (i.f ^= kt), ln(i, m)), u.deactivate());
    };
    c.promise.then(d, (m) => d(null, m || "unknown"));
  }), Kr(() => {
    for (const o of l)
      o.reject(mn);
  }), new Promise((o) => {
    function c(u) {
      function h() {
        u === s ? o(i) : c(s);
      }
      u.then(h, h);
    }
    c(s);
  });
}
// @__NO_SIDE_EFFECTS__
function Tt(t) {
  const e = /* @__PURE__ */ En(t);
  return Fi(e), e;
}
// @__NO_SIDE_EFFECTS__
function bi(t) {
  const e = /* @__PURE__ */ En(t);
  return e.equals = li, e;
}
function yo(t) {
  var e = t.effects;
  if (e !== null) {
    t.effects = null;
    for (var n = 0; n < e.length; n += 1)
      be(
        /** @type {Effect} */
        e[n]
      );
  }
}
function Ur(t) {
  var e, n = H, r = t.parent;
  if (!gt && r !== null && t.v !== re && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (r.f & (Ne | me)) !== 0)
    return so(), t.v;
  Be(r);
  try {
    t.f &= ~zt, yo(t), e = Wi(t);
  } finally {
    Be(n);
  }
  return e;
}
function xi(t) {
  var e = Ur(t);
  if (!t.equals(e) && (t.wv = qi(), (!(R != null && R.is_fork) || t.deps === null) && (R !== null ? (R.capture(t, e, !0), _n == null || _n.capture(t, e, !0)) : t.v = e, t.deps === null))) {
    Q(t, se);
    return;
  }
  gt || (le !== null ? (Gr() || R != null && R.is_fork) && le.set(t, e) : qr(t));
}
function wo(t) {
  var e, n;
  if (t.effects !== null)
    for (const r of t.effects)
      (r.teardown || r.ac) && ((e = r.teardown) == null || e.call(r), (n = r.ac) == null || n.abort(lr), r.fn !== null && (r.teardown = Fa), r.ac = null, kn(r, 0), Qr(r));
}
function _i(t) {
  if (t.effects !== null)
    for (const e of t.effects)
      e.teardown && e.fn !== null && un(e);
}
let hr = null, Wt = null, R = null, _n = null, le = null, $r = null, yn = !1, pr = !1, Yt = null, qn = null;
var vs = 0;
let Eo = 1;
var Jt, wt, It, Zt, Qt, en, ut, tn, ye, Sn, ft, Ue, Je, nn, Ot, X, Tr, gn, Sr, yi, wi, Xt, ko, bn;
const sr = class sr {
  constructor() {
    B(this, X);
    J(this, "id", Eo++);
    /** True as soon as `#process` was called */
    B(this, Jt, !1);
    J(this, "linked", !0);
    /** @type {Batch | null} */
    B(this, wt, null);
    /** @type {Batch | null} */
    B(this, It, null);
    /** @type {Map<Effect, ReturnType<typeof deferred<any>>>} */
    J(this, "async_deriveds", /* @__PURE__ */ new Map());
    /**
     * The current values of any signals that are updated in this batch.
     * Tuple format: [value, is_derived] (note: is_derived is false for deriveds, too, if they were overridden via assignment)
     * They keys of this map are identical to `this.#previous`
     * @type {Map<Value, [any, boolean]>}
     */
    J(this, "current", /* @__PURE__ */ new Map());
    /**
     * The values of any signals (sources and deriveds) that are updated in this batch _before_ those updates took place.
     * They keys of this map are identical to `this.#current`
     * @type {Map<Value, any>}
     */
    J(this, "previous", /* @__PURE__ */ new Map());
    /**
     * When the batch is committed (and the DOM is updated), we need to remove old branches
     * and append new ones by calling the functions added inside (if/each/key/etc) blocks
     * @type {Set<(batch: Batch) => void>}
     */
    B(this, Zt, /* @__PURE__ */ new Set());
    /**
     * If a fork is discarded, we need to destroy any effects that are no longer needed
     * @type {Set<(batch: Batch) => void>}
     */
    B(this, Qt, /* @__PURE__ */ new Set());
    /**
     * The number of async effects that are currently in flight
     */
    B(this, en, 0);
    /**
     * Async effects that are currently in flight, _not_ inside a pending boundary
     * @type {Map<Effect, number>}
     */
    B(this, ut, /* @__PURE__ */ new Map());
    /**
     * A deferred that resolves when the batch is committed, used with `settled()`
     * TODO replace with Promise.withResolvers once supported widely enough
     * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
     */
    B(this, tn, null);
    /**
     * The root effects that need to be flushed
     * @type {Effect[]}
     */
    B(this, ye, []);
    /**
     * Effects created while this batch was active.
     * @type {Effect[]}
     */
    B(this, Sn, []);
    /**
     * Deferred effects (which run after async work has completed) that are DIRTY
     * @type {Set<Effect>}
     */
    B(this, ft, /* @__PURE__ */ new Set());
    /**
     * Deferred effects that are MAYBE_DIRTY
     * @type {Set<Effect>}
     */
    B(this, Ue, /* @__PURE__ */ new Set());
    /**
     * A map of branches that still exist, but will be destroyed when this batch
     * is committed — we skip over these during `process`.
     * The value contains child effects that were dirty/maybe_dirty before being reset,
     * so they can be rescheduled if the branch survives.
     * @type {Map<Effect, { d: Effect[], m: Effect[] }>}
     */
    B(this, Je, /* @__PURE__ */ new Map());
    /**
     * Inverse of #skipped_branches which we need to tell prior batches to unskip them when committing
     * @type {Set<Effect>}
     */
    B(this, nn, /* @__PURE__ */ new Set());
    J(this, "is_fork", !1);
    B(this, Ot, !1);
    Wt === null ? hr = Wt = this : (L(Wt, It, this), L(this, wt, Wt)), Wt = this;
  }
  /**
   * Add an effect to the #skipped_branches map and reset its children
   * @param {Effect} effect
   */
  skip_effect(e) {
    b(this, Je).has(e) || b(this, Je).set(e, { d: [], m: [] }), b(this, nn).delete(e);
  }
  /**
   * Remove an effect from the #skipped_branches map and reschedule
   * any tracked dirty/maybe_dirty child effects
   * @param {Effect} effect
   * @param {(e: Effect) => void} callback
   */
  unskip_effect(e, n = (r) => this.schedule(r)) {
    var r = b(this, Je).get(e);
    if (r) {
      b(this, Je).delete(e);
      for (var s of r.d)
        Q(s, ie), n(s);
      for (s of r.m)
        Q(s, nt), n(s);
    }
    b(this, nn).add(e);
  }
  /**
   * Associate a change to a given source with the current
   * batch, noting its previous and current values
   * @param {Value} source
   * @param {any} value
   * @param {boolean} [is_derived]
   */
  capture(e, n, r = !1) {
    e.v !== re && !this.previous.has(e) && this.previous.set(e, e.v), (e.f & kt) === 0 && (this.current.set(e, [n, r]), le == null || le.set(e, n)), this.is_fork || (e.v = n);
  }
  activate() {
    R = this;
  }
  deactivate() {
    R = null, le = null;
  }
  flush() {
    try {
      pr = !0, R = this, F(this, X, gn).call(this);
    } finally {
      vs = 0, $r = null, Yt = null, qn = null, pr = !1, R = null, le = null, Pt.clear();
    }
  }
  discard() {
    var e;
    for (const n of b(this, Qt)) n(this);
    b(this, Qt).clear();
    for (const n of this.async_deriveds.values())
      n.reject(mn);
    F(this, X, bn).call(this), (e = b(this, tn)) == null || e.resolve();
  }
  /**
   * @param {Effect} effect
   */
  register_created_effect(e) {
    b(this, Sn).push(e);
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  increment(e, n) {
    if (L(this, en, b(this, en) + 1), e) {
      let r = b(this, ut).get(n) ?? 0;
      b(this, ut).set(n, r + 1);
    }
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  decrement(e, n) {
    if (L(this, en, b(this, en) - 1), e) {
      let r = b(this, ut).get(n) ?? 0;
      r === 1 ? b(this, ut).delete(n) : b(this, ut).set(n, r - 1);
    }
    b(this, Ot) || (L(this, Ot, !0), vt(() => {
      L(this, Ot, !1), this.linked && this.flush();
    }));
  }
  /**
   * @param {Set<Effect>} dirty_effects
   * @param {Set<Effect>} maybe_dirty_effects
   */
  transfer_effects(e, n) {
    for (const r of e)
      b(this, ft).add(r);
    for (const r of n)
      b(this, Ue).add(r);
    e.clear(), n.clear();
  }
  /** @param {(batch: Batch) => void} fn */
  oncommit(e) {
    b(this, Zt).add(e);
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(e) {
    b(this, Qt).add(e);
  }
  settled() {
    return (b(this, tn) ?? L(this, tn, ti())).promise;
  }
  static ensure() {
    if (R === null) {
      const e = R = new sr();
      !pr && !yn && vt(() => {
        b(e, Jt) || e.flush();
      });
    }
    return R;
  }
  apply() {
    {
      le = null;
      return;
    }
  }
  /**
   *
   * @param {Effect} effect
   */
  schedule(e) {
    var s;
    if ($r = e, (s = e.b) != null && s.is_pending && (e.f & (sn | or | ni)) !== 0 && (e.f & jt) === 0) {
      e.b.defer_effect(e);
      return;
    }
    for (var n = e; n.parent !== null; ) {
      n = n.parent;
      var r = n.f;
      if (Yt !== null && n === H && (z === null || (z.f & ce) === 0))
        return;
      if ((r & (mt | Ge)) !== 0) {
        if ((r & se) === 0)
          return;
        n.f ^= se;
      }
    }
    b(this, ye).push(n);
  }
};
Jt = new WeakMap(), wt = new WeakMap(), It = new WeakMap(), Zt = new WeakMap(), Qt = new WeakMap(), en = new WeakMap(), ut = new WeakMap(), tn = new WeakMap(), ye = new WeakMap(), Sn = new WeakMap(), ft = new WeakMap(), Ue = new WeakMap(), Je = new WeakMap(), nn = new WeakMap(), Ot = new WeakMap(), X = new WeakSet(), Tr = function() {
  if (this.is_fork) return !0;
  for (const r of b(this, ut).keys()) {
    for (var e = r, n = !1; e.parent !== null; ) {
      if (b(this, Je).has(e)) {
        n = !0;
        break;
      }
      e = e.parent;
    }
    if (!n)
      return !0;
  }
  return !1;
}, gn = function() {
  var o, c, u, h;
  L(this, Jt, !0), vs++ > 1e3 && (F(this, X, bn).call(this), Co());
  for (const d of b(this, ft))
    b(this, Ue).delete(d), Q(d, ie), this.schedule(d);
  for (const d of b(this, Ue))
    Q(d, nt), this.schedule(d);
  const e = b(this, ye);
  L(this, ye, []), this.apply();
  var n = Yt = [], r = [], s = qn = [];
  for (const d of e)
    try {
      F(this, X, Sr).call(this, d, n, r);
    } catch (x) {
      throw Ci(d), F(this, X, Tr).call(this) || this.discard(), x;
    }
  if (R = null, s.length > 0) {
    var i = sr.ensure();
    for (const d of s)
      i.schedule(d);
  }
  if (Yt = null, qn = null, F(this, X, Tr).call(this)) {
    F(this, X, Xt).call(this, r), F(this, X, Xt).call(this, n);
    for (const [d, x] of b(this, Je))
      ki(d, x);
    s.length > 0 && /** @type {unknown} */
    F(o = R, X, gn).call(o);
    return;
  }
  const a = F(this, X, yi).call(this);
  if (a) {
    F(this, X, Xt).call(this, r), F(this, X, Xt).call(this, n), F(c = a, X, wi).call(c, this);
    return;
  }
  b(this, ft).clear(), b(this, Ue).clear();
  for (const d of b(this, Zt)) d(this);
  b(this, Zt).clear(), _n = this, ms(r), ms(n), _n = null, (u = b(this, tn)) == null || u.resolve();
  var l = (
    /** @type {Batch | null} */
    /** @type {unknown} */
    R
  );
  if (b(this, en) === 0 && (b(this, ye).length === 0 || l !== null) && F(this, X, bn).call(this), b(this, ye).length > 0)
    if (l !== null) {
      const d = l;
      b(d, ye).push(...b(this, ye).filter((x) => !b(d, ye).includes(x)));
    } else
      l = this;
  l !== null && F(h = l, X, gn).call(h);
}, /**
 * Traverse the effect tree, executing effects or stashing
 * them for later execution as appropriate
 * @param {Effect} root
 * @param {Effect[]} effects
 * @param {Effect[]} render_effects
 */
Sr = function(e, n, r) {
  e.f ^= se;
  for (var s = e.first; s !== null; ) {
    var i = s.f, a = (i & (Ge | mt)) !== 0, l = a && (i & se) !== 0, o = l || (i & me) !== 0 || b(this, Je).has(s);
    if (!o && s.fn !== null) {
      a ? s.f ^= se : (i & sn) !== 0 ? n.push(s) : On(s) && ((i & Ve) !== 0 && b(this, Ue).add(s), un(s));
      var c = s.first;
      if (c !== null) {
        s = c;
        continue;
      }
    }
    for (; s !== null; ) {
      var u = s.next;
      if (u !== null) {
        s = u;
        break;
      }
      s = s.parent;
    }
  }
}, yi = function() {
  for (var e = b(this, wt); e !== null; ) {
    if (!e.is_fork) {
      for (const [n, [, r]] of this.current)
        if (e.current.has(n) && !r)
          return e;
    }
    e = b(e, wt);
  }
  return null;
}, /**
 * @param {Batch} batch
 */
wi = function(e) {
  var r;
  for (const [s, i] of e.current)
    !this.previous.has(s) && e.previous.has(s) && this.previous.set(s, e.previous.get(s)), this.current.set(s, i);
  for (const [s, i] of e.async_deriveds) {
    const a = this.async_deriveds.get(s);
    a && i.promise.then(a.resolve).catch(a.reject);
  }
  e.async_deriveds.clear(), this.transfer_effects(b(e, ft), b(e, Ue));
  const n = (s) => {
    var i = s.reactions;
    if (i !== null)
      for (const o of i) {
        var a = o.f;
        if ((a & ce) !== 0)
          n(
            /** @type {Derived} */
            o
          );
        else {
          var l = (
            /** @type {Effect} */
            o
          );
          a & (Gt | Ve) && !this.async_deriveds.has(l) && (b(this, Ue).delete(l), Q(l, ie), this.schedule(l));
        }
      }
  };
  for (const s of this.current.keys())
    n(s);
  this.oncommit(() => e.discard()), F(r = e, X, bn).call(r), R = this, F(this, X, gn).call(this);
}, /**
 * @param {Effect[]} effects
 */
Xt = function(e) {
  for (var n = 0; n < e.length; n += 1)
    hi(e[n], b(this, ft), b(this, Ue));
}, ko = function() {
  var h;
  for (let d = hr; d !== null; d = b(d, It)) {
    var e = d.id < this.id, n = [];
    for (const [x, [_, m]] of this.current) {
      if (d.current.has(x)) {
        var r = (
          /** @type {[any, boolean]} */
          d.current.get(x)[0]
        );
        if (e && _ !== r)
          d.current.set(x, [_, m]);
        else
          continue;
      }
      n.push(x);
    }
    if (e)
      for (const [x, _] of this.async_deriveds) {
        const m = d.async_deriveds.get(x);
        m && _.promise.then(m.resolve).catch(m.reject);
      }
    var s = [...d.current.keys()].filter(
      (x) => !/** @type {[any, boolean]} */
      d.current.get(x)[1]
    );
    if (!(!b(d, Jt) || s.length === 0)) {
      var i = s.filter((x) => !this.current.has(x));
      if (i.length === 0)
        e && d.discard();
      else if (n.length > 0) {
        if (e)
          for (const x of b(this, nn))
            d.unskip_effect(x, (_) => {
              var m;
              (_.f & (Ve | Gt)) !== 0 ? d.schedule(_) : F(m = d, X, Xt).call(m, [_]);
            });
        d.activate();
        var a = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Map();
        for (var o of n)
          Ei(o, i, a, l);
        l = /* @__PURE__ */ new Map();
        var c = [...d.current].filter(([x, _]) => {
          const m = this.current.get(x);
          return m ? m[0] !== _[0] || m[1] !== _[1] : !0;
        }).map(([x]) => x);
        if (c.length > 0)
          for (const x of b(this, Sn))
            (x.f & (Ne | me | Kn)) === 0 && Wr(x, c, l) && ((x.f & (Gt | Ve)) !== 0 ? (Q(x, ie), d.schedule(x)) : b(d, ft).add(x));
        if (b(d, ye).length > 0 && !b(d, Ot)) {
          d.apply();
          for (var u of b(d, ye))
            F(h = d, X, Sr).call(h, u, [], []);
          L(d, ye, []);
        }
        d.deactivate();
      }
    }
  }
}, bn = function() {
  if (this.linked) {
    var e = b(this, wt), n = b(this, It);
    e === null ? hr = n : L(e, It, n), n === null ? Wt = e : L(n, wt, e), this.linked = !1;
  }
};
let Ct = sr;
function A(t) {
  var e = yn;
  yn = !0;
  try {
    for (var n; ; ) {
      if (uo(), R === null)
        return (
          /** @type {T} */
          n
        );
      R.flush();
    }
  } finally {
    yn = e;
  }
}
function Co() {
  try {
    Ja();
  } catch (t) {
    Et(t, $r);
  }
}
let je = null;
function ms(t) {
  var e = t.length;
  if (e !== 0) {
    for (var n = 0; n < e; ) {
      var r = t[n++];
      if ((r.f & (Ne | me)) === 0 && On(r) && (je = /* @__PURE__ */ new Set(), un(r), r.deps === null && r.first === null && r.nodes === null && r.teardown === null && r.ac === null && Bi(r), (je == null ? void 0 : je.size) > 0)) {
        Pt.clear();
        for (const s of je) {
          if ((s.f & (Ne | me)) !== 0) continue;
          const i = [s];
          let a = s.parent;
          for (; a !== null; )
            je.has(a) && (je.delete(a), i.push(a)), a = a.parent;
          for (let l = i.length - 1; l >= 0; l--) {
            const o = i[l];
            (o.f & (Ne | me)) === 0 && un(o);
          }
        }
        je.clear();
      }
    }
    je = null;
  }
}
function Ei(t, e, n, r) {
  if (!n.has(t) && (n.add(t), t.reactions !== null))
    for (const s of t.reactions) {
      const i = s.f;
      (i & ce) !== 0 ? Ei(
        /** @type {Derived} */
        s,
        e,
        n,
        r
      ) : (i & (Gt | Ve)) !== 0 && (i & ie) === 0 && Wr(s, e, r) && (Q(s, ie), Vr(
        /** @type {Effect} */
        s
      ));
    }
}
function Wr(t, e, n) {
  const r = n.get(t);
  if (r !== void 0) return r;
  if (t.deps !== null)
    for (const s of t.deps) {
      if (Xn.call(e, s))
        return !0;
      if ((s.f & ce) !== 0 && Wr(
        /** @type {Derived} */
        s,
        e,
        n
      ))
        return n.set(
          /** @type {Derived} */
          s,
          !0
        ), !0;
    }
  return n.set(t, !1), !1;
}
function Vr(t) {
  R.schedule(t);
}
function ki(t, e) {
  if (!((t.f & Ge) !== 0 && (t.f & se) !== 0)) {
    (t.f & ie) !== 0 ? e.d.push(t) : (t.f & nt) !== 0 && e.m.push(t), Q(t, se);
    for (var n = t.first; n !== null; )
      ki(n, e), n = n.next;
  }
}
function Ci(t) {
  Q(t, se);
  for (var e = t.first; e !== null; )
    Ci(e), e = e.next;
}
let er = /* @__PURE__ */ new Set();
const Pt = /* @__PURE__ */ new Map();
let $i = !1;
function Ft(t, e) {
  var n = {
    f: 0,
    // TODO ideally we could skip this altogether, but it causes type errors
    v: t,
    reactions: null,
    equals: oi,
    rv: 0,
    wv: 0
  };
  return n;
}
// @__NO_SIDE_EFFECTS__
function qe(t, e) {
  const n = Ft(t);
  return Fi(n), n;
}
// @__NO_SIDE_EFFECTS__
function Ti(t, e = !1, n = !0) {
  const r = Ft(t);
  return e || (r.equals = li), r;
}
function Se(t, e, n = !1) {
  z !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!Ye || (z.f & Kn) !== 0) && ci() && (z.f & (ce | Ve | Gt | Kn)) !== 0 && (tt === null || !tt.has(t)) && no();
  let r = n ? ht(e) : e;
  return ln(t, r, qn);
}
function ln(t, e, n = null) {
  if (!t.equals(e)) {
    Pt.set(t, gt ? e : t.v);
    var r = Ct.ensure();
    if (r.capture(t, e), (t.f & ce) !== 0) {
      const s = (
        /** @type {Derived} */
        t
      );
      (t.f & ie) !== 0 && Ur(s), le === null && qr(s);
    }
    t.wv = qi(), Si(t, ie, n), H !== null && (H.f & se) !== 0 && (H.f & (Ge | mt)) === 0 && (Ie === null ? Ro([t]) : Ie.push(t)), !r.is_fork && er.size > 0 && !$i && $o();
  }
  return e;
}
function $o() {
  $i = !1;
  for (const t of er) {
    (t.f & se) !== 0 && Q(t, nt);
    let e;
    try {
      e = On(t);
    } catch {
      e = !0;
    }
    e && un(t);
  }
  er.clear();
}
function wn(t) {
  Se(t, t.v + 1);
}
function Si(t, e, n) {
  var r = t.reactions;
  if (r !== null)
    for (var s = r.length, i = 0; i < s; i++) {
      var a = r[i], l = a.f, o = (l & ie) === 0;
      if (o && Q(a, e), (l & Kn) !== 0)
        er.add(
          /** @type {Effect} */
          a
        );
      else if ((l & ce) !== 0) {
        var c = (
          /** @type {Derived} */
          a
        );
        le == null || le.delete(c), (l & zt) === 0 && (l & Pe && (H === null || (H.f & Jn) === 0) && (a.f |= zt), Si(c, nt, n));
      } else if (o) {
        var u = (
          /** @type {Effect} */
          a
        );
        (l & Ve) !== 0 && je !== null && je.add(u), n !== null ? n.push(u) : Vr(u);
      }
    }
}
function ht(t) {
  if (typeof t != "object" || t === null || Rt in t)
    return t;
  const e = ei(t);
  if (e !== Ha && e !== za)
    return t;
  var n = /* @__PURE__ */ new Map(), r = Fr(t), s = /* @__PURE__ */ qe(0), i = Ht, a = (l) => {
    if (Ht === i)
      return l();
    var o = z, c = Ht;
    Ee(null), ys(i);
    var u = l();
    return Ee(o), ys(c), u;
  };
  return r && n.set("length", /* @__PURE__ */ qe(
    /** @type {any[]} */
    t.length
  )), new Proxy(
    /** @type {any} */
    t,
    {
      defineProperty(l, o, c) {
        (!("value" in c) || c.configurable === !1 || c.enumerable === !1 || c.writable === !1) && eo();
        var u = n.get(o);
        return u === void 0 ? a(() => {
          var h = /* @__PURE__ */ qe(c.value);
          return n.set(o, h), h;
        }) : Se(u, c.value, !0), !0;
      },
      deleteProperty(l, o) {
        var c = n.get(o);
        if (c === void 0) {
          if (o in l) {
            const u = a(() => /* @__PURE__ */ qe(re));
            n.set(o, u), wn(s);
          }
        } else
          Se(c, re), wn(s);
        return !0;
      },
      get(l, o, c) {
        var x;
        if (o === Rt)
          return t;
        var u = n.get(o), h = o in l;
        if (u === void 0 && (!h || (x = Dt(l, o)) != null && x.writable) && (u = a(() => {
          var _ = ht(h ? l[o] : re), m = /* @__PURE__ */ qe(_);
          return m;
        }), n.set(o, u)), u !== void 0) {
          var d = I(u);
          return d === re ? void 0 : d;
        }
        return Reflect.get(l, o, c);
      },
      getOwnPropertyDescriptor(l, o) {
        var c = Reflect.getOwnPropertyDescriptor(l, o);
        if (c && "value" in c) {
          var u = n.get(o);
          u && (c.value = I(u));
        } else if (c === void 0) {
          var h = n.get(o), d = h == null ? void 0 : h.v;
          if (h !== void 0 && d !== re)
            return {
              enumerable: !0,
              configurable: !0,
              value: d,
              writable: !0
            };
        }
        return c;
      },
      has(l, o) {
        var d;
        if (o === Rt)
          return !0;
        var c = n.get(o), u = c !== void 0 && c.v !== re || Reflect.has(l, o);
        if (c !== void 0 || H !== null && (!u || (d = Dt(l, o)) != null && d.writable)) {
          c === void 0 && (c = a(() => {
            var x = u ? ht(l[o]) : re, _ = /* @__PURE__ */ qe(x);
            return _;
          }), n.set(o, c));
          var h = I(c);
          if (h === re)
            return !1;
        }
        return u;
      },
      set(l, o, c, u) {
        var v;
        var h = n.get(o), d = o in l;
        if (r && o === "length")
          for (var x = c; x < /** @type {Source<number>} */
          h.v; x += 1) {
            var _ = n.get(x + "");
            _ !== void 0 ? Se(_, re) : x in l && (_ = a(() => /* @__PURE__ */ qe(re)), n.set(x + "", _));
          }
        if (h === void 0)
          (!d || (v = Dt(l, o)) != null && v.writable) && (h = a(() => /* @__PURE__ */ qe(void 0)), Se(h, ht(c)), n.set(o, h));
        else {
          d = h.v !== re;
          var m = a(() => ht(c));
          Se(h, m);
        }
        var f = Reflect.getOwnPropertyDescriptor(l, o);
        if (f != null && f.set && f.set.call(u, c), !d) {
          if (r && typeof o == "string") {
            var g = (
              /** @type {Source<number>} */
              n.get("length")
            ), p = Number(o);
            Number.isInteger(p) && p >= g.v && Se(g, p + 1);
          }
          wn(s);
        }
        return !0;
      },
      ownKeys(l) {
        I(s);
        var o = Reflect.ownKeys(l).filter((h) => {
          var d = n.get(h);
          return d === void 0 || d.v !== re;
        });
        for (var [c, u] of n)
          u.v !== re && !(c in l) && o.push(c);
        return o;
      },
      setPrototypeOf() {
        to();
      }
    }
  );
}
function gs(t) {
  try {
    if (t !== null && typeof t == "object" && Rt in t)
      return t[Rt];
  } catch {
  }
  return t;
}
function To(t, e) {
  return Object.is(gs(t), gs(e));
}
var bs, Ni, Ai, Mi;
function Nr() {
  if (bs === void 0) {
    bs = window, Ni = /Firefox/.test(navigator.userAgent);
    var t = Element.prototype, e = Node.prototype, n = Text.prototype;
    Ai = Dt(e, "firstChild").get, Mi = Dt(e, "nextSibling").get, ps(t) && (t[yr] = void 0, t[zn] = null, t[wr] = void 0, t.__e = void 0), ps(n) && (n[vn] = void 0);
  }
}
function et(t = "") {
  return document.createTextNode(t);
}
// @__NO_SIDE_EFFECTS__
function cn(t) {
  return (
    /** @type {TemplateNode | null} */
    Ai.call(t)
  );
}
// @__NO_SIDE_EFFECTS__
function xt(t) {
  return (
    /** @type {TemplateNode | null} */
    Mi.call(t)
  );
}
function P(t, e) {
  if (!j)
    return /* @__PURE__ */ cn(t);
  var n = /* @__PURE__ */ cn(G);
  if (n === null)
    n = G.appendChild(et());
  else if (e && n.nodeType !== jr) {
    var r = et();
    return n == null || n.before(r), Ae(r), r;
  }
  return e && Li(
    /** @type {Text} */
    n
  ), Ae(n), n;
}
function U(t, e = 1, n = !1) {
  let r = j ? G : t;
  for (var s; e--; )
    s = r, r = /** @type {TemplateNode} */
    /* @__PURE__ */ xt(r);
  if (!j)
    return r;
  if (n) {
    if ((r == null ? void 0 : r.nodeType) !== jr) {
      var i = et();
      return r === null ? s == null || s.after(i) : r.before(i), Ae(i), i;
    }
    Li(
      /** @type {Text} */
      r
    );
  }
  return Ae(r), r;
}
function Ii(t) {
  t.textContent = "";
}
function Oi() {
  return !1;
}
function Xr(t, e, n) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    n ? document.createElement(t, { is: n }) : document.createElement(t)
  );
}
function Li(t) {
  if (
    /** @type {string} */
    t.nodeValue.length < 65536
  )
    return;
  let e = t.nextSibling;
  for (; e !== null && e.nodeType === jr; )
    e.remove(), t.nodeValue += /** @type {string} */
    e.nodeValue, e = t.nextSibling;
}
let xs = !1;
function So() {
  xs || (xs = !0, document.addEventListener(
    "reset",
    (t) => {
      Promise.resolve().then(() => {
        var e;
        if (!t.defaultPrevented)
          for (
            const n of
            /**@type {HTMLFormElement} */
            t.target.elements
          )
            (e = n[si]) == null || e.call(n);
      });
    },
    // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
    { capture: !0 }
  ));
}
function Yr(t) {
  var e = z, n = H;
  Ee(null), Be(null);
  try {
    return t();
  } finally {
    Ee(e), Be(n);
  }
}
function No(t) {
  H === null && (z === null && Ka(), Ga()), gt && Ya();
}
function Ao(t, e) {
  var n = e.last;
  n === null ? e.last = e.first = t : (n.next = t, t.prev = n, e.last = t);
}
function st(t, e) {
  var n = H;
  n !== null && (n.f & me) !== 0 && (t |= me);
  var r = {
    ctx: ge,
    deps: null,
    nodes: null,
    f: t | ie | Pe,
    first: null,
    fn: e,
    last: null,
    next: null,
    parent: n,
    b: n && n.b,
    prev: null,
    teardown: null,
    wv: 0,
    ac: null
  };
  R == null || R.register_created_effect(r);
  var s = r;
  if ((t & sn) !== 0)
    Yt !== null ? Yt.push(r) : Ct.ensure().schedule(r);
  else if (e !== null) {
    try {
      un(r);
    } catch (a) {
      throw be(r), a;
    }
    s.deps === null && s.teardown === null && s.nodes === null && s.first === s.last && // either `null`, or a singular child
    (s.f & qt) === 0 && (s = s.first, (t & Ve) !== 0 && (t & an) !== 0 && s !== null && (s.f |= an));
  }
  if (s !== null && (s.parent = n, n !== null && Ao(s, n), z !== null && (z.f & ce) !== 0 && (t & mt) === 0)) {
    var i = (
      /** @type {Derived} */
      z
    );
    (i.effects ?? (i.effects = [])).push(s);
  }
  return r;
}
function Gr() {
  return z !== null && !Ye;
}
function Kr(t) {
  const e = st(or, null);
  return Q(e, se), e.teardown = t, e;
}
function ur(t) {
  No();
  var e = (
    /** @type {Effect} */
    H.f
  ), n = !z && (e & Ge) !== 0 && ge !== null && !ge.i;
  if (n) {
    var r = (
      /** @type {ComponentContext} */
      ge
    );
    (r.e ?? (r.e = [])).push(t);
  } else
    return Di(t);
}
function Di(t) {
  return st(sn | Ua, t);
}
function Mo(t) {
  Ct.ensure();
  const e = st(mt | qt, t);
  return () => {
    be(e);
  };
}
function Io(t) {
  Ct.ensure();
  const e = st(mt | qt, t);
  return (n = {}) => new Promise((r) => {
    n.outro ? Bt(e, () => {
      be(e), r(void 0);
    }) : (be(e), r(void 0));
  });
}
function Ri(t) {
  return st(sn, t);
}
function Oo(t) {
  return st(Gt | qt, t);
}
function Jr(t, e = 0) {
  return st(or | e, t);
}
function W(t, e = [], n = [], r = []) {
  bo(r, e, n, (s) => {
    st(or, () => {
      t(...s.map(I));
    });
  });
}
function Zr(t, e = 0) {
  var n = st(Ve | e, t);
  return n;
}
function Re(t) {
  return st(Ge | qt, t);
}
function Pi(t) {
  var e = t.teardown;
  if (e !== null) {
    const n = gt, r = z;
    _s(!0), Ee(null);
    try {
      e.call(null);
    } finally {
      _s(n), Ee(r);
    }
  }
}
function Qr(t, e = !1) {
  var n = t.first;
  for (t.first = t.last = null; n !== null; ) {
    const s = n.ac;
    s !== null && Yr(() => {
      s.abort(lr);
    });
    var r = n.next;
    (n.f & mt) !== 0 ? n.parent = null : be(n, e), n = r;
  }
}
function Lo(t) {
  for (var e = t.first; e !== null; ) {
    var n = e.next;
    (e.f & Ge) === 0 && be(e), e = n;
  }
}
function be(t, e = !0) {
  var n = !1;
  (e || (t.f & qa) !== 0) && t.nodes !== null && t.nodes.end !== null && (Do(
    t.nodes.start,
    /** @type {TemplateNode} */
    t.nodes.end
  ), n = !0), t.f |= _r, Qr(t, e && !n), kn(t, 0);
  var r = t.nodes && t.nodes.t;
  if (r !== null)
    for (const i of r)
      i.stop();
  Pi(t), t.f ^= _r, t.f |= Ne;
  var s = t.parent;
  s !== null && s.first !== null && Bi(t), t.next = t.prev = t.teardown = t.ctx = t.deps = t.fn = t.nodes = t.ac = t.b = null;
}
function Do(t, e) {
  for (; t !== null; ) {
    var n = t === e ? null : /* @__PURE__ */ xt(t);
    t.remove(), t = n;
  }
}
function Bi(t) {
  var e = t.parent, n = t.prev, r = t.next;
  n !== null && (n.next = r), r !== null && (r.prev = n), e !== null && (e.first === t && (e.first = r), e.last === t && (e.last = n));
}
function Bt(t, e, n = !0) {
  var r = [];
  Hi(t, r, !0);
  var s = () => {
    n && be(t), e && e();
  }, i = r.length;
  if (i > 0) {
    var a = () => --i || s();
    for (var l of r)
      l.out(a);
  } else
    s();
}
function Hi(t, e, n) {
  if ((t.f & me) === 0) {
    t.f ^= me;
    var r = t.nodes && t.nodes.t;
    if (r !== null)
      for (const l of r)
        (l.is_global || n) && e.push(l);
    for (var s = t.first; s !== null; ) {
      var i = s.next;
      if ((s.f & mt) === 0) {
        var a = (s.f & an) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (s.f & Ge) !== 0 && (t.f & Ve) !== 0;
        Hi(s, e, a ? n : !1);
      }
      s = i;
    }
  }
}
function tr(t) {
  zi(t, !0);
}
function zi(t, e) {
  if ((t.f & me) !== 0) {
    t.f ^= me, (t.f & se) === 0 && (Q(t, ie), Ct.ensure().schedule(t));
    for (var n = t.first; n !== null; ) {
      var r = n.next, s = (n.f & an) !== 0 || (n.f & Ge) !== 0;
      zi(n, s ? e : !1), n = r;
    }
    var i = t.nodes && t.nodes.t;
    if (i !== null)
      for (const a of i)
        (a.is_global || e) && a.in();
  }
}
function es(t, e) {
  if (t.nodes)
    for (var n = t.nodes.start, r = t.nodes.end; n !== null; ) {
      var s = n === r ? null : /* @__PURE__ */ xt(n);
      e.append(n), n = s;
    }
}
let Un = !1, gt = !1;
function _s(t) {
  gt = t;
}
let z = null, Ye = !1;
function Ee(t) {
  z = t;
}
let H = null;
function Be(t) {
  H = t;
}
let tt = null;
function Fi(t) {
  z !== null && (tt ?? (tt = /* @__PURE__ */ new Set())).add(t);
}
let we = null, ke = 0, Ie = null;
function Ro(t) {
  Ie = t;
}
let ji = 1, St = 0, Ht = St;
function ys(t) {
  Ht = t;
}
function qi() {
  return ++ji;
}
function On(t) {
  var e = t.f;
  if ((e & ie) !== 0)
    return !0;
  if (e & ce && (t.f &= ~zt), (e & nt) !== 0) {
    for (var n = (
      /** @type {Value[]} */
      t.deps
    ), r = n.length, s = 0; s < r; s++) {
      var i = n[s];
      if (On(
        /** @type {Derived} */
        i
      ) && xi(
        /** @type {Derived} */
        i
      ), i.wv > t.wv)
        return !0;
    }
    (e & Pe) !== 0 && // During time traveling we don't want to reset the status so that
    // traversal of the graph in the other batches still happens
    le === null && Q(t, se);
  }
  return !1;
}
function Ui(t, e, n = !0) {
  var r = t.reactions;
  if (r !== null && !(tt !== null && tt.has(t)))
    for (var s = 0; s < r.length; s++) {
      var i = r[s];
      (i.f & ce) !== 0 ? Ui(
        /** @type {Derived} */
        i,
        e,
        !1
      ) : e === i && (n ? Q(i, ie) : (i.f & se) !== 0 && Q(i, nt), Vr(
        /** @type {Effect} */
        i
      ));
    }
}
function Wi(t) {
  var m;
  var e = we, n = ke, r = Ie, s = z, i = tt, a = ge, l = Ye, o = Ht, c = t.f;
  we = /** @type {null | Value[]} */
  null, ke = 0, Ie = null, z = (c & (Ge | mt)) === 0 ? t : null, tt = null, on(t.ctx), Ye = !1, Ht = ++St, t.ac !== null && (Yr(() => {
    t.ac.abort(lr);
  }), t.ac = null);
  try {
    t.f |= Jn;
    var u = (
      /** @type {Function} */
      t.fn
    ), h = u();
    t.f |= jt;
    var d = t.deps, x = R == null ? void 0 : R.is_fork;
    if (we !== null) {
      var _;
      if (x || kn(t, ke), d !== null && ke > 0)
        for (d.length = ke + we.length, _ = 0; _ < we.length; _++)
          d[ke + _] = we[_];
      else
        t.deps = d = we;
      if (Gr() && (t.f & Pe) !== 0)
        for (_ = ke; _ < d.length; _++)
          ((m = d[_]).reactions ?? (m.reactions = [])).push(t);
    } else !x && d !== null && ke < d.length && (kn(t, ke), d.length = ke);
    if (ci() && Ie !== null && !Ye && d !== null && (t.f & (ce | nt | ie)) === 0)
      for (_ = 0; _ < /** @type {Source[]} */
      Ie.length; _++)
        Ui(
          Ie[_],
          /** @type {Effect} */
          t
        );
    if (s !== null && s !== t) {
      if (St++, s.deps !== null)
        for (let f = 0; f < n; f += 1)
          s.deps[f].rv = St;
      if (e !== null)
        for (const f of e)
          f.rv = St;
      Ie !== null && (r === null ? r = Ie : r.push(.../** @type {Source[]} */
      Ie));
    }
    return (t.f & kt) !== 0 && (t.f ^= kt), h;
  } catch (f) {
    return fi(f);
  } finally {
    t.f ^= Jn, we = e, ke = n, Ie = r, z = s, tt = i, on(a), Ye = l, Ht = o;
  }
}
function Po(t, e) {
  let n = e.reactions;
  if (n !== null) {
    var r = Pa.call(n, t);
    if (r !== -1) {
      var s = n.length - 1;
      s === 0 ? n = e.reactions = null : (n[r] = n[s], n.pop());
    }
  }
  if (n === null && (e.f & ce) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (we === null || !Xn.call(we, e))) {
    var i = (
      /** @type {Derived} */
      e
    );
    (i.f & Pe) !== 0 && (i.f ^= Pe, i.f &= ~zt), i.v !== re && qr(i), wo(i), kn(i, 0);
  }
}
function kn(t, e) {
  var n = t.deps;
  if (n !== null)
    for (var r = e; r < n.length; r++)
      Po(t, n[r]);
}
function un(t) {
  var e = t.f;
  if ((e & Ne) === 0) {
    Q(t, se);
    var n = H, r = Un;
    H = t, Un = !0;
    try {
      (e & (Ve | ni)) !== 0 ? Lo(t) : Qr(t), Pi(t);
      var s = Wi(t);
      t.teardown = typeof s == "function" ? s : null, t.wv = ji;
      var i;
      Qs && co && (t.f & ie) !== 0 && t.deps;
    } finally {
      Un = r, H = n;
    }
  }
}
function I(t) {
  var e = t.f, n = (e & ce) !== 0;
  if (z !== null && !Ye) {
    var r = H !== null && (H.f & Ne) !== 0;
    if (!r && (tt === null || !tt.has(t))) {
      var s = z.deps;
      if ((z.f & Jn) !== 0)
        t.rv < St && (t.rv = St, we === null && s !== null && s[ke] === t ? ke++ : we === null ? we = [t] : we.push(t));
      else {
        z.deps ?? (z.deps = []), Xn.call(z.deps, t) || z.deps.push(t);
        var i = t.reactions;
        i === null ? t.reactions = [z] : Xn.call(i, z) || i.push(z);
      }
    }
  }
  if (gt && Pt.has(t))
    return Pt.get(t);
  if (n) {
    var a = (
      /** @type {Derived} */
      t
    );
    if (gt) {
      var l = a.v;
      return ((a.f & se) === 0 && a.reactions !== null || Xi(a)) && (l = Ur(a)), Pt.set(a, l), l;
    }
    var o = (a.f & Pe) === 0 && !Ye && z !== null && (Un || (z.f & Pe) !== 0), c = (a.f & jt) === 0;
    On(a) && (o && (a.f |= Pe), xi(a)), o && !c && (_i(a), Vi(a));
  }
  if (le != null && le.has(t))
    return le.get(t);
  if ((t.f & kt) !== 0)
    throw t.v;
  return t.v;
}
function Vi(t) {
  if (t.f |= Pe, t.deps !== null)
    for (const e of t.deps)
      (e.reactions ?? (e.reactions = [])).push(t), (e.f & ce) !== 0 && (e.f & Pe) === 0 && (_i(
        /** @type {Derived} */
        e
      ), Vi(
        /** @type {Derived} */
        e
      ));
}
function Xi(t) {
  if (t.v === re) return !0;
  if (t.deps === null) return !1;
  for (const e of t.deps)
    if (Pt.has(e) || (e.f & ce) !== 0 && Xi(
      /** @type {Derived} */
      e
    ))
      return !0;
  return !1;
}
function ts(t) {
  var e = Ye;
  try {
    return Ye = !0, t();
  } finally {
    Ye = e;
  }
}
const Nt = Symbol("events"), Yi = /* @__PURE__ */ new Set(), Ar = /* @__PURE__ */ new Set();
function Bo(t, e, n, r = {}) {
  function s(i) {
    if (r.capture || Mr.call(e, i), !i.cancelBubble)
      return Yr(() => n == null ? void 0 : n.call(this, i));
  }
  return t.startsWith("pointer") || t.startsWith("touch") || t === "wheel" ? vt(() => {
    e.addEventListener(t, s, r);
  }) : e.addEventListener(t, s, r), s;
}
function fr(t, e, n, r, s) {
  var i = { capture: r, passive: s }, a = Bo(t, e, n, i);
  (e === document.body || // @ts-ignore
  e === window || // @ts-ignore
  e === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
  e instanceof HTMLMediaElement) && Kr(() => {
    e.removeEventListener(t, a, i);
  });
}
function q(t, e, n) {
  (e[Nt] ?? (e[Nt] = {}))[t] = n;
}
function Me(t) {
  for (var e = 0; e < t.length; e++)
    Yi.add(t[e]);
  for (var n of Ar)
    n(t);
}
let ws = null;
function Mr(t) {
  var m, f;
  var e = this, n = (
    /** @type {Node} */
    e.ownerDocument
  ), r = t.type, s = ((m = t.composedPath) == null ? void 0 : m.call(t)) || [], i = (
    /** @type {null | Element} */
    s[0] || t.target
  );
  ws = t;
  var a = 0, l = ws === t && t[Nt];
  if (l) {
    var o = s.indexOf(l);
    if (o !== -1 && (e === document || e === /** @type {any} */
    window)) {
      t[Nt] = e;
      return;
    }
    var c = s.indexOf(e);
    if (c === -1)
      return;
    o <= c && (a = o);
  }
  if (i = /** @type {Element} */
  s[a] || t.target, i !== e) {
    Gn(t, "currentTarget", {
      configurable: !0,
      get() {
        return i || n;
      }
    });
    var u = z, h = H;
    Ee(null), Be(null);
    try {
      for (var d, x = []; i !== null && i !== e; ) {
        try {
          var _ = (f = i[Nt]) == null ? void 0 : f[r];
          _ != null && (!/** @type {any} */
          i.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
          // -> the target could not have been disabled because it emits the event in the first place
          t.target === i) && _.call(i, t);
        } catch (g) {
          d ? x.push(g) : d = g;
        }
        if (t.cancelBubble) break;
        a++, i = a < s.length ? (
          /** @type {Element} */
          s[a]
        ) : null;
      }
      if (d) {
        for (let g of x)
          queueMicrotask(() => {
            throw g;
          });
        throw d;
      }
    } finally {
      t[Nt] = e, delete t.currentTarget, Ee(u), Be(h);
    }
  }
}
var Ks;
const vr = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  ((Ks = globalThis == null ? void 0 : globalThis.window) == null ? void 0 : Ks.trustedTypes) && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (t) => t
  })
);
function Ho(t) {
  return (
    /** @type {string} */
    (vr == null ? void 0 : vr.createHTML(t)) ?? t
  );
}
function zo(t) {
  var e = Xr("template");
  return e.innerHTML = Ho(t.replaceAll("<!>", "<!---->")), e.content;
}
function Wn(t, e) {
  var n = (
    /** @type {Effect} */
    H
  );
  n.nodes === null && (n.nodes = { start: t, end: e, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function Y(t, e) {
  var n = (e & La) !== 0, r = (e & Da) !== 0, s, i = !t.startsWith("<!>");
  return () => {
    if (j)
      return Wn(G, null), G;
    s === void 0 && (s = zo(i ? t : "<!>" + t), n || (s = /** @type {TemplateNode} */
    /* @__PURE__ */ cn(s)));
    var a = (
      /** @type {TemplateNode} */
      r || Ni ? document.importNode(s, !0) : s.cloneNode(!0)
    );
    if (n) {
      var l = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ cn(a)
      ), o = (
        /** @type {TemplateNode} */
        a.lastChild
      );
      Wn(l, o);
    } else
      Wn(a, a);
    return a;
  };
}
function V(t, e) {
  if (j) {
    var n = (
      /** @type {Effect & { nodes: EffectNodes }} */
      H
    );
    ((n.f & jt) === 0 || n.nodes.end === null) && (n.nodes.end = G), In();
    return;
  }
  t !== null && t.before(
    /** @type {Node} */
    e
  );
}
const Fo = ["touchstart", "touchmove"];
function jo(t) {
  return Fo.includes(t);
}
function ne(t, e) {
  var n = e == null ? "" : typeof e == "object" ? `${e}` : e;
  n !== /** @type {any} */
  (t[vn] ?? (t[vn] = t.nodeValue)) && (t[vn] = n, t.nodeValue = `${n}`);
}
function ns(t, e) {
  return Gi(t, e);
}
function qo(t, e) {
  Nr(), e.intro = e.intro ?? !1;
  const n = e.target, r = j, s = G;
  try {
    for (var i = /* @__PURE__ */ cn(n); i && (i.nodeType !== Mn || /** @type {Comment} */
    i.data !== Zs); )
      i = /* @__PURE__ */ xt(i);
    if (!i)
      throw rn;
    Xe(!0), Ae(
      /** @type {Comment} */
      i
    );
    const a = Gi(t, { ...e, anchor: i });
    return Xe(!1), /**  @type {Exports} */
    a;
  } catch (a) {
    if (a instanceof Error && a.message.split(`
`).some((l) => l.startsWith("https://svelte.dev/e/")))
      throw a;
    return a !== rn && console.warn("Failed to hydrate: ", a), e.recover === !1 && Za(), Nr(), Ii(n), Xe(!1), ns(t, e);
  } finally {
    Xe(r), Ae(s);
  }
}
const Bn = /* @__PURE__ */ new Map();
function Gi(t, { target: e, anchor: n, props: r = {}, events: s, context: i, intro: a = !0, transformError: l }) {
  Nr();
  var o = void 0, c = Io(() => {
    var u = n ?? e.appendChild(et());
    mo(
      /** @type {TemplateNode} */
      u,
      {
        pending: () => {
        }
      },
      (x) => {
        ae({});
        var _ = (
          /** @type {ComponentContext} */
          ge
        );
        if (i && (_.c = i), s && (r.$$events = s), j && Wn(
          /** @type {TemplateNode} */
          x,
          null
        ), o = t(x, r) || {}, j && (H.nodes.end = G, G === null || G.nodeType !== Mn || /** @type {Comment} */
        G.data !== zr))
          throw cr(), rn;
        oe();
      },
      l
    );
    var h = /* @__PURE__ */ new Set(), d = (x) => {
      for (var _ = 0; _ < x.length; _++) {
        var m = x[_];
        if (!h.has(m)) {
          h.add(m);
          var f = jo(m);
          for (const v of [e, document]) {
            var g = Bn.get(v);
            g === void 0 && (g = /* @__PURE__ */ new Map(), Bn.set(v, g));
            var p = g.get(m);
            p === void 0 ? (v.addEventListener(m, Mr, { passive: f }), g.set(m, 1)) : g.set(m, p + 1);
          }
        }
      }
    };
    return d(ar(Yi)), Ar.add(d), () => {
      var f;
      for (var x of h)
        for (const g of [e, document]) {
          var _ = (
            /** @type {Map<string, number>} */
            Bn.get(g)
          ), m = (
            /** @type {number} */
            _.get(x)
          );
          --m == 0 ? (g.removeEventListener(x, Mr), _.delete(x), _.size === 0 && Bn.delete(g)) : _.set(x, m);
        }
      Ar.delete(d), u !== n && ((f = u.parentNode) == null || f.removeChild(u));
    };
  });
  return Ir.set(o, c), o;
}
let Ir = /* @__PURE__ */ new WeakMap();
function Ki(t, e) {
  const n = Ir.get(t);
  return n ? (Ir.delete(t), n(e)) : Promise.resolve();
}
var We, Ze, Te, Lt, Nn, An, ir;
class Uo {
  /**
   * @param {TemplateNode} anchor
   * @param {boolean} transition
   */
  constructor(e, n = !0) {
    /** @type {TemplateNode} */
    J(this, "anchor");
    /** @type {Map<Batch, Key>} */
    B(this, We, /* @__PURE__ */ new Map());
    /**
     * Map of keys to effects that are currently rendered in the DOM.
     * These effects are visible and actively part of the document tree.
     * Example:
     * ```
     * {#if condition}
     * 	foo
     * {:else}
     * 	bar
     * {/if}
     * ```
     * Can result in the entries `true->Effect` and `false->Effect`
     * @type {Map<Key, Effect>}
     */
    B(this, Ze, /* @__PURE__ */ new Map());
    /**
     * Similar to #onscreen with respect to the keys, but contains branches that are not yet
     * in the DOM, because their insertion is deferred.
     * @type {Map<Key, Branch>}
     */
    B(this, Te, /* @__PURE__ */ new Map());
    /**
     * Keys of effects that are currently outroing
     * @type {Set<Key>}
     */
    B(this, Lt, /* @__PURE__ */ new Set());
    /**
     * Whether to pause (i.e. outro) on change, or destroy immediately.
     * This is necessary for `<svelte:element>`
     */
    B(this, Nn, !0);
    /**
     * @param {Batch} batch
     */
    B(this, An, (e) => {
      if (b(this, We).has(e)) {
        var n = (
          /** @type {Key} */
          b(this, We).get(e)
        ), r = b(this, Ze).get(n);
        if (r)
          tr(r), b(this, Lt).delete(n);
        else {
          var s = b(this, Te).get(n);
          s && (tr(s.effect), b(this, Ze).set(n, s.effect), b(this, Te).delete(n), s.fragment.lastChild.remove(), this.anchor.before(s.fragment), r = s.effect);
        }
        for (const [i, a] of b(this, We)) {
          if (b(this, We).delete(i), i === e)
            break;
          const l = b(this, Te).get(a);
          l && (be(l.effect), b(this, Te).delete(a));
        }
        for (const [i, a] of b(this, Ze)) {
          if (i === n || b(this, Lt).has(i)) continue;
          const l = () => {
            if (Array.from(b(this, We).values()).includes(i)) {
              var c = document.createDocumentFragment();
              es(a, c), c.append(et()), b(this, Te).set(i, { effect: a, fragment: c });
            } else
              be(a);
            b(this, Lt).delete(i), b(this, Ze).delete(i);
          };
          b(this, Nn) || !r ? (b(this, Lt).add(i), Bt(a, l, !1)) : l();
        }
      }
    });
    /**
     * @param {Batch} batch
     */
    B(this, ir, (e) => {
      b(this, We).delete(e);
      const n = Array.from(b(this, We).values());
      for (const [r, s] of b(this, Te))
        n.includes(r) || (be(s.effect), b(this, Te).delete(r));
    });
    this.anchor = e, L(this, Nn, n);
  }
  /**
   *
   * @param {any} key
   * @param {null | ((target: TemplateNode) => void)} fn
   */
  ensure(e, n) {
    var r = (
      /** @type {Batch} */
      R
    ), s = Oi();
    if (n && !b(this, Ze).has(e) && !b(this, Te).has(e))
      if (s) {
        var i = document.createDocumentFragment(), a = et();
        i.append(a), b(this, Te).set(e, {
          effect: Re(() => n(a)),
          fragment: i
        });
      } else
        b(this, Ze).set(
          e,
          Re(() => n(this.anchor))
        );
    if (b(this, We).set(r, e), s) {
      for (const [l, o] of b(this, Ze))
        l === e ? r.unskip_effect(o) : r.skip_effect(o);
      for (const [l, o] of b(this, Te))
        l === e ? r.unskip_effect(o.effect) : r.skip_effect(o.effect);
      r.oncommit(b(this, An)), r.ondiscard(b(this, ir));
    } else
      j && (this.anchor = G), b(this, An).call(this, r);
  }
}
We = new WeakMap(), Ze = new WeakMap(), Te = new WeakMap(), Lt = new WeakMap(), Nn = new WeakMap(), An = new WeakMap(), ir = new WeakMap();
function it(t, e, n = !1) {
  var r;
  j && (r = G, In());
  var s = new Uo(t), i = n ? an : 0;
  function a(l, o) {
    if (j) {
      var c = ai(
        /** @type {TemplateNode} */
        r
      );
      if (l !== parseInt(c.substring(1))) {
        var u = Zn();
        Ae(u), s.anchor = u, Xe(!1), s.ensure(l, o), Xe(!0);
        return;
      }
    }
    s.ensure(l, o);
  }
  Zr(() => {
    var l = !1;
    e((o, c = 0) => {
      l = !0, a(c, o);
    }), l || a(-1, null);
  }, i);
}
function Ji(t, e) {
  return e;
}
function Wo(t, e, n) {
  for (var r = [], s = e.length, i, a = e.length, l = 0; l < s; l++) {
    let h = e[l];
    Bt(
      h,
      () => {
        if (i) {
          if (i.pending.delete(h), i.done.add(h), i.pending.size === 0) {
            var d = (
              /** @type {Set<EachOutroGroup>} */
              t.outrogroups
            );
            Or(t, ar(i.done)), d.delete(i), d.size === 0 && (t.outrogroups = null);
          }
        } else
          a -= 1;
      },
      !1
    );
  }
  if (a === 0) {
    var o = r.length === 0 && n !== null;
    if (o) {
      var c = (
        /** @type {Element} */
        n
      ), u = (
        /** @type {Element} */
        c.parentNode
      );
      Ii(u), u.append(c), t.items.clear();
    }
    Or(t, e, !o);
  } else
    i = {
      pending: new Set(e),
      done: /* @__PURE__ */ new Set()
    }, (t.outrogroups ?? (t.outrogroups = /* @__PURE__ */ new Set())).add(i);
}
function Or(t, e, n = !0) {
  var r;
  if (t.pending.size > 0) {
    r = /* @__PURE__ */ new Set();
    for (const a of t.pending.values())
      for (const l of a)
        r.add(
          /** @type {EachItem} */
          t.items.get(l).e
        );
  }
  for (var s = 0; s < e.length; s++) {
    var i = e[s];
    if (r != null && r.has(i)) {
      i.f |= Qe;
      const a = document.createDocumentFragment();
      es(i, a);
    } else
      be(e[s], n);
  }
}
var Es;
function Zi(t, e, n, r, s, i = null) {
  var a = t, l = /* @__PURE__ */ new Map(), o = (e & Js) !== 0;
  if (o) {
    var c = (
      /** @type {Element} */
      t
    );
    a = j ? Ae(/* @__PURE__ */ cn(c)) : c.appendChild(et());
  }
  j && In();
  var u = null, h = /* @__PURE__ */ bi(() => {
    var v = n();
    return (
      /** @type {V[]} */
      Fr(v) ? v : v == null ? [] : ar(v)
    );
  }), d, x = /* @__PURE__ */ new Map(), _ = !0;
  function m(v) {
    (p.effect.f & Ne) === 0 && (p.pending.delete(v), p.fallback = u, Vo(p, d, a, e, r), u !== null && (d.length === 0 ? (u.f & Qe) === 0 ? tr(u) : (u.f ^= Qe, xn(u, null, a)) : Bt(u, () => {
      u = null;
    })));
  }
  function f(v) {
    p.pending.delete(v);
  }
  var g = Zr(() => {
    d = /** @type {V[]} */
    I(h);
    var v = d.length;
    let y = !1;
    if (j) {
      var w = ai(a) === Hr;
      w !== (v === 0) && (a = Zn(), Ae(a), Xe(!1), y = !0);
    }
    for (var E = /* @__PURE__ */ new Set(), S = (
      /** @type {Batch} */
      R
    ), k = Oi(), $ = 0; $ < v; $ += 1) {
      j && G.nodeType === Mn && /** @type {Comment} */
      G.data === zr && (a = /** @type {Comment} */
      G, y = !0, Xe(!1));
      var C = d[$], T = r(C, $), O = _ ? null : l.get(T);
      O ? (O.v && ln(O.v, C), O.i && ln(O.i, $), k && S.unskip_effect(O.e)) : (O = Xo(
        l,
        _ ? a : Es ?? (Es = et()),
        C,
        T,
        $,
        s,
        e,
        n
      ), _ || (O.e.f |= Qe), l.set(T, O)), E.add(T);
    }
    if (v === 0 && i && !u && (_ ? u = Re(() => i(a)) : (u = Re(() => i(Es ?? (Es = et()))), u.f |= Qe)), v > E.size && Xa(), j && v > 0 && Ae(Zn()), !_)
      if (x.set(S, E), k) {
        for (const [ee, ze] of l)
          E.has(ee) || S.skip_effect(ze.e);
        S.oncommit(m), S.ondiscard(f);
      } else
        m(S);
    y && Xe(!0), I(h);
  }), p = { effect: g, items: l, pending: x, outrogroups: null, fallback: u };
  _ = !1, j && (a = G);
}
function fn(t) {
  for (; t !== null && (t.f & Ge) === 0; )
    t = t.next;
  return t;
}
function Vo(t, e, n, r, s) {
  var C, T, O, ee, ze, Fe, N, xe, us;
  var i = (r & Sa) !== 0, a = e.length, l = t.items, o = fn(t.effect.first), c, u = null, h, d = [], x = [], _, m, f, g;
  if (i)
    for (g = 0; g < a; g += 1)
      _ = e[g], m = s(_, g), f = /** @type {EachItem} */
      l.get(m).e, (f.f & Qe) === 0 && ((T = (C = f.nodes) == null ? void 0 : C.a) == null || T.measure(), (h ?? (h = /* @__PURE__ */ new Set())).add(f));
  for (g = 0; g < a; g += 1) {
    if (_ = e[g], m = s(_, g), f = /** @type {EachItem} */
    l.get(m).e, t.outrogroups !== null)
      for (const ot of t.outrogroups)
        ot.pending.delete(f), ot.done.delete(f);
    if ((f.f & me) !== 0 && (tr(f), i && ((ee = (O = f.nodes) == null ? void 0 : O.a) == null || ee.unfix(), (h ?? (h = /* @__PURE__ */ new Set())).delete(f))), (f.f & Qe) !== 0)
      if (f.f ^= Qe, f === o)
        xn(f, null, n);
      else {
        var p = u ? u.next : o;
        f === t.effect.last && (t.effect.last = f.prev), f.prev && (f.prev.next = f.next), f.next && (f.next.prev = f.prev), _t(t, u, f), _t(t, f, p), xn(f, p, n), u = f, d = [], x = [], o = fn(u.next);
        continue;
      }
    if (f !== o) {
      if (c !== void 0 && c.has(f)) {
        if (d.length < x.length) {
          var v = x[0], y;
          u = v.prev;
          var w = d[0], E = d[d.length - 1];
          for (y = 0; y < d.length; y += 1)
            xn(d[y], v, n);
          for (y = 0; y < x.length; y += 1)
            c.delete(x[y]);
          _t(t, w.prev, E.next), _t(t, u, w), _t(t, E, v), o = v, u = E, g -= 1, d = [], x = [];
        } else
          c.delete(f), xn(f, o, n), _t(t, f.prev, f.next), _t(t, f, u === null ? t.effect.first : u.next), _t(t, u, f), u = f;
        continue;
      }
      for (d = [], x = []; o !== null && o !== f; )
        (c ?? (c = /* @__PURE__ */ new Set())).add(o), x.push(o), o = fn(o.next);
      if (o === null)
        continue;
    }
    (f.f & Qe) === 0 && d.push(f), u = f, o = fn(f.next);
  }
  if (t.outrogroups !== null) {
    for (const ot of t.outrogroups)
      ot.pending.size === 0 && (Or(t, ar(ot.done)), (ze = t.outrogroups) == null || ze.delete(ot));
    t.outrogroups.size === 0 && (t.outrogroups = null);
  }
  if (o !== null || c !== void 0) {
    var S = [];
    if (c !== void 0)
      for (f of c)
        (f.f & me) === 0 && S.push(f);
    for (; o !== null; )
      (o.f & me) === 0 && o !== t.fallback && S.push(o), o = fn(o.next);
    var k = S.length;
    if (k > 0) {
      var $ = (r & Js) !== 0 && a === 0 ? n : null;
      if (i) {
        for (g = 0; g < k; g += 1)
          (N = (Fe = S[g].nodes) == null ? void 0 : Fe.a) == null || N.measure();
        for (g = 0; g < k; g += 1)
          (us = (xe = S[g].nodes) == null ? void 0 : xe.a) == null || us.fix();
      }
      Wo(t, S, $);
    }
  }
  i && vt(() => {
    var ot, fs;
    if (h !== void 0)
      for (f of h)
        (fs = (ot = f.nodes) == null ? void 0 : ot.a) == null || fs.apply();
  });
}
function Xo(t, e, n, r, s, i, a, l) {
  var o = (a & $a) !== 0 ? (a & Na) === 0 ? /* @__PURE__ */ Ti(n, !1, !1) : Ft(n) : null, c = (a & Ta) !== 0 ? Ft(s) : null;
  return {
    v: o,
    i: c,
    e: Re(() => (i(e, o ?? n, c ?? s, l), () => {
      t.delete(r);
    }))
  };
}
function xn(t, e, n) {
  if (t.nodes)
    for (var r = t.nodes.start, s = t.nodes.end, i = e && (e.f & Qe) === 0 ? (
      /** @type {EffectNodes} */
      e.nodes.start
    ) : n; r !== null; ) {
      var a = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ xt(r)
      );
      if (i.before(r), r === s)
        return;
      r = a;
    }
}
function _t(t, e, n) {
  e === null ? t.effect.first = n : e.next = n, n === null ? t.effect.last = e : n.prev = e;
}
function Qi(t, e, n, r, s) {
  var l;
  j && In();
  var i = (l = e.$$slots) == null ? void 0 : l[n], a = !1;
  i === !0 && (i = e.children, a = !0), i === void 0 || i(t, a ? () => r : r);
}
function ue(t, e) {
  Ri(() => {
    var n = t.getRootNode(), r = (
      /** @type {ShadowRoot} */
      n.host ? (
        /** @type {ShadowRoot} */
        n
      ) : (
        /** @type {Document} */
        n.head ?? /** @type {Document} */
        n.ownerDocument.head
      )
    );
    if (!r.querySelector("#" + e.hash)) {
      const s = Xr("style");
      s.id = e.hash, s.textContent = e.code, r.appendChild(s);
    }
  });
}
const ks = [...` 	
\r\f \v\uFEFF`];
function Yo(t, e, n) {
  var r = t == null ? "" : "" + t;
  if (n) {
    for (var s of Object.keys(n))
      if (n[s])
        r = r ? r + " " + s : s;
      else if (r.length)
        for (var i = s.length, a = 0; (a = r.indexOf(s, a)) >= 0; ) {
          var l = a + i;
          (a === 0 || ks.includes(r[a - 1])) && (l === r.length || ks.includes(r[l])) ? r = (a === 0 ? "" : r.substring(0, a)) + r.substring(l + 1) : a = l;
        }
  }
  return r === "" ? null : r;
}
function Go(t, e) {
  return t == null ? null : String(t);
}
function rs(t, e, n, r, s, i) {
  var a = (
    /** @type {any} */
    t[yr]
  );
  if (j || a !== n || a === void 0) {
    var l = Yo(n, r, i);
    (!j || l !== t.getAttribute("class")) && (l == null ? t.removeAttribute("class") : t.className = l), t[yr] = n;
  } else if (i && s !== i)
    for (var o in i) {
      var c = !!i[o];
      (s == null || c !== !!s[o]) && t.classList.toggle(o, c);
    }
  return i;
}
function ea(t, e, n, r) {
  var s = (
    /** @type {any} */
    t[wr]
  );
  if (j || s !== e) {
    var i = Go(e);
    (!j || i !== t.getAttribute("style")) && (i == null ? t.removeAttribute("style") : t.style.cssText = i), t[wr] = e;
  }
  return r;
}
function ta(t, e, n = !1) {
  if (t.multiple) {
    if (e == null)
      return;
    if (!Fr(e))
      return io();
    for (var r of t.options)
      r.selected = e.includes(Cs(r));
    return;
  }
  for (r of t.options) {
    var s = Cs(r);
    if (To(s, e)) {
      r.selected = !0;
      return;
    }
  }
  (!n || e !== void 0) && (t.selectedIndex = -1);
}
function Ko(t) {
  var e = new MutationObserver(() => {
    ta(t, t.__value);
  });
  e.observe(t, {
    // Listen to option element changes
    childList: !0,
    subtree: !0,
    // because of <optgroup>
    // Listen to option element value attribute changes
    // (doesn't get notified of select value changes,
    // because that property is not reflected as an attribute)
    attributes: !0,
    attributeFilter: ["value"]
  }), Kr(() => {
    e.disconnect();
  });
}
function Cs(t) {
  return "__value" in t ? t.__value : t.value;
}
const Jo = Symbol("is custom element"), Zo = Symbol("is html"), Qo = ii ? "link" : "LINK", el = ii ? "progress" : "PROGRESS";
function rt(t) {
  if (j) {
    var e = !1, n = () => {
      if (!e) {
        if (e = !0, t.hasAttribute("value")) {
          var r = t.value;
          Z(t, "value", null), t.value = r;
        }
        if (t.hasAttribute("checked")) {
          var s = t.checked;
          Z(t, "checked", null), t.checked = s;
        }
      }
    };
    t[si] = n, vt(n), So();
  }
}
function bt(t, e) {
  var n = ss(t);
  n.value === (n.value = // treat null and undefined the same for the initial value
  e ?? void 0) || // @ts-expect-error
  // `progress` elements always need their value set when it's `0`
  t.value === e && (e !== 0 || t.nodeName !== el) || (t.value = e ?? "");
}
function na(t, e) {
  var n = ss(t);
  n.checked !== (n.checked = // treat null and undefined the same for the initial value
  e ?? void 0) && (t.checked = e);
}
function tl(t, e) {
  e ? t.hasAttribute("selected") || t.setAttribute("selected", "") : t.removeAttribute("selected");
}
function Z(t, e, n, r) {
  var s = ss(t);
  j && (s[e] = t.getAttribute(e), e === "src" || e === "srcset" || e === "href" && t.nodeName === Qo) || s[e] !== (s[e] = n) && (e === "loading" && (t[Wa] = n), n == null ? t.removeAttribute(e) : typeof n != "string" && ra(t).includes(e) ? t[e] = n : t.setAttribute(e, n));
}
function te(t, e, n) {
  var r = z, s = H;
  let i = j;
  j && Xe(!1), Ee(null), Be(null);
  try {
    // `style` should use `set_attribute` rather than the setter
    e !== "style" && // Don't compute setters for custom elements while they aren't registered yet,
    // because during their upgrade/instantiation they might add more setters.
    // Instead, fall back to a simple "an object, then set as property" heuristic.
    (Lr.has(t.getAttribute("is") || t.nodeName) || // customElements may not be available in browser extension contexts
    !customElements || customElements.get(t.getAttribute("is") || t.nodeName.toLowerCase()) ? ra(t).includes(e) : n && typeof n == "object") ? t[e] = n : Z(t, e, n == null ? n : String(n));
  } finally {
    Ee(r), Be(s), i && Xe(!0);
  }
}
function ss(t) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    t[zn] ?? (t[zn] = {
      [Jo]: t.nodeName.includes("-"),
      [Zo]: t.namespaceURI === Ra
    })
  );
}
var Lr = /* @__PURE__ */ new Map();
function ra(t) {
  var e = t.getAttribute("is") || t.nodeName, n = Lr.get(e);
  if (n) return n;
  Lr.set(e, n = []);
  for (var r, s = t, i = Element.prototype; i !== s; ) {
    r = Ba(s);
    for (var a in r)
      r[a].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      a !== "innerHTML" && a !== "textContent" && a !== "innerText" && n.push(a);
    s = ei(s);
  }
  return n;
}
function mr(t, e) {
  return t === e || (t == null ? void 0 : t[Rt]) === e;
}
function is(t = {}, e, n, r) {
  var s = (
    /** @type {ComponentContext} */
    ge.r
  ), i = (
    /** @type {Effect} */
    H
  );
  return Ri(() => {
    var a, l;
    return Jr(() => {
      a = l, l = [], ts(() => {
        mr(n(...l), t) || (e(t, ...l), a && mr(n(...a), t) && e(null, ...a));
      });
    }), () => {
      let o = i;
      for (; o !== s && o.parent !== null && o.parent.f & _r; )
        o = o.parent;
      const c = () => {
        l && mr(n(...l), t) && e(null, ...l);
      }, u = o.teardown;
      o.teardown = () => {
        c(), u == null || u();
      };
    };
  }), t;
}
function M(t, e, n, r) {
  var y;
  var s = !0, i = (n & Ia) !== 0, a = (n & Oa) !== 0, l = (
    /** @type {V} */
    r
  ), o = !0, c = (
    /** @type {Derived<V> | undefined} */
    void 0
  ), u = () => a && s ? (c ?? (c = /* @__PURE__ */ En(
    /** @type {() => V} */
    r
  )), I(c)) : (o && (o = !1, l = a ? ts(
    /** @type {() => V} */
    r
  ) : (
    /** @type {V} */
    r
  )), l);
  let h;
  if (i) {
    var d = Rt in t || ri in t;
    h = ((y = Dt(t, e)) == null ? void 0 : y.set) ?? (d && e in t ? (w) => t[e] = w : void 0);
  }
  var x, _ = !1;
  i ? [x, _] = ho(() => (
    /** @type {V} */
    t[e]
  )) : x = /** @type {V} */
  t[e], x === void 0 && r !== void 0 && (x = u(), h && (Qa(), h(x)));
  var m;
  if (m = () => {
    var w = (
      /** @type {V} */
      t[e]
    );
    return w === void 0 ? u() : (o = !0, w);
  }, (n & Ma) === 0)
    return m;
  if (h) {
    var f = t.$$legacy;
    return (
      /** @type {() => V} */
      (function(w, E) {
        return arguments.length > 0 ? ((!E || f || _) && h(E ? m() : w), w) : m();
      })
    );
  }
  var g = !1, p = ((n & Aa) !== 0 ? En : bi)(() => (g = !1, m()));
  i && I(p);
  var v = (
    /** @type {Effect} */
    H
  );
  return (
    /** @type {() => V} */
    (function(w, E) {
      if (arguments.length > 0) {
        const S = E ? I(p) : i ? ht(w) : w;
        return Se(p, S), g = !0, l !== void 0 && (l = S), w;
      }
      return gt && g || (v.f & Ne) !== 0 ? p.v : I(p);
    })
  );
}
function nl(t) {
  return new rl(t);
}
var dt, De;
class rl {
  /**
   * @param {ComponentConstructorOptions & {
   *  component: any;
   * }} options
   */
  constructor(e) {
    /** @type {any} */
    B(this, dt);
    /** @type {Record<string, any>} */
    B(this, De);
    var i;
    var n = /* @__PURE__ */ new Map(), r = (a, l) => {
      var o = /* @__PURE__ */ Ti(l, !1, !1);
      return n.set(a, o), o;
    };
    const s = new Proxy(
      { ...e.props || {}, $$events: {} },
      {
        get(a, l) {
          return I(n.get(l) ?? r(l, Reflect.get(a, l)));
        },
        has(a, l) {
          return l === ri ? !0 : (I(n.get(l) ?? r(l, Reflect.get(a, l))), Reflect.has(a, l));
        },
        set(a, l, o) {
          return Se(n.get(l) ?? r(l, o), o), Reflect.set(a, l, o);
        }
      }
    );
    L(this, De, (e.hydrate ? qo : ns)(e.component, {
      target: e.target,
      anchor: e.anchor,
      props: s,
      context: e.context,
      intro: e.intro ?? !1,
      recover: e.recover,
      transformError: e.transformError
    })), (!((i = e == null ? void 0 : e.props) != null && i.$$host) || e.sync === !1) && A(), L(this, dt, s.$$events);
    for (const a of Object.keys(b(this, De)))
      a === "$set" || a === "$destroy" || a === "$on" || Gn(this, a, {
        get() {
          return b(this, De)[a];
        },
        /** @param {any} value */
        set(l) {
          b(this, De)[a] = l;
        },
        enumerable: !0
      });
    b(this, De).$set = /** @param {Record<string, any>} next */
    (a) => {
      Object.assign(s, a);
    }, b(this, De).$destroy = () => {
      Ki(b(this, De));
    };
  }
  /** @param {Record<string, any>} props */
  $set(e) {
    b(this, De).$set(e);
  }
  /**
   * @param {string} event
   * @param {(...args: any[]) => any} callback
   * @returns {any}
   */
  $on(e, n) {
    b(this, dt)[e] = b(this, dt)[e] || [];
    const r = (...s) => n.call(this, ...s);
    return b(this, dt)[e].push(r), () => {
      b(this, dt)[e] = b(this, dt)[e].filter(
        /** @param {any} fn */
        (s) => s !== r
      );
    };
  }
  $destroy() {
    b(this, De).$destroy();
  }
}
dt = new WeakMap(), De = new WeakMap();
let sa;
typeof HTMLElement == "function" && (sa = class extends HTMLElement {
  /**
   * @param {*} $$componentCtor
   * @param {*} $$slots
   * @param {ShadowRootInit | undefined} shadow_root_init
   */
  constructor(e, n, r) {
    super();
    /** The Svelte component constructor */
    J(this, "$$ctor");
    /** Slots */
    J(this, "$$s");
    /** @type {any} The Svelte component instance */
    J(this, "$$c");
    /** Whether or not the custom element is connected */
    J(this, "$$cn", !1);
    /** @type {Record<string, any>} Component props data */
    J(this, "$$d", {});
    /** `true` if currently in the process of reflecting component props back to attributes */
    J(this, "$$r", !1);
    /** @type {Record<string, CustomElementPropDefinition>} Props definition (name, reflected, type etc) */
    J(this, "$$p_d", {});
    /** @type {Record<string, EventListenerOrEventListenerObject[]>} Event listeners */
    J(this, "$$l", {});
    /** @type {Map<EventListenerOrEventListenerObject, Function>} Event listener unsubscribe functions */
    J(this, "$$l_u", /* @__PURE__ */ new Map());
    /** @type {any} The managed render effect for reflecting attributes */
    J(this, "$$me");
    /** @type {ShadowRoot | null} The ShadowRoot of the custom element */
    J(this, "$$shadowRoot", null);
    this.$$ctor = e, this.$$s = n, r && (this.$$shadowRoot = this.attachShadow(r));
  }
  /**
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | AddEventListenerOptions} [options]
   */
  addEventListener(e, n, r) {
    if (this.$$l[e] = this.$$l[e] || [], this.$$l[e].push(n), this.$$c) {
      const s = this.$$c.$on(e, n);
      this.$$l_u.set(n, s);
    }
    super.addEventListener(e, n, r);
  }
  /**
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | AddEventListenerOptions} [options]
   */
  removeEventListener(e, n, r) {
    if (super.removeEventListener(e, n, r), this.$$c) {
      const s = this.$$l_u.get(n);
      s && (s(), this.$$l_u.delete(n));
    }
  }
  async connectedCallback() {
    if (this.$$cn = !0, !this.$$c) {
      let e = function(s) {
        return (i) => {
          const a = Xr("slot");
          s !== "default" && (a.name = s), V(i, a);
        };
      };
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const n = {}, r = sl(this);
      for (const s of this.$$s)
        s in r && (s === "default" && !this.$$d.children ? (this.$$d.children = e(s), n.default = !0) : n[s] = e(s));
      for (const s of this.attributes) {
        const i = this.$$g_p(s.name);
        i in this.$$d || (this.$$d[i] = Vn(i, s.value, this.$$p_d, "toProp"));
      }
      for (const s in this.$$p_d)
        !(s in this.$$d) && this[s] !== void 0 && (this.$$d[s] = this[s], delete this[s]);
      this.$$c = nl({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: n,
          $$host: this
        }
      }), this.$$me = Mo(() => {
        Jr(() => {
          var s;
          this.$$r = !0;
          for (const i of Yn(this.$$c)) {
            if (!((s = this.$$p_d[i]) != null && s.reflect)) continue;
            this.$$d[i] = this.$$c[i];
            const a = Vn(
              i,
              this.$$d[i],
              this.$$p_d,
              "toAttribute"
            );
            a == null ? this.removeAttribute(this.$$p_d[i].attribute || i) : this.setAttribute(this.$$p_d[i].attribute || i, a);
          }
          this.$$r = !1;
        });
      });
      for (const s in this.$$l)
        for (const i of this.$$l[s]) {
          const a = this.$$c.$on(s, i);
          this.$$l_u.set(i, a);
        }
      this.$$l = {};
    }
  }
  // We don't need this when working within Svelte code, but for compatibility of people using this outside of Svelte
  // and setting attributes through setAttribute etc, this is helpful
  /**
   * @param {string} attr
   * @param {string} _oldValue
   * @param {string} newValue
   */
  attributeChangedCallback(e, n, r) {
    var s;
    this.$$r || (e = this.$$g_p(e), this.$$d[e] = Vn(e, r, this.$$p_d, "toProp"), (s = this.$$c) == null || s.$set({ [e]: this.$$d[e] }));
  }
  disconnectedCallback() {
    this.$$cn = !1, Promise.resolve().then(() => {
      !this.$$cn && this.$$c && (this.$$c.$destroy(), this.$$me(), this.$$c = void 0);
    });
  }
  /**
   * @param {string} attribute_name
   */
  $$g_p(e) {
    return Yn(this.$$p_d).find(
      (n) => this.$$p_d[n].attribute === e || !this.$$p_d[n].attribute && n.toLowerCase() === e
    ) || e;
  }
});
function Vn(t, e, n, r) {
  var i;
  const s = (i = n[t]) == null ? void 0 : i.type;
  if (e = s === "Boolean" && typeof e != "boolean" ? e != null : e, !r || !n[t])
    return e;
  if (r === "toAttribute")
    switch (s) {
      case "Object":
      case "Array":
        return e == null ? null : JSON.stringify(e);
      case "Boolean":
        return e ? "" : null;
      case "Number":
        return e ?? null;
      default:
        return e;
    }
  else
    switch (s) {
      case "Object":
      case "Array":
        return e && JSON.parse(e);
      case "Boolean":
        return e;
      // conversion already handled above
      case "Number":
        return e != null ? +e : e;
      default:
        return e;
    }
}
function sl(t) {
  const e = {};
  return t.childNodes.forEach((n) => {
    e[
      /** @type {Element} node */
      n.slot || "default"
    ] = !0;
  }), e;
}
function fe(t, e, n, r, s, i) {
  let a = class extends sa {
    constructor() {
      super(t, n, s), this.$$p_d = e;
    }
    static get observedAttributes() {
      return Yn(e).map(
        (l) => (e[l].attribute || l).toLowerCase()
      );
    }
  };
  return Yn(e).forEach((l) => {
    Gn(a.prototype, l, {
      get() {
        return this.$$c && l in this.$$c ? this.$$c[l] : this.$$d[l];
      },
      set(o) {
        var h;
        o = Vn(l, o, e), this.$$d[l] = o;
        var c = this.$$c;
        if (c) {
          var u = (h = Dt(c, l)) == null ? void 0 : h.get;
          u ? c[l] = o : c.$set({ [l]: o });
        }
      }
    });
  }), r.forEach((l) => {
    Gn(a.prototype, l, {
      get() {
        var o;
        return (o = this.$$c) == null ? void 0 : o[l];
      }
    });
  }), t.element = /** @type {any} */
  a, a;
}
var il = /* @__PURE__ */ Y('<span class="lbl"> </span>'), al = /* @__PURE__ */ Y('<label class="xi-slider svelte-156q6yx"><!> <input type="range" class="svelte-156q6yx"/> <span class="val svelte-156q6yx"> </span></label>');
const ol = {
  hash: "svelte-156q6yx",
  code: '.xi-slider.svelte-156q6yx {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}input[type="range"].svelte-156q6yx {accent-color:var(--xi-accent, #3b82f6);vertical-align:middle;}.val.svelte-156q6yx {min-width:2.5em;text-align:right;font-variant-numeric:tabular-nums;}'
};
function ll(t, e) {
  ae(e, !0), ue(t, ol);
  let n = M(e, "value", 15, 0), r = M(e, "min", 7, 0), s = M(e, "max", 7, 100), i = M(e, "step", 7, 1), a = M(e, "label", 7, ""), l = M(e, "disabled", 7, !1);
  const o = e.$$host, c = (v) => o.dispatchEvent(new CustomEvent(v, { detail: { value: n() }, bubbles: !0, composed: !0 }));
  function u(v) {
    n(Number(v.target.value)), c("input");
  }
  function h(v) {
    n(Number(v.target.value)), c("change");
  }
  var d = {
    get value() {
      return n();
    },
    set value(v = 0) {
      n(v), A();
    },
    get min() {
      return r();
    },
    set min(v = 0) {
      r(v), A();
    },
    get max() {
      return s();
    },
    set max(v = 100) {
      s(v), A();
    },
    get step() {
      return i();
    },
    set step(v = 1) {
      i(v), A();
    },
    get label() {
      return a();
    },
    set label(v = "") {
      a(v), A();
    },
    get disabled() {
      return l();
    },
    set disabled(v = !1) {
      l(v), A();
    }
  }, x = al(), _ = P(x);
  {
    var m = (v) => {
      var y = il(), w = P(y, !0);
      D(y), W(() => ne(w, a())), V(v, y);
    };
    it(_, (v) => {
      a() && v(m);
    });
  }
  var f = U(_, 2);
  rt(f);
  var g = U(f, 2), p = P(g, !0);
  return D(g), D(x), W(() => {
    Z(f, "min", r()), Z(f, "max", s()), Z(f, "step", i()), bt(f, n()), f.disabled = l(), ne(p, n());
  }), q("input", f, u), q("change", f, h), V(t, x), oe(d);
}
Me(["input", "change"]);
customElements.define("xi-slider", fe(
  ll,
  {
    value: { reflect: !0, type: "Number" },
    min: { type: "Number" },
    max: { type: "Number" },
    step: { type: "Number" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
let he = null, ve = null;
const cl = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "±", "0", "."];
function ul(t) {
  if (he && he.ownerDocument === t) return he;
  he = t.createElement("div"), he.className = "xi-numpad", he.setAttribute("role", "dialog"), he.setAttribute("aria-label", "numeric keypad"), he.style.cssText = [
    "position:fixed",
    "inset:0",
    "display:none",
    "align-items:center",
    "justify-content:center",
    "background:rgba(0,0,0,.45)",
    "z-index:2147483000"
  ].join(";");
  const e = t.createElement("div");
  e.className = "xi-numpad-card", e.style.cssText = [
    "min-width:16rem",
    "padding:0.75rem",
    "border-radius:10px",
    "background:var(--xi-bg,#fff)",
    "color:var(--xi-fg,#111)",
    "border:1px solid var(--xi-border,#ccc)",
    "box-shadow:0 12px 40px rgba(0,0,0,.4)",
    "font:var(--xi-font,13px system-ui,sans-serif)"
  ].join(";");
  const n = t.createElement("div");
  n.className = "xi-numpad-label", n.style.cssText = "font-size:11px;opacity:.7;min-height:1.2em";
  const r = t.createElement("div");
  r.className = "xi-numpad-display", r.style.cssText = [
    "font-size:1.6rem",
    "text-align:right",
    "padding:0.35rem 0.5rem",
    "margin:0.25rem 0 0.5rem",
    "border:1px solid var(--xi-border,#ccc)",
    "border-radius:6px",
    "font-variant-numeric:tabular-nums",
    "min-height:2rem"
  ].join(";");
  const s = t.createElement("div");
  s.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:0.4rem";
  const i = (c, u, h) => {
    const d = t.createElement("button");
    return d.type = "button", d.className = u, d.textContent = c, d.style.cssText = [
      "min-height:3rem",
      "font-size:1.15rem",
      "cursor:pointer",
      "color:var(--xi-fg,inherit)",
      "background:var(--xi-bg,#fff)",
      "border:1px solid var(--xi-border,#ccc)",
      "border-radius:8px"
    ].join(";"), d.addEventListener("click", h), d;
  };
  for (const c of cl) s.appendChild(i(c, "xi-numpad-key", () => $s(c, r)));
  const a = t.createElement("div");
  a.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:0.4rem;margin-top:0.4rem", a.appendChild(i("⌫", "xi-numpad-back", () => $s("back", r)));
  const l = i("Cancel", "xi-numpad-cancel", () => nr()), o = i("OK", "xi-numpad-ok", () => fl());
  return o.style.background = "var(--xi-accent,#3b82f6)", o.style.color = "#fff", a.appendChild(l), a.appendChild(o), e.append(n, r, s, a), he.appendChild(e), he.addEventListener("click", (c) => {
    c.target === he && nr();
  }), t.body.appendChild(he), he._parts = { cap: n, disp: r }, he;
}
function $s(t, e) {
  ve && (t === "back" ? ve.buf = ve.buf.slice(0, -1) : t === "±" ? ve.buf = ve.buf.startsWith("-") ? ve.buf.slice(1) : "-" + ve.buf : t === "." && ve.buf.includes(".") || (ve.buf += t), e.textContent = ve.buf || "0");
}
function nr() {
  he && (he.style.display = "none"), ve = null;
}
function fl() {
  if (!ve) return;
  const { buf: t, min: e, max: n, onCommit: r } = ve;
  let s = Number(t);
  if (t === "" || t === "-" || Number.isNaN(s)) return nr();
  e != null && s < e && (s = e), n != null && s > n && (s = n), nr(), r == null || r(s);
}
function ia(t = {}) {
  const e = t.document || globalThis.document;
  if (!e || !e.body) return !1;
  const n = ul(e);
  return ve = {
    buf: t.value == null || t.value === "" ? "" : String(t.value),
    min: t.min,
    max: t.max,
    onCommit: t.onCommit
  }, n._parts.cap.textContent = t.label || "", n._parts.disp.textContent = ve.buf || "0", n.style.display = "flex", !0;
}
var dl = /* @__PURE__ */ Y('<span class="lbl"> </span>'), hl = /* @__PURE__ */ Y('<label class="xi-number svelte-eqky95"><!> <input type="number" class="svelte-eqky95"/></label>');
const pl = {
  hash: "svelte-eqky95",
  code: ".xi-number.svelte-eqky95 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}input.svelte-eqky95 {width:6em;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);accent-color:var(--xi-accent, #3b82f6);}input.svelte-eqky95:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function vl(t, e) {
  ae(e, !0), ue(t, pl);
  let n = M(e, "value", 15, 0), r = M(e, "min", 7), s = M(e, "max", 7), i = M(e, "step", 7, 1), a = M(e, "label", 7, ""), l = M(e, "disabled", 7, !1), o = M(e, "numpad", 7, !1);
  const c = e.$$host, u = (y) => c.dispatchEvent(new CustomEvent(y, { detail: { value: n() }, bubbles: !0, composed: !0 })), h = (y) => y.target.value === "" ? null : Number(y.target.value);
  function d(y) {
    n(h(y)), u("input");
  }
  function x(y) {
    n(h(y)), u("change");
  }
  function _() {
    l() || o() === !1 || o() === void 0 || ia({
      value: n(),
      min: r(),
      max: s(),
      label: a(),
      onCommit: (y) => {
        n(y), u("change");
      }
    });
  }
  var m = {
    get value() {
      return n();
    },
    set value(y = 0) {
      n(y), A();
    },
    get min() {
      return r();
    },
    set min(y) {
      r(y), A();
    },
    get max() {
      return s();
    },
    set max(y) {
      s(y), A();
    },
    get step() {
      return i();
    },
    set step(y = 1) {
      i(y), A();
    },
    get label() {
      return a();
    },
    set label(y = "") {
      a(y), A();
    },
    get disabled() {
      return l();
    },
    set disabled(y = !1) {
      l(y), A();
    },
    get numpad() {
      return o();
    },
    set numpad(y = !1) {
      o(y), A();
    }
  }, f = hl(), g = P(f);
  {
    var p = (y) => {
      var w = dl(), E = P(w, !0);
      D(w), W(() => ne(E, a())), V(y, w);
    };
    it(g, (y) => {
      a() && y(p);
    });
  }
  var v = U(g, 2);
  return rt(v), D(f), W(() => {
    Z(v, "min", r()), Z(v, "max", s()), Z(v, "step", i()), bt(v, n()), v.disabled = l();
  }), q("input", v, d), q("change", v, x), fr("focus", v, _), V(t, f), oe(m);
}
Me(["input", "change"]);
customElements.define("xi-number", fe(
  vl,
  {
    value: { reflect: !0, type: "Number" },
    min: { type: "Number" },
    max: { type: "Number" },
    step: { type: "Number" },
    numpad: { type: "Boolean" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
var ml = /* @__PURE__ */ Y('<span class="lbl"> </span>'), gl = /* @__PURE__ */ Y('<div class="xi-stepper svelte-rng61b"><!> <div class="grp svelte-rng61b"><button type="button" class="pm svelte-rng61b" aria-label="decrement">−</button> <input type="number" class="svelte-rng61b"/> <button type="button" class="pm svelte-rng61b" aria-label="increment">+</button></div></div>');
const bl = {
  hash: "svelte-rng61b",
  code: `.xi-stepper.svelte-rng61b {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.grp.svelte-rng61b {display:inline-flex;align-items:stretch;}.pm.svelte-rng61b {\r
    /* big hit targets: kiosk/touch first */min-width:2.2rem;min-height:2.2rem;font-size:1.1rem;line-height:1;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);cursor:pointer;}.pm.svelte-rng61b:first-child {border-radius:var(--xi-radius, 3px) 0 0 var(--xi-radius, 3px);}.pm.svelte-rng61b:last-child  {border-radius:0 var(--xi-radius, 3px) var(--xi-radius, 3px) 0;}.pm.svelte-rng61b:disabled {opacity:0.5;cursor:default;}input.svelte-rng61b {width:4.5em;text-align:center;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-left:0;border-right:0;accent-color:var(--xi-accent, #3b82f6);-moz-appearance:textfield;}input.svelte-rng61b::-webkit-outer-spin-button, input.svelte-rng61b::-webkit-inner-spin-button {-webkit-appearance:none;margin:0;   /* our own +/- replace the native spinners */}input.svelte-rng61b:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}`
};
function xl(t, e) {
  ae(e, !0), ue(t, bl);
  let n = M(e, "value", 15, 0), r = M(e, "min", 7), s = M(e, "max", 7), i = M(e, "step", 7, 1), a = M(e, "label", 7, ""), l = M(e, "disabled", 7, !1), o = M(e, "numpad", 7, !0);
  const c = e.$$host, u = () => c.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 })), h = (k) => (r() != null && k < r() && (k = r()), s() != null && k > s() && (k = s()), k), d = (k) => {
    const $ = Number(i()) || 1, C = r() != null ? Number(r()) : 0;
    return h(C + Math.round((k - C) / $) * $);
  };
  function x(k) {
    l() || (n(d(Number(n() || 0) + k * (Number(i()) || 1))), u());
  }
  function _(k) {
    const $ = k.target.value === "" ? null : Number(k.target.value);
    n($ == null ? $ : d($)), u();
  }
  function m() {
    l() || !o() || ia({
      value: n(),
      min: r(),
      max: s(),
      label: a(),
      onCommit: (k) => {
        n(d(Number(k))), u();
      }
    });
  }
  var f = {
    get value() {
      return n();
    },
    set value(k = 0) {
      n(k), A();
    },
    get min() {
      return r();
    },
    set min(k) {
      r(k), A();
    },
    get max() {
      return s();
    },
    set max(k) {
      s(k), A();
    },
    get step() {
      return i();
    },
    set step(k = 1) {
      i(k), A();
    },
    get label() {
      return a();
    },
    set label(k = "") {
      a(k), A();
    },
    get disabled() {
      return l();
    },
    set disabled(k = !1) {
      l(k), A();
    },
    get numpad() {
      return o();
    },
    set numpad(k = !0) {
      o(k), A();
    }
  }, g = gl(), p = P(g);
  {
    var v = (k) => {
      var $ = ml(), C = P($, !0);
      D($), W(() => ne(C, a())), V(k, $);
    };
    it(p, (k) => {
      a() && k(v);
    });
  }
  var y = U(p, 2), w = P(y), E = U(w, 2);
  rt(E);
  var S = U(E, 2);
  return D(y), D(g), W(() => {
    w.disabled = l(), Z(E, "min", r()), Z(E, "max", s()), Z(E, "step", i()), bt(E, n()), E.disabled = l(), S.disabled = l();
  }), q("click", w, () => x(-1)), q("change", E, _), fr("focus", E, m), q("click", S, () => x(1)), V(t, g), oe(f);
}
Me(["click", "change"]);
customElements.define("xi-stepper", fe(
  xl,
  {
    value: { reflect: !0, type: "Number" },
    min: { type: "Number" },
    max: { type: "Number" },
    step: { type: "Number" },
    label: {},
    disabled: {},
    numpad: {}
  },
  [],
  [],
  { mode: "open" }
));
var _l = /* @__PURE__ */ Y('<div class="head svelte-1t1ft0b"><span class="lbl"> </span><span class="val svelte-1t1ft0b"> </span></div>'), yl = /* @__PURE__ */ Y('<div><!> <div class="track svelte-1t1ft0b"><div class="fill svelte-1t1ft0b"></div> <input class="h lo svelte-1t1ft0b" type="range"/> <input class="h hi svelte-1t1ft0b" type="range"/></div></div>');
const wl = {
  hash: "svelte-1t1ft0b",
  code: `.xi-range.svelte-1t1ft0b {display:block;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-1t1ft0b {display:flex;justify-content:space-between;margin-bottom:0.3rem;}.val.svelte-1t1ft0b {color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}.track.svelte-1t1ft0b {position:relative;height:1.6rem;}.track.svelte-1t1ft0b::before {content:"";position:absolute;left:0;right:0;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-border, #ccc);}.fill.svelte-1t1ft0b {position:absolute;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-accent, #3b82f6);}\r
  /* Two natives stacked on one track; only the thumbs take pointer events, so\r
     each handle stays independently draggable. */.h.svelte-1t1ft0b {position:absolute;left:0;right:0;top:0;width:100%;margin:0;height:1.6rem;background:none;pointer-events:none;-webkit-appearance:none;appearance:none;}.h.svelte-1t1ft0b::-webkit-slider-thumb {-webkit-appearance:none;pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;background:var(--xi-accent, #3b82f6);border:2px solid var(--xi-bg, #fff);cursor:pointer;}.h.svelte-1t1ft0b::-moz-range-thumb {pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;border:2px solid var(--xi-bg, #fff);background:var(--xi-accent, #3b82f6);cursor:pointer;}.disabled.svelte-1t1ft0b {opacity:0.5;}`
};
function El(t, e) {
  ae(e, !0), ue(t, wl);
  let n = M(e, "low", 15, 0), r = M(e, "high", 15, 100), s = M(e, "min", 7, 0), i = M(e, "max", 7, 100), a = M(e, "step", 7, 1), l = M(e, "label", 7, ""), o = M(e, "disabled", 7, !1);
  const c = e.$$host, u = () => c.dispatchEvent(new CustomEvent("change", {
    detail: {
      low: n(),
      high: r(),
      value: { low: n(), high: r() }
    },
    bubbles: !0,
    composed: !0
  })), h = (k) => Math.min(Math.max(Number(k), Number(s())), Number(i()));
  function d(k) {
    n(Math.min(h(k.target.value), Number(r()))), u();
  }
  function x(k) {
    r(Math.max(h(k.target.value), Number(n()))), u();
  }
  const _ = (k) => {
    const $ = Number(i()) - Number(s());
    return $ > 0 ? (Number(k) - Number(s())) / $ * 100 : 0;
  };
  var m = {
    get low() {
      return n();
    },
    set low(k = 0) {
      n(k), A();
    },
    get high() {
      return r();
    },
    set high(k = 100) {
      r(k), A();
    },
    get min() {
      return s();
    },
    set min(k = 0) {
      s(k), A();
    },
    get max() {
      return i();
    },
    set max(k = 100) {
      i(k), A();
    },
    get step() {
      return a();
    },
    set step(k = 1) {
      a(k), A();
    },
    get label() {
      return l();
    },
    set label(k = "") {
      l(k), A();
    },
    get disabled() {
      return o();
    },
    set disabled(k = !1) {
      o(k), A();
    }
  }, f = yl();
  let g;
  var p = P(f);
  {
    var v = (k) => {
      var $ = _l(), C = P($), T = P(C, !0);
      D(C);
      var O = U(C), ee = P(O);
      D(O), D($), W(() => {
        ne(T, l()), ne(ee, `${n() ?? ""} – ${r() ?? ""}`);
      }), V(k, $);
    };
    it(p, (k) => {
      l() && k(v);
    });
  }
  var y = U(p, 2), w = P(y), E = U(w, 2);
  rt(E);
  var S = U(E, 2);
  return rt(S), D(y), D(f), W(
    (k, $) => {
      g = rs(f, 1, "xi-range svelte-1t1ft0b", null, g, { disabled: o() }), ea(w, `left:${k ?? ""}%; right:${$ ?? ""}%`), Z(E, "min", s()), Z(E, "max", i()), Z(E, "step", a()), bt(E, n()), E.disabled = o(), Z(E, "aria-label", `${l() ?? ""} low`), Z(S, "min", s()), Z(S, "max", i()), Z(S, "step", a()), bt(S, r()), S.disabled = o(), Z(S, "aria-label", `${l() ?? ""} high`);
    },
    [() => _(n()), () => 100 - _(r())]
  ), q("input", E, d), q("input", S, x), V(t, f), oe(m);
}
Me(["input"]);
customElements.define("xi-range", fe(
  El,
  {
    low: { reflect: !0, type: "Number" },
    high: { reflect: !0, type: "Number" },
    min: { type: "Number" },
    max: { type: "Number" },
    step: { type: "Number" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
var kl = /* @__PURE__ */ Y('<span class="lbl"> </span>'), Cl = /* @__PURE__ */ Y('<label class="xi-toggle svelte-1wxwv72"><input type="checkbox" class="svelte-1wxwv72"/> <!></label>');
const $l = {
  hash: "svelte-1wxwv72",
  code: ".xi-toggle.svelte-1wxwv72 {display:inline-flex;align-items:center;gap:0.4rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);cursor:pointer;}input.svelte-1wxwv72 {accent-color:var(--xi-accent, #3b82f6);}"
};
function Tl(t, e) {
  ae(e, !0), ue(t, $l);
  let n = M(e, "value", 15, !1), r = M(e, "label", 7, ""), s = M(e, "disabled", 7, !1);
  const i = e.$$host;
  function a(d) {
    n(d.target.checked), i.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var l = {
    get value() {
      return n();
    },
    set value(d = !1) {
      n(d), A();
    },
    get label() {
      return r();
    },
    set label(d = "") {
      r(d), A();
    },
    get disabled() {
      return s();
    },
    set disabled(d = !1) {
      s(d), A();
    }
  }, o = Cl(), c = P(o);
  rt(c);
  var u = U(c, 2);
  {
    var h = (d) => {
      var x = kl(), _ = P(x, !0);
      D(x), W(() => ne(_, r())), V(d, x);
    };
    it(u, (d) => {
      r() && d(h);
    });
  }
  return D(o), W(() => {
    na(c, n()), c.disabled = s();
  }), q("change", c, a), V(t, o), oe(l);
}
Me(["change"]);
customElements.define("xi-toggle", fe(
  Tl,
  {
    value: { reflect: !0, type: "Boolean" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
function aa(t) {
  let e = t;
  if (typeof t == "string")
    try {
      e = JSON.parse(t);
    } catch {
      e = [];
    }
  return Array.isArray(e) ? e.map((n) => n && typeof n == "object" ? { value: n.value, label: n.label ?? String(n.value) } : { value: n, label: String(n) }) : [];
}
var Sl = /* @__PURE__ */ Y('<span class="lbl"> </span>'), Nl = /* @__PURE__ */ Y('<label class="opt svelte-9uq8zd"><input type="radio" class="svelte-9uq8zd"/> <span> </span></label>'), Al = /* @__PURE__ */ Y('<div class="xi-radio svelte-9uq8zd" role="radiogroup"><!> <!></div>');
const Ml = {
  hash: "svelte-9uq8zd",
  code: ".xi-radio.svelte-9uq8zd {display:inline-flex;align-items:center;gap:0.75rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}.opt.svelte-9uq8zd {display:inline-flex;align-items:center;gap:0.25rem;cursor:pointer;}input.svelte-9uq8zd {accent-color:var(--xi-accent, #3b82f6);}"
};
function Il(t, e) {
  ae(e, !0), ue(t, Ml);
  let n = M(e, "value", 15, ""), r = M(e, "options", 23, () => []), s = M(e, "label", 7, ""), i = M(e, "disabled", 7, !1), a = M(e, "name", 7, "xi-radio");
  const l = e.$$host, o = /* @__PURE__ */ Tt(() => aa(r()));
  function c(m) {
    n(m), l.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var u = {
    get value() {
      return n();
    },
    set value(m = "") {
      n(m), A();
    },
    get options() {
      return r();
    },
    set options(m = []) {
      r(m), A();
    },
    get label() {
      return s();
    },
    set label(m = "") {
      s(m), A();
    },
    get disabled() {
      return i();
    },
    set disabled(m = !1) {
      i(m), A();
    },
    get name() {
      return a();
    },
    set name(m = "xi-radio") {
      a(m), A();
    }
  }, h = Al(), d = P(h);
  {
    var x = (m) => {
      var f = Sl(), g = P(f, !0);
      D(f), W(() => ne(g, s())), V(m, f);
    };
    it(d, (m) => {
      s() && m(x);
    });
  }
  var _ = U(d, 2);
  return Zi(_, 17, () => I(o), Ji, (m, f) => {
    var g = Nl(), p = P(g);
    rt(p);
    var v = U(p, 2), y = P(v, !0);
    D(v), D(g), W(() => {
      Z(p, "name", a()), bt(p, I(f).value), na(p, I(f).value === n()), p.disabled = i(), ne(y, I(f).label);
    }), q("change", p, () => c(I(f).value)), V(m, g);
  }), D(h), V(t, h), oe(u);
}
Me(["change"]);
customElements.define("xi-radio", fe(
  Il,
  {
    value: { reflect: !0 },
    options: {},
    label: {},
    disabled: {},
    name: {}
  },
  [],
  [],
  { mode: "open" }
));
var Ol = /* @__PURE__ */ Y('<span class="lbl"> </span>'), Ll = /* @__PURE__ */ Y("<option> </option>"), Dl = /* @__PURE__ */ Y('<label class="xi-dropdown svelte-1mq6ych"><!> <select class="svelte-1mq6ych"></select></label>');
const Rl = {
  hash: "svelte-1mq6ych",
  code: ".xi-dropdown.svelte-1mq6ych {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}select.svelte-1mq6ych {padding:0.15rem 0.3rem;}"
};
function Pl(t, e) {
  ae(e, !0), ue(t, Rl);
  let n = M(e, "value", 15, ""), r = M(e, "options", 23, () => []), s = M(e, "label", 7, ""), i = M(e, "disabled", 7, !1);
  const a = e.$$host, l = /* @__PURE__ */ Tt(() => aa(r()));
  function o(m) {
    n(m.target.value), a.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var c = {
    get value() {
      return n();
    },
    set value(m = "") {
      n(m), A();
    },
    get options() {
      return r();
    },
    set options(m = []) {
      r(m), A();
    },
    get label() {
      return s();
    },
    set label(m = "") {
      s(m), A();
    },
    get disabled() {
      return i();
    },
    set disabled(m = !1) {
      i(m), A();
    }
  }, u = Dl(), h = P(u);
  {
    var d = (m) => {
      var f = Ol(), g = P(f, !0);
      D(f), W(() => ne(g, s())), V(m, f);
    };
    it(h, (m) => {
      s() && m(d);
    });
  }
  var x = U(h, 2);
  Zi(x, 21, () => I(l), Ji, (m, f) => {
    var g = Ll(), p = P(g, !0);
    D(g);
    var v = {};
    W(() => {
      tl(g, I(f).value === n()), ne(p, I(f).label), v !== (v = I(f).value) && (g.value = (g.__value = I(f).value) ?? "");
    }), V(m, g);
  }), D(x);
  var _;
  return Ko(x), D(u), W(() => {
    x.disabled = i(), _ !== (_ = n()) && (x.value = (x.__value = n()) ?? "", ta(x, n()));
  }), q("change", x, o), V(t, u), oe(c);
}
Me(["change"]);
customElements.define("xi-dropdown", fe(
  Pl,
  {
    value: { reflect: !0 },
    options: {},
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
var Bl = /* @__PURE__ */ Y('<input class="xi-text svelte-b7swdv" type="text"/>');
const Hl = {
  hash: "svelte-b7swdv",
  code: ".xi-text.svelte-b7swdv {box-sizing:border-box;width:100%;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.3em 0.5em;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.xi-text.svelte-b7swdv:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function zl(t, e) {
  ae(e, !0), ue(t, Hl);
  let n = M(e, "value", 15, ""), r = M(e, "placeholder", 7, ""), s = M(e, "disabled", 7, !1);
  const i = e.$$host, a = (h) => i.dispatchEvent(new CustomEvent(h, { detail: { value: n() }, bubbles: !0, composed: !0 }));
  function l(h) {
    n(h.target.value), a("input");
  }
  function o(h) {
    n(h.target.value), a("change");
  }
  var c = {
    get value() {
      return n();
    },
    set value(h = "") {
      n(h), A();
    },
    get placeholder() {
      return r();
    },
    set placeholder(h = "") {
      r(h), A();
    },
    get disabled() {
      return s();
    },
    set disabled(h = !1) {
      s(h), A();
    }
  }, u = Bl();
  return rt(u), W(() => {
    bt(u, n()), Z(u, "placeholder", r()), u.disabled = s();
  }), q("input", u, l), q("change", u, o), V(t, u), oe(c);
}
Me(["input", "change"]);
customElements.define("xi-text", fe(zl, { value: { reflect: !0 }, placeholder: {}, disabled: {} }, [], [], { mode: "open" }));
var Fl = /* @__PURE__ */ Y('<span class="lbl"> </span>'), jl = /* @__PURE__ */ Y('<label class="xi-file svelte-1fafyj0"><!> <span class="wrap svelte-1fafyj0"><input type="text" placeholder="path…" class="svelte-1fafyj0"/> <button type="button" class="svelte-1fafyj0">Browse…</button></span></label>');
const ql = {
  hash: "svelte-1fafyj0",
  code: ".xi-file.svelte-1fafyj0 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-1fafyj0 {display:inline-flex;align-items:stretch;gap:0.3rem;min-width:0;}input.svelte-1fafyj0 {flex:1;min-width:0;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}input.svelte-1fafyj0:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}button.svelte-1fafyj0 {min-height:2.2rem;padding:0 0.7rem;cursor:pointer;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}button.svelte-1fafyj0:disabled {opacity:0.5;cursor:default;}"
};
function Ul(t, e) {
  ae(e, !0), ue(t, ql);
  let n = M(e, "value", 15, ""), r = M(e, "label", 7, ""), s = M(e, "disabled", 7, !1), i = M(e, "accept", 7, "");
  const a = e.$$host, l = (g, p) => a.dispatchEvent(new CustomEvent(g, { detail: p, bubbles: !0, composed: !0 }));
  function o(g) {
    n(g.target.value), l("change", { value: n() });
  }
  function c() {
    s() || l("browse", { value: n(), accept: i() });
  }
  var u = {
    get value() {
      return n();
    },
    set value(g = "") {
      n(g), A();
    },
    get label() {
      return r();
    },
    set label(g = "") {
      r(g), A();
    },
    get disabled() {
      return s();
    },
    set disabled(g = !1) {
      s(g), A();
    },
    get accept() {
      return i();
    },
    set accept(g = "") {
      i(g), A();
    }
  }, h = jl(), d = P(h);
  {
    var x = (g) => {
      var p = Fl(), v = P(p, !0);
      D(p), W(() => ne(v, r())), V(g, p);
    };
    it(d, (g) => {
      r() && g(x);
    });
  }
  var _ = U(d, 2), m = P(_);
  rt(m);
  var f = U(m, 2);
  return D(_), D(h), W(() => {
    bt(m, n()), m.disabled = s(), f.disabled = s();
  }), q("change", m, o), q("click", f, c), V(t, h), oe(u);
}
Me(["change", "click"]);
customElements.define("xi-file", fe(
  Ul,
  {
    value: { reflect: !0, type: "String" },
    label: {},
    disabled: {},
    accept: {}
  },
  [],
  [],
  { mode: "open" }
));
var Wl = /* @__PURE__ */ Y('<span class="lbl"> </span>'), Vl = /* @__PURE__ */ Y('<label class="xi-color svelte-1xi0kh9"><!> <span class="wrap svelte-1xi0kh9"><input type="color" class="svelte-1xi0kh9"/> <code class="hex svelte-1xi0kh9"> </code></span></label>');
const Xl = {
  hash: "svelte-1xi0kh9",
  code: `.xi-color.svelte-1xi0kh9 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-1xi0kh9 {display:inline-flex;align-items:center;gap:0.4rem;}input[type="color"].svelte-1xi0kh9 {\r
    /* a big square swatch — touch-friendly, and reads as a colour, not a field */width:2.2rem;height:2.2rem;padding:0;cursor:pointer;background:none;border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.hex.svelte-1xi0kh9 {font-variant-numeric:tabular-nums;opacity:0.8;}`
};
function Yl(t, e) {
  ae(e, !0), ue(t, Xl);
  let n = M(e, "value", 15, "#000000"), r = M(e, "label", 7, ""), s = M(e, "disabled", 7, !1);
  const i = e.$$host, a = (g) => i.dispatchEvent(new CustomEvent(g, { detail: { value: n() }, bubbles: !0, composed: !0 }));
  function l(g) {
    n(g.target.value), a("input");
  }
  function o(g) {
    n(g.target.value), a("change");
  }
  var c = {
    get value() {
      return n();
    },
    set value(g = "#000000") {
      n(g), A();
    },
    get label() {
      return r();
    },
    set label(g = "") {
      r(g), A();
    },
    get disabled() {
      return s();
    },
    set disabled(g = !1) {
      s(g), A();
    }
  }, u = Vl(), h = P(u);
  {
    var d = (g) => {
      var p = Wl(), v = P(p, !0);
      D(p), W(() => ne(v, r())), V(g, p);
    };
    it(h, (g) => {
      r() && g(d);
    });
  }
  var x = U(h, 2), _ = P(x);
  rt(_);
  var m = U(_, 2), f = P(m, !0);
  return D(m), D(x), D(u), W(() => {
    bt(_, n()), _.disabled = s(), ne(f, n());
  }), q("input", _, l), q("change", _, o), V(t, u), oe(c);
}
Me(["input", "change"]);
customElements.define("xi-color", fe(
  Yl,
  {
    value: { reflect: !0, type: "String" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
function oa() {
  return { scale: 1, panX: 0, panY: 0, imgW: 0, imgH: 0, viewW: 0, viewH: 0 };
}
function as(t, e, n) {
  return { x: (e - t.panX) / t.scale, y: (n - t.panY) / t.scale };
}
function Gl(t, e, n) {
  return { x: t.panX + e * t.scale, y: t.panY + n * t.scale };
}
const Kl = 0.05, Jl = 64, Zl = (t) => Math.max(Kl, Math.min(Jl, t));
function Dr(t) {
  return !t.imgW || !t.imgH || !t.viewW || !t.viewH || (t.scale = Math.min(t.viewW / t.imgW, t.viewH / t.imgH) * 0.95, t.panX = (t.viewW - t.imgW * t.scale) / 2, t.panY = (t.viewH - t.imgH * t.scale) / 2), t;
}
function Ql(t) {
  return t.scale = 1, t.panX = (t.viewW - t.imgW) / 2, t.panY = (t.viewH - t.imgH) / 2, t;
}
function la(t, e, n, r) {
  const { x: s, y: i } = as(t, e, n);
  return t.scale = Zl(t.scale * r), t.panX = e - s * t.scale, t.panY = n - i * t.scale, t;
}
function ec(t, e, n) {
  return t.panX += e, t.panY += n, t;
}
var tc = /* @__PURE__ */ Y('<canvas class="svelte-31w166"></canvas>');
const nc = {
  hash: "svelte-31w166",
  code: ":host {display:block;width:100%;height:100%;}canvas.svelte-31w166 {width:100%;height:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:grab;touch-action:none;image-rendering:pixelated;}canvas.svelte-31w166:active {cursor:grabbing;}"
};
function rc(t, e) {
  ae(e, !0), ue(t, nc);
  const n = e.$$host;
  let r;
  const s = oa();
  let i = null, a = null;
  function l() {
    if (!r) return;
    const w = r.getContext("2d");
    w.imageSmoothingEnabled = !1, w.clearRect(0, 0, r.width, r.height), i && (w.setTransform(s.scale, 0, 0, s.scale, s.panX, s.panY), w.drawImage(i, 0, 0), w.setTransform(1, 0, 0, 1, 0, 0));
  }
  function o() {
    if (!r) return;
    const w = r.getBoundingClientRect();
    r.width = Math.max(1, Math.round(w.width)), r.height = Math.max(1, Math.round(w.height)), s.viewW = r.width, s.viewH = r.height, l();
  }
  function c(w, E) {
    n.dispatchEvent(new CustomEvent(w, { detail: E, bubbles: !0, composed: !0 }));
  }
  function u(w) {
    return !!w && typeof w != "string" && !("dataUrl" in w) && (typeof HTMLImageElement < "u" && w instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && w instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && w instanceof OffscreenCanvas || typeof ImageBitmap < "u" && w instanceof ImageBitmap);
  }
  function h(w) {
    if (u(w)) {
      d(w);
      return;
    }
    const E = new Image();
    E.onload = () => d(E), E.src = typeof w == "string" ? w : w.dataUrl;
  }
  function d(w) {
    const E = !s.imgW;
    i = w, s.imgW = w.naturalWidth || w.width, s.imgH = w.naturalHeight || w.height, a = document.createElement("canvas"), a.width = s.imgW, a.height = s.imgH, a.getContext("2d").drawImage(w, 0, 0), E && Dr(s), l();
  }
  function x(w) {
    if (!i) return;
    w.preventDefault();
    const E = r.getBoundingClientRect();
    la(s, w.clientX - E.left, w.clientY - E.top, w.deltaY < 0 ? 1.15 : 1 / 1.15), l(), c("viewchange", { scale: s.scale });
  }
  let _ = null, m = !1;
  function f(w) {
    var E;
    i && (_ = { x: w.clientX, y: w.clientY }, m = !1, (E = r.setPointerCapture) == null || E.call(r, w.pointerId));
  }
  function g(w) {
    if (!_) return;
    const E = w.clientX - _.x, S = w.clientY - _.y;
    (E || S) && (m = !0), ec(s, E, S), _ = { x: w.clientX, y: w.clientY }, l();
  }
  function p(w) {
    _ && !m && v(w), _ = null;
  }
  function v(w) {
    if (!i || !a) return;
    const E = r.getBoundingClientRect(), S = as(s, w.clientX - E.left, w.clientY - E.top), k = Math.floor(S.x), $ = Math.floor(S.y);
    let C = null;
    if (k >= 0 && $ >= 0 && k < s.imgW && $ < s.imgH) {
      const T = a.getContext("2d").getImageData(k, $, 1, 1).data;
      C = [T[0], T[1], T[2]];
    }
    c("pixelpick", { x: k, y: $, rgb: C });
  }
  ur(() => {
    n.setFrame = h, n.fit = () => {
      Dr(s), l(), c("viewchange", { scale: s.scale });
    }, n.oneToOne = () => {
      Ql(s), l(), c("viewchange", { scale: s.scale });
    }, o();
    const w = new ResizeObserver(o);
    return w.observe(r), () => w.disconnect();
  });
  var y = tc();
  is(y, (w) => r = w, () => r), fr("wheel", y, x), q("pointerdown", y, f), q("pointermove", y, g), q("pointerup", y, p), V(t, y), oe();
}
Me(["pointerdown", "pointermove", "pointerup"]);
customElements.define("xi-image-viewer", fe(rc, {}, [], [], { mode: "open" }));
function sc() {
  let t = null;
  return {
    type: "point",
    onDown(e) {
      t = { x: Math.round(e.x), y: Math.round(e.y) };
    },
    onMove() {
    },
    onUp() {
    },
    onDbl() {
    },
    done() {
      return !!t;
    },
    result() {
      return t ? { ...t } : null;
    },
    draw(e, n) {
      if (!t) return;
      const r = n(t);
      e.fillStyle = "#f59e0b", e.beginPath(), e.arc(r.x, r.y, 4, 0, Math.PI * 2), e.fill();
    }
  };
}
function ic() {
  let t = null, e = null, n = !1;
  const r = () => ({
    x: Math.round(Math.min(t.x, e.x)),
    y: Math.round(Math.min(t.y, e.y)),
    w: Math.round(Math.abs(t.x - e.x)),
    h: Math.round(Math.abs(t.y - e.y))
  });
  return {
    type: "rect",
    onDown(s) {
      t = { ...s }, e = { ...s }, n = !0;
    },
    onMove(s) {
      n && (e = { ...s });
    },
    onUp(s) {
      n && (e = { ...s }, n = !1);
    },
    onDbl() {
    },
    done() {
      return !!(t && e) && (r().w > 0 || r().h > 0);
    },
    result() {
      return t && e ? r() : null;
    },
    draw(s, i) {
      if (!t || !e) return;
      const a = i(t), l = i(e);
      s.strokeStyle = "#f59e0b", s.lineWidth = 1.5, s.strokeRect(Math.min(a.x, l.x), Math.min(a.y, l.y), Math.abs(l.x - a.x), Math.abs(l.y - a.y));
    }
  };
}
function ac() {
  let t = [], e = !1;
  return {
    type: "polygon",
    onDown(n) {
      e || t.push([Math.round(n.x), Math.round(n.y)]);
    },
    onMove() {
    },
    onUp() {
    },
    onDbl() {
      t.length >= 3 && (e = !0);
    },
    done() {
      return e && t.length >= 3;
    },
    result() {
      return t.length >= 3 ? { points: t.map((n) => [...n]), closed: e } : null;
    },
    draw(n, r) {
      if (t.length) {
        n.strokeStyle = "#f59e0b", n.fillStyle = "#f59e0b", n.lineWidth = 1.5, n.beginPath(), t.forEach((s, i) => {
          const a = r({ x: s[0], y: s[1] });
          i ? n.lineTo(a.x, a.y) : n.moveTo(a.x, a.y);
        }), e && n.closePath(), n.stroke();
        for (const s of t) {
          const i = r({ x: s[0], y: s[1] });
          n.beginPath(), n.arc(i.x, i.y, 3, 0, Math.PI * 2), n.fill();
        }
      }
    }
  };
}
const Rr = { point: sc, rect: ic, polygon: ac };
function Ru(t, e) {
  Rr[t] = e;
}
function Ts(t) {
  return Rr[t] ? Rr[t]() : null;
}
var oc = /* @__PURE__ */ Y('<div class="xi-editor svelte-1vfhva5"><div class="bar svelte-1vfhva5"><span class="lbl"> </span> <span class="spacer svelte-1vfhva5"></span> <button class="cancel svelte-1vfhva5">Cancel</button> <button class="commit svelte-1vfhva5">Commit</button></div> <canvas class="svelte-1vfhva5"></canvas></div>');
const lc = {
  hash: "svelte-1vfhva5",
  code: ":host {display:block;width:100%;height:100%;}.xi-editor.svelte-1vfhva5 {display:flex;flex-direction:column;height:100%;}.bar.svelte-1vfhva5 {display:flex;align-items:center;gap:0.5rem;padding:0.35rem 0.5rem;font:13px system-ui, sans-serif;background:var(--xi-bar-bg, #1f2937);color:#e5e7eb;}.spacer.svelte-1vfhva5 {flex:1;}button.svelte-1vfhva5 {padding:0.2rem 0.7rem;border:0;border-radius:4px;cursor:pointer;font:inherit;}.commit.svelte-1vfhva5 {background:var(--xi-accent, #6366f1);color:#fff;}.cancel.svelte-1vfhva5 {background:#374151;color:#e5e7eb;}canvas.svelte-1vfhva5 {flex:1;width:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:crosshair;touch-action:none;image-rendering:pixelated;}"
};
function cc(t, e) {
  ae(e, !0), ue(t, lc);
  let n = M(e, "tool", 7, "rect"), r = M(e, "label", 7, "");
  const s = e.$$host;
  let i;
  const a = oa();
  let l = null, o = Ts(n());
  const c = (N) => Gl(a, N.x, N.y);
  function u() {
    if (!i) return;
    const N = i.getContext("2d");
    N && (N.imageSmoothingEnabled = !1, N.setTransform(1, 0, 0, 1, 0, 0), N.clearRect(0, 0, i.width, i.height), l && (N.setTransform(a.scale, 0, 0, a.scale, a.panX, a.panY), N.drawImage(l, 0, 0), N.setTransform(1, 0, 0, 1, 0, 0)), o && o.draw(N, c));
  }
  function h() {
    if (!i) return;
    const N = i.getBoundingClientRect();
    i.width = Math.max(1, Math.round(N.width)), i.height = Math.max(1, Math.round(N.height)), a.viewW = i.width, a.viewH = i.height, u();
  }
  function d(N) {
    return !!N && typeof N != "string" && !("dataUrl" in N) && (typeof HTMLImageElement < "u" && N instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && N instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && N instanceof OffscreenCanvas || typeof ImageBitmap < "u" && N instanceof ImageBitmap);
  }
  function x(N) {
    if (d(N)) {
      _(N);
      return;
    }
    const xe = new Image();
    xe.onload = () => _(xe), xe.src = typeof N == "string" ? N : N.dataUrl;
  }
  function _(N) {
    const xe = !a.imgW;
    l = N, a.imgW = N.naturalWidth || N.width, a.imgH = N.naturalHeight || N.height, xe && Dr(a), u();
  }
  function m(N) {
    o = Ts(N) || o, u();
  }
  const f = (N) => {
    const xe = i.getBoundingClientRect();
    return as(a, N.clientX - xe.left, N.clientY - xe.top);
  };
  function g(N) {
    o && (o.onDown(f(N)), u());
  }
  function p(N) {
    o && N.buttons && (o.onMove(f(N)), u());
  }
  function v(N) {
    o && (o.onUp(f(N)), u());
  }
  function y(N) {
    o && (o.onDbl(f(N)), u());
  }
  function w(N) {
    if (!l) return;
    N.preventDefault();
    const xe = i.getBoundingClientRect();
    la(a, N.clientX - xe.left, N.clientY - xe.top, N.deltaY < 0 ? 1.15 : 1 / 1.15), u();
  }
  function E() {
    !o || !o.done() || s.dispatchEvent(new CustomEvent("commit", {
      detail: { tool: o.type, result: o.result() },
      bubbles: !0,
      composed: !0
    }));
  }
  function S() {
    s.dispatchEvent(new CustomEvent("cancel", { detail: {}, bubbles: !0, composed: !0 }));
  }
  ur(() => {
    s.setFrame = x, s.setTool = m, s.getResult = () => o && o.done() ? o.result() : null, h();
    const N = new ResizeObserver(h);
    return N.observe(i), () => N.disconnect();
  });
  var k = {
    get tool() {
      return n();
    },
    set tool(N = "rect") {
      n(N), A();
    },
    get label() {
      return r();
    },
    set label(N = "") {
      r(N), A();
    }
  }, $ = oc(), C = P($), T = P(C), O = P(T, !0);
  D(T);
  var ee = U(T, 4), ze = U(ee, 2);
  D(C);
  var Fe = U(C, 2);
  return is(Fe, (N) => i = N, () => i), D($), W(() => ne(O, r() || n())), q("click", ee, S), q("click", ze, E), q("pointerdown", Fe, g), q("pointermove", Fe, p), q("pointerup", Fe, v), q("dblclick", Fe, y), fr("wheel", Fe, w), V(t, $), oe(k);
}
Me([
  "click",
  "pointerdown",
  "pointermove",
  "pointerup",
  "dblclick"
]);
customElements.define("xi-image-editor", fe(cc, { tool: {}, label: {} }, [], [], { mode: "open" }));
var uc = /* @__PURE__ */ Y('<span class="ico svelte-1v6o256" aria-hidden="true"> </span>'), fc = /* @__PURE__ */ Y("<button><!> <!></button>");
const dc = {
  hash: "svelte-1v6o256",
  code: ".xi-button.svelte-1v6o256 {display:inline-flex;align-items:center;gap:0.4em;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.35em 0.9em;border:1px solid transparent;border-radius:var(--xi-radius, 3px);background:var(--xi-btn-bg, #3b82f6);color:var(--xi-btn-fg, #fff);cursor:pointer;}.xi-button.svelte-1v6o256:hover {background:var(--xi-btn-hover-bg, #2f6fe0);}.xi-button.svelte-1v6o256:focus-visible {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:2px;}.xi-button.secondary.svelte-1v6o256 {background:var(--xi-btn-secondary-bg, #444);color:var(--xi-btn-secondary-fg, #fff);}.xi-button.secondary.svelte-1v6o256:hover {background:var(--xi-btn-secondary-hover-bg, #4f4f4f);}.xi-button.svelte-1v6o256:disabled {opacity:0.5;cursor:default;}.ico.svelte-1v6o256 {font-size:0.9em;line-height:1;}"
};
function hc(t, e) {
  ae(e, !0), ue(t, dc);
  let n = M(e, "secondary", 7, !1), r = M(e, "disabled", 7, !1), s = M(e, "icon", 7, "");
  const i = { add: "＋", play: "▶", "debug-stop": "■", stop: "■" }, a = /* @__PURE__ */ Tt(() => s() ? i[s()] ?? "" : "");
  var l = {
    get secondary() {
      return n();
    },
    set secondary(x = !1) {
      n(x), A();
    },
    get disabled() {
      return r();
    },
    set disabled(x = !1) {
      r(x), A();
    },
    get icon() {
      return s();
    },
    set icon(x = "") {
      s(x), A();
    }
  }, o = fc();
  let c;
  var u = P(o);
  {
    var h = (x) => {
      var _ = uc(), m = P(_, !0);
      D(_), W(() => ne(m, I(a))), V(x, _);
    };
    it(u, (x) => {
      I(a) && x(h);
    });
  }
  var d = U(u, 2);
  return Qi(d, e, "default", {}), D(o), W(() => {
    c = rs(o, 1, "xi-button svelte-1v6o256", null, c, { secondary: n() }), o.disabled = r();
  }), V(t, o), oe(l);
}
customElements.define("xi-button", fe(
  hc,
  {
    secondary: { reflect: !0, type: "Boolean" },
    disabled: { reflect: !0, type: "Boolean" },
    icon: {}
  },
  ["default"],
  [],
  { mode: "open" }
));
var pc = /* @__PURE__ */ Y("<span><!></span>");
const vc = {
  hash: "svelte-e9efnj",
  code: ".xi-badge.svelte-e9efnj {display:inline-flex;align-items:center;font:var(--xi-font, 11px system-ui, sans-serif);font-size:0.85em;line-height:1;padding:0.2em 0.55em;border-radius:var(--xi-radius, 3px);background:var(--xi-badge-bg, #4d4d4d);color:var(--xi-badge-fg, #fff);white-space:nowrap;}.xi-badge.counter.svelte-e9efnj {border-radius:999px;padding:0.2em 0.6em;}"
};
function mc(t, e) {
  ae(e, !0), ue(t, vc);
  let n = M(e, "variant", 7, "");
  var r = {
    get variant() {
      return n();
    },
    set variant(l = "") {
      n(l), A();
    }
  }, s = pc();
  let i;
  var a = P(s);
  return Qi(a, e, "default", {}), D(s), W(() => i = rs(s, 1, "xi-badge svelte-e9efnj", null, i, { counter: n() === "counter" })), V(t, s), oe(r);
}
customElements.define("xi-badge", fe(mc, { variant: { reflect: !0 } }, ["default"], [], { mode: "open" }));
var gc = /* @__PURE__ */ Y('<div class="xi-trace svelte-1m1z2sd"><span class="lbl"> </span> <canvas class="svelte-1m1z2sd"></canvas> <span class="val svelte-1m1z2sd"> </span></div>');
const bc = {
  hash: "svelte-1m1z2sd",
  code: ".xi-trace.svelte-1m1z2sd {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}canvas.svelte-1m1z2sd {width:120px;height:28px;display:block;}.val.svelte-1m1z2sd {min-width:3em;text-align:right;font-variant-numeric:tabular-nums;}"
};
function xc(t, e) {
  ae(e, !0), ue(t, bc);
  let n = M(e, "key", 7, ""), r = M(e, "label", 7, ""), s = M(e, "max", 7, 60);
  const i = e.$$host;
  let a, l = /* @__PURE__ */ qe(null), o = /* @__PURE__ */ qe(ht([]));
  function c() {
    if (!a) return;
    const v = a.getContext && a.getContext("2d");
    if (!v) return;
    const y = a.width = a.clientWidth || 120, w = a.height = a.clientHeight || 28;
    if (v.clearRect(0, 0, y, w), I(o).length < 2) return;
    const E = Math.min(...I(o)), S = Math.max(...I(o)), k = S - E || 1;
    v.beginPath(), I(o).forEach(($, C) => {
      const T = C / (I(o).length - 1) * (y - 2) + 1, O = w - 2 - ($ - E) / k * (w - 4);
      C ? v.lineTo(T, O) : v.moveTo(T, O);
    }), v.strokeStyle = getComputedStyle(i).getPropertyValue("--xi-accent") || "#3b82f6", v.lineWidth = 1.5, v.stroke();
  }
  function u(v) {
    const y = v && v[n()];
    y && (Se(l, y.value, !0), typeof y.value == "number" && Number.isFinite(y.value) && (Se(o, [...I(o), y.value].slice(-s()), !0), c()), i.dispatchEvent(new CustomEvent("sample", { detail: { value: y.value }, bubbles: !0, composed: !0 })));
  }
  ur(() => {
    i.update = u, Object.defineProperty(i, "latest", { get: () => I(l), configurable: !0 }), Object.defineProperty(i, "history", { get: () => I(o).slice(), configurable: !0 }), c();
  });
  const h = (v) => v == null ? "—" : typeof v == "number" ? Number.isInteger(v) ? v : v.toFixed(3) : String(v);
  var d = {
    get key() {
      return n();
    },
    set key(v = "") {
      n(v), A();
    },
    get label() {
      return r();
    },
    set label(v = "") {
      r(v), A();
    },
    get max() {
      return s();
    },
    set max(v = 60) {
      s(v), A();
    }
  }, x = gc(), _ = P(x), m = P(_, !0);
  D(_);
  var f = U(_, 2);
  is(f, (v) => a = v, () => a);
  var g = U(f, 2), p = P(g, !0);
  return D(g), D(x), W(
    (v) => {
      ne(m, r() || n()), ne(p, v);
    },
    [() => h(I(l))]
  ), V(t, x), oe(d);
}
customElements.define("xi-trace", fe(xc, { key: {}, label: {}, max: { type: "Number" } }, [], [], { mode: "open" }));
function de(t, e) {
  this.b = t, this.o = e || 0, this.dv = new DataView(t.buffer, t.byteOffset, t.byteLength);
}
de.prototype.u8 = function() {
  return this.b[this.o++];
};
de.prototype.u16 = function() {
  const t = this.dv.getUint16(this.o, !1);
  return this.o += 2, t;
};
de.prototype.u32 = function() {
  const t = this.dv.getUint32(this.o, !1);
  return this.o += 4, t;
};
de.prototype.u64 = function() {
  const t = this.dv.getUint32(this.o, !1), e = this.dv.getUint32(this.o + 4, !1);
  return this.o += 8, t * 4294967296 + e;
};
de.prototype.str = function(t) {
  const e = new TextDecoder().decode(this.b.subarray(this.o, this.o + t));
  return this.o += t, e;
};
de.prototype.bin = function(t) {
  const e = this.b.subarray(this.o, this.o + t);
  return this.o += t, e;
};
de.prototype.i8 = function() {
  const t = this.dv.getInt8(this.o);
  return this.o += 1, t;
};
de.prototype.i16 = function() {
  const t = this.dv.getInt16(this.o, !1);
  return this.o += 2, t;
};
de.prototype.i32 = function() {
  const t = this.dv.getInt32(this.o, !1);
  return this.o += 4, t;
};
de.prototype.i64 = function() {
  const t = this.dv.getInt32(this.o, !1), e = this.dv.getUint32(this.o + 4, !1);
  return this.o += 8, t * 4294967296 + e;
};
de.prototype.f32 = function() {
  const t = this.dv.getFloat32(this.o, !1);
  return this.o += 4, t;
};
de.prototype.f64 = function() {
  const t = this.dv.getFloat64(this.o, !1);
  return this.o += 8, t;
};
de.prototype.arr = function(t) {
  const e = new Array(t);
  for (let n = 0; n < t; n++) e[n] = this.read();
  return e;
};
de.prototype.map = function(t) {
  const e = {};
  for (let n = 0; n < t; n++) {
    const r = this.read();
    e[r] = this.read();
  }
  return e;
};
de.prototype.read = function() {
  const t = this.u8();
  if (t <= 127) return t;
  if (t >= 224) return t - 256;
  if (t >= 128 && t <= 143) return this.map(t & 15);
  if (t >= 144 && t <= 159) return this.arr(t & 15);
  if (t >= 160 && t <= 191) return this.str(t & 31);
  switch (t) {
    case 192:
      return null;
    case 194:
      return !1;
    case 195:
      return !0;
    case 196:
      return this.bin(this.u8());
    case 197:
      return this.bin(this.u16());
    case 198:
      return this.bin(this.u32());
    case 202:
      return this.f32();
    case 203:
      return this.f64();
    // canonical float64 (pack plane)
    case 204:
      return this.u8();
    case 205:
      return this.u16();
    case 206:
      return this.u32();
    case 207:
      return this.u64();
    case 208:
      return this.i8();
    case 209:
      return this.i16();
    case 210:
      return this.i32();
    case 211:
      return this.i64();
    // canonical int64 (pack plane)
    case 217:
      return this.str(this.u8());
    case 218:
      return this.str(this.u16());
    case 219:
      return this.str(this.u32());
    case 220:
      return this.arr(this.u16());
    case 221:
      return this.arr(this.u32());
    case 222:
      return this.map(this.u16());
    // map16 — a frame with >15 top-level keys
    case 223:
      return this.map(this.u32());
    // map32
    default:
      throw new Error("unsupported msgpack byte 0x" + t.toString(16));
  }
};
const _c = 8;
function yc(t) {
  if (!(t instanceof Uint8Array) || t.length < 8) throw new Error("blob too short");
  if (t[0] !== 88 || t[1] !== 66 || t[2] !== 68 || t[3] !== 49) throw new Error("bad blob magic");
  const e = (t[4] | t[5] << 8 | t[6] << 16 | t[7] << 24) >>> 0;
  if (8 + e > t.length) throw new Error("blob desc_len overrun");
  const n = 8 + e + 63 & -64;
  if (n > t.length) throw new Error("blob payload_off out of range");
  const r = t.subarray(8, 8 + e), s = new de(r, 0).read();
  if (!s || typeof s != "object") throw new Error("blob descriptor is not a map");
  return { t: s.t, desc: s, descBytes: r, payload: t.subarray(n) };
}
function wc(t) {
  const e = t && t.frame || {}, n = {}, r = [], s = [];
  for (const i in e) {
    const a = e[i];
    if (!Array.isArray(a) || a.length !== 2) continue;
    const l = a[0], o = a[1];
    if (l !== _c) {
      n[i] = o;
      continue;
    }
    if (o instanceof Uint8Array) {
      let c;
      try {
        c = yc(o);
      } catch (u) {
        console.warn("XEX1 bad blob", i, u);
        continue;
      }
      s.push({ key: i, t: c.t, descBytes: c.descBytes, payload: c.payload, desc: c.desc }), c.t === "xi/image" && c.desc && r.push({
        key: i,
        t: "xi/image",
        w: c.desc.w,
        h: c.desc.h,
        c: c.desc.c,
        dt: c.desc.dt,
        pixels: c.payload
      });
    } else if (o && typeof o == "object" && o.preview && typeof o.preview == "object") {
      const c = o.preview, u = { key: i, w: c.w, h: c.h, c: c.c };
      c.data instanceof Uint8Array && (u.preview = { w: c.w, h: c.h, c: c.c, enc: c.enc, q: c.q, data: c.data }), r.push(u), s.push({ key: i });
    } else
      n[i] = o;
  }
  return { v: 3, channel: t.channel, seq: t.seq, values: n, images: r, blobs: s, frame: e };
}
function Ec(t) {
  if (!t || t.length < 5 || t[0] !== 88 || t[1] !== 69 || t[2] !== 88 || t[3] !== 49) return null;
  let e;
  try {
    e = new de(t, 4).read();
  } catch (n) {
    return console.warn("XEX1 decode failed", n), null;
  }
  return e && e.v === 3 ? wc(e) : e;
}
const Ss = ["ran", "ok", "ng", "error"], kc = "<async>", Cc = "<root>", Ns = (t, e) => `${t}:${e | 0}`;
function $c(t) {
  const e = t.files || [], n = (t.scopes || []).map(([m, f], g) => ({ i: g, name: m, parent: f < 0 ? null : f })), r = (m) => {
    const f = [];
    for (let g = m; g != null && g >= 0; g = n[g].parent) f.unshift(n[g]);
    return f;
  };
  for (const m of n)
    m.chain = r(m.i), m.tpl = m.chain.map((f) => f.name).join("/");
  const s = (t.sites || []).map(([m, f, g, p], v) => ({
    i: v,
    f: e[m],
    l: f,
    name: g,
    scope: p < 0 ? null : p,
    key: Ns(e[m], f),
    dup: 1
  })), i = /* @__PURE__ */ new Map();
  for (const m of s) {
    const f = `${m.scope}|${m.name}`;
    i.has(f) || i.set(f, []), i.get(f).push(m);
  }
  for (const m of i.values())
    m.sort((f, g) => f.f < g.f ? -1 : f.f > g.f ? 1 : f.l - g.l), m.forEach((f, g) => {
      f.dup = g + 1;
    });
  const a = (m) => m.dup > 1 ? `${m.name}#${m.dup}` : m.name;
  for (const m of s) {
    const f = m.scope == null ? [] : n[m.scope].chain;
    m.tpl = [...f.map((g) => g.name), a(m)].join("/");
  }
  const l = (m, f) => m == null ? "" : n[m].chain.map((g, p) => g.name === kc ? g.name : `${g.name}[${f[p]}]`).join("/") + "/", o = (t.steps || []).map(([m, f, g, p, v, y], w) => {
    const E = s[m], S = l(E.scope, f);
    return {
      i: w,
      site: m,
      siteKey: E.key,
      f: E.f,
      l: E.l,
      name: E.name,
      tpl: E.tpl,
      chain: f,
      k: g,
      t0: p,
      dt: v,
      s: Ss[y] ?? "ran",
      path: S + a(E) + (g > 1 ? `~${g}` : ""),
      prefix: S
    };
  }), c = (t.csites || []).map(([m, f, g, p, v], y) => ({ i: y, f: e[m], l: f, name: g, code: p, unit: v, key: Ns(e[m], f) })), u = (t.checks || []).map(([m, f, g, p, v, y], w) => {
    const E = c[m], S = o[f];
    return {
      i: w,
      csite: m,
      siteKey: E.key,
      step: f,
      name: E.name,
      code: E.code,
      unit: E.unit,
      v: g,
      op: p,
      lim: v ?? void 0,
      ok: !!y,
      path: `${S ? S.path : Cc}:${E.name}`
    };
  }), h = (t.vals || []).map(([m, f, g]) => {
    var p;
    return { step: m, path: (p = o[m]) == null ? void 0 : p.path, k: f, v: g };
  }), d = (t.shows || []).map(([m, f, g, p, v]) => {
    var y;
    return { step: m, path: (y = o[m]) == null ? void 0 : y.path, k: f, t: g, w: p, h: v };
  }), x = (t.iters || []).map(([m, f, g, p]) => ({
    scope: m,
    tpl: n[m].tpl,
    chain: f,
    label: g ?? null,
    s: Ss[p] ?? "ran",
    prefix: l(m, f)
  })), _ = t.verdict;
  return {
    schema: t.schema,
    level: t.level,
    run: t.run,
    runUid: t.run_uid,
    ts: t.ts,
    ref: t.ref ?? null,
    phash: t.phash ?? "",
    file: e[t.file ?? 0],
    files: e,
    scopes: n,
    sites: s,
    csites: c,
    steps: o,
    checks: u,
    vals: h,
    shows: d,
    iters: x,
    verdict: _ ? {
      code: _.code,
      msg: _.msg,
      src: _.src,
      step: _.step ?? null,
      check: _.check ?? null,
      path: _.step != null && o[_.step] ? o[_.step].path : null
    } : null,
    trunc: t.trunc ?? null,
    crashed: t.crashed === 1
  };
}
const ca = "xi.steps";
function Tc(t) {
  if (typeof t == "string")
    try {
      const e = JSON.parse(t);
      return e && e.schema === "xi.trace/1" ? Sc(e) : !e || e.v !== 1 || !Array.isArray(e.steps) ? void 0 : e;
    } catch {
      return;
    }
}
function Sc(t) {
  const e = $c(t), n = [...e.steps].sort((s, i) => s.t0 - i.t0 || s.i - i.i).map((s) => {
    const i = { p: s.path, f: s.f, l: s.l, s: s.s === "ng" || s.s === "error" ? "ng" : "ok" };
    return s.s === "error" && (i.x = 1), i;
  }), r = { v: 1, run: e.run, steps: n };
  return e.crashed && (r.x = 1), e.trunc && (r.trunc = 1), r;
}
function Nc(t) {
  return Tc(t && t.trace);
}
const Ac = [88, 69, 88, 49];
function Mc(t, e = ca) {
  let n;
  if (t instanceof Uint8Array) n = t;
  else if (t instanceof ArrayBuffer) n = new Uint8Array(t);
  else if (t && ArrayBuffer.isView(t)) n = new Uint8Array(t.buffer, t.byteOffset, t.byteLength);
  else return;
  if (n.length < 8) return;
  for (let s = 0; s < 4; s++) if (n[s] !== Ac[s]) return;
  if (!Ic(n.subarray(0, 512), e)) return;
  let r;
  try {
    r = Ec(n);
  } catch {
    return;
  }
  if (!(!r || r.channel !== e))
    return Nc(r.values);
}
function Ic(t, e) {
  const n = e.length;
  e: for (let r = 0; r + n <= t.length; r++) {
    for (let s = 0; s < n; s++) if (t[r + s] !== e.charCodeAt(s)) continue e;
    return !0;
  }
  return !1;
}
const ua = (t) => String(t || "").replace(/\\/g, "/").toLowerCase(), fa = (t) => {
  const e = String(t || "").replace(/\\/g, "/");
  return e.slice(e.lastIndexOf("/") + 1);
}, Oc = (t, e) => `${ua(t)}:${e | 0}`;
function Pr(t) {
  return t && t.x === 1 ? t.steps.find((e) => e.x === 1) : void 0;
}
class Lc {
  constructor({ learn: e = !0 } = {}) {
    this.learn = e, this.seeds = [], this.reset();
  }
  /** Forget the runs and what traces taught; seeded nodes stay (re-applied). */
  clearRuns() {
    const e = this.seeds;
    this.reset(), this.seed(e);
  }
  /** Forget everything, seeds included. */
  reset() {
    this.seeds = [], this._clearNodes(), this.shown = void 0, this.crash = void 0, this.crashDismissed = !1;
  }
  /** Replace the seeds (a rescan) and rebuild the node set; runs are kept. */
  reseed(e) {
    if (this.seeds = [], this._clearNodes(), this.seed(e), this.learn && this.shown) for (const n of this.shown.steps) this._site(n.p, n.f, n.l);
  }
  _clearNodes() {
    this.paths = /* @__PURE__ */ new Map(), this.files = /* @__PURE__ */ new Map(), this.version = (this.version || 0) + 1;
  }
  _fileIdx(e) {
    const n = ua(e);
    return this.files.has(n) || this.files.set(n, this.files.size), this.files.get(n);
  }
  _site(e, n, r, s = !1) {
    const i = String(e ?? ""), a = r | 0, l = Oc(n, a);
    let o = this.paths.get(i);
    if (!o) {
      if (!s && !this.learn) return;
      o = { path: i, file: String(n || ""), line: a, fileIdx: this._fileIdx(n), seeded: s, sites: /* @__PURE__ */ new Set([l]) }, this.paths.set(i, o), this.version++;
      return;
    }
    if (!s && o.seeded || o.sites.has(l)) return;
    o.sites.add(l);
    const c = this._fileIdx(n);
    (c < o.fileIdx || c === o.fileIdx && a < o.line) && (o.file = String(n || ""), o.line = a, o.fileIdx = c, this.version++);
  }
  /** Seed known sites (e.g. a host-side static scan): [{p|path|name, f|file, l|line}]. */
  seed(e) {
    for (const n of e || [])
      this.seeds.push(n), this._site(n.p ?? n.path ?? n.name, n.f ?? n.file, n.l ?? n.line, !0);
  }
  /** Fold one trace in. Returns "crash" (a crashed run's trace, now shown),
   *  "run" (a normal run, now shown) or "old": with parallel dispatch a run can
   *  arrive AFTER a newer one — it never replaces the newer shown run (an older
   *  crash still updates the banner if it is the newest crash). Run ids restart
   *  per backend process: hosts call clearRuns() on a restart / recompile. */
  apply(e) {
    const n = Number(e.run), r = e.x === 1;
    if (r && (!this.crash || n > Number(this.crash.run)) && (this.crash = e, this.crashDismissed = !1), this.shown && n < Number(this.shown.run)) return "old";
    for (const s of e.steps) this._site(s.p, s.f, s.l);
    return this.shown = e, r ? "crash" : "run";
  }
  /** Hide the "last crash" banner until the next crash. */
  dismissCrash() {
    this.crashDismissed = !0;
  }
  /** The step an exception escaped from in the latest crashed run (or undefined). */
  crashStep() {
    return Pr(this.crash);
  }
  /** The older crash still worth knowing about (not the shown run, not dismissed). */
  bannerCrash() {
    const e = this.crash;
    return e && !this.crashDismissed && (!this.shown || e.run !== this.shown.run) ? e : void 0;
  }
  /** Paths marked at more than one site: [{path, sites}] (a host may warn). */
  dupes() {
    return [...this.paths.values()].filter((e) => e.sites.size > 1).map((e) => ({ path: e.path, sites: e.sites.size }));
  }
  /** Steps of the shown run whose path is no node (learn:false hosts list them). */
  unmatched() {
    return this.shown ? this.shown.steps.filter((e) => !this.paths.has(String(e.p ?? ""))) : [];
  }
  /** Nodes in code order (file first-seen, then line), one per path, each with
   *  its status from the SHOWN run: "ok" | "ng" | "none", and `threw` when the
   *  shown run is a crashed one and threw in that step. A path listed at two
   *  sites is "ng" (threw) if either is. */
  nodes() {
    const e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Set(), r = this.shown;
    if (r) for (const s of r.steps) {
      const i = String(s.p ?? "");
      s.s === "ng" ? e.set(i, "ng") : e.has(i) || e.set(i, "ok"), r.x === 1 && s.x === 1 && n.add(i);
    }
    return [...this.paths.values()].sort((s, i) => s.fileIdx - i.fileIdx || s.line - i.line).map((s) => ({
      key: s.path,
      path: s.path,
      name: s.path,
      file: s.file,
      base: fa(s.file),
      line: s.line,
      sites: s.sites.size,
      status: e.get(s.path) || "none",
      threw: n.has(s.path)
    }));
  }
}
let Dc = 0;
const da = () => Math.random().toString(36).slice(2, 10), As = /* @__PURE__ */ new WeakMap(), Ms = (t) => {
  const e = t && t.ws;
  if (!e) return "";
  let n = As.get(e);
  return n || (n = "web-" + da(), As.set(e, n)), n;
}, Rc = `
  :host { display:block; box-sizing:border-box; height:100%; overflow:auto;
          --xi-ok:#3ad17a; --xi-ng:#ff5b5b; --xi-none:#8b949e;
          background:var(--xi-bg,#1e1e1e); color:var(--xi-fg,#ddd);
          font:13px/1.4 system-ui,sans-serif; }
  .wrap { padding:8px 10px; }
  .bar { display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:8px; }
  .run { font-weight:600; }
  .pill { font-size:11px; padding:1px 7px; border-radius:9px; border:1px solid currentColor; opacity:.85; }
  .pill.live { color:var(--xi-ok); } .pill.waiting { color:#9ad; }
  .pill.stale, .pill.down { color:#ffb454; }
  .note { font-size:12px; color:#999; }
  .crash { display:none; margin:0 0 8px; padding:4px 8px; font-size:12px;
           border-left:3px solid var(--xi-ng); background:#ff5b5b1a; }
  .crash.on { display:block; }
  section + section { margin-top:10px; }
  .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(150px,1fr)); gap:8px; }
  .node { all:unset; box-sizing:border-box; cursor:pointer; display:grid;
          grid-template-columns:16px 1fr; column-gap:6px; align-items:center; min-width:0;
          padding:7px 10px; border-radius:6px; border:1px solid #444; border-left-width:4px;
          background:#262626; }
  .node:hover, .node:focus-visible { outline:1px solid #6aa0ff; }
  .ic { font-weight:700; text-align:center; }
  .nm { font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .loc { grid-column:2; font-size:11px; color:#999; font-family:ui-monospace,Consolas,monospace;
         overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .node.ok   { border-left-color:var(--xi-ok); }   .node.ok .ic   { color:var(--xi-ok); }
  .node.ng   { border-left-color:var(--xi-ng); background:#3a2222; } .node.ng .ic { color:var(--xi-ng); }
  .node.none { border-left-color:var(--xi-none); opacity:.6; } .node.none .ic { color:var(--xi-none); }
  .node.threw .nm::after { content:" ⚠"; color:var(--xi-ng); }
  .wrap.stale .node { opacity:.45; border-style:dashed; }
  .empty { color:#999; font-size:12px; padding:6px 0; }
  code { font-family:ui-monospace,Consolas,monospace; }
`, Pc = { ok: "✓", ng: "✕", none: "–" }, Bc = { ok: "ran ok", ng: "NG", none: "not run" };
class Hc extends HTMLElement {
  constructor() {
    super(), this._model = new Lc(), this._offs = [], this._client = null, this._owner = "xi-step-map#" + ++Dc + "-" + da(), this._subscribedOn = null, this._conn = "none", this._stale = !1, this._note = "", this._builtVersion = -1, this._btns = /* @__PURE__ */ new Map(), this._raf = 0;
    const e = this.attachShadow({ mode: "open" });
    e.innerHTML = `<style>${Rc}</style><div class="wrap">
      <div class="bar"><span class="run"></span><span class="pill"></span><span class="note"></span></div>
      <div class="crash"></div><div class="body"></div></div>`, this._wrap = e.querySelector(".wrap"), this._runEl = e.querySelector(".run"), this._pill = e.querySelector(".pill"), this._noteEl = e.querySelector(".note"), this._crashEl = e.querySelector(".crash"), this._body = e.querySelector(".body"), this._body.addEventListener("click", (n) => {
      const r = n.target.closest && n.target.closest(".node"), s = r && this._nodeByKey(r.dataset.key);
      s && this.dispatchEvent(new CustomEvent(
        "xi-step-select",
        { detail: { path: s.path, file: s.file, line: s.line }, bubbles: !0, composed: !0 }
      ));
    });
  }
  get sink() {
    return this.getAttribute("sink") || "expose";
  }
  get channel() {
    return this.getAttribute("channel") || ca;
  }
  connectedCallback() {
    this._client && !this._offs.length && (this.client = this._client), this._render();
  }
  disconnectedCallback() {
    this._offs.forEach((e) => e()), this._offs = [], this._unsubscribe(this._client), this._raf && ((globalThis.cancelAnimationFrame || clearTimeout)(this._raf), this._raf = 0);
  }
  // ---- transport -----------------------------------------------------------
  get client() {
    return this._client;
  }
  set client(e) {
    if (this._offs.forEach((n) => n()), this._offs = [], this._client && this._client !== e && this._unsubscribe(this._client), this._client = e || null, this._conn = "none", !e || !this.isConnected) {
      this._schedule();
      return;
    }
    this._offs.push(
      e.onBinary((n) => this.feedFrame(n)),
      e.onOpen(() => {
        this._conn = "open", this._subscribe(), this._schedule();
      }),
      e.onClose(() => {
        this._conn = "closed", this._model.shown && (this._stale = !0), this._schedule();
      })
    ), typeof e.onEvent == "function" && this._offs.push(e.onEvent((n) => {
      n && n.name === "compile_finished" && n.data && n.data.ok !== !1 && (this._model.clearRuns(), this._stale = !1, this._schedule());
    })), e.ws && e.ws.readyState === 1 && (this._conn = "open", this._subscribe()), this._schedule();
  }
  async _subscribe() {
    const e = this._client;
    if (e) {
      this._subscribedOn = e;
      try {
        const n = await e.exchange(this.sink, {
          command: "subscribe",
          channels: [this.channel],
          owner: this._owner,
          session: Ms(e)
        });
        if (e !== this._client) return;
        this._note = n && n.ok === !1 ? `subscribe refused by “${this.sink}”` : "";
      } catch (n) {
        if (e !== this._client) return;
        this._note = `no “${this.sink}” instance answered (${n && n.message || n}) — add an expose instance named “${this.sink}”`;
      }
      this._schedule();
    }
  }
  // Release this element's ref (fire-and-forget; nothing to do on a closed
  // socket: the next connection's session drops it on the expose side).
  _unsubscribe(e) {
    !e || this._subscribedOn !== e || !e.ws || e.ws.readyState !== 1 || (this._subscribedOn = null, Promise.resolve().then(() => e.exchange(this.sink, {
      command: "unsubscribe",
      channels: [this.channel],
      owner: this._owner,
      session: Ms(e)
    })).catch(() => {
    }));
  }
  // ---- data ----------------------------------------------------------------
  /** A raw binary frame; returns true when it was an xi.steps trace. */
  feedFrame(e) {
    const n = Mc(e, this.channel);
    return n ? (this.feedTrace(n), !0) : !1;
  }
  feedTrace(e) {
    !e || !Array.isArray(e.steps) || (this._stale && this._model.shown && Number(e.run) < Number(this._model.shown.run) && this._model.clearRuns(), this._model.apply(e) !== "old" && (this._stale = !1), this._schedule());
  }
  set markers(e) {
    this._model.seed(e), this._schedule();
  }
  reset() {
    this._model.reset(), this._stale = !1, this._schedule();
  }
  get nodes() {
    return this._model.nodes();
  }
  get run() {
    return this._model.shown ? this._model.shown.run : null;
  }
  /** "empty" (no trace yet) | "live" | "stale" (map from a dropped connection). */
  get state() {
    return this._stale ? "stale" : this._model.shown ? "live" : "empty";
  }
  _nodeByKey(e) {
    return this._model.nodes().find((n) => n.key === e);
  }
  // ---- render --------------------------------------------------------------
  _schedule() {
    if (this._raf) return;
    const e = globalThis.requestAnimationFrame || ((n) => setTimeout(n, 16));
    this._raf = e(() => {
      this._raf = 0, this._render();
    });
  }
  _render() {
    const e = this._model, n = e.shown, r = e.nodes();
    this._builtVersion !== e.version && this._build(r);
    for (const c of r) {
      const u = this._btns.get(c.key);
      if (!u) continue;
      u.className = `node ${c.status}` + (c.threw ? " threw" : ""), u.querySelector(".ic").textContent = Pc[c.status];
      const h = Bc[c.status] + (c.threw ? ", threw" : "");
      u.title = `${c.path} — ${h}
${c.file}:${c.line}`, u.setAttribute("aria-label", `${c.path}: ${h}`);
    }
    const s = n ? n.steps.filter((c) => c.s === "ng" && c.x !== 1).length : 0, i = Pr(n);
    this._runEl.textContent = n ? `Run ${n.run} · ${n.steps.length} step(s) ran · ` + (n.x === 1 ? i ? `threw in “${i.p}”` : "threw before any step" : s ? s + " NG" : "all ok") : "No run yet";
    const a = this._stale ? this._conn === "open" ? ["stale", "stale — waiting for a run"] : ["down", "disconnected — stale"] : this._conn === "closed" ? ["down", "disconnected"] : this._conn === "open" ? n ? ["live", "live"] : ["waiting", "waiting for a run"] : n ? ["live", "fed"] : ["waiting", this._client ? "connecting" : "no data source"];
    this._pill.className = `pill ${a[0]}`, this._pill.textContent = a[1], this._wrap.classList.toggle("stale", this._stale), this._noteEl.textContent = this._note + (n && n.trunc ? (this._note ? " · " : "") + "trace truncated (too many sites)" : "");
    const l = e.bannerCrash(), o = Pr(l);
    this._crashEl.classList.toggle("on", !!l), this._crashEl.textContent = l ? `Last crash: run ${l.run} threw` + (o ? ` in step “${o.p}” (${fa(o.f)}:${o.l})` : " before any step") + "." : "";
  }
  _build(e) {
    this._builtVersion = this._model.version, this._btns.clear();
    const n = this.ownerDocument || document;
    if (this._body.replaceChildren(), !e.length) {
      const i = n.createElement("div");
      i.className = "empty", i.innerHTML = `No steps yet. They appear with the first <code>${Is(this.channel)}</code> trace from the
        <code>${Is(this.sink)}</code> instance — the script needs <code>XI_STEP_RUN()</code> + <code>XI_STEP("…")</code> markers.`, this._body.appendChild(i);
      return;
    }
    const r = n.createElement("section"), s = n.createElement("div");
    s.className = "grid";
    for (const i of e) {
      const a = n.createElement("button");
      a.type = "button", a.dataset.key = i.key, a.innerHTML = '<span class="ic"></span><span class="nm"></span><span class="loc"></span>', a.querySelector(".nm").textContent = i.name, a.querySelector(".loc").textContent = `${i.base}:${i.line}`, s.appendChild(a), this._btns.set(i.key, a);
    }
    r.appendChild(s), this._body.appendChild(r);
  }
}
const Is = (t) => String(t).replace(/[&<>"']/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[e]);
customElements.get("xi-step-map") || customElements.define("xi-step-map", Hc);
const zc = 4003, Fc = /\d+\.\d+\.\d+/;
function Os(t, e) {
  const n = t && typeof t.code == "number" ? t.code : null, r = t && t.reason || "";
  return e && e.busy ? { busy: !0, code: n, reason: "single-client-busy" } : n === zc || /single-client-busy/i.test(r) ? { busy: !0, code: n, reason: r || "single-client-busy" } : { busy: !1, code: n, reason: r };
}
class Pu {
  /**
   * @param {string} url  e.g. "ws://127.0.0.1:7823/"
   * @param {{WebSocketImpl?: any}} [opts]  inject a WebSocket impl (node tests)
   */
  constructor(e, n = {}) {
    if (this.url = e, this._WS = n.WebSocketImpl || (typeof WebSocket < "u" ? WebSocket : null), !this._WS) throw new Error("no WebSocket implementation (pass opts.WebSocketImpl in node)");
    this.ws = null, this._id = 0, this._pending = /* @__PURE__ */ new Map(), this._listeners = {
      // type -> Set<cb>
      instances: /* @__PURE__ */ new Set(),
      log: /* @__PURE__ */ new Set(),
      event: /* @__PURE__ */ new Set(),
      binary: /* @__PURE__ */ new Set(),
      open: /* @__PURE__ */ new Set(),
      close: /* @__PURE__ */ new Set()
    };
  }
  // Open the socket; resolves once it's open. If opts.checkVersion is set, also
  // runs `cmd:version` and rejects on mismatch (fail-fast on protocol drift).
  //   checkVersion: true | RegExp | string | (info) => boolean
  //     true       → test info.version against the canonical XI_VERSION_RE
  //     RegExp/str → test/compare info.version
  //     function   → the caller decides from the full version info object
  // Emits an `open` event on connect and a `close` event on disconnect; the close
  // payload is {busy, code, reason} (busy = single-client rejection, see
  // classifyClose). Rejects on any failure BEFORE open (bad URL, refused, 503
  // busy) with an Error carrying `.busy`/`.reason`, so a caller that never got an
  // `open` still gets one settled promise.
  //
  // opts.retry (opt-in) re-attempts a BEFORE-open failure (refused / closed
  // before open):
  //   retry: { attempts, delayMs, busy }
  //     attempts → total tries incl. the first (default 1 = no retry)
  //     delayMs  → wait between tries (default 0)
  //     busy     → also wait out a single-client-busy reject (default true —
  //                the slot is held by another client and frees when they leave);
  //                set false to surface a busy reject immediately.
  // A post-open failure (version mismatch) is NOT retried — retrying can't fix a
  // wrong build. With no `retry` the semantics are exactly the single-attempt
  // default. Auto-reconnect (after a healthy connection later drops) is still the
  // caller's job; retry only covers the initial connect.
  connect(e = {}) {
    const { retry: n } = e;
    if (!n) return this._connectOnce(e);
    const r = Math.max(1, Number(n.attempts) || 1), s = Math.max(0, Number(n.delayMs) || 0), i = n.busy !== !1;
    return (async () => {
      let a;
      for (let l = 1; l <= r; l++)
        try {
          return await this._connectOnce(e);
        } catch (o) {
          if (a = o, !(o && o.beforeOpen && (i || !o.busy)) || l >= r) throw o;
          s > 0 && await new Promise((u) => setTimeout(u, s));
        }
      throw a;
    })();
  }
  // One connection attempt — the original single-shot connect. `connect()` wraps
  // this with the optional retry loop; everything else calls it directly.
  _connectOnce(e = {}) {
    return new Promise((n, r) => {
      let s, i = !1;
      try {
        s = new this._WS(this.url);
      } catch (c) {
        this._emit("close", { busy: !1, code: null, reason: c && c.message || "connect failed" }), r(c);
        return;
      }
      s.binaryType = "arraybuffer", this.ws = s;
      let a = null;
      typeof s.on == "function" && s.on("unexpected-response", (c, u) => {
        const h = u && u.headers && u.headers["x-xi-reason"];
        a = {
          statusCode: u && u.statusCode,
          reason: h,
          busy: u && u.statusCode === 503 && h === "single-client-busy"
        };
        try {
          typeof s.terminate == "function" ? s.terminate() : s.close();
        } catch {
        }
      }), s.onmessage = (c) => this._onMessage(c);
      let l = !1;
      const o = (c) => {
        if (l) return;
        l = !0;
        const u = Os(c, a);
        this._emit("close", u);
        const h = new Error(u.busy ? "single-client-busy: another client owns the backend" : "connection failed before open");
        h.busy = u.busy, h.reason = u.reason, h.code = u.code, h.beforeOpen = !0, r(h);
      };
      s.onerror = () => {
        for (const { reject: c } of this._pending.values()) c(new Error("socket error"));
        this._pending.clear(), i || o(null);
      }, s.onclose = (c) => {
        for (const { reject: u } of this._pending.values()) u(new Error("socket closed"));
        if (this._pending.clear(), !i) {
          o(c);
          return;
        }
        this._emit("close", Os(c, a));
      }, s.onopen = async () => {
        i = !0, this._emit("open", { url: this.url });
        try {
          if (e.checkVersion) {
            const c = await this.cmd("version"), u = c && c.version, h = e.checkVersion === !0 ? Fc : e.checkVersion;
            if (!(typeof h == "function" ? h(c) : h instanceof RegExp ? h.test(u) : u === h)) {
              r(new Error(`backend version mismatch: got ${u}`)), s.close();
              return;
            }
          }
          n(this);
        } catch (c) {
          r(c);
        }
      };
    });
  }
  _onMessage(e) {
    const n = e.data;
    if (n instanceof ArrayBuffer || typeof Buffer < "u" && n instanceof Buffer) {
      this._emit("binary", n);
      return;
    }
    let r;
    try {
      r = JSON.parse(typeof n == "string" ? n : n.toString());
    } catch {
      return;
    }
    if (r.type === "rsp") {
      const s = this._pending.get(r.id);
      s && (this._pending.delete(r.id), r.ok ? s.resolve(this._parseData(r.data)) : s.reject(new Error(r.error || "command failed")));
      return;
    }
    this._listeners[r.type] && this._emit(r.type, r);
  }
  _parseData(e) {
    if (typeof e != "string") return e;
    const n = e.trim();
    if (n.startsWith("{") || n.startsWith("["))
      try {
        return JSON.parse(n);
      } catch {
      }
    return e;
  }
  // --- request/response ---------------------------------------------------
  cmd(e, n) {
    const r = ++this._id;
    return new Promise((s, i) => {
      this._pending.set(r, { resolve: s, reject: i });
      const a = { type: "cmd", id: r, name: e };
      n !== void 0 && (a.args = n);
      try {
        this.ws.send(JSON.stringify(a));
      } catch (l) {
        this._pending.delete(r), i(l);
      }
    });
  }
  // --- convenience verbs --------------------------------------------------
  ping() {
    return this.cmd("ping");
  }
  version() {
    return this.cmd("version");
  }
  listInstances() {
    return this.cmd("list_instances");
  }
  getInstanceDef(e) {
    return this.cmd("get_instance_def", { name: e });
  }
  setInstanceDef(e, n) {
    return this.cmd("set_instance_def", { name: e, def: n });
  }
  exchange(e, n) {
    return this.cmd("exchange_instance", { name: e, cmd: n });
  }
  // Single-parameter set (doc 31): a named script param → raw JSON value; the
  // plugin validates (rsp ok / error). Used by the manifest param-panel.
  setParam(e, n) {
    return this.cmd("set_param", { name: e, value: n });
  }
  getState(e) {
    return this.cmd("get_state", { name: e });
  }
  prepareInstance(e, n, r) {
    const s = { name: e, def: n };
    return r !== void 0 && (s.folder = r), this.cmd("prepare_instance", s);
  }
  // sel: { instances?, group?, plugin? }
  commitGroup(e) {
    return this.cmd("commit_group", e);
  }
  run(e) {
    return this.cmd("run", e);
  }
  // --- subscriptions (return an unsubscribe fn) ---------------------------
  on(e, n) {
    const r = this._listeners[e];
    if (!r) throw new Error(`unknown event type: ${e}`);
    return r.add(n), () => r.delete(n);
  }
  onInstances(e) {
    return this.on("instances", e);
  }
  onLog(e) {
    return this.on("log", e);
  }
  onEvent(e) {
    return this.on("event", e);
  }
  // Raw binary passthrough: handler(data) gets the ArrayBuffer/Buffer untouched.
  onBinary(e) {
    return this.on("binary", e);
  }
  // Connection lifecycle. onOpen(cb): cb({url}). onClose(cb): cb({busy, code,
  // reason}) — `busy` true means single-client rejection (retry when they leave).
  onOpen(e) {
    return this.on("open", e);
  }
  onClose(e) {
    return this.on("close", e);
  }
  _emit(e, n) {
    for (const r of this._listeners[e])
      try {
        r(n);
      } catch {
      }
  }
  close() {
    try {
      this.ws && this.ws.close();
    } catch {
    }
  }
  // Hard close: destroy the socket now (node `ws`: terminate(), no close
  // handshake; a browser WebSocket has no terminate and falls back to close())
  // and reject every in-flight cmd immediately. A graceful close() leaves them
  // pending until the peer answers the close frame — up to the `ws` lib's 30 s
  // close timeout against a half-dead peer. Each pending cmd is rejected exactly
  // once: the map is emptied here, so the socket's later error/close handlers
  // find nothing left to reject. The `close` lifecycle event still fires from
  // the socket's own close handler.
  terminate(e = "socket terminated") {
    const n = [...this._pending.values()];
    this._pending.clear();
    const r = this.ws;
    try {
      r && (typeof r.terminate == "function" ? r.terminate() : r.close());
    } catch {
    }
    for (const { reject: s } of n) s(new Error(e));
  }
}
function jc(t) {
  return t && typeof t == "object" && !Array.isArray(t) ? { ...t, type: "status" } : { type: "status", value: t };
}
function qc(t) {
  return !!(t && t.type === "exchange" && t.cmd);
}
const Ls = "__xi_vscode_state__";
function Uc(t = {}) {
  const { client: e, instance: n, onSend: r } = t, s = t.win || globalThis;
  if (!e || typeof e.exchange != "function")
    throw new Error("createVsCodeApi: opts.client needs an exchange(instance, cmd) method");
  if (!n) throw new Error("createVsCodeApi: opts.instance (the panel's instance id) is required");
  return {
    // The panel's ONLY outbound channel. Non-exchange messages are ignored (the
    // real host bridge only forwards exchange; other verbs are host details).
    postMessage(i) {
      if (qc(i)) {
        if (r)
          try {
            r(i.cmd);
          } catch {
          }
        Promise.resolve().then(() => e.exchange(n, i.cmd)).then((a) => s.postMessage(jc(a), "*")).catch((a) => s.postMessage({ type: "status", error: String(a && a.message || a) }, "*"));
      }
    },
    getState() {
      try {
        const i = s.sessionStorage && s.sessionStorage.getItem(Ls);
        return i ? JSON.parse(i) : null;
      } catch {
        return null;
      }
    },
    setState(i) {
      try {
        s.sessionStorage && s.sessionStorage.setItem(Ls, JSON.stringify(i));
      } catch {
      }
      return i;
    }
  };
}
function Bu(t = {}) {
  const e = t.win || globalThis, n = Uc(t), r = e.acquireVsCodeApi;
  return e.acquireVsCodeApi = () => n, {
    api: n,
    uninstall() {
      if (r) e.acquireVsCodeApi = r;
      else
        try {
          delete e.acquireVsCodeApi;
        } catch {
          e.acquireVsCodeApi = void 0;
        }
    }
  };
}
const Ds = {
  slider: "xi-slider",
  numpad: "xi-number",
  // + touch keypad, see the numpad attribute below
  stepper: "xi-stepper",
  toggle: "xi-toggle",
  dropdown: "xi-dropdown",
  radio: "xi-radio",
  text: "xi-text",
  file: "xi-file",
  color: "xi-color",
  range: "xi-range"
}, os = /* @__PURE__ */ new Map();
function Wc(t, e) {
  os.set(t, e);
}
function Hu(t) {
  os.delete(t);
}
function Vc(t, e, { label: n, min: r, max: s, step: i }, a) {
  const l = t.createElement(e);
  n && l.setAttribute("label", n);
  for (const [o, c] of [["min", r], ["max", s], ["step", i]])
    c != null && l.setAttribute(o, String(c));
  return l.addEventListener("change", (o) => a(o.detail.value, l)), l;
}
async function zu(t, e) {
  const { client: n, instance: r, widgets: s } = e, i = t.ownerDocument || globalThis.document, a = await n.getInstanceDef(r) || {}, l = a.$schema;
  if (!l) return null;
  const o = {};
  for (const [p, v] of Object.entries(a))
    p !== "$schema" && p !== "$v" && p !== "$rev" && (o[p] = v);
  const c = [], u = [], h = async (p, v) => {
    o[p] = v;
    try {
      await n.setInstanceDef(r, { ...o });
    } catch {
    }
    t.dispatchEvent(new CustomEvent("xi-change", { detail: { key: p, value: v }, bubbles: !0 }));
  }, d = (p, v) => {
    v.span && (p.style.gridColumn = `span ${v.span}`), v.rows && (p.style.gridRow = `span ${v.rows}`);
  }, x = (p, v) => {
    if (p) {
      if (p.type === "control") return g(p, v);
      if (p.type === "tabs" || p.children && p.children.some((y) => y.type === "tab"))
        return _(p, v);
      if (p.type === "grid") return m(p, v);
      if (p.type === "section") return f(p, v);
      for (const y of p.children || []) x(y, v);
    }
  }, _ = (p, v) => {
    const y = (p.children || []).filter((k) => k.type === "tab"), w = i.createElement("div");
    w.className = "xi-tabs";
    const E = i.createElement("div");
    E.className = "xi-tabbar";
    const S = [];
    y.forEach((k, $) => {
      const C = i.createElement("button");
      C.className = "xi-tab", C.type = "button", C.textContent = k.title || `Tab ${$ + 1}`;
      const T = i.createElement("div");
      T.className = "xi-tabpanel", T.style.display = $ === 0 ? "" : "none", $ === 0 && C.classList.add("active"), C.addEventListener("click", () => {
        S.forEach((O, ee) => {
          O.panel.style.display = ee === $ ? "" : "none", O.btn.classList.toggle("active", ee === $);
        });
      });
      for (const O of k.children || []) x(O, T);
      E.appendChild(C), w.appendChild(T), S.push({ btn: C, panel: T });
    }), w.insertBefore(E, w.firstChild), v.appendChild(w);
  }, m = (p, v) => {
    const y = i.createElement("div");
    y.className = "xi-grid", y.style.display = "grid", y.style.gridTemplateColumns = `repeat(${p.columns || 12}, 1fr)`;
    for (const w of p.children || []) x(w, y);
    v.appendChild(y);
  }, f = (p, v) => {
    const y = i.createElement("section");
    if (y.className = "xi-section", p.collapsed && (y.dataset.collapsed = "1"), p.title) {
      const E = i.createElement("h3");
      E.className = "xi-section-title", E.textContent = p.title, y.appendChild(E);
    }
    const w = i.createElement("div");
    w.className = "xi-section-body";
    for (const E of p.children || []) x(E, w);
    y.appendChild(w), d(y, p), v.appendChild(y);
  }, g = (p, v) => {
    const y = p.widget, w = s && y in s ? s[y] : os.get(y);
    if (typeof w == "function") {
      const C = w(p, { doc: i, client: n, instance: r, state: o, pushDef: h }), T = C && C.el ? C : { el: C };
      if (!T.el) return;
      d(T.el, p), v.appendChild(T.el), T.update && c.push({ update: T.update }), T.destroy && u.push(T.destroy);
      return;
    }
    const E = typeof w == "string";
    if (!E && (y === "title" || y === "label")) {
      const C = i.createElement(y === "title" ? "h4" : "p");
      C.className = y === "title" ? "xi-title" : "xi-label", C.textContent = p.label || "", d(C, p), v.appendChild(C);
      return;
    }
    if (!E && y === "divider") {
      const C = i.createElement("hr");
      C.className = "xi-divider", v.appendChild(C);
      return;
    }
    if (!E && y === "readout") {
      const C = i.createElement("div");
      C.className = "xi-readout";
      const T = i.createElement("div");
      T.className = "xi-readout-k", T.textContent = p.label || p.key || "";
      const O = i.createElement("div");
      O.className = "xi-readout-v", O.textContent = String(o[p.key] ?? ""), C.appendChild(T), C.appendChild(O), d(C, p), p.key && c.push({ el: O, key: p.key, readout: !0 }), v.appendChild(C);
      return;
    }
    if (!E && y === "view") {
      const C = i.createElement("div");
      C.className = "xi-view", p.channel && (C.dataset.channel = p.channel), p.label && C.setAttribute("label", p.label), d(C, p), v.appendChild(C);
      return;
    }
    if (!E && y === "button") {
      const C = i.createElement("button");
      C.className = "xi-button", C.type = "button", C.textContent = p.label || p.command || "", C.addEventListener("click", () => {
        n.exchangeInstance && n.exchangeInstance(r, { command: p.command });
      }), d(C, p), v.appendChild(C);
      return;
    }
    if (!E && y === "range") {
      const C = i.createElement("xi-range");
      p.label && C.setAttribute("label", p.label);
      for (const [O, ee] of [["min", p.min], ["max", p.max], ["step", p.step]])
        ee != null && C.setAttribute(O, String(ee));
      p.sem && C.setAttribute("data-sem", p.sem), C.addEventListener("change", (O) => {
        const { low: ee, high: ze } = O.detail || {};
        p.key && ee != null && (o[p.key] = ee), p.key2 && ze != null && (o[p.key2] = ze), h(p.key, o[p.key]);
      });
      const T = i.createElement("div");
      T.className = "xi-control", T.appendChild(C), d(T, p), v.appendChild(T), p.key in o && (C.low = o[p.key]), p.key2 in o && (C.high = o[p.key2]), c.push({ el: C, key: p.key, key2: p.key2, range: !0 });
      return;
    }
    if (!E && !(y in Ds)) {
      const C = i.createElement("div");
      C.className = "xi-missing", C.style.cssText = "border:1px dashed #d97706;border-radius:6px;padding:8px 10px;font-size:12px;opacity:.85", C.textContent = `⚠ no component for widget "${y}"` + (p.key ? ` (key: ${p.key})` : "") + ` — wire it with registerWidget("${y}", …)`, d(C, p), v.appendChild(C);
      return;
    }
    const S = E ? w : Ds[y], k = Vc(i, S, {
      label: p.label,
      min: p.min,
      max: p.max,
      step: p.step
    }, (C) => h(p.key, C));
    p.sem && k.setAttribute("data-sem", p.sem), S !== `xi-${y}` && k.setAttribute("data-widget", y), y === "numpad" && k.setAttribute("numpad", "");
    const $ = i.createElement("div");
    $.className = "xi-control", $.appendChild(k), d($, p), v.appendChild($), p.options != null && (k.options = p.options), p.key in o && (k.value = o[p.key]), c.push({ el: k, key: p.key });
  };
  return t.innerHTML = "", x(l, t), {
    async refresh() {
      const p = await n.getInstanceDef(r) || {};
      for (const [v, y] of Object.entries(p))
        v !== "$schema" && v !== "$v" && v !== "$rev" && (o[v] = y);
      for (const v of c) {
        if (v.update) {
          v.update(o);
          continue;
        }
        if (v.range) {
          v.key in o && (v.el.low = o[v.key]), v.key2 in o && (v.el.high = o[v.key2]);
          continue;
        }
        v.key in o && (v.readout ? v.el.textContent = String(o[v.key]) : v.el.value = o[v.key]);
      }
    },
    destroy() {
      for (const p of u)
        try {
          p();
        } catch {
        }
      t.innerHTML = "";
    }
  };
}
const Xc = {
  slider: "xi-slider",
  number: "xi-number",
  toggle: "xi-toggle",
  radio: "xi-radio",
  dropdown: "xi-dropdown",
  text: "xi-text"
};
function ha(t, e, n) {
  const r = Xc[e.type] || "xi-number", s = t.createElement(r);
  e.label && s.setAttribute("label", e.label);
  for (const i of ["min", "max", "step"]) e[i] != null && s.setAttribute(i, String(e[i]));
  return s.addEventListener("change", (i) => n(i.detail.value, s)), s;
}
function Yc(t, { section: e = "Config", tag: n = "control" } = {}) {
  const r = [];
  for (const [s, i] of Object.entries(t || {})) {
    let a = "number";
    if (typeof i == "boolean") a = "toggle";
    else if (typeof i == "string") a = "text";
    else if (typeof i == "number") a = "number";
    else continue;
    r.push({ type: a, key: s, label: s });
  }
  return r.length ? [{ section: e, tag: n, controls: r }] : [];
}
async function Fu(t, e) {
  const { client: n, instance: r, sectionFilter: s } = e, i = t.ownerDocument || globalThis.document, a = await n.getInstanceDef(r) || {}, l = { ...a }, o = e.descriptor && e.descriptor.length ? e.descriptor : Yc(a), c = [];
  t.innerHTML = "";
  for (const u of o) {
    if (s && !s(u)) continue;
    const h = i.createElement("section");
    if (h.className = "xi-section", h.dataset.tag = u.tag || "control", u.section) {
      const d = i.createElement("h3");
      d.className = "xi-section-title", d.textContent = u.section, h.appendChild(d);
    }
    for (const d of u.controls || []) {
      const x = ha(i, d, async (m) => {
        l[d.key] = m;
        try {
          await n.setInstanceDef(r, { ...l });
        } catch {
        }
        t.dispatchEvent(new CustomEvent("xi-change", { detail: { key: d.key, value: m }, bubbles: !0 }));
      }), _ = i.createElement("div");
      _.className = "xi-control", _.appendChild(x), h.appendChild(_), d.options != null && (x.options = d.options), d.key in l && (x.value = l[d.key]), c.push({ el: x, key: d.key });
    }
    t.appendChild(h);
  }
  return {
    // Re-read the def from the backend and push values back into the controls.
    async refresh() {
      const u = await n.getInstanceDef(r) || {};
      Object.assign(l, u);
      for (const { el: h, key: d } of c) d in l && (h.value = l[d]);
    },
    destroy() {
      t.innerHTML = "";
    }
  };
}
function Gc(t = []) {
  return (t || []).map((e) => {
    let n = e.type;
    return n || (Array.isArray(e.options) ? n = "dropdown" : typeof e.default == "boolean" ? n = "toggle" : e.min != null && e.max != null ? n = "slider" : typeof e.default == "string" ? n = "text" : n = "number"), {
      type: n,
      key: e.name,
      label: e.label || e.name,
      min: e.min,
      max: e.max,
      step: e.step,
      options: e.options,
      default: e.default
    };
  });
}
function ju(t, e) {
  const { client: n, params: r, section: s = "Parameters", values: i = {} } = e, a = t.ownerDocument || globalThis.document, l = Gc(r), o = { ...i };
  for (const h of l) !(h.key in o) && h.default !== void 0 && (o[h.key] = h.default);
  const c = [];
  t.innerHTML = "";
  const u = a.createElement("section");
  if (u.className = "xi-section", u.dataset.tag = "param", s) {
    const h = a.createElement("h3");
    h.className = "xi-section-title", h.textContent = s, u.appendChild(h);
  }
  for (const h of l) {
    const d = ha(a, h, async (_) => {
      o[h.key] = _;
      try {
        await n.setParam(h.key, _);
      } catch {
      }
      t.dispatchEvent(new CustomEvent("xi-param", { detail: { name: h.key, value: _ }, bubbles: !0 }));
    }), x = a.createElement("div");
    x.className = "xi-control", x.appendChild(d), u.appendChild(x), h.options != null && (d.options = h.options), h.key in o && (d.value = o[h.key]), c.push({ el: d, key: h.key });
  }
  return t.appendChild(u), {
    setValues(h) {
      Object.assign(o, h);
      for (const { el: d, key: x } of c) x in o && (d.value = o[x]);
    },
    values() {
      return { ...o };
    },
    destroy() {
      t.innerHTML = "";
    }
  };
}
const Rs = -(2n ** 63n), Ps = 2n ** 63n - 1n, Bs = 2n ** 64n - 1n, Kc = 64, Jc = 2146959360, Zc = 0;
class Qc {
  constructor(e, n) {
    this.code = e, this.data = n;
  }
}
class pa extends Error {
  constructor(e) {
    super(e), this.name = new.target.name;
  }
}
class va extends pa {
}
class eu extends va {
}
class pt extends pa {
}
class dn extends pt {
}
class tu extends pt {
}
class Hs extends pt {
}
class zs extends pt {
}
class nu extends pt {
}
new TextEncoder();
function Fs(t, e) {
  const n = Number(t >> 32n & 0xffffffffn), r = Number(t & 0xffffffffn);
  e.u32(n), e.u32(r);
}
function js(t, e) {
  if (e.u8(203), Number.isNaN(t)) {
    e.u32(Jc), e.u32(Zc);
    return;
  }
  const n = new DataView(new ArrayBuffer(8));
  n.setFloat64(0, t, !1), e.bytes(new Uint8Array(n.buffer));
}
function ru(t, { maxDepth: e = Kc, allowExt: n = [] } = {}) {
  const r = new iu(t, e, new Set(n)), s = r.readValue(0);
  if (r.off !== r.b.length)
    throw new tu(`${r.b.length - r.off} trailing byte(s) after the top-level value`);
  return s;
}
const su = new TextDecoder("utf-8", { fatal: !1 });
class iu {
  constructor(e, n, r) {
    this.b = e, this.dv = new DataView(e.buffer, e.byteOffset, e.byteLength), this.off = 0, this.maxDepth = n, this.allowExt = r;
  }
  _remaining() {
    return this.b.length - this.off;
  }
  _need(e) {
    if (e < 0 || this.off + e > this.b.length)
      throw new dn(`need ${e} byte(s) at offset ${this.off} but only ${this._remaining()} remain`);
    const n = this.off;
    return this.off += e, n;
  }
  _u8() {
    return this.b[this._need(1)];
  }
  _uint(e) {
    const n = this._need(e);
    let r = 0n;
    for (let s = 0; s < e; s++) r = r << 8n | BigInt(this.b[n + s]);
    return r;
  }
  _int(e) {
    const n = this._uint(e), r = BigInt(e * 8);
    return n >= 1n << r - 1n ? n - (1n << r) : n;
  }
  // Represent an integer BigInt under the number policy: number if safe, else BigInt.
  _num(e) {
    return e >= BigInt(Number.MIN_SAFE_INTEGER) && e <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(e) : e;
  }
  readValue(e) {
    if (e > this.maxDepth) throw new Hs(`nesting exceeded maxDepth=${this.maxDepth}`);
    const n = this._u8();
    if (n <= 127) return n;
    if (n >= 224) return n - 256;
    if (n >= 128 && n <= 143) return this._readMap(n & 15, e);
    if (n >= 144 && n <= 159) return this._readArray(n & 15, e);
    if (n >= 160 && n <= 191) return this._readStr(n & 31);
    switch (n) {
      case 192:
        return null;
      case 194:
        return !1;
      case 195:
        return !0;
      case 196:
        return this._readBin(Number(this._uint(1)));
      case 197:
        return this._readBin(Number(this._uint(2)));
      case 198:
        return this._readBin(Number(this._uint(4)));
      case 202: {
        const r = this._need(4);
        return this.dv.getFloat32(r, !1);
      }
      case 203: {
        const r = this._need(8);
        return this.dv.getFloat64(r, !1);
      }
      case 204:
        return this._num(this._uint(1));
      case 205:
        return this._num(this._uint(2));
      case 206:
        return this._num(this._uint(4));
      case 207:
        return this._num(this._uint(8));
      case 208:
        return this._num(this._int(1));
      case 209:
        return this._num(this._int(2));
      case 210:
        return this._num(this._int(4));
      case 211:
        return this._num(this._int(8));
      case 217:
        return this._readStr(Number(this._uint(1)));
      case 218:
        return this._readStr(Number(this._uint(2)));
      case 219:
        return this._readStr(Number(this._uint(4)));
      case 220:
        return this._readArray(Number(this._uint(2)), e);
      case 221:
        return this._readArray(Number(this._uint(4)), e);
      case 222:
        return this._readMap(Number(this._uint(2)), e);
      case 223:
        return this._readMap(Number(this._uint(4)), e);
      case 212:
      case 213:
      case 214:
      case 215:
      case 216:
        return this._readExt(1 << n - 212);
      case 199:
        return this._readExt(Number(this._uint(1)));
      case 200:
        return this._readExt(Number(this._uint(2)));
      case 201:
        return this._readExt(Number(this._uint(4)));
      case 193:
        throw new pt("0xc1 is not a valid msgpack byte");
      default:
        throw new pt(`unsupported msgpack byte 0x${n.toString(16)}`);
    }
  }
  _readStr(e) {
    const n = this._need(e);
    return su.decode(this.b.subarray(n, n + e));
  }
  _readBin(e) {
    const n = this._need(e);
    return this.b.slice(n, n + e);
  }
  _readExt(e) {
    const n = Number(this._int(1)), r = this._need(e);
    if (!this.allowExt.has(n)) throw new nu(`ext type ${n} rejected (not in allowExt)`);
    return new Qc(n, this.b.slice(r, r + e));
  }
  _readArray(e, n) {
    if (e > this._remaining())
      throw new dn(`array claims ${e} element(s) but only ${this._remaining()} byte(s) remain`);
    const r = new Array(e);
    for (let s = 0; s < e; s++) r[s] = this.readValue(n + 1);
    return r;
  }
  _readMap(e, n) {
    if (e > Math.floor(this._remaining() / 2))
      throw new dn(`map claims ${e} pair(s) but only ${this._remaining()} byte(s) remain`);
    const r = {};
    for (let s = 0; s < e; s++) {
      const i = this.readValue(n + 1);
      if (typeof i != "string") throw new zs(`canonical map keys must be string, got ${typeof i}`);
      r[i] = this.readValue(n + 1);
    }
    return r;
  }
  // ---- transcode: read one value, re-emit canonically, preserving type ----
  transcodeValue(e, n) {
    if (e > this.maxDepth) throw new Hs(`nesting exceeded maxDepth=${this.maxDepth}`);
    const r = this._u8();
    if (r <= 127) {
      Ke(BigInt(r), n);
      return;
    }
    if (r >= 224) {
      Ke(BigInt(r - 256), n);
      return;
    }
    if (r >= 128 && r <= 143) {
      this._transMap(r & 15, e, n);
      return;
    }
    if (r >= 144 && r <= 159) {
      this._transArray(r & 15, e, n);
      return;
    }
    if (r >= 160 && r <= 191) {
      hn(this._strBytes(r & 31), n);
      return;
    }
    switch (r) {
      case 192:
        n.u8(192);
        return;
      case 194:
        n.u8(194);
        return;
      case 195:
        n.u8(195);
        return;
      case 196:
        gr(this._readBin(Number(this._uint(1))), n);
        return;
      case 197:
        gr(this._readBin(Number(this._uint(2))), n);
        return;
      case 198:
        gr(this._readBin(Number(this._uint(4))), n);
        return;
      case 202: {
        const s = this._need(4);
        js(this.dv.getFloat32(s, !1), n);
        return;
      }
      case 203: {
        const s = this._need(8);
        js(this.dv.getFloat64(s, !1), n);
        return;
      }
      case 204:
        Ke(this._uint(1), n);
        return;
      case 205:
        Ke(this._uint(2), n);
        return;
      case 206:
        Ke(this._uint(4), n);
        return;
      case 207:
        Ke(this._uint(8), n);
        return;
      case 208:
        Ke(this._int(1), n);
        return;
      case 209:
        Ke(this._int(2), n);
        return;
      case 210:
        Ke(this._int(4), n);
        return;
      case 211:
        Ke(this._int(8), n);
        return;
      case 217:
        hn(this._strBytes(Number(this._uint(1))), n);
        return;
      case 218:
        hn(this._strBytes(Number(this._uint(2))), n);
        return;
      case 219:
        hn(this._strBytes(Number(this._uint(4))), n);
        return;
      case 220:
        this._transArray(Number(this._uint(2)), e, n);
        return;
      case 221:
        this._transArray(Number(this._uint(4)), e, n);
        return;
      case 222:
        this._transMap(Number(this._uint(2)), e, n);
        return;
      case 223:
        this._transMap(Number(this._uint(4)), e, n);
        return;
      case 212:
      case 213:
      case 214:
      case 215:
      case 216:
        this._readExt(1 << r - 212);
        return;
      // throws unless allowed; ext can't be re-emitted
      case 199:
        this._readExt(Number(this._uint(1)));
        return;
      case 200:
        this._readExt(Number(this._uint(2)));
        return;
      case 201:
        this._readExt(Number(this._uint(4)));
        return;
      case 193:
        throw new pt("0xc1 is not a valid msgpack byte");
      default:
        throw new pt(`unsupported msgpack byte 0x${r.toString(16)}`);
    }
    throw new va("the default canonical writer cannot emit ext types");
  }
  _strBytes(e) {
    const n = this._need(e);
    return this.b.slice(n, n + e);
  }
  _transArray(e, n, r) {
    if (e > this._remaining())
      throw new dn(`array claims ${e} element(s) but only ${this._remaining()} byte(s) remain`);
    r.u8(221), r.u32(e);
    for (let s = 0; s < e; s++) this.transcodeValue(n + 1, r);
  }
  _transMap(e, n, r) {
    if (e > Math.floor(this._remaining() / 2))
      throw new dn(`map claims ${e} pair(s) but only ${this._remaining()} byte(s) remain`);
    r.u8(223), r.u32(e);
    for (let s = 0; s < e; s++) {
      const i = this._u8();
      let a;
      if (i >= 160 && i <= 191) a = this._strBytes(i & 31);
      else if (i === 217) a = this._strBytes(Number(this._uint(1)));
      else if (i === 218) a = this._strBytes(Number(this._uint(2)));
      else if (i === 219) a = this._strBytes(Number(this._uint(4)));
      else throw new zs(`canonical map keys must be string (marker 0x${i.toString(16)})`);
      hn(a, r), this.transcodeValue(n + 1, r);
    }
  }
}
function Ke(t, e) {
  if (t >= Rs && t <= Ps) {
    e.u8(211);
    const n = t < 0n ? (1n << 64n) + t : t;
    Fs(n, e);
  } else if (t > Ps && t <= Bs)
    e.u8(207), Fs(t, e);
  else
    throw new eu(`integer ${t} is outside the canonical range [${Rs}, ${Bs}]`);
}
function hn(t, e) {
  e.u8(219), e.u32(t.length), e.bytes(t);
}
function gr(t, e) {
  e.u8(198), e.u32(t.length), e.bytes(t);
}
const au = {
  u8: { size: 1, read: (t, e) => t.getUint8(e) },
  u16: { size: 2, read: (t, e) => t.getUint16(e, !0) },
  i32: { size: 4, read: (t, e) => t.getInt32(e, !0) },
  f32: { size: 4, read: (t, e) => t.getFloat32(e, !0) },
  f64: { size: 8, read: (t, e) => t.getFloat64(e, !0) }
};
function Ln(t) {
  if (t instanceof DataView) return t;
  if (t instanceof ArrayBuffer) return new DataView(t);
  if (ArrayBuffer.isView(t)) return new DataView(t.buffer, t.byteOffset, t.byteLength);
  throw new Error("payload must be an ArrayBuffer / TypedArray / DataView");
}
function ma(t, e, n) {
  const r = au[e];
  if (!r) throw new Error(`readScalars: unsupported dt "${e}"`);
  const s = Ln(t);
  if (s.byteLength < n * r.size) throw new Error("readScalars: payload shorter than count*elem_size");
  const i = new Float64Array(n);
  for (let a = 0; a < n; a++) i[a] = r.read(s, a * r.size);
  return i;
}
function ga(t, e) {
  let n, r;
  if (e && e.length === 2)
    n = e[0], r = e[1];
  else {
    n = 1 / 0, r = -1 / 0;
    for (const a of t)
      a < n && (n = a), a > r && (r = a);
    isFinite(n) || (n = 0, r = 0);
  }
  const s = r - n, i = new Float64Array(t.length);
  for (let a = 0; a < t.length; a++)
    i[a] = s > 0 ? Math.min(1, Math.max(0, (t[a] - n) / s)) : 0;
  return { min: n, max: r, norm: i };
}
function br(t, e, n) {
  return t + (e - t) * n;
}
function qs(t, e) {
  const n = Math.min(1, Math.max(0, e)) * (t.length - 1), r = Math.floor(n), s = n - r, i = t[r], a = t[Math.min(t.length - 1, r + 1)];
  return [Math.round(br(i[0], a[0], s)), Math.round(br(i[1], a[1], s)), Math.round(br(i[2], a[2], s))];
}
const ou = [
  [68, 1, 84],
  [72, 40, 120],
  [62, 74, 137],
  [49, 104, 142],
  [38, 130, 142],
  [31, 158, 137],
  [53, 183, 121],
  [110, 206, 88],
  [181, 222, 43],
  [253, 231, 37]
], lu = [[0, 0, 131], [0, 60, 170], [5, 255, 255], [255, 255, 0], [250, 0, 0], [128, 0, 0]], Us = {
  gray: (t) => {
    const e = Math.round(Math.min(1, Math.max(0, t)) * 255);
    return [e, e, e];
  },
  viridis: (t) => qs(ou, t),
  jet: (t) => qs(lu, t)
};
function cu(t, e, n, r) {
  const s = Ln(t);
  if (s.byteLength < e * n * r) throw new Error("imageRGBA: payload shorter than w*h*c");
  const i = new Uint8ClampedArray(e * n * 4);
  for (let a = 0; a < e * n; a++) {
    const l = a * r, o = a * 4;
    if (r === 1) {
      const c = s.getUint8(l);
      i[o] = i[o + 1] = i[o + 2] = c, i[o + 3] = 255;
    } else if (r === 2) {
      const c = s.getUint8(l);
      i[o] = i[o + 1] = i[o + 2] = c, i[o + 3] = s.getUint8(l + 1);
    } else
      i[o] = s.getUint8(l), i[o + 1] = s.getUint8(l + 1), i[o + 2] = s.getUint8(l + 2), i[o + 3] = r >= 4 ? s.getUint8(l + 3) : 255;
  }
  return i;
}
function uu(t, e, n, r, { range: s, colormap: i = "viridis" } = {}) {
  const a = ma(t, r, e * n), { norm: l, min: o, max: c } = ga(a, s), u = Us[i] || Us.viridis, h = new Uint8ClampedArray(e * n * 4);
  for (let d = 0; d < e * n; d++) {
    const [x, _, m] = u(l[d]), f = d * 4;
    h[f] = x, h[f + 1] = _, h[f + 2] = m, h[f + 3] = 255;
  }
  return { rgba: h, min: o, max: c };
}
function fu(t, { width: e, height: n, range: r, pad: s = 2 } = {}) {
  const i = t.length, { norm: a } = ga(t, r), l = Math.max(1, e - 2 * s), o = Math.max(1, n - 2 * s), c = new Array(i);
  for (let u = 0; u < i; u++) {
    const h = s + (i === 1 ? l / 2 : u / (i - 1) * l), d = s + (1 - a[u]) * o;
    c[u] = [h, d];
  }
  return c;
}
function du(t) {
  const e = t.w | 0, n = t.h | 0;
  return t.n ? t.n | 0 : n === 1 ? e : e === 1 ? n : Math.max(e, n);
}
function hu(t, { w: e = 1, h: n = 1, vw: r = e, vh: s = n } = {}) {
  const i = r / e, a = s / n, l = (c, u) => [c * i, u * a], o = [];
  for (const c of t || []) {
    const u = c.color || "#39f";
    if (c.type === "point") {
      const [h, d] = l(c.x, c.y);
      o.push({ type: "point", x: h, y: d, r: c.r || 3, color: u });
    } else if (c.type === "box") {
      const [h, d] = l(c.x, c.y);
      o.push({ type: "box", x: h, y: d, w: c.w * i, h: c.h * a, color: u });
    } else c.type === "polyline" && o.push({ type: "polyline", points: (c.points || []).map(([h, d]) => l(h, d)), closed: !!c.closed, color: u });
  }
  return o;
}
function pu(t) {
  const e = t && typeof t == "object" && !Array.isArray(t) ? t : t instanceof Map ? Object.fromEntries(t) : { value: t }, n = (r) => r === null || typeof r != "object" ? String(r) : JSON.stringify(r);
  return Object.entries(e).map(([r, s]) => [r, n(s)]);
}
function vu(t, e = 16) {
  const n = Ln(t), r = Math.min(e, n.byteLength), s = [];
  for (let i = 0; i < r; i++) s.push(n.getUint8(i).toString(16).padStart(2, "0"));
  return s.join(" ") + (n.byteLength > r ? " …" : "");
}
function mu(t, e) {
  const n = e ? Ln(e).byteLength : 0;
  return { type: t && t.t || "unknown", size: n, preview: e ? vu(e) : "" };
}
function gu(t = {}) {
  if (t.render && ba[t.render]) return t.render;
  if (t.render === "table") return "table";
  const e = t.t, n = t.dt;
  if (e === "xi/image") {
    if (n === "u8") return "image";
    if (n === "f32" || n === "u16" || n === "f64")
      return t.h === 1 || t.w === 1 ? "profile" : "heatmap";
  }
  return "hex";
}
function Hn(t, e, n) {
  const s = (t.ownerDocument || globalThis.document).createElement("canvas");
  return s.width = e, s.height = n, t.innerHTML = "", t.appendChild(s), s;
}
function Ws(t, e, n, r) {
  const s = t.getContext && t.getContext("2d");
  if (!s || !s.putImageData) return !1;
  const i = t.ownerDocument || globalThis.document, a = s.createImageData ? s.createImageData(n, r) : new i.defaultView.ImageData(n, r);
  return a.data.set(e), s.putImageData(a, 0, 0), !0;
}
const ba = {
  image(t, { desc: e, payload: n }) {
    const { w: r, h: s, c: i = 1 } = e, a = cu(n, r, s, i);
    return Ws(Hn(t, r, s), a, r, s), { kind: "image", w: r, h: s, c: i };
  },
  heatmap(t, { desc: e, payload: n }) {
    const { w: r, h: s, dt: i = "f32" } = e, { rgba: a, min: l, max: o } = uu(n, r, s, i, { range: e.range, colormap: e.colormap });
    return Ws(Hn(t, r, s), a, r, s), { kind: "heatmap", w: r, h: s, min: l, max: o, colormap: e.colormap || "viridis" };
  },
  profile(t, { desc: e, payload: n }) {
    const r = du(e), s = ma(n, e.dt || "f32", r), i = e.width || 240, a = e.height || 80, l = fu(s, { width: i, height: a, range: e.range }), o = Hn(t, i, a), c = o.getContext && o.getContext("2d");
    return c && c.beginPath && (c.strokeStyle = e.color || "#39f", c.beginPath(), l.forEach(([u, h], d) => d ? c.lineTo(u, h) : c.moveTo(u, h)), c.stroke()), { kind: "profile", n: r, points: l };
  },
  overlay(t, { desc: e, refs: n = {} }) {
    const { w: r = 1, h: s = 1 } = e, i = e.width || r, a = e.height || s, l = hu(e.shapes, { w: r, h: s, vw: i, vh: a }), o = Hn(t, i, a), c = o.getContext && o.getContext("2d");
    if (c && c.beginPath) {
      const u = e.image && n[e.image];
      u && c.drawImage && c.drawImage(u, 0, 0, i, a);
      for (const h of l)
        c.strokeStyle = h.color, c.fillStyle = h.color, c.beginPath(), h.type === "point" ? (c.arc(h.x, h.y, h.r, 0, Math.PI * 2), c.fill()) : h.type === "box" ? c.strokeRect(h.x, h.y, h.w, h.h) : h.type === "polyline" && (h.points.forEach(([d, x], _) => _ ? c.lineTo(d, x) : c.moveTo(d, x)), h.closed && c.closePath(), c.stroke());
    }
    return { kind: "overlay", ops: l };
  },
  table(t, { desc: e, payload: n }) {
    let r = e.value;
    if (n)
      try {
        r = ru(n instanceof Uint8Array ? n : new Uint8Array(Ln(n).buffer));
      } catch {
      }
    const s = pu(r ?? e), i = t.ownerDocument || globalThis.document;
    t.innerHTML = "";
    const a = i.createElement("table");
    a.className = "xi-render-table";
    for (const [l, o] of s) {
      const c = i.createElement("tr"), u = i.createElement("th");
      u.textContent = l;
      const h = i.createElement("td");
      h.textContent = o, c.appendChild(u), c.appendChild(h), a.appendChild(c);
    }
    return t.appendChild(a), { kind: "table", rows: s };
  },
  hex(t, { desc: e, payload: n }) {
    const r = mu(e, n), s = t.ownerDocument || globalThis.document;
    t.innerHTML = "";
    const i = s.createElement("div");
    i.className = "xi-render-hex";
    const a = s.createElement("div");
    a.className = "xi-hex-type", a.textContent = r.type;
    const l = s.createElement("div");
    l.className = "xi-hex-size", l.textContent = `${r.size} bytes`;
    const o = s.createElement("code");
    return o.className = "xi-hex-preview", o.textContent = r.preview, i.appendChild(a), i.appendChild(l), i.appendChild(o), t.appendChild(i), { kind: "hex", ...r };
  }
};
function qu(t, e) {
  const n = gu(e.desc || {});
  return ba[n](t, e);
}
async function Uu(t, e) {
  const { client: n, instance: r, pluginlets: s = [], registry: i, onMissing: a } = e, l = t.ownerDocument || globalThis.document, o = i || await bu(), c = [];
  for (const u of s) {
    const h = o[u];
    if (typeof h != "function") {
      (a || ((_) => console.warn(`[pluginlet] no UI registered for "${_}"`)))(u);
      continue;
    }
    const d = l.createElement("div");
    d.className = "xi-plet", d.dataset.pluginlet = u, t.appendChild(d);
    const x = await h(d, { client: n, instance: r });
    x ? c.push({ name: u, panel: x }) : d.remove();
  }
  return {
    mounted: c,
    destroy() {
      var u, h;
      for (const d of c) (h = (u = d.panel) == null ? void 0 : u.destroy) == null || h.call(u);
      t.innerHTML = "";
    }
  };
}
let pn = null;
async function bu() {
  if (pn) return pn;
  try {
    ({ PLUGINLET_UI: pn } = await import("./_virtual_xi-pluginlet-registry-D1QaCHN5.js"));
  } catch {
    pn = {};
  }
  return pn;
}
function xu(t, e) {
  return { type: "viewport", channel: t, x: e.x | 0, y: e.y | 0, w: e.w | 0, h: e.h | 0 };
}
function Wu(t, e, n, r = {}) {
  const s = r.viewportThrottleMs ?? 100, i = document.createElement("canvas");
  i.style.width = "100%", i.style.height = "100%", i.style.display = "block", t.appendChild(i);
  const a = i.getContext("2d");
  let l = 0, o = 0, c = { x: 0, y: 0, w: 0, h: 0 }, u = 0, h = null;
  const d = () => {
    h = null, !(c.w <= 0 || c.h <= 0) && (u = Vs(), n.send(xu(e, c)));
  }, x = () => {
    if (h !== null) return;
    const E = Math.max(0, s - (Vs() - u));
    h = window.setTimeout(d, E);
  }, _ = (E) => {
    const S = new Blob([E], { type: "image/jpeg" }), k = URL.createObjectURL(S), $ = new Image();
    $.onload = () => {
      l === 0 && (l = $.naturalWidth, o = $.naturalHeight, c.w === 0 && (c = { x: 0, y: 0, w: l, h: o })), i.width = $.naturalWidth, i.height = $.naturalHeight, a.drawImage($, 0, 0), URL.revokeObjectURL(k);
    }, $.src = k;
  }, m = (E, S, k) => {
    if (l === 0) return;
    const $ = Vt(c.w * k, 16, l), C = Vt(c.h * k, 16, o), T = E / i.clientWidth, O = S / i.clientHeight;
    c = {
      x: Vt(c.x + (c.w - $) * T, 0, l - $),
      y: Vt(c.y + (c.h - C) * O, 0, o - C),
      w: $,
      h: C
    }, x();
  }, f = (E) => {
    E.preventDefault(), m(E.offsetX, E.offsetY, E.deltaY > 0 ? 1.1 : 1 / 1.1);
  };
  let g = null;
  const p = (E) => g = { x: E.clientX, y: E.clientY }, v = () => g = null, y = (E) => {
    if (!g || l === 0) return;
    const S = (E.clientX - g.x) / i.clientWidth * c.w, k = (E.clientY - g.y) / i.clientHeight * c.h;
    c = {
      ...c,
      x: Vt(c.x - S, 0, l - c.w),
      y: Vt(c.y - k, 0, o - c.h)
    }, g = { x: E.clientX, y: E.clientY }, x();
  };
  i.addEventListener("wheel", f, { passive: !1 }), i.addEventListener("mousedown", p), window.addEventListener("mouseup", v), window.addEventListener("mousemove", y);
  const w = n.onFrame(e, _);
  return () => {
    h !== null && window.clearTimeout(h), i.removeEventListener("wheel", f), i.removeEventListener("mousedown", p), window.removeEventListener("mouseup", v), window.removeEventListener("mousemove", y), w(), t.removeChild(i);
  };
}
function Vt(t, e, n) {
  return t < e ? e : t > n ? n : t;
}
function Vs() {
  return typeof performance < "u" ? performance.now() : Date.now();
}
var _u = /* @__PURE__ */ Y('<div class="stage svelte-1i8due5"><div class="box svelte-1i8due5"><span class="tag svelte-1i8due5"> </span></div></div>');
const yu = {
  hash: "svelte-1i8due5",
  code: `.stage.svelte-1i8due5 {position:relative;width:100%;aspect-ratio:16 / 9;background:linear-gradient(45deg, var(--xi-border, #2b3444) 1px, transparent 1px) 0 0 / 24px 24px,\r
      var(--xi-bg, #05070c);border:1px solid var(--xi-border, #2b3444);border-radius:6px;overflow:hidden;}.box.svelte-1i8due5 {position:absolute;border:2px solid var(--xi-accent, #3b82f6);background:color-mix(in srgb, var(--xi-accent, #3b82f6) 15%, transparent);border-radius:2px;}.tag.svelte-1i8due5 {position:absolute;right:2px;bottom:2px;font-size:10px;color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}`
};
function xa(t, e) {
  ae(e, !0), ue(t, yu);
  let n = M(e, "roi", 7), r = M(e, "img", 23, () => ({ w: 320, h: 180 }));
  const s = (u, h) => Math.max(0, Math.min(100, 100 * u / h));
  var i = {
    get roi() {
      return n();
    },
    set roi(u) {
      n(u), A();
    },
    get img() {
      return r();
    },
    set img(u = { w: 320, h: 180 }) {
      r(u), A();
    }
  }, a = _u(), l = P(a), o = P(l), c = P(o);
  return D(o), D(l), D(a), W(
    (u, h, d, x) => {
      ea(l, `left:${u ?? ""}%; top:${h ?? ""}%;
              width:${d ?? ""}%; height:${x ?? ""}%`), ne(c, `${n().w ?? ""}×${n().h ?? ""}`);
    },
    [
      () => s(n().x, r().w),
      () => s(n().y, r().h),
      () => s(n().w, r().w),
      () => s(n().h, r().h)
    ]
  ), V(t, a), oe(i);
}
fe(xa, { roi: {}, img: {} }, [], [], { mode: "open" });
var wu = /* @__PURE__ */ Y('<div class="teach svelte-19tk5a0"><div class="head svelte-19tk5a0"><span class="title svelte-19tk5a0">Teach ROI</span> <span class="key svelte-19tk5a0"> </span></div> <!> <div class="fields svelte-19tk5a0"><xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper></div> <button class="apply svelte-19tk5a0">Apply ROI</button></div>', 2);
const Eu = {
  hash: "svelte-19tk5a0",
  code: ".teach.svelte-19tk5a0 {display:grid;gap:10px;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-19tk5a0 {display:flex;justify-content:space-between;align-items:baseline;}.title.svelte-19tk5a0 {font-weight:600;}.key.svelte-19tk5a0 {font-size:10px;opacity:0.6;font-family:monospace;}.fields.svelte-19tk5a0 {display:grid;grid-template-columns:repeat(2, 1fr);gap:8px;}.apply.svelte-19tk5a0 {padding:8px;border-radius:7px;cursor:pointer;font-weight:600;color:#fff;background:var(--xi-accent, #3b82f6);border:none;}.apply.svelte-19tk5a0:disabled {opacity:0.35;cursor:default;}"
};
function _a(t, e) {
  var C;
  ae(e, !0), ue(t, Eu);
  let n = M(e, "values", 7), r = M(e, "pushDef", 7), s = M(e, "node", 7);
  const i = ((C = s()) == null ? void 0 : C.key) || "roi", a = (T) => {
    const [O, ee, ze, Fe] = String(T ?? "").split(",").map(Number);
    return { x: O || 0, y: ee || 0, w: ze || 120, h: Fe || 80 };
  };
  let l = /* @__PURE__ */ qe(ht(a(n()[i])));
  ur(() => {
    Se(l, a(n()[i]), !0);
  });
  const o = () => `${I(l).x},${I(l).y},${I(l).w},${I(l).h}` !== String(n()[i] ?? ""), c = (T) => (O) => {
    Se(l, { ...I(l), [T]: Number(O.detail.value) || 0 }, !0);
  };
  var u = {
    get values() {
      return n();
    },
    set values(T) {
      n(T), A();
    },
    get pushDef() {
      return r();
    },
    set pushDef(T) {
      r(T), A();
    },
    get node() {
      return s();
    },
    set node(T) {
      s(T), A();
    }
  }, h = wu(), d = P(h), x = U(P(d), 2), _ = P(x);
  D(x), D(d);
  var m = U(d, 2);
  xa(m, {
    get roi() {
      return I(l);
    }
  });
  var f = U(m, 2), g = P(f);
  te(g, "label", "X"), te(g, "min", "0"), te(g, "max", "320"), te(g, "step", "4"), W(() => te(g, "value", I(l).x));
  var p = /* @__PURE__ */ Tt(() => c("x")), v = U(g, 2);
  te(v, "label", "Y"), te(v, "min", "0"), te(v, "max", "180"), te(v, "step", "4"), W(() => te(v, "value", I(l).y));
  var y = /* @__PURE__ */ Tt(() => c("y")), w = U(v, 2);
  te(w, "label", "W"), te(w, "min", "8"), te(w, "max", "320"), te(w, "step", "4"), W(() => te(w, "value", I(l).w));
  var E = /* @__PURE__ */ Tt(() => c("w")), S = U(w, 2);
  te(S, "label", "H"), te(S, "min", "8"), te(S, "max", "180"), te(S, "step", "4"), W(() => te(S, "value", I(l).h));
  var k = /* @__PURE__ */ Tt(() => c("h"));
  D(f);
  var $ = U(f, 2);
  return D(h), W(
    (T) => {
      ne(_, `def: ${i ?? ""}`), $.disabled = T;
    },
    [() => !o()]
  ), q("change", g, function(...T) {
    var O;
    (O = I(p)) == null || O.apply(this, T);
  }), q("change", v, function(...T) {
    var O;
    (O = I(y)) == null || O.apply(this, T);
  }), q("change", w, function(...T) {
    var O;
    (O = I(E)) == null || O.apply(this, T);
  }), q("change", S, function(...T) {
    var O;
    (O = I(k)) == null || O.apply(this, T);
  }), q("click", $, () => r()(i, `${I(l).x},${I(l).y},${I(l).w},${I(l).h}`)), V(t, h), oe(u);
}
Me(["change", "click"]);
fe(_a, { values: {}, pushDef: {}, node: {} }, [], [], { mode: "open" });
function Vu() {
  Wc("teach_panel", (t, { instance: e, state: n, pushDef: r }) => {
    const s = document.createElement("div"), i = ht({ values: { ...n }, pushDef: r, node: t, instance: e }), a = ns(_a, { target: s, props: i });
    return {
      el: s,
      update: (l) => {
        i.values = { ...l };
      },
      // refresh → runes take it from here
      destroy: () => Ki(a)
    };
  });
}
const ku = `
  :host { display:block; height:100%; box-sizing:border-box; background:#1e1e1e;
          border:1px solid #333; border-radius:6px; color:#ddd; overflow:hidden;
          font:13px/1.4 system-ui,sans-serif; }
  .hd { padding:4px 8px; font-size:11px; letter-spacing:.04em; text-transform:uppercase;
        color:#888; border-bottom:1px solid #2a2a2a; }
  .body { padding:8px; height:calc(100% - 24px); box-sizing:border-box; }
`;
function Dn(t, e) {
  return t.attachShadow({ mode: "open" }), t.shadowRoot.innerHTML = `<style>${ku}</style>
    <div class="hd">${e || ""}</div><div class="body"></div>`, t.shadowRoot.querySelector(".body");
}
const Cu = (t, e) => t.config && t.config.title || e;
function ya(t) {
  return t == null ? { kind: "none", label: "—", color: "#bbb" } : t <= -99e4 ? { kind: "sys", label: "SYS", color: "#c084fc" } : t > 0 ? { kind: "ok", label: t > 1 ? `OK${t}` : "OK", color: "#3ad17a" } : t < 0 ? { kind: "ng", label: t < -1 ? `NG${-t}` : "NG", color: "#ff5b5b" } : { kind: "na", label: "NA", color: "#ffb454" };
}
class $u extends HTMLElement {
  connectedCallback() {
    this.body = Dn(this, Cu(this, "Verdict")), this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center", this.big = document.createElement("div"), this.big.style.cssText = "font-weight:800;font-size:clamp(20px,7vw,72px);line-height:1", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:#888;max-width:96%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", this.body.append(this.big, this.sub);
  }
  feed(e) {
    const n = e.result, r = ya(n ? n.code : null);
    this.big.textContent = r.label, this.big.style.color = r.color, this.sub.textContent = n && n.msg ? n.msg : "";
  }
}
class Tu extends HTMLElement {
  connectedCallback() {
    var e, n;
    this.body = Dn(this, ((e = this.config) == null ? void 0 : e.title) || "Throughput"), this.windowSec = ((n = this.config) == null ? void 0 : n.windowSec) || 60, this.stamps = [], this.lastResult = -1, this.lastCompute = null, this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px", this.big = document.createElement("div"), this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700;color:#9ad", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:#888", this.body.append(this.big, this.sub), this.timer = setInterval(() => this.render(), 1e3);
  }
  disconnectedCallback() {
    this.timer && (clearInterval(this.timer), this.timer = 0);
  }
  feed(e) {
    const n = e.result;
    n && n.run_id != null && n.run_id !== this.lastResult && (this.lastResult = n.run_id, this.stamps.push(Date.now())), e.compute_ms != null && (this.lastCompute = e.compute_ms), this.render();
  }
  render() {
    var a, l;
    const e = Date.now(), n = e - this.windowSec * 1e3;
    for (; this.stamps.length && this.stamps[0] < n; ) this.stamps.shift();
    const r = this.stamps.length, s = r ? Math.max((e - this.stamps[0]) / 1e3, 1) : this.windowSec, i = r > 1 ? r / s * 60 : 0;
    this.big.textContent = `${i.toFixed(0)} /min`, this.sub.textContent = `${r} in ${this.windowSec}s` + (this.lastCompute != null ? ` · compute ${((l = (a = this.lastCompute).toFixed) == null ? void 0 : l.call(a, 1)) ?? this.lastCompute} ms` : "");
  }
}
class Su extends HTMLElement {
  connectedCallback() {
    var e;
    this.body = Dn(this, ((e = this.config) == null ? void 0 : e.title) || "Yield"), this.ok = 0, this.ng = 0, this.last = -1, this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px", this.big = document.createElement("div"), this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:#888", this.body.append(this.big, this.sub);
  }
  feed(e) {
    var i;
    const n = e.result;
    if (n && n.run_id != null && n.run_id !== this.last) {
      this.last = n.run_id;
      const a = ya(n.code);
      a.kind === "ok" ? this.ok++ : a.kind === "ng" ? this.ng++ : a.kind === "na" && (this.na = (this.na || 0) + 1);
    }
    const r = this.ok + this.ng, s = r ? 100 * this.ok / r : 0;
    this.big.textContent = `${s.toFixed(1)}%`, this.big.style.color = s >= (((i = this.config) == null ? void 0 : i.warn) ?? 95) ? "#3ad17a" : "#ffb454", this.sub.textContent = `OK ${this.ok} / NG ${this.ng}` + (this.na ? ` · NA ${this.na}` : "");
  }
}
class Nu extends HTMLElement {
  connectedCallback() {
    var e;
    this.body = Dn(this, ((e = this.config) == null ? void 0 : e.title) || "Dispatch groups"), this.body.style.cssText = "display:flex;flex-direction:column;gap:10px;padding:10px;overflow:auto", this.peak = {}, this.rows = {};
  }
  feed(e) {
    const n = e.groups || [];
    if (!n.length) {
      this.body.textContent = "no dispatch groups (legacy single pool)", this.body.style.color = "#888";
      return;
    }
    for (const r of n) {
      const s = r.max_parallel || 1, i = r.running || 0;
      this.peak[r.name] = Math.max(this.peak[r.name] || 0, i);
      let a = this.rows[r.name];
      if (!a) {
        a = document.createElement("div"), a.style.cssText = "display:flex;flex-direction:column;gap:3px";
        const l = document.createElement("div");
        l.style.cssText = "display:flex;justify-content:space-between;font-size:12px";
        const o = document.createElement("span");
        o.style.fontWeight = "600";
        const c = document.createElement("span");
        c.style.color = "#888", l.append(o, c);
        const u = document.createElement("div");
        u.style.cssText = "display:flex;gap:3px;height:18px", a.append(l, u), this.body.appendChild(a), this.rows[r.name] = a = { row: a, name: o, meta: c, bar: u, cells: [] };
      }
      if (a.name.textContent = `${r.name}  ${i}/${s}`, a.name.style.color = i >= s ? "#3ad17a" : i > 0 ? "#9ad" : "#bbb", a.meta.textContent = `q ${r.queue_now ?? 0} · drop ${r.dropped ?? 0} · peak ${this.peak[r.name]}`, a.cells.length !== s) {
        a.bar.replaceChildren(), a.cells = [];
        for (let l = 0; l < s; l++) {
          const o = document.createElement("div");
          o.style.cssText = "flex:1 1 0;border-radius:3px;border:1px solid #333;min-width:6px", a.bar.appendChild(o), a.cells.push(o);
        }
      }
      a.cells.forEach((l, o) => {
        l.style.background = o < i ? "#3ad17a" : "#1a1a1a";
      });
    }
  }
}
class Au extends HTMLElement {
  connectedCallback() {
    var e, n;
    this.map || (this.body = Dn(this, ((e = this.config) == null ? void 0 : e.title) || "Steps"), this.body.style.padding = "0", this.map = document.createElement("xi-step-map"), (n = this.config) != null && n.sink && this.map.setAttribute("sink", this.config.sink), this.body.appendChild(this.map), this._client && (this.map.client = this._client));
  }
  set client(e) {
    this._client = e, this.map && (this.map.client = e);
  }
  get client() {
    return this._client;
  }
  feed() {
  }
}
const wa = {
  verdict: $u,
  throughput: Tu,
  yield: Su,
  groups: Nu,
  steps: Au
};
for (const [t, e] of Object.entries(wa)) customElements.define(`xi-card-${t}`, e);
const ls = (t) => !!(t && t.card), Ut = (t) => !!(t && (t.dir === "row" || t.dir === "col") && Array.isArray(t.children) && t.children.length >= 1), at = (t) => !!(t && Array.isArray(t.tabs) && t.tabs.length >= 1 && t.tabs.every((e) => e && e.child)), Rn = () => ({ type: "verdict", bind: {}, config: { title: "(empty)" } });
function cs(t) {
  const e = t.children.length;
  return (Array.isArray(t.weights) && t.weights.length === e ? t.weights.slice() : Array(e).fill(1)).map((r) => typeof r == "number" && r > 0 ? r : 1);
}
function Mu(t) {
  const e = cs(t), n = e.reduce((r, s) => r + s, 0) || 1;
  return e.map((r) => r / n);
}
function Ea(t, e) {
  return at(t) ? t.tabs[e].child : t.children[e];
}
function Iu(t, e, n) {
  if (at(t)) {
    const s = t.tabs.slice();
    return s[e] = { ...s[e], child: n }, { ...t, tabs: s };
  }
  const r = t.children.slice();
  return r[e] = n, { ...t, children: r };
}
function Br(t, e, n = []) {
  if (ls(t)) {
    e(t.card, n);
    return;
  }
  Ut(t) ? t.children.forEach((r, s) => Br(r, e, [...n, s])) : at(t) && t.tabs.forEach((r, s) => Br(r.child, e, [...n, s]));
}
function Xu(t) {
  let e = 0;
  return Br(t, () => e++), e;
}
function Ou(t, e) {
  let n = t;
  for (const r of e)
    if (Ut(n) || at(n)) n = Ea(n, r);
    else return;
  return n;
}
function He(t, e, n) {
  if (e.length === 0) return n(t);
  const [r, ...s] = e;
  return Iu(t, r, He(Ea(t, r), s, n));
}
function Yu(t, e, n, r = Rn()) {
  return He(t, e, (s) => ({ dir: n === "col" ? "col" : "row", children: [s, { card: r }], weights: [1, 1] }));
}
function Gu(t, e, n, r = Rn()) {
  if (n = n === "col" ? "col" : "row", e.length === 0) return { dir: n, children: [t, { card: r }], weights: [1, 1] };
  const s = e.slice(0, -1), i = e[e.length - 1], a = Ou(t, s);
  return Ut(a) && a.dir === n ? He(t, s, (l) => {
    const o = l.children.slice();
    o.splice(i + 1, 0, { card: r });
    const c = cs(l);
    return c.splice(i + 1, 0, c[i]), { ...l, children: o, weights: c };
  }) : He(t, e, (l) => ({ dir: n, children: [l, { card: r }], weights: [1, 1] }));
}
function Ku(t, e) {
  if (e.length === 0) return { card: Rn() };
  const n = e.slice(0, -1), r = e[e.length - 1];
  return He(t, n, (s) => {
    if (!Ut(s)) return s;
    const i = s.children.filter((l, o) => o !== r), a = cs(s).filter((l, o) => o !== r);
    return i.length === 1 ? i[0] : { ...s, children: i, weights: a };
  });
}
function Ju(t, e, n) {
  return He(t, e, () => ({ card: n }));
}
function Zu(t, e, n) {
  return He(t, e, (r) => Ut(r) ? { ...r, weights: n.slice() } : r);
}
function Qu(t, e) {
  return He(t, e, (n) => ({ tabs: [{ name: "Page 1", child: n }, { name: "Page 2", child: { card: Rn() } }], active: 0 }));
}
function ef(t, e, n, r = { card: Rn() }) {
  return He(t, e, (s) => at(s) ? { ...s, tabs: [...s.tabs, { name: n || `Page ${s.tabs.length + 1}`, child: r }], active: s.tabs.length } : s);
}
function tf(t, e, n) {
  return He(t, e, (r) => {
    if (!at(r)) return r;
    const s = r.tabs.filter((i, a) => a !== n);
    return s.length === 1 ? s[0].child : { ...r, tabs: s, active: Math.max(0, Math.min(r.active || 0, s.length - 1)) };
  });
}
function nf(t, e, n, r) {
  return He(t, e, (s) => at(s) ? { ...s, tabs: s.tabs.map((i, a) => a === n ? { ...i, name: r } : i) } : s);
}
function rf(t, e, n) {
  return He(t, e, (r) => at(r) ? { ...r, active: n } : r);
}
function Xs(t, e = "root") {
  return ls(t) ? t.card.type ? [] : [`${e}: leaf has no card.type`] : Ut(t) ? t.children.flatMap((n, r) => Xs(n, `${e}.${r}`)) : at(t) ? t.tabs.flatMap((n, r) => Xs(n.child, `${e}.${n.name || r}`)) : [`${e}: node is not a leaf {card}, split {dir,children}, or tabs {tabs}`];
}
function sf(t, { client: e, dashboard: n, pollStatsMs: r = 200 }) {
  const s = t.ownerDocument || globalThis.document, i = globalThis.requestAnimationFrame || ((f) => setTimeout(f, 16)), a = { run_id: -1, compute_ms: null, status: null, result: null, groups: [] };
  let l = [], o = 0;
  function c() {
    o || (o = i(() => {
      o = 0;
      for (const f of l)
        try {
          f.feed(a);
        } catch {
        }
    }));
  }
  function u(f) {
    const g = wa[f.type], p = s.createElement(g ? `xi-card-${f.type}` : "div");
    return g || (p.textContent = `unknown card: ${f.type}`, p.style.cssText = "color:#f88;padding:8px"), p.binding = f.bind || {}, p.config = f.config || {}, g && "client" in p && (p.client = e), p.style.minWidth = "0", p.style.minHeight = "0", p.style.overflow = "hidden", g && l.push(p), p;
  }
  function h(f) {
    let g = Math.min(f.active || 0, f.tabs.length - 1);
    const p = s.createElement("div");
    p.style.cssText = "display:flex;flex-direction:column;min-width:0;min-height:0;width:100%;height:100%";
    const v = s.createElement("div");
    v.style.cssText = "display:flex;gap:2px;flex:0 0 auto;align-items:center;padding:2px 2px 0;overflow:auto";
    const y = s.createElement("div");
    y.style.cssText = "flex:1 1 0;min-width:0;min-height:0;position:relative";
    const w = [], E = [], S = () => {
      w.forEach((k, $) => {
        const C = $ === g;
        k.style.background = C ? "#1e1e1e" : "#121212", k.style.color = C ? "#ddd" : "#888";
      }), E.forEach((k, $) => {
        k.style.display = $ === g ? k.dataset.disp || "" : "none";
      });
    };
    return f.tabs.forEach((k, $) => {
      const C = s.createElement("div");
      C.style.cssText = "padding:4px 11px;cursor:pointer;border-radius:6px 6px 0 0;border:1px solid #333;border-bottom:none;font:12px system-ui,sans-serif", C.textContent = k.name || `Page ${$ + 1}`, C.onclick = () => {
        g = $, S();
      }, w.push(C), v.appendChild(C);
      const T = d(k.child);
      T.style.cssText += ";position:absolute;inset:0;min-width:0;min-height:0;border:1px solid #333;border-radius:0 6px 6px 6px;overflow:hidden", T.dataset.disp = T.style.display, E.push(T), y.appendChild(T);
    }), S(), p.append(v, y), p;
  }
  function d(f) {
    if (ls(f)) return u(f.card);
    if (at(f)) return h(f);
    if (!Ut(f)) {
      const y = s.createElement("div");
      return y.textContent = "bad layout node", y.style.color = "#f88", y;
    }
    const g = f.dir === "col", p = s.createElement("div");
    p.style.cssText = `display:flex;flex-direction:${g ? "column" : "row"};min-width:0;min-height:0;width:100%;height:100%`;
    const v = Mu(f);
    return f.children.forEach((y, w) => {
      const E = d(y);
      E.style.flex = `${v[w]} 1 0`, E.style.minWidth = "0", E.style.minHeight = "0", p.appendChild(E);
    }), p;
  }
  function x() {
    l = [], t.replaceChildren(), t.style.cssText += ";display:flex;min-width:0;min-height:0";
    const f = n && n.layout;
    if (!f) return;
    const g = d(f);
    g.style.flex = "1 1 0", g.style.minWidth = "0", g.style.minHeight = "0", t.appendChild(g), c();
  }
  const _ = [
    e.onEvent((f) => {
      f.name === "run_finished" && f.data ? (typeof f.data.run_id == "number" && (a.run_id = f.data.run_id), typeof f.data.inspect_compute_us == "number" ? a.compute_ms = f.data.inspect_compute_us / 1e3 : typeof f.data.ms == "number" && (a.compute_ms = f.data.ms), c()) : f.name === "run_result" && f.data ? (a.result = f.data, c()) : f.name === "status" && (a.status = f.data, c());
    })
  ], m = setInterval(() => {
    e.cmd("dispatch_stats").then((f) => {
      f && Array.isArray(f.groups) && (a.groups = f.groups, c());
    }).catch(() => {
    });
  }, r);
  return x(), {
    setDashboard(f) {
      n = f, x();
    },
    state: a,
    destroy() {
      _.forEach((f) => f()), clearInterval(m), t.replaceChildren();
    }
  };
}
const af = [
  "xi-slider",
  "xi-number",
  "xi-toggle",
  "xi-radio",
  "xi-dropdown",
  "xi-text",
  "xi-button",
  "xi-badge",
  "xi-trace",
  "xi-image-viewer",
  "xi-image-editor",
  "xi-step-map"
];
export {
  zc as BUSY_CLOSE_CODE,
  wa as CARDS,
  Us as COLORMAPS,
  Xc as CONTROL_TAGS,
  ba as RENDERERS,
  ca as STEPS_CHANNEL,
  Lc as StepModel,
  Rr as TOOLS,
  af as XI_COMPONENTS,
  Pu as XiClient,
  Gu as addSibling,
  ef as addTab,
  Xu as countLeaves,
  Uc as createVsCodeApi,
  Ec as decodeXEX1,
  Br as eachLeaf,
  Rn as emptyCard,
  Ou as getNode,
  uu as heatmapRGBA,
  cu as imageRGBA,
  Yc as inferDescriptor,
  Bu as installVsCodeShim,
  ls as isLeaf,
  Ut as isSplit,
  at as isTabs,
  Ts as makeTool,
  sf as mountDashboard,
  Wu as mountLiveView,
  Fu as mountPanel,
  ju as mountParamPanel,
  Uu as mountPluginlets,
  zu as mountSchema,
  ga as normalize,
  hu as overlayOps,
  Gc as paramsToControls,
  Nc as parseStepTrace,
  gu as pickRenderer,
  fu as profilePoints,
  ma as readScalars,
  Vu as registerTeachPanelDemo,
  Ru as registerTool,
  Wc as registerWidget,
  Ku as removePane,
  tf as removeTab,
  nf as renameTab,
  qu as renderDescriptor,
  rf as setActive,
  Ju as setCard,
  Zu as setWeights,
  Yu as splitLeaf,
  pu as tableRows,
  Mc as traceFromFrame,
  Hu as unregisterWidget,
  Xs as validate,
  Mu as weightsOf,
  Qu as wrapInTabs
};
