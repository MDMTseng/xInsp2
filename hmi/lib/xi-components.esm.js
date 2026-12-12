var La = Object.defineProperty;
var br = (t) => {
  throw TypeError(t);
};
var Ra = (t, e, n) => e in t ? La(t, e, { enumerable: !0, configurable: !0, writable: !0, value: n }) : t[e] = n;
var K = (t, e, n) => Ra(t, typeof e != "symbol" ? e + "" : e, n), vs = (t, e, n) => e.has(t) || br("Cannot " + n);
var b = (t, e, n) => (vs(t, e, "read from private field"), n ? n.call(t) : e.get(t)), B = (t, e, n) => e.has(t) ? br("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, n), L = (t, e, n, s) => (vs(t, e, "write to private field"), s ? s.call(t, n) : e.set(t, n), n), W = (t, e, n) => (vs(t, e, "access private method"), n);
var ei;
typeof window < "u" && ((ei = window.__svelte ?? (window.__svelte = {})).v ?? (ei.v = /* @__PURE__ */ new Set())).add("5");
const Da = 1, Pa = 2, si = 4, Ba = 8, za = 16, Fa = 1, Wa = 4, Ha = 8, Ua = 16, Va = 1, ja = 2, ri = "[", Vs = "[!", xr = "[?", js = "]", rn = {}, se = Symbol("uninitialized"), Ga = "http://www.w3.org/1999/xhtml", ii = !1;
var Gs = Array.isArray, Xa = Array.prototype.indexOf, Yn = Array.prototype.includes, cs = Array.from, Kn = Object.keys, Jn = Object.defineProperty, Dt = Object.getOwnPropertyDescriptor, qa = Object.getOwnPropertyDescriptors, Ya = Object.prototype, Ka = Array.prototype, ai = Object.getPrototypeOf, yr = Object.isExtensible;
const Ja = () => {
};
function Za(t) {
  for (var e = 0; e < t.length; e++)
    t[e]();
}
function oi() {
  var t, e, n = new Promise((s, r) => {
    t = s, e = r;
  });
  return { promise: n, resolve: t, reject: e };
}
const ue = 2, an = 4, us = 8, li = 1 << 24, Xe = 16, Ke = 32, gt = 64, Es = 128, ze = 512, re = 1024, ie = 2048, st = 4096, be = 8192, Me = 16384, Ut = 32768, Ts = 1 << 25, on = 65536, Zn = 1 << 17, Qa = 1 << 18, Vt = 1 << 19, eo = 1 << 20, et = 1 << 25, Wt = 65536, Qn = 1 << 21, Kt = 1 << 22, Tt = 1 << 23, Pt = Symbol("$state"), ci = Symbol("legacy props"), to = Symbol(""), Hn = Symbol("attributes"), Cs = Symbol("class"), Ss = Symbol("style"), vn = Symbol("text"), ui = Symbol("form reset"), fs = new class extends Error {
  constructor() {
    super(...arguments);
    K(this, "name", "StaleReactionError");
    K(this, "message", "The reaction that called `getAbortSignal()` was re-run or destroyed");
  }
}();
var ti;
const fi = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!((ti = globalThis.document) != null && ti.contentType) && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
), Xs = 3, In = 8;
function no() {
  throw new Error("https://svelte.dev/e/async_derived_orphan");
}
function so(t, e, n) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function ro(t) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function io() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function ao(t) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function oo() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function lo() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function co(t) {
  throw new Error("https://svelte.dev/e/props_invalid_value");
}
function uo() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function fo() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function ho() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function po() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
function mo() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function ds(t) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function vo() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function go() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let H = !1;
function qe(t) {
  H = t;
}
let J;
function Ie(t) {
  if (t === null)
    throw ds(), rn;
  return J = t;
}
function On() {
  return Ie(/* @__PURE__ */ yt(J));
}
function R(t) {
  if (H) {
    if (/* @__PURE__ */ yt(J) !== null)
      throw ds(), rn;
    J = t;
  }
}
function bo(t = 1) {
  if (H) {
    for (var e = t, n = J; e--; )
      n = /** @type {TemplateNode} */
      /* @__PURE__ */ yt(n);
    J = n;
  }
}
function es(t = !0) {
  for (var e = 0, n = J; ; ) {
    if (n.nodeType === In) {
      var s = (
        /** @type {Comment} */
        n.data
      );
      if (s === js) {
        if (e === 0) return n;
        e -= 1;
      } else (s === ri || s === Vs || // "[1", "[2", etc. for if blocks
      s[0] === "[" && !isNaN(Number(s.slice(1)))) && (e += 1);
    }
    var r = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ yt(n)
    );
    t && n.remove(), n = r;
  }
}
function di(t) {
  if (!t || t.nodeType !== In)
    throw ds(), rn;
  return (
    /** @type {Comment} */
    t.data
  );
}
function hi(t) {
  return t === this.v;
}
function xo(t, e) {
  return t != t ? e == e : t !== e || t !== null && typeof t == "object" || typeof t == "function";
}
function pi(t) {
  return !xo(t, this.v);
}
let yo = !1, xe = null;
function ln(t) {
  xe = t;
}
function ae(t, e = !1, n) {
  xe = {
    p: xe,
    i: !1,
    c: null,
    e: null,
    s: t,
    x: null,
    r: (
      /** @type {Effect} */
      z
    ),
    l: null
  };
}
function oe(t) {
  var e = (
    /** @type {ComponentContext} */
    xe
  ), n = e.e;
  if (n !== null) {
    e.e = null;
    for (var s of n)
      Wi(s);
  }
  return t !== void 0 && (e.x = t), e.i = !0, xe = e.p, t ?? /** @type {T} */
  {};
}
function mi() {
  return !0;
}
let St = [];
function vi() {
  var t = St;
  St = [], Za(t);
}
function vt(t) {
  if (St.length === 0 && !wn) {
    var e = St;
    queueMicrotask(() => {
      e === St && vi();
    });
  }
  St.push(t);
}
function _o() {
  for (; St.length > 0; )
    vi();
}
function gi(t) {
  var e = z;
  if (e === null)
    return F.f |= Tt, t;
  if ((e.f & Ut) === 0 && (e.f & an) === 0)
    throw t;
  Et(t, e);
}
function Et(t, e) {
  if (!(e !== null && (e.f & Me) !== 0)) {
    for (; e !== null; ) {
      if ((e.f & Es) !== 0) {
        if ((e.f & Ut) === 0)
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
const wo = -7169;
function ee(t, e) {
  t.f = t.f & wo | e;
}
function qs(t) {
  (t.f & ze) !== 0 || t.deps === null ? ee(t, re) : ee(t, st);
}
function bi(t) {
  if (t !== null)
    for (const e of t)
      (e.f & ue) === 0 || (e.f & Wt) === 0 || (e.f ^= Wt, bi(
        /** @type {Derived} */
        e.deps
      ));
}
function xi(t, e, n) {
  (t.f & ie) !== 0 ? e.add(t) : (t.f & st) !== 0 && n.add(t), bi(t.deps), ee(t, re);
}
let zn = !1;
function ko(t) {
  var e = zn;
  try {
    return zn = !1, [t(), zn];
  } finally {
    zn = e;
  }
}
function Eo(t) {
  let e = 0, n = Ht(0), s;
  return () => {
    er() && (O(n), nr(() => (e === 0 && (s = ar(() => t(() => kn(n)))), e += 1, () => {
      vt(() => {
        e -= 1, e === 0 && (s == null || s(), s = void 0, kn(n));
      });
    })));
  };
}
var To = on | Vt;
function Co(t, e, n, s) {
  new So(t, e, n, s);
}
var Se, Cn, Re, Mt, we, De, ve, Ne, ct, It, wt, Jt, Sn, Nn, ut, as, Z, yi, _i, wi, Ns, Un, Vn, $s, As;
class So {
  /**
   * @param {TemplateNode} node
   * @param {BoundaryProps} props
   * @param {((anchor: Node) => void)} children
   * @param {((error: unknown) => unknown) | undefined} [transform_error]
   */
  constructor(e, n, s, r) {
    B(this, Z);
    /** @type {Boundary | null} */
    K(this, "parent");
    K(this, "is_pending", !1);
    /**
     * API-level transformError transform function. Transforms errors before they reach the `failed` snippet.
     * Inherited from parent boundary, or defaults to identity.
     * @type {(error: unknown) => unknown}
     */
    K(this, "transform_error");
    /** @type {TemplateNode} */
    B(this, Se);
    /** @type {TemplateNode | null} */
    B(this, Cn, H ? J : null);
    /** @type {BoundaryProps} */
    B(this, Re);
    /** @type {((anchor: Node) => void)} */
    B(this, Mt);
    /** @type {Effect} */
    B(this, we);
    /** @type {Effect | null} */
    B(this, De, null);
    /** @type {Effect | null} */
    B(this, ve, null);
    /** @type {Effect | null} */
    B(this, Ne, null);
    /** @type {DocumentFragment | null} */
    B(this, ct, null);
    B(this, It, 0);
    B(this, wt, 0);
    B(this, Jt, !1);
    /** @type {Set<Effect>} */
    B(this, Sn, /* @__PURE__ */ new Set());
    /** @type {Set<Effect>} */
    B(this, Nn, /* @__PURE__ */ new Set());
    /**
     * A source containing the number of pending async deriveds/expressions.
     * Only created if `$effect.pending()` is used inside the boundary,
     * otherwise updating the source results in needless `Batch.ensure()`
     * calls followed by no-op flushes
     * @type {Source<number> | null}
     */
    B(this, ut, null);
    B(this, as, Eo(() => (L(this, ut, Ht(b(this, It))), () => {
      L(this, ut, null);
    })));
    var i;
    L(this, Se, e), L(this, Re, n), L(this, Mt, (a) => {
      var l = (
        /** @type {Effect} */
        z
      );
      l.b = this, l.f |= Es, s(a);
    }), this.parent = /** @type {Effect} */
    z.b, this.transform_error = r ?? ((i = this.parent) == null ? void 0 : i.transform_error) ?? ((a) => a), L(this, we, sr(() => {
      if (H) {
        const a = (
          /** @type {Comment} */
          b(this, Cn)
        );
        On();
        const l = a.data === Vs;
        if (a.data.startsWith(xr)) {
          const c = JSON.parse(a.data.slice(xr.length));
          W(this, Z, _i).call(this, c);
        } else l ? W(this, Z, wi).call(this) : W(this, Z, yi).call(this);
      } else
        W(this, Z, Ns).call(this);
    }, To)), H && L(this, Se, J);
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(e) {
    xi(e, b(this, Sn), b(this, Nn));
  }
  /**
   * Returns `false` if the effect exists inside a boundary whose pending snippet is shown
   * @returns {boolean}
   */
  is_rendered() {
    return !this.is_pending && (!this.parent || this.parent.is_rendered());
  }
  has_pending_snippet() {
    return !!b(this, Re).pending;
  }
  /**
   * Update the source that powers `$effect.pending()` inside this boundary,
   * and controls when the current `pending` snippet (if any) is removed.
   * Do not call from inside the class
   * @param {1 | -1} d
   * @param {Batch} batch
   */
  update_pending_count(e, n) {
    W(this, Z, $s).call(this, e, n), L(this, It, b(this, It) + e), !(!b(this, ut) || b(this, Jt)) && (L(this, Jt, !0), vt(() => {
      L(this, Jt, !1), b(this, ut) && cn(b(this, ut), b(this, It));
    }));
  }
  get_effect_pending() {
    return b(this, as).call(this), O(
      /** @type {Source<number>} */
      b(this, ut)
    );
  }
  /** @param {unknown} error */
  error(e) {
    if (!b(this, Re).onerror && !b(this, Re).failed)
      throw e;
    D != null && D.is_fork ? (b(this, De) && D.skip_effect(b(this, De)), b(this, ve) && D.skip_effect(b(this, ve)), b(this, Ne) && D.skip_effect(b(this, Ne)), D.oncommit(() => {
      W(this, Z, As).call(this, e);
    })) : W(this, Z, As).call(this, e);
  }
}
Se = new WeakMap(), Cn = new WeakMap(), Re = new WeakMap(), Mt = new WeakMap(), we = new WeakMap(), De = new WeakMap(), ve = new WeakMap(), Ne = new WeakMap(), ct = new WeakMap(), It = new WeakMap(), wt = new WeakMap(), Jt = new WeakMap(), Sn = new WeakMap(), Nn = new WeakMap(), ut = new WeakMap(), as = new WeakMap(), Z = new WeakSet(), yi = function() {
  try {
    L(this, De, Be(() => b(this, Mt).call(this, b(this, Se))));
  } catch (e) {
    this.error(e);
  }
}, /**
 * @param {unknown} error The deserialized error from the server's hydration comment
 */
_i = function(e) {
  const n = b(this, Re).failed;
  n && L(this, Ne, Be(() => {
    n(
      b(this, Se),
      () => e,
      () => () => {
      }
    );
  }));
}, wi = function() {
  const e = b(this, Re).pending;
  e && (this.is_pending = !0, L(this, ve, Be(() => e(b(this, Se)))), vt(() => {
    var n = L(this, ct, document.createDocumentFragment()), s = tt();
    n.append(s), L(this, De, W(this, Z, Vn).call(this, () => Be(() => b(this, Mt).call(this, s)))), b(this, wt) === 0 && (b(this, Se).before(n), L(this, ct, null), zt(
      /** @type {Effect} */
      b(this, ve),
      () => {
        L(this, ve, null);
      }
    ), W(this, Z, Un).call(
      this,
      /** @type {Batch} */
      D
    ));
  }));
}, Ns = function() {
  try {
    if (this.is_pending = this.has_pending_snippet(), L(this, wt, 0), L(this, It, 0), L(this, De, Be(() => {
      b(this, Mt).call(this, b(this, Se));
    })), b(this, wt) > 0) {
      var e = L(this, ct, document.createDocumentFragment());
      ir(b(this, De), e);
      const n = (
        /** @type {(anchor: Node) => void} */
        b(this, Re).pending
      );
      L(this, ve, Be(() => n(b(this, Se))));
    } else
      W(this, Z, Un).call(
        this,
        /** @type {Batch} */
        D
      );
  } catch (n) {
    this.error(n);
  }
}, /**
 * @param {Batch} batch
 */
Un = function(e) {
  this.is_pending = !1, e.transfer_effects(b(this, Sn), b(this, Nn));
}, /**
 * @template T
 * @param {() => T} fn
 */
Vn = function(e) {
  var n = z, s = F, r = xe;
  Fe(b(this, we)), Te(b(this, we)), ln(b(this, we).ctx);
  try {
    return Ct.ensure(), e();
  } catch (i) {
    return gi(i), null;
  } finally {
    Fe(n), Te(s), ln(r);
  }
}, /**
 * Updates the pending count associated with the currently visible pending snippet,
 * if any, such that we can replace the snippet with content once work is done
 * @param {1 | -1} d
 * @param {Batch} batch
 */
$s = function(e, n) {
  var s;
  if (!this.has_pending_snippet()) {
    this.parent && W(s = this.parent, Z, $s).call(s, e, n);
    return;
  }
  L(this, wt, b(this, wt) + e), b(this, wt) === 0 && (W(this, Z, Un).call(this, n), b(this, ve) && zt(b(this, ve), () => {
    L(this, ve, null);
  }), b(this, ct) && (b(this, Se).before(b(this, ct)), L(this, ct, null)));
}, /**
 * @param {unknown} error
 */
As = function(e) {
  b(this, De) && (ye(b(this, De)), L(this, De, null)), b(this, ve) && (ye(b(this, ve)), L(this, ve, null)), b(this, Ne) && (ye(b(this, Ne)), L(this, Ne, null)), H && (Ie(
    /** @type {TemplateNode} */
    b(this, Cn)
  ), bo(), Ie(es()));
  var n = b(this, Re).onerror;
  let s = b(this, Re).failed;
  var r = !1, i = !1;
  const a = () => {
    if (r) {
      go();
      return;
    }
    r = !0, i && po(), b(this, Ne) !== null && zt(b(this, Ne), () => {
      L(this, Ne, null);
    }), W(this, Z, Vn).call(this, () => {
      W(this, Z, Ns).call(this);
    });
  }, l = (o) => {
    try {
      i = !0, n == null || n(o, a), i = !1;
    } catch (c) {
      Et(c, b(this, we) && b(this, we).parent);
    }
    s && L(this, Ne, W(this, Z, Vn).call(this, () => {
      try {
        return Be(() => {
          var c = (
            /** @type {Effect} */
            z
          );
          c.b = this, c.f |= Es, s(
            b(this, Se),
            () => o,
            () => a
          );
        });
      } catch (c) {
        return Et(
          c,
          /** @type {Effect} */
          b(this, we).parent
        ), null;
      }
    }));
  };
  vt(() => {
    var o;
    try {
      o = this.transform_error(e);
    } catch (c) {
      Et(c, b(this, we) && b(this, we).parent);
      return;
    }
    o !== null && typeof o == "object" && typeof /** @type {any} */
    o.then == "function" ? o.then(
      l,
      /** @param {unknown} e */
      (c) => Et(c, b(this, we) && b(this, we).parent)
    ) : l(o);
  });
};
function No(t, e, n, s) {
  const r = En;
  var i = t.filter((m) => !m.settled), a = e.map(r);
  if (n.length === 0 && i.length === 0) {
    s(a);
    return;
  }
  var l = (
    /** @type {Effect} */
    z
  ), o = $o(), c = i.length === 1 ? i[0].promise : i.length > 1 ? Promise.all(i.map((m) => m.promise)) : null;
  function u(m) {
    if ((l.f & Me) === 0) {
      o();
      try {
        s([...a, ...m]);
      } catch (y) {
        Et(y, l);
      }
      ts();
    }
  }
  var d = ki();
  if (n.length === 0) {
    c.then(() => u([])).finally(d);
    return;
  }
  function f() {
    Promise.all(n.map((m) => /* @__PURE__ */ Ao(m))).then(u).catch((m) => Et(m, l)).finally(d);
  }
  c ? c.then(() => {
    o(), f(), ts();
  }) : f();
}
function $o() {
  var t = (
    /** @type {Effect} */
    z
  ), e = F, n = xe, s = (
    /** @type {Batch} */
    D
  );
  return function(i = !0) {
    Fe(t), Te(e), ln(n), i && (t.f & Me) === 0 && (s == null || s.activate(), s == null || s.apply());
  };
}
function ts(t = !0) {
  Fe(null), Te(null), ln(null), t && (D == null || D.deactivate());
}
function ki() {
  var t = (
    /** @type {Effect} */
    z
  ), e = t.b, n = (
    /** @type {Batch} */
    D
  ), s = !!(e != null && e.is_rendered());
  return e == null || e.update_pending_count(1, n), n.increment(s, t), () => {
    e == null || e.update_pending_count(-1, n), n.decrement(s, t);
  };
}
// @__NO_SIDE_EFFECTS__
function En(t) {
  var e = ue | ie;
  return z !== null && (z.f |= Vt), {
    ctx: xe,
    deps: null,
    effects: null,
    equals: hi,
    f: e,
    fn: t,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      se
    ),
    wv: 0,
    parent: z,
    ac: null
  };
}
const gn = Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function Ao(t, e, n) {
  let s = (
    /** @type {Effect | null} */
    z
  );
  s === null && no();
  var r = (
    /** @type {Promise<V>} */
    /** @type {unknown} */
    void 0
  ), i = Ht(
    /** @type {V} */
    se
  ), a = !F, l = /* @__PURE__ */ new Set();
  return Uo(() => {
    var m, y;
    var o = (
      /** @type {Effect} */
      z
    ), c = oi();
    r = c.promise;
    try {
      Promise.resolve(t()).then(c.resolve, (v) => {
        v !== fs && c.reject(v);
      }).finally(ts);
    } catch (v) {
      c.reject(v), ts();
    }
    var u = (
      /** @type {Batch} */
      D
    );
    if (a) {
      if ((o.f & Ut) !== 0)
        var d = ki();
      if (
        // boundary can be null if the async derived is inside an $effect.root not connected to the component render tree
        (m = s.b) != null && m.is_rendered()
      )
        (y = u.async_deriveds.get(o)) == null || y.reject(gn);
      else
        for (const v of l.values())
          v.reject(gn);
      l.add(c), u.async_deriveds.set(o, c);
    }
    const f = (v, g = void 0) => {
      d == null || d(), l.delete(c), g !== gn && (u.activate(), g ? (i.f |= Tt, cn(i, g)) : ((i.f & Tt) !== 0 && (i.f ^= Tt), cn(i, v)), u.deactivate());
    };
    c.promise.then(f, (v) => f(null, v || "unknown"));
  }), tr(() => {
    for (const o of l)
      o.reject(gn);
  }), new Promise((o) => {
    function c(u) {
      function d() {
        u === r ? o(i) : c(r);
      }
      u.then(d, d);
    }
    c(r);
  });
}
// @__NO_SIDE_EFFECTS__
function Nt(t) {
  const e = /* @__PURE__ */ En(t);
  return Xi(e), e;
}
// @__NO_SIDE_EFFECTS__
function Ei(t) {
  const e = /* @__PURE__ */ En(t);
  return e.equals = pi, e;
}
function Mo(t) {
  var e = t.effects;
  if (e !== null) {
    t.effects = null;
    for (var n = 0; n < e.length; n += 1)
      ye(
        /** @type {Effect} */
        e[n]
      );
  }
}
function Ys(t) {
  var e, n = z, s = t.parent;
  if (!bt && s !== null && t.v !== se && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (s.f & (Me | be)) !== 0)
    return mo(), t.v;
  Fe(s);
  try {
    t.f &= ~Wt, Mo(t), e = Ji(t);
  } finally {
    Fe(n);
  }
  return e;
}
function Ti(t) {
  var e = Ys(t);
  if (!t.equals(e) && (t.wv = Yi(), (!(D != null && D.is_fork) || t.deps === null) && (D !== null ? (D.capture(t, e, !0), _n == null || _n.capture(t, e, !0)) : t.v = e, t.deps === null))) {
    ee(t, re);
    return;
  }
  bt || (le !== null ? (er() || D != null && D.is_fork) && le.set(t, e) : qs(t));
}
function Io(t) {
  var e, n;
  if (t.effects !== null)
    for (const s of t.effects)
      (s.teardown || s.ac) && ((e = s.teardown) == null || e.call(s), (n = s.ac) == null || n.abort(fs), s.fn !== null && (s.teardown = Ja), s.ac = null, Tn(s, 0), rr(s));
}
function Ci(t) {
  if (t.effects !== null)
    for (const e of t.effects)
      e.teardown && e.fn !== null && fn(e);
}
let gs = null, Gt = null, D = null, _n = null, le = null, Ms = null, wn = !1, bs = !1, Yt = null, jn = null;
var _r = 0;
let Oo = 1;
var Zt, kt, Ot, Qt, en, tn, ft, nn, ke, $n, dt, je, Ze, sn, Lt, q, Is, bn, Os, Si, Ni, qt, Lo, xn;
const os = class os {
  constructor() {
    B(this, q);
    K(this, "id", Oo++);
    /** True as soon as `#process` was called */
    B(this, Zt, !1);
    K(this, "linked", !0);
    /** @type {Batch | null} */
    B(this, kt, null);
    /** @type {Batch | null} */
    B(this, Ot, null);
    /** @type {Map<Effect, ReturnType<typeof deferred<any>>>} */
    K(this, "async_deriveds", /* @__PURE__ */ new Map());
    /**
     * The current values of any signals that are updated in this batch.
     * Tuple format: [value, is_derived] (note: is_derived is false for deriveds, too, if they were overridden via assignment)
     * They keys of this map are identical to `this.#previous`
     * @type {Map<Value, [any, boolean]>}
     */
    K(this, "current", /* @__PURE__ */ new Map());
    /**
     * The values of any signals (sources and deriveds) that are updated in this batch _before_ those updates took place.
     * They keys of this map are identical to `this.#current`
     * @type {Map<Value, any>}
     */
    K(this, "previous", /* @__PURE__ */ new Map());
    /**
     * When the batch is committed (and the DOM is updated), we need to remove old branches
     * and append new ones by calling the functions added inside (if/each/key/etc) blocks
     * @type {Set<(batch: Batch) => void>}
     */
    B(this, Qt, /* @__PURE__ */ new Set());
    /**
     * If a fork is discarded, we need to destroy any effects that are no longer needed
     * @type {Set<(batch: Batch) => void>}
     */
    B(this, en, /* @__PURE__ */ new Set());
    /**
     * The number of async effects that are currently in flight
     */
    B(this, tn, 0);
    /**
     * Async effects that are currently in flight, _not_ inside a pending boundary
     * @type {Map<Effect, number>}
     */
    B(this, ft, /* @__PURE__ */ new Map());
    /**
     * A deferred that resolves when the batch is committed, used with `settled()`
     * TODO replace with Promise.withResolvers once supported widely enough
     * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
     */
    B(this, nn, null);
    /**
     * The root effects that need to be flushed
     * @type {Effect[]}
     */
    B(this, ke, []);
    /**
     * Effects created while this batch was active.
     * @type {Effect[]}
     */
    B(this, $n, []);
    /**
     * Deferred effects (which run after async work has completed) that are DIRTY
     * @type {Set<Effect>}
     */
    B(this, dt, /* @__PURE__ */ new Set());
    /**
     * Deferred effects that are MAYBE_DIRTY
     * @type {Set<Effect>}
     */
    B(this, je, /* @__PURE__ */ new Set());
    /**
     * A map of branches that still exist, but will be destroyed when this batch
     * is committed — we skip over these during `process`.
     * The value contains child effects that were dirty/maybe_dirty before being reset,
     * so they can be rescheduled if the branch survives.
     * @type {Map<Effect, { d: Effect[], m: Effect[] }>}
     */
    B(this, Ze, /* @__PURE__ */ new Map());
    /**
     * Inverse of #skipped_branches which we need to tell prior batches to unskip them when committing
     * @type {Set<Effect>}
     */
    B(this, sn, /* @__PURE__ */ new Set());
    K(this, "is_fork", !1);
    B(this, Lt, !1);
    Gt === null ? gs = Gt = this : (L(Gt, Ot, this), L(this, kt, Gt)), Gt = this;
  }
  /**
   * Add an effect to the #skipped_branches map and reset its children
   * @param {Effect} effect
   */
  skip_effect(e) {
    b(this, Ze).has(e) || b(this, Ze).set(e, { d: [], m: [] }), b(this, sn).delete(e);
  }
  /**
   * Remove an effect from the #skipped_branches map and reschedule
   * any tracked dirty/maybe_dirty child effects
   * @param {Effect} effect
   * @param {(e: Effect) => void} callback
   */
  unskip_effect(e, n = (s) => this.schedule(s)) {
    var s = b(this, Ze).get(e);
    if (s) {
      b(this, Ze).delete(e);
      for (var r of s.d)
        ee(r, ie), n(r);
      for (r of s.m)
        ee(r, st), n(r);
    }
    b(this, sn).add(e);
  }
  /**
   * Associate a change to a given source with the current
   * batch, noting its previous and current values
   * @param {Value} source
   * @param {any} value
   * @param {boolean} [is_derived]
   */
  capture(e, n, s = !1) {
    e.v !== se && !this.previous.has(e) && this.previous.set(e, e.v), (e.f & Tt) === 0 && (this.current.set(e, [n, s]), le == null || le.set(e, n)), this.is_fork || (e.v = n);
  }
  activate() {
    D = this;
  }
  deactivate() {
    D = null, le = null;
  }
  flush() {
    try {
      bs = !0, D = this, W(this, q, bn).call(this);
    } finally {
      _r = 0, Ms = null, Yt = null, jn = null, bs = !1, D = null, le = null, Bt.clear();
    }
  }
  discard() {
    var e;
    for (const n of b(this, en)) n(this);
    b(this, en).clear();
    for (const n of this.async_deriveds.values())
      n.reject(gn);
    W(this, q, xn).call(this), (e = b(this, nn)) == null || e.resolve();
  }
  /**
   * @param {Effect} effect
   */
  register_created_effect(e) {
    b(this, $n).push(e);
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  increment(e, n) {
    if (L(this, tn, b(this, tn) + 1), e) {
      let s = b(this, ft).get(n) ?? 0;
      b(this, ft).set(n, s + 1);
    }
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  decrement(e, n) {
    if (L(this, tn, b(this, tn) - 1), e) {
      let s = b(this, ft).get(n) ?? 0;
      s === 1 ? b(this, ft).delete(n) : b(this, ft).set(n, s - 1);
    }
    b(this, Lt) || (L(this, Lt, !0), vt(() => {
      L(this, Lt, !1), this.linked && this.flush();
    }));
  }
  /**
   * @param {Set<Effect>} dirty_effects
   * @param {Set<Effect>} maybe_dirty_effects
   */
  transfer_effects(e, n) {
    for (const s of e)
      b(this, dt).add(s);
    for (const s of n)
      b(this, je).add(s);
    e.clear(), n.clear();
  }
  /** @param {(batch: Batch) => void} fn */
  oncommit(e) {
    b(this, Qt).add(e);
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(e) {
    b(this, en).add(e);
  }
  settled() {
    return (b(this, nn) ?? L(this, nn, oi())).promise;
  }
  static ensure() {
    if (D === null) {
      const e = D = new os();
      !bs && !wn && vt(() => {
        b(e, Zt) || e.flush();
      });
    }
    return D;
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
    var r;
    if (Ms = e, (r = e.b) != null && r.is_pending && (e.f & (an | us | li)) !== 0 && (e.f & Ut) === 0) {
      e.b.defer_effect(e);
      return;
    }
    for (var n = e; n.parent !== null; ) {
      n = n.parent;
      var s = n.f;
      if (Yt !== null && n === z && (F === null || (F.f & ue) === 0))
        return;
      if ((s & (gt | Ke)) !== 0) {
        if ((s & re) === 0)
          return;
        n.f ^= re;
      }
    }
    b(this, ke).push(n);
  }
};
Zt = new WeakMap(), kt = new WeakMap(), Ot = new WeakMap(), Qt = new WeakMap(), en = new WeakMap(), tn = new WeakMap(), ft = new WeakMap(), nn = new WeakMap(), ke = new WeakMap(), $n = new WeakMap(), dt = new WeakMap(), je = new WeakMap(), Ze = new WeakMap(), sn = new WeakMap(), Lt = new WeakMap(), q = new WeakSet(), Is = function() {
  if (this.is_fork) return !0;
  for (const s of b(this, ft).keys()) {
    for (var e = s, n = !1; e.parent !== null; ) {
      if (b(this, Ze).has(e)) {
        n = !0;
        break;
      }
      e = e.parent;
    }
    if (!n)
      return !0;
  }
  return !1;
}, bn = function() {
  var o, c, u, d;
  L(this, Zt, !0), _r++ > 1e3 && (W(this, q, xn).call(this), Ro());
  for (const f of b(this, dt))
    b(this, je).delete(f), ee(f, ie), this.schedule(f);
  for (const f of b(this, je))
    ee(f, st), this.schedule(f);
  const e = b(this, ke);
  L(this, ke, []), this.apply();
  var n = Yt = [], s = [], r = jn = [];
  for (const f of e)
    try {
      W(this, q, Os).call(this, f, n, s);
    } catch (m) {
      throw Mi(f), W(this, q, Is).call(this) || this.discard(), m;
    }
  if (D = null, r.length > 0) {
    var i = os.ensure();
    for (const f of r)
      i.schedule(f);
  }
  if (Yt = null, jn = null, W(this, q, Is).call(this)) {
    W(this, q, qt).call(this, s), W(this, q, qt).call(this, n);
    for (const [f, m] of b(this, Ze))
      Ai(f, m);
    r.length > 0 && /** @type {unknown} */
    W(o = D, q, bn).call(o);
    return;
  }
  const a = W(this, q, Si).call(this);
  if (a) {
    W(this, q, qt).call(this, s), W(this, q, qt).call(this, n), W(c = a, q, Ni).call(c, this);
    return;
  }
  b(this, dt).clear(), b(this, je).clear();
  for (const f of b(this, Qt)) f(this);
  b(this, Qt).clear(), _n = this, wr(s), wr(n), _n = null, (u = b(this, nn)) == null || u.resolve();
  var l = (
    /** @type {Batch | null} */
    /** @type {unknown} */
    D
  );
  if (b(this, tn) === 0 && (b(this, ke).length === 0 || l !== null) && W(this, q, xn).call(this), b(this, ke).length > 0)
    if (l !== null) {
      const f = l;
      b(f, ke).push(...b(this, ke).filter((m) => !b(f, ke).includes(m)));
    } else
      l = this;
  l !== null && W(d = l, q, bn).call(d);
}, /**
 * Traverse the effect tree, executing effects or stashing
 * them for later execution as appropriate
 * @param {Effect} root
 * @param {Effect[]} effects
 * @param {Effect[]} render_effects
 */
Os = function(e, n, s) {
  e.f ^= re;
  for (var r = e.first; r !== null; ) {
    var i = r.f, a = (i & (Ke | gt)) !== 0, l = a && (i & re) !== 0, o = l || (i & be) !== 0 || b(this, Ze).has(r);
    if (!o && r.fn !== null) {
      a ? r.f ^= re : (i & an) !== 0 ? n.push(r) : Ln(r) && ((i & Xe) !== 0 && b(this, je).add(r), fn(r));
      var c = r.first;
      if (c !== null) {
        r = c;
        continue;
      }
    }
    for (; r !== null; ) {
      var u = r.next;
      if (u !== null) {
        r = u;
        break;
      }
      r = r.parent;
    }
  }
}, Si = function() {
  for (var e = b(this, kt); e !== null; ) {
    if (!e.is_fork) {
      for (const [n, [, s]] of this.current)
        if (e.current.has(n) && !s)
          return e;
    }
    e = b(e, kt);
  }
  return null;
}, /**
 * @param {Batch} batch
 */
Ni = function(e) {
  var s;
  for (const [r, i] of e.current)
    !this.previous.has(r) && e.previous.has(r) && this.previous.set(r, e.previous.get(r)), this.current.set(r, i);
  for (const [r, i] of e.async_deriveds) {
    const a = this.async_deriveds.get(r);
    a && i.promise.then(a.resolve).catch(a.reject);
  }
  e.async_deriveds.clear(), this.transfer_effects(b(e, dt), b(e, je));
  const n = (r) => {
    var i = r.reactions;
    if (i !== null)
      for (const o of i) {
        var a = o.f;
        if ((a & ue) !== 0)
          n(
            /** @type {Derived} */
            o
          );
        else {
          var l = (
            /** @type {Effect} */
            o
          );
          a & (Kt | Xe) && !this.async_deriveds.has(l) && (b(this, je).delete(l), ee(l, ie), this.schedule(l));
        }
      }
  };
  for (const r of this.current.keys())
    n(r);
  this.oncommit(() => e.discard()), W(s = e, q, xn).call(s), D = this, W(this, q, bn).call(this);
}, /**
 * @param {Effect[]} effects
 */
qt = function(e) {
  for (var n = 0; n < e.length; n += 1)
    xi(e[n], b(this, dt), b(this, je));
}, Lo = function() {
  var d;
  for (let f = gs; f !== null; f = b(f, Ot)) {
    var e = f.id < this.id, n = [];
    for (const [m, [y, v]] of this.current) {
      if (f.current.has(m)) {
        var s = (
          /** @type {[any, boolean]} */
          f.current.get(m)[0]
        );
        if (e && y !== s)
          f.current.set(m, [y, v]);
        else
          continue;
      }
      n.push(m);
    }
    if (e)
      for (const [m, y] of this.async_deriveds) {
        const v = f.async_deriveds.get(m);
        v && y.promise.then(v.resolve).catch(v.reject);
      }
    var r = [...f.current.keys()].filter(
      (m) => !/** @type {[any, boolean]} */
      f.current.get(m)[1]
    );
    if (!(!b(f, Zt) || r.length === 0)) {
      var i = r.filter((m) => !this.current.has(m));
      if (i.length === 0)
        e && f.discard();
      else if (n.length > 0) {
        if (e)
          for (const m of b(this, sn))
            f.unskip_effect(m, (y) => {
              var v;
              (y.f & (Xe | Kt)) !== 0 ? f.schedule(y) : W(v = f, q, qt).call(v, [y]);
            });
        f.activate();
        var a = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Map();
        for (var o of n)
          $i(o, i, a, l);
        l = /* @__PURE__ */ new Map();
        var c = [...f.current].filter(([m, y]) => {
          const v = this.current.get(m);
          return v ? v[0] !== y[0] || v[1] !== y[1] : !0;
        }).map(([m]) => m);
        if (c.length > 0)
          for (const m of b(this, $n))
            (m.f & (Me | be | Zn)) === 0 && Ks(m, c, l) && ((m.f & (Kt | Xe)) !== 0 ? (ee(m, ie), f.schedule(m)) : b(f, dt).add(m));
        if (b(f, ke).length > 0 && !b(f, Lt)) {
          f.apply();
          for (var u of b(f, ke))
            W(d = f, q, Os).call(d, u, [], []);
          L(f, ke, []);
        }
        f.deactivate();
      }
    }
  }
}, xn = function() {
  if (this.linked) {
    var e = b(this, kt), n = b(this, Ot);
    e === null ? gs = n : L(e, Ot, n), n === null ? Gt = e : L(n, kt, e), this.linked = !1;
  }
};
let Ct = os;
function M(t) {
  var e = wn;
  wn = !0;
  try {
    for (var n; ; ) {
      if (_o(), D === null)
        return (
          /** @type {T} */
          n
        );
      D.flush();
    }
  } finally {
    wn = e;
  }
}
function Ro() {
  try {
    oo();
  } catch (t) {
    Et(t, Ms);
  }
}
let Ue = null;
function wr(t) {
  var e = t.length;
  if (e !== 0) {
    for (var n = 0; n < e; ) {
      var s = t[n++];
      if ((s.f & (Me | be)) === 0 && Ln(s) && (Ue = /* @__PURE__ */ new Set(), fn(s), s.deps === null && s.first === null && s.nodes === null && s.teardown === null && s.ac === null && Vi(s), (Ue == null ? void 0 : Ue.size) > 0)) {
        Bt.clear();
        for (const r of Ue) {
          if ((r.f & (Me | be)) !== 0) continue;
          const i = [r];
          let a = r.parent;
          for (; a !== null; )
            Ue.has(a) && (Ue.delete(a), i.push(a)), a = a.parent;
          for (let l = i.length - 1; l >= 0; l--) {
            const o = i[l];
            (o.f & (Me | be)) === 0 && fn(o);
          }
        }
        Ue.clear();
      }
    }
    Ue = null;
  }
}
function $i(t, e, n, s) {
  if (!n.has(t) && (n.add(t), t.reactions !== null))
    for (const r of t.reactions) {
      const i = r.f;
      (i & ue) !== 0 ? $i(
        /** @type {Derived} */
        r,
        e,
        n,
        s
      ) : (i & (Kt | Xe)) !== 0 && (i & ie) === 0 && Ks(r, e, s) && (ee(r, ie), Js(
        /** @type {Effect} */
        r
      ));
    }
}
function Ks(t, e, n) {
  const s = n.get(t);
  if (s !== void 0) return s;
  if (t.deps !== null)
    for (const r of t.deps) {
      if (Yn.call(e, r))
        return !0;
      if ((r.f & ue) !== 0 && Ks(
        /** @type {Derived} */
        r,
        e,
        n
      ))
        return n.set(
          /** @type {Derived} */
          r,
          !0
        ), !0;
    }
  return n.set(t, !1), !1;
}
function Js(t) {
  D.schedule(t);
}
function Ai(t, e) {
  if (!((t.f & Ke) !== 0 && (t.f & re) !== 0)) {
    (t.f & ie) !== 0 ? e.d.push(t) : (t.f & st) !== 0 && e.m.push(t), ee(t, re);
    for (var n = t.first; n !== null; )
      Ai(n, e), n = n.next;
  }
}
function Mi(t) {
  ee(t, re);
  for (var e = t.first; e !== null; )
    Mi(e), e = e.next;
}
let ns = /* @__PURE__ */ new Set();
const Bt = /* @__PURE__ */ new Map();
let Ii = !1;
function Ht(t, e) {
  var n = {
    f: 0,
    // TODO ideally we could skip this altogether, but it causes type errors
    v: t,
    reactions: null,
    equals: hi,
    rv: 0,
    wv: 0
  };
  return n;
}
// @__NO_SIDE_EFFECTS__
function Ve(t, e) {
  const n = Ht(t);
  return Xi(n), n;
}
// @__NO_SIDE_EFFECTS__
function Oi(t, e = !1, n = !0) {
  const s = Ht(t);
  return e || (s.equals = pi), s;
}
function Ae(t, e, n = !1) {
  F !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!Ye || (F.f & Zn) !== 0) && mi() && (F.f & (ue | Xe | Kt | Zn)) !== 0 && (nt === null || !nt.has(t)) && ho();
  let s = n ? pt(e) : e;
  return cn(t, s, jn);
}
function cn(t, e, n = null) {
  if (!t.equals(e)) {
    Bt.set(t, bt ? e : t.v);
    var s = Ct.ensure();
    if (s.capture(t, e), (t.f & ue) !== 0) {
      const r = (
        /** @type {Derived} */
        t
      );
      (t.f & ie) !== 0 && Ys(r), le === null && qs(r);
    }
    t.wv = Yi(), Li(t, ie, n), z !== null && (z.f & re) !== 0 && (z.f & (Ke | gt)) === 0 && (Le === null ? Go([t]) : Le.push(t)), !s.is_fork && ns.size > 0 && !Ii && Do();
  }
  return e;
}
function Do() {
  Ii = !1;
  for (const t of ns) {
    (t.f & re) !== 0 && ee(t, st);
    let e;
    try {
      e = Ln(t);
    } catch {
      e = !0;
    }
    e && fn(t);
  }
  ns.clear();
}
function kn(t) {
  Ae(t, t.v + 1);
}
function Li(t, e, n) {
  var s = t.reactions;
  if (s !== null)
    for (var r = s.length, i = 0; i < r; i++) {
      var a = s[i], l = a.f, o = (l & ie) === 0;
      if (o && ee(a, e), (l & Zn) !== 0)
        ns.add(
          /** @type {Effect} */
          a
        );
      else if ((l & ue) !== 0) {
        var c = (
          /** @type {Derived} */
          a
        );
        le == null || le.delete(c), (l & Wt) === 0 && (l & ze && (z === null || (z.f & Qn) === 0) && (a.f |= Wt), Li(c, st, n));
      } else if (o) {
        var u = (
          /** @type {Effect} */
          a
        );
        (l & Xe) !== 0 && Ue !== null && Ue.add(u), n !== null ? n.push(u) : Js(u);
      }
    }
}
function pt(t) {
  if (typeof t != "object" || t === null || Pt in t)
    return t;
  const e = ai(t);
  if (e !== Ya && e !== Ka)
    return t;
  var n = /* @__PURE__ */ new Map(), s = Gs(t), r = /* @__PURE__ */ Ve(0), i = Ft, a = (l) => {
    if (Ft === i)
      return l();
    var o = F, c = Ft;
    Te(null), Sr(i);
    var u = l();
    return Te(o), Sr(c), u;
  };
  return s && n.set("length", /* @__PURE__ */ Ve(
    /** @type {any[]} */
    t.length
  )), new Proxy(
    /** @type {any} */
    t,
    {
      defineProperty(l, o, c) {
        (!("value" in c) || c.configurable === !1 || c.enumerable === !1 || c.writable === !1) && uo();
        var u = n.get(o);
        return u === void 0 ? a(() => {
          var d = /* @__PURE__ */ Ve(c.value);
          return n.set(o, d), d;
        }) : Ae(u, c.value, !0), !0;
      },
      deleteProperty(l, o) {
        var c = n.get(o);
        if (c === void 0) {
          if (o in l) {
            const u = a(() => /* @__PURE__ */ Ve(se));
            n.set(o, u), kn(r);
          }
        } else
          Ae(c, se), kn(r);
        return !0;
      },
      get(l, o, c) {
        var m;
        if (o === Pt)
          return t;
        var u = n.get(o), d = o in l;
        if (u === void 0 && (!d || (m = Dt(l, o)) != null && m.writable) && (u = a(() => {
          var y = pt(d ? l[o] : se), v = /* @__PURE__ */ Ve(y);
          return v;
        }), n.set(o, u)), u !== void 0) {
          var f = O(u);
          return f === se ? void 0 : f;
        }
        return Reflect.get(l, o, c);
      },
      getOwnPropertyDescriptor(l, o) {
        var c = Reflect.getOwnPropertyDescriptor(l, o);
        if (c && "value" in c) {
          var u = n.get(o);
          u && (c.value = O(u));
        } else if (c === void 0) {
          var d = n.get(o), f = d == null ? void 0 : d.v;
          if (d !== void 0 && f !== se)
            return {
              enumerable: !0,
              configurable: !0,
              value: f,
              writable: !0
            };
        }
        return c;
      },
      has(l, o) {
        var f;
        if (o === Pt)
          return !0;
        var c = n.get(o), u = c !== void 0 && c.v !== se || Reflect.has(l, o);
        if (c !== void 0 || z !== null && (!u || (f = Dt(l, o)) != null && f.writable)) {
          c === void 0 && (c = a(() => {
            var m = u ? pt(l[o]) : se, y = /* @__PURE__ */ Ve(m);
            return y;
          }), n.set(o, c));
          var d = O(c);
          if (d === se)
            return !1;
        }
        return u;
      },
      set(l, o, c, u) {
        var p;
        var d = n.get(o), f = o in l;
        if (s && o === "length")
          for (var m = c; m < /** @type {Source<number>} */
          d.v; m += 1) {
            var y = n.get(m + "");
            y !== void 0 ? Ae(y, se) : m in l && (y = a(() => /* @__PURE__ */ Ve(se)), n.set(m + "", y));
          }
        if (d === void 0)
          (!f || (p = Dt(l, o)) != null && p.writable) && (d = a(() => /* @__PURE__ */ Ve(void 0)), Ae(d, pt(c)), n.set(o, d));
        else {
          f = d.v !== se;
          var v = a(() => pt(c));
          Ae(d, v);
        }
        var g = Reflect.getOwnPropertyDescriptor(l, o);
        if (g != null && g.set && g.set.call(u, c), !f) {
          if (s && typeof o == "string") {
            var x = (
              /** @type {Source<number>} */
              n.get("length")
            ), h = Number(o);
            Number.isInteger(h) && h >= x.v && Ae(x, h + 1);
          }
          kn(r);
        }
        return !0;
      },
      ownKeys(l) {
        O(r);
        var o = Reflect.ownKeys(l).filter((d) => {
          var f = n.get(d);
          return f === void 0 || f.v !== se;
        });
        for (var [c, u] of n)
          u.v !== se && !(c in l) && o.push(c);
        return o;
      },
      setPrototypeOf() {
        fo();
      }
    }
  );
}
function kr(t) {
  try {
    if (t !== null && typeof t == "object" && Pt in t)
      return t[Pt];
  } catch {
  }
  return t;
}
function Po(t, e) {
  return Object.is(kr(t), kr(e));
}
var Er, Ri, Di, Pi;
function Ls() {
  if (Er === void 0) {
    Er = window, Ri = /Firefox/.test(navigator.userAgent);
    var t = Element.prototype, e = Node.prototype, n = Text.prototype;
    Di = Dt(e, "firstChild").get, Pi = Dt(e, "nextSibling").get, yr(t) && (t[Cs] = void 0, t[Hn] = null, t[Ss] = void 0, t.__e = void 0), yr(n) && (n[vn] = void 0);
  }
}
function tt(t = "") {
  return document.createTextNode(t);
}
// @__NO_SIDE_EFFECTS__
function un(t) {
  return (
    /** @type {TemplateNode | null} */
    Di.call(t)
  );
}
// @__NO_SIDE_EFFECTS__
function yt(t) {
  return (
    /** @type {TemplateNode | null} */
    Pi.call(t)
  );
}
function P(t, e) {
  if (!H)
    return /* @__PURE__ */ un(t);
  var n = /* @__PURE__ */ un(J);
  if (n === null)
    n = J.appendChild(tt());
  else if (e && n.nodeType !== Xs) {
    var s = tt();
    return n == null || n.before(s), Ie(s), s;
  }
  return e && Fi(
    /** @type {Text} */
    n
  ), Ie(n), n;
}
function j(t, e = 1, n = !1) {
  let s = H ? J : t;
  for (var r; e--; )
    r = s, s = /** @type {TemplateNode} */
    /* @__PURE__ */ yt(s);
  if (!H)
    return s;
  if (n) {
    if ((s == null ? void 0 : s.nodeType) !== Xs) {
      var i = tt();
      return s === null ? r == null || r.after(i) : s.before(i), Ie(i), i;
    }
    Fi(
      /** @type {Text} */
      s
    );
  }
  return Ie(s), s;
}
function Bi(t) {
  t.textContent = "";
}
function zi() {
  return !1;
}
function Zs(t, e, n) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    n ? document.createElement(t, { is: n }) : document.createElement(t)
  );
}
function Fi(t) {
  if (
    /** @type {string} */
    t.nodeValue.length < 65536
  )
    return;
  let e = t.nextSibling;
  for (; e !== null && e.nodeType === Xs; )
    e.remove(), t.nodeValue += /** @type {string} */
    e.nodeValue, e = t.nextSibling;
}
let Tr = !1;
function Bo() {
  Tr || (Tr = !0, document.addEventListener(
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
            (e = n[ui]) == null || e.call(n);
      });
    },
    // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
    { capture: !0 }
  ));
}
function Qs(t) {
  var e = F, n = z;
  Te(null), Fe(null);
  try {
    return t();
  } finally {
    Te(e), Fe(n);
  }
}
function zo(t) {
  z === null && (F === null && ao(), io()), bt && ro();
}
function Fo(t, e) {
  var n = e.last;
  n === null ? e.last = e.first = t : (n.next = t, t.prev = n, e.last = t);
}
function it(t, e) {
  var n = z;
  n !== null && (n.f & be) !== 0 && (t |= be);
  var s = {
    ctx: xe,
    deps: null,
    nodes: null,
    f: t | ie | ze,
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
  D == null || D.register_created_effect(s);
  var r = s;
  if ((t & an) !== 0)
    Yt !== null ? Yt.push(s) : Ct.ensure().schedule(s);
  else if (e !== null) {
    try {
      fn(s);
    } catch (a) {
      throw ye(s), a;
    }
    r.deps === null && r.teardown === null && r.nodes === null && r.first === r.last && // either `null`, or a singular child
    (r.f & Vt) === 0 && (r = r.first, (t & Xe) !== 0 && (t & on) !== 0 && r !== null && (r.f |= on));
  }
  if (r !== null && (r.parent = n, n !== null && Fo(r, n), F !== null && (F.f & ue) !== 0 && (t & gt) === 0)) {
    var i = (
      /** @type {Derived} */
      F
    );
    (i.effects ?? (i.effects = [])).push(r);
  }
  return s;
}
function er() {
  return F !== null && !Ye;
}
function tr(t) {
  const e = it(us, null);
  return ee(e, re), e.teardown = t, e;
}
function hs(t) {
  zo();
  var e = (
    /** @type {Effect} */
    z.f
  ), n = !F && (e & Ke) !== 0 && xe !== null && !xe.i;
  if (n) {
    var s = (
      /** @type {ComponentContext} */
      xe
    );
    (s.e ?? (s.e = [])).push(t);
  } else
    return Wi(t);
}
function Wi(t) {
  return it(an | eo, t);
}
function Wo(t) {
  Ct.ensure();
  const e = it(gt | Vt, t);
  return () => {
    ye(e);
  };
}
function Ho(t) {
  Ct.ensure();
  const e = it(gt | Vt, t);
  return (n = {}) => new Promise((s) => {
    n.outro ? zt(e, () => {
      ye(e), s(void 0);
    }) : (ye(e), s(void 0));
  });
}
function Hi(t) {
  return it(an, t);
}
function Uo(t) {
  return it(Kt | Vt, t);
}
function nr(t, e = 0) {
  return it(us | e, t);
}
function G(t, e = [], n = [], s = []) {
  No(s, e, n, (r) => {
    it(us, () => {
      t(...r.map(O));
    });
  });
}
function sr(t, e = 0) {
  var n = it(Xe | e, t);
  return n;
}
function Be(t) {
  return it(Ke | Vt, t);
}
function Ui(t) {
  var e = t.teardown;
  if (e !== null) {
    const n = bt, s = F;
    Cr(!0), Te(null);
    try {
      e.call(null);
    } finally {
      Cr(n), Te(s);
    }
  }
}
function rr(t, e = !1) {
  var n = t.first;
  for (t.first = t.last = null; n !== null; ) {
    const r = n.ac;
    r !== null && Qs(() => {
      r.abort(fs);
    });
    var s = n.next;
    (n.f & gt) !== 0 ? n.parent = null : ye(n, e), n = s;
  }
}
function Vo(t) {
  for (var e = t.first; e !== null; ) {
    var n = e.next;
    (e.f & Ke) === 0 && ye(e), e = n;
  }
}
function ye(t, e = !0) {
  var n = !1;
  (e || (t.f & Qa) !== 0) && t.nodes !== null && t.nodes.end !== null && (jo(
    t.nodes.start,
    /** @type {TemplateNode} */
    t.nodes.end
  ), n = !0), t.f |= Ts, rr(t, e && !n), Tn(t, 0);
  var s = t.nodes && t.nodes.t;
  if (s !== null)
    for (const i of s)
      i.stop();
  Ui(t), t.f ^= Ts, t.f |= Me;
  var r = t.parent;
  r !== null && r.first !== null && Vi(t), t.next = t.prev = t.teardown = t.ctx = t.deps = t.fn = t.nodes = t.ac = t.b = null;
}
function jo(t, e) {
  for (; t !== null; ) {
    var n = t === e ? null : /* @__PURE__ */ yt(t);
    t.remove(), t = n;
  }
}
function Vi(t) {
  var e = t.parent, n = t.prev, s = t.next;
  n !== null && (n.next = s), s !== null && (s.prev = n), e !== null && (e.first === t && (e.first = s), e.last === t && (e.last = n));
}
function zt(t, e, n = !0) {
  var s = [];
  ji(t, s, !0);
  var r = () => {
    n && ye(t), e && e();
  }, i = s.length;
  if (i > 0) {
    var a = () => --i || r();
    for (var l of s)
      l.out(a);
  } else
    r();
}
function ji(t, e, n) {
  if ((t.f & be) === 0) {
    t.f ^= be;
    var s = t.nodes && t.nodes.t;
    if (s !== null)
      for (const l of s)
        (l.is_global || n) && e.push(l);
    for (var r = t.first; r !== null; ) {
      var i = r.next;
      if ((r.f & gt) === 0) {
        var a = (r.f & on) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (r.f & Ke) !== 0 && (t.f & Xe) !== 0;
        ji(r, e, a ? n : !1);
      }
      r = i;
    }
  }
}
function ss(t) {
  Gi(t, !0);
}
function Gi(t, e) {
  if ((t.f & be) !== 0) {
    t.f ^= be, (t.f & re) === 0 && (ee(t, ie), Ct.ensure().schedule(t));
    for (var n = t.first; n !== null; ) {
      var s = n.next, r = (n.f & on) !== 0 || (n.f & Ke) !== 0;
      Gi(n, r ? e : !1), n = s;
    }
    var i = t.nodes && t.nodes.t;
    if (i !== null)
      for (const a of i)
        (a.is_global || e) && a.in();
  }
}
function ir(t, e) {
  if (t.nodes)
    for (var n = t.nodes.start, s = t.nodes.end; n !== null; ) {
      var r = n === s ? null : /* @__PURE__ */ yt(n);
      e.append(n), n = r;
    }
}
let Gn = !1, bt = !1;
function Cr(t) {
  bt = t;
}
let F = null, Ye = !1;
function Te(t) {
  F = t;
}
let z = null;
function Fe(t) {
  z = t;
}
let nt = null;
function Xi(t) {
  F !== null && (nt ?? (nt = /* @__PURE__ */ new Set())).add(t);
}
let Ee = null, Ce = 0, Le = null;
function Go(t) {
  Le = t;
}
let qi = 1, $t = 0, Ft = $t;
function Sr(t) {
  Ft = t;
}
function Yi() {
  return ++qi;
}
function Ln(t) {
  var e = t.f;
  if ((e & ie) !== 0)
    return !0;
  if (e & ue && (t.f &= ~Wt), (e & st) !== 0) {
    for (var n = (
      /** @type {Value[]} */
      t.deps
    ), s = n.length, r = 0; r < s; r++) {
      var i = n[r];
      if (Ln(
        /** @type {Derived} */
        i
      ) && Ti(
        /** @type {Derived} */
        i
      ), i.wv > t.wv)
        return !0;
    }
    (e & ze) !== 0 && // During time traveling we don't want to reset the status so that
    // traversal of the graph in the other batches still happens
    le === null && ee(t, re);
  }
  return !1;
}
function Ki(t, e, n = !0) {
  var s = t.reactions;
  if (s !== null && !(nt !== null && nt.has(t)))
    for (var r = 0; r < s.length; r++) {
      var i = s[r];
      (i.f & ue) !== 0 ? Ki(
        /** @type {Derived} */
        i,
        e,
        !1
      ) : e === i && (n ? ee(i, ie) : (i.f & re) !== 0 && ee(i, st), Js(
        /** @type {Effect} */
        i
      ));
    }
}
function Ji(t) {
  var v;
  var e = Ee, n = Ce, s = Le, r = F, i = nt, a = xe, l = Ye, o = Ft, c = t.f;
  Ee = /** @type {null | Value[]} */
  null, Ce = 0, Le = null, F = (c & (Ke | gt)) === 0 ? t : null, nt = null, ln(t.ctx), Ye = !1, Ft = ++$t, t.ac !== null && (Qs(() => {
    t.ac.abort(fs);
  }), t.ac = null);
  try {
    t.f |= Qn;
    var u = (
      /** @type {Function} */
      t.fn
    ), d = u();
    t.f |= Ut;
    var f = t.deps, m = D == null ? void 0 : D.is_fork;
    if (Ee !== null) {
      var y;
      if (m || Tn(t, Ce), f !== null && Ce > 0)
        for (f.length = Ce + Ee.length, y = 0; y < Ee.length; y++)
          f[Ce + y] = Ee[y];
      else
        t.deps = f = Ee;
      if (er() && (t.f & ze) !== 0)
        for (y = Ce; y < f.length; y++)
          ((v = f[y]).reactions ?? (v.reactions = [])).push(t);
    } else !m && f !== null && Ce < f.length && (Tn(t, Ce), f.length = Ce);
    if (mi() && Le !== null && !Ye && f !== null && (t.f & (ue | st | ie)) === 0)
      for (y = 0; y < /** @type {Source[]} */
      Le.length; y++)
        Ki(
          Le[y],
          /** @type {Effect} */
          t
        );
    if (r !== null && r !== t) {
      if ($t++, r.deps !== null)
        for (let g = 0; g < n; g += 1)
          r.deps[g].rv = $t;
      if (e !== null)
        for (const g of e)
          g.rv = $t;
      Le !== null && (s === null ? s = Le : s.push(.../** @type {Source[]} */
      Le));
    }
    return (t.f & Tt) !== 0 && (t.f ^= Tt), d;
  } catch (g) {
    return gi(g);
  } finally {
    t.f ^= Qn, Ee = e, Ce = n, Le = s, F = r, nt = i, ln(a), Ye = l, Ft = o;
  }
}
function Xo(t, e) {
  let n = e.reactions;
  if (n !== null) {
    var s = Xa.call(n, t);
    if (s !== -1) {
      var r = n.length - 1;
      r === 0 ? n = e.reactions = null : (n[s] = n[r], n.pop());
    }
  }
  if (n === null && (e.f & ue) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (Ee === null || !Yn.call(Ee, e))) {
    var i = (
      /** @type {Derived} */
      e
    );
    (i.f & ze) !== 0 && (i.f ^= ze, i.f &= ~Wt), i.v !== se && qs(i), Io(i), Tn(i, 0);
  }
}
function Tn(t, e) {
  var n = t.deps;
  if (n !== null)
    for (var s = e; s < n.length; s++)
      Xo(t, n[s]);
}
function fn(t) {
  var e = t.f;
  if ((e & Me) === 0) {
    ee(t, re);
    var n = z, s = Gn;
    z = t, Gn = !0;
    try {
      (e & (Xe | li)) !== 0 ? Vo(t) : rr(t), Ui(t);
      var r = Ji(t);
      t.teardown = typeof r == "function" ? r : null, t.wv = qi;
      var i;
      ii && yo && (t.f & ie) !== 0 && t.deps;
    } finally {
      Gn = s, z = n;
    }
  }
}
function O(t) {
  var e = t.f, n = (e & ue) !== 0;
  if (F !== null && !Ye) {
    var s = z !== null && (z.f & Me) !== 0;
    if (!s && (nt === null || !nt.has(t))) {
      var r = F.deps;
      if ((F.f & Qn) !== 0)
        t.rv < $t && (t.rv = $t, Ee === null && r !== null && r[Ce] === t ? Ce++ : Ee === null ? Ee = [t] : Ee.push(t));
      else {
        F.deps ?? (F.deps = []), Yn.call(F.deps, t) || F.deps.push(t);
        var i = t.reactions;
        i === null ? t.reactions = [F] : Yn.call(i, F) || i.push(F);
      }
    }
  }
  if (bt && Bt.has(t))
    return Bt.get(t);
  if (n) {
    var a = (
      /** @type {Derived} */
      t
    );
    if (bt) {
      var l = a.v;
      return ((a.f & re) === 0 && a.reactions !== null || Qi(a)) && (l = Ys(a)), Bt.set(a, l), l;
    }
    var o = (a.f & ze) === 0 && !Ye && F !== null && (Gn || (F.f & ze) !== 0), c = (a.f & Ut) === 0;
    Ln(a) && (o && (a.f |= ze), Ti(a)), o && !c && (Ci(a), Zi(a));
  }
  if (le != null && le.has(t))
    return le.get(t);
  if ((t.f & Tt) !== 0)
    throw t.v;
  return t.v;
}
function Zi(t) {
  if (t.f |= ze, t.deps !== null)
    for (const e of t.deps)
      (e.reactions ?? (e.reactions = [])).push(t), (e.f & ue) !== 0 && (e.f & ze) === 0 && (Ci(
        /** @type {Derived} */
        e
      ), Zi(
        /** @type {Derived} */
        e
      ));
}
function Qi(t) {
  if (t.v === se) return !0;
  if (t.deps === null) return !1;
  for (const e of t.deps)
    if (Bt.has(e) || (e.f & ue) !== 0 && Qi(
      /** @type {Derived} */
      e
    ))
      return !0;
  return !1;
}
function ar(t) {
  var e = Ye;
  try {
    return Ye = !0, t();
  } finally {
    Ye = e;
  }
}
const At = Symbol("events"), ea = /* @__PURE__ */ new Set(), Rs = /* @__PURE__ */ new Set();
function qo(t, e, n, s = {}) {
  function r(i) {
    if (s.capture || Ds.call(e, i), !i.cancelBubble)
      return Qs(() => n == null ? void 0 : n.call(this, i));
  }
  return t.startsWith("pointer") || t.startsWith("touch") || t === "wheel" ? vt(() => {
    e.addEventListener(t, r, s);
  }) : e.addEventListener(t, r, s), r;
}
function ps(t, e, n, s, r) {
  var i = { capture: s, passive: r }, a = qo(t, e, n, i);
  (e === document.body || // @ts-ignore
  e === window || // @ts-ignore
  e === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
  e instanceof HTMLMediaElement) && tr(() => {
    e.removeEventListener(t, a, i);
  });
}
function V(t, e, n) {
  (e[At] ?? (e[At] = {}))[t] = n;
}
function Oe(t) {
  for (var e = 0; e < t.length; e++)
    ea.add(t[e]);
  for (var n of Rs)
    n(t);
}
let Nr = null;
function Ds(t) {
  var v, g;
  var e = this, n = (
    /** @type {Node} */
    e.ownerDocument
  ), s = t.type, r = ((v = t.composedPath) == null ? void 0 : v.call(t)) || [], i = (
    /** @type {null | Element} */
    r[0] || t.target
  );
  Nr = t;
  var a = 0, l = Nr === t && t[At];
  if (l) {
    var o = r.indexOf(l);
    if (o !== -1 && (e === document || e === /** @type {any} */
    window)) {
      t[At] = e;
      return;
    }
    var c = r.indexOf(e);
    if (c === -1)
      return;
    o <= c && (a = o);
  }
  if (i = /** @type {Element} */
  r[a] || t.target, i !== e) {
    Jn(t, "currentTarget", {
      configurable: !0,
      get() {
        return i || n;
      }
    });
    var u = F, d = z;
    Te(null), Fe(null);
    try {
      for (var f, m = []; i !== null && i !== e; ) {
        try {
          var y = (g = i[At]) == null ? void 0 : g[s];
          y != null && (!/** @type {any} */
          i.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
          // -> the target could not have been disabled because it emits the event in the first place
          t.target === i) && y.call(i, t);
        } catch (x) {
          f ? m.push(x) : f = x;
        }
        if (t.cancelBubble) break;
        a++, i = a < r.length ? (
          /** @type {Element} */
          r[a]
        ) : null;
      }
      if (f) {
        for (let x of m)
          queueMicrotask(() => {
            throw x;
          });
        throw f;
      }
    } finally {
      t[At] = e, delete t.currentTarget, Te(u), Fe(d);
    }
  }
}
var ni;
const xs = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  ((ni = globalThis == null ? void 0 : globalThis.window) == null ? void 0 : ni.trustedTypes) && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (t) => t
  })
);
function Yo(t) {
  return (
    /** @type {string} */
    (xs == null ? void 0 : xs.createHTML(t)) ?? t
  );
}
function Ko(t) {
  var e = Zs("template");
  return e.innerHTML = Yo(t.replaceAll("<!>", "<!---->")), e.content;
}
function Xn(t, e) {
  var n = (
    /** @type {Effect} */
    z
  );
  n.nodes === null && (n.nodes = { start: t, end: e, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function Y(t, e) {
  var n = (e & Va) !== 0, s = (e & ja) !== 0, r, i = !t.startsWith("<!>");
  return () => {
    if (H)
      return Xn(J, null), J;
    r === void 0 && (r = Ko(i ? t : "<!>" + t), n || (r = /** @type {TemplateNode} */
    /* @__PURE__ */ un(r)));
    var a = (
      /** @type {TemplateNode} */
      s || Ri ? document.importNode(r, !0) : r.cloneNode(!0)
    );
    if (n) {
      var l = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ un(a)
      ), o = (
        /** @type {TemplateNode} */
        a.lastChild
      );
      Xn(l, o);
    } else
      Xn(a, a);
    return a;
  };
}
function X(t, e) {
  if (H) {
    var n = (
      /** @type {Effect & { nodes: EffectNodes }} */
      z
    );
    ((n.f & Ut) === 0 || n.nodes.end === null) && (n.nodes.end = J), On();
    return;
  }
  t !== null && t.before(
    /** @type {Node} */
    e
  );
}
const Jo = ["touchstart", "touchmove"];
function Zo(t) {
  return Jo.includes(t);
}
function ne(t, e) {
  var n = e == null ? "" : typeof e == "object" ? `${e}` : e;
  n !== /** @type {any} */
  (t[vn] ?? (t[vn] = t.nodeValue)) && (t[vn] = n, t.nodeValue = `${n}`);
}
function or(t, e) {
  return ta(t, e);
}
function Qo(t, e) {
  Ls(), e.intro = e.intro ?? !1;
  const n = e.target, s = H, r = J;
  try {
    for (var i = /* @__PURE__ */ un(n); i && (i.nodeType !== In || /** @type {Comment} */
    i.data !== ri); )
      i = /* @__PURE__ */ yt(i);
    if (!i)
      throw rn;
    qe(!0), Ie(
      /** @type {Comment} */
      i
    );
    const a = ta(t, { ...e, anchor: i });
    return qe(!1), /**  @type {Exports} */
    a;
  } catch (a) {
    if (a instanceof Error && a.message.split(`
`).some((l) => l.startsWith("https://svelte.dev/e/")))
      throw a;
    return a !== rn && console.warn("Failed to hydrate: ", a), e.recover === !1 && lo(), Ls(), Bi(n), qe(!1), or(t, e);
  } finally {
    qe(s), Ie(r);
  }
}
const Fn = /* @__PURE__ */ new Map();
function ta(t, { target: e, anchor: n, props: s = {}, events: r, context: i, intro: a = !0, transformError: l }) {
  Ls();
  var o = void 0, c = Ho(() => {
    var u = n ?? e.appendChild(tt());
    Co(
      /** @type {TemplateNode} */
      u,
      {
        pending: () => {
        }
      },
      (m) => {
        ae({});
        var y = (
          /** @type {ComponentContext} */
          xe
        );
        if (i && (y.c = i), r && (s.$$events = r), H && Xn(
          /** @type {TemplateNode} */
          m,
          null
        ), o = t(m, s) || {}, H && (z.nodes.end = J, J === null || J.nodeType !== In || /** @type {Comment} */
        J.data !== js))
          throw ds(), rn;
        oe();
      },
      l
    );
    var d = /* @__PURE__ */ new Set(), f = (m) => {
      for (var y = 0; y < m.length; y++) {
        var v = m[y];
        if (!d.has(v)) {
          d.add(v);
          var g = Zo(v);
          for (const p of [e, document]) {
            var x = Fn.get(p);
            x === void 0 && (x = /* @__PURE__ */ new Map(), Fn.set(p, x));
            var h = x.get(v);
            h === void 0 ? (p.addEventListener(v, Ds, { passive: g }), x.set(v, 1)) : x.set(v, h + 1);
          }
        }
      }
    };
    return f(cs(ea)), Rs.add(f), () => {
      var g;
      for (var m of d)
        for (const x of [e, document]) {
          var y = (
            /** @type {Map<string, number>} */
            Fn.get(x)
          ), v = (
            /** @type {number} */
            y.get(m)
          );
          --v == 0 ? (x.removeEventListener(m, Ds), y.delete(m), y.size === 0 && Fn.delete(x)) : y.set(m, v);
        }
      Rs.delete(f), u !== n && ((g = u.parentNode) == null || g.removeChild(u));
    };
  });
  return Ps.set(o, c), o;
}
let Ps = /* @__PURE__ */ new WeakMap();
function na(t, e) {
  const n = Ps.get(t);
  return n ? (Ps.delete(t), n(e)) : Promise.resolve();
}
var Ge, Qe, $e, Rt, An, Mn, ls;
class el {
  /**
   * @param {TemplateNode} anchor
   * @param {boolean} transition
   */
  constructor(e, n = !0) {
    /** @type {TemplateNode} */
    K(this, "anchor");
    /** @type {Map<Batch, Key>} */
    B(this, Ge, /* @__PURE__ */ new Map());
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
    B(this, Qe, /* @__PURE__ */ new Map());
    /**
     * Similar to #onscreen with respect to the keys, but contains branches that are not yet
     * in the DOM, because their insertion is deferred.
     * @type {Map<Key, Branch>}
     */
    B(this, $e, /* @__PURE__ */ new Map());
    /**
     * Keys of effects that are currently outroing
     * @type {Set<Key>}
     */
    B(this, Rt, /* @__PURE__ */ new Set());
    /**
     * Whether to pause (i.e. outro) on change, or destroy immediately.
     * This is necessary for `<svelte:element>`
     */
    B(this, An, !0);
    /**
     * @param {Batch} batch
     */
    B(this, Mn, (e) => {
      if (b(this, Ge).has(e)) {
        var n = (
          /** @type {Key} */
          b(this, Ge).get(e)
        ), s = b(this, Qe).get(n);
        if (s)
          ss(s), b(this, Rt).delete(n);
        else {
          var r = b(this, $e).get(n);
          r && (ss(r.effect), b(this, Qe).set(n, r.effect), b(this, $e).delete(n), r.fragment.lastChild.remove(), this.anchor.before(r.fragment), s = r.effect);
        }
        for (const [i, a] of b(this, Ge)) {
          if (b(this, Ge).delete(i), i === e)
            break;
          const l = b(this, $e).get(a);
          l && (ye(l.effect), b(this, $e).delete(a));
        }
        for (const [i, a] of b(this, Qe)) {
          if (i === n || b(this, Rt).has(i)) continue;
          const l = () => {
            if (Array.from(b(this, Ge).values()).includes(i)) {
              var c = document.createDocumentFragment();
              ir(a, c), c.append(tt()), b(this, $e).set(i, { effect: a, fragment: c });
            } else
              ye(a);
            b(this, Rt).delete(i), b(this, Qe).delete(i);
          };
          b(this, An) || !s ? (b(this, Rt).add(i), zt(a, l, !1)) : l();
        }
      }
    });
    /**
     * @param {Batch} batch
     */
    B(this, ls, (e) => {
      b(this, Ge).delete(e);
      const n = Array.from(b(this, Ge).values());
      for (const [s, r] of b(this, $e))
        n.includes(s) || (ye(r.effect), b(this, $e).delete(s));
    });
    this.anchor = e, L(this, An, n);
  }
  /**
   *
   * @param {any} key
   * @param {null | ((target: TemplateNode) => void)} fn
   */
  ensure(e, n) {
    var s = (
      /** @type {Batch} */
      D
    ), r = zi();
    if (n && !b(this, Qe).has(e) && !b(this, $e).has(e))
      if (r) {
        var i = document.createDocumentFragment(), a = tt();
        i.append(a), b(this, $e).set(e, {
          effect: Be(() => n(a)),
          fragment: i
        });
      } else
        b(this, Qe).set(
          e,
          Be(() => n(this.anchor))
        );
    if (b(this, Ge).set(s, e), r) {
      for (const [l, o] of b(this, Qe))
        l === e ? s.unskip_effect(o) : s.skip_effect(o);
      for (const [l, o] of b(this, $e))
        l === e ? s.unskip_effect(o.effect) : s.skip_effect(o.effect);
      s.oncommit(b(this, Mn)), s.ondiscard(b(this, ls));
    } else
      H && (this.anchor = J), b(this, Mn).call(this, s);
  }
}
Ge = new WeakMap(), Qe = new WeakMap(), $e = new WeakMap(), Rt = new WeakMap(), An = new WeakMap(), Mn = new WeakMap(), ls = new WeakMap();
function at(t, e, n = !1) {
  var s;
  H && (s = J, On());
  var r = new el(t), i = n ? on : 0;
  function a(l, o) {
    if (H) {
      var c = di(
        /** @type {TemplateNode} */
        s
      );
      if (l !== parseInt(c.substring(1))) {
        var u = es();
        Ie(u), r.anchor = u, qe(!1), r.ensure(l, o), qe(!0);
        return;
      }
    }
    r.ensure(l, o);
  }
  sr(() => {
    var l = !1;
    e((o, c = 0) => {
      l = !0, a(c, o);
    }), l || a(-1, null);
  }, i);
}
function sa(t, e) {
  return e;
}
function tl(t, e, n) {
  for (var s = [], r = e.length, i, a = e.length, l = 0; l < r; l++) {
    let d = e[l];
    zt(
      d,
      () => {
        if (i) {
          if (i.pending.delete(d), i.done.add(d), i.pending.size === 0) {
            var f = (
              /** @type {Set<EachOutroGroup>} */
              t.outrogroups
            );
            Bs(t, cs(i.done)), f.delete(i), f.size === 0 && (t.outrogroups = null);
          }
        } else
          a -= 1;
      },
      !1
    );
  }
  if (a === 0) {
    var o = s.length === 0 && n !== null;
    if (o) {
      var c = (
        /** @type {Element} */
        n
      ), u = (
        /** @type {Element} */
        c.parentNode
      );
      Bi(u), u.append(c), t.items.clear();
    }
    Bs(t, e, !o);
  } else
    i = {
      pending: new Set(e),
      done: /* @__PURE__ */ new Set()
    }, (t.outrogroups ?? (t.outrogroups = /* @__PURE__ */ new Set())).add(i);
}
function Bs(t, e, n = !0) {
  var s;
  if (t.pending.size > 0) {
    s = /* @__PURE__ */ new Set();
    for (const a of t.pending.values())
      for (const l of a)
        s.add(
          /** @type {EachItem} */
          t.items.get(l).e
        );
  }
  for (var r = 0; r < e.length; r++) {
    var i = e[r];
    if (s != null && s.has(i)) {
      i.f |= et;
      const a = document.createDocumentFragment();
      ir(i, a);
    } else
      ye(e[r], n);
  }
}
var $r;
function ra(t, e, n, s, r, i = null) {
  var a = t, l = /* @__PURE__ */ new Map(), o = (e & si) !== 0;
  if (o) {
    var c = (
      /** @type {Element} */
      t
    );
    a = H ? Ie(/* @__PURE__ */ un(c)) : c.appendChild(tt());
  }
  H && On();
  var u = null, d = /* @__PURE__ */ Ei(() => {
    var p = n();
    return (
      /** @type {V[]} */
      Gs(p) ? p : p == null ? [] : cs(p)
    );
  }), f, m = /* @__PURE__ */ new Map(), y = !0;
  function v(p) {
    (h.effect.f & Me) === 0 && (h.pending.delete(p), h.fallback = u, nl(h, f, a, e, s), u !== null && (f.length === 0 ? (u.f & et) === 0 ? ss(u) : (u.f ^= et, yn(u, null, a)) : zt(u, () => {
      u = null;
    })));
  }
  function g(p) {
    h.pending.delete(p);
  }
  var x = sr(() => {
    f = /** @type {V[]} */
    O(d);
    var p = f.length;
    let _ = !1;
    if (H) {
      var w = di(a) === Vs;
      w !== (p === 0) && (a = es(), Ie(a), qe(!1), _ = !0);
    }
    for (var E = /* @__PURE__ */ new Set(), C = (
      /** @type {Batch} */
      D
    ), k = zi(), $ = 0; $ < p; $ += 1) {
      H && J.nodeType === In && /** @type {Comment} */
      J.data === js && (a = /** @type {Comment} */
      J, _ = !0, qe(!1));
      var T = f[$], S = s(T, $), N = y ? null : l.get(S);
      N ? (N.v && cn(N.v, T), N.i && cn(N.i, $), k && C.unskip_effect(N.e)) : (N = sl(
        l,
        y ? a : $r ?? ($r = tt()),
        T,
        S,
        $,
        r,
        e,
        n
      ), y || (N.e.f |= et), l.set(S, N)), E.add(S);
    }
    if (p === 0 && i && !u && (y ? u = Be(() => i(a)) : (u = Be(() => i($r ?? ($r = tt()))), u.f |= et)), p > E.size && so(), H && p > 0 && Ie(es()), !y)
      if (m.set(C, E), k) {
        for (const [U, me] of l)
          E.has(U) || C.skip_effect(me.e);
        C.oncommit(v), C.ondiscard(g);
      } else
        v(C);
    _ && qe(!0), O(d);
  }), h = { effect: x, items: l, pending: m, outrogroups: null, fallback: u };
  y = !1, H && (a = J);
}
function dn(t) {
  for (; t !== null && (t.f & Ke) === 0; )
    t = t.next;
  return t;
}
function nl(t, e, n, s, r) {
  var T, S, N, U, me, He, A, _e, vr;
  var i = (s & Ba) !== 0, a = e.length, l = t.items, o = dn(t.effect.first), c, u = null, d, f = [], m = [], y, v, g, x;
  if (i)
    for (x = 0; x < a; x += 1)
      y = e[x], v = r(y, x), g = /** @type {EachItem} */
      l.get(v).e, (g.f & et) === 0 && ((S = (T = g.nodes) == null ? void 0 : T.a) == null || S.measure(), (d ?? (d = /* @__PURE__ */ new Set())).add(g));
  for (x = 0; x < a; x += 1) {
    if (y = e[x], v = r(y, x), g = /** @type {EachItem} */
    l.get(v).e, t.outrogroups !== null)
      for (const lt of t.outrogroups)
        lt.pending.delete(g), lt.done.delete(g);
    if ((g.f & be) !== 0 && (ss(g), i && ((U = (N = g.nodes) == null ? void 0 : N.a) == null || U.unfix(), (d ?? (d = /* @__PURE__ */ new Set())).delete(g))), (g.f & et) !== 0)
      if (g.f ^= et, g === o)
        yn(g, null, n);
      else {
        var h = u ? u.next : o;
        g === t.effect.last && (t.effect.last = g.prev), g.prev && (g.prev.next = g.next), g.next && (g.next.prev = g.prev), _t(t, u, g), _t(t, g, h), yn(g, h, n), u = g, f = [], m = [], o = dn(u.next);
        continue;
      }
    if (g !== o) {
      if (c !== void 0 && c.has(g)) {
        if (f.length < m.length) {
          var p = m[0], _;
          u = p.prev;
          var w = f[0], E = f[f.length - 1];
          for (_ = 0; _ < f.length; _ += 1)
            yn(f[_], p, n);
          for (_ = 0; _ < m.length; _ += 1)
            c.delete(m[_]);
          _t(t, w.prev, E.next), _t(t, u, w), _t(t, E, p), o = p, u = E, x -= 1, f = [], m = [];
        } else
          c.delete(g), yn(g, o, n), _t(t, g.prev, g.next), _t(t, g, u === null ? t.effect.first : u.next), _t(t, u, g), u = g;
        continue;
      }
      for (f = [], m = []; o !== null && o !== g; )
        (c ?? (c = /* @__PURE__ */ new Set())).add(o), m.push(o), o = dn(o.next);
      if (o === null)
        continue;
    }
    (g.f & et) === 0 && f.push(g), u = g, o = dn(g.next);
  }
  if (t.outrogroups !== null) {
    for (const lt of t.outrogroups)
      lt.pending.size === 0 && (Bs(t, cs(lt.done)), (me = t.outrogroups) == null || me.delete(lt));
    t.outrogroups.size === 0 && (t.outrogroups = null);
  }
  if (o !== null || c !== void 0) {
    var C = [];
    if (c !== void 0)
      for (g of c)
        (g.f & be) === 0 && C.push(g);
    for (; o !== null; )
      (o.f & be) === 0 && o !== t.fallback && C.push(o), o = dn(o.next);
    var k = C.length;
    if (k > 0) {
      var $ = (s & si) !== 0 && a === 0 ? n : null;
      if (i) {
        for (x = 0; x < k; x += 1)
          (A = (He = C[x].nodes) == null ? void 0 : He.a) == null || A.measure();
        for (x = 0; x < k; x += 1)
          (vr = (_e = C[x].nodes) == null ? void 0 : _e.a) == null || vr.fix();
      }
      tl(t, C, $);
    }
  }
  i && vt(() => {
    var lt, gr;
    if (d !== void 0)
      for (g of d)
        (gr = (lt = g.nodes) == null ? void 0 : lt.a) == null || gr.apply();
  });
}
function sl(t, e, n, s, r, i, a, l) {
  var o = (a & Da) !== 0 ? (a & za) === 0 ? /* @__PURE__ */ Oi(n, !1, !1) : Ht(n) : null, c = (a & Pa) !== 0 ? Ht(r) : null;
  return {
    v: o,
    i: c,
    e: Be(() => (i(e, o ?? n, c ?? r, l), () => {
      t.delete(s);
    }))
  };
}
function yn(t, e, n) {
  if (t.nodes)
    for (var s = t.nodes.start, r = t.nodes.end, i = e && (e.f & et) === 0 ? (
      /** @type {EffectNodes} */
      e.nodes.start
    ) : n; s !== null; ) {
      var a = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ yt(s)
      );
      if (i.before(s), s === r)
        return;
      s = a;
    }
}
function _t(t, e, n) {
  e === null ? t.effect.first = n : e.next = n, n === null ? t.effect.last = e : n.prev = e;
}
function ia(t, e, n, s, r) {
  var l;
  H && On();
  var i = (l = e.$$slots) == null ? void 0 : l[n], a = !1;
  i === !0 && (i = e.children, a = !0), i === void 0 || i(t, a ? () => s : s);
}
function fe(t, e) {
  Hi(() => {
    var n = t.getRootNode(), s = (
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
    if (!s.querySelector("#" + e.hash)) {
      const r = Zs("style");
      r.id = e.hash, r.textContent = e.code, s.appendChild(r);
    }
  });
}
const Ar = [...` 	
\r\f \v\uFEFF`];
function rl(t, e, n) {
  var s = t == null ? "" : "" + t;
  if (n) {
    for (var r of Object.keys(n))
      if (n[r])
        s = s ? s + " " + r : r;
      else if (s.length)
        for (var i = r.length, a = 0; (a = s.indexOf(r, a)) >= 0; ) {
          var l = a + i;
          (a === 0 || Ar.includes(s[a - 1])) && (l === s.length || Ar.includes(s[l])) ? s = (a === 0 ? "" : s.substring(0, a)) + s.substring(l + 1) : a = l;
        }
  }
  return s === "" ? null : s;
}
function il(t, e) {
  return t == null ? null : String(t);
}
function lr(t, e, n, s, r, i) {
  var a = (
    /** @type {any} */
    t[Cs]
  );
  if (H || a !== n || a === void 0) {
    var l = rl(n, s, i);
    (!H || l !== t.getAttribute("class")) && (l == null ? t.removeAttribute("class") : t.className = l), t[Cs] = n;
  } else if (i && r !== i)
    for (var o in i) {
      var c = !!i[o];
      (r == null || c !== !!r[o]) && t.classList.toggle(o, c);
    }
  return i;
}
function aa(t, e, n, s) {
  var r = (
    /** @type {any} */
    t[Ss]
  );
  if (H || r !== e) {
    var i = il(e);
    (!H || i !== t.getAttribute("style")) && (i == null ? t.removeAttribute("style") : t.style.cssText = i), t[Ss] = e;
  }
  return s;
}
function oa(t, e, n = !1) {
  if (t.multiple) {
    if (e == null)
      return;
    if (!Gs(e))
      return vo();
    for (var s of t.options)
      s.selected = e.includes(Mr(s));
    return;
  }
  for (s of t.options) {
    var r = Mr(s);
    if (Po(r, e)) {
      s.selected = !0;
      return;
    }
  }
  (!n || e !== void 0) && (t.selectedIndex = -1);
}
function al(t) {
  var e = new MutationObserver(() => {
    oa(t, t.__value);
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
  }), tr(() => {
    e.disconnect();
  });
}
function Mr(t) {
  return "__value" in t ? t.__value : t.value;
}
const ol = Symbol("is custom element"), ll = Symbol("is html"), cl = fi ? "link" : "LINK", ul = fi ? "progress" : "PROGRESS";
function rt(t) {
  if (H) {
    var e = !1, n = () => {
      if (!e) {
        if (e = !0, t.hasAttribute("value")) {
          var s = t.value;
          Q(t, "value", null), t.value = s;
        }
        if (t.hasAttribute("checked")) {
          var r = t.checked;
          Q(t, "checked", null), t.checked = r;
        }
      }
    };
    t[ui] = n, vt(n), Bo();
  }
}
function xt(t, e) {
  var n = cr(t);
  n.value === (n.value = // treat null and undefined the same for the initial value
  e ?? void 0) || // @ts-expect-error
  // `progress` elements always need their value set when it's `0`
  t.value === e && (e !== 0 || t.nodeName !== ul) || (t.value = e ?? "");
}
function la(t, e) {
  var n = cr(t);
  n.checked !== (n.checked = // treat null and undefined the same for the initial value
  e ?? void 0) && (t.checked = e);
}
function fl(t, e) {
  e ? t.hasAttribute("selected") || t.setAttribute("selected", "") : t.removeAttribute("selected");
}
function Q(t, e, n, s) {
  var r = cr(t);
  H && (r[e] = t.getAttribute(e), e === "src" || e === "srcset" || e === "href" && t.nodeName === cl) || r[e] !== (r[e] = n) && (e === "loading" && (t[to] = n), n == null ? t.removeAttribute(e) : typeof n != "string" && ca(t).includes(e) ? t[e] = n : t.setAttribute(e, n));
}
function te(t, e, n) {
  var s = F, r = z;
  let i = H;
  H && qe(!1), Te(null), Fe(null);
  try {
    // `style` should use `set_attribute` rather than the setter
    e !== "style" && // Don't compute setters for custom elements while they aren't registered yet,
    // because during their upgrade/instantiation they might add more setters.
    // Instead, fall back to a simple "an object, then set as property" heuristic.
    (zs.has(t.getAttribute("is") || t.nodeName) || // customElements may not be available in browser extension contexts
    !customElements || customElements.get(t.getAttribute("is") || t.nodeName.toLowerCase()) ? ca(t).includes(e) : n && typeof n == "object") ? t[e] = n : Q(t, e, n == null ? n : String(n));
  } finally {
    Te(s), Fe(r), i && qe(!0);
  }
}
function cr(t) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    t[Hn] ?? (t[Hn] = {
      [ol]: t.nodeName.includes("-"),
      [ll]: t.namespaceURI === Ga
    })
  );
}
var zs = /* @__PURE__ */ new Map();
function ca(t) {
  var e = t.getAttribute("is") || t.nodeName, n = zs.get(e);
  if (n) return n;
  zs.set(e, n = []);
  for (var s, r = t, i = Element.prototype; i !== r; ) {
    s = qa(r);
    for (var a in s)
      s[a].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      a !== "innerHTML" && a !== "textContent" && a !== "innerText" && n.push(a);
    r = ai(r);
  }
  return n;
}
function ys(t, e) {
  return t === e || (t == null ? void 0 : t[Pt]) === e;
}
function ur(t = {}, e, n, s) {
  var r = (
    /** @type {ComponentContext} */
    xe.r
  ), i = (
    /** @type {Effect} */
    z
  );
  return Hi(() => {
    var a, l;
    return nr(() => {
      a = l, l = [], ar(() => {
        ys(n(...l), t) || (e(t, ...l), a && ys(n(...a), t) && e(null, ...a));
      });
    }), () => {
      let o = i;
      for (; o !== r && o.parent !== null && o.parent.f & Ts; )
        o = o.parent;
      const c = () => {
        l && ys(n(...l), t) && e(null, ...l);
      }, u = o.teardown;
      o.teardown = () => {
        c(), u == null || u();
      };
    };
  }), t;
}
function I(t, e, n, s) {
  var _;
  var r = !0, i = (n & Ha) !== 0, a = (n & Ua) !== 0, l = (
    /** @type {V} */
    s
  ), o = !0, c = (
    /** @type {Derived<V> | undefined} */
    void 0
  ), u = () => a && r ? (c ?? (c = /* @__PURE__ */ En(
    /** @type {() => V} */
    s
  )), O(c)) : (o && (o = !1, l = a ? ar(
    /** @type {() => V} */
    s
  ) : (
    /** @type {V} */
    s
  )), l);
  let d;
  if (i) {
    var f = Pt in t || ci in t;
    d = ((_ = Dt(t, e)) == null ? void 0 : _.set) ?? (f && e in t ? (w) => t[e] = w : void 0);
  }
  var m, y = !1;
  i ? [m, y] = ko(() => (
    /** @type {V} */
    t[e]
  )) : m = /** @type {V} */
  t[e], m === void 0 && s !== void 0 && (m = u(), d && (co(), d(m)));
  var v;
  if (v = () => {
    var w = (
      /** @type {V} */
      t[e]
    );
    return w === void 0 ? u() : (o = !0, w);
  }, (n & Wa) === 0)
    return v;
  if (d) {
    var g = t.$$legacy;
    return (
      /** @type {() => V} */
      (function(w, E) {
        return arguments.length > 0 ? ((!E || g || y) && d(E ? v() : w), w) : v();
      })
    );
  }
  var x = !1, h = ((n & Fa) !== 0 ? En : Ei)(() => (x = !1, v()));
  i && O(h);
  var p = (
    /** @type {Effect} */
    z
  );
  return (
    /** @type {() => V} */
    (function(w, E) {
      if (arguments.length > 0) {
        const C = E ? O(h) : i ? pt(w) : w;
        return Ae(h, C), x = !0, l !== void 0 && (l = C), w;
      }
      return bt && x || (p.f & Me) !== 0 ? h.v : O(h);
    })
  );
}
function dl(t) {
  return new hl(t);
}
var ht, Pe;
class hl {
  /**
   * @param {ComponentConstructorOptions & {
   *  component: any;
   * }} options
   */
  constructor(e) {
    /** @type {any} */
    B(this, ht);
    /** @type {Record<string, any>} */
    B(this, Pe);
    var i;
    var n = /* @__PURE__ */ new Map(), s = (a, l) => {
      var o = /* @__PURE__ */ Oi(l, !1, !1);
      return n.set(a, o), o;
    };
    const r = new Proxy(
      { ...e.props || {}, $$events: {} },
      {
        get(a, l) {
          return O(n.get(l) ?? s(l, Reflect.get(a, l)));
        },
        has(a, l) {
          return l === ci ? !0 : (O(n.get(l) ?? s(l, Reflect.get(a, l))), Reflect.has(a, l));
        },
        set(a, l, o) {
          return Ae(n.get(l) ?? s(l, o), o), Reflect.set(a, l, o);
        }
      }
    );
    L(this, Pe, (e.hydrate ? Qo : or)(e.component, {
      target: e.target,
      anchor: e.anchor,
      props: r,
      context: e.context,
      intro: e.intro ?? !1,
      recover: e.recover,
      transformError: e.transformError
    })), (!((i = e == null ? void 0 : e.props) != null && i.$$host) || e.sync === !1) && M(), L(this, ht, r.$$events);
    for (const a of Object.keys(b(this, Pe)))
      a === "$set" || a === "$destroy" || a === "$on" || Jn(this, a, {
        get() {
          return b(this, Pe)[a];
        },
        /** @param {any} value */
        set(l) {
          b(this, Pe)[a] = l;
        },
        enumerable: !0
      });
    b(this, Pe).$set = /** @param {Record<string, any>} next */
    (a) => {
      Object.assign(r, a);
    }, b(this, Pe).$destroy = () => {
      na(b(this, Pe));
    };
  }
  /** @param {Record<string, any>} props */
  $set(e) {
    b(this, Pe).$set(e);
  }
  /**
   * @param {string} event
   * @param {(...args: any[]) => any} callback
   * @returns {any}
   */
  $on(e, n) {
    b(this, ht)[e] = b(this, ht)[e] || [];
    const s = (...r) => n.call(this, ...r);
    return b(this, ht)[e].push(s), () => {
      b(this, ht)[e] = b(this, ht)[e].filter(
        /** @param {any} fn */
        (r) => r !== s
      );
    };
  }
  $destroy() {
    b(this, Pe).$destroy();
  }
}
ht = new WeakMap(), Pe = new WeakMap();
let ua;
typeof HTMLElement == "function" && (ua = class extends HTMLElement {
  /**
   * @param {*} $$componentCtor
   * @param {*} $$slots
   * @param {ShadowRootInit | undefined} shadow_root_init
   */
  constructor(e, n, s) {
    super();
    /** The Svelte component constructor */
    K(this, "$$ctor");
    /** Slots */
    K(this, "$$s");
    /** @type {any} The Svelte component instance */
    K(this, "$$c");
    /** Whether or not the custom element is connected */
    K(this, "$$cn", !1);
    /** @type {Record<string, any>} Component props data */
    K(this, "$$d", {});
    /** `true` if currently in the process of reflecting component props back to attributes */
    K(this, "$$r", !1);
    /** @type {Record<string, CustomElementPropDefinition>} Props definition (name, reflected, type etc) */
    K(this, "$$p_d", {});
    /** @type {Record<string, EventListenerOrEventListenerObject[]>} Event listeners */
    K(this, "$$l", {});
    /** @type {Map<EventListenerOrEventListenerObject, Function>} Event listener unsubscribe functions */
    K(this, "$$l_u", /* @__PURE__ */ new Map());
    /** @type {any} The managed render effect for reflecting attributes */
    K(this, "$$me");
    /** @type {ShadowRoot | null} The ShadowRoot of the custom element */
    K(this, "$$shadowRoot", null);
    this.$$ctor = e, this.$$s = n, s && (this.$$shadowRoot = this.attachShadow(s));
  }
  /**
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | AddEventListenerOptions} [options]
   */
  addEventListener(e, n, s) {
    if (this.$$l[e] = this.$$l[e] || [], this.$$l[e].push(n), this.$$c) {
      const r = this.$$c.$on(e, n);
      this.$$l_u.set(n, r);
    }
    super.addEventListener(e, n, s);
  }
  /**
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | AddEventListenerOptions} [options]
   */
  removeEventListener(e, n, s) {
    if (super.removeEventListener(e, n, s), this.$$c) {
      const r = this.$$l_u.get(n);
      r && (r(), this.$$l_u.delete(n));
    }
  }
  async connectedCallback() {
    if (this.$$cn = !0, !this.$$c) {
      let e = function(r) {
        return (i) => {
          const a = Zs("slot");
          r !== "default" && (a.name = r), X(i, a);
        };
      };
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const n = {}, s = pl(this);
      for (const r of this.$$s)
        r in s && (r === "default" && !this.$$d.children ? (this.$$d.children = e(r), n.default = !0) : n[r] = e(r));
      for (const r of this.attributes) {
        const i = this.$$g_p(r.name);
        i in this.$$d || (this.$$d[i] = qn(i, r.value, this.$$p_d, "toProp"));
      }
      for (const r in this.$$p_d)
        !(r in this.$$d) && this[r] !== void 0 && (this.$$d[r] = this[r], delete this[r]);
      this.$$c = dl({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: n,
          $$host: this
        }
      }), this.$$me = Wo(() => {
        nr(() => {
          var r;
          this.$$r = !0;
          for (const i of Kn(this.$$c)) {
            if (!((r = this.$$p_d[i]) != null && r.reflect)) continue;
            this.$$d[i] = this.$$c[i];
            const a = qn(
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
      for (const r in this.$$l)
        for (const i of this.$$l[r]) {
          const a = this.$$c.$on(r, i);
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
  attributeChangedCallback(e, n, s) {
    var r;
    this.$$r || (e = this.$$g_p(e), this.$$d[e] = qn(e, s, this.$$p_d, "toProp"), (r = this.$$c) == null || r.$set({ [e]: this.$$d[e] }));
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
    return Kn(this.$$p_d).find(
      (n) => this.$$p_d[n].attribute === e || !this.$$p_d[n].attribute && n.toLowerCase() === e
    ) || e;
  }
});
function qn(t, e, n, s) {
  var i;
  const r = (i = n[t]) == null ? void 0 : i.type;
  if (e = r === "Boolean" && typeof e != "boolean" ? e != null : e, !s || !n[t])
    return e;
  if (s === "toAttribute")
    switch (r) {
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
    switch (r) {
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
function pl(t) {
  const e = {};
  return t.childNodes.forEach((n) => {
    e[
      /** @type {Element} node */
      n.slot || "default"
    ] = !0;
  }), e;
}
function de(t, e, n, s, r, i) {
  let a = class extends ua {
    constructor() {
      super(t, n, r), this.$$p_d = e;
    }
    static get observedAttributes() {
      return Kn(e).map(
        (l) => (e[l].attribute || l).toLowerCase()
      );
    }
  };
  return Kn(e).forEach((l) => {
    Jn(a.prototype, l, {
      get() {
        return this.$$c && l in this.$$c ? this.$$c[l] : this.$$d[l];
      },
      set(o) {
        var d;
        o = qn(l, o, e), this.$$d[l] = o;
        var c = this.$$c;
        if (c) {
          var u = (d = Dt(c, l)) == null ? void 0 : d.get;
          u ? c[l] = o : c.$set({ [l]: o });
        }
      }
    });
  }), s.forEach((l) => {
    Jn(a.prototype, l, {
      get() {
        var o;
        return (o = this.$$c) == null ? void 0 : o[l];
      }
    });
  }), t.element = /** @type {any} */
  a, a;
}
var ml = /* @__PURE__ */ Y('<span class="lbl"> </span>'), vl = /* @__PURE__ */ Y('<label class="xi-slider svelte-ayba00"><!> <input type="range" class="svelte-ayba00"/> <span class="val svelte-ayba00"> </span></label>');
const gl = {
  hash: "svelte-ayba00",
  code: '.xi-slider.svelte-ayba00 {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}input[type="range"].svelte-ayba00 {accent-color:var(--xi-accent, #3b82f6);vertical-align:middle;}.val.svelte-ayba00 {min-width:2.5em;text-align:right;font-variant-numeric:tabular-nums;}'
};
function bl(t, e) {
  ae(e, !0), fe(t, gl);
  let n = I(e, "value", 15, 0), s = I(e, "min", 7, 0), r = I(e, "max", 7, 100), i = I(e, "step", 7, 1), a = I(e, "label", 7, ""), l = I(e, "disabled", 7, !1);
  const o = e.$$host, c = (p) => o.dispatchEvent(new CustomEvent(p, { detail: { value: n() }, bubbles: !0, composed: !0 }));
  function u(p) {
    n(Number(p.target.value)), c("input");
  }
  function d(p) {
    n(Number(p.target.value)), c("change");
  }
  var f = {
    get value() {
      return n();
    },
    set value(p = 0) {
      n(p), M();
    },
    get min() {
      return s();
    },
    set min(p = 0) {
      s(p), M();
    },
    get max() {
      return r();
    },
    set max(p = 100) {
      r(p), M();
    },
    get step() {
      return i();
    },
    set step(p = 1) {
      i(p), M();
    },
    get label() {
      return a();
    },
    set label(p = "") {
      a(p), M();
    },
    get disabled() {
      return l();
    },
    set disabled(p = !1) {
      l(p), M();
    }
  }, m = vl(), y = P(m);
  {
    var v = (p) => {
      var _ = ml(), w = P(_, !0);
      R(_), G(() => ne(w, a())), X(p, _);
    };
    at(y, (p) => {
      a() && p(v);
    });
  }
  var g = j(y, 2);
  rt(g);
  var x = j(g, 2), h = P(x, !0);
  return R(x), R(m), G(() => {
    Q(g, "min", s()), Q(g, "max", r()), Q(g, "step", i()), xt(g, n()), g.disabled = l(), ne(h, n());
  }), V("input", g, u), V("change", g, d), X(t, m), oe(f);
}
Oe(["input", "change"]);
customElements.define("xi-slider", de(
  bl,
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
let pe = null, ge = null;
const xl = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "±", "0", "."];
function yl(t) {
  if (pe && pe.ownerDocument === t) return pe;
  pe = t.createElement("div"), pe.className = "xi-numpad", pe.setAttribute("role", "dialog"), pe.setAttribute("aria-label", "numeric keypad"), pe.style.cssText = [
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
  const s = t.createElement("div");
  s.className = "xi-numpad-display", s.style.cssText = [
    "font-size:1.6rem",
    "text-align:right",
    "padding:0.35rem 0.5rem",
    "margin:0.25rem 0 0.5rem",
    "border:1px solid var(--xi-border,#ccc)",
    "border-radius:6px",
    "font-variant-numeric:tabular-nums",
    "min-height:2rem"
  ].join(";");
  const r = t.createElement("div");
  r.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:0.4rem";
  const i = (c, u, d) => {
    const f = t.createElement("button");
    return f.type = "button", f.className = u, f.textContent = c, f.style.cssText = [
      "min-height:3rem",
      "font-size:1.15rem",
      "cursor:pointer",
      "color:var(--xi-fg,inherit)",
      "background:var(--xi-bg,#fff)",
      "border:1px solid var(--xi-border,#ccc)",
      "border-radius:8px"
    ].join(";"), f.addEventListener("click", d), f;
  };
  for (const c of xl) r.appendChild(i(c, "xi-numpad-key", () => Ir(c, s)));
  const a = t.createElement("div");
  a.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:0.4rem;margin-top:0.4rem", a.appendChild(i("⌫", "xi-numpad-back", () => Ir("back", s)));
  const l = i("Cancel", "xi-numpad-cancel", () => rs()), o = i("OK", "xi-numpad-ok", () => _l());
  return o.style.background = "var(--xi-accent,#3b82f6)", o.style.color = "#fff", a.appendChild(l), a.appendChild(o), e.append(n, s, r, a), pe.appendChild(e), pe.addEventListener("click", (c) => {
    c.target === pe && rs();
  }), t.body.appendChild(pe), pe._parts = { cap: n, disp: s }, pe;
}
function Ir(t, e) {
  ge && (t === "back" ? ge.buf = ge.buf.slice(0, -1) : t === "±" ? ge.buf = ge.buf.startsWith("-") ? ge.buf.slice(1) : "-" + ge.buf : t === "." && ge.buf.includes(".") || (ge.buf += t), e.textContent = ge.buf || "0");
}
function rs() {
  pe && (pe.style.display = "none"), ge = null;
}
function _l() {
  if (!ge) return;
  const { buf: t, min: e, max: n, onCommit: s } = ge;
  let r = Number(t);
  if (t === "" || t === "-" || Number.isNaN(r)) return rs();
  e != null && r < e && (r = e), n != null && r > n && (r = n), rs(), s == null || s(r);
}
function fa(t = {}) {
  const e = t.document || globalThis.document;
  if (!e || !e.body) return !1;
  const n = yl(e);
  return ge = {
    buf: t.value == null || t.value === "" ? "" : String(t.value),
    min: t.min,
    max: t.max,
    onCommit: t.onCommit
  }, n._parts.cap.textContent = t.label || "", n._parts.disp.textContent = ge.buf || "0", n.style.display = "flex", !0;
}
var wl = /* @__PURE__ */ Y('<span class="lbl"> </span>'), kl = /* @__PURE__ */ Y('<label class="xi-number svelte-1gtvx4w"><!> <input type="number" class="svelte-1gtvx4w"/></label>');
const El = {
  hash: "svelte-1gtvx4w",
  code: ".xi-number.svelte-1gtvx4w {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}input.svelte-1gtvx4w {width:6em;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);accent-color:var(--xi-accent, #3b82f6);}input.svelte-1gtvx4w:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function Tl(t, e) {
  ae(e, !0), fe(t, El);
  let n = I(e, "value", 15, 0), s = I(e, "min", 7), r = I(e, "max", 7), i = I(e, "step", 7, 1), a = I(e, "label", 7, ""), l = I(e, "disabled", 7, !1), o = I(e, "numpad", 7, !1);
  const c = e.$$host, u = (_) => c.dispatchEvent(new CustomEvent(_, { detail: { value: n() }, bubbles: !0, composed: !0 })), d = (_) => _.target.value === "" ? null : Number(_.target.value);
  function f(_) {
    n(d(_)), u("input");
  }
  function m(_) {
    n(d(_)), u("change");
  }
  function y() {
    l() || o() === !1 || o() === void 0 || fa({
      value: n(),
      min: s(),
      max: r(),
      label: a(),
      onCommit: (_) => {
        n(_), u("change");
      }
    });
  }
  var v = {
    get value() {
      return n();
    },
    set value(_ = 0) {
      n(_), M();
    },
    get min() {
      return s();
    },
    set min(_) {
      s(_), M();
    },
    get max() {
      return r();
    },
    set max(_) {
      r(_), M();
    },
    get step() {
      return i();
    },
    set step(_ = 1) {
      i(_), M();
    },
    get label() {
      return a();
    },
    set label(_ = "") {
      a(_), M();
    },
    get disabled() {
      return l();
    },
    set disabled(_ = !1) {
      l(_), M();
    },
    get numpad() {
      return o();
    },
    set numpad(_ = !1) {
      o(_), M();
    }
  }, g = kl(), x = P(g);
  {
    var h = (_) => {
      var w = wl(), E = P(w, !0);
      R(w), G(() => ne(E, a())), X(_, w);
    };
    at(x, (_) => {
      a() && _(h);
    });
  }
  var p = j(x, 2);
  return rt(p), R(g), G(() => {
    Q(p, "min", s()), Q(p, "max", r()), Q(p, "step", i()), xt(p, n()), p.disabled = l();
  }), V("input", p, f), V("change", p, m), ps("focus", p, y), X(t, g), oe(v);
}
Oe(["input", "change"]);
customElements.define("xi-number", de(
  Tl,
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
var Cl = /* @__PURE__ */ Y('<span class="lbl"> </span>'), Sl = /* @__PURE__ */ Y('<div class="xi-stepper svelte-1p0cy8a"><!> <div class="grp svelte-1p0cy8a"><button type="button" class="pm svelte-1p0cy8a" aria-label="decrement">−</button> <input type="number" class="svelte-1p0cy8a"/> <button type="button" class="pm svelte-1p0cy8a" aria-label="increment">+</button></div></div>');
const Nl = {
  hash: "svelte-1p0cy8a",
  code: `.xi-stepper.svelte-1p0cy8a {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.grp.svelte-1p0cy8a {display:inline-flex;align-items:stretch;}.pm.svelte-1p0cy8a {
    /* big hit targets: kiosk/touch first */min-width:2.2rem;min-height:2.2rem;font-size:1.1rem;line-height:1;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);cursor:pointer;}.pm.svelte-1p0cy8a:first-child {border-radius:var(--xi-radius, 3px) 0 0 var(--xi-radius, 3px);}.pm.svelte-1p0cy8a:last-child  {border-radius:0 var(--xi-radius, 3px) var(--xi-radius, 3px) 0;}.pm.svelte-1p0cy8a:disabled {opacity:0.5;cursor:default;}input.svelte-1p0cy8a {width:4.5em;text-align:center;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-left:0;border-right:0;accent-color:var(--xi-accent, #3b82f6);-moz-appearance:textfield;}input.svelte-1p0cy8a::-webkit-outer-spin-button, input.svelte-1p0cy8a::-webkit-inner-spin-button {-webkit-appearance:none;margin:0;   /* our own +/- replace the native spinners */}input.svelte-1p0cy8a:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}`
};
function $l(t, e) {
  ae(e, !0), fe(t, Nl);
  let n = I(e, "value", 15, 0), s = I(e, "min", 7), r = I(e, "max", 7), i = I(e, "step", 7, 1), a = I(e, "label", 7, ""), l = I(e, "disabled", 7, !1), o = I(e, "numpad", 7, !0);
  const c = e.$$host, u = () => c.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 })), d = (k) => (s() != null && k < s() && (k = s()), r() != null && k > r() && (k = r()), k), f = (k) => {
    const $ = Number(i()) || 1, T = s() != null ? Number(s()) : 0;
    return d(T + Math.round((k - T) / $) * $);
  };
  function m(k) {
    l() || (n(f(Number(n() || 0) + k * (Number(i()) || 1))), u());
  }
  function y(k) {
    const $ = k.target.value === "" ? null : Number(k.target.value);
    n($ == null ? $ : f($)), u();
  }
  function v() {
    l() || !o() || fa({
      value: n(),
      min: s(),
      max: r(),
      label: a(),
      onCommit: (k) => {
        n(f(Number(k))), u();
      }
    });
  }
  var g = {
    get value() {
      return n();
    },
    set value(k = 0) {
      n(k), M();
    },
    get min() {
      return s();
    },
    set min(k) {
      s(k), M();
    },
    get max() {
      return r();
    },
    set max(k) {
      r(k), M();
    },
    get step() {
      return i();
    },
    set step(k = 1) {
      i(k), M();
    },
    get label() {
      return a();
    },
    set label(k = "") {
      a(k), M();
    },
    get disabled() {
      return l();
    },
    set disabled(k = !1) {
      l(k), M();
    },
    get numpad() {
      return o();
    },
    set numpad(k = !0) {
      o(k), M();
    }
  }, x = Sl(), h = P(x);
  {
    var p = (k) => {
      var $ = Cl(), T = P($, !0);
      R($), G(() => ne(T, a())), X(k, $);
    };
    at(h, (k) => {
      a() && k(p);
    });
  }
  var _ = j(h, 2), w = P(_), E = j(w, 2);
  rt(E);
  var C = j(E, 2);
  return R(_), R(x), G(() => {
    w.disabled = l(), Q(E, "min", s()), Q(E, "max", r()), Q(E, "step", i()), xt(E, n()), E.disabled = l(), C.disabled = l();
  }), V("click", w, () => m(-1)), V("change", E, y), ps("focus", E, v), V("click", C, () => m(1)), X(t, x), oe(g);
}
Oe(["click", "change"]);
customElements.define("xi-stepper", de(
  $l,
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
var Al = /* @__PURE__ */ Y('<div class="head svelte-149masm"><span class="lbl"> </span><span class="val svelte-149masm"> </span></div>'), Ml = /* @__PURE__ */ Y('<div><!> <div class="track svelte-149masm"><div class="fill svelte-149masm"></div> <input class="h lo svelte-149masm" type="range"/> <input class="h hi svelte-149masm" type="range"/></div></div>');
const Il = {
  hash: "svelte-149masm",
  code: `.xi-range.svelte-149masm {display:block;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-149masm {display:flex;justify-content:space-between;margin-bottom:0.3rem;}.val.svelte-149masm {color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}.track.svelte-149masm {position:relative;height:1.6rem;}.track.svelte-149masm::before {content:"";position:absolute;left:0;right:0;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-border, #ccc);}.fill.svelte-149masm {position:absolute;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-accent, #3b82f6);}
  /* Two natives stacked on one track; only the thumbs take pointer events, so
     each handle stays independently draggable. */.h.svelte-149masm {position:absolute;left:0;right:0;top:0;width:100%;margin:0;height:1.6rem;background:none;pointer-events:none;-webkit-appearance:none;appearance:none;}.h.svelte-149masm::-webkit-slider-thumb {-webkit-appearance:none;pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;background:var(--xi-accent, #3b82f6);border:2px solid var(--xi-bg, #fff);cursor:pointer;}.h.svelte-149masm::-moz-range-thumb {pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;border:2px solid var(--xi-bg, #fff);background:var(--xi-accent, #3b82f6);cursor:pointer;}.disabled.svelte-149masm {opacity:0.5;}`
};
function Ol(t, e) {
  ae(e, !0), fe(t, Il);
  let n = I(e, "low", 15, 0), s = I(e, "high", 15, 100), r = I(e, "min", 7, 0), i = I(e, "max", 7, 100), a = I(e, "step", 7, 1), l = I(e, "label", 7, ""), o = I(e, "disabled", 7, !1);
  const c = e.$$host, u = () => c.dispatchEvent(new CustomEvent("change", {
    detail: {
      low: n(),
      high: s(),
      value: { low: n(), high: s() }
    },
    bubbles: !0,
    composed: !0
  })), d = (k) => Math.min(Math.max(Number(k), Number(r())), Number(i()));
  function f(k) {
    n(Math.min(d(k.target.value), Number(s()))), u();
  }
  function m(k) {
    s(Math.max(d(k.target.value), Number(n()))), u();
  }
  const y = (k) => {
    const $ = Number(i()) - Number(r());
    return $ > 0 ? (Number(k) - Number(r())) / $ * 100 : 0;
  };
  var v = {
    get low() {
      return n();
    },
    set low(k = 0) {
      n(k), M();
    },
    get high() {
      return s();
    },
    set high(k = 100) {
      s(k), M();
    },
    get min() {
      return r();
    },
    set min(k = 0) {
      r(k), M();
    },
    get max() {
      return i();
    },
    set max(k = 100) {
      i(k), M();
    },
    get step() {
      return a();
    },
    set step(k = 1) {
      a(k), M();
    },
    get label() {
      return l();
    },
    set label(k = "") {
      l(k), M();
    },
    get disabled() {
      return o();
    },
    set disabled(k = !1) {
      o(k), M();
    }
  }, g = Ml();
  let x;
  var h = P(g);
  {
    var p = (k) => {
      var $ = Al(), T = P($), S = P(T, !0);
      R(T);
      var N = j(T), U = P(N);
      R(N), R($), G(() => {
        ne(S, l()), ne(U, `${n() ?? ""} – ${s() ?? ""}`);
      }), X(k, $);
    };
    at(h, (k) => {
      l() && k(p);
    });
  }
  var _ = j(h, 2), w = P(_), E = j(w, 2);
  rt(E);
  var C = j(E, 2);
  return rt(C), R(_), R(g), G(
    (k, $) => {
      x = lr(g, 1, "xi-range svelte-149masm", null, x, { disabled: o() }), aa(w, `left:${k ?? ""}%; right:${$ ?? ""}%`), Q(E, "min", r()), Q(E, "max", i()), Q(E, "step", a()), xt(E, n()), E.disabled = o(), Q(E, "aria-label", `${l() ?? ""} low`), Q(C, "min", r()), Q(C, "max", i()), Q(C, "step", a()), xt(C, s()), C.disabled = o(), Q(C, "aria-label", `${l() ?? ""} high`);
    },
    [() => y(n()), () => 100 - y(s())]
  ), V("input", E, f), V("input", C, m), X(t, g), oe(v);
}
Oe(["input"]);
customElements.define("xi-range", de(
  Ol,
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
var Ll = /* @__PURE__ */ Y('<span class="lbl"> </span>'), Rl = /* @__PURE__ */ Y('<label class="xi-toggle svelte-1wgpv5v"><input type="checkbox" class="svelte-1wgpv5v"/> <!></label>');
const Dl = {
  hash: "svelte-1wgpv5v",
  code: ".xi-toggle.svelte-1wgpv5v {display:inline-flex;align-items:center;gap:0.4rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);cursor:pointer;}input.svelte-1wgpv5v {accent-color:var(--xi-accent, #3b82f6);}"
};
function Pl(t, e) {
  ae(e, !0), fe(t, Dl);
  let n = I(e, "value", 15, !1), s = I(e, "label", 7, ""), r = I(e, "disabled", 7, !1);
  const i = e.$$host;
  function a(f) {
    n(f.target.checked), i.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var l = {
    get value() {
      return n();
    },
    set value(f = !1) {
      n(f), M();
    },
    get label() {
      return s();
    },
    set label(f = "") {
      s(f), M();
    },
    get disabled() {
      return r();
    },
    set disabled(f = !1) {
      r(f), M();
    }
  }, o = Rl(), c = P(o);
  rt(c);
  var u = j(c, 2);
  {
    var d = (f) => {
      var m = Ll(), y = P(m, !0);
      R(m), G(() => ne(y, s())), X(f, m);
    };
    at(u, (f) => {
      s() && f(d);
    });
  }
  return R(o), G(() => {
    la(c, n()), c.disabled = r();
  }), V("change", c, a), X(t, o), oe(l);
}
Oe(["change"]);
customElements.define("xi-toggle", de(
  Pl,
  {
    value: { reflect: !0, type: "Boolean" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
function da(t) {
  let e = t;
  if (typeof t == "string")
    try {
      e = JSON.parse(t);
    } catch {
      e = [];
    }
  return Array.isArray(e) ? e.map((n) => n && typeof n == "object" ? { value: n.value, label: n.label ?? String(n.value) } : { value: n, label: String(n) }) : [];
}
var Bl = /* @__PURE__ */ Y('<span class="lbl"> </span>'), zl = /* @__PURE__ */ Y('<label class="opt svelte-e7v234"><input type="radio" class="svelte-e7v234"/> <span> </span></label>'), Fl = /* @__PURE__ */ Y('<div class="xi-radio svelte-e7v234" role="radiogroup"><!> <!></div>');
const Wl = {
  hash: "svelte-e7v234",
  code: ".xi-radio.svelte-e7v234 {display:inline-flex;align-items:center;gap:0.75rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}.opt.svelte-e7v234 {display:inline-flex;align-items:center;gap:0.25rem;cursor:pointer;}input.svelte-e7v234 {accent-color:var(--xi-accent, #3b82f6);}"
};
function Hl(t, e) {
  ae(e, !0), fe(t, Wl);
  let n = I(e, "value", 15, ""), s = I(e, "options", 23, () => []), r = I(e, "label", 7, ""), i = I(e, "disabled", 7, !1), a = I(e, "name", 7, "xi-radio");
  const l = e.$$host, o = /* @__PURE__ */ Nt(() => da(s()));
  function c(v) {
    n(v), l.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var u = {
    get value() {
      return n();
    },
    set value(v = "") {
      n(v), M();
    },
    get options() {
      return s();
    },
    set options(v = []) {
      s(v), M();
    },
    get label() {
      return r();
    },
    set label(v = "") {
      r(v), M();
    },
    get disabled() {
      return i();
    },
    set disabled(v = !1) {
      i(v), M();
    },
    get name() {
      return a();
    },
    set name(v = "xi-radio") {
      a(v), M();
    }
  }, d = Fl(), f = P(d);
  {
    var m = (v) => {
      var g = Bl(), x = P(g, !0);
      R(g), G(() => ne(x, r())), X(v, g);
    };
    at(f, (v) => {
      r() && v(m);
    });
  }
  var y = j(f, 2);
  return ra(y, 17, () => O(o), sa, (v, g) => {
    var x = zl(), h = P(x);
    rt(h);
    var p = j(h, 2), _ = P(p, !0);
    R(p), R(x), G(() => {
      Q(h, "name", a()), xt(h, O(g).value), la(h, O(g).value === n()), h.disabled = i(), ne(_, O(g).label);
    }), V("change", h, () => c(O(g).value)), X(v, x);
  }), R(d), X(t, d), oe(u);
}
Oe(["change"]);
customElements.define("xi-radio", de(
  Hl,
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
var Ul = /* @__PURE__ */ Y('<span class="lbl"> </span>'), Vl = /* @__PURE__ */ Y("<option> </option>"), jl = /* @__PURE__ */ Y('<label class="xi-dropdown svelte-1qytueg"><!> <select class="svelte-1qytueg"></select></label>');
const Gl = {
  hash: "svelte-1qytueg",
  code: ".xi-dropdown.svelte-1qytueg {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}select.svelte-1qytueg {padding:0.15rem 0.3rem;}"
};
function Xl(t, e) {
  ae(e, !0), fe(t, Gl);
  let n = I(e, "value", 15, ""), s = I(e, "options", 23, () => []), r = I(e, "label", 7, ""), i = I(e, "disabled", 7, !1);
  const a = e.$$host, l = /* @__PURE__ */ Nt(() => da(s()));
  function o(v) {
    n(v.target.value), a.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var c = {
    get value() {
      return n();
    },
    set value(v = "") {
      n(v), M();
    },
    get options() {
      return s();
    },
    set options(v = []) {
      s(v), M();
    },
    get label() {
      return r();
    },
    set label(v = "") {
      r(v), M();
    },
    get disabled() {
      return i();
    },
    set disabled(v = !1) {
      i(v), M();
    }
  }, u = jl(), d = P(u);
  {
    var f = (v) => {
      var g = Ul(), x = P(g, !0);
      R(g), G(() => ne(x, r())), X(v, g);
    };
    at(d, (v) => {
      r() && v(f);
    });
  }
  var m = j(d, 2);
  ra(m, 21, () => O(l), sa, (v, g) => {
    var x = Vl(), h = P(x, !0);
    R(x);
    var p = {};
    G(() => {
      fl(x, O(g).value === n()), ne(h, O(g).label), p !== (p = O(g).value) && (x.value = (x.__value = O(g).value) ?? "");
    }), X(v, x);
  }), R(m);
  var y;
  return al(m), R(u), G(() => {
    m.disabled = i(), y !== (y = n()) && (m.value = (m.__value = n()) ?? "", oa(m, n()));
  }), V("change", m, o), X(t, u), oe(c);
}
Oe(["change"]);
customElements.define("xi-dropdown", de(
  Xl,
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
var ql = /* @__PURE__ */ Y('<input class="xi-text svelte-ziilla" type="text"/>');
const Yl = {
  hash: "svelte-ziilla",
  code: ".xi-text.svelte-ziilla {box-sizing:border-box;width:100%;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.3em 0.5em;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.xi-text.svelte-ziilla:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function Kl(t, e) {
  ae(e, !0), fe(t, Yl);
  let n = I(e, "value", 15, ""), s = I(e, "placeholder", 7, ""), r = I(e, "disabled", 7, !1);
  const i = e.$$host, a = (d) => i.dispatchEvent(new CustomEvent(d, { detail: { value: n() }, bubbles: !0, composed: !0 }));
  function l(d) {
    n(d.target.value), a("input");
  }
  function o(d) {
    n(d.target.value), a("change");
  }
  var c = {
    get value() {
      return n();
    },
    set value(d = "") {
      n(d), M();
    },
    get placeholder() {
      return s();
    },
    set placeholder(d = "") {
      s(d), M();
    },
    get disabled() {
      return r();
    },
    set disabled(d = !1) {
      r(d), M();
    }
  }, u = ql();
  return rt(u), G(() => {
    xt(u, n()), Q(u, "placeholder", s()), u.disabled = r();
  }), V("input", u, l), V("change", u, o), X(t, u), oe(c);
}
Oe(["input", "change"]);
customElements.define("xi-text", de(Kl, { value: { reflect: !0 }, placeholder: {}, disabled: {} }, [], [], { mode: "open" }));
var Jl = /* @__PURE__ */ Y('<span class="lbl"> </span>'), Zl = /* @__PURE__ */ Y('<label class="xi-file svelte-1if66th"><!> <span class="wrap svelte-1if66th"><input type="text" placeholder="path…" class="svelte-1if66th"/> <button type="button" class="svelte-1if66th">Browse…</button></span></label>');
const Ql = {
  hash: "svelte-1if66th",
  code: ".xi-file.svelte-1if66th {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-1if66th {display:inline-flex;align-items:stretch;gap:0.3rem;min-width:0;}input.svelte-1if66th {flex:1;min-width:0;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}input.svelte-1if66th:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}button.svelte-1if66th {min-height:2.2rem;padding:0 0.7rem;cursor:pointer;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}button.svelte-1if66th:disabled {opacity:0.5;cursor:default;}"
};
function ec(t, e) {
  ae(e, !0), fe(t, Ql);
  let n = I(e, "value", 15, ""), s = I(e, "label", 7, ""), r = I(e, "disabled", 7, !1), i = I(e, "accept", 7, "");
  const a = e.$$host, l = (x, h) => a.dispatchEvent(new CustomEvent(x, { detail: h, bubbles: !0, composed: !0 }));
  function o(x) {
    n(x.target.value), l("change", { value: n() });
  }
  function c() {
    r() || l("browse", { value: n(), accept: i() });
  }
  var u = {
    get value() {
      return n();
    },
    set value(x = "") {
      n(x), M();
    },
    get label() {
      return s();
    },
    set label(x = "") {
      s(x), M();
    },
    get disabled() {
      return r();
    },
    set disabled(x = !1) {
      r(x), M();
    },
    get accept() {
      return i();
    },
    set accept(x = "") {
      i(x), M();
    }
  }, d = Zl(), f = P(d);
  {
    var m = (x) => {
      var h = Jl(), p = P(h, !0);
      R(h), G(() => ne(p, s())), X(x, h);
    };
    at(f, (x) => {
      s() && x(m);
    });
  }
  var y = j(f, 2), v = P(y);
  rt(v);
  var g = j(v, 2);
  return R(y), R(d), G(() => {
    xt(v, n()), v.disabled = r(), g.disabled = r();
  }), V("change", v, o), V("click", g, c), X(t, d), oe(u);
}
Oe(["change", "click"]);
customElements.define("xi-file", de(
  ec,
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
var tc = /* @__PURE__ */ Y('<span class="lbl"> </span>'), nc = /* @__PURE__ */ Y('<label class="xi-color svelte-hifq2s"><!> <span class="wrap svelte-hifq2s"><input type="color" class="svelte-hifq2s"/> <code class="hex svelte-hifq2s"> </code></span></label>');
const sc = {
  hash: "svelte-hifq2s",
  code: `.xi-color.svelte-hifq2s {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-hifq2s {display:inline-flex;align-items:center;gap:0.4rem;}input[type="color"].svelte-hifq2s {
    /* a big square swatch — touch-friendly, and reads as a colour, not a field */width:2.2rem;height:2.2rem;padding:0;cursor:pointer;background:none;border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.hex.svelte-hifq2s {font-variant-numeric:tabular-nums;opacity:0.8;}`
};
function rc(t, e) {
  ae(e, !0), fe(t, sc);
  let n = I(e, "value", 15, "#000000"), s = I(e, "label", 7, ""), r = I(e, "disabled", 7, !1);
  const i = e.$$host, a = (x) => i.dispatchEvent(new CustomEvent(x, { detail: { value: n() }, bubbles: !0, composed: !0 }));
  function l(x) {
    n(x.target.value), a("input");
  }
  function o(x) {
    n(x.target.value), a("change");
  }
  var c = {
    get value() {
      return n();
    },
    set value(x = "#000000") {
      n(x), M();
    },
    get label() {
      return s();
    },
    set label(x = "") {
      s(x), M();
    },
    get disabled() {
      return r();
    },
    set disabled(x = !1) {
      r(x), M();
    }
  }, u = nc(), d = P(u);
  {
    var f = (x) => {
      var h = tc(), p = P(h, !0);
      R(h), G(() => ne(p, s())), X(x, h);
    };
    at(d, (x) => {
      s() && x(f);
    });
  }
  var m = j(d, 2), y = P(m);
  rt(y);
  var v = j(y, 2), g = P(v, !0);
  return R(v), R(m), R(u), G(() => {
    xt(y, n()), y.disabled = r(), ne(g, n());
  }), V("input", y, l), V("change", y, o), X(t, u), oe(c);
}
Oe(["input", "change"]);
customElements.define("xi-color", de(
  rc,
  {
    value: { reflect: !0, type: "String" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
function ha() {
  return { scale: 1, panX: 0, panY: 0, imgW: 0, imgH: 0, viewW: 0, viewH: 0 };
}
function fr(t, e, n) {
  return { x: (e - t.panX) / t.scale, y: (n - t.panY) / t.scale };
}
function ic(t, e, n) {
  return { x: t.panX + e * t.scale, y: t.panY + n * t.scale };
}
const ac = 0.05, oc = 64, lc = (t) => Math.max(ac, Math.min(oc, t));
function Fs(t) {
  return !t.imgW || !t.imgH || !t.viewW || !t.viewH || (t.scale = Math.min(t.viewW / t.imgW, t.viewH / t.imgH) * 0.95, t.panX = (t.viewW - t.imgW * t.scale) / 2, t.panY = (t.viewH - t.imgH * t.scale) / 2), t;
}
function cc(t) {
  return t.scale = 1, t.panX = (t.viewW - t.imgW) / 2, t.panY = (t.viewH - t.imgH) / 2, t;
}
function pa(t, e, n, s) {
  const { x: r, y: i } = fr(t, e, n);
  return t.scale = lc(t.scale * s), t.panX = e - r * t.scale, t.panY = n - i * t.scale, t;
}
function uc(t, e, n) {
  return t.panX += e, t.panY += n, t;
}
var fc = /* @__PURE__ */ Y('<canvas class="svelte-1hjcbur"></canvas>');
const dc = {
  hash: "svelte-1hjcbur",
  code: ":host {display:block;width:100%;height:100%;}canvas.svelte-1hjcbur {width:100%;height:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:grab;touch-action:none;image-rendering:pixelated;}canvas.svelte-1hjcbur:active {cursor:grabbing;}"
};
function hc(t, e) {
  ae(e, !0), fe(t, dc);
  const n = e.$$host;
  let s;
  const r = ha();
  let i = null, a = null;
  function l() {
    if (!s) return;
    const w = s.getContext("2d");
    w.imageSmoothingEnabled = !1, w.clearRect(0, 0, s.width, s.height), i && (w.setTransform(r.scale, 0, 0, r.scale, r.panX, r.panY), w.drawImage(i, 0, 0), w.setTransform(1, 0, 0, 1, 0, 0));
  }
  function o() {
    if (!s) return;
    const w = s.getBoundingClientRect();
    s.width = Math.max(1, Math.round(w.width)), s.height = Math.max(1, Math.round(w.height)), r.viewW = s.width, r.viewH = s.height, l();
  }
  function c(w, E) {
    n.dispatchEvent(new CustomEvent(w, { detail: E, bubbles: !0, composed: !0 }));
  }
  function u(w) {
    return !!w && typeof w != "string" && !("dataUrl" in w) && (typeof HTMLImageElement < "u" && w instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && w instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && w instanceof OffscreenCanvas || typeof ImageBitmap < "u" && w instanceof ImageBitmap);
  }
  function d(w) {
    if (u(w)) {
      f(w);
      return;
    }
    const E = new Image();
    E.onload = () => f(E), E.src = typeof w == "string" ? w : w.dataUrl;
  }
  function f(w) {
    const E = !r.imgW;
    i = w, r.imgW = w.naturalWidth || w.width, r.imgH = w.naturalHeight || w.height, a = document.createElement("canvas"), a.width = r.imgW, a.height = r.imgH, a.getContext("2d").drawImage(w, 0, 0), E && Fs(r), l();
  }
  function m(w) {
    if (!i) return;
    w.preventDefault();
    const E = s.getBoundingClientRect();
    pa(r, w.clientX - E.left, w.clientY - E.top, w.deltaY < 0 ? 1.15 : 1 / 1.15), l(), c("viewchange", { scale: r.scale });
  }
  let y = null, v = !1;
  function g(w) {
    var E;
    i && (y = { x: w.clientX, y: w.clientY }, v = !1, (E = s.setPointerCapture) == null || E.call(s, w.pointerId));
  }
  function x(w) {
    if (!y) return;
    const E = w.clientX - y.x, C = w.clientY - y.y;
    (E || C) && (v = !0), uc(r, E, C), y = { x: w.clientX, y: w.clientY }, l();
  }
  function h(w) {
    y && !v && p(w), y = null;
  }
  function p(w) {
    if (!i || !a) return;
    const E = s.getBoundingClientRect(), C = fr(r, w.clientX - E.left, w.clientY - E.top), k = Math.floor(C.x), $ = Math.floor(C.y);
    let T = null;
    if (k >= 0 && $ >= 0 && k < r.imgW && $ < r.imgH) {
      const S = a.getContext("2d").getImageData(k, $, 1, 1).data;
      T = [S[0], S[1], S[2]];
    }
    c("pixelpick", { x: k, y: $, rgb: T });
  }
  hs(() => {
    n.setFrame = d, n.fit = () => {
      Fs(r), l(), c("viewchange", { scale: r.scale });
    }, n.oneToOne = () => {
      cc(r), l(), c("viewchange", { scale: r.scale });
    }, o();
    const w = new ResizeObserver(o);
    return w.observe(s), () => w.disconnect();
  });
  var _ = fc();
  ur(_, (w) => s = w, () => s), ps("wheel", _, m), V("pointerdown", _, g), V("pointermove", _, x), V("pointerup", _, h), X(t, _), oe();
}
Oe(["pointerdown", "pointermove", "pointerup"]);
customElements.define("xi-image-viewer", de(hc, {}, [], [], { mode: "open" }));
function pc() {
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
      const s = n(t);
      e.fillStyle = "#f59e0b", e.beginPath(), e.arc(s.x, s.y, 4, 0, Math.PI * 2), e.fill();
    }
  };
}
function mc() {
  let t = null, e = null, n = !1;
  const s = () => ({
    x: Math.round(Math.min(t.x, e.x)),
    y: Math.round(Math.min(t.y, e.y)),
    w: Math.round(Math.abs(t.x - e.x)),
    h: Math.round(Math.abs(t.y - e.y))
  });
  return {
    type: "rect",
    onDown(r) {
      t = { ...r }, e = { ...r }, n = !0;
    },
    onMove(r) {
      n && (e = { ...r });
    },
    onUp(r) {
      n && (e = { ...r }, n = !1);
    },
    onDbl() {
    },
    done() {
      return !!(t && e) && (s().w > 0 || s().h > 0);
    },
    result() {
      return t && e ? s() : null;
    },
    draw(r, i) {
      if (!t || !e) return;
      const a = i(t), l = i(e);
      r.strokeStyle = "#f59e0b", r.lineWidth = 1.5, r.strokeRect(Math.min(a.x, l.x), Math.min(a.y, l.y), Math.abs(l.x - a.x), Math.abs(l.y - a.y));
    }
  };
}
function vc() {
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
    draw(n, s) {
      if (t.length) {
        n.strokeStyle = "#f59e0b", n.fillStyle = "#f59e0b", n.lineWidth = 1.5, n.beginPath(), t.forEach((r, i) => {
          const a = s({ x: r[0], y: r[1] });
          i ? n.lineTo(a.x, a.y) : n.moveTo(a.x, a.y);
        }), e && n.closePath(), n.stroke();
        for (const r of t) {
          const i = s({ x: r[0], y: r[1] });
          n.beginPath(), n.arc(i.x, i.y, 3, 0, Math.PI * 2), n.fill();
        }
      }
    }
  };
}
const Ws = { point: pc, rect: mc, polygon: vc };
function sf(t, e) {
  Ws[t] = e;
}
function Or(t) {
  return Ws[t] ? Ws[t]() : null;
}
var gc = /* @__PURE__ */ Y('<div class="xi-editor svelte-ob1m0k"><div class="bar svelte-ob1m0k"><span class="lbl"> </span> <span class="spacer svelte-ob1m0k"></span> <button class="cancel svelte-ob1m0k">Cancel</button> <button class="commit svelte-ob1m0k">Commit</button></div> <canvas class="svelte-ob1m0k"></canvas></div>');
const bc = {
  hash: "svelte-ob1m0k",
  code: ":host {display:block;width:100%;height:100%;}.xi-editor.svelte-ob1m0k {display:flex;flex-direction:column;height:100%;}.bar.svelte-ob1m0k {display:flex;align-items:center;gap:0.5rem;padding:0.35rem 0.5rem;font:13px system-ui, sans-serif;background:var(--xi-bar-bg, #1f2937);color:#e5e7eb;}.spacer.svelte-ob1m0k {flex:1;}button.svelte-ob1m0k {padding:0.2rem 0.7rem;border:0;border-radius:4px;cursor:pointer;font:inherit;}.commit.svelte-ob1m0k {background:var(--xi-accent, #6366f1);color:#fff;}.cancel.svelte-ob1m0k {background:#374151;color:#e5e7eb;}canvas.svelte-ob1m0k {flex:1;width:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:crosshair;touch-action:none;image-rendering:pixelated;}"
};
function xc(t, e) {
  ae(e, !0), fe(t, bc);
  let n = I(e, "tool", 7, "rect"), s = I(e, "label", 7, "");
  const r = e.$$host;
  let i;
  const a = ha();
  let l = null, o = Or(n());
  const c = (A) => ic(a, A.x, A.y);
  function u() {
    if (!i) return;
    const A = i.getContext("2d");
    A && (A.imageSmoothingEnabled = !1, A.setTransform(1, 0, 0, 1, 0, 0), A.clearRect(0, 0, i.width, i.height), l && (A.setTransform(a.scale, 0, 0, a.scale, a.panX, a.panY), A.drawImage(l, 0, 0), A.setTransform(1, 0, 0, 1, 0, 0)), o && o.draw(A, c));
  }
  function d() {
    if (!i) return;
    const A = i.getBoundingClientRect();
    i.width = Math.max(1, Math.round(A.width)), i.height = Math.max(1, Math.round(A.height)), a.viewW = i.width, a.viewH = i.height, u();
  }
  function f(A) {
    return !!A && typeof A != "string" && !("dataUrl" in A) && (typeof HTMLImageElement < "u" && A instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && A instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && A instanceof OffscreenCanvas || typeof ImageBitmap < "u" && A instanceof ImageBitmap);
  }
  function m(A) {
    if (f(A)) {
      y(A);
      return;
    }
    const _e = new Image();
    _e.onload = () => y(_e), _e.src = typeof A == "string" ? A : A.dataUrl;
  }
  function y(A) {
    const _e = !a.imgW;
    l = A, a.imgW = A.naturalWidth || A.width, a.imgH = A.naturalHeight || A.height, _e && Fs(a), u();
  }
  function v(A) {
    o = Or(A) || o, u();
  }
  const g = (A) => {
    const _e = i.getBoundingClientRect();
    return fr(a, A.clientX - _e.left, A.clientY - _e.top);
  };
  function x(A) {
    o && (o.onDown(g(A)), u());
  }
  function h(A) {
    o && A.buttons && (o.onMove(g(A)), u());
  }
  function p(A) {
    o && (o.onUp(g(A)), u());
  }
  function _(A) {
    o && (o.onDbl(g(A)), u());
  }
  function w(A) {
    if (!l) return;
    A.preventDefault();
    const _e = i.getBoundingClientRect();
    pa(a, A.clientX - _e.left, A.clientY - _e.top, A.deltaY < 0 ? 1.15 : 1 / 1.15), u();
  }
  function E() {
    !o || !o.done() || r.dispatchEvent(new CustomEvent("commit", {
      detail: { tool: o.type, result: o.result() },
      bubbles: !0,
      composed: !0
    }));
  }
  function C() {
    r.dispatchEvent(new CustomEvent("cancel", { detail: {}, bubbles: !0, composed: !0 }));
  }
  hs(() => {
    r.setFrame = m, r.setTool = v, r.getResult = () => o && o.done() ? o.result() : null, d();
    const A = new ResizeObserver(d);
    return A.observe(i), () => A.disconnect();
  });
  var k = {
    get tool() {
      return n();
    },
    set tool(A = "rect") {
      n(A), M();
    },
    get label() {
      return s();
    },
    set label(A = "") {
      s(A), M();
    }
  }, $ = gc(), T = P($), S = P(T), N = P(S, !0);
  R(S);
  var U = j(S, 4), me = j(U, 2);
  R(T);
  var He = j(T, 2);
  return ur(He, (A) => i = A, () => i), R($), G(() => ne(N, s() || n())), V("click", U, C), V("click", me, E), V("pointerdown", He, x), V("pointermove", He, h), V("pointerup", He, p), V("dblclick", He, _), ps("wheel", He, w), X(t, $), oe(k);
}
Oe([
  "click",
  "pointerdown",
  "pointermove",
  "pointerup",
  "dblclick"
]);
customElements.define("xi-image-editor", de(xc, { tool: {}, label: {} }, [], [], { mode: "open" }));
var yc = /* @__PURE__ */ Y('<span class="ico svelte-1v6o256" aria-hidden="true"> </span>'), _c = /* @__PURE__ */ Y("<button><!> <!></button>");
const wc = {
  hash: "svelte-1v6o256",
  code: ".xi-button.svelte-1v6o256 {display:inline-flex;align-items:center;gap:0.4em;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.35em 0.9em;border:1px solid transparent;border-radius:var(--xi-radius, 3px);background:var(--xi-btn-bg, #3b82f6);color:var(--xi-btn-fg, #fff);cursor:pointer;}.xi-button.svelte-1v6o256:hover {background:var(--xi-btn-hover-bg, #2f6fe0);}.xi-button.svelte-1v6o256:focus-visible {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:2px;}.xi-button.secondary.svelte-1v6o256 {background:var(--xi-btn-secondary-bg, #444);color:var(--xi-btn-secondary-fg, #fff);}.xi-button.secondary.svelte-1v6o256:hover {background:var(--xi-btn-secondary-hover-bg, #4f4f4f);}.xi-button.svelte-1v6o256:disabled {opacity:0.5;cursor:default;}.ico.svelte-1v6o256 {font-size:0.9em;line-height:1;}"
};
function kc(t, e) {
  ae(e, !0), fe(t, wc);
  let n = I(e, "secondary", 7, !1), s = I(e, "disabled", 7, !1), r = I(e, "icon", 7, "");
  const i = { add: "＋", play: "▶", "debug-stop": "■", stop: "■" }, a = /* @__PURE__ */ Nt(() => r() ? i[r()] ?? "" : "");
  var l = {
    get secondary() {
      return n();
    },
    set secondary(m = !1) {
      n(m), M();
    },
    get disabled() {
      return s();
    },
    set disabled(m = !1) {
      s(m), M();
    },
    get icon() {
      return r();
    },
    set icon(m = "") {
      r(m), M();
    }
  }, o = _c();
  let c;
  var u = P(o);
  {
    var d = (m) => {
      var y = yc(), v = P(y, !0);
      R(y), G(() => ne(v, O(a))), X(m, y);
    };
    at(u, (m) => {
      O(a) && m(d);
    });
  }
  var f = j(u, 2);
  return ia(f, e, "default", {}), R(o), G(() => {
    c = lr(o, 1, "xi-button svelte-1v6o256", null, c, { secondary: n() }), o.disabled = s();
  }), X(t, o), oe(l);
}
customElements.define("xi-button", de(
  kc,
  {
    secondary: { reflect: !0, type: "Boolean" },
    disabled: { reflect: !0, type: "Boolean" },
    icon: {}
  },
  ["default"],
  [],
  { mode: "open" }
));
var Ec = /* @__PURE__ */ Y("<span><!></span>");
const Tc = {
  hash: "svelte-e9efnj",
  code: ".xi-badge.svelte-e9efnj {display:inline-flex;align-items:center;font:var(--xi-font, 11px system-ui, sans-serif);font-size:0.85em;line-height:1;padding:0.2em 0.55em;border-radius:var(--xi-radius, 3px);background:var(--xi-badge-bg, #4d4d4d);color:var(--xi-badge-fg, #fff);white-space:nowrap;}.xi-badge.counter.svelte-e9efnj {border-radius:999px;padding:0.2em 0.6em;}"
};
function Cc(t, e) {
  ae(e, !0), fe(t, Tc);
  let n = I(e, "variant", 7, "");
  var s = {
    get variant() {
      return n();
    },
    set variant(l = "") {
      n(l), M();
    }
  }, r = Ec();
  let i;
  var a = P(r);
  return ia(a, e, "default", {}), R(r), G(() => i = lr(r, 1, "xi-badge svelte-e9efnj", null, i, { counter: n() === "counter" })), X(t, r), oe(s);
}
customElements.define("xi-badge", de(Cc, { variant: { reflect: !0 } }, ["default"], [], { mode: "open" }));
var Sc = /* @__PURE__ */ Y('<div class="xi-trace svelte-1m1z2sd"><span class="lbl"> </span> <canvas class="svelte-1m1z2sd"></canvas> <span class="val svelte-1m1z2sd"> </span></div>');
const Nc = {
  hash: "svelte-1m1z2sd",
  code: ".xi-trace.svelte-1m1z2sd {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}canvas.svelte-1m1z2sd {width:120px;height:28px;display:block;}.val.svelte-1m1z2sd {min-width:3em;text-align:right;font-variant-numeric:tabular-nums;}"
};
function $c(t, e) {
  ae(e, !0), fe(t, Nc);
  let n = I(e, "key", 7, ""), s = I(e, "label", 7, ""), r = I(e, "max", 7, 60);
  const i = e.$$host;
  let a, l = /* @__PURE__ */ Ve(null), o = /* @__PURE__ */ Ve(pt([]));
  function c() {
    if (!a) return;
    const p = a.getContext && a.getContext("2d");
    if (!p) return;
    const _ = a.width = a.clientWidth || 120, w = a.height = a.clientHeight || 28;
    if (p.clearRect(0, 0, _, w), O(o).length < 2) return;
    const E = Math.min(...O(o)), C = Math.max(...O(o)), k = C - E || 1;
    p.beginPath(), O(o).forEach(($, T) => {
      const S = T / (O(o).length - 1) * (_ - 2) + 1, N = w - 2 - ($ - E) / k * (w - 4);
      T ? p.lineTo(S, N) : p.moveTo(S, N);
    }), p.strokeStyle = getComputedStyle(i).getPropertyValue("--xi-accent") || "#3b82f6", p.lineWidth = 1.5, p.stroke();
  }
  function u(p) {
    const _ = p && p[n()];
    _ && (Ae(l, _.value, !0), typeof _.value == "number" && Number.isFinite(_.value) && (Ae(o, [...O(o), _.value].slice(-r()), !0), c()), i.dispatchEvent(new CustomEvent("sample", { detail: { value: _.value }, bubbles: !0, composed: !0 })));
  }
  hs(() => {
    i.update = u, Object.defineProperty(i, "latest", { get: () => O(l), configurable: !0 }), Object.defineProperty(i, "history", { get: () => O(o).slice(), configurable: !0 }), c();
  });
  const d = (p) => p == null ? "—" : typeof p == "number" ? Number.isInteger(p) ? p : p.toFixed(3) : String(p);
  var f = {
    get key() {
      return n();
    },
    set key(p = "") {
      n(p), M();
    },
    get label() {
      return s();
    },
    set label(p = "") {
      s(p), M();
    },
    get max() {
      return r();
    },
    set max(p = 60) {
      r(p), M();
    }
  }, m = Sc(), y = P(m), v = P(y, !0);
  R(y);
  var g = j(y, 2);
  ur(g, (p) => a = p, () => a);
  var x = j(g, 2), h = P(x, !0);
  return R(x), R(m), G(
    (p) => {
      ne(v, s() || n()), ne(h, p);
    },
    [() => d(O(l))]
  ), X(t, m), oe(f);
}
customElements.define("xi-trace", de($c, { key: {}, label: {}, max: { type: "Number" } }, [], [], { mode: "open" }));
function he(t, e) {
  this.b = t, this.o = e || 0, this.dv = new DataView(t.buffer, t.byteOffset, t.byteLength);
}
he.prototype.u8 = function() {
  return this.b[this.o++];
};
he.prototype.u16 = function() {
  const t = this.dv.getUint16(this.o, !1);
  return this.o += 2, t;
};
he.prototype.u32 = function() {
  const t = this.dv.getUint32(this.o, !1);
  return this.o += 4, t;
};
he.prototype.u64 = function() {
  const t = this.dv.getUint32(this.o, !1), e = this.dv.getUint32(this.o + 4, !1);
  return this.o += 8, t * 4294967296 + e;
};
he.prototype.str = function(t) {
  const e = new TextDecoder().decode(this.b.subarray(this.o, this.o + t));
  return this.o += t, e;
};
he.prototype.bin = function(t) {
  const e = this.b.subarray(this.o, this.o + t);
  return this.o += t, e;
};
he.prototype.i8 = function() {
  const t = this.dv.getInt8(this.o);
  return this.o += 1, t;
};
he.prototype.i16 = function() {
  const t = this.dv.getInt16(this.o, !1);
  return this.o += 2, t;
};
he.prototype.i32 = function() {
  const t = this.dv.getInt32(this.o, !1);
  return this.o += 4, t;
};
he.prototype.i64 = function() {
  const t = this.dv.getInt32(this.o, !1), e = this.dv.getUint32(this.o + 4, !1);
  return this.o += 8, t * 4294967296 + e;
};
he.prototype.f32 = function() {
  const t = this.dv.getFloat32(this.o, !1);
  return this.o += 4, t;
};
he.prototype.f64 = function() {
  const t = this.dv.getFloat64(this.o, !1);
  return this.o += 8, t;
};
he.prototype.arr = function(t) {
  const e = new Array(t);
  for (let n = 0; n < t; n++) e[n] = this.read();
  return e;
};
he.prototype.map = function(t) {
  const e = {};
  for (let n = 0; n < t; n++) {
    const s = this.read();
    e[s] = this.read();
  }
  return e;
};
he.prototype.read = function() {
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
const Ac = 8;
function Mc(t) {
  if (!(t instanceof Uint8Array) || t.length < 8) throw new Error("blob too short");
  if (t[0] !== 88 || t[1] !== 66 || t[2] !== 68 || t[3] !== 49) throw new Error("bad blob magic");
  const e = (t[4] | t[5] << 8 | t[6] << 16 | t[7] << 24) >>> 0;
  if (8 + e > t.length) throw new Error("blob desc_len overrun");
  const n = 8 + e + 63 & -64;
  if (n > t.length) throw new Error("blob payload_off out of range");
  const s = t.subarray(8, 8 + e), r = new he(s, 0).read();
  if (!r || typeof r != "object") throw new Error("blob descriptor is not a map");
  return { t: r.t, desc: r, descBytes: s, payload: t.subarray(n) };
}
function Ic(t) {
  const e = t && t.frame || {}, n = {}, s = [], r = [];
  for (const i in e) {
    const a = e[i];
    if (!Array.isArray(a) || a.length !== 2) continue;
    const l = a[0], o = a[1];
    if (l !== Ac) {
      n[i] = o;
      continue;
    }
    if (o instanceof Uint8Array) {
      let c;
      try {
        c = Mc(o);
      } catch (u) {
        console.warn("XEX1 bad blob", i, u);
        continue;
      }
      r.push({ key: i, t: c.t, descBytes: c.descBytes, payload: c.payload, desc: c.desc }), c.t === "xi/image" && c.desc && s.push({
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
      c.data instanceof Uint8Array && (u.preview = { w: c.w, h: c.h, c: c.c, enc: c.enc, q: c.q, data: c.data }), s.push(u), r.push({ key: i });
    } else
      n[i] = o;
  }
  return { v: 3, channel: t.channel, seq: t.seq, values: n, images: s, blobs: r, frame: e };
}
function ma(t) {
  if (!t || t.length < 5 || t[0] !== 88 || t[1] !== 69 || t[2] !== 88 || t[3] !== 49) return null;
  let e;
  try {
    e = new he(t, 4).read();
  } catch (n) {
    return console.warn("XEX1 decode failed", n), null;
  }
  return e && e.v === 3 ? Ic(e) : e;
}
const Lr = ["ran", "ok", "ng", "error"], Oc = "<async>", Lc = "<root>", Rr = (t, e) => `${t}:${e | 0}`;
function Rc(t) {
  const e = t.files || [], n = (t.scopes || []).map(([v, g], x) => ({ i: x, name: v, parent: g < 0 ? null : g })), s = (v) => {
    const g = [];
    for (let x = v; x != null && x >= 0; x = n[x].parent) g.unshift(n[x]);
    return g;
  };
  for (const v of n)
    v.chain = s(v.i), v.tpl = v.chain.map((g) => g.name).join("/");
  const r = (t.sites || []).map(([v, g, x, h], p) => ({
    i: p,
    f: e[v],
    l: g,
    name: x,
    scope: h < 0 ? null : h,
    key: Rr(e[v], g),
    dup: 1
  })), i = /* @__PURE__ */ new Map();
  for (const v of r) {
    const g = `${v.scope}|${v.name}`;
    i.has(g) || i.set(g, []), i.get(g).push(v);
  }
  for (const v of i.values())
    v.sort((g, x) => g.f < x.f ? -1 : g.f > x.f ? 1 : g.l - x.l), v.forEach((g, x) => {
      g.dup = x + 1;
    });
  const a = (v) => v.dup > 1 ? `${v.name}#${v.dup}` : v.name;
  for (const v of r) {
    const g = v.scope == null ? [] : n[v.scope].chain;
    v.tpl = [...g.map((x) => x.name), a(v)].join("/");
  }
  const l = (v, g) => v == null ? "" : n[v].chain.map((x, h) => x.name === Oc ? x.name : `${x.name}[${g[h]}]`).join("/") + "/", o = (t.steps || []).map(([v, g, x, h, p, _], w) => {
    const E = r[v], C = l(E.scope, g);
    return {
      i: w,
      site: v,
      siteKey: E.key,
      f: E.f,
      l: E.l,
      name: E.name,
      tpl: E.tpl,
      chain: g,
      k: x,
      t0: h,
      dt: p,
      s: Lr[_] ?? "ran",
      path: C + a(E) + (x > 1 ? `~${x}` : ""),
      prefix: C
    };
  }), c = (t.csites || []).map(([v, g, x, h, p], _) => ({ i: _, f: e[v], l: g, name: x, code: h, unit: p, key: Rr(e[v], g) })), u = (t.checks || []).map(([v, g, x, h, p, _], w) => {
    const E = c[v], C = o[g];
    return {
      i: w,
      csite: v,
      siteKey: E.key,
      step: g,
      name: E.name,
      code: E.code,
      unit: E.unit,
      v: x,
      op: h,
      lim: p ?? void 0,
      ok: !!_,
      path: `${C ? C.path : Lc}:${E.name}`
    };
  }), d = (t.vals || []).map(([v, g, x]) => {
    var h;
    return { step: v, path: (h = o[v]) == null ? void 0 : h.path, k: g, v: x };
  }), f = (t.shows || []).map(([v, g, x, h, p]) => {
    var _;
    return { step: v, path: (_ = o[v]) == null ? void 0 : _.path, k: g, t: x, w: h, h: p };
  }), m = (t.iters || []).map(([v, g, x, h]) => ({
    scope: v,
    tpl: n[v].tpl,
    chain: g,
    label: x ?? null,
    s: Lr[h] ?? "ran",
    prefix: l(v, g)
  })), y = t.verdict;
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
    sites: r,
    csites: c,
    steps: o,
    checks: u,
    vals: d,
    shows: f,
    iters: m,
    verdict: y ? {
      code: y.code,
      msg: y.msg,
      src: y.src,
      step: y.step ?? null,
      check: y.check ?? null,
      path: y.step != null && o[y.step] ? o[y.step].path : null
    } : null,
    trunc: t.trunc ?? null,
    crashed: t.crashed === 1
  };
}
const va = "xi.steps";
function Dc(t) {
  if (typeof t == "string")
    try {
      const e = JSON.parse(t);
      return e && e.schema === "xi.trace/1" ? Pc(e) : !e || e.v !== 1 || !Array.isArray(e.steps) ? void 0 : e;
    } catch {
      return;
    }
}
function Pc(t) {
  const e = Rc(t), n = [...e.steps].sort((r, i) => r.t0 - i.t0 || r.i - i.i).map((r) => {
    const i = { p: r.path, f: r.f, l: r.l, s: r.s === "ng" || r.s === "error" ? "ng" : "ok" };
    return r.s === "error" && (i.x = 1), i;
  }), s = { v: 1, run: e.run, steps: n };
  return e.crashed && (s.x = 1), e.trunc && (s.trunc = 1), s;
}
function Bc(t) {
  return Dc(t && t.trace);
}
const zc = [88, 69, 88, 49];
function Fc(t, e = va) {
  let n;
  if (t instanceof Uint8Array) n = t;
  else if (t instanceof ArrayBuffer) n = new Uint8Array(t);
  else if (t && ArrayBuffer.isView(t)) n = new Uint8Array(t.buffer, t.byteOffset, t.byteLength);
  else return;
  if (n.length < 8) return;
  for (let r = 0; r < 4; r++) if (n[r] !== zc[r]) return;
  if (!Wc(n.subarray(0, 512), e)) return;
  let s;
  try {
    s = ma(n);
  } catch {
    return;
  }
  if (!(!s || s.channel !== e))
    return Bc(s.values);
}
function Wc(t, e) {
  const n = e.length;
  e: for (let s = 0; s + n <= t.length; s++) {
    for (let r = 0; r < n; r++) if (t[s + r] !== e.charCodeAt(r)) continue e;
    return !0;
  }
  return !1;
}
const ga = (t) => String(t || "").replace(/\\/g, "/").toLowerCase(), ba = (t) => {
  const e = String(t || "").replace(/\\/g, "/");
  return e.slice(e.lastIndexOf("/") + 1);
}, Hc = (t, e) => `${ga(t)}:${e | 0}`;
function Hs(t) {
  return t && t.x === 1 ? t.steps.find((e) => e.x === 1) : void 0;
}
class Uc {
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
    const n = ga(e);
    return this.files.has(n) || this.files.set(n, this.files.size), this.files.get(n);
  }
  _site(e, n, s, r = !1) {
    const i = String(e ?? ""), a = s | 0, l = Hc(n, a);
    let o = this.paths.get(i);
    if (!o) {
      if (!r && !this.learn) return;
      o = { path: i, file: String(n || ""), line: a, fileIdx: this._fileIdx(n), seeded: r, sites: /* @__PURE__ */ new Set([l]) }, this.paths.set(i, o), this.version++;
      return;
    }
    if (!r && o.seeded || o.sites.has(l)) return;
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
    const n = Number(e.run), s = e.x === 1;
    if (s && (!this.crash || n > Number(this.crash.run)) && (this.crash = e, this.crashDismissed = !1), this.shown && n < Number(this.shown.run)) return "old";
    for (const r of e.steps) this._site(r.p, r.f, r.l);
    return this.shown = e, s ? "crash" : "run";
  }
  /** Hide the "last crash" banner until the next crash. */
  dismissCrash() {
    this.crashDismissed = !0;
  }
  /** The step an exception escaped from in the latest crashed run (or undefined). */
  crashStep() {
    return Hs(this.crash);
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
    const e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Set(), s = this.shown;
    if (s) for (const r of s.steps) {
      const i = String(r.p ?? "");
      r.s === "ng" ? e.set(i, "ng") : e.has(i) || e.set(i, "ok"), s.x === 1 && r.x === 1 && n.add(i);
    }
    return [...this.paths.values()].sort((r, i) => r.fileIdx - i.fileIdx || r.line - i.line).map((r) => ({
      key: r.path,
      path: r.path,
      name: r.path,
      file: r.file,
      base: ba(r.file),
      line: r.line,
      sites: r.sites.size,
      status: e.get(r.path) || "none",
      threw: n.has(r.path)
    }));
  }
}
const Vc = "zh-TW";
function ms(t) {
  return /^zh\b/i.test(String(t || "").trim()) ? "zh-TW" : "en";
}
const jc = {
  // ---- status words (one per node status, shared by every view) ----
  "status.ok": "OK",
  "status.ng": "NG",
  "status.ran": "已執行",
  "status.error": "錯誤",
  "status.notrun": "本次未執行",
  "status.none": "此輪無",
  "status.unknown": "未知",
  "status.stale": "掃描過期",
  "status.idle": "尚無執行",
  "status.future": "尚未到達",
  "rule.holds": "成立",
  "rule.fails": "不成立",
  "sep.comma": "，",
  "sep.list": "、",
  "sep.clause": "；",
  // ---- why a step has no entry (model) ----
  "why.stale": "掃描已過期：程式在上次編譯後改過",
  "why.crashed": "執行中止：之後的步驟沒有紀錄",
  "why.summary": "摘要紀錄：只含 NG / 錯誤步驟",
  "why.trunc": "執行紀錄被截斷",
  // ---- verdict (model) ----
  "verdict.idle": "尚無執行紀錄",
  "verdict.crashed": "執行中止（例外）",
  "verdict.crashedMsg": "腳本丟出例外；這次沒有判定",
  "verdict.none": "無判定",
  "verdict.amber": "check 失敗但判定 OK",
  "verdict.ok": "OK",
  "verdict.ng": "NG {code}",
  // ---- panel: shell (static HTML) ----
  "panel.title": "步驟地圖",
  "shell.bar": "步驟地圖工具列",
  "shell.map": "程式地圖",
  "shell.zoom": "縮放",
  "shell.zoomOut": "縮小",
  "shell.zoomOutTip": "縮小（-）",
  "shell.zoomIn": "放大",
  "shell.zoomInTip": "放大（+）",
  "shell.fit": "適合",
  "shell.fitTip": "符合視窗（0）",
  "shell.replay": "執行重播",
  "shell.replayLabel": "重播",
  "shell.play": "播放 / 暫停（空白鍵）",
  "shell.prev": "上一步",
  "shell.prevTip": "上一步（←）",
  "shell.next": "下一步",
  "shell.nextTip": "下一步（→）",
  "shell.iterPrev": "⇤ 輪",
  "shell.iterPrevTip": "上一輪的開頭（Ctrl+←）",
  "shell.iterNext": "輪 ⇥",
  "shell.iterNextTip": "下一輪的開頭（Ctrl+→）",
  "shell.samePrev": "◁ 同步驟",
  "shell.samePrevTip": "同一步驟的上一輪（Shift+←）",
  "shell.sameNext": "同步驟 ▷",
  "shell.sameNextTip": "同一步驟的下一輪（Shift+→）",
  "shell.ngPrevTip": "上一個 NG（Shift+N）",
  "shell.ngNextTip": "下一個 NG（N）",
  "shell.wmodeTip": "時間條寬度：依耗時或等寬",
  "shell.exit": "結束重播",
  "shell.exitTip": "結束重播（Esc）",
  "shell.track": "重播位置",
  "shell.split": "調整細節區高度",
  "shell.splitTip": "拖動調整細節區高度",
  "shell.details": "步驟細節",
  "shell.close": "關閉",
  // ---- panel: toolbar ----
  "bar.run": "run #{run}",
  "bar.src": " (src: {src})",
  "conn.live": "● LIVE",
  "conn.liveTip": "訂閱 xi.steps 中",
  "conn.nosink": "未訂閱",
  "conn.nosinkTip": "沒有 expose 實例回應",
  "conn.stale": "離線 · 保留上次結果",
  "conn.staleTip": "後端已斷線；圖上是斷線前的最後一次執行",
  "conn.idle": "未連線",
  "conn.idleTip": "等待後端連線",
  "bar.recTip": "紀錄的執行",
  "bar.route": "執行路徑",
  "bar.follow": "跟隨 NG",
  "bar.followTip": "即時執行 NG 時，自動跳到失敗的步驟與輪次（點地圖、按鍵或移動編輯器游標後暫停 {s} 秒；重播時不跳）",
  "bar.followPaused": "已暫停跟隨",
  "bar.followPausedTip": "你剛操作過，{s} 秒內不自動跳到 NG",
  "bar.routeTip": "顯示執行順序（不是資料線）",
  "bar.auto": "依程式排版",
  "bar.autoTip": "依程式結構重新排版（版面檔在下一次存檔時更新）",
  "bar.details": "細節",
  "bar.detailsTip": "顯示 / 隱藏細節區",
  "bar.data": "資料",
  "bar.dataTip": "除錯：scan + trace + 版面 JSON",
  "bar.focus": "焦點",
  "bar.iterAria": "{scope} 輪次",
  "bar.iterAll": "所有輪次",
  // ---- panel: banners ----
  "banner.held": "新的執行結果 #{run}",
  "banner.heldWhy": "— 重播中保留目前的執行；結束重播（Esc）以查看",
  "banner.heldBtn": "查看新結果",
  "banner.crashed": "執行中止",
  "banner.crashedAt": "{path} 丟出例外；之後的步驟狀態未知",
  "banner.crashedScript": "腳本丟出例外",
  "banner.stale": "掃描已過期",
  "banner.staleWhy": "程式在上次編譯後改過：沒有紀錄的步驟標成「掃描過期」，重新編譯並執行以更新",
  "banner.moved": "掃描與執行紀錄的行號不同（{n} 步）",
  "banner.movedWhy": "數值仍依名稱顯示；重新執行以更新",
  "banner.trunc": "執行紀錄被截斷",
  "banner.truncWhy": "丟棄：步驟 {steps}、檢查 {checks}、數值 {vals}。關鍵步驟（NG、錯誤、判定）都保留；沒有紀錄的步驟標成「未知」",
  "banner.summary": "摘要紀錄",
  "banner.summaryWhy": "只含判定、NG 與錯誤步驟；其他步驟標成「未知」",
  "banner.unknown": "執行紀錄中有掃描不到的步驟（{n}）",
  "banner.unknownWhy": "{list} — 只顯示在時間條",
  "banner.amberWhy": "腳本寫了 OK（{msg}），但有 xi::check 沒過；判定以腳本為準",
  "banner.noMarkers": "沒有 XI_STEP 標記",
  "banner.noMarkersWhy": '這裡列出腳本用到的 xi::use 實例（不連線）；在腳本中加上 XI_STEP("名稱") 標出步驟就會改成步驟地圖',
  "banner.warnings": "掃描警告 {n}",
  "banner.warningsMore": "…（見「問題」面板）",
  // ---- panel: empty map / overview ----
  "empty.noScript": "沒有開啟的腳本",
  "empty.noScriptHtml": "開啟 xInsp2 專案後，這裡會顯示腳本中每個 <code>XI_STEP</code> 的節點。",
  "empty.noMarkers": "這個腳本沒有步驟標記",
  "empty.noMarkersHtml": '在腳本中加上 <code>XI_STEP("名稱")</code> 標出步驟，用 <code>xi::each("slot", rois)</code> 標出迴圈；存檔後這裡會出現節點。',
  "ov.count": " · {n} 處",
  "ov.tip": "按一下開啟實例介面，Alt+按一下跳到程式碼",
  // ---- panel: nodes, frames, route ----
  "node.moreRows": "+{n} 列",
  "node.aria": "{name}，{status}{extra}，第 {line} 行",
  "node.auto": " · 自動擺放（拖動後存入版面檔）",
  "node.why.stale": "程式已改",
  "node.why.crashed": "執行中止",
  "node.why.summary": "摘要紀錄",
  "node.why.trunc": "紀錄截斷",
  "node.gridMore": "+{n} 列 · 細節區有完整清單",
  "frame.under": "{parent} 之下",
  "frame.dragTip": "拖動可移動整個範圍",
  "route.next": "↻ 下一個 {scope}",
  "route.backN": " · 回頭 {n} 次",
  // ---- panel: replay bar ----
  "replay.groupTip": "{prefix} · {n} 步 · {status} · 點一下放大",
  "replay.only": "只看 {prefix}",
  "replay.all": "全部",
  "replay.idle": "未重播",
  "replay.hint": "{n} 步 · 點時間條或按 → 開始重播",
  "replay.wTime": "寬度：時間",
  "replay.wEqual": "寬度：等寬",
  // ---- panel: details ----
  "det.counts": "{steps} 個步驟 · {scopes} 個範圍",
  "det.ranCount": " · 本次執行 {n} 步",
  "det.verdict": "判定",
  "det.warnings": "掃描警告",
  "det.orphans": "版面檔中找不到的步驟（改名或刪除？位置保留在檔案裡）",
  "det.help": "點一個節點、程式行或時間條看細節。Tab 可逐一走過節點；← → 重播；Alt+方向鍵移動節點。",
  "det.start": "開始 {t}",
  "det.reveal": "在編輯器開啟",
  "det.values": "數值（{at}）",
  "det.thisRun": "本次",
  "det.nothing": "沒有",
  "det.checks": "檢查",
  "det.thName": "名稱",
  "det.thValue": "數值",
  "det.thRule": "規則",
  "det.thResult": "結果",
  "det.thCode": "code",
  "det.whyNone": "為什麼沒有數值",
  "det.notrunWhy": "這次執行沒有走到這個步驟（分支沒進去）",
  "det.iters": "所有輪次（{n}）· 點一列切換焦點",
  "det.thIter": "輪次",
  "det.thTime": "耗時",
  "det.thStatus": "狀態",
  "det.thVal": "值",
  "det.dataTitle": "scan + trace + 版面",
  // ---- extension host: messages, connection notes ----
  "host.layoutWriteFailed": "步驟地圖：無法寫入版面檔：{err}",
  "host.recordedLater": "步驟地圖：紀錄的執行與重新執行會隨產品路徑（P3）提供。",
  "host.noSink": "沒有「{sink}」實例回應（{err}）。",
  "host.subscribeFailed": "訂閱失敗：{err}",
  // ---- editor: CodeLens + tooltips ----
  "lens.ok": "OK",
  "lens.ng": "NG",
  "lens.ran": "已執行",
  "lens.error": "例外",
  "lens.idle": "◌ 步驟 · 尚無執行結果",
  "lens.notrun": "○ 本次未執行",
  "lens.unknownCrashed": "? 未知 · 執行在例外處中斷",
  "lens.unknownTrunc": "? 未知 · 追蹤已截斷",
  "lens.stale": "~ 程式已修改 · 重新編譯後更新",
  "lens.noneFuture": "◌ 重播：此輪無",
  "lens.none": "– 此輪無",
  "lens.where": "（{where}）",
  "lens.future": "◌ 重播：尚未執行到此",
  "lens.ngFailed": "NG（{check}）",
  "lens.staleTail": " · ~ 已修改",
  "lens.stepTip": "步驟 {path}（L{line}–{end}）— 點擊在步驟圖中選取",
  "lens.scopeTip": "迴圈 {tpl}（L{line}–{end}）— 點擊在步驟圖中顯示",
  "lens.under": "（{where} 之下）",
  "lens.underGap": "",
  "lens.ngCount": "NG：{n}",
  "lens.errCount": "例外：{n}",
  // ---- scan warnings (Problems panel + panel banner) ----
  "scan.ifBraces": "#if 的各分支大括號數不同；掃描只依第一個分支",
  "scan.extraBrace": "多出的 }",
  "scan.unclosedBrace": "這個 { 沒有對應的 }",
  "scan.macro": "巨集 {name} 產生的步驟標記掃描不到，地圖上不會有這個節點",
  "scan.noPrefix": "請寫成 xi::{fn}(…)；不加 xi:: 的呼叫掃描不到",
  "scan.prefixLiteral": '{what} 名稱不能用 {prefix}"…"（C++20 的 {kind} 字串不能編譯），請用一般 "…"',
  "scan.wide": "寬字元",
  "scan.notLiteral": "{what} 的名稱必須是字串常值",
  "scan.eachParallelForm": "xi::each_parallel 的第三個參數要直接寫 lambda（[…](…) { … }）；這裡不會產生範圍",
  "scan.eachForm": 'xi::each 只能寫成 for (… : xi::each("名稱", …)) { … }；這裡不會產生範圍',
  "scan.checkNoCode": "xi::check 沒有 .code（NG 代碼預設為 1）",
  "scan.markerInLoop": "步驟「{name}」在一般迴圈裡：同一輪會重複執行（路徑加 ~k）。要分輪請用 xi::each",
  "scan.itemBeforeStep": "第一個步驟之前的 xi::{kind}（歸到 <root>）",
  "scan.nameScope": "範圍「{name}」{problem}",
  "scan.nameStep": "步驟「{name}」{problem}",
  "scan.nameCheck": "檢查「{name}」{problem}",
  "scan.name.empty": "名稱是空的",
  "scan.name.reserved": "名稱含保留字元（{chars}）",
  "scan.name.spaces": "名稱前後有空白",
  "scan.name.nfc": "名稱不是 NFC 正規化",
  "scan.dupScope": "同一層有兩個同名的範圍「{name}」（{at}），執行時路徑會相同",
  "scan.sameLine": "「{a}」和「{b}」在同一行：執行紀錄以「檔案:行」對應步驟，請分成兩行",
  "scan.dupName": "同一範圍內步驟名稱重複「{name}」→ {name}#{n}",
  "scan.noTraceRun": "有步驟標記但沒有 XI_TRACE_RUN()：不會產生執行紀錄，也不會自動判定",
  // ---- web / HMI: <xi-step-map> and the `steps` card ----
  "hmi.card": "步驟",
  "card.measure": "量測項目",
  "card.value": "數值",
  "card.limits": "規格範圍",
  "card.status": "狀態",
  "card.empty": "無資料",
  "card.error": "無法顯示影像",
  "hmi.ok": "OK",
  "hmi.ng": "NG",
  "hmi.none": "本次未執行",
  "hmi.threw": "，丟出例外",
  "hmi.noRun": "尚無執行",
  "hmi.run": "執行 #{run} · 已執行 {n} 步 · ",
  "hmi.threwIn": "在「{step}」丟出例外",
  "hmi.threwBefore": "在第一個步驟前丟出例外",
  "hmi.ngCount": "{n} 個 NG",
  "hmi.allOk": "全部 OK",
  "hmi.pill.staleWaiting": "過期 · 等待執行",
  "hmi.pill.downStale": "已斷線 · 過期",
  "hmi.pill.down": "已斷線",
  "hmi.pill.live": "即時",
  "hmi.pill.waiting": "等待執行",
  "hmi.pill.fed": "外部餵入",
  "hmi.pill.connecting": "連線中",
  "hmi.pill.noSource": "沒有資料來源",
  "hmi.refused": "「{sink}」拒絕訂閱",
  "hmi.noSink": "沒有「{sink}」實例回應（{err}）— 請加入名為「{sink}」的 expose 實例",
  "hmi.trunc": "執行紀錄被截斷（位置太多）",
  "hmi.crash": "上次中止：執行 #{run} {where}。",
  "hmi.crashIn": "在步驟「{step}」（{file}:{line}）丟出例外",
  "hmi.empty": '還沒有步驟。收到 <code>{sink}</code> 實例的第一筆 <code>{channel}</code> 紀錄後就會出現 — 腳本需要 <code>XI_STEP_RUN()</code> 和 <code>XI_STEP("…")</code> 標記。'
}, Gc = {
  "status.ok": "OK",
  "status.ng": "NG",
  "status.ran": "Ran",
  "status.error": "Error",
  "status.notrun": "Not run",
  "status.none": "Not in iteration",
  "status.unknown": "Unknown",
  "status.stale": "Outdated",
  "status.idle": "No run yet",
  "status.future": "Not reached",
  "rule.holds": "holds",
  "rule.fails": "fails",
  "sep.comma": ", ",
  "sep.list": ", ",
  "sep.clause": "; ",
  "why.stale": "Scan outdated: the code changed since the last compile",
  "why.crashed": "Run aborted: later steps were not recorded",
  "why.summary": "Summary trace: NG and error steps only",
  "why.trunc": "Trace truncated",
  "verdict.idle": "No run yet",
  "verdict.crashed": "Aborted (exception)",
  "verdict.crashedMsg": "The script threw; no verdict for this run",
  "verdict.none": "No verdict",
  "verdict.amber": "OK despite failed check",
  "verdict.ok": "OK",
  "verdict.ng": "NG {code}",
  "panel.title": "Step Map",
  "shell.bar": "Step map toolbar",
  "shell.map": "Code map",
  "shell.zoom": "Zoom",
  "shell.zoomOut": "Zoom out",
  "shell.zoomOutTip": "Zoom out (-)",
  "shell.zoomIn": "Zoom in",
  "shell.zoomInTip": "Zoom in (+)",
  "shell.fit": "Fit",
  "shell.fitTip": "Fit to window (0)",
  "shell.replay": "Run replay",
  "shell.replayLabel": "Replay",
  "shell.play": "Play / pause (Space)",
  "shell.prev": "Previous step",
  "shell.prevTip": "Previous step (←)",
  "shell.next": "Next step",
  "shell.nextTip": "Next step (→)",
  "shell.iterPrev": "⇤ Iter",
  "shell.iterPrevTip": "Start of previous iteration (Ctrl+←)",
  "shell.iterNext": "Iter ⇥",
  "shell.iterNextTip": "Start of next iteration (Ctrl+→)",
  "shell.samePrev": "◁ Same",
  "shell.samePrevTip": "Same step, previous iteration (Shift+←)",
  "shell.sameNext": "Same ▷",
  "shell.sameNextTip": "Same step, next iteration (Shift+→)",
  "shell.ngPrevTip": "Previous NG (Shift+N)",
  "shell.ngNextTip": "Next NG (N)",
  "shell.wmodeTip": "Time bar width: by duration or equal",
  "shell.exit": "Exit",
  "shell.exitTip": "Exit replay (Esc)",
  "shell.track": "Replay position",
  "shell.split": "Resize details",
  "shell.splitTip": "Drag to resize details",
  "shell.details": "Step details",
  "shell.close": "Close",
  "bar.run": "run #{run}",
  "bar.src": " (src: {src})",
  "conn.live": "● LIVE",
  "conn.liveTip": "Subscribed to xi.steps",
  "conn.nosink": "Not subscribed",
  "conn.nosinkTip": "No expose instance answered",
  "conn.stale": "Offline · last result",
  "conn.staleTip": "Backend disconnected; the map shows the last run before that",
  "conn.idle": "Not connected",
  "conn.idleTip": "Waiting for the backend",
  "bar.recTip": "Recorded run",
  "bar.route": "Route",
  "bar.follow": "Follow NG",
  "bar.followTip": "On a live NG run, jump to the failing step and iteration (pauses {s} s after you click the map, use its keys or move the editor cursor; never during replay)",
  "bar.followPaused": "Follow paused",
  "bar.followPausedTip": "You just interacted: no jump to an NG for {s} s",
  "bar.routeTip": "Show execution order (not data flow)",
  "bar.auto": "Auto Layout",
  "bar.autoTip": "Lay out from the code structure (the layout file updates on the next save)",
  "bar.details": "Details",
  "bar.detailsTip": "Show / hide details",
  "bar.data": "Data",
  "bar.dataTip": "Debug: scan + trace + layout JSON",
  "bar.focus": "Focus",
  "bar.iterAria": "{scope} iteration",
  "bar.iterAll": "All iterations",
  "banner.held": "New run #{run}",
  "banner.heldWhy": "— replay keeps the current run; exit replay (Esc) to see it",
  "banner.heldBtn": "Show New Run",
  "banner.crashed": "Run aborted",
  "banner.crashedAt": "{path} threw; later steps are unknown",
  "banner.crashedScript": "The script threw",
  "banner.stale": "Scan outdated",
  "banner.staleWhy": "The code changed since the last compile: steps without a record show “Outdated”. Recompile and run to update.",
  "banner.moved": "Line numbers differ from the trace ({n} steps)",
  "banner.movedWhy": "Values still match by name; run again to update",
  "banner.trunc": "Trace truncated",
  "banner.truncWhy": "Dropped {steps} steps, {checks} checks, {vals} values. Key steps (NG, error, verdict) are kept; steps without a record show “Unknown”.",
  "banner.summary": "Summary trace",
  "banner.summaryWhy": "Verdict, NG and error steps only; other steps show “Unknown”.",
  "banner.unknown": "Trace has steps the scan cannot find ({n})",
  "banner.unknownWhy": "{list} — shown in the time bar only",
  "banner.amberWhy": "The script wrote OK ({msg}) but an xi::check failed; the script's verdict stands",
  "banner.noMarkers": "No XI_STEP markers",
  "banner.noMarkersWhy": 'Showing the xi::use instances the script uses (unconnected). Add XI_STEP("name") markers to get a step map.',
  "banner.warnings": "{n} scan warnings",
  "banner.warningsMore": "… (see Problems)",
  "empty.noScript": "No script open",
  "empty.noScriptHtml": "Open an xInsp2 project to see a node for every <code>XI_STEP</code> in its script.",
  "empty.noMarkers": "This script has no step markers",
  "empty.noMarkersHtml": 'Mark steps with <code>XI_STEP("name")</code> and loops with <code>xi::each("slot", rois)</code>; nodes appear when you save.',
  "ov.count": " · {n} uses",
  "ov.tip": "Click to open the instance UI, Alt+click to go to the code",
  "node.moreRows": "+{n} rows",
  "node.aria": "{name}, {status}{extra}, line {line}",
  "node.auto": " · auto-placed (drag to save it in the layout file)",
  "node.why.stale": "code changed",
  "node.why.crashed": "aborted",
  "node.why.summary": "summary",
  "node.why.trunc": "truncated",
  "node.gridMore": "+{n} rows · full list in Details",
  "frame.under": "under {parent}",
  "frame.dragTip": "Drag to move the whole scope",
  "route.next": "↻ next {scope}",
  "route.backN": " · loops back {n}×",
  "replay.groupTip": "{prefix} · {n} steps · {status} · click to zoom in",
  "replay.only": "Only {prefix}",
  "replay.all": "All",
  "replay.idle": "Not replaying",
  "replay.hint": "{n} steps · press → to replay",
  "replay.wTime": "Width: time",
  "replay.wEqual": "Width: equal",
  "det.counts": "{steps} steps · {scopes} scopes",
  "det.ranCount": " · {n} ran this run",
  "det.verdict": "Verdict",
  "det.warnings": "Scan warnings",
  "det.orphans": "In the layout file but not in the code (renamed or deleted? positions are kept)",
  "det.help": "Click a node, a code line or the time bar for details. Tab walks the nodes; ← → replay; Alt+arrows move a node.",
  "det.start": "start {t}",
  "det.reveal": "Open in Editor",
  "det.values": "Values ({at})",
  "det.thisRun": "this run",
  "det.nothing": "None",
  "det.checks": "Checks",
  "det.thName": "Name",
  "det.thValue": "Value",
  "det.thRule": "Rule",
  "det.thResult": "Result",
  "det.thCode": "Code",
  "det.whyNone": "Why no values",
  "det.notrunWhy": "this run did not reach the step (branch not taken)",
  "det.iters": "All iterations ({n}) · click a row to focus it",
  "det.thIter": "Iteration",
  "det.thTime": "Time",
  "det.thStatus": "Status",
  "det.thVal": "Value",
  "det.dataTitle": "scan + trace + layout",
  "host.layoutWriteFailed": "Step map: could not write the layout file: {err}",
  "host.recordedLater": "Step map: recorded runs and re-run come with the product path (P3).",
  "host.noSink": "No “{sink}” instance answered ({err}).",
  "host.subscribeFailed": "Subscribe failed: {err}",
  "lens.ok": "OK",
  "lens.ng": "NG",
  "lens.ran": "ran",
  "lens.error": "exception",
  "lens.idle": "◌ Step · no run yet",
  "lens.notrun": "○ Not run",
  "lens.unknownCrashed": "? Unknown · run stopped at an exception",
  "lens.unknownTrunc": "? Unknown · trace truncated",
  "lens.stale": "~ Code changed · recompile to update",
  "lens.noneFuture": "◌ Replay: not in this iteration",
  "lens.none": "– Not in this iteration",
  "lens.where": " ({where})",
  "lens.future": "◌ Replay: not reached yet",
  "lens.ngFailed": "NG ({check})",
  "lens.staleTail": " · ~ changed",
  "lens.stepTip": "Step {path} (L{line}–{end}) — click to select it in the step map",
  "lens.scopeTip": "Loop {tpl} (L{line}–{end}) — click to show it in the step map",
  "lens.under": " (under {where})",
  "lens.underGap": " ",
  "lens.ngCount": "NG: {n}",
  "lens.errCount": "exceptions: {n}",
  "scan.ifBraces": "#if branches have different brace counts; the scan follows the first branch",
  "scan.extraBrace": "Unmatched }",
  "scan.unclosedBrace": "This { has no matching }",
  "scan.macro": "Step markers made by macro {name} cannot be scanned; it gets no node on the map",
  "scan.noPrefix": "Write xi::{fn}(…); calls without xi:: are not scanned",
  "scan.prefixLiteral": '{what} name cannot be a {prefix}"…" literal ({kind} strings do not compile in C++20); use a plain "…"',
  "scan.wide": "wide",
  "scan.notLiteral": "{what} name must be a string literal",
  "scan.eachParallelForm": "xi::each_parallel needs a lambda as its third argument ([…](…) { … }); no scope is created here",
  "scan.eachForm": 'xi::each must be written as for (… : xi::each("name", …)) { … }; no scope is created here',
  "scan.checkNoCode": "xi::check has no .code (the NG code defaults to 1)",
  "scan.markerInLoop": "Step “{name}” is in a plain loop: it repeats within one iteration (the path gets ~k). Use xi::each for iterations",
  "scan.itemBeforeStep": "xi::{kind} before the first step (goes to <root>)",
  "scan.nameScope": "Scope “{name}”: {problem}",
  "scan.nameStep": "Step “{name}”: {problem}",
  "scan.nameCheck": "Check “{name}”: {problem}",
  "scan.name.empty": "the name is empty",
  "scan.name.reserved": "the name has reserved characters ({chars})",
  "scan.name.spaces": "the name has leading or trailing spaces",
  "scan.name.nfc": "the name is not NFC-normalized",
  "scan.dupScope": "Two scopes named “{name}” at the same level ({at}); their run paths collide",
  "scan.sameLine": "“{a}” and “{b}” are on one line: the trace matches steps by file:line, so split them",
  "scan.dupName": "Duplicate step name “{name}” in this scope → {name}#{n}",
  "scan.noTraceRun": "Step markers without XI_TRACE_RUN(): no trace and no automatic verdict",
  "hmi.card": "Steps",
  "card.measure": "Measurement",
  "card.value": "Value",
  "card.limits": "Limits",
  "card.status": "Status",
  "card.empty": "No data",
  "card.error": "Frame unavailable",
  "hmi.ok": "ran ok",
  "hmi.ng": "NG",
  "hmi.none": "not run",
  "hmi.threw": ", threw",
  "hmi.noRun": "No run yet",
  "hmi.run": "Run {run} · {n} step(s) ran · ",
  "hmi.threwIn": "threw in “{step}”",
  "hmi.threwBefore": "threw before any step",
  "hmi.ngCount": "{n} NG",
  "hmi.allOk": "all ok",
  "hmi.pill.staleWaiting": "stale — waiting for a run",
  "hmi.pill.downStale": "disconnected — stale",
  "hmi.pill.down": "disconnected",
  "hmi.pill.live": "live",
  "hmi.pill.waiting": "waiting for a run",
  "hmi.pill.fed": "fed",
  "hmi.pill.connecting": "connecting",
  "hmi.pill.noSource": "no data source",
  "hmi.refused": "subscribe refused by “{sink}”",
  "hmi.noSink": "no “{sink}” instance answered ({err}) — add an expose instance named “{sink}”",
  "hmi.trunc": "trace truncated (too many sites)",
  "hmi.crash": "Last crash: run {run} {where}.",
  "hmi.crashIn": "threw in step “{step}” ({file}:{line})",
  "hmi.empty": 'No steps yet. They appear with the first <code>{channel}</code> trace from the <code>{sink}</code> instance — the script needs <code>XI_STEP_RUN()</code> + <code>XI_STEP("…")</code> markers.'
}, Dr = { "zh-TW": jc, en: Gc }, Xc = (t) => t === "zh-TW" || t === "en" ? t : ms(t), qc = (t) => t && typeof t == "object" && typeof t.key == "string";
function Rn(t, e, n) {
  const s = Xc(t), r = Dr[s][e] ?? Dr[Vc][e];
  return r == null ? e : n ? r.replace(/\{(\w+)\}/g, (i, a) => {
    if (!(a in n)) return i;
    const l = n[a];
    return qc(l) ? Rn(s, l.key, l.args) : String(l ?? "");
  }) : r;
}
const Pr = /* @__PURE__ */ new WeakMap(), Us = (t) => {
  const e = t && t.ws;
  if (!e) return "";
  let n = Pr.get(e);
  return n || (n = "web-" + Math.random().toString(36).slice(2), Pr.set(e, n)), n;
};
let Yc = 0;
const Kc = () => Math.random().toString(36).slice(2, 10), Jc = `
  :host { display:block; box-sizing:border-box; height:100%; overflow:auto;
          --xi-none:#8b949e;
          background:var(--xi-bg,#1e1e1e); color:var(--xi-fg,#ddd);
          font:13px/1.4 system-ui,sans-serif; }
  .wrap { padding:8px 10px; }
  .bar { display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:8px; }
  .run { font-weight:600; }
  .pill { font-size:11px; padding:1px 7px; border-radius:9px; border:1px solid currentColor; opacity:.85; }
  .pill.live { color:var(--xi-ok,#3ad17a); } .pill.waiting { color:var(--xi-accent,#9ad); }
  .pill.stale, .pill.down { color:var(--xi-warn,#ffb454); }
  .note { font-size:12px; color:var(--xi-muted,#999); }
  .crash { display:none; margin:0 0 8px; padding:4px 8px; font-size:12px;
           border-left:3px solid var(--xi-ng,#ff5b5b); background:#ff5b5b1a; }
  .crash.on { display:block; }
  section + section { margin-top:10px; }
  .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(150px,1fr)); gap:8px; }
  .node { all:unset; box-sizing:border-box; cursor:pointer; display:grid;
          grid-template-columns:16px 1fr; column-gap:6px; align-items:center; min-width:0;
          padding:7px 10px; border-radius:6px; border:1px solid #444; border-left-width:4px;
          background:var(--xi-panel,#262626); }
  .node:hover, .node:focus-visible { outline:1px solid #6aa0ff; }
  .ic { font-weight:700; text-align:center; }
  .nm { font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .loc { grid-column:2; font-size:11px; color:var(--xi-muted,#999); font-family:ui-monospace,Consolas,monospace;
         overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .node.ok   { border-left-color:var(--xi-ok,#3ad17a); }   .node.ok .ic   { color:var(--xi-ok,#3ad17a); }
  .node.ng   { border-left-color:var(--xi-ng,#ff5b5b); background:var(--xi-ng-bg,#3a2222); } .node.ng .ic { color:var(--xi-ng,#ff5b5b); }
  .node.none { border-left-color:var(--xi-none); opacity:.6; } .node.none .ic { color:var(--xi-none); }
  .node.threw .nm::after { content:" ⚠"; color:var(--xi-ng,#ff5b5b); }
  .wrap.stale .node { opacity:.45; border-style:dashed; }
  .empty { color:var(--xi-muted,#999); font-size:12px; padding:6px 0; }
  code { font-family:ui-monospace,Consolas,monospace; }
`, Zc = { ok: "✓", ng: "✕", none: "–" };
class Qc extends HTMLElement {
  static get observedAttributes() {
    return ["lang"];
  }
  attributeChangedCallback(e, n, s) {
    e === "lang" && n !== s && (this._builtVersion = -1, this._schedule());
  }
  /** The UI language: the `lang` attribute, else navigator.language (zh-* → zh-TW, else en). */
  get locale() {
    return ms(this.getAttribute("lang") || globalThis.navigator && globalThis.navigator.language || "en");
  }
  _t(e, n) {
    return Rn(this.locale, e, n);
  }
  constructor() {
    super(), this._model = new Uc(), this._offs = [], this._client = null, this._owner = "xi-step-map#" + ++Yc + "-" + Kc(), this._subscribedOn = null, this._conn = "none", this._stale = !1, this._note = null, this._builtVersion = -1, this._btns = /* @__PURE__ */ new Map(), this._raf = 0;
    const e = this.attachShadow({ mode: "open" });
    e.innerHTML = `<style>${Jc}</style><div class="wrap">
      <div class="bar"><span class="run"></span><span class="pill"></span><span class="note"></span></div>
      <div class="crash"></div><div class="body"></div></div>`, this._wrap = e.querySelector(".wrap"), this._runEl = e.querySelector(".run"), this._pill = e.querySelector(".pill"), this._noteEl = e.querySelector(".note"), this._crashEl = e.querySelector(".crash"), this._body = e.querySelector(".body"), this._body.addEventListener("click", (n) => {
      const s = n.target.closest && n.target.closest(".node"), r = s && this._nodeByKey(s.dataset.key);
      r && this.dispatchEvent(new CustomEvent(
        "xi-step-select",
        { detail: { path: r.path, file: r.file, line: r.line }, bubbles: !0, composed: !0 }
      ));
    });
  }
  get sink() {
    return this.getAttribute("sink") || "expose";
  }
  get channel() {
    return this.getAttribute("channel") || va;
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
          session: Us(e)
        });
        if (e !== this._client) return;
        this._note = n && n.ok === !1 ? { key: "hmi.refused", args: { sink: this.sink } } : null;
      } catch (n) {
        if (e !== this._client) return;
        this._note = { key: "hmi.noSink", args: { sink: this.sink, err: n && n.message || n } };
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
      session: Us(e)
    })).catch(() => {
    }));
  }
  // ---- data ----------------------------------------------------------------
  /** A raw binary frame; returns true when it was an xi.steps trace. */
  feedFrame(e) {
    const n = Fc(e, this.channel);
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
    const e = this._model, n = e.shown, s = e.nodes();
    this._builtVersion !== e.version && this._build(s);
    for (const d of s) {
      const f = this._btns.get(d.key);
      if (!f) continue;
      f.className = `node ${d.status}` + (d.threw ? " threw" : ""), f.querySelector(".ic").textContent = Zc[d.status];
      const m = this._t(`hmi.${d.status}`) + (d.threw ? this._t("hmi.threw") : "");
      f.title = `${d.path} — ${m}
${d.file}:${d.line}`, f.setAttribute("aria-label", `${d.path}: ${m}`);
    }
    const r = n ? n.steps.filter((d) => d.s === "ng" && d.x !== 1).length : 0, i = Hs(n), a = (d, f) => this._t(d, f);
    this._runEl.textContent = n ? a("hmi.run", { run: n.run, n: n.steps.length }) + (n.x === 1 ? i ? a("hmi.threwIn", { step: i.p }) : a("hmi.threwBefore") : r ? a("hmi.ngCount", { n: r }) : a("hmi.allOk")) : a("hmi.noRun");
    const l = this._stale ? this._conn === "open" ? ["stale", "staleWaiting"] : ["down", "downStale"] : this._conn === "closed" ? ["down", "down"] : this._conn === "open" ? n ? ["live", "live"] : ["waiting", "waiting"] : n ? ["live", "fed"] : ["waiting", this._client ? "connecting" : "noSource"];
    this._pill.className = `pill ${l[0]}`, this._pill.textContent = a(`hmi.pill.${l[1]}`), this._wrap.classList.toggle("stale", this._stale);
    const o = this._note ? a(this._note.key, this._note.args) : "";
    this._noteEl.textContent = o + (n && n.trunc ? (o ? " · " : "") + a("hmi.trunc") : "");
    const c = e.bannerCrash(), u = Hs(c);
    this._crashEl.classList.toggle("on", !!c), this._crashEl.textContent = c ? a("hmi.crash", { run: c.run, where: u ? a("hmi.crashIn", { step: u.p, file: ba(u.f), line: u.l }) : a("hmi.threwBefore") }) : "";
  }
  _build(e) {
    this._builtVersion = this._model.version, this._btns.clear();
    const n = this.ownerDocument || document;
    if (this._body.replaceChildren(), !e.length) {
      const i = n.createElement("div");
      i.className = "empty", i.innerHTML = this._t("hmi.empty", { channel: Br(this.channel), sink: Br(this.sink) }), this._body.appendChild(i);
      return;
    }
    const s = n.createElement("section"), r = n.createElement("div");
    r.className = "grid";
    for (const i of e) {
      const a = n.createElement("button");
      a.type = "button", a.dataset.key = i.key, a.innerHTML = '<span class="ic"></span><span class="nm"></span><span class="loc"></span>', a.querySelector(".nm").textContent = i.name, a.querySelector(".loc").textContent = `${i.base}:${i.line}`, r.appendChild(a), this._btns.set(i.key, a);
    }
    s.appendChild(r), this._body.appendChild(s);
  }
}
const Br = (t) => String(t).replace(/[&<>"']/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[e]);
customElements.get("xi-step-map") || customElements.define("xi-step-map", Qc);
const eu = 4003, tu = /\d+\.\d+\.\d+/;
function zr(t, e) {
  const n = t && typeof t.code == "number" ? t.code : null, s = t && t.reason || "";
  return e && e.busy ? { busy: !0, code: n, reason: "single-client-busy" } : n === eu || /single-client-busy/i.test(s) ? { busy: !0, code: n, reason: s || "single-client-busy" } : { busy: !1, code: n, reason: s };
}
class rf {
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
    const s = Math.max(1, Number(n.attempts) || 1), r = Math.max(0, Number(n.delayMs) || 0), i = n.busy !== !1;
    return (async () => {
      let a;
      for (let l = 1; l <= s; l++)
        try {
          return await this._connectOnce(e);
        } catch (o) {
          if (a = o, !(o && o.beforeOpen && (i || !o.busy)) || l >= s) throw o;
          r > 0 && await new Promise((u) => setTimeout(u, r));
        }
      throw a;
    })();
  }
  // One connection attempt — the original single-shot connect. `connect()` wraps
  // this with the optional retry loop; everything else calls it directly.
  _connectOnce(e = {}) {
    return new Promise((n, s) => {
      let r, i = !1;
      try {
        r = new this._WS(this.url);
      } catch (c) {
        this._emit("close", { busy: !1, code: null, reason: c && c.message || "connect failed" }), s(c);
        return;
      }
      r.binaryType = "arraybuffer", this.ws = r;
      let a = null;
      typeof r.on == "function" && r.on("unexpected-response", (c, u) => {
        const d = u && u.headers && u.headers["x-xi-reason"];
        a = {
          statusCode: u && u.statusCode,
          reason: d,
          busy: u && u.statusCode === 503 && d === "single-client-busy"
        };
        try {
          typeof r.terminate == "function" ? r.terminate() : r.close();
        } catch {
        }
      }), r.onmessage = (c) => this._onMessage(c);
      let l = !1;
      const o = (c) => {
        if (l) return;
        l = !0;
        const u = zr(c, a);
        this._emit("close", u);
        const d = new Error(u.busy ? "single-client-busy: another client owns the backend" : "connection failed before open");
        d.busy = u.busy, d.reason = u.reason, d.code = u.code, d.beforeOpen = !0, s(d);
      };
      r.onerror = () => {
        for (const { reject: c } of this._pending.values()) c(new Error("socket error"));
        this._pending.clear(), i || o(null);
      }, r.onclose = (c) => {
        for (const { reject: u } of this._pending.values()) u(new Error("socket closed"));
        if (this._pending.clear(), !i) {
          o(c);
          return;
        }
        this._emit("close", zr(c, a));
      }, r.onopen = async () => {
        i = !0, this._emit("open", { url: this.url });
        try {
          if (e.checkVersion) {
            const c = await this.cmd("version"), u = c && c.version, d = e.checkVersion === !0 ? tu : e.checkVersion;
            if (!(typeof d == "function" ? d(c) : d instanceof RegExp ? d.test(u) : u === d)) {
              s(new Error(`backend version mismatch: got ${u}`)), r.close();
              return;
            }
          }
          n(this);
        } catch (c) {
          s(c);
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
    let s;
    try {
      s = JSON.parse(typeof n == "string" ? n : n.toString());
    } catch {
      return;
    }
    if (s.type === "rsp") {
      const r = this._pending.get(s.id);
      r && (this._pending.delete(s.id), s.ok ? r.resolve(this._parseData(s.data)) : r.reject(new Error(s.error || "command failed")));
      return;
    }
    this._listeners[s.type] && this._emit(s.type, s);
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
    const s = ++this._id;
    return new Promise((r, i) => {
      this._pending.set(s, { resolve: r, reject: i });
      const a = { type: "cmd", id: s, name: e };
      n !== void 0 && (a.args = n);
      try {
        this.ws.send(JSON.stringify(a));
      } catch (l) {
        this._pending.delete(s), i(l);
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
  prepareInstance(e, n, s) {
    const r = { name: e, def: n };
    return s !== void 0 && (r.folder = s), this.cmd("prepare_instance", r);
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
    const s = this._listeners[e];
    if (!s) throw new Error(`unknown event type: ${e}`);
    return s.add(n), () => s.delete(n);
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
    for (const s of this._listeners[e])
      try {
        s(n);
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
    const s = this.ws;
    try {
      s && (typeof s.terminate == "function" ? s.terminate() : s.close());
    } catch {
    }
    for (const { reject: r } of n) r(new Error(e));
  }
}
function nu(t) {
  return t && typeof t == "object" && !Array.isArray(t) ? { ...t, type: "status" } : { type: "status", value: t };
}
function su(t) {
  return !!(t && t.type === "exchange" && t.cmd);
}
const Fr = "__xi_vscode_state__";
function ru(t = {}) {
  const { client: e, instance: n, onSend: s } = t, r = t.win || globalThis;
  if (!e || typeof e.exchange != "function")
    throw new Error("createVsCodeApi: opts.client needs an exchange(instance, cmd) method");
  if (!n) throw new Error("createVsCodeApi: opts.instance (the panel's instance id) is required");
  return {
    // The panel's ONLY outbound channel. Non-exchange messages are ignored (the
    // real host bridge only forwards exchange; other verbs are host details).
    postMessage(i) {
      if (su(i)) {
        if (s)
          try {
            s(i.cmd);
          } catch {
          }
        Promise.resolve().then(() => e.exchange(n, i.cmd)).then((a) => r.postMessage(nu(a), "*")).catch((a) => r.postMessage({ type: "status", error: String(a && a.message || a) }, "*"));
      }
    },
    getState() {
      try {
        const i = r.sessionStorage && r.sessionStorage.getItem(Fr);
        return i ? JSON.parse(i) : null;
      } catch {
        return null;
      }
    },
    setState(i) {
      try {
        r.sessionStorage && r.sessionStorage.setItem(Fr, JSON.stringify(i));
      } catch {
      }
      return i;
    }
  };
}
function af(t = {}) {
  const e = t.win || globalThis, n = ru(t), s = e.acquireVsCodeApi;
  return e.acquireVsCodeApi = () => n, {
    api: n,
    uninstall() {
      if (s) e.acquireVsCodeApi = s;
      else
        try {
          delete e.acquireVsCodeApi;
        } catch {
          e.acquireVsCodeApi = void 0;
        }
    }
  };
}
const Wr = {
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
}, dr = /* @__PURE__ */ new Map();
function iu(t, e) {
  dr.set(t, e);
}
function of(t) {
  dr.delete(t);
}
function au(t, e, { label: n, min: s, max: r, step: i }, a) {
  const l = t.createElement(e);
  n && l.setAttribute("label", n);
  for (const [o, c] of [["min", s], ["max", r], ["step", i]])
    c != null && l.setAttribute(o, String(c));
  return l.addEventListener("change", (o) => a(o.detail.value, l)), l;
}
async function lf(t, e) {
  const { client: n, instance: s, widgets: r } = e, i = t.ownerDocument || globalThis.document, a = await n.getInstanceDef(s) || {}, l = a.$schema;
  if (!l) return null;
  const o = {};
  for (const [h, p] of Object.entries(a))
    h !== "$schema" && h !== "$v" && h !== "$rev" && (o[h] = p);
  const c = [], u = [], d = async (h, p) => {
    o[h] = p;
    try {
      await n.setInstanceDef(s, { ...o });
    } catch {
    }
    t.dispatchEvent(new CustomEvent("xi-change", { detail: { key: h, value: p }, bubbles: !0 }));
  }, f = (h, p) => {
    p.span && (h.style.gridColumn = `span ${p.span}`), p.rows && (h.style.gridRow = `span ${p.rows}`);
  }, m = (h, p) => {
    if (h) {
      if (h.type === "control") return x(h, p);
      if (h.type === "tabs" || h.children && h.children.some((_) => _.type === "tab"))
        return y(h, p);
      if (h.type === "grid") return v(h, p);
      if (h.type === "section") return g(h, p);
      for (const _ of h.children || []) m(_, p);
    }
  }, y = (h, p) => {
    const _ = (h.children || []).filter((k) => k.type === "tab"), w = i.createElement("div");
    w.className = "xi-tabs";
    const E = i.createElement("div");
    E.className = "xi-tabbar";
    const C = [];
    _.forEach((k, $) => {
      const T = i.createElement("button");
      T.className = "xi-tab", T.type = "button", T.textContent = k.title || `Tab ${$ + 1}`;
      const S = i.createElement("div");
      S.className = "xi-tabpanel", S.style.display = $ === 0 ? "" : "none", $ === 0 && T.classList.add("active"), T.addEventListener("click", () => {
        C.forEach((N, U) => {
          N.panel.style.display = U === $ ? "" : "none", N.btn.classList.toggle("active", U === $);
        });
      });
      for (const N of k.children || []) m(N, S);
      E.appendChild(T), w.appendChild(S), C.push({ btn: T, panel: S });
    }), w.insertBefore(E, w.firstChild), p.appendChild(w);
  }, v = (h, p) => {
    const _ = i.createElement("div");
    _.className = "xi-grid", _.style.display = "grid", _.style.gridTemplateColumns = `repeat(${h.columns || 12}, 1fr)`;
    for (const w of h.children || []) m(w, _);
    p.appendChild(_);
  }, g = (h, p) => {
    const _ = i.createElement("section");
    if (_.className = "xi-section", h.collapsed && (_.dataset.collapsed = "1"), h.title) {
      const E = i.createElement("h3");
      E.className = "xi-section-title", E.textContent = h.title, _.appendChild(E);
    }
    const w = i.createElement("div");
    w.className = "xi-section-body";
    for (const E of h.children || []) m(E, w);
    _.appendChild(w), f(_, h), p.appendChild(_);
  }, x = (h, p) => {
    const _ = h.widget, w = r && _ in r ? r[_] : dr.get(_);
    if (typeof w == "function") {
      const T = w(h, { doc: i, client: n, instance: s, state: o, pushDef: d }), S = T && T.el ? T : { el: T };
      if (!S.el) return;
      f(S.el, h), p.appendChild(S.el), S.update && c.push({ update: S.update }), S.destroy && u.push(S.destroy);
      return;
    }
    const E = typeof w == "string";
    if (!E && (_ === "title" || _ === "label")) {
      const T = i.createElement(_ === "title" ? "h4" : "p");
      T.className = _ === "title" ? "xi-title" : "xi-label", T.textContent = h.label || "", f(T, h), p.appendChild(T);
      return;
    }
    if (!E && _ === "divider") {
      const T = i.createElement("hr");
      T.className = "xi-divider", p.appendChild(T);
      return;
    }
    if (!E && _ === "readout") {
      const T = i.createElement("div");
      T.className = "xi-readout";
      const S = i.createElement("div");
      S.className = "xi-readout-k", S.textContent = h.label || h.key || "";
      const N = i.createElement("div");
      N.className = "xi-readout-v", N.textContent = String(o[h.key] ?? ""), T.appendChild(S), T.appendChild(N), f(T, h), h.key && c.push({ el: N, key: h.key, readout: !0 }), p.appendChild(T);
      return;
    }
    if (!E && _ === "view") {
      const T = i.createElement("div");
      T.className = "xi-view", h.channel && (T.dataset.channel = h.channel), h.label && T.setAttribute("label", h.label), f(T, h), p.appendChild(T);
      return;
    }
    if (!E && _ === "button") {
      const T = i.createElement("button");
      T.className = "xi-button", T.type = "button", T.textContent = h.label || h.command || "", T.addEventListener("click", () => {
        n.exchangeInstance && n.exchangeInstance(s, { command: h.command });
      }), f(T, h), p.appendChild(T);
      return;
    }
    if (!E && _ === "range") {
      const T = i.createElement("xi-range");
      h.label && T.setAttribute("label", h.label);
      for (const [N, U] of [["min", h.min], ["max", h.max], ["step", h.step]])
        U != null && T.setAttribute(N, String(U));
      h.sem && T.setAttribute("data-sem", h.sem), T.addEventListener("change", (N) => {
        const { low: U, high: me } = N.detail || {};
        h.key && U != null && (o[h.key] = U), h.key2 && me != null && (o[h.key2] = me), d(h.key, o[h.key]);
      });
      const S = i.createElement("div");
      S.className = "xi-control", S.appendChild(T), f(S, h), p.appendChild(S), h.key in o && (T.low = o[h.key]), h.key2 in o && (T.high = o[h.key2]), c.push({ el: T, key: h.key, key2: h.key2, range: !0 });
      return;
    }
    if (!E && !(_ in Wr)) {
      const T = i.createElement("div");
      T.className = "xi-missing", T.style.cssText = "border:1px dashed #d97706;border-radius:6px;padding:8px 10px;font-size:12px;opacity:.85", T.textContent = `⚠ no component for widget "${_}"` + (h.key ? ` (key: ${h.key})` : "") + ` — wire it with registerWidget("${_}", …)`, f(T, h), p.appendChild(T);
      return;
    }
    const C = E ? w : Wr[_], k = au(i, C, {
      label: h.label,
      min: h.min,
      max: h.max,
      step: h.step
    }, (T) => d(h.key, T));
    h.sem && k.setAttribute("data-sem", h.sem), C !== `xi-${_}` && k.setAttribute("data-widget", _), _ === "numpad" && k.setAttribute("numpad", "");
    const $ = i.createElement("div");
    $.className = "xi-control", $.appendChild(k), f($, h), p.appendChild($), h.options != null && (k.options = h.options), h.key in o && (k.value = o[h.key]), c.push({ el: k, key: h.key });
  };
  return t.innerHTML = "", m(l, t), {
    async refresh() {
      const h = await n.getInstanceDef(s) || {};
      for (const [p, _] of Object.entries(h))
        p !== "$schema" && p !== "$v" && p !== "$rev" && (o[p] = _);
      for (const p of c) {
        if (p.update) {
          p.update(o);
          continue;
        }
        if (p.range) {
          p.key in o && (p.el.low = o[p.key]), p.key2 in o && (p.el.high = o[p.key2]);
          continue;
        }
        p.key in o && (p.readout ? p.el.textContent = String(o[p.key]) : p.el.value = o[p.key]);
      }
    },
    destroy() {
      for (const h of u)
        try {
          h();
        } catch {
        }
      t.innerHTML = "";
    }
  };
}
const ou = {
  slider: "xi-slider",
  number: "xi-number",
  toggle: "xi-toggle",
  radio: "xi-radio",
  dropdown: "xi-dropdown",
  text: "xi-text"
};
function xa(t, e, n) {
  const s = ou[e.type] || "xi-number", r = t.createElement(s);
  e.label && r.setAttribute("label", e.label);
  for (const i of ["min", "max", "step"]) e[i] != null && r.setAttribute(i, String(e[i]));
  return r.addEventListener("change", (i) => n(i.detail.value, r)), r;
}
function lu(t, { section: e = "Config", tag: n = "control" } = {}) {
  const s = [];
  for (const [r, i] of Object.entries(t || {})) {
    let a = "number";
    if (typeof i == "boolean") a = "toggle";
    else if (typeof i == "string") a = "text";
    else if (typeof i == "number") a = "number";
    else continue;
    s.push({ type: a, key: r, label: r });
  }
  return s.length ? [{ section: e, tag: n, controls: s }] : [];
}
async function cf(t, e) {
  const { client: n, instance: s, sectionFilter: r } = e, i = t.ownerDocument || globalThis.document, a = await n.getInstanceDef(s) || {}, l = { ...a }, o = e.descriptor && e.descriptor.length ? e.descriptor : lu(a), c = [];
  t.innerHTML = "";
  for (const u of o) {
    if (r && !r(u)) continue;
    const d = i.createElement("section");
    if (d.className = "xi-section", d.dataset.tag = u.tag || "control", u.section) {
      const f = i.createElement("h3");
      f.className = "xi-section-title", f.textContent = u.section, d.appendChild(f);
    }
    for (const f of u.controls || []) {
      const m = xa(i, f, async (v) => {
        l[f.key] = v;
        try {
          await n.setInstanceDef(s, { ...l });
        } catch {
        }
        t.dispatchEvent(new CustomEvent("xi-change", { detail: { key: f.key, value: v }, bubbles: !0 }));
      }), y = i.createElement("div");
      y.className = "xi-control", y.appendChild(m), d.appendChild(y), f.options != null && (m.options = f.options), f.key in l && (m.value = l[f.key]), c.push({ el: m, key: f.key });
    }
    t.appendChild(d);
  }
  return {
    // Re-read the def from the backend and push values back into the controls.
    async refresh() {
      const u = await n.getInstanceDef(s) || {};
      Object.assign(l, u);
      for (const { el: d, key: f } of c) f in l && (d.value = l[f]);
    },
    destroy() {
      t.innerHTML = "";
    }
  };
}
function cu(t = []) {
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
function uf(t, e) {
  const { client: n, params: s, section: r = "Parameters", values: i = {} } = e, a = t.ownerDocument || globalThis.document, l = cu(s), o = { ...i };
  for (const d of l) !(d.key in o) && d.default !== void 0 && (o[d.key] = d.default);
  const c = [];
  t.innerHTML = "";
  const u = a.createElement("section");
  if (u.className = "xi-section", u.dataset.tag = "param", r) {
    const d = a.createElement("h3");
    d.className = "xi-section-title", d.textContent = r, u.appendChild(d);
  }
  for (const d of l) {
    const f = xa(a, d, async (y) => {
      o[d.key] = y;
      try {
        await n.setParam(d.key, y);
      } catch {
      }
      t.dispatchEvent(new CustomEvent("xi-param", { detail: { name: d.key, value: y }, bubbles: !0 }));
    }), m = a.createElement("div");
    m.className = "xi-control", m.appendChild(f), u.appendChild(m), d.options != null && (f.options = d.options), d.key in o && (f.value = o[d.key]), c.push({ el: f, key: d.key });
  }
  return t.appendChild(u), {
    setValues(d) {
      Object.assign(o, d);
      for (const { el: f, key: m } of c) m in o && (f.value = o[m]);
    },
    values() {
      return { ...o };
    },
    destroy() {
      t.innerHTML = "";
    }
  };
}
const Hr = -(2n ** 63n), Ur = 2n ** 63n - 1n, Vr = 2n ** 64n - 1n, uu = 64, fu = 2146959360, du = 0;
class hu {
  constructor(e, n) {
    this.code = e, this.data = n;
  }
}
class ya extends Error {
  constructor(e) {
    super(e), this.name = new.target.name;
  }
}
class _a extends ya {
}
class pu extends _a {
}
class mt extends ya {
}
class hn extends mt {
}
class mu extends mt {
}
class jr extends mt {
}
class Gr extends mt {
}
class vu extends mt {
}
new TextEncoder();
function Xr(t, e) {
  const n = Number(t >> 32n & 0xffffffffn), s = Number(t & 0xffffffffn);
  e.u32(n), e.u32(s);
}
function qr(t, e) {
  if (e.u8(203), Number.isNaN(t)) {
    e.u32(fu), e.u32(du);
    return;
  }
  const n = new DataView(new ArrayBuffer(8));
  n.setFloat64(0, t, !1), e.bytes(new Uint8Array(n.buffer));
}
function gu(t, { maxDepth: e = uu, allowExt: n = [] } = {}) {
  const s = new xu(t, e, new Set(n)), r = s.readValue(0);
  if (s.off !== s.b.length)
    throw new mu(`${s.b.length - s.off} trailing byte(s) after the top-level value`);
  return r;
}
const bu = new TextDecoder("utf-8", { fatal: !1 });
class xu {
  constructor(e, n, s) {
    this.b = e, this.dv = new DataView(e.buffer, e.byteOffset, e.byteLength), this.off = 0, this.maxDepth = n, this.allowExt = s;
  }
  _remaining() {
    return this.b.length - this.off;
  }
  _need(e) {
    if (e < 0 || this.off + e > this.b.length)
      throw new hn(`need ${e} byte(s) at offset ${this.off} but only ${this._remaining()} remain`);
    const n = this.off;
    return this.off += e, n;
  }
  _u8() {
    return this.b[this._need(1)];
  }
  _uint(e) {
    const n = this._need(e);
    let s = 0n;
    for (let r = 0; r < e; r++) s = s << 8n | BigInt(this.b[n + r]);
    return s;
  }
  _int(e) {
    const n = this._uint(e), s = BigInt(e * 8);
    return n >= 1n << s - 1n ? n - (1n << s) : n;
  }
  // Represent an integer BigInt under the number policy: number if safe, else BigInt.
  _num(e) {
    return e >= BigInt(Number.MIN_SAFE_INTEGER) && e <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(e) : e;
  }
  readValue(e) {
    if (e > this.maxDepth) throw new jr(`nesting exceeded maxDepth=${this.maxDepth}`);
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
        const s = this._need(4);
        return this.dv.getFloat32(s, !1);
      }
      case 203: {
        const s = this._need(8);
        return this.dv.getFloat64(s, !1);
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
        throw new mt("0xc1 is not a valid msgpack byte");
      default:
        throw new mt(`unsupported msgpack byte 0x${n.toString(16)}`);
    }
  }
  _readStr(e) {
    const n = this._need(e);
    return bu.decode(this.b.subarray(n, n + e));
  }
  _readBin(e) {
    const n = this._need(e);
    return this.b.slice(n, n + e);
  }
  _readExt(e) {
    const n = Number(this._int(1)), s = this._need(e);
    if (!this.allowExt.has(n)) throw new vu(`ext type ${n} rejected (not in allowExt)`);
    return new hu(n, this.b.slice(s, s + e));
  }
  _readArray(e, n) {
    if (e > this._remaining())
      throw new hn(`array claims ${e} element(s) but only ${this._remaining()} byte(s) remain`);
    const s = new Array(e);
    for (let r = 0; r < e; r++) s[r] = this.readValue(n + 1);
    return s;
  }
  _readMap(e, n) {
    if (e > Math.floor(this._remaining() / 2))
      throw new hn(`map claims ${e} pair(s) but only ${this._remaining()} byte(s) remain`);
    const s = {};
    for (let r = 0; r < e; r++) {
      const i = this.readValue(n + 1);
      if (typeof i != "string") throw new Gr(`canonical map keys must be string, got ${typeof i}`);
      s[i] = this.readValue(n + 1);
    }
    return s;
  }
  // ---- transcode: read one value, re-emit canonically, preserving type ----
  transcodeValue(e, n) {
    if (e > this.maxDepth) throw new jr(`nesting exceeded maxDepth=${this.maxDepth}`);
    const s = this._u8();
    if (s <= 127) {
      Je(BigInt(s), n);
      return;
    }
    if (s >= 224) {
      Je(BigInt(s - 256), n);
      return;
    }
    if (s >= 128 && s <= 143) {
      this._transMap(s & 15, e, n);
      return;
    }
    if (s >= 144 && s <= 159) {
      this._transArray(s & 15, e, n);
      return;
    }
    if (s >= 160 && s <= 191) {
      pn(this._strBytes(s & 31), n);
      return;
    }
    switch (s) {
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
        _s(this._readBin(Number(this._uint(1))), n);
        return;
      case 197:
        _s(this._readBin(Number(this._uint(2))), n);
        return;
      case 198:
        _s(this._readBin(Number(this._uint(4))), n);
        return;
      case 202: {
        const r = this._need(4);
        qr(this.dv.getFloat32(r, !1), n);
        return;
      }
      case 203: {
        const r = this._need(8);
        qr(this.dv.getFloat64(r, !1), n);
        return;
      }
      case 204:
        Je(this._uint(1), n);
        return;
      case 205:
        Je(this._uint(2), n);
        return;
      case 206:
        Je(this._uint(4), n);
        return;
      case 207:
        Je(this._uint(8), n);
        return;
      case 208:
        Je(this._int(1), n);
        return;
      case 209:
        Je(this._int(2), n);
        return;
      case 210:
        Je(this._int(4), n);
        return;
      case 211:
        Je(this._int(8), n);
        return;
      case 217:
        pn(this._strBytes(Number(this._uint(1))), n);
        return;
      case 218:
        pn(this._strBytes(Number(this._uint(2))), n);
        return;
      case 219:
        pn(this._strBytes(Number(this._uint(4))), n);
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
        this._readExt(1 << s - 212);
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
        throw new mt("0xc1 is not a valid msgpack byte");
      default:
        throw new mt(`unsupported msgpack byte 0x${s.toString(16)}`);
    }
    throw new _a("the default canonical writer cannot emit ext types");
  }
  _strBytes(e) {
    const n = this._need(e);
    return this.b.slice(n, n + e);
  }
  _transArray(e, n, s) {
    if (e > this._remaining())
      throw new hn(`array claims ${e} element(s) but only ${this._remaining()} byte(s) remain`);
    s.u8(221), s.u32(e);
    for (let r = 0; r < e; r++) this.transcodeValue(n + 1, s);
  }
  _transMap(e, n, s) {
    if (e > Math.floor(this._remaining() / 2))
      throw new hn(`map claims ${e} pair(s) but only ${this._remaining()} byte(s) remain`);
    s.u8(223), s.u32(e);
    for (let r = 0; r < e; r++) {
      const i = this._u8();
      let a;
      if (i >= 160 && i <= 191) a = this._strBytes(i & 31);
      else if (i === 217) a = this._strBytes(Number(this._uint(1)));
      else if (i === 218) a = this._strBytes(Number(this._uint(2)));
      else if (i === 219) a = this._strBytes(Number(this._uint(4)));
      else throw new Gr(`canonical map keys must be string (marker 0x${i.toString(16)})`);
      pn(a, s), this.transcodeValue(n + 1, s);
    }
  }
}
function Je(t, e) {
  if (t >= Hr && t <= Ur) {
    e.u8(211);
    const n = t < 0n ? (1n << 64n) + t : t;
    Xr(n, e);
  } else if (t > Ur && t <= Vr)
    e.u8(207), Xr(t, e);
  else
    throw new pu(`integer ${t} is outside the canonical range [${Hr}, ${Vr}]`);
}
function pn(t, e) {
  e.u8(219), e.u32(t.length), e.bytes(t);
}
function _s(t, e) {
  e.u8(198), e.u32(t.length), e.bytes(t);
}
const yu = {
  u8: { size: 1, read: (t, e) => t.getUint8(e) },
  u16: { size: 2, read: (t, e) => t.getUint16(e, !0) },
  i32: { size: 4, read: (t, e) => t.getInt32(e, !0) },
  f32: { size: 4, read: (t, e) => t.getFloat32(e, !0) },
  f64: { size: 8, read: (t, e) => t.getFloat64(e, !0) }
};
function Dn(t) {
  if (t instanceof DataView) return t;
  if (t instanceof ArrayBuffer) return new DataView(t);
  if (ArrayBuffer.isView(t)) return new DataView(t.buffer, t.byteOffset, t.byteLength);
  throw new Error("payload must be an ArrayBuffer / TypedArray / DataView");
}
function wa(t, e, n) {
  const s = yu[e];
  if (!s) throw new Error(`readScalars: unsupported dt "${e}"`);
  const r = Dn(t);
  if (r.byteLength < n * s.size) throw new Error("readScalars: payload shorter than count*elem_size");
  const i = new Float64Array(n);
  for (let a = 0; a < n; a++) i[a] = s.read(r, a * s.size);
  return i;
}
function ka(t, e) {
  let n, s;
  if (e && e.length === 2)
    n = e[0], s = e[1];
  else {
    n = 1 / 0, s = -1 / 0;
    for (const a of t)
      a < n && (n = a), a > s && (s = a);
    isFinite(n) || (n = 0, s = 0);
  }
  const r = s - n, i = new Float64Array(t.length);
  for (let a = 0; a < t.length; a++)
    i[a] = r > 0 ? Math.min(1, Math.max(0, (t[a] - n) / r)) : 0;
  return { min: n, max: s, norm: i };
}
function ws(t, e, n) {
  return t + (e - t) * n;
}
function Yr(t, e) {
  const n = Math.min(1, Math.max(0, e)) * (t.length - 1), s = Math.floor(n), r = n - s, i = t[s], a = t[Math.min(t.length - 1, s + 1)];
  return [Math.round(ws(i[0], a[0], r)), Math.round(ws(i[1], a[1], r)), Math.round(ws(i[2], a[2], r))];
}
const _u = [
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
], wu = [[0, 0, 131], [0, 60, 170], [5, 255, 255], [255, 255, 0], [250, 0, 0], [128, 0, 0]], Kr = {
  gray: (t) => {
    const e = Math.round(Math.min(1, Math.max(0, t)) * 255);
    return [e, e, e];
  },
  viridis: (t) => Yr(_u, t),
  jet: (t) => Yr(wu, t)
};
function ku(t, e, n, s) {
  const r = Dn(t);
  if (r.byteLength < e * n * s) throw new Error("imageRGBA: payload shorter than w*h*c");
  const i = new Uint8ClampedArray(e * n * 4);
  for (let a = 0; a < e * n; a++) {
    const l = a * s, o = a * 4;
    if (s === 1) {
      const c = r.getUint8(l);
      i[o] = i[o + 1] = i[o + 2] = c, i[o + 3] = 255;
    } else if (s === 2) {
      const c = r.getUint8(l);
      i[o] = i[o + 1] = i[o + 2] = c, i[o + 3] = r.getUint8(l + 1);
    } else
      i[o] = r.getUint8(l), i[o + 1] = r.getUint8(l + 1), i[o + 2] = r.getUint8(l + 2), i[o + 3] = s >= 4 ? r.getUint8(l + 3) : 255;
  }
  return i;
}
function Eu(t, e, n, s, { range: r, colormap: i = "viridis" } = {}) {
  const a = wa(t, s, e * n), { norm: l, min: o, max: c } = ka(a, r), u = Kr[i] || Kr.viridis, d = new Uint8ClampedArray(e * n * 4);
  for (let f = 0; f < e * n; f++) {
    const [m, y, v] = u(l[f]), g = f * 4;
    d[g] = m, d[g + 1] = y, d[g + 2] = v, d[g + 3] = 255;
  }
  return { rgba: d, min: o, max: c };
}
function Tu(t, { width: e, height: n, range: s, pad: r = 2 } = {}) {
  const i = t.length, { norm: a } = ka(t, s), l = Math.max(1, e - 2 * r), o = Math.max(1, n - 2 * r), c = new Array(i);
  for (let u = 0; u < i; u++) {
    const d = r + (i === 1 ? l / 2 : u / (i - 1) * l), f = r + (1 - a[u]) * o;
    c[u] = [d, f];
  }
  return c;
}
function Cu(t) {
  const e = t.w | 0, n = t.h | 0;
  return t.n ? t.n | 0 : n === 1 ? e : e === 1 ? n : Math.max(e, n);
}
function Su(t, { w: e = 1, h: n = 1, vw: s = e, vh: r = n } = {}) {
  const i = s / e, a = r / n, l = (c, u) => [c * i, u * a], o = [];
  for (const c of t || []) {
    const u = c.color || "#39f";
    if (c.type === "point") {
      const [d, f] = l(c.x, c.y);
      o.push({ type: "point", x: d, y: f, r: c.r || 3, color: u });
    } else if (c.type === "box") {
      const [d, f] = l(c.x, c.y);
      o.push({ type: "box", x: d, y: f, w: c.w * i, h: c.h * a, color: u });
    } else c.type === "polyline" && o.push({ type: "polyline", points: (c.points || []).map(([d, f]) => l(d, f)), closed: !!c.closed, color: u });
  }
  return o;
}
function Nu(t) {
  const e = t && typeof t == "object" && !Array.isArray(t) ? t : t instanceof Map ? Object.fromEntries(t) : { value: t }, n = (s) => s === null || typeof s != "object" ? String(s) : JSON.stringify(s);
  return Object.entries(e).map(([s, r]) => [s, n(r)]);
}
function $u(t, e = 16) {
  const n = Dn(t), s = Math.min(e, n.byteLength), r = [];
  for (let i = 0; i < s; i++) r.push(n.getUint8(i).toString(16).padStart(2, "0"));
  return r.join(" ") + (n.byteLength > s ? " …" : "");
}
function Au(t, e) {
  const n = e ? Dn(e).byteLength : 0;
  return { type: t && t.t || "unknown", size: n, preview: e ? $u(e) : "" };
}
function Mu(t = {}) {
  if (t.render && Ea[t.render]) return t.render;
  if (t.render === "table") return "table";
  const e = t.t, n = t.dt;
  if (e === "xi/image") {
    if (n === "u8") return "image";
    if (n === "f32" || n === "u16" || n === "f64")
      return t.h === 1 || t.w === 1 ? "profile" : "heatmap";
  }
  return "hex";
}
function Wn(t, e, n) {
  const r = (t.ownerDocument || globalThis.document).createElement("canvas");
  return r.width = e, r.height = n, t.innerHTML = "", t.appendChild(r), r;
}
function Jr(t, e, n, s) {
  const r = t.getContext && t.getContext("2d");
  if (!r || !r.putImageData) return !1;
  const i = t.ownerDocument || globalThis.document, a = r.createImageData ? r.createImageData(n, s) : new i.defaultView.ImageData(n, s);
  return a.data.set(e), r.putImageData(a, 0, 0), !0;
}
const Ea = {
  image(t, { desc: e, payload: n }) {
    const { w: s, h: r, c: i = 1 } = e, a = ku(n, s, r, i);
    return Jr(Wn(t, s, r), a, s, r), { kind: "image", w: s, h: r, c: i };
  },
  heatmap(t, { desc: e, payload: n }) {
    const { w: s, h: r, dt: i = "f32" } = e, { rgba: a, min: l, max: o } = Eu(n, s, r, i, { range: e.range, colormap: e.colormap });
    return Jr(Wn(t, s, r), a, s, r), { kind: "heatmap", w: s, h: r, min: l, max: o, colormap: e.colormap || "viridis" };
  },
  profile(t, { desc: e, payload: n }) {
    const s = Cu(e), r = wa(n, e.dt || "f32", s), i = e.width || 240, a = e.height || 80, l = Tu(r, { width: i, height: a, range: e.range }), o = Wn(t, i, a), c = o.getContext && o.getContext("2d");
    return c && c.beginPath && (c.strokeStyle = e.color || "#39f", c.beginPath(), l.forEach(([u, d], f) => f ? c.lineTo(u, d) : c.moveTo(u, d)), c.stroke()), { kind: "profile", n: s, points: l };
  },
  overlay(t, { desc: e, refs: n = {} }) {
    const { w: s = 1, h: r = 1 } = e, i = e.width || s, a = e.height || r, l = Su(e.shapes, { w: s, h: r, vw: i, vh: a }), o = Wn(t, i, a), c = o.getContext && o.getContext("2d");
    if (c && c.beginPath) {
      const u = e.image && n[e.image];
      u && c.drawImage && c.drawImage(u, 0, 0, i, a);
      for (const d of l)
        c.strokeStyle = d.color, c.fillStyle = d.color, c.beginPath(), d.type === "point" ? (c.arc(d.x, d.y, d.r, 0, Math.PI * 2), c.fill()) : d.type === "box" ? c.strokeRect(d.x, d.y, d.w, d.h) : d.type === "polyline" && (d.points.forEach(([f, m], y) => y ? c.lineTo(f, m) : c.moveTo(f, m)), d.closed && c.closePath(), c.stroke());
    }
    return { kind: "overlay", ops: l };
  },
  table(t, { desc: e, payload: n }) {
    let s = e.value;
    if (n)
      try {
        s = gu(n instanceof Uint8Array ? n : new Uint8Array(Dn(n).buffer));
      } catch {
      }
    const r = Nu(s ?? e), i = t.ownerDocument || globalThis.document;
    t.innerHTML = "";
    const a = i.createElement("table");
    a.className = "xi-render-table";
    for (const [l, o] of r) {
      const c = i.createElement("tr"), u = i.createElement("th");
      u.textContent = l;
      const d = i.createElement("td");
      d.textContent = o, c.appendChild(u), c.appendChild(d), a.appendChild(c);
    }
    return t.appendChild(a), { kind: "table", rows: r };
  },
  hex(t, { desc: e, payload: n }) {
    const s = Au(e, n), r = t.ownerDocument || globalThis.document;
    t.innerHTML = "";
    const i = r.createElement("div");
    i.className = "xi-render-hex";
    const a = r.createElement("div");
    a.className = "xi-hex-type", a.textContent = s.type;
    const l = r.createElement("div");
    l.className = "xi-hex-size", l.textContent = `${s.size} bytes`;
    const o = r.createElement("code");
    return o.className = "xi-hex-preview", o.textContent = s.preview, i.appendChild(a), i.appendChild(l), i.appendChild(o), t.appendChild(i), { kind: "hex", ...s };
  }
};
function ff(t, e) {
  const n = Mu(e.desc || {});
  return Ea[n](t, e);
}
async function df(t, e) {
  const { client: n, instance: s, pluginlets: r = [], registry: i, onMissing: a } = e, l = t.ownerDocument || globalThis.document, o = i || await Iu(), c = [];
  for (const u of r) {
    const d = o[u];
    if (typeof d != "function") {
      (a || ((y) => console.warn(`[pluginlet] no UI registered for "${y}"`)))(u);
      continue;
    }
    const f = l.createElement("div");
    f.className = "xi-plet", f.dataset.pluginlet = u, t.appendChild(f);
    const m = await d(f, { client: n, instance: s });
    m ? c.push({ name: u, panel: m }) : f.remove();
  }
  return {
    mounted: c,
    destroy() {
      var u, d;
      for (const f of c) (d = (u = f.panel) == null ? void 0 : u.destroy) == null || d.call(u);
      t.innerHTML = "";
    }
  };
}
let mn = null;
async function Iu() {
  if (mn) return mn;
  try {
    ({ PLUGINLET_UI: mn } = await import("./_virtual_xi-pluginlet-registry-D1QaCHN5.js"));
  } catch {
    mn = {};
  }
  return mn;
}
function Ou(t, e) {
  return { type: "viewport", channel: t, x: e.x | 0, y: e.y | 0, w: e.w | 0, h: e.h | 0 };
}
function hf(t, e, n, s = {}) {
  const r = s.viewportThrottleMs ?? 100, i = document.createElement("canvas");
  i.style.width = "100%", i.style.height = "100%", i.style.display = "block", t.appendChild(i);
  const a = i.getContext("2d");
  let l = 0, o = 0, c = { x: 0, y: 0, w: 0, h: 0 }, u = 0, d = null;
  const f = () => {
    d = null, !(c.w <= 0 || c.h <= 0) && (u = Zr(), n.send(Ou(e, c)));
  }, m = () => {
    if (d !== null) return;
    const C = Math.max(0, r - (Zr() - u));
    d = window.setTimeout(f, C);
  };
  let y = 0;
  const v = (C, k) => {
    const $ = ++y, T = new Blob([C], { type: "image/jpeg" }), S = URL.createObjectURL(T), N = new Image();
    N.onload = () => {
      if (URL.revokeObjectURL(S), $ !== y) return;
      const U = (k == null ? void 0 : k.w) ?? (l || N.naturalWidth), me = (k == null ? void 0 : k.h) ?? (o || N.naturalHeight);
      l !== U || o !== me ? (l = U, o = me, c = (k == null ? void 0 : k.crop) ?? { x: 0, y: 0, w: U, h: me }) : k && d === null && !h && (c = k.crop), i.width = N.naturalWidth, i.height = N.naturalHeight, a.drawImage(N, 0, 0);
    }, N.onerror = () => URL.revokeObjectURL(S), N.src = S;
  }, g = (C, k, $) => {
    if (l === 0) return;
    const T = Xt(c.w * $, Math.min(16, l), l), S = Xt(c.h * $, Math.min(16, o), o), N = C / i.clientWidth, U = k / i.clientHeight;
    c = {
      x: Xt(c.x + (c.w - T) * N, 0, l - T),
      y: Xt(c.y + (c.h - S) * U, 0, o - S),
      w: T,
      h: S
    }, m();
  }, x = (C) => {
    C.preventDefault(), g(C.offsetX, C.offsetY, C.deltaY > 0 ? 1.1 : 1 / 1.1);
  };
  let h = null;
  const p = (C) => h = { x: C.clientX, y: C.clientY }, _ = () => h = null, w = (C) => {
    if (!h || l === 0) return;
    const k = (C.clientX - h.x) / i.clientWidth * c.w, $ = (C.clientY - h.y) / i.clientHeight * c.h;
    c = {
      ...c,
      x: Xt(c.x - k, 0, l - c.w),
      y: Xt(c.y - $, 0, o - c.h)
    }, h = { x: C.clientX, y: C.clientY }, m();
  };
  i.addEventListener("wheel", x, { passive: !1 }), i.addEventListener("mousedown", p), window.addEventListener("mouseup", _), window.addEventListener("mousemove", w);
  const E = n.onFrame(e, v);
  return () => {
    ++y, d !== null && window.clearTimeout(d), i.removeEventListener("wheel", x), i.removeEventListener("mousedown", p), window.removeEventListener("mouseup", _), window.removeEventListener("mousemove", w), E(), t.removeChild(i);
  };
}
function Xt(t, e, n) {
  return t < e ? e : t > n ? n : t;
}
function Zr() {
  return typeof performance < "u" ? performance.now() : Date.now();
}
var Lu = /* @__PURE__ */ Y('<div class="stage svelte-1i8due5"><div class="box svelte-1i8due5"><span class="tag svelte-1i8due5"> </span></div></div>');
const Ru = {
  hash: "svelte-1i8due5",
  code: `.stage.svelte-1i8due5 {position:relative;width:100%;aspect-ratio:16 / 9;background:linear-gradient(45deg, var(--xi-border, #2b3444) 1px, transparent 1px) 0 0 / 24px 24px,
      var(--xi-bg, #05070c);border:1px solid var(--xi-border, #2b3444);border-radius:6px;overflow:hidden;}.box.svelte-1i8due5 {position:absolute;border:2px solid var(--xi-accent, #3b82f6);background:color-mix(in srgb, var(--xi-accent, #3b82f6) 15%, transparent);border-radius:2px;}.tag.svelte-1i8due5 {position:absolute;right:2px;bottom:2px;font-size:10px;color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}`
};
function Ta(t, e) {
  ae(e, !0), fe(t, Ru);
  let n = I(e, "roi", 7), s = I(e, "img", 23, () => ({ w: 320, h: 180 }));
  const r = (u, d) => Math.max(0, Math.min(100, 100 * u / d));
  var i = {
    get roi() {
      return n();
    },
    set roi(u) {
      n(u), M();
    },
    get img() {
      return s();
    },
    set img(u = { w: 320, h: 180 }) {
      s(u), M();
    }
  }, a = Lu(), l = P(a), o = P(l), c = P(o);
  return R(o), R(l), R(a), G(
    (u, d, f, m) => {
      aa(l, `left:${u ?? ""}%; top:${d ?? ""}%;
              width:${f ?? ""}%; height:${m ?? ""}%`), ne(c, `${n().w ?? ""}×${n().h ?? ""}`);
    },
    [
      () => r(n().x, s().w),
      () => r(n().y, s().h),
      () => r(n().w, s().w),
      () => r(n().h, s().h)
    ]
  ), X(t, a), oe(i);
}
de(Ta, { roi: {}, img: {} }, [], [], { mode: "open" });
var Du = /* @__PURE__ */ Y('<div class="teach svelte-19tk5a0"><div class="head svelte-19tk5a0"><span class="title svelte-19tk5a0">Teach ROI</span> <span class="key svelte-19tk5a0"> </span></div> <!> <div class="fields svelte-19tk5a0"><xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper></div> <button class="apply svelte-19tk5a0">Apply ROI</button></div>', 2);
const Pu = {
  hash: "svelte-19tk5a0",
  code: ".teach.svelte-19tk5a0 {display:grid;gap:10px;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-19tk5a0 {display:flex;justify-content:space-between;align-items:baseline;}.title.svelte-19tk5a0 {font-weight:600;}.key.svelte-19tk5a0 {font-size:10px;opacity:0.6;font-family:monospace;}.fields.svelte-19tk5a0 {display:grid;grid-template-columns:repeat(2, 1fr);gap:8px;}.apply.svelte-19tk5a0 {padding:8px;border-radius:7px;cursor:pointer;font-weight:600;color:#fff;background:var(--xi-accent, #3b82f6);border:none;}.apply.svelte-19tk5a0:disabled {opacity:0.35;cursor:default;}"
};
function Ca(t, e) {
  var T;
  ae(e, !0), fe(t, Pu);
  let n = I(e, "values", 7), s = I(e, "pushDef", 7), r = I(e, "node", 7);
  const i = ((T = r()) == null ? void 0 : T.key) || "roi", a = (S) => {
    const [N, U, me, He] = String(S ?? "").split(",").map(Number);
    return { x: N || 0, y: U || 0, w: me || 120, h: He || 80 };
  };
  let l = /* @__PURE__ */ Ve(pt(a(n()[i])));
  hs(() => {
    Ae(l, a(n()[i]), !0);
  });
  const o = () => `${O(l).x},${O(l).y},${O(l).w},${O(l).h}` !== String(n()[i] ?? ""), c = (S) => (N) => {
    Ae(l, { ...O(l), [S]: Number(N.detail.value) || 0 }, !0);
  };
  var u = {
    get values() {
      return n();
    },
    set values(S) {
      n(S), M();
    },
    get pushDef() {
      return s();
    },
    set pushDef(S) {
      s(S), M();
    },
    get node() {
      return r();
    },
    set node(S) {
      r(S), M();
    }
  }, d = Du(), f = P(d), m = j(P(f), 2), y = P(m);
  R(m), R(f);
  var v = j(f, 2);
  Ta(v, {
    get roi() {
      return O(l);
    }
  });
  var g = j(v, 2), x = P(g);
  te(x, "label", "X"), te(x, "min", "0"), te(x, "max", "320"), te(x, "step", "4"), G(() => te(x, "value", O(l).x));
  var h = /* @__PURE__ */ Nt(() => c("x")), p = j(x, 2);
  te(p, "label", "Y"), te(p, "min", "0"), te(p, "max", "180"), te(p, "step", "4"), G(() => te(p, "value", O(l).y));
  var _ = /* @__PURE__ */ Nt(() => c("y")), w = j(p, 2);
  te(w, "label", "W"), te(w, "min", "8"), te(w, "max", "320"), te(w, "step", "4"), G(() => te(w, "value", O(l).w));
  var E = /* @__PURE__ */ Nt(() => c("w")), C = j(w, 2);
  te(C, "label", "H"), te(C, "min", "8"), te(C, "max", "180"), te(C, "step", "4"), G(() => te(C, "value", O(l).h));
  var k = /* @__PURE__ */ Nt(() => c("h"));
  R(g);
  var $ = j(g, 2);
  return R(d), G(
    (S) => {
      ne(y, `def: ${i ?? ""}`), $.disabled = S;
    },
    [() => !o()]
  ), V("change", x, function(...S) {
    var N;
    (N = O(h)) == null || N.apply(this, S);
  }), V("change", p, function(...S) {
    var N;
    (N = O(_)) == null || N.apply(this, S);
  }), V("change", w, function(...S) {
    var N;
    (N = O(E)) == null || N.apply(this, S);
  }), V("change", C, function(...S) {
    var N;
    (N = O(k)) == null || N.apply(this, S);
  }), V("click", $, () => s()(i, `${O(l).x},${O(l).y},${O(l).w},${O(l).h}`)), X(t, d), oe(u);
}
Oe(["change", "click"]);
de(Ca, { values: {}, pushDef: {}, node: {} }, [], [], { mode: "open" });
function pf() {
  iu("teach_panel", (t, { instance: e, state: n, pushDef: s }) => {
    const r = document.createElement("div"), i = pt({ values: { ...n }, pushDef: s, node: t, instance: e }), a = or(Ca, { target: r, props: i });
    return {
      el: r,
      update: (l) => {
        i.values = { ...l };
      },
      // refresh → runes take it from here
      destroy: () => na(a)
    };
  });
}
const ks = /* @__PURE__ */ new WeakMap();
let Bu = 0;
function zu(t, e) {
  var l;
  let n = ks.get(t);
  if (!n) {
    const o = /* @__PURE__ */ new Set(), c = t.onBinary((u) => {
      const d = new Uint8Array(u);
      if (d[0] === 255 && d[1] === 216) {
        const m = [...o].filter((y) => y.binding.liveView === !0 && y instanceof $a);
        if (new Set(m.map((y) => y.binding.channel)).size === 1)
          for (const y of m) y.show({ values: {}, images: [{ key: y.binding.key, jpeg: d }] });
        return;
      }
      const f = ma(d);
      if (f != null && f.channel) {
        if (f.v === 1)
          try {
            f.values = JSON.parse(f.json);
          } catch {
            return;
          }
        if (f.values)
          for (const m of o) f.channel === m.binding.channel && m.show(f);
      }
    });
    n = { cards: o, off: c }, ks.set(t, n);
  }
  n.cards.add(e);
  const s = (o) => t.exchange(e.binding.sink || "expose", {
    command: o,
    channels: [e.binding.channel],
    owner: e.owner,
    session: Us(t)
  }), r = () => s("subscribe").catch(() => {
    n.cards.has(e) && e.message("hmi.pill.noSource");
  }), i = t.onOpen(r), a = t.onClose(() => e.message("hmi.pill.staleWaiting"));
  return ((l = t.ws) == null ? void 0 : l.readyState) === 1 && r(), () => {
    var o;
    i(), a(), n.cards.delete(e), n.cards.size || (n.off(), ks.delete(t)), ((o = t.ws) == null ? void 0 : o.readyState) === 1 && s("unsubscribe").catch(() => {
    });
  };
}
function ce(t, e) {
  const n = document.createElement(t);
  return e != null && (n.textContent = e), n;
}
class hr extends HTMLElement {
  constructor() {
    super(...arguments);
    K(this, "owner", "hmi-" + ++Bu);
    // Only channel frames change these cards.
    K(this, "revision", 0);
  }
  connectedCallback() {
    var n, s, r, i, a;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" }), this.locale = ms(((n = this.config) == null ? void 0 : n.lang) || this.lang || navigator.language);
      const l = ce("header", ((s = this.config) == null ? void 0 : s.title) || ((r = this.binding) == null ? void 0 : r.key) || ((i = this.binding) == null ? void 0 : i.channel));
      (a = this.binding) != null && a.instance && l.append(ce("small", this.binding.instance)), this.body = ce("div"), this.body.className = "body", this.shadowRoot.append(ce("style", Fu), l, this.body);
    }
    this.start();
  }
  disconnectedCallback() {
    var n;
    (n = this.stop) == null || n.call(this), this.stop = null, this.revision++;
  }
  set client(n) {
    var s;
    this._client !== n && ((s = this.stop) == null || s.call(this), this.stop = null, this._client = n, this.isConnected && this.start());
  }
  get client() {
    return this._client;
  }
  start() {
    var n;
    this.message("hmi.pill.waiting"), this.client && ((n = this.binding) != null && n.channel) && (this.stop = zu(this.client, this));
  }
  feed() {
  }
  message(n) {
    this.revision++, this.body.replaceChildren(ce("span", Rn(this.locale, n)));
  }
  show(n) {
    const s = ++this.revision, { $origin: r, run_id: i } = n.values, a = i ?? (this.binding.seqIsRunId ? n.seq : void 0);
    r !== void 0 && r !== "live" && a != null && this.dispatchEvent(new CustomEvent("xi-nonlive", { bubbles: !0, detail: a })), this.render(n, s).catch(() => {
      s === this.revision && this.message("card.error");
    });
  }
}
const Fu = `
  :host { display:flex; flex-direction:column; height:100%; box-sizing:border-box;
    background:var(--xi-bg,#1e1e1e); color:var(--xi-fg,#ddd); border-radius:6px;
    border:1px solid var(--xi-border,#444); font:14px/1.4 system-ui,sans-serif; }
  header, th { color:var(--xi-muted,#aaa); font-size:11px; text-transform:uppercase;
    letter-spacing:.04em; font-weight:500; }
  header { display:flex; justify-content:space-between; padding:4px 8px; gap:8px;
    border-bottom:1px solid var(--xi-border,#444); overflow-wrap:anywhere; }
  small { text-transform:none; font-size:12px }
  .body { display:grid; flex:1; min-height:0; overflow:auto; padding:10px;
    align-items:safe center; justify-items:safe center; font-variant-numeric:tabular-nums; }
  strong { display:block; font-size:clamp(24px,4vw,52px); overflow-wrap:anywhere; }
  section { text-align:center; }
  b { font-size:13px; }
  [data-state=OK] { color:var(--xi-ok,#3ad17a) }
  [data-state=NG] { color:var(--xi-ng,#ff6868) }
  table { width:100%; border-collapse:collapse; align-self:start; }
  td,th { padding:6px; text-align:left; border-bottom:1px solid var(--xi-border,#444); }
  canvas { display:block; width:100%; height:100%; min-height:0; min-width:0; object-fit:contain; }
  :host(xi-card-image) .body { grid-template: minmax(0,1fr) / minmax(0,1fr); }
`;
function Sa(t) {
  const { value: e, unit: n, min: s, max: r } = t && typeof t == "object" ? t : { value: t };
  if (!Number.isFinite(e) && typeof e != "string") return null;
  const i = Number.isFinite(s), a = Number.isFinite(r), l = Number.isFinite(e) && (i || a);
  return {
    text: String(e) + (typeof n == "string" && n ? " " + n : ""),
    limits: l ? i && a ? s + " – " + r : i ? "≥ " + s : "≤ " + r : "",
    state: l ? i && e < s || a && e > r ? "NG" : "OK" : ""
  };
}
function Na(t, e) {
  var s;
  const n = (s = t.report) == null ? void 0 : s.data;
  return e ? n && Object.hasOwn(n, e) ? n[e] : t[e] : n;
}
class Wu extends hr {
  async render({ values: e }) {
    const n = Sa(Na(e, this.binding.key || "value"));
    if (!n) return this.message("card.empty");
    const s = ce("section");
    s.dataset.state = n.state, s.append(ce("strong", n.text)), n.state && s.append(ce("b", n.state + " · " + n.limits)), this.body.replaceChildren(s);
  }
}
class Hu extends hr {
  async render({ values: e }) {
    const n = Na(e, this.binding.key);
    if (!n || typeof n != "object" || ArrayBuffer.isView(n)) return this.message("card.empty");
    const s = ce("table"), r = s.createTHead().insertRow();
    for (const a of ["measure", "value", "limits", "status"]) r.append(ce("th", Rn(this.locale, "card." + a)));
    const i = s.createTBody();
    for (const [a, l] of Object.entries(n)) {
      const o = Sa(l);
      if (!o) continue;
      const c = i.insertRow();
      c.append(ce("td", (l == null ? void 0 : l.name) ?? a), ce("td", o.text), ce("td", o.limits || "—"));
      const u = ce("td", o.state || "—");
      u.dataset.state = o.state, c.append(u);
    }
    if (!i.rows.length) return this.message("card.empty");
    this.body.replaceChildren(s);
  }
}
function Uu({ w: t, h: e, crop: n, scale: s }, r, i) {
  const a = s > 0 ? s : 1, l = (n == null ? void 0 : n.x) ?? 0, o = (n == null ? void 0 : n.y) ?? 0, c = (n == null ? void 0 : n.w) ?? r / a, u = (n == null ? void 0 : n.h) ?? i / a;
  return { x: l, y: o, cw: c, ch: u, w: t || l + c, h: e || o + u };
}
class $a extends hr {
  async render({ images: e = [], values: n }, s) {
    var x, h;
    const r = this.binding.key, i = r ? e.find((p) => p.key === r) : e.find((p) => p.key === "frame") || e[0], a = ((x = i == null ? void 0 : i.preview) == null ? void 0 : x.data) ?? (i == null ? void 0 : i.jpeg) ?? n[r || "frame"], l = ce("canvas");
    l.setAttribute("aria-label", ((h = this.config) == null ? void 0 : h.title) || this.binding.channel);
    const o = l.getContext("2d");
    if (a instanceof Uint8Array) {
      const p = await createImageBitmap(new Blob([a], { type: "image/jpeg" }));
      try {
        if (s !== this.revision) return;
        l.width = p.width, l.height = p.height, o.drawImage(p, 0, 0);
      } finally {
        p.close();
      }
    } else if (i != null && i.pixels && i.dt === "u8" && [1, 3, 4].includes(i.c)) {
      const { w: p, h: _, c: w, pixels: E } = i;
      if (E.length !== p * _ * w) return this.message("card.error");
      l.width = p, l.height = _;
      const C = o.createImageData(p, _);
      for (let k = 0, $ = 0; k < E.length; k += w, $ += 4)
        C.data[$] = E[k], C.data[$ + 1] = E[k + (w === 1 ? 0 : 1)], C.data[$ + 2] = E[k + (w === 1 ? 0 : 2)], C.data[$ + 3] = w === 4 ? E[k + 3] : 255;
      o.putImageData(C, 0, 0);
    } else return this.message("card.empty");
    const { x: c, y: u, cw: d, ch: f, w: m, h: y } = Uu(n, l.width, l.height), v = ce("div");
    v.style.cssText = "position:relative;width:100%;height:100%;container-type:size";
    const g = ce("div");
    g.style.cssText = `position:absolute;inset:0;margin:auto;aspect-ratio:${m}/${y};width:min(100cqw,${100 * m / y}cqh);overflow:hidden`, l.style.cssText = `position:absolute;left:${100 * c / m}%;top:${100 * u / y}%;width:${100 * d / m}%;height:${100 * f / y}%;object-fit:fill`, g.append(l), v.append(g), this.body.replaceChildren(v);
  }
}
const Vu = `
  :host { display:block; height:100%; box-sizing:border-box; background:var(--xi-bg,#1e1e1e);
          border:1px solid var(--xi-border,#444); border-radius:6px; color:var(--xi-fg,#ddd); overflow:hidden;
          font:13px/1.4 system-ui,sans-serif; }
  .hd { padding:4px 8px; font-size:11px; letter-spacing:.04em; text-transform:uppercase;
        color:var(--xi-muted,#aaa); border-bottom:1px solid var(--xi-border,#444); }
  .body { padding:8px; height:calc(100% - 24px); box-sizing:border-box; }
`;
function Pn(t, e) {
  return t.attachShadow({ mode: "open" }), t.shadowRoot.innerHTML = `<style>${Vu}</style>
    <div class="hd"></div><div class="body"></div>`, t.shadowRoot.querySelector(".hd").textContent = e || "", t.shadowRoot.querySelector(".body");
}
const ju = (t, e) => t.config && t.config.title || e;
function Aa(t) {
  return t == null ? { kind: "none", label: "—", color: "#bbb" } : t <= -99e4 ? { kind: "sys", label: "SYS", color: "#c084fc" } : t > 0 ? { kind: "ok", label: t > 1 ? `OK${t}` : "OK", color: "var(--xi-ok,#3ad17a)" } : t < 0 ? { kind: "ng", label: t < -1 ? `NG${-t}` : "NG", color: "var(--xi-ng,#ff5b5b)" } : { kind: "na", label: "NA", color: "var(--xi-warn,#ffb454)" };
}
class Gu extends HTMLElement {
  connectedCallback() {
    this.body = Pn(this, ju(this, "Verdict")), this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center", this.big = document.createElement("div"), this.big.style.cssText = "font-weight:800;font-size:clamp(20px,7vw,72px);line-height:1", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa);max-width:96%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", this.body.append(this.big, this.sub);
  }
  feed(e) {
    const n = e.result, s = Aa(n ? n.code : null);
    this.big.textContent = s.label, this.big.style.color = s.color, this.sub.textContent = n && n.msg ? n.msg : "";
  }
}
class Ma extends HTMLElement {
  constructor() {
    super(...arguments);
    K(this, "excluded", /* @__PURE__ */ new Set());
  }
  live(n) {
    return (n == null ? void 0 : n.run_id) != null && (n.$origin === void 0 || n.$origin === "live") && !this.excluded.has(n.run_id);
  }
  excludeRun(n) {
    this.excluded.has(n) || (this.excluded.add(n), this.excluded.size > 512 && this.excluded.delete(this.excluded.values().next().value), this.retract(n));
  }
}
class Xu extends Ma {
  connectedCallback() {
    var e, n;
    this.body = Pn(this, ((e = this.config) == null ? void 0 : e.title) || "Throughput"), this.windowSec = ((n = this.config) == null ? void 0 : n.windowSec) || 60, this.stamps = [], this.lastResult = -1, this.lastCompute = null, this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px", this.big = document.createElement("div"), this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700;color:var(--xi-accent,#9ad)", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa)", this.body.append(this.big, this.sub), this.timer = setInterval(() => this.render(), 1e3);
  }
  disconnectedCallback() {
    this.timer && (clearInterval(this.timer), this.timer = 0);
  }
  feed(e) {
    const n = e.result;
    this.live(n) && n.run_id !== this.lastResult && (this.lastResult = n.run_id, this.stamps.push({ time: Date.now(), id: n.run_id })), e.compute_ms != null && (this.lastCompute = e.compute_ms), this.render();
  }
  retract(e) {
    this.stamps = this.stamps.filter((n) => n.id !== e), this.render();
  }
  render() {
    var a, l;
    const e = Date.now(), n = e - this.windowSec * 1e3;
    for (; this.stamps.length && this.stamps[0].time < n; ) this.stamps.shift();
    const s = this.stamps.length, r = s ? Math.max((e - this.stamps[0].time) / 1e3, 1) : this.windowSec, i = s > 1 ? s / r * 60 : 0;
    this.big.textContent = `${i.toFixed(0)} /min`, this.sub.textContent = `${s} in ${this.windowSec}s` + (this.lastCompute != null ? ` · compute ${((l = (a = this.lastCompute).toFixed) == null ? void 0 : l.call(a, 1)) ?? this.lastCompute} ms` : "");
  }
}
class qu extends Ma {
  constructor() {
    super(...arguments);
    K(this, "recent", /* @__PURE__ */ new Map());
  }
  retract(n) {
    const s = this.recent.get(n);
    ["ok", "ng", "na"].includes(s) && this[s]--, this.recent.delete(n), this.feed({});
  }
  connectedCallback() {
    var n;
    this.body = Pn(this, ((n = this.config) == null ? void 0 : n.title) || "Yield"), this.ok = 0, this.ng = 0, this.last = -1, this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px", this.big = document.createElement("div"), this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa)", this.body.append(this.big, this.sub);
  }
  feed(n) {
    var a;
    const s = n.result;
    if (this.live(s) && s.run_id !== this.last) {
      this.last = s.run_id;
      const l = Aa(s.code);
      this.recent.set(s.run_id, l.kind), this.recent.size > 512 && this.recent.delete(this.recent.keys().next().value), l.kind === "ok" ? this.ok++ : l.kind === "ng" ? this.ng++ : l.kind === "na" && (this.na = (this.na || 0) + 1);
    }
    const r = this.ok + this.ng, i = r ? 100 * this.ok / r : 0;
    this.big.textContent = `${i.toFixed(1)}%`, this.big.style.color = i >= (((a = this.config) == null ? void 0 : a.warn) ?? 95) ? "var(--xi-ok,#3ad17a)" : "var(--xi-warn,#ffb454)", this.sub.textContent = `OK ${this.ok} / NG ${this.ng}` + (this.na ? ` · NA ${this.na}` : "");
  }
}
class Yu extends HTMLElement {
  connectedCallback() {
    var e;
    this.body = Pn(this, ((e = this.config) == null ? void 0 : e.title) || "Dispatch groups"), this.body.style.cssText = "display:flex;flex-direction:column;gap:10px;padding:10px;overflow:auto", this.peak = {}, this.rows = {};
  }
  feed(e) {
    const n = e.groups || [];
    if (!n.length) {
      this.body.textContent = "no dispatch groups (legacy single pool)", this.body.style.color = "var(--xi-muted,#aaa)";
      return;
    }
    for (const s of n) {
      const r = s.max_parallel || 1, i = s.running || 0;
      this.peak[s.name] = Math.max(this.peak[s.name] || 0, i);
      let a = this.rows[s.name];
      if (!a) {
        a = document.createElement("div"), a.style.cssText = "display:flex;flex-direction:column;gap:3px";
        const l = document.createElement("div");
        l.style.cssText = "display:flex;justify-content:space-between;font-size:12px";
        const o = document.createElement("span");
        o.style.fontWeight = "600";
        const c = document.createElement("span");
        c.style.color = "var(--xi-muted,#aaa)", l.append(o, c);
        const u = document.createElement("div");
        u.style.cssText = "display:flex;gap:3px;height:18px", a.append(l, u), this.body.appendChild(a), this.rows[s.name] = a = { row: a, name: o, meta: c, bar: u, cells: [] };
      }
      if (a.name.textContent = `${s.name}  ${i}/${r}`, a.name.style.color = i >= r ? "var(--xi-ok,#3ad17a)" : i > 0 ? "#9ad" : "#bbb", a.meta.textContent = `q ${s.queue_now ?? 0} · drop ${s.dropped ?? 0} · peak ${this.peak[s.name]}`, a.cells.length !== r) {
        a.bar.replaceChildren(), a.cells = [];
        for (let l = 0; l < r; l++) {
          const o = document.createElement("div");
          o.style.cssText = "flex:1 1 0;border-radius:3px;border:1px solid var(--xi-border,#444);min-width:6px", a.bar.appendChild(o), a.cells.push(o);
        }
      }
      a.cells.forEach((l, o) => {
        l.style.background = o < i ? "var(--xi-ok,#3ad17a)" : "#1a1a1a";
      });
    }
  }
}
class Ku extends HTMLElement {
  connectedCallback() {
    var s, r, i;
    if (this.map) return;
    const e = ((s = this.config) == null ? void 0 : s.lang) || this.getAttribute("lang") || "", n = ms(e || globalThis.navigator && navigator.language);
    this.body = Pn(this, ((r = this.config) == null ? void 0 : r.title) || Rn(n, "hmi.card")), this.body.style.padding = "0", this.map = document.createElement("xi-step-map"), (i = this.config) != null && i.sink && this.map.setAttribute("sink", this.config.sink), e && this.map.setAttribute("lang", e), this.body.appendChild(this.map), this._client && (this.map.client = this._client);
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
const Ia = {
  verdict: Gu,
  throughput: Xu,
  yield: qu,
  groups: Yu,
  steps: Ku,
  value: Wu,
  image: $a,
  table: Hu
};
for (const [t, e] of Object.entries(Ia)) customElements.define(`xi-card-${t}`, e);
const pr = (t) => !!(t && t.card), jt = (t) => !!(t && (t.dir === "row" || t.dir === "col") && Array.isArray(t.children) && t.children.length >= 1), ot = (t) => !!(t && Array.isArray(t.tabs) && t.tabs.length >= 1 && t.tabs.every((e) => e && e.child)), Bn = () => ({ type: "verdict", bind: {}, config: { title: "(empty)" } });
function mr(t) {
  const e = t.children.length;
  return (Array.isArray(t.weights) && t.weights.length === e ? t.weights.slice() : Array(e).fill(1)).map((s) => typeof s == "number" && s > 0 ? s : 1);
}
function Ju(t) {
  const e = mr(t), n = e.reduce((s, r) => s + r, 0) || 1;
  return e.map((s) => s / n);
}
function Oa(t, e) {
  return ot(t) ? t.tabs[e].child : t.children[e];
}
function Zu(t, e, n) {
  if (ot(t)) {
    const r = t.tabs.slice();
    return r[e] = { ...r[e], child: n }, { ...t, tabs: r };
  }
  const s = t.children.slice();
  return s[e] = n, { ...t, children: s };
}
function is(t, e, n = []) {
  if (pr(t)) {
    e(t.card, n);
    return;
  }
  jt(t) ? t.children.forEach((s, r) => is(s, e, [...n, r])) : ot(t) && t.tabs.forEach((s, r) => is(s.child, e, [...n, r]));
}
function mf(t) {
  let e = 0;
  return is(t, () => e++), e;
}
function Qu(t, e) {
  let n = t;
  for (const s of e)
    if (jt(n) || ot(n)) n = Oa(n, s);
    else return;
  return n;
}
function We(t, e, n) {
  if (e.length === 0) return n(t);
  const [s, ...r] = e;
  return Zu(t, s, We(Oa(t, s), r, n));
}
function vf(t, e, n, s = Bn()) {
  return We(t, e, (r) => ({ dir: n === "col" ? "col" : "row", children: [r, { card: s }], weights: [1, 1] }));
}
function gf(t, e, n, s = Bn()) {
  if (n = n === "col" ? "col" : "row", e.length === 0) return { dir: n, children: [t, { card: s }], weights: [1, 1] };
  const r = e.slice(0, -1), i = e[e.length - 1], a = Qu(t, r);
  return jt(a) && a.dir === n ? We(t, r, (l) => {
    const o = l.children.slice();
    o.splice(i + 1, 0, { card: s });
    const c = mr(l);
    return c.splice(i + 1, 0, c[i]), { ...l, children: o, weights: c };
  }) : We(t, e, (l) => ({ dir: n, children: [l, { card: s }], weights: [1, 1] }));
}
function bf(t, e) {
  if (e.length === 0) return { card: Bn() };
  const n = e.slice(0, -1), s = e[e.length - 1];
  return We(t, n, (r) => {
    if (!jt(r)) return r;
    const i = r.children.filter((l, o) => o !== s), a = mr(r).filter((l, o) => o !== s);
    return i.length === 1 ? i[0] : { ...r, children: i, weights: a };
  });
}
function xf(t, e, n) {
  return We(t, e, () => ({ card: n }));
}
function yf(t, e, n) {
  return We(t, e, (s) => jt(s) ? { ...s, weights: n.slice() } : s);
}
function _f(t, e) {
  return We(t, e, (n) => ({ tabs: [{ name: "Page 1", child: n }, { name: "Page 2", child: { card: Bn() } }], active: 0 }));
}
function wf(t, e, n, s = { card: Bn() }) {
  return We(t, e, (r) => ot(r) ? { ...r, tabs: [...r.tabs, { name: n || `Page ${r.tabs.length + 1}`, child: s }], active: r.tabs.length } : r);
}
function kf(t, e, n) {
  return We(t, e, (s) => {
    if (!ot(s)) return s;
    const r = s.tabs.filter((i, a) => a !== n);
    return r.length === 1 ? r[0].child : { ...s, tabs: r, active: Math.max(0, Math.min(s.active || 0, r.length - 1)) };
  });
}
function Ef(t, e, n, s) {
  return We(t, e, (r) => ot(r) ? { ...r, tabs: r.tabs.map((i, a) => a === n ? { ...i, name: s } : i) } : r);
}
function Tf(t, e, n) {
  return We(t, e, (s) => ot(s) ? { ...s, active: n } : s);
}
function Qr(t, e = "root") {
  return pr(t) ? t.card.type || t.card.contribution ? [] : [`${e}: leaf has no card.type`] : jt(t) ? t.children.flatMap((n, s) => Qr(n, `${e}.${s}`)) : ot(t) ? t.tabs.flatMap((n, s) => Qr(n.child, `${e}.${n.name || s}`)) : [`${e}: node is not a leaf {card}, split {dir,children}, or tabs {tabs}`];
}
function ef(t) {
  var n, s;
  const e = t.filter((r) => r.plugin === "expose");
  return ((n = e.find((r) => r.name === "expose")) == null ? void 0 : n.name) ?? ((s = e[0]) == null ? void 0 : s.name) ?? "expose";
}
function Cf(t, e) {
  const n = /* @__PURE__ */ new Map(), s = new Map(e.map((i) => {
    var a;
    return [i.name, (a = i.contributes) == null ? void 0 : a.cards];
  })), r = ef(t);
  for (const { name: i, plugin: a } of t) {
    const l = s.get(a);
    if (Array.isArray(l))
      for (const o of l) {
        const c = o == null ? void 0 : o.source;
        if (!["value", "image", "table"].includes(o == null ? void 0 : o.kind) || typeof o.id != "string" || !o.id || typeof o.title != "string" || !(typeof (c == null ? void 0 : c.channel) == "string" && c.channel || typeof (c == null ? void 0 : c.key) == "string" && c.key)) continue;
        const u = typeof c.channel == "string" && c.channel ? c.channel.replaceAll("{instance}", () => i) : i;
        n.set(i + "/" + o.id, {
          type: o.kind,
          config: { title: o.title },
          bind: { ...c, channel: u, instance: i, sink: c.sink || r }
        });
      }
  }
  return n;
}
function Sf(t, e) {
  const n = /* @__PURE__ */ new Set();
  is(t.layout, (r) => n.add(r.contribution));
  const s = Array.isArray(t.contributions) ? t.contributions : e.keys();
  return [...new Set(s)].filter((r) => e.has(r) && !n.has(r)).map((r) => e.get(r));
}
function Nf(t, { client: e, dashboard: n, pollStatsMs: s = 200 }) {
  const r = t.ownerDocument || globalThis.document, i = globalThis.requestAnimationFrame || ((h) => setTimeout(h, 16)), a = { run_id: -1, compute_ms: null, status: null, result: null, groups: [] };
  let l = [], o = 0;
  function c() {
    o || (o = i(() => {
      o = 0;
      for (const h of l)
        try {
          h.feed(a);
        } catch {
        }
    }));
  }
  function u(h) {
    const p = Ia[h.type], _ = r.createElement(p ? `xi-card-${h.type}` : "div");
    return p || (_.textContent = `unknown card: ${h.type}`, _.style.cssText = "color:#f88;padding:8px"), _.binding = h.bind || {}, _.config = h.config || {}, _.style.minWidth = "0", _.style.minHeight = "0", _.style.overflow = "hidden", p && l.push(_), _;
  }
  function d() {
    for (const h of l) {
      if (!("client" in h)) continue;
      const p = h.closest("[hidden]") ? null : e;
      h.client !== p && (h.client = p);
    }
  }
  function f(h) {
    let p = Math.min(h.active || 0, h.tabs.length - 1);
    const _ = r.createElement("div");
    _.style.cssText = "display:flex;flex-direction:column;min-width:0;min-height:0;width:100%;height:100%";
    const w = r.createElement("div");
    w.style.cssText = "display:flex;gap:2px;flex:0 0 auto;align-items:center;padding:2px 2px 0;overflow:auto";
    const E = r.createElement("div");
    E.style.cssText = "flex:1 1 0;min-width:0;min-height:0;position:relative";
    const C = [], k = [], $ = () => {
      C.forEach((T, S) => {
        const N = S === p;
        T.style.background = N ? "#1e1e1e" : "#121212", T.style.color = N ? "#ddd" : "#888";
      }), k.forEach((T, S) => {
        T.hidden = S !== p, T.style.display = S === p ? T.dataset.disp || "" : "none";
      });
    };
    return h.tabs.forEach((T, S) => {
      const N = r.createElement("div");
      N.style.cssText = "padding:4px 11px;cursor:pointer;border-radius:6px 6px 0 0;border:1px solid #333;border-bottom:none;font:12px system-ui,sans-serif", N.textContent = T.name || `Page ${S + 1}`, N.onclick = () => {
        p = S, $(), d();
      }, C.push(N), w.appendChild(N);
      const U = m(T.child);
      U.style.cssText += ";position:absolute;inset:0;min-width:0;min-height:0;border:1px solid #333;border-radius:0 6px 6px 6px;overflow:hidden", U.dataset.disp = U.style.display, k.push(U), E.appendChild(U);
    }), $(), _.append(w, E), _;
  }
  function m(h) {
    if (pr(h)) return u(h.card);
    if (ot(h)) return f(h);
    if (!jt(h)) {
      const E = r.createElement("div");
      return E.textContent = "bad layout node", E.style.color = "#f88", E;
    }
    const p = h.dir === "col", _ = r.createElement("div");
    _.style.cssText = `display:flex;flex-direction:${p ? "column" : "row"};min-width:0;min-height:0;width:100%;height:100%`;
    const w = Ju(h);
    return h.children.forEach((E, C) => {
      const k = m(E);
      k.style.flex = `${w[C]} 1 0`, k.style.minWidth = "0", k.style.minHeight = "0", _.appendChild(k);
    }), _;
  }
  function y() {
    l = [], t.replaceChildren(), t.style.cssText += ";display:flex;min-width:0;min-height:0";
    const h = n && n.layout;
    if (!h) return;
    const p = m(h);
    p.style.flex = "1 1 0", p.style.minWidth = "0", p.style.minHeight = "0", t.appendChild(p), d(), c();
  }
  const v = (h) => {
    var p;
    for (const _ of l) (p = _.excludeRun) == null || p.call(_, h.detail);
  };
  t.addEventListener("xi-nonlive", v);
  const g = [
    () => t.removeEventListener("xi-nonlive", v),
    e.onEvent((h) => {
      h.name === "run_finished" && h.data ? (typeof h.data.run_id == "number" && (a.run_id = h.data.run_id), typeof h.data.inspect_compute_us == "number" ? a.compute_ms = h.data.inspect_compute_us / 1e3 : typeof h.data.ms == "number" && (a.compute_ms = h.data.ms), c()) : h.name === "run_result" && h.data ? (a.result = h.data, c()) : h.name === "status" && (a.status = h.data, c());
    })
  ], x = setInterval(() => {
    e.cmd("dispatch_stats").then((h) => {
      h && Array.isArray(h.groups) && (a.groups = h.groups, c());
    }).catch(() => {
    });
  }, s);
  return y(), {
    setDashboard(h) {
      n = h, y();
    },
    state: a,
    destroy() {
      g.forEach((h) => h()), clearInterval(x), t.replaceChildren();
    }
  };
}
const $f = [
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
  eu as BUSY_CLOSE_CODE,
  Ia as CARDS,
  Kr as COLORMAPS,
  ou as CONTROL_TAGS,
  Ea as RENDERERS,
  va as STEPS_CHANNEL,
  Uc as StepModel,
  Ws as TOOLS,
  $f as XI_COMPONENTS,
  rf as XiClient,
  gf as addSibling,
  wf as addTab,
  Sf as appendedCards,
  mf as countLeaves,
  ru as createVsCodeApi,
  ma as decodeXEX1,
  is as eachLeaf,
  Bn as emptyCard,
  ef as exposeSink,
  Qu as getNode,
  Eu as heatmapRGBA,
  ku as imageRGBA,
  lu as inferDescriptor,
  af as installVsCodeShim,
  pr as isLeaf,
  jt as isSplit,
  ot as isTabs,
  Or as makeTool,
  Nf as mountDashboard,
  hf as mountLiveView,
  cf as mountPanel,
  uf as mountParamPanel,
  df as mountPluginlets,
  lf as mountSchema,
  ka as normalize,
  Su as overlayOps,
  cu as paramsToControls,
  Bc as parseStepTrace,
  Mu as pickRenderer,
  Tu as profilePoints,
  Cf as projectCards,
  wa as readScalars,
  pf as registerTeachPanelDemo,
  sf as registerTool,
  iu as registerWidget,
  bf as removePane,
  kf as removeTab,
  Ef as renameTab,
  ff as renderDescriptor,
  Tf as setActive,
  xf as setCard,
  yf as setWeights,
  vf as splitLeaf,
  Nu as tableRows,
  Fc as traceFromFrame,
  of as unregisterWidget,
  Qr as validate,
  Ju as weightsOf,
  _f as wrapInTabs
};
