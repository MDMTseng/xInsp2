var wa = Object.defineProperty;
var di = (t) => {
  throw TypeError(t);
};
var Ea = (t, e, n) => e in t ? wa(t, e, { enumerable: !0, configurable: !0, writable: !0, value: n }) : t[e] = n;
var J = (t, e, n) => Ea(t, typeof e != "symbol" ? e + "" : e, n), dr = (t, e, n) => e.has(t) || di("Cannot " + n);
var m = (t, e, n) => (dr(t, e, "read from private field"), n ? n.call(t) : e.get(t)), B = (t, e, n) => e.has(t) ? di("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, n), L = (t, e, n, r) => (dr(t, e, "write to private field"), r ? r.call(t, n) : e.set(t, n), n), F = (t, e, n) => (dr(t, e, "access private method"), n);
var Vi;
typeof window < "u" && ((Vi = window.__svelte ?? (window.__svelte = {})).v ?? (Vi.v = /* @__PURE__ */ new Set())).add("5");
const ka = 1, Ca = 2, Gi = 4, $a = 8, Ta = 16, Na = 1, Sa = 4, Aa = 8, Ma = 16, Ia = 1, Oa = 2, Ki = "[", Hr = "[!", hi = "[?", zr = "]", rn = {}, re = Symbol("uninitialized"), La = "http://www.w3.org/1999/xhtml", Ji = !1;
var Fr = Array.isArray, Da = Array.prototype.indexOf, Xn = Array.prototype.includes, ar = Array.from, Yn = Object.keys, Gn = Object.defineProperty, Dt = Object.getOwnPropertyDescriptor, Ra = Object.getOwnPropertyDescriptors, Pa = Object.prototype, Ba = Array.prototype, Zi = Object.getPrototypeOf, pi = Object.isExtensible;
const Ha = () => {
};
function za(t) {
  for (var e = 0; e < t.length; e++)
    t[e]();
}
function Qi() {
  var t, e, n = new Promise((r, i) => {
    t = r, e = i;
  });
  return { promise: n, resolve: t, reject: e };
}
const ce = 2, sn = 4, or = 8, es = 1 << 24, Ve = 16, Ge = 32, mt = 64, xr = 128, Pe = 512, ie = 1024, se = 2048, nt = 4096, me = 8192, Se = 16384, jt = 32768, _r = 1 << 25, an = 65536, Kn = 1 << 17, Fa = 1 << 18, qt = 1 << 19, ja = 1 << 20, Qe = 1 << 25, zt = 65536, Jn = 1 << 21, Gt = 1 << 22, kt = 1 << 23, Rt = Symbol("$state"), ts = Symbol("legacy props"), qa = Symbol(""), zn = Symbol("attributes"), yr = Symbol("class"), wr = Symbol("style"), vn = Symbol("text"), ns = Symbol("form reset"), lr = new class extends Error {
  constructor() {
    super(...arguments);
    J(this, "name", "StaleReactionError");
    J(this, "message", "The reaction that called `getAbortSignal()` was re-run or destroyed");
  }
}();
var Xi;
const rs = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!((Xi = globalThis.document) != null && Xi.contentType) && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
), jr = 3, Mn = 8;
function Ua() {
  throw new Error("https://svelte.dev/e/async_derived_orphan");
}
function Wa(t, e, n) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function Va(t) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function Xa() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function Ya(t) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function Ga() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function Ka() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function Ja(t) {
  throw new Error("https://svelte.dev/e/props_invalid_value");
}
function Za() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function Qa() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function eo() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function to() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
function no() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function cr(t) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function ro() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function io() {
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
function so(t = 1) {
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
      } else (r === Ki || r === Hr || // "[1", "[2", etc. for if blocks
      r[0] === "[" && !isNaN(Number(r.slice(1)))) && (e += 1);
    }
    var i = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ xt(n)
    );
    t && n.remove(), n = i;
  }
}
function is(t) {
  if (!t || t.nodeType !== Mn)
    throw cr(), rn;
  return (
    /** @type {Comment} */
    t.data
  );
}
function ss(t) {
  return t === this.v;
}
function ao(t, e) {
  return t != t ? e == e : t !== e || t !== null && typeof t == "object" || typeof t == "function";
}
function as(t) {
  return !ao(t, this.v);
}
let oo = !1, ge = null;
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
      Os(r);
  }
  return t !== void 0 && (e.x = t), e.i = !0, ge = e.p, t ?? /** @type {T} */
  {};
}
function os() {
  return !0;
}
let $t = [];
function ls() {
  var t = $t;
  $t = [], za(t);
}
function vt(t) {
  if ($t.length === 0 && !yn) {
    var e = $t;
    queueMicrotask(() => {
      e === $t && ls();
    });
  }
  $t.push(t);
}
function lo() {
  for (; $t.length > 0; )
    ls();
}
function cs(t) {
  var e = H;
  if (e === null)
    return z.f |= kt, t;
  if ((e.f & jt) === 0 && (e.f & sn) === 0)
    throw t;
  Et(t, e);
}
function Et(t, e) {
  if (!(e !== null && (e.f & Se) !== 0)) {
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
const co = -7169;
function Q(t, e) {
  t.f = t.f & co | e;
}
function qr(t) {
  (t.f & Pe) !== 0 || t.deps === null ? Q(t, ie) : Q(t, nt);
}
function us(t) {
  if (t !== null)
    for (const e of t)
      (e.f & ce) === 0 || (e.f & zt) === 0 || (e.f ^= zt, us(
        /** @type {Derived} */
        e.deps
      ));
}
function fs(t, e, n) {
  (t.f & se) !== 0 ? e.add(t) : (t.f & nt) !== 0 && n.add(t), us(t.deps), Q(t, ie);
}
let Pn = !1;
function uo(t) {
  var e = Pn;
  try {
    return Pn = !1, [t(), Pn];
  } finally {
    Pn = e;
  }
}
function fo(t) {
  let e = 0, n = Ft(0), r;
  return () => {
    Gr() && (I(n), Jr(() => (e === 0 && (r = ti(() => t(() => wn(n)))), e += 1, () => {
      vt(() => {
        e -= 1, e === 0 && (r == null || r(), r = void 0, wn(n));
      });
    })));
  };
}
var ho = an | qt;
function po(t, e, n, r) {
  new vo(t, e, n, r);
}
var Ce, Cn, Oe, At, _e, Le, pe, $e, lt, Mt, yt, Kt, $n, Tn, ct, rr, K, ds, hs, ps, Er, Fn, jn, kr, Cr;
class vo {
  /**
   * @param {TemplateNode} node
   * @param {BoundaryProps} props
   * @param {((anchor: Node) => void)} children
   * @param {((error: unknown) => unknown) | undefined} [transform_error]
   */
  constructor(e, n, r, i) {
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
    B(this, rr, fo(() => (L(this, ct, Ft(m(this, Mt))), () => {
      L(this, ct, null);
    })));
    var s;
    L(this, Ce, e), L(this, Oe, n), L(this, At, (a) => {
      var l = (
        /** @type {Effect} */
        H
      );
      l.b = this, l.f |= xr, r(a);
    }), this.parent = /** @type {Effect} */
    H.b, this.transform_error = i ?? ((s = this.parent) == null ? void 0 : s.transform_error) ?? ((a) => a), L(this, _e, Zr(() => {
      if (j) {
        const a = (
          /** @type {Comment} */
          m(this, Cn)
        );
        In();
        const l = a.data === Hr;
        if (a.data.startsWith(hi)) {
          const c = JSON.parse(a.data.slice(hi.length));
          F(this, K, hs).call(this, c);
        } else l ? F(this, K, ps).call(this) : F(this, K, ds).call(this);
      } else
        F(this, K, Er).call(this);
    }, ho)), j && L(this, Ce, G);
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(e) {
    fs(e, m(this, $n), m(this, Tn));
  }
  /**
   * Returns `false` if the effect exists inside a boundary whose pending snippet is shown
   * @returns {boolean}
   */
  is_rendered() {
    return !this.is_pending && (!this.parent || this.parent.is_rendered());
  }
  has_pending_snippet() {
    return !!m(this, Oe).pending;
  }
  /**
   * Update the source that powers `$effect.pending()` inside this boundary,
   * and controls when the current `pending` snippet (if any) is removed.
   * Do not call from inside the class
   * @param {1 | -1} d
   * @param {Batch} batch
   */
  update_pending_count(e, n) {
    F(this, K, kr).call(this, e, n), L(this, Mt, m(this, Mt) + e), !(!m(this, ct) || m(this, Kt)) && (L(this, Kt, !0), vt(() => {
      L(this, Kt, !1), m(this, ct) && ln(m(this, ct), m(this, Mt));
    }));
  }
  get_effect_pending() {
    return m(this, rr).call(this), I(
      /** @type {Source<number>} */
      m(this, ct)
    );
  }
  /** @param {unknown} error */
  error(e) {
    if (!m(this, Oe).onerror && !m(this, Oe).failed)
      throw e;
    R != null && R.is_fork ? (m(this, Le) && R.skip_effect(m(this, Le)), m(this, pe) && R.skip_effect(m(this, pe)), m(this, $e) && R.skip_effect(m(this, $e)), R.oncommit(() => {
      F(this, K, Cr).call(this, e);
    })) : F(this, K, Cr).call(this, e);
  }
}
Ce = new WeakMap(), Cn = new WeakMap(), Oe = new WeakMap(), At = new WeakMap(), _e = new WeakMap(), Le = new WeakMap(), pe = new WeakMap(), $e = new WeakMap(), lt = new WeakMap(), Mt = new WeakMap(), yt = new WeakMap(), Kt = new WeakMap(), $n = new WeakMap(), Tn = new WeakMap(), ct = new WeakMap(), rr = new WeakMap(), K = new WeakSet(), ds = function() {
  try {
    L(this, Le, Re(() => m(this, At).call(this, m(this, Ce))));
  } catch (e) {
    this.error(e);
  }
}, /**
 * @param {unknown} error The deserialized error from the server's hydration comment
 */
hs = function(e) {
  const n = m(this, Oe).failed;
  n && L(this, $e, Re(() => {
    n(
      m(this, Ce),
      () => e,
      () => () => {
      }
    );
  }));
}, ps = function() {
  const e = m(this, Oe).pending;
  e && (this.is_pending = !0, L(this, pe, Re(() => e(m(this, Ce)))), vt(() => {
    var n = L(this, lt, document.createDocumentFragment()), r = et();
    n.append(r), L(this, Le, F(this, K, jn).call(this, () => Re(() => m(this, At).call(this, r)))), m(this, yt) === 0 && (m(this, Ce).before(n), L(this, lt, null), Bt(
      /** @type {Effect} */
      m(this, pe),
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
      m(this, At).call(this, m(this, Ce));
    })), m(this, yt) > 0) {
      var e = L(this, lt, document.createDocumentFragment());
      ei(m(this, Le), e);
      const n = (
        /** @type {(anchor: Node) => void} */
        m(this, Oe).pending
      );
      L(this, pe, Re(() => n(m(this, Ce))));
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
  this.is_pending = !1, e.transfer_effects(m(this, $n), m(this, Tn));
}, /**
 * @template T
 * @param {() => T} fn
 */
jn = function(e) {
  var n = H, r = z, i = ge;
  Be(m(this, _e)), Ee(m(this, _e)), on(m(this, _e).ctx);
  try {
    return Ct.ensure(), e();
  } catch (s) {
    return cs(s), null;
  } finally {
    Be(n), Ee(r), on(i);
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
  L(this, yt, m(this, yt) + e), m(this, yt) === 0 && (F(this, K, Fn).call(this, n), m(this, pe) && Bt(m(this, pe), () => {
    L(this, pe, null);
  }), m(this, lt) && (m(this, Ce).before(m(this, lt)), L(this, lt, null)));
}, /**
 * @param {unknown} error
 */
Cr = function(e) {
  m(this, Le) && (be(m(this, Le)), L(this, Le, null)), m(this, pe) && (be(m(this, pe)), L(this, pe, null)), m(this, $e) && (be(m(this, $e)), L(this, $e, null)), j && (Ae(
    /** @type {TemplateNode} */
    m(this, Cn)
  ), so(), Ae(Zn()));
  var n = m(this, Oe).onerror;
  let r = m(this, Oe).failed;
  var i = !1, s = !1;
  const a = () => {
    if (i) {
      io();
      return;
    }
    i = !0, s && to(), m(this, $e) !== null && Bt(m(this, $e), () => {
      L(this, $e, null);
    }), F(this, K, jn).call(this, () => {
      F(this, K, Er).call(this);
    });
  }, l = (o) => {
    try {
      s = !0, n == null || n(o, a), s = !1;
    } catch (c) {
      Et(c, m(this, _e) && m(this, _e).parent);
    }
    r && L(this, $e, F(this, K, jn).call(this, () => {
      try {
        return Re(() => {
          var c = (
            /** @type {Effect} */
            H
          );
          c.b = this, c.f |= xr, r(
            m(this, Ce),
            () => o,
            () => a
          );
        });
      } catch (c) {
        return Et(
          c,
          /** @type {Effect} */
          m(this, _e).parent
        ), null;
      }
    }));
  };
  vt(() => {
    var o;
    try {
      o = this.transform_error(e);
    } catch (c) {
      Et(c, m(this, _e) && m(this, _e).parent);
      return;
    }
    o !== null && typeof o == "object" && typeof /** @type {any} */
    o.then == "function" ? o.then(
      l,
      /** @param {unknown} e */
      (c) => Et(c, m(this, _e) && m(this, _e).parent)
    ) : l(o);
  });
};
function mo(t, e, n, r) {
  const i = En;
  var s = t.filter((g) => !g.settled), a = e.map(i);
  if (n.length === 0 && s.length === 0) {
    r(a);
    return;
  }
  var l = (
    /** @type {Effect} */
    H
  ), o = go(), c = s.length === 1 ? s[0].promise : s.length > 1 ? Promise.all(s.map((g) => g.promise)) : null;
  function u(g) {
    if ((l.f & Se) === 0) {
      o();
      try {
        r([...a, ...g]);
      } catch (x) {
        Et(x, l);
      }
      Qn();
    }
  }
  var d = vs();
  if (n.length === 0) {
    c.then(() => u([])).finally(d);
    return;
  }
  function f() {
    Promise.all(n.map((g) => /* @__PURE__ */ bo(g))).then(u).catch((g) => Et(g, l)).finally(d);
  }
  c ? c.then(() => {
    o(), f(), Qn();
  }) : f();
}
function go() {
  var t = (
    /** @type {Effect} */
    H
  ), e = z, n = ge, r = (
    /** @type {Batch} */
    R
  );
  return function(s = !0) {
    Be(t), Ee(e), on(n), s && (t.f & Se) === 0 && (r == null || r.activate(), r == null || r.apply());
  };
}
function Qn(t = !0) {
  Be(null), Ee(null), on(null), t && (R == null || R.deactivate());
}
function vs() {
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
  var e = ce | se;
  return H !== null && (H.f |= qt), {
    ctx: ge,
    deps: null,
    effects: null,
    equals: ss,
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
function bo(t, e, n) {
  let r = (
    /** @type {Effect | null} */
    H
  );
  r === null && Ua();
  var i = (
    /** @type {Promise<V>} */
    /** @type {unknown} */
    void 0
  ), s = Ft(
    /** @type {V} */
    re
  ), a = !z, l = /* @__PURE__ */ new Set();
  return Mo(() => {
    var g, x;
    var o = (
      /** @type {Effect} */
      H
    ), c = Qi();
    i = c.promise;
    try {
      Promise.resolve(t()).then(c.resolve, (_) => {
        _ !== lr && c.reject(_);
      }).finally(Qn);
    } catch (_) {
      c.reject(_), Qn();
    }
    var u = (
      /** @type {Batch} */
      R
    );
    if (a) {
      if ((o.f & jt) !== 0)
        var d = vs();
      if (
        // boundary can be null if the async derived is inside an $effect.root not connected to the component render tree
        (g = r.b) != null && g.is_rendered()
      )
        (x = u.async_deriveds.get(o)) == null || x.reject(mn);
      else
        for (const _ of l.values())
          _.reject(mn);
      l.add(c), u.async_deriveds.set(o, c);
    }
    const f = (_, h = void 0) => {
      d == null || d(), l.delete(c), h !== mn && (u.activate(), h ? (s.f |= kt, ln(s, h)) : ((s.f & kt) !== 0 && (s.f ^= kt), ln(s, _)), u.deactivate());
    };
    c.promise.then(f, (_) => f(null, _ || "unknown"));
  }), Kr(() => {
    for (const o of l)
      o.reject(mn);
  }), new Promise((o) => {
    function c(u) {
      function d() {
        u === i ? o(s) : c(i);
      }
      u.then(d, d);
    }
    c(i);
  });
}
// @__NO_SIDE_EFFECTS__
function Tt(t) {
  const e = /* @__PURE__ */ En(t);
  return Hs(e), e;
}
// @__NO_SIDE_EFFECTS__
function ms(t) {
  const e = /* @__PURE__ */ En(t);
  return e.equals = as, e;
}
function xo(t) {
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
  (r.f & (Se | me)) !== 0)
    return no(), t.v;
  Be(r);
  try {
    t.f &= ~zt, xo(t), e = qs(t);
  } finally {
    Be(n);
  }
  return e;
}
function gs(t) {
  var e = Ur(t);
  if (!t.equals(e) && (t.wv = Fs(), (!(R != null && R.is_fork) || t.deps === null) && (R !== null ? (R.capture(t, e, !0), _n == null || _n.capture(t, e, !0)) : t.v = e, t.deps === null))) {
    Q(t, ie);
    return;
  }
  gt || (le !== null ? (Gr() || R != null && R.is_fork) && le.set(t, e) : qr(t));
}
function _o(t) {
  var e, n;
  if (t.effects !== null)
    for (const r of t.effects)
      (r.teardown || r.ac) && ((e = r.teardown) == null || e.call(r), (n = r.ac) == null || n.abort(lr), r.fn !== null && (r.teardown = Ha), r.ac = null, kn(r, 0), Qr(r));
}
function bs(t) {
  if (t.effects !== null)
    for (const e of t.effects)
      e.teardown && e.fn !== null && un(e);
}
let hr = null, Wt = null, R = null, _n = null, le = null, $r = null, yn = !1, pr = !1, Yt = null, qn = null;
var vi = 0;
let yo = 1;
var Jt, wt, It, Zt, Qt, en, ut, tn, ye, Nn, ft, Ue, Je, nn, Ot, X, Tr, gn, Nr, xs, _s, Xt, wo, bn;
const ir = class ir {
  constructor() {
    B(this, X);
    J(this, "id", yo++);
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
    B(this, Nn, []);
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
    m(this, Je).has(e) || m(this, Je).set(e, { d: [], m: [] }), m(this, nn).delete(e);
  }
  /**
   * Remove an effect from the #skipped_branches map and reschedule
   * any tracked dirty/maybe_dirty child effects
   * @param {Effect} effect
   * @param {(e: Effect) => void} callback
   */
  unskip_effect(e, n = (r) => this.schedule(r)) {
    var r = m(this, Je).get(e);
    if (r) {
      m(this, Je).delete(e);
      for (var i of r.d)
        Q(i, se), n(i);
      for (i of r.m)
        Q(i, nt), n(i);
    }
    m(this, nn).add(e);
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
      vi = 0, $r = null, Yt = null, qn = null, pr = !1, R = null, le = null, Pt.clear();
    }
  }
  discard() {
    var e;
    for (const n of m(this, Qt)) n(this);
    m(this, Qt).clear();
    for (const n of this.async_deriveds.values())
      n.reject(mn);
    F(this, X, bn).call(this), (e = m(this, tn)) == null || e.resolve();
  }
  /**
   * @param {Effect} effect
   */
  register_created_effect(e) {
    m(this, Nn).push(e);
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  increment(e, n) {
    if (L(this, en, m(this, en) + 1), e) {
      let r = m(this, ut).get(n) ?? 0;
      m(this, ut).set(n, r + 1);
    }
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  decrement(e, n) {
    if (L(this, en, m(this, en) - 1), e) {
      let r = m(this, ut).get(n) ?? 0;
      r === 1 ? m(this, ut).delete(n) : m(this, ut).set(n, r - 1);
    }
    m(this, Ot) || (L(this, Ot, !0), vt(() => {
      L(this, Ot, !1), this.linked && this.flush();
    }));
  }
  /**
   * @param {Set<Effect>} dirty_effects
   * @param {Set<Effect>} maybe_dirty_effects
   */
  transfer_effects(e, n) {
    for (const r of e)
      m(this, ft).add(r);
    for (const r of n)
      m(this, Ue).add(r);
    e.clear(), n.clear();
  }
  /** @param {(batch: Batch) => void} fn */
  oncommit(e) {
    m(this, Zt).add(e);
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(e) {
    m(this, Qt).add(e);
  }
  settled() {
    return (m(this, tn) ?? L(this, tn, Qi())).promise;
  }
  static ensure() {
    if (R === null) {
      const e = R = new ir();
      !pr && !yn && vt(() => {
        m(e, Jt) || e.flush();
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
    var i;
    if ($r = e, (i = e.b) != null && i.is_pending && (e.f & (sn | or | es)) !== 0 && (e.f & jt) === 0) {
      e.b.defer_effect(e);
      return;
    }
    for (var n = e; n.parent !== null; ) {
      n = n.parent;
      var r = n.f;
      if (Yt !== null && n === H && (z === null || (z.f & ce) === 0))
        return;
      if ((r & (mt | Ge)) !== 0) {
        if ((r & ie) === 0)
          return;
        n.f ^= ie;
      }
    }
    m(this, ye).push(n);
  }
};
Jt = new WeakMap(), wt = new WeakMap(), It = new WeakMap(), Zt = new WeakMap(), Qt = new WeakMap(), en = new WeakMap(), ut = new WeakMap(), tn = new WeakMap(), ye = new WeakMap(), Nn = new WeakMap(), ft = new WeakMap(), Ue = new WeakMap(), Je = new WeakMap(), nn = new WeakMap(), Ot = new WeakMap(), X = new WeakSet(), Tr = function() {
  if (this.is_fork) return !0;
  for (const r of m(this, ut).keys()) {
    for (var e = r, n = !1; e.parent !== null; ) {
      if (m(this, Je).has(e)) {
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
  var o, c, u, d;
  L(this, Jt, !0), vi++ > 1e3 && (F(this, X, bn).call(this), Eo());
  for (const f of m(this, ft))
    m(this, Ue).delete(f), Q(f, se), this.schedule(f);
  for (const f of m(this, Ue))
    Q(f, nt), this.schedule(f);
  const e = m(this, ye);
  L(this, ye, []), this.apply();
  var n = Yt = [], r = [], i = qn = [];
  for (const f of e)
    try {
      F(this, X, Nr).call(this, f, n, r);
    } catch (g) {
      throw Es(f), F(this, X, Tr).call(this) || this.discard(), g;
    }
  if (R = null, i.length > 0) {
    var s = ir.ensure();
    for (const f of i)
      s.schedule(f);
  }
  if (Yt = null, qn = null, F(this, X, Tr).call(this)) {
    F(this, X, Xt).call(this, r), F(this, X, Xt).call(this, n);
    for (const [f, g] of m(this, Je))
      ws(f, g);
    i.length > 0 && /** @type {unknown} */
    F(o = R, X, gn).call(o);
    return;
  }
  const a = F(this, X, xs).call(this);
  if (a) {
    F(this, X, Xt).call(this, r), F(this, X, Xt).call(this, n), F(c = a, X, _s).call(c, this);
    return;
  }
  m(this, ft).clear(), m(this, Ue).clear();
  for (const f of m(this, Zt)) f(this);
  m(this, Zt).clear(), _n = this, mi(r), mi(n), _n = null, (u = m(this, tn)) == null || u.resolve();
  var l = (
    /** @type {Batch | null} */
    /** @type {unknown} */
    R
  );
  if (m(this, en) === 0 && (m(this, ye).length === 0 || l !== null) && F(this, X, bn).call(this), m(this, ye).length > 0)
    if (l !== null) {
      const f = l;
      m(f, ye).push(...m(this, ye).filter((g) => !m(f, ye).includes(g)));
    } else
      l = this;
  l !== null && F(d = l, X, gn).call(d);
}, /**
 * Traverse the effect tree, executing effects or stashing
 * them for later execution as appropriate
 * @param {Effect} root
 * @param {Effect[]} effects
 * @param {Effect[]} render_effects
 */
Nr = function(e, n, r) {
  e.f ^= ie;
  for (var i = e.first; i !== null; ) {
    var s = i.f, a = (s & (Ge | mt)) !== 0, l = a && (s & ie) !== 0, o = l || (s & me) !== 0 || m(this, Je).has(i);
    if (!o && i.fn !== null) {
      a ? i.f ^= ie : (s & sn) !== 0 ? n.push(i) : On(i) && ((s & Ve) !== 0 && m(this, Ue).add(i), un(i));
      var c = i.first;
      if (c !== null) {
        i = c;
        continue;
      }
    }
    for (; i !== null; ) {
      var u = i.next;
      if (u !== null) {
        i = u;
        break;
      }
      i = i.parent;
    }
  }
}, xs = function() {
  for (var e = m(this, wt); e !== null; ) {
    if (!e.is_fork) {
      for (const [n, [, r]] of this.current)
        if (e.current.has(n) && !r)
          return e;
    }
    e = m(e, wt);
  }
  return null;
}, /**
 * @param {Batch} batch
 */
_s = function(e) {
  var r;
  for (const [i, s] of e.current)
    !this.previous.has(i) && e.previous.has(i) && this.previous.set(i, e.previous.get(i)), this.current.set(i, s);
  for (const [i, s] of e.async_deriveds) {
    const a = this.async_deriveds.get(i);
    a && s.promise.then(a.resolve).catch(a.reject);
  }
  e.async_deriveds.clear(), this.transfer_effects(m(e, ft), m(e, Ue));
  const n = (i) => {
    var s = i.reactions;
    if (s !== null)
      for (const o of s) {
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
          a & (Gt | Ve) && !this.async_deriveds.has(l) && (m(this, Ue).delete(l), Q(l, se), this.schedule(l));
        }
      }
  };
  for (const i of this.current.keys())
    n(i);
  this.oncommit(() => e.discard()), F(r = e, X, bn).call(r), R = this, F(this, X, gn).call(this);
}, /**
 * @param {Effect[]} effects
 */
Xt = function(e) {
  for (var n = 0; n < e.length; n += 1)
    fs(e[n], m(this, ft), m(this, Ue));
}, wo = function() {
  var d;
  for (let f = hr; f !== null; f = m(f, It)) {
    var e = f.id < this.id, n = [];
    for (const [g, [x, _]] of this.current) {
      if (f.current.has(g)) {
        var r = (
          /** @type {[any, boolean]} */
          f.current.get(g)[0]
        );
        if (e && x !== r)
          f.current.set(g, [x, _]);
        else
          continue;
      }
      n.push(g);
    }
    if (e)
      for (const [g, x] of this.async_deriveds) {
        const _ = f.async_deriveds.get(g);
        _ && x.promise.then(_.resolve).catch(_.reject);
      }
    var i = [...f.current.keys()].filter(
      (g) => !/** @type {[any, boolean]} */
      f.current.get(g)[1]
    );
    if (!(!m(f, Jt) || i.length === 0)) {
      var s = i.filter((g) => !this.current.has(g));
      if (s.length === 0)
        e && f.discard();
      else if (n.length > 0) {
        if (e)
          for (const g of m(this, nn))
            f.unskip_effect(g, (x) => {
              var _;
              (x.f & (Ve | Gt)) !== 0 ? f.schedule(x) : F(_ = f, X, Xt).call(_, [x]);
            });
        f.activate();
        var a = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Map();
        for (var o of n)
          ys(o, s, a, l);
        l = /* @__PURE__ */ new Map();
        var c = [...f.current].filter(([g, x]) => {
          const _ = this.current.get(g);
          return _ ? _[0] !== x[0] || _[1] !== x[1] : !0;
        }).map(([g]) => g);
        if (c.length > 0)
          for (const g of m(this, Nn))
            (g.f & (Se | me | Kn)) === 0 && Wr(g, c, l) && ((g.f & (Gt | Ve)) !== 0 ? (Q(g, se), f.schedule(g)) : m(f, ft).add(g));
        if (m(f, ye).length > 0 && !m(f, Ot)) {
          f.apply();
          for (var u of m(f, ye))
            F(d = f, X, Nr).call(d, u, [], []);
          L(f, ye, []);
        }
        f.deactivate();
      }
    }
  }
}, bn = function() {
  if (this.linked) {
    var e = m(this, wt), n = m(this, It);
    e === null ? hr = n : L(e, It, n), n === null ? Wt = e : L(n, wt, e), this.linked = !1;
  }
};
let Ct = ir;
function S(t) {
  var e = yn;
  yn = !0;
  try {
    for (var n; ; ) {
      if (lo(), R === null)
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
function Eo() {
  try {
    Ga();
  } catch (t) {
    Et(t, $r);
  }
}
let je = null;
function mi(t) {
  var e = t.length;
  if (e !== 0) {
    for (var n = 0; n < e; ) {
      var r = t[n++];
      if ((r.f & (Se | me)) === 0 && On(r) && (je = /* @__PURE__ */ new Set(), un(r), r.deps === null && r.first === null && r.nodes === null && r.teardown === null && r.ac === null && Rs(r), (je == null ? void 0 : je.size) > 0)) {
        Pt.clear();
        for (const i of je) {
          if ((i.f & (Se | me)) !== 0) continue;
          const s = [i];
          let a = i.parent;
          for (; a !== null; )
            je.has(a) && (je.delete(a), s.push(a)), a = a.parent;
          for (let l = s.length - 1; l >= 0; l--) {
            const o = s[l];
            (o.f & (Se | me)) === 0 && un(o);
          }
        }
        je.clear();
      }
    }
    je = null;
  }
}
function ys(t, e, n, r) {
  if (!n.has(t) && (n.add(t), t.reactions !== null))
    for (const i of t.reactions) {
      const s = i.f;
      (s & ce) !== 0 ? ys(
        /** @type {Derived} */
        i,
        e,
        n,
        r
      ) : (s & (Gt | Ve)) !== 0 && (s & se) === 0 && Wr(i, e, r) && (Q(i, se), Vr(
        /** @type {Effect} */
        i
      ));
    }
}
function Wr(t, e, n) {
  const r = n.get(t);
  if (r !== void 0) return r;
  if (t.deps !== null)
    for (const i of t.deps) {
      if (Xn.call(e, i))
        return !0;
      if ((i.f & ce) !== 0 && Wr(
        /** @type {Derived} */
        i,
        e,
        n
      ))
        return n.set(
          /** @type {Derived} */
          i,
          !0
        ), !0;
    }
  return n.set(t, !1), !1;
}
function Vr(t) {
  R.schedule(t);
}
function ws(t, e) {
  if (!((t.f & Ge) !== 0 && (t.f & ie) !== 0)) {
    (t.f & se) !== 0 ? e.d.push(t) : (t.f & nt) !== 0 && e.m.push(t), Q(t, ie);
    for (var n = t.first; n !== null; )
      ws(n, e), n = n.next;
  }
}
function Es(t) {
  Q(t, ie);
  for (var e = t.first; e !== null; )
    Es(e), e = e.next;
}
let er = /* @__PURE__ */ new Set();
const Pt = /* @__PURE__ */ new Map();
let ks = !1;
function Ft(t, e) {
  var n = {
    f: 0,
    // TODO ideally we could skip this altogether, but it causes type errors
    v: t,
    reactions: null,
    equals: ss,
    rv: 0,
    wv: 0
  };
  return n;
}
// @__NO_SIDE_EFFECTS__
function qe(t, e) {
  const n = Ft(t);
  return Hs(n), n;
}
// @__NO_SIDE_EFFECTS__
function Cs(t, e = !1, n = !0) {
  const r = Ft(t);
  return e || (r.equals = as), r;
}
function Ne(t, e, n = !1) {
  z !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!Ye || (z.f & Kn) !== 0) && os() && (z.f & (ce | Ve | Gt | Kn)) !== 0 && (tt === null || !tt.has(t)) && eo();
  let r = n ? ht(e) : e;
  return ln(t, r, qn);
}
function ln(t, e, n = null) {
  if (!t.equals(e)) {
    Pt.set(t, gt ? e : t.v);
    var r = Ct.ensure();
    if (r.capture(t, e), (t.f & ce) !== 0) {
      const i = (
        /** @type {Derived} */
        t
      );
      (t.f & se) !== 0 && Ur(i), le === null && qr(i);
    }
    t.wv = Fs(), $s(t, se, n), H !== null && (H.f & ie) !== 0 && (H.f & (Ge | mt)) === 0 && (Ie === null ? Lo([t]) : Ie.push(t)), !r.is_fork && er.size > 0 && !ks && ko();
  }
  return e;
}
function ko() {
  ks = !1;
  for (const t of er) {
    (t.f & ie) !== 0 && Q(t, nt);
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
  Ne(t, t.v + 1);
}
function $s(t, e, n) {
  var r = t.reactions;
  if (r !== null)
    for (var i = r.length, s = 0; s < i; s++) {
      var a = r[s], l = a.f, o = (l & se) === 0;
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
        le == null || le.delete(c), (l & zt) === 0 && (l & Pe && (H === null || (H.f & Jn) === 0) && (a.f |= zt), $s(c, nt, n));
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
  const e = Zi(t);
  if (e !== Pa && e !== Ba)
    return t;
  var n = /* @__PURE__ */ new Map(), r = Fr(t), i = /* @__PURE__ */ qe(0), s = Ht, a = (l) => {
    if (Ht === s)
      return l();
    var o = z, c = Ht;
    Ee(null), yi(s);
    var u = l();
    return Ee(o), yi(c), u;
  };
  return r && n.set("length", /* @__PURE__ */ qe(
    /** @type {any[]} */
    t.length
  )), new Proxy(
    /** @type {any} */
    t,
    {
      defineProperty(l, o, c) {
        (!("value" in c) || c.configurable === !1 || c.enumerable === !1 || c.writable === !1) && Za();
        var u = n.get(o);
        return u === void 0 ? a(() => {
          var d = /* @__PURE__ */ qe(c.value);
          return n.set(o, d), d;
        }) : Ne(u, c.value, !0), !0;
      },
      deleteProperty(l, o) {
        var c = n.get(o);
        if (c === void 0) {
          if (o in l) {
            const u = a(() => /* @__PURE__ */ qe(re));
            n.set(o, u), wn(i);
          }
        } else
          Ne(c, re), wn(i);
        return !0;
      },
      get(l, o, c) {
        var g;
        if (o === Rt)
          return t;
        var u = n.get(o), d = o in l;
        if (u === void 0 && (!d || (g = Dt(l, o)) != null && g.writable) && (u = a(() => {
          var x = ht(d ? l[o] : re), _ = /* @__PURE__ */ qe(x);
          return _;
        }), n.set(o, u)), u !== void 0) {
          var f = I(u);
          return f === re ? void 0 : f;
        }
        return Reflect.get(l, o, c);
      },
      getOwnPropertyDescriptor(l, o) {
        var c = Reflect.getOwnPropertyDescriptor(l, o);
        if (c && "value" in c) {
          var u = n.get(o);
          u && (c.value = I(u));
        } else if (c === void 0) {
          var d = n.get(o), f = d == null ? void 0 : d.v;
          if (d !== void 0 && f !== re)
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
        if (o === Rt)
          return !0;
        var c = n.get(o), u = c !== void 0 && c.v !== re || Reflect.has(l, o);
        if (c !== void 0 || H !== null && (!u || (f = Dt(l, o)) != null && f.writable)) {
          c === void 0 && (c = a(() => {
            var g = u ? ht(l[o]) : re, x = /* @__PURE__ */ qe(g);
            return x;
          }), n.set(o, c));
          var d = I(c);
          if (d === re)
            return !1;
        }
        return u;
      },
      set(l, o, c, u) {
        var v;
        var d = n.get(o), f = o in l;
        if (r && o === "length")
          for (var g = c; g < /** @type {Source<number>} */
          d.v; g += 1) {
            var x = n.get(g + "");
            x !== void 0 ? Ne(x, re) : g in l && (x = a(() => /* @__PURE__ */ qe(re)), n.set(g + "", x));
          }
        if (d === void 0)
          (!f || (v = Dt(l, o)) != null && v.writable) && (d = a(() => /* @__PURE__ */ qe(void 0)), Ne(d, ht(c)), n.set(o, d));
        else {
          f = d.v !== re;
          var _ = a(() => ht(c));
          Ne(d, _);
        }
        var h = Reflect.getOwnPropertyDescriptor(l, o);
        if (h != null && h.set && h.set.call(u, c), !f) {
          if (r && typeof o == "string") {
            var b = (
              /** @type {Source<number>} */
              n.get("length")
            ), p = Number(o);
            Number.isInteger(p) && p >= b.v && Ne(b, p + 1);
          }
          wn(i);
        }
        return !0;
      },
      ownKeys(l) {
        I(i);
        var o = Reflect.ownKeys(l).filter((d) => {
          var f = n.get(d);
          return f === void 0 || f.v !== re;
        });
        for (var [c, u] of n)
          u.v !== re && !(c in l) && o.push(c);
        return o;
      },
      setPrototypeOf() {
        Qa();
      }
    }
  );
}
function gi(t) {
  try {
    if (t !== null && typeof t == "object" && Rt in t)
      return t[Rt];
  } catch {
  }
  return t;
}
function Co(t, e) {
  return Object.is(gi(t), gi(e));
}
var bi, Ts, Ns, Ss;
function Sr() {
  if (bi === void 0) {
    bi = window, Ts = /Firefox/.test(navigator.userAgent);
    var t = Element.prototype, e = Node.prototype, n = Text.prototype;
    Ns = Dt(e, "firstChild").get, Ss = Dt(e, "nextSibling").get, pi(t) && (t[yr] = void 0, t[zn] = null, t[wr] = void 0, t.__e = void 0), pi(n) && (n[vn] = void 0);
  }
}
function et(t = "") {
  return document.createTextNode(t);
}
// @__NO_SIDE_EFFECTS__
function cn(t) {
  return (
    /** @type {TemplateNode | null} */
    Ns.call(t)
  );
}
// @__NO_SIDE_EFFECTS__
function xt(t) {
  return (
    /** @type {TemplateNode | null} */
    Ss.call(t)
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
  return e && Is(
    /** @type {Text} */
    n
  ), Ae(n), n;
}
function U(t, e = 1, n = !1) {
  let r = j ? G : t;
  for (var i; e--; )
    i = r, r = /** @type {TemplateNode} */
    /* @__PURE__ */ xt(r);
  if (!j)
    return r;
  if (n) {
    if ((r == null ? void 0 : r.nodeType) !== jr) {
      var s = et();
      return r === null ? i == null || i.after(s) : r.before(s), Ae(s), s;
    }
    Is(
      /** @type {Text} */
      r
    );
  }
  return Ae(r), r;
}
function As(t) {
  t.textContent = "";
}
function Ms() {
  return !1;
}
function Xr(t, e, n) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    n ? document.createElement(t, { is: n }) : document.createElement(t)
  );
}
function Is(t) {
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
let xi = !1;
function $o() {
  xi || (xi = !0, document.addEventListener(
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
            (e = n[ns]) == null || e.call(n);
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
function To(t) {
  H === null && (z === null && Ya(), Xa()), gt && Va();
}
function No(t, e) {
  var n = e.last;
  n === null ? e.last = e.first = t : (n.next = t, t.prev = n, e.last = t);
}
function it(t, e) {
  var n = H;
  n !== null && (n.f & me) !== 0 && (t |= me);
  var r = {
    ctx: ge,
    deps: null,
    nodes: null,
    f: t | se | Pe,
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
  var i = r;
  if ((t & sn) !== 0)
    Yt !== null ? Yt.push(r) : Ct.ensure().schedule(r);
  else if (e !== null) {
    try {
      un(r);
    } catch (a) {
      throw be(r), a;
    }
    i.deps === null && i.teardown === null && i.nodes === null && i.first === i.last && // either `null`, or a singular child
    (i.f & qt) === 0 && (i = i.first, (t & Ve) !== 0 && (t & an) !== 0 && i !== null && (i.f |= an));
  }
  if (i !== null && (i.parent = n, n !== null && No(i, n), z !== null && (z.f & ce) !== 0 && (t & mt) === 0)) {
    var s = (
      /** @type {Derived} */
      z
    );
    (s.effects ?? (s.effects = [])).push(i);
  }
  return r;
}
function Gr() {
  return z !== null && !Ye;
}
function Kr(t) {
  const e = it(or, null);
  return Q(e, ie), e.teardown = t, e;
}
function ur(t) {
  To();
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
    return Os(t);
}
function Os(t) {
  return it(sn | ja, t);
}
function So(t) {
  Ct.ensure();
  const e = it(mt | qt, t);
  return () => {
    be(e);
  };
}
function Ao(t) {
  Ct.ensure();
  const e = it(mt | qt, t);
  return (n = {}) => new Promise((r) => {
    n.outro ? Bt(e, () => {
      be(e), r(void 0);
    }) : (be(e), r(void 0));
  });
}
function Ls(t) {
  return it(sn, t);
}
function Mo(t) {
  return it(Gt | qt, t);
}
function Jr(t, e = 0) {
  return it(or | e, t);
}
function W(t, e = [], n = [], r = []) {
  mo(r, e, n, (i) => {
    it(or, () => {
      t(...i.map(I));
    });
  });
}
function Zr(t, e = 0) {
  var n = it(Ve | e, t);
  return n;
}
function Re(t) {
  return it(Ge | qt, t);
}
function Ds(t) {
  var e = t.teardown;
  if (e !== null) {
    const n = gt, r = z;
    _i(!0), Ee(null);
    try {
      e.call(null);
    } finally {
      _i(n), Ee(r);
    }
  }
}
function Qr(t, e = !1) {
  var n = t.first;
  for (t.first = t.last = null; n !== null; ) {
    const i = n.ac;
    i !== null && Yr(() => {
      i.abort(lr);
    });
    var r = n.next;
    (n.f & mt) !== 0 ? n.parent = null : be(n, e), n = r;
  }
}
function Io(t) {
  for (var e = t.first; e !== null; ) {
    var n = e.next;
    (e.f & Ge) === 0 && be(e), e = n;
  }
}
function be(t, e = !0) {
  var n = !1;
  (e || (t.f & Fa) !== 0) && t.nodes !== null && t.nodes.end !== null && (Oo(
    t.nodes.start,
    /** @type {TemplateNode} */
    t.nodes.end
  ), n = !0), t.f |= _r, Qr(t, e && !n), kn(t, 0);
  var r = t.nodes && t.nodes.t;
  if (r !== null)
    for (const s of r)
      s.stop();
  Ds(t), t.f ^= _r, t.f |= Se;
  var i = t.parent;
  i !== null && i.first !== null && Rs(t), t.next = t.prev = t.teardown = t.ctx = t.deps = t.fn = t.nodes = t.ac = t.b = null;
}
function Oo(t, e) {
  for (; t !== null; ) {
    var n = t === e ? null : /* @__PURE__ */ xt(t);
    t.remove(), t = n;
  }
}
function Rs(t) {
  var e = t.parent, n = t.prev, r = t.next;
  n !== null && (n.next = r), r !== null && (r.prev = n), e !== null && (e.first === t && (e.first = r), e.last === t && (e.last = n));
}
function Bt(t, e, n = !0) {
  var r = [];
  Ps(t, r, !0);
  var i = () => {
    n && be(t), e && e();
  }, s = r.length;
  if (s > 0) {
    var a = () => --s || i();
    for (var l of r)
      l.out(a);
  } else
    i();
}
function Ps(t, e, n) {
  if ((t.f & me) === 0) {
    t.f ^= me;
    var r = t.nodes && t.nodes.t;
    if (r !== null)
      for (const l of r)
        (l.is_global || n) && e.push(l);
    for (var i = t.first; i !== null; ) {
      var s = i.next;
      if ((i.f & mt) === 0) {
        var a = (i.f & an) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (i.f & Ge) !== 0 && (t.f & Ve) !== 0;
        Ps(i, e, a ? n : !1);
      }
      i = s;
    }
  }
}
function tr(t) {
  Bs(t, !0);
}
function Bs(t, e) {
  if ((t.f & me) !== 0) {
    t.f ^= me, (t.f & ie) === 0 && (Q(t, se), Ct.ensure().schedule(t));
    for (var n = t.first; n !== null; ) {
      var r = n.next, i = (n.f & an) !== 0 || (n.f & Ge) !== 0;
      Bs(n, i ? e : !1), n = r;
    }
    var s = t.nodes && t.nodes.t;
    if (s !== null)
      for (const a of s)
        (a.is_global || e) && a.in();
  }
}
function ei(t, e) {
  if (t.nodes)
    for (var n = t.nodes.start, r = t.nodes.end; n !== null; ) {
      var i = n === r ? null : /* @__PURE__ */ xt(n);
      e.append(n), n = i;
    }
}
let Un = !1, gt = !1;
function _i(t) {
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
function Hs(t) {
  z !== null && (tt ?? (tt = /* @__PURE__ */ new Set())).add(t);
}
let we = null, ke = 0, Ie = null;
function Lo(t) {
  Ie = t;
}
let zs = 1, Nt = 0, Ht = Nt;
function yi(t) {
  Ht = t;
}
function Fs() {
  return ++zs;
}
function On(t) {
  var e = t.f;
  if ((e & se) !== 0)
    return !0;
  if (e & ce && (t.f &= ~zt), (e & nt) !== 0) {
    for (var n = (
      /** @type {Value[]} */
      t.deps
    ), r = n.length, i = 0; i < r; i++) {
      var s = n[i];
      if (On(
        /** @type {Derived} */
        s
      ) && gs(
        /** @type {Derived} */
        s
      ), s.wv > t.wv)
        return !0;
    }
    (e & Pe) !== 0 && // During time traveling we don't want to reset the status so that
    // traversal of the graph in the other batches still happens
    le === null && Q(t, ie);
  }
  return !1;
}
function js(t, e, n = !0) {
  var r = t.reactions;
  if (r !== null && !(tt !== null && tt.has(t)))
    for (var i = 0; i < r.length; i++) {
      var s = r[i];
      (s.f & ce) !== 0 ? js(
        /** @type {Derived} */
        s,
        e,
        !1
      ) : e === s && (n ? Q(s, se) : (s.f & ie) !== 0 && Q(s, nt), Vr(
        /** @type {Effect} */
        s
      ));
    }
}
function qs(t) {
  var _;
  var e = we, n = ke, r = Ie, i = z, s = tt, a = ge, l = Ye, o = Ht, c = t.f;
  we = /** @type {null | Value[]} */
  null, ke = 0, Ie = null, z = (c & (Ge | mt)) === 0 ? t : null, tt = null, on(t.ctx), Ye = !1, Ht = ++Nt, t.ac !== null && (Yr(() => {
    t.ac.abort(lr);
  }), t.ac = null);
  try {
    t.f |= Jn;
    var u = (
      /** @type {Function} */
      t.fn
    ), d = u();
    t.f |= jt;
    var f = t.deps, g = R == null ? void 0 : R.is_fork;
    if (we !== null) {
      var x;
      if (g || kn(t, ke), f !== null && ke > 0)
        for (f.length = ke + we.length, x = 0; x < we.length; x++)
          f[ke + x] = we[x];
      else
        t.deps = f = we;
      if (Gr() && (t.f & Pe) !== 0)
        for (x = ke; x < f.length; x++)
          ((_ = f[x]).reactions ?? (_.reactions = [])).push(t);
    } else !g && f !== null && ke < f.length && (kn(t, ke), f.length = ke);
    if (os() && Ie !== null && !Ye && f !== null && (t.f & (ce | nt | se)) === 0)
      for (x = 0; x < /** @type {Source[]} */
      Ie.length; x++)
        js(
          Ie[x],
          /** @type {Effect} */
          t
        );
    if (i !== null && i !== t) {
      if (Nt++, i.deps !== null)
        for (let h = 0; h < n; h += 1)
          i.deps[h].rv = Nt;
      if (e !== null)
        for (const h of e)
          h.rv = Nt;
      Ie !== null && (r === null ? r = Ie : r.push(.../** @type {Source[]} */
      Ie));
    }
    return (t.f & kt) !== 0 && (t.f ^= kt), d;
  } catch (h) {
    return cs(h);
  } finally {
    t.f ^= Jn, we = e, ke = n, Ie = r, z = i, tt = s, on(a), Ye = l, Ht = o;
  }
}
function Do(t, e) {
  let n = e.reactions;
  if (n !== null) {
    var r = Da.call(n, t);
    if (r !== -1) {
      var i = n.length - 1;
      i === 0 ? n = e.reactions = null : (n[r] = n[i], n.pop());
    }
  }
  if (n === null && (e.f & ce) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (we === null || !Xn.call(we, e))) {
    var s = (
      /** @type {Derived} */
      e
    );
    (s.f & Pe) !== 0 && (s.f ^= Pe, s.f &= ~zt), s.v !== re && qr(s), _o(s), kn(s, 0);
  }
}
function kn(t, e) {
  var n = t.deps;
  if (n !== null)
    for (var r = e; r < n.length; r++)
      Do(t, n[r]);
}
function un(t) {
  var e = t.f;
  if ((e & Se) === 0) {
    Q(t, ie);
    var n = H, r = Un;
    H = t, Un = !0;
    try {
      (e & (Ve | es)) !== 0 ? Io(t) : Qr(t), Ds(t);
      var i = qs(t);
      t.teardown = typeof i == "function" ? i : null, t.wv = zs;
      var s;
      Ji && oo && (t.f & se) !== 0 && t.deps;
    } finally {
      Un = r, H = n;
    }
  }
}
function I(t) {
  var e = t.f, n = (e & ce) !== 0;
  if (z !== null && !Ye) {
    var r = H !== null && (H.f & Se) !== 0;
    if (!r && (tt === null || !tt.has(t))) {
      var i = z.deps;
      if ((z.f & Jn) !== 0)
        t.rv < Nt && (t.rv = Nt, we === null && i !== null && i[ke] === t ? ke++ : we === null ? we = [t] : we.push(t));
      else {
        z.deps ?? (z.deps = []), Xn.call(z.deps, t) || z.deps.push(t);
        var s = t.reactions;
        s === null ? t.reactions = [z] : Xn.call(s, z) || s.push(z);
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
      return ((a.f & ie) === 0 && a.reactions !== null || Ws(a)) && (l = Ur(a)), Pt.set(a, l), l;
    }
    var o = (a.f & Pe) === 0 && !Ye && z !== null && (Un || (z.f & Pe) !== 0), c = (a.f & jt) === 0;
    On(a) && (o && (a.f |= Pe), gs(a)), o && !c && (bs(a), Us(a));
  }
  if (le != null && le.has(t))
    return le.get(t);
  if ((t.f & kt) !== 0)
    throw t.v;
  return t.v;
}
function Us(t) {
  if (t.f |= Pe, t.deps !== null)
    for (const e of t.deps)
      (e.reactions ?? (e.reactions = [])).push(t), (e.f & ce) !== 0 && (e.f & Pe) === 0 && (bs(
        /** @type {Derived} */
        e
      ), Us(
        /** @type {Derived} */
        e
      ));
}
function Ws(t) {
  if (t.v === re) return !0;
  if (t.deps === null) return !1;
  for (const e of t.deps)
    if (Pt.has(e) || (e.f & ce) !== 0 && Ws(
      /** @type {Derived} */
      e
    ))
      return !0;
  return !1;
}
function ti(t) {
  var e = Ye;
  try {
    return Ye = !0, t();
  } finally {
    Ye = e;
  }
}
const St = Symbol("events"), Vs = /* @__PURE__ */ new Set(), Ar = /* @__PURE__ */ new Set();
function Ro(t, e, n, r = {}) {
  function i(s) {
    if (r.capture || Mr.call(e, s), !s.cancelBubble)
      return Yr(() => n == null ? void 0 : n.call(this, s));
  }
  return t.startsWith("pointer") || t.startsWith("touch") || t === "wheel" ? vt(() => {
    e.addEventListener(t, i, r);
  }) : e.addEventListener(t, i, r), i;
}
function fr(t, e, n, r, i) {
  var s = { capture: r, passive: i }, a = Ro(t, e, n, s);
  (e === document.body || // @ts-ignore
  e === window || // @ts-ignore
  e === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
  e instanceof HTMLMediaElement) && Kr(() => {
    e.removeEventListener(t, a, s);
  });
}
function q(t, e, n) {
  (e[St] ?? (e[St] = {}))[t] = n;
}
function Me(t) {
  for (var e = 0; e < t.length; e++)
    Vs.add(t[e]);
  for (var n of Ar)
    n(t);
}
let wi = null;
function Mr(t) {
  var _, h;
  var e = this, n = (
    /** @type {Node} */
    e.ownerDocument
  ), r = t.type, i = ((_ = t.composedPath) == null ? void 0 : _.call(t)) || [], s = (
    /** @type {null | Element} */
    i[0] || t.target
  );
  wi = t;
  var a = 0, l = wi === t && t[St];
  if (l) {
    var o = i.indexOf(l);
    if (o !== -1 && (e === document || e === /** @type {any} */
    window)) {
      t[St] = e;
      return;
    }
    var c = i.indexOf(e);
    if (c === -1)
      return;
    o <= c && (a = o);
  }
  if (s = /** @type {Element} */
  i[a] || t.target, s !== e) {
    Gn(t, "currentTarget", {
      configurable: !0,
      get() {
        return s || n;
      }
    });
    var u = z, d = H;
    Ee(null), Be(null);
    try {
      for (var f, g = []; s !== null && s !== e; ) {
        try {
          var x = (h = s[St]) == null ? void 0 : h[r];
          x != null && (!/** @type {any} */
          s.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
          // -> the target could not have been disabled because it emits the event in the first place
          t.target === s) && x.call(s, t);
        } catch (b) {
          f ? g.push(b) : f = b;
        }
        if (t.cancelBubble) break;
        a++, s = a < i.length ? (
          /** @type {Element} */
          i[a]
        ) : null;
      }
      if (f) {
        for (let b of g)
          queueMicrotask(() => {
            throw b;
          });
        throw f;
      }
    } finally {
      t[St] = e, delete t.currentTarget, Ee(u), Be(d);
    }
  }
}
var Yi;
const vr = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  ((Yi = globalThis == null ? void 0 : globalThis.window) == null ? void 0 : Yi.trustedTypes) && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (t) => t
  })
);
function Po(t) {
  return (
    /** @type {string} */
    (vr == null ? void 0 : vr.createHTML(t)) ?? t
  );
}
function Bo(t) {
  var e = Xr("template");
  return e.innerHTML = Po(t.replaceAll("<!>", "<!---->")), e.content;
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
  var n = (e & Ia) !== 0, r = (e & Oa) !== 0, i, s = !t.startsWith("<!>");
  return () => {
    if (j)
      return Wn(G, null), G;
    i === void 0 && (i = Bo(s ? t : "<!>" + t), n || (i = /** @type {TemplateNode} */
    /* @__PURE__ */ cn(i)));
    var a = (
      /** @type {TemplateNode} */
      r || Ts ? document.importNode(i, !0) : i.cloneNode(!0)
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
const Ho = ["touchstart", "touchmove"];
function zo(t) {
  return Ho.includes(t);
}
function ne(t, e) {
  var n = e == null ? "" : typeof e == "object" ? `${e}` : e;
  n !== /** @type {any} */
  (t[vn] ?? (t[vn] = t.nodeValue)) && (t[vn] = n, t.nodeValue = `${n}`);
}
function ni(t, e) {
  return Xs(t, e);
}
function Fo(t, e) {
  Sr(), e.intro = e.intro ?? !1;
  const n = e.target, r = j, i = G;
  try {
    for (var s = /* @__PURE__ */ cn(n); s && (s.nodeType !== Mn || /** @type {Comment} */
    s.data !== Ki); )
      s = /* @__PURE__ */ xt(s);
    if (!s)
      throw rn;
    Xe(!0), Ae(
      /** @type {Comment} */
      s
    );
    const a = Xs(t, { ...e, anchor: s });
    return Xe(!1), /**  @type {Exports} */
    a;
  } catch (a) {
    if (a instanceof Error && a.message.split(`
`).some((l) => l.startsWith("https://svelte.dev/e/")))
      throw a;
    return a !== rn && console.warn("Failed to hydrate: ", a), e.recover === !1 && Ka(), Sr(), As(n), Xe(!1), ni(t, e);
  } finally {
    Xe(r), Ae(i);
  }
}
const Bn = /* @__PURE__ */ new Map();
function Xs(t, { target: e, anchor: n, props: r = {}, events: i, context: s, intro: a = !0, transformError: l }) {
  Sr();
  var o = void 0, c = Ao(() => {
    var u = n ?? e.appendChild(et());
    po(
      /** @type {TemplateNode} */
      u,
      {
        pending: () => {
        }
      },
      (g) => {
        ae({});
        var x = (
          /** @type {ComponentContext} */
          ge
        );
        if (s && (x.c = s), i && (r.$$events = i), j && Wn(
          /** @type {TemplateNode} */
          g,
          null
        ), o = t(g, r) || {}, j && (H.nodes.end = G, G === null || G.nodeType !== Mn || /** @type {Comment} */
        G.data !== zr))
          throw cr(), rn;
        oe();
      },
      l
    );
    var d = /* @__PURE__ */ new Set(), f = (g) => {
      for (var x = 0; x < g.length; x++) {
        var _ = g[x];
        if (!d.has(_)) {
          d.add(_);
          var h = zo(_);
          for (const v of [e, document]) {
            var b = Bn.get(v);
            b === void 0 && (b = /* @__PURE__ */ new Map(), Bn.set(v, b));
            var p = b.get(_);
            p === void 0 ? (v.addEventListener(_, Mr, { passive: h }), b.set(_, 1)) : b.set(_, p + 1);
          }
        }
      }
    };
    return f(ar(Vs)), Ar.add(f), () => {
      var h;
      for (var g of d)
        for (const b of [e, document]) {
          var x = (
            /** @type {Map<string, number>} */
            Bn.get(b)
          ), _ = (
            /** @type {number} */
            x.get(g)
          );
          --_ == 0 ? (b.removeEventListener(g, Mr), x.delete(g), x.size === 0 && Bn.delete(b)) : x.set(g, _);
        }
      Ar.delete(f), u !== n && ((h = u.parentNode) == null || h.removeChild(u));
    };
  });
  return Ir.set(o, c), o;
}
let Ir = /* @__PURE__ */ new WeakMap();
function Ys(t, e) {
  const n = Ir.get(t);
  return n ? (Ir.delete(t), n(e)) : Promise.resolve();
}
var We, Ze, Te, Lt, Sn, An, sr;
class jo {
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
    B(this, Sn, !0);
    /**
     * @param {Batch} batch
     */
    B(this, An, (e) => {
      if (m(this, We).has(e)) {
        var n = (
          /** @type {Key} */
          m(this, We).get(e)
        ), r = m(this, Ze).get(n);
        if (r)
          tr(r), m(this, Lt).delete(n);
        else {
          var i = m(this, Te).get(n);
          i && (tr(i.effect), m(this, Ze).set(n, i.effect), m(this, Te).delete(n), i.fragment.lastChild.remove(), this.anchor.before(i.fragment), r = i.effect);
        }
        for (const [s, a] of m(this, We)) {
          if (m(this, We).delete(s), s === e)
            break;
          const l = m(this, Te).get(a);
          l && (be(l.effect), m(this, Te).delete(a));
        }
        for (const [s, a] of m(this, Ze)) {
          if (s === n || m(this, Lt).has(s)) continue;
          const l = () => {
            if (Array.from(m(this, We).values()).includes(s)) {
              var c = document.createDocumentFragment();
              ei(a, c), c.append(et()), m(this, Te).set(s, { effect: a, fragment: c });
            } else
              be(a);
            m(this, Lt).delete(s), m(this, Ze).delete(s);
          };
          m(this, Sn) || !r ? (m(this, Lt).add(s), Bt(a, l, !1)) : l();
        }
      }
    });
    /**
     * @param {Batch} batch
     */
    B(this, sr, (e) => {
      m(this, We).delete(e);
      const n = Array.from(m(this, We).values());
      for (const [r, i] of m(this, Te))
        n.includes(r) || (be(i.effect), m(this, Te).delete(r));
    });
    this.anchor = e, L(this, Sn, n);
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
    ), i = Ms();
    if (n && !m(this, Ze).has(e) && !m(this, Te).has(e))
      if (i) {
        var s = document.createDocumentFragment(), a = et();
        s.append(a), m(this, Te).set(e, {
          effect: Re(() => n(a)),
          fragment: s
        });
      } else
        m(this, Ze).set(
          e,
          Re(() => n(this.anchor))
        );
    if (m(this, We).set(r, e), i) {
      for (const [l, o] of m(this, Ze))
        l === e ? r.unskip_effect(o) : r.skip_effect(o);
      for (const [l, o] of m(this, Te))
        l === e ? r.unskip_effect(o.effect) : r.skip_effect(o.effect);
      r.oncommit(m(this, An)), r.ondiscard(m(this, sr));
    } else
      j && (this.anchor = G), m(this, An).call(this, r);
  }
}
We = new WeakMap(), Ze = new WeakMap(), Te = new WeakMap(), Lt = new WeakMap(), Sn = new WeakMap(), An = new WeakMap(), sr = new WeakMap();
function st(t, e, n = !1) {
  var r;
  j && (r = G, In());
  var i = new jo(t), s = n ? an : 0;
  function a(l, o) {
    if (j) {
      var c = is(
        /** @type {TemplateNode} */
        r
      );
      if (l !== parseInt(c.substring(1))) {
        var u = Zn();
        Ae(u), i.anchor = u, Xe(!1), i.ensure(l, o), Xe(!0);
        return;
      }
    }
    i.ensure(l, o);
  }
  Zr(() => {
    var l = !1;
    e((o, c = 0) => {
      l = !0, a(c, o);
    }), l || a(-1, null);
  }, s);
}
function Gs(t, e) {
  return e;
}
function qo(t, e, n) {
  for (var r = [], i = e.length, s, a = e.length, l = 0; l < i; l++) {
    let d = e[l];
    Bt(
      d,
      () => {
        if (s) {
          if (s.pending.delete(d), s.done.add(d), s.pending.size === 0) {
            var f = (
              /** @type {Set<EachOutroGroup>} */
              t.outrogroups
            );
            Or(t, ar(s.done)), f.delete(s), f.size === 0 && (t.outrogroups = null);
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
      As(u), u.append(c), t.items.clear();
    }
    Or(t, e, !o);
  } else
    s = {
      pending: new Set(e),
      done: /* @__PURE__ */ new Set()
    }, (t.outrogroups ?? (t.outrogroups = /* @__PURE__ */ new Set())).add(s);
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
  for (var i = 0; i < e.length; i++) {
    var s = e[i];
    if (r != null && r.has(s)) {
      s.f |= Qe;
      const a = document.createDocumentFragment();
      ei(s, a);
    } else
      be(e[i], n);
  }
}
var Ei;
function Ks(t, e, n, r, i, s = null) {
  var a = t, l = /* @__PURE__ */ new Map(), o = (e & Gi) !== 0;
  if (o) {
    var c = (
      /** @type {Element} */
      t
    );
    a = j ? Ae(/* @__PURE__ */ cn(c)) : c.appendChild(et());
  }
  j && In();
  var u = null, d = /* @__PURE__ */ ms(() => {
    var v = n();
    return (
      /** @type {V[]} */
      Fr(v) ? v : v == null ? [] : ar(v)
    );
  }), f, g = /* @__PURE__ */ new Map(), x = !0;
  function _(v) {
    (p.effect.f & Se) === 0 && (p.pending.delete(v), p.fallback = u, Uo(p, f, a, e, r), u !== null && (f.length === 0 ? (u.f & Qe) === 0 ? tr(u) : (u.f ^= Qe, xn(u, null, a)) : Bt(u, () => {
      u = null;
    })));
  }
  function h(v) {
    p.pending.delete(v);
  }
  var b = Zr(() => {
    f = /** @type {V[]} */
    I(d);
    var v = f.length;
    let y = !1;
    if (j) {
      var w = is(a) === Hr;
      w !== (v === 0) && (a = Zn(), Ae(a), Xe(!1), y = !0);
    }
    for (var E = /* @__PURE__ */ new Set(), M = (
      /** @type {Batch} */
      R
    ), k = Ms(), $ = 0; $ < v; $ += 1) {
      j && G.nodeType === Mn && /** @type {Comment} */
      G.data === zr && (a = /** @type {Comment} */
      G, y = !0, Xe(!1));
      var C = f[$], T = r(C, $), O = x ? null : l.get(T);
      O ? (O.v && ln(O.v, C), O.i && ln(O.i, $), k && M.unskip_effect(O.e)) : (O = Wo(
        l,
        x ? a : Ei ?? (Ei = et()),
        C,
        T,
        $,
        i,
        e,
        n
      ), x || (O.e.f |= Qe), l.set(T, O)), E.add(T);
    }
    if (v === 0 && s && !u && (x ? u = Re(() => s(a)) : (u = Re(() => s(Ei ?? (Ei = et()))), u.f |= Qe)), v > E.size && Wa(), j && v > 0 && Ae(Zn()), !x)
      if (g.set(M, E), k) {
        for (const [ee, ze] of l)
          E.has(ee) || M.skip_effect(ze.e);
        M.oncommit(_), M.ondiscard(h);
      } else
        _(M);
    y && Xe(!0), I(d);
  }), p = { effect: b, items: l, pending: g, outrogroups: null, fallback: u };
  x = !1, j && (a = G);
}
function fn(t) {
  for (; t !== null && (t.f & Ge) === 0; )
    t = t.next;
  return t;
}
function Uo(t, e, n, r, i) {
  var C, T, O, ee, ze, Fe, N, xe, ui;
  var s = (r & $a) !== 0, a = e.length, l = t.items, o = fn(t.effect.first), c, u = null, d, f = [], g = [], x, _, h, b;
  if (s)
    for (b = 0; b < a; b += 1)
      x = e[b], _ = i(x, b), h = /** @type {EachItem} */
      l.get(_).e, (h.f & Qe) === 0 && ((T = (C = h.nodes) == null ? void 0 : C.a) == null || T.measure(), (d ?? (d = /* @__PURE__ */ new Set())).add(h));
  for (b = 0; b < a; b += 1) {
    if (x = e[b], _ = i(x, b), h = /** @type {EachItem} */
    l.get(_).e, t.outrogroups !== null)
      for (const ot of t.outrogroups)
        ot.pending.delete(h), ot.done.delete(h);
    if ((h.f & me) !== 0 && (tr(h), s && ((ee = (O = h.nodes) == null ? void 0 : O.a) == null || ee.unfix(), (d ?? (d = /* @__PURE__ */ new Set())).delete(h))), (h.f & Qe) !== 0)
      if (h.f ^= Qe, h === o)
        xn(h, null, n);
      else {
        var p = u ? u.next : o;
        h === t.effect.last && (t.effect.last = h.prev), h.prev && (h.prev.next = h.next), h.next && (h.next.prev = h.prev), _t(t, u, h), _t(t, h, p), xn(h, p, n), u = h, f = [], g = [], o = fn(u.next);
        continue;
      }
    if (h !== o) {
      if (c !== void 0 && c.has(h)) {
        if (f.length < g.length) {
          var v = g[0], y;
          u = v.prev;
          var w = f[0], E = f[f.length - 1];
          for (y = 0; y < f.length; y += 1)
            xn(f[y], v, n);
          for (y = 0; y < g.length; y += 1)
            c.delete(g[y]);
          _t(t, w.prev, E.next), _t(t, u, w), _t(t, E, v), o = v, u = E, b -= 1, f = [], g = [];
        } else
          c.delete(h), xn(h, o, n), _t(t, h.prev, h.next), _t(t, h, u === null ? t.effect.first : u.next), _t(t, u, h), u = h;
        continue;
      }
      for (f = [], g = []; o !== null && o !== h; )
        (c ?? (c = /* @__PURE__ */ new Set())).add(o), g.push(o), o = fn(o.next);
      if (o === null)
        continue;
    }
    (h.f & Qe) === 0 && f.push(h), u = h, o = fn(h.next);
  }
  if (t.outrogroups !== null) {
    for (const ot of t.outrogroups)
      ot.pending.size === 0 && (Or(t, ar(ot.done)), (ze = t.outrogroups) == null || ze.delete(ot));
    t.outrogroups.size === 0 && (t.outrogroups = null);
  }
  if (o !== null || c !== void 0) {
    var M = [];
    if (c !== void 0)
      for (h of c)
        (h.f & me) === 0 && M.push(h);
    for (; o !== null; )
      (o.f & me) === 0 && o !== t.fallback && M.push(o), o = fn(o.next);
    var k = M.length;
    if (k > 0) {
      var $ = (r & Gi) !== 0 && a === 0 ? n : null;
      if (s) {
        for (b = 0; b < k; b += 1)
          (N = (Fe = M[b].nodes) == null ? void 0 : Fe.a) == null || N.measure();
        for (b = 0; b < k; b += 1)
          (ui = (xe = M[b].nodes) == null ? void 0 : xe.a) == null || ui.fix();
      }
      qo(t, M, $);
    }
  }
  s && vt(() => {
    var ot, fi;
    if (d !== void 0)
      for (h of d)
        (fi = (ot = h.nodes) == null ? void 0 : ot.a) == null || fi.apply();
  });
}
function Wo(t, e, n, r, i, s, a, l) {
  var o = (a & ka) !== 0 ? (a & Ta) === 0 ? /* @__PURE__ */ Cs(n, !1, !1) : Ft(n) : null, c = (a & Ca) !== 0 ? Ft(i) : null;
  return {
    v: o,
    i: c,
    e: Re(() => (s(e, o ?? n, c ?? i, l), () => {
      t.delete(r);
    }))
  };
}
function xn(t, e, n) {
  if (t.nodes)
    for (var r = t.nodes.start, i = t.nodes.end, s = e && (e.f & Qe) === 0 ? (
      /** @type {EffectNodes} */
      e.nodes.start
    ) : n; r !== null; ) {
      var a = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ xt(r)
      );
      if (s.before(r), r === i)
        return;
      r = a;
    }
}
function _t(t, e, n) {
  e === null ? t.effect.first = n : e.next = n, n === null ? t.effect.last = e : n.prev = e;
}
function Js(t, e, n, r, i) {
  var l;
  j && In();
  var s = (l = e.$$slots) == null ? void 0 : l[n], a = !1;
  s === !0 && (s = e.children, a = !0), s === void 0 || s(t, a ? () => r : r);
}
function ue(t, e) {
  Ls(() => {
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
      const i = Xr("style");
      i.id = e.hash, i.textContent = e.code, r.appendChild(i);
    }
  });
}
const ki = [...` 	
\r\f \v\uFEFF`];
function Vo(t, e, n) {
  var r = t == null ? "" : "" + t;
  if (n) {
    for (var i of Object.keys(n))
      if (n[i])
        r = r ? r + " " + i : i;
      else if (r.length)
        for (var s = i.length, a = 0; (a = r.indexOf(i, a)) >= 0; ) {
          var l = a + s;
          (a === 0 || ki.includes(r[a - 1])) && (l === r.length || ki.includes(r[l])) ? r = (a === 0 ? "" : r.substring(0, a)) + r.substring(l + 1) : a = l;
        }
  }
  return r === "" ? null : r;
}
function Xo(t, e) {
  return t == null ? null : String(t);
}
function ri(t, e, n, r, i, s) {
  var a = (
    /** @type {any} */
    t[yr]
  );
  if (j || a !== n || a === void 0) {
    var l = Vo(n, r, s);
    (!j || l !== t.getAttribute("class")) && (l == null ? t.removeAttribute("class") : t.className = l), t[yr] = n;
  } else if (s && i !== s)
    for (var o in s) {
      var c = !!s[o];
      (i == null || c !== !!i[o]) && t.classList.toggle(o, c);
    }
  return s;
}
function Zs(t, e, n, r) {
  var i = (
    /** @type {any} */
    t[wr]
  );
  if (j || i !== e) {
    var s = Xo(e);
    (!j || s !== t.getAttribute("style")) && (s == null ? t.removeAttribute("style") : t.style.cssText = s), t[wr] = e;
  }
  return r;
}
function Qs(t, e, n = !1) {
  if (t.multiple) {
    if (e == null)
      return;
    if (!Fr(e))
      return ro();
    for (var r of t.options)
      r.selected = e.includes(Ci(r));
    return;
  }
  for (r of t.options) {
    var i = Ci(r);
    if (Co(i, e)) {
      r.selected = !0;
      return;
    }
  }
  (!n || e !== void 0) && (t.selectedIndex = -1);
}
function Yo(t) {
  var e = new MutationObserver(() => {
    Qs(t, t.__value);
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
function Ci(t) {
  return "__value" in t ? t.__value : t.value;
}
const Go = Symbol("is custom element"), Ko = Symbol("is html"), Jo = rs ? "link" : "LINK", Zo = rs ? "progress" : "PROGRESS";
function rt(t) {
  if (j) {
    var e = !1, n = () => {
      if (!e) {
        if (e = !0, t.hasAttribute("value")) {
          var r = t.value;
          Z(t, "value", null), t.value = r;
        }
        if (t.hasAttribute("checked")) {
          var i = t.checked;
          Z(t, "checked", null), t.checked = i;
        }
      }
    };
    t[ns] = n, vt(n), $o();
  }
}
function bt(t, e) {
  var n = ii(t);
  n.value === (n.value = // treat null and undefined the same for the initial value
  e ?? void 0) || // @ts-expect-error
  // `progress` elements always need their value set when it's `0`
  t.value === e && (e !== 0 || t.nodeName !== Zo) || (t.value = e ?? "");
}
function ea(t, e) {
  var n = ii(t);
  n.checked !== (n.checked = // treat null and undefined the same for the initial value
  e ?? void 0) && (t.checked = e);
}
function Qo(t, e) {
  e ? t.hasAttribute("selected") || t.setAttribute("selected", "") : t.removeAttribute("selected");
}
function Z(t, e, n, r) {
  var i = ii(t);
  j && (i[e] = t.getAttribute(e), e === "src" || e === "srcset" || e === "href" && t.nodeName === Jo) || i[e] !== (i[e] = n) && (e === "loading" && (t[qa] = n), n == null ? t.removeAttribute(e) : typeof n != "string" && ta(t).includes(e) ? t[e] = n : t.setAttribute(e, n));
}
function te(t, e, n) {
  var r = z, i = H;
  let s = j;
  j && Xe(!1), Ee(null), Be(null);
  try {
    // `style` should use `set_attribute` rather than the setter
    e !== "style" && // Don't compute setters for custom elements while they aren't registered yet,
    // because during their upgrade/instantiation they might add more setters.
    // Instead, fall back to a simple "an object, then set as property" heuristic.
    (Lr.has(t.getAttribute("is") || t.nodeName) || // customElements may not be available in browser extension contexts
    !customElements || customElements.get(t.getAttribute("is") || t.nodeName.toLowerCase()) ? ta(t).includes(e) : n && typeof n == "object") ? t[e] = n : Z(t, e, n == null ? n : String(n));
  } finally {
    Ee(r), Be(i), s && Xe(!0);
  }
}
function ii(t) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    t[zn] ?? (t[zn] = {
      [Go]: t.nodeName.includes("-"),
      [Ko]: t.namespaceURI === La
    })
  );
}
var Lr = /* @__PURE__ */ new Map();
function ta(t) {
  var e = t.getAttribute("is") || t.nodeName, n = Lr.get(e);
  if (n) return n;
  Lr.set(e, n = []);
  for (var r, i = t, s = Element.prototype; s !== i; ) {
    r = Ra(i);
    for (var a in r)
      r[a].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      a !== "innerHTML" && a !== "textContent" && a !== "innerText" && n.push(a);
    i = Zi(i);
  }
  return n;
}
function mr(t, e) {
  return t === e || (t == null ? void 0 : t[Rt]) === e;
}
function si(t = {}, e, n, r) {
  var i = (
    /** @type {ComponentContext} */
    ge.r
  ), s = (
    /** @type {Effect} */
    H
  );
  return Ls(() => {
    var a, l;
    return Jr(() => {
      a = l, l = [], ti(() => {
        mr(n(...l), t) || (e(t, ...l), a && mr(n(...a), t) && e(null, ...a));
      });
    }), () => {
      let o = s;
      for (; o !== i && o.parent !== null && o.parent.f & _r; )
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
function A(t, e, n, r) {
  var y;
  var i = !0, s = (n & Aa) !== 0, a = (n & Ma) !== 0, l = (
    /** @type {V} */
    r
  ), o = !0, c = (
    /** @type {Derived<V> | undefined} */
    void 0
  ), u = () => a && i ? (c ?? (c = /* @__PURE__ */ En(
    /** @type {() => V} */
    r
  )), I(c)) : (o && (o = !1, l = a ? ti(
    /** @type {() => V} */
    r
  ) : (
    /** @type {V} */
    r
  )), l);
  let d;
  if (s) {
    var f = Rt in t || ts in t;
    d = ((y = Dt(t, e)) == null ? void 0 : y.set) ?? (f && e in t ? (w) => t[e] = w : void 0);
  }
  var g, x = !1;
  s ? [g, x] = uo(() => (
    /** @type {V} */
    t[e]
  )) : g = /** @type {V} */
  t[e], g === void 0 && r !== void 0 && (g = u(), d && (Ja(), d(g)));
  var _;
  if (_ = () => {
    var w = (
      /** @type {V} */
      t[e]
    );
    return w === void 0 ? u() : (o = !0, w);
  }, (n & Sa) === 0)
    return _;
  if (d) {
    var h = t.$$legacy;
    return (
      /** @type {() => V} */
      (function(w, E) {
        return arguments.length > 0 ? ((!E || h || x) && d(E ? _() : w), w) : _();
      })
    );
  }
  var b = !1, p = ((n & Na) !== 0 ? En : ms)(() => (b = !1, _()));
  s && I(p);
  var v = (
    /** @type {Effect} */
    H
  );
  return (
    /** @type {() => V} */
    (function(w, E) {
      if (arguments.length > 0) {
        const M = E ? I(p) : s ? ht(w) : w;
        return Ne(p, M), b = !0, l !== void 0 && (l = M), w;
      }
      return gt && b || (v.f & Se) !== 0 ? p.v : I(p);
    })
  );
}
function el(t) {
  return new tl(t);
}
var dt, De;
class tl {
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
    var s;
    var n = /* @__PURE__ */ new Map(), r = (a, l) => {
      var o = /* @__PURE__ */ Cs(l, !1, !1);
      return n.set(a, o), o;
    };
    const i = new Proxy(
      { ...e.props || {}, $$events: {} },
      {
        get(a, l) {
          return I(n.get(l) ?? r(l, Reflect.get(a, l)));
        },
        has(a, l) {
          return l === ts ? !0 : (I(n.get(l) ?? r(l, Reflect.get(a, l))), Reflect.has(a, l));
        },
        set(a, l, o) {
          return Ne(n.get(l) ?? r(l, o), o), Reflect.set(a, l, o);
        }
      }
    );
    L(this, De, (e.hydrate ? Fo : ni)(e.component, {
      target: e.target,
      anchor: e.anchor,
      props: i,
      context: e.context,
      intro: e.intro ?? !1,
      recover: e.recover,
      transformError: e.transformError
    })), (!((s = e == null ? void 0 : e.props) != null && s.$$host) || e.sync === !1) && S(), L(this, dt, i.$$events);
    for (const a of Object.keys(m(this, De)))
      a === "$set" || a === "$destroy" || a === "$on" || Gn(this, a, {
        get() {
          return m(this, De)[a];
        },
        /** @param {any} value */
        set(l) {
          m(this, De)[a] = l;
        },
        enumerable: !0
      });
    m(this, De).$set = /** @param {Record<string, any>} next */
    (a) => {
      Object.assign(i, a);
    }, m(this, De).$destroy = () => {
      Ys(m(this, De));
    };
  }
  /** @param {Record<string, any>} props */
  $set(e) {
    m(this, De).$set(e);
  }
  /**
   * @param {string} event
   * @param {(...args: any[]) => any} callback
   * @returns {any}
   */
  $on(e, n) {
    m(this, dt)[e] = m(this, dt)[e] || [];
    const r = (...i) => n.call(this, ...i);
    return m(this, dt)[e].push(r), () => {
      m(this, dt)[e] = m(this, dt)[e].filter(
        /** @param {any} fn */
        (i) => i !== r
      );
    };
  }
  $destroy() {
    m(this, De).$destroy();
  }
}
dt = new WeakMap(), De = new WeakMap();
let na;
typeof HTMLElement == "function" && (na = class extends HTMLElement {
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
      const i = this.$$c.$on(e, n);
      this.$$l_u.set(n, i);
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
      const i = this.$$l_u.get(n);
      i && (i(), this.$$l_u.delete(n));
    }
  }
  async connectedCallback() {
    if (this.$$cn = !0, !this.$$c) {
      let e = function(i) {
        return (s) => {
          const a = Xr("slot");
          i !== "default" && (a.name = i), V(s, a);
        };
      };
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const n = {}, r = nl(this);
      for (const i of this.$$s)
        i in r && (i === "default" && !this.$$d.children ? (this.$$d.children = e(i), n.default = !0) : n[i] = e(i));
      for (const i of this.attributes) {
        const s = this.$$g_p(i.name);
        s in this.$$d || (this.$$d[s] = Vn(s, i.value, this.$$p_d, "toProp"));
      }
      for (const i in this.$$p_d)
        !(i in this.$$d) && this[i] !== void 0 && (this.$$d[i] = this[i], delete this[i]);
      this.$$c = el({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: n,
          $$host: this
        }
      }), this.$$me = So(() => {
        Jr(() => {
          var i;
          this.$$r = !0;
          for (const s of Yn(this.$$c)) {
            if (!((i = this.$$p_d[s]) != null && i.reflect)) continue;
            this.$$d[s] = this.$$c[s];
            const a = Vn(
              s,
              this.$$d[s],
              this.$$p_d,
              "toAttribute"
            );
            a == null ? this.removeAttribute(this.$$p_d[s].attribute || s) : this.setAttribute(this.$$p_d[s].attribute || s, a);
          }
          this.$$r = !1;
        });
      });
      for (const i in this.$$l)
        for (const s of this.$$l[i]) {
          const a = this.$$c.$on(i, s);
          this.$$l_u.set(s, a);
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
    var i;
    this.$$r || (e = this.$$g_p(e), this.$$d[e] = Vn(e, r, this.$$p_d, "toProp"), (i = this.$$c) == null || i.$set({ [e]: this.$$d[e] }));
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
  var s;
  const i = (s = n[t]) == null ? void 0 : s.type;
  if (e = i === "Boolean" && typeof e != "boolean" ? e != null : e, !r || !n[t])
    return e;
  if (r === "toAttribute")
    switch (i) {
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
    switch (i) {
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
function nl(t) {
  const e = {};
  return t.childNodes.forEach((n) => {
    e[
      /** @type {Element} node */
      n.slot || "default"
    ] = !0;
  }), e;
}
function fe(t, e, n, r, i, s) {
  let a = class extends na {
    constructor() {
      super(t, n, i), this.$$p_d = e;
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
        var d;
        o = Vn(l, o, e), this.$$d[l] = o;
        var c = this.$$c;
        if (c) {
          var u = (d = Dt(c, l)) == null ? void 0 : d.get;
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
var rl = /* @__PURE__ */ Y('<span class="lbl"> </span>'), il = /* @__PURE__ */ Y('<label class="xi-slider svelte-156q6yx"><!> <input type="range" class="svelte-156q6yx"/> <span class="val svelte-156q6yx"> </span></label>');
const sl = {
  hash: "svelte-156q6yx",
  code: '.xi-slider.svelte-156q6yx {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}input[type="range"].svelte-156q6yx {accent-color:var(--xi-accent, #3b82f6);vertical-align:middle;}.val.svelte-156q6yx {min-width:2.5em;text-align:right;font-variant-numeric:tabular-nums;}'
};
function al(t, e) {
  ae(e, !0), ue(t, sl);
  let n = A(e, "value", 15, 0), r = A(e, "min", 7, 0), i = A(e, "max", 7, 100), s = A(e, "step", 7, 1), a = A(e, "label", 7, ""), l = A(e, "disabled", 7, !1);
  const o = e.$$host, c = (v) => o.dispatchEvent(new CustomEvent(v, { detail: { value: n() }, bubbles: !0, composed: !0 }));
  function u(v) {
    n(Number(v.target.value)), c("input");
  }
  function d(v) {
    n(Number(v.target.value)), c("change");
  }
  var f = {
    get value() {
      return n();
    },
    set value(v = 0) {
      n(v), S();
    },
    get min() {
      return r();
    },
    set min(v = 0) {
      r(v), S();
    },
    get max() {
      return i();
    },
    set max(v = 100) {
      i(v), S();
    },
    get step() {
      return s();
    },
    set step(v = 1) {
      s(v), S();
    },
    get label() {
      return a();
    },
    set label(v = "") {
      a(v), S();
    },
    get disabled() {
      return l();
    },
    set disabled(v = !1) {
      l(v), S();
    }
  }, g = il(), x = P(g);
  {
    var _ = (v) => {
      var y = rl(), w = P(y, !0);
      D(y), W(() => ne(w, a())), V(v, y);
    };
    st(x, (v) => {
      a() && v(_);
    });
  }
  var h = U(x, 2);
  rt(h);
  var b = U(h, 2), p = P(b, !0);
  return D(b), D(g), W(() => {
    Z(h, "min", r()), Z(h, "max", i()), Z(h, "step", s()), bt(h, n()), h.disabled = l(), ne(p, n());
  }), q("input", h, u), q("change", h, d), V(t, g), oe(f);
}
Me(["input", "change"]);
customElements.define("xi-slider", fe(
  al,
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
const ol = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "±", "0", "."];
function ll(t) {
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
  const i = t.createElement("div");
  i.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:0.4rem";
  const s = (c, u, d) => {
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
  for (const c of ol) i.appendChild(s(c, "xi-numpad-key", () => $i(c, r)));
  const a = t.createElement("div");
  a.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:0.4rem;margin-top:0.4rem", a.appendChild(s("⌫", "xi-numpad-back", () => $i("back", r)));
  const l = s("Cancel", "xi-numpad-cancel", () => nr()), o = s("OK", "xi-numpad-ok", () => cl());
  return o.style.background = "var(--xi-accent,#3b82f6)", o.style.color = "#fff", a.appendChild(l), a.appendChild(o), e.append(n, r, i, a), he.appendChild(e), he.addEventListener("click", (c) => {
    c.target === he && nr();
  }), t.body.appendChild(he), he._parts = { cap: n, disp: r }, he;
}
function $i(t, e) {
  ve && (t === "back" ? ve.buf = ve.buf.slice(0, -1) : t === "±" ? ve.buf = ve.buf.startsWith("-") ? ve.buf.slice(1) : "-" + ve.buf : t === "." && ve.buf.includes(".") || (ve.buf += t), e.textContent = ve.buf || "0");
}
function nr() {
  he && (he.style.display = "none"), ve = null;
}
function cl() {
  if (!ve) return;
  const { buf: t, min: e, max: n, onCommit: r } = ve;
  let i = Number(t);
  if (t === "" || t === "-" || Number.isNaN(i)) return nr();
  e != null && i < e && (i = e), n != null && i > n && (i = n), nr(), r == null || r(i);
}
function ra(t = {}) {
  const e = t.document || globalThis.document;
  if (!e || !e.body) return !1;
  const n = ll(e);
  return ve = {
    buf: t.value == null || t.value === "" ? "" : String(t.value),
    min: t.min,
    max: t.max,
    onCommit: t.onCommit
  }, n._parts.cap.textContent = t.label || "", n._parts.disp.textContent = ve.buf || "0", n.style.display = "flex", !0;
}
var ul = /* @__PURE__ */ Y('<span class="lbl"> </span>'), fl = /* @__PURE__ */ Y('<label class="xi-number svelte-eqky95"><!> <input type="number" class="svelte-eqky95"/></label>');
const dl = {
  hash: "svelte-eqky95",
  code: ".xi-number.svelte-eqky95 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}input.svelte-eqky95 {width:6em;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);accent-color:var(--xi-accent, #3b82f6);}input.svelte-eqky95:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function hl(t, e) {
  ae(e, !0), ue(t, dl);
  let n = A(e, "value", 15, 0), r = A(e, "min", 7), i = A(e, "max", 7), s = A(e, "step", 7, 1), a = A(e, "label", 7, ""), l = A(e, "disabled", 7, !1), o = A(e, "numpad", 7, !1);
  const c = e.$$host, u = (y) => c.dispatchEvent(new CustomEvent(y, { detail: { value: n() }, bubbles: !0, composed: !0 })), d = (y) => y.target.value === "" ? null : Number(y.target.value);
  function f(y) {
    n(d(y)), u("input");
  }
  function g(y) {
    n(d(y)), u("change");
  }
  function x() {
    l() || o() === !1 || o() === void 0 || ra({
      value: n(),
      min: r(),
      max: i(),
      label: a(),
      onCommit: (y) => {
        n(y), u("change");
      }
    });
  }
  var _ = {
    get value() {
      return n();
    },
    set value(y = 0) {
      n(y), S();
    },
    get min() {
      return r();
    },
    set min(y) {
      r(y), S();
    },
    get max() {
      return i();
    },
    set max(y) {
      i(y), S();
    },
    get step() {
      return s();
    },
    set step(y = 1) {
      s(y), S();
    },
    get label() {
      return a();
    },
    set label(y = "") {
      a(y), S();
    },
    get disabled() {
      return l();
    },
    set disabled(y = !1) {
      l(y), S();
    },
    get numpad() {
      return o();
    },
    set numpad(y = !1) {
      o(y), S();
    }
  }, h = fl(), b = P(h);
  {
    var p = (y) => {
      var w = ul(), E = P(w, !0);
      D(w), W(() => ne(E, a())), V(y, w);
    };
    st(b, (y) => {
      a() && y(p);
    });
  }
  var v = U(b, 2);
  return rt(v), D(h), W(() => {
    Z(v, "min", r()), Z(v, "max", i()), Z(v, "step", s()), bt(v, n()), v.disabled = l();
  }), q("input", v, f), q("change", v, g), fr("focus", v, x), V(t, h), oe(_);
}
Me(["input", "change"]);
customElements.define("xi-number", fe(
  hl,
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
var pl = /* @__PURE__ */ Y('<span class="lbl"> </span>'), vl = /* @__PURE__ */ Y('<div class="xi-stepper svelte-rng61b"><!> <div class="grp svelte-rng61b"><button type="button" class="pm svelte-rng61b" aria-label="decrement">−</button> <input type="number" class="svelte-rng61b"/> <button type="button" class="pm svelte-rng61b" aria-label="increment">+</button></div></div>');
const ml = {
  hash: "svelte-rng61b",
  code: `.xi-stepper.svelte-rng61b {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.grp.svelte-rng61b {display:inline-flex;align-items:stretch;}.pm.svelte-rng61b {\r
    /* big hit targets: kiosk/touch first */min-width:2.2rem;min-height:2.2rem;font-size:1.1rem;line-height:1;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);cursor:pointer;}.pm.svelte-rng61b:first-child {border-radius:var(--xi-radius, 3px) 0 0 var(--xi-radius, 3px);}.pm.svelte-rng61b:last-child  {border-radius:0 var(--xi-radius, 3px) var(--xi-radius, 3px) 0;}.pm.svelte-rng61b:disabled {opacity:0.5;cursor:default;}input.svelte-rng61b {width:4.5em;text-align:center;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-left:0;border-right:0;accent-color:var(--xi-accent, #3b82f6);-moz-appearance:textfield;}input.svelte-rng61b::-webkit-outer-spin-button, input.svelte-rng61b::-webkit-inner-spin-button {-webkit-appearance:none;margin:0;   /* our own +/- replace the native spinners */}input.svelte-rng61b:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}`
};
function gl(t, e) {
  ae(e, !0), ue(t, ml);
  let n = A(e, "value", 15, 0), r = A(e, "min", 7), i = A(e, "max", 7), s = A(e, "step", 7, 1), a = A(e, "label", 7, ""), l = A(e, "disabled", 7, !1), o = A(e, "numpad", 7, !0);
  const c = e.$$host, u = () => c.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 })), d = (k) => (r() != null && k < r() && (k = r()), i() != null && k > i() && (k = i()), k), f = (k) => {
    const $ = Number(s()) || 1, C = r() != null ? Number(r()) : 0;
    return d(C + Math.round((k - C) / $) * $);
  };
  function g(k) {
    l() || (n(f(Number(n() || 0) + k * (Number(s()) || 1))), u());
  }
  function x(k) {
    const $ = k.target.value === "" ? null : Number(k.target.value);
    n($ == null ? $ : f($)), u();
  }
  function _() {
    l() || !o() || ra({
      value: n(),
      min: r(),
      max: i(),
      label: a(),
      onCommit: (k) => {
        n(f(Number(k))), u();
      }
    });
  }
  var h = {
    get value() {
      return n();
    },
    set value(k = 0) {
      n(k), S();
    },
    get min() {
      return r();
    },
    set min(k) {
      r(k), S();
    },
    get max() {
      return i();
    },
    set max(k) {
      i(k), S();
    },
    get step() {
      return s();
    },
    set step(k = 1) {
      s(k), S();
    },
    get label() {
      return a();
    },
    set label(k = "") {
      a(k), S();
    },
    get disabled() {
      return l();
    },
    set disabled(k = !1) {
      l(k), S();
    },
    get numpad() {
      return o();
    },
    set numpad(k = !0) {
      o(k), S();
    }
  }, b = vl(), p = P(b);
  {
    var v = (k) => {
      var $ = pl(), C = P($, !0);
      D($), W(() => ne(C, a())), V(k, $);
    };
    st(p, (k) => {
      a() && k(v);
    });
  }
  var y = U(p, 2), w = P(y), E = U(w, 2);
  rt(E);
  var M = U(E, 2);
  return D(y), D(b), W(() => {
    w.disabled = l(), Z(E, "min", r()), Z(E, "max", i()), Z(E, "step", s()), bt(E, n()), E.disabled = l(), M.disabled = l();
  }), q("click", w, () => g(-1)), q("change", E, x), fr("focus", E, _), q("click", M, () => g(1)), V(t, b), oe(h);
}
Me(["click", "change"]);
customElements.define("xi-stepper", fe(
  gl,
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
var bl = /* @__PURE__ */ Y('<div class="head svelte-1t1ft0b"><span class="lbl"> </span><span class="val svelte-1t1ft0b"> </span></div>'), xl = /* @__PURE__ */ Y('<div><!> <div class="track svelte-1t1ft0b"><div class="fill svelte-1t1ft0b"></div> <input class="h lo svelte-1t1ft0b" type="range"/> <input class="h hi svelte-1t1ft0b" type="range"/></div></div>');
const _l = {
  hash: "svelte-1t1ft0b",
  code: `.xi-range.svelte-1t1ft0b {display:block;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-1t1ft0b {display:flex;justify-content:space-between;margin-bottom:0.3rem;}.val.svelte-1t1ft0b {color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}.track.svelte-1t1ft0b {position:relative;height:1.6rem;}.track.svelte-1t1ft0b::before {content:"";position:absolute;left:0;right:0;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-border, #ccc);}.fill.svelte-1t1ft0b {position:absolute;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-accent, #3b82f6);}\r
  /* Two natives stacked on one track; only the thumbs take pointer events, so\r
     each handle stays independently draggable. */.h.svelte-1t1ft0b {position:absolute;left:0;right:0;top:0;width:100%;margin:0;height:1.6rem;background:none;pointer-events:none;-webkit-appearance:none;appearance:none;}.h.svelte-1t1ft0b::-webkit-slider-thumb {-webkit-appearance:none;pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;background:var(--xi-accent, #3b82f6);border:2px solid var(--xi-bg, #fff);cursor:pointer;}.h.svelte-1t1ft0b::-moz-range-thumb {pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;border:2px solid var(--xi-bg, #fff);background:var(--xi-accent, #3b82f6);cursor:pointer;}.disabled.svelte-1t1ft0b {opacity:0.5;}`
};
function yl(t, e) {
  ae(e, !0), ue(t, _l);
  let n = A(e, "low", 15, 0), r = A(e, "high", 15, 100), i = A(e, "min", 7, 0), s = A(e, "max", 7, 100), a = A(e, "step", 7, 1), l = A(e, "label", 7, ""), o = A(e, "disabled", 7, !1);
  const c = e.$$host, u = () => c.dispatchEvent(new CustomEvent("change", {
    detail: {
      low: n(),
      high: r(),
      value: { low: n(), high: r() }
    },
    bubbles: !0,
    composed: !0
  })), d = (k) => Math.min(Math.max(Number(k), Number(i())), Number(s()));
  function f(k) {
    n(Math.min(d(k.target.value), Number(r()))), u();
  }
  function g(k) {
    r(Math.max(d(k.target.value), Number(n()))), u();
  }
  const x = (k) => {
    const $ = Number(s()) - Number(i());
    return $ > 0 ? (Number(k) - Number(i())) / $ * 100 : 0;
  };
  var _ = {
    get low() {
      return n();
    },
    set low(k = 0) {
      n(k), S();
    },
    get high() {
      return r();
    },
    set high(k = 100) {
      r(k), S();
    },
    get min() {
      return i();
    },
    set min(k = 0) {
      i(k), S();
    },
    get max() {
      return s();
    },
    set max(k = 100) {
      s(k), S();
    },
    get step() {
      return a();
    },
    set step(k = 1) {
      a(k), S();
    },
    get label() {
      return l();
    },
    set label(k = "") {
      l(k), S();
    },
    get disabled() {
      return o();
    },
    set disabled(k = !1) {
      o(k), S();
    }
  }, h = xl();
  let b;
  var p = P(h);
  {
    var v = (k) => {
      var $ = bl(), C = P($), T = P(C, !0);
      D(C);
      var O = U(C), ee = P(O);
      D(O), D($), W(() => {
        ne(T, l()), ne(ee, `${n() ?? ""} – ${r() ?? ""}`);
      }), V(k, $);
    };
    st(p, (k) => {
      l() && k(v);
    });
  }
  var y = U(p, 2), w = P(y), E = U(w, 2);
  rt(E);
  var M = U(E, 2);
  return rt(M), D(y), D(h), W(
    (k, $) => {
      b = ri(h, 1, "xi-range svelte-1t1ft0b", null, b, { disabled: o() }), Zs(w, `left:${k ?? ""}%; right:${$ ?? ""}%`), Z(E, "min", i()), Z(E, "max", s()), Z(E, "step", a()), bt(E, n()), E.disabled = o(), Z(E, "aria-label", `${l() ?? ""} low`), Z(M, "min", i()), Z(M, "max", s()), Z(M, "step", a()), bt(M, r()), M.disabled = o(), Z(M, "aria-label", `${l() ?? ""} high`);
    },
    [() => x(n()), () => 100 - x(r())]
  ), q("input", E, f), q("input", M, g), V(t, h), oe(_);
}
Me(["input"]);
customElements.define("xi-range", fe(
  yl,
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
var wl = /* @__PURE__ */ Y('<span class="lbl"> </span>'), El = /* @__PURE__ */ Y('<label class="xi-toggle svelte-1wxwv72"><input type="checkbox" class="svelte-1wxwv72"/> <!></label>');
const kl = {
  hash: "svelte-1wxwv72",
  code: ".xi-toggle.svelte-1wxwv72 {display:inline-flex;align-items:center;gap:0.4rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);cursor:pointer;}input.svelte-1wxwv72 {accent-color:var(--xi-accent, #3b82f6);}"
};
function Cl(t, e) {
  ae(e, !0), ue(t, kl);
  let n = A(e, "value", 15, !1), r = A(e, "label", 7, ""), i = A(e, "disabled", 7, !1);
  const s = e.$$host;
  function a(f) {
    n(f.target.checked), s.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var l = {
    get value() {
      return n();
    },
    set value(f = !1) {
      n(f), S();
    },
    get label() {
      return r();
    },
    set label(f = "") {
      r(f), S();
    },
    get disabled() {
      return i();
    },
    set disabled(f = !1) {
      i(f), S();
    }
  }, o = El(), c = P(o);
  rt(c);
  var u = U(c, 2);
  {
    var d = (f) => {
      var g = wl(), x = P(g, !0);
      D(g), W(() => ne(x, r())), V(f, g);
    };
    st(u, (f) => {
      r() && f(d);
    });
  }
  return D(o), W(() => {
    ea(c, n()), c.disabled = i();
  }), q("change", c, a), V(t, o), oe(l);
}
Me(["change"]);
customElements.define("xi-toggle", fe(
  Cl,
  {
    value: { reflect: !0, type: "Boolean" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
function ia(t) {
  let e = t;
  if (typeof t == "string")
    try {
      e = JSON.parse(t);
    } catch {
      e = [];
    }
  return Array.isArray(e) ? e.map((n) => n && typeof n == "object" ? { value: n.value, label: n.label ?? String(n.value) } : { value: n, label: String(n) }) : [];
}
var $l = /* @__PURE__ */ Y('<span class="lbl"> </span>'), Tl = /* @__PURE__ */ Y('<label class="opt svelte-9uq8zd"><input type="radio" class="svelte-9uq8zd"/> <span> </span></label>'), Nl = /* @__PURE__ */ Y('<div class="xi-radio svelte-9uq8zd" role="radiogroup"><!> <!></div>');
const Sl = {
  hash: "svelte-9uq8zd",
  code: ".xi-radio.svelte-9uq8zd {display:inline-flex;align-items:center;gap:0.75rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}.opt.svelte-9uq8zd {display:inline-flex;align-items:center;gap:0.25rem;cursor:pointer;}input.svelte-9uq8zd {accent-color:var(--xi-accent, #3b82f6);}"
};
function Al(t, e) {
  ae(e, !0), ue(t, Sl);
  let n = A(e, "value", 15, ""), r = A(e, "options", 23, () => []), i = A(e, "label", 7, ""), s = A(e, "disabled", 7, !1), a = A(e, "name", 7, "xi-radio");
  const l = e.$$host, o = /* @__PURE__ */ Tt(() => ia(r()));
  function c(_) {
    n(_), l.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var u = {
    get value() {
      return n();
    },
    set value(_ = "") {
      n(_), S();
    },
    get options() {
      return r();
    },
    set options(_ = []) {
      r(_), S();
    },
    get label() {
      return i();
    },
    set label(_ = "") {
      i(_), S();
    },
    get disabled() {
      return s();
    },
    set disabled(_ = !1) {
      s(_), S();
    },
    get name() {
      return a();
    },
    set name(_ = "xi-radio") {
      a(_), S();
    }
  }, d = Nl(), f = P(d);
  {
    var g = (_) => {
      var h = $l(), b = P(h, !0);
      D(h), W(() => ne(b, i())), V(_, h);
    };
    st(f, (_) => {
      i() && _(g);
    });
  }
  var x = U(f, 2);
  return Ks(x, 17, () => I(o), Gs, (_, h) => {
    var b = Tl(), p = P(b);
    rt(p);
    var v = U(p, 2), y = P(v, !0);
    D(v), D(b), W(() => {
      Z(p, "name", a()), bt(p, I(h).value), ea(p, I(h).value === n()), p.disabled = s(), ne(y, I(h).label);
    }), q("change", p, () => c(I(h).value)), V(_, b);
  }), D(d), V(t, d), oe(u);
}
Me(["change"]);
customElements.define("xi-radio", fe(
  Al,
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
var Ml = /* @__PURE__ */ Y('<span class="lbl"> </span>'), Il = /* @__PURE__ */ Y("<option> </option>"), Ol = /* @__PURE__ */ Y('<label class="xi-dropdown svelte-1mq6ych"><!> <select class="svelte-1mq6ych"></select></label>');
const Ll = {
  hash: "svelte-1mq6ych",
  code: ".xi-dropdown.svelte-1mq6ych {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}select.svelte-1mq6ych {padding:0.15rem 0.3rem;}"
};
function Dl(t, e) {
  ae(e, !0), ue(t, Ll);
  let n = A(e, "value", 15, ""), r = A(e, "options", 23, () => []), i = A(e, "label", 7, ""), s = A(e, "disabled", 7, !1);
  const a = e.$$host, l = /* @__PURE__ */ Tt(() => ia(r()));
  function o(_) {
    n(_.target.value), a.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var c = {
    get value() {
      return n();
    },
    set value(_ = "") {
      n(_), S();
    },
    get options() {
      return r();
    },
    set options(_ = []) {
      r(_), S();
    },
    get label() {
      return i();
    },
    set label(_ = "") {
      i(_), S();
    },
    get disabled() {
      return s();
    },
    set disabled(_ = !1) {
      s(_), S();
    }
  }, u = Ol(), d = P(u);
  {
    var f = (_) => {
      var h = Ml(), b = P(h, !0);
      D(h), W(() => ne(b, i())), V(_, h);
    };
    st(d, (_) => {
      i() && _(f);
    });
  }
  var g = U(d, 2);
  Ks(g, 21, () => I(l), Gs, (_, h) => {
    var b = Il(), p = P(b, !0);
    D(b);
    var v = {};
    W(() => {
      Qo(b, I(h).value === n()), ne(p, I(h).label), v !== (v = I(h).value) && (b.value = (b.__value = I(h).value) ?? "");
    }), V(_, b);
  }), D(g);
  var x;
  return Yo(g), D(u), W(() => {
    g.disabled = s(), x !== (x = n()) && (g.value = (g.__value = n()) ?? "", Qs(g, n()));
  }), q("change", g, o), V(t, u), oe(c);
}
Me(["change"]);
customElements.define("xi-dropdown", fe(
  Dl,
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
var Rl = /* @__PURE__ */ Y('<input class="xi-text svelte-b7swdv" type="text"/>');
const Pl = {
  hash: "svelte-b7swdv",
  code: ".xi-text.svelte-b7swdv {box-sizing:border-box;width:100%;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.3em 0.5em;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.xi-text.svelte-b7swdv:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function Bl(t, e) {
  ae(e, !0), ue(t, Pl);
  let n = A(e, "value", 15, ""), r = A(e, "placeholder", 7, ""), i = A(e, "disabled", 7, !1);
  const s = e.$$host, a = (d) => s.dispatchEvent(new CustomEvent(d, { detail: { value: n() }, bubbles: !0, composed: !0 }));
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
      n(d), S();
    },
    get placeholder() {
      return r();
    },
    set placeholder(d = "") {
      r(d), S();
    },
    get disabled() {
      return i();
    },
    set disabled(d = !1) {
      i(d), S();
    }
  }, u = Rl();
  return rt(u), W(() => {
    bt(u, n()), Z(u, "placeholder", r()), u.disabled = i();
  }), q("input", u, l), q("change", u, o), V(t, u), oe(c);
}
Me(["input", "change"]);
customElements.define("xi-text", fe(Bl, { value: { reflect: !0 }, placeholder: {}, disabled: {} }, [], [], { mode: "open" }));
var Hl = /* @__PURE__ */ Y('<span class="lbl"> </span>'), zl = /* @__PURE__ */ Y('<label class="xi-file svelte-1fafyj0"><!> <span class="wrap svelte-1fafyj0"><input type="text" placeholder="path…" class="svelte-1fafyj0"/> <button type="button" class="svelte-1fafyj0">Browse…</button></span></label>');
const Fl = {
  hash: "svelte-1fafyj0",
  code: ".xi-file.svelte-1fafyj0 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-1fafyj0 {display:inline-flex;align-items:stretch;gap:0.3rem;min-width:0;}input.svelte-1fafyj0 {flex:1;min-width:0;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}input.svelte-1fafyj0:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}button.svelte-1fafyj0 {min-height:2.2rem;padding:0 0.7rem;cursor:pointer;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}button.svelte-1fafyj0:disabled {opacity:0.5;cursor:default;}"
};
function jl(t, e) {
  ae(e, !0), ue(t, Fl);
  let n = A(e, "value", 15, ""), r = A(e, "label", 7, ""), i = A(e, "disabled", 7, !1), s = A(e, "accept", 7, "");
  const a = e.$$host, l = (b, p) => a.dispatchEvent(new CustomEvent(b, { detail: p, bubbles: !0, composed: !0 }));
  function o(b) {
    n(b.target.value), l("change", { value: n() });
  }
  function c() {
    i() || l("browse", { value: n(), accept: s() });
  }
  var u = {
    get value() {
      return n();
    },
    set value(b = "") {
      n(b), S();
    },
    get label() {
      return r();
    },
    set label(b = "") {
      r(b), S();
    },
    get disabled() {
      return i();
    },
    set disabled(b = !1) {
      i(b), S();
    },
    get accept() {
      return s();
    },
    set accept(b = "") {
      s(b), S();
    }
  }, d = zl(), f = P(d);
  {
    var g = (b) => {
      var p = Hl(), v = P(p, !0);
      D(p), W(() => ne(v, r())), V(b, p);
    };
    st(f, (b) => {
      r() && b(g);
    });
  }
  var x = U(f, 2), _ = P(x);
  rt(_);
  var h = U(_, 2);
  return D(x), D(d), W(() => {
    bt(_, n()), _.disabled = i(), h.disabled = i();
  }), q("change", _, o), q("click", h, c), V(t, d), oe(u);
}
Me(["change", "click"]);
customElements.define("xi-file", fe(
  jl,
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
var ql = /* @__PURE__ */ Y('<span class="lbl"> </span>'), Ul = /* @__PURE__ */ Y('<label class="xi-color svelte-1xi0kh9"><!> <span class="wrap svelte-1xi0kh9"><input type="color" class="svelte-1xi0kh9"/> <code class="hex svelte-1xi0kh9"> </code></span></label>');
const Wl = {
  hash: "svelte-1xi0kh9",
  code: `.xi-color.svelte-1xi0kh9 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-1xi0kh9 {display:inline-flex;align-items:center;gap:0.4rem;}input[type="color"].svelte-1xi0kh9 {\r
    /* a big square swatch — touch-friendly, and reads as a colour, not a field */width:2.2rem;height:2.2rem;padding:0;cursor:pointer;background:none;border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.hex.svelte-1xi0kh9 {font-variant-numeric:tabular-nums;opacity:0.8;}`
};
function Vl(t, e) {
  ae(e, !0), ue(t, Wl);
  let n = A(e, "value", 15, "#000000"), r = A(e, "label", 7, ""), i = A(e, "disabled", 7, !1);
  const s = e.$$host, a = (b) => s.dispatchEvent(new CustomEvent(b, { detail: { value: n() }, bubbles: !0, composed: !0 }));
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
      n(b), S();
    },
    get label() {
      return r();
    },
    set label(b = "") {
      r(b), S();
    },
    get disabled() {
      return i();
    },
    set disabled(b = !1) {
      i(b), S();
    }
  }, u = Ul(), d = P(u);
  {
    var f = (b) => {
      var p = ql(), v = P(p, !0);
      D(p), W(() => ne(v, r())), V(b, p);
    };
    st(d, (b) => {
      r() && b(f);
    });
  }
  var g = U(d, 2), x = P(g);
  rt(x);
  var _ = U(x, 2), h = P(_, !0);
  return D(_), D(g), D(u), W(() => {
    bt(x, n()), x.disabled = i(), ne(h, n());
  }), q("input", x, l), q("change", x, o), V(t, u), oe(c);
}
Me(["input", "change"]);
customElements.define("xi-color", fe(
  Vl,
  {
    value: { reflect: !0, type: "String" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
function sa() {
  return { scale: 1, panX: 0, panY: 0, imgW: 0, imgH: 0, viewW: 0, viewH: 0 };
}
function ai(t, e, n) {
  return { x: (e - t.panX) / t.scale, y: (n - t.panY) / t.scale };
}
function Xl(t, e, n) {
  return { x: t.panX + e * t.scale, y: t.panY + n * t.scale };
}
const Yl = 0.05, Gl = 64, Kl = (t) => Math.max(Yl, Math.min(Gl, t));
function Dr(t) {
  return !t.imgW || !t.imgH || !t.viewW || !t.viewH || (t.scale = Math.min(t.viewW / t.imgW, t.viewH / t.imgH) * 0.95, t.panX = (t.viewW - t.imgW * t.scale) / 2, t.panY = (t.viewH - t.imgH * t.scale) / 2), t;
}
function Jl(t) {
  return t.scale = 1, t.panX = (t.viewW - t.imgW) / 2, t.panY = (t.viewH - t.imgH) / 2, t;
}
function aa(t, e, n, r) {
  const { x: i, y: s } = ai(t, e, n);
  return t.scale = Kl(t.scale * r), t.panX = e - i * t.scale, t.panY = n - s * t.scale, t;
}
function Zl(t, e, n) {
  return t.panX += e, t.panY += n, t;
}
var Ql = /* @__PURE__ */ Y('<canvas class="svelte-31w166"></canvas>');
const ec = {
  hash: "svelte-31w166",
  code: ":host {display:block;width:100%;height:100%;}canvas.svelte-31w166 {width:100%;height:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:grab;touch-action:none;image-rendering:pixelated;}canvas.svelte-31w166:active {cursor:grabbing;}"
};
function tc(t, e) {
  ae(e, !0), ue(t, ec);
  const n = e.$$host;
  let r;
  const i = sa();
  let s = null, a = null;
  function l() {
    if (!r) return;
    const w = r.getContext("2d");
    w.imageSmoothingEnabled = !1, w.clearRect(0, 0, r.width, r.height), s && (w.setTransform(i.scale, 0, 0, i.scale, i.panX, i.panY), w.drawImage(s, 0, 0), w.setTransform(1, 0, 0, 1, 0, 0));
  }
  function o() {
    if (!r) return;
    const w = r.getBoundingClientRect();
    r.width = Math.max(1, Math.round(w.width)), r.height = Math.max(1, Math.round(w.height)), i.viewW = r.width, i.viewH = r.height, l();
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
    const E = !i.imgW;
    s = w, i.imgW = w.naturalWidth || w.width, i.imgH = w.naturalHeight || w.height, a = document.createElement("canvas"), a.width = i.imgW, a.height = i.imgH, a.getContext("2d").drawImage(w, 0, 0), E && Dr(i), l();
  }
  function g(w) {
    if (!s) return;
    w.preventDefault();
    const E = r.getBoundingClientRect();
    aa(i, w.clientX - E.left, w.clientY - E.top, w.deltaY < 0 ? 1.15 : 1 / 1.15), l(), c("viewchange", { scale: i.scale });
  }
  let x = null, _ = !1;
  function h(w) {
    var E;
    s && (x = { x: w.clientX, y: w.clientY }, _ = !1, (E = r.setPointerCapture) == null || E.call(r, w.pointerId));
  }
  function b(w) {
    if (!x) return;
    const E = w.clientX - x.x, M = w.clientY - x.y;
    (E || M) && (_ = !0), Zl(i, E, M), x = { x: w.clientX, y: w.clientY }, l();
  }
  function p(w) {
    x && !_ && v(w), x = null;
  }
  function v(w) {
    if (!s || !a) return;
    const E = r.getBoundingClientRect(), M = ai(i, w.clientX - E.left, w.clientY - E.top), k = Math.floor(M.x), $ = Math.floor(M.y);
    let C = null;
    if (k >= 0 && $ >= 0 && k < i.imgW && $ < i.imgH) {
      const T = a.getContext("2d").getImageData(k, $, 1, 1).data;
      C = [T[0], T[1], T[2]];
    }
    c("pixelpick", { x: k, y: $, rgb: C });
  }
  ur(() => {
    n.setFrame = d, n.fit = () => {
      Dr(i), l(), c("viewchange", { scale: i.scale });
    }, n.oneToOne = () => {
      Jl(i), l(), c("viewchange", { scale: i.scale });
    }, o();
    const w = new ResizeObserver(o);
    return w.observe(r), () => w.disconnect();
  });
  var y = Ql();
  si(y, (w) => r = w, () => r), fr("wheel", y, g), q("pointerdown", y, h), q("pointermove", y, b), q("pointerup", y, p), V(t, y), oe();
}
Me(["pointerdown", "pointermove", "pointerup"]);
customElements.define("xi-image-viewer", fe(tc, {}, [], [], { mode: "open" }));
function nc() {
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
function rc() {
  let t = null, e = null, n = !1;
  const r = () => ({
    x: Math.round(Math.min(t.x, e.x)),
    y: Math.round(Math.min(t.y, e.y)),
    w: Math.round(Math.abs(t.x - e.x)),
    h: Math.round(Math.abs(t.y - e.y))
  });
  return {
    type: "rect",
    onDown(i) {
      t = { ...i }, e = { ...i }, n = !0;
    },
    onMove(i) {
      n && (e = { ...i });
    },
    onUp(i) {
      n && (e = { ...i }, n = !1);
    },
    onDbl() {
    },
    done() {
      return !!(t && e) && (r().w > 0 || r().h > 0);
    },
    result() {
      return t && e ? r() : null;
    },
    draw(i, s) {
      if (!t || !e) return;
      const a = s(t), l = s(e);
      i.strokeStyle = "#f59e0b", i.lineWidth = 1.5, i.strokeRect(Math.min(a.x, l.x), Math.min(a.y, l.y), Math.abs(l.x - a.x), Math.abs(l.y - a.y));
    }
  };
}
function ic() {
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
        n.strokeStyle = "#f59e0b", n.fillStyle = "#f59e0b", n.lineWidth = 1.5, n.beginPath(), t.forEach((i, s) => {
          const a = r({ x: i[0], y: i[1] });
          s ? n.lineTo(a.x, a.y) : n.moveTo(a.x, a.y);
        }), e && n.closePath(), n.stroke();
        for (const i of t) {
          const s = r({ x: i[0], y: i[1] });
          n.beginPath(), n.arc(s.x, s.y, 3, 0, Math.PI * 2), n.fill();
        }
      }
    }
  };
}
const Rr = { point: nc, rect: rc, polygon: ic };
function Mu(t, e) {
  Rr[t] = e;
}
function Ti(t) {
  return Rr[t] ? Rr[t]() : null;
}
var sc = /* @__PURE__ */ Y('<div class="xi-editor svelte-1vfhva5"><div class="bar svelte-1vfhva5"><span class="lbl"> </span> <span class="spacer svelte-1vfhva5"></span> <button class="cancel svelte-1vfhva5">Cancel</button> <button class="commit svelte-1vfhva5">Commit</button></div> <canvas class="svelte-1vfhva5"></canvas></div>');
const ac = {
  hash: "svelte-1vfhva5",
  code: ":host {display:block;width:100%;height:100%;}.xi-editor.svelte-1vfhva5 {display:flex;flex-direction:column;height:100%;}.bar.svelte-1vfhva5 {display:flex;align-items:center;gap:0.5rem;padding:0.35rem 0.5rem;font:13px system-ui, sans-serif;background:var(--xi-bar-bg, #1f2937);color:#e5e7eb;}.spacer.svelte-1vfhva5 {flex:1;}button.svelte-1vfhva5 {padding:0.2rem 0.7rem;border:0;border-radius:4px;cursor:pointer;font:inherit;}.commit.svelte-1vfhva5 {background:var(--xi-accent, #6366f1);color:#fff;}.cancel.svelte-1vfhva5 {background:#374151;color:#e5e7eb;}canvas.svelte-1vfhva5 {flex:1;width:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:crosshair;touch-action:none;image-rendering:pixelated;}"
};
function oc(t, e) {
  ae(e, !0), ue(t, ac);
  let n = A(e, "tool", 7, "rect"), r = A(e, "label", 7, "");
  const i = e.$$host;
  let s;
  const a = sa();
  let l = null, o = Ti(n());
  const c = (N) => Xl(a, N.x, N.y);
  function u() {
    if (!s) return;
    const N = s.getContext("2d");
    N && (N.imageSmoothingEnabled = !1, N.setTransform(1, 0, 0, 1, 0, 0), N.clearRect(0, 0, s.width, s.height), l && (N.setTransform(a.scale, 0, 0, a.scale, a.panX, a.panY), N.drawImage(l, 0, 0), N.setTransform(1, 0, 0, 1, 0, 0)), o && o.draw(N, c));
  }
  function d() {
    if (!s) return;
    const N = s.getBoundingClientRect();
    s.width = Math.max(1, Math.round(N.width)), s.height = Math.max(1, Math.round(N.height)), a.viewW = s.width, a.viewH = s.height, u();
  }
  function f(N) {
    return !!N && typeof N != "string" && !("dataUrl" in N) && (typeof HTMLImageElement < "u" && N instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && N instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && N instanceof OffscreenCanvas || typeof ImageBitmap < "u" && N instanceof ImageBitmap);
  }
  function g(N) {
    if (f(N)) {
      x(N);
      return;
    }
    const xe = new Image();
    xe.onload = () => x(xe), xe.src = typeof N == "string" ? N : N.dataUrl;
  }
  function x(N) {
    const xe = !a.imgW;
    l = N, a.imgW = N.naturalWidth || N.width, a.imgH = N.naturalHeight || N.height, xe && Dr(a), u();
  }
  function _(N) {
    o = Ti(N) || o, u();
  }
  const h = (N) => {
    const xe = s.getBoundingClientRect();
    return ai(a, N.clientX - xe.left, N.clientY - xe.top);
  };
  function b(N) {
    o && (o.onDown(h(N)), u());
  }
  function p(N) {
    o && N.buttons && (o.onMove(h(N)), u());
  }
  function v(N) {
    o && (o.onUp(h(N)), u());
  }
  function y(N) {
    o && (o.onDbl(h(N)), u());
  }
  function w(N) {
    if (!l) return;
    N.preventDefault();
    const xe = s.getBoundingClientRect();
    aa(a, N.clientX - xe.left, N.clientY - xe.top, N.deltaY < 0 ? 1.15 : 1 / 1.15), u();
  }
  function E() {
    !o || !o.done() || i.dispatchEvent(new CustomEvent("commit", {
      detail: { tool: o.type, result: o.result() },
      bubbles: !0,
      composed: !0
    }));
  }
  function M() {
    i.dispatchEvent(new CustomEvent("cancel", { detail: {}, bubbles: !0, composed: !0 }));
  }
  ur(() => {
    i.setFrame = g, i.setTool = _, i.getResult = () => o && o.done() ? o.result() : null, d();
    const N = new ResizeObserver(d);
    return N.observe(s), () => N.disconnect();
  });
  var k = {
    get tool() {
      return n();
    },
    set tool(N = "rect") {
      n(N), S();
    },
    get label() {
      return r();
    },
    set label(N = "") {
      r(N), S();
    }
  }, $ = sc(), C = P($), T = P(C), O = P(T, !0);
  D(T);
  var ee = U(T, 4), ze = U(ee, 2);
  D(C);
  var Fe = U(C, 2);
  return si(Fe, (N) => s = N, () => s), D($), W(() => ne(O, r() || n())), q("click", ee, M), q("click", ze, E), q("pointerdown", Fe, b), q("pointermove", Fe, p), q("pointerup", Fe, v), q("dblclick", Fe, y), fr("wheel", Fe, w), V(t, $), oe(k);
}
Me([
  "click",
  "pointerdown",
  "pointermove",
  "pointerup",
  "dblclick"
]);
customElements.define("xi-image-editor", fe(oc, { tool: {}, label: {} }, [], [], { mode: "open" }));
var lc = /* @__PURE__ */ Y('<span class="ico svelte-1v6o256" aria-hidden="true"> </span>'), cc = /* @__PURE__ */ Y("<button><!> <!></button>");
const uc = {
  hash: "svelte-1v6o256",
  code: ".xi-button.svelte-1v6o256 {display:inline-flex;align-items:center;gap:0.4em;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.35em 0.9em;border:1px solid transparent;border-radius:var(--xi-radius, 3px);background:var(--xi-btn-bg, #3b82f6);color:var(--xi-btn-fg, #fff);cursor:pointer;}.xi-button.svelte-1v6o256:hover {background:var(--xi-btn-hover-bg, #2f6fe0);}.xi-button.svelte-1v6o256:focus-visible {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:2px;}.xi-button.secondary.svelte-1v6o256 {background:var(--xi-btn-secondary-bg, #444);color:var(--xi-btn-secondary-fg, #fff);}.xi-button.secondary.svelte-1v6o256:hover {background:var(--xi-btn-secondary-hover-bg, #4f4f4f);}.xi-button.svelte-1v6o256:disabled {opacity:0.5;cursor:default;}.ico.svelte-1v6o256 {font-size:0.9em;line-height:1;}"
};
function fc(t, e) {
  ae(e, !0), ue(t, uc);
  let n = A(e, "secondary", 7, !1), r = A(e, "disabled", 7, !1), i = A(e, "icon", 7, "");
  const s = { add: "＋", play: "▶", "debug-stop": "■", stop: "■" }, a = /* @__PURE__ */ Tt(() => i() ? s[i()] ?? "" : "");
  var l = {
    get secondary() {
      return n();
    },
    set secondary(g = !1) {
      n(g), S();
    },
    get disabled() {
      return r();
    },
    set disabled(g = !1) {
      r(g), S();
    },
    get icon() {
      return i();
    },
    set icon(g = "") {
      i(g), S();
    }
  }, o = cc();
  let c;
  var u = P(o);
  {
    var d = (g) => {
      var x = lc(), _ = P(x, !0);
      D(x), W(() => ne(_, I(a))), V(g, x);
    };
    st(u, (g) => {
      I(a) && g(d);
    });
  }
  var f = U(u, 2);
  return Js(f, e, "default", {}), D(o), W(() => {
    c = ri(o, 1, "xi-button svelte-1v6o256", null, c, { secondary: n() }), o.disabled = r();
  }), V(t, o), oe(l);
}
customElements.define("xi-button", fe(
  fc,
  {
    secondary: { reflect: !0, type: "Boolean" },
    disabled: { reflect: !0, type: "Boolean" },
    icon: {}
  },
  ["default"],
  [],
  { mode: "open" }
));
var dc = /* @__PURE__ */ Y("<span><!></span>");
const hc = {
  hash: "svelte-e9efnj",
  code: ".xi-badge.svelte-e9efnj {display:inline-flex;align-items:center;font:var(--xi-font, 11px system-ui, sans-serif);font-size:0.85em;line-height:1;padding:0.2em 0.55em;border-radius:var(--xi-radius, 3px);background:var(--xi-badge-bg, #4d4d4d);color:var(--xi-badge-fg, #fff);white-space:nowrap;}.xi-badge.counter.svelte-e9efnj {border-radius:999px;padding:0.2em 0.6em;}"
};
function pc(t, e) {
  ae(e, !0), ue(t, hc);
  let n = A(e, "variant", 7, "");
  var r = {
    get variant() {
      return n();
    },
    set variant(l = "") {
      n(l), S();
    }
  }, i = dc();
  let s;
  var a = P(i);
  return Js(a, e, "default", {}), D(i), W(() => s = ri(i, 1, "xi-badge svelte-e9efnj", null, s, { counter: n() === "counter" })), V(t, i), oe(r);
}
customElements.define("xi-badge", fe(pc, { variant: { reflect: !0 } }, ["default"], [], { mode: "open" }));
var vc = /* @__PURE__ */ Y('<div class="xi-trace svelte-1m1z2sd"><span class="lbl"> </span> <canvas class="svelte-1m1z2sd"></canvas> <span class="val svelte-1m1z2sd"> </span></div>');
const mc = {
  hash: "svelte-1m1z2sd",
  code: ".xi-trace.svelte-1m1z2sd {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}canvas.svelte-1m1z2sd {width:120px;height:28px;display:block;}.val.svelte-1m1z2sd {min-width:3em;text-align:right;font-variant-numeric:tabular-nums;}"
};
function gc(t, e) {
  ae(e, !0), ue(t, mc);
  let n = A(e, "key", 7, ""), r = A(e, "label", 7, ""), i = A(e, "max", 7, 60);
  const s = e.$$host;
  let a, l = /* @__PURE__ */ qe(null), o = /* @__PURE__ */ qe(ht([]));
  function c() {
    if (!a) return;
    const v = a.getContext && a.getContext("2d");
    if (!v) return;
    const y = a.width = a.clientWidth || 120, w = a.height = a.clientHeight || 28;
    if (v.clearRect(0, 0, y, w), I(o).length < 2) return;
    const E = Math.min(...I(o)), M = Math.max(...I(o)), k = M - E || 1;
    v.beginPath(), I(o).forEach(($, C) => {
      const T = C / (I(o).length - 1) * (y - 2) + 1, O = w - 2 - ($ - E) / k * (w - 4);
      C ? v.lineTo(T, O) : v.moveTo(T, O);
    }), v.strokeStyle = getComputedStyle(s).getPropertyValue("--xi-accent") || "#3b82f6", v.lineWidth = 1.5, v.stroke();
  }
  function u(v) {
    const y = v && v[n()];
    y && (Ne(l, y.value, !0), typeof y.value == "number" && Number.isFinite(y.value) && (Ne(o, [...I(o), y.value].slice(-i()), !0), c()), s.dispatchEvent(new CustomEvent("sample", { detail: { value: y.value }, bubbles: !0, composed: !0 })));
  }
  ur(() => {
    s.update = u, Object.defineProperty(s, "latest", { get: () => I(l), configurable: !0 }), Object.defineProperty(s, "history", { get: () => I(o).slice(), configurable: !0 }), c();
  });
  const d = (v) => v == null ? "—" : typeof v == "number" ? Number.isInteger(v) ? v : v.toFixed(3) : String(v);
  var f = {
    get key() {
      return n();
    },
    set key(v = "") {
      n(v), S();
    },
    get label() {
      return r();
    },
    set label(v = "") {
      r(v), S();
    },
    get max() {
      return i();
    },
    set max(v = 60) {
      i(v), S();
    }
  }, g = vc(), x = P(g), _ = P(x, !0);
  D(x);
  var h = U(x, 2);
  si(h, (v) => a = v, () => a);
  var b = U(h, 2), p = P(b, !0);
  return D(b), D(g), W(
    (v) => {
      ne(_, r() || n()), ne(p, v);
    },
    [() => d(I(l))]
  ), V(t, g), oe(f);
}
customElements.define("xi-trace", fe(gc, { key: {}, label: {}, max: { type: "Number" } }, [], [], { mode: "open" }));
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
const bc = 8;
function xc(t) {
  if (!(t instanceof Uint8Array) || t.length < 8) throw new Error("blob too short");
  if (t[0] !== 88 || t[1] !== 66 || t[2] !== 68 || t[3] !== 49) throw new Error("bad blob magic");
  const e = (t[4] | t[5] << 8 | t[6] << 16 | t[7] << 24) >>> 0;
  if (8 + e > t.length) throw new Error("blob desc_len overrun");
  const n = 8 + e + 63 & -64;
  if (n > t.length) throw new Error("blob payload_off out of range");
  const r = t.subarray(8, 8 + e), i = new de(r, 0).read();
  if (!i || typeof i != "object") throw new Error("blob descriptor is not a map");
  return { t: i.t, desc: i, descBytes: r, payload: t.subarray(n) };
}
function _c(t) {
  const e = t && t.frame || {}, n = {}, r = [], i = [];
  for (const s in e) {
    const a = e[s];
    if (!Array.isArray(a) || a.length !== 2) continue;
    const l = a[0], o = a[1];
    if (l !== bc) {
      n[s] = o;
      continue;
    }
    if (o instanceof Uint8Array) {
      let c;
      try {
        c = xc(o);
      } catch (u) {
        console.warn("XEX1 bad blob", s, u);
        continue;
      }
      i.push({ key: s, t: c.t, descBytes: c.descBytes, payload: c.payload, desc: c.desc }), c.t === "xi/image" && c.desc && r.push({
        key: s,
        t: "xi/image",
        w: c.desc.w,
        h: c.desc.h,
        c: c.desc.c,
        dt: c.desc.dt,
        pixels: c.payload
      });
    } else if (o && typeof o == "object" && o.preview && typeof o.preview == "object") {
      const c = o.preview, u = { key: s, w: c.w, h: c.h, c: c.c };
      c.data instanceof Uint8Array && (u.preview = { w: c.w, h: c.h, c: c.c, enc: c.enc, q: c.q, data: c.data }), r.push(u), i.push({ key: s });
    } else
      n[s] = o;
  }
  return { v: 3, channel: t.channel, seq: t.seq, values: n, images: r, blobs: i, frame: e };
}
function yc(t) {
  if (!t || t.length < 5 || t[0] !== 88 || t[1] !== 69 || t[2] !== 88 || t[3] !== 49) return null;
  let e;
  try {
    e = new de(t, 4).read();
  } catch (n) {
    return console.warn("XEX1 decode failed", n), null;
  }
  return e && e.v === 3 ? _c(e) : e;
}
const oa = "xi.steps";
function wc(t) {
  if (typeof t == "string")
    try {
      const e = JSON.parse(t);
      return !e || e.v !== 1 || !Array.isArray(e.steps) ? void 0 : e;
    } catch {
      return;
    }
}
function Ec(t) {
  return wc(t && t.trace);
}
const kc = [88, 69, 88, 49];
function Cc(t, e = oa) {
  let n;
  if (t instanceof Uint8Array) n = t;
  else if (t instanceof ArrayBuffer) n = new Uint8Array(t);
  else if (t && ArrayBuffer.isView(t)) n = new Uint8Array(t.buffer, t.byteOffset, t.byteLength);
  else return;
  if (n.length < 8) return;
  for (let i = 0; i < 4; i++) if (n[i] !== kc[i]) return;
  if (!$c(n.subarray(0, 512), e)) return;
  let r;
  try {
    r = yc(n);
  } catch {
    return;
  }
  if (!(!r || r.channel !== e))
    return Ec(r.values);
}
function $c(t, e) {
  const n = e.length;
  e: for (let r = 0; r + n <= t.length; r++) {
    for (let i = 0; i < n; i++) if (t[r + i] !== e.charCodeAt(i)) continue e;
    return !0;
  }
  return !1;
}
const la = (t) => String(t || "").replace(/\\/g, "/").toLowerCase(), ca = (t) => {
  const e = String(t || "").replace(/\\/g, "/");
  return e.slice(e.lastIndexOf("/") + 1);
}, Tc = (t, e) => `${la(t)}:${e | 0}`;
function Nc(t) {
  const e = String(t || ""), n = e.lastIndexOf("/");
  return n <= 0 || n === e.length - 1 ? { group: "", name: e } : { group: e.slice(0, n), name: e.slice(n + 1) };
}
function Pr(t) {
  return t && t.x === 1 ? t.steps.find((e) => e.x === 1) : void 0;
}
class Sc {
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
    const n = la(e);
    return this.files.has(n) || this.files.set(n, this.files.size), this.files.get(n);
  }
  _site(e, n, r, i = !1) {
    const s = String(e ?? ""), a = r | 0, l = Tc(n, a);
    let o = this.paths.get(s);
    if (!o) {
      if (!i && !this.learn) return;
      o = { path: s, file: String(n || ""), line: a, fileIdx: this._fileIdx(n), seeded: i, sites: /* @__PURE__ */ new Set([l]) }, this.paths.set(s, o), this.version++;
      return;
    }
    if (!i && o.seeded || o.sites.has(l)) return;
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
    for (const i of e.steps) this._site(i.p, i.f, i.l);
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
    if (r) for (const i of r.steps) {
      const s = String(i.p ?? "");
      i.s === "ng" ? e.set(s, "ng") : e.has(s) || e.set(s, "ok"), r.x === 1 && i.x === 1 && n.add(s);
    }
    return [...this.paths.values()].sort((i, s) => i.fileIdx - s.fileIdx || i.line - s.line).map((i) => ({
      key: i.path,
      path: i.path,
      ...Nc(i.path),
      file: i.file,
      base: ca(i.file),
      line: i.line,
      sites: i.sites.size,
      status: e.get(i.path) || "none",
      threw: n.has(i.path)
    }));
  }
  /** Nodes grouped by path prefix, groups in order of their first node. */
  groups() {
    const e = [], n = /* @__PURE__ */ new Map();
    for (const r of this.nodes()) {
      let i = n.get(r.group);
      i || (i = { group: r.group, nodes: [] }, n.set(r.group, i), e.push(i)), i.nodes.push(r);
    }
    return e;
  }
}
let Ac = 0;
const ua = () => Math.random().toString(36).slice(2, 10), Ni = /* @__PURE__ */ new WeakMap(), Si = (t) => {
  const e = t && t.ws;
  if (!e) return "";
  let n = Ni.get(e);
  return n || (n = "web-" + ua(), Ni.set(e, n)), n;
}, Mc = `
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
  section.grp { border-left:2px solid #3a3a3a; padding-left:8px; }  /* ungrouped nodes sit outside any box */
  h4 { margin:0 0 5px; font-size:11px; font-weight:600; letter-spacing:.04em; color:#999; }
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
`, Ic = { ok: "✓", ng: "✕", none: "–" }, Oc = { ok: "ran ok", ng: "NG", none: "not run" };
class Lc extends HTMLElement {
  constructor() {
    super(), this._model = new Sc(), this._offs = [], this._client = null, this._owner = "xi-step-map#" + ++Ac + "-" + ua(), this._subscribedOn = null, this._conn = "none", this._stale = !1, this._note = "", this._builtVersion = -1, this._btns = /* @__PURE__ */ new Map(), this._raf = 0;
    const e = this.attachShadow({ mode: "open" });
    e.innerHTML = `<style>${Mc}</style><div class="wrap">
      <div class="bar"><span class="run"></span><span class="pill"></span><span class="note"></span></div>
      <div class="crash"></div><div class="body"></div></div>`, this._wrap = e.querySelector(".wrap"), this._runEl = e.querySelector(".run"), this._pill = e.querySelector(".pill"), this._noteEl = e.querySelector(".note"), this._crashEl = e.querySelector(".crash"), this._body = e.querySelector(".body"), this._body.addEventListener("click", (n) => {
      const r = n.target.closest && n.target.closest(".node"), i = r && this._nodeByKey(r.dataset.key);
      i && this.dispatchEvent(new CustomEvent(
        "xi-step-select",
        { detail: { path: i.path, file: i.file, line: i.line }, bubbles: !0, composed: !0 }
      ));
    });
  }
  get sink() {
    return this.getAttribute("sink") || "expose";
  }
  get channel() {
    return this.getAttribute("channel") || oa;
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
          session: Si(e)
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
      session: Si(e)
    })).catch(() => {
    }));
  }
  // ---- data ----------------------------------------------------------------
  /** A raw binary frame; returns true when it was an xi.steps trace. */
  feedFrame(e) {
    const n = Cc(e, this.channel);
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
    const e = this._model, n = e.shown, r = e.groups();
    this._builtVersion !== e.version && this._build(r);
    for (const c of r) for (const u of c.nodes) {
      const d = this._btns.get(u.key);
      if (!d) continue;
      d.className = `node ${u.status}` + (u.threw ? " threw" : ""), d.querySelector(".ic").textContent = Ic[u.status];
      const f = Oc[u.status] + (u.threw ? ", threw" : "");
      d.title = `${u.path} — ${f}
${u.file}:${u.line}`, d.setAttribute("aria-label", `${u.path}: ${f}`);
    }
    const i = n ? n.steps.filter((c) => c.s === "ng" && c.x !== 1).length : 0, s = Pr(n);
    this._runEl.textContent = n ? `Run ${n.run} · ${n.steps.length} step(s) ran · ` + (n.x === 1 ? s ? `threw in “${s.p}”` : "threw before any step" : i ? i + " NG" : "all ok") : "No run yet";
    const a = this._stale ? this._conn === "open" ? ["stale", "stale — waiting for a run"] : ["down", "disconnected — stale"] : this._conn === "closed" ? ["down", "disconnected"] : this._conn === "open" ? n ? ["live", "live"] : ["waiting", "waiting for a run"] : n ? ["live", "fed"] : ["waiting", this._client ? "connecting" : "no data source"];
    this._pill.className = `pill ${a[0]}`, this._pill.textContent = a[1], this._wrap.classList.toggle("stale", this._stale), this._noteEl.textContent = this._note + (n && n.trunc ? (this._note ? " · " : "") + "trace truncated (too many sites)" : "");
    const l = e.bannerCrash(), o = Pr(l);
    this._crashEl.classList.toggle("on", !!l), this._crashEl.textContent = l ? `Last crash: run ${l.run} threw` + (o ? ` in step “${o.p}” (${ca(o.f)}:${o.l})` : " before any step") + "." : "";
  }
  _build(e) {
    this._builtVersion = this._model.version, this._btns.clear();
    const n = this.ownerDocument || document;
    if (this._body.replaceChildren(), !e.length) {
      const r = n.createElement("div");
      r.className = "empty", r.innerHTML = `No steps yet. They appear with the first <code>${Ai(this.channel)}</code> trace from the
        <code>${Ai(this.sink)}</code> instance — the script needs <code>XI_STEP_RUN()</code> + <code>XI_STEP("…")</code> markers.`, this._body.appendChild(r);
      return;
    }
    for (const r of e) {
      const i = n.createElement("section");
      if (r.group) {
        i.className = "grp";
        const a = n.createElement("h4");
        a.textContent = r.group, i.appendChild(a);
      }
      const s = n.createElement("div");
      s.className = "grid";
      for (const a of r.nodes) {
        const l = n.createElement("button");
        l.type = "button", l.dataset.key = a.key, l.innerHTML = '<span class="ic"></span><span class="nm"></span><span class="loc"></span>', l.querySelector(".nm").textContent = a.name, l.querySelector(".loc").textContent = `${a.base}:${a.line}`, s.appendChild(l), this._btns.set(a.key, l);
      }
      i.appendChild(s), this._body.appendChild(i);
    }
  }
}
const Ai = (t) => String(t).replace(/[&<>"']/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[e]);
customElements.get("xi-step-map") || customElements.define("xi-step-map", Lc);
const Dc = 4003, Rc = /\d+\.\d+\.\d+/;
function Mi(t, e) {
  const n = t && typeof t.code == "number" ? t.code : null, r = t && t.reason || "";
  return e && e.busy ? { busy: !0, code: n, reason: "single-client-busy" } : n === Dc || /single-client-busy/i.test(r) ? { busy: !0, code: n, reason: r || "single-client-busy" } : { busy: !1, code: n, reason: r };
}
class Iu {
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
    const r = Math.max(1, Number(n.attempts) || 1), i = Math.max(0, Number(n.delayMs) || 0), s = n.busy !== !1;
    return (async () => {
      let a;
      for (let l = 1; l <= r; l++)
        try {
          return await this._connectOnce(e);
        } catch (o) {
          if (a = o, !(o && o.beforeOpen && (s || !o.busy)) || l >= r) throw o;
          i > 0 && await new Promise((u) => setTimeout(u, i));
        }
      throw a;
    })();
  }
  // One connection attempt — the original single-shot connect. `connect()` wraps
  // this with the optional retry loop; everything else calls it directly.
  _connectOnce(e = {}) {
    return new Promise((n, r) => {
      let i, s = !1;
      try {
        i = new this._WS(this.url);
      } catch (c) {
        this._emit("close", { busy: !1, code: null, reason: c && c.message || "connect failed" }), r(c);
        return;
      }
      i.binaryType = "arraybuffer", this.ws = i;
      let a = null;
      typeof i.on == "function" && i.on("unexpected-response", (c, u) => {
        const d = u && u.headers && u.headers["x-xi-reason"];
        a = {
          statusCode: u && u.statusCode,
          reason: d,
          busy: u && u.statusCode === 503 && d === "single-client-busy"
        };
        try {
          typeof i.terminate == "function" ? i.terminate() : i.close();
        } catch {
        }
      }), i.onmessage = (c) => this._onMessage(c);
      let l = !1;
      const o = (c) => {
        if (l) return;
        l = !0;
        const u = Mi(c, a);
        this._emit("close", u);
        const d = new Error(u.busy ? "single-client-busy: another client owns the backend" : "connection failed before open");
        d.busy = u.busy, d.reason = u.reason, d.code = u.code, d.beforeOpen = !0, r(d);
      };
      i.onerror = () => {
        for (const { reject: c } of this._pending.values()) c(new Error("socket error"));
        this._pending.clear(), s || o(null);
      }, i.onclose = (c) => {
        for (const { reject: u } of this._pending.values()) u(new Error("socket closed"));
        if (this._pending.clear(), !s) {
          o(c);
          return;
        }
        this._emit("close", Mi(c, a));
      }, i.onopen = async () => {
        s = !0, this._emit("open", { url: this.url });
        try {
          if (e.checkVersion) {
            const c = await this.cmd("version"), u = c && c.version, d = e.checkVersion === !0 ? Rc : e.checkVersion;
            if (!(typeof d == "function" ? d(c) : d instanceof RegExp ? d.test(u) : u === d)) {
              r(new Error(`backend version mismatch: got ${u}`)), i.close();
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
      const i = this._pending.get(r.id);
      i && (this._pending.delete(r.id), r.ok ? i.resolve(this._parseData(r.data)) : i.reject(new Error(r.error || "command failed")));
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
    return new Promise((i, s) => {
      this._pending.set(r, { resolve: i, reject: s });
      const a = { type: "cmd", id: r, name: e };
      n !== void 0 && (a.args = n);
      try {
        this.ws.send(JSON.stringify(a));
      } catch (l) {
        this._pending.delete(r), s(l);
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
    const i = { name: e, def: n };
    return r !== void 0 && (i.folder = r), this.cmd("prepare_instance", i);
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
    for (const { reject: i } of n) i(new Error(e));
  }
}
function Pc(t) {
  return t && typeof t == "object" && !Array.isArray(t) ? { ...t, type: "status" } : { type: "status", value: t };
}
function Bc(t) {
  return !!(t && t.type === "exchange" && t.cmd);
}
const Ii = "__xi_vscode_state__";
function Hc(t = {}) {
  const { client: e, instance: n, onSend: r } = t, i = t.win || globalThis;
  if (!e || typeof e.exchange != "function")
    throw new Error("createVsCodeApi: opts.client needs an exchange(instance, cmd) method");
  if (!n) throw new Error("createVsCodeApi: opts.instance (the panel's instance id) is required");
  return {
    // The panel's ONLY outbound channel. Non-exchange messages are ignored (the
    // real host bridge only forwards exchange; other verbs are host details).
    postMessage(s) {
      if (Bc(s)) {
        if (r)
          try {
            r(s.cmd);
          } catch {
          }
        Promise.resolve().then(() => e.exchange(n, s.cmd)).then((a) => i.postMessage(Pc(a), "*")).catch((a) => i.postMessage({ type: "status", error: String(a && a.message || a) }, "*"));
      }
    },
    getState() {
      try {
        const s = i.sessionStorage && i.sessionStorage.getItem(Ii);
        return s ? JSON.parse(s) : null;
      } catch {
        return null;
      }
    },
    setState(s) {
      try {
        i.sessionStorage && i.sessionStorage.setItem(Ii, JSON.stringify(s));
      } catch {
      }
      return s;
    }
  };
}
function Ou(t = {}) {
  const e = t.win || globalThis, n = Hc(t), r = e.acquireVsCodeApi;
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
const Oi = {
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
}, oi = /* @__PURE__ */ new Map();
function zc(t, e) {
  oi.set(t, e);
}
function Lu(t) {
  oi.delete(t);
}
function Fc(t, e, { label: n, min: r, max: i, step: s }, a) {
  const l = t.createElement(e);
  n && l.setAttribute("label", n);
  for (const [o, c] of [["min", r], ["max", i], ["step", s]])
    c != null && l.setAttribute(o, String(c));
  return l.addEventListener("change", (o) => a(o.detail.value, l)), l;
}
async function Du(t, e) {
  const { client: n, instance: r, widgets: i } = e, s = t.ownerDocument || globalThis.document, a = await n.getInstanceDef(r) || {}, l = a.$schema;
  if (!l) return null;
  const o = {};
  for (const [p, v] of Object.entries(a))
    p !== "$schema" && p !== "$v" && p !== "$rev" && (o[p] = v);
  const c = [], u = [], d = async (p, v) => {
    o[p] = v;
    try {
      await n.setInstanceDef(r, { ...o });
    } catch {
    }
    t.dispatchEvent(new CustomEvent("xi-change", { detail: { key: p, value: v }, bubbles: !0 }));
  }, f = (p, v) => {
    v.span && (p.style.gridColumn = `span ${v.span}`), v.rows && (p.style.gridRow = `span ${v.rows}`);
  }, g = (p, v) => {
    if (p) {
      if (p.type === "control") return b(p, v);
      if (p.type === "tabs" || p.children && p.children.some((y) => y.type === "tab"))
        return x(p, v);
      if (p.type === "grid") return _(p, v);
      if (p.type === "section") return h(p, v);
      for (const y of p.children || []) g(y, v);
    }
  }, x = (p, v) => {
    const y = (p.children || []).filter((k) => k.type === "tab"), w = s.createElement("div");
    w.className = "xi-tabs";
    const E = s.createElement("div");
    E.className = "xi-tabbar";
    const M = [];
    y.forEach((k, $) => {
      const C = s.createElement("button");
      C.className = "xi-tab", C.type = "button", C.textContent = k.title || `Tab ${$ + 1}`;
      const T = s.createElement("div");
      T.className = "xi-tabpanel", T.style.display = $ === 0 ? "" : "none", $ === 0 && C.classList.add("active"), C.addEventListener("click", () => {
        M.forEach((O, ee) => {
          O.panel.style.display = ee === $ ? "" : "none", O.btn.classList.toggle("active", ee === $);
        });
      });
      for (const O of k.children || []) g(O, T);
      E.appendChild(C), w.appendChild(T), M.push({ btn: C, panel: T });
    }), w.insertBefore(E, w.firstChild), v.appendChild(w);
  }, _ = (p, v) => {
    const y = s.createElement("div");
    y.className = "xi-grid", y.style.display = "grid", y.style.gridTemplateColumns = `repeat(${p.columns || 12}, 1fr)`;
    for (const w of p.children || []) g(w, y);
    v.appendChild(y);
  }, h = (p, v) => {
    const y = s.createElement("section");
    if (y.className = "xi-section", p.collapsed && (y.dataset.collapsed = "1"), p.title) {
      const E = s.createElement("h3");
      E.className = "xi-section-title", E.textContent = p.title, y.appendChild(E);
    }
    const w = s.createElement("div");
    w.className = "xi-section-body";
    for (const E of p.children || []) g(E, w);
    y.appendChild(w), f(y, p), v.appendChild(y);
  }, b = (p, v) => {
    const y = p.widget, w = i && y in i ? i[y] : oi.get(y);
    if (typeof w == "function") {
      const C = w(p, { doc: s, client: n, instance: r, state: o, pushDef: d }), T = C && C.el ? C : { el: C };
      if (!T.el) return;
      f(T.el, p), v.appendChild(T.el), T.update && c.push({ update: T.update }), T.destroy && u.push(T.destroy);
      return;
    }
    const E = typeof w == "string";
    if (!E && (y === "title" || y === "label")) {
      const C = s.createElement(y === "title" ? "h4" : "p");
      C.className = y === "title" ? "xi-title" : "xi-label", C.textContent = p.label || "", f(C, p), v.appendChild(C);
      return;
    }
    if (!E && y === "divider") {
      const C = s.createElement("hr");
      C.className = "xi-divider", v.appendChild(C);
      return;
    }
    if (!E && y === "readout") {
      const C = s.createElement("div");
      C.className = "xi-readout";
      const T = s.createElement("div");
      T.className = "xi-readout-k", T.textContent = p.label || p.key || "";
      const O = s.createElement("div");
      O.className = "xi-readout-v", O.textContent = String(o[p.key] ?? ""), C.appendChild(T), C.appendChild(O), f(C, p), p.key && c.push({ el: O, key: p.key, readout: !0 }), v.appendChild(C);
      return;
    }
    if (!E && y === "view") {
      const C = s.createElement("div");
      C.className = "xi-view", p.channel && (C.dataset.channel = p.channel), p.label && C.setAttribute("label", p.label), f(C, p), v.appendChild(C);
      return;
    }
    if (!E && y === "button") {
      const C = s.createElement("button");
      C.className = "xi-button", C.type = "button", C.textContent = p.label || p.command || "", C.addEventListener("click", () => {
        n.exchangeInstance && n.exchangeInstance(r, { command: p.command });
      }), f(C, p), v.appendChild(C);
      return;
    }
    if (!E && y === "range") {
      const C = s.createElement("xi-range");
      p.label && C.setAttribute("label", p.label);
      for (const [O, ee] of [["min", p.min], ["max", p.max], ["step", p.step]])
        ee != null && C.setAttribute(O, String(ee));
      p.sem && C.setAttribute("data-sem", p.sem), C.addEventListener("change", (O) => {
        const { low: ee, high: ze } = O.detail || {};
        p.key && ee != null && (o[p.key] = ee), p.key2 && ze != null && (o[p.key2] = ze), d(p.key, o[p.key]);
      });
      const T = s.createElement("div");
      T.className = "xi-control", T.appendChild(C), f(T, p), v.appendChild(T), p.key in o && (C.low = o[p.key]), p.key2 in o && (C.high = o[p.key2]), c.push({ el: C, key: p.key, key2: p.key2, range: !0 });
      return;
    }
    if (!E && !(y in Oi)) {
      const C = s.createElement("div");
      C.className = "xi-missing", C.style.cssText = "border:1px dashed #d97706;border-radius:6px;padding:8px 10px;font-size:12px;opacity:.85", C.textContent = `⚠ no component for widget "${y}"` + (p.key ? ` (key: ${p.key})` : "") + ` — wire it with registerWidget("${y}", …)`, f(C, p), v.appendChild(C);
      return;
    }
    const M = E ? w : Oi[y], k = Fc(s, M, {
      label: p.label,
      min: p.min,
      max: p.max,
      step: p.step
    }, (C) => d(p.key, C));
    p.sem && k.setAttribute("data-sem", p.sem), M !== `xi-${y}` && k.setAttribute("data-widget", y), y === "numpad" && k.setAttribute("numpad", "");
    const $ = s.createElement("div");
    $.className = "xi-control", $.appendChild(k), f($, p), v.appendChild($), p.options != null && (k.options = p.options), p.key in o && (k.value = o[p.key]), c.push({ el: k, key: p.key });
  };
  return t.innerHTML = "", g(l, t), {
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
const jc = {
  slider: "xi-slider",
  number: "xi-number",
  toggle: "xi-toggle",
  radio: "xi-radio",
  dropdown: "xi-dropdown",
  text: "xi-text"
};
function fa(t, e, n) {
  const r = jc[e.type] || "xi-number", i = t.createElement(r);
  e.label && i.setAttribute("label", e.label);
  for (const s of ["min", "max", "step"]) e[s] != null && i.setAttribute(s, String(e[s]));
  return i.addEventListener("change", (s) => n(s.detail.value, i)), i;
}
function qc(t, { section: e = "Config", tag: n = "control" } = {}) {
  const r = [];
  for (const [i, s] of Object.entries(t || {})) {
    let a = "number";
    if (typeof s == "boolean") a = "toggle";
    else if (typeof s == "string") a = "text";
    else if (typeof s == "number") a = "number";
    else continue;
    r.push({ type: a, key: i, label: i });
  }
  return r.length ? [{ section: e, tag: n, controls: r }] : [];
}
async function Ru(t, e) {
  const { client: n, instance: r, sectionFilter: i } = e, s = t.ownerDocument || globalThis.document, a = await n.getInstanceDef(r) || {}, l = { ...a }, o = e.descriptor && e.descriptor.length ? e.descriptor : qc(a), c = [];
  t.innerHTML = "";
  for (const u of o) {
    if (i && !i(u)) continue;
    const d = s.createElement("section");
    if (d.className = "xi-section", d.dataset.tag = u.tag || "control", u.section) {
      const f = s.createElement("h3");
      f.className = "xi-section-title", f.textContent = u.section, d.appendChild(f);
    }
    for (const f of u.controls || []) {
      const g = fa(s, f, async (_) => {
        l[f.key] = _;
        try {
          await n.setInstanceDef(r, { ...l });
        } catch {
        }
        t.dispatchEvent(new CustomEvent("xi-change", { detail: { key: f.key, value: _ }, bubbles: !0 }));
      }), x = s.createElement("div");
      x.className = "xi-control", x.appendChild(g), d.appendChild(x), f.options != null && (g.options = f.options), f.key in l && (g.value = l[f.key]), c.push({ el: g, key: f.key });
    }
    t.appendChild(d);
  }
  return {
    // Re-read the def from the backend and push values back into the controls.
    async refresh() {
      const u = await n.getInstanceDef(r) || {};
      Object.assign(l, u);
      for (const { el: d, key: f } of c) f in l && (d.value = l[f]);
    },
    destroy() {
      t.innerHTML = "";
    }
  };
}
function Uc(t = []) {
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
function Pu(t, e) {
  const { client: n, params: r, section: i = "Parameters", values: s = {} } = e, a = t.ownerDocument || globalThis.document, l = Uc(r), o = { ...s };
  for (const d of l) !(d.key in o) && d.default !== void 0 && (o[d.key] = d.default);
  const c = [];
  t.innerHTML = "";
  const u = a.createElement("section");
  if (u.className = "xi-section", u.dataset.tag = "param", i) {
    const d = a.createElement("h3");
    d.className = "xi-section-title", d.textContent = i, u.appendChild(d);
  }
  for (const d of l) {
    const f = fa(a, d, async (x) => {
      o[d.key] = x;
      try {
        await n.setParam(d.key, x);
      } catch {
      }
      t.dispatchEvent(new CustomEvent("xi-param", { detail: { name: d.key, value: x }, bubbles: !0 }));
    }), g = a.createElement("div");
    g.className = "xi-control", g.appendChild(f), u.appendChild(g), d.options != null && (f.options = d.options), d.key in o && (f.value = o[d.key]), c.push({ el: f, key: d.key });
  }
  return t.appendChild(u), {
    setValues(d) {
      Object.assign(o, d);
      for (const { el: f, key: g } of c) g in o && (f.value = o[g]);
    },
    values() {
      return { ...o };
    },
    destroy() {
      t.innerHTML = "";
    }
  };
}
const Li = -(2n ** 63n), Di = 2n ** 63n - 1n, Ri = 2n ** 64n - 1n, Wc = 64, Vc = 2146959360, Xc = 0;
class Yc {
  constructor(e, n) {
    this.code = e, this.data = n;
  }
}
class da extends Error {
  constructor(e) {
    super(e), this.name = new.target.name;
  }
}
class ha extends da {
}
class Gc extends ha {
}
class pt extends da {
}
class dn extends pt {
}
class Kc extends pt {
}
class Pi extends pt {
}
class Bi extends pt {
}
class Jc extends pt {
}
new TextEncoder();
function Hi(t, e) {
  const n = Number(t >> 32n & 0xffffffffn), r = Number(t & 0xffffffffn);
  e.u32(n), e.u32(r);
}
function zi(t, e) {
  if (e.u8(203), Number.isNaN(t)) {
    e.u32(Vc), e.u32(Xc);
    return;
  }
  const n = new DataView(new ArrayBuffer(8));
  n.setFloat64(0, t, !1), e.bytes(new Uint8Array(n.buffer));
}
function Zc(t, { maxDepth: e = Wc, allowExt: n = [] } = {}) {
  const r = new eu(t, e, new Set(n)), i = r.readValue(0);
  if (r.off !== r.b.length)
    throw new Kc(`${r.b.length - r.off} trailing byte(s) after the top-level value`);
  return i;
}
const Qc = new TextDecoder("utf-8", { fatal: !1 });
class eu {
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
    for (let i = 0; i < e; i++) r = r << 8n | BigInt(this.b[n + i]);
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
    if (e > this.maxDepth) throw new Pi(`nesting exceeded maxDepth=${this.maxDepth}`);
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
    return Qc.decode(this.b.subarray(n, n + e));
  }
  _readBin(e) {
    const n = this._need(e);
    return this.b.slice(n, n + e);
  }
  _readExt(e) {
    const n = Number(this._int(1)), r = this._need(e);
    if (!this.allowExt.has(n)) throw new Jc(`ext type ${n} rejected (not in allowExt)`);
    return new Yc(n, this.b.slice(r, r + e));
  }
  _readArray(e, n) {
    if (e > this._remaining())
      throw new dn(`array claims ${e} element(s) but only ${this._remaining()} byte(s) remain`);
    const r = new Array(e);
    for (let i = 0; i < e; i++) r[i] = this.readValue(n + 1);
    return r;
  }
  _readMap(e, n) {
    if (e > Math.floor(this._remaining() / 2))
      throw new dn(`map claims ${e} pair(s) but only ${this._remaining()} byte(s) remain`);
    const r = {};
    for (let i = 0; i < e; i++) {
      const s = this.readValue(n + 1);
      if (typeof s != "string") throw new Bi(`canonical map keys must be string, got ${typeof s}`);
      r[s] = this.readValue(n + 1);
    }
    return r;
  }
  // ---- transcode: read one value, re-emit canonically, preserving type ----
  transcodeValue(e, n) {
    if (e > this.maxDepth) throw new Pi(`nesting exceeded maxDepth=${this.maxDepth}`);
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
        const i = this._need(4);
        zi(this.dv.getFloat32(i, !1), n);
        return;
      }
      case 203: {
        const i = this._need(8);
        zi(this.dv.getFloat64(i, !1), n);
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
    throw new ha("the default canonical writer cannot emit ext types");
  }
  _strBytes(e) {
    const n = this._need(e);
    return this.b.slice(n, n + e);
  }
  _transArray(e, n, r) {
    if (e > this._remaining())
      throw new dn(`array claims ${e} element(s) but only ${this._remaining()} byte(s) remain`);
    r.u8(221), r.u32(e);
    for (let i = 0; i < e; i++) this.transcodeValue(n + 1, r);
  }
  _transMap(e, n, r) {
    if (e > Math.floor(this._remaining() / 2))
      throw new dn(`map claims ${e} pair(s) but only ${this._remaining()} byte(s) remain`);
    r.u8(223), r.u32(e);
    for (let i = 0; i < e; i++) {
      const s = this._u8();
      let a;
      if (s >= 160 && s <= 191) a = this._strBytes(s & 31);
      else if (s === 217) a = this._strBytes(Number(this._uint(1)));
      else if (s === 218) a = this._strBytes(Number(this._uint(2)));
      else if (s === 219) a = this._strBytes(Number(this._uint(4)));
      else throw new Bi(`canonical map keys must be string (marker 0x${s.toString(16)})`);
      hn(a, r), this.transcodeValue(n + 1, r);
    }
  }
}
function Ke(t, e) {
  if (t >= Li && t <= Di) {
    e.u8(211);
    const n = t < 0n ? (1n << 64n) + t : t;
    Hi(n, e);
  } else if (t > Di && t <= Ri)
    e.u8(207), Hi(t, e);
  else
    throw new Gc(`integer ${t} is outside the canonical range [${Li}, ${Ri}]`);
}
function hn(t, e) {
  e.u8(219), e.u32(t.length), e.bytes(t);
}
function gr(t, e) {
  e.u8(198), e.u32(t.length), e.bytes(t);
}
const tu = {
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
function pa(t, e, n) {
  const r = tu[e];
  if (!r) throw new Error(`readScalars: unsupported dt "${e}"`);
  const i = Ln(t);
  if (i.byteLength < n * r.size) throw new Error("readScalars: payload shorter than count*elem_size");
  const s = new Float64Array(n);
  for (let a = 0; a < n; a++) s[a] = r.read(i, a * r.size);
  return s;
}
function va(t, e) {
  let n, r;
  if (e && e.length === 2)
    n = e[0], r = e[1];
  else {
    n = 1 / 0, r = -1 / 0;
    for (const a of t)
      a < n && (n = a), a > r && (r = a);
    isFinite(n) || (n = 0, r = 0);
  }
  const i = r - n, s = new Float64Array(t.length);
  for (let a = 0; a < t.length; a++)
    s[a] = i > 0 ? Math.min(1, Math.max(0, (t[a] - n) / i)) : 0;
  return { min: n, max: r, norm: s };
}
function br(t, e, n) {
  return t + (e - t) * n;
}
function Fi(t, e) {
  const n = Math.min(1, Math.max(0, e)) * (t.length - 1), r = Math.floor(n), i = n - r, s = t[r], a = t[Math.min(t.length - 1, r + 1)];
  return [Math.round(br(s[0], a[0], i)), Math.round(br(s[1], a[1], i)), Math.round(br(s[2], a[2], i))];
}
const nu = [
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
], ru = [[0, 0, 131], [0, 60, 170], [5, 255, 255], [255, 255, 0], [250, 0, 0], [128, 0, 0]], ji = {
  gray: (t) => {
    const e = Math.round(Math.min(1, Math.max(0, t)) * 255);
    return [e, e, e];
  },
  viridis: (t) => Fi(nu, t),
  jet: (t) => Fi(ru, t)
};
function iu(t, e, n, r) {
  const i = Ln(t);
  if (i.byteLength < e * n * r) throw new Error("imageRGBA: payload shorter than w*h*c");
  const s = new Uint8ClampedArray(e * n * 4);
  for (let a = 0; a < e * n; a++) {
    const l = a * r, o = a * 4;
    if (r === 1) {
      const c = i.getUint8(l);
      s[o] = s[o + 1] = s[o + 2] = c, s[o + 3] = 255;
    } else if (r === 2) {
      const c = i.getUint8(l);
      s[o] = s[o + 1] = s[o + 2] = c, s[o + 3] = i.getUint8(l + 1);
    } else
      s[o] = i.getUint8(l), s[o + 1] = i.getUint8(l + 1), s[o + 2] = i.getUint8(l + 2), s[o + 3] = r >= 4 ? i.getUint8(l + 3) : 255;
  }
  return s;
}
function su(t, e, n, r, { range: i, colormap: s = "viridis" } = {}) {
  const a = pa(t, r, e * n), { norm: l, min: o, max: c } = va(a, i), u = ji[s] || ji.viridis, d = new Uint8ClampedArray(e * n * 4);
  for (let f = 0; f < e * n; f++) {
    const [g, x, _] = u(l[f]), h = f * 4;
    d[h] = g, d[h + 1] = x, d[h + 2] = _, d[h + 3] = 255;
  }
  return { rgba: d, min: o, max: c };
}
function au(t, { width: e, height: n, range: r, pad: i = 2 } = {}) {
  const s = t.length, { norm: a } = va(t, r), l = Math.max(1, e - 2 * i), o = Math.max(1, n - 2 * i), c = new Array(s);
  for (let u = 0; u < s; u++) {
    const d = i + (s === 1 ? l / 2 : u / (s - 1) * l), f = i + (1 - a[u]) * o;
    c[u] = [d, f];
  }
  return c;
}
function ou(t) {
  const e = t.w | 0, n = t.h | 0;
  return t.n ? t.n | 0 : n === 1 ? e : e === 1 ? n : Math.max(e, n);
}
function lu(t, { w: e = 1, h: n = 1, vw: r = e, vh: i = n } = {}) {
  const s = r / e, a = i / n, l = (c, u) => [c * s, u * a], o = [];
  for (const c of t || []) {
    const u = c.color || "#39f";
    if (c.type === "point") {
      const [d, f] = l(c.x, c.y);
      o.push({ type: "point", x: d, y: f, r: c.r || 3, color: u });
    } else if (c.type === "box") {
      const [d, f] = l(c.x, c.y);
      o.push({ type: "box", x: d, y: f, w: c.w * s, h: c.h * a, color: u });
    } else c.type === "polyline" && o.push({ type: "polyline", points: (c.points || []).map(([d, f]) => l(d, f)), closed: !!c.closed, color: u });
  }
  return o;
}
function cu(t) {
  const e = t && typeof t == "object" && !Array.isArray(t) ? t : t instanceof Map ? Object.fromEntries(t) : { value: t }, n = (r) => r === null || typeof r != "object" ? String(r) : JSON.stringify(r);
  return Object.entries(e).map(([r, i]) => [r, n(i)]);
}
function uu(t, e = 16) {
  const n = Ln(t), r = Math.min(e, n.byteLength), i = [];
  for (let s = 0; s < r; s++) i.push(n.getUint8(s).toString(16).padStart(2, "0"));
  return i.join(" ") + (n.byteLength > r ? " …" : "");
}
function fu(t, e) {
  const n = e ? Ln(e).byteLength : 0;
  return { type: t && t.t || "unknown", size: n, preview: e ? uu(e) : "" };
}
function du(t = {}) {
  if (t.render && ma[t.render]) return t.render;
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
  const i = (t.ownerDocument || globalThis.document).createElement("canvas");
  return i.width = e, i.height = n, t.innerHTML = "", t.appendChild(i), i;
}
function qi(t, e, n, r) {
  const i = t.getContext && t.getContext("2d");
  if (!i || !i.putImageData) return !1;
  const s = t.ownerDocument || globalThis.document, a = i.createImageData ? i.createImageData(n, r) : new s.defaultView.ImageData(n, r);
  return a.data.set(e), i.putImageData(a, 0, 0), !0;
}
const ma = {
  image(t, { desc: e, payload: n }) {
    const { w: r, h: i, c: s = 1 } = e, a = iu(n, r, i, s);
    return qi(Hn(t, r, i), a, r, i), { kind: "image", w: r, h: i, c: s };
  },
  heatmap(t, { desc: e, payload: n }) {
    const { w: r, h: i, dt: s = "f32" } = e, { rgba: a, min: l, max: o } = su(n, r, i, s, { range: e.range, colormap: e.colormap });
    return qi(Hn(t, r, i), a, r, i), { kind: "heatmap", w: r, h: i, min: l, max: o, colormap: e.colormap || "viridis" };
  },
  profile(t, { desc: e, payload: n }) {
    const r = ou(e), i = pa(n, e.dt || "f32", r), s = e.width || 240, a = e.height || 80, l = au(i, { width: s, height: a, range: e.range }), o = Hn(t, s, a), c = o.getContext && o.getContext("2d");
    return c && c.beginPath && (c.strokeStyle = e.color || "#39f", c.beginPath(), l.forEach(([u, d], f) => f ? c.lineTo(u, d) : c.moveTo(u, d)), c.stroke()), { kind: "profile", n: r, points: l };
  },
  overlay(t, { desc: e, refs: n = {} }) {
    const { w: r = 1, h: i = 1 } = e, s = e.width || r, a = e.height || i, l = lu(e.shapes, { w: r, h: i, vw: s, vh: a }), o = Hn(t, s, a), c = o.getContext && o.getContext("2d");
    if (c && c.beginPath) {
      const u = e.image && n[e.image];
      u && c.drawImage && c.drawImage(u, 0, 0, s, a);
      for (const d of l)
        c.strokeStyle = d.color, c.fillStyle = d.color, c.beginPath(), d.type === "point" ? (c.arc(d.x, d.y, d.r, 0, Math.PI * 2), c.fill()) : d.type === "box" ? c.strokeRect(d.x, d.y, d.w, d.h) : d.type === "polyline" && (d.points.forEach(([f, g], x) => x ? c.lineTo(f, g) : c.moveTo(f, g)), d.closed && c.closePath(), c.stroke());
    }
    return { kind: "overlay", ops: l };
  },
  table(t, { desc: e, payload: n }) {
    let r = e.value;
    if (n)
      try {
        r = Zc(n instanceof Uint8Array ? n : new Uint8Array(Ln(n).buffer));
      } catch {
      }
    const i = cu(r ?? e), s = t.ownerDocument || globalThis.document;
    t.innerHTML = "";
    const a = s.createElement("table");
    a.className = "xi-render-table";
    for (const [l, o] of i) {
      const c = s.createElement("tr"), u = s.createElement("th");
      u.textContent = l;
      const d = s.createElement("td");
      d.textContent = o, c.appendChild(u), c.appendChild(d), a.appendChild(c);
    }
    return t.appendChild(a), { kind: "table", rows: i };
  },
  hex(t, { desc: e, payload: n }) {
    const r = fu(e, n), i = t.ownerDocument || globalThis.document;
    t.innerHTML = "";
    const s = i.createElement("div");
    s.className = "xi-render-hex";
    const a = i.createElement("div");
    a.className = "xi-hex-type", a.textContent = r.type;
    const l = i.createElement("div");
    l.className = "xi-hex-size", l.textContent = `${r.size} bytes`;
    const o = i.createElement("code");
    return o.className = "xi-hex-preview", o.textContent = r.preview, s.appendChild(a), s.appendChild(l), s.appendChild(o), t.appendChild(s), { kind: "hex", ...r };
  }
};
function Bu(t, e) {
  const n = du(e.desc || {});
  return ma[n](t, e);
}
async function Hu(t, e) {
  const { client: n, instance: r, pluginlets: i = [], registry: s, onMissing: a } = e, l = t.ownerDocument || globalThis.document, o = s || await hu(), c = [];
  for (const u of i) {
    const d = o[u];
    if (typeof d != "function") {
      (a || ((x) => console.warn(`[pluginlet] no UI registered for "${x}"`)))(u);
      continue;
    }
    const f = l.createElement("div");
    f.className = "xi-plet", f.dataset.pluginlet = u, t.appendChild(f);
    const g = await d(f, { client: n, instance: r });
    g ? c.push({ name: u, panel: g }) : f.remove();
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
let pn = null;
async function hu() {
  if (pn) return pn;
  try {
    ({ PLUGINLET_UI: pn } = await import("./_virtual_xi-pluginlet-registry-D1QaCHN5.js"));
  } catch {
    pn = {};
  }
  return pn;
}
function pu(t, e) {
  return { type: "viewport", channel: t, x: e.x | 0, y: e.y | 0, w: e.w | 0, h: e.h | 0 };
}
function zu(t, e, n, r = {}) {
  const i = r.viewportThrottleMs ?? 100, s = document.createElement("canvas");
  s.style.width = "100%", s.style.height = "100%", s.style.display = "block", t.appendChild(s);
  const a = s.getContext("2d");
  let l = 0, o = 0, c = { x: 0, y: 0, w: 0, h: 0 }, u = 0, d = null;
  const f = () => {
    d = null, !(c.w <= 0 || c.h <= 0) && (u = Ui(), n.send(pu(e, c)));
  }, g = () => {
    if (d !== null) return;
    const E = Math.max(0, i - (Ui() - u));
    d = window.setTimeout(f, E);
  }, x = (E) => {
    const M = new Blob([E], { type: "image/jpeg" }), k = URL.createObjectURL(M), $ = new Image();
    $.onload = () => {
      l === 0 && (l = $.naturalWidth, o = $.naturalHeight, c.w === 0 && (c = { x: 0, y: 0, w: l, h: o })), s.width = $.naturalWidth, s.height = $.naturalHeight, a.drawImage($, 0, 0), URL.revokeObjectURL(k);
    }, $.src = k;
  }, _ = (E, M, k) => {
    if (l === 0) return;
    const $ = Vt(c.w * k, 16, l), C = Vt(c.h * k, 16, o), T = E / s.clientWidth, O = M / s.clientHeight;
    c = {
      x: Vt(c.x + (c.w - $) * T, 0, l - $),
      y: Vt(c.y + (c.h - C) * O, 0, o - C),
      w: $,
      h: C
    }, g();
  }, h = (E) => {
    E.preventDefault(), _(E.offsetX, E.offsetY, E.deltaY > 0 ? 1.1 : 1 / 1.1);
  };
  let b = null;
  const p = (E) => b = { x: E.clientX, y: E.clientY }, v = () => b = null, y = (E) => {
    if (!b || l === 0) return;
    const M = (E.clientX - b.x) / s.clientWidth * c.w, k = (E.clientY - b.y) / s.clientHeight * c.h;
    c = {
      ...c,
      x: Vt(c.x - M, 0, l - c.w),
      y: Vt(c.y - k, 0, o - c.h)
    }, b = { x: E.clientX, y: E.clientY }, g();
  };
  s.addEventListener("wheel", h, { passive: !1 }), s.addEventListener("mousedown", p), window.addEventListener("mouseup", v), window.addEventListener("mousemove", y);
  const w = n.onFrame(e, x);
  return () => {
    d !== null && window.clearTimeout(d), s.removeEventListener("wheel", h), s.removeEventListener("mousedown", p), window.removeEventListener("mouseup", v), window.removeEventListener("mousemove", y), w(), t.removeChild(s);
  };
}
function Vt(t, e, n) {
  return t < e ? e : t > n ? n : t;
}
function Ui() {
  return typeof performance < "u" ? performance.now() : Date.now();
}
var vu = /* @__PURE__ */ Y('<div class="stage svelte-1i8due5"><div class="box svelte-1i8due5"><span class="tag svelte-1i8due5"> </span></div></div>');
const mu = {
  hash: "svelte-1i8due5",
  code: `.stage.svelte-1i8due5 {position:relative;width:100%;aspect-ratio:16 / 9;background:linear-gradient(45deg, var(--xi-border, #2b3444) 1px, transparent 1px) 0 0 / 24px 24px,\r
      var(--xi-bg, #05070c);border:1px solid var(--xi-border, #2b3444);border-radius:6px;overflow:hidden;}.box.svelte-1i8due5 {position:absolute;border:2px solid var(--xi-accent, #3b82f6);background:color-mix(in srgb, var(--xi-accent, #3b82f6) 15%, transparent);border-radius:2px;}.tag.svelte-1i8due5 {position:absolute;right:2px;bottom:2px;font-size:10px;color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}`
};
function ga(t, e) {
  ae(e, !0), ue(t, mu);
  let n = A(e, "roi", 7), r = A(e, "img", 23, () => ({ w: 320, h: 180 }));
  const i = (u, d) => Math.max(0, Math.min(100, 100 * u / d));
  var s = {
    get roi() {
      return n();
    },
    set roi(u) {
      n(u), S();
    },
    get img() {
      return r();
    },
    set img(u = { w: 320, h: 180 }) {
      r(u), S();
    }
  }, a = vu(), l = P(a), o = P(l), c = P(o);
  return D(o), D(l), D(a), W(
    (u, d, f, g) => {
      Zs(l, `left:${u ?? ""}%; top:${d ?? ""}%;
              width:${f ?? ""}%; height:${g ?? ""}%`), ne(c, `${n().w ?? ""}×${n().h ?? ""}`);
    },
    [
      () => i(n().x, r().w),
      () => i(n().y, r().h),
      () => i(n().w, r().w),
      () => i(n().h, r().h)
    ]
  ), V(t, a), oe(s);
}
fe(ga, { roi: {}, img: {} }, [], [], { mode: "open" });
var gu = /* @__PURE__ */ Y('<div class="teach svelte-19tk5a0"><div class="head svelte-19tk5a0"><span class="title svelte-19tk5a0">Teach ROI</span> <span class="key svelte-19tk5a0"> </span></div> <!> <div class="fields svelte-19tk5a0"><xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper></div> <button class="apply svelte-19tk5a0">Apply ROI</button></div>', 2);
const bu = {
  hash: "svelte-19tk5a0",
  code: ".teach.svelte-19tk5a0 {display:grid;gap:10px;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-19tk5a0 {display:flex;justify-content:space-between;align-items:baseline;}.title.svelte-19tk5a0 {font-weight:600;}.key.svelte-19tk5a0 {font-size:10px;opacity:0.6;font-family:monospace;}.fields.svelte-19tk5a0 {display:grid;grid-template-columns:repeat(2, 1fr);gap:8px;}.apply.svelte-19tk5a0 {padding:8px;border-radius:7px;cursor:pointer;font-weight:600;color:#fff;background:var(--xi-accent, #3b82f6);border:none;}.apply.svelte-19tk5a0:disabled {opacity:0.35;cursor:default;}"
};
function ba(t, e) {
  var C;
  ae(e, !0), ue(t, bu);
  let n = A(e, "values", 7), r = A(e, "pushDef", 7), i = A(e, "node", 7);
  const s = ((C = i()) == null ? void 0 : C.key) || "roi", a = (T) => {
    const [O, ee, ze, Fe] = String(T ?? "").split(",").map(Number);
    return { x: O || 0, y: ee || 0, w: ze || 120, h: Fe || 80 };
  };
  let l = /* @__PURE__ */ qe(ht(a(n()[s])));
  ur(() => {
    Ne(l, a(n()[s]), !0);
  });
  const o = () => `${I(l).x},${I(l).y},${I(l).w},${I(l).h}` !== String(n()[s] ?? ""), c = (T) => (O) => {
    Ne(l, { ...I(l), [T]: Number(O.detail.value) || 0 }, !0);
  };
  var u = {
    get values() {
      return n();
    },
    set values(T) {
      n(T), S();
    },
    get pushDef() {
      return r();
    },
    set pushDef(T) {
      r(T), S();
    },
    get node() {
      return i();
    },
    set node(T) {
      i(T), S();
    }
  }, d = gu(), f = P(d), g = U(P(f), 2), x = P(g);
  D(g), D(f);
  var _ = U(f, 2);
  ga(_, {
    get roi() {
      return I(l);
    }
  });
  var h = U(_, 2), b = P(h);
  te(b, "label", "X"), te(b, "min", "0"), te(b, "max", "320"), te(b, "step", "4"), W(() => te(b, "value", I(l).x));
  var p = /* @__PURE__ */ Tt(() => c("x")), v = U(b, 2);
  te(v, "label", "Y"), te(v, "min", "0"), te(v, "max", "180"), te(v, "step", "4"), W(() => te(v, "value", I(l).y));
  var y = /* @__PURE__ */ Tt(() => c("y")), w = U(v, 2);
  te(w, "label", "W"), te(w, "min", "8"), te(w, "max", "320"), te(w, "step", "4"), W(() => te(w, "value", I(l).w));
  var E = /* @__PURE__ */ Tt(() => c("w")), M = U(w, 2);
  te(M, "label", "H"), te(M, "min", "8"), te(M, "max", "180"), te(M, "step", "4"), W(() => te(M, "value", I(l).h));
  var k = /* @__PURE__ */ Tt(() => c("h"));
  D(h);
  var $ = U(h, 2);
  return D(d), W(
    (T) => {
      ne(x, `def: ${s ?? ""}`), $.disabled = T;
    },
    [() => !o()]
  ), q("change", b, function(...T) {
    var O;
    (O = I(p)) == null || O.apply(this, T);
  }), q("change", v, function(...T) {
    var O;
    (O = I(y)) == null || O.apply(this, T);
  }), q("change", w, function(...T) {
    var O;
    (O = I(E)) == null || O.apply(this, T);
  }), q("change", M, function(...T) {
    var O;
    (O = I(k)) == null || O.apply(this, T);
  }), q("click", $, () => r()(s, `${I(l).x},${I(l).y},${I(l).w},${I(l).h}`)), V(t, d), oe(u);
}
Me(["change", "click"]);
fe(ba, { values: {}, pushDef: {}, node: {} }, [], [], { mode: "open" });
function Fu() {
  zc("teach_panel", (t, { instance: e, state: n, pushDef: r }) => {
    const i = document.createElement("div"), s = ht({ values: { ...n }, pushDef: r, node: t, instance: e }), a = ni(ba, { target: i, props: s });
    return {
      el: i,
      update: (l) => {
        s.values = { ...l };
      },
      // refresh → runes take it from here
      destroy: () => Ys(a)
    };
  });
}
const xu = `
  :host { display:block; height:100%; box-sizing:border-box; background:#1e1e1e;
          border:1px solid #333; border-radius:6px; color:#ddd; overflow:hidden;
          font:13px/1.4 system-ui,sans-serif; }
  .hd { padding:4px 8px; font-size:11px; letter-spacing:.04em; text-transform:uppercase;
        color:#888; border-bottom:1px solid #2a2a2a; }
  .body { padding:8px; height:calc(100% - 24px); box-sizing:border-box; }
`;
function Dn(t, e) {
  return t.attachShadow({ mode: "open" }), t.shadowRoot.innerHTML = `<style>${xu}</style>
    <div class="hd">${e || ""}</div><div class="body"></div>`, t.shadowRoot.querySelector(".body");
}
const _u = (t, e) => t.config && t.config.title || e;
function xa(t) {
  return t == null ? { kind: "none", label: "—", color: "#bbb" } : t <= -99e4 ? { kind: "sys", label: "SYS", color: "#c084fc" } : t > 0 ? { kind: "ok", label: t > 1 ? `OK${t}` : "OK", color: "#3ad17a" } : t < 0 ? { kind: "ng", label: t < -1 ? `NG${-t}` : "NG", color: "#ff5b5b" } : { kind: "na", label: "NA", color: "#ffb454" };
}
class yu extends HTMLElement {
  connectedCallback() {
    this.body = Dn(this, _u(this, "Verdict")), this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center", this.big = document.createElement("div"), this.big.style.cssText = "font-weight:800;font-size:clamp(20px,7vw,72px);line-height:1", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:#888;max-width:96%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", this.body.append(this.big, this.sub);
  }
  feed(e) {
    const n = e.result, r = xa(n ? n.code : null);
    this.big.textContent = r.label, this.big.style.color = r.color, this.sub.textContent = n && n.msg ? n.msg : "";
  }
}
class wu extends HTMLElement {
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
    const r = this.stamps.length, i = r ? Math.max((e - this.stamps[0]) / 1e3, 1) : this.windowSec, s = r > 1 ? r / i * 60 : 0;
    this.big.textContent = `${s.toFixed(0)} /min`, this.sub.textContent = `${r} in ${this.windowSec}s` + (this.lastCompute != null ? ` · compute ${((l = (a = this.lastCompute).toFixed) == null ? void 0 : l.call(a, 1)) ?? this.lastCompute} ms` : "");
  }
}
class Eu extends HTMLElement {
  connectedCallback() {
    var e;
    this.body = Dn(this, ((e = this.config) == null ? void 0 : e.title) || "Yield"), this.ok = 0, this.ng = 0, this.last = -1, this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px", this.big = document.createElement("div"), this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:#888", this.body.append(this.big, this.sub);
  }
  feed(e) {
    var s;
    const n = e.result;
    if (n && n.run_id != null && n.run_id !== this.last) {
      this.last = n.run_id;
      const a = xa(n.code);
      a.kind === "ok" ? this.ok++ : a.kind === "ng" ? this.ng++ : a.kind === "na" && (this.na = (this.na || 0) + 1);
    }
    const r = this.ok + this.ng, i = r ? 100 * this.ok / r : 0;
    this.big.textContent = `${i.toFixed(1)}%`, this.big.style.color = i >= (((s = this.config) == null ? void 0 : s.warn) ?? 95) ? "#3ad17a" : "#ffb454", this.sub.textContent = `OK ${this.ok} / NG ${this.ng}` + (this.na ? ` · NA ${this.na}` : "");
  }
}
class ku extends HTMLElement {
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
      const i = r.max_parallel || 1, s = r.running || 0;
      this.peak[r.name] = Math.max(this.peak[r.name] || 0, s);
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
      if (a.name.textContent = `${r.name}  ${s}/${i}`, a.name.style.color = s >= i ? "#3ad17a" : s > 0 ? "#9ad" : "#bbb", a.meta.textContent = `q ${r.queue_now ?? 0} · drop ${r.dropped ?? 0} · peak ${this.peak[r.name]}`, a.cells.length !== i) {
        a.bar.replaceChildren(), a.cells = [];
        for (let l = 0; l < i; l++) {
          const o = document.createElement("div");
          o.style.cssText = "flex:1 1 0;border-radius:3px;border:1px solid #333;min-width:6px", a.bar.appendChild(o), a.cells.push(o);
        }
      }
      a.cells.forEach((l, o) => {
        l.style.background = o < s ? "#3ad17a" : "#1a1a1a";
      });
    }
  }
}
class Cu extends HTMLElement {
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
const _a = {
  verdict: yu,
  throughput: wu,
  yield: Eu,
  groups: ku,
  steps: Cu
};
for (const [t, e] of Object.entries(_a)) customElements.define(`xi-card-${t}`, e);
const li = (t) => !!(t && t.card), Ut = (t) => !!(t && (t.dir === "row" || t.dir === "col") && Array.isArray(t.children) && t.children.length >= 1), at = (t) => !!(t && Array.isArray(t.tabs) && t.tabs.length >= 1 && t.tabs.every((e) => e && e.child)), Rn = () => ({ type: "verdict", bind: {}, config: { title: "(empty)" } });
function ci(t) {
  const e = t.children.length;
  return (Array.isArray(t.weights) && t.weights.length === e ? t.weights.slice() : Array(e).fill(1)).map((r) => typeof r == "number" && r > 0 ? r : 1);
}
function $u(t) {
  const e = ci(t), n = e.reduce((r, i) => r + i, 0) || 1;
  return e.map((r) => r / n);
}
function ya(t, e) {
  return at(t) ? t.tabs[e].child : t.children[e];
}
function Tu(t, e, n) {
  if (at(t)) {
    const i = t.tabs.slice();
    return i[e] = { ...i[e], child: n }, { ...t, tabs: i };
  }
  const r = t.children.slice();
  return r[e] = n, { ...t, children: r };
}
function Br(t, e, n = []) {
  if (li(t)) {
    e(t.card, n);
    return;
  }
  Ut(t) ? t.children.forEach((r, i) => Br(r, e, [...n, i])) : at(t) && t.tabs.forEach((r, i) => Br(r.child, e, [...n, i]));
}
function ju(t) {
  let e = 0;
  return Br(t, () => e++), e;
}
function Nu(t, e) {
  let n = t;
  for (const r of e)
    if (Ut(n) || at(n)) n = ya(n, r);
    else return;
  return n;
}
function He(t, e, n) {
  if (e.length === 0) return n(t);
  const [r, ...i] = e;
  return Tu(t, r, He(ya(t, r), i, n));
}
function qu(t, e, n, r = Rn()) {
  return He(t, e, (i) => ({ dir: n === "col" ? "col" : "row", children: [i, { card: r }], weights: [1, 1] }));
}
function Uu(t, e, n, r = Rn()) {
  if (n = n === "col" ? "col" : "row", e.length === 0) return { dir: n, children: [t, { card: r }], weights: [1, 1] };
  const i = e.slice(0, -1), s = e[e.length - 1], a = Nu(t, i);
  return Ut(a) && a.dir === n ? He(t, i, (l) => {
    const o = l.children.slice();
    o.splice(s + 1, 0, { card: r });
    const c = ci(l);
    return c.splice(s + 1, 0, c[s]), { ...l, children: o, weights: c };
  }) : He(t, e, (l) => ({ dir: n, children: [l, { card: r }], weights: [1, 1] }));
}
function Wu(t, e) {
  if (e.length === 0) return { card: Rn() };
  const n = e.slice(0, -1), r = e[e.length - 1];
  return He(t, n, (i) => {
    if (!Ut(i)) return i;
    const s = i.children.filter((l, o) => o !== r), a = ci(i).filter((l, o) => o !== r);
    return s.length === 1 ? s[0] : { ...i, children: s, weights: a };
  });
}
function Vu(t, e, n) {
  return He(t, e, () => ({ card: n }));
}
function Xu(t, e, n) {
  return He(t, e, (r) => Ut(r) ? { ...r, weights: n.slice() } : r);
}
function Yu(t, e) {
  return He(t, e, (n) => ({ tabs: [{ name: "Page 1", child: n }, { name: "Page 2", child: { card: Rn() } }], active: 0 }));
}
function Gu(t, e, n, r = { card: Rn() }) {
  return He(t, e, (i) => at(i) ? { ...i, tabs: [...i.tabs, { name: n || `Page ${i.tabs.length + 1}`, child: r }], active: i.tabs.length } : i);
}
function Ku(t, e, n) {
  return He(t, e, (r) => {
    if (!at(r)) return r;
    const i = r.tabs.filter((s, a) => a !== n);
    return i.length === 1 ? i[0].child : { ...r, tabs: i, active: Math.max(0, Math.min(r.active || 0, i.length - 1)) };
  });
}
function Ju(t, e, n, r) {
  return He(t, e, (i) => at(i) ? { ...i, tabs: i.tabs.map((s, a) => a === n ? { ...s, name: r } : s) } : i);
}
function Zu(t, e, n) {
  return He(t, e, (r) => at(r) ? { ...r, active: n } : r);
}
function Wi(t, e = "root") {
  return li(t) ? t.card.type ? [] : [`${e}: leaf has no card.type`] : Ut(t) ? t.children.flatMap((n, r) => Wi(n, `${e}.${r}`)) : at(t) ? t.tabs.flatMap((n, r) => Wi(n.child, `${e}.${n.name || r}`)) : [`${e}: node is not a leaf {card}, split {dir,children}, or tabs {tabs}`];
}
function Qu(t, { client: e, dashboard: n, pollStatsMs: r = 200 }) {
  const i = t.ownerDocument || globalThis.document, s = globalThis.requestAnimationFrame || ((h) => setTimeout(h, 16)), a = { run_id: -1, compute_ms: null, status: null, result: null, groups: [] };
  let l = [], o = 0;
  function c() {
    o || (o = s(() => {
      o = 0;
      for (const h of l)
        try {
          h.feed(a);
        } catch {
        }
    }));
  }
  function u(h) {
    const b = _a[h.type], p = i.createElement(b ? `xi-card-${h.type}` : "div");
    return b || (p.textContent = `unknown card: ${h.type}`, p.style.cssText = "color:#f88;padding:8px"), p.binding = h.bind || {}, p.config = h.config || {}, b && "client" in p && (p.client = e), p.style.minWidth = "0", p.style.minHeight = "0", p.style.overflow = "hidden", b && l.push(p), p;
  }
  function d(h) {
    let b = Math.min(h.active || 0, h.tabs.length - 1);
    const p = i.createElement("div");
    p.style.cssText = "display:flex;flex-direction:column;min-width:0;min-height:0;width:100%;height:100%";
    const v = i.createElement("div");
    v.style.cssText = "display:flex;gap:2px;flex:0 0 auto;align-items:center;padding:2px 2px 0;overflow:auto";
    const y = i.createElement("div");
    y.style.cssText = "flex:1 1 0;min-width:0;min-height:0;position:relative";
    const w = [], E = [], M = () => {
      w.forEach((k, $) => {
        const C = $ === b;
        k.style.background = C ? "#1e1e1e" : "#121212", k.style.color = C ? "#ddd" : "#888";
      }), E.forEach((k, $) => {
        k.style.display = $ === b ? k.dataset.disp || "" : "none";
      });
    };
    return h.tabs.forEach((k, $) => {
      const C = i.createElement("div");
      C.style.cssText = "padding:4px 11px;cursor:pointer;border-radius:6px 6px 0 0;border:1px solid #333;border-bottom:none;font:12px system-ui,sans-serif", C.textContent = k.name || `Page ${$ + 1}`, C.onclick = () => {
        b = $, M();
      }, w.push(C), v.appendChild(C);
      const T = f(k.child);
      T.style.cssText += ";position:absolute;inset:0;min-width:0;min-height:0;border:1px solid #333;border-radius:0 6px 6px 6px;overflow:hidden", T.dataset.disp = T.style.display, E.push(T), y.appendChild(T);
    }), M(), p.append(v, y), p;
  }
  function f(h) {
    if (li(h)) return u(h.card);
    if (at(h)) return d(h);
    if (!Ut(h)) {
      const y = i.createElement("div");
      return y.textContent = "bad layout node", y.style.color = "#f88", y;
    }
    const b = h.dir === "col", p = i.createElement("div");
    p.style.cssText = `display:flex;flex-direction:${b ? "column" : "row"};min-width:0;min-height:0;width:100%;height:100%`;
    const v = $u(h);
    return h.children.forEach((y, w) => {
      const E = f(y);
      E.style.flex = `${v[w]} 1 0`, E.style.minWidth = "0", E.style.minHeight = "0", p.appendChild(E);
    }), p;
  }
  function g() {
    l = [], t.replaceChildren(), t.style.cssText += ";display:flex;min-width:0;min-height:0";
    const h = n && n.layout;
    if (!h) return;
    const b = f(h);
    b.style.flex = "1 1 0", b.style.minWidth = "0", b.style.minHeight = "0", t.appendChild(b), c();
  }
  const x = [
    e.onEvent((h) => {
      h.name === "run_finished" && h.data ? (typeof h.data.run_id == "number" && (a.run_id = h.data.run_id), typeof h.data.inspect_compute_us == "number" ? a.compute_ms = h.data.inspect_compute_us / 1e3 : typeof h.data.ms == "number" && (a.compute_ms = h.data.ms), c()) : h.name === "run_result" && h.data ? (a.result = h.data, c()) : h.name === "status" && (a.status = h.data, c());
    })
  ], _ = setInterval(() => {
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
      x.forEach((h) => h()), clearInterval(_), t.replaceChildren();
    }
  };
}
const ef = [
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
  Dc as BUSY_CLOSE_CODE,
  _a as CARDS,
  ji as COLORMAPS,
  jc as CONTROL_TAGS,
  ma as RENDERERS,
  oa as STEPS_CHANNEL,
  Sc as StepModel,
  Rr as TOOLS,
  ef as XI_COMPONENTS,
  Iu as XiClient,
  Uu as addSibling,
  Gu as addTab,
  ju as countLeaves,
  Hc as createVsCodeApi,
  yc as decodeXEX1,
  Br as eachLeaf,
  Rn as emptyCard,
  Nu as getNode,
  su as heatmapRGBA,
  iu as imageRGBA,
  qc as inferDescriptor,
  Ou as installVsCodeShim,
  li as isLeaf,
  Ut as isSplit,
  at as isTabs,
  Ti as makeTool,
  Qu as mountDashboard,
  zu as mountLiveView,
  Ru as mountPanel,
  Pu as mountParamPanel,
  Hu as mountPluginlets,
  Du as mountSchema,
  va as normalize,
  lu as overlayOps,
  Uc as paramsToControls,
  Ec as parseStepTrace,
  du as pickRenderer,
  au as profilePoints,
  pa as readScalars,
  Fu as registerTeachPanelDemo,
  Mu as registerTool,
  zc as registerWidget,
  Wu as removePane,
  Ku as removeTab,
  Ju as renameTab,
  Bu as renderDescriptor,
  Zu as setActive,
  Vu as setCard,
  Xu as setWeights,
  qu as splitLeaf,
  Nc as splitPath,
  cu as tableRows,
  Cc as traceFromFrame,
  Lu as unregisterWidget,
  Wi as validate,
  $u as weightsOf,
  Yu as wrapInTabs
};
