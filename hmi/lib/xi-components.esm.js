var go = Object.defineProperty;
var Br = (e) => {
  throw TypeError(e);
};
var bo = (e, t, n) => t in e ? go(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var K = (e, t, n) => bo(e, typeof t != "symbol" ? t + "" : t, n), Rs = (e, t, n) => t.has(e) || Br("Cannot " + n);
var g = (e, t, n) => (Rs(e, t, "read from private field"), n ? n.call(e) : t.get(e)), P = (e, t, n) => t.has(e) ? Br("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), L = (e, t, n, s) => (Rs(e, t, "write to private field"), s ? s.call(e, n) : t.set(e, n), n), D = (e, t, n) => (Rs(e, t, "access private method"), n);
var Ci;
typeof window < "u" && ((Ci = window.__svelte ?? (window.__svelte = {})).v ?? (Ci.v = /* @__PURE__ */ new Set())).add("5");
const yo = 1, xo = 2, Ai = 4, wo = 8, _o = 16, ko = 1, Eo = 4, To = 8, Co = 16, So = 1, No = 2, $i = "[", hr = "[!", Wr = "[?", pr = "]", hn = {}, oe = Symbol("uninitialized"), Ao = "http://www.w3.org/1999/xhtml", Mi = !1;
var mr = Array.isArray, $o = Array.prototype.indexOf, ds = Array.prototype.includes, Ss = Array.from, hs = Object.keys, ps = Object.defineProperty, Ht = Object.getOwnPropertyDescriptor, Mo = Object.getOwnPropertyDescriptors, Oo = Object.prototype, Io = Array.prototype, Oi = Object.getPrototypeOf, Hr = Object.isExtensible;
const Lo = () => {
};
function Ro(e) {
  for (var t = 0; t < e.length; t++)
    e[t]();
}
function Ii() {
  var e, t, n = new Promise((s, r) => {
    e = s, t = r;
  });
  return { promise: n, resolve: e, reject: t };
}
const pe = 2, pn = 4, Ns = 8, Li = 1 << 24, Ze = 16, tt = 32, kt = 64, Us = 128, Ve = 512, le = 1024, ce = 2048, ct = 4096, _e = 8192, Re = 16384, Kt = 32768, Xs = 1 << 25, mn = 65536, ms = 1 << 17, Po = 1 << 18, Jt = 1 << 19, Do = 1 << 20, at = 1 << 25, qt = 65536, vs = 1 << 21, sn = 1 << 22, Ot = 1 << 23, Vt = Symbol("$state"), Ri = Symbol("legacy props"), zo = Symbol(""), ns = Symbol("attributes"), Gs = Symbol("class"), qs = Symbol("style"), Cn = Symbol("text"), Pi = Symbol("form reset"), As = new class extends Error {
  constructor() {
    super(...arguments);
    K(this, "name", "StaleReactionError");
    K(this, "message", "The reaction that called `getAbortSignal()` was re-run or destroyed");
  }
}();
var Si;
const Di = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!((Si = globalThis.document) != null && Si.contentType) && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
), vr = 3, Xn = 8;
function jo() {
  throw new Error("https://svelte.dev/e/async_derived_orphan");
}
function Fo(e, t, n) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function Bo(e) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function Wo() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function Ho(e) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function Vo() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function Uo() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function Xo(e) {
  throw new Error("https://svelte.dev/e/props_invalid_value");
}
function Go() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function qo() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function Yo() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function Ko() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
function Jo() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function $s(e) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function Zo() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function Qo() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let V = !1;
function Qe(e) {
  V = e;
}
let Q;
function Pe(e) {
  if (e === null)
    throw $s(), hn;
  return Q = e;
}
function Gn() {
  return Pe(/* @__PURE__ */ Ct(Q));
}
function z(e) {
  if (V) {
    if (/* @__PURE__ */ Ct(Q) !== null)
      throw $s(), hn;
    Q = e;
  }
}
function el(e = 1) {
  if (V) {
    for (var t = e, n = Q; t--; )
      n = /** @type {TemplateNode} */
      /* @__PURE__ */ Ct(n);
    Q = n;
  }
}
function gs(e = !0) {
  for (var t = 0, n = Q; ; ) {
    if (n.nodeType === Xn) {
      var s = (
        /** @type {Comment} */
        n.data
      );
      if (s === pr) {
        if (t === 0) return n;
        t -= 1;
      } else (s === $i || s === hr || // "[1", "[2", etc. for if blocks
      s[0] === "[" && !isNaN(Number(s.slice(1)))) && (t += 1);
    }
    var r = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ Ct(n)
    );
    e && n.remove(), n = r;
  }
}
function zi(e) {
  if (!e || e.nodeType !== Xn)
    throw $s(), hn;
  return (
    /** @type {Comment} */
    e.data
  );
}
function ji(e) {
  return e === this.v;
}
function tl(e, t) {
  return e != e ? t == t : e !== t || e !== null && typeof e == "object" || typeof e == "function";
}
function Fi(e) {
  return !tl(e, this.v);
}
let nl = !1, ke = null;
function vn(e) {
  ke = e;
}
function ue(e, t = !1, n) {
  ke = {
    p: ke,
    i: !1,
    c: null,
    e: null,
    s: e,
    x: null,
    r: (
      /** @type {Effect} */
      W
    ),
    l: null
  };
}
function fe(e) {
  var t = (
    /** @type {ComponentContext} */
    ke
  ), n = t.e;
  if (n !== null) {
    t.e = null;
    for (var s of n)
      ha(s);
  }
  return e !== void 0 && (t.x = e), t.i = !0, ke = t.p, e ?? /** @type {T} */
  {};
}
function Bi() {
  return !0;
}
let Lt = [];
function Wi() {
  var e = Lt;
  Lt = [], Ro(e);
}
function _t(e) {
  if (Lt.length === 0 && !In) {
    var t = Lt;
    queueMicrotask(() => {
      t === Lt && Wi();
    });
  }
  Lt.push(e);
}
function sl() {
  for (; Lt.length > 0; )
    Wi();
}
function Hi(e) {
  var t = W;
  if (t === null)
    return H.f |= Ot, e;
  if ((t.f & Kt) === 0 && (t.f & pn) === 0)
    throw e;
  Mt(e, t);
}
function Mt(e, t) {
  if (!(t !== null && (t.f & Re) !== 0)) {
    for (; t !== null; ) {
      if ((t.f & Us) !== 0) {
        if ((t.f & Kt) === 0)
          throw e;
        try {
          t.b.error(e);
          return;
        } catch (n) {
          e = n;
        }
      }
      t = t.parent;
    }
    throw e;
  }
}
const rl = -7169;
function se(e, t) {
  e.f = e.f & rl | t;
}
function gr(e) {
  (e.f & Ve) !== 0 || e.deps === null ? se(e, le) : se(e, ct);
}
function Vi(e) {
  if (e !== null)
    for (const t of e)
      (t.f & pe) === 0 || (t.f & qt) === 0 || (t.f ^= qt, Vi(
        /** @type {Derived} */
        t.deps
      ));
}
function Ui(e, t, n) {
  (e.f & ce) !== 0 ? t.add(e) : (e.f & ct) !== 0 && n.add(e), Vi(e.deps), se(e, le);
}
let Qn = !1;
function il(e) {
  var t = Qn;
  try {
    return Qn = !1, [e(), Qn];
  } finally {
    Qn = t;
  }
}
function al(e) {
  let t = 0, n = Yt(0), s;
  return () => {
    kr() && (R(n), Tr(() => (t === 0 && (s = Ar(() => e(() => Ln(n)))), t += 1, () => {
      _t(() => {
        t -= 1, t === 0 && (s == null || s(), s = void 0, Ln(n));
      });
    })));
  };
}
var ol = mn | Jt;
function ll(e, t, n, s) {
  new cl(e, t, n, s);
}
var Me, zn, Fe, zt, Te, Be, ye, Oe, pt, jt, Nt, rn, jn, Fn, mt, Es, ee, Xi, Gi, qi, Ys, ss, rs, Ks, Js;
class cl {
  /**
   * @param {TemplateNode} node
   * @param {BoundaryProps} props
   * @param {((anchor: Node) => void)} children
   * @param {((error: unknown) => unknown) | undefined} [transform_error]
   */
  constructor(t, n, s, r) {
    P(this, ee);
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
    P(this, Me);
    /** @type {TemplateNode | null} */
    P(this, zn, V ? Q : null);
    /** @type {BoundaryProps} */
    P(this, Fe);
    /** @type {((anchor: Node) => void)} */
    P(this, zt);
    /** @type {Effect} */
    P(this, Te);
    /** @type {Effect | null} */
    P(this, Be, null);
    /** @type {Effect | null} */
    P(this, ye, null);
    /** @type {Effect | null} */
    P(this, Oe, null);
    /** @type {DocumentFragment | null} */
    P(this, pt, null);
    P(this, jt, 0);
    P(this, Nt, 0);
    P(this, rn, !1);
    /** @type {Set<Effect>} */
    P(this, jn, /* @__PURE__ */ new Set());
    /** @type {Set<Effect>} */
    P(this, Fn, /* @__PURE__ */ new Set());
    /**
     * A source containing the number of pending async deriveds/expressions.
     * Only created if `$effect.pending()` is used inside the boundary,
     * otherwise updating the source results in needless `Batch.ensure()`
     * calls followed by no-op flushes
     * @type {Source<number> | null}
     */
    P(this, mt, null);
    P(this, Es, al(() => (L(this, mt, Yt(g(this, jt))), () => {
      L(this, mt, null);
    })));
    var i;
    L(this, Me, t), L(this, Fe, n), L(this, zt, (a) => {
      var o = (
        /** @type {Effect} */
        W
      );
      o.b = this, o.f |= Us, s(a);
    }), this.parent = /** @type {Effect} */
    W.b, this.transform_error = r ?? ((i = this.parent) == null ? void 0 : i.transform_error) ?? ((a) => a), L(this, Te, Cr(() => {
      if (V) {
        const a = (
          /** @type {Comment} */
          g(this, zn)
        );
        Gn();
        const o = a.data === hr;
        if (a.data.startsWith(Wr)) {
          const c = JSON.parse(a.data.slice(Wr.length));
          D(this, ee, Gi).call(this, c);
        } else o ? D(this, ee, qi).call(this) : D(this, ee, Xi).call(this);
      } else
        D(this, ee, Ys).call(this);
    }, ol)), V && L(this, Me, Q);
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(t) {
    Ui(t, g(this, jn), g(this, Fn));
  }
  /**
   * Returns `false` if the effect exists inside a boundary whose pending snippet is shown
   * @returns {boolean}
   */
  is_rendered() {
    return !this.is_pending && (!this.parent || this.parent.is_rendered());
  }
  has_pending_snippet() {
    return !!g(this, Fe).pending;
  }
  /**
   * Update the source that powers `$effect.pending()` inside this boundary,
   * and controls when the current `pending` snippet (if any) is removed.
   * Do not call from inside the class
   * @param {1 | -1} d
   * @param {Batch} batch
   */
  update_pending_count(t, n) {
    D(this, ee, Ks).call(this, t, n), L(this, jt, g(this, jt) + t), !(!g(this, mt) || g(this, rn)) && (L(this, rn, !0), _t(() => {
      L(this, rn, !1), g(this, mt) && gn(g(this, mt), g(this, jt));
    }));
  }
  get_effect_pending() {
    return g(this, Es).call(this), R(
      /** @type {Source<number>} */
      g(this, mt)
    );
  }
  /** @param {unknown} error */
  error(t) {
    if (!g(this, Fe).onerror && !g(this, Fe).failed)
      throw t;
    j != null && j.is_fork ? (g(this, Be) && j.skip_effect(g(this, Be)), g(this, ye) && j.skip_effect(g(this, ye)), g(this, Oe) && j.skip_effect(g(this, Oe)), j.oncommit(() => {
      D(this, ee, Js).call(this, t);
    })) : D(this, ee, Js).call(this, t);
  }
}
Me = new WeakMap(), zn = new WeakMap(), Fe = new WeakMap(), zt = new WeakMap(), Te = new WeakMap(), Be = new WeakMap(), ye = new WeakMap(), Oe = new WeakMap(), pt = new WeakMap(), jt = new WeakMap(), Nt = new WeakMap(), rn = new WeakMap(), jn = new WeakMap(), Fn = new WeakMap(), mt = new WeakMap(), Es = new WeakMap(), ee = new WeakSet(), Xi = function() {
  try {
    L(this, Be, He(() => g(this, zt).call(this, g(this, Me))));
  } catch (t) {
    this.error(t);
  }
}, /**
 * @param {unknown} error The deserialized error from the server's hydration comment
 */
Gi = function(t) {
  const n = g(this, Fe).failed;
  n && L(this, Oe, He(() => {
    n(
      g(this, Me),
      () => t,
      () => () => {
      }
    );
  }));
}, qi = function() {
  const t = g(this, Fe).pending;
  t && (this.is_pending = !0, L(this, ye, He(() => t(g(this, Me)))), _t(() => {
    var n = L(this, pt, document.createDocumentFragment()), s = ot();
    n.append(s), L(this, Be, D(this, ee, rs).call(this, () => He(() => g(this, zt).call(this, s)))), g(this, Nt) === 0 && (g(this, Me).before(n), L(this, pt, null), Xt(
      /** @type {Effect} */
      g(this, ye),
      () => {
        L(this, ye, null);
      }
    ), D(this, ee, ss).call(
      this,
      /** @type {Batch} */
      j
    ));
  }));
}, Ys = function() {
  try {
    if (this.is_pending = this.has_pending_snippet(), L(this, Nt, 0), L(this, jt, 0), L(this, Be, He(() => {
      g(this, zt).call(this, g(this, Me));
    })), g(this, Nt) > 0) {
      var t = L(this, pt, document.createDocumentFragment());
      Nr(g(this, Be), t);
      const n = (
        /** @type {(anchor: Node) => void} */
        g(this, Fe).pending
      );
      L(this, ye, He(() => n(g(this, Me))));
    } else
      D(this, ee, ss).call(
        this,
        /** @type {Batch} */
        j
      );
  } catch (n) {
    this.error(n);
  }
}, /**
 * @param {Batch} batch
 */
ss = function(t) {
  this.is_pending = !1, t.transfer_effects(g(this, jn), g(this, Fn));
}, /**
 * @template T
 * @param {() => T} fn
 */
rs = function(t) {
  var n = W, s = H, r = ke;
  Ue(g(this, Te)), Ae(g(this, Te)), vn(g(this, Te).ctx);
  try {
    return It.ensure(), t();
  } catch (i) {
    return Hi(i), null;
  } finally {
    Ue(n), Ae(s), vn(r);
  }
}, /**
 * Updates the pending count associated with the currently visible pending snippet,
 * if any, such that we can replace the snippet with content once work is done
 * @param {1 | -1} d
 * @param {Batch} batch
 */
Ks = function(t, n) {
  var s;
  if (!this.has_pending_snippet()) {
    this.parent && D(s = this.parent, ee, Ks).call(s, t, n);
    return;
  }
  L(this, Nt, g(this, Nt) + t), g(this, Nt) === 0 && (D(this, ee, ss).call(this, n), g(this, ye) && Xt(g(this, ye), () => {
    L(this, ye, null);
  }), g(this, pt) && (g(this, Me).before(g(this, pt)), L(this, pt, null)));
}, /**
 * @param {unknown} error
 */
Js = function(t) {
  g(this, Be) && (Ee(g(this, Be)), L(this, Be, null)), g(this, ye) && (Ee(g(this, ye)), L(this, ye, null)), g(this, Oe) && (Ee(g(this, Oe)), L(this, Oe, null)), V && (Pe(
    /** @type {TemplateNode} */
    g(this, zn)
  ), el(), Pe(gs()));
  var n = g(this, Fe).onerror;
  let s = g(this, Fe).failed;
  var r = !1, i = !1;
  const a = () => {
    if (r) {
      Qo();
      return;
    }
    r = !0, i && Ko(), g(this, Oe) !== null && Xt(g(this, Oe), () => {
      L(this, Oe, null);
    }), D(this, ee, rs).call(this, () => {
      D(this, ee, Ys).call(this);
    });
  }, o = (l) => {
    try {
      i = !0, n == null || n(l, a), i = !1;
    } catch (c) {
      Mt(c, g(this, Te) && g(this, Te).parent);
    }
    s && L(this, Oe, D(this, ee, rs).call(this, () => {
      try {
        return He(() => {
          var c = (
            /** @type {Effect} */
            W
          );
          c.b = this, c.f |= Us, s(
            g(this, Me),
            () => l,
            () => a
          );
        });
      } catch (c) {
        return Mt(
          c,
          /** @type {Effect} */
          g(this, Te).parent
        ), null;
      }
    }));
  };
  _t(() => {
    var l;
    try {
      l = this.transform_error(t);
    } catch (c) {
      Mt(c, g(this, Te) && g(this, Te).parent);
      return;
    }
    l !== null && typeof l == "object" && typeof /** @type {any} */
    l.then == "function" ? l.then(
      o,
      /** @param {unknown} e */
      (c) => Mt(c, g(this, Te) && g(this, Te).parent)
    ) : o(l);
  });
};
function ul(e, t, n, s) {
  const r = Rn;
  var i = e.filter((y) => !y.settled), a = t.map(r);
  if (n.length === 0 && i.length === 0) {
    s(a);
    return;
  }
  var o = (
    /** @type {Effect} */
    W
  ), l = fl(), c = i.length === 1 ? i[0].promise : i.length > 1 ? Promise.all(i.map((y) => y.promise)) : null;
  function u(y) {
    if ((o.f & Re) === 0) {
      l();
      try {
        s([...a, ...y]);
      } catch (p) {
        Mt(p, o);
      }
      bs();
    }
  }
  var d = Yi();
  if (n.length === 0) {
    c.then(() => u([])).finally(d);
    return;
  }
  function h() {
    Promise.all(n.map((y) => /* @__PURE__ */ dl(y))).then(u).catch((y) => Mt(y, o)).finally(d);
  }
  c ? c.then(() => {
    l(), h(), bs();
  }) : h();
}
function fl() {
  var e = (
    /** @type {Effect} */
    W
  ), t = H, n = ke, s = (
    /** @type {Batch} */
    j
  );
  return function(i = !0) {
    Ue(e), Ae(t), vn(n), i && (e.f & Re) === 0 && (s == null || s.activate(), s == null || s.apply());
  };
}
function bs(e = !0) {
  Ue(null), Ae(null), vn(null), e && (j == null || j.deactivate());
}
function Yi() {
  var e = (
    /** @type {Effect} */
    W
  ), t = e.b, n = (
    /** @type {Batch} */
    j
  ), s = !!(t != null && t.is_rendered());
  return t == null || t.update_pending_count(1, n), n.increment(s, e), () => {
    t == null || t.update_pending_count(-1, n), n.decrement(s, e);
  };
}
// @__NO_SIDE_EFFECTS__
function Rn(e) {
  var t = pe | ce;
  return W !== null && (W.f |= Jt), {
    ctx: ke,
    deps: null,
    effects: null,
    equals: ji,
    f: t,
    fn: e,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      oe
    ),
    wv: 0,
    parent: W,
    ac: null
  };
}
const Sn = Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function dl(e, t, n) {
  let s = (
    /** @type {Effect | null} */
    W
  );
  s === null && jo();
  var r = (
    /** @type {Promise<V>} */
    /** @type {unknown} */
    void 0
  ), i = Yt(
    /** @type {V} */
    oe
  ), a = !H, o = /* @__PURE__ */ new Set();
  return Tl(() => {
    var y, p;
    var l = (
      /** @type {Effect} */
      W
    ), c = Ii();
    r = c.promise;
    try {
      Promise.resolve(e()).then(c.resolve, (m) => {
        m !== As && c.reject(m);
      }).finally(bs);
    } catch (m) {
      c.reject(m), bs();
    }
    var u = (
      /** @type {Batch} */
      j
    );
    if (a) {
      if ((l.f & Kt) !== 0)
        var d = Yi();
      if (
        // boundary can be null if the async derived is inside an $effect.root not connected to the component render tree
        (y = s.b) != null && y.is_rendered()
      )
        (p = u.async_deriveds.get(l)) == null || p.reject(Sn);
      else
        for (const m of o.values())
          m.reject(Sn);
      o.add(c), u.async_deriveds.set(l, c);
    }
    const h = (m, b = void 0) => {
      d == null || d(), o.delete(c), b !== Sn && (u.activate(), b ? (i.f |= Ot, gn(i, b)) : ((i.f & Ot) !== 0 && (i.f ^= Ot), gn(i, m)), u.deactivate());
    };
    c.promise.then(h, (m) => h(null, m || "unknown"));
  }), Er(() => {
    for (const l of o)
      l.reject(Sn);
  }), new Promise((l) => {
    function c(u) {
      function d() {
        u === r ? l(i) : c(r);
      }
      u.then(d, d);
    }
    c(r);
  });
}
// @__NO_SIDE_EFFECTS__
function Rt(e) {
  const t = /* @__PURE__ */ Rn(e);
  return ya(t), t;
}
// @__NO_SIDE_EFFECTS__
function Ki(e) {
  const t = /* @__PURE__ */ Rn(e);
  return t.equals = Fi, t;
}
function hl(e) {
  var t = e.effects;
  if (t !== null) {
    e.effects = null;
    for (var n = 0; n < t.length; n += 1)
      Ee(
        /** @type {Effect} */
        t[n]
      );
  }
}
function br(e) {
  var t, n = W, s = e.parent;
  if (!Et && s !== null && e.v !== oe && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (s.f & (Re | _e)) !== 0)
    return Jo(), e.v;
  Ue(s);
  try {
    e.f &= ~qt, hl(e), t = ka(e);
  } finally {
    Ue(n);
  }
  return t;
}
function Ji(e) {
  var t = br(e);
  if (!e.equals(t) && (e.wv = wa(), (!(j != null && j.is_fork) || e.deps === null) && (j !== null ? (j.capture(e, t, !0), On == null || On.capture(e, t, !0)) : e.v = t, e.deps === null))) {
    se(e, le);
    return;
  }
  Et || (de !== null ? (kr() || j != null && j.is_fork) && de.set(e, t) : gr(e));
}
function pl(e) {
  var t, n;
  if (e.effects !== null)
    for (const s of e.effects)
      (s.teardown || s.ac) && ((t = s.teardown) == null || t.call(s), (n = s.ac) == null || n.abort(As), s.fn !== null && (s.teardown = Lo), s.ac = null, Pn(s, 0), Sr(s));
}
function Zi(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      t.teardown && t.fn !== null && yn(t);
}
let Ps = null, Qt = null, j = null, On = null, de = null, Zs = null, In = !1, Ds = !1, nn = null, is = null;
var Vr = 0;
let ml = 1;
var an, At, Ft, on, ln, cn, vt, un, Ce, Bn, gt, Ye, rt, fn, Bt, J, Qs, Nn, er, Qi, ea, tn, vl, An;
const Ts = class Ts {
  constructor() {
    P(this, J);
    K(this, "id", ml++);
    /** True as soon as `#process` was called */
    P(this, an, !1);
    K(this, "linked", !0);
    /** @type {Batch | null} */
    P(this, At, null);
    /** @type {Batch | null} */
    P(this, Ft, null);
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
    P(this, on, /* @__PURE__ */ new Set());
    /**
     * If a fork is discarded, we need to destroy any effects that are no longer needed
     * @type {Set<(batch: Batch) => void>}
     */
    P(this, ln, /* @__PURE__ */ new Set());
    /**
     * The number of async effects that are currently in flight
     */
    P(this, cn, 0);
    /**
     * Async effects that are currently in flight, _not_ inside a pending boundary
     * @type {Map<Effect, number>}
     */
    P(this, vt, /* @__PURE__ */ new Map());
    /**
     * A deferred that resolves when the batch is committed, used with `settled()`
     * TODO replace with Promise.withResolvers once supported widely enough
     * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
     */
    P(this, un, null);
    /**
     * The root effects that need to be flushed
     * @type {Effect[]}
     */
    P(this, Ce, []);
    /**
     * Effects created while this batch was active.
     * @type {Effect[]}
     */
    P(this, Bn, []);
    /**
     * Deferred effects (which run after async work has completed) that are DIRTY
     * @type {Set<Effect>}
     */
    P(this, gt, /* @__PURE__ */ new Set());
    /**
     * Deferred effects that are MAYBE_DIRTY
     * @type {Set<Effect>}
     */
    P(this, Ye, /* @__PURE__ */ new Set());
    /**
     * A map of branches that still exist, but will be destroyed when this batch
     * is committed — we skip over these during `process`.
     * The value contains child effects that were dirty/maybe_dirty before being reset,
     * so they can be rescheduled if the branch survives.
     * @type {Map<Effect, { d: Effect[], m: Effect[] }>}
     */
    P(this, rt, /* @__PURE__ */ new Map());
    /**
     * Inverse of #skipped_branches which we need to tell prior batches to unskip them when committing
     * @type {Set<Effect>}
     */
    P(this, fn, /* @__PURE__ */ new Set());
    K(this, "is_fork", !1);
    P(this, Bt, !1);
    Qt === null ? Ps = Qt = this : (L(Qt, Ft, this), L(this, At, Qt)), Qt = this;
  }
  /**
   * Add an effect to the #skipped_branches map and reset its children
   * @param {Effect} effect
   */
  skip_effect(t) {
    g(this, rt).has(t) || g(this, rt).set(t, { d: [], m: [] }), g(this, fn).delete(t);
  }
  /**
   * Remove an effect from the #skipped_branches map and reschedule
   * any tracked dirty/maybe_dirty child effects
   * @param {Effect} effect
   * @param {(e: Effect) => void} callback
   */
  unskip_effect(t, n = (s) => this.schedule(s)) {
    var s = g(this, rt).get(t);
    if (s) {
      g(this, rt).delete(t);
      for (var r of s.d)
        se(r, ce), n(r);
      for (r of s.m)
        se(r, ct), n(r);
    }
    g(this, fn).add(t);
  }
  /**
   * Associate a change to a given source with the current
   * batch, noting its previous and current values
   * @param {Value} source
   * @param {any} value
   * @param {boolean} [is_derived]
   */
  capture(t, n, s = !1) {
    t.v !== oe && !this.previous.has(t) && this.previous.set(t, t.v), (t.f & Ot) === 0 && (this.current.set(t, [n, s]), de == null || de.set(t, n)), this.is_fork || (t.v = n);
  }
  activate() {
    j = this;
  }
  deactivate() {
    j = null, de = null;
  }
  flush() {
    try {
      Ds = !0, j = this, D(this, J, Nn).call(this);
    } finally {
      Vr = 0, Zs = null, nn = null, is = null, Ds = !1, j = null, de = null, Ut.clear();
    }
  }
  discard() {
    var t;
    for (const n of g(this, ln)) n(this);
    g(this, ln).clear();
    for (const n of this.async_deriveds.values())
      n.reject(Sn);
    D(this, J, An).call(this), (t = g(this, un)) == null || t.resolve();
  }
  /**
   * @param {Effect} effect
   */
  register_created_effect(t) {
    g(this, Bn).push(t);
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  increment(t, n) {
    if (L(this, cn, g(this, cn) + 1), t) {
      let s = g(this, vt).get(n) ?? 0;
      g(this, vt).set(n, s + 1);
    }
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  decrement(t, n) {
    if (L(this, cn, g(this, cn) - 1), t) {
      let s = g(this, vt).get(n) ?? 0;
      s === 1 ? g(this, vt).delete(n) : g(this, vt).set(n, s - 1);
    }
    g(this, Bt) || (L(this, Bt, !0), _t(() => {
      L(this, Bt, !1), this.linked && this.flush();
    }));
  }
  /**
   * @param {Set<Effect>} dirty_effects
   * @param {Set<Effect>} maybe_dirty_effects
   */
  transfer_effects(t, n) {
    for (const s of t)
      g(this, gt).add(s);
    for (const s of n)
      g(this, Ye).add(s);
    t.clear(), n.clear();
  }
  /** @param {(batch: Batch) => void} fn */
  oncommit(t) {
    g(this, on).add(t);
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(t) {
    g(this, ln).add(t);
  }
  settled() {
    return (g(this, un) ?? L(this, un, Ii())).promise;
  }
  static ensure() {
    if (j === null) {
      const t = j = new Ts();
      !Ds && !In && _t(() => {
        g(t, an) || t.flush();
      });
    }
    return j;
  }
  apply() {
    {
      de = null;
      return;
    }
  }
  /**
   *
   * @param {Effect} effect
   */
  schedule(t) {
    var r;
    if (Zs = t, (r = t.b) != null && r.is_pending && (t.f & (pn | Ns | Li)) !== 0 && (t.f & Kt) === 0) {
      t.b.defer_effect(t);
      return;
    }
    for (var n = t; n.parent !== null; ) {
      n = n.parent;
      var s = n.f;
      if (nn !== null && n === W && (H === null || (H.f & pe) === 0))
        return;
      if ((s & (kt | tt)) !== 0) {
        if ((s & le) === 0)
          return;
        n.f ^= le;
      }
    }
    g(this, Ce).push(n);
  }
};
an = new WeakMap(), At = new WeakMap(), Ft = new WeakMap(), on = new WeakMap(), ln = new WeakMap(), cn = new WeakMap(), vt = new WeakMap(), un = new WeakMap(), Ce = new WeakMap(), Bn = new WeakMap(), gt = new WeakMap(), Ye = new WeakMap(), rt = new WeakMap(), fn = new WeakMap(), Bt = new WeakMap(), J = new WeakSet(), Qs = function() {
  if (this.is_fork) return !0;
  for (const s of g(this, vt).keys()) {
    for (var t = s, n = !1; t.parent !== null; ) {
      if (g(this, rt).has(t)) {
        n = !0;
        break;
      }
      t = t.parent;
    }
    if (!n)
      return !0;
  }
  return !1;
}, Nn = function() {
  var l, c, u, d;
  L(this, an, !0), Vr++ > 1e3 && (D(this, J, An).call(this), gl());
  for (const h of g(this, gt))
    g(this, Ye).delete(h), se(h, ce), this.schedule(h);
  for (const h of g(this, Ye))
    se(h, ct), this.schedule(h);
  const t = g(this, Ce);
  L(this, Ce, []), this.apply();
  var n = nn = [], s = [], r = is = [];
  for (const h of t)
    try {
      D(this, J, er).call(this, h, n, s);
    } catch (y) {
      throw sa(h), D(this, J, Qs).call(this) || this.discard(), y;
    }
  if (j = null, r.length > 0) {
    var i = Ts.ensure();
    for (const h of r)
      i.schedule(h);
  }
  if (nn = null, is = null, D(this, J, Qs).call(this)) {
    D(this, J, tn).call(this, s), D(this, J, tn).call(this, n);
    for (const [h, y] of g(this, rt))
      na(h, y);
    r.length > 0 && /** @type {unknown} */
    D(l = j, J, Nn).call(l);
    return;
  }
  const a = D(this, J, Qi).call(this);
  if (a) {
    D(this, J, tn).call(this, s), D(this, J, tn).call(this, n), D(c = a, J, ea).call(c, this);
    return;
  }
  g(this, gt).clear(), g(this, Ye).clear();
  for (const h of g(this, on)) h(this);
  g(this, on).clear(), On = this, Ur(s), Ur(n), On = null, (u = g(this, un)) == null || u.resolve();
  var o = (
    /** @type {Batch | null} */
    /** @type {unknown} */
    j
  );
  if (g(this, cn) === 0 && (g(this, Ce).length === 0 || o !== null) && D(this, J, An).call(this), g(this, Ce).length > 0)
    if (o !== null) {
      const h = o;
      g(h, Ce).push(...g(this, Ce).filter((y) => !g(h, Ce).includes(y)));
    } else
      o = this;
  o !== null && D(d = o, J, Nn).call(d);
}, /**
 * Traverse the effect tree, executing effects or stashing
 * them for later execution as appropriate
 * @param {Effect} root
 * @param {Effect[]} effects
 * @param {Effect[]} render_effects
 */
er = function(t, n, s) {
  t.f ^= le;
  for (var r = t.first; r !== null; ) {
    var i = r.f, a = (i & (tt | kt)) !== 0, o = a && (i & le) !== 0, l = o || (i & _e) !== 0 || g(this, rt).has(r);
    if (!l && r.fn !== null) {
      a ? r.f ^= le : (i & pn) !== 0 ? n.push(r) : qn(r) && ((i & Ze) !== 0 && g(this, Ye).add(r), yn(r));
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
}, Qi = function() {
  for (var t = g(this, At); t !== null; ) {
    if (!t.is_fork) {
      for (const [n, [, s]] of this.current)
        if (t.current.has(n) && !s)
          return t;
    }
    t = g(t, At);
  }
  return null;
}, /**
 * @param {Batch} batch
 */
ea = function(t) {
  var s;
  for (const [r, i] of t.current)
    !this.previous.has(r) && t.previous.has(r) && this.previous.set(r, t.previous.get(r)), this.current.set(r, i);
  for (const [r, i] of t.async_deriveds) {
    const a = this.async_deriveds.get(r);
    a && i.promise.then(a.resolve).catch(a.reject);
  }
  t.async_deriveds.clear(), this.transfer_effects(g(t, gt), g(t, Ye));
  const n = (r) => {
    var i = r.reactions;
    if (i !== null)
      for (const l of i) {
        var a = l.f;
        if ((a & pe) !== 0)
          n(
            /** @type {Derived} */
            l
          );
        else {
          var o = (
            /** @type {Effect} */
            l
          );
          a & (sn | Ze) && !this.async_deriveds.has(o) && (g(this, Ye).delete(o), se(o, ce), this.schedule(o));
        }
      }
  };
  for (const r of this.current.keys())
    n(r);
  this.oncommit(() => t.discard()), D(s = t, J, An).call(s), j = this, D(this, J, Nn).call(this);
}, /**
 * @param {Effect[]} effects
 */
tn = function(t) {
  for (var n = 0; n < t.length; n += 1)
    Ui(t[n], g(this, gt), g(this, Ye));
}, vl = function() {
  var d;
  for (let h = Ps; h !== null; h = g(h, Ft)) {
    var t = h.id < this.id, n = [];
    for (const [y, [p, m]] of this.current) {
      if (h.current.has(y)) {
        var s = (
          /** @type {[any, boolean]} */
          h.current.get(y)[0]
        );
        if (t && p !== s)
          h.current.set(y, [p, m]);
        else
          continue;
      }
      n.push(y);
    }
    if (t)
      for (const [y, p] of this.async_deriveds) {
        const m = h.async_deriveds.get(y);
        m && p.promise.then(m.resolve).catch(m.reject);
      }
    var r = [...h.current.keys()].filter(
      (y) => !/** @type {[any, boolean]} */
      h.current.get(y)[1]
    );
    if (!(!g(h, an) || r.length === 0)) {
      var i = r.filter((y) => !this.current.has(y));
      if (i.length === 0)
        t && h.discard();
      else if (n.length > 0) {
        if (t)
          for (const y of g(this, fn))
            h.unskip_effect(y, (p) => {
              var m;
              (p.f & (Ze | sn)) !== 0 ? h.schedule(p) : D(m = h, J, tn).call(m, [p]);
            });
        h.activate();
        var a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map();
        for (var l of n)
          ta(l, i, a, o);
        o = /* @__PURE__ */ new Map();
        var c = [...h.current].filter(([y, p]) => {
          const m = this.current.get(y);
          return m ? m[0] !== p[0] || m[1] !== p[1] : !0;
        }).map(([y]) => y);
        if (c.length > 0)
          for (const y of g(this, Bn))
            (y.f & (Re | _e | ms)) === 0 && yr(y, c, o) && ((y.f & (sn | Ze)) !== 0 ? (se(y, ce), h.schedule(y)) : g(h, gt).add(y));
        if (g(h, Ce).length > 0 && !g(h, Bt)) {
          h.apply();
          for (var u of g(h, Ce))
            D(d = h, J, er).call(d, u, [], []);
          L(h, Ce, []);
        }
        h.deactivate();
      }
    }
  }
}, An = function() {
  if (this.linked) {
    var t = g(this, At), n = g(this, Ft);
    t === null ? Ps = n : L(t, Ft, n), n === null ? Qt = t : L(n, At, t), this.linked = !1;
  }
};
let It = Ts;
function O(e) {
  var t = In;
  In = !0;
  try {
    for (var n; ; ) {
      if (sl(), j === null)
        return (
          /** @type {T} */
          n
        );
      j.flush();
    }
  } finally {
    In = t;
  }
}
function gl() {
  try {
    Vo();
  } catch (e) {
    Mt(e, Zs);
  }
}
let Ge = null;
function Ur(e) {
  var t = e.length;
  if (t !== 0) {
    for (var n = 0; n < t; ) {
      var s = e[n++];
      if ((s.f & (Re | _e)) === 0 && qn(s) && (Ge = /* @__PURE__ */ new Set(), yn(s), s.deps === null && s.first === null && s.nodes === null && s.teardown === null && s.ac === null && va(s), (Ge == null ? void 0 : Ge.size) > 0)) {
        Ut.clear();
        for (const r of Ge) {
          if ((r.f & (Re | _e)) !== 0) continue;
          const i = [r];
          let a = r.parent;
          for (; a !== null; )
            Ge.has(a) && (Ge.delete(a), i.push(a)), a = a.parent;
          for (let o = i.length - 1; o >= 0; o--) {
            const l = i[o];
            (l.f & (Re | _e)) === 0 && yn(l);
          }
        }
        Ge.clear();
      }
    }
    Ge = null;
  }
}
function ta(e, t, n, s) {
  if (!n.has(e) && (n.add(e), e.reactions !== null))
    for (const r of e.reactions) {
      const i = r.f;
      (i & pe) !== 0 ? ta(
        /** @type {Derived} */
        r,
        t,
        n,
        s
      ) : (i & (sn | Ze)) !== 0 && (i & ce) === 0 && yr(r, t, s) && (se(r, ce), xr(
        /** @type {Effect} */
        r
      ));
    }
}
function yr(e, t, n) {
  const s = n.get(e);
  if (s !== void 0) return s;
  if (e.deps !== null)
    for (const r of e.deps) {
      if (ds.call(t, r))
        return !0;
      if ((r.f & pe) !== 0 && yr(
        /** @type {Derived} */
        r,
        t,
        n
      ))
        return n.set(
          /** @type {Derived} */
          r,
          !0
        ), !0;
    }
  return n.set(e, !1), !1;
}
function xr(e) {
  j.schedule(e);
}
function na(e, t) {
  if (!((e.f & tt) !== 0 && (e.f & le) !== 0)) {
    (e.f & ce) !== 0 ? t.d.push(e) : (e.f & ct) !== 0 && t.m.push(e), se(e, le);
    for (var n = e.first; n !== null; )
      na(n, t), n = n.next;
  }
}
function sa(e) {
  se(e, le);
  for (var t = e.first; t !== null; )
    sa(t), t = t.next;
}
let ys = /* @__PURE__ */ new Set();
const Ut = /* @__PURE__ */ new Map();
let ra = !1;
function Yt(e, t) {
  var n = {
    f: 0,
    // TODO ideally we could skip this altogether, but it causes type errors
    v: e,
    reactions: null,
    equals: ji,
    rv: 0,
    wv: 0
  };
  return n;
}
// @__NO_SIDE_EFFECTS__
function qe(e, t) {
  const n = Yt(e);
  return ya(n), n;
}
// @__NO_SIDE_EFFECTS__
function ia(e, t = !1, n = !0) {
  const s = Yt(e);
  return t || (s.equals = Fi), s;
}
function Le(e, t, n = !1) {
  H !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!et || (H.f & ms) !== 0) && Bi() && (H.f & (pe | Ze | sn | ms)) !== 0 && (lt === null || !lt.has(e)) && Yo();
  let s = n ? xt(t) : t;
  return gn(e, s, is);
}
function gn(e, t, n = null) {
  if (!e.equals(t)) {
    Ut.set(e, Et ? t : e.v);
    var s = It.ensure();
    if (s.capture(e, t), (e.f & pe) !== 0) {
      const r = (
        /** @type {Derived} */
        e
      );
      (e.f & ce) !== 0 && br(r), de === null && gr(r);
    }
    e.wv = wa(), aa(e, ce, n), W !== null && (W.f & le) !== 0 && (W.f & (tt | kt)) === 0 && (je === null ? Nl([e]) : je.push(e)), !s.is_fork && ys.size > 0 && !ra && bl();
  }
  return t;
}
function bl() {
  ra = !1;
  for (const e of ys) {
    (e.f & le) !== 0 && se(e, ct);
    let t;
    try {
      t = qn(e);
    } catch {
      t = !0;
    }
    t && yn(e);
  }
  ys.clear();
}
function Ln(e) {
  Le(e, e.v + 1);
}
function aa(e, t, n) {
  var s = e.reactions;
  if (s !== null)
    for (var r = s.length, i = 0; i < r; i++) {
      var a = s[i], o = a.f, l = (o & ce) === 0;
      if (l && se(a, t), (o & ms) !== 0)
        ys.add(
          /** @type {Effect} */
          a
        );
      else if ((o & pe) !== 0) {
        var c = (
          /** @type {Derived} */
          a
        );
        de == null || de.delete(c), (o & qt) === 0 && (o & Ve && (W === null || (W.f & vs) === 0) && (a.f |= qt), aa(c, ct, n));
      } else if (l) {
        var u = (
          /** @type {Effect} */
          a
        );
        (o & Ze) !== 0 && Ge !== null && Ge.add(u), n !== null ? n.push(u) : xr(u);
      }
    }
}
function xt(e) {
  if (typeof e != "object" || e === null || Vt in e)
    return e;
  const t = Oi(e);
  if (t !== Oo && t !== Io)
    return e;
  var n = /* @__PURE__ */ new Map(), s = mr(e), r = /* @__PURE__ */ qe(0), i = Gt, a = (o) => {
    if (Gt === i)
      return o();
    var l = H, c = Gt;
    Ae(null), Kr(i);
    var u = o();
    return Ae(l), Kr(c), u;
  };
  return s && n.set("length", /* @__PURE__ */ qe(
    /** @type {any[]} */
    e.length
  )), new Proxy(
    /** @type {any} */
    e,
    {
      defineProperty(o, l, c) {
        (!("value" in c) || c.configurable === !1 || c.enumerable === !1 || c.writable === !1) && Go();
        var u = n.get(l);
        return u === void 0 ? a(() => {
          var d = /* @__PURE__ */ qe(c.value);
          return n.set(l, d), d;
        }) : Le(u, c.value, !0), !0;
      },
      deleteProperty(o, l) {
        var c = n.get(l);
        if (c === void 0) {
          if (l in o) {
            const u = a(() => /* @__PURE__ */ qe(oe));
            n.set(l, u), Ln(r);
          }
        } else
          Le(c, oe), Ln(r);
        return !0;
      },
      get(o, l, c) {
        var y;
        if (l === Vt)
          return e;
        var u = n.get(l), d = l in o;
        if (u === void 0 && (!d || (y = Ht(o, l)) != null && y.writable) && (u = a(() => {
          var p = xt(d ? o[l] : oe), m = /* @__PURE__ */ qe(p);
          return m;
        }), n.set(l, u)), u !== void 0) {
          var h = R(u);
          return h === oe ? void 0 : h;
        }
        return Reflect.get(o, l, c);
      },
      getOwnPropertyDescriptor(o, l) {
        var c = Reflect.getOwnPropertyDescriptor(o, l);
        if (c && "value" in c) {
          var u = n.get(l);
          u && (c.value = R(u));
        } else if (c === void 0) {
          var d = n.get(l), h = d == null ? void 0 : d.v;
          if (d !== void 0 && h !== oe)
            return {
              enumerable: !0,
              configurable: !0,
              value: h,
              writable: !0
            };
        }
        return c;
      },
      has(o, l) {
        var h;
        if (l === Vt)
          return !0;
        var c = n.get(l), u = c !== void 0 && c.v !== oe || Reflect.has(o, l);
        if (c !== void 0 || W !== null && (!u || (h = Ht(o, l)) != null && h.writable)) {
          c === void 0 && (c = a(() => {
            var y = u ? xt(o[l]) : oe, p = /* @__PURE__ */ qe(y);
            return p;
          }), n.set(l, c));
          var d = R(c);
          if (d === oe)
            return !1;
        }
        return u;
      },
      set(o, l, c, u) {
        var v;
        var d = n.get(l), h = l in o;
        if (s && l === "length")
          for (var y = c; y < /** @type {Source<number>} */
          d.v; y += 1) {
            var p = n.get(y + "");
            p !== void 0 ? Le(p, oe) : y in o && (p = a(() => /* @__PURE__ */ qe(oe)), n.set(y + "", p));
          }
        if (d === void 0)
          (!h || (v = Ht(o, l)) != null && v.writable) && (d = a(() => /* @__PURE__ */ qe(void 0)), Le(d, xt(c)), n.set(l, d));
        else {
          h = d.v !== oe;
          var m = a(() => xt(c));
          Le(d, m);
        }
        var b = Reflect.getOwnPropertyDescriptor(o, l);
        if (b != null && b.set && b.set.call(u, c), !h) {
          if (s && typeof l == "string") {
            var x = (
              /** @type {Source<number>} */
              n.get("length")
            ), f = Number(l);
            Number.isInteger(f) && f >= x.v && Le(x, f + 1);
          }
          Ln(r);
        }
        return !0;
      },
      ownKeys(o) {
        R(r);
        var l = Reflect.ownKeys(o).filter((d) => {
          var h = n.get(d);
          return h === void 0 || h.v !== oe;
        });
        for (var [c, u] of n)
          u.v !== oe && !(c in o) && l.push(c);
        return l;
      },
      setPrototypeOf() {
        qo();
      }
    }
  );
}
function Xr(e) {
  try {
    if (e !== null && typeof e == "object" && Vt in e)
      return e[Vt];
  } catch {
  }
  return e;
}
function yl(e, t) {
  return Object.is(Xr(e), Xr(t));
}
var Gr, oa, la, ca;
function tr() {
  if (Gr === void 0) {
    Gr = window, oa = /Firefox/.test(navigator.userAgent);
    var e = Element.prototype, t = Node.prototype, n = Text.prototype;
    la = Ht(t, "firstChild").get, ca = Ht(t, "nextSibling").get, Hr(e) && (e[Gs] = void 0, e[ns] = null, e[qs] = void 0, e.__e = void 0), Hr(n) && (n[Cn] = void 0);
  }
}
function ot(e = "") {
  return document.createTextNode(e);
}
// @__NO_SIDE_EFFECTS__
function bn(e) {
  return (
    /** @type {TemplateNode | null} */
    la.call(e)
  );
}
// @__NO_SIDE_EFFECTS__
function Ct(e) {
  return (
    /** @type {TemplateNode | null} */
    ca.call(e)
  );
}
function F(e, t) {
  if (!V)
    return /* @__PURE__ */ bn(e);
  var n = /* @__PURE__ */ bn(Q);
  if (n === null)
    n = Q.appendChild(ot());
  else if (t && n.nodeType !== vr) {
    var s = ot();
    return n == null || n.before(s), Pe(s), s;
  }
  return t && da(
    /** @type {Text} */
    n
  ), Pe(n), n;
}
function G(e, t = 1, n = !1) {
  let s = V ? Q : e;
  for (var r; t--; )
    r = s, s = /** @type {TemplateNode} */
    /* @__PURE__ */ Ct(s);
  if (!V)
    return s;
  if (n) {
    if ((s == null ? void 0 : s.nodeType) !== vr) {
      var i = ot();
      return s === null ? r == null || r.after(i) : s.before(i), Pe(i), i;
    }
    da(
      /** @type {Text} */
      s
    );
  }
  return Pe(s), s;
}
function ua(e) {
  e.textContent = "";
}
function fa() {
  return !1;
}
function wr(e, t, n) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    n ? document.createElement(e, { is: n }) : document.createElement(e)
  );
}
function da(e) {
  if (
    /** @type {string} */
    e.nodeValue.length < 65536
  )
    return;
  let t = e.nextSibling;
  for (; t !== null && t.nodeType === vr; )
    t.remove(), e.nodeValue += /** @type {string} */
    t.nodeValue, t = e.nextSibling;
}
let qr = !1;
function xl() {
  qr || (qr = !0, document.addEventListener(
    "reset",
    (e) => {
      Promise.resolve().then(() => {
        var t;
        if (!e.defaultPrevented)
          for (
            const n of
            /**@type {HTMLFormElement} */
            e.target.elements
          )
            (t = n[Pi]) == null || t.call(n);
      });
    },
    // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
    { capture: !0 }
  ));
}
function _r(e) {
  var t = H, n = W;
  Ae(null), Ue(null);
  try {
    return e();
  } finally {
    Ae(t), Ue(n);
  }
}
function wl(e) {
  W === null && (H === null && Ho(), Wo()), Et && Bo();
}
function _l(e, t) {
  var n = t.last;
  n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
}
function ft(e, t) {
  var n = W;
  n !== null && (n.f & _e) !== 0 && (e |= _e);
  var s = {
    ctx: ke,
    deps: null,
    nodes: null,
    f: e | ce | Ve,
    first: null,
    fn: t,
    last: null,
    next: null,
    parent: n,
    b: n && n.b,
    prev: null,
    teardown: null,
    wv: 0,
    ac: null
  };
  j == null || j.register_created_effect(s);
  var r = s;
  if ((e & pn) !== 0)
    nn !== null ? nn.push(s) : It.ensure().schedule(s);
  else if (t !== null) {
    try {
      yn(s);
    } catch (a) {
      throw Ee(s), a;
    }
    r.deps === null && r.teardown === null && r.nodes === null && r.first === r.last && // either `null`, or a singular child
    (r.f & Jt) === 0 && (r = r.first, (e & Ze) !== 0 && (e & mn) !== 0 && r !== null && (r.f |= mn));
  }
  if (r !== null && (r.parent = n, n !== null && _l(r, n), H !== null && (H.f & pe) !== 0 && (e & kt) === 0)) {
    var i = (
      /** @type {Derived} */
      H
    );
    (i.effects ?? (i.effects = [])).push(r);
  }
  return s;
}
function kr() {
  return H !== null && !et;
}
function Er(e) {
  const t = ft(Ns, null);
  return se(t, le), t.teardown = e, t;
}
function Ms(e) {
  wl();
  var t = (
    /** @type {Effect} */
    W.f
  ), n = !H && (t & tt) !== 0 && ke !== null && !ke.i;
  if (n) {
    var s = (
      /** @type {ComponentContext} */
      ke
    );
    (s.e ?? (s.e = [])).push(e);
  } else
    return ha(e);
}
function ha(e) {
  return ft(pn | Do, e);
}
function kl(e) {
  It.ensure();
  const t = ft(kt | Jt, e);
  return () => {
    Ee(t);
  };
}
function El(e) {
  It.ensure();
  const t = ft(kt | Jt, e);
  return (n = {}) => new Promise((s) => {
    n.outro ? Xt(t, () => {
      Ee(t), s(void 0);
    }) : (Ee(t), s(void 0));
  });
}
function pa(e) {
  return ft(pn, e);
}
function Tl(e) {
  return ft(sn | Jt, e);
}
function Tr(e, t = 0) {
  return ft(Ns | t, e);
}
function q(e, t = [], n = [], s = []) {
  ul(s, t, n, (r) => {
    ft(Ns, () => {
      e(...r.map(R));
    });
  });
}
function Cr(e, t = 0) {
  var n = ft(Ze | t, e);
  return n;
}
function He(e) {
  return ft(tt | Jt, e);
}
function ma(e) {
  var t = e.teardown;
  if (t !== null) {
    const n = Et, s = H;
    Yr(!0), Ae(null);
    try {
      t.call(null);
    } finally {
      Yr(n), Ae(s);
    }
  }
}
function Sr(e, t = !1) {
  var n = e.first;
  for (e.first = e.last = null; n !== null; ) {
    const r = n.ac;
    r !== null && _r(() => {
      r.abort(As);
    });
    var s = n.next;
    (n.f & kt) !== 0 ? n.parent = null : Ee(n, t), n = s;
  }
}
function Cl(e) {
  for (var t = e.first; t !== null; ) {
    var n = t.next;
    (t.f & tt) === 0 && Ee(t), t = n;
  }
}
function Ee(e, t = !0) {
  var n = !1;
  (t || (e.f & Po) !== 0) && e.nodes !== null && e.nodes.end !== null && (Sl(
    e.nodes.start,
    /** @type {TemplateNode} */
    e.nodes.end
  ), n = !0), e.f |= Xs, Sr(e, t && !n), Pn(e, 0);
  var s = e.nodes && e.nodes.t;
  if (s !== null)
    for (const i of s)
      i.stop();
  ma(e), e.f ^= Xs, e.f |= Re;
  var r = e.parent;
  r !== null && r.first !== null && va(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.fn = e.nodes = e.ac = e.b = null;
}
function Sl(e, t) {
  for (; e !== null; ) {
    var n = e === t ? null : /* @__PURE__ */ Ct(e);
    e.remove(), e = n;
  }
}
function va(e) {
  var t = e.parent, n = e.prev, s = e.next;
  n !== null && (n.next = s), s !== null && (s.prev = n), t !== null && (t.first === e && (t.first = s), t.last === e && (t.last = n));
}
function Xt(e, t, n = !0) {
  var s = [];
  ga(e, s, !0);
  var r = () => {
    n && Ee(e), t && t();
  }, i = s.length;
  if (i > 0) {
    var a = () => --i || r();
    for (var o of s)
      o.out(a);
  } else
    r();
}
function ga(e, t, n) {
  if ((e.f & _e) === 0) {
    e.f ^= _e;
    var s = e.nodes && e.nodes.t;
    if (s !== null)
      for (const o of s)
        (o.is_global || n) && t.push(o);
    for (var r = e.first; r !== null; ) {
      var i = r.next;
      if ((r.f & kt) === 0) {
        var a = (r.f & mn) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (r.f & tt) !== 0 && (e.f & Ze) !== 0;
        ga(r, t, a ? n : !1);
      }
      r = i;
    }
  }
}
function xs(e) {
  ba(e, !0);
}
function ba(e, t) {
  if ((e.f & _e) !== 0) {
    e.f ^= _e, (e.f & le) === 0 && (se(e, ce), It.ensure().schedule(e));
    for (var n = e.first; n !== null; ) {
      var s = n.next, r = (n.f & mn) !== 0 || (n.f & tt) !== 0;
      ba(n, r ? t : !1), n = s;
    }
    var i = e.nodes && e.nodes.t;
    if (i !== null)
      for (const a of i)
        (a.is_global || t) && a.in();
  }
}
function Nr(e, t) {
  if (e.nodes)
    for (var n = e.nodes.start, s = e.nodes.end; n !== null; ) {
      var r = n === s ? null : /* @__PURE__ */ Ct(n);
      t.append(n), n = r;
    }
}
let as = !1, Et = !1;
function Yr(e) {
  Et = e;
}
let H = null, et = !1;
function Ae(e) {
  H = e;
}
let W = null;
function Ue(e) {
  W = e;
}
let lt = null;
function ya(e) {
  H !== null && (lt ?? (lt = /* @__PURE__ */ new Set())).add(e);
}
let Ne = null, $e = 0, je = null;
function Nl(e) {
  je = e;
}
let xa = 1, Pt = 0, Gt = Pt;
function Kr(e) {
  Gt = e;
}
function wa() {
  return ++xa;
}
function qn(e) {
  var t = e.f;
  if ((t & ce) !== 0)
    return !0;
  if (t & pe && (e.f &= ~qt), (t & ct) !== 0) {
    for (var n = (
      /** @type {Value[]} */
      e.deps
    ), s = n.length, r = 0; r < s; r++) {
      var i = n[r];
      if (qn(
        /** @type {Derived} */
        i
      ) && Ji(
        /** @type {Derived} */
        i
      ), i.wv > e.wv)
        return !0;
    }
    (t & Ve) !== 0 && // During time traveling we don't want to reset the status so that
    // traversal of the graph in the other batches still happens
    de === null && se(e, le);
  }
  return !1;
}
function _a(e, t, n = !0) {
  var s = e.reactions;
  if (s !== null && !(lt !== null && lt.has(e)))
    for (var r = 0; r < s.length; r++) {
      var i = s[r];
      (i.f & pe) !== 0 ? _a(
        /** @type {Derived} */
        i,
        t,
        !1
      ) : t === i && (n ? se(i, ce) : (i.f & le) !== 0 && se(i, ct), xr(
        /** @type {Effect} */
        i
      ));
    }
}
function ka(e) {
  var m;
  var t = Ne, n = $e, s = je, r = H, i = lt, a = ke, o = et, l = Gt, c = e.f;
  Ne = /** @type {null | Value[]} */
  null, $e = 0, je = null, H = (c & (tt | kt)) === 0 ? e : null, lt = null, vn(e.ctx), et = !1, Gt = ++Pt, e.ac !== null && (_r(() => {
    e.ac.abort(As);
  }), e.ac = null);
  try {
    e.f |= vs;
    var u = (
      /** @type {Function} */
      e.fn
    ), d = u();
    e.f |= Kt;
    var h = e.deps, y = j == null ? void 0 : j.is_fork;
    if (Ne !== null) {
      var p;
      if (y || Pn(e, $e), h !== null && $e > 0)
        for (h.length = $e + Ne.length, p = 0; p < Ne.length; p++)
          h[$e + p] = Ne[p];
      else
        e.deps = h = Ne;
      if (kr() && (e.f & Ve) !== 0)
        for (p = $e; p < h.length; p++)
          ((m = h[p]).reactions ?? (m.reactions = [])).push(e);
    } else !y && h !== null && $e < h.length && (Pn(e, $e), h.length = $e);
    if (Bi() && je !== null && !et && h !== null && (e.f & (pe | ct | ce)) === 0)
      for (p = 0; p < /** @type {Source[]} */
      je.length; p++)
        _a(
          je[p],
          /** @type {Effect} */
          e
        );
    if (r !== null && r !== e) {
      if (Pt++, r.deps !== null)
        for (let b = 0; b < n; b += 1)
          r.deps[b].rv = Pt;
      if (t !== null)
        for (const b of t)
          b.rv = Pt;
      je !== null && (s === null ? s = je : s.push(.../** @type {Source[]} */
      je));
    }
    return (e.f & Ot) !== 0 && (e.f ^= Ot), d;
  } catch (b) {
    return Hi(b);
  } finally {
    e.f ^= vs, Ne = t, $e = n, je = s, H = r, lt = i, vn(a), et = o, Gt = l;
  }
}
function Al(e, t) {
  let n = t.reactions;
  if (n !== null) {
    var s = $o.call(n, e);
    if (s !== -1) {
      var r = n.length - 1;
      r === 0 ? n = t.reactions = null : (n[s] = n[r], n.pop());
    }
  }
  if (n === null && (t.f & pe) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (Ne === null || !ds.call(Ne, t))) {
    var i = (
      /** @type {Derived} */
      t
    );
    (i.f & Ve) !== 0 && (i.f ^= Ve, i.f &= ~qt), i.v !== oe && gr(i), pl(i), Pn(i, 0);
  }
}
function Pn(e, t) {
  var n = e.deps;
  if (n !== null)
    for (var s = t; s < n.length; s++)
      Al(e, n[s]);
}
function yn(e) {
  var t = e.f;
  if ((t & Re) === 0) {
    se(e, le);
    var n = W, s = as;
    W = e, as = !0;
    try {
      (t & (Ze | Li)) !== 0 ? Cl(e) : Sr(e), ma(e);
      var r = ka(e);
      e.teardown = typeof r == "function" ? r : null, e.wv = xa;
      var i;
      Mi && nl && (e.f & ce) !== 0 && e.deps;
    } finally {
      as = s, W = n;
    }
  }
}
function R(e) {
  var t = e.f, n = (t & pe) !== 0;
  if (H !== null && !et) {
    var s = W !== null && (W.f & Re) !== 0;
    if (!s && (lt === null || !lt.has(e))) {
      var r = H.deps;
      if ((H.f & vs) !== 0)
        e.rv < Pt && (e.rv = Pt, Ne === null && r !== null && r[$e] === e ? $e++ : Ne === null ? Ne = [e] : Ne.push(e));
      else {
        H.deps ?? (H.deps = []), ds.call(H.deps, e) || H.deps.push(e);
        var i = e.reactions;
        i === null ? e.reactions = [H] : ds.call(i, H) || i.push(H);
      }
    }
  }
  if (Et && Ut.has(e))
    return Ut.get(e);
  if (n) {
    var a = (
      /** @type {Derived} */
      e
    );
    if (Et) {
      var o = a.v;
      return ((a.f & le) === 0 && a.reactions !== null || Ta(a)) && (o = br(a)), Ut.set(a, o), o;
    }
    var l = (a.f & Ve) === 0 && !et && H !== null && (as || (H.f & Ve) !== 0), c = (a.f & Kt) === 0;
    qn(a) && (l && (a.f |= Ve), Ji(a)), l && !c && (Zi(a), Ea(a));
  }
  if (de != null && de.has(e))
    return de.get(e);
  if ((e.f & Ot) !== 0)
    throw e.v;
  return e.v;
}
function Ea(e) {
  if (e.f |= Ve, e.deps !== null)
    for (const t of e.deps)
      (t.reactions ?? (t.reactions = [])).push(e), (t.f & pe) !== 0 && (t.f & Ve) === 0 && (Zi(
        /** @type {Derived} */
        t
      ), Ea(
        /** @type {Derived} */
        t
      ));
}
function Ta(e) {
  if (e.v === oe) return !0;
  if (e.deps === null) return !1;
  for (const t of e.deps)
    if (Ut.has(t) || (t.f & pe) !== 0 && Ta(
      /** @type {Derived} */
      t
    ))
      return !0;
  return !1;
}
function Ar(e) {
  var t = et;
  try {
    return et = !0, e();
  } finally {
    et = t;
  }
}
const Dt = Symbol("events"), Ca = /* @__PURE__ */ new Set(), nr = /* @__PURE__ */ new Set();
function $l(e, t, n, s = {}) {
  function r(i) {
    if (s.capture || sr.call(t, i), !i.cancelBubble)
      return _r(() => n == null ? void 0 : n.call(this, i));
  }
  return e.startsWith("pointer") || e.startsWith("touch") || e === "wheel" ? _t(() => {
    t.addEventListener(e, r, s);
  }) : t.addEventListener(e, r, s), r;
}
function Os(e, t, n, s, r) {
  var i = { capture: s, passive: r }, a = $l(e, t, n, i);
  (t === document.body || // @ts-ignore
  t === window || // @ts-ignore
  t === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
  t instanceof HTMLMediaElement) && Er(() => {
    t.removeEventListener(e, a, i);
  });
}
function U(e, t, n) {
  (t[Dt] ?? (t[Dt] = {}))[e] = n;
}
function De(e) {
  for (var t = 0; t < e.length; t++)
    Ca.add(e[t]);
  for (var n of nr)
    n(e);
}
let Jr = null;
function sr(e) {
  var m, b;
  var t = this, n = (
    /** @type {Node} */
    t.ownerDocument
  ), s = e.type, r = ((m = e.composedPath) == null ? void 0 : m.call(e)) || [], i = (
    /** @type {null | Element} */
    r[0] || e.target
  );
  Jr = e;
  var a = 0, o = Jr === e && e[Dt];
  if (o) {
    var l = r.indexOf(o);
    if (l !== -1 && (t === document || t === /** @type {any} */
    window)) {
      e[Dt] = t;
      return;
    }
    var c = r.indexOf(t);
    if (c === -1)
      return;
    l <= c && (a = l);
  }
  if (i = /** @type {Element} */
  r[a] || e.target, i !== t) {
    ps(e, "currentTarget", {
      configurable: !0,
      get() {
        return i || n;
      }
    });
    var u = H, d = W;
    Ae(null), Ue(null);
    try {
      for (var h, y = []; i !== null && i !== t; ) {
        try {
          var p = (b = i[Dt]) == null ? void 0 : b[s];
          p != null && (!/** @type {any} */
          i.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
          // -> the target could not have been disabled because it emits the event in the first place
          e.target === i) && p.call(i, e);
        } catch (x) {
          h ? y.push(x) : h = x;
        }
        if (e.cancelBubble) break;
        a++, i = a < r.length ? (
          /** @type {Element} */
          r[a]
        ) : null;
      }
      if (h) {
        for (let x of y)
          queueMicrotask(() => {
            throw x;
          });
        throw h;
      }
    } finally {
      e[Dt] = t, delete e.currentTarget, Ae(u), Ue(d);
    }
  }
}
var Ni;
const zs = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  ((Ni = globalThis == null ? void 0 : globalThis.window) == null ? void 0 : Ni.trustedTypes) && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (e) => e
  })
);
function Ml(e) {
  return (
    /** @type {string} */
    (zs == null ? void 0 : zs.createHTML(e)) ?? e
  );
}
function Ol(e) {
  var t = wr("template");
  return t.innerHTML = Ml(e.replaceAll("<!>", "<!---->")), t.content;
}
function os(e, t) {
  var n = (
    /** @type {Effect} */
    W
  );
  n.nodes === null && (n.nodes = { start: e, end: t, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function Z(e, t) {
  var n = (t & So) !== 0, s = (t & No) !== 0, r, i = !e.startsWith("<!>");
  return () => {
    if (V)
      return os(Q, null), Q;
    r === void 0 && (r = Ol(i ? e : "<!>" + e), n || (r = /** @type {TemplateNode} */
    /* @__PURE__ */ bn(r)));
    var a = (
      /** @type {TemplateNode} */
      s || oa ? document.importNode(r, !0) : r.cloneNode(!0)
    );
    if (n) {
      var o = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ bn(a)
      ), l = (
        /** @type {TemplateNode} */
        a.lastChild
      );
      os(o, l);
    } else
      os(a, a);
    return a;
  };
}
function Y(e, t) {
  if (V) {
    var n = (
      /** @type {Effect & { nodes: EffectNodes }} */
      W
    );
    ((n.f & Kt) === 0 || n.nodes.end === null) && (n.nodes.end = Q), Gn();
    return;
  }
  e !== null && e.before(
    /** @type {Node} */
    t
  );
}
const Il = ["touchstart", "touchmove"];
function Ll(e) {
  return Il.includes(e);
}
function ie(e, t) {
  var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
  n !== /** @type {any} */
  (e[Cn] ?? (e[Cn] = e.nodeValue)) && (e[Cn] = n, e.nodeValue = `${n}`);
}
function $r(e, t) {
  return Sa(e, t);
}
function Rl(e, t) {
  tr(), t.intro = t.intro ?? !1;
  const n = t.target, s = V, r = Q;
  try {
    for (var i = /* @__PURE__ */ bn(n); i && (i.nodeType !== Xn || /** @type {Comment} */
    i.data !== $i); )
      i = /* @__PURE__ */ Ct(i);
    if (!i)
      throw hn;
    Qe(!0), Pe(
      /** @type {Comment} */
      i
    );
    const a = Sa(e, { ...t, anchor: i });
    return Qe(!1), /**  @type {Exports} */
    a;
  } catch (a) {
    if (a instanceof Error && a.message.split(`
`).some((o) => o.startsWith("https://svelte.dev/e/")))
      throw a;
    return a !== hn && console.warn("Failed to hydrate: ", a), t.recover === !1 && Uo(), tr(), ua(n), Qe(!1), $r(e, t);
  } finally {
    Qe(s), Pe(r);
  }
}
const es = /* @__PURE__ */ new Map();
function Sa(e, { target: t, anchor: n, props: s = {}, events: r, context: i, intro: a = !0, transformError: o }) {
  tr();
  var l = void 0, c = El(() => {
    var u = n ?? t.appendChild(ot());
    ll(
      /** @type {TemplateNode} */
      u,
      {
        pending: () => {
        }
      },
      (y) => {
        ue({});
        var p = (
          /** @type {ComponentContext} */
          ke
        );
        if (i && (p.c = i), r && (s.$$events = r), V && os(
          /** @type {TemplateNode} */
          y,
          null
        ), l = e(y, s) || {}, V && (W.nodes.end = Q, Q === null || Q.nodeType !== Xn || /** @type {Comment} */
        Q.data !== pr))
          throw $s(), hn;
        fe();
      },
      o
    );
    var d = /* @__PURE__ */ new Set(), h = (y) => {
      for (var p = 0; p < y.length; p++) {
        var m = y[p];
        if (!d.has(m)) {
          d.add(m);
          var b = Ll(m);
          for (const v of [t, document]) {
            var x = es.get(v);
            x === void 0 && (x = /* @__PURE__ */ new Map(), es.set(v, x));
            var f = x.get(m);
            f === void 0 ? (v.addEventListener(m, sr, { passive: b }), x.set(m, 1)) : x.set(m, f + 1);
          }
        }
      }
    };
    return h(Ss(Ca)), nr.add(h), () => {
      var b;
      for (var y of d)
        for (const x of [t, document]) {
          var p = (
            /** @type {Map<string, number>} */
            es.get(x)
          ), m = (
            /** @type {number} */
            p.get(y)
          );
          --m == 0 ? (x.removeEventListener(y, sr), p.delete(y), p.size === 0 && es.delete(x)) : p.set(y, m);
        }
      nr.delete(h), u !== n && ((b = u.parentNode) == null || b.removeChild(u));
    };
  });
  return rr.set(l, c), l;
}
let rr = /* @__PURE__ */ new WeakMap();
function Na(e, t) {
  const n = rr.get(e);
  return n ? (rr.delete(e), n(t)) : Promise.resolve();
}
var Ke, it, Ie, Wt, Wn, Hn, Cs;
class Pl {
  /**
   * @param {TemplateNode} anchor
   * @param {boolean} transition
   */
  constructor(t, n = !0) {
    /** @type {TemplateNode} */
    K(this, "anchor");
    /** @type {Map<Batch, Key>} */
    P(this, Ke, /* @__PURE__ */ new Map());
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
    P(this, it, /* @__PURE__ */ new Map());
    /**
     * Similar to #onscreen with respect to the keys, but contains branches that are not yet
     * in the DOM, because their insertion is deferred.
     * @type {Map<Key, Branch>}
     */
    P(this, Ie, /* @__PURE__ */ new Map());
    /**
     * Keys of effects that are currently outroing
     * @type {Set<Key>}
     */
    P(this, Wt, /* @__PURE__ */ new Set());
    /**
     * Whether to pause (i.e. outro) on change, or destroy immediately.
     * This is necessary for `<svelte:element>`
     */
    P(this, Wn, !0);
    /**
     * @param {Batch} batch
     */
    P(this, Hn, (t) => {
      if (g(this, Ke).has(t)) {
        var n = (
          /** @type {Key} */
          g(this, Ke).get(t)
        ), s = g(this, it).get(n);
        if (s)
          xs(s), g(this, Wt).delete(n);
        else {
          var r = g(this, Ie).get(n);
          r && (xs(r.effect), g(this, it).set(n, r.effect), g(this, Ie).delete(n), r.fragment.lastChild.remove(), this.anchor.before(r.fragment), s = r.effect);
        }
        for (const [i, a] of g(this, Ke)) {
          if (g(this, Ke).delete(i), i === t)
            break;
          const o = g(this, Ie).get(a);
          o && (Ee(o.effect), g(this, Ie).delete(a));
        }
        for (const [i, a] of g(this, it)) {
          if (i === n || g(this, Wt).has(i)) continue;
          const o = () => {
            if (Array.from(g(this, Ke).values()).includes(i)) {
              var c = document.createDocumentFragment();
              Nr(a, c), c.append(ot()), g(this, Ie).set(i, { effect: a, fragment: c });
            } else
              Ee(a);
            g(this, Wt).delete(i), g(this, it).delete(i);
          };
          g(this, Wn) || !s ? (g(this, Wt).add(i), Xt(a, o, !1)) : o();
        }
      }
    });
    /**
     * @param {Batch} batch
     */
    P(this, Cs, (t) => {
      g(this, Ke).delete(t);
      const n = Array.from(g(this, Ke).values());
      for (const [s, r] of g(this, Ie))
        n.includes(s) || (Ee(r.effect), g(this, Ie).delete(s));
    });
    this.anchor = t, L(this, Wn, n);
  }
  /**
   *
   * @param {any} key
   * @param {null | ((target: TemplateNode) => void)} fn
   */
  ensure(t, n) {
    var s = (
      /** @type {Batch} */
      j
    ), r = fa();
    if (n && !g(this, it).has(t) && !g(this, Ie).has(t))
      if (r) {
        var i = document.createDocumentFragment(), a = ot();
        i.append(a), g(this, Ie).set(t, {
          effect: He(() => n(a)),
          fragment: i
        });
      } else
        g(this, it).set(
          t,
          He(() => n(this.anchor))
        );
    if (g(this, Ke).set(s, t), r) {
      for (const [o, l] of g(this, it))
        o === t ? s.unskip_effect(l) : s.skip_effect(l);
      for (const [o, l] of g(this, Ie))
        o === t ? s.unskip_effect(l.effect) : s.skip_effect(l.effect);
      s.oncommit(g(this, Hn)), s.ondiscard(g(this, Cs));
    } else
      V && (this.anchor = Q), g(this, Hn).call(this, s);
  }
}
Ke = new WeakMap(), it = new WeakMap(), Ie = new WeakMap(), Wt = new WeakMap(), Wn = new WeakMap(), Hn = new WeakMap(), Cs = new WeakMap();
function dt(e, t, n = !1) {
  var s;
  V && (s = Q, Gn());
  var r = new Pl(e), i = n ? mn : 0;
  function a(o, l) {
    if (V) {
      var c = zi(
        /** @type {TemplateNode} */
        s
      );
      if (o !== parseInt(c.substring(1))) {
        var u = gs();
        Pe(u), r.anchor = u, Qe(!1), r.ensure(o, l), Qe(!0);
        return;
      }
    }
    r.ensure(o, l);
  }
  Cr(() => {
    var o = !1;
    t((l, c = 0) => {
      o = !0, a(c, l);
    }), o || a(-1, null);
  }, i);
}
function Aa(e, t) {
  return t;
}
function Dl(e, t, n) {
  for (var s = [], r = t.length, i, a = t.length, o = 0; o < r; o++) {
    let d = t[o];
    Xt(
      d,
      () => {
        if (i) {
          if (i.pending.delete(d), i.done.add(d), i.pending.size === 0) {
            var h = (
              /** @type {Set<EachOutroGroup>} */
              e.outrogroups
            );
            ir(e, Ss(i.done)), h.delete(i), h.size === 0 && (e.outrogroups = null);
          }
        } else
          a -= 1;
      },
      !1
    );
  }
  if (a === 0) {
    var l = s.length === 0 && n !== null;
    if (l) {
      var c = (
        /** @type {Element} */
        n
      ), u = (
        /** @type {Element} */
        c.parentNode
      );
      ua(u), u.append(c), e.items.clear();
    }
    ir(e, t, !l);
  } else
    i = {
      pending: new Set(t),
      done: /* @__PURE__ */ new Set()
    }, (e.outrogroups ?? (e.outrogroups = /* @__PURE__ */ new Set())).add(i);
}
function ir(e, t, n = !0) {
  var s;
  if (e.pending.size > 0) {
    s = /* @__PURE__ */ new Set();
    for (const a of e.pending.values())
      for (const o of a)
        s.add(
          /** @type {EachItem} */
          e.items.get(o).e
        );
  }
  for (var r = 0; r < t.length; r++) {
    var i = t[r];
    if (s != null && s.has(i)) {
      i.f |= at;
      const a = document.createDocumentFragment();
      Nr(i, a);
    } else
      Ee(t[r], n);
  }
}
var Zr;
function $a(e, t, n, s, r, i = null) {
  var a = e, o = /* @__PURE__ */ new Map(), l = (t & Ai) !== 0;
  if (l) {
    var c = (
      /** @type {Element} */
      e
    );
    a = V ? Pe(/* @__PURE__ */ bn(c)) : c.appendChild(ot());
  }
  V && Gn();
  var u = null, d = /* @__PURE__ */ Ki(() => {
    var v = n();
    return (
      /** @type {V[]} */
      mr(v) ? v : v == null ? [] : Ss(v)
    );
  }), h, y = /* @__PURE__ */ new Map(), p = !0;
  function m(v) {
    (f.effect.f & Re) === 0 && (f.pending.delete(v), f.fallback = u, zl(f, h, a, t, s), u !== null && (h.length === 0 ? (u.f & at) === 0 ? xs(u) : (u.f ^= at, $n(u, null, a)) : Xt(u, () => {
      u = null;
    })));
  }
  function b(v) {
    f.pending.delete(v);
  }
  var x = Cr(() => {
    h = /** @type {V[]} */
    R(d);
    var v = h.length;
    let w = !1;
    if (V) {
      var _ = zi(a) === hr;
      _ !== (v === 0) && (a = gs(), Pe(a), Qe(!1), w = !0);
    }
    for (var C = /* @__PURE__ */ new Set(), S = (
      /** @type {Batch} */
      j
    ), k = fa(), $ = 0; $ < v; $ += 1) {
      V && Q.nodeType === Xn && /** @type {Comment} */
      Q.data === pr && (a = /** @type {Comment} */
      Q, w = !0, Qe(!1));
      var T = h[$], E = s(T, $), A = p ? null : o.get(E);
      A ? (A.v && gn(A.v, T), A.i && gn(A.i, $), k && S.unskip_effect(A.e)) : (A = jl(
        o,
        p ? a : Zr ?? (Zr = ot()),
        T,
        E,
        $,
        r,
        t,
        n
      ), p || (A.e.f |= at), o.set(E, A)), C.add(E);
    }
    if (v === 0 && i && !u && (p ? u = He(() => i(a)) : (u = He(() => i(Zr ?? (Zr = ot()))), u.f |= at)), v > C.size && Fo(), V && v > 0 && Pe(gs()), !p)
      if (y.set(S, C), k) {
        for (const [M, B] of o)
          C.has(M) || S.skip_effect(B.e);
        S.oncommit(m), S.ondiscard(b);
      } else
        m(S);
    w && Qe(!0), R(d);
  }), f = { effect: x, items: o, pending: y, outrogroups: null, fallback: u };
  p = !1, V && (a = Q);
}
function wn(e) {
  for (; e !== null && (e.f & tt) === 0; )
    e = e.next;
  return e;
}
function zl(e, t, n, s, r) {
  var T, E, A, M, B, X, N, ae, xn;
  var i = (s & wo) !== 0, a = t.length, o = e.items, l = wn(e.effect.first), c, u = null, d, h = [], y = [], p, m, b, x;
  if (i)
    for (x = 0; x < a; x += 1)
      p = t[x], m = r(p, x), b = /** @type {EachItem} */
      o.get(m).e, (b.f & at) === 0 && ((E = (T = b.nodes) == null ? void 0 : T.a) == null || E.measure(), (d ?? (d = /* @__PURE__ */ new Set())).add(b));
  for (x = 0; x < a; x += 1) {
    if (p = t[x], m = r(p, x), b = /** @type {EachItem} */
    o.get(m).e, e.outrogroups !== null)
      for (const ze of e.outrogroups)
        ze.pending.delete(b), ze.done.delete(b);
    if ((b.f & _e) !== 0 && (xs(b), i && ((M = (A = b.nodes) == null ? void 0 : A.a) == null || M.unfix(), (d ?? (d = /* @__PURE__ */ new Set())).delete(b))), (b.f & at) !== 0)
      if (b.f ^= at, b === l)
        $n(b, null, n);
      else {
        var f = u ? u.next : l;
        b === e.effect.last && (e.effect.last = b.prev), b.prev && (b.prev.next = b.next), b.next && (b.next.prev = b.prev), St(e, u, b), St(e, b, f), $n(b, f, n), u = b, h = [], y = [], l = wn(u.next);
        continue;
      }
    if (b !== l) {
      if (c !== void 0 && c.has(b)) {
        if (h.length < y.length) {
          var v = y[0], w;
          u = v.prev;
          var _ = h[0], C = h[h.length - 1];
          for (w = 0; w < h.length; w += 1)
            $n(h[w], v, n);
          for (w = 0; w < y.length; w += 1)
            c.delete(y[w]);
          St(e, _.prev, C.next), St(e, u, _), St(e, C, v), l = v, u = C, x -= 1, h = [], y = [];
        } else
          c.delete(b), $n(b, l, n), St(e, b.prev, b.next), St(e, b, u === null ? e.effect.first : u.next), St(e, u, b), u = b;
        continue;
      }
      for (h = [], y = []; l !== null && l !== b; )
        (c ?? (c = /* @__PURE__ */ new Set())).add(l), y.push(l), l = wn(l.next);
      if (l === null)
        continue;
    }
    (b.f & at) === 0 && h.push(b), u = b, l = wn(b.next);
  }
  if (e.outrogroups !== null) {
    for (const ze of e.outrogroups)
      ze.pending.size === 0 && (ir(e, Ss(ze.done)), (B = e.outrogroups) == null || B.delete(ze));
    e.outrogroups.size === 0 && (e.outrogroups = null);
  }
  if (l !== null || c !== void 0) {
    var S = [];
    if (c !== void 0)
      for (b of c)
        (b.f & _e) === 0 && S.push(b);
    for (; l !== null; )
      (l.f & _e) === 0 && l !== e.fallback && S.push(l), l = wn(l.next);
    var k = S.length;
    if (k > 0) {
      var $ = (s & Ai) !== 0 && a === 0 ? n : null;
      if (i) {
        for (x = 0; x < k; x += 1)
          (N = (X = S[x].nodes) == null ? void 0 : X.a) == null || N.measure();
        for (x = 0; x < k; x += 1)
          (xn = (ae = S[x].nodes) == null ? void 0 : ae.a) == null || xn.fix();
      }
      Dl(e, S, $);
    }
  }
  i && _t(() => {
    var ze, Fr;
    if (d !== void 0)
      for (b of d)
        (Fr = (ze = b.nodes) == null ? void 0 : ze.a) == null || Fr.apply();
  });
}
function jl(e, t, n, s, r, i, a, o) {
  var l = (a & yo) !== 0 ? (a & _o) === 0 ? /* @__PURE__ */ ia(n, !1, !1) : Yt(n) : null, c = (a & xo) !== 0 ? Yt(r) : null;
  return {
    v: l,
    i: c,
    e: He(() => (i(t, l ?? n, c ?? r, o), () => {
      e.delete(s);
    }))
  };
}
function $n(e, t, n) {
  if (e.nodes)
    for (var s = e.nodes.start, r = e.nodes.end, i = t && (t.f & at) === 0 ? (
      /** @type {EffectNodes} */
      t.nodes.start
    ) : n; s !== null; ) {
      var a = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ Ct(s)
      );
      if (i.before(s), s === r)
        return;
      s = a;
    }
}
function St(e, t, n) {
  t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
function Ma(e, t, n, s, r) {
  var o;
  V && Gn();
  var i = (o = t.$$slots) == null ? void 0 : o[n], a = !1;
  i === !0 && (i = t.children, a = !0), i === void 0 || i(e, a ? () => s : s);
}
function me(e, t) {
  pa(() => {
    var n = e.getRootNode(), s = (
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
    if (!s.querySelector("#" + t.hash)) {
      const r = wr("style");
      r.id = t.hash, r.textContent = t.code, s.appendChild(r);
    }
  });
}
const Qr = [...` 	
\r\f \v\uFEFF`];
function Fl(e, t, n) {
  var s = e == null ? "" : "" + e;
  if (n) {
    for (var r of Object.keys(n))
      if (n[r])
        s = s ? s + " " + r : r;
      else if (s.length)
        for (var i = r.length, a = 0; (a = s.indexOf(r, a)) >= 0; ) {
          var o = a + i;
          (a === 0 || Qr.includes(s[a - 1])) && (o === s.length || Qr.includes(s[o])) ? s = (a === 0 ? "" : s.substring(0, a)) + s.substring(o + 1) : a = o;
        }
  }
  return s === "" ? null : s;
}
function Bl(e, t) {
  return e == null ? null : String(e);
}
function Mr(e, t, n, s, r, i) {
  var a = (
    /** @type {any} */
    e[Gs]
  );
  if (V || a !== n || a === void 0) {
    var o = Fl(n, s, i);
    (!V || o !== e.getAttribute("class")) && (o == null ? e.removeAttribute("class") : e.className = o), e[Gs] = n;
  } else if (i && r !== i)
    for (var l in i) {
      var c = !!i[l];
      (r == null || c !== !!r[l]) && e.classList.toggle(l, c);
    }
  return i;
}
function Oa(e, t, n, s) {
  var r = (
    /** @type {any} */
    e[qs]
  );
  if (V || r !== t) {
    var i = Bl(t);
    (!V || i !== e.getAttribute("style")) && (i == null ? e.removeAttribute("style") : e.style.cssText = i), e[qs] = t;
  }
  return s;
}
function Ia(e, t, n = !1) {
  if (e.multiple) {
    if (t == null)
      return;
    if (!mr(t))
      return Zo();
    for (var s of e.options)
      s.selected = t.includes(ei(s));
    return;
  }
  for (s of e.options) {
    var r = ei(s);
    if (yl(r, t)) {
      s.selected = !0;
      return;
    }
  }
  (!n || t !== void 0) && (e.selectedIndex = -1);
}
function Wl(e) {
  var t = new MutationObserver(() => {
    Ia(e, e.__value);
  });
  t.observe(e, {
    // Listen to option element changes
    childList: !0,
    subtree: !0,
    // because of <optgroup>
    // Listen to option element value attribute changes
    // (doesn't get notified of select value changes,
    // because that property is not reflected as an attribute)
    attributes: !0,
    attributeFilter: ["value"]
  }), Er(() => {
    t.disconnect();
  });
}
function ei(e) {
  return "__value" in e ? e.__value : e.value;
}
const Hl = Symbol("is custom element"), Vl = Symbol("is html"), Ul = Di ? "link" : "LINK", Xl = Di ? "progress" : "PROGRESS";
function ut(e) {
  if (V) {
    var t = !1, n = () => {
      if (!t) {
        if (t = !0, e.hasAttribute("value")) {
          var s = e.value;
          ne(e, "value", null), e.value = s;
        }
        if (e.hasAttribute("checked")) {
          var r = e.checked;
          ne(e, "checked", null), e.checked = r;
        }
      }
    };
    e[Pi] = n, _t(n), xl();
  }
}
function Tt(e, t) {
  var n = Or(e);
  n.value === (n.value = // treat null and undefined the same for the initial value
  t ?? void 0) || // @ts-expect-error
  // `progress` elements always need their value set when it's `0`
  e.value === t && (t !== 0 || e.nodeName !== Xl) || (e.value = t ?? "");
}
function La(e, t) {
  var n = Or(e);
  n.checked !== (n.checked = // treat null and undefined the same for the initial value
  t ?? void 0) && (e.checked = t);
}
function Gl(e, t) {
  t ? e.hasAttribute("selected") || e.setAttribute("selected", "") : e.removeAttribute("selected");
}
function ne(e, t, n, s) {
  var r = Or(e);
  V && (r[t] = e.getAttribute(t), t === "src" || t === "srcset" || t === "href" && e.nodeName === Ul) || r[t] !== (r[t] = n) && (t === "loading" && (e[zo] = n), n == null ? e.removeAttribute(t) : typeof n != "string" && Ra(e).includes(t) ? e[t] = n : e.setAttribute(t, n));
}
function re(e, t, n) {
  var s = H, r = W;
  let i = V;
  V && Qe(!1), Ae(null), Ue(null);
  try {
    // `style` should use `set_attribute` rather than the setter
    t !== "style" && // Don't compute setters for custom elements while they aren't registered yet,
    // because during their upgrade/instantiation they might add more setters.
    // Instead, fall back to a simple "an object, then set as property" heuristic.
    (ar.has(e.getAttribute("is") || e.nodeName) || // customElements may not be available in browser extension contexts
    !customElements || customElements.get(e.getAttribute("is") || e.nodeName.toLowerCase()) ? Ra(e).includes(t) : n && typeof n == "object") ? e[t] = n : ne(e, t, n == null ? n : String(n));
  } finally {
    Ae(s), Ue(r), i && Qe(!0);
  }
}
function Or(e) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    e[ns] ?? (e[ns] = {
      [Hl]: e.nodeName.includes("-"),
      [Vl]: e.namespaceURI === Ao
    })
  );
}
var ar = /* @__PURE__ */ new Map();
function Ra(e) {
  var t = e.getAttribute("is") || e.nodeName, n = ar.get(t);
  if (n) return n;
  ar.set(t, n = []);
  for (var s, r = e, i = Element.prototype; i !== r; ) {
    s = Mo(r);
    for (var a in s)
      s[a].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      a !== "innerHTML" && a !== "textContent" && a !== "innerText" && n.push(a);
    r = Oi(r);
  }
  return n;
}
function js(e, t) {
  return e === t || (e == null ? void 0 : e[Vt]) === t;
}
function Ir(e = {}, t, n, s) {
  var r = (
    /** @type {ComponentContext} */
    ke.r
  ), i = (
    /** @type {Effect} */
    W
  );
  return pa(() => {
    var a, o;
    return Tr(() => {
      a = o, o = [], Ar(() => {
        js(n(...o), e) || (t(e, ...o), a && js(n(...a), e) && t(null, ...a));
      });
    }), () => {
      let l = i;
      for (; l !== r && l.parent !== null && l.parent.f & Xs; )
        l = l.parent;
      const c = () => {
        o && js(n(...o), e) && t(null, ...o);
      }, u = l.teardown;
      l.teardown = () => {
        c(), u == null || u();
      };
    };
  }), e;
}
function I(e, t, n, s) {
  var w;
  var r = !0, i = (n & To) !== 0, a = (n & Co) !== 0, o = (
    /** @type {V} */
    s
  ), l = !0, c = (
    /** @type {Derived<V> | undefined} */
    void 0
  ), u = () => a && r ? (c ?? (c = /* @__PURE__ */ Rn(
    /** @type {() => V} */
    s
  )), R(c)) : (l && (l = !1, o = a ? Ar(
    /** @type {() => V} */
    s
  ) : (
    /** @type {V} */
    s
  )), o);
  let d;
  if (i) {
    var h = Vt in e || Ri in e;
    d = ((w = Ht(e, t)) == null ? void 0 : w.set) ?? (h && t in e ? (_) => e[t] = _ : void 0);
  }
  var y, p = !1;
  i ? [y, p] = il(() => (
    /** @type {V} */
    e[t]
  )) : y = /** @type {V} */
  e[t], y === void 0 && s !== void 0 && (y = u(), d && (Xo(), d(y)));
  var m;
  if (m = () => {
    var _ = (
      /** @type {V} */
      e[t]
    );
    return _ === void 0 ? u() : (l = !0, _);
  }, (n & Eo) === 0)
    return m;
  if (d) {
    var b = e.$$legacy;
    return (
      /** @type {() => V} */
      (function(_, C) {
        return arguments.length > 0 ? ((!C || b || p) && d(C ? m() : _), _) : m();
      })
    );
  }
  var x = !1, f = ((n & ko) !== 0 ? Rn : Ki)(() => (x = !1, m()));
  i && R(f);
  var v = (
    /** @type {Effect} */
    W
  );
  return (
    /** @type {() => V} */
    (function(_, C) {
      if (arguments.length > 0) {
        const S = C ? R(f) : i ? xt(_) : _;
        return Le(f, S), x = !0, o !== void 0 && (o = S), _;
      }
      return Et && x || (v.f & Re) !== 0 ? f.v : R(f);
    })
  );
}
function ql(e) {
  return new Yl(e);
}
var bt, We;
class Yl {
  /**
   * @param {ComponentConstructorOptions & {
   *  component: any;
   * }} options
   */
  constructor(t) {
    /** @type {any} */
    P(this, bt);
    /** @type {Record<string, any>} */
    P(this, We);
    var i;
    var n = /* @__PURE__ */ new Map(), s = (a, o) => {
      var l = /* @__PURE__ */ ia(o, !1, !1);
      return n.set(a, l), l;
    };
    const r = new Proxy(
      { ...t.props || {}, $$events: {} },
      {
        get(a, o) {
          return R(n.get(o) ?? s(o, Reflect.get(a, o)));
        },
        has(a, o) {
          return o === Ri ? !0 : (R(n.get(o) ?? s(o, Reflect.get(a, o))), Reflect.has(a, o));
        },
        set(a, o, l) {
          return Le(n.get(o) ?? s(o, l), l), Reflect.set(a, o, l);
        }
      }
    );
    L(this, We, (t.hydrate ? Rl : $r)(t.component, {
      target: t.target,
      anchor: t.anchor,
      props: r,
      context: t.context,
      intro: t.intro ?? !1,
      recover: t.recover,
      transformError: t.transformError
    })), (!((i = t == null ? void 0 : t.props) != null && i.$$host) || t.sync === !1) && O(), L(this, bt, r.$$events);
    for (const a of Object.keys(g(this, We)))
      a === "$set" || a === "$destroy" || a === "$on" || ps(this, a, {
        get() {
          return g(this, We)[a];
        },
        /** @param {any} value */
        set(o) {
          g(this, We)[a] = o;
        },
        enumerable: !0
      });
    g(this, We).$set = /** @param {Record<string, any>} next */
    (a) => {
      Object.assign(r, a);
    }, g(this, We).$destroy = () => {
      Na(g(this, We));
    };
  }
  /** @param {Record<string, any>} props */
  $set(t) {
    g(this, We).$set(t);
  }
  /**
   * @param {string} event
   * @param {(...args: any[]) => any} callback
   * @returns {any}
   */
  $on(t, n) {
    g(this, bt)[t] = g(this, bt)[t] || [];
    const s = (...r) => n.call(this, ...r);
    return g(this, bt)[t].push(s), () => {
      g(this, bt)[t] = g(this, bt)[t].filter(
        /** @param {any} fn */
        (r) => r !== s
      );
    };
  }
  $destroy() {
    g(this, We).$destroy();
  }
}
bt = new WeakMap(), We = new WeakMap();
let Pa;
typeof HTMLElement == "function" && (Pa = class extends HTMLElement {
  /**
   * @param {*} $$componentCtor
   * @param {*} $$slots
   * @param {ShadowRootInit | undefined} shadow_root_init
   */
  constructor(t, n, s) {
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
    this.$$ctor = t, this.$$s = n, s && (this.$$shadowRoot = this.attachShadow(s));
  }
  /**
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | AddEventListenerOptions} [options]
   */
  addEventListener(t, n, s) {
    if (this.$$l[t] = this.$$l[t] || [], this.$$l[t].push(n), this.$$c) {
      const r = this.$$c.$on(t, n);
      this.$$l_u.set(n, r);
    }
    super.addEventListener(t, n, s);
  }
  /**
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | AddEventListenerOptions} [options]
   */
  removeEventListener(t, n, s) {
    if (super.removeEventListener(t, n, s), this.$$c) {
      const r = this.$$l_u.get(n);
      r && (r(), this.$$l_u.delete(n));
    }
  }
  async connectedCallback() {
    if (this.$$cn = !0, !this.$$c) {
      let t = function(r) {
        return (i) => {
          const a = wr("slot");
          r !== "default" && (a.name = r), Y(i, a);
        };
      };
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const n = {}, s = Kl(this);
      for (const r of this.$$s)
        r in s && (r === "default" && !this.$$d.children ? (this.$$d.children = t(r), n.default = !0) : n[r] = t(r));
      for (const r of this.attributes) {
        const i = this.$$g_p(r.name);
        i in this.$$d || (this.$$d[i] = ls(i, r.value, this.$$p_d, "toProp"));
      }
      for (const r in this.$$p_d)
        !(r in this.$$d) && this[r] !== void 0 && (this.$$d[r] = this[r], delete this[r]);
      this.$$c = ql({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: n,
          $$host: this
        }
      }), this.$$me = kl(() => {
        Tr(() => {
          var r;
          this.$$r = !0;
          for (const i of hs(this.$$c)) {
            if (!((r = this.$$p_d[i]) != null && r.reflect)) continue;
            this.$$d[i] = this.$$c[i];
            const a = ls(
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
  attributeChangedCallback(t, n, s) {
    var r;
    this.$$r || (t = this.$$g_p(t), this.$$d[t] = ls(t, s, this.$$p_d, "toProp"), (r = this.$$c) == null || r.$set({ [t]: this.$$d[t] }));
  }
  disconnectedCallback() {
    this.$$cn = !1, Promise.resolve().then(() => {
      !this.$$cn && this.$$c && (this.$$c.$destroy(), this.$$me(), this.$$c = void 0);
    });
  }
  /**
   * @param {string} attribute_name
   */
  $$g_p(t) {
    return hs(this.$$p_d).find(
      (n) => this.$$p_d[n].attribute === t || !this.$$p_d[n].attribute && n.toLowerCase() === t
    ) || t;
  }
});
function ls(e, t, n, s) {
  var i;
  const r = (i = n[e]) == null ? void 0 : i.type;
  if (t = r === "Boolean" && typeof t != "boolean" ? t != null : t, !s || !n[e])
    return t;
  if (s === "toAttribute")
    switch (r) {
      case "Object":
      case "Array":
        return t == null ? null : JSON.stringify(t);
      case "Boolean":
        return t ? "" : null;
      case "Number":
        return t ?? null;
      default:
        return t;
    }
  else
    switch (r) {
      case "Object":
      case "Array":
        return t && JSON.parse(t);
      case "Boolean":
        return t;
      // conversion already handled above
      case "Number":
        return t != null ? +t : t;
      default:
        return t;
    }
}
function Kl(e) {
  const t = {};
  return e.childNodes.forEach((n) => {
    t[
      /** @type {Element} node */
      n.slot || "default"
    ] = !0;
  }), t;
}
function ve(e, t, n, s, r, i) {
  let a = class extends Pa {
    constructor() {
      super(e, n, r), this.$$p_d = t;
    }
    static get observedAttributes() {
      return hs(t).map(
        (o) => (t[o].attribute || o).toLowerCase()
      );
    }
  };
  return hs(t).forEach((o) => {
    ps(a.prototype, o, {
      get() {
        return this.$$c && o in this.$$c ? this.$$c[o] : this.$$d[o];
      },
      set(l) {
        var d;
        l = ls(o, l, t), this.$$d[o] = l;
        var c = this.$$c;
        if (c) {
          var u = (d = Ht(c, o)) == null ? void 0 : d.get;
          u ? c[o] = l : c.$set({ [o]: l });
        }
      }
    });
  }), s.forEach((o) => {
    ps(a.prototype, o, {
      get() {
        var l;
        return (l = this.$$c) == null ? void 0 : l[o];
      }
    });
  }), e.element = /** @type {any} */
  a, a;
}
var Jl = /* @__PURE__ */ Z('<span class="lbl"> </span>'), Zl = /* @__PURE__ */ Z('<label class="xi-slider svelte-2n7256"><!> <input type="range" class="svelte-2n7256"/> <span class="val svelte-2n7256"> </span></label>');
const Ql = {
  hash: "svelte-2n7256",
  code: '.xi-slider.svelte-2n7256 {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}input[type="range"].svelte-2n7256 {accent-color:var(--xi-accent, #3b82f6);vertical-align:middle;}.val.svelte-2n7256 {min-width:2.5em;text-align:right;font-variant-numeric:tabular-nums;}'
};
function ec(e, t) {
  ue(t, !0), me(e, Ql);
  let n = I(t, "value", 15, 0), s = I(t, "min", 7, 0), r = I(t, "max", 7, 100), i = I(t, "step", 7, 1), a = I(t, "label", 7, ""), o = I(t, "disabled", 7, !1);
  const l = t.$$host, c = (v) => l.dispatchEvent(new CustomEvent(v, { detail: { value: n() }, bubbles: !0, composed: !0 }));
  function u(v) {
    n(Number(v.target.value)), c("input");
  }
  function d(v) {
    n(Number(v.target.value)), c("change");
  }
  var h = {
    get value() {
      return n();
    },
    set value(v = 0) {
      n(v), O();
    },
    get min() {
      return s();
    },
    set min(v = 0) {
      s(v), O();
    },
    get max() {
      return r();
    },
    set max(v = 100) {
      r(v), O();
    },
    get step() {
      return i();
    },
    set step(v = 1) {
      i(v), O();
    },
    get label() {
      return a();
    },
    set label(v = "") {
      a(v), O();
    },
    get disabled() {
      return o();
    },
    set disabled(v = !1) {
      o(v), O();
    }
  }, y = Zl(), p = F(y);
  {
    var m = (v) => {
      var w = Jl(), _ = F(w, !0);
      z(w), q(() => ie(_, a())), Y(v, w);
    };
    dt(p, (v) => {
      a() && v(m);
    });
  }
  var b = G(p, 2);
  ut(b);
  var x = G(b, 2), f = F(x, !0);
  return z(x), z(y), q(() => {
    ne(b, "min", s()), ne(b, "max", r()), ne(b, "step", i()), Tt(b, n()), b.disabled = o(), ie(f, n());
  }), U("input", b, u), U("change", b, d), Y(e, y), fe(h);
}
De(["input", "change"]);
customElements.define("xi-slider", ve(
  ec,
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
let be = null, we = null;
const tc = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "±", "0", "."];
function nc(e) {
  if (be && be.ownerDocument === e) return be;
  be = e.createElement("div"), be.className = "xi-numpad", be.setAttribute("role", "dialog"), be.setAttribute("aria-label", "numeric keypad"), be.style.cssText = [
    "position:fixed",
    "inset:0",
    "display:none",
    "align-items:center",
    "justify-content:center",
    "background:rgba(0,0,0,.45)",
    "z-index:2147483000"
  ].join(";");
  const t = e.createElement("div");
  t.className = "xi-numpad-card", t.style.cssText = [
    "min-width:16rem",
    "padding:0.75rem",
    "border-radius:10px",
    "background:var(--xi-bg,#fff)",
    "color:var(--xi-fg,#111)",
    "border:1px solid var(--xi-border,#ccc)",
    "box-shadow:0 12px 40px rgba(0,0,0,.4)",
    "font:var(--xi-font,13px system-ui,sans-serif)"
  ].join(";");
  const n = e.createElement("div");
  n.className = "xi-numpad-label", n.style.cssText = "font-size:11px;opacity:.7;min-height:1.2em";
  const s = e.createElement("div");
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
  const r = e.createElement("div");
  r.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:0.4rem";
  const i = (c, u, d) => {
    const h = e.createElement("button");
    return h.type = "button", h.className = u, h.textContent = c, h.style.cssText = [
      "min-height:3rem",
      "font-size:1.15rem",
      "cursor:pointer",
      "color:var(--xi-fg,inherit)",
      "background:var(--xi-bg,#fff)",
      "border:1px solid var(--xi-border,#ccc)",
      "border-radius:8px"
    ].join(";"), h.addEventListener("click", d), h;
  };
  for (const c of tc) r.appendChild(i(c, "xi-numpad-key", () => ti(c, s)));
  const a = e.createElement("div");
  a.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:0.4rem;margin-top:0.4rem", a.appendChild(i("⌫", "xi-numpad-back", () => ti("back", s)));
  const o = i("Cancel", "xi-numpad-cancel", () => ws()), l = i("OK", "xi-numpad-ok", () => sc());
  return l.style.background = "var(--xi-accent,#3b82f6)", l.style.color = "#fff", a.appendChild(o), a.appendChild(l), t.append(n, s, r, a), be.appendChild(t), be.addEventListener("click", (c) => {
    c.target === be && ws();
  }), e.body.appendChild(be), be._parts = { cap: n, disp: s }, be;
}
function ti(e, t) {
  we && (e === "back" ? we.buf = we.buf.slice(0, -1) : e === "±" ? we.buf = we.buf.startsWith("-") ? we.buf.slice(1) : "-" + we.buf : e === "." && we.buf.includes(".") || (we.buf += e), t.textContent = we.buf || "0");
}
function ws() {
  be && (be.style.display = "none"), we = null;
}
function sc() {
  if (!we) return;
  const { buf: e, min: t, max: n, onCommit: s } = we;
  let r = Number(e);
  if (e === "" || e === "-" || Number.isNaN(r)) return ws();
  t != null && r < t && (r = t), n != null && r > n && (r = n), ws(), s == null || s(r);
}
function Da(e = {}) {
  const t = e.document || globalThis.document;
  if (!t || !t.body) return !1;
  const n = nc(t);
  return we = {
    buf: e.value == null || e.value === "" ? "" : String(e.value),
    min: e.min,
    max: e.max,
    onCommit: e.onCommit
  }, n._parts.cap.textContent = e.label || "", n._parts.disp.textContent = we.buf || "0", n.style.display = "flex", !0;
}
var rc = /* @__PURE__ */ Z('<span class="lbl"> </span>'), ic = /* @__PURE__ */ Z('<label class="xi-number svelte-6dpfzu"><!> <input type="number" class="svelte-6dpfzu"/></label>');
const ac = {
  hash: "svelte-6dpfzu",
  code: ".xi-number.svelte-6dpfzu {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}input.svelte-6dpfzu {width:6em;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);accent-color:var(--xi-accent, #3b82f6);}input.svelte-6dpfzu:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function oc(e, t) {
  ue(t, !0), me(e, ac);
  let n = I(t, "value", 15, 0), s = I(t, "min", 7), r = I(t, "max", 7), i = I(t, "step", 7, 1), a = I(t, "label", 7, ""), o = I(t, "disabled", 7, !1), l = I(t, "numpad", 7, !1);
  const c = t.$$host, u = (w) => c.dispatchEvent(new CustomEvent(w, { detail: { value: n() }, bubbles: !0, composed: !0 })), d = (w) => w.target.value === "" ? null : Number(w.target.value);
  function h(w) {
    n(d(w)), u("input");
  }
  function y(w) {
    n(d(w)), u("change");
  }
  function p() {
    o() || l() === !1 || l() === void 0 || Da({
      value: n(),
      min: s(),
      max: r(),
      label: a(),
      onCommit: (w) => {
        n(w), u("change");
      }
    });
  }
  var m = {
    get value() {
      return n();
    },
    set value(w = 0) {
      n(w), O();
    },
    get min() {
      return s();
    },
    set min(w) {
      s(w), O();
    },
    get max() {
      return r();
    },
    set max(w) {
      r(w), O();
    },
    get step() {
      return i();
    },
    set step(w = 1) {
      i(w), O();
    },
    get label() {
      return a();
    },
    set label(w = "") {
      a(w), O();
    },
    get disabled() {
      return o();
    },
    set disabled(w = !1) {
      o(w), O();
    },
    get numpad() {
      return l();
    },
    set numpad(w = !1) {
      l(w), O();
    }
  }, b = ic(), x = F(b);
  {
    var f = (w) => {
      var _ = rc(), C = F(_, !0);
      z(_), q(() => ie(C, a())), Y(w, _);
    };
    dt(x, (w) => {
      a() && w(f);
    });
  }
  var v = G(x, 2);
  return ut(v), z(b), q(() => {
    ne(v, "min", s()), ne(v, "max", r()), ne(v, "step", i()), Tt(v, n()), v.disabled = o();
  }), U("input", v, h), U("change", v, y), Os("focus", v, p), Y(e, b), fe(m);
}
De(["input", "change"]);
customElements.define("xi-number", ve(
  oc,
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
var lc = /* @__PURE__ */ Z('<span class="lbl"> </span>'), cc = /* @__PURE__ */ Z('<div class="xi-stepper svelte-1otz43c"><!> <div class="grp svelte-1otz43c"><button type="button" class="pm svelte-1otz43c" aria-label="decrement">−</button> <input type="number" class="svelte-1otz43c"/> <button type="button" class="pm svelte-1otz43c" aria-label="increment">+</button></div></div>');
const uc = {
  hash: "svelte-1otz43c",
  code: `.xi-stepper.svelte-1otz43c {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.grp.svelte-1otz43c {display:inline-flex;align-items:stretch;}.pm.svelte-1otz43c {\r
    /* big hit targets: kiosk/touch first */min-width:2.2rem;min-height:2.2rem;font-size:1.1rem;line-height:1;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);cursor:pointer;}.pm.svelte-1otz43c:first-child {border-radius:var(--xi-radius, 3px) 0 0 var(--xi-radius, 3px);}.pm.svelte-1otz43c:last-child  {border-radius:0 var(--xi-radius, 3px) var(--xi-radius, 3px) 0;}.pm.svelte-1otz43c:disabled {opacity:0.5;cursor:default;}input.svelte-1otz43c {width:4.5em;text-align:center;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-left:0;border-right:0;accent-color:var(--xi-accent, #3b82f6);-moz-appearance:textfield;}input.svelte-1otz43c::-webkit-outer-spin-button, input.svelte-1otz43c::-webkit-inner-spin-button {-webkit-appearance:none;margin:0;   /* our own +/- replace the native spinners */}input.svelte-1otz43c:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}`
};
function fc(e, t) {
  ue(t, !0), me(e, uc);
  let n = I(t, "value", 15, 0), s = I(t, "min", 7), r = I(t, "max", 7), i = I(t, "step", 7, 1), a = I(t, "label", 7, ""), o = I(t, "disabled", 7, !1), l = I(t, "numpad", 7, !0);
  const c = t.$$host, u = () => c.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 })), d = (k) => (s() != null && k < s() && (k = s()), r() != null && k > r() && (k = r()), k), h = (k) => {
    const $ = Number(i()) || 1, T = s() != null ? Number(s()) : 0;
    return d(T + Math.round((k - T) / $) * $);
  };
  function y(k) {
    o() || (n(h(Number(n() || 0) + k * (Number(i()) || 1))), u());
  }
  function p(k) {
    const $ = k.target.value === "" ? null : Number(k.target.value);
    n($ == null ? $ : h($)), u();
  }
  function m() {
    o() || !l() || Da({
      value: n(),
      min: s(),
      max: r(),
      label: a(),
      onCommit: (k) => {
        n(h(Number(k))), u();
      }
    });
  }
  var b = {
    get value() {
      return n();
    },
    set value(k = 0) {
      n(k), O();
    },
    get min() {
      return s();
    },
    set min(k) {
      s(k), O();
    },
    get max() {
      return r();
    },
    set max(k) {
      r(k), O();
    },
    get step() {
      return i();
    },
    set step(k = 1) {
      i(k), O();
    },
    get label() {
      return a();
    },
    set label(k = "") {
      a(k), O();
    },
    get disabled() {
      return o();
    },
    set disabled(k = !1) {
      o(k), O();
    },
    get numpad() {
      return l();
    },
    set numpad(k = !0) {
      l(k), O();
    }
  }, x = cc(), f = F(x);
  {
    var v = (k) => {
      var $ = lc(), T = F($, !0);
      z($), q(() => ie(T, a())), Y(k, $);
    };
    dt(f, (k) => {
      a() && k(v);
    });
  }
  var w = G(f, 2), _ = F(w), C = G(_, 2);
  ut(C);
  var S = G(C, 2);
  return z(w), z(x), q(() => {
    _.disabled = o(), ne(C, "min", s()), ne(C, "max", r()), ne(C, "step", i()), Tt(C, n()), C.disabled = o(), S.disabled = o();
  }), U("click", _, () => y(-1)), U("change", C, p), Os("focus", C, m), U("click", S, () => y(1)), Y(e, x), fe(b);
}
De(["click", "change"]);
customElements.define("xi-stepper", ve(
  fc,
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
var dc = /* @__PURE__ */ Z('<div class="head svelte-ojl8ms"><span class="lbl"> </span><span class="val svelte-ojl8ms"> </span></div>'), hc = /* @__PURE__ */ Z('<div><!> <div class="track svelte-ojl8ms"><div class="fill svelte-ojl8ms"></div> <input class="h lo svelte-ojl8ms" type="range"/> <input class="h hi svelte-ojl8ms" type="range"/></div></div>');
const pc = {
  hash: "svelte-ojl8ms",
  code: `.xi-range.svelte-ojl8ms {display:block;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-ojl8ms {display:flex;justify-content:space-between;margin-bottom:0.3rem;}.val.svelte-ojl8ms {color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}.track.svelte-ojl8ms {position:relative;height:1.6rem;}.track.svelte-ojl8ms::before {content:"";position:absolute;left:0;right:0;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-border, #ccc);}.fill.svelte-ojl8ms {position:absolute;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-accent, #3b82f6);}\r
  /* Two natives stacked on one track; only the thumbs take pointer events, so\r
     each handle stays independently draggable. */.h.svelte-ojl8ms {position:absolute;left:0;right:0;top:0;width:100%;margin:0;height:1.6rem;background:none;pointer-events:none;-webkit-appearance:none;appearance:none;}.h.svelte-ojl8ms::-webkit-slider-thumb {-webkit-appearance:none;pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;background:var(--xi-accent, #3b82f6);border:2px solid var(--xi-bg, #fff);cursor:pointer;}.h.svelte-ojl8ms::-moz-range-thumb {pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;border:2px solid var(--xi-bg, #fff);background:var(--xi-accent, #3b82f6);cursor:pointer;}.disabled.svelte-ojl8ms {opacity:0.5;}`
};
function mc(e, t) {
  ue(t, !0), me(e, pc);
  let n = I(t, "low", 15, 0), s = I(t, "high", 15, 100), r = I(t, "min", 7, 0), i = I(t, "max", 7, 100), a = I(t, "step", 7, 1), o = I(t, "label", 7, ""), l = I(t, "disabled", 7, !1);
  const c = t.$$host, u = () => c.dispatchEvent(new CustomEvent("change", {
    detail: {
      low: n(),
      high: s(),
      value: { low: n(), high: s() }
    },
    bubbles: !0,
    composed: !0
  })), d = (k) => Math.min(Math.max(Number(k), Number(r())), Number(i()));
  function h(k) {
    n(Math.min(d(k.target.value), Number(s()))), u();
  }
  function y(k) {
    s(Math.max(d(k.target.value), Number(n()))), u();
  }
  const p = (k) => {
    const $ = Number(i()) - Number(r());
    return $ > 0 ? (Number(k) - Number(r())) / $ * 100 : 0;
  };
  var m = {
    get low() {
      return n();
    },
    set low(k = 0) {
      n(k), O();
    },
    get high() {
      return s();
    },
    set high(k = 100) {
      s(k), O();
    },
    get min() {
      return r();
    },
    set min(k = 0) {
      r(k), O();
    },
    get max() {
      return i();
    },
    set max(k = 100) {
      i(k), O();
    },
    get step() {
      return a();
    },
    set step(k = 1) {
      a(k), O();
    },
    get label() {
      return o();
    },
    set label(k = "") {
      o(k), O();
    },
    get disabled() {
      return l();
    },
    set disabled(k = !1) {
      l(k), O();
    }
  }, b = hc();
  let x;
  var f = F(b);
  {
    var v = (k) => {
      var $ = dc(), T = F($), E = F(T, !0);
      z(T);
      var A = G(T), M = F(A);
      z(A), z($), q(() => {
        ie(E, o()), ie(M, `${n() ?? ""} – ${s() ?? ""}`);
      }), Y(k, $);
    };
    dt(f, (k) => {
      o() && k(v);
    });
  }
  var w = G(f, 2), _ = F(w), C = G(_, 2);
  ut(C);
  var S = G(C, 2);
  return ut(S), z(w), z(b), q(
    (k, $) => {
      x = Mr(b, 1, "xi-range svelte-ojl8ms", null, x, { disabled: l() }), Oa(_, `left:${k ?? ""}%; right:${$ ?? ""}%`), ne(C, "min", r()), ne(C, "max", i()), ne(C, "step", a()), Tt(C, n()), C.disabled = l(), ne(C, "aria-label", `${o() ?? ""} low`), ne(S, "min", r()), ne(S, "max", i()), ne(S, "step", a()), Tt(S, s()), S.disabled = l(), ne(S, "aria-label", `${o() ?? ""} high`);
    },
    [() => p(n()), () => 100 - p(s())]
  ), U("input", C, h), U("input", S, y), Y(e, b), fe(m);
}
De(["input"]);
customElements.define("xi-range", ve(
  mc,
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
var vc = /* @__PURE__ */ Z('<span class="lbl"> </span>'), gc = /* @__PURE__ */ Z('<label class="xi-toggle svelte-uvh59"><input type="checkbox" class="svelte-uvh59"/> <!></label>');
const bc = {
  hash: "svelte-uvh59",
  code: ".xi-toggle.svelte-uvh59 {display:inline-flex;align-items:center;gap:0.4rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);cursor:pointer;}input.svelte-uvh59 {accent-color:var(--xi-accent, #3b82f6);}"
};
function yc(e, t) {
  ue(t, !0), me(e, bc);
  let n = I(t, "value", 15, !1), s = I(t, "label", 7, ""), r = I(t, "disabled", 7, !1);
  const i = t.$$host;
  function a(h) {
    n(h.target.checked), i.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var o = {
    get value() {
      return n();
    },
    set value(h = !1) {
      n(h), O();
    },
    get label() {
      return s();
    },
    set label(h = "") {
      s(h), O();
    },
    get disabled() {
      return r();
    },
    set disabled(h = !1) {
      r(h), O();
    }
  }, l = gc(), c = F(l);
  ut(c);
  var u = G(c, 2);
  {
    var d = (h) => {
      var y = vc(), p = F(y, !0);
      z(y), q(() => ie(p, s())), Y(h, y);
    };
    dt(u, (h) => {
      s() && h(d);
    });
  }
  return z(l), q(() => {
    La(c, n()), c.disabled = r();
  }), U("change", c, a), Y(e, l), fe(o);
}
De(["change"]);
customElements.define("xi-toggle", ve(
  yc,
  {
    value: { reflect: !0, type: "Boolean" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
function za(e) {
  let t = e;
  if (typeof e == "string")
    try {
      t = JSON.parse(e);
    } catch {
      t = [];
    }
  return Array.isArray(t) ? t.map((n) => n && typeof n == "object" ? { value: n.value, label: n.label ?? String(n.value) } : { value: n, label: String(n) }) : [];
}
var xc = /* @__PURE__ */ Z('<span class="lbl"> </span>'), wc = /* @__PURE__ */ Z('<label class="opt svelte-oqpoay"><input type="radio" class="svelte-oqpoay"/> <span> </span></label>'), _c = /* @__PURE__ */ Z('<div class="xi-radio svelte-oqpoay" role="radiogroup"><!> <!></div>');
const kc = {
  hash: "svelte-oqpoay",
  code: ".xi-radio.svelte-oqpoay {display:inline-flex;align-items:center;gap:0.75rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}.opt.svelte-oqpoay {display:inline-flex;align-items:center;gap:0.25rem;cursor:pointer;}input.svelte-oqpoay {accent-color:var(--xi-accent, #3b82f6);}"
};
function Ec(e, t) {
  ue(t, !0), me(e, kc);
  let n = I(t, "value", 15, ""), s = I(t, "options", 23, () => []), r = I(t, "label", 7, ""), i = I(t, "disabled", 7, !1), a = I(t, "name", 7, "xi-radio");
  const o = t.$$host, l = /* @__PURE__ */ Rt(() => za(s()));
  function c(m) {
    n(m), o.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var u = {
    get value() {
      return n();
    },
    set value(m = "") {
      n(m), O();
    },
    get options() {
      return s();
    },
    set options(m = []) {
      s(m), O();
    },
    get label() {
      return r();
    },
    set label(m = "") {
      r(m), O();
    },
    get disabled() {
      return i();
    },
    set disabled(m = !1) {
      i(m), O();
    },
    get name() {
      return a();
    },
    set name(m = "xi-radio") {
      a(m), O();
    }
  }, d = _c(), h = F(d);
  {
    var y = (m) => {
      var b = xc(), x = F(b, !0);
      z(b), q(() => ie(x, r())), Y(m, b);
    };
    dt(h, (m) => {
      r() && m(y);
    });
  }
  var p = G(h, 2);
  return $a(p, 17, () => R(l), Aa, (m, b) => {
    var x = wc(), f = F(x);
    ut(f);
    var v = G(f, 2), w = F(v, !0);
    z(v), z(x), q(() => {
      ne(f, "name", a()), Tt(f, R(b).value), La(f, R(b).value === n()), f.disabled = i(), ie(w, R(b).label);
    }), U("change", f, () => c(R(b).value)), Y(m, x);
  }), z(d), Y(e, d), fe(u);
}
De(["change"]);
customElements.define("xi-radio", ve(
  Ec,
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
var Tc = /* @__PURE__ */ Z('<span class="lbl"> </span>'), Cc = /* @__PURE__ */ Z("<option> </option>"), Sc = /* @__PURE__ */ Z('<label class="xi-dropdown svelte-1vsmvm"><!> <select class="svelte-1vsmvm"></select></label>');
const Nc = {
  hash: "svelte-1vsmvm",
  code: ".xi-dropdown.svelte-1vsmvm {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}select.svelte-1vsmvm {padding:0.15rem 0.3rem;}"
};
function Ac(e, t) {
  ue(t, !0), me(e, Nc);
  let n = I(t, "value", 15, ""), s = I(t, "options", 23, () => []), r = I(t, "label", 7, ""), i = I(t, "disabled", 7, !1);
  const a = t.$$host, o = /* @__PURE__ */ Rt(() => za(s()));
  function l(m) {
    n(m.target.value), a.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var c = {
    get value() {
      return n();
    },
    set value(m = "") {
      n(m), O();
    },
    get options() {
      return s();
    },
    set options(m = []) {
      s(m), O();
    },
    get label() {
      return r();
    },
    set label(m = "") {
      r(m), O();
    },
    get disabled() {
      return i();
    },
    set disabled(m = !1) {
      i(m), O();
    }
  }, u = Sc(), d = F(u);
  {
    var h = (m) => {
      var b = Tc(), x = F(b, !0);
      z(b), q(() => ie(x, r())), Y(m, b);
    };
    dt(d, (m) => {
      r() && m(h);
    });
  }
  var y = G(d, 2);
  $a(y, 21, () => R(o), Aa, (m, b) => {
    var x = Cc(), f = F(x, !0);
    z(x);
    var v = {};
    q(() => {
      Gl(x, R(b).value === n()), ie(f, R(b).label), v !== (v = R(b).value) && (x.value = (x.__value = R(b).value) ?? "");
    }), Y(m, x);
  }), z(y);
  var p;
  return Wl(y), z(u), q(() => {
    y.disabled = i(), p !== (p = n()) && (y.value = (y.__value = n()) ?? "", Ia(y, n()));
  }), U("change", y, l), Y(e, u), fe(c);
}
De(["change"]);
customElements.define("xi-dropdown", ve(
  Ac,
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
var $c = /* @__PURE__ */ Z('<input class="xi-text svelte-dcc3jg" type="text"/>');
const Mc = {
  hash: "svelte-dcc3jg",
  code: ".xi-text.svelte-dcc3jg {box-sizing:border-box;width:100%;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.3em 0.5em;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.xi-text.svelte-dcc3jg:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function Oc(e, t) {
  ue(t, !0), me(e, Mc);
  let n = I(t, "value", 15, ""), s = I(t, "placeholder", 7, ""), r = I(t, "disabled", 7, !1);
  const i = t.$$host, a = (d) => i.dispatchEvent(new CustomEvent(d, { detail: { value: n() }, bubbles: !0, composed: !0 }));
  function o(d) {
    n(d.target.value), a("input");
  }
  function l(d) {
    n(d.target.value), a("change");
  }
  var c = {
    get value() {
      return n();
    },
    set value(d = "") {
      n(d), O();
    },
    get placeholder() {
      return s();
    },
    set placeholder(d = "") {
      s(d), O();
    },
    get disabled() {
      return r();
    },
    set disabled(d = !1) {
      r(d), O();
    }
  }, u = $c();
  return ut(u), q(() => {
    Tt(u, n()), ne(u, "placeholder", s()), u.disabled = r();
  }), U("input", u, o), U("change", u, l), Y(e, u), fe(c);
}
De(["input", "change"]);
customElements.define("xi-text", ve(Oc, { value: { reflect: !0 }, placeholder: {}, disabled: {} }, [], [], { mode: "open" }));
var Ic = /* @__PURE__ */ Z('<span class="lbl"> </span>'), Lc = /* @__PURE__ */ Z('<label class="xi-file svelte-ksd8yb"><!> <span class="wrap svelte-ksd8yb"><input type="text" placeholder="path…" class="svelte-ksd8yb"/> <button type="button" class="svelte-ksd8yb">Browse…</button></span></label>');
const Rc = {
  hash: "svelte-ksd8yb",
  code: ".xi-file.svelte-ksd8yb {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-ksd8yb {display:inline-flex;align-items:stretch;gap:0.3rem;min-width:0;}input.svelte-ksd8yb {flex:1;min-width:0;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}input.svelte-ksd8yb:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}button.svelte-ksd8yb {min-height:2.2rem;padding:0 0.7rem;cursor:pointer;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}button.svelte-ksd8yb:disabled {opacity:0.5;cursor:default;}"
};
function Pc(e, t) {
  ue(t, !0), me(e, Rc);
  let n = I(t, "value", 15, ""), s = I(t, "label", 7, ""), r = I(t, "disabled", 7, !1), i = I(t, "accept", 7, "");
  const a = t.$$host, o = (x, f) => a.dispatchEvent(new CustomEvent(x, { detail: f, bubbles: !0, composed: !0 }));
  function l(x) {
    n(x.target.value), o("change", { value: n() });
  }
  function c() {
    r() || o("browse", { value: n(), accept: i() });
  }
  var u = {
    get value() {
      return n();
    },
    set value(x = "") {
      n(x), O();
    },
    get label() {
      return s();
    },
    set label(x = "") {
      s(x), O();
    },
    get disabled() {
      return r();
    },
    set disabled(x = !1) {
      r(x), O();
    },
    get accept() {
      return i();
    },
    set accept(x = "") {
      i(x), O();
    }
  }, d = Lc(), h = F(d);
  {
    var y = (x) => {
      var f = Ic(), v = F(f, !0);
      z(f), q(() => ie(v, s())), Y(x, f);
    };
    dt(h, (x) => {
      s() && x(y);
    });
  }
  var p = G(h, 2), m = F(p);
  ut(m);
  var b = G(m, 2);
  return z(p), z(d), q(() => {
    Tt(m, n()), m.disabled = r(), b.disabled = r();
  }), U("change", m, l), U("click", b, c), Y(e, d), fe(u);
}
De(["change", "click"]);
customElements.define("xi-file", ve(
  Pc,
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
var Dc = /* @__PURE__ */ Z('<span class="lbl"> </span>'), zc = /* @__PURE__ */ Z('<label class="xi-color svelte-yqxoy6"><!> <span class="wrap svelte-yqxoy6"><input type="color" class="svelte-yqxoy6"/> <code class="hex svelte-yqxoy6"> </code></span></label>');
const jc = {
  hash: "svelte-yqxoy6",
  code: `.xi-color.svelte-yqxoy6 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-yqxoy6 {display:inline-flex;align-items:center;gap:0.4rem;}input[type="color"].svelte-yqxoy6 {\r
    /* a big square swatch — touch-friendly, and reads as a colour, not a field */width:2.2rem;height:2.2rem;padding:0;cursor:pointer;background:none;border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.hex.svelte-yqxoy6 {font-variant-numeric:tabular-nums;opacity:0.8;}`
};
function Fc(e, t) {
  ue(t, !0), me(e, jc);
  let n = I(t, "value", 15, "#000000"), s = I(t, "label", 7, ""), r = I(t, "disabled", 7, !1);
  const i = t.$$host, a = (x) => i.dispatchEvent(new CustomEvent(x, { detail: { value: n() }, bubbles: !0, composed: !0 }));
  function o(x) {
    n(x.target.value), a("input");
  }
  function l(x) {
    n(x.target.value), a("change");
  }
  var c = {
    get value() {
      return n();
    },
    set value(x = "#000000") {
      n(x), O();
    },
    get label() {
      return s();
    },
    set label(x = "") {
      s(x), O();
    },
    get disabled() {
      return r();
    },
    set disabled(x = !1) {
      r(x), O();
    }
  }, u = zc(), d = F(u);
  {
    var h = (x) => {
      var f = Dc(), v = F(f, !0);
      z(f), q(() => ie(v, s())), Y(x, f);
    };
    dt(d, (x) => {
      s() && x(h);
    });
  }
  var y = G(d, 2), p = F(y);
  ut(p);
  var m = G(p, 2), b = F(m, !0);
  return z(m), z(y), z(u), q(() => {
    Tt(p, n()), p.disabled = r(), ie(b, n());
  }), U("input", p, o), U("change", p, l), Y(e, u), fe(c);
}
De(["input", "change"]);
customElements.define("xi-color", ve(
  Fc,
  {
    value: { reflect: !0, type: "String" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
function ja() {
  return { scale: 1, panX: 0, panY: 0, imgW: 0, imgH: 0, viewW: 0, viewH: 0 };
}
function Lr(e, t, n) {
  return { x: (t - e.panX) / e.scale, y: (n - e.panY) / e.scale };
}
function Bc(e, t, n) {
  return { x: e.panX + t * e.scale, y: e.panY + n * e.scale };
}
const Wc = 0.05, Hc = 64, Vc = (e) => Math.max(Wc, Math.min(Hc, e));
function or(e) {
  return !e.imgW || !e.imgH || !e.viewW || !e.viewH || (e.scale = Math.min(e.viewW / e.imgW, e.viewH / e.imgH) * 0.95, e.panX = (e.viewW - e.imgW * e.scale) / 2, e.panY = (e.viewH - e.imgH * e.scale) / 2), e;
}
function Uc(e) {
  return e.scale = 1, e.panX = (e.viewW - e.imgW) / 2, e.panY = (e.viewH - e.imgH) / 2, e;
}
function Fa(e, t, n, s) {
  const { x: r, y: i } = Lr(e, t, n);
  return e.scale = Vc(e.scale * s), e.panX = t - r * e.scale, e.panY = n - i * e.scale, e;
}
function Xc(e, t, n) {
  return e.panX += t, e.panY += n, e;
}
var Gc = /* @__PURE__ */ Z('<canvas class="svelte-5zyp3h"></canvas>');
const qc = {
  hash: "svelte-5zyp3h",
  code: ":host {display:block;width:100%;height:100%;}canvas.svelte-5zyp3h {width:100%;height:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:grab;touch-action:none;image-rendering:pixelated;}canvas.svelte-5zyp3h:active {cursor:grabbing;}"
};
function Yc(e, t) {
  ue(t, !0), me(e, qc);
  const n = t.$$host;
  let s;
  const r = ja();
  let i = null, a = null;
  function o() {
    if (!s) return;
    const _ = s.getContext("2d");
    _.imageSmoothingEnabled = !1, _.clearRect(0, 0, s.width, s.height), i && (_.setTransform(r.scale, 0, 0, r.scale, r.panX, r.panY), _.drawImage(i, 0, 0), _.setTransform(1, 0, 0, 1, 0, 0));
  }
  function l() {
    if (!s) return;
    const _ = s.getBoundingClientRect();
    s.width = Math.max(1, Math.round(_.width)), s.height = Math.max(1, Math.round(_.height)), r.viewW = s.width, r.viewH = s.height, o();
  }
  function c(_, C) {
    n.dispatchEvent(new CustomEvent(_, { detail: C, bubbles: !0, composed: !0 }));
  }
  function u(_) {
    return !!_ && typeof _ != "string" && !("dataUrl" in _) && (typeof HTMLImageElement < "u" && _ instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && _ instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && _ instanceof OffscreenCanvas || typeof ImageBitmap < "u" && _ instanceof ImageBitmap);
  }
  function d(_) {
    if (u(_)) {
      h(_);
      return;
    }
    const C = new Image();
    C.onload = () => h(C), C.src = typeof _ == "string" ? _ : _.dataUrl;
  }
  function h(_) {
    const C = !r.imgW;
    i = _, r.imgW = _.naturalWidth || _.width, r.imgH = _.naturalHeight || _.height, a = document.createElement("canvas"), a.width = r.imgW, a.height = r.imgH, a.getContext("2d").drawImage(_, 0, 0), C && or(r), o();
  }
  function y(_) {
    if (!i) return;
    _.preventDefault();
    const C = s.getBoundingClientRect();
    Fa(r, _.clientX - C.left, _.clientY - C.top, _.deltaY < 0 ? 1.15 : 1 / 1.15), o(), c("viewchange", { scale: r.scale });
  }
  let p = null, m = !1;
  function b(_) {
    var C;
    i && (p = { x: _.clientX, y: _.clientY }, m = !1, (C = s.setPointerCapture) == null || C.call(s, _.pointerId));
  }
  function x(_) {
    if (!p) return;
    const C = _.clientX - p.x, S = _.clientY - p.y;
    (C || S) && (m = !0), Xc(r, C, S), p = { x: _.clientX, y: _.clientY }, o();
  }
  function f(_) {
    p && !m && v(_), p = null;
  }
  function v(_) {
    if (!i || !a) return;
    const C = s.getBoundingClientRect(), S = Lr(r, _.clientX - C.left, _.clientY - C.top), k = Math.floor(S.x), $ = Math.floor(S.y);
    let T = null;
    if (k >= 0 && $ >= 0 && k < r.imgW && $ < r.imgH) {
      const E = a.getContext("2d").getImageData(k, $, 1, 1).data;
      T = [E[0], E[1], E[2]];
    }
    c("pixelpick", { x: k, y: $, rgb: T });
  }
  Ms(() => {
    n.setFrame = d, n.fit = () => {
      or(r), o(), c("viewchange", { scale: r.scale });
    }, n.oneToOne = () => {
      Uc(r), o(), c("viewchange", { scale: r.scale });
    }, l();
    const _ = new ResizeObserver(l);
    return _.observe(s), () => _.disconnect();
  });
  var w = Gc();
  Ir(w, (_) => s = _, () => s), Os("wheel", w, y), U("pointerdown", w, b), U("pointermove", w, x), U("pointerup", w, f), Y(e, w), fe();
}
De(["pointerdown", "pointermove", "pointerup"]);
customElements.define("xi-image-viewer", ve(Yc, {}, [], [], { mode: "open" }));
function Kc() {
  let e = null;
  return {
    type: "point",
    onDown(t) {
      e = { x: Math.round(t.x), y: Math.round(t.y) };
    },
    onMove() {
    },
    onUp() {
    },
    onDbl() {
    },
    done() {
      return !!e;
    },
    result() {
      return e ? { ...e } : null;
    },
    draw(t, n) {
      if (!e) return;
      const s = n(e);
      t.fillStyle = "#f59e0b", t.beginPath(), t.arc(s.x, s.y, 4, 0, Math.PI * 2), t.fill();
    }
  };
}
function Jc() {
  let e = null, t = null, n = !1;
  const s = () => ({
    x: Math.round(Math.min(e.x, t.x)),
    y: Math.round(Math.min(e.y, t.y)),
    w: Math.round(Math.abs(e.x - t.x)),
    h: Math.round(Math.abs(e.y - t.y))
  });
  return {
    type: "rect",
    onDown(r) {
      e = { ...r }, t = { ...r }, n = !0;
    },
    onMove(r) {
      n && (t = { ...r });
    },
    onUp(r) {
      n && (t = { ...r }, n = !1);
    },
    onDbl() {
    },
    done() {
      return !!(e && t) && (s().w > 0 || s().h > 0);
    },
    result() {
      return e && t ? s() : null;
    },
    draw(r, i) {
      if (!e || !t) return;
      const a = i(e), o = i(t);
      r.strokeStyle = "#f59e0b", r.lineWidth = 1.5, r.strokeRect(Math.min(a.x, o.x), Math.min(a.y, o.y), Math.abs(o.x - a.x), Math.abs(o.y - a.y));
    }
  };
}
function Zc() {
  let e = [], t = !1;
  return {
    type: "polygon",
    onDown(n) {
      t || e.push([Math.round(n.x), Math.round(n.y)]);
    },
    onMove() {
    },
    onUp() {
    },
    onDbl() {
      e.length >= 3 && (t = !0);
    },
    done() {
      return t && e.length >= 3;
    },
    result() {
      return e.length >= 3 ? { points: e.map((n) => [...n]), closed: t } : null;
    },
    draw(n, s) {
      if (e.length) {
        n.strokeStyle = "#f59e0b", n.fillStyle = "#f59e0b", n.lineWidth = 1.5, n.beginPath(), e.forEach((r, i) => {
          const a = s({ x: r[0], y: r[1] });
          i ? n.lineTo(a.x, a.y) : n.moveTo(a.x, a.y);
        }), t && n.closePath(), n.stroke();
        for (const r of e) {
          const i = s({ x: r[0], y: r[1] });
          n.beginPath(), n.arc(i.x, i.y, 3, 0, Math.PI * 2), n.fill();
        }
      }
    }
  };
}
const lr = { point: Kc, rect: Jc, polygon: Zc };
function id(e, t) {
  lr[e] = t;
}
function ni(e) {
  return lr[e] ? lr[e]() : null;
}
var Qc = /* @__PURE__ */ Z('<div class="xi-editor svelte-7hjyf2"><div class="bar svelte-7hjyf2"><span class="lbl"> </span> <span class="spacer svelte-7hjyf2"></span> <button class="cancel svelte-7hjyf2">Cancel</button> <button class="commit svelte-7hjyf2">Commit</button></div> <canvas class="svelte-7hjyf2"></canvas></div>');
const eu = {
  hash: "svelte-7hjyf2",
  code: ":host {display:block;width:100%;height:100%;}.xi-editor.svelte-7hjyf2 {display:flex;flex-direction:column;height:100%;}.bar.svelte-7hjyf2 {display:flex;align-items:center;gap:0.5rem;padding:0.35rem 0.5rem;font:13px system-ui, sans-serif;background:var(--xi-bar-bg, #1f2937);color:#e5e7eb;}.spacer.svelte-7hjyf2 {flex:1;}button.svelte-7hjyf2 {padding:0.2rem 0.7rem;border:0;border-radius:4px;cursor:pointer;font:inherit;}.commit.svelte-7hjyf2 {background:var(--xi-accent, #6366f1);color:#fff;}.cancel.svelte-7hjyf2 {background:#374151;color:#e5e7eb;}canvas.svelte-7hjyf2 {flex:1;width:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:crosshair;touch-action:none;image-rendering:pixelated;}"
};
function tu(e, t) {
  ue(t, !0), me(e, eu);
  let n = I(t, "tool", 7, "rect"), s = I(t, "label", 7, "");
  const r = t.$$host;
  let i;
  const a = ja();
  let o = null, l = ni(n());
  const c = (N) => Bc(a, N.x, N.y);
  function u() {
    if (!i) return;
    const N = i.getContext("2d");
    N && (N.imageSmoothingEnabled = !1, N.setTransform(1, 0, 0, 1, 0, 0), N.clearRect(0, 0, i.width, i.height), o && (N.setTransform(a.scale, 0, 0, a.scale, a.panX, a.panY), N.drawImage(o, 0, 0), N.setTransform(1, 0, 0, 1, 0, 0)), l && l.draw(N, c));
  }
  function d() {
    if (!i) return;
    const N = i.getBoundingClientRect();
    i.width = Math.max(1, Math.round(N.width)), i.height = Math.max(1, Math.round(N.height)), a.viewW = i.width, a.viewH = i.height, u();
  }
  function h(N) {
    return !!N && typeof N != "string" && !("dataUrl" in N) && (typeof HTMLImageElement < "u" && N instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && N instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && N instanceof OffscreenCanvas || typeof ImageBitmap < "u" && N instanceof ImageBitmap);
  }
  function y(N) {
    if (h(N)) {
      p(N);
      return;
    }
    const ae = new Image();
    ae.onload = () => p(ae), ae.src = typeof N == "string" ? N : N.dataUrl;
  }
  function p(N) {
    const ae = !a.imgW;
    o = N, a.imgW = N.naturalWidth || N.width, a.imgH = N.naturalHeight || N.height, ae && or(a), u();
  }
  function m(N) {
    l = ni(N) || l, u();
  }
  const b = (N) => {
    const ae = i.getBoundingClientRect();
    return Lr(a, N.clientX - ae.left, N.clientY - ae.top);
  };
  function x(N) {
    l && (l.onDown(b(N)), u());
  }
  function f(N) {
    l && N.buttons && (l.onMove(b(N)), u());
  }
  function v(N) {
    l && (l.onUp(b(N)), u());
  }
  function w(N) {
    l && (l.onDbl(b(N)), u());
  }
  function _(N) {
    if (!o) return;
    N.preventDefault();
    const ae = i.getBoundingClientRect();
    Fa(a, N.clientX - ae.left, N.clientY - ae.top, N.deltaY < 0 ? 1.15 : 1 / 1.15), u();
  }
  function C() {
    !l || !l.done() || r.dispatchEvent(new CustomEvent("commit", {
      detail: { tool: l.type, result: l.result() },
      bubbles: !0,
      composed: !0
    }));
  }
  function S() {
    r.dispatchEvent(new CustomEvent("cancel", { detail: {}, bubbles: !0, composed: !0 }));
  }
  Ms(() => {
    r.setFrame = y, r.setTool = m, r.getResult = () => l && l.done() ? l.result() : null, d();
    const N = new ResizeObserver(d);
    return N.observe(i), () => N.disconnect();
  });
  var k = {
    get tool() {
      return n();
    },
    set tool(N = "rect") {
      n(N), O();
    },
    get label() {
      return s();
    },
    set label(N = "") {
      s(N), O();
    }
  }, $ = Qc(), T = F($), E = F(T), A = F(E, !0);
  z(E);
  var M = G(E, 4), B = G(M, 2);
  z(T);
  var X = G(T, 2);
  return Ir(X, (N) => i = N, () => i), z($), q(() => ie(A, s() || n())), U("click", M, S), U("click", B, C), U("pointerdown", X, x), U("pointermove", X, f), U("pointerup", X, v), U("dblclick", X, w), Os("wheel", X, _), Y(e, $), fe(k);
}
De([
  "click",
  "pointerdown",
  "pointermove",
  "pointerup",
  "dblclick"
]);
customElements.define("xi-image-editor", ve(tu, { tool: {}, label: {} }, [], [], { mode: "open" }));
const _n = Object.freeze({
  prefix: "plet/xi.overlay/",
  version: "plet/xi.overlay/$v",
  meta: "plet/xi.overlay/meta",
  draw: "plet/xi.overlay/draw"
}), si = 1, Ba = Object.freeze([
  "point",
  "points",
  "line",
  "polyline",
  "rect",
  "rrect",
  "circle",
  "arc",
  "text",
  "mask"
]), Is = Object.freeze({
  ok: "#22c55e",
  ng: "#ef4444",
  warn: "#f59e0b",
  neutral: "#94a3b8",
  accent: "#38bdf8",
  "accent-2": "#e879f9",
  "accent-3": "#facc15",
  "accent-4": "#a3e635",
  "accent-5": "#fb923c",
  "accent-6": "#2dd4bf",
  "accent-7": "#c084fc",
  "accent-8": "#f472b6",
  halo: "rgba(0,0,0,0.65)",
  labelBg: "rgba(15,23,42,0.82)",
  labelFg: "#f8fafc"
}), nu = Object.freeze({
  bbox: "accent",
  contour: "accent",
  fit: "accent",
  centroid: "accent-2",
  edge: "accent-3",
  caliper: "neutral",
  roi: "neutral",
  inlier: "ok",
  outlier: "warn",
  dimension: "accent-4",
  fail: "ng",
  label: "neutral"
}), Fs = { ok: 1, na: 2, ng: 3 }, ri = Symbol("xi.overlay.options");
function Wa(e) {
  const t = e && typeof e == "object" && e.values && typeof e.values == "object" ? e.values : e;
  if (!t || typeof t != "object" || t[_n.version] !== si) return null;
  const n = st(t[_n.meta]) ? t[_n.meta] : {}, s = Array.isArray(t[_n.draw]) ? t[_n.draw] : [];
  let r = 0;
  const i = [];
  for (const o of s) {
    if (!st(o) || typeof o.target != "string" || !Array.isArray(o.prims)) {
      r++;
      continue;
    }
    const l = [];
    for (const c of o.prims) {
      if (!st(c) || typeof c.k != "string") {
        r++;
        continue;
      }
      l.push({
        ...c,
        id: c.id == null ? "" : String(c.id),
        role: String(c.role ?? ""),
        layer: String(c.layer ?? "")
      });
    }
    i.push({ target: o.target, w: ii(o.w), h: ii(o.h), space: st(o.space) ? o.space : null, prims: l });
  }
  const a = Array.isArray(n.layers) ? n.layers.filter((o) => st(o) && typeof o.id == "string") : [];
  return {
    v: si,
    seq: e == null ? void 0 : e.seq,
    meta: {
      ...n,
      layers: a,
      roles: st(n.roles) ? n.roles : {},
      settings: st(n.settings) ? n.settings : {}
    },
    groups: i,
    invalid: r
  };
}
function Dn(e, t) {
  return e ? t == null ? e.groups[0] || null : e.groups.find((n) => n.target === t) || null : null;
}
function Yn(e = {}) {
  return e && e[ri] ? e : {
    [ri]: !0,
    layers: { ...e.layers || {} },
    roles: { ...e.roles || {} },
    roleColor: { ...e.roleColor || {} },
    ngOnly: !!e.ngOnly,
    keepContext: !!e.keepContext,
    labels: e.labels === "on" || e.labels === "off" ? e.labels : e.labels === !0 ? "on" : e.labels === !1 ? "off" : "auto",
    labelLimit: Number.isFinite(e.labelLimit) ? e.labelLimit : 60,
    lineScale: Number.isFinite(e.lineScale) && e.lineScale > 0 ? e.lineScale : 1,
    highlight: e.highlight == null ? null : String(e.highlight),
    palette: { ...Is, ...e.palette || {} }
  };
}
function cr(e, t, n) {
  if (Object.hasOwn(n.layers, t)) return !!n.layers[t];
  const s = e.meta.layers.find((r) => r.id === t);
  return !(s && s.debug);
}
function Ha(e, t, n = {}) {
  const s = Yn(n), r = Dn(e, t);
  if (!r) return [];
  const i = [];
  for (const a of r.prims) {
    if (!cr(e, a.layer, s) || Object.hasOwn(s.roles, a.role) && !s.roles[a.role]) continue;
    const o = s.ngOnly && a.st !== "ng";
    o && !s.keepContext || i.push({ p: a, faded: o });
  }
  return i;
}
function Mn(e, t = Is) {
  return typeof e != "string" || !e ? null : /^#[0-9a-fA-F]{6}$/.test(e) ? e : Object.hasOwn(t, e) ? t[e] : null;
}
function Va(e, t, n) {
  var r, i, a, o;
  const s = n.palette;
  return Mn(n.roleColor[e.role], s) || (e.st === "ok" || e.st === "ng" ? s[e.st] : e.st === "na" ? s.neutral : null) || Mn((r = e.style) == null ? void 0 : r.stroke, s) || Mn((o = (a = (i = t.meta.roles) == null ? void 0 : i[e.role]) == null ? void 0 : a.style) == null ? void 0 : o.stroke, s) || Mn(nu[e.role], s) || s.accent;
}
function su(e, t, n = {}) {
  const s = Yn(n), r = Dn(e, t), i = r ? r.prims : [], a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
  for (const p of i) {
    a.set(p.layer, (a.get(p.layer) || 0) + 1), o.set(p.role, (o.get(p.role) || 0) + 1);
    let m = l.get(p.id);
    m || l.set(p.id, m = { id: p.id, st: void 0, v: {}, label: void 0 }), p.st && (Fs[p.st] || 0) > (Fs[m.st] || 0) && (m.st = p.st), st(p.v) && Object.assign(m.v, p.v), m.label === void 0 && typeof p.label == "string" && (m.label = p.label);
  }
  const c = e ? e.meta.layers : [], u = c.map((p) => ({
    id: p.id,
    label: String(p.label ?? p.id),
    debug: !!p.debug,
    count: a.get(p.id) || 0,
    visible: e ? cr(e, p.id, s) : !0
  }));
  for (const [p, m] of a)
    c.some((b) => b.id === p) || u.push({ id: p, label: p, debug: !1, count: m, visible: e ? cr(e, p, s) : !0 });
  const d = [...o].map(([p, m]) => {
    var b, x;
    return {
      id: p,
      count: m,
      label: String(((x = (b = e == null ? void 0 : e.meta.roles) == null ? void 0 : b[p]) == null ? void 0 : x.label) ?? p),
      color: e ? Va({ role: p }, e, s) : s.palette.accent,
      verdictOnly: i.filter((f) => f.role === p).every((f) => !!Fs[f.st]),
      visible: !(Object.hasOwn(s.roles, p) && !s.roles[p])
    };
  }), h = { ok: 0, ng: 0, na: 0 };
  for (const p of l.values()) p.st && h[p.st]++;
  const y = i.filter((p) => !Ba.includes(p.k) && !Rr.has(p.k)).length;
  return {
    target: r ? r.target : null,
    w: r ? r.w : 0,
    h: r ? r.h : 0,
    layers: u,
    roles: d,
    objects: [...l.values()],
    status: h,
    settings: e ? e.meta.settings : {},
    units: st(e == null ? void 0 : e.meta.units) ? e.meta.units : {},
    trunc: e == null ? void 0 : e.meta.trunc,
    invalid: e ? e.invalid : 0,
    unsupported: y
  };
}
const Rr = /* @__PURE__ */ new Map();
function ad(e, t) {
  if (Ba.includes(e)) throw new Error(`overlay: "${e}" is a built-in kind`);
  if (typeof t != "function") throw new Error("overlay: draw hook must be a function");
  Rr.set(e, t);
}
function Ua(e = {}) {
  const t = Number.isFinite(e.scale) && e.scale > 0 ? e.scale : 1, n = e.offsetX || 0, s = e.offsetY || 0;
  return { s: t, x: (r) => (r + 0.5) * t + n, y: (r) => (r + 0.5) * t + s };
}
function ru(e, t, n = {}, s = {}) {
  var p, m, b, x;
  const r = Yn(n), i = Ua(s), a = Ha(e, t, r), o = [], l = [], c = Array.isArray(s.reserve) ? s.reserve.slice() : [];
  let u = 0, d = 0;
  const h = a.filter(({ p: f, faded: v }) => !v && typeof f.label == "string" && f.label).length, y = r.labels === "on" || r.labels === "auto" && h <= r.labelLimit;
  for (const { p: f, faded: v } of a) {
    const w = Va(f, e, r), _ = r.highlight !== null && f.id === r.highlight, C = f.st === "ng";
    let S = (Number((p = f.style) == null ? void 0 : p.width) > 0 ? Number(f.style.width) : 1.5) * r.lineScale;
    C && (S *= 1.6), _ && (S += 2);
    const k = {
      id: f.id,
      color: w,
      width: S,
      dash: C ? [6, 3] : (m = f.style) != null && m.dash ? gu(f.style.dash) : null,
      alpha: v ? 0.35 : Number.isFinite((b = f.style) == null ? void 0 : b.alpha) ? vu(f.style.alpha) : 1,
      fill: Mn((x = f.style) == null ? void 0 : x.fill, r.palette),
      highlight: _
    }, $ = o.length;
    let T = null;
    const E = (M) => Number(f[M]), A = (...M) => M.every(Number.isFinite);
    switch (f.k) {
      case "point": {
        if (!A(E("x"), E("y"))) break;
        const M = i.x(E("x")), B = i.y(E("y"));
        o.push({ op: "marker", x: M, y: B, mk: f.mk || "dot", r: Number(f.r) > 0 ? Number(f.r) : 5, ...k }), T = { x: M + 7, y: B - 7, align: "left" };
        break;
      }
      case "points": {
        const M = _s(f.pts);
        if (!M) break;
        for (let B = 0; B < M.length; B += 2)
          o.push({
            op: "marker",
            x: i.x(M[B]),
            y: i.y(M[B + 1]),
            mk: f.mk || "dot",
            r: Number(f.r) > 0 ? Number(f.r) : 3,
            ...k
          });
        M.length && (T = { x: i.x(M[0]) + 6, y: i.y(M[1]) - 6, align: "left" });
        break;
      }
      case "line": {
        if (!A(E("x0"), E("y0"), E("x1"), E("y1"))) break;
        const M = i.x(E("x0")), B = i.y(E("y0")), X = i.x(E("x1")), N = i.y(E("y1"));
        o.push({ op: "line", x0: M, y0: B, x1: X, y1: N, arrow: !!f.arrow, ...k }), T = { x: (M + X) / 2, y: (B + N) / 2 - 6, align: "center" };
        break;
      }
      case "polyline": {
        const M = _s(f.pts);
        if (!M || M.length < 4) break;
        const B = M.map((X, N) => N % 2 ? i.y(X) : i.x(X));
        o.push({ op: "path", pts: B, closed: !!f.closed, ...k }), T = { x: B[0], y: B[1] - 6, align: "left" };
        break;
      }
      case "rect": {
        if (!A(E("x"), E("y"), E("w"), E("h"))) break;
        const M = i.x(E("x")), B = i.y(E("y"));
        o.push({ op: "rect", x: M, y: B, w: E("w") * i.s, h: E("h") * i.s, ...k }), T = { x: M, y: B - 4, align: "left" };
        break;
      }
      case "rrect": {
        if (!A(E("cx"), E("cy"), E("w"), E("h"), E("a"))) break;
        const M = Math.cos(E("a")), B = Math.sin(E("a")), X = E("w") / 2, N = E("h") / 2, ae = [];
        for (const [xn, ze] of [[-X, -N], [X, -N], [X, N], [-X, N]])
          ae.push(i.x(E("cx") + xn * M - ze * B), i.y(E("cy") + xn * B + ze * M));
        o.push({ op: "path", pts: ae, closed: !0, ...k }), T = { x: ae[0], y: ae[1] - 4, align: "left" };
        break;
      }
      case "circle":
      case "arc": {
        if (!A(E("cx"), E("cy"), E("r"))) break;
        const M = f.k === "arc" && A(E("a0"), E("a1")), B = i.x(E("cx")), X = i.y(E("cy")), N = E("r") * i.s;
        o.push({ op: "circle", cx: B, cy: X, r: N, a0: M ? E("a0") : 0, a1: M ? E("a1") : Math.PI * 2, ...k }), T = { x: B, y: X - N - 4, align: "center" };
        break;
      }
      case "text": {
        if (!A(E("x"), E("y")) || typeof f.text != "string") break;
        o.push({
          op: "text",
          x: i.x(E("x")),
          y: i.y(E("y")),
          text: f.text,
          align: f.anchor === "end" ? "right" : f.anchor === "middle" ? "center" : "left",
          ...k
        });
        break;
      }
      default: {
        const M = Rr.get(f.k);
        if (M)
          try {
            const B = M(f, { map: (X, N) => ({ x: i.x(X), y: i.y(N) }), scale: i.s, ...k, faded: v });
            if (Array.isArray(B)) for (const X of B) st(X) && X.op && o.push({ ...k, ...X });
          } catch {
          }
      }
    }
    if (o.length === $) {
      d++;
      continue;
    }
    if (u++, y && T && !v && typeof f.label == "string" && f.label) {
      const M = ou(T, (C ? "✕ " : "") + f.label, s, c, r.labels === "auto" && !_);
      M && l.push({ ...M, color: w, id: f.id, highlight: _ });
    }
  }
  return { ops: o.concat(l), drawn: u, skipped: d };
}
const iu = 15;
function au(e) {
  return Math.ceil(e.length * 6.4) + 10;
}
function ou(e, t, n, s, r) {
  const i = au(t), a = iu, o = e.align === "center" ? e.x - i / 2 : e.align === "right" ? e.x - i : e.x;
  for (const l of [0, a + 6]) {
    let c = o, u = e.y + l;
    Number.isFinite(n.width) && n.width > 0 && (c = Math.max(0, Math.min(c, n.width - i))), Number.isFinite(n.height) && n.height > 0 ? u = Math.max(a, Math.min(u, n.height)) : u = Math.max(a, u);
    const d = { x: c, y: u - a, w: i, h: a };
    if (!(r && s.some((h) => d.x < h.x + h.w && h.x < d.x + d.w && d.y < h.y + h.h && h.y < d.y + d.h)))
      return s.push(d), { op: "label", x: c, y: u, align: "left", text: t };
  }
  return null;
}
function lu(e, t, n = Is) {
  for (const s of t) {
    if (e.save(), e.globalAlpha = s.alpha ?? 1, s.op === "label") {
      fu(e, s, n), e.restore();
      continue;
    }
    if (s.op === "text") {
      e.font = "12px system-ui, sans-serif", e.textAlign = s.align || "left", e.textBaseline = "middle", e.lineWidth = 3, e.strokeStyle = n.halo, e.strokeText(s.text, s.x, s.y), e.fillStyle = s.color, e.fillText(s.text, s.x, s.y), e.restore();
      continue;
    }
    e.beginPath(), cu(e, s), s.fill && (e.fillStyle = s.fill, e.globalAlpha = (s.alpha ?? 1) * 0.25, e.fill(), e.globalAlpha = s.alpha ?? 1), e.lineJoin = "round", e.lineCap = "round", e.setLineDash([]), e.strokeStyle = n.halo, e.lineWidth = s.width + 2, e.stroke(), e.setLineDash(s.dash || []), e.strokeStyle = s.color, e.lineWidth = s.width, e.stroke(), s.op === "line" && s.arrow && uu(e, s), e.restore();
  }
}
function cu(e, t) {
  switch (t.op) {
    case "rect":
      e.rect(t.x, t.y, t.w, t.h);
      break;
    case "line":
      e.moveTo(t.x0, t.y0), e.lineTo(t.x1, t.y1);
      break;
    case "path":
      e.moveTo(t.pts[0], t.pts[1]);
      for (let n = 2; n < t.pts.length; n += 2) e.lineTo(t.pts[n], t.pts[n + 1]);
      t.closed && e.closePath();
      break;
    case "circle":
      e.arc(t.cx, t.cy, Math.max(0, t.r), t.a0 ?? 0, t.a1 ?? Math.PI * 2);
      break;
    case "marker": {
      const { x: n, y: s, r } = t;
      t.mk === "cross" ? (e.moveTo(n - r, s), e.lineTo(n + r, s), e.moveTo(n, s - r), e.lineTo(n, s + r)) : t.mk === "x" ? (e.moveTo(n - r, s - r), e.lineTo(n + r, s + r), e.moveTo(n + r, s - r), e.lineTo(n - r, s + r)) : t.mk === "ring" ? e.arc(n, s, r, 0, Math.PI * 2) : (e.arc(n, s, Math.max(1.5, r / 2), 0, Math.PI * 2), e.fillStyle = t.color, e.fill());
      break;
    }
  }
}
function uu(e, t) {
  const n = Math.atan2(t.y1 - t.y0, t.x1 - t.x0), s = 6 + t.width * 2;
  e.setLineDash([]), e.beginPath(), e.moveTo(t.x1, t.y1), e.lineTo(t.x1 - s * Math.cos(n - 0.45), t.y1 - s * Math.sin(n - 0.45)), e.moveTo(t.x1, t.y1), e.lineTo(t.x1 - s * Math.cos(n + 0.45), t.y1 - s * Math.sin(n + 0.45)), e.stroke();
}
function fu(e, t, n) {
  e.font = `${t.highlight ? "600 " : ""}11px system-ui, sans-serif`, e.textBaseline = "bottom";
  const s = e.measureText(t.text).width, r = 4, i = 15;
  let a = t.align === "center" ? t.x - s / 2 - r : t.align === "right" ? t.x - s - 2 * r : t.x;
  const o = t.y;
  e.fillStyle = n.labelBg, du(e, a, o - i, s + 2 * r, i, 3), e.fill(), e.fillStyle = t.color, e.fillRect(a, o - i, 2, i), e.fillStyle = n.labelFg, e.textAlign = "left", e.fillText(t.text, a + r, o - 2);
}
function du(e, t, n, s, r, i) {
  e.beginPath(), e.moveTo(t + i, n), e.arcTo(t + s, n, t + s, n + r, i), e.arcTo(t + s, n + r, t, n + r, i), e.arcTo(t, n + r, t, n, i), e.arcTo(t, n, t + s, n, i), e.closePath();
}
function hu(e, t, n, s, r = {}, i = {}, a = 6) {
  const o = Yn(r), l = Number.isFinite(i.scale) && i.scale > 0 ? i.scale : 1, c = a / l, u = Ha(e, t, o);
  for (let d = u.length - 1; d >= 0; d--) {
    const { p: h, faded: y } = u[d];
    if (!y && pu(h, n, s, c))
      return h.id;
  }
  return null;
}
function pu(e, t, n, s) {
  const r = (i) => Number(e[i]);
  switch (e.k) {
    case "point":
      return Math.hypot(t - r("x"), n - r("y")) <= s + (Number(e.r) > 0 ? Number(e.r) : 0);
    case "points": {
      const i = _s(e.pts) || [];
      for (let a = 0; a < i.length; a += 2) if (Math.hypot(t - i[a], n - i[a + 1]) <= s) return !0;
      return !1;
    }
    case "line":
      return Bs(t, n, r("x0"), r("y0"), r("x1"), r("y1")) <= s;
    case "polyline": {
      const i = _s(e.pts) || [];
      if (e.closed && i.length >= 6 && bu(t, n, i)) return !0;
      const a = i.length;
      for (let o = 0; o + 3 < a; o += 2) if (Bs(t, n, i[o], i[o + 1], i[o + 2], i[o + 3]) <= s) return !0;
      return !!(e.closed && a >= 4 && Bs(t, n, i[a - 2], i[a - 1], i[0], i[1]) <= s);
    }
    case "rect":
      return t >= r("x") - s && t <= r("x") + r("w") + s && n >= r("y") - s && n <= r("y") + r("h") + s;
    case "rrect": {
      const i = Math.cos(-r("a")), a = Math.sin(-r("a")), o = t - r("cx"), l = n - r("cy"), c = o * i - l * a, u = o * a + l * i;
      return Math.abs(c) <= r("w") / 2 + s && Math.abs(u) <= r("h") / 2 + s;
    }
    case "circle":
      return Math.hypot(t - r("cx"), n - r("cy")) <= r("r") + s;
    case "arc":
      return Math.abs(Math.hypot(t - r("cx"), n - r("cy")) - r("r")) <= s;
    default:
      return !1;
  }
}
function mu(e, t, n) {
  const s = Ua(e);
  return { x: (t - (e.offsetX || 0)) / s.s - 0.5, y: (n - (e.offsetY || 0)) / s.s - 0.5 };
}
function st(e) {
  return !!e && typeof e == "object" && !Array.isArray(e) && !ArrayBuffer.isView(e);
}
function ii(e) {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}
function vu(e) {
  return e < 0 ? 0 : e > 1 ? 1 : e;
}
function _s(e) {
  if (!Array.isArray(e) || e.length % 2) return null;
  for (const t of e) if (!Number.isFinite(t)) return null;
  return e;
}
function gu(e) {
  return Array.isArray(e) ? e.filter(Number.isFinite) : e === "dash" ? [6, 4] : e === "dot" ? [1.5, 3] : null;
}
function Bs(e, t, n, s, r, i) {
  const a = r - n, o = i - s, l = a * a + o * o, c = l > 0 ? Math.max(0, Math.min(1, ((e - n) * a + (t - s) * o) / l)) : 0;
  return Math.hypot(e - (n + c * a), t - (s + c * o));
}
function bu(e, t, n) {
  let s = !1;
  for (let r = 0, i = n.length - 2; r < n.length; i = r, r += 2) {
    const a = n[r], o = n[r + 1], l = n[i], c = n[i + 1];
    o > t != c > t && e < (l - a) * (t - o) / (c - o) + a && (s = !s);
  }
  return s;
}
const yu = {
  ok: "--xi-ov-ok",
  ng: "--xi-ov-ng",
  warn: "--xi-ov-warn",
  neutral: "--xi-ov-neutral",
  accent: "--xi-ov-accent",
  "accent-2": "--xi-ov-accent-2",
  "accent-3": "--xi-ov-accent-3",
  "accent-4": "--xi-ov-accent-4",
  "accent-5": "--xi-ov-accent-5",
  "accent-6": "--xi-ov-accent-6",
  "accent-7": "--xi-ov-accent-7",
  "accent-8": "--xi-ov-accent-8",
  halo: "--xi-ov-halo",
  labelBg: "--xi-ov-label-bg",
  labelFg: "--xi-ov-label-fg"
}, xu = `
  :host { position:absolute; inset:0; display:block; pointer-events:none; }
  :host([interactive]) canvas { pointer-events:auto; cursor:crosshair; }
  canvas { position:absolute; inset:0; width:100%; height:100%; display:block; }
  .legend { position:absolute; left:6px; top:6px; right:6px; display:flex; flex-wrap:wrap;
    gap:4px; align-items:center; pointer-events:none; font:11px/1.2 system-ui,sans-serif; }
  .legend[hidden] { display:none; }
  button { pointer-events:auto; display:inline-flex; align-items:center; gap:4px;
    padding:2px 7px; border-radius:10px; font:inherit; cursor:pointer;
    color:var(--xi-ov-legend-fg, var(--xi-fg, #1f2937));
    background:var(--xi-ov-legend-bg, color-mix(in srgb, var(--xi-bg, #ffffff) 88%, transparent));
    border:1px solid var(--xi-ov-legend-border, var(--xi-border, #cbd5e1)); }
  .sum { font-variant-numeric:tabular-nums; }
  button.vis[aria-pressed=false] { opacity:.55; text-decoration:line-through; }
  button.mode[aria-pressed=true] { background:var(--xi-ov-legend-on-bg, var(--xi-accent, #3b82f6));
    color:var(--xi-ov-legend-on-fg, #fff); border-color:transparent; }
  button:focus-visible { outline:2px solid var(--xi-accent, #3b82f6); outline-offset:1px; }
  i { width:8px; height:8px; border-radius:2px; display:inline-block; }
  b { font-weight:600; }
  .ng { color:var(--xi-ov-ng, #ef4444); }
`;
var Se, xe, dn, Vn, $t, yt, Un, te, Ga, cs, us, ur, fs, qa, Ya;
class Xa extends HTMLElement {
  // legend: null = auto (collapsed below 520 px wide)
  constructor() {
    super();
    P(this, te);
    P(this, Se, null);
    P(this, xe, {});
    P(this, dn, null);
    P(this, Vn, null);
    P(this, $t, null);
    P(this, yt, 0);
    P(this, Un, null);
    const n = this.attachShadow({ mode: "open" }), s = document.createElement("style");
    s.textContent = xu, this.canvas = document.createElement("canvas"), this.legendEl = document.createElement("div"), this.legendEl.className = "legend", this.legendEl.hidden = !0, this.legendEl.setAttribute("role", "toolbar"), this.legendEl.setAttribute("aria-label", "Overlay"), n.append(s, this.canvas, this.legendEl), this.canvas.addEventListener("click", (r) => D(this, te, Ya).call(this, r));
  }
  connectedCallback() {
    typeof ResizeObserver < "u" && !g(this, $t) && (L(this, $t, new ResizeObserver(() => this.render())), g(this, $t).observe(this)), this.render();
  }
  disconnectedCallback() {
    var n;
    (n = g(this, $t)) == null || n.disconnect(), L(this, $t, null);
  }
  attributeChangedCallback() {
    this.render();
  }
  set overlay(n) {
    L(this, Se, n && Array.isArray(n.groups) ? n : Wa(n)), this.render();
  }
  get overlay() {
    return g(this, Se);
  }
  set frame(n) {
    this.overlay = n;
  }
  set target(n) {
    L(this, Vn, n == null ? null : String(n)), this.render();
  }
  get target() {
    var n;
    return g(this, Vn) ?? this.getAttribute("target") ?? ((n = Dn(g(this, Se))) == null ? void 0 : n.target) ?? null;
  }
  set options(n) {
    L(this, xe, { ...n || {} }), this.render();
  }
  get options() {
    return { ...g(this, xe), layers: { ...g(this, xe).layers || {} }, roles: { ...g(this, xe).roles || {} } };
  }
  setOptions(n = {}) {
    const s = { ...g(this, xe), ...n };
    n.layers && (s.layers = { ...g(this, xe).layers || {}, ...n.layers }), n.roles && (s.roles = { ...g(this, xe).roles || {}, ...n.roles }), L(this, xe, s), this.render();
  }
  set view(n) {
    L(this, dn, n || null), this.render();
  }
  get view() {
    return D(this, te, us).call(this);
  }
  describe() {
    return su(g(this, Se), this.target, D(this, te, cs).call(this));
  }
  hitTest(n, s) {
    if (!g(this, Se)) return null;
    const r = this.getBoundingClientRect(), i = D(this, te, us).call(this), a = mu(i, n - r.left, s - r.top);
    return hu(g(this, Se), this.target, a.x, a.y, D(this, te, cs).call(this), i);
  }
  render() {
    if (g(this, yt)) return;
    const n = () => {
      L(this, yt, 0), D(this, te, fs).call(this), D(this, te, ur).call(this);
    };
    typeof requestAnimationFrame == "function" && this.isConnected ? L(this, yt, requestAnimationFrame(n)) : n();
  }
  /** Synchronous paint (tests / screenshots). Returns { drawn, skipped }. */
  paintNow() {
    return g(this, yt) && (cancelAnimationFrame == null || cancelAnimationFrame(g(this, yt)), L(this, yt, 0)), D(this, te, fs).call(this), D(this, te, ur).call(this);
  }
}
Se = new WeakMap(), xe = new WeakMap(), dn = new WeakMap(), Vn = new WeakMap(), $t = new WeakMap(), yt = new WeakMap(), Un = new WeakMap(), te = new WeakSet(), Ga = function() {
  const n = { ...Is };
  if (typeof getComputedStyle != "function" || !this.isConnected) return n;
  const s = getComputedStyle(this);
  for (const [r, i] of Object.entries(yu)) {
    const a = s.getPropertyValue(i).trim();
    a && (n[r] = a);
  }
  return n;
}, cs = function() {
  return Yn({ ...g(this, xe), palette: { ...D(this, te, Ga).call(this), ...g(this, xe).palette || {} } });
}, us = function() {
  const n = this.clientWidth || 0, s = this.clientHeight || 0;
  if (g(this, dn)) return { width: n, height: s, ...g(this, dn) };
  const r = Dn(g(this, Se), this.target);
  return { scale: r && r.w > 0 && n > 0 ? n / r.w : 1, offsetX: 0, offsetY: 0, width: n, height: s };
}, ur = function() {
  var h;
  const n = this.canvas, s = this.clientWidth, r = this.clientHeight, i = typeof devicePixelRatio == "number" && devicePixelRatio > 0 ? devicePixelRatio : 1, a = Math.max(1, Math.round(s * i)), o = Math.max(1, Math.round(r * i));
  n.width !== a && (n.width = a), n.height !== o && (n.height = o);
  const l = (h = n.getContext) == null ? void 0 : h.call(n, "2d");
  if (!l) return { drawn: 0, skipped: 0 };
  if (l.setTransform(1, 0, 0, 1, 0, 0), l.clearRect(0, 0, n.width, n.height), !g(this, Se)) return { drawn: 0, skipped: 0 };
  l.setTransform(i, 0, 0, i, 0, 0);
  const c = D(this, te, cs).call(this), u = D(this, te, us).call(this);
  if (!this.legendEl.hidden && this.legendEl.getBoundingClientRect) {
    const y = this.getBoundingClientRect(), p = this.legendEl.getBoundingClientRect(), m = [...this.legendEl.children].map((b) => b.getBoundingClientRect());
    p.width > 0 && (u.reserve = m.map((b) => ({ x: b.left - y.left, y: b.top - y.top, w: b.width, h: b.height })));
  }
  const d = ru(g(this, Se), this.target, c, u);
  return lu(l, d.ops, c.palette), this.dataset.drawn = String(d.drawn), this.dataset.skipped = String(d.skipped), { drawn: d.drawn, skipped: d.skipped };
}, fs = function() {
  const n = this.legendEl;
  if (n.hidden = !this.hasAttribute("legend") || !g(this, Se), n.hidden) {
    n.replaceChildren();
    return;
  }
  const s = this.describe(), r = g(this, xe), i = (c, u, d, h, y) => {
    const p = document.createElement("button");
    if (p.type = "button", p.className = c, p.setAttribute("aria-pressed", String(!!d)), y) {
      const m = document.createElement("i");
      m.style.background = y, p.append(m);
    }
    return p.append(u), p.addEventListener("click", (m) => {
      m.stopPropagation(), h(), D(this, te, qa).call(this);
    }), p;
  }, a = g(this, Un) ?? (this.clientWidth === 0 || this.clientWidth >= 520), o = document.createElement("button");
  if (o.type = "button", o.className = "sum", o.setAttribute("aria-expanded", String(a)), o.title = a ? "Hide overlay options" : "Show overlay options", o.append(`${s.objects.length} obj`), s.status.ng) {
    const c = document.createElement("b");
    c.className = "ng", c.textContent = ` · ${s.status.ng} NG`, o.append(c);
  }
  r.ngOnly && !a && o.append(" · NG only"), o.append(a ? " ◂" : " ▸"), o.addEventListener("click", (c) => {
    c.stopPropagation(), L(this, Un, !a), D(this, te, fs).call(this);
  });
  const l = [o];
  if (a) {
    for (const u of s.layers)
      l.push(i("vis", `${u.label} ${u.count}`, u.visible, () => this.setOptions({ layers: { [u.id]: !u.visible } })));
    if (s.roles.length > 1)
      for (const u of s.roles)
        l.push(i(
          "vis",
          u.label,
          u.visible,
          () => this.setOptions({ roles: { [u.id]: !u.visible } }),
          u.verdictOnly ? null : u.color
        ));
    const c = r.labels !== "off" && r.labels !== !1;
    l.push(i("vis", "Labels", c, () => this.setOptions({ labels: c ? "off" : "on" }))), l.push(i("mode", "NG only", !!r.ngOnly, () => this.setOptions({ ngOnly: !r.ngOnly })));
  }
  n.replaceChildren(...l);
}, qa = function() {
  this.dispatchEvent(new CustomEvent("overlay-options", { detail: { options: this.options }, bubbles: !0, composed: !0 }));
}, Ya = function(n) {
  var r;
  if (!this.hasAttribute("interactive")) return;
  const s = this.hitTest(n.clientX, n.clientY);
  this.setOptions({ highlight: s !== null && s === g(this, xe).highlight ? null : s }), this.dispatchEvent(new CustomEvent("overlay-pick", {
    detail: { id: s, seq: (r = g(this, Se)) == null ? void 0 : r.seq, x: n.clientX, y: n.clientY },
    bubbles: !0,
    composed: !0
  }));
}, K(Xa, "observedAttributes", ["target", "legend"]);
typeof customElements < "u" && !customElements.get("xi-overlay-layer") && customElements.define("xi-overlay-layer", Xa);
var wu = /* @__PURE__ */ Z('<span class="ico svelte-1v6o256" aria-hidden="true"> </span>'), _u = /* @__PURE__ */ Z("<button><!> <!></button>");
const ku = {
  hash: "svelte-1v6o256",
  code: ".xi-button.svelte-1v6o256 {display:inline-flex;align-items:center;gap:0.4em;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.35em 0.9em;border:1px solid transparent;border-radius:var(--xi-radius, 3px);background:var(--xi-btn-bg, #3b82f6);color:var(--xi-btn-fg, #fff);cursor:pointer;}.xi-button.svelte-1v6o256:hover {background:var(--xi-btn-hover-bg, #2f6fe0);}.xi-button.svelte-1v6o256:focus-visible {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:2px;}.xi-button.secondary.svelte-1v6o256 {background:var(--xi-btn-secondary-bg, #444);color:var(--xi-btn-secondary-fg, #fff);}.xi-button.secondary.svelte-1v6o256:hover {background:var(--xi-btn-secondary-hover-bg, #4f4f4f);}.xi-button.svelte-1v6o256:disabled {opacity:0.5;cursor:default;}.ico.svelte-1v6o256 {font-size:0.9em;line-height:1;}"
};
function Eu(e, t) {
  ue(t, !0), me(e, ku);
  let n = I(t, "secondary", 7, !1), s = I(t, "disabled", 7, !1), r = I(t, "icon", 7, "");
  const i = { add: "＋", play: "▶", "debug-stop": "■", stop: "■" }, a = /* @__PURE__ */ Rt(() => r() ? i[r()] ?? "" : "");
  var o = {
    get secondary() {
      return n();
    },
    set secondary(y = !1) {
      n(y), O();
    },
    get disabled() {
      return s();
    },
    set disabled(y = !1) {
      s(y), O();
    },
    get icon() {
      return r();
    },
    set icon(y = "") {
      r(y), O();
    }
  }, l = _u();
  let c;
  var u = F(l);
  {
    var d = (y) => {
      var p = wu(), m = F(p, !0);
      z(p), q(() => ie(m, R(a))), Y(y, p);
    };
    dt(u, (y) => {
      R(a) && y(d);
    });
  }
  var h = G(u, 2);
  return Ma(h, t, "default", {}), z(l), q(() => {
    c = Mr(l, 1, "xi-button svelte-1v6o256", null, c, { secondary: n() }), l.disabled = s();
  }), Y(e, l), fe(o);
}
customElements.define("xi-button", ve(
  Eu,
  {
    secondary: { reflect: !0, type: "Boolean" },
    disabled: { reflect: !0, type: "Boolean" },
    icon: {}
  },
  ["default"],
  [],
  { mode: "open" }
));
var Tu = /* @__PURE__ */ Z("<span><!></span>");
const Cu = {
  hash: "svelte-e9efnj",
  code: ".xi-badge.svelte-e9efnj {display:inline-flex;align-items:center;font:var(--xi-font, 11px system-ui, sans-serif);font-size:0.85em;line-height:1;padding:0.2em 0.55em;border-radius:var(--xi-radius, 3px);background:var(--xi-badge-bg, #4d4d4d);color:var(--xi-badge-fg, #fff);white-space:nowrap;}.xi-badge.counter.svelte-e9efnj {border-radius:999px;padding:0.2em 0.6em;}"
};
function Su(e, t) {
  ue(t, !0), me(e, Cu);
  let n = I(t, "variant", 7, "");
  var s = {
    get variant() {
      return n();
    },
    set variant(o = "") {
      n(o), O();
    }
  }, r = Tu();
  let i;
  var a = F(r);
  return Ma(a, t, "default", {}), z(r), q(() => i = Mr(r, 1, "xi-badge svelte-e9efnj", null, i, { counter: n() === "counter" })), Y(e, r), fe(s);
}
customElements.define("xi-badge", ve(Su, { variant: { reflect: !0 } }, ["default"], [], { mode: "open" }));
var Nu = /* @__PURE__ */ Z('<div class="xi-trace svelte-1m1z2sd"><span class="lbl"> </span> <canvas class="svelte-1m1z2sd"></canvas> <span class="val svelte-1m1z2sd"> </span></div>');
const Au = {
  hash: "svelte-1m1z2sd",
  code: ".xi-trace.svelte-1m1z2sd {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}canvas.svelte-1m1z2sd {width:120px;height:28px;display:block;}.val.svelte-1m1z2sd {min-width:3em;text-align:right;font-variant-numeric:tabular-nums;}"
};
function $u(e, t) {
  ue(t, !0), me(e, Au);
  let n = I(t, "key", 7, ""), s = I(t, "label", 7, ""), r = I(t, "max", 7, 60);
  const i = t.$$host;
  let a, o = /* @__PURE__ */ qe(null), l = /* @__PURE__ */ qe(xt([]));
  function c() {
    if (!a) return;
    const v = a.getContext && a.getContext("2d");
    if (!v) return;
    const w = a.width = a.clientWidth || 120, _ = a.height = a.clientHeight || 28;
    if (v.clearRect(0, 0, w, _), R(l).length < 2) return;
    const C = Math.min(...R(l)), S = Math.max(...R(l)), k = S - C || 1;
    v.beginPath(), R(l).forEach(($, T) => {
      const E = T / (R(l).length - 1) * (w - 2) + 1, A = _ - 2 - ($ - C) / k * (_ - 4);
      T ? v.lineTo(E, A) : v.moveTo(E, A);
    }), v.strokeStyle = getComputedStyle(i).getPropertyValue("--xi-accent") || "#3b82f6", v.lineWidth = 1.5, v.stroke();
  }
  function u(v) {
    const w = v && v[n()];
    w && (Le(o, w.value, !0), typeof w.value == "number" && Number.isFinite(w.value) && (Le(l, [...R(l), w.value].slice(-r()), !0), c()), i.dispatchEvent(new CustomEvent("sample", { detail: { value: w.value }, bubbles: !0, composed: !0 })));
  }
  Ms(() => {
    i.update = u, Object.defineProperty(i, "latest", { get: () => R(o), configurable: !0 }), Object.defineProperty(i, "history", { get: () => R(l).slice(), configurable: !0 }), c();
  });
  const d = (v) => v == null ? "—" : typeof v == "number" ? Number.isInteger(v) ? v : v.toFixed(3) : String(v);
  var h = {
    get key() {
      return n();
    },
    set key(v = "") {
      n(v), O();
    },
    get label() {
      return s();
    },
    set label(v = "") {
      s(v), O();
    },
    get max() {
      return r();
    },
    set max(v = 60) {
      r(v), O();
    }
  }, y = Nu(), p = F(y), m = F(p, !0);
  z(p);
  var b = G(p, 2);
  Ir(b, (v) => a = v, () => a);
  var x = G(b, 2), f = F(x, !0);
  return z(x), z(y), q(
    (v) => {
      ie(m, s() || n()), ie(f, v);
    },
    [() => d(R(o))]
  ), Y(e, y), fe(h);
}
customElements.define("xi-trace", ve($u, { key: {}, label: {}, max: { type: "Number" } }, [], [], { mode: "open" }));
function ge(e, t) {
  this.b = e, this.o = t || 0, this.dv = new DataView(e.buffer, e.byteOffset, e.byteLength);
}
ge.prototype.u8 = function() {
  return this.b[this.o++];
};
ge.prototype.u16 = function() {
  const e = this.dv.getUint16(this.o, !1);
  return this.o += 2, e;
};
ge.prototype.u32 = function() {
  const e = this.dv.getUint32(this.o, !1);
  return this.o += 4, e;
};
ge.prototype.u64 = function() {
  const e = this.dv.getUint32(this.o, !1), t = this.dv.getUint32(this.o + 4, !1);
  return this.o += 8, e * 4294967296 + t;
};
ge.prototype.str = function(e) {
  const t = new TextDecoder().decode(this.b.subarray(this.o, this.o + e));
  return this.o += e, t;
};
ge.prototype.bin = function(e) {
  const t = this.b.subarray(this.o, this.o + e);
  return this.o += e, t;
};
ge.prototype.i8 = function() {
  const e = this.dv.getInt8(this.o);
  return this.o += 1, e;
};
ge.prototype.i16 = function() {
  const e = this.dv.getInt16(this.o, !1);
  return this.o += 2, e;
};
ge.prototype.i32 = function() {
  const e = this.dv.getInt32(this.o, !1);
  return this.o += 4, e;
};
ge.prototype.i64 = function() {
  const e = this.dv.getInt32(this.o, !1), t = this.dv.getUint32(this.o + 4, !1);
  return this.o += 8, e * 4294967296 + t;
};
ge.prototype.f32 = function() {
  const e = this.dv.getFloat32(this.o, !1);
  return this.o += 4, e;
};
ge.prototype.f64 = function() {
  const e = this.dv.getFloat64(this.o, !1);
  return this.o += 8, e;
};
ge.prototype.arr = function(e) {
  const t = new Array(e);
  for (let n = 0; n < e; n++) t[n] = this.read();
  return t;
};
ge.prototype.map = function(e) {
  const t = {};
  for (let n = 0; n < e; n++) {
    const s = this.read();
    t[s] = this.read();
  }
  return t;
};
ge.prototype.read = function() {
  const e = this.u8();
  if (e <= 127) return e;
  if (e >= 224) return e - 256;
  if (e >= 128 && e <= 143) return this.map(e & 15);
  if (e >= 144 && e <= 159) return this.arr(e & 15);
  if (e >= 160 && e <= 191) return this.str(e & 31);
  switch (e) {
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
      throw new Error("unsupported msgpack byte 0x" + e.toString(16));
  }
};
const Mu = 8;
function Ou(e) {
  if (!(e instanceof Uint8Array) || e.length < 8) throw new Error("blob too short");
  if (e[0] !== 88 || e[1] !== 66 || e[2] !== 68 || e[3] !== 49) throw new Error("bad blob magic");
  const t = (e[4] | e[5] << 8 | e[6] << 16 | e[7] << 24) >>> 0;
  if (8 + t > e.length) throw new Error("blob desc_len overrun");
  const n = 8 + t + 63 & -64;
  if (n > e.length) throw new Error("blob payload_off out of range");
  const s = e.subarray(8, 8 + t), r = new ge(s, 0).read();
  if (!r || typeof r != "object") throw new Error("blob descriptor is not a map");
  return { t: r.t, desc: r, descBytes: s, payload: e.subarray(n) };
}
function Iu(e) {
  const t = e && e.frame || {}, n = {}, s = [], r = [];
  for (const i in t) {
    const a = t[i];
    if (!Array.isArray(a) || a.length !== 2) continue;
    const o = a[0], l = a[1];
    if (o !== Mu) {
      n[i] = l;
      continue;
    }
    if (l instanceof Uint8Array) {
      let c;
      try {
        c = Ou(l);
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
    } else if (l && typeof l == "object" && l.preview && typeof l.preview == "object") {
      const c = l.preview, u = { key: i, w: c.w, h: c.h, c: c.c };
      c.data instanceof Uint8Array && (u.preview = { w: c.w, h: c.h, c: c.c, enc: c.enc, q: c.q, data: c.data }), s.push(u), r.push({ key: i });
    } else
      n[i] = l;
  }
  return { v: 3, channel: e.channel, seq: e.seq, values: n, images: s, blobs: r, frame: t };
}
function Ka(e) {
  if (!e || e.length < 5 || e[0] !== 88 || e[1] !== 69 || e[2] !== 88 || e[3] !== 49) return null;
  let t;
  try {
    t = new ge(e, 4).read();
  } catch (n) {
    return console.warn("XEX1 decode failed", n), null;
  }
  return t && t.v === 3 ? Iu(t) : t;
}
const ai = ["ran", "ok", "ng", "error"], Lu = "<async>", Ru = "<root>", oi = (e, t) => `${e}:${t | 0}`;
function Pu(e) {
  const t = e.files || [], n = (e.scopes || []).map(([m, b], x) => ({ i: x, name: m, parent: b < 0 ? null : b })), s = (m) => {
    const b = [];
    for (let x = m; x != null && x >= 0; x = n[x].parent) b.unshift(n[x]);
    return b;
  };
  for (const m of n)
    m.chain = s(m.i), m.tpl = m.chain.map((b) => b.name).join("/");
  const r = (e.sites || []).map(([m, b, x, f], v) => ({
    i: v,
    f: t[m],
    l: b,
    name: x,
    scope: f < 0 ? null : f,
    key: oi(t[m], b),
    dup: 1
  })), i = /* @__PURE__ */ new Map();
  for (const m of r) {
    const b = `${m.scope}|${m.name}`;
    i.has(b) || i.set(b, []), i.get(b).push(m);
  }
  for (const m of i.values())
    m.sort((b, x) => b.f < x.f ? -1 : b.f > x.f ? 1 : b.l - x.l), m.forEach((b, x) => {
      b.dup = x + 1;
    });
  const a = (m) => m.dup > 1 ? `${m.name}#${m.dup}` : m.name;
  for (const m of r) {
    const b = m.scope == null ? [] : n[m.scope].chain;
    m.tpl = [...b.map((x) => x.name), a(m)].join("/");
  }
  const o = (m, b) => m == null ? "" : n[m].chain.map((x, f) => x.name === Lu ? x.name : `${x.name}[${b[f]}]`).join("/") + "/", l = (e.steps || []).map(([m, b, x, f, v, w], _) => {
    const C = r[m], S = o(C.scope, b);
    return {
      i: _,
      site: m,
      siteKey: C.key,
      f: C.f,
      l: C.l,
      name: C.name,
      tpl: C.tpl,
      chain: b,
      k: x,
      t0: f,
      dt: v,
      s: ai[w] ?? "ran",
      path: S + a(C) + (x > 1 ? `~${x}` : ""),
      prefix: S
    };
  }), c = (e.csites || []).map(([m, b, x, f, v], w) => ({ i: w, f: t[m], l: b, name: x, code: f, unit: v, key: oi(t[m], b) })), u = (e.checks || []).map(([m, b, x, f, v, w], _) => {
    const C = c[m], S = l[b];
    return {
      i: _,
      csite: m,
      siteKey: C.key,
      step: b,
      name: C.name,
      code: C.code,
      unit: C.unit,
      v: x,
      op: f,
      lim: v ?? void 0,
      ok: !!w,
      path: `${S ? S.path : Ru}:${C.name}`
    };
  }), d = (e.vals || []).map(([m, b, x]) => {
    var f;
    return { step: m, path: (f = l[m]) == null ? void 0 : f.path, k: b, v: x };
  }), h = (e.shows || []).map(([m, b, x, f, v]) => {
    var w;
    return { step: m, path: (w = l[m]) == null ? void 0 : w.path, k: b, t: x, w: f, h: v };
  }), y = (e.iters || []).map(([m, b, x, f]) => ({
    scope: m,
    tpl: n[m].tpl,
    chain: b,
    label: x ?? null,
    s: ai[f] ?? "ran",
    prefix: o(m, b)
  })), p = e.verdict;
  return {
    schema: e.schema,
    level: e.level,
    run: e.run,
    runUid: e.run_uid,
    ts: e.ts,
    ref: e.ref ?? null,
    phash: e.phash ?? "",
    file: t[e.file ?? 0],
    files: t,
    scopes: n,
    sites: r,
    csites: c,
    steps: l,
    checks: u,
    vals: d,
    shows: h,
    iters: y,
    verdict: p ? {
      code: p.code,
      msg: p.msg,
      src: p.src,
      step: p.step ?? null,
      check: p.check ?? null,
      path: p.step != null && l[p.step] ? l[p.step].path : null
    } : null,
    trunc: e.trunc ?? null,
    crashed: e.crashed === 1
  };
}
const Ja = "xi.steps";
function Du(e) {
  if (typeof e == "string")
    try {
      const t = JSON.parse(e);
      return t && t.schema === "xi.trace/1" ? zu(t) : !t || t.v !== 1 || !Array.isArray(t.steps) ? void 0 : t;
    } catch {
      return;
    }
}
function zu(e) {
  const t = Pu(e), n = [...t.steps].sort((r, i) => r.t0 - i.t0 || r.i - i.i).map((r) => {
    const i = { p: r.path, f: r.f, l: r.l, s: r.s === "ng" || r.s === "error" ? "ng" : "ok" };
    return r.s === "error" && (i.x = 1), i;
  }), s = { v: 1, run: t.run, steps: n };
  return t.crashed && (s.x = 1), t.trunc && (s.trunc = 1), s;
}
function ju(e) {
  return Du(e && e.trace);
}
const Fu = [88, 69, 88, 49];
function Bu(e, t = Ja) {
  let n;
  if (e instanceof Uint8Array) n = e;
  else if (e instanceof ArrayBuffer) n = new Uint8Array(e);
  else if (e && ArrayBuffer.isView(e)) n = new Uint8Array(e.buffer, e.byteOffset, e.byteLength);
  else return;
  if (n.length < 8) return;
  for (let r = 0; r < 4; r++) if (n[r] !== Fu[r]) return;
  if (!Wu(n.subarray(0, 512), t)) return;
  let s;
  try {
    s = Ka(n);
  } catch {
    return;
  }
  if (!(!s || s.channel !== t))
    return ju(s.values);
}
function Wu(e, t) {
  const n = t.length;
  e: for (let s = 0; s + n <= e.length; s++) {
    for (let r = 0; r < n; r++) if (e[s + r] !== t.charCodeAt(r)) continue e;
    return !0;
  }
  return !1;
}
const Za = (e) => String(e || "").replace(/\\/g, "/").toLowerCase(), Qa = (e) => {
  const t = String(e || "").replace(/\\/g, "/");
  return t.slice(t.lastIndexOf("/") + 1);
}, Hu = (e, t) => `${Za(e)}:${t | 0}`;
function fr(e) {
  return e && e.x === 1 ? e.steps.find((t) => t.x === 1) : void 0;
}
class Vu {
  constructor({ learn: t = !0 } = {}) {
    this.learn = t, this.seeds = [], this.reset();
  }
  /** Forget the runs and what traces taught; seeded nodes stay (re-applied). */
  clearRuns() {
    const t = this.seeds;
    this.reset(), this.seed(t);
  }
  /** Forget everything, seeds included. */
  reset() {
    this.seeds = [], this._clearNodes(), this.shown = void 0, this.crash = void 0, this.crashDismissed = !1;
  }
  /** Replace the seeds (a rescan) and rebuild the node set; runs are kept. */
  reseed(t) {
    if (this.seeds = [], this._clearNodes(), this.seed(t), this.learn && this.shown) for (const n of this.shown.steps) this._site(n.p, n.f, n.l);
  }
  _clearNodes() {
    this.paths = /* @__PURE__ */ new Map(), this.files = /* @__PURE__ */ new Map(), this.version = (this.version || 0) + 1;
  }
  _fileIdx(t) {
    const n = Za(t);
    return this.files.has(n) || this.files.set(n, this.files.size), this.files.get(n);
  }
  _site(t, n, s, r = !1) {
    const i = String(t ?? ""), a = s | 0, o = Hu(n, a);
    let l = this.paths.get(i);
    if (!l) {
      if (!r && !this.learn) return;
      l = { path: i, file: String(n || ""), line: a, fileIdx: this._fileIdx(n), seeded: r, sites: /* @__PURE__ */ new Set([o]) }, this.paths.set(i, l), this.version++;
      return;
    }
    if (!r && l.seeded || l.sites.has(o)) return;
    l.sites.add(o);
    const c = this._fileIdx(n);
    (c < l.fileIdx || c === l.fileIdx && a < l.line) && (l.file = String(n || ""), l.line = a, l.fileIdx = c, this.version++);
  }
  /** Seed known sites (e.g. a host-side static scan): [{p|path|name, f|file, l|line}]. */
  seed(t) {
    for (const n of t || [])
      this.seeds.push(n), this._site(n.p ?? n.path ?? n.name, n.f ?? n.file, n.l ?? n.line, !0);
  }
  /** Fold one trace in. Returns "crash" (a crashed run's trace, now shown),
   *  "run" (a normal run, now shown) or "old": with parallel dispatch a run can
   *  arrive AFTER a newer one — it never replaces the newer shown run (an older
   *  crash still updates the banner if it is the newest crash). Run ids restart
   *  per backend process: hosts call clearRuns() on a restart / recompile. */
  apply(t) {
    const n = Number(t.run), s = t.x === 1;
    if (s && (!this.crash || n > Number(this.crash.run)) && (this.crash = t, this.crashDismissed = !1), this.shown && n < Number(this.shown.run)) return "old";
    for (const r of t.steps) this._site(r.p, r.f, r.l);
    return this.shown = t, s ? "crash" : "run";
  }
  /** Hide the "last crash" banner until the next crash. */
  dismissCrash() {
    this.crashDismissed = !0;
  }
  /** The step an exception escaped from in the latest crashed run (or undefined). */
  crashStep() {
    return fr(this.crash);
  }
  /** The older crash still worth knowing about (not the shown run, not dismissed). */
  bannerCrash() {
    const t = this.crash;
    return t && !this.crashDismissed && (!this.shown || t.run !== this.shown.run) ? t : void 0;
  }
  /** Paths marked at more than one site: [{path, sites}] (a host may warn). */
  dupes() {
    return [...this.paths.values()].filter((t) => t.sites.size > 1).map((t) => ({ path: t.path, sites: t.sites.size }));
  }
  /** Steps of the shown run whose path is no node (learn:false hosts list them). */
  unmatched() {
    return this.shown ? this.shown.steps.filter((t) => !this.paths.has(String(t.p ?? ""))) : [];
  }
  /** Nodes in code order (file first-seen, then line), one per path, each with
   *  its status from the SHOWN run: "ok" | "ng" | "none", and `threw` when the
   *  shown run is a crashed one and threw in that step. A path listed at two
   *  sites is "ng" (threw) if either is. */
  nodes() {
    const t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Set(), s = this.shown;
    if (s) for (const r of s.steps) {
      const i = String(r.p ?? "");
      r.s === "ng" ? t.set(i, "ng") : t.has(i) || t.set(i, "ok"), s.x === 1 && r.x === 1 && n.add(i);
    }
    return [...this.paths.values()].sort((r, i) => r.fileIdx - i.fileIdx || r.line - i.line).map((r) => ({
      key: r.path,
      path: r.path,
      name: r.path,
      file: r.file,
      base: Qa(r.file),
      line: r.line,
      sites: r.sites.size,
      status: t.get(r.path) || "none",
      threw: n.has(r.path)
    }));
  }
}
const Uu = "zh-TW";
function Ls(e) {
  return /^zh\b/i.test(String(e || "").trim()) ? "zh-TW" : "en";
}
const Xu = {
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
  "hmi.empty": '還沒有步驟。收到 <code>{sink}</code> 實例的第一筆 <code>{channel}</code> 紀錄後就會出現 — 腳本需要 <code>XI_STEP_RUN()</code> 和 <code>XI_STEP("…")</code> 標記。',
  "seat.control": "控制",
  "seat.observer": "觀察",
  "seat.take": "取得控制",
  "seat.confirm": "另一個連線目前持有控制權。仍要強制取得嗎？對方會變成唯讀。",
  "seat.tip.control": "本連線持有控制權，可變更設定。",
  "seat.tip.observer": "觀察模式：唯讀，無法變更設定（請先取得控制）。"
}, Gu = {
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
  "hmi.empty": 'No steps yet. They appear with the first <code>{channel}</code> trace from the <code>{sink}</code> instance — the script needs <code>XI_STEP_RUN()</code> + <code>XI_STEP("…")</code> markers.',
  "seat.control": "Control",
  "seat.observer": "Observer",
  "seat.take": "Take control",
  "seat.confirm": "Another connection holds control. Take it anyway? It becomes read-only.",
  "seat.tip.control": "This connection holds control and can change settings.",
  "seat.tip.observer": "Observer: read-only — settings cannot be changed until you take control."
}, li = { "zh-TW": Xu, en: Gu }, qu = (e) => e === "zh-TW" || e === "en" ? e : Ls(e), Yu = (e) => e && typeof e == "object" && typeof e.key == "string";
function Je(e, t, n) {
  const s = qu(e), r = li[s][t] ?? li[Uu][t];
  return r == null ? t : n ? r.replace(/\{(\w+)\}/g, (i, a) => {
    if (!(a in n)) return i;
    const o = n[a];
    return Yu(o) ? Je(s, o.key, o.args) : String(o ?? "");
  }) : r;
}
const ci = /* @__PURE__ */ new WeakMap(), dr = (e) => {
  const t = e && e.ws;
  if (!t) return "";
  let n = ci.get(t);
  return n || (n = "web-" + Math.random().toString(36).slice(2), ci.set(t, n)), n;
};
let Ku = 0;
const Ju = () => Math.random().toString(36).slice(2, 10), Zu = `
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
`, Qu = { ok: "✓", ng: "✕", none: "–" };
class ef extends HTMLElement {
  static get observedAttributes() {
    return ["lang"];
  }
  attributeChangedCallback(t, n, s) {
    t === "lang" && n !== s && (this._builtVersion = -1, this._schedule());
  }
  /** The UI language: the `lang` attribute, else navigator.language (zh-* → zh-TW, else en). */
  get locale() {
    return Ls(this.getAttribute("lang") || globalThis.navigator && globalThis.navigator.language || "en");
  }
  _t(t, n) {
    return Je(this.locale, t, n);
  }
  constructor() {
    super(), this._model = new Vu(), this._offs = [], this._client = null, this._owner = "xi-step-map#" + ++Ku + "-" + Ju(), this._subscribedOn = null, this._conn = "none", this._stale = !1, this._note = null, this._builtVersion = -1, this._btns = /* @__PURE__ */ new Map(), this._raf = 0;
    const t = this.attachShadow({ mode: "open" });
    t.innerHTML = `<style>${Zu}</style><div class="wrap">
      <div class="bar"><span class="run"></span><span class="pill"></span><span class="note"></span></div>
      <div class="crash"></div><div class="body"></div></div>`, this._wrap = t.querySelector(".wrap"), this._runEl = t.querySelector(".run"), this._pill = t.querySelector(".pill"), this._noteEl = t.querySelector(".note"), this._crashEl = t.querySelector(".crash"), this._body = t.querySelector(".body"), this._body.addEventListener("click", (n) => {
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
    return this.getAttribute("channel") || Ja;
  }
  connectedCallback() {
    this._client && !this._offs.length && (this.client = this._client), this._render();
  }
  disconnectedCallback() {
    this._offs.forEach((t) => t()), this._offs = [], this._unsubscribe(this._client), this._raf && ((globalThis.cancelAnimationFrame || clearTimeout)(this._raf), this._raf = 0);
  }
  // ---- transport -----------------------------------------------------------
  get client() {
    return this._client;
  }
  set client(t) {
    if (this._offs.forEach((n) => n()), this._offs = [], this._client && this._client !== t && this._unsubscribe(this._client), this._client = t || null, this._conn = "none", !t || !this.isConnected) {
      this._schedule();
      return;
    }
    this._offs.push(
      t.onBinary((n) => this.feedFrame(n)),
      t.onOpen(() => {
        this._conn = "open", this._subscribe(), this._schedule();
      }),
      t.onClose(() => {
        this._conn = "closed", this._model.shown && (this._stale = !0), this._schedule();
      })
    ), typeof t.onEvent == "function" && this._offs.push(t.onEvent((n) => {
      n && n.name === "compile_finished" && n.data && n.data.ok !== !1 && (this._model.clearRuns(), this._stale = !1, this._schedule());
    })), t.ws && t.ws.readyState === 1 && (this._conn = "open", this._subscribe()), this._schedule();
  }
  async _subscribe() {
    const t = this._client;
    if (t) {
      this._subscribedOn = t;
      try {
        const n = await t.exchange(this.sink, {
          command: "subscribe",
          channels: [this.channel],
          owner: this._owner,
          session: dr(t)
        });
        if (t !== this._client) return;
        this._note = n && n.ok === !1 ? { key: "hmi.refused", args: { sink: this.sink } } : null;
      } catch (n) {
        if (t !== this._client) return;
        this._note = { key: "hmi.noSink", args: { sink: this.sink, err: n && n.message || n } };
      }
      this._schedule();
    }
  }
  // Release this element's ref (fire-and-forget; nothing to do on a closed
  // socket: the next connection's session drops it on the expose side).
  _unsubscribe(t) {
    !t || this._subscribedOn !== t || !t.ws || t.ws.readyState !== 1 || (this._subscribedOn = null, Promise.resolve().then(() => t.exchange(this.sink, {
      command: "unsubscribe",
      channels: [this.channel],
      owner: this._owner,
      session: dr(t)
    })).catch(() => {
    }));
  }
  // ---- data ----------------------------------------------------------------
  /** A raw binary frame; returns true when it was an xi.steps trace. */
  feedFrame(t) {
    const n = Bu(t, this.channel);
    return n ? (this.feedTrace(n), !0) : !1;
  }
  feedTrace(t) {
    !t || !Array.isArray(t.steps) || (this._stale && this._model.shown && Number(t.run) < Number(this._model.shown.run) && this._model.clearRuns(), this._model.apply(t) !== "old" && (this._stale = !1), this._schedule());
  }
  set markers(t) {
    this._model.seed(t), this._schedule();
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
  _nodeByKey(t) {
    return this._model.nodes().find((n) => n.key === t);
  }
  // ---- render --------------------------------------------------------------
  _schedule() {
    if (this._raf) return;
    const t = globalThis.requestAnimationFrame || ((n) => setTimeout(n, 16));
    this._raf = t(() => {
      this._raf = 0, this._render();
    });
  }
  _render() {
    const t = this._model, n = t.shown, s = t.nodes();
    this._builtVersion !== t.version && this._build(s);
    for (const d of s) {
      const h = this._btns.get(d.key);
      if (!h) continue;
      h.className = `node ${d.status}` + (d.threw ? " threw" : ""), h.querySelector(".ic").textContent = Qu[d.status];
      const y = this._t(`hmi.${d.status}`) + (d.threw ? this._t("hmi.threw") : "");
      h.title = `${d.path} — ${y}
${d.file}:${d.line}`, h.setAttribute("aria-label", `${d.path}: ${y}`);
    }
    const r = n ? n.steps.filter((d) => d.s === "ng" && d.x !== 1).length : 0, i = fr(n), a = (d, h) => this._t(d, h);
    this._runEl.textContent = n ? a("hmi.run", { run: n.run, n: n.steps.length }) + (n.x === 1 ? i ? a("hmi.threwIn", { step: i.p }) : a("hmi.threwBefore") : r ? a("hmi.ngCount", { n: r }) : a("hmi.allOk")) : a("hmi.noRun");
    const o = this._stale ? this._conn === "open" ? ["stale", "staleWaiting"] : ["down", "downStale"] : this._conn === "closed" ? ["down", "down"] : this._conn === "open" ? n ? ["live", "live"] : ["waiting", "waiting"] : n ? ["live", "fed"] : ["waiting", this._client ? "connecting" : "noSource"];
    this._pill.className = `pill ${o[0]}`, this._pill.textContent = a(`hmi.pill.${o[1]}`), this._wrap.classList.toggle("stale", this._stale);
    const l = this._note ? a(this._note.key, this._note.args) : "";
    this._noteEl.textContent = l + (n && n.trunc ? (l ? " · " : "") + a("hmi.trunc") : "");
    const c = t.bannerCrash(), u = fr(c);
    this._crashEl.classList.toggle("on", !!c), this._crashEl.textContent = c ? a("hmi.crash", { run: c.run, where: u ? a("hmi.crashIn", { step: u.p, file: Qa(u.f), line: u.l }) : a("hmi.threwBefore") }) : "";
  }
  _build(t) {
    this._builtVersion = this._model.version, this._btns.clear();
    const n = this.ownerDocument || document;
    if (this._body.replaceChildren(), !t.length) {
      const i = n.createElement("div");
      i.className = "empty", i.innerHTML = this._t("hmi.empty", { channel: ui(this.channel), sink: ui(this.sink) }), this._body.appendChild(i);
      return;
    }
    const s = n.createElement("section"), r = n.createElement("div");
    r.className = "grid";
    for (const i of t) {
      const a = n.createElement("button");
      a.type = "button", a.dataset.key = i.key, a.innerHTML = '<span class="ic"></span><span class="nm"></span><span class="loc"></span>', a.querySelector(".nm").textContent = i.name, a.querySelector(".loc").textContent = `${i.base}:${i.line}`, r.appendChild(a), this._btns.set(i.key, a);
    }
    s.appendChild(r), this._body.appendChild(s);
  }
}
const ui = (e) => String(e).replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
customElements.get("xi-step-map") || customElements.define("xi-step-map", ef);
const tf = 4003, nf = /\d+\.\d+\.\d+/, eo = /single-client-busy|connection-limit/i;
function fi(e, t) {
  const n = e && typeof e.code == "number" ? e.code : null, s = e && e.reason || "";
  return t && t.busy ? { busy: !0, code: n, reason: t.reason || "connection-limit" } : n === tf || eo.test(s) ? { busy: !0, code: n, reason: s || "connection-limit" } : { busy: !1, code: n, reason: s };
}
class od {
  /**
   * @param {string} url  e.g. "ws://127.0.0.1:7823/"
   * @param {{WebSocketImpl?: any, role?: "observer"}} [opts]  inject a WebSocket impl
   *   (node tests); `role: "observer"` asks the backend NOT to give this connection the
   *   control seat even when it is free (a viewer such as an HMI) — it is sent as
   *   `?role=observer` on the upgrade URL.
   */
  constructor(t, n = {}) {
    if (this.url = n.role === "observer" && !/[?&]role=/.test(t) ? t + (t.includes("?") ? "&" : "?") + "role=observer" : t, this.conn = null, this.role = null, this._WS = n.WebSocketImpl || (typeof WebSocket < "u" ? WebSocket : null), !this._WS) throw new Error("no WebSocket implementation (pass opts.WebSocketImpl in node)");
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
  connect(t = {}) {
    const { retry: n } = t;
    if (!n) return this._connectOnce(t);
    const s = Math.max(1, Number(n.attempts) || 1), r = Math.max(0, Number(n.delayMs) || 0), i = n.busy !== !1;
    return (async () => {
      let a;
      for (let o = 1; o <= s; o++)
        try {
          return await this._connectOnce(t);
        } catch (l) {
          if (a = l, !(l && l.beforeOpen && (i || !l.busy)) || o >= s) throw l;
          r > 0 && await new Promise((u) => setTimeout(u, r));
        }
      throw a;
    })();
  }
  // One connection attempt — the original single-shot connect. `connect()` wraps
  // this with the optional retry loop; everything else calls it directly.
  _connectOnce(t = {}) {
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
          busy: u && u.statusCode === 503 && eo.test(d || "")
        };
        try {
          typeof r.terminate == "function" ? r.terminate() : r.close();
        } catch {
        }
      }), r.onmessage = (c) => this._onMessage(c);
      let o = !1;
      const l = (c) => {
        if (o) return;
        o = !0;
        const u = fi(c, a);
        this._emit("close", u);
        const d = new Error(u.busy ? "single-client-busy: the backend has no free connection slot" : "connection failed before open");
        d.busy = u.busy, d.reason = u.reason, d.code = u.code, d.beforeOpen = !0, s(d);
      };
      r.onerror = () => {
        for (const { reject: c } of this._pending.values()) c(new Error("socket error"));
        this._pending.clear(), i || l(null);
      }, r.onclose = (c) => {
        for (const { reject: u } of this._pending.values()) u(new Error("socket closed"));
        if (this._pending.clear(), !i) {
          l(c);
          return;
        }
        this._emit("close", fi(c, a));
      }, r.onopen = async () => {
        i = !0, this._emit("open", { url: this.url });
        try {
          if (t.checkVersion) {
            const c = await this.cmd("version"), u = c && c.version, d = t.checkVersion === !0 ? nf : t.checkVersion;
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
  _onMessage(t) {
    const n = t.data;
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
    s.type === "event" && this._trackSeat(s), this._listeners[s.type] && this._emit(s.type, s);
  }
  // Keep this.conn / this.role in step with the backend's seat events (before any
  // listener runs, so a handler reading client.role sees the new value).
  _trackSeat(t) {
    const n = t.data || {};
    t.name === "hello" && typeof n.conn == "number" ? (this.conn = n.conn, this.role = n.role === "control" ? "control" : "observer", this.controller = typeof n.controller == "number" ? n.controller : 0) : t.name === "control_changed" && this.conn !== null && (this.controller = typeof n.controller == "number" ? n.controller : this.controller, this.role = n.controller === this.conn ? "control" : "observer");
  }
  _parseData(t) {
    if (typeof t != "string") return t;
    const n = t.trim();
    if (n.startsWith("{") || n.startsWith("["))
      try {
        return JSON.parse(n);
      } catch {
      }
    return t;
  }
  // --- request/response ---------------------------------------------------
  cmd(t, n) {
    const s = ++this._id;
    return new Promise((r, i) => {
      this._pending.set(s, { resolve: r, reject: i });
      const a = { type: "cmd", id: s, name: t };
      n !== void 0 && (a.args = n);
      try {
        this.ws.send(JSON.stringify(a));
      } catch (o) {
        this._pending.delete(s), i(o);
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
  getInstanceDef(t) {
    return this.cmd("get_instance_def", { name: t });
  }
  setInstanceDef(t, n) {
    return this.cmd("set_instance_def", { name: t, def: n });
  }
  exchange(t, n) {
    return this.cmd("exchange_instance", { name: t, cmd: n });
  }
  // Single-parameter set (doc 31): a named script param → raw JSON value; the
  // plugin validates (rsp ok / error). Used by the manifest param-panel.
  setParam(t, n) {
    return this.cmd("set_param", { name: t, value: n });
  }
  getState(t) {
    return this.cmd("get_state", { name: t });
  }
  prepareInstance(t, n, s) {
    const r = { name: t, def: n };
    return s !== void 0 && (r.folder = s), this.cmd("prepare_instance", r);
  }
  // sel: { instances?, group?, plugin? }
  commitGroup(t) {
    return this.cmd("commit_group", t);
  }
  run(t) {
    return this.cmd("run", t);
  }
  // Take the control seat (ws-protocol.md "Seats"). Resolves {conn, role, previous};
  // rejects when another connection holds it and `force` is not set. force demotes the
  // current controller to observer.
  claimControl(t = !1) {
    return this.cmd("claim_control", t ? { force: !0 } : {});
  }
  // --- subscriptions (return an unsubscribe fn) ---------------------------
  on(t, n) {
    const s = this._listeners[t];
    if (!s) throw new Error(`unknown event type: ${t}`);
    return s.add(n), () => s.delete(n);
  }
  onInstances(t) {
    return this.on("instances", t);
  }
  onLog(t) {
    return this.on("log", t);
  }
  onEvent(t) {
    return this.on("event", t);
  }
  // Raw binary passthrough: handler(data) gets the ArrayBuffer/Buffer untouched.
  onBinary(t) {
    return this.on("binary", t);
  }
  // Connection lifecycle. onOpen(cb): cb({url}). onClose(cb): cb({busy, code,
  // reason}) — `busy` true means single-client rejection (retry when they leave).
  onOpen(t) {
    return this.on("open", t);
  }
  onClose(t) {
    return this.on("close", t);
  }
  _emit(t, n) {
    for (const s of this._listeners[t])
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
  terminate(t = "socket terminated") {
    const n = [...this._pending.values()];
    this._pending.clear();
    const s = this.ws;
    try {
      s && (typeof s.terminate == "function" ? s.terminate() : s.close());
    } catch {
    }
    for (const { reject: r } of n) r(new Error(t));
  }
}
class ld {
  constructor() {
    this.reset();
  }
  /** Forget everything (connection lost / not yet greeted). */
  reset() {
    this.conn = null, this.role = null, this.controller = 0;
  }
  /** Feed one backend `event` message ({type:"event", name, data}). Returns true if state changed. */
  onEvent(t) {
    const n = t && t.data || {}, s = `${this.conn}|${this.role}|${this.controller}`;
    return t && t.name === "hello" && typeof n.conn == "number" ? (this.conn = n.conn, this.role = n.role === "control" ? "control" : "observer", this.controller = typeof n.controller == "number" ? n.controller : this.role === "control" ? n.conn : 0) : t && t.name === "control_changed" && this.conn !== null && typeof n.controller == "number" && (this.controller = n.controller, this.role = n.controller === this.conn ? "control" : "observer"), s !== `${this.conn}|${this.role}|${this.controller}`;
  }
  /** Greeted by a backend that speaks seats (an older backend sends no conn/role). */
  get known() {
    return this.role !== null;
  }
  get isControl() {
    return this.role === "control";
  }
  /** Another connection holds the seat — taking it needs force (and a confirmation). */
  get heldByOther() {
    return this.known && !this.isControl && this.controller !== 0;
  }
  /** Writes (set_param, run, commit, …) are refused by the backend. */
  get readOnly() {
    return this.known && !this.isControl;
  }
  /** Args for the claim_control command that takes the seat from the current state. */
  claimArgs() {
    return this.heldByOther ? { force: !0 } : {};
  }
  /**
   * Everything the header needs, localized.
   * @returns {{visible:boolean, kind:"control"|"observer"|"unknown", label:string,
   *   button:boolean, buttonText:string, confirm:string|null, tooltip:string}}
   */
  view(t) {
    return this.known ? this.isControl ? {
      visible: !0,
      kind: "control",
      label: Je(t, "seat.control"),
      button: !1,
      buttonText: "",
      confirm: null,
      tooltip: Je(t, "seat.tip.control")
    } : {
      visible: !0,
      kind: "observer",
      label: Je(t, "seat.observer"),
      button: !0,
      buttonText: Je(t, "seat.take"),
      confirm: this.heldByOther ? Je(t, "seat.confirm") : null,
      tooltip: Je(t, "seat.tip.observer")
    } : { visible: !1, kind: "unknown", label: "", button: !1, buttonText: "", confirm: null, tooltip: "" };
  }
}
function sf(e) {
  return e && typeof e == "object" && !Array.isArray(e) ? { ...e, type: "status" } : { type: "status", value: e };
}
function rf(e) {
  return !!(e && e.type === "exchange" && e.cmd);
}
const di = "__xi_vscode_state__";
function af(e = {}) {
  const { client: t, instance: n, onSend: s } = e, r = e.win || globalThis;
  if (!t || typeof t.exchange != "function")
    throw new Error("createVsCodeApi: opts.client needs an exchange(instance, cmd) method");
  if (!n) throw new Error("createVsCodeApi: opts.instance (the panel's instance id) is required");
  return {
    // The panel's ONLY outbound channel. Non-exchange messages are ignored (the
    // real host bridge only forwards exchange; other verbs are host details).
    postMessage(i) {
      if (rf(i)) {
        if (s)
          try {
            s(i.cmd);
          } catch {
          }
        Promise.resolve().then(() => t.exchange(n, i.cmd)).then((a) => r.postMessage(sf(a), "*")).catch((a) => r.postMessage({ type: "status", error: String(a && a.message || a) }, "*"));
      }
    },
    getState() {
      try {
        const i = r.sessionStorage && r.sessionStorage.getItem(di);
        return i ? JSON.parse(i) : null;
      } catch {
        return null;
      }
    },
    setState(i) {
      try {
        r.sessionStorage && r.sessionStorage.setItem(di, JSON.stringify(i));
      } catch {
      }
      return i;
    }
  };
}
function cd(e = {}) {
  const t = e.win || globalThis, n = af(e), s = t.acquireVsCodeApi;
  return t.acquireVsCodeApi = () => n, {
    api: n,
    uninstall() {
      if (s) t.acquireVsCodeApi = s;
      else
        try {
          delete t.acquireVsCodeApi;
        } catch {
          t.acquireVsCodeApi = void 0;
        }
    }
  };
}
const hi = {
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
}, Pr = /* @__PURE__ */ new Map();
function of(e, t) {
  Pr.set(e, t);
}
function ud(e) {
  Pr.delete(e);
}
function lf(e, t, { label: n, min: s, max: r, step: i }, a) {
  const o = e.createElement(t);
  n && o.setAttribute("label", n);
  for (const [l, c] of [["min", s], ["max", r], ["step", i]])
    c != null && o.setAttribute(l, String(c));
  return o.addEventListener("change", (l) => a(l.detail.value, o)), o;
}
async function fd(e, t) {
  const { client: n, instance: s, widgets: r } = t, i = e.ownerDocument || globalThis.document, a = await n.getInstanceDef(s) || {}, o = a.$schema;
  if (!o) return null;
  const l = {};
  for (const [f, v] of Object.entries(a))
    f !== "$schema" && f !== "$v" && f !== "$rev" && (l[f] = v);
  const c = [], u = [], d = async (f, v) => {
    l[f] = v;
    try {
      await n.setInstanceDef(s, { ...l });
    } catch {
    }
    e.dispatchEvent(new CustomEvent("xi-change", { detail: { key: f, value: v }, bubbles: !0 }));
  }, h = (f, v) => {
    v.span && (f.style.gridColumn = `span ${v.span}`), v.rows && (f.style.gridRow = `span ${v.rows}`);
  }, y = (f, v) => {
    if (f) {
      if (f.type === "control") return x(f, v);
      if (f.type === "tabs" || f.children && f.children.some((w) => w.type === "tab"))
        return p(f, v);
      if (f.type === "grid") return m(f, v);
      if (f.type === "section") return b(f, v);
      for (const w of f.children || []) y(w, v);
    }
  }, p = (f, v) => {
    const w = (f.children || []).filter((k) => k.type === "tab"), _ = i.createElement("div");
    _.className = "xi-tabs";
    const C = i.createElement("div");
    C.className = "xi-tabbar";
    const S = [];
    w.forEach((k, $) => {
      const T = i.createElement("button");
      T.className = "xi-tab", T.type = "button", T.textContent = k.title || `Tab ${$ + 1}`;
      const E = i.createElement("div");
      E.className = "xi-tabpanel", E.style.display = $ === 0 ? "" : "none", $ === 0 && T.classList.add("active"), T.addEventListener("click", () => {
        S.forEach((A, M) => {
          A.panel.style.display = M === $ ? "" : "none", A.btn.classList.toggle("active", M === $);
        });
      });
      for (const A of k.children || []) y(A, E);
      C.appendChild(T), _.appendChild(E), S.push({ btn: T, panel: E });
    }), _.insertBefore(C, _.firstChild), v.appendChild(_);
  }, m = (f, v) => {
    const w = i.createElement("div");
    w.className = "xi-grid", w.style.display = "grid", w.style.gridTemplateColumns = `repeat(${f.columns || 12}, 1fr)`;
    for (const _ of f.children || []) y(_, w);
    v.appendChild(w);
  }, b = (f, v) => {
    const w = i.createElement("section");
    if (w.className = "xi-section", f.collapsed && (w.dataset.collapsed = "1"), f.title) {
      const C = i.createElement("h3");
      C.className = "xi-section-title", C.textContent = f.title, w.appendChild(C);
    }
    const _ = i.createElement("div");
    _.className = "xi-section-body";
    for (const C of f.children || []) y(C, _);
    w.appendChild(_), h(w, f), v.appendChild(w);
  }, x = (f, v) => {
    const w = f.widget, _ = r && w in r ? r[w] : Pr.get(w);
    if (typeof _ == "function") {
      const T = _(f, { doc: i, client: n, instance: s, state: l, pushDef: d }), E = T && T.el ? T : { el: T };
      if (!E.el) return;
      h(E.el, f), v.appendChild(E.el), E.update && c.push({ update: E.update }), E.destroy && u.push(E.destroy);
      return;
    }
    const C = typeof _ == "string";
    if (!C && (w === "title" || w === "label")) {
      const T = i.createElement(w === "title" ? "h4" : "p");
      T.className = w === "title" ? "xi-title" : "xi-label", T.textContent = f.label || "", h(T, f), v.appendChild(T);
      return;
    }
    if (!C && w === "divider") {
      const T = i.createElement("hr");
      T.className = "xi-divider", v.appendChild(T);
      return;
    }
    if (!C && w === "readout") {
      const T = i.createElement("div");
      T.className = "xi-readout";
      const E = i.createElement("div");
      E.className = "xi-readout-k", E.textContent = f.label || f.key || "";
      const A = i.createElement("div");
      A.className = "xi-readout-v", A.textContent = String(l[f.key] ?? ""), T.appendChild(E), T.appendChild(A), h(T, f), f.key && c.push({ el: A, key: f.key, readout: !0 }), v.appendChild(T);
      return;
    }
    if (!C && w === "view") {
      const T = i.createElement("div");
      T.className = "xi-view", f.channel && (T.dataset.channel = f.channel), f.label && T.setAttribute("label", f.label), h(T, f), v.appendChild(T);
      return;
    }
    if (!C && w === "button") {
      const T = i.createElement("button");
      T.className = "xi-button", T.type = "button", T.textContent = f.label || f.command || "", T.addEventListener("click", () => {
        n.exchangeInstance && n.exchangeInstance(s, { command: f.command });
      }), h(T, f), v.appendChild(T);
      return;
    }
    if (!C && w === "range") {
      const T = i.createElement("xi-range");
      f.label && T.setAttribute("label", f.label);
      for (const [A, M] of [["min", f.min], ["max", f.max], ["step", f.step]])
        M != null && T.setAttribute(A, String(M));
      f.sem && T.setAttribute("data-sem", f.sem), T.addEventListener("change", (A) => {
        const { low: M, high: B } = A.detail || {};
        f.key && M != null && (l[f.key] = M), f.key2 && B != null && (l[f.key2] = B), d(f.key, l[f.key]);
      });
      const E = i.createElement("div");
      E.className = "xi-control", E.appendChild(T), h(E, f), v.appendChild(E), f.key in l && (T.low = l[f.key]), f.key2 in l && (T.high = l[f.key2]), c.push({ el: T, key: f.key, key2: f.key2, range: !0 });
      return;
    }
    if (!C && !(w in hi)) {
      const T = i.createElement("div");
      T.className = "xi-missing", T.style.cssText = "border:1px dashed #d97706;border-radius:6px;padding:8px 10px;font-size:12px;opacity:.85", T.textContent = `⚠ no component for widget "${w}"` + (f.key ? ` (key: ${f.key})` : "") + ` — wire it with registerWidget("${w}", …)`, h(T, f), v.appendChild(T);
      return;
    }
    const S = C ? _ : hi[w], k = lf(i, S, {
      label: f.label,
      min: f.min,
      max: f.max,
      step: f.step
    }, (T) => d(f.key, T));
    f.sem && k.setAttribute("data-sem", f.sem), S !== `xi-${w}` && k.setAttribute("data-widget", w), w === "numpad" && k.setAttribute("numpad", "");
    const $ = i.createElement("div");
    $.className = "xi-control", $.appendChild(k), h($, f), v.appendChild($), f.options != null && (k.options = f.options), f.key in l && (k.value = l[f.key]), c.push({ el: k, key: f.key });
  };
  return e.innerHTML = "", y(o, e), {
    async refresh() {
      const f = await n.getInstanceDef(s) || {};
      for (const [v, w] of Object.entries(f))
        v !== "$schema" && v !== "$v" && v !== "$rev" && (l[v] = w);
      for (const v of c) {
        if (v.update) {
          v.update(l);
          continue;
        }
        if (v.range) {
          v.key in l && (v.el.low = l[v.key]), v.key2 in l && (v.el.high = l[v.key2]);
          continue;
        }
        v.key in l && (v.readout ? v.el.textContent = String(l[v.key]) : v.el.value = l[v.key]);
      }
    },
    destroy() {
      for (const f of u)
        try {
          f();
        } catch {
        }
      e.innerHTML = "";
    }
  };
}
const cf = {
  slider: "xi-slider",
  number: "xi-number",
  toggle: "xi-toggle",
  radio: "xi-radio",
  dropdown: "xi-dropdown",
  text: "xi-text"
};
function to(e, t, n) {
  const s = cf[t.type] || "xi-number", r = e.createElement(s);
  t.label && r.setAttribute("label", t.label);
  for (const i of ["min", "max", "step"]) t[i] != null && r.setAttribute(i, String(t[i]));
  return r.addEventListener("change", (i) => n(i.detail.value, r)), r;
}
function uf(e, { section: t = "Config", tag: n = "control" } = {}) {
  const s = [];
  for (const [r, i] of Object.entries(e || {})) {
    let a = "number";
    if (typeof i == "boolean") a = "toggle";
    else if (typeof i == "string") a = "text";
    else if (typeof i == "number") a = "number";
    else continue;
    s.push({ type: a, key: r, label: r });
  }
  return s.length ? [{ section: t, tag: n, controls: s }] : [];
}
async function dd(e, t) {
  const { client: n, instance: s, sectionFilter: r } = t, i = e.ownerDocument || globalThis.document, a = await n.getInstanceDef(s) || {}, o = { ...a }, l = t.descriptor && t.descriptor.length ? t.descriptor : uf(a), c = [];
  e.innerHTML = "";
  for (const u of l) {
    if (r && !r(u)) continue;
    const d = i.createElement("section");
    if (d.className = "xi-section", d.dataset.tag = u.tag || "control", u.section) {
      const h = i.createElement("h3");
      h.className = "xi-section-title", h.textContent = u.section, d.appendChild(h);
    }
    for (const h of u.controls || []) {
      const y = to(i, h, async (m) => {
        o[h.key] = m;
        try {
          await n.setInstanceDef(s, { ...o });
        } catch {
        }
        e.dispatchEvent(new CustomEvent("xi-change", { detail: { key: h.key, value: m }, bubbles: !0 }));
      }), p = i.createElement("div");
      p.className = "xi-control", p.appendChild(y), d.appendChild(p), h.options != null && (y.options = h.options), h.key in o && (y.value = o[h.key]), c.push({ el: y, key: h.key });
    }
    e.appendChild(d);
  }
  return {
    // Re-read the def from the backend and push values back into the controls.
    async refresh() {
      const u = await n.getInstanceDef(s) || {};
      Object.assign(o, u);
      for (const { el: d, key: h } of c) h in o && (d.value = o[h]);
    },
    destroy() {
      e.innerHTML = "";
    }
  };
}
function ff(e = []) {
  return (e || []).map((t) => {
    let n = t.type;
    return n || (Array.isArray(t.options) ? n = "dropdown" : typeof t.default == "boolean" ? n = "toggle" : t.min != null && t.max != null ? n = "slider" : typeof t.default == "string" ? n = "text" : n = "number"), {
      type: n,
      key: t.name,
      label: t.label || t.name,
      min: t.min,
      max: t.max,
      step: t.step,
      options: t.options,
      default: t.default
    };
  });
}
function hd(e, t) {
  const { client: n, params: s, section: r = "Parameters", values: i = {} } = t, a = e.ownerDocument || globalThis.document, o = ff(s), l = { ...i };
  for (const d of o) !(d.key in l) && d.default !== void 0 && (l[d.key] = d.default);
  const c = [];
  e.innerHTML = "";
  const u = a.createElement("section");
  if (u.className = "xi-section", u.dataset.tag = "param", r) {
    const d = a.createElement("h3");
    d.className = "xi-section-title", d.textContent = r, u.appendChild(d);
  }
  for (const d of o) {
    const h = to(a, d, async (p) => {
      l[d.key] = p;
      try {
        await n.setParam(d.key, p);
      } catch {
      }
      e.dispatchEvent(new CustomEvent("xi-param", { detail: { name: d.key, value: p }, bubbles: !0 }));
    }), y = a.createElement("div");
    y.className = "xi-control", y.appendChild(h), u.appendChild(y), d.options != null && (h.options = d.options), d.key in l && (h.value = l[d.key]), c.push({ el: h, key: d.key });
  }
  return e.appendChild(u), {
    setValues(d) {
      Object.assign(l, d);
      for (const { el: h, key: y } of c) y in l && (h.value = l[y]);
    },
    values() {
      return { ...l };
    },
    destroy() {
      e.innerHTML = "";
    }
  };
}
const pi = -(2n ** 63n), mi = 2n ** 63n - 1n, vi = 2n ** 64n - 1n, df = 64, hf = 2146959360, pf = 0;
class mf {
  constructor(t, n) {
    this.code = t, this.data = n;
  }
}
class no extends Error {
  constructor(t) {
    super(t), this.name = new.target.name;
  }
}
class so extends no {
}
class vf extends so {
}
class wt extends no {
}
class kn extends wt {
}
class gf extends wt {
}
class gi extends wt {
}
class bi extends wt {
}
class bf extends wt {
}
new TextEncoder();
function yi(e, t) {
  const n = Number(e >> 32n & 0xffffffffn), s = Number(e & 0xffffffffn);
  t.u32(n), t.u32(s);
}
function xi(e, t) {
  if (t.u8(203), Number.isNaN(e)) {
    t.u32(hf), t.u32(pf);
    return;
  }
  const n = new DataView(new ArrayBuffer(8));
  n.setFloat64(0, e, !1), t.bytes(new Uint8Array(n.buffer));
}
function yf(e, { maxDepth: t = df, allowExt: n = [] } = {}) {
  const s = new wf(e, t, new Set(n)), r = s.readValue(0);
  if (s.off !== s.b.length)
    throw new gf(`${s.b.length - s.off} trailing byte(s) after the top-level value`);
  return r;
}
const xf = new TextDecoder("utf-8", { fatal: !1 });
class wf {
  constructor(t, n, s) {
    this.b = t, this.dv = new DataView(t.buffer, t.byteOffset, t.byteLength), this.off = 0, this.maxDepth = n, this.allowExt = s;
  }
  _remaining() {
    return this.b.length - this.off;
  }
  _need(t) {
    if (t < 0 || this.off + t > this.b.length)
      throw new kn(`need ${t} byte(s) at offset ${this.off} but only ${this._remaining()} remain`);
    const n = this.off;
    return this.off += t, n;
  }
  _u8() {
    return this.b[this._need(1)];
  }
  _uint(t) {
    const n = this._need(t);
    let s = 0n;
    for (let r = 0; r < t; r++) s = s << 8n | BigInt(this.b[n + r]);
    return s;
  }
  _int(t) {
    const n = this._uint(t), s = BigInt(t * 8);
    return n >= 1n << s - 1n ? n - (1n << s) : n;
  }
  // Represent an integer BigInt under the number policy: number if safe, else BigInt.
  _num(t) {
    return t >= BigInt(Number.MIN_SAFE_INTEGER) && t <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(t) : t;
  }
  readValue(t) {
    if (t > this.maxDepth) throw new gi(`nesting exceeded maxDepth=${this.maxDepth}`);
    const n = this._u8();
    if (n <= 127) return n;
    if (n >= 224) return n - 256;
    if (n >= 128 && n <= 143) return this._readMap(n & 15, t);
    if (n >= 144 && n <= 159) return this._readArray(n & 15, t);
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
        return this._readArray(Number(this._uint(2)), t);
      case 221:
        return this._readArray(Number(this._uint(4)), t);
      case 222:
        return this._readMap(Number(this._uint(2)), t);
      case 223:
        return this._readMap(Number(this._uint(4)), t);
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
        throw new wt("0xc1 is not a valid msgpack byte");
      default:
        throw new wt(`unsupported msgpack byte 0x${n.toString(16)}`);
    }
  }
  _readStr(t) {
    const n = this._need(t);
    return xf.decode(this.b.subarray(n, n + t));
  }
  _readBin(t) {
    const n = this._need(t);
    return this.b.slice(n, n + t);
  }
  _readExt(t) {
    const n = Number(this._int(1)), s = this._need(t);
    if (!this.allowExt.has(n)) throw new bf(`ext type ${n} rejected (not in allowExt)`);
    return new mf(n, this.b.slice(s, s + t));
  }
  _readArray(t, n) {
    if (t > this._remaining())
      throw new kn(`array claims ${t} element(s) but only ${this._remaining()} byte(s) remain`);
    const s = new Array(t);
    for (let r = 0; r < t; r++) s[r] = this.readValue(n + 1);
    return s;
  }
  _readMap(t, n) {
    if (t > Math.floor(this._remaining() / 2))
      throw new kn(`map claims ${t} pair(s) but only ${this._remaining()} byte(s) remain`);
    const s = {};
    for (let r = 0; r < t; r++) {
      const i = this.readValue(n + 1);
      if (typeof i != "string") throw new bi(`canonical map keys must be string, got ${typeof i}`);
      s[i] = this.readValue(n + 1);
    }
    return s;
  }
  // ---- transcode: read one value, re-emit canonically, preserving type ----
  transcodeValue(t, n) {
    if (t > this.maxDepth) throw new gi(`nesting exceeded maxDepth=${this.maxDepth}`);
    const s = this._u8();
    if (s <= 127) {
      nt(BigInt(s), n);
      return;
    }
    if (s >= 224) {
      nt(BigInt(s - 256), n);
      return;
    }
    if (s >= 128 && s <= 143) {
      this._transMap(s & 15, t, n);
      return;
    }
    if (s >= 144 && s <= 159) {
      this._transArray(s & 15, t, n);
      return;
    }
    if (s >= 160 && s <= 191) {
      En(this._strBytes(s & 31), n);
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
        Ws(this._readBin(Number(this._uint(1))), n);
        return;
      case 197:
        Ws(this._readBin(Number(this._uint(2))), n);
        return;
      case 198:
        Ws(this._readBin(Number(this._uint(4))), n);
        return;
      case 202: {
        const r = this._need(4);
        xi(this.dv.getFloat32(r, !1), n);
        return;
      }
      case 203: {
        const r = this._need(8);
        xi(this.dv.getFloat64(r, !1), n);
        return;
      }
      case 204:
        nt(this._uint(1), n);
        return;
      case 205:
        nt(this._uint(2), n);
        return;
      case 206:
        nt(this._uint(4), n);
        return;
      case 207:
        nt(this._uint(8), n);
        return;
      case 208:
        nt(this._int(1), n);
        return;
      case 209:
        nt(this._int(2), n);
        return;
      case 210:
        nt(this._int(4), n);
        return;
      case 211:
        nt(this._int(8), n);
        return;
      case 217:
        En(this._strBytes(Number(this._uint(1))), n);
        return;
      case 218:
        En(this._strBytes(Number(this._uint(2))), n);
        return;
      case 219:
        En(this._strBytes(Number(this._uint(4))), n);
        return;
      case 220:
        this._transArray(Number(this._uint(2)), t, n);
        return;
      case 221:
        this._transArray(Number(this._uint(4)), t, n);
        return;
      case 222:
        this._transMap(Number(this._uint(2)), t, n);
        return;
      case 223:
        this._transMap(Number(this._uint(4)), t, n);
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
        throw new wt("0xc1 is not a valid msgpack byte");
      default:
        throw new wt(`unsupported msgpack byte 0x${s.toString(16)}`);
    }
    throw new so("the default canonical writer cannot emit ext types");
  }
  _strBytes(t) {
    const n = this._need(t);
    return this.b.slice(n, n + t);
  }
  _transArray(t, n, s) {
    if (t > this._remaining())
      throw new kn(`array claims ${t} element(s) but only ${this._remaining()} byte(s) remain`);
    s.u8(221), s.u32(t);
    for (let r = 0; r < t; r++) this.transcodeValue(n + 1, s);
  }
  _transMap(t, n, s) {
    if (t > Math.floor(this._remaining() / 2))
      throw new kn(`map claims ${t} pair(s) but only ${this._remaining()} byte(s) remain`);
    s.u8(223), s.u32(t);
    for (let r = 0; r < t; r++) {
      const i = this._u8();
      let a;
      if (i >= 160 && i <= 191) a = this._strBytes(i & 31);
      else if (i === 217) a = this._strBytes(Number(this._uint(1)));
      else if (i === 218) a = this._strBytes(Number(this._uint(2)));
      else if (i === 219) a = this._strBytes(Number(this._uint(4)));
      else throw new bi(`canonical map keys must be string (marker 0x${i.toString(16)})`);
      En(a, s), this.transcodeValue(n + 1, s);
    }
  }
}
function nt(e, t) {
  if (e >= pi && e <= mi) {
    t.u8(211);
    const n = e < 0n ? (1n << 64n) + e : e;
    yi(n, t);
  } else if (e > mi && e <= vi)
    t.u8(207), yi(e, t);
  else
    throw new vf(`integer ${e} is outside the canonical range [${pi}, ${vi}]`);
}
function En(e, t) {
  t.u8(219), t.u32(e.length), t.bytes(e);
}
function Ws(e, t) {
  t.u8(198), t.u32(e.length), t.bytes(e);
}
const _f = {
  u8: { size: 1, read: (e, t) => e.getUint8(t) },
  u16: { size: 2, read: (e, t) => e.getUint16(t, !0) },
  i32: { size: 4, read: (e, t) => e.getInt32(t, !0) },
  f32: { size: 4, read: (e, t) => e.getFloat32(t, !0) },
  f64: { size: 8, read: (e, t) => e.getFloat64(t, !0) }
};
function Kn(e) {
  if (e instanceof DataView) return e;
  if (e instanceof ArrayBuffer) return new DataView(e);
  if (ArrayBuffer.isView(e)) return new DataView(e.buffer, e.byteOffset, e.byteLength);
  throw new Error("payload must be an ArrayBuffer / TypedArray / DataView");
}
function ro(e, t, n) {
  const s = _f[t];
  if (!s) throw new Error(`readScalars: unsupported dt "${t}"`);
  const r = Kn(e);
  if (r.byteLength < n * s.size) throw new Error("readScalars: payload shorter than count*elem_size");
  const i = new Float64Array(n);
  for (let a = 0; a < n; a++) i[a] = s.read(r, a * s.size);
  return i;
}
function io(e, t) {
  let n, s;
  if (t && t.length === 2)
    n = t[0], s = t[1];
  else {
    n = 1 / 0, s = -1 / 0;
    for (const a of e)
      a < n && (n = a), a > s && (s = a);
    isFinite(n) || (n = 0, s = 0);
  }
  const r = s - n, i = new Float64Array(e.length);
  for (let a = 0; a < e.length; a++)
    i[a] = r > 0 ? Math.min(1, Math.max(0, (e[a] - n) / r)) : 0;
  return { min: n, max: s, norm: i };
}
function Hs(e, t, n) {
  return e + (t - e) * n;
}
function wi(e, t) {
  const n = Math.min(1, Math.max(0, t)) * (e.length - 1), s = Math.floor(n), r = n - s, i = e[s], a = e[Math.min(e.length - 1, s + 1)];
  return [Math.round(Hs(i[0], a[0], r)), Math.round(Hs(i[1], a[1], r)), Math.round(Hs(i[2], a[2], r))];
}
const kf = [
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
], Ef = [[0, 0, 131], [0, 60, 170], [5, 255, 255], [255, 255, 0], [250, 0, 0], [128, 0, 0]], _i = {
  gray: (e) => {
    const t = Math.round(Math.min(1, Math.max(0, e)) * 255);
    return [t, t, t];
  },
  viridis: (e) => wi(kf, e),
  jet: (e) => wi(Ef, e)
};
function Tf(e, t, n, s) {
  const r = Kn(e);
  if (r.byteLength < t * n * s) throw new Error("imageRGBA: payload shorter than w*h*c");
  const i = new Uint8ClampedArray(t * n * 4);
  for (let a = 0; a < t * n; a++) {
    const o = a * s, l = a * 4;
    if (s === 1) {
      const c = r.getUint8(o);
      i[l] = i[l + 1] = i[l + 2] = c, i[l + 3] = 255;
    } else if (s === 2) {
      const c = r.getUint8(o);
      i[l] = i[l + 1] = i[l + 2] = c, i[l + 3] = r.getUint8(o + 1);
    } else
      i[l] = r.getUint8(o), i[l + 1] = r.getUint8(o + 1), i[l + 2] = r.getUint8(o + 2), i[l + 3] = s >= 4 ? r.getUint8(o + 3) : 255;
  }
  return i;
}
function Cf(e, t, n, s, { range: r, colormap: i = "viridis" } = {}) {
  const a = ro(e, s, t * n), { norm: o, min: l, max: c } = io(a, r), u = _i[i] || _i.viridis, d = new Uint8ClampedArray(t * n * 4);
  for (let h = 0; h < t * n; h++) {
    const [y, p, m] = u(o[h]), b = h * 4;
    d[b] = y, d[b + 1] = p, d[b + 2] = m, d[b + 3] = 255;
  }
  return { rgba: d, min: l, max: c };
}
function Sf(e, { width: t, height: n, range: s, pad: r = 2 } = {}) {
  const i = e.length, { norm: a } = io(e, s), o = Math.max(1, t - 2 * r), l = Math.max(1, n - 2 * r), c = new Array(i);
  for (let u = 0; u < i; u++) {
    const d = r + (i === 1 ? o / 2 : u / (i - 1) * o), h = r + (1 - a[u]) * l;
    c[u] = [d, h];
  }
  return c;
}
function Nf(e) {
  const t = e.w | 0, n = e.h | 0;
  return e.n ? e.n | 0 : n === 1 ? t : t === 1 ? n : Math.max(t, n);
}
function Af(e, { w: t = 1, h: n = 1, vw: s = t, vh: r = n } = {}) {
  const i = s / t, a = r / n, o = (c, u) => [c * i, u * a], l = [];
  for (const c of e || []) {
    const u = c.color || "#39f";
    if (c.type === "point") {
      const [d, h] = o(c.x, c.y);
      l.push({ type: "point", x: d, y: h, r: c.r || 3, color: u });
    } else if (c.type === "box") {
      const [d, h] = o(c.x, c.y);
      l.push({ type: "box", x: d, y: h, w: c.w * i, h: c.h * a, color: u });
    } else c.type === "polyline" && l.push({ type: "polyline", points: (c.points || []).map(([d, h]) => o(d, h)), closed: !!c.closed, color: u });
  }
  return l;
}
function $f(e) {
  const t = e && typeof e == "object" && !Array.isArray(e) ? e : e instanceof Map ? Object.fromEntries(e) : { value: e }, n = (s) => s === null || typeof s != "object" ? String(s) : JSON.stringify(s);
  return Object.entries(t).map(([s, r]) => [s, n(r)]);
}
function Mf(e, t = 16) {
  const n = Kn(e), s = Math.min(t, n.byteLength), r = [];
  for (let i = 0; i < s; i++) r.push(n.getUint8(i).toString(16).padStart(2, "0"));
  return r.join(" ") + (n.byteLength > s ? " …" : "");
}
function Of(e, t) {
  const n = t ? Kn(t).byteLength : 0;
  return { type: e && e.t || "unknown", size: n, preview: t ? Mf(t) : "" };
}
function If(e = {}) {
  if (e.render && ao[e.render]) return e.render;
  if (e.render === "table") return "table";
  const t = e.t, n = e.dt;
  if (t === "xi/image") {
    if (n === "u8") return "image";
    if (n === "f32" || n === "u16" || n === "f64")
      return e.h === 1 || e.w === 1 ? "profile" : "heatmap";
  }
  return "hex";
}
function ts(e, t, n) {
  const r = (e.ownerDocument || globalThis.document).createElement("canvas");
  return r.width = t, r.height = n, e.innerHTML = "", e.appendChild(r), r;
}
function ki(e, t, n, s) {
  const r = e.getContext && e.getContext("2d");
  if (!r || !r.putImageData) return !1;
  const i = e.ownerDocument || globalThis.document, a = r.createImageData ? r.createImageData(n, s) : new i.defaultView.ImageData(n, s);
  return a.data.set(t), r.putImageData(a, 0, 0), !0;
}
const ao = {
  image(e, { desc: t, payload: n }) {
    const { w: s, h: r, c: i = 1 } = t, a = Tf(n, s, r, i);
    return ki(ts(e, s, r), a, s, r), { kind: "image", w: s, h: r, c: i };
  },
  heatmap(e, { desc: t, payload: n }) {
    const { w: s, h: r, dt: i = "f32" } = t, { rgba: a, min: o, max: l } = Cf(n, s, r, i, { range: t.range, colormap: t.colormap });
    return ki(ts(e, s, r), a, s, r), { kind: "heatmap", w: s, h: r, min: o, max: l, colormap: t.colormap || "viridis" };
  },
  profile(e, { desc: t, payload: n }) {
    const s = Nf(t), r = ro(n, t.dt || "f32", s), i = t.width || 240, a = t.height || 80, o = Sf(r, { width: i, height: a, range: t.range }), l = ts(e, i, a), c = l.getContext && l.getContext("2d");
    return c && c.beginPath && (c.strokeStyle = t.color || "#39f", c.beginPath(), o.forEach(([u, d], h) => h ? c.lineTo(u, d) : c.moveTo(u, d)), c.stroke()), { kind: "profile", n: s, points: o };
  },
  overlay(e, { desc: t, refs: n = {} }) {
    const { w: s = 1, h: r = 1 } = t, i = t.width || s, a = t.height || r, o = Af(t.shapes, { w: s, h: r, vw: i, vh: a }), l = ts(e, i, a), c = l.getContext && l.getContext("2d");
    if (c && c.beginPath) {
      const u = t.image && n[t.image];
      u && c.drawImage && c.drawImage(u, 0, 0, i, a);
      for (const d of o)
        c.strokeStyle = d.color, c.fillStyle = d.color, c.beginPath(), d.type === "point" ? (c.arc(d.x, d.y, d.r, 0, Math.PI * 2), c.fill()) : d.type === "box" ? c.strokeRect(d.x, d.y, d.w, d.h) : d.type === "polyline" && (d.points.forEach(([h, y], p) => p ? c.lineTo(h, y) : c.moveTo(h, y)), d.closed && c.closePath(), c.stroke());
    }
    return { kind: "overlay", ops: o };
  },
  table(e, { desc: t, payload: n }) {
    let s = t.value;
    if (n)
      try {
        s = yf(n instanceof Uint8Array ? n : new Uint8Array(Kn(n).buffer));
      } catch {
      }
    const r = $f(s ?? t), i = e.ownerDocument || globalThis.document;
    e.innerHTML = "";
    const a = i.createElement("table");
    a.className = "xi-render-table";
    for (const [o, l] of r) {
      const c = i.createElement("tr"), u = i.createElement("th");
      u.textContent = o;
      const d = i.createElement("td");
      d.textContent = l, c.appendChild(u), c.appendChild(d), a.appendChild(c);
    }
    return e.appendChild(a), { kind: "table", rows: r };
  },
  hex(e, { desc: t, payload: n }) {
    const s = Of(t, n), r = e.ownerDocument || globalThis.document;
    e.innerHTML = "";
    const i = r.createElement("div");
    i.className = "xi-render-hex";
    const a = r.createElement("div");
    a.className = "xi-hex-type", a.textContent = s.type;
    const o = r.createElement("div");
    o.className = "xi-hex-size", o.textContent = `${s.size} bytes`;
    const l = r.createElement("code");
    return l.className = "xi-hex-preview", l.textContent = s.preview, i.appendChild(a), i.appendChild(o), i.appendChild(l), e.appendChild(i), { kind: "hex", ...s };
  }
};
function pd(e, t) {
  const n = If(t.desc || {});
  return ao[n](e, t);
}
async function md(e, t) {
  const { client: n, instance: s, pluginlets: r = [], registry: i, onMissing: a } = t, o = e.ownerDocument || globalThis.document, l = i || await Lf(), c = [];
  for (const u of r) {
    const d = l[u];
    if (typeof d != "function") {
      (a || ((p) => console.warn(`[pluginlet] no UI registered for "${p}"`)))(u);
      continue;
    }
    const h = o.createElement("div");
    h.className = "xi-plet", h.dataset.pluginlet = u, e.appendChild(h);
    const y = await d(h, { client: n, instance: s });
    y ? c.push({ name: u, panel: y }) : h.remove();
  }
  return {
    mounted: c,
    destroy() {
      var u, d;
      for (const h of c) (d = (u = h.panel) == null ? void 0 : u.destroy) == null || d.call(u);
      e.innerHTML = "";
    }
  };
}
let Tn = null;
async function Lf() {
  if (Tn) return Tn;
  try {
    ({ PLUGINLET_UI: Tn } = await import("./_virtual_xi-pluginlet-registry-9IRbe6lg.js"));
  } catch {
    Tn = {};
  }
  return Tn;
}
function vd(e, t = {}) {
  const { frame: n, overlay: s, target: r, options: i, view: a, legend: o, interactive: l } = t;
  if (!n && !s && !t.image && (t.client || t.instance)) return null;
  const u = (e.ownerDocument || globalThis.document).createElement("xi-overlay-layer");
  return o && u.setAttribute("legend", ""), l && u.setAttribute("interactive", ""), r != null && (u.target = r), i && (u.options = i), a && (u.view = a), e.appendChild(u), (s || n) && (u.overlay = s || n), {
    element: u,
    update(d) {
      u.overlay = d;
    },
    setOptions(d) {
      u.setOptions(d);
    },
    describe() {
      return u.describe();
    },
    hitTest(d, h) {
      return u.hitTest(d, h);
    },
    destroy() {
      u.remove();
    }
  };
}
function Rf(e, t) {
  return { type: "viewport", channel: e, x: t.x | 0, y: t.y | 0, w: t.w | 0, h: t.h | 0 };
}
function gd(e, t, n, s = {}) {
  const r = s.viewportThrottleMs ?? 100, i = document.createElement("canvas");
  i.style.width = "100%", i.style.height = "100%", i.style.display = "block", e.appendChild(i);
  const a = i.getContext("2d");
  let o = 0, l = 0, c = { x: 0, y: 0, w: 0, h: 0 }, u = 0, d = null;
  const h = () => {
    d = null, !(c.w <= 0 || c.h <= 0) && (u = Ei(), n.send(Rf(t, c)));
  }, y = () => {
    if (d !== null) return;
    const S = Math.max(0, r - (Ei() - u));
    d = window.setTimeout(h, S);
  };
  let p = 0;
  const m = (S, k) => {
    const $ = ++p, T = new Blob([S], { type: "image/jpeg" }), E = URL.createObjectURL(T), A = new Image();
    A.onload = () => {
      if (URL.revokeObjectURL(E), $ !== p) return;
      const M = (k == null ? void 0 : k.w) ?? (o || A.naturalWidth), B = (k == null ? void 0 : k.h) ?? (l || A.naturalHeight);
      o !== M || l !== B ? (o = M, l = B, c = (k == null ? void 0 : k.crop) ?? { x: 0, y: 0, w: M, h: B }) : k && d === null && !f && (c = k.crop), i.width = A.naturalWidth, i.height = A.naturalHeight, a.drawImage(A, 0, 0);
    }, A.onerror = () => URL.revokeObjectURL(E), A.src = E;
  }, b = (S, k, $) => {
    if (o === 0) return;
    const T = en(c.w * $, Math.min(16, o), o), E = en(c.h * $, Math.min(16, l), l), A = S / i.clientWidth, M = k / i.clientHeight;
    c = {
      x: en(c.x + (c.w - T) * A, 0, o - T),
      y: en(c.y + (c.h - E) * M, 0, l - E),
      w: T,
      h: E
    }, y();
  }, x = (S) => {
    S.preventDefault(), b(S.offsetX, S.offsetY, S.deltaY > 0 ? 1.1 : 1 / 1.1);
  };
  let f = null;
  const v = (S) => f = { x: S.clientX, y: S.clientY }, w = () => f = null, _ = (S) => {
    if (!f || o === 0) return;
    const k = (S.clientX - f.x) / i.clientWidth * c.w, $ = (S.clientY - f.y) / i.clientHeight * c.h;
    c = {
      ...c,
      x: en(c.x - k, 0, o - c.w),
      y: en(c.y - $, 0, l - c.h)
    }, f = { x: S.clientX, y: S.clientY }, y();
  };
  i.addEventListener("wheel", x, { passive: !1 }), i.addEventListener("mousedown", v), window.addEventListener("mouseup", w), window.addEventListener("mousemove", _);
  const C = n.onFrame(t, m);
  return () => {
    ++p, d !== null && window.clearTimeout(d), i.removeEventListener("wheel", x), i.removeEventListener("mousedown", v), window.removeEventListener("mouseup", w), window.removeEventListener("mousemove", _), C(), e.removeChild(i);
  };
}
function en(e, t, n) {
  return e < t ? t : e > n ? n : e;
}
function Ei() {
  return typeof performance < "u" ? performance.now() : Date.now();
}
var Pf = /* @__PURE__ */ Z('<div class="stage svelte-1i8due5"><div class="box svelte-1i8due5"><span class="tag svelte-1i8due5"> </span></div></div>');
const Df = {
  hash: "svelte-1i8due5",
  code: `.stage.svelte-1i8due5 {position:relative;width:100%;aspect-ratio:16 / 9;background:linear-gradient(45deg, var(--xi-border, #2b3444) 1px, transparent 1px) 0 0 / 24px 24px,\r
      var(--xi-bg, #05070c);border:1px solid var(--xi-border, #2b3444);border-radius:6px;overflow:hidden;}.box.svelte-1i8due5 {position:absolute;border:2px solid var(--xi-accent, #3b82f6);background:color-mix(in srgb, var(--xi-accent, #3b82f6) 15%, transparent);border-radius:2px;}.tag.svelte-1i8due5 {position:absolute;right:2px;bottom:2px;font-size:10px;color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}`
};
function oo(e, t) {
  ue(t, !0), me(e, Df);
  let n = I(t, "roi", 7), s = I(t, "img", 23, () => ({ w: 320, h: 180 }));
  const r = (u, d) => Math.max(0, Math.min(100, 100 * u / d));
  var i = {
    get roi() {
      return n();
    },
    set roi(u) {
      n(u), O();
    },
    get img() {
      return s();
    },
    set img(u = { w: 320, h: 180 }) {
      s(u), O();
    }
  }, a = Pf(), o = F(a), l = F(o), c = F(l);
  return z(l), z(o), z(a), q(
    (u, d, h, y) => {
      Oa(o, `left:${u ?? ""}%; top:${d ?? ""}%;
              width:${h ?? ""}%; height:${y ?? ""}%`), ie(c, `${n().w ?? ""}×${n().h ?? ""}`);
    },
    [
      () => r(n().x, s().w),
      () => r(n().y, s().h),
      () => r(n().w, s().w),
      () => r(n().h, s().h)
    ]
  ), Y(e, a), fe(i);
}
ve(oo, { roi: {}, img: {} }, [], [], { mode: "open" });
var zf = /* @__PURE__ */ Z('<div class="teach svelte-19tk5a0"><div class="head svelte-19tk5a0"><span class="title svelte-19tk5a0">Teach ROI</span> <span class="key svelte-19tk5a0"> </span></div> <!> <div class="fields svelte-19tk5a0"><xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper></div> <button class="apply svelte-19tk5a0">Apply ROI</button></div>', 2);
const jf = {
  hash: "svelte-19tk5a0",
  code: ".teach.svelte-19tk5a0 {display:grid;gap:10px;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-19tk5a0 {display:flex;justify-content:space-between;align-items:baseline;}.title.svelte-19tk5a0 {font-weight:600;}.key.svelte-19tk5a0 {font-size:10px;opacity:0.6;font-family:monospace;}.fields.svelte-19tk5a0 {display:grid;grid-template-columns:repeat(2, 1fr);gap:8px;}.apply.svelte-19tk5a0 {padding:8px;border-radius:7px;cursor:pointer;font-weight:600;color:#fff;background:var(--xi-accent, #3b82f6);border:none;}.apply.svelte-19tk5a0:disabled {opacity:0.35;cursor:default;}"
};
function lo(e, t) {
  var T;
  ue(t, !0), me(e, jf);
  let n = I(t, "values", 7), s = I(t, "pushDef", 7), r = I(t, "node", 7);
  const i = ((T = r()) == null ? void 0 : T.key) || "roi", a = (E) => {
    const [A, M, B, X] = String(E ?? "").split(",").map(Number);
    return { x: A || 0, y: M || 0, w: B || 120, h: X || 80 };
  };
  let o = /* @__PURE__ */ qe(xt(a(n()[i])));
  Ms(() => {
    Le(o, a(n()[i]), !0);
  });
  const l = () => `${R(o).x},${R(o).y},${R(o).w},${R(o).h}` !== String(n()[i] ?? ""), c = (E) => (A) => {
    Le(o, { ...R(o), [E]: Number(A.detail.value) || 0 }, !0);
  };
  var u = {
    get values() {
      return n();
    },
    set values(E) {
      n(E), O();
    },
    get pushDef() {
      return s();
    },
    set pushDef(E) {
      s(E), O();
    },
    get node() {
      return r();
    },
    set node(E) {
      r(E), O();
    }
  }, d = zf(), h = F(d), y = G(F(h), 2), p = F(y);
  z(y), z(h);
  var m = G(h, 2);
  oo(m, {
    get roi() {
      return R(o);
    }
  });
  var b = G(m, 2), x = F(b);
  re(x, "label", "X"), re(x, "min", "0"), re(x, "max", "320"), re(x, "step", "4"), q(() => re(x, "value", R(o).x));
  var f = /* @__PURE__ */ Rt(() => c("x")), v = G(x, 2);
  re(v, "label", "Y"), re(v, "min", "0"), re(v, "max", "180"), re(v, "step", "4"), q(() => re(v, "value", R(o).y));
  var w = /* @__PURE__ */ Rt(() => c("y")), _ = G(v, 2);
  re(_, "label", "W"), re(_, "min", "8"), re(_, "max", "320"), re(_, "step", "4"), q(() => re(_, "value", R(o).w));
  var C = /* @__PURE__ */ Rt(() => c("w")), S = G(_, 2);
  re(S, "label", "H"), re(S, "min", "8"), re(S, "max", "180"), re(S, "step", "4"), q(() => re(S, "value", R(o).h));
  var k = /* @__PURE__ */ Rt(() => c("h"));
  z(b);
  var $ = G(b, 2);
  return z(d), q(
    (E) => {
      ie(p, `def: ${i ?? ""}`), $.disabled = E;
    },
    [() => !l()]
  ), U("change", x, function(...E) {
    var A;
    (A = R(f)) == null || A.apply(this, E);
  }), U("change", v, function(...E) {
    var A;
    (A = R(w)) == null || A.apply(this, E);
  }), U("change", _, function(...E) {
    var A;
    (A = R(C)) == null || A.apply(this, E);
  }), U("change", S, function(...E) {
    var A;
    (A = R(k)) == null || A.apply(this, E);
  }), U("click", $, () => s()(i, `${R(o).x},${R(o).y},${R(o).w},${R(o).h}`)), Y(e, d), fe(u);
}
De(["change", "click"]);
ve(lo, { values: {}, pushDef: {}, node: {} }, [], [], { mode: "open" });
function bd() {
  of("teach_panel", (e, { instance: t, state: n, pushDef: s }) => {
    const r = document.createElement("div"), i = xt({ values: { ...n }, pushDef: s, node: e, instance: t }), a = $r(lo, { target: r, props: i });
    return {
      el: r,
      update: (o) => {
        i.values = { ...o };
      },
      // refresh → runes take it from here
      destroy: () => Na(a)
    };
  });
}
const Vs = /* @__PURE__ */ new WeakMap();
let Ff = 0;
function Bf(e, t) {
  var o;
  let n = Vs.get(e);
  if (!n) {
    const l = /* @__PURE__ */ new Set(), c = e.onBinary((u) => {
      const d = new Uint8Array(u);
      if (d[0] === 255 && d[1] === 216) {
        const y = [...l].filter((p) => p.binding.liveView === !0 && p instanceof fo);
        if (new Set(y.map((p) => p.binding.channel)).size === 1)
          for (const p of y) p.show({ values: {}, images: [{ key: p.binding.key, jpeg: d }] });
        return;
      }
      const h = Ka(d);
      if (h != null && h.channel) {
        if (h.v === 1)
          try {
            h.values = JSON.parse(h.json);
          } catch {
            return;
          }
        if (h.values)
          for (const y of l) h.channel === y.binding.channel && y.show(h);
      }
    });
    n = { cards: l, off: c }, Vs.set(e, n);
  }
  n.cards.add(t);
  const s = (l) => e.exchange(t.binding.sink || "expose", {
    command: l,
    channels: [t.binding.channel],
    owner: t.owner,
    session: dr(e)
  }), r = () => s("subscribe").catch(() => {
    n.cards.has(t) && t.message("hmi.pill.noSource");
  }), i = e.onOpen(r), a = e.onClose(() => t.message("hmi.pill.staleWaiting"));
  return ((o = e.ws) == null ? void 0 : o.readyState) === 1 && r(), () => {
    var l;
    i(), a(), n.cards.delete(t), n.cards.size || (n.off(), Vs.delete(e)), ((l = e.ws) == null ? void 0 : l.readyState) === 1 && s("unsubscribe").catch(() => {
    });
  };
}
function he(e, t) {
  const n = document.createElement(e);
  return t != null && (n.textContent = t), n;
}
class Dr extends HTMLElement {
  constructor() {
    super(...arguments);
    K(this, "owner", "hmi-" + ++Ff);
    // Only channel frames change these cards.
    K(this, "revision", 0);
  }
  connectedCallback() {
    var n, s, r, i, a;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" }), this.locale = Ls(((n = this.config) == null ? void 0 : n.lang) || this.lang || navigator.language);
      const o = he("header", ((s = this.config) == null ? void 0 : s.title) || ((r = this.binding) == null ? void 0 : r.key) || ((i = this.binding) == null ? void 0 : i.channel));
      (a = this.binding) != null && a.instance && o.append(he("small", this.binding.instance)), this.body = he("div"), this.body.className = "body", this.shadowRoot.append(he("style", Wf), o, this.body);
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
    this.message("hmi.pill.waiting"), this.client && ((n = this.binding) != null && n.channel) && (this.stop = Bf(this.client, this));
  }
  feed() {
  }
  message(n) {
    this.revision++, this.body.replaceChildren(he("span", Je(this.locale, n)));
  }
  show(n) {
    const s = ++this.revision, { $origin: r, run_id: i } = n.values, a = i ?? (this.binding.seqIsRunId ? n.seq : void 0);
    r !== void 0 && r !== "live" && a != null && this.dispatchEvent(new CustomEvent("xi-nonlive", { bubbles: !0, detail: a })), this.render(n, s).catch(() => {
      s === this.revision && this.message("card.error");
    });
  }
}
const Wf = `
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
function co(e) {
  const { value: t, unit: n, min: s, max: r } = e && typeof e == "object" ? e : { value: e };
  if (!Number.isFinite(t) && typeof t != "string") return null;
  const i = Number.isFinite(s), a = Number.isFinite(r), o = Number.isFinite(t) && (i || a);
  return {
    text: String(t) + (typeof n == "string" && n ? " " + n : ""),
    limits: o ? i && a ? s + " – " + r : i ? "≥ " + s : "≤ " + r : "",
    state: o ? i && t < s || a && t > r ? "NG" : "OK" : ""
  };
}
function uo(e, t) {
  var s;
  const n = (s = e.report) == null ? void 0 : s.data;
  return t ? n && Object.hasOwn(n, t) ? n[t] : e[t] : n;
}
class Hf extends Dr {
  async render({ values: t }) {
    const n = co(uo(t, this.binding.key || "value"));
    if (!n) return this.message("card.empty");
    const s = he("section");
    s.dataset.state = n.state, s.append(he("strong", n.text)), n.state && s.append(he("b", n.state + " · " + n.limits)), this.body.replaceChildren(s);
  }
}
class Vf extends Dr {
  async render({ values: t }) {
    const n = uo(t, this.binding.key);
    if (!n || typeof n != "object" || ArrayBuffer.isView(n)) return this.message("card.empty");
    const s = he("table"), r = s.createTHead().insertRow();
    for (const a of ["measure", "value", "limits", "status"]) r.append(he("th", Je(this.locale, "card." + a)));
    const i = s.createTBody();
    for (const [a, o] of Object.entries(n)) {
      const l = co(o);
      if (!l) continue;
      const c = i.insertRow();
      c.append(he("td", (o == null ? void 0 : o.name) ?? a), he("td", l.text), he("td", l.limits || "—"));
      const u = he("td", l.state || "—");
      u.dataset.state = l.state, c.append(u);
    }
    if (!i.rows.length) return this.message("card.empty");
    this.body.replaceChildren(s);
  }
}
function Uf({ w: e, h: t, crop: n, scale: s }, r, i) {
  const a = s > 0 ? s : 1, o = (n == null ? void 0 : n.x) ?? 0, l = (n == null ? void 0 : n.y) ?? 0, c = (n == null ? void 0 : n.w) ?? r / a, u = (n == null ? void 0 : n.h) ?? i / a;
  return { x: o, y: l, cw: c, ch: u, w: e || o + c, h: t || l + u };
}
class fo extends Dr {
  async render(t, n) {
    var v, w;
    const { images: s = [], values: r } = t, i = this.binding.key, a = i ? s.find((_) => _.key === i) : s.find((_) => _.key === "frame") || s[0], o = ((v = a == null ? void 0 : a.preview) == null ? void 0 : v.data) ?? (a == null ? void 0 : a.jpeg) ?? r[i || "frame"], l = he("canvas");
    l.setAttribute("aria-label", ((w = this.config) == null ? void 0 : w.title) || this.binding.channel);
    const c = l.getContext("2d");
    if (o instanceof Uint8Array) {
      const _ = await createImageBitmap(new Blob([o], { type: "image/jpeg" }));
      try {
        if (n !== this.revision) return;
        l.width = _.width, l.height = _.height, c.drawImage(_, 0, 0);
      } finally {
        _.close();
      }
    } else if (a != null && a.pixels && a.dt === "u8" && [1, 3, 4].includes(a.c)) {
      const { w: _, h: C, c: S, pixels: k } = a;
      if (k.length !== _ * C * S) return this.message("card.error");
      l.width = _, l.height = C;
      const $ = c.createImageData(_, C);
      for (let T = 0, E = 0; T < k.length; T += S, E += 4)
        $.data[E] = k[T], $.data[E + 1] = k[T + (S === 1 ? 0 : 1)], $.data[E + 2] = k[T + (S === 1 ? 0 : 2)], $.data[E + 3] = S === 4 ? k[T + 3] : 255;
      c.putImageData($, 0, 0);
    } else return this.message("card.empty");
    const { x: u, y: d, cw: h, ch: y, w: p, h: m } = Uf(r, l.width, l.height), b = he("div");
    b.style.cssText = "position:relative;width:100%;height:100%;container-type:size";
    const x = he("div");
    x.style.cssText = `position:absolute;inset:0;margin:auto;aspect-ratio:${p}/${m};width:min(100cqw,${100 * p / m}cqh);overflow:hidden`, l.style.cssText = `position:absolute;left:${100 * u / p}%;top:${100 * d / m}%;width:${100 * h / p}%;height:${100 * y / m}%;object-fit:fill`, x.append(l), b.append(x);
    const f = this.overlayLayer(t, (a == null ? void 0 : a.key) ?? i ?? "frame");
    f && x.append(f), this.body.replaceChildren(b);
  }
  // xi.overlay/1 geometry riding the SAME frame (same seq) for this image entry,
  // drawn by the overlay plet's <xi-overlay-layer> over the full-image box. The
  // element is reused across frames so legend toggles (layers, NG only, labels)
  // persist. config.overlay: false disables; {legend, interactive, options}.
  overlayLayer(t, n) {
    var o;
    const s = (o = this.config) == null ? void 0 : o.overlay;
    if (s === !1) return null;
    const r = Wa(t), i = r && Dn(r, n);
    if (!i) return null;
    let a = this.overlayEl;
    return a || (a = this.overlayEl = document.createElement("xi-overlay-layer"), s != null && s.legend && a.setAttribute("legend", ""), s != null && s.interactive && a.setAttribute("interactive", ""), s != null && s.options && (a.options = s.options)), a.target = i.target, a.overlay = r, a;
  }
}
const Xf = `
  :host { display:block; height:100%; box-sizing:border-box; background:var(--xi-bg,#1e1e1e);
          border:1px solid var(--xi-border,#444); border-radius:6px; color:var(--xi-fg,#ddd); overflow:hidden;
          font:13px/1.4 system-ui,sans-serif; }
  .hd { padding:4px 8px; font-size:11px; letter-spacing:.04em; text-transform:uppercase;
        color:var(--xi-muted,#aaa); border-bottom:1px solid var(--xi-border,#444); }
  .body { padding:8px; height:calc(100% - 24px); box-sizing:border-box; }
`;
function Jn(e, t) {
  return e.attachShadow({ mode: "open" }), e.shadowRoot.innerHTML = `<style>${Xf}</style>
    <div class="hd"></div><div class="body"></div>`, e.shadowRoot.querySelector(".hd").textContent = t || "", e.shadowRoot.querySelector(".body");
}
const Gf = (e, t) => e.config && e.config.title || t;
function ho(e) {
  return e == null ? { kind: "none", label: "—", color: "#bbb" } : e <= -99e4 ? { kind: "sys", label: "SYS", color: "#c084fc" } : e > 0 ? { kind: "ok", label: e > 1 ? `OK${e}` : "OK", color: "var(--xi-ok,#3ad17a)" } : e < 0 ? { kind: "ng", label: e < -1 ? `NG${-e}` : "NG", color: "var(--xi-ng,#ff5b5b)" } : { kind: "na", label: "NA", color: "var(--xi-warn,#ffb454)" };
}
class qf extends HTMLElement {
  connectedCallback() {
    this.body = Jn(this, Gf(this, "Verdict")), this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center", this.big = document.createElement("div"), this.big.style.cssText = "font-weight:800;font-size:clamp(20px,7vw,72px);line-height:1", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa);max-width:96%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", this.body.append(this.big, this.sub);
  }
  feed(t) {
    const n = t.result, s = ho(n ? n.code : null);
    this.big.textContent = s.label, this.big.style.color = s.color, this.sub.textContent = n && n.msg ? n.msg : "";
  }
}
class po extends HTMLElement {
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
class Yf extends po {
  connectedCallback() {
    var t, n;
    this.body = Jn(this, ((t = this.config) == null ? void 0 : t.title) || "Throughput"), this.windowSec = ((n = this.config) == null ? void 0 : n.windowSec) || 60, this.stamps = [], this.lastResult = -1, this.lastCompute = null, this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px", this.big = document.createElement("div"), this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700;color:var(--xi-accent,#9ad)", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa)", this.body.append(this.big, this.sub), this.timer = setInterval(() => this.render(), 1e3);
  }
  disconnectedCallback() {
    this.timer && (clearInterval(this.timer), this.timer = 0);
  }
  feed(t) {
    const n = t.result;
    this.live(n) && n.run_id !== this.lastResult && (this.lastResult = n.run_id, this.stamps.push({ time: Date.now(), id: n.run_id })), t.compute_ms != null && (this.lastCompute = t.compute_ms), this.render();
  }
  retract(t) {
    this.stamps = this.stamps.filter((n) => n.id !== t), this.render();
  }
  render() {
    var a, o;
    const t = Date.now(), n = t - this.windowSec * 1e3;
    for (; this.stamps.length && this.stamps[0].time < n; ) this.stamps.shift();
    const s = this.stamps.length, r = s ? Math.max((t - this.stamps[0].time) / 1e3, 1) : this.windowSec, i = s > 1 ? s / r * 60 : 0;
    this.big.textContent = `${i.toFixed(0)} /min`, this.sub.textContent = `${s} in ${this.windowSec}s` + (this.lastCompute != null ? ` · compute ${((o = (a = this.lastCompute).toFixed) == null ? void 0 : o.call(a, 1)) ?? this.lastCompute} ms` : "");
  }
}
class Kf extends po {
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
    this.body = Jn(this, ((n = this.config) == null ? void 0 : n.title) || "Yield"), this.ok = 0, this.ng = 0, this.last = -1, this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px", this.big = document.createElement("div"), this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa)", this.body.append(this.big, this.sub);
  }
  feed(n) {
    var a;
    const s = n.result;
    if (this.live(s) && s.run_id !== this.last) {
      this.last = s.run_id;
      const o = ho(s.code);
      this.recent.set(s.run_id, o.kind), this.recent.size > 512 && this.recent.delete(this.recent.keys().next().value), o.kind === "ok" ? this.ok++ : o.kind === "ng" ? this.ng++ : o.kind === "na" && (this.na = (this.na || 0) + 1);
    }
    const r = this.ok + this.ng, i = r ? 100 * this.ok / r : 0;
    this.big.textContent = `${i.toFixed(1)}%`, this.big.style.color = i >= (((a = this.config) == null ? void 0 : a.warn) ?? 95) ? "var(--xi-ok,#3ad17a)" : "var(--xi-warn,#ffb454)", this.sub.textContent = `OK ${this.ok} / NG ${this.ng}` + (this.na ? ` · NA ${this.na}` : "");
  }
}
class Jf extends HTMLElement {
  connectedCallback() {
    var t;
    this.body = Jn(this, ((t = this.config) == null ? void 0 : t.title) || "Dispatch groups"), this.body.style.cssText = "display:flex;flex-direction:column;gap:10px;padding:10px;overflow:auto", this.peak = {}, this.rows = {};
  }
  feed(t) {
    const n = t.groups || [];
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
        const o = document.createElement("div");
        o.style.cssText = "display:flex;justify-content:space-between;font-size:12px";
        const l = document.createElement("span");
        l.style.fontWeight = "600";
        const c = document.createElement("span");
        c.style.color = "var(--xi-muted,#aaa)", o.append(l, c);
        const u = document.createElement("div");
        u.style.cssText = "display:flex;gap:3px;height:18px", a.append(o, u), this.body.appendChild(a), this.rows[s.name] = a = { row: a, name: l, meta: c, bar: u, cells: [] };
      }
      if (a.name.textContent = `${s.name}  ${i}/${r}`, a.name.style.color = i >= r ? "var(--xi-ok,#3ad17a)" : i > 0 ? "#9ad" : "#bbb", a.meta.textContent = `q ${s.queue_now ?? 0} · drop ${s.dropped ?? 0} · peak ${this.peak[s.name]}`, a.cells.length !== r) {
        a.bar.replaceChildren(), a.cells = [];
        for (let o = 0; o < r; o++) {
          const l = document.createElement("div");
          l.style.cssText = "flex:1 1 0;border-radius:3px;border:1px solid var(--xi-border,#444);min-width:6px", a.bar.appendChild(l), a.cells.push(l);
        }
      }
      a.cells.forEach((o, l) => {
        o.style.background = l < i ? "var(--xi-ok,#3ad17a)" : "#1a1a1a";
      });
    }
  }
}
class Zf extends HTMLElement {
  connectedCallback() {
    var s, r, i;
    if (this.map) return;
    const t = ((s = this.config) == null ? void 0 : s.lang) || this.getAttribute("lang") || "", n = Ls(t || globalThis.navigator && navigator.language);
    this.body = Jn(this, ((r = this.config) == null ? void 0 : r.title) || Je(n, "hmi.card")), this.body.style.padding = "0", this.map = document.createElement("xi-step-map"), (i = this.config) != null && i.sink && this.map.setAttribute("sink", this.config.sink), t && this.map.setAttribute("lang", t), this.body.appendChild(this.map), this._client && (this.map.client = this._client);
  }
  set client(t) {
    this._client = t, this.map && (this.map.client = t);
  }
  get client() {
    return this._client;
  }
  feed() {
  }
}
const mo = {
  verdict: qf,
  throughput: Yf,
  yield: Kf,
  groups: Jf,
  steps: Zf,
  value: Hf,
  image: fo,
  table: Vf
};
for (const [e, t] of Object.entries(mo)) customElements.define(`xi-card-${e}`, t);
const zr = (e) => !!(e && e.card), Zt = (e) => !!(e && (e.dir === "row" || e.dir === "col") && Array.isArray(e.children) && e.children.length >= 1), ht = (e) => !!(e && Array.isArray(e.tabs) && e.tabs.length >= 1 && e.tabs.every((t) => t && t.child)), Zn = () => ({ type: "verdict", bind: {}, config: { title: "(empty)" } });
function jr(e) {
  const t = e.children.length;
  return (Array.isArray(e.weights) && e.weights.length === t ? e.weights.slice() : Array(t).fill(1)).map((s) => typeof s == "number" && s > 0 ? s : 1);
}
function Qf(e) {
  const t = jr(e), n = t.reduce((s, r) => s + r, 0) || 1;
  return t.map((s) => s / n);
}
function vo(e, t) {
  return ht(e) ? e.tabs[t].child : e.children[t];
}
function ed(e, t, n) {
  if (ht(e)) {
    const r = e.tabs.slice();
    return r[t] = { ...r[t], child: n }, { ...e, tabs: r };
  }
  const s = e.children.slice();
  return s[t] = n, { ...e, children: s };
}
function ks(e, t, n = []) {
  if (zr(e)) {
    t(e.card, n);
    return;
  }
  Zt(e) ? e.children.forEach((s, r) => ks(s, t, [...n, r])) : ht(e) && e.tabs.forEach((s, r) => ks(s.child, t, [...n, r]));
}
function yd(e) {
  let t = 0;
  return ks(e, () => t++), t;
}
function td(e, t) {
  let n = e;
  for (const s of t)
    if (Zt(n) || ht(n)) n = vo(n, s);
    else return;
  return n;
}
function Xe(e, t, n) {
  if (t.length === 0) return n(e);
  const [s, ...r] = t;
  return ed(e, s, Xe(vo(e, s), r, n));
}
function xd(e, t, n, s = Zn()) {
  return Xe(e, t, (r) => ({ dir: n === "col" ? "col" : "row", children: [r, { card: s }], weights: [1, 1] }));
}
function wd(e, t, n, s = Zn()) {
  if (n = n === "col" ? "col" : "row", t.length === 0) return { dir: n, children: [e, { card: s }], weights: [1, 1] };
  const r = t.slice(0, -1), i = t[t.length - 1], a = td(e, r);
  return Zt(a) && a.dir === n ? Xe(e, r, (o) => {
    const l = o.children.slice();
    l.splice(i + 1, 0, { card: s });
    const c = jr(o);
    return c.splice(i + 1, 0, c[i]), { ...o, children: l, weights: c };
  }) : Xe(e, t, (o) => ({ dir: n, children: [o, { card: s }], weights: [1, 1] }));
}
function _d(e, t) {
  if (t.length === 0) return { card: Zn() };
  const n = t.slice(0, -1), s = t[t.length - 1];
  return Xe(e, n, (r) => {
    if (!Zt(r)) return r;
    const i = r.children.filter((o, l) => l !== s), a = jr(r).filter((o, l) => l !== s);
    return i.length === 1 ? i[0] : { ...r, children: i, weights: a };
  });
}
function kd(e, t, n) {
  return Xe(e, t, () => ({ card: n }));
}
function Ed(e, t, n) {
  return Xe(e, t, (s) => Zt(s) ? { ...s, weights: n.slice() } : s);
}
function Td(e, t) {
  return Xe(e, t, (n) => ({ tabs: [{ name: "Page 1", child: n }, { name: "Page 2", child: { card: Zn() } }], active: 0 }));
}
function Cd(e, t, n, s = { card: Zn() }) {
  return Xe(e, t, (r) => ht(r) ? { ...r, tabs: [...r.tabs, { name: n || `Page ${r.tabs.length + 1}`, child: s }], active: r.tabs.length } : r);
}
function Sd(e, t, n) {
  return Xe(e, t, (s) => {
    if (!ht(s)) return s;
    const r = s.tabs.filter((i, a) => a !== n);
    return r.length === 1 ? r[0].child : { ...s, tabs: r, active: Math.max(0, Math.min(s.active || 0, r.length - 1)) };
  });
}
function Nd(e, t, n, s) {
  return Xe(e, t, (r) => ht(r) ? { ...r, tabs: r.tabs.map((i, a) => a === n ? { ...i, name: s } : i) } : r);
}
function Ad(e, t, n) {
  return Xe(e, t, (s) => ht(s) ? { ...s, active: n } : s);
}
function Ti(e, t = "root") {
  return zr(e) ? e.card.type || e.card.contribution ? [] : [`${t}: leaf has no card.type`] : Zt(e) ? e.children.flatMap((n, s) => Ti(n, `${t}.${s}`)) : ht(e) ? e.tabs.flatMap((n, s) => Ti(n.child, `${t}.${n.name || s}`)) : [`${t}: node is not a leaf {card}, split {dir,children}, or tabs {tabs}`];
}
function nd(e) {
  var n, s;
  const t = e.filter((r) => r.plugin === "expose");
  return ((n = t.find((r) => r.name === "expose")) == null ? void 0 : n.name) ?? ((s = t[0]) == null ? void 0 : s.name) ?? "expose";
}
function $d(e, t) {
  const n = /* @__PURE__ */ new Map(), s = new Map(t.map((i) => {
    var a;
    return [i.name, (a = i.contributes) == null ? void 0 : a.cards];
  })), r = nd(e);
  for (const { name: i, plugin: a } of e) {
    const o = s.get(a);
    if (Array.isArray(o))
      for (const l of o) {
        const c = l == null ? void 0 : l.source;
        if (!["value", "image", "table"].includes(l == null ? void 0 : l.kind) || typeof l.id != "string" || !l.id || typeof l.title != "string" || !(typeof (c == null ? void 0 : c.channel) == "string" && c.channel || typeof (c == null ? void 0 : c.key) == "string" && c.key)) continue;
        const u = typeof c.channel == "string" && c.channel ? c.channel.replaceAll("{instance}", () => i) : i;
        n.set(i + "/" + l.id, {
          type: l.kind,
          config: { title: l.title },
          bind: { ...c, channel: u, instance: i, sink: c.sink || r }
        });
      }
  }
  return n;
}
function Md(e, t) {
  const n = /* @__PURE__ */ new Set();
  ks(e.layout, (r) => n.add(r.contribution));
  const s = Array.isArray(e.contributions) ? e.contributions : t.keys();
  return [...new Set(s)].filter((r) => t.has(r) && !n.has(r)).map((r) => t.get(r));
}
function Od(e, { client: t, dashboard: n, pollStatsMs: s = 200 }) {
  const r = e.ownerDocument || globalThis.document, i = globalThis.requestAnimationFrame || ((f) => setTimeout(f, 16)), a = { run_id: -1, compute_ms: null, status: null, result: null, groups: [] };
  let o = [], l = 0;
  function c() {
    l || (l = i(() => {
      l = 0;
      for (const f of o)
        try {
          f.feed(a);
        } catch {
        }
    }));
  }
  function u(f) {
    const v = mo[f.type], w = r.createElement(v ? `xi-card-${f.type}` : "div");
    return v || (w.textContent = `unknown card: ${f.type}`, w.style.cssText = "color:#f88;padding:8px"), w.binding = f.bind || {}, w.config = f.config || {}, w.style.minWidth = "0", w.style.minHeight = "0", w.style.overflow = "hidden", v && o.push(w), w;
  }
  function d() {
    for (const f of o) {
      if (!("client" in f)) continue;
      const v = f.closest("[hidden]") ? null : t;
      f.client !== v && (f.client = v);
    }
  }
  function h(f) {
    let v = Math.min(f.active || 0, f.tabs.length - 1);
    const w = r.createElement("div");
    w.style.cssText = "display:flex;flex-direction:column;min-width:0;min-height:0;width:100%;height:100%";
    const _ = r.createElement("div");
    _.style.cssText = "display:flex;gap:2px;flex:0 0 auto;align-items:center;padding:2px 2px 0;overflow:auto";
    const C = r.createElement("div");
    C.style.cssText = "flex:1 1 0;min-width:0;min-height:0;position:relative";
    const S = [], k = [], $ = () => {
      S.forEach((T, E) => {
        const A = E === v;
        T.style.background = A ? "#1e1e1e" : "#121212", T.style.color = A ? "#ddd" : "#888";
      }), k.forEach((T, E) => {
        T.hidden = E !== v, T.style.display = E === v ? T.dataset.disp || "" : "none";
      });
    };
    return f.tabs.forEach((T, E) => {
      const A = r.createElement("div");
      A.style.cssText = "padding:4px 11px;cursor:pointer;border-radius:6px 6px 0 0;border:1px solid #333;border-bottom:none;font:12px system-ui,sans-serif", A.textContent = T.name || `Page ${E + 1}`, A.onclick = () => {
        v = E, $(), d();
      }, S.push(A), _.appendChild(A);
      const M = y(T.child);
      M.style.cssText += ";position:absolute;inset:0;min-width:0;min-height:0;border:1px solid #333;border-radius:0 6px 6px 6px;overflow:hidden", M.dataset.disp = M.style.display, k.push(M), C.appendChild(M);
    }), $(), w.append(_, C), w;
  }
  function y(f) {
    if (zr(f)) return u(f.card);
    if (ht(f)) return h(f);
    if (!Zt(f)) {
      const C = r.createElement("div");
      return C.textContent = "bad layout node", C.style.color = "#f88", C;
    }
    const v = f.dir === "col", w = r.createElement("div");
    w.style.cssText = `display:flex;flex-direction:${v ? "column" : "row"};min-width:0;min-height:0;width:100%;height:100%`;
    const _ = Qf(f);
    return f.children.forEach((C, S) => {
      const k = y(C);
      k.style.flex = `${_[S]} 1 0`, k.style.minWidth = "0", k.style.minHeight = "0", w.appendChild(k);
    }), w;
  }
  function p() {
    o = [], e.replaceChildren(), e.style.cssText += ";display:flex;min-width:0;min-height:0";
    const f = n && n.layout;
    if (!f) return;
    const v = y(f);
    v.style.flex = "1 1 0", v.style.minWidth = "0", v.style.minHeight = "0", e.appendChild(v), d(), c();
  }
  const m = (f) => {
    var v;
    for (const w of o) (v = w.excludeRun) == null || v.call(w, f.detail);
  };
  e.addEventListener("xi-nonlive", m);
  const b = [
    () => e.removeEventListener("xi-nonlive", m),
    t.onEvent((f) => {
      f.name === "run_finished" && f.data ? (typeof f.data.run_id == "number" && (a.run_id = f.data.run_id), typeof f.data.inspect_compute_us == "number" ? a.compute_ms = f.data.inspect_compute_us / 1e3 : typeof f.data.ms == "number" && (a.compute_ms = f.data.ms), c()) : f.name === "run_result" && f.data ? (a.result = f.data, c()) : f.name === "status" && (a.status = f.data, c());
    })
  ], x = setInterval(() => {
    t.cmd("dispatch_stats").then((f) => {
      f && Array.isArray(f.groups) && (a.groups = f.groups, c());
    }).catch(() => {
    });
  }, s);
  return p(), {
    setDashboard(f) {
      n = f, p();
    },
    state: a,
    destroy() {
      b.forEach((f) => f()), clearInterval(x), e.replaceChildren();
    }
  };
}
const Id = [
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
  "xi-step-map",
  "xi-overlay-layer"
];
export {
  tf as BUSY_CLOSE_CODE,
  mo as CARDS,
  _i as COLORMAPS,
  cf as CONTROL_TAGS,
  ao as RENDERERS,
  Ja as STEPS_CHANNEL,
  ld as SeatModel,
  Vu as StepModel,
  lr as TOOLS,
  Id as XI_COMPONENTS,
  od as XiClient,
  wd as addSibling,
  Cd as addTab,
  Md as appendedCards,
  yd as countLeaves,
  af as createVsCodeApi,
  Ka as decodeXEX1,
  su as describeOverlay,
  ks as eachLeaf,
  Zn as emptyCard,
  nd as exposeSink,
  td as getNode,
  Cf as heatmapRGBA,
  hu as hitTestOverlay,
  Tf as imageRGBA,
  uf as inferDescriptor,
  cd as installVsCodeShim,
  zr as isLeaf,
  Zt as isSplit,
  ht as isTabs,
  Ls as langOf,
  ni as makeTool,
  Od as mountDashboard,
  gd as mountLiveView,
  vd as mountOverlayLayer,
  dd as mountPanel,
  hd as mountParamPanel,
  md as mountPluginlets,
  fd as mountSchema,
  io as normalize,
  ru as overlayDrawOps,
  Wa as overlayFromFrame,
  Af as overlayOps,
  ff as paramsToControls,
  ju as parseStepTrace,
  If as pickRenderer,
  Sf as profilePoints,
  $d as projectCards,
  ro as readScalars,
  ad as registerDrawHook,
  bd as registerTeachPanelDemo,
  id as registerTool,
  of as registerWidget,
  _d as removePane,
  Sd as removeTab,
  Nd as renameTab,
  pd as renderDescriptor,
  Ad as setActive,
  kd as setCard,
  Ed as setWeights,
  xd as splitLeaf,
  $f as tableRows,
  Bu as traceFromFrame,
  ud as unregisterWidget,
  Ti as validate,
  Qf as weightsOf,
  Td as wrapInTabs,
  Je as xiT
};
