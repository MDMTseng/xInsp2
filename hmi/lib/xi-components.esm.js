var Sa = Object.defineProperty;
var ps = (t) => {
  throw TypeError(t);
};
var Ca = (t, e, n) => e in t ? Sa(t, e, { enumerable: !0, configurable: !0, writable: !0, value: n }) : t[e] = n;
var J = (t, e, n) => Ca(t, typeof e != "symbol" ? e + "" : e, n), dr = (t, e, n) => e.has(t) || ps("Cannot " + n);
var x = (t, e, n) => (dr(t, e, "read from private field"), n ? n.call(t) : e.get(t)), z = (t, e, n) => e.has(t) ? ps("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, n), L = (t, e, n, r) => (dr(t, e, "write to private field"), r ? r.call(t, n) : e.set(t, n), n), W = (t, e, n) => (dr(t, e, "access private method"), n);
var Js;
typeof window < "u" && ((Js = window.__svelte ?? (window.__svelte = {})).v ?? (Js.v = /* @__PURE__ */ new Set())).add("5");
const $a = 1, Aa = 2, ei = 4, Ma = 8, Ia = 16, Oa = 1, La = 4, Ra = 8, Da = 16, Pa = 1, za = 2, ti = "[", Br = "[!", ms = "[?", Fr = "]", rn = {}, re = Symbol("uninitialized"), Ba = "http://www.w3.org/1999/xhtml", ni = !1;
var Wr = Array.isArray, Fa = Array.prototype.indexOf, Gn = Array.prototype.includes, ar = Array.from, qn = Object.keys, Yn = Object.defineProperty, Rt = Object.getOwnPropertyDescriptor, Wa = Object.getOwnPropertyDescriptors, Ha = Object.prototype, Ua = Array.prototype, ri = Object.getPrototypeOf, vs = Object.isExtensible;
const ja = () => {
};
function Va(t) {
  for (var e = 0; e < t.length; e++)
    t[e]();
}
function si() {
  var t, e, n = new Promise((r, s) => {
    t = r, e = s;
  });
  return { promise: n, resolve: t, reject: e };
}
const ce = 2, sn = 4, or = 8, ii = 1 << 24, Xe = 16, Ye = 32, vt = 64, xr = 128, Pe = 512, se = 1024, ie = 2048, nt = 4096, ve = 8192, $e = 16384, Ht = 32768, yr = 1 << 25, an = 65536, Kn = 1 << 17, Xa = 1 << 18, Ut = 1 << 19, Ga = 1 << 20, Qe = 1 << 25, Ft = 65536, Jn = 1 << 21, Yt = 1 << 22, Et = 1 << 23, Dt = Symbol("$state"), ai = Symbol("legacy props"), qa = Symbol(""), Fn = Symbol("attributes"), _r = Symbol("class"), wr = Symbol("style"), mn = Symbol("text"), oi = Symbol("form reset"), lr = new class extends Error {
  constructor() {
    super(...arguments);
    J(this, "name", "StaleReactionError");
    J(this, "message", "The reaction that called `getAbortSignal()` was re-run or destroyed");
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
function Ge(t) {
  H = t;
}
let Y;
function Ae(t) {
  if (t === null)
    throw cr(), rn;
  return Y = t;
}
function In() {
  return Ae(/* @__PURE__ */ xt(Y));
}
function R(t) {
  if (H) {
    if (/* @__PURE__ */ xt(Y) !== null)
      throw cr(), rn;
    Y = t;
  }
}
function uo(t = 1) {
  if (H) {
    for (var e = t, n = Y; e--; )
      n = /** @type {TemplateNode} */
      /* @__PURE__ */ xt(n);
    Y = n;
  }
}
function Zn(t = !0) {
  for (var e = 0, n = Y; ; ) {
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
  Nt = [], Va(t);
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
  if (!(e !== null && (e.f & $e) !== 0)) {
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
function Q(t, e) {
  t.f = t.f & mo | e;
}
function Ur(t) {
  (t.f & Pe) !== 0 || t.deps === null ? Q(t, se) : Q(t, nt);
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
  (t.f & ie) !== 0 ? e.add(t) : (t.f & nt) !== 0 && n.add(t), mi(t.deps), Q(t, se);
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
function bo(t) {
  let e = 0, n = Wt(0), r;
  return () => {
    Yr() && (I(n), Jr(() => (e === 0 && (r = ts(() => t(() => wn(n)))), e += 1, () => {
      mt(() => {
        e -= 1, e === 0 && (r == null || r(), r = void 0, wn(n));
      });
    })));
  };
}
var go = an | Ut;
function xo(t, e, n, r) {
  new yo(t, e, n, r);
}
var Te, Tn, Oe, At, ye, Le, pe, Ne, lt, Mt, _t, Kt, Nn, Sn, ct, rr, K, bi, gi, xi, kr, Wn, Hn, Er, Tr;
class yo {
  /**
   * @param {TemplateNode} node
   * @param {BoundaryProps} props
   * @param {((anchor: Node) => void)} children
   * @param {((error: unknown) => unknown) | undefined} [transform_error]
   */
  constructor(e, n, r, s) {
    z(this, K);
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
    z(this, Te);
    /** @type {TemplateNode | null} */
    z(this, Tn, H ? Y : null);
    /** @type {BoundaryProps} */
    z(this, Oe);
    /** @type {((anchor: Node) => void)} */
    z(this, At);
    /** @type {Effect} */
    z(this, ye);
    /** @type {Effect | null} */
    z(this, Le, null);
    /** @type {Effect | null} */
    z(this, pe, null);
    /** @type {Effect | null} */
    z(this, Ne, null);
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
    z(this, rr, bo(() => (L(this, ct, Wt(x(this, Mt))), () => {
      L(this, ct, null);
    })));
    var i;
    L(this, Te, e), L(this, Oe, n), L(this, At, (a) => {
      var l = (
        /** @type {Effect} */
        B
      );
      l.b = this, l.f |= xr, r(a);
    }), this.parent = /** @type {Effect} */
    B.b, this.transform_error = s ?? ((i = this.parent) == null ? void 0 : i.transform_error) ?? ((a) => a), L(this, ye, Zr(() => {
      if (H) {
        const a = (
          /** @type {Comment} */
          x(this, Tn)
        );
        In();
        const l = a.data === Br;
        if (a.data.startsWith(ms)) {
          const c = JSON.parse(a.data.slice(ms.length));
          W(this, K, gi).call(this, c);
        } else l ? W(this, K, xi).call(this) : W(this, K, bi).call(this);
      } else
        W(this, K, kr).call(this);
    }, go)), H && L(this, Te, Y);
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(e) {
    vi(e, x(this, Nn), x(this, Sn));
  }
  /**
   * Returns `false` if the effect exists inside a boundary whose pending snippet is shown
   * @returns {boolean}
   */
  is_rendered() {
    return !this.is_pending && (!this.parent || this.parent.is_rendered());
  }
  has_pending_snippet() {
    return !!x(this, Oe).pending;
  }
  /**
   * Update the source that powers `$effect.pending()` inside this boundary,
   * and controls when the current `pending` snippet (if any) is removed.
   * Do not call from inside the class
   * @param {1 | -1} d
   * @param {Batch} batch
   */
  update_pending_count(e, n) {
    W(this, K, Er).call(this, e, n), L(this, Mt, x(this, Mt) + e), !(!x(this, ct) || x(this, Kt)) && (L(this, Kt, !0), mt(() => {
      L(this, Kt, !1), x(this, ct) && ln(x(this, ct), x(this, Mt));
    }));
  }
  get_effect_pending() {
    return x(this, rr).call(this), I(
      /** @type {Source<number>} */
      x(this, ct)
    );
  }
  /** @param {unknown} error */
  error(e) {
    if (!x(this, Oe).onerror && !x(this, Oe).failed)
      throw e;
    D != null && D.is_fork ? (x(this, Le) && D.skip_effect(x(this, Le)), x(this, pe) && D.skip_effect(x(this, pe)), x(this, Ne) && D.skip_effect(x(this, Ne)), D.oncommit(() => {
      W(this, K, Tr).call(this, e);
    })) : W(this, K, Tr).call(this, e);
  }
}
Te = new WeakMap(), Tn = new WeakMap(), Oe = new WeakMap(), At = new WeakMap(), ye = new WeakMap(), Le = new WeakMap(), pe = new WeakMap(), Ne = new WeakMap(), lt = new WeakMap(), Mt = new WeakMap(), _t = new WeakMap(), Kt = new WeakMap(), Nn = new WeakMap(), Sn = new WeakMap(), ct = new WeakMap(), rr = new WeakMap(), K = new WeakSet(), bi = function() {
  try {
    L(this, Le, De(() => x(this, At).call(this, x(this, Te))));
  } catch (e) {
    this.error(e);
  }
}, /**
 * @param {unknown} error The deserialized error from the server's hydration comment
 */
gi = function(e) {
  const n = x(this, Oe).failed;
  n && L(this, Ne, De(() => {
    n(
      x(this, Te),
      () => e,
      () => () => {
      }
    );
  }));
}, xi = function() {
  const e = x(this, Oe).pending;
  e && (this.is_pending = !0, L(this, pe, De(() => e(x(this, Te)))), mt(() => {
    var n = L(this, lt, document.createDocumentFragment()), r = et();
    n.append(r), L(this, Le, W(this, K, Hn).call(this, () => De(() => x(this, At).call(this, r)))), x(this, _t) === 0 && (x(this, Te).before(n), L(this, lt, null), zt(
      /** @type {Effect} */
      x(this, pe),
      () => {
        L(this, pe, null);
      }
    ), W(this, K, Wn).call(
      this,
      /** @type {Batch} */
      D
    ));
  }));
}, kr = function() {
  try {
    if (this.is_pending = this.has_pending_snippet(), L(this, _t, 0), L(this, Mt, 0), L(this, Le, De(() => {
      x(this, At).call(this, x(this, Te));
    })), x(this, _t) > 0) {
      var e = L(this, lt, document.createDocumentFragment());
      es(x(this, Le), e);
      const n = (
        /** @type {(anchor: Node) => void} */
        x(this, Oe).pending
      );
      L(this, pe, De(() => n(x(this, Te))));
    } else
      W(this, K, Wn).call(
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
  this.is_pending = !1, e.transfer_effects(x(this, Nn), x(this, Sn));
}, /**
 * @template T
 * @param {() => T} fn
 */
Hn = function(e) {
  var n = B, r = F, s = be;
  ze(x(this, ye)), ke(x(this, ye)), on(x(this, ye).ctx);
  try {
    return Tt.ensure(), e();
  } catch (i) {
    return pi(i), null;
  } finally {
    ze(n), ke(r), on(s);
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
    this.parent && W(r = this.parent, K, Er).call(r, e, n);
    return;
  }
  L(this, _t, x(this, _t) + e), x(this, _t) === 0 && (W(this, K, Wn).call(this, n), x(this, pe) && zt(x(this, pe), () => {
    L(this, pe, null);
  }), x(this, lt) && (x(this, Te).before(x(this, lt)), L(this, lt, null)));
}, /**
 * @param {unknown} error
 */
Tr = function(e) {
  x(this, Le) && (ge(x(this, Le)), L(this, Le, null)), x(this, pe) && (ge(x(this, pe)), L(this, pe, null)), x(this, Ne) && (ge(x(this, Ne)), L(this, Ne, null)), H && (Ae(
    /** @type {TemplateNode} */
    x(this, Tn)
  ), uo(), Ae(Zn()));
  var n = x(this, Oe).onerror;
  let r = x(this, Oe).failed;
  var s = !1, i = !1;
  const a = () => {
    if (s) {
      co();
      return;
    }
    s = !0, i && ao(), x(this, Ne) !== null && zt(x(this, Ne), () => {
      L(this, Ne, null);
    }), W(this, K, Hn).call(this, () => {
      W(this, K, kr).call(this);
    });
  }, l = (o) => {
    try {
      i = !0, n == null || n(o, a), i = !1;
    } catch (c) {
      kt(c, x(this, ye) && x(this, ye).parent);
    }
    r && L(this, Ne, W(this, K, Hn).call(this, () => {
      try {
        return De(() => {
          var c = (
            /** @type {Effect} */
            B
          );
          c.b = this, c.f |= xr, r(
            x(this, Te),
            () => o,
            () => a
          );
        });
      } catch (c) {
        return kt(
          c,
          /** @type {Effect} */
          x(this, ye).parent
        ), null;
      }
    }));
  };
  mt(() => {
    var o;
    try {
      o = this.transform_error(e);
    } catch (c) {
      kt(c, x(this, ye) && x(this, ye).parent);
      return;
    }
    o !== null && typeof o == "object" && typeof /** @type {any} */
    o.then == "function" ? o.then(
      l,
      /** @param {unknown} e */
      (c) => kt(c, x(this, ye) && x(this, ye).parent)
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
    if ((l.f & $e) === 0) {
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
    ze(t), ke(e), on(n), i && (t.f & $e) === 0 && (r == null || r.activate(), r == null || r.apply());
  };
}
function Qn(t = !0) {
  ze(null), ke(null), on(null), t && (D == null || D.deactivate());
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
  return B !== null && (B.f |= Ut), {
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
  return ji(e), e;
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
      ge(
        /** @type {Effect} */
        e[n]
      );
  }
}
function jr(t) {
  var e, n = B, r = t.parent;
  if (!bt && r !== null && t.v !== re && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (r.f & ($e | ve)) !== 0)
    return oo(), t.v;
  ze(r);
  try {
    t.f &= ~Ft, Eo(t), e = qi(t);
  } finally {
    ze(n);
  }
  return e;
}
function wi(t) {
  var e = jr(t);
  if (!t.equals(e) && (t.wv = Xi(), (!(D != null && D.is_fork) || t.deps === null) && (D !== null ? (D.capture(t, e, !0), yn == null || yn.capture(t, e, !0)) : t.v = e, t.deps === null))) {
    Q(t, se);
    return;
  }
  bt || (le !== null ? (Yr() || D != null && D.is_fork) && le.set(t, e) : Ur(t));
}
function To(t) {
  var e, n;
  if (t.effects !== null)
    for (const r of t.effects)
      (r.teardown || r.ac) && ((e = r.teardown) == null || e.call(r), (n = r.ac) == null || n.abort(lr), r.fn !== null && (r.teardown = ja), r.ac = null, En(r, 0), Qr(r));
}
function ki(t) {
  if (t.effects !== null)
    for (const e of t.effects)
      e.teardown && e.fn !== null && un(e);
}
let hr = null, Vt = null, D = null, yn = null, le = null, Nr = null, _n = !1, pr = !1, qt = null, Un = null;
var bs = 0;
let No = 1;
var Jt, wt, It, Zt, Qt, en, ut, tn, _e, Cn, ft, je, Je, nn, Ot, G, Sr, bn, Cr, Ei, Ti, Gt, So, gn;
const sr = class sr {
  constructor() {
    z(this, G);
    J(this, "id", No++);
    /** True as soon as `#process` was called */
    z(this, Jt, !1);
    J(this, "linked", !0);
    /** @type {Batch | null} */
    z(this, wt, null);
    /** @type {Batch | null} */
    z(this, It, null);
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
    z(this, _e, []);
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
    z(this, je, /* @__PURE__ */ new Set());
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
    J(this, "is_fork", !1);
    z(this, Ot, !1);
    Vt === null ? hr = Vt = this : (L(Vt, It, this), L(this, wt, Vt)), Vt = this;
  }
  /**
   * Add an effect to the #skipped_branches map and reset its children
   * @param {Effect} effect
   */
  skip_effect(e) {
    x(this, Je).has(e) || x(this, Je).set(e, { d: [], m: [] }), x(this, nn).delete(e);
  }
  /**
   * Remove an effect from the #skipped_branches map and reschedule
   * any tracked dirty/maybe_dirty child effects
   * @param {Effect} effect
   * @param {(e: Effect) => void} callback
   */
  unskip_effect(e, n = (r) => this.schedule(r)) {
    var r = x(this, Je).get(e);
    if (r) {
      x(this, Je).delete(e);
      for (var s of r.d)
        Q(s, ie), n(s);
      for (s of r.m)
        Q(s, nt), n(s);
    }
    x(this, nn).add(e);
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
      pr = !0, D = this, W(this, G, bn).call(this);
    } finally {
      bs = 0, Nr = null, qt = null, Un = null, pr = !1, D = null, le = null, Pt.clear();
    }
  }
  discard() {
    var e;
    for (const n of x(this, Qt)) n(this);
    x(this, Qt).clear();
    for (const n of this.async_deriveds.values())
      n.reject(vn);
    W(this, G, gn).call(this), (e = x(this, tn)) == null || e.resolve();
  }
  /**
   * @param {Effect} effect
   */
  register_created_effect(e) {
    x(this, Cn).push(e);
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  increment(e, n) {
    if (L(this, en, x(this, en) + 1), e) {
      let r = x(this, ut).get(n) ?? 0;
      x(this, ut).set(n, r + 1);
    }
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  decrement(e, n) {
    if (L(this, en, x(this, en) - 1), e) {
      let r = x(this, ut).get(n) ?? 0;
      r === 1 ? x(this, ut).delete(n) : x(this, ut).set(n, r - 1);
    }
    x(this, Ot) || (L(this, Ot, !0), mt(() => {
      L(this, Ot, !1), this.linked && this.flush();
    }));
  }
  /**
   * @param {Set<Effect>} dirty_effects
   * @param {Set<Effect>} maybe_dirty_effects
   */
  transfer_effects(e, n) {
    for (const r of e)
      x(this, ft).add(r);
    for (const r of n)
      x(this, je).add(r);
    e.clear(), n.clear();
  }
  /** @param {(batch: Batch) => void} fn */
  oncommit(e) {
    x(this, Zt).add(e);
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(e) {
    x(this, Qt).add(e);
  }
  settled() {
    return (x(this, tn) ?? L(this, tn, si())).promise;
  }
  static ensure() {
    if (D === null) {
      const e = D = new sr();
      !pr && !_n && mt(() => {
        x(e, Jt) || e.flush();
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
      if (qt !== null && n === B && (F === null || (F.f & ce) === 0))
        return;
      if ((r & (vt | Ye)) !== 0) {
        if ((r & se) === 0)
          return;
        n.f ^= se;
      }
    }
    x(this, _e).push(n);
  }
};
Jt = new WeakMap(), wt = new WeakMap(), It = new WeakMap(), Zt = new WeakMap(), Qt = new WeakMap(), en = new WeakMap(), ut = new WeakMap(), tn = new WeakMap(), _e = new WeakMap(), Cn = new WeakMap(), ft = new WeakMap(), je = new WeakMap(), Je = new WeakMap(), nn = new WeakMap(), Ot = new WeakMap(), G = new WeakSet(), Sr = function() {
  if (this.is_fork) return !0;
  for (const r of x(this, ut).keys()) {
    for (var e = r, n = !1; e.parent !== null; ) {
      if (x(this, Je).has(e)) {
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
  var o, c, u, f;
  L(this, Jt, !0), bs++ > 1e3 && (W(this, G, gn).call(this), Co());
  for (const d of x(this, ft))
    x(this, je).delete(d), Q(d, ie), this.schedule(d);
  for (const d of x(this, je))
    Q(d, nt), this.schedule(d);
  const e = x(this, _e);
  L(this, _e, []), this.apply();
  var n = qt = [], r = [], s = Un = [];
  for (const d of e)
    try {
      W(this, G, Cr).call(this, d, n, r);
    } catch (g) {
      throw Ci(d), W(this, G, Sr).call(this) || this.discard(), g;
    }
  if (D = null, s.length > 0) {
    var i = sr.ensure();
    for (const d of s)
      i.schedule(d);
  }
  if (qt = null, Un = null, W(this, G, Sr).call(this)) {
    W(this, G, Gt).call(this, r), W(this, G, Gt).call(this, n);
    for (const [d, g] of x(this, Je))
      Si(d, g);
    s.length > 0 && /** @type {unknown} */
    W(o = D, G, bn).call(o);
    return;
  }
  const a = W(this, G, Ei).call(this);
  if (a) {
    W(this, G, Gt).call(this, r), W(this, G, Gt).call(this, n), W(c = a, G, Ti).call(c, this);
    return;
  }
  x(this, ft).clear(), x(this, je).clear();
  for (const d of x(this, Zt)) d(this);
  x(this, Zt).clear(), yn = this, gs(r), gs(n), yn = null, (u = x(this, tn)) == null || u.resolve();
  var l = (
    /** @type {Batch | null} */
    /** @type {unknown} */
    D
  );
  if (x(this, en) === 0 && (x(this, _e).length === 0 || l !== null) && W(this, G, gn).call(this), x(this, _e).length > 0)
    if (l !== null) {
      const d = l;
      x(d, _e).push(...x(this, _e).filter((g) => !x(d, _e).includes(g)));
    } else
      l = this;
  l !== null && W(f = l, G, bn).call(f);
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
    var i = s.f, a = (i & (Ye | vt)) !== 0, l = a && (i & se) !== 0, o = l || (i & ve) !== 0 || x(this, Je).has(s);
    if (!o && s.fn !== null) {
      a ? s.f ^= se : (i & sn) !== 0 ? n.push(s) : On(s) && ((i & Xe) !== 0 && x(this, je).add(s), un(s));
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
  for (var e = x(this, wt); e !== null; ) {
    if (!e.is_fork) {
      for (const [n, [, r]] of this.current)
        if (e.current.has(n) && !r)
          return e;
    }
    e = x(e, wt);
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
  e.async_deriveds.clear(), this.transfer_effects(x(e, ft), x(e, je));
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
          a & (Yt | Xe) && !this.async_deriveds.has(l) && (x(this, je).delete(l), Q(l, ie), this.schedule(l));
        }
      }
  };
  for (const s of this.current.keys())
    n(s);
  this.oncommit(() => e.discard()), W(r = e, G, gn).call(r), D = this, W(this, G, bn).call(this);
}, /**
 * @param {Effect[]} effects
 */
Gt = function(e) {
  for (var n = 0; n < e.length; n += 1)
    vi(e[n], x(this, ft), x(this, je));
}, So = function() {
  var f;
  for (let d = hr; d !== null; d = x(d, It)) {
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
    if (!(!x(d, Jt) || s.length === 0)) {
      var i = s.filter((g) => !this.current.has(g));
      if (i.length === 0)
        e && d.discard();
      else if (n.length > 0) {
        if (e)
          for (const g of x(this, nn))
            d.unskip_effect(g, (y) => {
              var v;
              (y.f & (Xe | Yt)) !== 0 ? d.schedule(y) : W(v = d, G, Gt).call(v, [y]);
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
          for (const g of x(this, Cn))
            (g.f & ($e | ve | Kn)) === 0 && Vr(g, c, l) && ((g.f & (Yt | Xe)) !== 0 ? (Q(g, ie), d.schedule(g)) : x(d, ft).add(g));
        if (x(d, _e).length > 0 && !x(d, Ot)) {
          d.apply();
          for (var u of x(d, _e))
            W(f = d, G, Cr).call(f, u, [], []);
          L(d, _e, []);
        }
        d.deactivate();
      }
    }
  }
}, gn = function() {
  if (this.linked) {
    var e = x(this, wt), n = x(this, It);
    e === null ? hr = n : L(e, It, n), n === null ? Vt = e : L(n, wt, e), this.linked = !1;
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
function gs(t) {
  var e = t.length;
  if (e !== 0) {
    for (var n = 0; n < e; ) {
      var r = t[n++];
      if ((r.f & ($e | ve)) === 0 && On(r) && (He = /* @__PURE__ */ new Set(), un(r), r.deps === null && r.first === null && r.nodes === null && r.teardown === null && r.ac === null && Wi(r), (He == null ? void 0 : He.size) > 0)) {
        Pt.clear();
        for (const s of He) {
          if ((s.f & ($e | ve)) !== 0) continue;
          const i = [s];
          let a = s.parent;
          for (; a !== null; )
            He.has(a) && (He.delete(a), i.push(a)), a = a.parent;
          for (let l = i.length - 1; l >= 0; l--) {
            const o = i[l];
            (o.f & ($e | ve)) === 0 && un(o);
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
      ) : (i & (Yt | Xe)) !== 0 && (i & ie) === 0 && Vr(s, e, r) && (Q(s, ie), Xr(
        /** @type {Effect} */
        s
      ));
    }
}
function Vr(t, e, n) {
  const r = n.get(t);
  if (r !== void 0) return r;
  if (t.deps !== null)
    for (const s of t.deps) {
      if (Gn.call(e, s))
        return !0;
      if ((s.f & ce) !== 0 && Vr(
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
function Xr(t) {
  D.schedule(t);
}
function Si(t, e) {
  if (!((t.f & Ye) !== 0 && (t.f & se) !== 0)) {
    (t.f & ie) !== 0 ? e.d.push(t) : (t.f & nt) !== 0 && e.m.push(t), Q(t, se);
    for (var n = t.first; n !== null; )
      Si(n, e), n = n.next;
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
function Ue(t, e) {
  const n = Wt(t);
  return ji(n), n;
}
// @__NO_SIDE_EFFECTS__
function Ai(t, e = !1, n = !0) {
  const r = Wt(t);
  return e || (r.equals = fi), r;
}
function Ce(t, e, n = !1) {
  F !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!qe || (F.f & Kn) !== 0) && di() && (F.f & (ce | Xe | Yt | Kn)) !== 0 && (tt === null || !tt.has(t)) && io();
  let r = n ? ht(e) : e;
  return ln(t, r, Un);
}
function ln(t, e, n = null) {
  if (!t.equals(e)) {
    Pt.set(t, bt ? e : t.v);
    var r = Tt.ensure();
    if (r.capture(t, e), (t.f & ce) !== 0) {
      const s = (
        /** @type {Derived} */
        t
      );
      (t.f & ie) !== 0 && jr(s), le === null && Ur(s);
    }
    t.wv = Xi(), Mi(t, ie, n), B !== null && (B.f & se) !== 0 && (B.f & (Ye | vt)) === 0 && (Ie === null ? Bo([t]) : Ie.push(t)), !r.is_fork && er.size > 0 && !$i && $o();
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
  Ce(t, t.v + 1);
}
function Mi(t, e, n) {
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
        le == null || le.delete(c), (l & Ft) === 0 && (l & Pe && (B === null || (B.f & Jn) === 0) && (a.f |= Ft), Mi(c, nt, n));
      } else if (o) {
        var u = (
          /** @type {Effect} */
          a
        );
        (l & Xe) !== 0 && He !== null && He.add(u), n !== null ? n.push(u) : Xr(u);
      }
    }
}
function ht(t) {
  if (typeof t != "object" || t === null || Dt in t)
    return t;
  const e = ri(t);
  if (e !== Ha && e !== Ua)
    return t;
  var n = /* @__PURE__ */ new Map(), r = Wr(t), s = /* @__PURE__ */ Ue(0), i = Bt, a = (l) => {
    if (Bt === i)
      return l();
    var o = F, c = Bt;
    ke(null), ks(i);
    var u = l();
    return ke(o), ks(c), u;
  };
  return r && n.set("length", /* @__PURE__ */ Ue(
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
          var f = /* @__PURE__ */ Ue(c.value);
          return n.set(o, f), f;
        }) : Ce(u, c.value, !0), !0;
      },
      deleteProperty(l, o) {
        var c = n.get(o);
        if (c === void 0) {
          if (o in l) {
            const u = a(() => /* @__PURE__ */ Ue(re));
            n.set(o, u), wn(s);
          }
        } else
          Ce(c, re), wn(s);
        return !0;
      },
      get(l, o, c) {
        var g;
        if (o === Dt)
          return t;
        var u = n.get(o), f = o in l;
        if (u === void 0 && (!f || (g = Rt(l, o)) != null && g.writable) && (u = a(() => {
          var y = ht(f ? l[o] : re), v = /* @__PURE__ */ Ue(y);
          return v;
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
            var g = u ? ht(l[o]) : re, y = /* @__PURE__ */ Ue(g);
            return y;
          }), n.set(o, c));
          var f = I(c);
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
            y !== void 0 ? Ce(y, re) : g in l && (y = a(() => /* @__PURE__ */ Ue(re)), n.set(g + "", y));
          }
        if (f === void 0)
          (!d || (m = Rt(l, o)) != null && m.writable) && (f = a(() => /* @__PURE__ */ Ue(void 0)), Ce(f, ht(c)), n.set(o, f));
        else {
          d = f.v !== re;
          var v = a(() => ht(c));
          Ce(f, v);
        }
        var h = Reflect.getOwnPropertyDescriptor(l, o);
        if (h != null && h.set && h.set.call(u, c), !d) {
          if (r && typeof o == "string") {
            var b = (
              /** @type {Source<number>} */
              n.get("length")
            ), p = Number(o);
            Number.isInteger(p) && p >= b.v && Ce(b, p + 1);
          }
          wn(s);
        }
        return !0;
      },
      ownKeys(l) {
        I(s);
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
  var n = /* @__PURE__ */ cn(Y);
  if (n === null)
    n = Y.appendChild(et());
  else if (e && n.nodeType !== Hr) {
    var r = et();
    return n == null || n.before(r), Ae(r), r;
  }
  return e && Pi(
    /** @type {Text} */
    n
  ), Ae(n), n;
}
function j(t, e = 1, n = !1) {
  let r = H ? Y : t;
  for (var s; e--; )
    s = r, r = /** @type {TemplateNode} */
    /* @__PURE__ */ xt(r);
  if (!H)
    return r;
  if (n) {
    if ((r == null ? void 0 : r.nodeType) !== Hr) {
      var i = et();
      return r === null ? s == null || s.after(i) : r.before(i), Ae(i), i;
    }
    Pi(
      /** @type {Text} */
      r
    );
  }
  return Ae(r), r;
}
function Ri(t) {
  t.textContent = "";
}
function Di() {
  return !1;
}
function Gr(t, e, n) {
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
function qr(t) {
  var e = F, n = B;
  ke(null), ze(null);
  try {
    return t();
  } finally {
    ke(e), ze(n);
  }
}
function Io(t) {
  B === null && (F === null && Qa(), Za()), bt && Ja();
}
function Oo(t, e) {
  var n = e.last;
  n === null ? e.last = e.first = t : (n.next = t, t.prev = n, e.last = t);
}
function st(t, e) {
  var n = B;
  n !== null && (n.f & ve) !== 0 && (t |= ve);
  var r = {
    ctx: be,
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
  D == null || D.register_created_effect(r);
  var s = r;
  if ((t & sn) !== 0)
    qt !== null ? qt.push(r) : Tt.ensure().schedule(r);
  else if (e !== null) {
    try {
      un(r);
    } catch (a) {
      throw ge(r), a;
    }
    s.deps === null && s.teardown === null && s.nodes === null && s.first === s.last && // either `null`, or a singular child
    (s.f & Ut) === 0 && (s = s.first, (t & Xe) !== 0 && (t & an) !== 0 && s !== null && (s.f |= an));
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
  return F !== null && !qe;
}
function Kr(t) {
  const e = st(or, null);
  return Q(e, se), e.teardown = t, e;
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
  return st(sn | Ga, t);
}
function Lo(t) {
  Tt.ensure();
  const e = st(vt | Ut, t);
  return () => {
    ge(e);
  };
}
function Ro(t) {
  Tt.ensure();
  const e = st(vt | Ut, t);
  return (n = {}) => new Promise((r) => {
    n.outro ? zt(e, () => {
      ge(e), r(void 0);
    }) : (ge(e), r(void 0));
  });
}
function Bi(t) {
  return st(sn, t);
}
function Do(t) {
  return st(Yt | Ut, t);
}
function Jr(t, e = 0) {
  return st(or | e, t);
}
function V(t, e = [], n = [], r = []) {
  _o(r, e, n, (s) => {
    st(or, () => {
      t(...s.map(I));
    });
  });
}
function Zr(t, e = 0) {
  var n = st(Xe | e, t);
  return n;
}
function De(t) {
  return st(Ye | Ut, t);
}
function Fi(t) {
  var e = t.teardown;
  if (e !== null) {
    const n = bt, r = F;
    ws(!0), ke(null);
    try {
      e.call(null);
    } finally {
      ws(n), ke(r);
    }
  }
}
function Qr(t, e = !1) {
  var n = t.first;
  for (t.first = t.last = null; n !== null; ) {
    const s = n.ac;
    s !== null && qr(() => {
      s.abort(lr);
    });
    var r = n.next;
    (n.f & vt) !== 0 ? n.parent = null : ge(n, e), n = r;
  }
}
function Po(t) {
  for (var e = t.first; e !== null; ) {
    var n = e.next;
    (e.f & Ye) === 0 && ge(e), e = n;
  }
}
function ge(t, e = !0) {
  var n = !1;
  (e || (t.f & Xa) !== 0) && t.nodes !== null && t.nodes.end !== null && (zo(
    t.nodes.start,
    /** @type {TemplateNode} */
    t.nodes.end
  ), n = !0), t.f |= yr, Qr(t, e && !n), En(t, 0);
  var r = t.nodes && t.nodes.t;
  if (r !== null)
    for (const i of r)
      i.stop();
  Fi(t), t.f ^= yr, t.f |= $e;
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
    n && ge(t), e && e();
  }, i = r.length;
  if (i > 0) {
    var a = () => --i || s();
    for (var l of r)
      l.out(a);
  } else
    s();
}
function Hi(t, e, n) {
  if ((t.f & ve) === 0) {
    t.f ^= ve;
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
        (s.f & Ye) !== 0 && (t.f & Xe) !== 0;
        Hi(s, e, a ? n : !1);
      }
      s = i;
    }
  }
}
function tr(t) {
  Ui(t, !0);
}
function Ui(t, e) {
  if ((t.f & ve) !== 0) {
    t.f ^= ve, (t.f & se) === 0 && (Q(t, ie), Tt.ensure().schedule(t));
    for (var n = t.first; n !== null; ) {
      var r = n.next, s = (n.f & an) !== 0 || (n.f & Ye) !== 0;
      Ui(n, s ? e : !1), n = r;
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
let jn = !1, bt = !1;
function ws(t) {
  bt = t;
}
let F = null, qe = !1;
function ke(t) {
  F = t;
}
let B = null;
function ze(t) {
  B = t;
}
let tt = null;
function ji(t) {
  F !== null && (tt ?? (tt = /* @__PURE__ */ new Set())).add(t);
}
let we = null, Ee = 0, Ie = null;
function Bo(t) {
  Ie = t;
}
let Vi = 1, Ct = 0, Bt = Ct;
function ks(t) {
  Bt = t;
}
function Xi() {
  return ++Vi;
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
    (e & Pe) !== 0 && // During time traveling we don't want to reset the status so that
    // traversal of the graph in the other batches still happens
    le === null && Q(t, se);
  }
  return !1;
}
function Gi(t, e, n = !0) {
  var r = t.reactions;
  if (r !== null && !(tt !== null && tt.has(t)))
    for (var s = 0; s < r.length; s++) {
      var i = r[s];
      (i.f & ce) !== 0 ? Gi(
        /** @type {Derived} */
        i,
        e,
        !1
      ) : e === i && (n ? Q(i, ie) : (i.f & se) !== 0 && Q(i, nt), Xr(
        /** @type {Effect} */
        i
      ));
    }
}
function qi(t) {
  var v;
  var e = we, n = Ee, r = Ie, s = F, i = tt, a = be, l = qe, o = Bt, c = t.f;
  we = /** @type {null | Value[]} */
  null, Ee = 0, Ie = null, F = (c & (Ye | vt)) === 0 ? t : null, tt = null, on(t.ctx), qe = !1, Bt = ++Ct, t.ac !== null && (qr(() => {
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
    if (we !== null) {
      var y;
      if (g || En(t, Ee), d !== null && Ee > 0)
        for (d.length = Ee + we.length, y = 0; y < we.length; y++)
          d[Ee + y] = we[y];
      else
        t.deps = d = we;
      if (Yr() && (t.f & Pe) !== 0)
        for (y = Ee; y < d.length; y++)
          ((v = d[y]).reactions ?? (v.reactions = [])).push(t);
    } else !g && d !== null && Ee < d.length && (En(t, Ee), d.length = Ee);
    if (di() && Ie !== null && !qe && d !== null && (t.f & (ce | nt | ie)) === 0)
      for (y = 0; y < /** @type {Source[]} */
      Ie.length; y++)
        Gi(
          Ie[y],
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
      Ie !== null && (r === null ? r = Ie : r.push(.../** @type {Source[]} */
      Ie));
    }
    return (t.f & Et) !== 0 && (t.f ^= Et), f;
  } catch (h) {
    return pi(h);
  } finally {
    t.f ^= Jn, we = e, Ee = n, Ie = r, F = s, tt = i, on(a), qe = l, Bt = o;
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
  (we === null || !Gn.call(we, e))) {
    var i = (
      /** @type {Derived} */
      e
    );
    (i.f & Pe) !== 0 && (i.f ^= Pe, i.f &= ~Ft), i.v !== re && Ur(i), To(i), En(i, 0);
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
  if ((e & $e) === 0) {
    Q(t, se);
    var n = B, r = jn;
    B = t, jn = !0;
    try {
      (e & (Xe | ii)) !== 0 ? Po(t) : Qr(t), Fi(t);
      var s = qi(t);
      t.teardown = typeof s == "function" ? s : null, t.wv = Vi;
      var i;
      ni && ho && (t.f & ie) !== 0 && t.deps;
    } finally {
      jn = r, B = n;
    }
  }
}
function I(t) {
  var e = t.f, n = (e & ce) !== 0;
  if (F !== null && !qe) {
    var r = B !== null && (B.f & $e) !== 0;
    if (!r && (tt === null || !tt.has(t))) {
      var s = F.deps;
      if ((F.f & Jn) !== 0)
        t.rv < Ct && (t.rv = Ct, we === null && s !== null && s[Ee] === t ? Ee++ : we === null ? we = [t] : we.push(t));
      else {
        F.deps ?? (F.deps = []), Gn.call(F.deps, t) || F.deps.push(t);
        var i = t.reactions;
        i === null ? t.reactions = [F] : Gn.call(i, F) || i.push(F);
      }
    }
  }
  if (bt && Pt.has(t))
    return Pt.get(t);
  if (n) {
    var a = (
      /** @type {Derived} */
      t
    );
    if (bt) {
      var l = a.v;
      return ((a.f & se) === 0 && a.reactions !== null || Ki(a)) && (l = jr(a)), Pt.set(a, l), l;
    }
    var o = (a.f & Pe) === 0 && !qe && F !== null && (jn || (F.f & Pe) !== 0), c = (a.f & Ht) === 0;
    On(a) && (o && (a.f |= Pe), wi(a)), o && !c && (ki(a), Yi(a));
  }
  if (le != null && le.has(t))
    return le.get(t);
  if ((t.f & Et) !== 0)
    throw t.v;
  return t.v;
}
function Yi(t) {
  if (t.f |= Pe, t.deps !== null)
    for (const e of t.deps)
      (e.reactions ?? (e.reactions = [])).push(t), (e.f & ce) !== 0 && (e.f & Pe) === 0 && (ki(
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
  var e = qe;
  try {
    return qe = !0, t();
  } finally {
    qe = e;
  }
}
const $t = Symbol("events"), Ji = /* @__PURE__ */ new Set(), Ar = /* @__PURE__ */ new Set();
function Wo(t, e, n, r = {}) {
  function s(i) {
    if (r.capture || Mr.call(e, i), !i.cancelBubble)
      return qr(() => n == null ? void 0 : n.call(this, i));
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
function U(t, e, n) {
  (e[$t] ?? (e[$t] = {}))[t] = n;
}
function Me(t) {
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
    ke(null), ze(null);
    try {
      for (var d, g = []; i !== null && i !== e; ) {
        try {
          var y = (h = i[$t]) == null ? void 0 : h[r];
          y != null && (!/** @type {any} */
          i.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
          // -> the target could not have been disabled because it emits the event in the first place
          t.target === i) && y.call(i, t);
        } catch (b) {
          d ? g.push(b) : d = b;
        }
        if (t.cancelBubble) break;
        a++, i = a < s.length ? (
          /** @type {Element} */
          s[a]
        ) : null;
      }
      if (d) {
        for (let b of g)
          queueMicrotask(() => {
            throw b;
          });
        throw d;
      }
    } finally {
      t[$t] = e, delete t.currentTarget, ke(u), ze(f);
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
function Uo(t) {
  var e = Gr("template");
  return e.innerHTML = Ho(t.replaceAll("<!>", "<!---->")), e.content;
}
function Vn(t, e) {
  var n = (
    /** @type {Effect} */
    B
  );
  n.nodes === null && (n.nodes = { start: t, end: e, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function q(t, e) {
  var n = (e & Pa) !== 0, r = (e & za) !== 0, s, i = !t.startsWith("<!>");
  return () => {
    if (H)
      return Vn(Y, null), Y;
    s === void 0 && (s = Uo(i ? t : "<!>" + t), n || (s = /** @type {TemplateNode} */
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
      Vn(l, o);
    } else
      Vn(a, a);
    return a;
  };
}
function X(t, e) {
  if (H) {
    var n = (
      /** @type {Effect & { nodes: EffectNodes }} */
      B
    );
    ((n.f & Ht) === 0 || n.nodes.end === null) && (n.nodes.end = Y), In();
    return;
  }
  t !== null && t.before(
    /** @type {Node} */
    e
  );
}
const jo = ["touchstart", "touchmove"];
function Vo(t) {
  return jo.includes(t);
}
function ne(t, e) {
  var n = e == null ? "" : typeof e == "object" ? `${e}` : e;
  n !== /** @type {any} */
  (t[mn] ?? (t[mn] = t.nodeValue)) && (t[mn] = n, t.nodeValue = `${n}`);
}
function ns(t, e) {
  return Zi(t, e);
}
function Xo(t, e) {
  $r(), e.intro = e.intro ?? !1;
  const n = e.target, r = H, s = Y;
  try {
    for (var i = /* @__PURE__ */ cn(n); i && (i.nodeType !== Mn || /** @type {Comment} */
    i.data !== ti); )
      i = /* @__PURE__ */ xt(i);
    if (!i)
      throw rn;
    Ge(!0), Ae(
      /** @type {Comment} */
      i
    );
    const a = Zi(t, { ...e, anchor: i });
    return Ge(!1), /**  @type {Exports} */
    a;
  } catch (a) {
    if (a instanceof Error && a.message.split(`
`).some((l) => l.startsWith("https://svelte.dev/e/")))
      throw a;
    return a !== rn && console.warn("Failed to hydrate: ", a), e.recover === !1 && to(), $r(), Ri(n), Ge(!1), ns(t, e);
  } finally {
    Ge(r), Ae(s);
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
        if (i && (y.c = i), s && (r.$$events = s), H && Vn(
          /** @type {TemplateNode} */
          g,
          null
        ), o = t(g, r) || {}, H && (B.nodes.end = Y, Y === null || Y.nodeType !== Mn || /** @type {Comment} */
        Y.data !== Fr))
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
          var h = Vo(v);
          for (const m of [e, document]) {
            var b = zn.get(m);
            b === void 0 && (b = /* @__PURE__ */ new Map(), zn.set(m, b));
            var p = b.get(v);
            p === void 0 ? (m.addEventListener(v, Mr, { passive: h }), b.set(v, 1)) : b.set(v, p + 1);
          }
        }
      }
    };
    return d(ar(Ji)), Ar.add(d), () => {
      var h;
      for (var g of f)
        for (const b of [e, document]) {
          var y = (
            /** @type {Map<string, number>} */
            zn.get(b)
          ), v = (
            /** @type {number} */
            y.get(g)
          );
          --v == 0 ? (b.removeEventListener(g, Mr), y.delete(g), y.size === 0 && zn.delete(b)) : y.set(g, v);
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
var Ve, Ze, Se, Lt, $n, An, ir;
class Go {
  /**
   * @param {TemplateNode} anchor
   * @param {boolean} transition
   */
  constructor(e, n = !0) {
    /** @type {TemplateNode} */
    J(this, "anchor");
    /** @type {Map<Batch, Key>} */
    z(this, Ve, /* @__PURE__ */ new Map());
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
    z(this, Se, /* @__PURE__ */ new Map());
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
      if (x(this, Ve).has(e)) {
        var n = (
          /** @type {Key} */
          x(this, Ve).get(e)
        ), r = x(this, Ze).get(n);
        if (r)
          tr(r), x(this, Lt).delete(n);
        else {
          var s = x(this, Se).get(n);
          s && (tr(s.effect), x(this, Ze).set(n, s.effect), x(this, Se).delete(n), s.fragment.lastChild.remove(), this.anchor.before(s.fragment), r = s.effect);
        }
        for (const [i, a] of x(this, Ve)) {
          if (x(this, Ve).delete(i), i === e)
            break;
          const l = x(this, Se).get(a);
          l && (ge(l.effect), x(this, Se).delete(a));
        }
        for (const [i, a] of x(this, Ze)) {
          if (i === n || x(this, Lt).has(i)) continue;
          const l = () => {
            if (Array.from(x(this, Ve).values()).includes(i)) {
              var c = document.createDocumentFragment();
              es(a, c), c.append(et()), x(this, Se).set(i, { effect: a, fragment: c });
            } else
              ge(a);
            x(this, Lt).delete(i), x(this, Ze).delete(i);
          };
          x(this, $n) || !r ? (x(this, Lt).add(i), zt(a, l, !1)) : l();
        }
      }
    });
    /**
     * @param {Batch} batch
     */
    z(this, ir, (e) => {
      x(this, Ve).delete(e);
      const n = Array.from(x(this, Ve).values());
      for (const [r, s] of x(this, Se))
        n.includes(r) || (ge(s.effect), x(this, Se).delete(r));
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
    if (n && !x(this, Ze).has(e) && !x(this, Se).has(e))
      if (s) {
        var i = document.createDocumentFragment(), a = et();
        i.append(a), x(this, Se).set(e, {
          effect: De(() => n(a)),
          fragment: i
        });
      } else
        x(this, Ze).set(
          e,
          De(() => n(this.anchor))
        );
    if (x(this, Ve).set(r, e), s) {
      for (const [l, o] of x(this, Ze))
        l === e ? r.unskip_effect(o) : r.skip_effect(o);
      for (const [l, o] of x(this, Se))
        l === e ? r.unskip_effect(o.effect) : r.skip_effect(o.effect);
      r.oncommit(x(this, An)), r.ondiscard(x(this, ir));
    } else
      H && (this.anchor = Y), x(this, An).call(this, r);
  }
}
Ve = new WeakMap(), Ze = new WeakMap(), Se = new WeakMap(), Lt = new WeakMap(), $n = new WeakMap(), An = new WeakMap(), ir = new WeakMap();
function it(t, e, n = !1) {
  var r;
  H && (r = Y, In());
  var s = new Go(t), i = n ? an : 0;
  function a(l, o) {
    if (H) {
      var c = ci(
        /** @type {TemplateNode} */
        r
      );
      if (l !== parseInt(c.substring(1))) {
        var u = Zn();
        Ae(u), s.anchor = u, Ge(!1), s.ensure(l, o), Ge(!0);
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
function qo(t, e, n) {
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
      ge(e[s], n);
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
    a = H ? Ae(/* @__PURE__ */ cn(c)) : c.appendChild(et());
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
    (p.effect.f & $e) === 0 && (p.pending.delete(m), p.fallback = u, Yo(p, d, a, e, r), u !== null && (d.length === 0 ? (u.f & Qe) === 0 ? tr(u) : (u.f ^= Qe, xn(u, null, a)) : zt(u, () => {
      u = null;
    })));
  }
  function h(m) {
    p.pending.delete(m);
  }
  var b = Zr(() => {
    d = /** @type {V[]} */
    I(f);
    var m = d.length;
    let _ = !1;
    if (H) {
      var w = ci(a) === Br;
      w !== (m === 0) && (a = Zn(), Ae(a), Ge(!1), _ = !0);
    }
    for (var k = /* @__PURE__ */ new Set(), C = (
      /** @type {Batch} */
      D
    ), E = Di(), N = 0; N < m; N += 1) {
      H && Y.nodeType === Mn && /** @type {Comment} */
      Y.data === Fr && (a = /** @type {Comment} */
      Y, _ = !0, Ge(!1));
      var T = d[N], S = r(T, N), O = y ? null : l.get(S);
      O ? (O.v && ln(O.v, T), O.i && ln(O.i, N), E && C.unskip_effect(O.e)) : (O = Ko(
        l,
        y ? a : Ts ?? (Ts = et()),
        T,
        S,
        N,
        s,
        e,
        n
      ), y || (O.e.f |= Qe), l.set(S, O)), k.add(S);
    }
    if (m === 0 && i && !u && (y ? u = De(() => i(a)) : (u = De(() => i(Ts ?? (Ts = et()))), u.f |= Qe)), m > k.size && Ka(), H && m > 0 && Ae(Zn()), !y)
      if (g.set(C, k), E) {
        for (const [ee, Fe] of l)
          k.has(ee) || C.skip_effect(Fe.e);
        C.oncommit(v), C.ondiscard(h);
      } else
        v(C);
    _ && Ge(!0), I(f);
  }), p = { effect: b, items: l, pending: g, outrogroups: null, fallback: u };
  y = !1, H && (a = Y);
}
function fn(t) {
  for (; t !== null && (t.f & Ye) === 0; )
    t = t.next;
  return t;
}
function Yo(t, e, n, r, s) {
  var T, S, O, ee, Fe, We, $, xe, ds;
  var i = (r & Ma) !== 0, a = e.length, l = t.items, o = fn(t.effect.first), c, u = null, f, d = [], g = [], y, v, h, b;
  if (i)
    for (b = 0; b < a; b += 1)
      y = e[b], v = s(y, b), h = /** @type {EachItem} */
      l.get(v).e, (h.f & Qe) === 0 && ((S = (T = h.nodes) == null ? void 0 : T.a) == null || S.measure(), (f ?? (f = /* @__PURE__ */ new Set())).add(h));
  for (b = 0; b < a; b += 1) {
    if (y = e[b], v = s(y, b), h = /** @type {EachItem} */
    l.get(v).e, t.outrogroups !== null)
      for (const ot of t.outrogroups)
        ot.pending.delete(h), ot.done.delete(h);
    if ((h.f & ve) !== 0 && (tr(h), i && ((ee = (O = h.nodes) == null ? void 0 : O.a) == null || ee.unfix(), (f ?? (f = /* @__PURE__ */ new Set())).delete(h))), (h.f & Qe) !== 0)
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
          var w = d[0], k = d[d.length - 1];
          for (_ = 0; _ < d.length; _ += 1)
            xn(d[_], m, n);
          for (_ = 0; _ < g.length; _ += 1)
            c.delete(g[_]);
          yt(t, w.prev, k.next), yt(t, u, w), yt(t, k, m), o = m, u = k, b -= 1, d = [], g = [];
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
      ot.pending.size === 0 && (Or(t, ar(ot.done)), (Fe = t.outrogroups) == null || Fe.delete(ot));
    t.outrogroups.size === 0 && (t.outrogroups = null);
  }
  if (o !== null || c !== void 0) {
    var C = [];
    if (c !== void 0)
      for (h of c)
        (h.f & ve) === 0 && C.push(h);
    for (; o !== null; )
      (o.f & ve) === 0 && o !== t.fallback && C.push(o), o = fn(o.next);
    var E = C.length;
    if (E > 0) {
      var N = (r & ei) !== 0 && a === 0 ? n : null;
      if (i) {
        for (b = 0; b < E; b += 1)
          ($ = (We = C[b].nodes) == null ? void 0 : We.a) == null || $.measure();
        for (b = 0; b < E; b += 1)
          (ds = (xe = C[b].nodes) == null ? void 0 : xe.a) == null || ds.fix();
      }
      qo(t, C, N);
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
    e: De(() => (i(e, o ?? n, c ?? s, l), () => {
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
      const s = Gr("style");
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
          Z(t, "value", null), t.value = r;
        }
        if (t.hasAttribute("checked")) {
          var s = t.checked;
          Z(t, "checked", null), t.checked = s;
        }
      }
    };
    t[oi] = n, mt(n), Mo();
  }
}
function gt(t, e) {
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
function Z(t, e, n, r) {
  var s = ss(t);
  H && (s[e] = t.getAttribute(e), e === "src" || e === "srcset" || e === "href" && t.nodeName === nl) || s[e] !== (s[e] = n) && (e === "loading" && (t[qa] = n), n == null ? t.removeAttribute(e) : typeof n != "string" && aa(t).includes(e) ? t[e] = n : t.setAttribute(e, n));
}
function te(t, e, n) {
  var r = F, s = B;
  let i = H;
  H && Ge(!1), ke(null), ze(null);
  try {
    // `style` should use `set_attribute` rather than the setter
    e !== "style" && // Don't compute setters for custom elements while they aren't registered yet,
    // because during their upgrade/instantiation they might add more setters.
    // Instead, fall back to a simple "an object, then set as property" heuristic.
    (Lr.has(t.getAttribute("is") || t.nodeName) || // customElements may not be available in browser extension contexts
    !customElements || customElements.get(t.getAttribute("is") || t.nodeName.toLowerCase()) ? aa(t).includes(e) : n && typeof n == "object") ? t[e] = n : Z(t, e, n == null ? n : String(n));
  } finally {
    ke(r), ze(s), i && Ge(!0);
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
  )), I(c)) : (o && (o = !1, l = a ? ts(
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
      (function(w, k) {
        return arguments.length > 0 ? ((!k || h || y) && f(k ? v() : w), w) : v();
      })
    );
  }
  var b = !1, p = ((n & Oa) !== 0 ? kn : _i)(() => (b = !1, v()));
  i && I(p);
  var m = (
    /** @type {Effect} */
    B
  );
  return (
    /** @type {() => V} */
    (function(w, k) {
      if (arguments.length > 0) {
        const C = k ? I(p) : i ? ht(w) : w;
        return Ce(p, C), b = !0, l !== void 0 && (l = C), w;
      }
      return bt && b || (m.f & $e) !== 0 ? p.v : I(p);
    })
  );
}
function il(t) {
  return new al(t);
}
var dt, Re;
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
    z(this, Re);
    var i;
    var n = /* @__PURE__ */ new Map(), r = (a, l) => {
      var o = /* @__PURE__ */ Ai(l, !1, !1);
      return n.set(a, o), o;
    };
    const s = new Proxy(
      { ...e.props || {}, $$events: {} },
      {
        get(a, l) {
          return I(n.get(l) ?? r(l, Reflect.get(a, l)));
        },
        has(a, l) {
          return l === ai ? !0 : (I(n.get(l) ?? r(l, Reflect.get(a, l))), Reflect.has(a, l));
        },
        set(a, l, o) {
          return Ce(n.get(l) ?? r(l, o), o), Reflect.set(a, l, o);
        }
      }
    );
    L(this, Re, (e.hydrate ? Xo : ns)(e.component, {
      target: e.target,
      anchor: e.anchor,
      props: s,
      context: e.context,
      intro: e.intro ?? !1,
      recover: e.recover,
      transformError: e.transformError
    })), (!((i = e == null ? void 0 : e.props) != null && i.$$host) || e.sync === !1) && A(), L(this, dt, s.$$events);
    for (const a of Object.keys(x(this, Re)))
      a === "$set" || a === "$destroy" || a === "$on" || Yn(this, a, {
        get() {
          return x(this, Re)[a];
        },
        /** @param {any} value */
        set(l) {
          x(this, Re)[a] = l;
        },
        enumerable: !0
      });
    x(this, Re).$set = /** @param {Record<string, any>} next */
    (a) => {
      Object.assign(s, a);
    }, x(this, Re).$destroy = () => {
      Qi(x(this, Re));
    };
  }
  /** @param {Record<string, any>} props */
  $set(e) {
    x(this, Re).$set(e);
  }
  /**
   * @param {string} event
   * @param {(...args: any[]) => any} callback
   * @returns {any}
   */
  $on(e, n) {
    x(this, dt)[e] = x(this, dt)[e] || [];
    const r = (...s) => n.call(this, ...s);
    return x(this, dt)[e].push(r), () => {
      x(this, dt)[e] = x(this, dt)[e].filter(
        /** @param {any} fn */
        (s) => s !== r
      );
    };
  }
  $destroy() {
    x(this, Re).$destroy();
  }
}
dt = new WeakMap(), Re = new WeakMap();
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
          const a = Gr("slot");
          s !== "default" && (a.name = s), X(i, a);
        };
      };
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const n = {}, r = ol(this);
      for (const s of this.$$s)
        s in r && (s === "default" && !this.$$d.children ? (this.$$d.children = e(s), n.default = !0) : n[s] = e(s));
      for (const s of this.attributes) {
        const i = this.$$g_p(s.name);
        i in this.$$d || (this.$$d[i] = Xn(i, s.value, this.$$p_d, "toProp"));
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
          for (const i of qn(this.$$c)) {
            if (!((s = this.$$p_d[i]) != null && s.reflect)) continue;
            this.$$d[i] = this.$$c[i];
            const a = Xn(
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
    this.$$r || (e = this.$$g_p(e), this.$$d[e] = Xn(e, r, this.$$p_d, "toProp"), (s = this.$$c) == null || s.$set({ [e]: this.$$d[e] }));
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
    return qn(this.$$p_d).find(
      (n) => this.$$p_d[n].attribute === e || !this.$$p_d[n].attribute && n.toLowerCase() === e
    ) || e;
  }
});
function Xn(t, e, n, r) {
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
      return qn(e).map(
        (l) => (e[l].attribute || l).toLowerCase()
      );
    }
  };
  return qn(e).forEach((l) => {
    Yn(a.prototype, l, {
      get() {
        return this.$$c && l in this.$$c ? this.$$c[l] : this.$$d[l];
      },
      set(o) {
        var f;
        o = Xn(l, o, e), this.$$d[l] = o;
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
var ll = /* @__PURE__ */ q('<span class="lbl"> </span>'), cl = /* @__PURE__ */ q('<label class="xi-slider svelte-oitlcz"><!> <input type="range" class="svelte-oitlcz"/> <span class="val svelte-oitlcz"> </span></label>');
const ul = {
  hash: "svelte-oitlcz",
  code: '.xi-slider.svelte-oitlcz {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}input[type="range"].svelte-oitlcz {accent-color:var(--xi-accent, #3b82f6);vertical-align:middle;}.val.svelte-oitlcz {min-width:2.5em;text-align:right;font-variant-numeric:tabular-nums;}'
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
      R(_), V(() => ne(w, a())), X(m, _);
    };
    it(y, (m) => {
      a() && m(v);
    });
  }
  var h = j(y, 2);
  rt(h);
  var b = j(h, 2), p = P(b, !0);
  return R(b), R(g), V(() => {
    Z(h, "min", r()), Z(h, "max", s()), Z(h, "step", i()), gt(h, n()), h.disabled = l(), ne(p, n());
  }), U("input", h, u), U("change", h, f), X(t, g), oe(d);
}
Me(["input", "change"]);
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
let he = null, me = null;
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
  me && (t === "back" ? me.buf = me.buf.slice(0, -1) : t === "±" ? me.buf = me.buf.startsWith("-") ? me.buf.slice(1) : "-" + me.buf : t === "." && me.buf.includes(".") || (me.buf += t), e.textContent = me.buf || "0");
}
function nr() {
  he && (he.style.display = "none"), me = null;
}
function pl() {
  if (!me) return;
  const { buf: t, min: e, max: n, onCommit: r } = me;
  let s = Number(t);
  if (t === "" || t === "-" || Number.isNaN(s)) return nr();
  e != null && s < e && (s = e), n != null && s > n && (s = n), nr(), r == null || r(s);
}
function la(t = {}) {
  const e = t.document || globalThis.document;
  if (!e || !e.body) return !1;
  const n = hl(e);
  return me = {
    buf: t.value == null || t.value === "" ? "" : String(t.value),
    min: t.min,
    max: t.max,
    onCommit: t.onCommit
  }, n._parts.cap.textContent = t.label || "", n._parts.disp.textContent = me.buf || "0", n.style.display = "flex", !0;
}
var ml = /* @__PURE__ */ q('<span class="lbl"> </span>'), vl = /* @__PURE__ */ q('<label class="xi-number svelte-qlsqgz"><!> <input type="number" class="svelte-qlsqgz"/></label>');
const bl = {
  hash: "svelte-qlsqgz",
  code: ".xi-number.svelte-qlsqgz {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}input.svelte-qlsqgz {width:6em;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);accent-color:var(--xi-accent, #3b82f6);}input.svelte-qlsqgz:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function gl(t, e) {
  ae(e, !0), ue(t, bl);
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
  }, h = vl(), b = P(h);
  {
    var p = (_) => {
      var w = ml(), k = P(w, !0);
      R(w), V(() => ne(k, a())), X(_, w);
    };
    it(b, (_) => {
      a() && _(p);
    });
  }
  var m = j(b, 2);
  return rt(m), R(h), V(() => {
    Z(m, "min", r()), Z(m, "max", s()), Z(m, "step", i()), gt(m, n()), m.disabled = l();
  }), U("input", m, d), U("change", m, g), fr("focus", m, y), X(t, h), oe(v);
}
Me(["input", "change"]);
customElements.define("xi-number", fe(
  gl,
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
var xl = /* @__PURE__ */ q('<span class="lbl"> </span>'), yl = /* @__PURE__ */ q('<div class="xi-stepper svelte-1mzc9z9"><!> <div class="grp svelte-1mzc9z9"><button type="button" class="pm svelte-1mzc9z9" aria-label="decrement">−</button> <input type="number" class="svelte-1mzc9z9"/> <button type="button" class="pm svelte-1mzc9z9" aria-label="increment">+</button></div></div>');
const _l = {
  hash: "svelte-1mzc9z9",
  code: `.xi-stepper.svelte-1mzc9z9 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.grp.svelte-1mzc9z9 {display:inline-flex;align-items:stretch;}.pm.svelte-1mzc9z9 {\r
    /* big hit targets: kiosk/touch first */min-width:2.2rem;min-height:2.2rem;font-size:1.1rem;line-height:1;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);cursor:pointer;}.pm.svelte-1mzc9z9:first-child {border-radius:var(--xi-radius, 3px) 0 0 var(--xi-radius, 3px);}.pm.svelte-1mzc9z9:last-child  {border-radius:0 var(--xi-radius, 3px) var(--xi-radius, 3px) 0;}.pm.svelte-1mzc9z9:disabled {opacity:0.5;cursor:default;}input.svelte-1mzc9z9 {width:4.5em;text-align:center;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-left:0;border-right:0;accent-color:var(--xi-accent, #3b82f6);-moz-appearance:textfield;}input.svelte-1mzc9z9::-webkit-outer-spin-button, input.svelte-1mzc9z9::-webkit-inner-spin-button {-webkit-appearance:none;margin:0;   /* our own +/- replace the native spinners */}input.svelte-1mzc9z9:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}`
};
function wl(t, e) {
  ae(e, !0), ue(t, _l);
  let n = M(e, "value", 15, 0), r = M(e, "min", 7), s = M(e, "max", 7), i = M(e, "step", 7, 1), a = M(e, "label", 7, ""), l = M(e, "disabled", 7, !1), o = M(e, "numpad", 7, !0);
  const c = e.$$host, u = () => c.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 })), f = (E) => (r() != null && E < r() && (E = r()), s() != null && E > s() && (E = s()), E), d = (E) => {
    const N = Number(i()) || 1, T = r() != null ? Number(r()) : 0;
    return f(T + Math.round((E - T) / N) * N);
  };
  function g(E) {
    l() || (n(d(Number(n() || 0) + E * (Number(i()) || 1))), u());
  }
  function y(E) {
    const N = E.target.value === "" ? null : Number(E.target.value);
    n(N == null ? N : d(N)), u();
  }
  function v() {
    l() || !o() || la({
      value: n(),
      min: r(),
      max: s(),
      label: a(),
      onCommit: (E) => {
        n(d(Number(E))), u();
      }
    });
  }
  var h = {
    get value() {
      return n();
    },
    set value(E = 0) {
      n(E), A();
    },
    get min() {
      return r();
    },
    set min(E) {
      r(E), A();
    },
    get max() {
      return s();
    },
    set max(E) {
      s(E), A();
    },
    get step() {
      return i();
    },
    set step(E = 1) {
      i(E), A();
    },
    get label() {
      return a();
    },
    set label(E = "") {
      a(E), A();
    },
    get disabled() {
      return l();
    },
    set disabled(E = !1) {
      l(E), A();
    },
    get numpad() {
      return o();
    },
    set numpad(E = !0) {
      o(E), A();
    }
  }, b = yl(), p = P(b);
  {
    var m = (E) => {
      var N = xl(), T = P(N, !0);
      R(N), V(() => ne(T, a())), X(E, N);
    };
    it(p, (E) => {
      a() && E(m);
    });
  }
  var _ = j(p, 2), w = P(_), k = j(w, 2);
  rt(k);
  var C = j(k, 2);
  return R(_), R(b), V(() => {
    w.disabled = l(), Z(k, "min", r()), Z(k, "max", s()), Z(k, "step", i()), gt(k, n()), k.disabled = l(), C.disabled = l();
  }), U("click", w, () => g(-1)), U("change", k, y), fr("focus", k, v), U("click", C, () => g(1)), X(t, b), oe(h);
}
Me(["click", "change"]);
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
var kl = /* @__PURE__ */ q('<div class="head svelte-1v7f8vl"><span class="lbl"> </span><span class="val svelte-1v7f8vl"> </span></div>'), El = /* @__PURE__ */ q('<div><!> <div class="track svelte-1v7f8vl"><div class="fill svelte-1v7f8vl"></div> <input class="h lo svelte-1v7f8vl" type="range"/> <input class="h hi svelte-1v7f8vl" type="range"/></div></div>');
const Tl = {
  hash: "svelte-1v7f8vl",
  code: `.xi-range.svelte-1v7f8vl {display:block;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-1v7f8vl {display:flex;justify-content:space-between;margin-bottom:0.3rem;}.val.svelte-1v7f8vl {color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}.track.svelte-1v7f8vl {position:relative;height:1.6rem;}.track.svelte-1v7f8vl::before {content:"";position:absolute;left:0;right:0;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-border, #ccc);}.fill.svelte-1v7f8vl {position:absolute;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-accent, #3b82f6);}\r
  /* Two natives stacked on one track; only the thumbs take pointer events, so\r
     each handle stays independently draggable. */.h.svelte-1v7f8vl {position:absolute;left:0;right:0;top:0;width:100%;margin:0;height:1.6rem;background:none;pointer-events:none;-webkit-appearance:none;appearance:none;}.h.svelte-1v7f8vl::-webkit-slider-thumb {-webkit-appearance:none;pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;background:var(--xi-accent, #3b82f6);border:2px solid var(--xi-bg, #fff);cursor:pointer;}.h.svelte-1v7f8vl::-moz-range-thumb {pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;border:2px solid var(--xi-bg, #fff);background:var(--xi-accent, #3b82f6);cursor:pointer;}.disabled.svelte-1v7f8vl {opacity:0.5;}`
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
  })), f = (E) => Math.min(Math.max(Number(E), Number(s())), Number(i()));
  function d(E) {
    n(Math.min(f(E.target.value), Number(r()))), u();
  }
  function g(E) {
    r(Math.max(f(E.target.value), Number(n()))), u();
  }
  const y = (E) => {
    const N = Number(i()) - Number(s());
    return N > 0 ? (Number(E) - Number(s())) / N * 100 : 0;
  };
  var v = {
    get low() {
      return n();
    },
    set low(E = 0) {
      n(E), A();
    },
    get high() {
      return r();
    },
    set high(E = 100) {
      r(E), A();
    },
    get min() {
      return s();
    },
    set min(E = 0) {
      s(E), A();
    },
    get max() {
      return i();
    },
    set max(E = 100) {
      i(E), A();
    },
    get step() {
      return a();
    },
    set step(E = 1) {
      a(E), A();
    },
    get label() {
      return l();
    },
    set label(E = "") {
      l(E), A();
    },
    get disabled() {
      return o();
    },
    set disabled(E = !1) {
      o(E), A();
    }
  }, h = El();
  let b;
  var p = P(h);
  {
    var m = (E) => {
      var N = kl(), T = P(N), S = P(T, !0);
      R(T);
      var O = j(T), ee = P(O);
      R(O), R(N), V(() => {
        ne(S, l()), ne(ee, `${n() ?? ""} – ${r() ?? ""}`);
      }), X(E, N);
    };
    it(p, (E) => {
      l() && E(m);
    });
  }
  var _ = j(p, 2), w = P(_), k = j(w, 2);
  rt(k);
  var C = j(k, 2);
  return rt(C), R(_), R(h), V(
    (E, N) => {
      b = rs(h, 1, "xi-range svelte-1v7f8vl", null, b, { disabled: o() }), ra(w, `left:${E ?? ""}%; right:${N ?? ""}%`), Z(k, "min", s()), Z(k, "max", i()), Z(k, "step", a()), gt(k, n()), k.disabled = o(), Z(k, "aria-label", `${l() ?? ""} low`), Z(C, "min", s()), Z(C, "max", i()), Z(C, "step", a()), gt(C, r()), C.disabled = o(), Z(C, "aria-label", `${l() ?? ""} high`);
    },
    [() => y(n()), () => 100 - y(r())]
  ), U("input", k, d), U("input", C, g), X(t, h), oe(v);
}
Me(["input"]);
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
var Sl = /* @__PURE__ */ q('<span class="lbl"> </span>'), Cl = /* @__PURE__ */ q('<label class="xi-toggle svelte-p13h74"><input type="checkbox" class="svelte-p13h74"/> <!></label>');
const $l = {
  hash: "svelte-p13h74",
  code: ".xi-toggle.svelte-p13h74 {display:inline-flex;align-items:center;gap:0.4rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);cursor:pointer;}input.svelte-p13h74 {accent-color:var(--xi-accent, #3b82f6);}"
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
  var u = j(c, 2);
  {
    var f = (d) => {
      var g = Sl(), y = P(g, !0);
      R(g), V(() => ne(y, r())), X(d, g);
    };
    it(u, (d) => {
      r() && d(f);
    });
  }
  return R(o), V(() => {
    ia(c, n()), c.disabled = s();
  }), U("change", c, a), X(t, o), oe(l);
}
Me(["change"]);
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
var Ml = /* @__PURE__ */ q('<span class="lbl"> </span>'), Il = /* @__PURE__ */ q('<label class="opt svelte-121o4k3"><input type="radio" class="svelte-121o4k3"/> <span> </span></label>'), Ol = /* @__PURE__ */ q('<div class="xi-radio svelte-121o4k3" role="radiogroup"><!> <!></div>');
const Ll = {
  hash: "svelte-121o4k3",
  code: ".xi-radio.svelte-121o4k3 {display:inline-flex;align-items:center;gap:0.75rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}.opt.svelte-121o4k3 {display:inline-flex;align-items:center;gap:0.25rem;cursor:pointer;}input.svelte-121o4k3 {accent-color:var(--xi-accent, #3b82f6);}"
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
      var h = Ml(), b = P(h, !0);
      R(h), V(() => ne(b, s())), X(v, h);
    };
    it(d, (v) => {
      s() && v(g);
    });
  }
  var y = j(d, 2);
  return ta(y, 17, () => I(o), ea, (v, h) => {
    var b = Il(), p = P(b);
    rt(p);
    var m = j(p, 2), _ = P(m, !0);
    R(m), R(b), V(() => {
      Z(p, "name", a()), gt(p, I(h).value), ia(p, I(h).value === n()), p.disabled = i(), ne(_, I(h).label);
    }), U("change", p, () => c(I(h).value)), X(v, b);
  }), R(f), X(t, f), oe(u);
}
Me(["change"]);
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
var Dl = /* @__PURE__ */ q('<span class="lbl"> </span>'), Pl = /* @__PURE__ */ q("<option> </option>"), zl = /* @__PURE__ */ q('<label class="xi-dropdown svelte-9dmj0r"><!> <select class="svelte-9dmj0r"></select></label>');
const Bl = {
  hash: "svelte-9dmj0r",
  code: ".xi-dropdown.svelte-9dmj0r {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}select.svelte-9dmj0r {padding:0.15rem 0.3rem;}"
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
      var h = Dl(), b = P(h, !0);
      R(h), V(() => ne(b, s())), X(v, h);
    };
    it(f, (v) => {
      s() && v(d);
    });
  }
  var g = j(f, 2);
  ta(g, 21, () => I(l), ea, (v, h) => {
    var b = Pl(), p = P(b, !0);
    R(b);
    var m = {};
    V(() => {
      sl(b, I(h).value === n()), ne(p, I(h).label), m !== (m = I(h).value) && (b.value = (b.__value = I(h).value) ?? "");
    }), X(v, b);
  }), R(g);
  var y;
  return Qo(g), R(u), V(() => {
    g.disabled = i(), y !== (y = n()) && (g.value = (g.__value = n()) ?? "", sa(g, n()));
  }), U("change", g, o), X(t, u), oe(c);
}
Me(["change"]);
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
var Wl = /* @__PURE__ */ q('<input class="xi-text svelte-1m9d2ah" type="text"/>');
const Hl = {
  hash: "svelte-1m9d2ah",
  code: ".xi-text.svelte-1m9d2ah {box-sizing:border-box;width:100%;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.3em 0.5em;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.xi-text.svelte-1m9d2ah:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function Ul(t, e) {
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
  return rt(u), V(() => {
    gt(u, n()), Z(u, "placeholder", r()), u.disabled = s();
  }), U("input", u, l), U("change", u, o), X(t, u), oe(c);
}
Me(["input", "change"]);
customElements.define("xi-text", fe(Ul, { value: { reflect: !0 }, placeholder: {}, disabled: {} }, [], [], { mode: "open" }));
var jl = /* @__PURE__ */ q('<span class="lbl"> </span>'), Vl = /* @__PURE__ */ q('<label class="xi-file svelte-7hesp6"><!> <span class="wrap svelte-7hesp6"><input type="text" placeholder="path…" class="svelte-7hesp6"/> <button type="button" class="svelte-7hesp6">Browse…</button></span></label>');
const Xl = {
  hash: "svelte-7hesp6",
  code: ".xi-file.svelte-7hesp6 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-7hesp6 {display:inline-flex;align-items:stretch;gap:0.3rem;min-width:0;}input.svelte-7hesp6 {flex:1;min-width:0;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}input.svelte-7hesp6:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}button.svelte-7hesp6 {min-height:2.2rem;padding:0 0.7rem;cursor:pointer;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}button.svelte-7hesp6:disabled {opacity:0.5;cursor:default;}"
};
function Gl(t, e) {
  ae(e, !0), ue(t, Xl);
  let n = M(e, "value", 15, ""), r = M(e, "label", 7, ""), s = M(e, "disabled", 7, !1), i = M(e, "accept", 7, "");
  const a = e.$$host, l = (b, p) => a.dispatchEvent(new CustomEvent(b, { detail: p, bubbles: !0, composed: !0 }));
  function o(b) {
    n(b.target.value), l("change", { value: n() });
  }
  function c() {
    s() || l("browse", { value: n(), accept: i() });
  }
  var u = {
    get value() {
      return n();
    },
    set value(b = "") {
      n(b), A();
    },
    get label() {
      return r();
    },
    set label(b = "") {
      r(b), A();
    },
    get disabled() {
      return s();
    },
    set disabled(b = !1) {
      s(b), A();
    },
    get accept() {
      return i();
    },
    set accept(b = "") {
      i(b), A();
    }
  }, f = Vl(), d = P(f);
  {
    var g = (b) => {
      var p = jl(), m = P(p, !0);
      R(p), V(() => ne(m, r())), X(b, p);
    };
    it(d, (b) => {
      r() && b(g);
    });
  }
  var y = j(d, 2), v = P(y);
  rt(v);
  var h = j(v, 2);
  return R(y), R(f), V(() => {
    gt(v, n()), v.disabled = s(), h.disabled = s();
  }), U("change", v, o), U("click", h, c), X(t, f), oe(u);
}
Me(["change", "click"]);
customElements.define("xi-file", fe(
  Gl,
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
var ql = /* @__PURE__ */ q('<span class="lbl"> </span>'), Yl = /* @__PURE__ */ q('<label class="xi-color svelte-11w5rrb"><!> <span class="wrap svelte-11w5rrb"><input type="color" class="svelte-11w5rrb"/> <code class="hex svelte-11w5rrb"> </code></span></label>');
const Kl = {
  hash: "svelte-11w5rrb",
  code: `.xi-color.svelte-11w5rrb {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-11w5rrb {display:inline-flex;align-items:center;gap:0.4rem;}input[type="color"].svelte-11w5rrb {\r
    /* a big square swatch — touch-friendly, and reads as a colour, not a field */width:2.2rem;height:2.2rem;padding:0;cursor:pointer;background:none;border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.hex.svelte-11w5rrb {font-variant-numeric:tabular-nums;opacity:0.8;}`
};
function Jl(t, e) {
  ae(e, !0), ue(t, Kl);
  let n = M(e, "value", 15, "#000000"), r = M(e, "label", 7, ""), s = M(e, "disabled", 7, !1);
  const i = e.$$host, a = (b) => i.dispatchEvent(new CustomEvent(b, { detail: { value: n() }, bubbles: !0, composed: !0 }));
  function l(b) {
    n(b.target.value), a("input");
  }
  function o(b) {
    n(b.target.value), a("change");
  }
  var c = {
    get value() {
      return n();
    },
    set value(b = "#000000") {
      n(b), A();
    },
    get label() {
      return r();
    },
    set label(b = "") {
      r(b), A();
    },
    get disabled() {
      return s();
    },
    set disabled(b = !1) {
      s(b), A();
    }
  }, u = Yl(), f = P(u);
  {
    var d = (b) => {
      var p = ql(), m = P(p, !0);
      R(p), V(() => ne(m, r())), X(b, p);
    };
    it(f, (b) => {
      r() && b(d);
    });
  }
  var g = j(f, 2), y = P(g);
  rt(y);
  var v = j(y, 2), h = P(v, !0);
  return R(v), R(g), R(u), V(() => {
    gt(y, n()), y.disabled = s(), ne(h, n());
  }), U("input", y, l), U("change", y, o), X(t, u), oe(c);
}
Me(["input", "change"]);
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
var sc = /* @__PURE__ */ q('<canvas class="svelte-u66p5c"></canvas>');
const ic = {
  hash: "svelte-u66p5c",
  code: ":host {display:block;width:100%;height:100%;}canvas.svelte-u66p5c {width:100%;height:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:grab;touch-action:none;image-rendering:pixelated;}canvas.svelte-u66p5c:active {cursor:grabbing;}"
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
  function c(w, k) {
    n.dispatchEvent(new CustomEvent(w, { detail: k, bubbles: !0, composed: !0 }));
  }
  function u(w) {
    return !!w && typeof w != "string" && !("dataUrl" in w) && (typeof HTMLImageElement < "u" && w instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && w instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && w instanceof OffscreenCanvas || typeof ImageBitmap < "u" && w instanceof ImageBitmap);
  }
  function f(w) {
    if (u(w)) {
      d(w);
      return;
    }
    const k = new Image();
    k.onload = () => d(k), k.src = typeof w == "string" ? w : w.dataUrl;
  }
  function d(w) {
    const k = !s.imgW;
    i = w, s.imgW = w.naturalWidth || w.width, s.imgH = w.naturalHeight || w.height, a = document.createElement("canvas"), a.width = s.imgW, a.height = s.imgH, a.getContext("2d").drawImage(w, 0, 0), k && Rr(s), l();
  }
  function g(w) {
    if (!i) return;
    w.preventDefault();
    const k = r.getBoundingClientRect();
    fa(s, w.clientX - k.left, w.clientY - k.top, w.deltaY < 0 ? 1.15 : 1 / 1.15), l(), c("viewchange", { scale: s.scale });
  }
  let y = null, v = !1;
  function h(w) {
    var k;
    i && (y = { x: w.clientX, y: w.clientY }, v = !1, (k = r.setPointerCapture) == null || k.call(r, w.pointerId));
  }
  function b(w) {
    if (!y) return;
    const k = w.clientX - y.x, C = w.clientY - y.y;
    (k || C) && (v = !0), rc(s, k, C), y = { x: w.clientX, y: w.clientY }, l();
  }
  function p(w) {
    y && !v && m(w), y = null;
  }
  function m(w) {
    if (!i || !a) return;
    const k = r.getBoundingClientRect(), C = as(s, w.clientX - k.left, w.clientY - k.top), E = Math.floor(C.x), N = Math.floor(C.y);
    let T = null;
    if (E >= 0 && N >= 0 && E < s.imgW && N < s.imgH) {
      const S = a.getContext("2d").getImageData(E, N, 1, 1).data;
      T = [S[0], S[1], S[2]];
    }
    c("pixelpick", { x: E, y: N, rgb: T });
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
  is(_, (w) => r = w, () => r), fr("wheel", _, g), U("pointerdown", _, h), U("pointermove", _, b), U("pointerup", _, p), X(t, _), oe();
}
Me(["pointerdown", "pointermove", "pointerup"]);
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
function Uu(t, e) {
  Dr[t] = e;
}
function $s(t) {
  return Dr[t] ? Dr[t]() : null;
}
var uc = /* @__PURE__ */ q('<div class="xi-editor svelte-1b7biif"><div class="bar svelte-1b7biif"><span class="lbl"> </span> <span class="spacer svelte-1b7biif"></span> <button class="cancel svelte-1b7biif">Cancel</button> <button class="commit svelte-1b7biif">Commit</button></div> <canvas class="svelte-1b7biif"></canvas></div>');
const fc = {
  hash: "svelte-1b7biif",
  code: ":host {display:block;width:100%;height:100%;}.xi-editor.svelte-1b7biif {display:flex;flex-direction:column;height:100%;}.bar.svelte-1b7biif {display:flex;align-items:center;gap:0.5rem;padding:0.35rem 0.5rem;font:13px system-ui, sans-serif;background:var(--xi-bar-bg, #1f2937);color:#e5e7eb;}.spacer.svelte-1b7biif {flex:1;}button.svelte-1b7biif {padding:0.2rem 0.7rem;border:0;border-radius:4px;cursor:pointer;font:inherit;}.commit.svelte-1b7biif {background:var(--xi-accent, #6366f1);color:#fff;}.cancel.svelte-1b7biif {background:#374151;color:#e5e7eb;}canvas.svelte-1b7biif {flex:1;width:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:crosshair;touch-action:none;image-rendering:pixelated;}"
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
    const xe = new Image();
    xe.onload = () => y(xe), xe.src = typeof $ == "string" ? $ : $.dataUrl;
  }
  function y($) {
    const xe = !a.imgW;
    l = $, a.imgW = $.naturalWidth || $.width, a.imgH = $.naturalHeight || $.height, xe && Rr(a), u();
  }
  function v($) {
    o = $s($) || o, u();
  }
  const h = ($) => {
    const xe = i.getBoundingClientRect();
    return as(a, $.clientX - xe.left, $.clientY - xe.top);
  };
  function b($) {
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
    const xe = i.getBoundingClientRect();
    fa(a, $.clientX - xe.left, $.clientY - xe.top, $.deltaY < 0 ? 1.15 : 1 / 1.15), u();
  }
  function k() {
    !o || !o.done() || s.dispatchEvent(new CustomEvent("commit", {
      detail: { tool: o.type, result: o.result() },
      bubbles: !0,
      composed: !0
    }));
  }
  function C() {
    s.dispatchEvent(new CustomEvent("cancel", { detail: {}, bubbles: !0, composed: !0 }));
  }
  ur(() => {
    s.setFrame = g, s.setTool = v, s.getResult = () => o && o.done() ? o.result() : null, f();
    const $ = new ResizeObserver(f);
    return $.observe(i), () => $.disconnect();
  });
  var E = {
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
  }, N = uc(), T = P(N), S = P(T), O = P(S, !0);
  R(S);
  var ee = j(S, 4), Fe = j(ee, 2);
  R(T);
  var We = j(T, 2);
  return is(We, ($) => i = $, () => i), R(N), V(() => ne(O, r() || n())), U("click", ee, C), U("click", Fe, k), U("pointerdown", We, b), U("pointermove", We, p), U("pointerup", We, m), U("dblclick", We, _), fr("wheel", We, w), X(t, N), oe(E);
}
Me([
  "click",
  "pointerdown",
  "pointermove",
  "pointerup",
  "dblclick"
]);
customElements.define("xi-image-editor", fe(dc, { tool: {}, label: {} }, [], [], { mode: "open" }));
var hc = /* @__PURE__ */ q('<span class="ico svelte-1v6o256" aria-hidden="true"> </span>'), pc = /* @__PURE__ */ q("<button><!> <!></button>");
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
      R(y), V(() => ne(v, I(a))), X(g, y);
    };
    it(u, (g) => {
      I(a) && g(f);
    });
  }
  var d = j(u, 2);
  return na(d, e, "default", {}), R(o), V(() => {
    c = rs(o, 1, "xi-button svelte-1v6o256", null, c, { secondary: n() }), o.disabled = r();
  }), X(t, o), oe(l);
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
var bc = /* @__PURE__ */ q("<span><!></span>");
const gc = {
  hash: "svelte-e9efnj",
  code: ".xi-badge.svelte-e9efnj {display:inline-flex;align-items:center;font:var(--xi-font, 11px system-ui, sans-serif);font-size:0.85em;line-height:1;padding:0.2em 0.55em;border-radius:var(--xi-radius, 3px);background:var(--xi-badge-bg, #4d4d4d);color:var(--xi-badge-fg, #fff);white-space:nowrap;}.xi-badge.counter.svelte-e9efnj {border-radius:999px;padding:0.2em 0.6em;}"
};
function xc(t, e) {
  ae(e, !0), ue(t, gc);
  let n = M(e, "variant", 7, "");
  var r = {
    get variant() {
      return n();
    },
    set variant(l = "") {
      n(l), A();
    }
  }, s = bc();
  let i;
  var a = P(s);
  return na(a, e, "default", {}), R(s), V(() => i = rs(s, 1, "xi-badge svelte-e9efnj", null, i, { counter: n() === "counter" })), X(t, s), oe(r);
}
customElements.define("xi-badge", fe(xc, { variant: { reflect: !0 } }, ["default"], [], { mode: "open" }));
var yc = /* @__PURE__ */ q('<div class="xi-trace svelte-1m1z2sd"><span class="lbl"> </span> <canvas class="svelte-1m1z2sd"></canvas> <span class="val svelte-1m1z2sd"> </span></div>');
const _c = {
  hash: "svelte-1m1z2sd",
  code: ".xi-trace.svelte-1m1z2sd {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}canvas.svelte-1m1z2sd {width:120px;height:28px;display:block;}.val.svelte-1m1z2sd {min-width:3em;text-align:right;font-variant-numeric:tabular-nums;}"
};
function wc(t, e) {
  ae(e, !0), ue(t, _c);
  let n = M(e, "key", 7, ""), r = M(e, "label", 7, ""), s = M(e, "max", 7, 60);
  const i = e.$$host;
  let a, l = /* @__PURE__ */ Ue(null), o = /* @__PURE__ */ Ue(ht([]));
  function c() {
    if (!a) return;
    const m = a.getContext && a.getContext("2d");
    if (!m) return;
    const _ = a.width = a.clientWidth || 120, w = a.height = a.clientHeight || 28;
    if (m.clearRect(0, 0, _, w), I(o).length < 2) return;
    const k = Math.min(...I(o)), C = Math.max(...I(o)), E = C - k || 1;
    m.beginPath(), I(o).forEach((N, T) => {
      const S = T / (I(o).length - 1) * (_ - 2) + 1, O = w - 2 - (N - k) / E * (w - 4);
      T ? m.lineTo(S, O) : m.moveTo(S, O);
    }), m.strokeStyle = getComputedStyle(i).getPropertyValue("--xi-accent") || "#3b82f6", m.lineWidth = 1.5, m.stroke();
  }
  function u(m) {
    const _ = m && m[n()];
    _ && (Ce(l, _.value, !0), typeof _.value == "number" && Number.isFinite(_.value) && (Ce(o, [...I(o), _.value].slice(-s()), !0), c()), i.dispatchEvent(new CustomEvent("sample", { detail: { value: _.value }, bubbles: !0, composed: !0 })));
  }
  ur(() => {
    i.update = u, Object.defineProperty(i, "latest", { get: () => I(l), configurable: !0 }), Object.defineProperty(i, "history", { get: () => I(o).slice(), configurable: !0 }), c();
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
  var h = j(y, 2);
  is(h, (m) => a = m, () => a);
  var b = j(h, 2), p = P(b, !0);
  return R(b), R(g), V(
    (m) => {
      ne(v, r() || n()), ne(p, m);
    },
    [() => f(I(l))]
  ), X(t, g), oe(d);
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
  const e = t.files || [], n = (t.scopes || []).map(([v, h], b) => ({ i: b, name: v, parent: h < 0 ? null : h })), r = (v) => {
    const h = [];
    for (let b = v; b != null && b >= 0; b = n[b].parent) h.unshift(n[b]);
    return h;
  };
  for (const v of n)
    v.chain = r(v.i), v.tpl = v.chain.map((h) => h.name).join("/");
  const s = (t.sites || []).map(([v, h, b, p], m) => ({
    i: m,
    f: e[v],
    l: h,
    name: b,
    scope: p < 0 ? null : p,
    key: Ms(e[v], h),
    dup: 1
  })), i = /* @__PURE__ */ new Map();
  for (const v of s) {
    const h = `${v.scope}|${v.name}`;
    i.has(h) || i.set(h, []), i.get(h).push(v);
  }
  for (const v of i.values())
    v.sort((h, b) => h.f < b.f ? -1 : h.f > b.f ? 1 : h.l - b.l), v.forEach((h, b) => {
      h.dup = b + 1;
    });
  const a = (v) => v.dup > 1 ? `${v.name}#${v.dup}` : v.name;
  for (const v of s) {
    const h = v.scope == null ? [] : n[v.scope].chain;
    v.tpl = [...h.map((b) => b.name), a(v)].join("/");
  }
  const l = (v, h) => v == null ? "" : n[v].chain.map((b, p) => b.name === Sc ? b.name : `${b.name}[${h[p]}]`).join("/") + "/", o = (t.steps || []).map(([v, h, b, p, m, _], w) => {
    const k = s[v], C = l(k.scope, h);
    return {
      i: w,
      site: v,
      siteKey: k.key,
      f: k.f,
      l: k.l,
      name: k.name,
      tpl: k.tpl,
      chain: h,
      k: b,
      t0: p,
      dt: m,
      s: As[_] ?? "ran",
      path: C + a(k) + (b > 1 ? `~${b}` : ""),
      prefix: C
    };
  }), c = (t.csites || []).map(([v, h, b, p, m], _) => ({ i: _, f: e[v], l: h, name: b, code: p, unit: m, key: Ms(e[v], h) })), u = (t.checks || []).map(([v, h, b, p, m, _], w) => {
    const k = c[v], C = o[h];
    return {
      i: w,
      csite: v,
      siteKey: k.key,
      step: h,
      name: k.name,
      code: k.code,
      unit: k.unit,
      v: b,
      op: p,
      lim: m ?? void 0,
      ok: !!_,
      path: `${C ? C.path : Cc}:${k.name}`
    };
  }), f = (t.vals || []).map(([v, h, b]) => {
    var p;
    return { step: v, path: (p = o[v]) == null ? void 0 : p.path, k: h, v: b };
  }), d = (t.shows || []).map(([v, h, b, p, m]) => {
    var _;
    return { step: v, path: (_ = o[v]) == null ? void 0 : _.path, k: h, t: b, w: p, h: m };
  }), g = (t.iters || []).map(([v, h, b, p]) => ({
    scope: v,
    tpl: n[v].tpl,
    chain: h,
    label: b ?? null,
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
let Uc = 0;
const ma = () => Math.random().toString(36).slice(2, 10), Os = /* @__PURE__ */ new WeakMap(), Ls = (t) => {
  const e = t && t.ws;
  if (!e) return "";
  let n = Os.get(e);
  return n || (n = "web-" + ma(), Os.set(e, n)), n;
}, jc = `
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
`, Vc = { ok: "✓", ng: "✕", none: "–" };
class Xc extends HTMLElement {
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
    super(), this._model = new Pc(), this._offs = [], this._client = null, this._owner = "xi-step-map#" + ++Uc + "-" + ma(), this._subscribedOn = null, this._conn = "none", this._stale = !1, this._note = null, this._builtVersion = -1, this._btns = /* @__PURE__ */ new Map(), this._raf = 0;
    const e = this.attachShadow({ mode: "open" });
    e.innerHTML = `<style>${jc}</style><div class="wrap">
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
      d.className = `node ${f.status}` + (f.threw ? " threw" : ""), d.querySelector(".ic").textContent = Vc[f.status];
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
customElements.get("xi-step-map") || customElements.define("xi-step-map", Xc);
const Gc = 4003, qc = /\d+\.\d+\.\d+/;
function Ds(t, e) {
  const n = t && typeof t.code == "number" ? t.code : null, r = t && t.reason || "";
  return e && e.busy ? { busy: !0, code: n, reason: "single-client-busy" } : n === Gc || /single-client-busy/i.test(r) ? { busy: !0, code: n, reason: r || "single-client-busy" } : { busy: !1, code: n, reason: r };
}
class ju {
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
            const c = await this.cmd("version"), u = c && c.version, f = e.checkVersion === !0 ? qc : e.checkVersion;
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
function Vu(t = {}) {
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
function Xu(t) {
  cs.delete(t);
}
function Qc(t, e, { label: n, min: r, max: s, step: i }, a) {
  const l = t.createElement(e);
  n && l.setAttribute("label", n);
  for (const [o, c] of [["min", r], ["max", s], ["step", i]])
    c != null && l.setAttribute(o, String(c));
  return l.addEventListener("change", (o) => a(o.detail.value, l)), l;
}
async function Gu(t, e) {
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
      if (p.type === "control") return b(p, m);
      if (p.type === "tabs" || p.children && p.children.some((_) => _.type === "tab"))
        return y(p, m);
      if (p.type === "grid") return v(p, m);
      if (p.type === "section") return h(p, m);
      for (const _ of p.children || []) g(_, m);
    }
  }, y = (p, m) => {
    const _ = (p.children || []).filter((E) => E.type === "tab"), w = i.createElement("div");
    w.className = "xi-tabs";
    const k = i.createElement("div");
    k.className = "xi-tabbar";
    const C = [];
    _.forEach((E, N) => {
      const T = i.createElement("button");
      T.className = "xi-tab", T.type = "button", T.textContent = E.title || `Tab ${N + 1}`;
      const S = i.createElement("div");
      S.className = "xi-tabpanel", S.style.display = N === 0 ? "" : "none", N === 0 && T.classList.add("active"), T.addEventListener("click", () => {
        C.forEach((O, ee) => {
          O.panel.style.display = ee === N ? "" : "none", O.btn.classList.toggle("active", ee === N);
        });
      });
      for (const O of E.children || []) g(O, S);
      k.appendChild(T), w.appendChild(S), C.push({ btn: T, panel: S });
    }), w.insertBefore(k, w.firstChild), m.appendChild(w);
  }, v = (p, m) => {
    const _ = i.createElement("div");
    _.className = "xi-grid", _.style.display = "grid", _.style.gridTemplateColumns = `repeat(${p.columns || 12}, 1fr)`;
    for (const w of p.children || []) g(w, _);
    m.appendChild(_);
  }, h = (p, m) => {
    const _ = i.createElement("section");
    if (_.className = "xi-section", p.collapsed && (_.dataset.collapsed = "1"), p.title) {
      const k = i.createElement("h3");
      k.className = "xi-section-title", k.textContent = p.title, _.appendChild(k);
    }
    const w = i.createElement("div");
    w.className = "xi-section-body";
    for (const k of p.children || []) g(k, w);
    _.appendChild(w), d(_, p), m.appendChild(_);
  }, b = (p, m) => {
    const _ = p.widget, w = s && _ in s ? s[_] : cs.get(_);
    if (typeof w == "function") {
      const T = w(p, { doc: i, client: n, instance: r, state: o, pushDef: f }), S = T && T.el ? T : { el: T };
      if (!S.el) return;
      d(S.el, p), m.appendChild(S.el), S.update && c.push({ update: S.update }), S.destroy && u.push(S.destroy);
      return;
    }
    const k = typeof w == "string";
    if (!k && (_ === "title" || _ === "label")) {
      const T = i.createElement(_ === "title" ? "h4" : "p");
      T.className = _ === "title" ? "xi-title" : "xi-label", T.textContent = p.label || "", d(T, p), m.appendChild(T);
      return;
    }
    if (!k && _ === "divider") {
      const T = i.createElement("hr");
      T.className = "xi-divider", m.appendChild(T);
      return;
    }
    if (!k && _ === "readout") {
      const T = i.createElement("div");
      T.className = "xi-readout";
      const S = i.createElement("div");
      S.className = "xi-readout-k", S.textContent = p.label || p.key || "";
      const O = i.createElement("div");
      O.className = "xi-readout-v", O.textContent = String(o[p.key] ?? ""), T.appendChild(S), T.appendChild(O), d(T, p), p.key && c.push({ el: O, key: p.key, readout: !0 }), m.appendChild(T);
      return;
    }
    if (!k && _ === "view") {
      const T = i.createElement("div");
      T.className = "xi-view", p.channel && (T.dataset.channel = p.channel), p.label && T.setAttribute("label", p.label), d(T, p), m.appendChild(T);
      return;
    }
    if (!k && _ === "button") {
      const T = i.createElement("button");
      T.className = "xi-button", T.type = "button", T.textContent = p.label || p.command || "", T.addEventListener("click", () => {
        n.exchangeInstance && n.exchangeInstance(r, { command: p.command });
      }), d(T, p), m.appendChild(T);
      return;
    }
    if (!k && _ === "range") {
      const T = i.createElement("xi-range");
      p.label && T.setAttribute("label", p.label);
      for (const [O, ee] of [["min", p.min], ["max", p.max], ["step", p.step]])
        ee != null && T.setAttribute(O, String(ee));
      p.sem && T.setAttribute("data-sem", p.sem), T.addEventListener("change", (O) => {
        const { low: ee, high: Fe } = O.detail || {};
        p.key && ee != null && (o[p.key] = ee), p.key2 && Fe != null && (o[p.key2] = Fe), f(p.key, o[p.key]);
      });
      const S = i.createElement("div");
      S.className = "xi-control", S.appendChild(T), d(S, p), m.appendChild(S), p.key in o && (T.low = o[p.key]), p.key2 in o && (T.high = o[p.key2]), c.push({ el: T, key: p.key, key2: p.key2, range: !0 });
      return;
    }
    if (!k && !(_ in zs)) {
      const T = i.createElement("div");
      T.className = "xi-missing", T.style.cssText = "border:1px dashed #d97706;border-radius:6px;padding:8px 10px;font-size:12px;opacity:.85", T.textContent = `⚠ no component for widget "${_}"` + (p.key ? ` (key: ${p.key})` : "") + ` — wire it with registerWidget("${_}", …)`, d(T, p), m.appendChild(T);
      return;
    }
    const C = k ? w : zs[_], E = Qc(i, C, {
      label: p.label,
      min: p.min,
      max: p.max,
      step: p.step
    }, (T) => f(p.key, T));
    p.sem && E.setAttribute("data-sem", p.sem), C !== `xi-${_}` && E.setAttribute("data-widget", _), _ === "numpad" && E.setAttribute("numpad", "");
    const N = i.createElement("div");
    N.className = "xi-control", N.appendChild(E), d(N, p), m.appendChild(N), p.options != null && (E.options = p.options), p.key in o && (E.value = o[p.key]), c.push({ el: E, key: p.key });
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
async function qu(t, e) {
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
class ba extends Error {
  constructor(e) {
    super(e), this.name = new.target.name;
  }
}
class ga extends ba {
}
class ou extends ga {
}
class pt extends ba {
}
class dn extends pt {
}
class lu extends pt {
}
class Hs extends pt {
}
class Us extends pt {
}
class cu extends pt {
}
new TextEncoder();
function js(t, e) {
  const n = Number(t >> 32n & 0xffffffffn), r = Number(t & 0xffffffffn);
  e.u32(n), e.u32(r);
}
function Vs(t, e) {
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
      if (typeof i != "string") throw new Us(`canonical map keys must be string, got ${typeof i}`);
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
        br(this._readBin(Number(this._uint(1))), n);
        return;
      case 197:
        br(this._readBin(Number(this._uint(2))), n);
        return;
      case 198:
        br(this._readBin(Number(this._uint(4))), n);
        return;
      case 202: {
        const s = this._need(4);
        Vs(this.dv.getFloat32(s, !1), n);
        return;
      }
      case 203: {
        const s = this._need(8);
        Vs(this.dv.getFloat64(s, !1), n);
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
    throw new ga("the default canonical writer cannot emit ext types");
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
      else throw new Us(`canonical map keys must be string (marker 0x${i.toString(16)})`);
      hn(a, r), this.transcodeValue(n + 1, r);
    }
  }
}
function Ke(t, e) {
  if (t >= Bs && t <= Fs) {
    e.u8(211);
    const n = t < 0n ? (1n << 64n) + t : t;
    js(n, e);
  } else if (t > Fs && t <= Ws)
    e.u8(207), js(t, e);
  else
    throw new ou(`integer ${t} is outside the canonical range [${Bs}, ${Ws}]`);
}
function hn(t, e) {
  e.u8(219), e.u32(t.length), e.bytes(t);
}
function br(t, e) {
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
function gr(t, e, n) {
  return t + (e - t) * n;
}
function Xs(t, e) {
  const n = Math.min(1, Math.max(0, e)) * (t.length - 1), r = Math.floor(n), s = n - r, i = t[r], a = t[Math.min(t.length - 1, r + 1)];
  return [Math.round(gr(i[0], a[0], s)), Math.round(gr(i[1], a[1], s)), Math.round(gr(i[2], a[2], s))];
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
], mu = [[0, 0, 131], [0, 60, 170], [5, 255, 255], [255, 255, 0], [250, 0, 0], [128, 0, 0]], Gs = {
  gray: (t) => {
    const e = Math.round(Math.min(1, Math.max(0, t)) * 255);
    return [e, e, e];
  },
  viridis: (t) => Xs(pu, t),
  jet: (t) => Xs(mu, t)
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
function bu(t, e, n, r, { range: s, colormap: i = "viridis" } = {}) {
  const a = xa(t, r, e * n), { norm: l, min: o, max: c } = ya(a, s), u = Gs[i] || Gs.viridis, f = new Uint8ClampedArray(e * n * 4);
  for (let d = 0; d < e * n; d++) {
    const [g, y, v] = u(l[d]), h = d * 4;
    f[h] = g, f[h + 1] = y, f[h + 2] = v, f[h + 3] = 255;
  }
  return { rgba: f, min: o, max: c };
}
function gu(t, { width: e, height: n, range: r, pad: s = 2 } = {}) {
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
function qs(t, e, n, r) {
  const s = t.getContext && t.getContext("2d");
  if (!s || !s.putImageData) return !1;
  const i = t.ownerDocument || globalThis.document, a = s.createImageData ? s.createImageData(n, r) : new i.defaultView.ImageData(n, r);
  return a.data.set(e), s.putImageData(a, 0, 0), !0;
}
const _a = {
  image(t, { desc: e, payload: n }) {
    const { w: r, h: s, c: i = 1 } = e, a = vu(n, r, s, i);
    return qs(Bn(t, r, s), a, r, s), { kind: "image", w: r, h: s, c: i };
  },
  heatmap(t, { desc: e, payload: n }) {
    const { w: r, h: s, dt: i = "f32" } = e, { rgba: a, min: l, max: o } = bu(n, r, s, i, { range: e.range, colormap: e.colormap });
    return qs(Bn(t, r, s), a, r, s), { kind: "heatmap", w: r, h: s, min: l, max: o, colormap: e.colormap || "viridis" };
  },
  profile(t, { desc: e, payload: n }) {
    const r = xu(e), s = xa(n, e.dt || "f32", r), i = e.width || 240, a = e.height || 80, l = gu(s, { width: i, height: a, range: e.range }), o = Bn(t, i, a), c = o.getContext && o.getContext("2d");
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
    const k = Math.max(0, s - (Ys() - u));
    f = window.setTimeout(d, k);
  }, y = (k) => {
    const C = new Blob([k], { type: "image/jpeg" }), E = URL.createObjectURL(C), N = new Image();
    N.onload = () => {
      l === 0 && (l = N.naturalWidth, o = N.naturalHeight, c.w === 0 && (c = { x: 0, y: 0, w: l, h: o })), i.width = N.naturalWidth, i.height = N.naturalHeight, a.drawImage(N, 0, 0), URL.revokeObjectURL(E);
    }, N.src = E;
  }, v = (k, C, E) => {
    if (l === 0) return;
    const N = Xt(c.w * E, 16, l), T = Xt(c.h * E, 16, o), S = k / i.clientWidth, O = C / i.clientHeight;
    c = {
      x: Xt(c.x + (c.w - N) * S, 0, l - N),
      y: Xt(c.y + (c.h - T) * O, 0, o - T),
      w: N,
      h: T
    }, g();
  }, h = (k) => {
    k.preventDefault(), v(k.offsetX, k.offsetY, k.deltaY > 0 ? 1.1 : 1 / 1.1);
  };
  let b = null;
  const p = (k) => b = { x: k.clientX, y: k.clientY }, m = () => b = null, _ = (k) => {
    if (!b || l === 0) return;
    const C = (k.clientX - b.x) / i.clientWidth * c.w, E = (k.clientY - b.y) / i.clientHeight * c.h;
    c = {
      ...c,
      x: Xt(c.x - C, 0, l - c.w),
      y: Xt(c.y - E, 0, o - c.h)
    }, b = { x: k.clientX, y: k.clientY }, g();
  };
  i.addEventListener("wheel", h, { passive: !1 }), i.addEventListener("mousedown", p), window.addEventListener("mouseup", m), window.addEventListener("mousemove", _);
  const w = n.onFrame(e, y);
  return () => {
    f !== null && window.clearTimeout(f), i.removeEventListener("wheel", h), i.removeEventListener("mousedown", p), window.removeEventListener("mouseup", m), window.removeEventListener("mousemove", _), w(), t.removeChild(i);
  };
}
function Xt(t, e, n) {
  return t < e ? e : t > n ? n : t;
}
function Ys() {
  return typeof performance < "u" ? performance.now() : Date.now();
}
var Su = /* @__PURE__ */ q('<div class="stage svelte-1i8due5"><div class="box svelte-1i8due5"><span class="tag svelte-1i8due5"> </span></div></div>');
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
  return R(o), R(l), R(a), V(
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
  ), X(t, a), oe(i);
}
fe(wa, { roi: {}, img: {} }, [], [], { mode: "open" });
var $u = /* @__PURE__ */ q('<div class="teach svelte-19tk5a0"><div class="head svelte-19tk5a0"><span class="title svelte-19tk5a0">Teach ROI</span> <span class="key svelte-19tk5a0"> </span></div> <!> <div class="fields svelte-19tk5a0"><xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper></div> <button class="apply svelte-19tk5a0">Apply ROI</button></div>', 2);
const Au = {
  hash: "svelte-19tk5a0",
  code: ".teach.svelte-19tk5a0 {display:grid;gap:10px;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-19tk5a0 {display:flex;justify-content:space-between;align-items:baseline;}.title.svelte-19tk5a0 {font-weight:600;}.key.svelte-19tk5a0 {font-size:10px;opacity:0.6;font-family:monospace;}.fields.svelte-19tk5a0 {display:grid;grid-template-columns:repeat(2, 1fr);gap:8px;}.apply.svelte-19tk5a0 {padding:8px;border-radius:7px;cursor:pointer;font-weight:600;color:#fff;background:var(--xi-accent, #3b82f6);border:none;}.apply.svelte-19tk5a0:disabled {opacity:0.35;cursor:default;}"
};
function ka(t, e) {
  var T;
  ae(e, !0), ue(t, Au);
  let n = M(e, "values", 7), r = M(e, "pushDef", 7), s = M(e, "node", 7);
  const i = ((T = s()) == null ? void 0 : T.key) || "roi", a = (S) => {
    const [O, ee, Fe, We] = String(S ?? "").split(",").map(Number);
    return { x: O || 0, y: ee || 0, w: Fe || 120, h: We || 80 };
  };
  let l = /* @__PURE__ */ Ue(ht(a(n()[i])));
  ur(() => {
    Ce(l, a(n()[i]), !0);
  });
  const o = () => `${I(l).x},${I(l).y},${I(l).w},${I(l).h}` !== String(n()[i] ?? ""), c = (S) => (O) => {
    Ce(l, { ...I(l), [S]: Number(O.detail.value) || 0 }, !0);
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
  }, f = $u(), d = P(f), g = j(P(d), 2), y = P(g);
  R(g), R(d);
  var v = j(d, 2);
  wa(v, {
    get roi() {
      return I(l);
    }
  });
  var h = j(v, 2), b = P(h);
  te(b, "label", "X"), te(b, "min", "0"), te(b, "max", "320"), te(b, "step", "4"), V(() => te(b, "value", I(l).x));
  var p = /* @__PURE__ */ St(() => c("x")), m = j(b, 2);
  te(m, "label", "Y"), te(m, "min", "0"), te(m, "max", "180"), te(m, "step", "4"), V(() => te(m, "value", I(l).y));
  var _ = /* @__PURE__ */ St(() => c("y")), w = j(m, 2);
  te(w, "label", "W"), te(w, "min", "8"), te(w, "max", "320"), te(w, "step", "4"), V(() => te(w, "value", I(l).w));
  var k = /* @__PURE__ */ St(() => c("w")), C = j(w, 2);
  te(C, "label", "H"), te(C, "min", "8"), te(C, "max", "180"), te(C, "step", "4"), V(() => te(C, "value", I(l).h));
  var E = /* @__PURE__ */ St(() => c("h"));
  R(h);
  var N = j(h, 2);
  return R(f), V(
    (S) => {
      ne(y, `def: ${i ?? ""}`), N.disabled = S;
    },
    [() => !o()]
  ), U("change", b, function(...S) {
    var O;
    (O = I(p)) == null || O.apply(this, S);
  }), U("change", m, function(...S) {
    var O;
    (O = I(_)) == null || O.apply(this, S);
  }), U("change", w, function(...S) {
    var O;
    (O = I(k)) == null || O.apply(this, S);
  }), U("change", C, function(...S) {
    var O;
    (O = I(E)) == null || O.apply(this, S);
  }), U("click", N, () => r()(i, `${I(l).x},${I(l).y},${I(l).w},${I(l).h}`)), X(t, f), oe(u);
}
Me(["change", "click"]);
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
const us = (t) => !!(t && t.card), jt = (t) => !!(t && (t.dir === "row" || t.dir === "col") && Array.isArray(t.children) && t.children.length >= 1), at = (t) => !!(t && Array.isArray(t.tabs) && t.tabs.length >= 1 && t.tabs.every((e) => e && e.child)), Dn = () => ({ type: "verdict", bind: {}, config: { title: "(empty)" } });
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
  jt(t) ? t.children.forEach((r, s) => zr(r, e, [...n, s])) : at(t) && t.tabs.forEach((r, s) => zr(r.child, e, [...n, s]));
}
function ef(t) {
  let e = 0;
  return zr(t, () => e++), e;
}
function Fu(t, e) {
  let n = t;
  for (const r of e)
    if (jt(n) || at(n)) n = Na(n, r);
    else return;
  return n;
}
function Be(t, e, n) {
  if (e.length === 0) return n(t);
  const [r, ...s] = e;
  return Bu(t, r, Be(Na(t, r), s, n));
}
function tf(t, e, n, r = Dn()) {
  return Be(t, e, (s) => ({ dir: n === "col" ? "col" : "row", children: [s, { card: r }], weights: [1, 1] }));
}
function nf(t, e, n, r = Dn()) {
  if (n = n === "col" ? "col" : "row", e.length === 0) return { dir: n, children: [t, { card: r }], weights: [1, 1] };
  const s = e.slice(0, -1), i = e[e.length - 1], a = Fu(t, s);
  return jt(a) && a.dir === n ? Be(t, s, (l) => {
    const o = l.children.slice();
    o.splice(i + 1, 0, { card: r });
    const c = fs(l);
    return c.splice(i + 1, 0, c[i]), { ...l, children: o, weights: c };
  }) : Be(t, e, (l) => ({ dir: n, children: [l, { card: r }], weights: [1, 1] }));
}
function rf(t, e) {
  if (e.length === 0) return { card: Dn() };
  const n = e.slice(0, -1), r = e[e.length - 1];
  return Be(t, n, (s) => {
    if (!jt(s)) return s;
    const i = s.children.filter((l, o) => o !== r), a = fs(s).filter((l, o) => o !== r);
    return i.length === 1 ? i[0] : { ...s, children: i, weights: a };
  });
}
function sf(t, e, n) {
  return Be(t, e, () => ({ card: n }));
}
function af(t, e, n) {
  return Be(t, e, (r) => jt(r) ? { ...r, weights: n.slice() } : r);
}
function of(t, e) {
  return Be(t, e, (n) => ({ tabs: [{ name: "Page 1", child: n }, { name: "Page 2", child: { card: Dn() } }], active: 0 }));
}
function lf(t, e, n, r = { card: Dn() }) {
  return Be(t, e, (s) => at(s) ? { ...s, tabs: [...s.tabs, { name: n || `Page ${s.tabs.length + 1}`, child: r }], active: s.tabs.length } : s);
}
function cf(t, e, n) {
  return Be(t, e, (r) => {
    if (!at(r)) return r;
    const s = r.tabs.filter((i, a) => a !== n);
    return s.length === 1 ? s[0].child : { ...r, tabs: s, active: Math.max(0, Math.min(r.active || 0, s.length - 1)) };
  });
}
function uf(t, e, n, r) {
  return Be(t, e, (s) => at(s) ? { ...s, tabs: s.tabs.map((i, a) => a === n ? { ...i, name: r } : i) } : s);
}
function ff(t, e, n) {
  return Be(t, e, (r) => at(r) ? { ...r, active: n } : r);
}
function Ks(t, e = "root") {
  return us(t) ? t.card.type ? [] : [`${e}: leaf has no card.type`] : jt(t) ? t.children.flatMap((n, r) => Ks(n, `${e}.${r}`)) : at(t) ? t.tabs.flatMap((n, r) => Ks(n.child, `${e}.${n.name || r}`)) : [`${e}: node is not a leaf {card}, split {dir,children}, or tabs {tabs}`];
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
    const b = Ta[h.type], p = s.createElement(b ? `xi-card-${h.type}` : "div");
    return b || (p.textContent = `unknown card: ${h.type}`, p.style.cssText = "color:#f88;padding:8px"), p.binding = h.bind || {}, p.config = h.config || {}, b && "client" in p && (p.client = e), p.style.minWidth = "0", p.style.minHeight = "0", p.style.overflow = "hidden", b && l.push(p), p;
  }
  function f(h) {
    let b = Math.min(h.active || 0, h.tabs.length - 1);
    const p = s.createElement("div");
    p.style.cssText = "display:flex;flex-direction:column;min-width:0;min-height:0;width:100%;height:100%";
    const m = s.createElement("div");
    m.style.cssText = "display:flex;gap:2px;flex:0 0 auto;align-items:center;padding:2px 2px 0;overflow:auto";
    const _ = s.createElement("div");
    _.style.cssText = "flex:1 1 0;min-width:0;min-height:0;position:relative";
    const w = [], k = [], C = () => {
      w.forEach((E, N) => {
        const T = N === b;
        E.style.background = T ? "#1e1e1e" : "#121212", E.style.color = T ? "#ddd" : "#888";
      }), k.forEach((E, N) => {
        E.style.display = N === b ? E.dataset.disp || "" : "none";
      });
    };
    return h.tabs.forEach((E, N) => {
      const T = s.createElement("div");
      T.style.cssText = "padding:4px 11px;cursor:pointer;border-radius:6px 6px 0 0;border:1px solid #333;border-bottom:none;font:12px system-ui,sans-serif", T.textContent = E.name || `Page ${N + 1}`, T.onclick = () => {
        b = N, C();
      }, w.push(T), m.appendChild(T);
      const S = d(E.child);
      S.style.cssText += ";position:absolute;inset:0;min-width:0;min-height:0;border:1px solid #333;border-radius:0 6px 6px 6px;overflow:hidden", S.dataset.disp = S.style.display, k.push(S), _.appendChild(S);
    }), C(), p.append(m, _), p;
  }
  function d(h) {
    if (us(h)) return u(h.card);
    if (at(h)) return f(h);
    if (!jt(h)) {
      const _ = s.createElement("div");
      return _.textContent = "bad layout node", _.style.color = "#f88", _;
    }
    const b = h.dir === "col", p = s.createElement("div");
    p.style.cssText = `display:flex;flex-direction:${b ? "column" : "row"};min-width:0;min-height:0;width:100%;height:100%`;
    const m = zu(h);
    return h.children.forEach((_, w) => {
      const k = d(_);
      k.style.flex = `${m[w]} 1 0`, k.style.minWidth = "0", k.style.minHeight = "0", p.appendChild(k);
    }), p;
  }
  function g() {
    l = [], t.replaceChildren(), t.style.cssText += ";display:flex;min-width:0;min-height:0";
    const h = n && n.layout;
    if (!h) return;
    const b = d(h);
    b.style.flex = "1 1 0", b.style.minWidth = "0", b.style.minHeight = "0", t.appendChild(b), c();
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
  Gc as BUSY_CLOSE_CODE,
  Ta as CARDS,
  Gs as COLORMAPS,
  eu as CONTROL_TAGS,
  _a as RENDERERS,
  da as STEPS_CHANNEL,
  Pc as StepModel,
  Dr as TOOLS,
  hf as XI_COMPONENTS,
  ju as XiClient,
  nf as addSibling,
  lf as addTab,
  ef as countLeaves,
  Jc as createVsCodeApi,
  Nc as decodeXEX1,
  zr as eachLeaf,
  Dn as emptyCard,
  Fu as getNode,
  bu as heatmapRGBA,
  vu as imageRGBA,
  tu as inferDescriptor,
  Vu as installVsCodeShim,
  us as isLeaf,
  jt as isSplit,
  at as isTabs,
  $s as makeTool,
  df as mountDashboard,
  Zu as mountLiveView,
  qu as mountPanel,
  Yu as mountParamPanel,
  Ju as mountPluginlets,
  Gu as mountSchema,
  ya as normalize,
  yu as overlayOps,
  nu as paramsToControls,
  Ic as parseStepTrace,
  Eu as pickRenderer,
  gu as profilePoints,
  xa as readScalars,
  Qu as registerTeachPanelDemo,
  Uu as registerTool,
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
  Xu as unregisterWidget,
  Ks as validate,
  zu as weightsOf,
  of as wrapInTabs
};
