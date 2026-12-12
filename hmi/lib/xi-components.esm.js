var Sa = Object.defineProperty;
var ps = (t) => {
  throw TypeError(t);
};
var Ca = (t, e, n) => e in t ? Sa(t, e, { enumerable: !0, configurable: !0, writable: !0, value: n }) : t[e] = n;
var Z = (t, e, n) => Ca(t, typeof e != "symbol" ? e + "" : e, n), dr = (t, e, n) => e.has(t) || ps("Cannot " + n);
var b = (t, e, n) => (dr(t, e, "read from private field"), n ? n.call(t) : e.get(t)), z = (t, e, n) => e.has(t) ? ps("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, n), L = (t, e, n, r) => (dr(t, e, "write to private field"), r ? r.call(t, n) : e.set(t, n), n), W = (t, e, n) => (dr(t, e, "access private method"), n);
var Js;
typeof window < "u" && ((Js = window.__svelte ?? (window.__svelte = {})).v ?? (Js.v = /* @__PURE__ */ new Set())).add("5");
const $a = 1, Aa = 2, ei = 4, Ma = 8, Ia = 16, Oa = 1, La = 4, Ra = 8, Da = 16, Pa = 1, za = 2, ti = "[", Br = "[!", ms = "[?", Fr = "]", rn = {}, re = Symbol("uninitialized"), Ba = "http://www.w3.org/1999/xhtml", ni = !1;
var Wr = Array.isArray, Fa = Array.prototype.indexOf, Xn = Array.prototype.includes, ar = Array.from, Gn = Object.keys, Yn = Object.defineProperty, Rt = Object.getOwnPropertyDescriptor, Wa = Object.getOwnPropertyDescriptors, Ha = Object.prototype, ja = Array.prototype, ri = Object.getPrototypeOf, vs = Object.isExtensible;
const Ua = () => {
};
function qa(t) {
  for (var e = 0; e < t.length; e++)
    t[e]();
}
function si() {
  var t, e, n = new Promise((r, s) => {
    t = r, e = s;
  });
  return { promise: n, resolve: t, reject: e };
}
const ce = 2, sn = 4, or = 8, ii = 1 << 24, Ve = 16, Ye = 32, vt = 64, xr = 128, ze = 512, se = 1024, ie = 2048, nt = 4096, ge = 8192, Ae = 16384, Ht = 32768, yr = 1 << 25, an = 65536, Kn = 1 << 17, Va = 1 << 18, jt = 1 << 19, Xa = 1 << 20, Qe = 1 << 25, Ft = 65536, Jn = 1 << 21, Yt = 1 << 22, Et = 1 << 23, Dt = Symbol("$state"), ai = Symbol("legacy props"), Ga = Symbol(""), Fn = Symbol("attributes"), _r = Symbol("class"), wr = Symbol("style"), mn = Symbol("text"), oi = Symbol("form reset"), lr = new class extends Error {
  constructor() {
    super(...arguments);
    Z(this, "name", "StaleReactionError");
    Z(this, "message", "The reaction that called `getAbortSignal()` was re-run or destroyed");
  }
}();
var Zs;
const li = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!((Zs = globalThis.document) != null && Zs.contentType) && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
), Hr = 3, Mn = 8;
function Ya() {
  throw new Error("https://svelte.dev/e/async_derived_orphan");
}
function Ka(t, e, n) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function Ja(t) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function Za() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function Qa(t) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function eo() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function to() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function no(t) {
  throw new Error("https://svelte.dev/e/props_invalid_value");
}
function ro() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function so() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function io() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function ao() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
function oo() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function cr(t) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function lo() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function co() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let H = !1;
function Xe(t) {
  H = t;
}
let K;
function Me(t) {
  if (t === null)
    throw cr(), rn;
  return K = t;
}
function In() {
  return Me(/* @__PURE__ */ xt(K));
}
function R(t) {
  if (H) {
    if (/* @__PURE__ */ xt(K) !== null)
      throw cr(), rn;
    K = t;
  }
}
function uo(t = 1) {
  if (H) {
    for (var e = t, n = K; e--; )
      n = /** @type {TemplateNode} */
      /* @__PURE__ */ xt(n);
    K = n;
  }
}
function Zn(t = !0) {
  for (var e = 0, n = K; ; ) {
    if (n.nodeType === Mn) {
      var r = (
        /** @type {Comment} */
        n.data
      );
      if (r === Fr) {
        if (e === 0) return n;
        e -= 1;
      } else (r === ti || r === Br || // "[1", "[2", etc. for if blocks
      r[0] === "[" && !isNaN(Number(r.slice(1)))) && (e += 1);
    }
    var s = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ xt(n)
    );
    t && n.remove(), n = s;
  }
}
function ci(t) {
  if (!t || t.nodeType !== Mn)
    throw cr(), rn;
  return (
    /** @type {Comment} */
    t.data
  );
}
function ui(t) {
  return t === this.v;
}
function fo(t, e) {
  return t != t ? e == e : t !== e || t !== null && typeof t == "object" || typeof t == "function";
}
function fi(t) {
  return !fo(t, this.v);
}
let ho = !1, be = null;
function on(t) {
  be = t;
}
function ae(t, e = !1, n) {
  be = {
    p: be,
    i: !1,
    c: null,
    e: null,
    s: t,
    x: null,
    r: (
      /** @type {Effect} */
      B
    ),
    l: null
  };
}
function oe(t) {
  var e = (
    /** @type {ComponentContext} */
    be
  ), n = e.e;
  if (n !== null) {
    e.e = null;
    for (var r of n)
      zi(r);
  }
  return t !== void 0 && (e.x = t), e.i = !0, be = e.p, t ?? /** @type {T} */
  {};
}
function di() {
  return !0;
}
let Nt = [];
function hi() {
  var t = Nt;
  Nt = [], qa(t);
}
function mt(t) {
  if (Nt.length === 0 && !_n) {
    var e = Nt;
    queueMicrotask(() => {
      e === Nt && hi();
    });
  }
  Nt.push(t);
}
function po() {
  for (; Nt.length > 0; )
    hi();
}
function pi(t) {
  var e = B;
  if (e === null)
    return F.f |= Et, t;
  if ((e.f & Ht) === 0 && (e.f & sn) === 0)
    throw t;
  kt(t, e);
}
function kt(t, e) {
  if (!(e !== null && (e.f & Ae) !== 0)) {
    for (; e !== null; ) {
      if ((e.f & xr) !== 0) {
        if ((e.f & Ht) === 0)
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
const mo = -7169;
function ee(t, e) {
  t.f = t.f & mo | e;
}
function jr(t) {
  (t.f & ze) !== 0 || t.deps === null ? ee(t, se) : ee(t, nt);
}
function mi(t) {
  if (t !== null)
    for (const e of t)
      (e.f & ce) === 0 || (e.f & Ft) === 0 || (e.f ^= Ft, mi(
        /** @type {Derived} */
        e.deps
      ));
}
function vi(t, e, n) {
  (t.f & ie) !== 0 ? e.add(t) : (t.f & nt) !== 0 && n.add(t), mi(t.deps), ee(t, se);
}
let Pn = !1;
function vo(t) {
  var e = Pn;
  try {
    return Pn = !1, [t(), Pn];
  } finally {
    Pn = e;
  }
}
function go(t) {
  let e = 0, n = Wt(0), r;
  return () => {
    Yr() && (O(n), Jr(() => (e === 0 && (r = ts(() => t(() => wn(n)))), e += 1, () => {
      mt(() => {
        e -= 1, e === 0 && (r == null || r(), r = void 0, wn(n));
      });
    })));
  };
}
var bo = an | jt;
function xo(t, e, n, r) {
  new yo(t, e, n, r);
}
var Ne, Tn, Le, At, _e, Re, me, Se, lt, Mt, _t, Kt, Nn, Sn, ct, rr, J, gi, bi, xi, kr, Wn, Hn, Er, Tr;
class yo {
  /**
   * @param {TemplateNode} node
   * @param {BoundaryProps} props
   * @param {((anchor: Node) => void)} children
   * @param {((error: unknown) => unknown) | undefined} [transform_error]
   */
  constructor(e, n, r, s) {
    z(this, J);
    /** @type {Boundary | null} */
    Z(this, "parent");
    Z(this, "is_pending", !1);
    /**
     * API-level transformError transform function. Transforms errors before they reach the `failed` snippet.
     * Inherited from parent boundary, or defaults to identity.
     * @type {(error: unknown) => unknown}
     */
    Z(this, "transform_error");
    /** @type {TemplateNode} */
    z(this, Ne);
    /** @type {TemplateNode | null} */
    z(this, Tn, H ? K : null);
    /** @type {BoundaryProps} */
    z(this, Le);
    /** @type {((anchor: Node) => void)} */
    z(this, At);
    /** @type {Effect} */
    z(this, _e);
    /** @type {Effect | null} */
    z(this, Re, null);
    /** @type {Effect | null} */
    z(this, me, null);
    /** @type {Effect | null} */
    z(this, Se, null);
    /** @type {DocumentFragment | null} */
    z(this, lt, null);
    z(this, Mt, 0);
    z(this, _t, 0);
    z(this, Kt, !1);
    /** @type {Set<Effect>} */
    z(this, Nn, /* @__PURE__ */ new Set());
    /** @type {Set<Effect>} */
    z(this, Sn, /* @__PURE__ */ new Set());
    /**
     * A source containing the number of pending async deriveds/expressions.
     * Only created if `$effect.pending()` is used inside the boundary,
     * otherwise updating the source results in needless `Batch.ensure()`
     * calls followed by no-op flushes
     * @type {Source<number> | null}
     */
    z(this, ct, null);
    z(this, rr, go(() => (L(this, ct, Wt(b(this, Mt))), () => {
      L(this, ct, null);
    })));
    var i;
    L(this, Ne, e), L(this, Le, n), L(this, At, (a) => {
      var l = (
        /** @type {Effect} */
        B
      );
      l.b = this, l.f |= xr, r(a);
    }), this.parent = /** @type {Effect} */
    B.b, this.transform_error = s ?? ((i = this.parent) == null ? void 0 : i.transform_error) ?? ((a) => a), L(this, _e, Zr(() => {
      if (H) {
        const a = (
          /** @type {Comment} */
          b(this, Tn)
        );
        In();
        const l = a.data === Br;
        if (a.data.startsWith(ms)) {
          const c = JSON.parse(a.data.slice(ms.length));
          W(this, J, bi).call(this, c);
        } else l ? W(this, J, xi).call(this) : W(this, J, gi).call(this);
      } else
        W(this, J, kr).call(this);
    }, bo)), H && L(this, Ne, K);
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(e) {
    vi(e, b(this, Nn), b(this, Sn));
  }
  /**
   * Returns `false` if the effect exists inside a boundary whose pending snippet is shown
   * @returns {boolean}
   */
  is_rendered() {
    return !this.is_pending && (!this.parent || this.parent.is_rendered());
  }
  has_pending_snippet() {
    return !!b(this, Le).pending;
  }
  /**
   * Update the source that powers `$effect.pending()` inside this boundary,
   * and controls when the current `pending` snippet (if any) is removed.
   * Do not call from inside the class
   * @param {1 | -1} d
   * @param {Batch} batch
   */
  update_pending_count(e, n) {
    W(this, J, Er).call(this, e, n), L(this, Mt, b(this, Mt) + e), !(!b(this, ct) || b(this, Kt)) && (L(this, Kt, !0), mt(() => {
      L(this, Kt, !1), b(this, ct) && ln(b(this, ct), b(this, Mt));
    }));
  }
  get_effect_pending() {
    return b(this, rr).call(this), O(
      /** @type {Source<number>} */
      b(this, ct)
    );
  }
  /** @param {unknown} error */
  error(e) {
    if (!b(this, Le).onerror && !b(this, Le).failed)
      throw e;
    D != null && D.is_fork ? (b(this, Re) && D.skip_effect(b(this, Re)), b(this, me) && D.skip_effect(b(this, me)), b(this, Se) && D.skip_effect(b(this, Se)), D.oncommit(() => {
      W(this, J, Tr).call(this, e);
    })) : W(this, J, Tr).call(this, e);
  }
}
Ne = new WeakMap(), Tn = new WeakMap(), Le = new WeakMap(), At = new WeakMap(), _e = new WeakMap(), Re = new WeakMap(), me = new WeakMap(), Se = new WeakMap(), lt = new WeakMap(), Mt = new WeakMap(), _t = new WeakMap(), Kt = new WeakMap(), Nn = new WeakMap(), Sn = new WeakMap(), ct = new WeakMap(), rr = new WeakMap(), J = new WeakSet(), gi = function() {
  try {
    L(this, Re, Pe(() => b(this, At).call(this, b(this, Ne))));
  } catch (e) {
    this.error(e);
  }
}, /**
 * @param {unknown} error The deserialized error from the server's hydration comment
 */
bi = function(e) {
  const n = b(this, Le).failed;
  n && L(this, Se, Pe(() => {
    n(
      b(this, Ne),
      () => e,
      () => () => {
      }
    );
  }));
}, xi = function() {
  const e = b(this, Le).pending;
  e && (this.is_pending = !0, L(this, me, Pe(() => e(b(this, Ne)))), mt(() => {
    var n = L(this, lt, document.createDocumentFragment()), r = et();
    n.append(r), L(this, Re, W(this, J, Hn).call(this, () => Pe(() => b(this, At).call(this, r)))), b(this, _t) === 0 && (b(this, Ne).before(n), L(this, lt, null), zt(
      /** @type {Effect} */
      b(this, me),
      () => {
        L(this, me, null);
      }
    ), W(this, J, Wn).call(
      this,
      /** @type {Batch} */
      D
    ));
  }));
}, kr = function() {
  try {
    if (this.is_pending = this.has_pending_snippet(), L(this, _t, 0), L(this, Mt, 0), L(this, Re, Pe(() => {
      b(this, At).call(this, b(this, Ne));
    })), b(this, _t) > 0) {
      var e = L(this, lt, document.createDocumentFragment());
      es(b(this, Re), e);
      const n = (
        /** @type {(anchor: Node) => void} */
        b(this, Le).pending
      );
      L(this, me, Pe(() => n(b(this, Ne))));
    } else
      W(this, J, Wn).call(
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
Wn = function(e) {
  this.is_pending = !1, e.transfer_effects(b(this, Nn), b(this, Sn));
}, /**
 * @template T
 * @param {() => T} fn
 */
Hn = function(e) {
  var n = B, r = F, s = be;
  Be(b(this, _e)), Ee(b(this, _e)), on(b(this, _e).ctx);
  try {
    return Tt.ensure(), e();
  } catch (i) {
    return pi(i), null;
  } finally {
    Be(n), Ee(r), on(s);
  }
}, /**
 * Updates the pending count associated with the currently visible pending snippet,
 * if any, such that we can replace the snippet with content once work is done
 * @param {1 | -1} d
 * @param {Batch} batch
 */
Er = function(e, n) {
  var r;
  if (!this.has_pending_snippet()) {
    this.parent && W(r = this.parent, J, Er).call(r, e, n);
    return;
  }
  L(this, _t, b(this, _t) + e), b(this, _t) === 0 && (W(this, J, Wn).call(this, n), b(this, me) && zt(b(this, me), () => {
    L(this, me, null);
  }), b(this, lt) && (b(this, Ne).before(b(this, lt)), L(this, lt, null)));
}, /**
 * @param {unknown} error
 */
Tr = function(e) {
  b(this, Re) && (xe(b(this, Re)), L(this, Re, null)), b(this, me) && (xe(b(this, me)), L(this, me, null)), b(this, Se) && (xe(b(this, Se)), L(this, Se, null)), H && (Me(
    /** @type {TemplateNode} */
    b(this, Tn)
  ), uo(), Me(Zn()));
  var n = b(this, Le).onerror;
  let r = b(this, Le).failed;
  var s = !1, i = !1;
  const a = () => {
    if (s) {
      co();
      return;
    }
    s = !0, i && ao(), b(this, Se) !== null && zt(b(this, Se), () => {
      L(this, Se, null);
    }), W(this, J, Hn).call(this, () => {
      W(this, J, kr).call(this);
    });
  }, l = (o) => {
    try {
      i = !0, n == null || n(o, a), i = !1;
    } catch (c) {
      kt(c, b(this, _e) && b(this, _e).parent);
    }
    r && L(this, Se, W(this, J, Hn).call(this, () => {
      try {
        return Pe(() => {
          var c = (
            /** @type {Effect} */
            B
          );
          c.b = this, c.f |= xr, r(
            b(this, Ne),
            () => o,
            () => a
          );
        });
      } catch (c) {
        return kt(
          c,
          /** @type {Effect} */
          b(this, _e).parent
        ), null;
      }
    }));
  };
  mt(() => {
    var o;
    try {
      o = this.transform_error(e);
    } catch (c) {
      kt(c, b(this, _e) && b(this, _e).parent);
      return;
    }
    o !== null && typeof o == "object" && typeof /** @type {any} */
    o.then == "function" ? o.then(
      l,
      /** @param {unknown} e */
      (c) => kt(c, b(this, _e) && b(this, _e).parent)
    ) : l(o);
  });
};
function _o(t, e, n, r) {
  const s = kn;
  var i = t.filter((g) => !g.settled), a = e.map(s);
  if (n.length === 0 && i.length === 0) {
    r(a);
    return;
  }
  var l = (
    /** @type {Effect} */
    B
  ), o = wo(), c = i.length === 1 ? i[0].promise : i.length > 1 ? Promise.all(i.map((g) => g.promise)) : null;
  function u(g) {
    if ((l.f & Ae) === 0) {
      o();
      try {
        r([...a, ...g]);
      } catch (y) {
        kt(y, l);
      }
      Qn();
    }
  }
  var f = yi();
  if (n.length === 0) {
    c.then(() => u([])).finally(f);
    return;
  }
  function d() {
    Promise.all(n.map((g) => /* @__PURE__ */ ko(g))).then(u).catch((g) => kt(g, l)).finally(f);
  }
  c ? c.then(() => {
    o(), d(), Qn();
  }) : d();
}
function wo() {
  var t = (
    /** @type {Effect} */
    B
  ), e = F, n = be, r = (
    /** @type {Batch} */
    D
  );
  return function(i = !0) {
    Be(t), Ee(e), on(n), i && (t.f & Ae) === 0 && (r == null || r.activate(), r == null || r.apply());
  };
}
function Qn(t = !0) {
  Be(null), Ee(null), on(null), t && (D == null || D.deactivate());
}
function yi() {
  var t = (
    /** @type {Effect} */
    B
  ), e = t.b, n = (
    /** @type {Batch} */
    D
  ), r = !!(e != null && e.is_rendered());
  return e == null || e.update_pending_count(1, n), n.increment(r, t), () => {
    e == null || e.update_pending_count(-1, n), n.decrement(r, t);
  };
}
// @__NO_SIDE_EFFECTS__
function kn(t) {
  var e = ce | ie;
  return B !== null && (B.f |= jt), {
    ctx: be,
    deps: null,
    effects: null,
    equals: ui,
    f: e,
    fn: t,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      re
    ),
    wv: 0,
    parent: B,
    ac: null
  };
}
const vn = Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function ko(t, e, n) {
  let r = (
    /** @type {Effect | null} */
    B
  );
  r === null && Ya();
  var s = (
    /** @type {Promise<V>} */
    /** @type {unknown} */
    void 0
  ), i = Wt(
    /** @type {V} */
    re
  ), a = !F, l = /* @__PURE__ */ new Set();
  return Do(() => {
    var g, y;
    var o = (
      /** @type {Effect} */
      B
    ), c = si();
    s = c.promise;
    try {
      Promise.resolve(t()).then(c.resolve, (v) => {
        v !== lr && c.reject(v);
      }).finally(Qn);
    } catch (v) {
      c.reject(v), Qn();
    }
    var u = (
      /** @type {Batch} */
      D
    );
    if (a) {
      if ((o.f & Ht) !== 0)
        var f = yi();
      if (
        // boundary can be null if the async derived is inside an $effect.root not connected to the component render tree
        (g = r.b) != null && g.is_rendered()
      )
        (y = u.async_deriveds.get(o)) == null || y.reject(vn);
      else
        for (const v of l.values())
          v.reject(vn);
      l.add(c), u.async_deriveds.set(o, c);
    }
    const d = (v, h = void 0) => {
      f == null || f(), l.delete(c), h !== vn && (u.activate(), h ? (i.f |= Et, ln(i, h)) : ((i.f & Et) !== 0 && (i.f ^= Et), ln(i, v)), u.deactivate());
    };
    c.promise.then(d, (v) => d(null, v || "unknown"));
  }), Kr(() => {
    for (const o of l)
      o.reject(vn);
  }), new Promise((o) => {
    function c(u) {
      function f() {
        u === s ? o(i) : c(s);
      }
      u.then(f, f);
    }
    c(s);
  });
}
// @__NO_SIDE_EFFECTS__
function St(t) {
  const e = /* @__PURE__ */ kn(t);
  return Ui(e), e;
}
// @__NO_SIDE_EFFECTS__
function _i(t) {
  const e = /* @__PURE__ */ kn(t);
  return e.equals = fi, e;
}
function Eo(t) {
  var e = t.effects;
  if (e !== null) {
    t.effects = null;
    for (var n = 0; n < e.length; n += 1)
      xe(
        /** @type {Effect} */
        e[n]
      );
  }
}
function Ur(t) {
  var e, n = B, r = t.parent;
  if (!gt && r !== null && t.v !== re && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (r.f & (Ae | ge)) !== 0)
    return oo(), t.v;
  Be(r);
  try {
    t.f &= ~Ft, Eo(t), e = Gi(t);
  } finally {
    Be(n);
  }
  return e;
}
function wi(t) {
  var e = Ur(t);
  if (!t.equals(e) && (t.wv = Vi(), (!(D != null && D.is_fork) || t.deps === null) && (D !== null ? (D.capture(t, e, !0), yn == null || yn.capture(t, e, !0)) : t.v = e, t.deps === null))) {
    ee(t, se);
    return;
  }
  gt || (le !== null ? (Yr() || D != null && D.is_fork) && le.set(t, e) : jr(t));
}
function To(t) {
  var e, n;
  if (t.effects !== null)
    for (const r of t.effects)
      (r.teardown || r.ac) && ((e = r.teardown) == null || e.call(r), (n = r.ac) == null || n.abort(lr), r.fn !== null && (r.teardown = Ua), r.ac = null, En(r, 0), Qr(r));
}
function ki(t) {
  if (t.effects !== null)
    for (const e of t.effects)
      e.teardown && e.fn !== null && un(e);
}
let hr = null, qt = null, D = null, yn = null, le = null, Nr = null, _n = !1, pr = !1, Gt = null, jn = null;
var gs = 0;
let No = 1;
var Jt, wt, It, Zt, Qt, en, ut, tn, we, Cn, ft, Ue, Je, nn, Ot, X, Sr, gn, Cr, Ei, Ti, Xt, So, bn;
const sr = class sr {
  constructor() {
    z(this, X);
    Z(this, "id", No++);
    /** True as soon as `#process` was called */
    z(this, Jt, !1);
    Z(this, "linked", !0);
    /** @type {Batch | null} */
    z(this, wt, null);
    /** @type {Batch | null} */
    z(this, It, null);
    /** @type {Map<Effect, ReturnType<typeof deferred<any>>>} */
    Z(this, "async_deriveds", /* @__PURE__ */ new Map());
    /**
     * The current values of any signals that are updated in this batch.
     * Tuple format: [value, is_derived] (note: is_derived is false for deriveds, too, if they were overridden via assignment)
     * They keys of this map are identical to `this.#previous`
     * @type {Map<Value, [any, boolean]>}
     */
    Z(this, "current", /* @__PURE__ */ new Map());
    /**
     * The values of any signals (sources and deriveds) that are updated in this batch _before_ those updates took place.
     * They keys of this map are identical to `this.#current`
     * @type {Map<Value, any>}
     */
    Z(this, "previous", /* @__PURE__ */ new Map());
    /**
     * When the batch is committed (and the DOM is updated), we need to remove old branches
     * and append new ones by calling the functions added inside (if/each/key/etc) blocks
     * @type {Set<(batch: Batch) => void>}
     */
    z(this, Zt, /* @__PURE__ */ new Set());
    /**
     * If a fork is discarded, we need to destroy any effects that are no longer needed
     * @type {Set<(batch: Batch) => void>}
     */
    z(this, Qt, /* @__PURE__ */ new Set());
    /**
     * The number of async effects that are currently in flight
     */
    z(this, en, 0);
    /**
     * Async effects that are currently in flight, _not_ inside a pending boundary
     * @type {Map<Effect, number>}
     */
    z(this, ut, /* @__PURE__ */ new Map());
    /**
     * A deferred that resolves when the batch is committed, used with `settled()`
     * TODO replace with Promise.withResolvers once supported widely enough
     * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
     */
    z(this, tn, null);
    /**
     * The root effects that need to be flushed
     * @type {Effect[]}
     */
    z(this, we, []);
    /**
     * Effects created while this batch was active.
     * @type {Effect[]}
     */
    z(this, Cn, []);
    /**
     * Deferred effects (which run after async work has completed) that are DIRTY
     * @type {Set<Effect>}
     */
    z(this, ft, /* @__PURE__ */ new Set());
    /**
     * Deferred effects that are MAYBE_DIRTY
     * @type {Set<Effect>}
     */
    z(this, Ue, /* @__PURE__ */ new Set());
    /**
     * A map of branches that still exist, but will be destroyed when this batch
     * is committed — we skip over these during `process`.
     * The value contains child effects that were dirty/maybe_dirty before being reset,
     * so they can be rescheduled if the branch survives.
     * @type {Map<Effect, { d: Effect[], m: Effect[] }>}
     */
    z(this, Je, /* @__PURE__ */ new Map());
    /**
     * Inverse of #skipped_branches which we need to tell prior batches to unskip them when committing
     * @type {Set<Effect>}
     */
    z(this, nn, /* @__PURE__ */ new Set());
    Z(this, "is_fork", !1);
    z(this, Ot, !1);
    qt === null ? hr = qt = this : (L(qt, It, this), L(this, wt, qt)), qt = this;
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
        ee(s, ie), n(s);
      for (s of r.m)
        ee(s, nt), n(s);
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
    e.v !== re && !this.previous.has(e) && this.previous.set(e, e.v), (e.f & Et) === 0 && (this.current.set(e, [n, r]), le == null || le.set(e, n)), this.is_fork || (e.v = n);
  }
  activate() {
    D = this;
  }
  deactivate() {
    D = null, le = null;
  }
  flush() {
    try {
      pr = !0, D = this, W(this, X, gn).call(this);
    } finally {
      gs = 0, Nr = null, Gt = null, jn = null, pr = !1, D = null, le = null, Pt.clear();
    }
  }
  discard() {
    var e;
    for (const n of b(this, Qt)) n(this);
    b(this, Qt).clear();
    for (const n of this.async_deriveds.values())
      n.reject(vn);
    W(this, X, bn).call(this), (e = b(this, tn)) == null || e.resolve();
  }
  /**
   * @param {Effect} effect
   */
  register_created_effect(e) {
    b(this, Cn).push(e);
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
    b(this, Ot) || (L(this, Ot, !0), mt(() => {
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
    return (b(this, tn) ?? L(this, tn, si())).promise;
  }
  static ensure() {
    if (D === null) {
      const e = D = new sr();
      !pr && !_n && mt(() => {
        b(e, Jt) || e.flush();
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
    var s;
    if (Nr = e, (s = e.b) != null && s.is_pending && (e.f & (sn | or | ii)) !== 0 && (e.f & Ht) === 0) {
      e.b.defer_effect(e);
      return;
    }
    for (var n = e; n.parent !== null; ) {
      n = n.parent;
      var r = n.f;
      if (Gt !== null && n === B && (F === null || (F.f & ce) === 0))
        return;
      if ((r & (vt | Ye)) !== 0) {
        if ((r & se) === 0)
          return;
        n.f ^= se;
      }
    }
    b(this, we).push(n);
  }
};
Jt = new WeakMap(), wt = new WeakMap(), It = new WeakMap(), Zt = new WeakMap(), Qt = new WeakMap(), en = new WeakMap(), ut = new WeakMap(), tn = new WeakMap(), we = new WeakMap(), Cn = new WeakMap(), ft = new WeakMap(), Ue = new WeakMap(), Je = new WeakMap(), nn = new WeakMap(), Ot = new WeakMap(), X = new WeakSet(), Sr = function() {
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
  var o, c, u, f;
  L(this, Jt, !0), gs++ > 1e3 && (W(this, X, bn).call(this), Co());
  for (const d of b(this, ft))
    b(this, Ue).delete(d), ee(d, ie), this.schedule(d);
  for (const d of b(this, Ue))
    ee(d, nt), this.schedule(d);
  const e = b(this, we);
  L(this, we, []), this.apply();
  var n = Gt = [], r = [], s = jn = [];
  for (const d of e)
    try {
      W(this, X, Cr).call(this, d, n, r);
    } catch (g) {
      throw Ci(d), W(this, X, Sr).call(this) || this.discard(), g;
    }
  if (D = null, s.length > 0) {
    var i = sr.ensure();
    for (const d of s)
      i.schedule(d);
  }
  if (Gt = null, jn = null, W(this, X, Sr).call(this)) {
    W(this, X, Xt).call(this, r), W(this, X, Xt).call(this, n);
    for (const [d, g] of b(this, Je))
      Si(d, g);
    s.length > 0 && /** @type {unknown} */
    W(o = D, X, gn).call(o);
    return;
  }
  const a = W(this, X, Ei).call(this);
  if (a) {
    W(this, X, Xt).call(this, r), W(this, X, Xt).call(this, n), W(c = a, X, Ti).call(c, this);
    return;
  }
  b(this, ft).clear(), b(this, Ue).clear();
  for (const d of b(this, Zt)) d(this);
  b(this, Zt).clear(), yn = this, bs(r), bs(n), yn = null, (u = b(this, tn)) == null || u.resolve();
  var l = (
    /** @type {Batch | null} */
    /** @type {unknown} */
    D
  );
  if (b(this, en) === 0 && (b(this, we).length === 0 || l !== null) && W(this, X, bn).call(this), b(this, we).length > 0)
    if (l !== null) {
      const d = l;
      b(d, we).push(...b(this, we).filter((g) => !b(d, we).includes(g)));
    } else
      l = this;
  l !== null && W(f = l, X, gn).call(f);
}, /**
 * Traverse the effect tree, executing effects or stashing
 * them for later execution as appropriate
 * @param {Effect} root
 * @param {Effect[]} effects
 * @param {Effect[]} render_effects
 */
Cr = function(e, n, r) {
  e.f ^= se;
  for (var s = e.first; s !== null; ) {
    var i = s.f, a = (i & (Ye | vt)) !== 0, l = a && (i & se) !== 0, o = l || (i & ge) !== 0 || b(this, Je).has(s);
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
}, Ei = function() {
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
Ti = function(e) {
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
          a & (Yt | Ve) && !this.async_deriveds.has(l) && (b(this, Ue).delete(l), ee(l, ie), this.schedule(l));
        }
      }
  };
  for (const s of this.current.keys())
    n(s);
  this.oncommit(() => e.discard()), W(r = e, X, bn).call(r), D = this, W(this, X, gn).call(this);
}, /**
 * @param {Effect[]} effects
 */
Xt = function(e) {
  for (var n = 0; n < e.length; n += 1)
    vi(e[n], b(this, ft), b(this, Ue));
}, So = function() {
  var f;
  for (let d = hr; d !== null; d = b(d, It)) {
    var e = d.id < this.id, n = [];
    for (const [g, [y, v]] of this.current) {
      if (d.current.has(g)) {
        var r = (
          /** @type {[any, boolean]} */
          d.current.get(g)[0]
        );
        if (e && y !== r)
          d.current.set(g, [y, v]);
        else
          continue;
      }
      n.push(g);
    }
    if (e)
      for (const [g, y] of this.async_deriveds) {
        const v = d.async_deriveds.get(g);
        v && y.promise.then(v.resolve).catch(v.reject);
      }
    var s = [...d.current.keys()].filter(
      (g) => !/** @type {[any, boolean]} */
      d.current.get(g)[1]
    );
    if (!(!b(d, Jt) || s.length === 0)) {
      var i = s.filter((g) => !this.current.has(g));
      if (i.length === 0)
        e && d.discard();
      else if (n.length > 0) {
        if (e)
          for (const g of b(this, nn))
            d.unskip_effect(g, (y) => {
              var v;
              (y.f & (Ve | Yt)) !== 0 ? d.schedule(y) : W(v = d, X, Xt).call(v, [y]);
            });
        d.activate();
        var a = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Map();
        for (var o of n)
          Ni(o, i, a, l);
        l = /* @__PURE__ */ new Map();
        var c = [...d.current].filter(([g, y]) => {
          const v = this.current.get(g);
          return v ? v[0] !== y[0] || v[1] !== y[1] : !0;
        }).map(([g]) => g);
        if (c.length > 0)
          for (const g of b(this, Cn))
            (g.f & (Ae | ge | Kn)) === 0 && qr(g, c, l) && ((g.f & (Yt | Ve)) !== 0 ? (ee(g, ie), d.schedule(g)) : b(d, ft).add(g));
        if (b(d, we).length > 0 && !b(d, Ot)) {
          d.apply();
          for (var u of b(d, we))
            W(f = d, X, Cr).call(f, u, [], []);
          L(d, we, []);
        }
        d.deactivate();
      }
    }
  }
}, bn = function() {
  if (this.linked) {
    var e = b(this, wt), n = b(this, It);
    e === null ? hr = n : L(e, It, n), n === null ? qt = e : L(n, wt, e), this.linked = !1;
  }
};
let Tt = sr;
function A(t) {
  var e = _n;
  _n = !0;
  try {
    for (var n; ; ) {
      if (po(), D === null)
        return (
          /** @type {T} */
          n
        );
      D.flush();
    }
  } finally {
    _n = e;
  }
}
function Co() {
  try {
    eo();
  } catch (t) {
    kt(t, Nr);
  }
}
let He = null;
function bs(t) {
  var e = t.length;
  if (e !== 0) {
    for (var n = 0; n < e; ) {
      var r = t[n++];
      if ((r.f & (Ae | ge)) === 0 && On(r) && (He = /* @__PURE__ */ new Set(), un(r), r.deps === null && r.first === null && r.nodes === null && r.teardown === null && r.ac === null && Wi(r), (He == null ? void 0 : He.size) > 0)) {
        Pt.clear();
        for (const s of He) {
          if ((s.f & (Ae | ge)) !== 0) continue;
          const i = [s];
          let a = s.parent;
          for (; a !== null; )
            He.has(a) && (He.delete(a), i.push(a)), a = a.parent;
          for (let l = i.length - 1; l >= 0; l--) {
            const o = i[l];
            (o.f & (Ae | ge)) === 0 && un(o);
          }
        }
        He.clear();
      }
    }
    He = null;
  }
}
function Ni(t, e, n, r) {
  if (!n.has(t) && (n.add(t), t.reactions !== null))
    for (const s of t.reactions) {
      const i = s.f;
      (i & ce) !== 0 ? Ni(
        /** @type {Derived} */
        s,
        e,
        n,
        r
      ) : (i & (Yt | Ve)) !== 0 && (i & ie) === 0 && qr(s, e, r) && (ee(s, ie), Vr(
        /** @type {Effect} */
        s
      ));
    }
}
function qr(t, e, n) {
  const r = n.get(t);
  if (r !== void 0) return r;
  if (t.deps !== null)
    for (const s of t.deps) {
      if (Xn.call(e, s))
        return !0;
      if ((s.f & ce) !== 0 && qr(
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
  D.schedule(t);
}
function Si(t, e) {
  if (!((t.f & Ye) !== 0 && (t.f & se) !== 0)) {
    (t.f & ie) !== 0 ? e.d.push(t) : (t.f & nt) !== 0 && e.m.push(t), ee(t, se);
    for (var n = t.first; n !== null; )
      Si(n, e), n = n.next;
  }
}
function Ci(t) {
  ee(t, se);
  for (var e = t.first; e !== null; )
    Ci(e), e = e.next;
}
let er = /* @__PURE__ */ new Set();
const Pt = /* @__PURE__ */ new Map();
let $i = !1;
function Wt(t, e) {
  var n = {
    f: 0,
    // TODO ideally we could skip this altogether, but it causes type errors
    v: t,
    reactions: null,
    equals: ui,
    rv: 0,
    wv: 0
  };
  return n;
}
// @__NO_SIDE_EFFECTS__
function je(t, e) {
  const n = Wt(t);
  return Ui(n), n;
}
// @__NO_SIDE_EFFECTS__
function Ai(t, e = !1, n = !0) {
  const r = Wt(t);
  return e || (r.equals = fi), r;
}
function $e(t, e, n = !1) {
  F !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!Ge || (F.f & Kn) !== 0) && di() && (F.f & (ce | Ve | Yt | Kn)) !== 0 && (tt === null || !tt.has(t)) && io();
  let r = n ? ht(e) : e;
  return ln(t, r, jn);
}
function ln(t, e, n = null) {
  if (!t.equals(e)) {
    Pt.set(t, gt ? e : t.v);
    var r = Tt.ensure();
    if (r.capture(t, e), (t.f & ce) !== 0) {
      const s = (
        /** @type {Derived} */
        t
      );
      (t.f & ie) !== 0 && Ur(s), le === null && jr(s);
    }
    t.wv = Vi(), Mi(t, ie, n), B !== null && (B.f & se) !== 0 && (B.f & (Ye | vt)) === 0 && (Oe === null ? Bo([t]) : Oe.push(t)), !r.is_fork && er.size > 0 && !$i && $o();
  }
  return e;
}
function $o() {
  $i = !1;
  for (const t of er) {
    (t.f & se) !== 0 && ee(t, nt);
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
  $e(t, t.v + 1);
}
function Mi(t, e, n) {
  var r = t.reactions;
  if (r !== null)
    for (var s = r.length, i = 0; i < s; i++) {
      var a = r[i], l = a.f, o = (l & ie) === 0;
      if (o && ee(a, e), (l & Kn) !== 0)
        er.add(
          /** @type {Effect} */
          a
        );
      else if ((l & ce) !== 0) {
        var c = (
          /** @type {Derived} */
          a
        );
        le == null || le.delete(c), (l & Ft) === 0 && (l & ze && (B === null || (B.f & Jn) === 0) && (a.f |= Ft), Mi(c, nt, n));
      } else if (o) {
        var u = (
          /** @type {Effect} */
          a
        );
        (l & Ve) !== 0 && He !== null && He.add(u), n !== null ? n.push(u) : Vr(u);
      }
    }
}
function ht(t) {
  if (typeof t != "object" || t === null || Dt in t)
    return t;
  const e = ri(t);
  if (e !== Ha && e !== ja)
    return t;
  var n = /* @__PURE__ */ new Map(), r = Wr(t), s = /* @__PURE__ */ je(0), i = Bt, a = (l) => {
    if (Bt === i)
      return l();
    var o = F, c = Bt;
    Ee(null), ks(i);
    var u = l();
    return Ee(o), ks(c), u;
  };
  return r && n.set("length", /* @__PURE__ */ je(
    /** @type {any[]} */
    t.length
  )), new Proxy(
    /** @type {any} */
    t,
    {
      defineProperty(l, o, c) {
        (!("value" in c) || c.configurable === !1 || c.enumerable === !1 || c.writable === !1) && ro();
        var u = n.get(o);
        return u === void 0 ? a(() => {
          var f = /* @__PURE__ */ je(c.value);
          return n.set(o, f), f;
        }) : $e(u, c.value, !0), !0;
      },
      deleteProperty(l, o) {
        var c = n.get(o);
        if (c === void 0) {
          if (o in l) {
            const u = a(() => /* @__PURE__ */ je(re));
            n.set(o, u), wn(s);
          }
        } else
          $e(c, re), wn(s);
        return !0;
      },
      get(l, o, c) {
        var g;
        if (o === Dt)
          return t;
        var u = n.get(o), f = o in l;
        if (u === void 0 && (!f || (g = Rt(l, o)) != null && g.writable) && (u = a(() => {
          var y = ht(f ? l[o] : re), v = /* @__PURE__ */ je(y);
          return v;
        }), n.set(o, u)), u !== void 0) {
          var d = O(u);
          return d === re ? void 0 : d;
        }
        return Reflect.get(l, o, c);
      },
      getOwnPropertyDescriptor(l, o) {
        var c = Reflect.getOwnPropertyDescriptor(l, o);
        if (c && "value" in c) {
          var u = n.get(o);
          u && (c.value = O(u));
        } else if (c === void 0) {
          var f = n.get(o), d = f == null ? void 0 : f.v;
          if (f !== void 0 && d !== re)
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
        if (o === Dt)
          return !0;
        var c = n.get(o), u = c !== void 0 && c.v !== re || Reflect.has(l, o);
        if (c !== void 0 || B !== null && (!u || (d = Rt(l, o)) != null && d.writable)) {
          c === void 0 && (c = a(() => {
            var g = u ? ht(l[o]) : re, y = /* @__PURE__ */ je(g);
            return y;
          }), n.set(o, c));
          var f = O(c);
          if (f === re)
            return !1;
        }
        return u;
      },
      set(l, o, c, u) {
        var m;
        var f = n.get(o), d = o in l;
        if (r && o === "length")
          for (var g = c; g < /** @type {Source<number>} */
          f.v; g += 1) {
            var y = n.get(g + "");
            y !== void 0 ? $e(y, re) : g in l && (y = a(() => /* @__PURE__ */ je(re)), n.set(g + "", y));
          }
        if (f === void 0)
          (!d || (m = Rt(l, o)) != null && m.writable) && (f = a(() => /* @__PURE__ */ je(void 0)), $e(f, ht(c)), n.set(o, f));
        else {
          d = f.v !== re;
          var v = a(() => ht(c));
          $e(f, v);
        }
        var h = Reflect.getOwnPropertyDescriptor(l, o);
        if (h != null && h.set && h.set.call(u, c), !d) {
          if (r && typeof o == "string") {
            var x = (
              /** @type {Source<number>} */
              n.get("length")
            ), p = Number(o);
            Number.isInteger(p) && p >= x.v && $e(x, p + 1);
          }
          wn(s);
        }
        return !0;
      },
      ownKeys(l) {
        O(s);
        var o = Reflect.ownKeys(l).filter((f) => {
          var d = n.get(f);
          return d === void 0 || d.v !== re;
        });
        for (var [c, u] of n)
          u.v !== re && !(c in l) && o.push(c);
        return o;
      },
      setPrototypeOf() {
        so();
      }
    }
  );
}
function xs(t) {
  try {
    if (t !== null && typeof t == "object" && Dt in t)
      return t[Dt];
  } catch {
  }
  return t;
}
function Ao(t, e) {
  return Object.is(xs(t), xs(e));
}
var ys, Ii, Oi, Li;
function $r() {
  if (ys === void 0) {
    ys = window, Ii = /Firefox/.test(navigator.userAgent);
    var t = Element.prototype, e = Node.prototype, n = Text.prototype;
    Oi = Rt(e, "firstChild").get, Li = Rt(e, "nextSibling").get, vs(t) && (t[_r] = void 0, t[Fn] = null, t[wr] = void 0, t.__e = void 0), vs(n) && (n[mn] = void 0);
  }
}
function et(t = "") {
  return document.createTextNode(t);
}
// @__NO_SIDE_EFFECTS__
function cn(t) {
  return (
    /** @type {TemplateNode | null} */
    Oi.call(t)
  );
}
// @__NO_SIDE_EFFECTS__
function xt(t) {
  return (
    /** @type {TemplateNode | null} */
    Li.call(t)
  );
}
function P(t, e) {
  if (!H)
    return /* @__PURE__ */ cn(t);
  var n = /* @__PURE__ */ cn(K);
  if (n === null)
    n = K.appendChild(et());
  else if (e && n.nodeType !== Hr) {
    var r = et();
    return n == null || n.before(r), Me(r), r;
  }
  return e && Pi(
    /** @type {Text} */
    n
  ), Me(n), n;
}
function U(t, e = 1, n = !1) {
  let r = H ? K : t;
  for (var s; e--; )
    s = r, r = /** @type {TemplateNode} */
    /* @__PURE__ */ xt(r);
  if (!H)
    return r;
  if (n) {
    if ((r == null ? void 0 : r.nodeType) !== Hr) {
      var i = et();
      return r === null ? s == null || s.after(i) : r.before(i), Me(i), i;
    }
    Pi(
      /** @type {Text} */
      r
    );
  }
  return Me(r), r;
}
function Ri(t) {
  t.textContent = "";
}
function Di() {
  return !1;
}
function Xr(t, e, n) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    n ? document.createElement(t, { is: n }) : document.createElement(t)
  );
}
function Pi(t) {
  if (
    /** @type {string} */
    t.nodeValue.length < 65536
  )
    return;
  let e = t.nextSibling;
  for (; e !== null && e.nodeType === Hr; )
    e.remove(), t.nodeValue += /** @type {string} */
    e.nodeValue, e = t.nextSibling;
}
let _s = !1;
function Mo() {
  _s || (_s = !0, document.addEventListener(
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
            (e = n[oi]) == null || e.call(n);
      });
    },
    // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
    { capture: !0 }
  ));
}
function Gr(t) {
  var e = F, n = B;
  Ee(null), Be(null);
  try {
    return t();
  } finally {
    Ee(e), Be(n);
  }
}
function Io(t) {
  B === null && (F === null && Qa(), Za()), gt && Ja();
}
function Oo(t, e) {
  var n = e.last;
  n === null ? e.last = e.first = t : (n.next = t, t.prev = n, e.last = t);
}
function st(t, e) {
  var n = B;
  n !== null && (n.f & ge) !== 0 && (t |= ge);
  var r = {
    ctx: be,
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
  D == null || D.register_created_effect(r);
  var s = r;
  if ((t & sn) !== 0)
    Gt !== null ? Gt.push(r) : Tt.ensure().schedule(r);
  else if (e !== null) {
    try {
      un(r);
    } catch (a) {
      throw xe(r), a;
    }
    s.deps === null && s.teardown === null && s.nodes === null && s.first === s.last && // either `null`, or a singular child
    (s.f & jt) === 0 && (s = s.first, (t & Ve) !== 0 && (t & an) !== 0 && s !== null && (s.f |= an));
  }
  if (s !== null && (s.parent = n, n !== null && Oo(s, n), F !== null && (F.f & ce) !== 0 && (t & vt) === 0)) {
    var i = (
      /** @type {Derived} */
      F
    );
    (i.effects ?? (i.effects = [])).push(s);
  }
  return r;
}
function Yr() {
  return F !== null && !Ge;
}
function Kr(t) {
  const e = st(or, null);
  return ee(e, se), e.teardown = t, e;
}
function ur(t) {
  Io();
  var e = (
    /** @type {Effect} */
    B.f
  ), n = !F && (e & Ye) !== 0 && be !== null && !be.i;
  if (n) {
    var r = (
      /** @type {ComponentContext} */
      be
    );
    (r.e ?? (r.e = [])).push(t);
  } else
    return zi(t);
}
function zi(t) {
  return st(sn | Xa, t);
}
function Lo(t) {
  Tt.ensure();
  const e = st(vt | jt, t);
  return () => {
    xe(e);
  };
}
function Ro(t) {
  Tt.ensure();
  const e = st(vt | jt, t);
  return (n = {}) => new Promise((r) => {
    n.outro ? zt(e, () => {
      xe(e), r(void 0);
    }) : (xe(e), r(void 0));
  });
}
function Bi(t) {
  return st(sn, t);
}
function Do(t) {
  return st(Yt | jt, t);
}
function Jr(t, e = 0) {
  return st(or | e, t);
}
function q(t, e = [], n = [], r = []) {
  _o(r, e, n, (s) => {
    st(or, () => {
      t(...s.map(O));
    });
  });
}
function Zr(t, e = 0) {
  var n = st(Ve | e, t);
  return n;
}
function Pe(t) {
  return st(Ye | jt, t);
}
function Fi(t) {
  var e = t.teardown;
  if (e !== null) {
    const n = gt, r = F;
    ws(!0), Ee(null);
    try {
      e.call(null);
    } finally {
      ws(n), Ee(r);
    }
  }
}
function Qr(t, e = !1) {
  var n = t.first;
  for (t.first = t.last = null; n !== null; ) {
    const s = n.ac;
    s !== null && Gr(() => {
      s.abort(lr);
    });
    var r = n.next;
    (n.f & vt) !== 0 ? n.parent = null : xe(n, e), n = r;
  }
}
function Po(t) {
  for (var e = t.first; e !== null; ) {
    var n = e.next;
    (e.f & Ye) === 0 && xe(e), e = n;
  }
}
function xe(t, e = !0) {
  var n = !1;
  (e || (t.f & Va) !== 0) && t.nodes !== null && t.nodes.end !== null && (zo(
    t.nodes.start,
    /** @type {TemplateNode} */
    t.nodes.end
  ), n = !0), t.f |= yr, Qr(t, e && !n), En(t, 0);
  var r = t.nodes && t.nodes.t;
  if (r !== null)
    for (const i of r)
      i.stop();
  Fi(t), t.f ^= yr, t.f |= Ae;
  var s = t.parent;
  s !== null && s.first !== null && Wi(t), t.next = t.prev = t.teardown = t.ctx = t.deps = t.fn = t.nodes = t.ac = t.b = null;
}
function zo(t, e) {
  for (; t !== null; ) {
    var n = t === e ? null : /* @__PURE__ */ xt(t);
    t.remove(), t = n;
  }
}
function Wi(t) {
  var e = t.parent, n = t.prev, r = t.next;
  n !== null && (n.next = r), r !== null && (r.prev = n), e !== null && (e.first === t && (e.first = r), e.last === t && (e.last = n));
}
function zt(t, e, n = !0) {
  var r = [];
  Hi(t, r, !0);
  var s = () => {
    n && xe(t), e && e();
  }, i = r.length;
  if (i > 0) {
    var a = () => --i || s();
    for (var l of r)
      l.out(a);
  } else
    s();
}
function Hi(t, e, n) {
  if ((t.f & ge) === 0) {
    t.f ^= ge;
    var r = t.nodes && t.nodes.t;
    if (r !== null)
      for (const l of r)
        (l.is_global || n) && e.push(l);
    for (var s = t.first; s !== null; ) {
      var i = s.next;
      if ((s.f & vt) === 0) {
        var a = (s.f & an) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (s.f & Ye) !== 0 && (t.f & Ve) !== 0;
        Hi(s, e, a ? n : !1);
      }
      s = i;
    }
  }
}
function tr(t) {
  ji(t, !0);
}
function ji(t, e) {
  if ((t.f & ge) !== 0) {
    t.f ^= ge, (t.f & se) === 0 && (ee(t, ie), Tt.ensure().schedule(t));
    for (var n = t.first; n !== null; ) {
      var r = n.next, s = (n.f & an) !== 0 || (n.f & Ye) !== 0;
      ji(n, s ? e : !1), n = r;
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
function ws(t) {
  gt = t;
}
let F = null, Ge = !1;
function Ee(t) {
  F = t;
}
let B = null;
function Be(t) {
  B = t;
}
let tt = null;
function Ui(t) {
  F !== null && (tt ?? (tt = /* @__PURE__ */ new Set())).add(t);
}
let ke = null, Te = 0, Oe = null;
function Bo(t) {
  Oe = t;
}
let qi = 1, Ct = 0, Bt = Ct;
function ks(t) {
  Bt = t;
}
function Vi() {
  return ++qi;
}
function On(t) {
  var e = t.f;
  if ((e & ie) !== 0)
    return !0;
  if (e & ce && (t.f &= ~Ft), (e & nt) !== 0) {
    for (var n = (
      /** @type {Value[]} */
      t.deps
    ), r = n.length, s = 0; s < r; s++) {
      var i = n[s];
      if (On(
        /** @type {Derived} */
        i
      ) && wi(
        /** @type {Derived} */
        i
      ), i.wv > t.wv)
        return !0;
    }
    (e & ze) !== 0 && // During time traveling we don't want to reset the status so that
    // traversal of the graph in the other batches still happens
    le === null && ee(t, se);
  }
  return !1;
}
function Xi(t, e, n = !0) {
  var r = t.reactions;
  if (r !== null && !(tt !== null && tt.has(t)))
    for (var s = 0; s < r.length; s++) {
      var i = r[s];
      (i.f & ce) !== 0 ? Xi(
        /** @type {Derived} */
        i,
        e,
        !1
      ) : e === i && (n ? ee(i, ie) : (i.f & se) !== 0 && ee(i, nt), Vr(
        /** @type {Effect} */
        i
      ));
    }
}
function Gi(t) {
  var v;
  var e = ke, n = Te, r = Oe, s = F, i = tt, a = be, l = Ge, o = Bt, c = t.f;
  ke = /** @type {null | Value[]} */
  null, Te = 0, Oe = null, F = (c & (Ye | vt)) === 0 ? t : null, tt = null, on(t.ctx), Ge = !1, Bt = ++Ct, t.ac !== null && (Gr(() => {
    t.ac.abort(lr);
  }), t.ac = null);
  try {
    t.f |= Jn;
    var u = (
      /** @type {Function} */
      t.fn
    ), f = u();
    t.f |= Ht;
    var d = t.deps, g = D == null ? void 0 : D.is_fork;
    if (ke !== null) {
      var y;
      if (g || En(t, Te), d !== null && Te > 0)
        for (d.length = Te + ke.length, y = 0; y < ke.length; y++)
          d[Te + y] = ke[y];
      else
        t.deps = d = ke;
      if (Yr() && (t.f & ze) !== 0)
        for (y = Te; y < d.length; y++)
          ((v = d[y]).reactions ?? (v.reactions = [])).push(t);
    } else !g && d !== null && Te < d.length && (En(t, Te), d.length = Te);
    if (di() && Oe !== null && !Ge && d !== null && (t.f & (ce | nt | ie)) === 0)
      for (y = 0; y < /** @type {Source[]} */
      Oe.length; y++)
        Xi(
          Oe[y],
          /** @type {Effect} */
          t
        );
    if (s !== null && s !== t) {
      if (Ct++, s.deps !== null)
        for (let h = 0; h < n; h += 1)
          s.deps[h].rv = Ct;
      if (e !== null)
        for (const h of e)
          h.rv = Ct;
      Oe !== null && (r === null ? r = Oe : r.push(.../** @type {Source[]} */
      Oe));
    }
    return (t.f & Et) !== 0 && (t.f ^= Et), f;
  } catch (h) {
    return pi(h);
  } finally {
    t.f ^= Jn, ke = e, Te = n, Oe = r, F = s, tt = i, on(a), Ge = l, Bt = o;
  }
}
function Fo(t, e) {
  let n = e.reactions;
  if (n !== null) {
    var r = Fa.call(n, t);
    if (r !== -1) {
      var s = n.length - 1;
      s === 0 ? n = e.reactions = null : (n[r] = n[s], n.pop());
    }
  }
  if (n === null && (e.f & ce) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (ke === null || !Xn.call(ke, e))) {
    var i = (
      /** @type {Derived} */
      e
    );
    (i.f & ze) !== 0 && (i.f ^= ze, i.f &= ~Ft), i.v !== re && jr(i), To(i), En(i, 0);
  }
}
function En(t, e) {
  var n = t.deps;
  if (n !== null)
    for (var r = e; r < n.length; r++)
      Fo(t, n[r]);
}
function un(t) {
  var e = t.f;
  if ((e & Ae) === 0) {
    ee(t, se);
    var n = B, r = Un;
    B = t, Un = !0;
    try {
      (e & (Ve | ii)) !== 0 ? Po(t) : Qr(t), Fi(t);
      var s = Gi(t);
      t.teardown = typeof s == "function" ? s : null, t.wv = qi;
      var i;
      ni && ho && (t.f & ie) !== 0 && t.deps;
    } finally {
      Un = r, B = n;
    }
  }
}
function O(t) {
  var e = t.f, n = (e & ce) !== 0;
  if (F !== null && !Ge) {
    var r = B !== null && (B.f & Ae) !== 0;
    if (!r && (tt === null || !tt.has(t))) {
      var s = F.deps;
      if ((F.f & Jn) !== 0)
        t.rv < Ct && (t.rv = Ct, ke === null && s !== null && s[Te] === t ? Te++ : ke === null ? ke = [t] : ke.push(t));
      else {
        F.deps ?? (F.deps = []), Xn.call(F.deps, t) || F.deps.push(t);
        var i = t.reactions;
        i === null ? t.reactions = [F] : Xn.call(i, F) || i.push(F);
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
      return ((a.f & se) === 0 && a.reactions !== null || Ki(a)) && (l = Ur(a)), Pt.set(a, l), l;
    }
    var o = (a.f & ze) === 0 && !Ge && F !== null && (Un || (F.f & ze) !== 0), c = (a.f & Ht) === 0;
    On(a) && (o && (a.f |= ze), wi(a)), o && !c && (ki(a), Yi(a));
  }
  if (le != null && le.has(t))
    return le.get(t);
  if ((t.f & Et) !== 0)
    throw t.v;
  return t.v;
}
function Yi(t) {
  if (t.f |= ze, t.deps !== null)
    for (const e of t.deps)
      (e.reactions ?? (e.reactions = [])).push(t), (e.f & ce) !== 0 && (e.f & ze) === 0 && (ki(
        /** @type {Derived} */
        e
      ), Yi(
        /** @type {Derived} */
        e
      ));
}
function Ki(t) {
  if (t.v === re) return !0;
  if (t.deps === null) return !1;
  for (const e of t.deps)
    if (Pt.has(e) || (e.f & ce) !== 0 && Ki(
      /** @type {Derived} */
      e
    ))
      return !0;
  return !1;
}
function ts(t) {
  var e = Ge;
  try {
    return Ge = !0, t();
  } finally {
    Ge = e;
  }
}
const $t = Symbol("events"), Ji = /* @__PURE__ */ new Set(), Ar = /* @__PURE__ */ new Set();
function Wo(t, e, n, r = {}) {
  function s(i) {
    if (r.capture || Mr.call(e, i), !i.cancelBubble)
      return Gr(() => n == null ? void 0 : n.call(this, i));
  }
  return t.startsWith("pointer") || t.startsWith("touch") || t === "wheel" ? mt(() => {
    e.addEventListener(t, s, r);
  }) : e.addEventListener(t, s, r), s;
}
function fr(t, e, n, r, s) {
  var i = { capture: r, passive: s }, a = Wo(t, e, n, i);
  (e === document.body || // @ts-ignore
  e === window || // @ts-ignore
  e === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
  e instanceof HTMLMediaElement) && Kr(() => {
    e.removeEventListener(t, a, i);
  });
}
function j(t, e, n) {
  (e[$t] ?? (e[$t] = {}))[t] = n;
}
function Ie(t) {
  for (var e = 0; e < t.length; e++)
    Ji.add(t[e]);
  for (var n of Ar)
    n(t);
}
let Es = null;
function Mr(t) {
  var v, h;
  var e = this, n = (
    /** @type {Node} */
    e.ownerDocument
  ), r = t.type, s = ((v = t.composedPath) == null ? void 0 : v.call(t)) || [], i = (
    /** @type {null | Element} */
    s[0] || t.target
  );
  Es = t;
  var a = 0, l = Es === t && t[$t];
  if (l) {
    var o = s.indexOf(l);
    if (o !== -1 && (e === document || e === /** @type {any} */
    window)) {
      t[$t] = e;
      return;
    }
    var c = s.indexOf(e);
    if (c === -1)
      return;
    o <= c && (a = o);
  }
  if (i = /** @type {Element} */
  s[a] || t.target, i !== e) {
    Yn(t, "currentTarget", {
      configurable: !0,
      get() {
        return i || n;
      }
    });
    var u = F, f = B;
    Ee(null), Be(null);
    try {
      for (var d, g = []; i !== null && i !== e; ) {
        try {
          var y = (h = i[$t]) == null ? void 0 : h[r];
          y != null && (!/** @type {any} */
          i.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
          // -> the target could not have been disabled because it emits the event in the first place
          t.target === i) && y.call(i, t);
        } catch (x) {
          d ? g.push(x) : d = x;
        }
        if (t.cancelBubble) break;
        a++, i = a < s.length ? (
          /** @type {Element} */
          s[a]
        ) : null;
      }
      if (d) {
        for (let x of g)
          queueMicrotask(() => {
            throw x;
          });
        throw d;
      }
    } finally {
      t[$t] = e, delete t.currentTarget, Ee(u), Be(f);
    }
  }
}
var Qs;
const mr = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  ((Qs = globalThis == null ? void 0 : globalThis.window) == null ? void 0 : Qs.trustedTypes) && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (t) => t
  })
);
function Ho(t) {
  return (
    /** @type {string} */
    (mr == null ? void 0 : mr.createHTML(t)) ?? t
  );
}
function jo(t) {
  var e = Xr("template");
  return e.innerHTML = Ho(t.replaceAll("<!>", "<!---->")), e.content;
}
function qn(t, e) {
  var n = (
    /** @type {Effect} */
    B
  );
  n.nodes === null && (n.nodes = { start: t, end: e, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function G(t, e) {
  var n = (e & Pa) !== 0, r = (e & za) !== 0, s, i = !t.startsWith("<!>");
  return () => {
    if (H)
      return qn(K, null), K;
    s === void 0 && (s = jo(i ? t : "<!>" + t), n || (s = /** @type {TemplateNode} */
    /* @__PURE__ */ cn(s)));
    var a = (
      /** @type {TemplateNode} */
      r || Ii ? document.importNode(s, !0) : s.cloneNode(!0)
    );
    if (n) {
      var l = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ cn(a)
      ), o = (
        /** @type {TemplateNode} */
        a.lastChild
      );
      qn(l, o);
    } else
      qn(a, a);
    return a;
  };
}
function V(t, e) {
  if (H) {
    var n = (
      /** @type {Effect & { nodes: EffectNodes }} */
      B
    );
    ((n.f & Ht) === 0 || n.nodes.end === null) && (n.nodes.end = K), In();
    return;
  }
  t !== null && t.before(
    /** @type {Node} */
    e
  );
}
const Uo = ["touchstart", "touchmove"];
function qo(t) {
  return Uo.includes(t);
}
function ne(t, e) {
  var n = e == null ? "" : typeof e == "object" ? `${e}` : e;
  n !== /** @type {any} */
  (t[mn] ?? (t[mn] = t.nodeValue)) && (t[mn] = n, t.nodeValue = `${n}`);
}
function ns(t, e) {
  return Zi(t, e);
}
function Vo(t, e) {
  $r(), e.intro = e.intro ?? !1;
  const n = e.target, r = H, s = K;
  try {
    for (var i = /* @__PURE__ */ cn(n); i && (i.nodeType !== Mn || /** @type {Comment} */
    i.data !== ti); )
      i = /* @__PURE__ */ xt(i);
    if (!i)
      throw rn;
    Xe(!0), Me(
      /** @type {Comment} */
      i
    );
    const a = Zi(t, { ...e, anchor: i });
    return Xe(!1), /**  @type {Exports} */
    a;
  } catch (a) {
    if (a instanceof Error && a.message.split(`
`).some((l) => l.startsWith("https://svelte.dev/e/")))
      throw a;
    return a !== rn && console.warn("Failed to hydrate: ", a), e.recover === !1 && to(), $r(), Ri(n), Xe(!1), ns(t, e);
  } finally {
    Xe(r), Me(s);
  }
}
const zn = /* @__PURE__ */ new Map();
function Zi(t, { target: e, anchor: n, props: r = {}, events: s, context: i, intro: a = !0, transformError: l }) {
  $r();
  var o = void 0, c = Ro(() => {
    var u = n ?? e.appendChild(et());
    xo(
      /** @type {TemplateNode} */
      u,
      {
        pending: () => {
        }
      },
      (g) => {
        ae({});
        var y = (
          /** @type {ComponentContext} */
          be
        );
        if (i && (y.c = i), s && (r.$$events = s), H && qn(
          /** @type {TemplateNode} */
          g,
          null
        ), o = t(g, r) || {}, H && (B.nodes.end = K, K === null || K.nodeType !== Mn || /** @type {Comment} */
        K.data !== Fr))
          throw cr(), rn;
        oe();
      },
      l
    );
    var f = /* @__PURE__ */ new Set(), d = (g) => {
      for (var y = 0; y < g.length; y++) {
        var v = g[y];
        if (!f.has(v)) {
          f.add(v);
          var h = qo(v);
          for (const m of [e, document]) {
            var x = zn.get(m);
            x === void 0 && (x = /* @__PURE__ */ new Map(), zn.set(m, x));
            var p = x.get(v);
            p === void 0 ? (m.addEventListener(v, Mr, { passive: h }), x.set(v, 1)) : x.set(v, p + 1);
          }
        }
      }
    };
    return d(ar(Ji)), Ar.add(d), () => {
      var h;
      for (var g of f)
        for (const x of [e, document]) {
          var y = (
            /** @type {Map<string, number>} */
            zn.get(x)
          ), v = (
            /** @type {number} */
            y.get(g)
          );
          --v == 0 ? (x.removeEventListener(g, Mr), y.delete(g), y.size === 0 && zn.delete(x)) : y.set(g, v);
        }
      Ar.delete(d), u !== n && ((h = u.parentNode) == null || h.removeChild(u));
    };
  });
  return Ir.set(o, c), o;
}
let Ir = /* @__PURE__ */ new WeakMap();
function Qi(t, e) {
  const n = Ir.get(t);
  return n ? (Ir.delete(t), n(e)) : Promise.resolve();
}
var qe, Ze, Ce, Lt, $n, An, ir;
class Xo {
  /**
   * @param {TemplateNode} anchor
   * @param {boolean} transition
   */
  constructor(e, n = !0) {
    /** @type {TemplateNode} */
    Z(this, "anchor");
    /** @type {Map<Batch, Key>} */
    z(this, qe, /* @__PURE__ */ new Map());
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
    z(this, Ze, /* @__PURE__ */ new Map());
    /**
     * Similar to #onscreen with respect to the keys, but contains branches that are not yet
     * in the DOM, because their insertion is deferred.
     * @type {Map<Key, Branch>}
     */
    z(this, Ce, /* @__PURE__ */ new Map());
    /**
     * Keys of effects that are currently outroing
     * @type {Set<Key>}
     */
    z(this, Lt, /* @__PURE__ */ new Set());
    /**
     * Whether to pause (i.e. outro) on change, or destroy immediately.
     * This is necessary for `<svelte:element>`
     */
    z(this, $n, !0);
    /**
     * @param {Batch} batch
     */
    z(this, An, (e) => {
      if (b(this, qe).has(e)) {
        var n = (
          /** @type {Key} */
          b(this, qe).get(e)
        ), r = b(this, Ze).get(n);
        if (r)
          tr(r), b(this, Lt).delete(n);
        else {
          var s = b(this, Ce).get(n);
          s && (tr(s.effect), b(this, Ze).set(n, s.effect), b(this, Ce).delete(n), s.fragment.lastChild.remove(), this.anchor.before(s.fragment), r = s.effect);
        }
        for (const [i, a] of b(this, qe)) {
          if (b(this, qe).delete(i), i === e)
            break;
          const l = b(this, Ce).get(a);
          l && (xe(l.effect), b(this, Ce).delete(a));
        }
        for (const [i, a] of b(this, Ze)) {
          if (i === n || b(this, Lt).has(i)) continue;
          const l = () => {
            if (Array.from(b(this, qe).values()).includes(i)) {
              var c = document.createDocumentFragment();
              es(a, c), c.append(et()), b(this, Ce).set(i, { effect: a, fragment: c });
            } else
              xe(a);
            b(this, Lt).delete(i), b(this, Ze).delete(i);
          };
          b(this, $n) || !r ? (b(this, Lt).add(i), zt(a, l, !1)) : l();
        }
      }
    });
    /**
     * @param {Batch} batch
     */
    z(this, ir, (e) => {
      b(this, qe).delete(e);
      const n = Array.from(b(this, qe).values());
      for (const [r, s] of b(this, Ce))
        n.includes(r) || (xe(s.effect), b(this, Ce).delete(r));
    });
    this.anchor = e, L(this, $n, n);
  }
  /**
   *
   * @param {any} key
   * @param {null | ((target: TemplateNode) => void)} fn
   */
  ensure(e, n) {
    var r = (
      /** @type {Batch} */
      D
    ), s = Di();
    if (n && !b(this, Ze).has(e) && !b(this, Ce).has(e))
      if (s) {
        var i = document.createDocumentFragment(), a = et();
        i.append(a), b(this, Ce).set(e, {
          effect: Pe(() => n(a)),
          fragment: i
        });
      } else
        b(this, Ze).set(
          e,
          Pe(() => n(this.anchor))
        );
    if (b(this, qe).set(r, e), s) {
      for (const [l, o] of b(this, Ze))
        l === e ? r.unskip_effect(o) : r.skip_effect(o);
      for (const [l, o] of b(this, Ce))
        l === e ? r.unskip_effect(o.effect) : r.skip_effect(o.effect);
      r.oncommit(b(this, An)), r.ondiscard(b(this, ir));
    } else
      H && (this.anchor = K), b(this, An).call(this, r);
  }
}
qe = new WeakMap(), Ze = new WeakMap(), Ce = new WeakMap(), Lt = new WeakMap(), $n = new WeakMap(), An = new WeakMap(), ir = new WeakMap();
function it(t, e, n = !1) {
  var r;
  H && (r = K, In());
  var s = new Xo(t), i = n ? an : 0;
  function a(l, o) {
    if (H) {
      var c = ci(
        /** @type {TemplateNode} */
        r
      );
      if (l !== parseInt(c.substring(1))) {
        var u = Zn();
        Me(u), s.anchor = u, Xe(!1), s.ensure(l, o), Xe(!0);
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
function ea(t, e) {
  return e;
}
function Go(t, e, n) {
  for (var r = [], s = e.length, i, a = e.length, l = 0; l < s; l++) {
    let f = e[l];
    zt(
      f,
      () => {
        if (i) {
          if (i.pending.delete(f), i.done.add(f), i.pending.size === 0) {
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
      Ri(u), u.append(c), t.items.clear();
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
      xe(e[s], n);
  }
}
var Ts;
function ta(t, e, n, r, s, i = null) {
  var a = t, l = /* @__PURE__ */ new Map(), o = (e & ei) !== 0;
  if (o) {
    var c = (
      /** @type {Element} */
      t
    );
    a = H ? Me(/* @__PURE__ */ cn(c)) : c.appendChild(et());
  }
  H && In();
  var u = null, f = /* @__PURE__ */ _i(() => {
    var m = n();
    return (
      /** @type {V[]} */
      Wr(m) ? m : m == null ? [] : ar(m)
    );
  }), d, g = /* @__PURE__ */ new Map(), y = !0;
  function v(m) {
    (p.effect.f & Ae) === 0 && (p.pending.delete(m), p.fallback = u, Yo(p, d, a, e, r), u !== null && (d.length === 0 ? (u.f & Qe) === 0 ? tr(u) : (u.f ^= Qe, xn(u, null, a)) : zt(u, () => {
      u = null;
    })));
  }
  function h(m) {
    p.pending.delete(m);
  }
  var x = Zr(() => {
    d = /** @type {V[]} */
    O(f);
    var m = d.length;
    let _ = !1;
    if (H) {
      var w = ci(a) === Br;
      w !== (m === 0) && (a = Zn(), Me(a), Xe(!1), _ = !0);
    }
    for (var E = /* @__PURE__ */ new Set(), N = (
      /** @type {Batch} */
      D
    ), k = Di(), C = 0; C < m; C += 1) {
      H && K.nodeType === Mn && /** @type {Comment} */
      K.data === Fr && (a = /** @type {Comment} */
      K, _ = !0, Xe(!1));
      var T = d[C], S = r(T, C), I = y ? null : l.get(S);
      I ? (I.v && ln(I.v, T), I.i && ln(I.i, C), k && N.unskip_effect(I.e)) : (I = Ko(
        l,
        y ? a : Ts ?? (Ts = et()),
        T,
        S,
        C,
        s,
        e,
        n
      ), y || (I.e.f |= Qe), l.set(S, I)), E.add(S);
    }
    if (m === 0 && i && !u && (y ? u = Pe(() => i(a)) : (u = Pe(() => i(Ts ?? (Ts = et()))), u.f |= Qe)), m > E.size && Ka(), H && m > 0 && Me(Zn()), !y)
      if (g.set(N, E), k) {
        for (const [Y, pe] of l)
          E.has(Y) || N.skip_effect(pe.e);
        N.oncommit(v), N.ondiscard(h);
      } else
        v(N);
    _ && Xe(!0), O(f);
  }), p = { effect: x, items: l, pending: g, outrogroups: null, fallback: u };
  y = !1, H && (a = K);
}
function fn(t) {
  for (; t !== null && (t.f & Ye) === 0; )
    t = t.next;
  return t;
}
function Yo(t, e, n, r, s) {
  var T, S, I, Y, pe, We, $, ye, ds;
  var i = (r & Ma) !== 0, a = e.length, l = t.items, o = fn(t.effect.first), c, u = null, f, d = [], g = [], y, v, h, x;
  if (i)
    for (x = 0; x < a; x += 1)
      y = e[x], v = s(y, x), h = /** @type {EachItem} */
      l.get(v).e, (h.f & Qe) === 0 && ((S = (T = h.nodes) == null ? void 0 : T.a) == null || S.measure(), (f ?? (f = /* @__PURE__ */ new Set())).add(h));
  for (x = 0; x < a; x += 1) {
    if (y = e[x], v = s(y, x), h = /** @type {EachItem} */
    l.get(v).e, t.outrogroups !== null)
      for (const ot of t.outrogroups)
        ot.pending.delete(h), ot.done.delete(h);
    if ((h.f & ge) !== 0 && (tr(h), i && ((Y = (I = h.nodes) == null ? void 0 : I.a) == null || Y.unfix(), (f ?? (f = /* @__PURE__ */ new Set())).delete(h))), (h.f & Qe) !== 0)
      if (h.f ^= Qe, h === o)
        xn(h, null, n);
      else {
        var p = u ? u.next : o;
        h === t.effect.last && (t.effect.last = h.prev), h.prev && (h.prev.next = h.next), h.next && (h.next.prev = h.prev), yt(t, u, h), yt(t, h, p), xn(h, p, n), u = h, d = [], g = [], o = fn(u.next);
        continue;
      }
    if (h !== o) {
      if (c !== void 0 && c.has(h)) {
        if (d.length < g.length) {
          var m = g[0], _;
          u = m.prev;
          var w = d[0], E = d[d.length - 1];
          for (_ = 0; _ < d.length; _ += 1)
            xn(d[_], m, n);
          for (_ = 0; _ < g.length; _ += 1)
            c.delete(g[_]);
          yt(t, w.prev, E.next), yt(t, u, w), yt(t, E, m), o = m, u = E, x -= 1, d = [], g = [];
        } else
          c.delete(h), xn(h, o, n), yt(t, h.prev, h.next), yt(t, h, u === null ? t.effect.first : u.next), yt(t, u, h), u = h;
        continue;
      }
      for (d = [], g = []; o !== null && o !== h; )
        (c ?? (c = /* @__PURE__ */ new Set())).add(o), g.push(o), o = fn(o.next);
      if (o === null)
        continue;
    }
    (h.f & Qe) === 0 && d.push(h), u = h, o = fn(h.next);
  }
  if (t.outrogroups !== null) {
    for (const ot of t.outrogroups)
      ot.pending.size === 0 && (Or(t, ar(ot.done)), (pe = t.outrogroups) == null || pe.delete(ot));
    t.outrogroups.size === 0 && (t.outrogroups = null);
  }
  if (o !== null || c !== void 0) {
    var N = [];
    if (c !== void 0)
      for (h of c)
        (h.f & ge) === 0 && N.push(h);
    for (; o !== null; )
      (o.f & ge) === 0 && o !== t.fallback && N.push(o), o = fn(o.next);
    var k = N.length;
    if (k > 0) {
      var C = (r & ei) !== 0 && a === 0 ? n : null;
      if (i) {
        for (x = 0; x < k; x += 1)
          ($ = (We = N[x].nodes) == null ? void 0 : We.a) == null || $.measure();
        for (x = 0; x < k; x += 1)
          (ds = (ye = N[x].nodes) == null ? void 0 : ye.a) == null || ds.fix();
      }
      Go(t, N, C);
    }
  }
  i && mt(() => {
    var ot, hs;
    if (f !== void 0)
      for (h of f)
        (hs = (ot = h.nodes) == null ? void 0 : ot.a) == null || hs.apply();
  });
}
function Ko(t, e, n, r, s, i, a, l) {
  var o = (a & $a) !== 0 ? (a & Ia) === 0 ? /* @__PURE__ */ Ai(n, !1, !1) : Wt(n) : null, c = (a & Aa) !== 0 ? Wt(s) : null;
  return {
    v: o,
    i: c,
    e: Pe(() => (i(e, o ?? n, c ?? s, l), () => {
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
function yt(t, e, n) {
  e === null ? t.effect.first = n : e.next = n, n === null ? t.effect.last = e : n.prev = e;
}
function na(t, e, n, r, s) {
  var l;
  H && In();
  var i = (l = e.$$slots) == null ? void 0 : l[n], a = !1;
  i === !0 && (i = e.children, a = !0), i === void 0 || i(t, a ? () => r : r);
}
function ue(t, e) {
  Bi(() => {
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
const Ns = [...` 	
\r\f \v\uFEFF`];
function Jo(t, e, n) {
  var r = t == null ? "" : "" + t;
  if (n) {
    for (var s of Object.keys(n))
      if (n[s])
        r = r ? r + " " + s : s;
      else if (r.length)
        for (var i = s.length, a = 0; (a = r.indexOf(s, a)) >= 0; ) {
          var l = a + i;
          (a === 0 || Ns.includes(r[a - 1])) && (l === r.length || Ns.includes(r[l])) ? r = (a === 0 ? "" : r.substring(0, a)) + r.substring(l + 1) : a = l;
        }
  }
  return r === "" ? null : r;
}
function Zo(t, e) {
  return t == null ? null : String(t);
}
function rs(t, e, n, r, s, i) {
  var a = (
    /** @type {any} */
    t[_r]
  );
  if (H || a !== n || a === void 0) {
    var l = Jo(n, r, i);
    (!H || l !== t.getAttribute("class")) && (l == null ? t.removeAttribute("class") : t.className = l), t[_r] = n;
  } else if (i && s !== i)
    for (var o in i) {
      var c = !!i[o];
      (s == null || c !== !!s[o]) && t.classList.toggle(o, c);
    }
  return i;
}
function ra(t, e, n, r) {
  var s = (
    /** @type {any} */
    t[wr]
  );
  if (H || s !== e) {
    var i = Zo(e);
    (!H || i !== t.getAttribute("style")) && (i == null ? t.removeAttribute("style") : t.style.cssText = i), t[wr] = e;
  }
  return r;
}
function sa(t, e, n = !1) {
  if (t.multiple) {
    if (e == null)
      return;
    if (!Wr(e))
      return lo();
    for (var r of t.options)
      r.selected = e.includes(Ss(r));
    return;
  }
  for (r of t.options) {
    var s = Ss(r);
    if (Ao(s, e)) {
      r.selected = !0;
      return;
    }
  }
  (!n || e !== void 0) && (t.selectedIndex = -1);
}
function Qo(t) {
  var e = new MutationObserver(() => {
    sa(t, t.__value);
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
function Ss(t) {
  return "__value" in t ? t.__value : t.value;
}
const el = Symbol("is custom element"), tl = Symbol("is html"), nl = li ? "link" : "LINK", rl = li ? "progress" : "PROGRESS";
function rt(t) {
  if (H) {
    var e = !1, n = () => {
      if (!e) {
        if (e = !0, t.hasAttribute("value")) {
          var r = t.value;
          Q(t, "value", null), t.value = r;
        }
        if (t.hasAttribute("checked")) {
          var s = t.checked;
          Q(t, "checked", null), t.checked = s;
        }
      }
    };
    t[oi] = n, mt(n), Mo();
  }
}
function bt(t, e) {
  var n = ss(t);
  n.value === (n.value = // treat null and undefined the same for the initial value
  e ?? void 0) || // @ts-expect-error
  // `progress` elements always need their value set when it's `0`
  t.value === e && (e !== 0 || t.nodeName !== rl) || (t.value = e ?? "");
}
function ia(t, e) {
  var n = ss(t);
  n.checked !== (n.checked = // treat null and undefined the same for the initial value
  e ?? void 0) && (t.checked = e);
}
function sl(t, e) {
  e ? t.hasAttribute("selected") || t.setAttribute("selected", "") : t.removeAttribute("selected");
}
function Q(t, e, n, r) {
  var s = ss(t);
  H && (s[e] = t.getAttribute(e), e === "src" || e === "srcset" || e === "href" && t.nodeName === nl) || s[e] !== (s[e] = n) && (e === "loading" && (t[Ga] = n), n == null ? t.removeAttribute(e) : typeof n != "string" && aa(t).includes(e) ? t[e] = n : t.setAttribute(e, n));
}
function te(t, e, n) {
  var r = F, s = B;
  let i = H;
  H && Xe(!1), Ee(null), Be(null);
  try {
    // `style` should use `set_attribute` rather than the setter
    e !== "style" && // Don't compute setters for custom elements while they aren't registered yet,
    // because during their upgrade/instantiation they might add more setters.
    // Instead, fall back to a simple "an object, then set as property" heuristic.
    (Lr.has(t.getAttribute("is") || t.nodeName) || // customElements may not be available in browser extension contexts
    !customElements || customElements.get(t.getAttribute("is") || t.nodeName.toLowerCase()) ? aa(t).includes(e) : n && typeof n == "object") ? t[e] = n : Q(t, e, n == null ? n : String(n));
  } finally {
    Ee(r), Be(s), i && Xe(!0);
  }
}
function ss(t) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    t[Fn] ?? (t[Fn] = {
      [el]: t.nodeName.includes("-"),
      [tl]: t.namespaceURI === Ba
    })
  );
}
var Lr = /* @__PURE__ */ new Map();
function aa(t) {
  var e = t.getAttribute("is") || t.nodeName, n = Lr.get(e);
  if (n) return n;
  Lr.set(e, n = []);
  for (var r, s = t, i = Element.prototype; i !== s; ) {
    r = Wa(s);
    for (var a in r)
      r[a].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      a !== "innerHTML" && a !== "textContent" && a !== "innerText" && n.push(a);
    s = ri(s);
  }
  return n;
}
function vr(t, e) {
  return t === e || (t == null ? void 0 : t[Dt]) === e;
}
function is(t = {}, e, n, r) {
  var s = (
    /** @type {ComponentContext} */
    be.r
  ), i = (
    /** @type {Effect} */
    B
  );
  return Bi(() => {
    var a, l;
    return Jr(() => {
      a = l, l = [], ts(() => {
        vr(n(...l), t) || (e(t, ...l), a && vr(n(...a), t) && e(null, ...a));
      });
    }), () => {
      let o = i;
      for (; o !== s && o.parent !== null && o.parent.f & yr; )
        o = o.parent;
      const c = () => {
        l && vr(n(...l), t) && e(null, ...l);
      }, u = o.teardown;
      o.teardown = () => {
        c(), u == null || u();
      };
    };
  }), t;
}
function M(t, e, n, r) {
  var _;
  var s = !0, i = (n & Ra) !== 0, a = (n & Da) !== 0, l = (
    /** @type {V} */
    r
  ), o = !0, c = (
    /** @type {Derived<V> | undefined} */
    void 0
  ), u = () => a && s ? (c ?? (c = /* @__PURE__ */ kn(
    /** @type {() => V} */
    r
  )), O(c)) : (o && (o = !1, l = a ? ts(
    /** @type {() => V} */
    r
  ) : (
    /** @type {V} */
    r
  )), l);
  let f;
  if (i) {
    var d = Dt in t || ai in t;
    f = ((_ = Rt(t, e)) == null ? void 0 : _.set) ?? (d && e in t ? (w) => t[e] = w : void 0);
  }
  var g, y = !1;
  i ? [g, y] = vo(() => (
    /** @type {V} */
    t[e]
  )) : g = /** @type {V} */
  t[e], g === void 0 && r !== void 0 && (g = u(), f && (no(), f(g)));
  var v;
  if (v = () => {
    var w = (
      /** @type {V} */
      t[e]
    );
    return w === void 0 ? u() : (o = !0, w);
  }, (n & La) === 0)
    return v;
  if (f) {
    var h = t.$$legacy;
    return (
      /** @type {() => V} */
      (function(w, E) {
        return arguments.length > 0 ? ((!E || h || y) && f(E ? v() : w), w) : v();
      })
    );
  }
  var x = !1, p = ((n & Oa) !== 0 ? kn : _i)(() => (x = !1, v()));
  i && O(p);
  var m = (
    /** @type {Effect} */
    B
  );
  return (
    /** @type {() => V} */
    (function(w, E) {
      if (arguments.length > 0) {
        const N = E ? O(p) : i ? ht(w) : w;
        return $e(p, N), x = !0, l !== void 0 && (l = N), w;
      }
      return gt && x || (m.f & Ae) !== 0 ? p.v : O(p);
    })
  );
}
function il(t) {
  return new al(t);
}
var dt, De;
class al {
  /**
   * @param {ComponentConstructorOptions & {
   *  component: any;
   * }} options
   */
  constructor(e) {
    /** @type {any} */
    z(this, dt);
    /** @type {Record<string, any>} */
    z(this, De);
    var i;
    var n = /* @__PURE__ */ new Map(), r = (a, l) => {
      var o = /* @__PURE__ */ Ai(l, !1, !1);
      return n.set(a, o), o;
    };
    const s = new Proxy(
      { ...e.props || {}, $$events: {} },
      {
        get(a, l) {
          return O(n.get(l) ?? r(l, Reflect.get(a, l)));
        },
        has(a, l) {
          return l === ai ? !0 : (O(n.get(l) ?? r(l, Reflect.get(a, l))), Reflect.has(a, l));
        },
        set(a, l, o) {
          return $e(n.get(l) ?? r(l, o), o), Reflect.set(a, l, o);
        }
      }
    );
    L(this, De, (e.hydrate ? Vo : ns)(e.component, {
      target: e.target,
      anchor: e.anchor,
      props: s,
      context: e.context,
      intro: e.intro ?? !1,
      recover: e.recover,
      transformError: e.transformError
    })), (!((i = e == null ? void 0 : e.props) != null && i.$$host) || e.sync === !1) && A(), L(this, dt, s.$$events);
    for (const a of Object.keys(b(this, De)))
      a === "$set" || a === "$destroy" || a === "$on" || Yn(this, a, {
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
      Qi(b(this, De));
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
let oa;
typeof HTMLElement == "function" && (oa = class extends HTMLElement {
  /**
   * @param {*} $$componentCtor
   * @param {*} $$slots
   * @param {ShadowRootInit | undefined} shadow_root_init
   */
  constructor(e, n, r) {
    super();
    /** The Svelte component constructor */
    Z(this, "$$ctor");
    /** Slots */
    Z(this, "$$s");
    /** @type {any} The Svelte component instance */
    Z(this, "$$c");
    /** Whether or not the custom element is connected */
    Z(this, "$$cn", !1);
    /** @type {Record<string, any>} Component props data */
    Z(this, "$$d", {});
    /** `true` if currently in the process of reflecting component props back to attributes */
    Z(this, "$$r", !1);
    /** @type {Record<string, CustomElementPropDefinition>} Props definition (name, reflected, type etc) */
    Z(this, "$$p_d", {});
    /** @type {Record<string, EventListenerOrEventListenerObject[]>} Event listeners */
    Z(this, "$$l", {});
    /** @type {Map<EventListenerOrEventListenerObject, Function>} Event listener unsubscribe functions */
    Z(this, "$$l_u", /* @__PURE__ */ new Map());
    /** @type {any} The managed render effect for reflecting attributes */
    Z(this, "$$me");
    /** @type {ShadowRoot | null} The ShadowRoot of the custom element */
    Z(this, "$$shadowRoot", null);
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
      const n = {}, r = ol(this);
      for (const s of this.$$s)
        s in r && (s === "default" && !this.$$d.children ? (this.$$d.children = e(s), n.default = !0) : n[s] = e(s));
      for (const s of this.attributes) {
        const i = this.$$g_p(s.name);
        i in this.$$d || (this.$$d[i] = Vn(i, s.value, this.$$p_d, "toProp"));
      }
      for (const s in this.$$p_d)
        !(s in this.$$d) && this[s] !== void 0 && (this.$$d[s] = this[s], delete this[s]);
      this.$$c = il({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: n,
          $$host: this
        }
      }), this.$$me = Lo(() => {
        Jr(() => {
          var s;
          this.$$r = !0;
          for (const i of Gn(this.$$c)) {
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
    return Gn(this.$$p_d).find(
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
function ol(t) {
  const e = {};
  return t.childNodes.forEach((n) => {
    e[
      /** @type {Element} node */
      n.slot || "default"
    ] = !0;
  }), e;
}
function fe(t, e, n, r, s, i) {
  let a = class extends oa {
    constructor() {
      super(t, n, s), this.$$p_d = e;
    }
    static get observedAttributes() {
      return Gn(e).map(
        (l) => (e[l].attribute || l).toLowerCase()
      );
    }
  };
  return Gn(e).forEach((l) => {
    Yn(a.prototype, l, {
      get() {
        return this.$$c && l in this.$$c ? this.$$c[l] : this.$$d[l];
      },
      set(o) {
        var f;
        o = Vn(l, o, e), this.$$d[l] = o;
        var c = this.$$c;
        if (c) {
          var u = (f = Rt(c, l)) == null ? void 0 : f.get;
          u ? c[l] = o : c.$set({ [l]: o });
        }
      }
    });
  }), r.forEach((l) => {
    Yn(a.prototype, l, {
      get() {
        var o;
        return (o = this.$$c) == null ? void 0 : o[l];
      }
    });
  }), t.element = /** @type {any} */
  a, a;
}
var ll = /* @__PURE__ */ G('<span class="lbl"> </span>'), cl = /* @__PURE__ */ G('<label class="xi-slider svelte-1jtks4t"><!> <input type="range" class="svelte-1jtks4t"/> <span class="val svelte-1jtks4t"> </span></label>');
const ul = {
  hash: "svelte-1jtks4t",
  code: '.xi-slider.svelte-1jtks4t {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}input[type="range"].svelte-1jtks4t {accent-color:var(--xi-accent, #3b82f6);vertical-align:middle;}.val.svelte-1jtks4t {min-width:2.5em;text-align:right;font-variant-numeric:tabular-nums;}'
};
function fl(t, e) {
  ae(e, !0), ue(t, ul);
  let n = M(e, "value", 15, 0), r = M(e, "min", 7, 0), s = M(e, "max", 7, 100), i = M(e, "step", 7, 1), a = M(e, "label", 7, ""), l = M(e, "disabled", 7, !1);
  const o = e.$$host, c = (m) => o.dispatchEvent(new CustomEvent(m, { detail: { value: n() }, bubbles: !0, composed: !0 }));
  function u(m) {
    n(Number(m.target.value)), c("input");
  }
  function f(m) {
    n(Number(m.target.value)), c("change");
  }
  var d = {
    get value() {
      return n();
    },
    set value(m = 0) {
      n(m), A();
    },
    get min() {
      return r();
    },
    set min(m = 0) {
      r(m), A();
    },
    get max() {
      return s();
    },
    set max(m = 100) {
      s(m), A();
    },
    get step() {
      return i();
    },
    set step(m = 1) {
      i(m), A();
    },
    get label() {
      return a();
    },
    set label(m = "") {
      a(m), A();
    },
    get disabled() {
      return l();
    },
    set disabled(m = !1) {
      l(m), A();
    }
  }, g = cl(), y = P(g);
  {
    var v = (m) => {
      var _ = ll(), w = P(_, !0);
      R(_), q(() => ne(w, a())), V(m, _);
    };
    it(y, (m) => {
      a() && m(v);
    });
  }
  var h = U(y, 2);
  rt(h);
  var x = U(h, 2), p = P(x, !0);
  return R(x), R(g), q(() => {
    Q(h, "min", r()), Q(h, "max", s()), Q(h, "step", i()), bt(h, n()), h.disabled = l(), ne(p, n());
  }), j("input", h, u), j("change", h, f), V(t, g), oe(d);
}
Ie(["input", "change"]);
customElements.define("xi-slider", fe(
  fl,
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
const dl = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "±", "0", "."];
function hl(t) {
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
  const i = (c, u, f) => {
    const d = t.createElement("button");
    return d.type = "button", d.className = u, d.textContent = c, d.style.cssText = [
      "min-height:3rem",
      "font-size:1.15rem",
      "cursor:pointer",
      "color:var(--xi-fg,inherit)",
      "background:var(--xi-bg,#fff)",
      "border:1px solid var(--xi-border,#ccc)",
      "border-radius:8px"
    ].join(";"), d.addEventListener("click", f), d;
  };
  for (const c of dl) s.appendChild(i(c, "xi-numpad-key", () => Cs(c, r)));
  const a = t.createElement("div");
  a.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:0.4rem;margin-top:0.4rem", a.appendChild(i("⌫", "xi-numpad-back", () => Cs("back", r)));
  const l = i("Cancel", "xi-numpad-cancel", () => nr()), o = i("OK", "xi-numpad-ok", () => pl());
  return o.style.background = "var(--xi-accent,#3b82f6)", o.style.color = "#fff", a.appendChild(l), a.appendChild(o), e.append(n, r, s, a), he.appendChild(e), he.addEventListener("click", (c) => {
    c.target === he && nr();
  }), t.body.appendChild(he), he._parts = { cap: n, disp: r }, he;
}
function Cs(t, e) {
  ve && (t === "back" ? ve.buf = ve.buf.slice(0, -1) : t === "±" ? ve.buf = ve.buf.startsWith("-") ? ve.buf.slice(1) : "-" + ve.buf : t === "." && ve.buf.includes(".") || (ve.buf += t), e.textContent = ve.buf || "0");
}
function nr() {
  he && (he.style.display = "none"), ve = null;
}
function pl() {
  if (!ve) return;
  const { buf: t, min: e, max: n, onCommit: r } = ve;
  let s = Number(t);
  if (t === "" || t === "-" || Number.isNaN(s)) return nr();
  e != null && s < e && (s = e), n != null && s > n && (s = n), nr(), r == null || r(s);
}
function la(t = {}) {
  const e = t.document || globalThis.document;
  if (!e || !e.body) return !1;
  const n = hl(e);
  return ve = {
    buf: t.value == null || t.value === "" ? "" : String(t.value),
    min: t.min,
    max: t.max,
    onCommit: t.onCommit
  }, n._parts.cap.textContent = t.label || "", n._parts.disp.textContent = ve.buf || "0", n.style.display = "flex", !0;
}
var ml = /* @__PURE__ */ G('<span class="lbl"> </span>'), vl = /* @__PURE__ */ G('<label class="xi-number svelte-1o1nngt"><!> <input type="number" class="svelte-1o1nngt"/></label>');
const gl = {
  hash: "svelte-1o1nngt",
  code: ".xi-number.svelte-1o1nngt {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}input.svelte-1o1nngt {width:6em;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);accent-color:var(--xi-accent, #3b82f6);}input.svelte-1o1nngt:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function bl(t, e) {
  ae(e, !0), ue(t, gl);
  let n = M(e, "value", 15, 0), r = M(e, "min", 7), s = M(e, "max", 7), i = M(e, "step", 7, 1), a = M(e, "label", 7, ""), l = M(e, "disabled", 7, !1), o = M(e, "numpad", 7, !1);
  const c = e.$$host, u = (_) => c.dispatchEvent(new CustomEvent(_, { detail: { value: n() }, bubbles: !0, composed: !0 })), f = (_) => _.target.value === "" ? null : Number(_.target.value);
  function d(_) {
    n(f(_)), u("input");
  }
  function g(_) {
    n(f(_)), u("change");
  }
  function y() {
    l() || o() === !1 || o() === void 0 || la({
      value: n(),
      min: r(),
      max: s(),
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
      n(_), A();
    },
    get min() {
      return r();
    },
    set min(_) {
      r(_), A();
    },
    get max() {
      return s();
    },
    set max(_) {
      s(_), A();
    },
    get step() {
      return i();
    },
    set step(_ = 1) {
      i(_), A();
    },
    get label() {
      return a();
    },
    set label(_ = "") {
      a(_), A();
    },
    get disabled() {
      return l();
    },
    set disabled(_ = !1) {
      l(_), A();
    },
    get numpad() {
      return o();
    },
    set numpad(_ = !1) {
      o(_), A();
    }
  }, h = vl(), x = P(h);
  {
    var p = (_) => {
      var w = ml(), E = P(w, !0);
      R(w), q(() => ne(E, a())), V(_, w);
    };
    it(x, (_) => {
      a() && _(p);
    });
  }
  var m = U(x, 2);
  return rt(m), R(h), q(() => {
    Q(m, "min", r()), Q(m, "max", s()), Q(m, "step", i()), bt(m, n()), m.disabled = l();
  }), j("input", m, d), j("change", m, g), fr("focus", m, y), V(t, h), oe(v);
}
Ie(["input", "change"]);
customElements.define("xi-number", fe(
  bl,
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
var xl = /* @__PURE__ */ G('<span class="lbl"> </span>'), yl = /* @__PURE__ */ G('<div class="xi-stepper svelte-1d3twln"><!> <div class="grp svelte-1d3twln"><button type="button" class="pm svelte-1d3twln" aria-label="decrement">−</button> <input type="number" class="svelte-1d3twln"/> <button type="button" class="pm svelte-1d3twln" aria-label="increment">+</button></div></div>');
const _l = {
  hash: "svelte-1d3twln",
  code: `.xi-stepper.svelte-1d3twln {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.grp.svelte-1d3twln {display:inline-flex;align-items:stretch;}.pm.svelte-1d3twln {\r
    /* big hit targets: kiosk/touch first */min-width:2.2rem;min-height:2.2rem;font-size:1.1rem;line-height:1;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);cursor:pointer;}.pm.svelte-1d3twln:first-child {border-radius:var(--xi-radius, 3px) 0 0 var(--xi-radius, 3px);}.pm.svelte-1d3twln:last-child  {border-radius:0 var(--xi-radius, 3px) var(--xi-radius, 3px) 0;}.pm.svelte-1d3twln:disabled {opacity:0.5;cursor:default;}input.svelte-1d3twln {width:4.5em;text-align:center;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-left:0;border-right:0;accent-color:var(--xi-accent, #3b82f6);-moz-appearance:textfield;}input.svelte-1d3twln::-webkit-outer-spin-button, input.svelte-1d3twln::-webkit-inner-spin-button {-webkit-appearance:none;margin:0;   /* our own +/- replace the native spinners */}input.svelte-1d3twln:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}`
};
function wl(t, e) {
  ae(e, !0), ue(t, _l);
  let n = M(e, "value", 15, 0), r = M(e, "min", 7), s = M(e, "max", 7), i = M(e, "step", 7, 1), a = M(e, "label", 7, ""), l = M(e, "disabled", 7, !1), o = M(e, "numpad", 7, !0);
  const c = e.$$host, u = () => c.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 })), f = (k) => (r() != null && k < r() && (k = r()), s() != null && k > s() && (k = s()), k), d = (k) => {
    const C = Number(i()) || 1, T = r() != null ? Number(r()) : 0;
    return f(T + Math.round((k - T) / C) * C);
  };
  function g(k) {
    l() || (n(d(Number(n() || 0) + k * (Number(i()) || 1))), u());
  }
  function y(k) {
    const C = k.target.value === "" ? null : Number(k.target.value);
    n(C == null ? C : d(C)), u();
  }
  function v() {
    l() || !o() || la({
      value: n(),
      min: r(),
      max: s(),
      label: a(),
      onCommit: (k) => {
        n(d(Number(k))), u();
      }
    });
  }
  var h = {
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
  }, x = yl(), p = P(x);
  {
    var m = (k) => {
      var C = xl(), T = P(C, !0);
      R(C), q(() => ne(T, a())), V(k, C);
    };
    it(p, (k) => {
      a() && k(m);
    });
  }
  var _ = U(p, 2), w = P(_), E = U(w, 2);
  rt(E);
  var N = U(E, 2);
  return R(_), R(x), q(() => {
    w.disabled = l(), Q(E, "min", r()), Q(E, "max", s()), Q(E, "step", i()), bt(E, n()), E.disabled = l(), N.disabled = l();
  }), j("click", w, () => g(-1)), j("change", E, y), fr("focus", E, v), j("click", N, () => g(1)), V(t, x), oe(h);
}
Ie(["click", "change"]);
customElements.define("xi-stepper", fe(
  wl,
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
var kl = /* @__PURE__ */ G('<div class="head svelte-1qzblsv"><span class="lbl"> </span><span class="val svelte-1qzblsv"> </span></div>'), El = /* @__PURE__ */ G('<div><!> <div class="track svelte-1qzblsv"><div class="fill svelte-1qzblsv"></div> <input class="h lo svelte-1qzblsv" type="range"/> <input class="h hi svelte-1qzblsv" type="range"/></div></div>');
const Tl = {
  hash: "svelte-1qzblsv",
  code: `.xi-range.svelte-1qzblsv {display:block;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-1qzblsv {display:flex;justify-content:space-between;margin-bottom:0.3rem;}.val.svelte-1qzblsv {color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}.track.svelte-1qzblsv {position:relative;height:1.6rem;}.track.svelte-1qzblsv::before {content:"";position:absolute;left:0;right:0;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-border, #ccc);}.fill.svelte-1qzblsv {position:absolute;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-accent, #3b82f6);}\r
  /* Two natives stacked on one track; only the thumbs take pointer events, so\r
     each handle stays independently draggable. */.h.svelte-1qzblsv {position:absolute;left:0;right:0;top:0;width:100%;margin:0;height:1.6rem;background:none;pointer-events:none;-webkit-appearance:none;appearance:none;}.h.svelte-1qzblsv::-webkit-slider-thumb {-webkit-appearance:none;pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;background:var(--xi-accent, #3b82f6);border:2px solid var(--xi-bg, #fff);cursor:pointer;}.h.svelte-1qzblsv::-moz-range-thumb {pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;border:2px solid var(--xi-bg, #fff);background:var(--xi-accent, #3b82f6);cursor:pointer;}.disabled.svelte-1qzblsv {opacity:0.5;}`
};
function Nl(t, e) {
  ae(e, !0), ue(t, Tl);
  let n = M(e, "low", 15, 0), r = M(e, "high", 15, 100), s = M(e, "min", 7, 0), i = M(e, "max", 7, 100), a = M(e, "step", 7, 1), l = M(e, "label", 7, ""), o = M(e, "disabled", 7, !1);
  const c = e.$$host, u = () => c.dispatchEvent(new CustomEvent("change", {
    detail: {
      low: n(),
      high: r(),
      value: { low: n(), high: r() }
    },
    bubbles: !0,
    composed: !0
  })), f = (k) => Math.min(Math.max(Number(k), Number(s())), Number(i()));
  function d(k) {
    n(Math.min(f(k.target.value), Number(r()))), u();
  }
  function g(k) {
    r(Math.max(f(k.target.value), Number(n()))), u();
  }
  const y = (k) => {
    const C = Number(i()) - Number(s());
    return C > 0 ? (Number(k) - Number(s())) / C * 100 : 0;
  };
  var v = {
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
  }, h = El();
  let x;
  var p = P(h);
  {
    var m = (k) => {
      var C = kl(), T = P(C), S = P(T, !0);
      R(T);
      var I = U(T), Y = P(I);
      R(I), R(C), q(() => {
        ne(S, l()), ne(Y, `${n() ?? ""} – ${r() ?? ""}`);
      }), V(k, C);
    };
    it(p, (k) => {
      l() && k(m);
    });
  }
  var _ = U(p, 2), w = P(_), E = U(w, 2);
  rt(E);
  var N = U(E, 2);
  return rt(N), R(_), R(h), q(
    (k, C) => {
      x = rs(h, 1, "xi-range svelte-1qzblsv", null, x, { disabled: o() }), ra(w, `left:${k ?? ""}%; right:${C ?? ""}%`), Q(E, "min", s()), Q(E, "max", i()), Q(E, "step", a()), bt(E, n()), E.disabled = o(), Q(E, "aria-label", `${l() ?? ""} low`), Q(N, "min", s()), Q(N, "max", i()), Q(N, "step", a()), bt(N, r()), N.disabled = o(), Q(N, "aria-label", `${l() ?? ""} high`);
    },
    [() => y(n()), () => 100 - y(r())]
  ), j("input", E, d), j("input", N, g), V(t, h), oe(v);
}
Ie(["input"]);
customElements.define("xi-range", fe(
  Nl,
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
var Sl = /* @__PURE__ */ G('<span class="lbl"> </span>'), Cl = /* @__PURE__ */ G('<label class="xi-toggle svelte-i81bne"><input type="checkbox" class="svelte-i81bne"/> <!></label>');
const $l = {
  hash: "svelte-i81bne",
  code: ".xi-toggle.svelte-i81bne {display:inline-flex;align-items:center;gap:0.4rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);cursor:pointer;}input.svelte-i81bne {accent-color:var(--xi-accent, #3b82f6);}"
};
function Al(t, e) {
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
    var f = (d) => {
      var g = Sl(), y = P(g, !0);
      R(g), q(() => ne(y, r())), V(d, g);
    };
    it(u, (d) => {
      r() && d(f);
    });
  }
  return R(o), q(() => {
    ia(c, n()), c.disabled = s();
  }), j("change", c, a), V(t, o), oe(l);
}
Ie(["change"]);
customElements.define("xi-toggle", fe(
  Al,
  {
    value: { reflect: !0, type: "Boolean" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
function ca(t) {
  let e = t;
  if (typeof t == "string")
    try {
      e = JSON.parse(t);
    } catch {
      e = [];
    }
  return Array.isArray(e) ? e.map((n) => n && typeof n == "object" ? { value: n.value, label: n.label ?? String(n.value) } : { value: n, label: String(n) }) : [];
}
var Ml = /* @__PURE__ */ G('<span class="lbl"> </span>'), Il = /* @__PURE__ */ G('<label class="opt svelte-i57va5"><input type="radio" class="svelte-i57va5"/> <span> </span></label>'), Ol = /* @__PURE__ */ G('<div class="xi-radio svelte-i57va5" role="radiogroup"><!> <!></div>');
const Ll = {
  hash: "svelte-i57va5",
  code: ".xi-radio.svelte-i57va5 {display:inline-flex;align-items:center;gap:0.75rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}.opt.svelte-i57va5 {display:inline-flex;align-items:center;gap:0.25rem;cursor:pointer;}input.svelte-i57va5 {accent-color:var(--xi-accent, #3b82f6);}"
};
function Rl(t, e) {
  ae(e, !0), ue(t, Ll);
  let n = M(e, "value", 15, ""), r = M(e, "options", 23, () => []), s = M(e, "label", 7, ""), i = M(e, "disabled", 7, !1), a = M(e, "name", 7, "xi-radio");
  const l = e.$$host, o = /* @__PURE__ */ St(() => ca(r()));
  function c(v) {
    n(v), l.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var u = {
    get value() {
      return n();
    },
    set value(v = "") {
      n(v), A();
    },
    get options() {
      return r();
    },
    set options(v = []) {
      r(v), A();
    },
    get label() {
      return s();
    },
    set label(v = "") {
      s(v), A();
    },
    get disabled() {
      return i();
    },
    set disabled(v = !1) {
      i(v), A();
    },
    get name() {
      return a();
    },
    set name(v = "xi-radio") {
      a(v), A();
    }
  }, f = Ol(), d = P(f);
  {
    var g = (v) => {
      var h = Ml(), x = P(h, !0);
      R(h), q(() => ne(x, s())), V(v, h);
    };
    it(d, (v) => {
      s() && v(g);
    });
  }
  var y = U(d, 2);
  return ta(y, 17, () => O(o), ea, (v, h) => {
    var x = Il(), p = P(x);
    rt(p);
    var m = U(p, 2), _ = P(m, !0);
    R(m), R(x), q(() => {
      Q(p, "name", a()), bt(p, O(h).value), ia(p, O(h).value === n()), p.disabled = i(), ne(_, O(h).label);
    }), j("change", p, () => c(O(h).value)), V(v, x);
  }), R(f), V(t, f), oe(u);
}
Ie(["change"]);
customElements.define("xi-radio", fe(
  Rl,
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
var Dl = /* @__PURE__ */ G('<span class="lbl"> </span>'), Pl = /* @__PURE__ */ G("<option> </option>"), zl = /* @__PURE__ */ G('<label class="xi-dropdown svelte-j94wed"><!> <select class="svelte-j94wed"></select></label>');
const Bl = {
  hash: "svelte-j94wed",
  code: ".xi-dropdown.svelte-j94wed {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}select.svelte-j94wed {padding:0.15rem 0.3rem;}"
};
function Fl(t, e) {
  ae(e, !0), ue(t, Bl);
  let n = M(e, "value", 15, ""), r = M(e, "options", 23, () => []), s = M(e, "label", 7, ""), i = M(e, "disabled", 7, !1);
  const a = e.$$host, l = /* @__PURE__ */ St(() => ca(r()));
  function o(v) {
    n(v.target.value), a.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var c = {
    get value() {
      return n();
    },
    set value(v = "") {
      n(v), A();
    },
    get options() {
      return r();
    },
    set options(v = []) {
      r(v), A();
    },
    get label() {
      return s();
    },
    set label(v = "") {
      s(v), A();
    },
    get disabled() {
      return i();
    },
    set disabled(v = !1) {
      i(v), A();
    }
  }, u = zl(), f = P(u);
  {
    var d = (v) => {
      var h = Dl(), x = P(h, !0);
      R(h), q(() => ne(x, s())), V(v, h);
    };
    it(f, (v) => {
      s() && v(d);
    });
  }
  var g = U(f, 2);
  ta(g, 21, () => O(l), ea, (v, h) => {
    var x = Pl(), p = P(x, !0);
    R(x);
    var m = {};
    q(() => {
      sl(x, O(h).value === n()), ne(p, O(h).label), m !== (m = O(h).value) && (x.value = (x.__value = O(h).value) ?? "");
    }), V(v, x);
  }), R(g);
  var y;
  return Qo(g), R(u), q(() => {
    g.disabled = i(), y !== (y = n()) && (g.value = (g.__value = n()) ?? "", sa(g, n()));
  }), j("change", g, o), V(t, u), oe(c);
}
Ie(["change"]);
customElements.define("xi-dropdown", fe(
  Fl,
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
var Wl = /* @__PURE__ */ G('<input class="xi-text svelte-99ps5z" type="text"/>');
const Hl = {
  hash: "svelte-99ps5z",
  code: ".xi-text.svelte-99ps5z {box-sizing:border-box;width:100%;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.3em 0.5em;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.xi-text.svelte-99ps5z:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function jl(t, e) {
  ae(e, !0), ue(t, Hl);
  let n = M(e, "value", 15, ""), r = M(e, "placeholder", 7, ""), s = M(e, "disabled", 7, !1);
  const i = e.$$host, a = (f) => i.dispatchEvent(new CustomEvent(f, { detail: { value: n() }, bubbles: !0, composed: !0 }));
  function l(f) {
    n(f.target.value), a("input");
  }
  function o(f) {
    n(f.target.value), a("change");
  }
  var c = {
    get value() {
      return n();
    },
    set value(f = "") {
      n(f), A();
    },
    get placeholder() {
      return r();
    },
    set placeholder(f = "") {
      r(f), A();
    },
    get disabled() {
      return s();
    },
    set disabled(f = !1) {
      s(f), A();
    }
  }, u = Wl();
  return rt(u), q(() => {
    bt(u, n()), Q(u, "placeholder", r()), u.disabled = s();
  }), j("input", u, l), j("change", u, o), V(t, u), oe(c);
}
Ie(["input", "change"]);
customElements.define("xi-text", fe(jl, { value: { reflect: !0 }, placeholder: {}, disabled: {} }, [], [], { mode: "open" }));
var Ul = /* @__PURE__ */ G('<span class="lbl"> </span>'), ql = /* @__PURE__ */ G('<label class="xi-file svelte-1ojiq1s"><!> <span class="wrap svelte-1ojiq1s"><input type="text" placeholder="path…" class="svelte-1ojiq1s"/> <button type="button" class="svelte-1ojiq1s">Browse…</button></span></label>');
const Vl = {
  hash: "svelte-1ojiq1s",
  code: ".xi-file.svelte-1ojiq1s {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-1ojiq1s {display:inline-flex;align-items:stretch;gap:0.3rem;min-width:0;}input.svelte-1ojiq1s {flex:1;min-width:0;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}input.svelte-1ojiq1s:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}button.svelte-1ojiq1s {min-height:2.2rem;padding:0 0.7rem;cursor:pointer;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}button.svelte-1ojiq1s:disabled {opacity:0.5;cursor:default;}"
};
function Xl(t, e) {
  ae(e, !0), ue(t, Vl);
  let n = M(e, "value", 15, ""), r = M(e, "label", 7, ""), s = M(e, "disabled", 7, !1), i = M(e, "accept", 7, "");
  const a = e.$$host, l = (x, p) => a.dispatchEvent(new CustomEvent(x, { detail: p, bubbles: !0, composed: !0 }));
  function o(x) {
    n(x.target.value), l("change", { value: n() });
  }
  function c() {
    s() || l("browse", { value: n(), accept: i() });
  }
  var u = {
    get value() {
      return n();
    },
    set value(x = "") {
      n(x), A();
    },
    get label() {
      return r();
    },
    set label(x = "") {
      r(x), A();
    },
    get disabled() {
      return s();
    },
    set disabled(x = !1) {
      s(x), A();
    },
    get accept() {
      return i();
    },
    set accept(x = "") {
      i(x), A();
    }
  }, f = ql(), d = P(f);
  {
    var g = (x) => {
      var p = Ul(), m = P(p, !0);
      R(p), q(() => ne(m, r())), V(x, p);
    };
    it(d, (x) => {
      r() && x(g);
    });
  }
  var y = U(d, 2), v = P(y);
  rt(v);
  var h = U(v, 2);
  return R(y), R(f), q(() => {
    bt(v, n()), v.disabled = s(), h.disabled = s();
  }), j("change", v, o), j("click", h, c), V(t, f), oe(u);
}
Ie(["change", "click"]);
customElements.define("xi-file", fe(
  Xl,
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
var Gl = /* @__PURE__ */ G('<span class="lbl"> </span>'), Yl = /* @__PURE__ */ G('<label class="xi-color svelte-1ba67t5"><!> <span class="wrap svelte-1ba67t5"><input type="color" class="svelte-1ba67t5"/> <code class="hex svelte-1ba67t5"> </code></span></label>');
const Kl = {
  hash: "svelte-1ba67t5",
  code: `.xi-color.svelte-1ba67t5 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-1ba67t5 {display:inline-flex;align-items:center;gap:0.4rem;}input[type="color"].svelte-1ba67t5 {\r
    /* a big square swatch — touch-friendly, and reads as a colour, not a field */width:2.2rem;height:2.2rem;padding:0;cursor:pointer;background:none;border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.hex.svelte-1ba67t5 {font-variant-numeric:tabular-nums;opacity:0.8;}`
};
function Jl(t, e) {
  ae(e, !0), ue(t, Kl);
  let n = M(e, "value", 15, "#000000"), r = M(e, "label", 7, ""), s = M(e, "disabled", 7, !1);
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
      n(x), A();
    },
    get label() {
      return r();
    },
    set label(x = "") {
      r(x), A();
    },
    get disabled() {
      return s();
    },
    set disabled(x = !1) {
      s(x), A();
    }
  }, u = Yl(), f = P(u);
  {
    var d = (x) => {
      var p = Gl(), m = P(p, !0);
      R(p), q(() => ne(m, r())), V(x, p);
    };
    it(f, (x) => {
      r() && x(d);
    });
  }
  var g = U(f, 2), y = P(g);
  rt(y);
  var v = U(y, 2), h = P(v, !0);
  return R(v), R(g), R(u), q(() => {
    bt(y, n()), y.disabled = s(), ne(h, n());
  }), j("input", y, l), j("change", y, o), V(t, u), oe(c);
}
Ie(["input", "change"]);
customElements.define("xi-color", fe(
  Jl,
  {
    value: { reflect: !0, type: "String" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
function ua() {
  return { scale: 1, panX: 0, panY: 0, imgW: 0, imgH: 0, viewW: 0, viewH: 0 };
}
function as(t, e, n) {
  return { x: (e - t.panX) / t.scale, y: (n - t.panY) / t.scale };
}
function Zl(t, e, n) {
  return { x: t.panX + e * t.scale, y: t.panY + n * t.scale };
}
const Ql = 0.05, ec = 64, tc = (t) => Math.max(Ql, Math.min(ec, t));
function Rr(t) {
  return !t.imgW || !t.imgH || !t.viewW || !t.viewH || (t.scale = Math.min(t.viewW / t.imgW, t.viewH / t.imgH) * 0.95, t.panX = (t.viewW - t.imgW * t.scale) / 2, t.panY = (t.viewH - t.imgH * t.scale) / 2), t;
}
function nc(t) {
  return t.scale = 1, t.panX = (t.viewW - t.imgW) / 2, t.panY = (t.viewH - t.imgH) / 2, t;
}
function fa(t, e, n, r) {
  const { x: s, y: i } = as(t, e, n);
  return t.scale = tc(t.scale * r), t.panX = e - s * t.scale, t.panY = n - i * t.scale, t;
}
function rc(t, e, n) {
  return t.panX += e, t.panY += n, t;
}
var sc = /* @__PURE__ */ G('<canvas class="svelte-nd4jlm"></canvas>');
const ic = {
  hash: "svelte-nd4jlm",
  code: ":host {display:block;width:100%;height:100%;}canvas.svelte-nd4jlm {width:100%;height:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:grab;touch-action:none;image-rendering:pixelated;}canvas.svelte-nd4jlm:active {cursor:grabbing;}"
};
function ac(t, e) {
  ae(e, !0), ue(t, ic);
  const n = e.$$host;
  let r;
  const s = ua();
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
  function f(w) {
    if (u(w)) {
      d(w);
      return;
    }
    const E = new Image();
    E.onload = () => d(E), E.src = typeof w == "string" ? w : w.dataUrl;
  }
  function d(w) {
    const E = !s.imgW;
    i = w, s.imgW = w.naturalWidth || w.width, s.imgH = w.naturalHeight || w.height, a = document.createElement("canvas"), a.width = s.imgW, a.height = s.imgH, a.getContext("2d").drawImage(w, 0, 0), E && Rr(s), l();
  }
  function g(w) {
    if (!i) return;
    w.preventDefault();
    const E = r.getBoundingClientRect();
    fa(s, w.clientX - E.left, w.clientY - E.top, w.deltaY < 0 ? 1.15 : 1 / 1.15), l(), c("viewchange", { scale: s.scale });
  }
  let y = null, v = !1;
  function h(w) {
    var E;
    i && (y = { x: w.clientX, y: w.clientY }, v = !1, (E = r.setPointerCapture) == null || E.call(r, w.pointerId));
  }
  function x(w) {
    if (!y) return;
    const E = w.clientX - y.x, N = w.clientY - y.y;
    (E || N) && (v = !0), rc(s, E, N), y = { x: w.clientX, y: w.clientY }, l();
  }
  function p(w) {
    y && !v && m(w), y = null;
  }
  function m(w) {
    if (!i || !a) return;
    const E = r.getBoundingClientRect(), N = as(s, w.clientX - E.left, w.clientY - E.top), k = Math.floor(N.x), C = Math.floor(N.y);
    let T = null;
    if (k >= 0 && C >= 0 && k < s.imgW && C < s.imgH) {
      const S = a.getContext("2d").getImageData(k, C, 1, 1).data;
      T = [S[0], S[1], S[2]];
    }
    c("pixelpick", { x: k, y: C, rgb: T });
  }
  ur(() => {
    n.setFrame = f, n.fit = () => {
      Rr(s), l(), c("viewchange", { scale: s.scale });
    }, n.oneToOne = () => {
      nc(s), l(), c("viewchange", { scale: s.scale });
    }, o();
    const w = new ResizeObserver(o);
    return w.observe(r), () => w.disconnect();
  });
  var _ = sc();
  is(_, (w) => r = w, () => r), fr("wheel", _, g), j("pointerdown", _, h), j("pointermove", _, x), j("pointerup", _, p), V(t, _), oe();
}
Ie(["pointerdown", "pointermove", "pointerup"]);
customElements.define("xi-image-viewer", fe(ac, {}, [], [], { mode: "open" }));
function oc() {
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
function lc() {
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
function cc() {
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
const Dr = { point: oc, rect: lc, polygon: cc };
function ju(t, e) {
  Dr[t] = e;
}
function $s(t) {
  return Dr[t] ? Dr[t]() : null;
}
var uc = /* @__PURE__ */ G('<div class="xi-editor svelte-1n508zd"><div class="bar svelte-1n508zd"><span class="lbl"> </span> <span class="spacer svelte-1n508zd"></span> <button class="cancel svelte-1n508zd">Cancel</button> <button class="commit svelte-1n508zd">Commit</button></div> <canvas class="svelte-1n508zd"></canvas></div>');
const fc = {
  hash: "svelte-1n508zd",
  code: ":host {display:block;width:100%;height:100%;}.xi-editor.svelte-1n508zd {display:flex;flex-direction:column;height:100%;}.bar.svelte-1n508zd {display:flex;align-items:center;gap:0.5rem;padding:0.35rem 0.5rem;font:13px system-ui, sans-serif;background:var(--xi-bar-bg, #1f2937);color:#e5e7eb;}.spacer.svelte-1n508zd {flex:1;}button.svelte-1n508zd {padding:0.2rem 0.7rem;border:0;border-radius:4px;cursor:pointer;font:inherit;}.commit.svelte-1n508zd {background:var(--xi-accent, #6366f1);color:#fff;}.cancel.svelte-1n508zd {background:#374151;color:#e5e7eb;}canvas.svelte-1n508zd {flex:1;width:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:crosshair;touch-action:none;image-rendering:pixelated;}"
};
function dc(t, e) {
  ae(e, !0), ue(t, fc);
  let n = M(e, "tool", 7, "rect"), r = M(e, "label", 7, "");
  const s = e.$$host;
  let i;
  const a = ua();
  let l = null, o = $s(n());
  const c = ($) => Zl(a, $.x, $.y);
  function u() {
    if (!i) return;
    const $ = i.getContext("2d");
    $ && ($.imageSmoothingEnabled = !1, $.setTransform(1, 0, 0, 1, 0, 0), $.clearRect(0, 0, i.width, i.height), l && ($.setTransform(a.scale, 0, 0, a.scale, a.panX, a.panY), $.drawImage(l, 0, 0), $.setTransform(1, 0, 0, 1, 0, 0)), o && o.draw($, c));
  }
  function f() {
    if (!i) return;
    const $ = i.getBoundingClientRect();
    i.width = Math.max(1, Math.round($.width)), i.height = Math.max(1, Math.round($.height)), a.viewW = i.width, a.viewH = i.height, u();
  }
  function d($) {
    return !!$ && typeof $ != "string" && !("dataUrl" in $) && (typeof HTMLImageElement < "u" && $ instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && $ instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && $ instanceof OffscreenCanvas || typeof ImageBitmap < "u" && $ instanceof ImageBitmap);
  }
  function g($) {
    if (d($)) {
      y($);
      return;
    }
    const ye = new Image();
    ye.onload = () => y(ye), ye.src = typeof $ == "string" ? $ : $.dataUrl;
  }
  function y($) {
    const ye = !a.imgW;
    l = $, a.imgW = $.naturalWidth || $.width, a.imgH = $.naturalHeight || $.height, ye && Rr(a), u();
  }
  function v($) {
    o = $s($) || o, u();
  }
  const h = ($) => {
    const ye = i.getBoundingClientRect();
    return as(a, $.clientX - ye.left, $.clientY - ye.top);
  };
  function x($) {
    o && (o.onDown(h($)), u());
  }
  function p($) {
    o && $.buttons && (o.onMove(h($)), u());
  }
  function m($) {
    o && (o.onUp(h($)), u());
  }
  function _($) {
    o && (o.onDbl(h($)), u());
  }
  function w($) {
    if (!l) return;
    $.preventDefault();
    const ye = i.getBoundingClientRect();
    fa(a, $.clientX - ye.left, $.clientY - ye.top, $.deltaY < 0 ? 1.15 : 1 / 1.15), u();
  }
  function E() {
    !o || !o.done() || s.dispatchEvent(new CustomEvent("commit", {
      detail: { tool: o.type, result: o.result() },
      bubbles: !0,
      composed: !0
    }));
  }
  function N() {
    s.dispatchEvent(new CustomEvent("cancel", { detail: {}, bubbles: !0, composed: !0 }));
  }
  ur(() => {
    s.setFrame = g, s.setTool = v, s.getResult = () => o && o.done() ? o.result() : null, f();
    const $ = new ResizeObserver(f);
    return $.observe(i), () => $.disconnect();
  });
  var k = {
    get tool() {
      return n();
    },
    set tool($ = "rect") {
      n($), A();
    },
    get label() {
      return r();
    },
    set label($ = "") {
      r($), A();
    }
  }, C = uc(), T = P(C), S = P(T), I = P(S, !0);
  R(S);
  var Y = U(S, 4), pe = U(Y, 2);
  R(T);
  var We = U(T, 2);
  return is(We, ($) => i = $, () => i), R(C), q(() => ne(I, r() || n())), j("click", Y, N), j("click", pe, E), j("pointerdown", We, x), j("pointermove", We, p), j("pointerup", We, m), j("dblclick", We, _), fr("wheel", We, w), V(t, C), oe(k);
}
Ie([
  "click",
  "pointerdown",
  "pointermove",
  "pointerup",
  "dblclick"
]);
customElements.define("xi-image-editor", fe(dc, { tool: {}, label: {} }, [], [], { mode: "open" }));
var hc = /* @__PURE__ */ G('<span class="ico svelte-1v6o256" aria-hidden="true"> </span>'), pc = /* @__PURE__ */ G("<button><!> <!></button>");
const mc = {
  hash: "svelte-1v6o256",
  code: ".xi-button.svelte-1v6o256 {display:inline-flex;align-items:center;gap:0.4em;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.35em 0.9em;border:1px solid transparent;border-radius:var(--xi-radius, 3px);background:var(--xi-btn-bg, #3b82f6);color:var(--xi-btn-fg, #fff);cursor:pointer;}.xi-button.svelte-1v6o256:hover {background:var(--xi-btn-hover-bg, #2f6fe0);}.xi-button.svelte-1v6o256:focus-visible {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:2px;}.xi-button.secondary.svelte-1v6o256 {background:var(--xi-btn-secondary-bg, #444);color:var(--xi-btn-secondary-fg, #fff);}.xi-button.secondary.svelte-1v6o256:hover {background:var(--xi-btn-secondary-hover-bg, #4f4f4f);}.xi-button.svelte-1v6o256:disabled {opacity:0.5;cursor:default;}.ico.svelte-1v6o256 {font-size:0.9em;line-height:1;}"
};
function vc(t, e) {
  ae(e, !0), ue(t, mc);
  let n = M(e, "secondary", 7, !1), r = M(e, "disabled", 7, !1), s = M(e, "icon", 7, "");
  const i = { add: "＋", play: "▶", "debug-stop": "■", stop: "■" }, a = /* @__PURE__ */ St(() => s() ? i[s()] ?? "" : "");
  var l = {
    get secondary() {
      return n();
    },
    set secondary(g = !1) {
      n(g), A();
    },
    get disabled() {
      return r();
    },
    set disabled(g = !1) {
      r(g), A();
    },
    get icon() {
      return s();
    },
    set icon(g = "") {
      s(g), A();
    }
  }, o = pc();
  let c;
  var u = P(o);
  {
    var f = (g) => {
      var y = hc(), v = P(y, !0);
      R(y), q(() => ne(v, O(a))), V(g, y);
    };
    it(u, (g) => {
      O(a) && g(f);
    });
  }
  var d = U(u, 2);
  return na(d, e, "default", {}), R(o), q(() => {
    c = rs(o, 1, "xi-button svelte-1v6o256", null, c, { secondary: n() }), o.disabled = r();
  }), V(t, o), oe(l);
}
customElements.define("xi-button", fe(
  vc,
  {
    secondary: { reflect: !0, type: "Boolean" },
    disabled: { reflect: !0, type: "Boolean" },
    icon: {}
  },
  ["default"],
  [],
  { mode: "open" }
));
var gc = /* @__PURE__ */ G("<span><!></span>");
const bc = {
  hash: "svelte-e9efnj",
  code: ".xi-badge.svelte-e9efnj {display:inline-flex;align-items:center;font:var(--xi-font, 11px system-ui, sans-serif);font-size:0.85em;line-height:1;padding:0.2em 0.55em;border-radius:var(--xi-radius, 3px);background:var(--xi-badge-bg, #4d4d4d);color:var(--xi-badge-fg, #fff);white-space:nowrap;}.xi-badge.counter.svelte-e9efnj {border-radius:999px;padding:0.2em 0.6em;}"
};
function xc(t, e) {
  ae(e, !0), ue(t, bc);
  let n = M(e, "variant", 7, "");
  var r = {
    get variant() {
      return n();
    },
    set variant(l = "") {
      n(l), A();
    }
  }, s = gc();
  let i;
  var a = P(s);
  return na(a, e, "default", {}), R(s), q(() => i = rs(s, 1, "xi-badge svelte-e9efnj", null, i, { counter: n() === "counter" })), V(t, s), oe(r);
}
customElements.define("xi-badge", fe(xc, { variant: { reflect: !0 } }, ["default"], [], { mode: "open" }));
var yc = /* @__PURE__ */ G('<div class="xi-trace svelte-1m1z2sd"><span class="lbl"> </span> <canvas class="svelte-1m1z2sd"></canvas> <span class="val svelte-1m1z2sd"> </span></div>');
const _c = {
  hash: "svelte-1m1z2sd",
  code: ".xi-trace.svelte-1m1z2sd {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}canvas.svelte-1m1z2sd {width:120px;height:28px;display:block;}.val.svelte-1m1z2sd {min-width:3em;text-align:right;font-variant-numeric:tabular-nums;}"
};
function wc(t, e) {
  ae(e, !0), ue(t, _c);
  let n = M(e, "key", 7, ""), r = M(e, "label", 7, ""), s = M(e, "max", 7, 60);
  const i = e.$$host;
  let a, l = /* @__PURE__ */ je(null), o = /* @__PURE__ */ je(ht([]));
  function c() {
    if (!a) return;
    const m = a.getContext && a.getContext("2d");
    if (!m) return;
    const _ = a.width = a.clientWidth || 120, w = a.height = a.clientHeight || 28;
    if (m.clearRect(0, 0, _, w), O(o).length < 2) return;
    const E = Math.min(...O(o)), N = Math.max(...O(o)), k = N - E || 1;
    m.beginPath(), O(o).forEach((C, T) => {
      const S = T / (O(o).length - 1) * (_ - 2) + 1, I = w - 2 - (C - E) / k * (w - 4);
      T ? m.lineTo(S, I) : m.moveTo(S, I);
    }), m.strokeStyle = getComputedStyle(i).getPropertyValue("--xi-accent") || "#3b82f6", m.lineWidth = 1.5, m.stroke();
  }
  function u(m) {
    const _ = m && m[n()];
    _ && ($e(l, _.value, !0), typeof _.value == "number" && Number.isFinite(_.value) && ($e(o, [...O(o), _.value].slice(-s()), !0), c()), i.dispatchEvent(new CustomEvent("sample", { detail: { value: _.value }, bubbles: !0, composed: !0 })));
  }
  ur(() => {
    i.update = u, Object.defineProperty(i, "latest", { get: () => O(l), configurable: !0 }), Object.defineProperty(i, "history", { get: () => O(o).slice(), configurable: !0 }), c();
  });
  const f = (m) => m == null ? "—" : typeof m == "number" ? Number.isInteger(m) ? m : m.toFixed(3) : String(m);
  var d = {
    get key() {
      return n();
    },
    set key(m = "") {
      n(m), A();
    },
    get label() {
      return r();
    },
    set label(m = "") {
      r(m), A();
    },
    get max() {
      return s();
    },
    set max(m = 60) {
      s(m), A();
    }
  }, g = yc(), y = P(g), v = P(y, !0);
  R(y);
  var h = U(y, 2);
  is(h, (m) => a = m, () => a);
  var x = U(h, 2), p = P(x, !0);
  return R(x), R(g), q(
    (m) => {
      ne(v, r() || n()), ne(p, m);
    },
    [() => f(O(l))]
  ), V(t, g), oe(d);
}
customElements.define("xi-trace", fe(wc, { key: {}, label: {}, max: { type: "Number" } }, [], [], { mode: "open" }));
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
const kc = 8;
function Ec(t) {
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
function Tc(t) {
  const e = t && t.frame || {}, n = {}, r = [], s = [];
  for (const i in e) {
    const a = e[i];
    if (!Array.isArray(a) || a.length !== 2) continue;
    const l = a[0], o = a[1];
    if (l !== kc) {
      n[i] = o;
      continue;
    }
    if (o instanceof Uint8Array) {
      let c;
      try {
        c = Ec(o);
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
function Nc(t) {
  if (!t || t.length < 5 || t[0] !== 88 || t[1] !== 69 || t[2] !== 88 || t[3] !== 49) return null;
  let e;
  try {
    e = new de(t, 4).read();
  } catch (n) {
    return console.warn("XEX1 decode failed", n), null;
  }
  return e && e.v === 3 ? Tc(e) : e;
}
const As = ["ran", "ok", "ng", "error"], Sc = "<async>", Cc = "<root>", Ms = (t, e) => `${t}:${e | 0}`;
function $c(t) {
  const e = t.files || [], n = (t.scopes || []).map(([v, h], x) => ({ i: x, name: v, parent: h < 0 ? null : h })), r = (v) => {
    const h = [];
    for (let x = v; x != null && x >= 0; x = n[x].parent) h.unshift(n[x]);
    return h;
  };
  for (const v of n)
    v.chain = r(v.i), v.tpl = v.chain.map((h) => h.name).join("/");
  const s = (t.sites || []).map(([v, h, x, p], m) => ({
    i: m,
    f: e[v],
    l: h,
    name: x,
    scope: p < 0 ? null : p,
    key: Ms(e[v], h),
    dup: 1
  })), i = /* @__PURE__ */ new Map();
  for (const v of s) {
    const h = `${v.scope}|${v.name}`;
    i.has(h) || i.set(h, []), i.get(h).push(v);
  }
  for (const v of i.values())
    v.sort((h, x) => h.f < x.f ? -1 : h.f > x.f ? 1 : h.l - x.l), v.forEach((h, x) => {
      h.dup = x + 1;
    });
  const a = (v) => v.dup > 1 ? `${v.name}#${v.dup}` : v.name;
  for (const v of s) {
    const h = v.scope == null ? [] : n[v.scope].chain;
    v.tpl = [...h.map((x) => x.name), a(v)].join("/");
  }
  const l = (v, h) => v == null ? "" : n[v].chain.map((x, p) => x.name === Sc ? x.name : `${x.name}[${h[p]}]`).join("/") + "/", o = (t.steps || []).map(([v, h, x, p, m, _], w) => {
    const E = s[v], N = l(E.scope, h);
    return {
      i: w,
      site: v,
      siteKey: E.key,
      f: E.f,
      l: E.l,
      name: E.name,
      tpl: E.tpl,
      chain: h,
      k: x,
      t0: p,
      dt: m,
      s: As[_] ?? "ran",
      path: N + a(E) + (x > 1 ? `~${x}` : ""),
      prefix: N
    };
  }), c = (t.csites || []).map(([v, h, x, p, m], _) => ({ i: _, f: e[v], l: h, name: x, code: p, unit: m, key: Ms(e[v], h) })), u = (t.checks || []).map(([v, h, x, p, m, _], w) => {
    const E = c[v], N = o[h];
    return {
      i: w,
      csite: v,
      siteKey: E.key,
      step: h,
      name: E.name,
      code: E.code,
      unit: E.unit,
      v: x,
      op: p,
      lim: m ?? void 0,
      ok: !!_,
      path: `${N ? N.path : Cc}:${E.name}`
    };
  }), f = (t.vals || []).map(([v, h, x]) => {
    var p;
    return { step: v, path: (p = o[v]) == null ? void 0 : p.path, k: h, v: x };
  }), d = (t.shows || []).map(([v, h, x, p, m]) => {
    var _;
    return { step: v, path: (_ = o[v]) == null ? void 0 : _.path, k: h, t: x, w: p, h: m };
  }), g = (t.iters || []).map(([v, h, x, p]) => ({
    scope: v,
    tpl: n[v].tpl,
    chain: h,
    label: x ?? null,
    s: As[p] ?? "ran",
    prefix: l(v, h)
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
    sites: s,
    csites: c,
    steps: o,
    checks: u,
    vals: f,
    shows: d,
    iters: g,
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
const da = "xi.steps";
function Ac(t) {
  if (typeof t == "string")
    try {
      const e = JSON.parse(t);
      return e && e.schema === "xi.trace/1" ? Mc(e) : !e || e.v !== 1 || !Array.isArray(e.steps) ? void 0 : e;
    } catch {
      return;
    }
}
function Mc(t) {
  const e = $c(t), n = [...e.steps].sort((s, i) => s.t0 - i.t0 || s.i - i.i).map((s) => {
    const i = { p: s.path, f: s.f, l: s.l, s: s.s === "ng" || s.s === "error" ? "ng" : "ok" };
    return s.s === "error" && (i.x = 1), i;
  }), r = { v: 1, run: e.run, steps: n };
  return e.crashed && (r.x = 1), e.trunc && (r.trunc = 1), r;
}
function Ic(t) {
  return Ac(t && t.trace);
}
const Oc = [88, 69, 88, 49];
function Lc(t, e = da) {
  let n;
  if (t instanceof Uint8Array) n = t;
  else if (t instanceof ArrayBuffer) n = new Uint8Array(t);
  else if (t && ArrayBuffer.isView(t)) n = new Uint8Array(t.buffer, t.byteOffset, t.byteLength);
  else return;
  if (n.length < 8) return;
  for (let s = 0; s < 4; s++) if (n[s] !== Oc[s]) return;
  if (!Rc(n.subarray(0, 512), e)) return;
  let r;
  try {
    r = Nc(n);
  } catch {
    return;
  }
  if (!(!r || r.channel !== e))
    return Ic(r.values);
}
function Rc(t, e) {
  const n = e.length;
  e: for (let r = 0; r + n <= t.length; r++) {
    for (let s = 0; s < n; s++) if (t[r + s] !== e.charCodeAt(s)) continue e;
    return !0;
  }
  return !1;
}
const ha = (t) => String(t || "").replace(/\\/g, "/").toLowerCase(), pa = (t) => {
  const e = String(t || "").replace(/\\/g, "/");
  return e.slice(e.lastIndexOf("/") + 1);
}, Dc = (t, e) => `${ha(t)}:${e | 0}`;
function Pr(t) {
  return t && t.x === 1 ? t.steps.find((e) => e.x === 1) : void 0;
}
class Pc {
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
    const n = ha(e);
    return this.files.has(n) || this.files.set(n, this.files.size), this.files.get(n);
  }
  _site(e, n, r, s = !1) {
    const i = String(e ?? ""), a = r | 0, l = Dc(n, a);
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
      base: pa(s.file),
      line: s.line,
      sites: s.sites.size,
      status: e.get(s.path) || "none",
      threw: n.has(s.path)
    }));
  }
}
const zc = "zh-TW";
function os(t) {
  return /^zh\b/i.test(String(t || "").trim()) ? "zh-TW" : "en";
}
const Bc = {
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
}, Fc = {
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
}, Is = { "zh-TW": Bc, en: Fc }, Wc = (t) => t === "zh-TW" || t === "en" ? t : os(t), Hc = (t) => t && typeof t == "object" && typeof t.key == "string";
function ls(t, e, n) {
  const r = Wc(t), s = Is[r][e] ?? Is[zc][e];
  return s == null ? e : n ? s.replace(/\{(\w+)\}/g, (i, a) => {
    if (!(a in n)) return i;
    const l = n[a];
    return Hc(l) ? ls(r, l.key, l.args) : String(l ?? "");
  }) : s;
}
let jc = 0;
const ma = () => Math.random().toString(36).slice(2, 10), Os = /* @__PURE__ */ new WeakMap(), Ls = (t) => {
  const e = t && t.ws;
  if (!e) return "";
  let n = Os.get(e);
  return n || (n = "web-" + ma(), Os.set(e, n)), n;
}, Uc = `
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
`, qc = { ok: "✓", ng: "✕", none: "–" };
class Vc extends HTMLElement {
  static get observedAttributes() {
    return ["lang"];
  }
  attributeChangedCallback(e, n, r) {
    e === "lang" && n !== r && (this._builtVersion = -1, this._schedule());
  }
  /** The UI language: the `lang` attribute, else navigator.language (zh-* → zh-TW, else en). */
  get locale() {
    return os(this.getAttribute("lang") || globalThis.navigator && globalThis.navigator.language || "en");
  }
  _t(e, n) {
    return ls(this.locale, e, n);
  }
  constructor() {
    super(), this._model = new Pc(), this._offs = [], this._client = null, this._owner = "xi-step-map#" + ++jc + "-" + ma(), this._subscribedOn = null, this._conn = "none", this._stale = !1, this._note = null, this._builtVersion = -1, this._btns = /* @__PURE__ */ new Map(), this._raf = 0;
    const e = this.attachShadow({ mode: "open" });
    e.innerHTML = `<style>${Uc}</style><div class="wrap">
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
    return this.getAttribute("channel") || da;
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
          session: Ls(e)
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
      session: Ls(e)
    })).catch(() => {
    }));
  }
  // ---- data ----------------------------------------------------------------
  /** A raw binary frame; returns true when it was an xi.steps trace. */
  feedFrame(e) {
    const n = Lc(e, this.channel);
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
    for (const f of r) {
      const d = this._btns.get(f.key);
      if (!d) continue;
      d.className = `node ${f.status}` + (f.threw ? " threw" : ""), d.querySelector(".ic").textContent = qc[f.status];
      const g = this._t(`hmi.${f.status}`) + (f.threw ? this._t("hmi.threw") : "");
      d.title = `${f.path} — ${g}
${f.file}:${f.line}`, d.setAttribute("aria-label", `${f.path}: ${g}`);
    }
    const s = n ? n.steps.filter((f) => f.s === "ng" && f.x !== 1).length : 0, i = Pr(n), a = (f, d) => this._t(f, d);
    this._runEl.textContent = n ? a("hmi.run", { run: n.run, n: n.steps.length }) + (n.x === 1 ? i ? a("hmi.threwIn", { step: i.p }) : a("hmi.threwBefore") : s ? a("hmi.ngCount", { n: s }) : a("hmi.allOk")) : a("hmi.noRun");
    const l = this._stale ? this._conn === "open" ? ["stale", "staleWaiting"] : ["down", "downStale"] : this._conn === "closed" ? ["down", "down"] : this._conn === "open" ? n ? ["live", "live"] : ["waiting", "waiting"] : n ? ["live", "fed"] : ["waiting", this._client ? "connecting" : "noSource"];
    this._pill.className = `pill ${l[0]}`, this._pill.textContent = a(`hmi.pill.${l[1]}`), this._wrap.classList.toggle("stale", this._stale);
    const o = this._note ? a(this._note.key, this._note.args) : "";
    this._noteEl.textContent = o + (n && n.trunc ? (o ? " · " : "") + a("hmi.trunc") : "");
    const c = e.bannerCrash(), u = Pr(c);
    this._crashEl.classList.toggle("on", !!c), this._crashEl.textContent = c ? a("hmi.crash", { run: c.run, where: u ? a("hmi.crashIn", { step: u.p, file: pa(u.f), line: u.l }) : a("hmi.threwBefore") }) : "";
  }
  _build(e) {
    this._builtVersion = this._model.version, this._btns.clear();
    const n = this.ownerDocument || document;
    if (this._body.replaceChildren(), !e.length) {
      const i = n.createElement("div");
      i.className = "empty", i.innerHTML = this._t("hmi.empty", { channel: Rs(this.channel), sink: Rs(this.sink) }), this._body.appendChild(i);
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
const Rs = (t) => String(t).replace(/[&<>"']/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[e]);
customElements.get("xi-step-map") || customElements.define("xi-step-map", Vc);
const Xc = 4003, Gc = /\d+\.\d+\.\d+/;
function Ds(t, e) {
  const n = t && typeof t.code == "number" ? t.code : null, r = t && t.reason || "";
  return e && e.busy ? { busy: !0, code: n, reason: "single-client-busy" } : n === Xc || /single-client-busy/i.test(r) ? { busy: !0, code: n, reason: r || "single-client-busy" } : { busy: !1, code: n, reason: r };
}
class Uu {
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
        const f = u && u.headers && u.headers["x-xi-reason"];
        a = {
          statusCode: u && u.statusCode,
          reason: f,
          busy: u && u.statusCode === 503 && f === "single-client-busy"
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
        const u = Ds(c, a);
        this._emit("close", u);
        const f = new Error(u.busy ? "single-client-busy: another client owns the backend" : "connection failed before open");
        f.busy = u.busy, f.reason = u.reason, f.code = u.code, f.beforeOpen = !0, r(f);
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
        this._emit("close", Ds(c, a));
      }, s.onopen = async () => {
        i = !0, this._emit("open", { url: this.url });
        try {
          if (e.checkVersion) {
            const c = await this.cmd("version"), u = c && c.version, f = e.checkVersion === !0 ? Gc : e.checkVersion;
            if (!(typeof f == "function" ? f(c) : f instanceof RegExp ? f.test(u) : u === f)) {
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
function Yc(t) {
  return t && typeof t == "object" && !Array.isArray(t) ? { ...t, type: "status" } : { type: "status", value: t };
}
function Kc(t) {
  return !!(t && t.type === "exchange" && t.cmd);
}
const Ps = "__xi_vscode_state__";
function Jc(t = {}) {
  const { client: e, instance: n, onSend: r } = t, s = t.win || globalThis;
  if (!e || typeof e.exchange != "function")
    throw new Error("createVsCodeApi: opts.client needs an exchange(instance, cmd) method");
  if (!n) throw new Error("createVsCodeApi: opts.instance (the panel's instance id) is required");
  return {
    // The panel's ONLY outbound channel. Non-exchange messages are ignored (the
    // real host bridge only forwards exchange; other verbs are host details).
    postMessage(i) {
      if (Kc(i)) {
        if (r)
          try {
            r(i.cmd);
          } catch {
          }
        Promise.resolve().then(() => e.exchange(n, i.cmd)).then((a) => s.postMessage(Yc(a), "*")).catch((a) => s.postMessage({ type: "status", error: String(a && a.message || a) }, "*"));
      }
    },
    getState() {
      try {
        const i = s.sessionStorage && s.sessionStorage.getItem(Ps);
        return i ? JSON.parse(i) : null;
      } catch {
        return null;
      }
    },
    setState(i) {
      try {
        s.sessionStorage && s.sessionStorage.setItem(Ps, JSON.stringify(i));
      } catch {
      }
      return i;
    }
  };
}
function qu(t = {}) {
  const e = t.win || globalThis, n = Jc(t), r = e.acquireVsCodeApi;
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
const zs = {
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
}, cs = /* @__PURE__ */ new Map();
function Zc(t, e) {
  cs.set(t, e);
}
function Vu(t) {
  cs.delete(t);
}
function Qc(t, e, { label: n, min: r, max: s, step: i }, a) {
  const l = t.createElement(e);
  n && l.setAttribute("label", n);
  for (const [o, c] of [["min", r], ["max", s], ["step", i]])
    c != null && l.setAttribute(o, String(c));
  return l.addEventListener("change", (o) => a(o.detail.value, l)), l;
}
async function Xu(t, e) {
  const { client: n, instance: r, widgets: s } = e, i = t.ownerDocument || globalThis.document, a = await n.getInstanceDef(r) || {}, l = a.$schema;
  if (!l) return null;
  const o = {};
  for (const [p, m] of Object.entries(a))
    p !== "$schema" && p !== "$v" && p !== "$rev" && (o[p] = m);
  const c = [], u = [], f = async (p, m) => {
    o[p] = m;
    try {
      await n.setInstanceDef(r, { ...o });
    } catch {
    }
    t.dispatchEvent(new CustomEvent("xi-change", { detail: { key: p, value: m }, bubbles: !0 }));
  }, d = (p, m) => {
    m.span && (p.style.gridColumn = `span ${m.span}`), m.rows && (p.style.gridRow = `span ${m.rows}`);
  }, g = (p, m) => {
    if (p) {
      if (p.type === "control") return x(p, m);
      if (p.type === "tabs" || p.children && p.children.some((_) => _.type === "tab"))
        return y(p, m);
      if (p.type === "grid") return v(p, m);
      if (p.type === "section") return h(p, m);
      for (const _ of p.children || []) g(_, m);
    }
  }, y = (p, m) => {
    const _ = (p.children || []).filter((k) => k.type === "tab"), w = i.createElement("div");
    w.className = "xi-tabs";
    const E = i.createElement("div");
    E.className = "xi-tabbar";
    const N = [];
    _.forEach((k, C) => {
      const T = i.createElement("button");
      T.className = "xi-tab", T.type = "button", T.textContent = k.title || `Tab ${C + 1}`;
      const S = i.createElement("div");
      S.className = "xi-tabpanel", S.style.display = C === 0 ? "" : "none", C === 0 && T.classList.add("active"), T.addEventListener("click", () => {
        N.forEach((I, Y) => {
          I.panel.style.display = Y === C ? "" : "none", I.btn.classList.toggle("active", Y === C);
        });
      });
      for (const I of k.children || []) g(I, S);
      E.appendChild(T), w.appendChild(S), N.push({ btn: T, panel: S });
    }), w.insertBefore(E, w.firstChild), m.appendChild(w);
  }, v = (p, m) => {
    const _ = i.createElement("div");
    _.className = "xi-grid", _.style.display = "grid", _.style.gridTemplateColumns = `repeat(${p.columns || 12}, 1fr)`;
    for (const w of p.children || []) g(w, _);
    m.appendChild(_);
  }, h = (p, m) => {
    const _ = i.createElement("section");
    if (_.className = "xi-section", p.collapsed && (_.dataset.collapsed = "1"), p.title) {
      const E = i.createElement("h3");
      E.className = "xi-section-title", E.textContent = p.title, _.appendChild(E);
    }
    const w = i.createElement("div");
    w.className = "xi-section-body";
    for (const E of p.children || []) g(E, w);
    _.appendChild(w), d(_, p), m.appendChild(_);
  }, x = (p, m) => {
    const _ = p.widget, w = s && _ in s ? s[_] : cs.get(_);
    if (typeof w == "function") {
      const T = w(p, { doc: i, client: n, instance: r, state: o, pushDef: f }), S = T && T.el ? T : { el: T };
      if (!S.el) return;
      d(S.el, p), m.appendChild(S.el), S.update && c.push({ update: S.update }), S.destroy && u.push(S.destroy);
      return;
    }
    const E = typeof w == "string";
    if (!E && (_ === "title" || _ === "label")) {
      const T = i.createElement(_ === "title" ? "h4" : "p");
      T.className = _ === "title" ? "xi-title" : "xi-label", T.textContent = p.label || "", d(T, p), m.appendChild(T);
      return;
    }
    if (!E && _ === "divider") {
      const T = i.createElement("hr");
      T.className = "xi-divider", m.appendChild(T);
      return;
    }
    if (!E && _ === "readout") {
      const T = i.createElement("div");
      T.className = "xi-readout";
      const S = i.createElement("div");
      S.className = "xi-readout-k", S.textContent = p.label || p.key || "";
      const I = i.createElement("div");
      I.className = "xi-readout-v", I.textContent = String(o[p.key] ?? ""), T.appendChild(S), T.appendChild(I), d(T, p), p.key && c.push({ el: I, key: p.key, readout: !0 }), m.appendChild(T);
      return;
    }
    if (!E && _ === "view") {
      const T = i.createElement("div");
      T.className = "xi-view", p.channel && (T.dataset.channel = p.channel), p.label && T.setAttribute("label", p.label), d(T, p), m.appendChild(T);
      return;
    }
    if (!E && _ === "button") {
      const T = i.createElement("button");
      T.className = "xi-button", T.type = "button", T.textContent = p.label || p.command || "", T.addEventListener("click", () => {
        n.exchangeInstance && n.exchangeInstance(r, { command: p.command });
      }), d(T, p), m.appendChild(T);
      return;
    }
    if (!E && _ === "range") {
      const T = i.createElement("xi-range");
      p.label && T.setAttribute("label", p.label);
      for (const [I, Y] of [["min", p.min], ["max", p.max], ["step", p.step]])
        Y != null && T.setAttribute(I, String(Y));
      p.sem && T.setAttribute("data-sem", p.sem), T.addEventListener("change", (I) => {
        const { low: Y, high: pe } = I.detail || {};
        p.key && Y != null && (o[p.key] = Y), p.key2 && pe != null && (o[p.key2] = pe), f(p.key, o[p.key]);
      });
      const S = i.createElement("div");
      S.className = "xi-control", S.appendChild(T), d(S, p), m.appendChild(S), p.key in o && (T.low = o[p.key]), p.key2 in o && (T.high = o[p.key2]), c.push({ el: T, key: p.key, key2: p.key2, range: !0 });
      return;
    }
    if (!E && !(_ in zs)) {
      const T = i.createElement("div");
      T.className = "xi-missing", T.style.cssText = "border:1px dashed #d97706;border-radius:6px;padding:8px 10px;font-size:12px;opacity:.85", T.textContent = `⚠ no component for widget "${_}"` + (p.key ? ` (key: ${p.key})` : "") + ` — wire it with registerWidget("${_}", …)`, d(T, p), m.appendChild(T);
      return;
    }
    const N = E ? w : zs[_], k = Qc(i, N, {
      label: p.label,
      min: p.min,
      max: p.max,
      step: p.step
    }, (T) => f(p.key, T));
    p.sem && k.setAttribute("data-sem", p.sem), N !== `xi-${_}` && k.setAttribute("data-widget", _), _ === "numpad" && k.setAttribute("numpad", "");
    const C = i.createElement("div");
    C.className = "xi-control", C.appendChild(k), d(C, p), m.appendChild(C), p.options != null && (k.options = p.options), p.key in o && (k.value = o[p.key]), c.push({ el: k, key: p.key });
  };
  return t.innerHTML = "", g(l, t), {
    async refresh() {
      const p = await n.getInstanceDef(r) || {};
      for (const [m, _] of Object.entries(p))
        m !== "$schema" && m !== "$v" && m !== "$rev" && (o[m] = _);
      for (const m of c) {
        if (m.update) {
          m.update(o);
          continue;
        }
        if (m.range) {
          m.key in o && (m.el.low = o[m.key]), m.key2 in o && (m.el.high = o[m.key2]);
          continue;
        }
        m.key in o && (m.readout ? m.el.textContent = String(o[m.key]) : m.el.value = o[m.key]);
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
const eu = {
  slider: "xi-slider",
  number: "xi-number",
  toggle: "xi-toggle",
  radio: "xi-radio",
  dropdown: "xi-dropdown",
  text: "xi-text"
};
function va(t, e, n) {
  const r = eu[e.type] || "xi-number", s = t.createElement(r);
  e.label && s.setAttribute("label", e.label);
  for (const i of ["min", "max", "step"]) e[i] != null && s.setAttribute(i, String(e[i]));
  return s.addEventListener("change", (i) => n(i.detail.value, s)), s;
}
function tu(t, { section: e = "Config", tag: n = "control" } = {}) {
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
async function Gu(t, e) {
  const { client: n, instance: r, sectionFilter: s } = e, i = t.ownerDocument || globalThis.document, a = await n.getInstanceDef(r) || {}, l = { ...a }, o = e.descriptor && e.descriptor.length ? e.descriptor : tu(a), c = [];
  t.innerHTML = "";
  for (const u of o) {
    if (s && !s(u)) continue;
    const f = i.createElement("section");
    if (f.className = "xi-section", f.dataset.tag = u.tag || "control", u.section) {
      const d = i.createElement("h3");
      d.className = "xi-section-title", d.textContent = u.section, f.appendChild(d);
    }
    for (const d of u.controls || []) {
      const g = va(i, d, async (v) => {
        l[d.key] = v;
        try {
          await n.setInstanceDef(r, { ...l });
        } catch {
        }
        t.dispatchEvent(new CustomEvent("xi-change", { detail: { key: d.key, value: v }, bubbles: !0 }));
      }), y = i.createElement("div");
      y.className = "xi-control", y.appendChild(g), f.appendChild(y), d.options != null && (g.options = d.options), d.key in l && (g.value = l[d.key]), c.push({ el: g, key: d.key });
    }
    t.appendChild(f);
  }
  return {
    // Re-read the def from the backend and push values back into the controls.
    async refresh() {
      const u = await n.getInstanceDef(r) || {};
      Object.assign(l, u);
      for (const { el: f, key: d } of c) d in l && (f.value = l[d]);
    },
    destroy() {
      t.innerHTML = "";
    }
  };
}
function nu(t = []) {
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
function Yu(t, e) {
  const { client: n, params: r, section: s = "Parameters", values: i = {} } = e, a = t.ownerDocument || globalThis.document, l = nu(r), o = { ...i };
  for (const f of l) !(f.key in o) && f.default !== void 0 && (o[f.key] = f.default);
  const c = [];
  t.innerHTML = "";
  const u = a.createElement("section");
  if (u.className = "xi-section", u.dataset.tag = "param", s) {
    const f = a.createElement("h3");
    f.className = "xi-section-title", f.textContent = s, u.appendChild(f);
  }
  for (const f of l) {
    const d = va(a, f, async (y) => {
      o[f.key] = y;
      try {
        await n.setParam(f.key, y);
      } catch {
      }
      t.dispatchEvent(new CustomEvent("xi-param", { detail: { name: f.key, value: y }, bubbles: !0 }));
    }), g = a.createElement("div");
    g.className = "xi-control", g.appendChild(d), u.appendChild(g), f.options != null && (d.options = f.options), f.key in o && (d.value = o[f.key]), c.push({ el: d, key: f.key });
  }
  return t.appendChild(u), {
    setValues(f) {
      Object.assign(o, f);
      for (const { el: d, key: g } of c) g in o && (d.value = o[g]);
    },
    values() {
      return { ...o };
    },
    destroy() {
      t.innerHTML = "";
    }
  };
}
const Bs = -(2n ** 63n), Fs = 2n ** 63n - 1n, Ws = 2n ** 64n - 1n, ru = 64, su = 2146959360, iu = 0;
class au {
  constructor(e, n) {
    this.code = e, this.data = n;
  }
}
class ga extends Error {
  constructor(e) {
    super(e), this.name = new.target.name;
  }
}
class ba extends ga {
}
class ou extends ba {
}
class pt extends ga {
}
class dn extends pt {
}
class lu extends pt {
}
class Hs extends pt {
}
class js extends pt {
}
class cu extends pt {
}
new TextEncoder();
function Us(t, e) {
  const n = Number(t >> 32n & 0xffffffffn), r = Number(t & 0xffffffffn);
  e.u32(n), e.u32(r);
}
function qs(t, e) {
  if (e.u8(203), Number.isNaN(t)) {
    e.u32(su), e.u32(iu);
    return;
  }
  const n = new DataView(new ArrayBuffer(8));
  n.setFloat64(0, t, !1), e.bytes(new Uint8Array(n.buffer));
}
function uu(t, { maxDepth: e = ru, allowExt: n = [] } = {}) {
  const r = new du(t, e, new Set(n)), s = r.readValue(0);
  if (r.off !== r.b.length)
    throw new lu(`${r.b.length - r.off} trailing byte(s) after the top-level value`);
  return s;
}
const fu = new TextDecoder("utf-8", { fatal: !1 });
class du {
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
    return fu.decode(this.b.subarray(n, n + e));
  }
  _readBin(e) {
    const n = this._need(e);
    return this.b.slice(n, n + e);
  }
  _readExt(e) {
    const n = Number(this._int(1)), r = this._need(e);
    if (!this.allowExt.has(n)) throw new cu(`ext type ${n} rejected (not in allowExt)`);
    return new au(n, this.b.slice(r, r + e));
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
      if (typeof i != "string") throw new js(`canonical map keys must be string, got ${typeof i}`);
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
        qs(this.dv.getFloat32(s, !1), n);
        return;
      }
      case 203: {
        const s = this._need(8);
        qs(this.dv.getFloat64(s, !1), n);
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
    throw new ba("the default canonical writer cannot emit ext types");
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
      else throw new js(`canonical map keys must be string (marker 0x${i.toString(16)})`);
      hn(a, r), this.transcodeValue(n + 1, r);
    }
  }
}
function Ke(t, e) {
  if (t >= Bs && t <= Fs) {
    e.u8(211);
    const n = t < 0n ? (1n << 64n) + t : t;
    Us(n, e);
  } else if (t > Fs && t <= Ws)
    e.u8(207), Us(t, e);
  else
    throw new ou(`integer ${t} is outside the canonical range [${Bs}, ${Ws}]`);
}
function hn(t, e) {
  e.u8(219), e.u32(t.length), e.bytes(t);
}
function gr(t, e) {
  e.u8(198), e.u32(t.length), e.bytes(t);
}
const hu = {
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
function xa(t, e, n) {
  const r = hu[e];
  if (!r) throw new Error(`readScalars: unsupported dt "${e}"`);
  const s = Ln(t);
  if (s.byteLength < n * r.size) throw new Error("readScalars: payload shorter than count*elem_size");
  const i = new Float64Array(n);
  for (let a = 0; a < n; a++) i[a] = r.read(s, a * r.size);
  return i;
}
function ya(t, e) {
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
function Vs(t, e) {
  const n = Math.min(1, Math.max(0, e)) * (t.length - 1), r = Math.floor(n), s = n - r, i = t[r], a = t[Math.min(t.length - 1, r + 1)];
  return [Math.round(br(i[0], a[0], s)), Math.round(br(i[1], a[1], s)), Math.round(br(i[2], a[2], s))];
}
const pu = [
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
], mu = [[0, 0, 131], [0, 60, 170], [5, 255, 255], [255, 255, 0], [250, 0, 0], [128, 0, 0]], Xs = {
  gray: (t) => {
    const e = Math.round(Math.min(1, Math.max(0, t)) * 255);
    return [e, e, e];
  },
  viridis: (t) => Vs(pu, t),
  jet: (t) => Vs(mu, t)
};
function vu(t, e, n, r) {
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
function gu(t, e, n, r, { range: s, colormap: i = "viridis" } = {}) {
  const a = xa(t, r, e * n), { norm: l, min: o, max: c } = ya(a, s), u = Xs[i] || Xs.viridis, f = new Uint8ClampedArray(e * n * 4);
  for (let d = 0; d < e * n; d++) {
    const [g, y, v] = u(l[d]), h = d * 4;
    f[h] = g, f[h + 1] = y, f[h + 2] = v, f[h + 3] = 255;
  }
  return { rgba: f, min: o, max: c };
}
function bu(t, { width: e, height: n, range: r, pad: s = 2 } = {}) {
  const i = t.length, { norm: a } = ya(t, r), l = Math.max(1, e - 2 * s), o = Math.max(1, n - 2 * s), c = new Array(i);
  for (let u = 0; u < i; u++) {
    const f = s + (i === 1 ? l / 2 : u / (i - 1) * l), d = s + (1 - a[u]) * o;
    c[u] = [f, d];
  }
  return c;
}
function xu(t) {
  const e = t.w | 0, n = t.h | 0;
  return t.n ? t.n | 0 : n === 1 ? e : e === 1 ? n : Math.max(e, n);
}
function yu(t, { w: e = 1, h: n = 1, vw: r = e, vh: s = n } = {}) {
  const i = r / e, a = s / n, l = (c, u) => [c * i, u * a], o = [];
  for (const c of t || []) {
    const u = c.color || "#39f";
    if (c.type === "point") {
      const [f, d] = l(c.x, c.y);
      o.push({ type: "point", x: f, y: d, r: c.r || 3, color: u });
    } else if (c.type === "box") {
      const [f, d] = l(c.x, c.y);
      o.push({ type: "box", x: f, y: d, w: c.w * i, h: c.h * a, color: u });
    } else c.type === "polyline" && o.push({ type: "polyline", points: (c.points || []).map(([f, d]) => l(f, d)), closed: !!c.closed, color: u });
  }
  return o;
}
function _u(t) {
  const e = t && typeof t == "object" && !Array.isArray(t) ? t : t instanceof Map ? Object.fromEntries(t) : { value: t }, n = (r) => r === null || typeof r != "object" ? String(r) : JSON.stringify(r);
  return Object.entries(e).map(([r, s]) => [r, n(s)]);
}
function wu(t, e = 16) {
  const n = Ln(t), r = Math.min(e, n.byteLength), s = [];
  for (let i = 0; i < r; i++) s.push(n.getUint8(i).toString(16).padStart(2, "0"));
  return s.join(" ") + (n.byteLength > r ? " …" : "");
}
function ku(t, e) {
  const n = e ? Ln(e).byteLength : 0;
  return { type: t && t.t || "unknown", size: n, preview: e ? wu(e) : "" };
}
function Eu(t = {}) {
  if (t.render && _a[t.render]) return t.render;
  if (t.render === "table") return "table";
  const e = t.t, n = t.dt;
  if (e === "xi/image") {
    if (n === "u8") return "image";
    if (n === "f32" || n === "u16" || n === "f64")
      return t.h === 1 || t.w === 1 ? "profile" : "heatmap";
  }
  return "hex";
}
function Bn(t, e, n) {
  const s = (t.ownerDocument || globalThis.document).createElement("canvas");
  return s.width = e, s.height = n, t.innerHTML = "", t.appendChild(s), s;
}
function Gs(t, e, n, r) {
  const s = t.getContext && t.getContext("2d");
  if (!s || !s.putImageData) return !1;
  const i = t.ownerDocument || globalThis.document, a = s.createImageData ? s.createImageData(n, r) : new i.defaultView.ImageData(n, r);
  return a.data.set(e), s.putImageData(a, 0, 0), !0;
}
const _a = {
  image(t, { desc: e, payload: n }) {
    const { w: r, h: s, c: i = 1 } = e, a = vu(n, r, s, i);
    return Gs(Bn(t, r, s), a, r, s), { kind: "image", w: r, h: s, c: i };
  },
  heatmap(t, { desc: e, payload: n }) {
    const { w: r, h: s, dt: i = "f32" } = e, { rgba: a, min: l, max: o } = gu(n, r, s, i, { range: e.range, colormap: e.colormap });
    return Gs(Bn(t, r, s), a, r, s), { kind: "heatmap", w: r, h: s, min: l, max: o, colormap: e.colormap || "viridis" };
  },
  profile(t, { desc: e, payload: n }) {
    const r = xu(e), s = xa(n, e.dt || "f32", r), i = e.width || 240, a = e.height || 80, l = bu(s, { width: i, height: a, range: e.range }), o = Bn(t, i, a), c = o.getContext && o.getContext("2d");
    return c && c.beginPath && (c.strokeStyle = e.color || "#39f", c.beginPath(), l.forEach(([u, f], d) => d ? c.lineTo(u, f) : c.moveTo(u, f)), c.stroke()), { kind: "profile", n: r, points: l };
  },
  overlay(t, { desc: e, refs: n = {} }) {
    const { w: r = 1, h: s = 1 } = e, i = e.width || r, a = e.height || s, l = yu(e.shapes, { w: r, h: s, vw: i, vh: a }), o = Bn(t, i, a), c = o.getContext && o.getContext("2d");
    if (c && c.beginPath) {
      const u = e.image && n[e.image];
      u && c.drawImage && c.drawImage(u, 0, 0, i, a);
      for (const f of l)
        c.strokeStyle = f.color, c.fillStyle = f.color, c.beginPath(), f.type === "point" ? (c.arc(f.x, f.y, f.r, 0, Math.PI * 2), c.fill()) : f.type === "box" ? c.strokeRect(f.x, f.y, f.w, f.h) : f.type === "polyline" && (f.points.forEach(([d, g], y) => y ? c.lineTo(d, g) : c.moveTo(d, g)), f.closed && c.closePath(), c.stroke());
    }
    return { kind: "overlay", ops: l };
  },
  table(t, { desc: e, payload: n }) {
    let r = e.value;
    if (n)
      try {
        r = uu(n instanceof Uint8Array ? n : new Uint8Array(Ln(n).buffer));
      } catch {
      }
    const s = _u(r ?? e), i = t.ownerDocument || globalThis.document;
    t.innerHTML = "";
    const a = i.createElement("table");
    a.className = "xi-render-table";
    for (const [l, o] of s) {
      const c = i.createElement("tr"), u = i.createElement("th");
      u.textContent = l;
      const f = i.createElement("td");
      f.textContent = o, c.appendChild(u), c.appendChild(f), a.appendChild(c);
    }
    return t.appendChild(a), { kind: "table", rows: s };
  },
  hex(t, { desc: e, payload: n }) {
    const r = ku(e, n), s = t.ownerDocument || globalThis.document;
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
function Ku(t, e) {
  const n = Eu(e.desc || {});
  return _a[n](t, e);
}
async function Ju(t, e) {
  const { client: n, instance: r, pluginlets: s = [], registry: i, onMissing: a } = e, l = t.ownerDocument || globalThis.document, o = i || await Tu(), c = [];
  for (const u of s) {
    const f = o[u];
    if (typeof f != "function") {
      (a || ((y) => console.warn(`[pluginlet] no UI registered for "${y}"`)))(u);
      continue;
    }
    const d = l.createElement("div");
    d.className = "xi-plet", d.dataset.pluginlet = u, t.appendChild(d);
    const g = await f(d, { client: n, instance: r });
    g ? c.push({ name: u, panel: g }) : d.remove();
  }
  return {
    mounted: c,
    destroy() {
      var u, f;
      for (const d of c) (f = (u = d.panel) == null ? void 0 : u.destroy) == null || f.call(u);
      t.innerHTML = "";
    }
  };
}
let pn = null;
async function Tu() {
  if (pn) return pn;
  try {
    ({ PLUGINLET_UI: pn } = await import("./_virtual_xi-pluginlet-registry-D1QaCHN5.js"));
  } catch {
    pn = {};
  }
  return pn;
}
function Nu(t, e) {
  return { type: "viewport", channel: t, x: e.x | 0, y: e.y | 0, w: e.w | 0, h: e.h | 0 };
}
function Zu(t, e, n, r = {}) {
  const s = r.viewportThrottleMs ?? 100, i = document.createElement("canvas");
  i.style.width = "100%", i.style.height = "100%", i.style.display = "block", t.appendChild(i);
  const a = i.getContext("2d");
  let l = 0, o = 0, c = { x: 0, y: 0, w: 0, h: 0 }, u = 0, f = null;
  const d = () => {
    f = null, !(c.w <= 0 || c.h <= 0) && (u = Ys(), n.send(Nu(e, c)));
  }, g = () => {
    if (f !== null) return;
    const N = Math.max(0, s - (Ys() - u));
    f = window.setTimeout(d, N);
  };
  let y = 0;
  const v = (N, k) => {
    const C = ++y, T = new Blob([N], { type: "image/jpeg" }), S = URL.createObjectURL(T), I = new Image();
    I.onload = () => {
      if (URL.revokeObjectURL(S), C !== y) return;
      const Y = (k == null ? void 0 : k.w) ?? (l || I.naturalWidth), pe = (k == null ? void 0 : k.h) ?? (o || I.naturalHeight);
      l !== Y || o !== pe ? (l = Y, o = pe, c = (k == null ? void 0 : k.crop) ?? { x: 0, y: 0, w: Y, h: pe }) : k && f === null && !p && (c = k.crop), i.width = I.naturalWidth, i.height = I.naturalHeight, a.drawImage(I, 0, 0);
    }, I.onerror = () => URL.revokeObjectURL(S), I.src = S;
  }, h = (N, k, C) => {
    if (l === 0) return;
    const T = Vt(c.w * C, Math.min(16, l), l), S = Vt(c.h * C, Math.min(16, o), o), I = N / i.clientWidth, Y = k / i.clientHeight;
    c = {
      x: Vt(c.x + (c.w - T) * I, 0, l - T),
      y: Vt(c.y + (c.h - S) * Y, 0, o - S),
      w: T,
      h: S
    }, g();
  }, x = (N) => {
    N.preventDefault(), h(N.offsetX, N.offsetY, N.deltaY > 0 ? 1.1 : 1 / 1.1);
  };
  let p = null;
  const m = (N) => p = { x: N.clientX, y: N.clientY }, _ = () => p = null, w = (N) => {
    if (!p || l === 0) return;
    const k = (N.clientX - p.x) / i.clientWidth * c.w, C = (N.clientY - p.y) / i.clientHeight * c.h;
    c = {
      ...c,
      x: Vt(c.x - k, 0, l - c.w),
      y: Vt(c.y - C, 0, o - c.h)
    }, p = { x: N.clientX, y: N.clientY }, g();
  };
  i.addEventListener("wheel", x, { passive: !1 }), i.addEventListener("mousedown", m), window.addEventListener("mouseup", _), window.addEventListener("mousemove", w);
  const E = n.onFrame(e, v);
  return () => {
    ++y, f !== null && window.clearTimeout(f), i.removeEventListener("wheel", x), i.removeEventListener("mousedown", m), window.removeEventListener("mouseup", _), window.removeEventListener("mousemove", w), E(), t.removeChild(i);
  };
}
function Vt(t, e, n) {
  return t < e ? e : t > n ? n : t;
}
function Ys() {
  return typeof performance < "u" ? performance.now() : Date.now();
}
var Su = /* @__PURE__ */ G('<div class="stage svelte-1i8due5"><div class="box svelte-1i8due5"><span class="tag svelte-1i8due5"> </span></div></div>');
const Cu = {
  hash: "svelte-1i8due5",
  code: `.stage.svelte-1i8due5 {position:relative;width:100%;aspect-ratio:16 / 9;background:linear-gradient(45deg, var(--xi-border, #2b3444) 1px, transparent 1px) 0 0 / 24px 24px,\r
      var(--xi-bg, #05070c);border:1px solid var(--xi-border, #2b3444);border-radius:6px;overflow:hidden;}.box.svelte-1i8due5 {position:absolute;border:2px solid var(--xi-accent, #3b82f6);background:color-mix(in srgb, var(--xi-accent, #3b82f6) 15%, transparent);border-radius:2px;}.tag.svelte-1i8due5 {position:absolute;right:2px;bottom:2px;font-size:10px;color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}`
};
function wa(t, e) {
  ae(e, !0), ue(t, Cu);
  let n = M(e, "roi", 7), r = M(e, "img", 23, () => ({ w: 320, h: 180 }));
  const s = (u, f) => Math.max(0, Math.min(100, 100 * u / f));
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
  }, a = Su(), l = P(a), o = P(l), c = P(o);
  return R(o), R(l), R(a), q(
    (u, f, d, g) => {
      ra(l, `left:${u ?? ""}%; top:${f ?? ""}%;
              width:${d ?? ""}%; height:${g ?? ""}%`), ne(c, `${n().w ?? ""}×${n().h ?? ""}`);
    },
    [
      () => s(n().x, r().w),
      () => s(n().y, r().h),
      () => s(n().w, r().w),
      () => s(n().h, r().h)
    ]
  ), V(t, a), oe(i);
}
fe(wa, { roi: {}, img: {} }, [], [], { mode: "open" });
var $u = /* @__PURE__ */ G('<div class="teach svelte-19tk5a0"><div class="head svelte-19tk5a0"><span class="title svelte-19tk5a0">Teach ROI</span> <span class="key svelte-19tk5a0"> </span></div> <!> <div class="fields svelte-19tk5a0"><xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper></div> <button class="apply svelte-19tk5a0">Apply ROI</button></div>', 2);
const Au = {
  hash: "svelte-19tk5a0",
  code: ".teach.svelte-19tk5a0 {display:grid;gap:10px;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-19tk5a0 {display:flex;justify-content:space-between;align-items:baseline;}.title.svelte-19tk5a0 {font-weight:600;}.key.svelte-19tk5a0 {font-size:10px;opacity:0.6;font-family:monospace;}.fields.svelte-19tk5a0 {display:grid;grid-template-columns:repeat(2, 1fr);gap:8px;}.apply.svelte-19tk5a0 {padding:8px;border-radius:7px;cursor:pointer;font-weight:600;color:#fff;background:var(--xi-accent, #3b82f6);border:none;}.apply.svelte-19tk5a0:disabled {opacity:0.35;cursor:default;}"
};
function ka(t, e) {
  var T;
  ae(e, !0), ue(t, Au);
  let n = M(e, "values", 7), r = M(e, "pushDef", 7), s = M(e, "node", 7);
  const i = ((T = s()) == null ? void 0 : T.key) || "roi", a = (S) => {
    const [I, Y, pe, We] = String(S ?? "").split(",").map(Number);
    return { x: I || 0, y: Y || 0, w: pe || 120, h: We || 80 };
  };
  let l = /* @__PURE__ */ je(ht(a(n()[i])));
  ur(() => {
    $e(l, a(n()[i]), !0);
  });
  const o = () => `${O(l).x},${O(l).y},${O(l).w},${O(l).h}` !== String(n()[i] ?? ""), c = (S) => (I) => {
    $e(l, { ...O(l), [S]: Number(I.detail.value) || 0 }, !0);
  };
  var u = {
    get values() {
      return n();
    },
    set values(S) {
      n(S), A();
    },
    get pushDef() {
      return r();
    },
    set pushDef(S) {
      r(S), A();
    },
    get node() {
      return s();
    },
    set node(S) {
      s(S), A();
    }
  }, f = $u(), d = P(f), g = U(P(d), 2), y = P(g);
  R(g), R(d);
  var v = U(d, 2);
  wa(v, {
    get roi() {
      return O(l);
    }
  });
  var h = U(v, 2), x = P(h);
  te(x, "label", "X"), te(x, "min", "0"), te(x, "max", "320"), te(x, "step", "4"), q(() => te(x, "value", O(l).x));
  var p = /* @__PURE__ */ St(() => c("x")), m = U(x, 2);
  te(m, "label", "Y"), te(m, "min", "0"), te(m, "max", "180"), te(m, "step", "4"), q(() => te(m, "value", O(l).y));
  var _ = /* @__PURE__ */ St(() => c("y")), w = U(m, 2);
  te(w, "label", "W"), te(w, "min", "8"), te(w, "max", "320"), te(w, "step", "4"), q(() => te(w, "value", O(l).w));
  var E = /* @__PURE__ */ St(() => c("w")), N = U(w, 2);
  te(N, "label", "H"), te(N, "min", "8"), te(N, "max", "180"), te(N, "step", "4"), q(() => te(N, "value", O(l).h));
  var k = /* @__PURE__ */ St(() => c("h"));
  R(h);
  var C = U(h, 2);
  return R(f), q(
    (S) => {
      ne(y, `def: ${i ?? ""}`), C.disabled = S;
    },
    [() => !o()]
  ), j("change", x, function(...S) {
    var I;
    (I = O(p)) == null || I.apply(this, S);
  }), j("change", m, function(...S) {
    var I;
    (I = O(_)) == null || I.apply(this, S);
  }), j("change", w, function(...S) {
    var I;
    (I = O(E)) == null || I.apply(this, S);
  }), j("change", N, function(...S) {
    var I;
    (I = O(k)) == null || I.apply(this, S);
  }), j("click", C, () => r()(i, `${O(l).x},${O(l).y},${O(l).w},${O(l).h}`)), V(t, f), oe(u);
}
Ie(["change", "click"]);
fe(ka, { values: {}, pushDef: {}, node: {} }, [], [], { mode: "open" });
function Qu() {
  Zc("teach_panel", (t, { instance: e, state: n, pushDef: r }) => {
    const s = document.createElement("div"), i = ht({ values: { ...n }, pushDef: r, node: t, instance: e }), a = ns(ka, { target: s, props: i });
    return {
      el: s,
      update: (l) => {
        i.values = { ...l };
      },
      // refresh → runes take it from here
      destroy: () => Qi(a)
    };
  });
}
const Mu = `
  :host { display:block; height:100%; box-sizing:border-box; background:#1e1e1e;
          border:1px solid #333; border-radius:6px; color:#ddd; overflow:hidden;
          font:13px/1.4 system-ui,sans-serif; }
  .hd { padding:4px 8px; font-size:11px; letter-spacing:.04em; text-transform:uppercase;
        color:#888; border-bottom:1px solid #2a2a2a; }
  .body { padding:8px; height:calc(100% - 24px); box-sizing:border-box; }
`;
function Rn(t, e) {
  return t.attachShadow({ mode: "open" }), t.shadowRoot.innerHTML = `<style>${Mu}</style>
    <div class="hd">${e || ""}</div><div class="body"></div>`, t.shadowRoot.querySelector(".body");
}
const Iu = (t, e) => t.config && t.config.title || e;
function Ea(t) {
  return t == null ? { kind: "none", label: "—", color: "#bbb" } : t <= -99e4 ? { kind: "sys", label: "SYS", color: "#c084fc" } : t > 0 ? { kind: "ok", label: t > 1 ? `OK${t}` : "OK", color: "#3ad17a" } : t < 0 ? { kind: "ng", label: t < -1 ? `NG${-t}` : "NG", color: "#ff5b5b" } : { kind: "na", label: "NA", color: "#ffb454" };
}
class Ou extends HTMLElement {
  connectedCallback() {
    this.body = Rn(this, Iu(this, "Verdict")), this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center", this.big = document.createElement("div"), this.big.style.cssText = "font-weight:800;font-size:clamp(20px,7vw,72px);line-height:1", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:#888;max-width:96%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", this.body.append(this.big, this.sub);
  }
  feed(e) {
    const n = e.result, r = Ea(n ? n.code : null);
    this.big.textContent = r.label, this.big.style.color = r.color, this.sub.textContent = n && n.msg ? n.msg : "";
  }
}
class Lu extends HTMLElement {
  connectedCallback() {
    var e, n;
    this.body = Rn(this, ((e = this.config) == null ? void 0 : e.title) || "Throughput"), this.windowSec = ((n = this.config) == null ? void 0 : n.windowSec) || 60, this.stamps = [], this.lastResult = -1, this.lastCompute = null, this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px", this.big = document.createElement("div"), this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700;color:#9ad", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:#888", this.body.append(this.big, this.sub), this.timer = setInterval(() => this.render(), 1e3);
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
class Ru extends HTMLElement {
  connectedCallback() {
    var e;
    this.body = Rn(this, ((e = this.config) == null ? void 0 : e.title) || "Yield"), this.ok = 0, this.ng = 0, this.last = -1, this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px", this.big = document.createElement("div"), this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:#888", this.body.append(this.big, this.sub);
  }
  feed(e) {
    var i;
    const n = e.result;
    if (n && n.run_id != null && n.run_id !== this.last) {
      this.last = n.run_id;
      const a = Ea(n.code);
      a.kind === "ok" ? this.ok++ : a.kind === "ng" ? this.ng++ : a.kind === "na" && (this.na = (this.na || 0) + 1);
    }
    const r = this.ok + this.ng, s = r ? 100 * this.ok / r : 0;
    this.big.textContent = `${s.toFixed(1)}%`, this.big.style.color = s >= (((i = this.config) == null ? void 0 : i.warn) ?? 95) ? "#3ad17a" : "#ffb454", this.sub.textContent = `OK ${this.ok} / NG ${this.ng}` + (this.na ? ` · NA ${this.na}` : "");
  }
}
class Du extends HTMLElement {
  connectedCallback() {
    var e;
    this.body = Rn(this, ((e = this.config) == null ? void 0 : e.title) || "Dispatch groups"), this.body.style.cssText = "display:flex;flex-direction:column;gap:10px;padding:10px;overflow:auto", this.peak = {}, this.rows = {};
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
class Pu extends HTMLElement {
  connectedCallback() {
    var r, s, i;
    if (this.map) return;
    const e = ((r = this.config) == null ? void 0 : r.lang) || this.getAttribute("lang") || "", n = os(e || globalThis.navigator && navigator.language);
    this.body = Rn(this, ((s = this.config) == null ? void 0 : s.title) || ls(n, "hmi.card")), this.body.style.padding = "0", this.map = document.createElement("xi-step-map"), (i = this.config) != null && i.sink && this.map.setAttribute("sink", this.config.sink), e && this.map.setAttribute("lang", e), this.body.appendChild(this.map), this._client && (this.map.client = this._client);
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
const Ta = {
  verdict: Ou,
  throughput: Lu,
  yield: Ru,
  groups: Du,
  steps: Pu
};
for (const [t, e] of Object.entries(Ta)) customElements.define(`xi-card-${t}`, e);
const us = (t) => !!(t && t.card), Ut = (t) => !!(t && (t.dir === "row" || t.dir === "col") && Array.isArray(t.children) && t.children.length >= 1), at = (t) => !!(t && Array.isArray(t.tabs) && t.tabs.length >= 1 && t.tabs.every((e) => e && e.child)), Dn = () => ({ type: "verdict", bind: {}, config: { title: "(empty)" } });
function fs(t) {
  const e = t.children.length;
  return (Array.isArray(t.weights) && t.weights.length === e ? t.weights.slice() : Array(e).fill(1)).map((r) => typeof r == "number" && r > 0 ? r : 1);
}
function zu(t) {
  const e = fs(t), n = e.reduce((r, s) => r + s, 0) || 1;
  return e.map((r) => r / n);
}
function Na(t, e) {
  return at(t) ? t.tabs[e].child : t.children[e];
}
function Bu(t, e, n) {
  if (at(t)) {
    const s = t.tabs.slice();
    return s[e] = { ...s[e], child: n }, { ...t, tabs: s };
  }
  const r = t.children.slice();
  return r[e] = n, { ...t, children: r };
}
function zr(t, e, n = []) {
  if (us(t)) {
    e(t.card, n);
    return;
  }
  Ut(t) ? t.children.forEach((r, s) => zr(r, e, [...n, s])) : at(t) && t.tabs.forEach((r, s) => zr(r.child, e, [...n, s]));
}
function ef(t) {
  let e = 0;
  return zr(t, () => e++), e;
}
function Fu(t, e) {
  let n = t;
  for (const r of e)
    if (Ut(n) || at(n)) n = Na(n, r);
    else return;
  return n;
}
function Fe(t, e, n) {
  if (e.length === 0) return n(t);
  const [r, ...s] = e;
  return Bu(t, r, Fe(Na(t, r), s, n));
}
function tf(t, e, n, r = Dn()) {
  return Fe(t, e, (s) => ({ dir: n === "col" ? "col" : "row", children: [s, { card: r }], weights: [1, 1] }));
}
function nf(t, e, n, r = Dn()) {
  if (n = n === "col" ? "col" : "row", e.length === 0) return { dir: n, children: [t, { card: r }], weights: [1, 1] };
  const s = e.slice(0, -1), i = e[e.length - 1], a = Fu(t, s);
  return Ut(a) && a.dir === n ? Fe(t, s, (l) => {
    const o = l.children.slice();
    o.splice(i + 1, 0, { card: r });
    const c = fs(l);
    return c.splice(i + 1, 0, c[i]), { ...l, children: o, weights: c };
  }) : Fe(t, e, (l) => ({ dir: n, children: [l, { card: r }], weights: [1, 1] }));
}
function rf(t, e) {
  if (e.length === 0) return { card: Dn() };
  const n = e.slice(0, -1), r = e[e.length - 1];
  return Fe(t, n, (s) => {
    if (!Ut(s)) return s;
    const i = s.children.filter((l, o) => o !== r), a = fs(s).filter((l, o) => o !== r);
    return i.length === 1 ? i[0] : { ...s, children: i, weights: a };
  });
}
function sf(t, e, n) {
  return Fe(t, e, () => ({ card: n }));
}
function af(t, e, n) {
  return Fe(t, e, (r) => Ut(r) ? { ...r, weights: n.slice() } : r);
}
function of(t, e) {
  return Fe(t, e, (n) => ({ tabs: [{ name: "Page 1", child: n }, { name: "Page 2", child: { card: Dn() } }], active: 0 }));
}
function lf(t, e, n, r = { card: Dn() }) {
  return Fe(t, e, (s) => at(s) ? { ...s, tabs: [...s.tabs, { name: n || `Page ${s.tabs.length + 1}`, child: r }], active: s.tabs.length } : s);
}
function cf(t, e, n) {
  return Fe(t, e, (r) => {
    if (!at(r)) return r;
    const s = r.tabs.filter((i, a) => a !== n);
    return s.length === 1 ? s[0].child : { ...r, tabs: s, active: Math.max(0, Math.min(r.active || 0, s.length - 1)) };
  });
}
function uf(t, e, n, r) {
  return Fe(t, e, (s) => at(s) ? { ...s, tabs: s.tabs.map((i, a) => a === n ? { ...i, name: r } : i) } : s);
}
function ff(t, e, n) {
  return Fe(t, e, (r) => at(r) ? { ...r, active: n } : r);
}
function Ks(t, e = "root") {
  return us(t) ? t.card.type ? [] : [`${e}: leaf has no card.type`] : Ut(t) ? t.children.flatMap((n, r) => Ks(n, `${e}.${r}`)) : at(t) ? t.tabs.flatMap((n, r) => Ks(n.child, `${e}.${n.name || r}`)) : [`${e}: node is not a leaf {card}, split {dir,children}, or tabs {tabs}`];
}
function df(t, { client: e, dashboard: n, pollStatsMs: r = 200 }) {
  const s = t.ownerDocument || globalThis.document, i = globalThis.requestAnimationFrame || ((h) => setTimeout(h, 16)), a = { run_id: -1, compute_ms: null, status: null, result: null, groups: [] };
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
    const x = Ta[h.type], p = s.createElement(x ? `xi-card-${h.type}` : "div");
    return x || (p.textContent = `unknown card: ${h.type}`, p.style.cssText = "color:#f88;padding:8px"), p.binding = h.bind || {}, p.config = h.config || {}, x && "client" in p && (p.client = e), p.style.minWidth = "0", p.style.minHeight = "0", p.style.overflow = "hidden", x && l.push(p), p;
  }
  function f(h) {
    let x = Math.min(h.active || 0, h.tabs.length - 1);
    const p = s.createElement("div");
    p.style.cssText = "display:flex;flex-direction:column;min-width:0;min-height:0;width:100%;height:100%";
    const m = s.createElement("div");
    m.style.cssText = "display:flex;gap:2px;flex:0 0 auto;align-items:center;padding:2px 2px 0;overflow:auto";
    const _ = s.createElement("div");
    _.style.cssText = "flex:1 1 0;min-width:0;min-height:0;position:relative";
    const w = [], E = [], N = () => {
      w.forEach((k, C) => {
        const T = C === x;
        k.style.background = T ? "#1e1e1e" : "#121212", k.style.color = T ? "#ddd" : "#888";
      }), E.forEach((k, C) => {
        k.style.display = C === x ? k.dataset.disp || "" : "none";
      });
    };
    return h.tabs.forEach((k, C) => {
      const T = s.createElement("div");
      T.style.cssText = "padding:4px 11px;cursor:pointer;border-radius:6px 6px 0 0;border:1px solid #333;border-bottom:none;font:12px system-ui,sans-serif", T.textContent = k.name || `Page ${C + 1}`, T.onclick = () => {
        x = C, N();
      }, w.push(T), m.appendChild(T);
      const S = d(k.child);
      S.style.cssText += ";position:absolute;inset:0;min-width:0;min-height:0;border:1px solid #333;border-radius:0 6px 6px 6px;overflow:hidden", S.dataset.disp = S.style.display, E.push(S), _.appendChild(S);
    }), N(), p.append(m, _), p;
  }
  function d(h) {
    if (us(h)) return u(h.card);
    if (at(h)) return f(h);
    if (!Ut(h)) {
      const _ = s.createElement("div");
      return _.textContent = "bad layout node", _.style.color = "#f88", _;
    }
    const x = h.dir === "col", p = s.createElement("div");
    p.style.cssText = `display:flex;flex-direction:${x ? "column" : "row"};min-width:0;min-height:0;width:100%;height:100%`;
    const m = zu(h);
    return h.children.forEach((_, w) => {
      const E = d(_);
      E.style.flex = `${m[w]} 1 0`, E.style.minWidth = "0", E.style.minHeight = "0", p.appendChild(E);
    }), p;
  }
  function g() {
    l = [], t.replaceChildren(), t.style.cssText += ";display:flex;min-width:0;min-height:0";
    const h = n && n.layout;
    if (!h) return;
    const x = d(h);
    x.style.flex = "1 1 0", x.style.minWidth = "0", x.style.minHeight = "0", t.appendChild(x), c();
  }
  const y = [
    e.onEvent((h) => {
      h.name === "run_finished" && h.data ? (typeof h.data.run_id == "number" && (a.run_id = h.data.run_id), typeof h.data.inspect_compute_us == "number" ? a.compute_ms = h.data.inspect_compute_us / 1e3 : typeof h.data.ms == "number" && (a.compute_ms = h.data.ms), c()) : h.name === "run_result" && h.data ? (a.result = h.data, c()) : h.name === "status" && (a.status = h.data, c());
    })
  ], v = setInterval(() => {
    e.cmd("dispatch_stats").then((h) => {
      h && Array.isArray(h.groups) && (a.groups = h.groups, c());
    }).catch(() => {
    });
  }, r);
  return g(), {
    setDashboard(h) {
      n = h, g();
    },
    state: a,
    destroy() {
      y.forEach((h) => h()), clearInterval(v), t.replaceChildren();
    }
  };
}
const hf = [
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
  Xc as BUSY_CLOSE_CODE,
  Ta as CARDS,
  Xs as COLORMAPS,
  eu as CONTROL_TAGS,
  _a as RENDERERS,
  da as STEPS_CHANNEL,
  Pc as StepModel,
  Dr as TOOLS,
  hf as XI_COMPONENTS,
  Uu as XiClient,
  nf as addSibling,
  lf as addTab,
  ef as countLeaves,
  Jc as createVsCodeApi,
  Nc as decodeXEX1,
  zr as eachLeaf,
  Dn as emptyCard,
  Fu as getNode,
  gu as heatmapRGBA,
  vu as imageRGBA,
  tu as inferDescriptor,
  qu as installVsCodeShim,
  us as isLeaf,
  Ut as isSplit,
  at as isTabs,
  $s as makeTool,
  df as mountDashboard,
  Zu as mountLiveView,
  Gu as mountPanel,
  Yu as mountParamPanel,
  Ju as mountPluginlets,
  Xu as mountSchema,
  ya as normalize,
  yu as overlayOps,
  nu as paramsToControls,
  Ic as parseStepTrace,
  Eu as pickRenderer,
  bu as profilePoints,
  xa as readScalars,
  Qu as registerTeachPanelDemo,
  ju as registerTool,
  Zc as registerWidget,
  rf as removePane,
  cf as removeTab,
  uf as renameTab,
  Ku as renderDescriptor,
  ff as setActive,
  sf as setCard,
  af as setWeights,
  tf as splitLeaf,
  _u as tableRows,
  Lc as traceFromFrame,
  Vu as unregisterWidget,
  Ks as validate,
  zu as weightsOf,
  of as wrapInTabs
};
