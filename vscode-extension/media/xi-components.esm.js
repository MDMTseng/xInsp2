var bo = Object.defineProperty;
var Ws = (e) => {
  throw TypeError(e);
};
var go = (e, t, n) => t in e ? bo(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var K = (e, t, n) => go(e, typeof t != "symbol" ? t + "" : t, n), Rr = (e, t, n) => t.has(e) || Ws("Cannot " + n);
var b = (e, t, n) => (Rr(e, t, "read from private field"), n ? n.call(e) : t.get(e)), P = (e, t, n) => t.has(e) ? Ws("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), L = (e, t, n, r) => (Rr(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n), D = (e, t, n) => (Rr(e, t, "access private method"), n);
var Ci;
typeof window < "u" && ((Ci = window.__svelte ?? (window.__svelte = {})).v ?? (Ci.v = /* @__PURE__ */ new Set())).add("5");
const yo = 1, xo = 2, Ai = 4, wo = 8, _o = 16, ko = 1, Eo = 4, To = 8, Co = 16, So = 1, No = 2, $i = "[", hs = "[!", js = "[?", ps = "]", hn = {}, oe = Symbol("uninitialized"), Ao = "http://www.w3.org/1999/xhtml", Mi = !1;
var ms = Array.isArray, $o = Array.prototype.indexOf, dr = Array.prototype.includes, Sr = Array.from, hr = Object.keys, pr = Object.defineProperty, Ht = Object.getOwnPropertyDescriptor, Mo = Object.getOwnPropertyDescriptors, Oo = Object.prototype, Io = Array.prototype, Oi = Object.getPrototypeOf, Hs = Object.isExtensible;
const Lo = () => {
};
function Ro(e) {
  for (var t = 0; t < e.length; t++)
    e[t]();
}
function Ii() {
  var e, t, n = new Promise((r, s) => {
    e = r, t = s;
  });
  return { promise: n, resolve: e, reject: t };
}
const pe = 2, pn = 4, Nr = 8, Li = 1 << 24, Ze = 16, tt = 32, kt = 64, Vr = 128, qe = 512, le = 1024, ce = 2048, ct = 4096, _e = 8192, Re = 16384, Kt = 32768, Ur = 1 << 25, mn = 65536, mr = 1 << 17, Po = 1 << 18, Jt = 1 << 19, Do = 1 << 20, at = 1 << 25, Gt = 65536, vr = 1 << 21, rn = 1 << 22, Ot = 1 << 23, qt = Symbol("$state"), Ri = Symbol("legacy props"), Fo = Symbol(""), nr = Symbol("attributes"), Xr = Symbol("class"), Gr = Symbol("style"), Cn = Symbol("text"), Pi = Symbol("form reset"), Ar = new class extends Error {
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
), vs = 3, Un = 8;
function Bo() {
  throw new Error("https://svelte.dev/e/async_derived_orphan");
}
function zo(e, t, n) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function Wo(e) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function jo() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function Ho(e) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function qo() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function Vo() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function Uo(e) {
  throw new Error("https://svelte.dev/e/props_invalid_value");
}
function Xo() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function Go() {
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
function $r(e) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function Zo() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function Qo() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let q = !1;
function Qe(e) {
  q = e;
}
let Q;
function Pe(e) {
  if (e === null)
    throw $r(), hn;
  return Q = e;
}
function Xn() {
  return Pe(/* @__PURE__ */ Ct(Q));
}
function F(e) {
  if (q) {
    if (/* @__PURE__ */ Ct(Q) !== null)
      throw $r(), hn;
    Q = e;
  }
}
function el(e = 1) {
  if (q) {
    for (var t = e, n = Q; t--; )
      n = /** @type {TemplateNode} */
      /* @__PURE__ */ Ct(n);
    Q = n;
  }
}
function br(e = !0) {
  for (var t = 0, n = Q; ; ) {
    if (n.nodeType === Un) {
      var r = (
        /** @type {Comment} */
        n.data
      );
      if (r === ps) {
        if (t === 0) return n;
        t -= 1;
      } else (r === $i || r === hs || // "[1", "[2", etc. for if blocks
      r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
    }
    var s = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ Ct(n)
    );
    e && n.remove(), n = s;
  }
}
function Fi(e) {
  if (!e || e.nodeType !== Un)
    throw $r(), hn;
  return (
    /** @type {Comment} */
    e.data
  );
}
function Bi(e) {
  return e === this.v;
}
function tl(e, t) {
  return e != e ? t == t : e !== t || e !== null && typeof e == "object" || typeof e == "function";
}
function zi(e) {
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
      j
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
    for (var r of n)
      ha(r);
  }
  return e !== void 0 && (t.x = e), t.i = !0, ke = t.p, e ?? /** @type {T} */
  {};
}
function Wi() {
  return !0;
}
let Lt = [];
function ji() {
  var e = Lt;
  Lt = [], Ro(e);
}
function _t(e) {
  if (Lt.length === 0 && !In) {
    var t = Lt;
    queueMicrotask(() => {
      t === Lt && ji();
    });
  }
  Lt.push(e);
}
function rl() {
  for (; Lt.length > 0; )
    ji();
}
function Hi(e) {
  var t = j;
  if (t === null)
    return H.f |= Ot, e;
  if ((t.f & Kt) === 0 && (t.f & pn) === 0)
    throw e;
  Mt(e, t);
}
function Mt(e, t) {
  if (!(t !== null && (t.f & Re) !== 0)) {
    for (; t !== null; ) {
      if ((t.f & Vr) !== 0) {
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
const sl = -7169;
function re(e, t) {
  e.f = e.f & sl | t;
}
function bs(e) {
  (e.f & qe) !== 0 || e.deps === null ? re(e, le) : re(e, ct);
}
function qi(e) {
  if (e !== null)
    for (const t of e)
      (t.f & pe) === 0 || (t.f & Gt) === 0 || (t.f ^= Gt, qi(
        /** @type {Derived} */
        t.deps
      ));
}
function Vi(e, t, n) {
  (e.f & ce) !== 0 ? t.add(e) : (e.f & ct) !== 0 && n.add(e), qi(e.deps), re(e, le);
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
  let t = 0, n = Yt(0), r;
  return () => {
    ks() && (R(n), Ts(() => (t === 0 && (r = As(() => e(() => Ln(n)))), t += 1, () => {
      _t(() => {
        t -= 1, t === 0 && (r == null || r(), r = void 0, Ln(n));
      });
    })));
  };
}
var ol = mn | Jt;
function ll(e, t, n, r) {
  new cl(e, t, n, r);
}
var Me, Fn, ze, Ft, Te, We, ye, Oe, pt, Bt, Nt, sn, Bn, zn, mt, Er, ee, Ui, Xi, Gi, Yr, rr, sr, Kr, Jr;
class cl {
  /**
   * @param {TemplateNode} node
   * @param {BoundaryProps} props
   * @param {((anchor: Node) => void)} children
   * @param {((error: unknown) => unknown) | undefined} [transform_error]
   */
  constructor(t, n, r, s) {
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
    P(this, Fn, q ? Q : null);
    /** @type {BoundaryProps} */
    P(this, ze);
    /** @type {((anchor: Node) => void)} */
    P(this, Ft);
    /** @type {Effect} */
    P(this, Te);
    /** @type {Effect | null} */
    P(this, We, null);
    /** @type {Effect | null} */
    P(this, ye, null);
    /** @type {Effect | null} */
    P(this, Oe, null);
    /** @type {DocumentFragment | null} */
    P(this, pt, null);
    P(this, Bt, 0);
    P(this, Nt, 0);
    P(this, sn, !1);
    /** @type {Set<Effect>} */
    P(this, Bn, /* @__PURE__ */ new Set());
    /** @type {Set<Effect>} */
    P(this, zn, /* @__PURE__ */ new Set());
    /**
     * A source containing the number of pending async deriveds/expressions.
     * Only created if `$effect.pending()` is used inside the boundary,
     * otherwise updating the source results in needless `Batch.ensure()`
     * calls followed by no-op flushes
     * @type {Source<number> | null}
     */
    P(this, mt, null);
    P(this, Er, al(() => (L(this, mt, Yt(b(this, Bt))), () => {
      L(this, mt, null);
    })));
    var i;
    L(this, Me, t), L(this, ze, n), L(this, Ft, (a) => {
      var o = (
        /** @type {Effect} */
        j
      );
      o.b = this, o.f |= Vr, r(a);
    }), this.parent = /** @type {Effect} */
    j.b, this.transform_error = s ?? ((i = this.parent) == null ? void 0 : i.transform_error) ?? ((a) => a), L(this, Te, Cs(() => {
      if (q) {
        const a = (
          /** @type {Comment} */
          b(this, Fn)
        );
        Xn();
        const o = a.data === hs;
        if (a.data.startsWith(js)) {
          const c = JSON.parse(a.data.slice(js.length));
          D(this, ee, Xi).call(this, c);
        } else o ? D(this, ee, Gi).call(this) : D(this, ee, Ui).call(this);
      } else
        D(this, ee, Yr).call(this);
    }, ol)), q && L(this, Me, Q);
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(t) {
    Vi(t, b(this, Bn), b(this, zn));
  }
  /**
   * Returns `false` if the effect exists inside a boundary whose pending snippet is shown
   * @returns {boolean}
   */
  is_rendered() {
    return !this.is_pending && (!this.parent || this.parent.is_rendered());
  }
  has_pending_snippet() {
    return !!b(this, ze).pending;
  }
  /**
   * Update the source that powers `$effect.pending()` inside this boundary,
   * and controls when the current `pending` snippet (if any) is removed.
   * Do not call from inside the class
   * @param {1 | -1} d
   * @param {Batch} batch
   */
  update_pending_count(t, n) {
    D(this, ee, Kr).call(this, t, n), L(this, Bt, b(this, Bt) + t), !(!b(this, mt) || b(this, sn)) && (L(this, sn, !0), _t(() => {
      L(this, sn, !1), b(this, mt) && bn(b(this, mt), b(this, Bt));
    }));
  }
  get_effect_pending() {
    return b(this, Er).call(this), R(
      /** @type {Source<number>} */
      b(this, mt)
    );
  }
  /** @param {unknown} error */
  error(t) {
    if (!b(this, ze).onerror && !b(this, ze).failed)
      throw t;
    B != null && B.is_fork ? (b(this, We) && B.skip_effect(b(this, We)), b(this, ye) && B.skip_effect(b(this, ye)), b(this, Oe) && B.skip_effect(b(this, Oe)), B.oncommit(() => {
      D(this, ee, Jr).call(this, t);
    })) : D(this, ee, Jr).call(this, t);
  }
}
Me = new WeakMap(), Fn = new WeakMap(), ze = new WeakMap(), Ft = new WeakMap(), Te = new WeakMap(), We = new WeakMap(), ye = new WeakMap(), Oe = new WeakMap(), pt = new WeakMap(), Bt = new WeakMap(), Nt = new WeakMap(), sn = new WeakMap(), Bn = new WeakMap(), zn = new WeakMap(), mt = new WeakMap(), Er = new WeakMap(), ee = new WeakSet(), Ui = function() {
  try {
    L(this, We, He(() => b(this, Ft).call(this, b(this, Me))));
  } catch (t) {
    this.error(t);
  }
}, /**
 * @param {unknown} error The deserialized error from the server's hydration comment
 */
Xi = function(t) {
  const n = b(this, ze).failed;
  n && L(this, Oe, He(() => {
    n(
      b(this, Me),
      () => t,
      () => () => {
      }
    );
  }));
}, Gi = function() {
  const t = b(this, ze).pending;
  t && (this.is_pending = !0, L(this, ye, He(() => t(b(this, Me)))), _t(() => {
    var n = L(this, pt, document.createDocumentFragment()), r = ot();
    n.append(r), L(this, We, D(this, ee, sr).call(this, () => He(() => b(this, Ft).call(this, r)))), b(this, Nt) === 0 && (b(this, Me).before(n), L(this, pt, null), Ut(
      /** @type {Effect} */
      b(this, ye),
      () => {
        L(this, ye, null);
      }
    ), D(this, ee, rr).call(
      this,
      /** @type {Batch} */
      B
    ));
  }));
}, Yr = function() {
  try {
    if (this.is_pending = this.has_pending_snippet(), L(this, Nt, 0), L(this, Bt, 0), L(this, We, He(() => {
      b(this, Ft).call(this, b(this, Me));
    })), b(this, Nt) > 0) {
      var t = L(this, pt, document.createDocumentFragment());
      Ns(b(this, We), t);
      const n = (
        /** @type {(anchor: Node) => void} */
        b(this, ze).pending
      );
      L(this, ye, He(() => n(b(this, Me))));
    } else
      D(this, ee, rr).call(
        this,
        /** @type {Batch} */
        B
      );
  } catch (n) {
    this.error(n);
  }
}, /**
 * @param {Batch} batch
 */
rr = function(t) {
  this.is_pending = !1, t.transfer_effects(b(this, Bn), b(this, zn));
}, /**
 * @template T
 * @param {() => T} fn
 */
sr = function(t) {
  var n = j, r = H, s = ke;
  Ve(b(this, Te)), Ae(b(this, Te)), vn(b(this, Te).ctx);
  try {
    return It.ensure(), t();
  } catch (i) {
    return Hi(i), null;
  } finally {
    Ve(n), Ae(r), vn(s);
  }
}, /**
 * Updates the pending count associated with the currently visible pending snippet,
 * if any, such that we can replace the snippet with content once work is done
 * @param {1 | -1} d
 * @param {Batch} batch
 */
Kr = function(t, n) {
  var r;
  if (!this.has_pending_snippet()) {
    this.parent && D(r = this.parent, ee, Kr).call(r, t, n);
    return;
  }
  L(this, Nt, b(this, Nt) + t), b(this, Nt) === 0 && (D(this, ee, rr).call(this, n), b(this, ye) && Ut(b(this, ye), () => {
    L(this, ye, null);
  }), b(this, pt) && (b(this, Me).before(b(this, pt)), L(this, pt, null)));
}, /**
 * @param {unknown} error
 */
Jr = function(t) {
  b(this, We) && (Ee(b(this, We)), L(this, We, null)), b(this, ye) && (Ee(b(this, ye)), L(this, ye, null)), b(this, Oe) && (Ee(b(this, Oe)), L(this, Oe, null)), q && (Pe(
    /** @type {TemplateNode} */
    b(this, Fn)
  ), el(), Pe(br()));
  var n = b(this, ze).onerror;
  let r = b(this, ze).failed;
  var s = !1, i = !1;
  const a = () => {
    if (s) {
      Qo();
      return;
    }
    s = !0, i && Ko(), b(this, Oe) !== null && Ut(b(this, Oe), () => {
      L(this, Oe, null);
    }), D(this, ee, sr).call(this, () => {
      D(this, ee, Yr).call(this);
    });
  }, o = (l) => {
    try {
      i = !0, n == null || n(l, a), i = !1;
    } catch (c) {
      Mt(c, b(this, Te) && b(this, Te).parent);
    }
    r && L(this, Oe, D(this, ee, sr).call(this, () => {
      try {
        return He(() => {
          var c = (
            /** @type {Effect} */
            j
          );
          c.b = this, c.f |= Vr, r(
            b(this, Me),
            () => l,
            () => a
          );
        });
      } catch (c) {
        return Mt(
          c,
          /** @type {Effect} */
          b(this, Te).parent
        ), null;
      }
    }));
  };
  _t(() => {
    var l;
    try {
      l = this.transform_error(t);
    } catch (c) {
      Mt(c, b(this, Te) && b(this, Te).parent);
      return;
    }
    l !== null && typeof l == "object" && typeof /** @type {any} */
    l.then == "function" ? l.then(
      o,
      /** @param {unknown} e */
      (c) => Mt(c, b(this, Te) && b(this, Te).parent)
    ) : o(l);
  });
};
function ul(e, t, n, r) {
  const s = Rn;
  var i = e.filter((y) => !y.settled), a = t.map(s);
  if (n.length === 0 && i.length === 0) {
    r(a);
    return;
  }
  var o = (
    /** @type {Effect} */
    j
  ), l = fl(), c = i.length === 1 ? i[0].promise : i.length > 1 ? Promise.all(i.map((y) => y.promise)) : null;
  function u(y) {
    if ((o.f & Re) === 0) {
      l();
      try {
        r([...a, ...y]);
      } catch (p) {
        Mt(p, o);
      }
      gr();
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
    l(), h(), gr();
  }) : h();
}
function fl() {
  var e = (
    /** @type {Effect} */
    j
  ), t = H, n = ke, r = (
    /** @type {Batch} */
    B
  );
  return function(i = !0) {
    Ve(e), Ae(t), vn(n), i && (e.f & Re) === 0 && (r == null || r.activate(), r == null || r.apply());
  };
}
function gr(e = !0) {
  Ve(null), Ae(null), vn(null), e && (B == null || B.deactivate());
}
function Yi() {
  var e = (
    /** @type {Effect} */
    j
  ), t = e.b, n = (
    /** @type {Batch} */
    B
  ), r = !!(t != null && t.is_rendered());
  return t == null || t.update_pending_count(1, n), n.increment(r, e), () => {
    t == null || t.update_pending_count(-1, n), n.decrement(r, e);
  };
}
// @__NO_SIDE_EFFECTS__
function Rn(e) {
  var t = pe | ce;
  return j !== null && (j.f |= Jt), {
    ctx: ke,
    deps: null,
    effects: null,
    equals: Bi,
    f: t,
    fn: e,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      oe
    ),
    wv: 0,
    parent: j,
    ac: null
  };
}
const Sn = Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function dl(e, t, n) {
  let r = (
    /** @type {Effect | null} */
    j
  );
  r === null && Bo();
  var s = (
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
      j
    ), c = Ii();
    s = c.promise;
    try {
      Promise.resolve(e()).then(c.resolve, (m) => {
        m !== Ar && c.reject(m);
      }).finally(gr);
    } catch (m) {
      c.reject(m), gr();
    }
    var u = (
      /** @type {Batch} */
      B
    );
    if (a) {
      if ((l.f & Kt) !== 0)
        var d = Yi();
      if (
        // boundary can be null if the async derived is inside an $effect.root not connected to the component render tree
        (y = r.b) != null && y.is_rendered()
      )
        (p = u.async_deriveds.get(l)) == null || p.reject(Sn);
      else
        for (const m of o.values())
          m.reject(Sn);
      o.add(c), u.async_deriveds.set(l, c);
    }
    const h = (m, g = void 0) => {
      d == null || d(), o.delete(c), g !== Sn && (u.activate(), g ? (i.f |= Ot, bn(i, g)) : ((i.f & Ot) !== 0 && (i.f ^= Ot), bn(i, m)), u.deactivate());
    };
    c.promise.then(h, (m) => h(null, m || "unknown"));
  }), Es(() => {
    for (const l of o)
      l.reject(Sn);
  }), new Promise((l) => {
    function c(u) {
      function d() {
        u === s ? l(i) : c(s);
      }
      u.then(d, d);
    }
    c(s);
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
  return t.equals = zi, t;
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
function gs(e) {
  var t, n = j, r = e.parent;
  if (!Et && r !== null && e.v !== oe && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (r.f & (Re | _e)) !== 0)
    return Jo(), e.v;
  Ve(r);
  try {
    e.f &= ~Gt, hl(e), t = ka(e);
  } finally {
    Ve(n);
  }
  return t;
}
function Ji(e) {
  var t = gs(e);
  if (!e.equals(t) && (e.wv = wa(), (!(B != null && B.is_fork) || e.deps === null) && (B !== null ? (B.capture(e, t, !0), On == null || On.capture(e, t, !0)) : e.v = t, e.deps === null))) {
    re(e, le);
    return;
  }
  Et || (de !== null ? (ks() || B != null && B.is_fork) && de.set(e, t) : bs(e));
}
function pl(e) {
  var t, n;
  if (e.effects !== null)
    for (const r of e.effects)
      (r.teardown || r.ac) && ((t = r.teardown) == null || t.call(r), (n = r.ac) == null || n.abort(Ar), r.fn !== null && (r.teardown = Lo), r.ac = null, Pn(r, 0), Ss(r));
}
function Zi(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      t.teardown && t.fn !== null && yn(t);
}
let Pr = null, Qt = null, B = null, On = null, de = null, Zr = null, In = !1, Dr = !1, nn = null, ir = null;
var qs = 0;
let ml = 1;
var an, At, zt, on, ln, cn, vt, un, Ce, Wn, bt, Ye, st, fn, Wt, J, Qr, Nn, es, Qi, ea, tn, vl, An;
const Tr = class Tr {
  constructor() {
    P(this, J);
    K(this, "id", ml++);
    /** True as soon as `#process` was called */
    P(this, an, !1);
    K(this, "linked", !0);
    /** @type {Batch | null} */
    P(this, At, null);
    /** @type {Batch | null} */
    P(this, zt, null);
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
    P(this, Wn, []);
    /**
     * Deferred effects (which run after async work has completed) that are DIRTY
     * @type {Set<Effect>}
     */
    P(this, bt, /* @__PURE__ */ new Set());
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
    P(this, st, /* @__PURE__ */ new Map());
    /**
     * Inverse of #skipped_branches which we need to tell prior batches to unskip them when committing
     * @type {Set<Effect>}
     */
    P(this, fn, /* @__PURE__ */ new Set());
    K(this, "is_fork", !1);
    P(this, Wt, !1);
    Qt === null ? Pr = Qt = this : (L(Qt, zt, this), L(this, At, Qt)), Qt = this;
  }
  /**
   * Add an effect to the #skipped_branches map and reset its children
   * @param {Effect} effect
   */
  skip_effect(t) {
    b(this, st).has(t) || b(this, st).set(t, { d: [], m: [] }), b(this, fn).delete(t);
  }
  /**
   * Remove an effect from the #skipped_branches map and reschedule
   * any tracked dirty/maybe_dirty child effects
   * @param {Effect} effect
   * @param {(e: Effect) => void} callback
   */
  unskip_effect(t, n = (r) => this.schedule(r)) {
    var r = b(this, st).get(t);
    if (r) {
      b(this, st).delete(t);
      for (var s of r.d)
        re(s, ce), n(s);
      for (s of r.m)
        re(s, ct), n(s);
    }
    b(this, fn).add(t);
  }
  /**
   * Associate a change to a given source with the current
   * batch, noting its previous and current values
   * @param {Value} source
   * @param {any} value
   * @param {boolean} [is_derived]
   */
  capture(t, n, r = !1) {
    t.v !== oe && !this.previous.has(t) && this.previous.set(t, t.v), (t.f & Ot) === 0 && (this.current.set(t, [n, r]), de == null || de.set(t, n)), this.is_fork || (t.v = n);
  }
  activate() {
    B = this;
  }
  deactivate() {
    B = null, de = null;
  }
  flush() {
    try {
      Dr = !0, B = this, D(this, J, Nn).call(this);
    } finally {
      qs = 0, Zr = null, nn = null, ir = null, Dr = !1, B = null, de = null, Vt.clear();
    }
  }
  discard() {
    var t;
    for (const n of b(this, ln)) n(this);
    b(this, ln).clear();
    for (const n of this.async_deriveds.values())
      n.reject(Sn);
    D(this, J, An).call(this), (t = b(this, un)) == null || t.resolve();
  }
  /**
   * @param {Effect} effect
   */
  register_created_effect(t) {
    b(this, Wn).push(t);
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  increment(t, n) {
    if (L(this, cn, b(this, cn) + 1), t) {
      let r = b(this, vt).get(n) ?? 0;
      b(this, vt).set(n, r + 1);
    }
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  decrement(t, n) {
    if (L(this, cn, b(this, cn) - 1), t) {
      let r = b(this, vt).get(n) ?? 0;
      r === 1 ? b(this, vt).delete(n) : b(this, vt).set(n, r - 1);
    }
    b(this, Wt) || (L(this, Wt, !0), _t(() => {
      L(this, Wt, !1), this.linked && this.flush();
    }));
  }
  /**
   * @param {Set<Effect>} dirty_effects
   * @param {Set<Effect>} maybe_dirty_effects
   */
  transfer_effects(t, n) {
    for (const r of t)
      b(this, bt).add(r);
    for (const r of n)
      b(this, Ye).add(r);
    t.clear(), n.clear();
  }
  /** @param {(batch: Batch) => void} fn */
  oncommit(t) {
    b(this, on).add(t);
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(t) {
    b(this, ln).add(t);
  }
  settled() {
    return (b(this, un) ?? L(this, un, Ii())).promise;
  }
  static ensure() {
    if (B === null) {
      const t = B = new Tr();
      !Dr && !In && _t(() => {
        b(t, an) || t.flush();
      });
    }
    return B;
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
    var s;
    if (Zr = t, (s = t.b) != null && s.is_pending && (t.f & (pn | Nr | Li)) !== 0 && (t.f & Kt) === 0) {
      t.b.defer_effect(t);
      return;
    }
    for (var n = t; n.parent !== null; ) {
      n = n.parent;
      var r = n.f;
      if (nn !== null && n === j && (H === null || (H.f & pe) === 0))
        return;
      if ((r & (kt | tt)) !== 0) {
        if ((r & le) === 0)
          return;
        n.f ^= le;
      }
    }
    b(this, Ce).push(n);
  }
};
an = new WeakMap(), At = new WeakMap(), zt = new WeakMap(), on = new WeakMap(), ln = new WeakMap(), cn = new WeakMap(), vt = new WeakMap(), un = new WeakMap(), Ce = new WeakMap(), Wn = new WeakMap(), bt = new WeakMap(), Ye = new WeakMap(), st = new WeakMap(), fn = new WeakMap(), Wt = new WeakMap(), J = new WeakSet(), Qr = function() {
  if (this.is_fork) return !0;
  for (const r of b(this, vt).keys()) {
    for (var t = r, n = !1; t.parent !== null; ) {
      if (b(this, st).has(t)) {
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
  L(this, an, !0), qs++ > 1e3 && (D(this, J, An).call(this), bl());
  for (const h of b(this, bt))
    b(this, Ye).delete(h), re(h, ce), this.schedule(h);
  for (const h of b(this, Ye))
    re(h, ct), this.schedule(h);
  const t = b(this, Ce);
  L(this, Ce, []), this.apply();
  var n = nn = [], r = [], s = ir = [];
  for (const h of t)
    try {
      D(this, J, es).call(this, h, n, r);
    } catch (y) {
      throw ra(h), D(this, J, Qr).call(this) || this.discard(), y;
    }
  if (B = null, s.length > 0) {
    var i = Tr.ensure();
    for (const h of s)
      i.schedule(h);
  }
  if (nn = null, ir = null, D(this, J, Qr).call(this)) {
    D(this, J, tn).call(this, r), D(this, J, tn).call(this, n);
    for (const [h, y] of b(this, st))
      na(h, y);
    s.length > 0 && /** @type {unknown} */
    D(l = B, J, Nn).call(l);
    return;
  }
  const a = D(this, J, Qi).call(this);
  if (a) {
    D(this, J, tn).call(this, r), D(this, J, tn).call(this, n), D(c = a, J, ea).call(c, this);
    return;
  }
  b(this, bt).clear(), b(this, Ye).clear();
  for (const h of b(this, on)) h(this);
  b(this, on).clear(), On = this, Vs(r), Vs(n), On = null, (u = b(this, un)) == null || u.resolve();
  var o = (
    /** @type {Batch | null} */
    /** @type {unknown} */
    B
  );
  if (b(this, cn) === 0 && (b(this, Ce).length === 0 || o !== null) && D(this, J, An).call(this), b(this, Ce).length > 0)
    if (o !== null) {
      const h = o;
      b(h, Ce).push(...b(this, Ce).filter((y) => !b(h, Ce).includes(y)));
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
es = function(t, n, r) {
  t.f ^= le;
  for (var s = t.first; s !== null; ) {
    var i = s.f, a = (i & (tt | kt)) !== 0, o = a && (i & le) !== 0, l = o || (i & _e) !== 0 || b(this, st).has(s);
    if (!l && s.fn !== null) {
      a ? s.f ^= le : (i & pn) !== 0 ? n.push(s) : Gn(s) && ((i & Ze) !== 0 && b(this, Ye).add(s), yn(s));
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
}, Qi = function() {
  for (var t = b(this, At); t !== null; ) {
    if (!t.is_fork) {
      for (const [n, [, r]] of this.current)
        if (t.current.has(n) && !r)
          return t;
    }
    t = b(t, At);
  }
  return null;
}, /**
 * @param {Batch} batch
 */
ea = function(t) {
  var r;
  for (const [s, i] of t.current)
    !this.previous.has(s) && t.previous.has(s) && this.previous.set(s, t.previous.get(s)), this.current.set(s, i);
  for (const [s, i] of t.async_deriveds) {
    const a = this.async_deriveds.get(s);
    a && i.promise.then(a.resolve).catch(a.reject);
  }
  t.async_deriveds.clear(), this.transfer_effects(b(t, bt), b(t, Ye));
  const n = (s) => {
    var i = s.reactions;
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
          a & (rn | Ze) && !this.async_deriveds.has(o) && (b(this, Ye).delete(o), re(o, ce), this.schedule(o));
        }
      }
  };
  for (const s of this.current.keys())
    n(s);
  this.oncommit(() => t.discard()), D(r = t, J, An).call(r), B = this, D(this, J, Nn).call(this);
}, /**
 * @param {Effect[]} effects
 */
tn = function(t) {
  for (var n = 0; n < t.length; n += 1)
    Vi(t[n], b(this, bt), b(this, Ye));
}, vl = function() {
  var d;
  for (let h = Pr; h !== null; h = b(h, zt)) {
    var t = h.id < this.id, n = [];
    for (const [y, [p, m]] of this.current) {
      if (h.current.has(y)) {
        var r = (
          /** @type {[any, boolean]} */
          h.current.get(y)[0]
        );
        if (t && p !== r)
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
    var s = [...h.current.keys()].filter(
      (y) => !/** @type {[any, boolean]} */
      h.current.get(y)[1]
    );
    if (!(!b(h, an) || s.length === 0)) {
      var i = s.filter((y) => !this.current.has(y));
      if (i.length === 0)
        t && h.discard();
      else if (n.length > 0) {
        if (t)
          for (const y of b(this, fn))
            h.unskip_effect(y, (p) => {
              var m;
              (p.f & (Ze | rn)) !== 0 ? h.schedule(p) : D(m = h, J, tn).call(m, [p]);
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
          for (const y of b(this, Wn))
            (y.f & (Re | _e | mr)) === 0 && ys(y, c, o) && ((y.f & (rn | Ze)) !== 0 ? (re(y, ce), h.schedule(y)) : b(h, bt).add(y));
        if (b(h, Ce).length > 0 && !b(h, Wt)) {
          h.apply();
          for (var u of b(h, Ce))
            D(d = h, J, es).call(d, u, [], []);
          L(h, Ce, []);
        }
        h.deactivate();
      }
    }
  }
}, An = function() {
  if (this.linked) {
    var t = b(this, At), n = b(this, zt);
    t === null ? Pr = n : L(t, zt, n), n === null ? Qt = t : L(n, At, t), this.linked = !1;
  }
};
let It = Tr;
function O(e) {
  var t = In;
  In = !0;
  try {
    for (var n; ; ) {
      if (rl(), B === null)
        return (
          /** @type {T} */
          n
        );
      B.flush();
    }
  } finally {
    In = t;
  }
}
function bl() {
  try {
    qo();
  } catch (e) {
    Mt(e, Zr);
  }
}
let Xe = null;
function Vs(e) {
  var t = e.length;
  if (t !== 0) {
    for (var n = 0; n < t; ) {
      var r = e[n++];
      if ((r.f & (Re | _e)) === 0 && Gn(r) && (Xe = /* @__PURE__ */ new Set(), yn(r), r.deps === null && r.first === null && r.nodes === null && r.teardown === null && r.ac === null && va(r), (Xe == null ? void 0 : Xe.size) > 0)) {
        Vt.clear();
        for (const s of Xe) {
          if ((s.f & (Re | _e)) !== 0) continue;
          const i = [s];
          let a = s.parent;
          for (; a !== null; )
            Xe.has(a) && (Xe.delete(a), i.push(a)), a = a.parent;
          for (let o = i.length - 1; o >= 0; o--) {
            const l = i[o];
            (l.f & (Re | _e)) === 0 && yn(l);
          }
        }
        Xe.clear();
      }
    }
    Xe = null;
  }
}
function ta(e, t, n, r) {
  if (!n.has(e) && (n.add(e), e.reactions !== null))
    for (const s of e.reactions) {
      const i = s.f;
      (i & pe) !== 0 ? ta(
        /** @type {Derived} */
        s,
        t,
        n,
        r
      ) : (i & (rn | Ze)) !== 0 && (i & ce) === 0 && ys(s, t, r) && (re(s, ce), xs(
        /** @type {Effect} */
        s
      ));
    }
}
function ys(e, t, n) {
  const r = n.get(e);
  if (r !== void 0) return r;
  if (e.deps !== null)
    for (const s of e.deps) {
      if (dr.call(t, s))
        return !0;
      if ((s.f & pe) !== 0 && ys(
        /** @type {Derived} */
        s,
        t,
        n
      ))
        return n.set(
          /** @type {Derived} */
          s,
          !0
        ), !0;
    }
  return n.set(e, !1), !1;
}
function xs(e) {
  B.schedule(e);
}
function na(e, t) {
  if (!((e.f & tt) !== 0 && (e.f & le) !== 0)) {
    (e.f & ce) !== 0 ? t.d.push(e) : (e.f & ct) !== 0 && t.m.push(e), re(e, le);
    for (var n = e.first; n !== null; )
      na(n, t), n = n.next;
  }
}
function ra(e) {
  re(e, le);
  for (var t = e.first; t !== null; )
    ra(t), t = t.next;
}
let yr = /* @__PURE__ */ new Set();
const Vt = /* @__PURE__ */ new Map();
let sa = !1;
function Yt(e, t) {
  var n = {
    f: 0,
    // TODO ideally we could skip this altogether, but it causes type errors
    v: e,
    reactions: null,
    equals: Bi,
    rv: 0,
    wv: 0
  };
  return n;
}
// @__NO_SIDE_EFFECTS__
function Ge(e, t) {
  const n = Yt(e);
  return ya(n), n;
}
// @__NO_SIDE_EFFECTS__
function ia(e, t = !1, n = !0) {
  const r = Yt(e);
  return t || (r.equals = zi), r;
}
function Le(e, t, n = !1) {
  H !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!et || (H.f & mr) !== 0) && Wi() && (H.f & (pe | Ze | rn | mr)) !== 0 && (lt === null || !lt.has(e)) && Yo();
  let r = n ? xt(t) : t;
  return bn(e, r, ir);
}
function bn(e, t, n = null) {
  if (!e.equals(t)) {
    Vt.set(e, Et ? t : e.v);
    var r = It.ensure();
    if (r.capture(e, t), (e.f & pe) !== 0) {
      const s = (
        /** @type {Derived} */
        e
      );
      (e.f & ce) !== 0 && gs(s), de === null && bs(s);
    }
    e.wv = wa(), aa(e, ce, n), j !== null && (j.f & le) !== 0 && (j.f & (tt | kt)) === 0 && (Be === null ? Nl([e]) : Be.push(e)), !r.is_fork && yr.size > 0 && !sa && gl();
  }
  return t;
}
function gl() {
  sa = !1;
  for (const e of yr) {
    (e.f & le) !== 0 && re(e, ct);
    let t;
    try {
      t = Gn(e);
    } catch {
      t = !0;
    }
    t && yn(e);
  }
  yr.clear();
}
function Ln(e) {
  Le(e, e.v + 1);
}
function aa(e, t, n) {
  var r = e.reactions;
  if (r !== null)
    for (var s = r.length, i = 0; i < s; i++) {
      var a = r[i], o = a.f, l = (o & ce) === 0;
      if (l && re(a, t), (o & mr) !== 0)
        yr.add(
          /** @type {Effect} */
          a
        );
      else if ((o & pe) !== 0) {
        var c = (
          /** @type {Derived} */
          a
        );
        de == null || de.delete(c), (o & Gt) === 0 && (o & qe && (j === null || (j.f & vr) === 0) && (a.f |= Gt), aa(c, ct, n));
      } else if (l) {
        var u = (
          /** @type {Effect} */
          a
        );
        (o & Ze) !== 0 && Xe !== null && Xe.add(u), n !== null ? n.push(u) : xs(u);
      }
    }
}
function xt(e) {
  if (typeof e != "object" || e === null || qt in e)
    return e;
  const t = Oi(e);
  if (t !== Oo && t !== Io)
    return e;
  var n = /* @__PURE__ */ new Map(), r = ms(e), s = /* @__PURE__ */ Ge(0), i = Xt, a = (o) => {
    if (Xt === i)
      return o();
    var l = H, c = Xt;
    Ae(null), Ks(i);
    var u = o();
    return Ae(l), Ks(c), u;
  };
  return r && n.set("length", /* @__PURE__ */ Ge(
    /** @type {any[]} */
    e.length
  )), new Proxy(
    /** @type {any} */
    e,
    {
      defineProperty(o, l, c) {
        (!("value" in c) || c.configurable === !1 || c.enumerable === !1 || c.writable === !1) && Xo();
        var u = n.get(l);
        return u === void 0 ? a(() => {
          var d = /* @__PURE__ */ Ge(c.value);
          return n.set(l, d), d;
        }) : Le(u, c.value, !0), !0;
      },
      deleteProperty(o, l) {
        var c = n.get(l);
        if (c === void 0) {
          if (l in o) {
            const u = a(() => /* @__PURE__ */ Ge(oe));
            n.set(l, u), Ln(s);
          }
        } else
          Le(c, oe), Ln(s);
        return !0;
      },
      get(o, l, c) {
        var y;
        if (l === qt)
          return e;
        var u = n.get(l), d = l in o;
        if (u === void 0 && (!d || (y = Ht(o, l)) != null && y.writable) && (u = a(() => {
          var p = xt(d ? o[l] : oe), m = /* @__PURE__ */ Ge(p);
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
        if (l === qt)
          return !0;
        var c = n.get(l), u = c !== void 0 && c.v !== oe || Reflect.has(o, l);
        if (c !== void 0 || j !== null && (!u || (h = Ht(o, l)) != null && h.writable)) {
          c === void 0 && (c = a(() => {
            var y = u ? xt(o[l]) : oe, p = /* @__PURE__ */ Ge(y);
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
        if (r && l === "length")
          for (var y = c; y < /** @type {Source<number>} */
          d.v; y += 1) {
            var p = n.get(y + "");
            p !== void 0 ? Le(p, oe) : y in o && (p = a(() => /* @__PURE__ */ Ge(oe)), n.set(y + "", p));
          }
        if (d === void 0)
          (!h || (v = Ht(o, l)) != null && v.writable) && (d = a(() => /* @__PURE__ */ Ge(void 0)), Le(d, xt(c)), n.set(l, d));
        else {
          h = d.v !== oe;
          var m = a(() => xt(c));
          Le(d, m);
        }
        var g = Reflect.getOwnPropertyDescriptor(o, l);
        if (g != null && g.set && g.set.call(u, c), !h) {
          if (r && typeof l == "string") {
            var x = (
              /** @type {Source<number>} */
              n.get("length")
            ), f = Number(l);
            Number.isInteger(f) && f >= x.v && Le(x, f + 1);
          }
          Ln(s);
        }
        return !0;
      },
      ownKeys(o) {
        R(s);
        var l = Reflect.ownKeys(o).filter((d) => {
          var h = n.get(d);
          return h === void 0 || h.v !== oe;
        });
        for (var [c, u] of n)
          u.v !== oe && !(c in o) && l.push(c);
        return l;
      },
      setPrototypeOf() {
        Go();
      }
    }
  );
}
function Us(e) {
  try {
    if (e !== null && typeof e == "object" && qt in e)
      return e[qt];
  } catch {
  }
  return e;
}
function yl(e, t) {
  return Object.is(Us(e), Us(t));
}
var Xs, oa, la, ca;
function ts() {
  if (Xs === void 0) {
    Xs = window, oa = /Firefox/.test(navigator.userAgent);
    var e = Element.prototype, t = Node.prototype, n = Text.prototype;
    la = Ht(t, "firstChild").get, ca = Ht(t, "nextSibling").get, Hs(e) && (e[Xr] = void 0, e[nr] = null, e[Gr] = void 0, e.__e = void 0), Hs(n) && (n[Cn] = void 0);
  }
}
function ot(e = "") {
  return document.createTextNode(e);
}
// @__NO_SIDE_EFFECTS__
function gn(e) {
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
function z(e, t) {
  if (!q)
    return /* @__PURE__ */ gn(e);
  var n = /* @__PURE__ */ gn(Q);
  if (n === null)
    n = Q.appendChild(ot());
  else if (t && n.nodeType !== vs) {
    var r = ot();
    return n == null || n.before(r), Pe(r), r;
  }
  return t && da(
    /** @type {Text} */
    n
  ), Pe(n), n;
}
function X(e, t = 1, n = !1) {
  let r = q ? Q : e;
  for (var s; t--; )
    s = r, r = /** @type {TemplateNode} */
    /* @__PURE__ */ Ct(r);
  if (!q)
    return r;
  if (n) {
    if ((r == null ? void 0 : r.nodeType) !== vs) {
      var i = ot();
      return r === null ? s == null || s.after(i) : r.before(i), Pe(i), i;
    }
    da(
      /** @type {Text} */
      r
    );
  }
  return Pe(r), r;
}
function ua(e) {
  e.textContent = "";
}
function fa() {
  return !1;
}
function ws(e, t, n) {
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
  for (; t !== null && t.nodeType === vs; )
    t.remove(), e.nodeValue += /** @type {string} */
    t.nodeValue, t = e.nextSibling;
}
let Gs = !1;
function xl() {
  Gs || (Gs = !0, document.addEventListener(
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
function _s(e) {
  var t = H, n = j;
  Ae(null), Ve(null);
  try {
    return e();
  } finally {
    Ae(t), Ve(n);
  }
}
function wl(e) {
  j === null && (H === null && Ho(), jo()), Et && Wo();
}
function _l(e, t) {
  var n = t.last;
  n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
}
function ft(e, t) {
  var n = j;
  n !== null && (n.f & _e) !== 0 && (e |= _e);
  var r = {
    ctx: ke,
    deps: null,
    nodes: null,
    f: e | ce | qe,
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
  B == null || B.register_created_effect(r);
  var s = r;
  if ((e & pn) !== 0)
    nn !== null ? nn.push(r) : It.ensure().schedule(r);
  else if (t !== null) {
    try {
      yn(r);
    } catch (a) {
      throw Ee(r), a;
    }
    s.deps === null && s.teardown === null && s.nodes === null && s.first === s.last && // either `null`, or a singular child
    (s.f & Jt) === 0 && (s = s.first, (e & Ze) !== 0 && (e & mn) !== 0 && s !== null && (s.f |= mn));
  }
  if (s !== null && (s.parent = n, n !== null && _l(s, n), H !== null && (H.f & pe) !== 0 && (e & kt) === 0)) {
    var i = (
      /** @type {Derived} */
      H
    );
    (i.effects ?? (i.effects = [])).push(s);
  }
  return r;
}
function ks() {
  return H !== null && !et;
}
function Es(e) {
  const t = ft(Nr, null);
  return re(t, le), t.teardown = e, t;
}
function Mr(e) {
  wl();
  var t = (
    /** @type {Effect} */
    j.f
  ), n = !H && (t & tt) !== 0 && ke !== null && !ke.i;
  if (n) {
    var r = (
      /** @type {ComponentContext} */
      ke
    );
    (r.e ?? (r.e = [])).push(e);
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
  return (n = {}) => new Promise((r) => {
    n.outro ? Ut(t, () => {
      Ee(t), r(void 0);
    }) : (Ee(t), r(void 0));
  });
}
function pa(e) {
  return ft(pn, e);
}
function Tl(e) {
  return ft(rn | Jt, e);
}
function Ts(e, t = 0) {
  return ft(Nr | t, e);
}
function G(e, t = [], n = [], r = []) {
  ul(r, t, n, (s) => {
    ft(Nr, () => {
      e(...s.map(R));
    });
  });
}
function Cs(e, t = 0) {
  var n = ft(Ze | t, e);
  return n;
}
function He(e) {
  return ft(tt | Jt, e);
}
function ma(e) {
  var t = e.teardown;
  if (t !== null) {
    const n = Et, r = H;
    Ys(!0), Ae(null);
    try {
      t.call(null);
    } finally {
      Ys(n), Ae(r);
    }
  }
}
function Ss(e, t = !1) {
  var n = e.first;
  for (e.first = e.last = null; n !== null; ) {
    const s = n.ac;
    s !== null && _s(() => {
      s.abort(Ar);
    });
    var r = n.next;
    (n.f & kt) !== 0 ? n.parent = null : Ee(n, t), n = r;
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
  ), n = !0), e.f |= Ur, Ss(e, t && !n), Pn(e, 0);
  var r = e.nodes && e.nodes.t;
  if (r !== null)
    for (const i of r)
      i.stop();
  ma(e), e.f ^= Ur, e.f |= Re;
  var s = e.parent;
  s !== null && s.first !== null && va(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.fn = e.nodes = e.ac = e.b = null;
}
function Sl(e, t) {
  for (; e !== null; ) {
    var n = e === t ? null : /* @__PURE__ */ Ct(e);
    e.remove(), e = n;
  }
}
function va(e) {
  var t = e.parent, n = e.prev, r = e.next;
  n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n));
}
function Ut(e, t, n = !0) {
  var r = [];
  ba(e, r, !0);
  var s = () => {
    n && Ee(e), t && t();
  }, i = r.length;
  if (i > 0) {
    var a = () => --i || s();
    for (var o of r)
      o.out(a);
  } else
    s();
}
function ba(e, t, n) {
  if ((e.f & _e) === 0) {
    e.f ^= _e;
    var r = e.nodes && e.nodes.t;
    if (r !== null)
      for (const o of r)
        (o.is_global || n) && t.push(o);
    for (var s = e.first; s !== null; ) {
      var i = s.next;
      if ((s.f & kt) === 0) {
        var a = (s.f & mn) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (s.f & tt) !== 0 && (e.f & Ze) !== 0;
        ba(s, t, a ? n : !1);
      }
      s = i;
    }
  }
}
function xr(e) {
  ga(e, !0);
}
function ga(e, t) {
  if ((e.f & _e) !== 0) {
    e.f ^= _e, (e.f & le) === 0 && (re(e, ce), It.ensure().schedule(e));
    for (var n = e.first; n !== null; ) {
      var r = n.next, s = (n.f & mn) !== 0 || (n.f & tt) !== 0;
      ga(n, s ? t : !1), n = r;
    }
    var i = e.nodes && e.nodes.t;
    if (i !== null)
      for (const a of i)
        (a.is_global || t) && a.in();
  }
}
function Ns(e, t) {
  if (e.nodes)
    for (var n = e.nodes.start, r = e.nodes.end; n !== null; ) {
      var s = n === r ? null : /* @__PURE__ */ Ct(n);
      t.append(n), n = s;
    }
}
let ar = !1, Et = !1;
function Ys(e) {
  Et = e;
}
let H = null, et = !1;
function Ae(e) {
  H = e;
}
let j = null;
function Ve(e) {
  j = e;
}
let lt = null;
function ya(e) {
  H !== null && (lt ?? (lt = /* @__PURE__ */ new Set())).add(e);
}
let Ne = null, $e = 0, Be = null;
function Nl(e) {
  Be = e;
}
let xa = 1, Pt = 0, Xt = Pt;
function Ks(e) {
  Xt = e;
}
function wa() {
  return ++xa;
}
function Gn(e) {
  var t = e.f;
  if ((t & ce) !== 0)
    return !0;
  if (t & pe && (e.f &= ~Gt), (t & ct) !== 0) {
    for (var n = (
      /** @type {Value[]} */
      e.deps
    ), r = n.length, s = 0; s < r; s++) {
      var i = n[s];
      if (Gn(
        /** @type {Derived} */
        i
      ) && Ji(
        /** @type {Derived} */
        i
      ), i.wv > e.wv)
        return !0;
    }
    (t & qe) !== 0 && // During time traveling we don't want to reset the status so that
    // traversal of the graph in the other batches still happens
    de === null && re(e, le);
  }
  return !1;
}
function _a(e, t, n = !0) {
  var r = e.reactions;
  if (r !== null && !(lt !== null && lt.has(e)))
    for (var s = 0; s < r.length; s++) {
      var i = r[s];
      (i.f & pe) !== 0 ? _a(
        /** @type {Derived} */
        i,
        t,
        !1
      ) : t === i && (n ? re(i, ce) : (i.f & le) !== 0 && re(i, ct), xs(
        /** @type {Effect} */
        i
      ));
    }
}
function ka(e) {
  var m;
  var t = Ne, n = $e, r = Be, s = H, i = lt, a = ke, o = et, l = Xt, c = e.f;
  Ne = /** @type {null | Value[]} */
  null, $e = 0, Be = null, H = (c & (tt | kt)) === 0 ? e : null, lt = null, vn(e.ctx), et = !1, Xt = ++Pt, e.ac !== null && (_s(() => {
    e.ac.abort(Ar);
  }), e.ac = null);
  try {
    e.f |= vr;
    var u = (
      /** @type {Function} */
      e.fn
    ), d = u();
    e.f |= Kt;
    var h = e.deps, y = B == null ? void 0 : B.is_fork;
    if (Ne !== null) {
      var p;
      if (y || Pn(e, $e), h !== null && $e > 0)
        for (h.length = $e + Ne.length, p = 0; p < Ne.length; p++)
          h[$e + p] = Ne[p];
      else
        e.deps = h = Ne;
      if (ks() && (e.f & qe) !== 0)
        for (p = $e; p < h.length; p++)
          ((m = h[p]).reactions ?? (m.reactions = [])).push(e);
    } else !y && h !== null && $e < h.length && (Pn(e, $e), h.length = $e);
    if (Wi() && Be !== null && !et && h !== null && (e.f & (pe | ct | ce)) === 0)
      for (p = 0; p < /** @type {Source[]} */
      Be.length; p++)
        _a(
          Be[p],
          /** @type {Effect} */
          e
        );
    if (s !== null && s !== e) {
      if (Pt++, s.deps !== null)
        for (let g = 0; g < n; g += 1)
          s.deps[g].rv = Pt;
      if (t !== null)
        for (const g of t)
          g.rv = Pt;
      Be !== null && (r === null ? r = Be : r.push(.../** @type {Source[]} */
      Be));
    }
    return (e.f & Ot) !== 0 && (e.f ^= Ot), d;
  } catch (g) {
    return Hi(g);
  } finally {
    e.f ^= vr, Ne = t, $e = n, Be = r, H = s, lt = i, vn(a), et = o, Xt = l;
  }
}
function Al(e, t) {
  let n = t.reactions;
  if (n !== null) {
    var r = $o.call(n, e);
    if (r !== -1) {
      var s = n.length - 1;
      s === 0 ? n = t.reactions = null : (n[r] = n[s], n.pop());
    }
  }
  if (n === null && (t.f & pe) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (Ne === null || !dr.call(Ne, t))) {
    var i = (
      /** @type {Derived} */
      t
    );
    (i.f & qe) !== 0 && (i.f ^= qe, i.f &= ~Gt), i.v !== oe && bs(i), pl(i), Pn(i, 0);
  }
}
function Pn(e, t) {
  var n = e.deps;
  if (n !== null)
    for (var r = t; r < n.length; r++)
      Al(e, n[r]);
}
function yn(e) {
  var t = e.f;
  if ((t & Re) === 0) {
    re(e, le);
    var n = j, r = ar;
    j = e, ar = !0;
    try {
      (t & (Ze | Li)) !== 0 ? Cl(e) : Ss(e), ma(e);
      var s = ka(e);
      e.teardown = typeof s == "function" ? s : null, e.wv = xa;
      var i;
      Mi && nl && (e.f & ce) !== 0 && e.deps;
    } finally {
      ar = r, j = n;
    }
  }
}
function R(e) {
  var t = e.f, n = (t & pe) !== 0;
  if (H !== null && !et) {
    var r = j !== null && (j.f & Re) !== 0;
    if (!r && (lt === null || !lt.has(e))) {
      var s = H.deps;
      if ((H.f & vr) !== 0)
        e.rv < Pt && (e.rv = Pt, Ne === null && s !== null && s[$e] === e ? $e++ : Ne === null ? Ne = [e] : Ne.push(e));
      else {
        H.deps ?? (H.deps = []), dr.call(H.deps, e) || H.deps.push(e);
        var i = e.reactions;
        i === null ? e.reactions = [H] : dr.call(i, H) || i.push(H);
      }
    }
  }
  if (Et && Vt.has(e))
    return Vt.get(e);
  if (n) {
    var a = (
      /** @type {Derived} */
      e
    );
    if (Et) {
      var o = a.v;
      return ((a.f & le) === 0 && a.reactions !== null || Ta(a)) && (o = gs(a)), Vt.set(a, o), o;
    }
    var l = (a.f & qe) === 0 && !et && H !== null && (ar || (H.f & qe) !== 0), c = (a.f & Kt) === 0;
    Gn(a) && (l && (a.f |= qe), Ji(a)), l && !c && (Zi(a), Ea(a));
  }
  if (de != null && de.has(e))
    return de.get(e);
  if ((e.f & Ot) !== 0)
    throw e.v;
  return e.v;
}
function Ea(e) {
  if (e.f |= qe, e.deps !== null)
    for (const t of e.deps)
      (t.reactions ?? (t.reactions = [])).push(e), (t.f & pe) !== 0 && (t.f & qe) === 0 && (Zi(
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
    if (Vt.has(t) || (t.f & pe) !== 0 && Ta(
      /** @type {Derived} */
      t
    ))
      return !0;
  return !1;
}
function As(e) {
  var t = et;
  try {
    return et = !0, e();
  } finally {
    et = t;
  }
}
const Dt = Symbol("events"), Ca = /* @__PURE__ */ new Set(), ns = /* @__PURE__ */ new Set();
function $l(e, t, n, r = {}) {
  function s(i) {
    if (r.capture || rs.call(t, i), !i.cancelBubble)
      return _s(() => n == null ? void 0 : n.call(this, i));
  }
  return e.startsWith("pointer") || e.startsWith("touch") || e === "wheel" ? _t(() => {
    t.addEventListener(e, s, r);
  }) : t.addEventListener(e, s, r), s;
}
function Or(e, t, n, r, s) {
  var i = { capture: r, passive: s }, a = $l(e, t, n, i);
  (t === document.body || // @ts-ignore
  t === window || // @ts-ignore
  t === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
  t instanceof HTMLMediaElement) && Es(() => {
    t.removeEventListener(e, a, i);
  });
}
function V(e, t, n) {
  (t[Dt] ?? (t[Dt] = {}))[e] = n;
}
function De(e) {
  for (var t = 0; t < e.length; t++)
    Ca.add(e[t]);
  for (var n of ns)
    n(e);
}
let Js = null;
function rs(e) {
  var m, g;
  var t = this, n = (
    /** @type {Node} */
    t.ownerDocument
  ), r = e.type, s = ((m = e.composedPath) == null ? void 0 : m.call(e)) || [], i = (
    /** @type {null | Element} */
    s[0] || e.target
  );
  Js = e;
  var a = 0, o = Js === e && e[Dt];
  if (o) {
    var l = s.indexOf(o);
    if (l !== -1 && (t === document || t === /** @type {any} */
    window)) {
      e[Dt] = t;
      return;
    }
    var c = s.indexOf(t);
    if (c === -1)
      return;
    l <= c && (a = l);
  }
  if (i = /** @type {Element} */
  s[a] || e.target, i !== t) {
    pr(e, "currentTarget", {
      configurable: !0,
      get() {
        return i || n;
      }
    });
    var u = H, d = j;
    Ae(null), Ve(null);
    try {
      for (var h, y = []; i !== null && i !== t; ) {
        try {
          var p = (g = i[Dt]) == null ? void 0 : g[r];
          p != null && (!/** @type {any} */
          i.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
          // -> the target could not have been disabled because it emits the event in the first place
          e.target === i) && p.call(i, e);
        } catch (x) {
          h ? y.push(x) : h = x;
        }
        if (e.cancelBubble) break;
        a++, i = a < s.length ? (
          /** @type {Element} */
          s[a]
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
      e[Dt] = t, delete e.currentTarget, Ae(u), Ve(d);
    }
  }
}
var Ni;
const Fr = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  ((Ni = globalThis == null ? void 0 : globalThis.window) == null ? void 0 : Ni.trustedTypes) && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (e) => e
  })
);
function Ml(e) {
  return (
    /** @type {string} */
    (Fr == null ? void 0 : Fr.createHTML(e)) ?? e
  );
}
function Ol(e) {
  var t = ws("template");
  return t.innerHTML = Ml(e.replaceAll("<!>", "<!---->")), t.content;
}
function or(e, t) {
  var n = (
    /** @type {Effect} */
    j
  );
  n.nodes === null && (n.nodes = { start: e, end: t, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function Z(e, t) {
  var n = (t & So) !== 0, r = (t & No) !== 0, s, i = !e.startsWith("<!>");
  return () => {
    if (q)
      return or(Q, null), Q;
    s === void 0 && (s = Ol(i ? e : "<!>" + e), n || (s = /** @type {TemplateNode} */
    /* @__PURE__ */ gn(s)));
    var a = (
      /** @type {TemplateNode} */
      r || oa ? document.importNode(s, !0) : s.cloneNode(!0)
    );
    if (n) {
      var o = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ gn(a)
      ), l = (
        /** @type {TemplateNode} */
        a.lastChild
      );
      or(o, l);
    } else
      or(a, a);
    return a;
  };
}
function Y(e, t) {
  if (q) {
    var n = (
      /** @type {Effect & { nodes: EffectNodes }} */
      j
    );
    ((n.f & Kt) === 0 || n.nodes.end === null) && (n.nodes.end = Q), Xn();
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
function $s(e, t) {
  return Sa(e, t);
}
function Rl(e, t) {
  ts(), t.intro = t.intro ?? !1;
  const n = t.target, r = q, s = Q;
  try {
    for (var i = /* @__PURE__ */ gn(n); i && (i.nodeType !== Un || /** @type {Comment} */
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
    return a !== hn && console.warn("Failed to hydrate: ", a), t.recover === !1 && Vo(), ts(), ua(n), Qe(!1), $s(e, t);
  } finally {
    Qe(r), Pe(s);
  }
}
const er = /* @__PURE__ */ new Map();
function Sa(e, { target: t, anchor: n, props: r = {}, events: s, context: i, intro: a = !0, transformError: o }) {
  ts();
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
        if (i && (p.c = i), s && (r.$$events = s), q && or(
          /** @type {TemplateNode} */
          y,
          null
        ), l = e(y, r) || {}, q && (j.nodes.end = Q, Q === null || Q.nodeType !== Un || /** @type {Comment} */
        Q.data !== ps))
          throw $r(), hn;
        fe();
      },
      o
    );
    var d = /* @__PURE__ */ new Set(), h = (y) => {
      for (var p = 0; p < y.length; p++) {
        var m = y[p];
        if (!d.has(m)) {
          d.add(m);
          var g = Ll(m);
          for (const v of [t, document]) {
            var x = er.get(v);
            x === void 0 && (x = /* @__PURE__ */ new Map(), er.set(v, x));
            var f = x.get(m);
            f === void 0 ? (v.addEventListener(m, rs, { passive: g }), x.set(m, 1)) : x.set(m, f + 1);
          }
        }
      }
    };
    return h(Sr(Ca)), ns.add(h), () => {
      var g;
      for (var y of d)
        for (const x of [t, document]) {
          var p = (
            /** @type {Map<string, number>} */
            er.get(x)
          ), m = (
            /** @type {number} */
            p.get(y)
          );
          --m == 0 ? (x.removeEventListener(y, rs), p.delete(y), p.size === 0 && er.delete(x)) : p.set(y, m);
        }
      ns.delete(h), u !== n && ((g = u.parentNode) == null || g.removeChild(u));
    };
  });
  return ss.set(l, c), l;
}
let ss = /* @__PURE__ */ new WeakMap();
function Na(e, t) {
  const n = ss.get(e);
  return n ? (ss.delete(e), n(t)) : Promise.resolve();
}
var Ke, it, Ie, jt, jn, Hn, Cr;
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
    P(this, jt, /* @__PURE__ */ new Set());
    /**
     * Whether to pause (i.e. outro) on change, or destroy immediately.
     * This is necessary for `<svelte:element>`
     */
    P(this, jn, !0);
    /**
     * @param {Batch} batch
     */
    P(this, Hn, (t) => {
      if (b(this, Ke).has(t)) {
        var n = (
          /** @type {Key} */
          b(this, Ke).get(t)
        ), r = b(this, it).get(n);
        if (r)
          xr(r), b(this, jt).delete(n);
        else {
          var s = b(this, Ie).get(n);
          s && (xr(s.effect), b(this, it).set(n, s.effect), b(this, Ie).delete(n), s.fragment.lastChild.remove(), this.anchor.before(s.fragment), r = s.effect);
        }
        for (const [i, a] of b(this, Ke)) {
          if (b(this, Ke).delete(i), i === t)
            break;
          const o = b(this, Ie).get(a);
          o && (Ee(o.effect), b(this, Ie).delete(a));
        }
        for (const [i, a] of b(this, it)) {
          if (i === n || b(this, jt).has(i)) continue;
          const o = () => {
            if (Array.from(b(this, Ke).values()).includes(i)) {
              var c = document.createDocumentFragment();
              Ns(a, c), c.append(ot()), b(this, Ie).set(i, { effect: a, fragment: c });
            } else
              Ee(a);
            b(this, jt).delete(i), b(this, it).delete(i);
          };
          b(this, jn) || !r ? (b(this, jt).add(i), Ut(a, o, !1)) : o();
        }
      }
    });
    /**
     * @param {Batch} batch
     */
    P(this, Cr, (t) => {
      b(this, Ke).delete(t);
      const n = Array.from(b(this, Ke).values());
      for (const [r, s] of b(this, Ie))
        n.includes(r) || (Ee(s.effect), b(this, Ie).delete(r));
    });
    this.anchor = t, L(this, jn, n);
  }
  /**
   *
   * @param {any} key
   * @param {null | ((target: TemplateNode) => void)} fn
   */
  ensure(t, n) {
    var r = (
      /** @type {Batch} */
      B
    ), s = fa();
    if (n && !b(this, it).has(t) && !b(this, Ie).has(t))
      if (s) {
        var i = document.createDocumentFragment(), a = ot();
        i.append(a), b(this, Ie).set(t, {
          effect: He(() => n(a)),
          fragment: i
        });
      } else
        b(this, it).set(
          t,
          He(() => n(this.anchor))
        );
    if (b(this, Ke).set(r, t), s) {
      for (const [o, l] of b(this, it))
        o === t ? r.unskip_effect(l) : r.skip_effect(l);
      for (const [o, l] of b(this, Ie))
        o === t ? r.unskip_effect(l.effect) : r.skip_effect(l.effect);
      r.oncommit(b(this, Hn)), r.ondiscard(b(this, Cr));
    } else
      q && (this.anchor = Q), b(this, Hn).call(this, r);
  }
}
Ke = new WeakMap(), it = new WeakMap(), Ie = new WeakMap(), jt = new WeakMap(), jn = new WeakMap(), Hn = new WeakMap(), Cr = new WeakMap();
function dt(e, t, n = !1) {
  var r;
  q && (r = Q, Xn());
  var s = new Pl(e), i = n ? mn : 0;
  function a(o, l) {
    if (q) {
      var c = Fi(
        /** @type {TemplateNode} */
        r
      );
      if (o !== parseInt(c.substring(1))) {
        var u = br();
        Pe(u), s.anchor = u, Qe(!1), s.ensure(o, l), Qe(!0);
        return;
      }
    }
    s.ensure(o, l);
  }
  Cs(() => {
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
  for (var r = [], s = t.length, i, a = t.length, o = 0; o < s; o++) {
    let d = t[o];
    Ut(
      d,
      () => {
        if (i) {
          if (i.pending.delete(d), i.done.add(d), i.pending.size === 0) {
            var h = (
              /** @type {Set<EachOutroGroup>} */
              e.outrogroups
            );
            is(e, Sr(i.done)), h.delete(i), h.size === 0 && (e.outrogroups = null);
          }
        } else
          a -= 1;
      },
      !1
    );
  }
  if (a === 0) {
    var l = r.length === 0 && n !== null;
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
    is(e, t, !l);
  } else
    i = {
      pending: new Set(t),
      done: /* @__PURE__ */ new Set()
    }, (e.outrogroups ?? (e.outrogroups = /* @__PURE__ */ new Set())).add(i);
}
function is(e, t, n = !0) {
  var r;
  if (e.pending.size > 0) {
    r = /* @__PURE__ */ new Set();
    for (const a of e.pending.values())
      for (const o of a)
        r.add(
          /** @type {EachItem} */
          e.items.get(o).e
        );
  }
  for (var s = 0; s < t.length; s++) {
    var i = t[s];
    if (r != null && r.has(i)) {
      i.f |= at;
      const a = document.createDocumentFragment();
      Ns(i, a);
    } else
      Ee(t[s], n);
  }
}
var Zs;
function $a(e, t, n, r, s, i = null) {
  var a = e, o = /* @__PURE__ */ new Map(), l = (t & Ai) !== 0;
  if (l) {
    var c = (
      /** @type {Element} */
      e
    );
    a = q ? Pe(/* @__PURE__ */ gn(c)) : c.appendChild(ot());
  }
  q && Xn();
  var u = null, d = /* @__PURE__ */ Ki(() => {
    var v = n();
    return (
      /** @type {V[]} */
      ms(v) ? v : v == null ? [] : Sr(v)
    );
  }), h, y = /* @__PURE__ */ new Map(), p = !0;
  function m(v) {
    (f.effect.f & Re) === 0 && (f.pending.delete(v), f.fallback = u, Fl(f, h, a, t, r), u !== null && (h.length === 0 ? (u.f & at) === 0 ? xr(u) : (u.f ^= at, $n(u, null, a)) : Ut(u, () => {
      u = null;
    })));
  }
  function g(v) {
    f.pending.delete(v);
  }
  var x = Cs(() => {
    h = /** @type {V[]} */
    R(d);
    var v = h.length;
    let w = !1;
    if (q) {
      var _ = Fi(a) === hs;
      _ !== (v === 0) && (a = br(), Pe(a), Qe(!1), w = !0);
    }
    for (var C = /* @__PURE__ */ new Set(), S = (
      /** @type {Batch} */
      B
    ), k = fa(), $ = 0; $ < v; $ += 1) {
      q && Q.nodeType === Un && /** @type {Comment} */
      Q.data === ps && (a = /** @type {Comment} */
      Q, w = !0, Qe(!1));
      var T = h[$], E = r(T, $), A = p ? null : o.get(E);
      A ? (A.v && bn(A.v, T), A.i && bn(A.i, $), k && S.unskip_effect(A.e)) : (A = Bl(
        o,
        p ? a : Zs ?? (Zs = ot()),
        T,
        E,
        $,
        s,
        t,
        n
      ), p || (A.e.f |= at), o.set(E, A)), C.add(E);
    }
    if (v === 0 && i && !u && (p ? u = He(() => i(a)) : (u = He(() => i(Zs ?? (Zs = ot()))), u.f |= at)), v > C.size && zo(), q && v > 0 && Pe(br()), !p)
      if (y.set(S, C), k) {
        for (const [M, W] of o)
          C.has(M) || S.skip_effect(W.e);
        S.oncommit(m), S.ondiscard(g);
      } else
        m(S);
    w && Qe(!0), R(d);
  }), f = { effect: x, items: o, pending: y, outrogroups: null, fallback: u };
  p = !1, q && (a = Q);
}
function wn(e) {
  for (; e !== null && (e.f & tt) === 0; )
    e = e.next;
  return e;
}
function Fl(e, t, n, r, s) {
  var T, E, A, M, W, U, N, ae, xn;
  var i = (r & wo) !== 0, a = t.length, o = e.items, l = wn(e.effect.first), c, u = null, d, h = [], y = [], p, m, g, x;
  if (i)
    for (x = 0; x < a; x += 1)
      p = t[x], m = s(p, x), g = /** @type {EachItem} */
      o.get(m).e, (g.f & at) === 0 && ((E = (T = g.nodes) == null ? void 0 : T.a) == null || E.measure(), (d ?? (d = /* @__PURE__ */ new Set())).add(g));
  for (x = 0; x < a; x += 1) {
    if (p = t[x], m = s(p, x), g = /** @type {EachItem} */
    o.get(m).e, e.outrogroups !== null)
      for (const Fe of e.outrogroups)
        Fe.pending.delete(g), Fe.done.delete(g);
    if ((g.f & _e) !== 0 && (xr(g), i && ((M = (A = g.nodes) == null ? void 0 : A.a) == null || M.unfix(), (d ?? (d = /* @__PURE__ */ new Set())).delete(g))), (g.f & at) !== 0)
      if (g.f ^= at, g === l)
        $n(g, null, n);
      else {
        var f = u ? u.next : l;
        g === e.effect.last && (e.effect.last = g.prev), g.prev && (g.prev.next = g.next), g.next && (g.next.prev = g.prev), St(e, u, g), St(e, g, f), $n(g, f, n), u = g, h = [], y = [], l = wn(u.next);
        continue;
      }
    if (g !== l) {
      if (c !== void 0 && c.has(g)) {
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
          c.delete(g), $n(g, l, n), St(e, g.prev, g.next), St(e, g, u === null ? e.effect.first : u.next), St(e, u, g), u = g;
        continue;
      }
      for (h = [], y = []; l !== null && l !== g; )
        (c ?? (c = /* @__PURE__ */ new Set())).add(l), y.push(l), l = wn(l.next);
      if (l === null)
        continue;
    }
    (g.f & at) === 0 && h.push(g), u = g, l = wn(g.next);
  }
  if (e.outrogroups !== null) {
    for (const Fe of e.outrogroups)
      Fe.pending.size === 0 && (is(e, Sr(Fe.done)), (W = e.outrogroups) == null || W.delete(Fe));
    e.outrogroups.size === 0 && (e.outrogroups = null);
  }
  if (l !== null || c !== void 0) {
    var S = [];
    if (c !== void 0)
      for (g of c)
        (g.f & _e) === 0 && S.push(g);
    for (; l !== null; )
      (l.f & _e) === 0 && l !== e.fallback && S.push(l), l = wn(l.next);
    var k = S.length;
    if (k > 0) {
      var $ = (r & Ai) !== 0 && a === 0 ? n : null;
      if (i) {
        for (x = 0; x < k; x += 1)
          (N = (U = S[x].nodes) == null ? void 0 : U.a) == null || N.measure();
        for (x = 0; x < k; x += 1)
          (xn = (ae = S[x].nodes) == null ? void 0 : ae.a) == null || xn.fix();
      }
      Dl(e, S, $);
    }
  }
  i && _t(() => {
    var Fe, zs;
    if (d !== void 0)
      for (g of d)
        (zs = (Fe = g.nodes) == null ? void 0 : Fe.a) == null || zs.apply();
  });
}
function Bl(e, t, n, r, s, i, a, o) {
  var l = (a & yo) !== 0 ? (a & _o) === 0 ? /* @__PURE__ */ ia(n, !1, !1) : Yt(n) : null, c = (a & xo) !== 0 ? Yt(s) : null;
  return {
    v: l,
    i: c,
    e: He(() => (i(t, l ?? n, c ?? s, o), () => {
      e.delete(r);
    }))
  };
}
function $n(e, t, n) {
  if (e.nodes)
    for (var r = e.nodes.start, s = e.nodes.end, i = t && (t.f & at) === 0 ? (
      /** @type {EffectNodes} */
      t.nodes.start
    ) : n; r !== null; ) {
      var a = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ Ct(r)
      );
      if (i.before(r), r === s)
        return;
      r = a;
    }
}
function St(e, t, n) {
  t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
function Ma(e, t, n, r, s) {
  var o;
  q && Xn();
  var i = (o = t.$$slots) == null ? void 0 : o[n], a = !1;
  i === !0 && (i = t.children, a = !0), i === void 0 || i(e, a ? () => r : r);
}
function me(e, t) {
  pa(() => {
    var n = e.getRootNode(), r = (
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
    if (!r.querySelector("#" + t.hash)) {
      const s = ws("style");
      s.id = t.hash, s.textContent = t.code, r.appendChild(s);
    }
  });
}
const Qs = [...` 	
\r\f \v\uFEFF`];
function zl(e, t, n) {
  var r = e == null ? "" : "" + e;
  if (n) {
    for (var s of Object.keys(n))
      if (n[s])
        r = r ? r + " " + s : s;
      else if (r.length)
        for (var i = s.length, a = 0; (a = r.indexOf(s, a)) >= 0; ) {
          var o = a + i;
          (a === 0 || Qs.includes(r[a - 1])) && (o === r.length || Qs.includes(r[o])) ? r = (a === 0 ? "" : r.substring(0, a)) + r.substring(o + 1) : a = o;
        }
  }
  return r === "" ? null : r;
}
function Wl(e, t) {
  return e == null ? null : String(e);
}
function Ms(e, t, n, r, s, i) {
  var a = (
    /** @type {any} */
    e[Xr]
  );
  if (q || a !== n || a === void 0) {
    var o = zl(n, r, i);
    (!q || o !== e.getAttribute("class")) && (o == null ? e.removeAttribute("class") : e.className = o), e[Xr] = n;
  } else if (i && s !== i)
    for (var l in i) {
      var c = !!i[l];
      (s == null || c !== !!s[l]) && e.classList.toggle(l, c);
    }
  return i;
}
function Oa(e, t, n, r) {
  var s = (
    /** @type {any} */
    e[Gr]
  );
  if (q || s !== t) {
    var i = Wl(t);
    (!q || i !== e.getAttribute("style")) && (i == null ? e.removeAttribute("style") : e.style.cssText = i), e[Gr] = t;
  }
  return r;
}
function Ia(e, t, n = !1) {
  if (e.multiple) {
    if (t == null)
      return;
    if (!ms(t))
      return Zo();
    for (var r of e.options)
      r.selected = t.includes(ei(r));
    return;
  }
  for (r of e.options) {
    var s = ei(r);
    if (yl(s, t)) {
      r.selected = !0;
      return;
    }
  }
  (!n || t !== void 0) && (e.selectedIndex = -1);
}
function jl(e) {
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
  }), Es(() => {
    t.disconnect();
  });
}
function ei(e) {
  return "__value" in e ? e.__value : e.value;
}
const Hl = Symbol("is custom element"), ql = Symbol("is html"), Vl = Di ? "link" : "LINK", Ul = Di ? "progress" : "PROGRESS";
function ut(e) {
  if (q) {
    var t = !1, n = () => {
      if (!t) {
        if (t = !0, e.hasAttribute("value")) {
          var r = e.value;
          ne(e, "value", null), e.value = r;
        }
        if (e.hasAttribute("checked")) {
          var s = e.checked;
          ne(e, "checked", null), e.checked = s;
        }
      }
    };
    e[Pi] = n, _t(n), xl();
  }
}
function Tt(e, t) {
  var n = Os(e);
  n.value === (n.value = // treat null and undefined the same for the initial value
  t ?? void 0) || // @ts-expect-error
  // `progress` elements always need their value set when it's `0`
  e.value === t && (t !== 0 || e.nodeName !== Ul) || (e.value = t ?? "");
}
function La(e, t) {
  var n = Os(e);
  n.checked !== (n.checked = // treat null and undefined the same for the initial value
  t ?? void 0) && (e.checked = t);
}
function Xl(e, t) {
  t ? e.hasAttribute("selected") || e.setAttribute("selected", "") : e.removeAttribute("selected");
}
function ne(e, t, n, r) {
  var s = Os(e);
  q && (s[t] = e.getAttribute(t), t === "src" || t === "srcset" || t === "href" && e.nodeName === Vl) || s[t] !== (s[t] = n) && (t === "loading" && (e[Fo] = n), n == null ? e.removeAttribute(t) : typeof n != "string" && Ra(e).includes(t) ? e[t] = n : e.setAttribute(t, n));
}
function se(e, t, n) {
  var r = H, s = j;
  let i = q;
  q && Qe(!1), Ae(null), Ve(null);
  try {
    // `style` should use `set_attribute` rather than the setter
    t !== "style" && // Don't compute setters for custom elements while they aren't registered yet,
    // because during their upgrade/instantiation they might add more setters.
    // Instead, fall back to a simple "an object, then set as property" heuristic.
    (as.has(e.getAttribute("is") || e.nodeName) || // customElements may not be available in browser extension contexts
    !customElements || customElements.get(e.getAttribute("is") || e.nodeName.toLowerCase()) ? Ra(e).includes(t) : n && typeof n == "object") ? e[t] = n : ne(e, t, n == null ? n : String(n));
  } finally {
    Ae(r), Ve(s), i && Qe(!0);
  }
}
function Os(e) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    e[nr] ?? (e[nr] = {
      [Hl]: e.nodeName.includes("-"),
      [ql]: e.namespaceURI === Ao
    })
  );
}
var as = /* @__PURE__ */ new Map();
function Ra(e) {
  var t = e.getAttribute("is") || e.nodeName, n = as.get(t);
  if (n) return n;
  as.set(t, n = []);
  for (var r, s = e, i = Element.prototype; i !== s; ) {
    r = Mo(s);
    for (var a in r)
      r[a].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      a !== "innerHTML" && a !== "textContent" && a !== "innerText" && n.push(a);
    s = Oi(s);
  }
  return n;
}
function Br(e, t) {
  return e === t || (e == null ? void 0 : e[qt]) === t;
}
function Is(e = {}, t, n, r) {
  var s = (
    /** @type {ComponentContext} */
    ke.r
  ), i = (
    /** @type {Effect} */
    j
  );
  return pa(() => {
    var a, o;
    return Ts(() => {
      a = o, o = [], As(() => {
        Br(n(...o), e) || (t(e, ...o), a && Br(n(...a), e) && t(null, ...a));
      });
    }), () => {
      let l = i;
      for (; l !== s && l.parent !== null && l.parent.f & Ur; )
        l = l.parent;
      const c = () => {
        o && Br(n(...o), e) && t(null, ...o);
      }, u = l.teardown;
      l.teardown = () => {
        c(), u == null || u();
      };
    };
  }), e;
}
function I(e, t, n, r) {
  var w;
  var s = !0, i = (n & To) !== 0, a = (n & Co) !== 0, o = (
    /** @type {V} */
    r
  ), l = !0, c = (
    /** @type {Derived<V> | undefined} */
    void 0
  ), u = () => a && s ? (c ?? (c = /* @__PURE__ */ Rn(
    /** @type {() => V} */
    r
  )), R(c)) : (l && (l = !1, o = a ? As(
    /** @type {() => V} */
    r
  ) : (
    /** @type {V} */
    r
  )), o);
  let d;
  if (i) {
    var h = qt in e || Ri in e;
    d = ((w = Ht(e, t)) == null ? void 0 : w.set) ?? (h && t in e ? (_) => e[t] = _ : void 0);
  }
  var y, p = !1;
  i ? [y, p] = il(() => (
    /** @type {V} */
    e[t]
  )) : y = /** @type {V} */
  e[t], y === void 0 && r !== void 0 && (y = u(), d && (Uo(), d(y)));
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
    var g = e.$$legacy;
    return (
      /** @type {() => V} */
      (function(_, C) {
        return arguments.length > 0 ? ((!C || g || p) && d(C ? m() : _), _) : m();
      })
    );
  }
  var x = !1, f = ((n & ko) !== 0 ? Rn : Ki)(() => (x = !1, m()));
  i && R(f);
  var v = (
    /** @type {Effect} */
    j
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
function Gl(e) {
  return new Yl(e);
}
var gt, je;
class Yl {
  /**
   * @param {ComponentConstructorOptions & {
   *  component: any;
   * }} options
   */
  constructor(t) {
    /** @type {any} */
    P(this, gt);
    /** @type {Record<string, any>} */
    P(this, je);
    var i;
    var n = /* @__PURE__ */ new Map(), r = (a, o) => {
      var l = /* @__PURE__ */ ia(o, !1, !1);
      return n.set(a, l), l;
    };
    const s = new Proxy(
      { ...t.props || {}, $$events: {} },
      {
        get(a, o) {
          return R(n.get(o) ?? r(o, Reflect.get(a, o)));
        },
        has(a, o) {
          return o === Ri ? !0 : (R(n.get(o) ?? r(o, Reflect.get(a, o))), Reflect.has(a, o));
        },
        set(a, o, l) {
          return Le(n.get(o) ?? r(o, l), l), Reflect.set(a, o, l);
        }
      }
    );
    L(this, je, (t.hydrate ? Rl : $s)(t.component, {
      target: t.target,
      anchor: t.anchor,
      props: s,
      context: t.context,
      intro: t.intro ?? !1,
      recover: t.recover,
      transformError: t.transformError
    })), (!((i = t == null ? void 0 : t.props) != null && i.$$host) || t.sync === !1) && O(), L(this, gt, s.$$events);
    for (const a of Object.keys(b(this, je)))
      a === "$set" || a === "$destroy" || a === "$on" || pr(this, a, {
        get() {
          return b(this, je)[a];
        },
        /** @param {any} value */
        set(o) {
          b(this, je)[a] = o;
        },
        enumerable: !0
      });
    b(this, je).$set = /** @param {Record<string, any>} next */
    (a) => {
      Object.assign(s, a);
    }, b(this, je).$destroy = () => {
      Na(b(this, je));
    };
  }
  /** @param {Record<string, any>} props */
  $set(t) {
    b(this, je).$set(t);
  }
  /**
   * @param {string} event
   * @param {(...args: any[]) => any} callback
   * @returns {any}
   */
  $on(t, n) {
    b(this, gt)[t] = b(this, gt)[t] || [];
    const r = (...s) => n.call(this, ...s);
    return b(this, gt)[t].push(r), () => {
      b(this, gt)[t] = b(this, gt)[t].filter(
        /** @param {any} fn */
        (s) => s !== r
      );
    };
  }
  $destroy() {
    b(this, je).$destroy();
  }
}
gt = new WeakMap(), je = new WeakMap();
let Pa;
typeof HTMLElement == "function" && (Pa = class extends HTMLElement {
  /**
   * @param {*} $$componentCtor
   * @param {*} $$slots
   * @param {ShadowRootInit | undefined} shadow_root_init
   */
  constructor(t, n, r) {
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
    this.$$ctor = t, this.$$s = n, r && (this.$$shadowRoot = this.attachShadow(r));
  }
  /**
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | AddEventListenerOptions} [options]
   */
  addEventListener(t, n, r) {
    if (this.$$l[t] = this.$$l[t] || [], this.$$l[t].push(n), this.$$c) {
      const s = this.$$c.$on(t, n);
      this.$$l_u.set(n, s);
    }
    super.addEventListener(t, n, r);
  }
  /**
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | AddEventListenerOptions} [options]
   */
  removeEventListener(t, n, r) {
    if (super.removeEventListener(t, n, r), this.$$c) {
      const s = this.$$l_u.get(n);
      s && (s(), this.$$l_u.delete(n));
    }
  }
  async connectedCallback() {
    if (this.$$cn = !0, !this.$$c) {
      let t = function(s) {
        return (i) => {
          const a = ws("slot");
          s !== "default" && (a.name = s), Y(i, a);
        };
      };
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const n = {}, r = Kl(this);
      for (const s of this.$$s)
        s in r && (s === "default" && !this.$$d.children ? (this.$$d.children = t(s), n.default = !0) : n[s] = t(s));
      for (const s of this.attributes) {
        const i = this.$$g_p(s.name);
        i in this.$$d || (this.$$d[i] = lr(i, s.value, this.$$p_d, "toProp"));
      }
      for (const s in this.$$p_d)
        !(s in this.$$d) && this[s] !== void 0 && (this.$$d[s] = this[s], delete this[s]);
      this.$$c = Gl({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: n,
          $$host: this
        }
      }), this.$$me = kl(() => {
        Ts(() => {
          var s;
          this.$$r = !0;
          for (const i of hr(this.$$c)) {
            if (!((s = this.$$p_d[i]) != null && s.reflect)) continue;
            this.$$d[i] = this.$$c[i];
            const a = lr(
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
  attributeChangedCallback(t, n, r) {
    var s;
    this.$$r || (t = this.$$g_p(t), this.$$d[t] = lr(t, r, this.$$p_d, "toProp"), (s = this.$$c) == null || s.$set({ [t]: this.$$d[t] }));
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
    return hr(this.$$p_d).find(
      (n) => this.$$p_d[n].attribute === t || !this.$$p_d[n].attribute && n.toLowerCase() === t
    ) || t;
  }
});
function lr(e, t, n, r) {
  var i;
  const s = (i = n[e]) == null ? void 0 : i.type;
  if (t = s === "Boolean" && typeof t != "boolean" ? t != null : t, !r || !n[e])
    return t;
  if (r === "toAttribute")
    switch (s) {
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
    switch (s) {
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
function ve(e, t, n, r, s, i) {
  let a = class extends Pa {
    constructor() {
      super(e, n, s), this.$$p_d = t;
    }
    static get observedAttributes() {
      return hr(t).map(
        (o) => (t[o].attribute || o).toLowerCase()
      );
    }
  };
  return hr(t).forEach((o) => {
    pr(a.prototype, o, {
      get() {
        return this.$$c && o in this.$$c ? this.$$c[o] : this.$$d[o];
      },
      set(l) {
        var d;
        l = lr(o, l, t), this.$$d[o] = l;
        var c = this.$$c;
        if (c) {
          var u = (d = Ht(c, o)) == null ? void 0 : d.get;
          u ? c[o] = l : c.$set({ [o]: l });
        }
      }
    });
  }), r.forEach((o) => {
    pr(a.prototype, o, {
      get() {
        var l;
        return (l = this.$$c) == null ? void 0 : l[o];
      }
    });
  }), e.element = /** @type {any} */
  a, a;
}
var Jl = /* @__PURE__ */ Z('<span class="lbl"> </span>'), Zl = /* @__PURE__ */ Z('<label class="xi-slider svelte-1uvr863"><!> <input type="range" class="svelte-1uvr863"/> <span class="val svelte-1uvr863"> </span></label>');
const Ql = {
  hash: "svelte-1uvr863",
  code: '.xi-slider.svelte-1uvr863 {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}input[type="range"].svelte-1uvr863 {accent-color:var(--xi-accent, #3b82f6);vertical-align:middle;}.val.svelte-1uvr863 {min-width:2.5em;text-align:right;font-variant-numeric:tabular-nums;}'
};
function ec(e, t) {
  ue(t, !0), me(e, Ql);
  let n = I(t, "value", 15, 0), r = I(t, "min", 7, 0), s = I(t, "max", 7, 100), i = I(t, "step", 7, 1), a = I(t, "label", 7, ""), o = I(t, "disabled", 7, !1);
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
      return r();
    },
    set min(v = 0) {
      r(v), O();
    },
    get max() {
      return s();
    },
    set max(v = 100) {
      s(v), O();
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
  }, y = Zl(), p = z(y);
  {
    var m = (v) => {
      var w = Jl(), _ = z(w, !0);
      F(w), G(() => ie(_, a())), Y(v, w);
    };
    dt(p, (v) => {
      a() && v(m);
    });
  }
  var g = X(p, 2);
  ut(g);
  var x = X(g, 2), f = z(x, !0);
  return F(x), F(y), G(() => {
    ne(g, "min", r()), ne(g, "max", s()), ne(g, "step", i()), Tt(g, n()), g.disabled = o(), ie(f, n());
  }), V("input", g, u), V("change", g, d), Y(e, y), fe(h);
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
let ge = null, we = null;
const tc = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "±", "0", "."];
function nc(e) {
  if (ge && ge.ownerDocument === e) return ge;
  ge = e.createElement("div"), ge.className = "xi-numpad", ge.setAttribute("role", "dialog"), ge.setAttribute("aria-label", "numeric keypad"), ge.style.cssText = [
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
  const r = e.createElement("div");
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
  const s = e.createElement("div");
  s.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:0.4rem";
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
  for (const c of tc) s.appendChild(i(c, "xi-numpad-key", () => ti(c, r)));
  const a = e.createElement("div");
  a.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:0.4rem;margin-top:0.4rem", a.appendChild(i("⌫", "xi-numpad-back", () => ti("back", r)));
  const o = i("Cancel", "xi-numpad-cancel", () => wr()), l = i("OK", "xi-numpad-ok", () => rc());
  return l.style.background = "var(--xi-accent,#3b82f6)", l.style.color = "#fff", a.appendChild(o), a.appendChild(l), t.append(n, r, s, a), ge.appendChild(t), ge.addEventListener("click", (c) => {
    c.target === ge && wr();
  }), e.body.appendChild(ge), ge._parts = { cap: n, disp: r }, ge;
}
function ti(e, t) {
  we && (e === "back" ? we.buf = we.buf.slice(0, -1) : e === "±" ? we.buf = we.buf.startsWith("-") ? we.buf.slice(1) : "-" + we.buf : e === "." && we.buf.includes(".") || (we.buf += e), t.textContent = we.buf || "0");
}
function wr() {
  ge && (ge.style.display = "none"), we = null;
}
function rc() {
  if (!we) return;
  const { buf: e, min: t, max: n, onCommit: r } = we;
  let s = Number(e);
  if (e === "" || e === "-" || Number.isNaN(s)) return wr();
  t != null && s < t && (s = t), n != null && s > n && (s = n), wr(), r == null || r(s);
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
var sc = /* @__PURE__ */ Z('<span class="lbl"> </span>'), ic = /* @__PURE__ */ Z('<label class="xi-number svelte-rftut7"><!> <input type="number" class="svelte-rftut7"/></label>');
const ac = {
  hash: "svelte-rftut7",
  code: ".xi-number.svelte-rftut7 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}input.svelte-rftut7 {width:6em;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);accent-color:var(--xi-accent, #3b82f6);}input.svelte-rftut7:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function oc(e, t) {
  ue(t, !0), me(e, ac);
  let n = I(t, "value", 15, 0), r = I(t, "min", 7), s = I(t, "max", 7), i = I(t, "step", 7, 1), a = I(t, "label", 7, ""), o = I(t, "disabled", 7, !1), l = I(t, "numpad", 7, !1);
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
      min: r(),
      max: s(),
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
      return r();
    },
    set min(w) {
      r(w), O();
    },
    get max() {
      return s();
    },
    set max(w) {
      s(w), O();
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
  }, g = ic(), x = z(g);
  {
    var f = (w) => {
      var _ = sc(), C = z(_, !0);
      F(_), G(() => ie(C, a())), Y(w, _);
    };
    dt(x, (w) => {
      a() && w(f);
    });
  }
  var v = X(x, 2);
  return ut(v), F(g), G(() => {
    ne(v, "min", r()), ne(v, "max", s()), ne(v, "step", i()), Tt(v, n()), v.disabled = o();
  }), V("input", v, h), V("change", v, y), Or("focus", v, p), Y(e, g), fe(m);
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
var lc = /* @__PURE__ */ Z('<span class="lbl"> </span>'), cc = /* @__PURE__ */ Z('<div class="xi-stepper svelte-1lb9b19"><!> <div class="grp svelte-1lb9b19"><button type="button" class="pm svelte-1lb9b19" aria-label="decrement">−</button> <input type="number" class="svelte-1lb9b19"/> <button type="button" class="pm svelte-1lb9b19" aria-label="increment">+</button></div></div>');
const uc = {
  hash: "svelte-1lb9b19",
  code: `.xi-stepper.svelte-1lb9b19 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.grp.svelte-1lb9b19 {display:inline-flex;align-items:stretch;}.pm.svelte-1lb9b19 {\r
    /* big hit targets: kiosk/touch first */min-width:2.2rem;min-height:2.2rem;font-size:1.1rem;line-height:1;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);cursor:pointer;}.pm.svelte-1lb9b19:first-child {border-radius:var(--xi-radius, 3px) 0 0 var(--xi-radius, 3px);}.pm.svelte-1lb9b19:last-child  {border-radius:0 var(--xi-radius, 3px) var(--xi-radius, 3px) 0;}.pm.svelte-1lb9b19:disabled {opacity:0.5;cursor:default;}input.svelte-1lb9b19 {width:4.5em;text-align:center;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-left:0;border-right:0;accent-color:var(--xi-accent, #3b82f6);-moz-appearance:textfield;}input.svelte-1lb9b19::-webkit-outer-spin-button, input.svelte-1lb9b19::-webkit-inner-spin-button {-webkit-appearance:none;margin:0;   /* our own +/- replace the native spinners */}input.svelte-1lb9b19:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}`
};
function fc(e, t) {
  ue(t, !0), me(e, uc);
  let n = I(t, "value", 15, 0), r = I(t, "min", 7), s = I(t, "max", 7), i = I(t, "step", 7, 1), a = I(t, "label", 7, ""), o = I(t, "disabled", 7, !1), l = I(t, "numpad", 7, !0);
  const c = t.$$host, u = () => c.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 })), d = (k) => (r() != null && k < r() && (k = r()), s() != null && k > s() && (k = s()), k), h = (k) => {
    const $ = Number(i()) || 1, T = r() != null ? Number(r()) : 0;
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
      min: r(),
      max: s(),
      label: a(),
      onCommit: (k) => {
        n(h(Number(k))), u();
      }
    });
  }
  var g = {
    get value() {
      return n();
    },
    set value(k = 0) {
      n(k), O();
    },
    get min() {
      return r();
    },
    set min(k) {
      r(k), O();
    },
    get max() {
      return s();
    },
    set max(k) {
      s(k), O();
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
  }, x = cc(), f = z(x);
  {
    var v = (k) => {
      var $ = lc(), T = z($, !0);
      F($), G(() => ie(T, a())), Y(k, $);
    };
    dt(f, (k) => {
      a() && k(v);
    });
  }
  var w = X(f, 2), _ = z(w), C = X(_, 2);
  ut(C);
  var S = X(C, 2);
  return F(w), F(x), G(() => {
    _.disabled = o(), ne(C, "min", r()), ne(C, "max", s()), ne(C, "step", i()), Tt(C, n()), C.disabled = o(), S.disabled = o();
  }), V("click", _, () => y(-1)), V("change", C, p), Or("focus", C, m), V("click", S, () => y(1)), Y(e, x), fe(g);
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
var dc = /* @__PURE__ */ Z('<div class="head svelte-13cert5"><span class="lbl"> </span><span class="val svelte-13cert5"> </span></div>'), hc = /* @__PURE__ */ Z('<div><!> <div class="track svelte-13cert5"><div class="fill svelte-13cert5"></div> <input class="h lo svelte-13cert5" type="range"/> <input class="h hi svelte-13cert5" type="range"/></div></div>');
const pc = {
  hash: "svelte-13cert5",
  code: `.xi-range.svelte-13cert5 {display:block;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-13cert5 {display:flex;justify-content:space-between;margin-bottom:0.3rem;}.val.svelte-13cert5 {color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}.track.svelte-13cert5 {position:relative;height:1.6rem;}.track.svelte-13cert5::before {content:"";position:absolute;left:0;right:0;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-border, #ccc);}.fill.svelte-13cert5 {position:absolute;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-accent, #3b82f6);}\r
  /* Two natives stacked on one track; only the thumbs take pointer events, so\r
     each handle stays independently draggable. */.h.svelte-13cert5 {position:absolute;left:0;right:0;top:0;width:100%;margin:0;height:1.6rem;background:none;pointer-events:none;-webkit-appearance:none;appearance:none;}.h.svelte-13cert5::-webkit-slider-thumb {-webkit-appearance:none;pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;background:var(--xi-accent, #3b82f6);border:2px solid var(--xi-bg, #fff);cursor:pointer;}.h.svelte-13cert5::-moz-range-thumb {pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;border:2px solid var(--xi-bg, #fff);background:var(--xi-accent, #3b82f6);cursor:pointer;}.disabled.svelte-13cert5 {opacity:0.5;}`
};
function mc(e, t) {
  ue(t, !0), me(e, pc);
  let n = I(t, "low", 15, 0), r = I(t, "high", 15, 100), s = I(t, "min", 7, 0), i = I(t, "max", 7, 100), a = I(t, "step", 7, 1), o = I(t, "label", 7, ""), l = I(t, "disabled", 7, !1);
  const c = t.$$host, u = () => c.dispatchEvent(new CustomEvent("change", {
    detail: {
      low: n(),
      high: r(),
      value: { low: n(), high: r() }
    },
    bubbles: !0,
    composed: !0
  })), d = (k) => Math.min(Math.max(Number(k), Number(s())), Number(i()));
  function h(k) {
    n(Math.min(d(k.target.value), Number(r()))), u();
  }
  function y(k) {
    r(Math.max(d(k.target.value), Number(n()))), u();
  }
  const p = (k) => {
    const $ = Number(i()) - Number(s());
    return $ > 0 ? (Number(k) - Number(s())) / $ * 100 : 0;
  };
  var m = {
    get low() {
      return n();
    },
    set low(k = 0) {
      n(k), O();
    },
    get high() {
      return r();
    },
    set high(k = 100) {
      r(k), O();
    },
    get min() {
      return s();
    },
    set min(k = 0) {
      s(k), O();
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
  }, g = hc();
  let x;
  var f = z(g);
  {
    var v = (k) => {
      var $ = dc(), T = z($), E = z(T, !0);
      F(T);
      var A = X(T), M = z(A);
      F(A), F($), G(() => {
        ie(E, o()), ie(M, `${n() ?? ""} – ${r() ?? ""}`);
      }), Y(k, $);
    };
    dt(f, (k) => {
      o() && k(v);
    });
  }
  var w = X(f, 2), _ = z(w), C = X(_, 2);
  ut(C);
  var S = X(C, 2);
  return ut(S), F(w), F(g), G(
    (k, $) => {
      x = Ms(g, 1, "xi-range svelte-13cert5", null, x, { disabled: l() }), Oa(_, `left:${k ?? ""}%; right:${$ ?? ""}%`), ne(C, "min", s()), ne(C, "max", i()), ne(C, "step", a()), Tt(C, n()), C.disabled = l(), ne(C, "aria-label", `${o() ?? ""} low`), ne(S, "min", s()), ne(S, "max", i()), ne(S, "step", a()), Tt(S, r()), S.disabled = l(), ne(S, "aria-label", `${o() ?? ""} high`);
    },
    [() => p(n()), () => 100 - p(r())]
  ), V("input", C, h), V("input", S, y), Y(e, g), fe(m);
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
var vc = /* @__PURE__ */ Z('<span class="lbl"> </span>'), bc = /* @__PURE__ */ Z('<label class="xi-toggle svelte-134vqqw"><input type="checkbox" class="svelte-134vqqw"/> <!></label>');
const gc = {
  hash: "svelte-134vqqw",
  code: ".xi-toggle.svelte-134vqqw {display:inline-flex;align-items:center;gap:0.4rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);cursor:pointer;}input.svelte-134vqqw {accent-color:var(--xi-accent, #3b82f6);}"
};
function yc(e, t) {
  ue(t, !0), me(e, gc);
  let n = I(t, "value", 15, !1), r = I(t, "label", 7, ""), s = I(t, "disabled", 7, !1);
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
      return r();
    },
    set label(h = "") {
      r(h), O();
    },
    get disabled() {
      return s();
    },
    set disabled(h = !1) {
      s(h), O();
    }
  }, l = bc(), c = z(l);
  ut(c);
  var u = X(c, 2);
  {
    var d = (h) => {
      var y = vc(), p = z(y, !0);
      F(y), G(() => ie(p, r())), Y(h, y);
    };
    dt(u, (h) => {
      r() && h(d);
    });
  }
  return F(l), G(() => {
    La(c, n()), c.disabled = s();
  }), V("change", c, a), Y(e, l), fe(o);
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
function Fa(e) {
  let t = e;
  if (typeof e == "string")
    try {
      t = JSON.parse(e);
    } catch {
      t = [];
    }
  return Array.isArray(t) ? t.map((n) => n && typeof n == "object" ? { value: n.value, label: n.label ?? String(n.value) } : { value: n, label: String(n) }) : [];
}
var xc = /* @__PURE__ */ Z('<span class="lbl"> </span>'), wc = /* @__PURE__ */ Z('<label class="opt svelte-9xsguj"><input type="radio" class="svelte-9xsguj"/> <span> </span></label>'), _c = /* @__PURE__ */ Z('<div class="xi-radio svelte-9xsguj" role="radiogroup"><!> <!></div>');
const kc = {
  hash: "svelte-9xsguj",
  code: ".xi-radio.svelte-9xsguj {display:inline-flex;align-items:center;gap:0.75rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}.opt.svelte-9xsguj {display:inline-flex;align-items:center;gap:0.25rem;cursor:pointer;}input.svelte-9xsguj {accent-color:var(--xi-accent, #3b82f6);}"
};
function Ec(e, t) {
  ue(t, !0), me(e, kc);
  let n = I(t, "value", 15, ""), r = I(t, "options", 23, () => []), s = I(t, "label", 7, ""), i = I(t, "disabled", 7, !1), a = I(t, "name", 7, "xi-radio");
  const o = t.$$host, l = /* @__PURE__ */ Rt(() => Fa(r()));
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
      return r();
    },
    set options(m = []) {
      r(m), O();
    },
    get label() {
      return s();
    },
    set label(m = "") {
      s(m), O();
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
  }, d = _c(), h = z(d);
  {
    var y = (m) => {
      var g = xc(), x = z(g, !0);
      F(g), G(() => ie(x, s())), Y(m, g);
    };
    dt(h, (m) => {
      s() && m(y);
    });
  }
  var p = X(h, 2);
  return $a(p, 17, () => R(l), Aa, (m, g) => {
    var x = wc(), f = z(x);
    ut(f);
    var v = X(f, 2), w = z(v, !0);
    F(v), F(x), G(() => {
      ne(f, "name", a()), Tt(f, R(g).value), La(f, R(g).value === n()), f.disabled = i(), ie(w, R(g).label);
    }), V("change", f, () => c(R(g).value)), Y(m, x);
  }), F(d), Y(e, d), fe(u);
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
var Tc = /* @__PURE__ */ Z('<span class="lbl"> </span>'), Cc = /* @__PURE__ */ Z("<option> </option>"), Sc = /* @__PURE__ */ Z('<label class="xi-dropdown svelte-11hi6qb"><!> <select class="svelte-11hi6qb"></select></label>');
const Nc = {
  hash: "svelte-11hi6qb",
  code: ".xi-dropdown.svelte-11hi6qb {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}select.svelte-11hi6qb {padding:0.15rem 0.3rem;}"
};
function Ac(e, t) {
  ue(t, !0), me(e, Nc);
  let n = I(t, "value", 15, ""), r = I(t, "options", 23, () => []), s = I(t, "label", 7, ""), i = I(t, "disabled", 7, !1);
  const a = t.$$host, o = /* @__PURE__ */ Rt(() => Fa(r()));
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
      return r();
    },
    set options(m = []) {
      r(m), O();
    },
    get label() {
      return s();
    },
    set label(m = "") {
      s(m), O();
    },
    get disabled() {
      return i();
    },
    set disabled(m = !1) {
      i(m), O();
    }
  }, u = Sc(), d = z(u);
  {
    var h = (m) => {
      var g = Tc(), x = z(g, !0);
      F(g), G(() => ie(x, s())), Y(m, g);
    };
    dt(d, (m) => {
      s() && m(h);
    });
  }
  var y = X(d, 2);
  $a(y, 21, () => R(o), Aa, (m, g) => {
    var x = Cc(), f = z(x, !0);
    F(x);
    var v = {};
    G(() => {
      Xl(x, R(g).value === n()), ie(f, R(g).label), v !== (v = R(g).value) && (x.value = (x.__value = R(g).value) ?? "");
    }), Y(m, x);
  }), F(y);
  var p;
  return jl(y), F(u), G(() => {
    y.disabled = i(), p !== (p = n()) && (y.value = (y.__value = n()) ?? "", Ia(y, n()));
  }), V("change", y, l), Y(e, u), fe(c);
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
var $c = /* @__PURE__ */ Z('<input class="xi-text svelte-2ie6yp" type="text"/>');
const Mc = {
  hash: "svelte-2ie6yp",
  code: ".xi-text.svelte-2ie6yp {box-sizing:border-box;width:100%;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.3em 0.5em;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.xi-text.svelte-2ie6yp:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function Oc(e, t) {
  ue(t, !0), me(e, Mc);
  let n = I(t, "value", 15, ""), r = I(t, "placeholder", 7, ""), s = I(t, "disabled", 7, !1);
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
      return r();
    },
    set placeholder(d = "") {
      r(d), O();
    },
    get disabled() {
      return s();
    },
    set disabled(d = !1) {
      s(d), O();
    }
  }, u = $c();
  return ut(u), G(() => {
    Tt(u, n()), ne(u, "placeholder", r()), u.disabled = s();
  }), V("input", u, o), V("change", u, l), Y(e, u), fe(c);
}
De(["input", "change"]);
customElements.define("xi-text", ve(Oc, { value: { reflect: !0 }, placeholder: {}, disabled: {} }, [], [], { mode: "open" }));
var Ic = /* @__PURE__ */ Z('<span class="lbl"> </span>'), Lc = /* @__PURE__ */ Z('<label class="xi-file svelte-1k7rr2q"><!> <span class="wrap svelte-1k7rr2q"><input type="text" placeholder="path…" class="svelte-1k7rr2q"/> <button type="button" class="svelte-1k7rr2q">Browse…</button></span></label>');
const Rc = {
  hash: "svelte-1k7rr2q",
  code: ".xi-file.svelte-1k7rr2q {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-1k7rr2q {display:inline-flex;align-items:stretch;gap:0.3rem;min-width:0;}input.svelte-1k7rr2q {flex:1;min-width:0;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}input.svelte-1k7rr2q:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}button.svelte-1k7rr2q {min-height:2.2rem;padding:0 0.7rem;cursor:pointer;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}button.svelte-1k7rr2q:disabled {opacity:0.5;cursor:default;}"
};
function Pc(e, t) {
  ue(t, !0), me(e, Rc);
  let n = I(t, "value", 15, ""), r = I(t, "label", 7, ""), s = I(t, "disabled", 7, !1), i = I(t, "accept", 7, "");
  const a = t.$$host, o = (x, f) => a.dispatchEvent(new CustomEvent(x, { detail: f, bubbles: !0, composed: !0 }));
  function l(x) {
    n(x.target.value), o("change", { value: n() });
  }
  function c() {
    s() || o("browse", { value: n(), accept: i() });
  }
  var u = {
    get value() {
      return n();
    },
    set value(x = "") {
      n(x), O();
    },
    get label() {
      return r();
    },
    set label(x = "") {
      r(x), O();
    },
    get disabled() {
      return s();
    },
    set disabled(x = !1) {
      s(x), O();
    },
    get accept() {
      return i();
    },
    set accept(x = "") {
      i(x), O();
    }
  }, d = Lc(), h = z(d);
  {
    var y = (x) => {
      var f = Ic(), v = z(f, !0);
      F(f), G(() => ie(v, r())), Y(x, f);
    };
    dt(h, (x) => {
      r() && x(y);
    });
  }
  var p = X(h, 2), m = z(p);
  ut(m);
  var g = X(m, 2);
  return F(p), F(d), G(() => {
    Tt(m, n()), m.disabled = s(), g.disabled = s();
  }), V("change", m, l), V("click", g, c), Y(e, d), fe(u);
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
var Dc = /* @__PURE__ */ Z('<span class="lbl"> </span>'), Fc = /* @__PURE__ */ Z('<label class="xi-color svelte-1e63hlr"><!> <span class="wrap svelte-1e63hlr"><input type="color" class="svelte-1e63hlr"/> <code class="hex svelte-1e63hlr"> </code></span></label>');
const Bc = {
  hash: "svelte-1e63hlr",
  code: `.xi-color.svelte-1e63hlr {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-1e63hlr {display:inline-flex;align-items:center;gap:0.4rem;}input[type="color"].svelte-1e63hlr {\r
    /* a big square swatch — touch-friendly, and reads as a colour, not a field */width:2.2rem;height:2.2rem;padding:0;cursor:pointer;background:none;border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.hex.svelte-1e63hlr {font-variant-numeric:tabular-nums;opacity:0.8;}`
};
function zc(e, t) {
  ue(t, !0), me(e, Bc);
  let n = I(t, "value", 15, "#000000"), r = I(t, "label", 7, ""), s = I(t, "disabled", 7, !1);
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
      return r();
    },
    set label(x = "") {
      r(x), O();
    },
    get disabled() {
      return s();
    },
    set disabled(x = !1) {
      s(x), O();
    }
  }, u = Fc(), d = z(u);
  {
    var h = (x) => {
      var f = Dc(), v = z(f, !0);
      F(f), G(() => ie(v, r())), Y(x, f);
    };
    dt(d, (x) => {
      r() && x(h);
    });
  }
  var y = X(d, 2), p = z(y);
  ut(p);
  var m = X(p, 2), g = z(m, !0);
  return F(m), F(y), F(u), G(() => {
    Tt(p, n()), p.disabled = s(), ie(g, n());
  }), V("input", p, o), V("change", p, l), Y(e, u), fe(c);
}
De(["input", "change"]);
customElements.define("xi-color", ve(
  zc,
  {
    value: { reflect: !0, type: "String" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
function Ba() {
  return { scale: 1, panX: 0, panY: 0, imgW: 0, imgH: 0, viewW: 0, viewH: 0 };
}
function Ls(e, t, n) {
  return { x: (t - e.panX) / e.scale, y: (n - e.panY) / e.scale };
}
function Wc(e, t, n) {
  return { x: e.panX + t * e.scale, y: e.panY + n * e.scale };
}
const jc = 0.05, Hc = 64, qc = (e) => Math.max(jc, Math.min(Hc, e));
function os(e) {
  return !e.imgW || !e.imgH || !e.viewW || !e.viewH || (e.scale = Math.min(e.viewW / e.imgW, e.viewH / e.imgH) * 0.95, e.panX = (e.viewW - e.imgW * e.scale) / 2, e.panY = (e.viewH - e.imgH * e.scale) / 2), e;
}
function Vc(e) {
  return e.scale = 1, e.panX = (e.viewW - e.imgW) / 2, e.panY = (e.viewH - e.imgH) / 2, e;
}
function za(e, t, n, r) {
  const { x: s, y: i } = Ls(e, t, n);
  return e.scale = qc(e.scale * r), e.panX = t - s * e.scale, e.panY = n - i * e.scale, e;
}
function Uc(e, t, n) {
  return e.panX += t, e.panY += n, e;
}
var Xc = /* @__PURE__ */ Z('<canvas class="svelte-189yyp4"></canvas>');
const Gc = {
  hash: "svelte-189yyp4",
  code: ":host {display:block;width:100%;height:100%;}canvas.svelte-189yyp4 {width:100%;height:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:grab;touch-action:none;image-rendering:pixelated;}canvas.svelte-189yyp4:active {cursor:grabbing;}"
};
function Yc(e, t) {
  ue(t, !0), me(e, Gc);
  const n = t.$$host;
  let r;
  const s = Ba();
  let i = null, a = null;
  function o() {
    if (!r) return;
    const _ = r.getContext("2d");
    _.imageSmoothingEnabled = !1, _.clearRect(0, 0, r.width, r.height), i && (_.setTransform(s.scale, 0, 0, s.scale, s.panX, s.panY), _.drawImage(i, 0, 0), _.setTransform(1, 0, 0, 1, 0, 0));
  }
  function l() {
    if (!r) return;
    const _ = r.getBoundingClientRect();
    r.width = Math.max(1, Math.round(_.width)), r.height = Math.max(1, Math.round(_.height)), s.viewW = r.width, s.viewH = r.height, o();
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
    const C = !s.imgW;
    i = _, s.imgW = _.naturalWidth || _.width, s.imgH = _.naturalHeight || _.height, a = document.createElement("canvas"), a.width = s.imgW, a.height = s.imgH, a.getContext("2d").drawImage(_, 0, 0), C && os(s), o();
  }
  function y(_) {
    if (!i) return;
    _.preventDefault();
    const C = r.getBoundingClientRect();
    za(s, _.clientX - C.left, _.clientY - C.top, _.deltaY < 0 ? 1.15 : 1 / 1.15), o(), c("viewchange", { scale: s.scale });
  }
  let p = null, m = !1;
  function g(_) {
    var C;
    i && (p = { x: _.clientX, y: _.clientY }, m = !1, (C = r.setPointerCapture) == null || C.call(r, _.pointerId));
  }
  function x(_) {
    if (!p) return;
    const C = _.clientX - p.x, S = _.clientY - p.y;
    (C || S) && (m = !0), Uc(s, C, S), p = { x: _.clientX, y: _.clientY }, o();
  }
  function f(_) {
    p && !m && v(_), p = null;
  }
  function v(_) {
    if (!i || !a) return;
    const C = r.getBoundingClientRect(), S = Ls(s, _.clientX - C.left, _.clientY - C.top), k = Math.floor(S.x), $ = Math.floor(S.y);
    let T = null;
    if (k >= 0 && $ >= 0 && k < s.imgW && $ < s.imgH) {
      const E = a.getContext("2d").getImageData(k, $, 1, 1).data;
      T = [E[0], E[1], E[2]];
    }
    c("pixelpick", { x: k, y: $, rgb: T });
  }
  Mr(() => {
    n.setFrame = d, n.fit = () => {
      os(s), o(), c("viewchange", { scale: s.scale });
    }, n.oneToOne = () => {
      Vc(s), o(), c("viewchange", { scale: s.scale });
    }, l();
    const _ = new ResizeObserver(l);
    return _.observe(r), () => _.disconnect();
  });
  var w = Xc();
  Is(w, (_) => r = _, () => r), Or("wheel", w, y), V("pointerdown", w, g), V("pointermove", w, x), V("pointerup", w, f), Y(e, w), fe();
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
      const r = n(e);
      t.fillStyle = "#f59e0b", t.beginPath(), t.arc(r.x, r.y, 4, 0, Math.PI * 2), t.fill();
    }
  };
}
function Jc() {
  let e = null, t = null, n = !1;
  const r = () => ({
    x: Math.round(Math.min(e.x, t.x)),
    y: Math.round(Math.min(e.y, t.y)),
    w: Math.round(Math.abs(e.x - t.x)),
    h: Math.round(Math.abs(e.y - t.y))
  });
  return {
    type: "rect",
    onDown(s) {
      e = { ...s }, t = { ...s }, n = !0;
    },
    onMove(s) {
      n && (t = { ...s });
    },
    onUp(s) {
      n && (t = { ...s }, n = !1);
    },
    onDbl() {
    },
    done() {
      return !!(e && t) && (r().w > 0 || r().h > 0);
    },
    result() {
      return e && t ? r() : null;
    },
    draw(s, i) {
      if (!e || !t) return;
      const a = i(e), o = i(t);
      s.strokeStyle = "#f59e0b", s.lineWidth = 1.5, s.strokeRect(Math.min(a.x, o.x), Math.min(a.y, o.y), Math.abs(o.x - a.x), Math.abs(o.y - a.y));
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
    draw(n, r) {
      if (e.length) {
        n.strokeStyle = "#f59e0b", n.fillStyle = "#f59e0b", n.lineWidth = 1.5, n.beginPath(), e.forEach((s, i) => {
          const a = r({ x: s[0], y: s[1] });
          i ? n.lineTo(a.x, a.y) : n.moveTo(a.x, a.y);
        }), t && n.closePath(), n.stroke();
        for (const s of e) {
          const i = r({ x: s[0], y: s[1] });
          n.beginPath(), n.arc(i.x, i.y, 3, 0, Math.PI * 2), n.fill();
        }
      }
    }
  };
}
const ls = { point: Kc, rect: Jc, polygon: Zc };
function id(e, t) {
  ls[e] = t;
}
function ni(e) {
  return ls[e] ? ls[e]() : null;
}
var Qc = /* @__PURE__ */ Z('<div class="xi-editor svelte-11roqa7"><div class="bar svelte-11roqa7"><span class="lbl"> </span> <span class="spacer svelte-11roqa7"></span> <button class="cancel svelte-11roqa7">Cancel</button> <button class="commit svelte-11roqa7">Commit</button></div> <canvas class="svelte-11roqa7"></canvas></div>');
const eu = {
  hash: "svelte-11roqa7",
  code: ":host {display:block;width:100%;height:100%;}.xi-editor.svelte-11roqa7 {display:flex;flex-direction:column;height:100%;}.bar.svelte-11roqa7 {display:flex;align-items:center;gap:0.5rem;padding:0.35rem 0.5rem;font:13px system-ui, sans-serif;background:var(--xi-bar-bg, #1f2937);color:#e5e7eb;}.spacer.svelte-11roqa7 {flex:1;}button.svelte-11roqa7 {padding:0.2rem 0.7rem;border:0;border-radius:4px;cursor:pointer;font:inherit;}.commit.svelte-11roqa7 {background:var(--xi-accent, #6366f1);color:#fff;}.cancel.svelte-11roqa7 {background:#374151;color:#e5e7eb;}canvas.svelte-11roqa7 {flex:1;width:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:crosshair;touch-action:none;image-rendering:pixelated;}"
};
function tu(e, t) {
  ue(t, !0), me(e, eu);
  let n = I(t, "tool", 7, "rect"), r = I(t, "label", 7, "");
  const s = t.$$host;
  let i;
  const a = Ba();
  let o = null, l = ni(n());
  const c = (N) => Wc(a, N.x, N.y);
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
    o = N, a.imgW = N.naturalWidth || N.width, a.imgH = N.naturalHeight || N.height, ae && os(a), u();
  }
  function m(N) {
    l = ni(N) || l, u();
  }
  const g = (N) => {
    const ae = i.getBoundingClientRect();
    return Ls(a, N.clientX - ae.left, N.clientY - ae.top);
  };
  function x(N) {
    l && (l.onDown(g(N)), u());
  }
  function f(N) {
    l && N.buttons && (l.onMove(g(N)), u());
  }
  function v(N) {
    l && (l.onUp(g(N)), u());
  }
  function w(N) {
    l && (l.onDbl(g(N)), u());
  }
  function _(N) {
    if (!o) return;
    N.preventDefault();
    const ae = i.getBoundingClientRect();
    za(a, N.clientX - ae.left, N.clientY - ae.top, N.deltaY < 0 ? 1.15 : 1 / 1.15), u();
  }
  function C() {
    !l || !l.done() || s.dispatchEvent(new CustomEvent("commit", {
      detail: { tool: l.type, result: l.result() },
      bubbles: !0,
      composed: !0
    }));
  }
  function S() {
    s.dispatchEvent(new CustomEvent("cancel", { detail: {}, bubbles: !0, composed: !0 }));
  }
  Mr(() => {
    s.setFrame = y, s.setTool = m, s.getResult = () => l && l.done() ? l.result() : null, d();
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
      return r();
    },
    set label(N = "") {
      r(N), O();
    }
  }, $ = Qc(), T = z($), E = z(T), A = z(E, !0);
  F(E);
  var M = X(E, 4), W = X(M, 2);
  F(T);
  var U = X(T, 2);
  return Is(U, (N) => i = N, () => i), F($), G(() => ie(A, r() || n())), V("click", M, S), V("click", W, C), V("pointerdown", U, x), V("pointermove", U, f), V("pointerup", U, v), V("dblclick", U, w), Or("wheel", U, _), Y(e, $), fe(k);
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
}), ri = 1, Wa = Object.freeze([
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
]), Ir = Object.freeze({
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
}), zr = { ok: 1, na: 2, ng: 3 }, si = Symbol("xi.overlay.options");
function ja(e) {
  const t = e && typeof e == "object" && e.values && typeof e.values == "object" ? e.values : e;
  if (!t || typeof t != "object" || t[_n.version] !== ri) return null;
  const n = rt(t[_n.meta]) ? t[_n.meta] : {}, r = Array.isArray(t[_n.draw]) ? t[_n.draw] : [];
  let s = 0;
  const i = [];
  for (const o of r) {
    if (!rt(o) || typeof o.target != "string" || !Array.isArray(o.prims)) {
      s++;
      continue;
    }
    const l = [];
    for (const c of o.prims) {
      if (!rt(c) || typeof c.k != "string") {
        s++;
        continue;
      }
      l.push({
        ...c,
        id: c.id == null ? "" : String(c.id),
        role: String(c.role ?? ""),
        layer: String(c.layer ?? "")
      });
    }
    i.push({ target: o.target, w: ii(o.w), h: ii(o.h), space: rt(o.space) ? o.space : null, prims: l });
  }
  const a = Array.isArray(n.layers) ? n.layers.filter((o) => rt(o) && typeof o.id == "string") : [];
  return {
    v: ri,
    seq: e == null ? void 0 : e.seq,
    meta: {
      ...n,
      layers: a,
      roles: rt(n.roles) ? n.roles : {},
      settings: rt(n.settings) ? n.settings : {}
    },
    groups: i,
    invalid: s
  };
}
function Dn(e, t) {
  return e ? t == null ? e.groups[0] || null : e.groups.find((n) => n.target === t) || null : null;
}
function Yn(e = {}) {
  return e && e[si] ? e : {
    [si]: !0,
    layers: { ...e.layers || {} },
    roles: { ...e.roles || {} },
    roleColor: { ...e.roleColor || {} },
    ngOnly: !!e.ngOnly,
    keepContext: !!e.keepContext,
    labels: e.labels === "on" || e.labels === "off" ? e.labels : e.labels === !0 ? "on" : e.labels === !1 ? "off" : "auto",
    labelLimit: Number.isFinite(e.labelLimit) ? e.labelLimit : 60,
    lineScale: Number.isFinite(e.lineScale) && e.lineScale > 0 ? e.lineScale : 1,
    highlight: e.highlight == null ? null : String(e.highlight),
    palette: { ...Ir, ...e.palette || {} }
  };
}
function cs(e, t, n) {
  if (Object.hasOwn(n.layers, t)) return !!n.layers[t];
  const r = e.meta.layers.find((s) => s.id === t);
  return !(r && r.debug);
}
function Ha(e, t, n = {}) {
  const r = Yn(n), s = Dn(e, t);
  if (!s) return [];
  const i = [];
  for (const a of s.prims) {
    if (!cs(e, a.layer, r) || Object.hasOwn(r.roles, a.role) && !r.roles[a.role]) continue;
    const o = r.ngOnly && a.st !== "ng";
    o && !r.keepContext || i.push({ p: a, faded: o });
  }
  return i;
}
function Mn(e, t = Ir) {
  return typeof e != "string" || !e ? null : /^#[0-9a-fA-F]{6}$/.test(e) ? e : Object.hasOwn(t, e) ? t[e] : null;
}
function qa(e, t, n) {
  var s, i, a, o;
  const r = n.palette;
  return Mn(n.roleColor[e.role], r) || (e.st === "ok" || e.st === "ng" ? r[e.st] : e.st === "na" ? r.neutral : null) || Mn((s = e.style) == null ? void 0 : s.stroke, r) || Mn((o = (a = (i = t.meta.roles) == null ? void 0 : i[e.role]) == null ? void 0 : a.style) == null ? void 0 : o.stroke, r) || Mn(nu[e.role], r) || r.accent;
}
function ru(e, t, n = {}) {
  const r = Yn(n), s = Dn(e, t), i = s ? s.prims : [], a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
  for (const p of i) {
    a.set(p.layer, (a.get(p.layer) || 0) + 1), o.set(p.role, (o.get(p.role) || 0) + 1);
    let m = l.get(p.id);
    m || l.set(p.id, m = { id: p.id, st: void 0, v: {}, label: void 0 }), p.st && (zr[p.st] || 0) > (zr[m.st] || 0) && (m.st = p.st), rt(p.v) && Object.assign(m.v, p.v), m.label === void 0 && typeof p.label == "string" && (m.label = p.label);
  }
  const c = e ? e.meta.layers : [], u = c.map((p) => ({
    id: p.id,
    label: String(p.label ?? p.id),
    debug: !!p.debug,
    count: a.get(p.id) || 0,
    visible: e ? cs(e, p.id, r) : !0
  }));
  for (const [p, m] of a)
    c.some((g) => g.id === p) || u.push({ id: p, label: p, debug: !1, count: m, visible: e ? cs(e, p, r) : !0 });
  const d = [...o].map(([p, m]) => {
    var g, x;
    return {
      id: p,
      count: m,
      label: String(((x = (g = e == null ? void 0 : e.meta.roles) == null ? void 0 : g[p]) == null ? void 0 : x.label) ?? p),
      color: e ? qa({ role: p }, e, r) : r.palette.accent,
      verdictOnly: i.filter((f) => f.role === p).every((f) => !!zr[f.st]),
      visible: !(Object.hasOwn(r.roles, p) && !r.roles[p])
    };
  }), h = { ok: 0, ng: 0, na: 0 };
  for (const p of l.values()) p.st && h[p.st]++;
  const y = i.filter((p) => !Wa.includes(p.k) && !Rs.has(p.k)).length;
  return {
    target: s ? s.target : null,
    w: s ? s.w : 0,
    h: s ? s.h : 0,
    layers: u,
    roles: d,
    objects: [...l.values()],
    status: h,
    settings: e ? e.meta.settings : {},
    units: rt(e == null ? void 0 : e.meta.units) ? e.meta.units : {},
    trunc: e == null ? void 0 : e.meta.trunc,
    invalid: e ? e.invalid : 0,
    unsupported: y
  };
}
const Rs = /* @__PURE__ */ new Map();
function ad(e, t) {
  if (Wa.includes(e)) throw new Error(`overlay: "${e}" is a built-in kind`);
  if (typeof t != "function") throw new Error("overlay: draw hook must be a function");
  Rs.set(e, t);
}
function Va(e = {}) {
  const t = Number.isFinite(e.scale) && e.scale > 0 ? e.scale : 1, n = e.offsetX || 0, r = e.offsetY || 0;
  return { s: t, x: (s) => (s + 0.5) * t + n, y: (s) => (s + 0.5) * t + r };
}
function su(e, t, n = {}, r = {}) {
  var p, m, g, x;
  const s = Yn(n), i = Va(r), a = Ha(e, t, s), o = [], l = [], c = Array.isArray(r.reserve) ? r.reserve.slice() : [];
  let u = 0, d = 0;
  const h = a.filter(({ p: f, faded: v }) => !v && typeof f.label == "string" && f.label).length, y = s.labels === "on" || s.labels === "auto" && h <= s.labelLimit;
  for (const { p: f, faded: v } of a) {
    const w = qa(f, e, s), _ = s.highlight !== null && f.id === s.highlight, C = f.st === "ng";
    let S = (Number((p = f.style) == null ? void 0 : p.width) > 0 ? Number(f.style.width) : 1.5) * s.lineScale;
    C && (S *= 1.6), _ && (S += 2);
    const k = {
      id: f.id,
      color: w,
      width: S,
      dash: C ? [6, 3] : (m = f.style) != null && m.dash ? bu(f.style.dash) : null,
      alpha: v ? 0.35 : Number.isFinite((g = f.style) == null ? void 0 : g.alpha) ? vu(f.style.alpha) : 1,
      fill: Mn((x = f.style) == null ? void 0 : x.fill, s.palette),
      highlight: _
    }, $ = o.length;
    let T = null;
    const E = (M) => Number(f[M]), A = (...M) => M.every(Number.isFinite);
    switch (f.k) {
      case "point": {
        if (!A(E("x"), E("y"))) break;
        const M = i.x(E("x")), W = i.y(E("y"));
        o.push({ op: "marker", x: M, y: W, mk: f.mk || "dot", r: Number(f.r) > 0 ? Number(f.r) : 5, ...k }), T = { x: M + 7, y: W - 7, align: "left" };
        break;
      }
      case "points": {
        const M = _r(f.pts);
        if (!M) break;
        for (let W = 0; W < M.length; W += 2)
          o.push({
            op: "marker",
            x: i.x(M[W]),
            y: i.y(M[W + 1]),
            mk: f.mk || "dot",
            r: Number(f.r) > 0 ? Number(f.r) : 3,
            ...k
          });
        M.length && (T = { x: i.x(M[0]) + 6, y: i.y(M[1]) - 6, align: "left" });
        break;
      }
      case "line": {
        if (!A(E("x0"), E("y0"), E("x1"), E("y1"))) break;
        const M = i.x(E("x0")), W = i.y(E("y0")), U = i.x(E("x1")), N = i.y(E("y1"));
        o.push({ op: "line", x0: M, y0: W, x1: U, y1: N, arrow: !!f.arrow, ...k }), T = { x: (M + U) / 2, y: (W + N) / 2 - 6, align: "center" };
        break;
      }
      case "polyline": {
        const M = _r(f.pts);
        if (!M || M.length < 4) break;
        const W = M.map((U, N) => N % 2 ? i.y(U) : i.x(U));
        o.push({ op: "path", pts: W, closed: !!f.closed, ...k }), T = { x: W[0], y: W[1] - 6, align: "left" };
        break;
      }
      case "rect": {
        if (!A(E("x"), E("y"), E("w"), E("h"))) break;
        const M = i.x(E("x")), W = i.y(E("y"));
        o.push({ op: "rect", x: M, y: W, w: E("w") * i.s, h: E("h") * i.s, ...k }), T = { x: M, y: W - 4, align: "left" };
        break;
      }
      case "rrect": {
        if (!A(E("cx"), E("cy"), E("w"), E("h"), E("a"))) break;
        const M = Math.cos(E("a")), W = Math.sin(E("a")), U = E("w") / 2, N = E("h") / 2, ae = [];
        for (const [xn, Fe] of [[-U, -N], [U, -N], [U, N], [-U, N]])
          ae.push(i.x(E("cx") + xn * M - Fe * W), i.y(E("cy") + xn * W + Fe * M));
        o.push({ op: "path", pts: ae, closed: !0, ...k }), T = { x: ae[0], y: ae[1] - 4, align: "left" };
        break;
      }
      case "circle":
      case "arc": {
        if (!A(E("cx"), E("cy"), E("r"))) break;
        const M = f.k === "arc" && A(E("a0"), E("a1")), W = i.x(E("cx")), U = i.y(E("cy")), N = E("r") * i.s;
        o.push({ op: "circle", cx: W, cy: U, r: N, a0: M ? E("a0") : 0, a1: M ? E("a1") : Math.PI * 2, ...k }), T = { x: W, y: U - N - 4, align: "center" };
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
        const M = Rs.get(f.k);
        if (M)
          try {
            const W = M(f, { map: (U, N) => ({ x: i.x(U), y: i.y(N) }), scale: i.s, ...k, faded: v });
            if (Array.isArray(W)) for (const U of W) rt(U) && U.op && o.push({ ...k, ...U });
          } catch {
          }
      }
    }
    if (o.length === $) {
      d++;
      continue;
    }
    if (u++, y && T && !v && typeof f.label == "string" && f.label) {
      const M = ou(T, (C ? "✕ " : "") + f.label, r, c, s.labels === "auto" && !_);
      M && l.push({ ...M, color: w, id: f.id, highlight: _ });
    }
  }
  return { ops: o.concat(l), drawn: u, skipped: d };
}
const iu = 15;
function au(e) {
  return Math.ceil(e.length * 6.4) + 10;
}
function ou(e, t, n, r, s) {
  const i = au(t), a = iu, o = e.align === "center" ? e.x - i / 2 : e.align === "right" ? e.x - i : e.x;
  for (const l of [0, a + 6]) {
    let c = o, u = e.y + l;
    Number.isFinite(n.width) && n.width > 0 && (c = Math.max(0, Math.min(c, n.width - i))), Number.isFinite(n.height) && n.height > 0 ? u = Math.max(a, Math.min(u, n.height)) : u = Math.max(a, u);
    const d = { x: c, y: u - a, w: i, h: a };
    if (!(s && r.some((h) => d.x < h.x + h.w && h.x < d.x + d.w && d.y < h.y + h.h && h.y < d.y + d.h)))
      return r.push(d), { op: "label", x: c, y: u, align: "left", text: t };
  }
  return null;
}
function lu(e, t, n = Ir) {
  for (const r of t) {
    if (e.save(), e.globalAlpha = r.alpha ?? 1, r.op === "label") {
      fu(e, r, n), e.restore();
      continue;
    }
    if (r.op === "text") {
      e.font = "12px system-ui, sans-serif", e.textAlign = r.align || "left", e.textBaseline = "middle", e.lineWidth = 3, e.strokeStyle = n.halo, e.strokeText(r.text, r.x, r.y), e.fillStyle = r.color, e.fillText(r.text, r.x, r.y), e.restore();
      continue;
    }
    e.beginPath(), cu(e, r), r.fill && (e.fillStyle = r.fill, e.globalAlpha = (r.alpha ?? 1) * 0.25, e.fill(), e.globalAlpha = r.alpha ?? 1), e.lineJoin = "round", e.lineCap = "round", e.setLineDash([]), e.strokeStyle = n.halo, e.lineWidth = r.width + 2, e.stroke(), e.setLineDash(r.dash || []), e.strokeStyle = r.color, e.lineWidth = r.width, e.stroke(), r.op === "line" && r.arrow && uu(e, r), e.restore();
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
      const { x: n, y: r, r: s } = t;
      t.mk === "cross" ? (e.moveTo(n - s, r), e.lineTo(n + s, r), e.moveTo(n, r - s), e.lineTo(n, r + s)) : t.mk === "x" ? (e.moveTo(n - s, r - s), e.lineTo(n + s, r + s), e.moveTo(n + s, r - s), e.lineTo(n - s, r + s)) : t.mk === "ring" ? e.arc(n, r, s, 0, Math.PI * 2) : (e.arc(n, r, Math.max(1.5, s / 2), 0, Math.PI * 2), e.fillStyle = t.color, e.fill());
      break;
    }
  }
}
function uu(e, t) {
  const n = Math.atan2(t.y1 - t.y0, t.x1 - t.x0), r = 6 + t.width * 2;
  e.setLineDash([]), e.beginPath(), e.moveTo(t.x1, t.y1), e.lineTo(t.x1 - r * Math.cos(n - 0.45), t.y1 - r * Math.sin(n - 0.45)), e.moveTo(t.x1, t.y1), e.lineTo(t.x1 - r * Math.cos(n + 0.45), t.y1 - r * Math.sin(n + 0.45)), e.stroke();
}
function fu(e, t, n) {
  e.font = `${t.highlight ? "600 " : ""}11px system-ui, sans-serif`, e.textBaseline = "bottom";
  const r = e.measureText(t.text).width, s = 4, i = 15;
  let a = t.align === "center" ? t.x - r / 2 - s : t.align === "right" ? t.x - r - 2 * s : t.x;
  const o = t.y;
  e.fillStyle = n.labelBg, du(e, a, o - i, r + 2 * s, i, 3), e.fill(), e.fillStyle = t.color, e.fillRect(a, o - i, 2, i), e.fillStyle = n.labelFg, e.textAlign = "left", e.fillText(t.text, a + s, o - 2);
}
function du(e, t, n, r, s, i) {
  e.beginPath(), e.moveTo(t + i, n), e.arcTo(t + r, n, t + r, n + s, i), e.arcTo(t + r, n + s, t, n + s, i), e.arcTo(t, n + s, t, n, i), e.arcTo(t, n, t + r, n, i), e.closePath();
}
function hu(e, t, n, r, s = {}, i = {}, a = 6) {
  const o = Yn(s), l = Number.isFinite(i.scale) && i.scale > 0 ? i.scale : 1, c = a / l, u = Ha(e, t, o);
  for (let d = u.length - 1; d >= 0; d--) {
    const { p: h, faded: y } = u[d];
    if (!y && pu(h, n, r, c))
      return h.id;
  }
  return null;
}
function pu(e, t, n, r) {
  const s = (i) => Number(e[i]);
  switch (e.k) {
    case "point":
      return Math.hypot(t - s("x"), n - s("y")) <= r + (Number(e.r) > 0 ? Number(e.r) : 0);
    case "points": {
      const i = _r(e.pts) || [];
      for (let a = 0; a < i.length; a += 2) if (Math.hypot(t - i[a], n - i[a + 1]) <= r) return !0;
      return !1;
    }
    case "line":
      return Wr(t, n, s("x0"), s("y0"), s("x1"), s("y1")) <= r;
    case "polyline": {
      const i = _r(e.pts) || [];
      if (e.closed && i.length >= 6 && gu(t, n, i)) return !0;
      const a = i.length;
      for (let o = 0; o + 3 < a; o += 2) if (Wr(t, n, i[o], i[o + 1], i[o + 2], i[o + 3]) <= r) return !0;
      return !!(e.closed && a >= 4 && Wr(t, n, i[a - 2], i[a - 1], i[0], i[1]) <= r);
    }
    case "rect":
      return t >= s("x") - r && t <= s("x") + s("w") + r && n >= s("y") - r && n <= s("y") + s("h") + r;
    case "rrect": {
      const i = Math.cos(-s("a")), a = Math.sin(-s("a")), o = t - s("cx"), l = n - s("cy"), c = o * i - l * a, u = o * a + l * i;
      return Math.abs(c) <= s("w") / 2 + r && Math.abs(u) <= s("h") / 2 + r;
    }
    case "circle":
      return Math.hypot(t - s("cx"), n - s("cy")) <= s("r") + r;
    case "arc":
      return Math.abs(Math.hypot(t - s("cx"), n - s("cy")) - s("r")) <= r;
    default:
      return !1;
  }
}
function mu(e, t, n) {
  const r = Va(e);
  return { x: (t - (e.offsetX || 0)) / r.s - 0.5, y: (n - (e.offsetY || 0)) / r.s - 0.5 };
}
function rt(e) {
  return !!e && typeof e == "object" && !Array.isArray(e) && !ArrayBuffer.isView(e);
}
function ii(e) {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}
function vu(e) {
  return e < 0 ? 0 : e > 1 ? 1 : e;
}
function _r(e) {
  if (!Array.isArray(e) || e.length % 2) return null;
  for (const t of e) if (!Number.isFinite(t)) return null;
  return e;
}
function bu(e) {
  return Array.isArray(e) ? e.filter(Number.isFinite) : e === "dash" ? [6, 4] : e === "dot" ? [1.5, 3] : null;
}
function Wr(e, t, n, r, s, i) {
  const a = s - n, o = i - r, l = a * a + o * o, c = l > 0 ? Math.max(0, Math.min(1, ((e - n) * a + (t - r) * o) / l)) : 0;
  return Math.hypot(e - (n + c * a), t - (r + c * o));
}
function gu(e, t, n) {
  let r = !1;
  for (let s = 0, i = n.length - 2; s < n.length; i = s, s += 2) {
    const a = n[s], o = n[s + 1], l = n[i], c = n[i + 1];
    o > t != c > t && e < (l - a) * (t - o) / (c - o) + a && (r = !r);
  }
  return r;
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
var Se, xe, dn, qn, $t, yt, Vn, te, Xa, cr, ur, us, fr, Ga, Ya;
class Ua extends HTMLElement {
  // legend: null = auto (collapsed below 520 px wide)
  constructor() {
    super();
    P(this, te);
    P(this, Se, null);
    P(this, xe, {});
    P(this, dn, null);
    P(this, qn, null);
    P(this, $t, null);
    P(this, yt, 0);
    P(this, Vn, null);
    const n = this.attachShadow({ mode: "open" }), r = document.createElement("style");
    r.textContent = xu, this.canvas = document.createElement("canvas"), this.legendEl = document.createElement("div"), this.legendEl.className = "legend", this.legendEl.hidden = !0, this.legendEl.setAttribute("role", "toolbar"), this.legendEl.setAttribute("aria-label", "Overlay"), n.append(r, this.canvas, this.legendEl), this.canvas.addEventListener("click", (s) => D(this, te, Ya).call(this, s));
  }
  connectedCallback() {
    typeof ResizeObserver < "u" && !b(this, $t) && (L(this, $t, new ResizeObserver(() => this.render())), b(this, $t).observe(this)), this.render();
  }
  disconnectedCallback() {
    var n;
    (n = b(this, $t)) == null || n.disconnect(), L(this, $t, null);
  }
  attributeChangedCallback() {
    this.render();
  }
  set overlay(n) {
    L(this, Se, n && Array.isArray(n.groups) ? n : ja(n)), this.render();
  }
  get overlay() {
    return b(this, Se);
  }
  set frame(n) {
    this.overlay = n;
  }
  set target(n) {
    L(this, qn, n == null ? null : String(n)), this.render();
  }
  get target() {
    var n;
    return b(this, qn) ?? this.getAttribute("target") ?? ((n = Dn(b(this, Se))) == null ? void 0 : n.target) ?? null;
  }
  set options(n) {
    L(this, xe, { ...n || {} }), this.render();
  }
  get options() {
    return { ...b(this, xe), layers: { ...b(this, xe).layers || {} }, roles: { ...b(this, xe).roles || {} } };
  }
  setOptions(n = {}) {
    const r = { ...b(this, xe), ...n };
    n.layers && (r.layers = { ...b(this, xe).layers || {}, ...n.layers }), n.roles && (r.roles = { ...b(this, xe).roles || {}, ...n.roles }), L(this, xe, r), this.render();
  }
  set view(n) {
    L(this, dn, n || null), this.render();
  }
  get view() {
    return D(this, te, ur).call(this);
  }
  describe() {
    return ru(b(this, Se), this.target, D(this, te, cr).call(this));
  }
  hitTest(n, r) {
    if (!b(this, Se)) return null;
    const s = this.getBoundingClientRect(), i = D(this, te, ur).call(this), a = mu(i, n - s.left, r - s.top);
    return hu(b(this, Se), this.target, a.x, a.y, D(this, te, cr).call(this), i);
  }
  render() {
    if (b(this, yt)) return;
    const n = () => {
      L(this, yt, 0), D(this, te, fr).call(this), D(this, te, us).call(this);
    };
    typeof requestAnimationFrame == "function" && this.isConnected ? L(this, yt, requestAnimationFrame(n)) : n();
  }
  /** Synchronous paint (tests / screenshots). Returns { drawn, skipped }. */
  paintNow() {
    return b(this, yt) && (cancelAnimationFrame == null || cancelAnimationFrame(b(this, yt)), L(this, yt, 0)), D(this, te, fr).call(this), D(this, te, us).call(this);
  }
}
Se = new WeakMap(), xe = new WeakMap(), dn = new WeakMap(), qn = new WeakMap(), $t = new WeakMap(), yt = new WeakMap(), Vn = new WeakMap(), te = new WeakSet(), Xa = function() {
  const n = { ...Ir };
  if (typeof getComputedStyle != "function" || !this.isConnected) return n;
  const r = getComputedStyle(this);
  for (const [s, i] of Object.entries(yu)) {
    const a = r.getPropertyValue(i).trim();
    a && (n[s] = a);
  }
  return n;
}, cr = function() {
  return Yn({ ...b(this, xe), palette: { ...D(this, te, Xa).call(this), ...b(this, xe).palette || {} } });
}, ur = function() {
  const n = this.clientWidth || 0, r = this.clientHeight || 0;
  if (b(this, dn)) return { width: n, height: r, ...b(this, dn) };
  const s = Dn(b(this, Se), this.target);
  return { scale: s && s.w > 0 && n > 0 ? n / s.w : 1, offsetX: 0, offsetY: 0, width: n, height: r };
}, us = function() {
  var h;
  const n = this.canvas, r = this.clientWidth, s = this.clientHeight, i = typeof devicePixelRatio == "number" && devicePixelRatio > 0 ? devicePixelRatio : 1, a = Math.max(1, Math.round(r * i)), o = Math.max(1, Math.round(s * i));
  n.width !== a && (n.width = a), n.height !== o && (n.height = o);
  const l = (h = n.getContext) == null ? void 0 : h.call(n, "2d");
  if (!l) return { drawn: 0, skipped: 0 };
  if (l.setTransform(1, 0, 0, 1, 0, 0), l.clearRect(0, 0, n.width, n.height), !b(this, Se)) return { drawn: 0, skipped: 0 };
  l.setTransform(i, 0, 0, i, 0, 0);
  const c = D(this, te, cr).call(this), u = D(this, te, ur).call(this);
  if (!this.legendEl.hidden && this.legendEl.getBoundingClientRect) {
    const y = this.getBoundingClientRect(), p = this.legendEl.getBoundingClientRect(), m = [...this.legendEl.children].map((g) => g.getBoundingClientRect());
    p.width > 0 && (u.reserve = m.map((g) => ({ x: g.left - y.left, y: g.top - y.top, w: g.width, h: g.height })));
  }
  const d = su(b(this, Se), this.target, c, u);
  return lu(l, d.ops, c.palette), this.dataset.drawn = String(d.drawn), this.dataset.skipped = String(d.skipped), { drawn: d.drawn, skipped: d.skipped };
}, fr = function() {
  const n = this.legendEl;
  if (n.hidden = !this.hasAttribute("legend") || !b(this, Se), n.hidden) {
    n.replaceChildren();
    return;
  }
  const r = this.describe(), s = b(this, xe), i = (c, u, d, h, y) => {
    const p = document.createElement("button");
    if (p.type = "button", p.className = c, p.setAttribute("aria-pressed", String(!!d)), y) {
      const m = document.createElement("i");
      m.style.background = y, p.append(m);
    }
    return p.append(u), p.addEventListener("click", (m) => {
      m.stopPropagation(), h(), D(this, te, Ga).call(this);
    }), p;
  }, a = b(this, Vn) ?? (this.clientWidth === 0 || this.clientWidth >= 520), o = document.createElement("button");
  if (o.type = "button", o.className = "sum", o.setAttribute("aria-expanded", String(a)), o.title = a ? "Hide overlay options" : "Show overlay options", o.append(`${r.objects.length} obj`), r.status.ng) {
    const c = document.createElement("b");
    c.className = "ng", c.textContent = ` · ${r.status.ng} NG`, o.append(c);
  }
  s.ngOnly && !a && o.append(" · NG only"), o.append(a ? " ◂" : " ▸"), o.addEventListener("click", (c) => {
    c.stopPropagation(), L(this, Vn, !a), D(this, te, fr).call(this);
  });
  const l = [o];
  if (a) {
    for (const u of r.layers)
      l.push(i("vis", `${u.label} ${u.count}`, u.visible, () => this.setOptions({ layers: { [u.id]: !u.visible } })));
    if (r.roles.length > 1)
      for (const u of r.roles)
        l.push(i(
          "vis",
          u.label,
          u.visible,
          () => this.setOptions({ roles: { [u.id]: !u.visible } }),
          u.verdictOnly ? null : u.color
        ));
    const c = s.labels !== "off" && s.labels !== !1;
    l.push(i("vis", "Labels", c, () => this.setOptions({ labels: c ? "off" : "on" }))), l.push(i("mode", "NG only", !!s.ngOnly, () => this.setOptions({ ngOnly: !s.ngOnly })));
  }
  n.replaceChildren(...l);
}, Ga = function() {
  this.dispatchEvent(new CustomEvent("overlay-options", { detail: { options: this.options }, bubbles: !0, composed: !0 }));
}, Ya = function(n) {
  var s;
  if (!this.hasAttribute("interactive")) return;
  const r = this.hitTest(n.clientX, n.clientY);
  this.setOptions({ highlight: r !== null && r === b(this, xe).highlight ? null : r }), this.dispatchEvent(new CustomEvent("overlay-pick", {
    detail: { id: r, seq: (s = b(this, Se)) == null ? void 0 : s.seq, x: n.clientX, y: n.clientY },
    bubbles: !0,
    composed: !0
  }));
}, K(Ua, "observedAttributes", ["target", "legend"]);
typeof customElements < "u" && !customElements.get("xi-overlay-layer") && customElements.define("xi-overlay-layer", Ua);
var wu = /* @__PURE__ */ Z('<span class="ico svelte-1v6o256" aria-hidden="true"> </span>'), _u = /* @__PURE__ */ Z("<button><!> <!></button>");
const ku = {
  hash: "svelte-1v6o256",
  code: ".xi-button.svelte-1v6o256 {display:inline-flex;align-items:center;gap:0.4em;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.35em 0.9em;border:1px solid transparent;border-radius:var(--xi-radius, 3px);background:var(--xi-btn-bg, #3b82f6);color:var(--xi-btn-fg, #fff);cursor:pointer;}.xi-button.svelte-1v6o256:hover {background:var(--xi-btn-hover-bg, #2f6fe0);}.xi-button.svelte-1v6o256:focus-visible {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:2px;}.xi-button.secondary.svelte-1v6o256 {background:var(--xi-btn-secondary-bg, #444);color:var(--xi-btn-secondary-fg, #fff);}.xi-button.secondary.svelte-1v6o256:hover {background:var(--xi-btn-secondary-hover-bg, #4f4f4f);}.xi-button.svelte-1v6o256:disabled {opacity:0.5;cursor:default;}.ico.svelte-1v6o256 {font-size:0.9em;line-height:1;}"
};
function Eu(e, t) {
  ue(t, !0), me(e, ku);
  let n = I(t, "secondary", 7, !1), r = I(t, "disabled", 7, !1), s = I(t, "icon", 7, "");
  const i = { add: "＋", play: "▶", "debug-stop": "■", stop: "■" }, a = /* @__PURE__ */ Rt(() => s() ? i[s()] ?? "" : "");
  var o = {
    get secondary() {
      return n();
    },
    set secondary(y = !1) {
      n(y), O();
    },
    get disabled() {
      return r();
    },
    set disabled(y = !1) {
      r(y), O();
    },
    get icon() {
      return s();
    },
    set icon(y = "") {
      s(y), O();
    }
  }, l = _u();
  let c;
  var u = z(l);
  {
    var d = (y) => {
      var p = wu(), m = z(p, !0);
      F(p), G(() => ie(m, R(a))), Y(y, p);
    };
    dt(u, (y) => {
      R(a) && y(d);
    });
  }
  var h = X(u, 2);
  return Ma(h, t, "default", {}), F(l), G(() => {
    c = Ms(l, 1, "xi-button svelte-1v6o256", null, c, { secondary: n() }), l.disabled = r();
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
  var r = {
    get variant() {
      return n();
    },
    set variant(o = "") {
      n(o), O();
    }
  }, s = Tu();
  let i;
  var a = z(s);
  return Ma(a, t, "default", {}), F(s), G(() => i = Ms(s, 1, "xi-badge svelte-e9efnj", null, i, { counter: n() === "counter" })), Y(e, s), fe(r);
}
customElements.define("xi-badge", ve(Su, { variant: { reflect: !0 } }, ["default"], [], { mode: "open" }));
var Nu = /* @__PURE__ */ Z('<div class="xi-trace svelte-1m1z2sd"><span class="lbl"> </span> <canvas class="svelte-1m1z2sd"></canvas> <span class="val svelte-1m1z2sd"> </span></div>');
const Au = {
  hash: "svelte-1m1z2sd",
  code: ".xi-trace.svelte-1m1z2sd {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}canvas.svelte-1m1z2sd {width:120px;height:28px;display:block;}.val.svelte-1m1z2sd {min-width:3em;text-align:right;font-variant-numeric:tabular-nums;}"
};
function $u(e, t) {
  ue(t, !0), me(e, Au);
  let n = I(t, "key", 7, ""), r = I(t, "label", 7, ""), s = I(t, "max", 7, 60);
  const i = t.$$host;
  let a, o = /* @__PURE__ */ Ge(null), l = /* @__PURE__ */ Ge(xt([]));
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
    w && (Le(o, w.value, !0), typeof w.value == "number" && Number.isFinite(w.value) && (Le(l, [...R(l), w.value].slice(-s()), !0), c()), i.dispatchEvent(new CustomEvent("sample", { detail: { value: w.value }, bubbles: !0, composed: !0 })));
  }
  Mr(() => {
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
      return r();
    },
    set label(v = "") {
      r(v), O();
    },
    get max() {
      return s();
    },
    set max(v = 60) {
      s(v), O();
    }
  }, y = Nu(), p = z(y), m = z(p, !0);
  F(p);
  var g = X(p, 2);
  Is(g, (v) => a = v, () => a);
  var x = X(g, 2), f = z(x, !0);
  return F(x), F(y), G(
    (v) => {
      ie(m, r() || n()), ie(f, v);
    },
    [() => d(R(o))]
  ), Y(e, y), fe(h);
}
customElements.define("xi-trace", ve($u, { key: {}, label: {}, max: { type: "Number" } }, [], [], { mode: "open" }));
function be(e, t) {
  this.b = e, this.o = t || 0, this.dv = new DataView(e.buffer, e.byteOffset, e.byteLength);
}
be.prototype.u8 = function() {
  return this.b[this.o++];
};
be.prototype.u16 = function() {
  const e = this.dv.getUint16(this.o, !1);
  return this.o += 2, e;
};
be.prototype.u32 = function() {
  const e = this.dv.getUint32(this.o, !1);
  return this.o += 4, e;
};
be.prototype.u64 = function() {
  const e = this.dv.getUint32(this.o, !1), t = this.dv.getUint32(this.o + 4, !1);
  return this.o += 8, e * 4294967296 + t;
};
be.prototype.str = function(e) {
  const t = new TextDecoder().decode(this.b.subarray(this.o, this.o + e));
  return this.o += e, t;
};
be.prototype.bin = function(e) {
  const t = this.b.subarray(this.o, this.o + e);
  return this.o += e, t;
};
be.prototype.i8 = function() {
  const e = this.dv.getInt8(this.o);
  return this.o += 1, e;
};
be.prototype.i16 = function() {
  const e = this.dv.getInt16(this.o, !1);
  return this.o += 2, e;
};
be.prototype.i32 = function() {
  const e = this.dv.getInt32(this.o, !1);
  return this.o += 4, e;
};
be.prototype.i64 = function() {
  const e = this.dv.getInt32(this.o, !1), t = this.dv.getUint32(this.o + 4, !1);
  return this.o += 8, e * 4294967296 + t;
};
be.prototype.f32 = function() {
  const e = this.dv.getFloat32(this.o, !1);
  return this.o += 4, e;
};
be.prototype.f64 = function() {
  const e = this.dv.getFloat64(this.o, !1);
  return this.o += 8, e;
};
be.prototype.arr = function(e) {
  const t = new Array(e);
  for (let n = 0; n < e; n++) t[n] = this.read();
  return t;
};
be.prototype.map = function(e) {
  const t = {};
  for (let n = 0; n < e; n++) {
    const r = this.read();
    t[r] = this.read();
  }
  return t;
};
be.prototype.read = function() {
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
  const r = e.subarray(8, 8 + t), s = new be(r, 0).read();
  if (!s || typeof s != "object") throw new Error("blob descriptor is not a map");
  return { t: s.t, desc: s, descBytes: r, payload: e.subarray(n) };
}
function Iu(e) {
  const t = e && e.frame || {}, n = {}, r = [], s = [];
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
      s.push({ key: i, t: c.t, descBytes: c.descBytes, payload: c.payload, desc: c.desc }), c.t === "xi/image" && c.desc && r.push({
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
      c.data instanceof Uint8Array && (u.preview = { w: c.w, h: c.h, c: c.c, enc: c.enc, q: c.q, data: c.data }), r.push(u), s.push({ key: i });
    } else
      n[i] = l;
  }
  return { v: 3, channel: e.channel, seq: e.seq, values: n, images: r, blobs: s, frame: t };
}
function Ka(e) {
  if (!e || e.length < 5 || e[0] !== 88 || e[1] !== 69 || e[2] !== 88 || e[3] !== 49) return null;
  let t;
  try {
    t = new be(e, 4).read();
  } catch (n) {
    return console.warn("XEX1 decode failed", n), null;
  }
  return t && t.v === 3 ? Iu(t) : t;
}
const ai = ["ran", "ok", "ng", "error"], Lu = "<async>", Ru = "<root>", oi = (e, t) => `${e}:${t | 0}`;
function Pu(e) {
  const t = e.files || [], n = (e.scopes || []).map(([m, g], x) => ({ i: x, name: m, parent: g < 0 ? null : g })), r = (m) => {
    const g = [];
    for (let x = m; x != null && x >= 0; x = n[x].parent) g.unshift(n[x]);
    return g;
  };
  for (const m of n)
    m.chain = r(m.i), m.tpl = m.chain.map((g) => g.name).join("/");
  const s = (e.sites || []).map(([m, g, x, f], v) => ({
    i: v,
    f: t[m],
    l: g,
    name: x,
    scope: f < 0 ? null : f,
    key: oi(t[m], g),
    dup: 1
  })), i = /* @__PURE__ */ new Map();
  for (const m of s) {
    const g = `${m.scope}|${m.name}`;
    i.has(g) || i.set(g, []), i.get(g).push(m);
  }
  for (const m of i.values())
    m.sort((g, x) => g.f < x.f ? -1 : g.f > x.f ? 1 : g.l - x.l), m.forEach((g, x) => {
      g.dup = x + 1;
    });
  const a = (m) => m.dup > 1 ? `${m.name}#${m.dup}` : m.name;
  for (const m of s) {
    const g = m.scope == null ? [] : n[m.scope].chain;
    m.tpl = [...g.map((x) => x.name), a(m)].join("/");
  }
  const o = (m, g) => m == null ? "" : n[m].chain.map((x, f) => x.name === Lu ? x.name : `${x.name}[${g[f]}]`).join("/") + "/", l = (e.steps || []).map(([m, g, x, f, v, w], _) => {
    const C = s[m], S = o(C.scope, g);
    return {
      i: _,
      site: m,
      siteKey: C.key,
      f: C.f,
      l: C.l,
      name: C.name,
      tpl: C.tpl,
      chain: g,
      k: x,
      t0: f,
      dt: v,
      s: ai[w] ?? "ran",
      path: S + a(C) + (x > 1 ? `~${x}` : ""),
      prefix: S
    };
  }), c = (e.csites || []).map(([m, g, x, f, v], w) => ({ i: w, f: t[m], l: g, name: x, code: f, unit: v, key: oi(t[m], g) })), u = (e.checks || []).map(([m, g, x, f, v, w], _) => {
    const C = c[m], S = l[g];
    return {
      i: _,
      csite: m,
      siteKey: C.key,
      step: g,
      name: C.name,
      code: C.code,
      unit: C.unit,
      v: x,
      op: f,
      lim: v ?? void 0,
      ok: !!w,
      path: `${S ? S.path : Ru}:${C.name}`
    };
  }), d = (e.vals || []).map(([m, g, x]) => {
    var f;
    return { step: m, path: (f = l[m]) == null ? void 0 : f.path, k: g, v: x };
  }), h = (e.shows || []).map(([m, g, x, f, v]) => {
    var w;
    return { step: m, path: (w = l[m]) == null ? void 0 : w.path, k: g, t: x, w: f, h: v };
  }), y = (e.iters || []).map(([m, g, x, f]) => ({
    scope: m,
    tpl: n[m].tpl,
    chain: g,
    label: x ?? null,
    s: ai[f] ?? "ran",
    prefix: o(m, g)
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
    sites: s,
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
      return t && t.schema === "xi.trace/1" ? Fu(t) : !t || t.v !== 1 || !Array.isArray(t.steps) ? void 0 : t;
    } catch {
      return;
    }
}
function Fu(e) {
  const t = Pu(e), n = [...t.steps].sort((s, i) => s.t0 - i.t0 || s.i - i.i).map((s) => {
    const i = { p: s.path, f: s.f, l: s.l, s: s.s === "ng" || s.s === "error" ? "ng" : "ok" };
    return s.s === "error" && (i.x = 1), i;
  }), r = { v: 1, run: t.run, steps: n };
  return t.crashed && (r.x = 1), t.trunc && (r.trunc = 1), r;
}
function Bu(e) {
  return Du(e && e.trace);
}
const zu = [88, 69, 88, 49];
function Wu(e, t = Ja) {
  let n;
  if (e instanceof Uint8Array) n = e;
  else if (e instanceof ArrayBuffer) n = new Uint8Array(e);
  else if (e && ArrayBuffer.isView(e)) n = new Uint8Array(e.buffer, e.byteOffset, e.byteLength);
  else return;
  if (n.length < 8) return;
  for (let s = 0; s < 4; s++) if (n[s] !== zu[s]) return;
  if (!ju(n.subarray(0, 512), t)) return;
  let r;
  try {
    r = Ka(n);
  } catch {
    return;
  }
  if (!(!r || r.channel !== t))
    return Bu(r.values);
}
function ju(e, t) {
  const n = t.length;
  e: for (let r = 0; r + n <= e.length; r++) {
    for (let s = 0; s < n; s++) if (e[r + s] !== t.charCodeAt(s)) continue e;
    return !0;
  }
  return !1;
}
const Za = (e) => String(e || "").replace(/\\/g, "/").toLowerCase(), Qa = (e) => {
  const t = String(e || "").replace(/\\/g, "/");
  return t.slice(t.lastIndexOf("/") + 1);
}, Hu = (e, t) => `${Za(e)}:${t | 0}`;
function fs(e) {
  return e && e.x === 1 ? e.steps.find((t) => t.x === 1) : void 0;
}
class qu {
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
  _site(t, n, r, s = !1) {
    const i = String(t ?? ""), a = r | 0, o = Hu(n, a);
    let l = this.paths.get(i);
    if (!l) {
      if (!s && !this.learn) return;
      l = { path: i, file: String(n || ""), line: a, fileIdx: this._fileIdx(n), seeded: s, sites: /* @__PURE__ */ new Set([o]) }, this.paths.set(i, l), this.version++;
      return;
    }
    if (!s && l.seeded || l.sites.has(o)) return;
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
    const n = Number(t.run), r = t.x === 1;
    if (r && (!this.crash || n > Number(this.crash.run)) && (this.crash = t, this.crashDismissed = !1), this.shown && n < Number(this.shown.run)) return "old";
    for (const s of t.steps) this._site(s.p, s.f, s.l);
    return this.shown = t, r ? "crash" : "run";
  }
  /** Hide the "last crash" banner until the next crash. */
  dismissCrash() {
    this.crashDismissed = !0;
  }
  /** The step an exception escaped from in the latest crashed run (or undefined). */
  crashStep() {
    return fs(this.crash);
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
    const t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Set(), r = this.shown;
    if (r) for (const s of r.steps) {
      const i = String(s.p ?? "");
      s.s === "ng" ? t.set(i, "ng") : t.has(i) || t.set(i, "ok"), r.x === 1 && s.x === 1 && n.add(i);
    }
    return [...this.paths.values()].sort((s, i) => s.fileIdx - i.fileIdx || s.line - i.line).map((s) => ({
      key: s.path,
      path: s.path,
      name: s.path,
      file: s.file,
      base: Qa(s.file),
      line: s.line,
      sites: s.sites.size,
      status: t.get(s.path) || "none",
      threw: n.has(s.path)
    }));
  }
}
const Vu = "zh-TW";
function Lr(e) {
  return /^zh\b/i.test(String(e || "").trim()) ? "zh-TW" : "en";
}
const Uu = {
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
}, Xu = {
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
}, li = { "zh-TW": Uu, en: Xu }, Gu = (e) => e === "zh-TW" || e === "en" ? e : Lr(e), Yu = (e) => e && typeof e == "object" && typeof e.key == "string";
function Je(e, t, n) {
  const r = Gu(e), s = li[r][t] ?? li[Vu][t];
  return s == null ? t : n ? s.replace(/\{(\w+)\}/g, (i, a) => {
    if (!(a in n)) return i;
    const o = n[a];
    return Yu(o) ? Je(r, o.key, o.args) : String(o ?? "");
  }) : s;
}
const ci = /* @__PURE__ */ new WeakMap(), ds = (e) => {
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
  attributeChangedCallback(t, n, r) {
    t === "lang" && n !== r && (this._builtVersion = -1, this._schedule());
  }
  /** The UI language: the `lang` attribute, else navigator.language (zh-* → zh-TW, else en). */
  get locale() {
    return Lr(this.getAttribute("lang") || globalThis.navigator && globalThis.navigator.language || "en");
  }
  _t(t, n) {
    return Je(this.locale, t, n);
  }
  constructor() {
    super(), this._model = new qu(), this._offs = [], this._client = null, this._owner = "xi-step-map#" + ++Ku + "-" + Ju(), this._subscribedOn = null, this._conn = "none", this._stale = !1, this._note = null, this._builtVersion = -1, this._btns = /* @__PURE__ */ new Map(), this._raf = 0;
    const t = this.attachShadow({ mode: "open" });
    t.innerHTML = `<style>${Zu}</style><div class="wrap">
      <div class="bar"><span class="run"></span><span class="pill"></span><span class="note"></span></div>
      <div class="crash"></div><div class="body"></div></div>`, this._wrap = t.querySelector(".wrap"), this._runEl = t.querySelector(".run"), this._pill = t.querySelector(".pill"), this._noteEl = t.querySelector(".note"), this._crashEl = t.querySelector(".crash"), this._body = t.querySelector(".body"), this._body.addEventListener("click", (n) => {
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
          session: ds(t)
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
      session: ds(t)
    })).catch(() => {
    }));
  }
  // ---- data ----------------------------------------------------------------
  /** A raw binary frame; returns true when it was an xi.steps trace. */
  feedFrame(t) {
    const n = Wu(t, this.channel);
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
    const t = this._model, n = t.shown, r = t.nodes();
    this._builtVersion !== t.version && this._build(r);
    for (const d of r) {
      const h = this._btns.get(d.key);
      if (!h) continue;
      h.className = `node ${d.status}` + (d.threw ? " threw" : ""), h.querySelector(".ic").textContent = Qu[d.status];
      const y = this._t(`hmi.${d.status}`) + (d.threw ? this._t("hmi.threw") : "");
      h.title = `${d.path} — ${y}
${d.file}:${d.line}`, h.setAttribute("aria-label", `${d.path}: ${y}`);
    }
    const s = n ? n.steps.filter((d) => d.s === "ng" && d.x !== 1).length : 0, i = fs(n), a = (d, h) => this._t(d, h);
    this._runEl.textContent = n ? a("hmi.run", { run: n.run, n: n.steps.length }) + (n.x === 1 ? i ? a("hmi.threwIn", { step: i.p }) : a("hmi.threwBefore") : s ? a("hmi.ngCount", { n: s }) : a("hmi.allOk")) : a("hmi.noRun");
    const o = this._stale ? this._conn === "open" ? ["stale", "staleWaiting"] : ["down", "downStale"] : this._conn === "closed" ? ["down", "down"] : this._conn === "open" ? n ? ["live", "live"] : ["waiting", "waiting"] : n ? ["live", "fed"] : ["waiting", this._client ? "connecting" : "noSource"];
    this._pill.className = `pill ${o[0]}`, this._pill.textContent = a(`hmi.pill.${o[1]}`), this._wrap.classList.toggle("stale", this._stale);
    const l = this._note ? a(this._note.key, this._note.args) : "";
    this._noteEl.textContent = l + (n && n.trunc ? (l ? " · " : "") + a("hmi.trunc") : "");
    const c = t.bannerCrash(), u = fs(c);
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
    const r = n.createElement("section"), s = n.createElement("div");
    s.className = "grid";
    for (const i of t) {
      const a = n.createElement("button");
      a.type = "button", a.dataset.key = i.key, a.innerHTML = '<span class="ic"></span><span class="nm"></span><span class="loc"></span>', a.querySelector(".nm").textContent = i.name, a.querySelector(".loc").textContent = `${i.base}:${i.line}`, s.appendChild(a), this._btns.set(i.key, a);
    }
    r.appendChild(s), this._body.appendChild(r);
  }
}
const ui = (e) => String(e).replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
customElements.get("xi-step-map") || customElements.define("xi-step-map", ef);
const tf = 4003, nf = /\d+\.\d+\.\d+/, eo = /single-client-busy|connection-limit/i;
function fi(e, t) {
  const n = e && typeof e.code == "number" ? e.code : null, r = e && e.reason || "";
  return t && t.busy ? { busy: !0, code: n, reason: t.reason || "connection-limit" } : n === tf || eo.test(r) ? { busy: !0, code: n, reason: r || "connection-limit" } : { busy: !1, code: n, reason: r };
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
    const r = Math.max(1, Number(n.attempts) || 1), s = Math.max(0, Number(n.delayMs) || 0), i = n.busy !== !1;
    return (async () => {
      let a;
      for (let o = 1; o <= r; o++)
        try {
          return await this._connectOnce(t);
        } catch (l) {
          if (a = l, !(l && l.beforeOpen && (i || !l.busy)) || o >= r) throw l;
          s > 0 && await new Promise((u) => setTimeout(u, s));
        }
      throw a;
    })();
  }
  // One connection attempt — the original single-shot connect. `connect()` wraps
  // this with the optional retry loop; everything else calls it directly.
  _connectOnce(t = {}) {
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
        const d = u && u.headers && u.headers["x-xi-reason"];
        a = {
          statusCode: u && u.statusCode,
          reason: d,
          busy: u && u.statusCode === 503 && eo.test(d || "")
        };
        try {
          typeof s.terminate == "function" ? s.terminate() : s.close();
        } catch {
        }
      }), s.onmessage = (c) => this._onMessage(c);
      let o = !1;
      const l = (c) => {
        if (o) return;
        o = !0;
        const u = fi(c, a);
        this._emit("close", u);
        const d = new Error(u.busy ? "single-client-busy: the backend has no free connection slot" : "connection failed before open");
        d.busy = u.busy, d.reason = u.reason, d.code = u.code, d.beforeOpen = !0, r(d);
      };
      s.onerror = () => {
        for (const { reject: c } of this._pending.values()) c(new Error("socket error"));
        this._pending.clear(), i || l(null);
      }, s.onclose = (c) => {
        for (const { reject: u } of this._pending.values()) u(new Error("socket closed"));
        if (this._pending.clear(), !i) {
          l(c);
          return;
        }
        this._emit("close", fi(c, a));
      }, s.onopen = async () => {
        i = !0, this._emit("open", { url: this.url });
        try {
          if (t.checkVersion) {
            const c = await this.cmd("version"), u = c && c.version, d = t.checkVersion === !0 ? nf : t.checkVersion;
            if (!(typeof d == "function" ? d(c) : d instanceof RegExp ? d.test(u) : u === d)) {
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
  _onMessage(t) {
    const n = t.data;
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
    r.type === "event" && this._trackSeat(r), this._listeners[r.type] && this._emit(r.type, r);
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
    const r = ++this._id;
    return new Promise((s, i) => {
      this._pending.set(r, { resolve: s, reject: i });
      const a = { type: "cmd", id: r, name: t };
      n !== void 0 && (a.args = n);
      try {
        this.ws.send(JSON.stringify(a));
      } catch (o) {
        this._pending.delete(r), i(o);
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
  prepareInstance(t, n, r) {
    const s = { name: t, def: n };
    return r !== void 0 && (s.folder = r), this.cmd("prepare_instance", s);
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
    const r = this._listeners[t];
    if (!r) throw new Error(`unknown event type: ${t}`);
    return r.add(n), () => r.delete(n);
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
    for (const r of this._listeners[t])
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
  terminate(t = "socket terminated") {
    const n = [...this._pending.values()];
    this._pending.clear();
    const r = this.ws;
    try {
      r && (typeof r.terminate == "function" ? r.terminate() : r.close());
    } catch {
    }
    for (const { reject: s } of n) s(new Error(t));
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
    const n = t && t.data || {}, r = `${this.conn}|${this.role}|${this.controller}`;
    return t && t.name === "hello" && typeof n.conn == "number" ? (this.conn = n.conn, this.role = n.role === "control" ? "control" : "observer", this.controller = typeof n.controller == "number" ? n.controller : this.role === "control" ? n.conn : 0) : t && t.name === "control_changed" && this.conn !== null && typeof n.controller == "number" && (this.controller = n.controller, this.role = n.controller === this.conn ? "control" : "observer"), r !== `${this.conn}|${this.role}|${this.controller}`;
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
function rf(e) {
  return e && typeof e == "object" && !Array.isArray(e) ? { ...e, type: "status" } : { type: "status", value: e };
}
function sf(e) {
  return !!(e && e.type === "exchange" && e.cmd);
}
const di = "__xi_vscode_state__";
function af(e = {}) {
  const { client: t, instance: n, onSend: r } = e, s = e.win || globalThis;
  if (!t || typeof t.exchange != "function")
    throw new Error("createVsCodeApi: opts.client needs an exchange(instance, cmd) method");
  if (!n) throw new Error("createVsCodeApi: opts.instance (the panel's instance id) is required");
  return {
    // The panel's ONLY outbound channel. Non-exchange messages are ignored (the
    // real host bridge only forwards exchange; other verbs are host details).
    postMessage(i) {
      if (sf(i)) {
        if (r)
          try {
            r(i.cmd);
          } catch {
          }
        Promise.resolve().then(() => t.exchange(n, i.cmd)).then((a) => s.postMessage(rf(a), "*")).catch((a) => s.postMessage({ type: "status", error: String(a && a.message || a) }, "*"));
      }
    },
    getState() {
      try {
        const i = s.sessionStorage && s.sessionStorage.getItem(di);
        return i ? JSON.parse(i) : null;
      } catch {
        return null;
      }
    },
    setState(i) {
      try {
        s.sessionStorage && s.sessionStorage.setItem(di, JSON.stringify(i));
      } catch {
      }
      return i;
    }
  };
}
function cd(e = {}) {
  const t = e.win || globalThis, n = af(e), r = t.acquireVsCodeApi;
  return t.acquireVsCodeApi = () => n, {
    api: n,
    uninstall() {
      if (r) t.acquireVsCodeApi = r;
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
}, Ps = /* @__PURE__ */ new Map();
function of(e, t) {
  Ps.set(e, t);
}
function ud(e) {
  Ps.delete(e);
}
function lf(e, t, { label: n, min: r, max: s, step: i }, a) {
  const o = e.createElement(t);
  n && o.setAttribute("label", n);
  for (const [l, c] of [["min", r], ["max", s], ["step", i]])
    c != null && o.setAttribute(l, String(c));
  return o.addEventListener("change", (l) => a(l.detail.value, o)), o;
}
async function fd(e, t) {
  const { client: n, instance: r, widgets: s } = t, i = e.ownerDocument || globalThis.document, a = await n.getInstanceDef(r) || {}, o = a.$schema;
  if (!o) return null;
  const l = {};
  for (const [f, v] of Object.entries(a))
    f !== "$schema" && f !== "$v" && f !== "$rev" && (l[f] = v);
  const c = [], u = [], d = async (f, v) => {
    l[f] = v;
    try {
      await n.setInstanceDef(r, { ...l });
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
      if (f.type === "section") return g(f, v);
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
  }, g = (f, v) => {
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
    const w = f.widget, _ = s && w in s ? s[w] : Ps.get(w);
    if (typeof _ == "function") {
      const T = _(f, { doc: i, client: n, instance: r, state: l, pushDef: d }), E = T && T.el ? T : { el: T };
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
        n.exchangeInstance && n.exchangeInstance(r, { command: f.command });
      }), h(T, f), v.appendChild(T);
      return;
    }
    if (!C && w === "range") {
      const T = i.createElement("xi-range");
      f.label && T.setAttribute("label", f.label);
      for (const [A, M] of [["min", f.min], ["max", f.max], ["step", f.step]])
        M != null && T.setAttribute(A, String(M));
      f.sem && T.setAttribute("data-sem", f.sem), T.addEventListener("change", (A) => {
        const { low: M, high: W } = A.detail || {};
        f.key && M != null && (l[f.key] = M), f.key2 && W != null && (l[f.key2] = W), d(f.key, l[f.key]);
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
      const f = await n.getInstanceDef(r) || {};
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
  const r = cf[t.type] || "xi-number", s = e.createElement(r);
  t.label && s.setAttribute("label", t.label);
  for (const i of ["min", "max", "step"]) t[i] != null && s.setAttribute(i, String(t[i]));
  return s.addEventListener("change", (i) => n(i.detail.value, s)), s;
}
function uf(e, { section: t = "Config", tag: n = "control" } = {}) {
  const r = [];
  for (const [s, i] of Object.entries(e || {})) {
    let a = "number";
    if (typeof i == "boolean") a = "toggle";
    else if (typeof i == "string") a = "text";
    else if (typeof i == "number") a = "number";
    else continue;
    r.push({ type: a, key: s, label: s });
  }
  return r.length ? [{ section: t, tag: n, controls: r }] : [];
}
async function dd(e, t) {
  const { client: n, instance: r, sectionFilter: s } = t, i = e.ownerDocument || globalThis.document, a = await n.getInstanceDef(r) || {}, o = { ...a }, l = t.descriptor && t.descriptor.length ? t.descriptor : uf(a), c = [];
  e.innerHTML = "";
  for (const u of l) {
    if (s && !s(u)) continue;
    const d = i.createElement("section");
    if (d.className = "xi-section", d.dataset.tag = u.tag || "control", u.section) {
      const h = i.createElement("h3");
      h.className = "xi-section-title", h.textContent = u.section, d.appendChild(h);
    }
    for (const h of u.controls || []) {
      const y = to(i, h, async (m) => {
        o[h.key] = m;
        try {
          await n.setInstanceDef(r, { ...o });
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
      const u = await n.getInstanceDef(r) || {};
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
  const { client: n, params: r, section: s = "Parameters", values: i = {} } = t, a = e.ownerDocument || globalThis.document, o = ff(r), l = { ...i };
  for (const d of o) !(d.key in l) && d.default !== void 0 && (l[d.key] = d.default);
  const c = [];
  e.innerHTML = "";
  const u = a.createElement("section");
  if (u.className = "xi-section", u.dataset.tag = "param", s) {
    const d = a.createElement("h3");
    d.className = "xi-section-title", d.textContent = s, u.appendChild(d);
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
class ro extends no {
}
class vf extends ro {
}
class wt extends no {
}
class kn extends wt {
}
class bf extends wt {
}
class bi extends wt {
}
class gi extends wt {
}
class gf extends wt {
}
new TextEncoder();
function yi(e, t) {
  const n = Number(e >> 32n & 0xffffffffn), r = Number(e & 0xffffffffn);
  t.u32(n), t.u32(r);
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
  const r = new wf(e, t, new Set(n)), s = r.readValue(0);
  if (r.off !== r.b.length)
    throw new bf(`${r.b.length - r.off} trailing byte(s) after the top-level value`);
  return s;
}
const xf = new TextDecoder("utf-8", { fatal: !1 });
class wf {
  constructor(t, n, r) {
    this.b = t, this.dv = new DataView(t.buffer, t.byteOffset, t.byteLength), this.off = 0, this.maxDepth = n, this.allowExt = r;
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
    let r = 0n;
    for (let s = 0; s < t; s++) r = r << 8n | BigInt(this.b[n + s]);
    return r;
  }
  _int(t) {
    const n = this._uint(t), r = BigInt(t * 8);
    return n >= 1n << r - 1n ? n - (1n << r) : n;
  }
  // Represent an integer BigInt under the number policy: number if safe, else BigInt.
  _num(t) {
    return t >= BigInt(Number.MIN_SAFE_INTEGER) && t <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(t) : t;
  }
  readValue(t) {
    if (t > this.maxDepth) throw new bi(`nesting exceeded maxDepth=${this.maxDepth}`);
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
    const n = Number(this._int(1)), r = this._need(t);
    if (!this.allowExt.has(n)) throw new gf(`ext type ${n} rejected (not in allowExt)`);
    return new mf(n, this.b.slice(r, r + t));
  }
  _readArray(t, n) {
    if (t > this._remaining())
      throw new kn(`array claims ${t} element(s) but only ${this._remaining()} byte(s) remain`);
    const r = new Array(t);
    for (let s = 0; s < t; s++) r[s] = this.readValue(n + 1);
    return r;
  }
  _readMap(t, n) {
    if (t > Math.floor(this._remaining() / 2))
      throw new kn(`map claims ${t} pair(s) but only ${this._remaining()} byte(s) remain`);
    const r = {};
    for (let s = 0; s < t; s++) {
      const i = this.readValue(n + 1);
      if (typeof i != "string") throw new gi(`canonical map keys must be string, got ${typeof i}`);
      r[i] = this.readValue(n + 1);
    }
    return r;
  }
  // ---- transcode: read one value, re-emit canonically, preserving type ----
  transcodeValue(t, n) {
    if (t > this.maxDepth) throw new bi(`nesting exceeded maxDepth=${this.maxDepth}`);
    const r = this._u8();
    if (r <= 127) {
      nt(BigInt(r), n);
      return;
    }
    if (r >= 224) {
      nt(BigInt(r - 256), n);
      return;
    }
    if (r >= 128 && r <= 143) {
      this._transMap(r & 15, t, n);
      return;
    }
    if (r >= 144 && r <= 159) {
      this._transArray(r & 15, t, n);
      return;
    }
    if (r >= 160 && r <= 191) {
      En(this._strBytes(r & 31), n);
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
        jr(this._readBin(Number(this._uint(1))), n);
        return;
      case 197:
        jr(this._readBin(Number(this._uint(2))), n);
        return;
      case 198:
        jr(this._readBin(Number(this._uint(4))), n);
        return;
      case 202: {
        const s = this._need(4);
        xi(this.dv.getFloat32(s, !1), n);
        return;
      }
      case 203: {
        const s = this._need(8);
        xi(this.dv.getFloat64(s, !1), n);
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
        throw new wt("0xc1 is not a valid msgpack byte");
      default:
        throw new wt(`unsupported msgpack byte 0x${r.toString(16)}`);
    }
    throw new ro("the default canonical writer cannot emit ext types");
  }
  _strBytes(t) {
    const n = this._need(t);
    return this.b.slice(n, n + t);
  }
  _transArray(t, n, r) {
    if (t > this._remaining())
      throw new kn(`array claims ${t} element(s) but only ${this._remaining()} byte(s) remain`);
    r.u8(221), r.u32(t);
    for (let s = 0; s < t; s++) this.transcodeValue(n + 1, r);
  }
  _transMap(t, n, r) {
    if (t > Math.floor(this._remaining() / 2))
      throw new kn(`map claims ${t} pair(s) but only ${this._remaining()} byte(s) remain`);
    r.u8(223), r.u32(t);
    for (let s = 0; s < t; s++) {
      const i = this._u8();
      let a;
      if (i >= 160 && i <= 191) a = this._strBytes(i & 31);
      else if (i === 217) a = this._strBytes(Number(this._uint(1)));
      else if (i === 218) a = this._strBytes(Number(this._uint(2)));
      else if (i === 219) a = this._strBytes(Number(this._uint(4)));
      else throw new gi(`canonical map keys must be string (marker 0x${i.toString(16)})`);
      En(a, r), this.transcodeValue(n + 1, r);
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
function jr(e, t) {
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
function so(e, t, n) {
  const r = _f[t];
  if (!r) throw new Error(`readScalars: unsupported dt "${t}"`);
  const s = Kn(e);
  if (s.byteLength < n * r.size) throw new Error("readScalars: payload shorter than count*elem_size");
  const i = new Float64Array(n);
  for (let a = 0; a < n; a++) i[a] = r.read(s, a * r.size);
  return i;
}
function io(e, t) {
  let n, r;
  if (t && t.length === 2)
    n = t[0], r = t[1];
  else {
    n = 1 / 0, r = -1 / 0;
    for (const a of e)
      a < n && (n = a), a > r && (r = a);
    isFinite(n) || (n = 0, r = 0);
  }
  const s = r - n, i = new Float64Array(e.length);
  for (let a = 0; a < e.length; a++)
    i[a] = s > 0 ? Math.min(1, Math.max(0, (e[a] - n) / s)) : 0;
  return { min: n, max: r, norm: i };
}
function Hr(e, t, n) {
  return e + (t - e) * n;
}
function wi(e, t) {
  const n = Math.min(1, Math.max(0, t)) * (e.length - 1), r = Math.floor(n), s = n - r, i = e[r], a = e[Math.min(e.length - 1, r + 1)];
  return [Math.round(Hr(i[0], a[0], s)), Math.round(Hr(i[1], a[1], s)), Math.round(Hr(i[2], a[2], s))];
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
function Tf(e, t, n, r) {
  const s = Kn(e);
  if (s.byteLength < t * n * r) throw new Error("imageRGBA: payload shorter than w*h*c");
  const i = new Uint8ClampedArray(t * n * 4);
  for (let a = 0; a < t * n; a++) {
    const o = a * r, l = a * 4;
    if (r === 1) {
      const c = s.getUint8(o);
      i[l] = i[l + 1] = i[l + 2] = c, i[l + 3] = 255;
    } else if (r === 2) {
      const c = s.getUint8(o);
      i[l] = i[l + 1] = i[l + 2] = c, i[l + 3] = s.getUint8(o + 1);
    } else
      i[l] = s.getUint8(o), i[l + 1] = s.getUint8(o + 1), i[l + 2] = s.getUint8(o + 2), i[l + 3] = r >= 4 ? s.getUint8(o + 3) : 255;
  }
  return i;
}
function Cf(e, t, n, r, { range: s, colormap: i = "viridis" } = {}) {
  const a = so(e, r, t * n), { norm: o, min: l, max: c } = io(a, s), u = _i[i] || _i.viridis, d = new Uint8ClampedArray(t * n * 4);
  for (let h = 0; h < t * n; h++) {
    const [y, p, m] = u(o[h]), g = h * 4;
    d[g] = y, d[g + 1] = p, d[g + 2] = m, d[g + 3] = 255;
  }
  return { rgba: d, min: l, max: c };
}
function Sf(e, { width: t, height: n, range: r, pad: s = 2 } = {}) {
  const i = e.length, { norm: a } = io(e, r), o = Math.max(1, t - 2 * s), l = Math.max(1, n - 2 * s), c = new Array(i);
  for (let u = 0; u < i; u++) {
    const d = s + (i === 1 ? o / 2 : u / (i - 1) * o), h = s + (1 - a[u]) * l;
    c[u] = [d, h];
  }
  return c;
}
function Nf(e) {
  const t = e.w | 0, n = e.h | 0;
  return e.n ? e.n | 0 : n === 1 ? t : t === 1 ? n : Math.max(t, n);
}
function Af(e, { w: t = 1, h: n = 1, vw: r = t, vh: s = n } = {}) {
  const i = r / t, a = s / n, o = (c, u) => [c * i, u * a], l = [];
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
  const t = e && typeof e == "object" && !Array.isArray(e) ? e : e instanceof Map ? Object.fromEntries(e) : { value: e }, n = (r) => r === null || typeof r != "object" ? String(r) : JSON.stringify(r);
  return Object.entries(t).map(([r, s]) => [r, n(s)]);
}
function Mf(e, t = 16) {
  const n = Kn(e), r = Math.min(t, n.byteLength), s = [];
  for (let i = 0; i < r; i++) s.push(n.getUint8(i).toString(16).padStart(2, "0"));
  return s.join(" ") + (n.byteLength > r ? " …" : "");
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
function tr(e, t, n) {
  const s = (e.ownerDocument || globalThis.document).createElement("canvas");
  return s.width = t, s.height = n, e.innerHTML = "", e.appendChild(s), s;
}
function ki(e, t, n, r) {
  const s = e.getContext && e.getContext("2d");
  if (!s || !s.putImageData) return !1;
  const i = e.ownerDocument || globalThis.document, a = s.createImageData ? s.createImageData(n, r) : new i.defaultView.ImageData(n, r);
  return a.data.set(t), s.putImageData(a, 0, 0), !0;
}
const ao = {
  image(e, { desc: t, payload: n }) {
    const { w: r, h: s, c: i = 1 } = t, a = Tf(n, r, s, i);
    return ki(tr(e, r, s), a, r, s), { kind: "image", w: r, h: s, c: i };
  },
  heatmap(e, { desc: t, payload: n }) {
    const { w: r, h: s, dt: i = "f32" } = t, { rgba: a, min: o, max: l } = Cf(n, r, s, i, { range: t.range, colormap: t.colormap });
    return ki(tr(e, r, s), a, r, s), { kind: "heatmap", w: r, h: s, min: o, max: l, colormap: t.colormap || "viridis" };
  },
  profile(e, { desc: t, payload: n }) {
    const r = Nf(t), s = so(n, t.dt || "f32", r), i = t.width || 240, a = t.height || 80, o = Sf(s, { width: i, height: a, range: t.range }), l = tr(e, i, a), c = l.getContext && l.getContext("2d");
    return c && c.beginPath && (c.strokeStyle = t.color || "#39f", c.beginPath(), o.forEach(([u, d], h) => h ? c.lineTo(u, d) : c.moveTo(u, d)), c.stroke()), { kind: "profile", n: r, points: o };
  },
  overlay(e, { desc: t, refs: n = {} }) {
    const { w: r = 1, h: s = 1 } = t, i = t.width || r, a = t.height || s, o = Af(t.shapes, { w: r, h: s, vw: i, vh: a }), l = tr(e, i, a), c = l.getContext && l.getContext("2d");
    if (c && c.beginPath) {
      const u = t.image && n[t.image];
      u && c.drawImage && c.drawImage(u, 0, 0, i, a);
      for (const d of o)
        c.strokeStyle = d.color, c.fillStyle = d.color, c.beginPath(), d.type === "point" ? (c.arc(d.x, d.y, d.r, 0, Math.PI * 2), c.fill()) : d.type === "box" ? c.strokeRect(d.x, d.y, d.w, d.h) : d.type === "polyline" && (d.points.forEach(([h, y], p) => p ? c.lineTo(h, y) : c.moveTo(h, y)), d.closed && c.closePath(), c.stroke());
    }
    return { kind: "overlay", ops: o };
  },
  table(e, { desc: t, payload: n }) {
    let r = t.value;
    if (n)
      try {
        r = yf(n instanceof Uint8Array ? n : new Uint8Array(Kn(n).buffer));
      } catch {
      }
    const s = $f(r ?? t), i = e.ownerDocument || globalThis.document;
    e.innerHTML = "";
    const a = i.createElement("table");
    a.className = "xi-render-table";
    for (const [o, l] of s) {
      const c = i.createElement("tr"), u = i.createElement("th");
      u.textContent = o;
      const d = i.createElement("td");
      d.textContent = l, c.appendChild(u), c.appendChild(d), a.appendChild(c);
    }
    return e.appendChild(a), { kind: "table", rows: s };
  },
  hex(e, { desc: t, payload: n }) {
    const r = Of(t, n), s = e.ownerDocument || globalThis.document;
    e.innerHTML = "";
    const i = s.createElement("div");
    i.className = "xi-render-hex";
    const a = s.createElement("div");
    a.className = "xi-hex-type", a.textContent = r.type;
    const o = s.createElement("div");
    o.className = "xi-hex-size", o.textContent = `${r.size} bytes`;
    const l = s.createElement("code");
    return l.className = "xi-hex-preview", l.textContent = r.preview, i.appendChild(a), i.appendChild(o), i.appendChild(l), e.appendChild(i), { kind: "hex", ...r };
  }
};
function pd(e, t) {
  const n = If(t.desc || {});
  return ao[n](e, t);
}
async function md(e, t) {
  const { client: n, instance: r, pluginlets: s = [], registry: i, onMissing: a } = t, o = e.ownerDocument || globalThis.document, l = i || await Lf(), c = [];
  for (const u of s) {
    const d = l[u];
    if (typeof d != "function") {
      (a || ((p) => console.warn(`[pluginlet] no UI registered for "${p}"`)))(u);
      continue;
    }
    const h = o.createElement("div");
    h.className = "xi-plet", h.dataset.pluginlet = u, e.appendChild(h);
    const y = await d(h, { client: n, instance: r });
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
  const { frame: n, overlay: r, target: s, options: i, view: a, legend: o, interactive: l } = t;
  if (!n && !r && !t.image && (t.client || t.instance)) return null;
  const u = (e.ownerDocument || globalThis.document).createElement("xi-overlay-layer");
  return o && u.setAttribute("legend", ""), l && u.setAttribute("interactive", ""), s != null && (u.target = s), i && (u.options = i), a && (u.view = a), e.appendChild(u), (r || n) && (u.overlay = r || n), {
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
function bd(e, t, n, r = {}) {
  const s = r.viewportThrottleMs ?? 100, i = document.createElement("canvas");
  i.style.width = "100%", i.style.height = "100%", i.style.display = "block", e.appendChild(i);
  const a = i.getContext("2d");
  let o = 0, l = 0, c = { x: 0, y: 0, w: 0, h: 0 }, u = 0, d = null;
  const h = () => {
    d = null, !(c.w <= 0 || c.h <= 0) && (u = Ei(), n.send(Rf(t, c)));
  }, y = () => {
    if (d !== null) return;
    const S = Math.max(0, s - (Ei() - u));
    d = window.setTimeout(h, S);
  };
  let p = 0;
  const m = (S, k) => {
    const $ = ++p, T = new Blob([S], { type: "image/jpeg" }), E = URL.createObjectURL(T), A = new Image();
    A.onload = () => {
      if (URL.revokeObjectURL(E), $ !== p) return;
      const M = (k == null ? void 0 : k.w) ?? (o || A.naturalWidth), W = (k == null ? void 0 : k.h) ?? (l || A.naturalHeight);
      o !== M || l !== W ? (o = M, l = W, c = (k == null ? void 0 : k.crop) ?? { x: 0, y: 0, w: M, h: W }) : k && d === null && !f && (c = k.crop), i.width = A.naturalWidth, i.height = A.naturalHeight, a.drawImage(A, 0, 0);
    }, A.onerror = () => URL.revokeObjectURL(E), A.src = E;
  }, g = (S, k, $) => {
    if (o === 0) return;
    const T = en(c.w * $, Math.min(16, o), o), E = en(c.h * $, Math.min(16, l), l), A = S / i.clientWidth, M = k / i.clientHeight;
    c = {
      x: en(c.x + (c.w - T) * A, 0, o - T),
      y: en(c.y + (c.h - E) * M, 0, l - E),
      w: T,
      h: E
    }, y();
  }, x = (S) => {
    S.preventDefault(), g(S.offsetX, S.offsetY, S.deltaY > 0 ? 1.1 : 1 / 1.1);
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
  let n = I(t, "roi", 7), r = I(t, "img", 23, () => ({ w: 320, h: 180 }));
  const s = (u, d) => Math.max(0, Math.min(100, 100 * u / d));
  var i = {
    get roi() {
      return n();
    },
    set roi(u) {
      n(u), O();
    },
    get img() {
      return r();
    },
    set img(u = { w: 320, h: 180 }) {
      r(u), O();
    }
  }, a = Pf(), o = z(a), l = z(o), c = z(l);
  return F(l), F(o), F(a), G(
    (u, d, h, y) => {
      Oa(o, `left:${u ?? ""}%; top:${d ?? ""}%;
              width:${h ?? ""}%; height:${y ?? ""}%`), ie(c, `${n().w ?? ""}×${n().h ?? ""}`);
    },
    [
      () => s(n().x, r().w),
      () => s(n().y, r().h),
      () => s(n().w, r().w),
      () => s(n().h, r().h)
    ]
  ), Y(e, a), fe(i);
}
ve(oo, { roi: {}, img: {} }, [], [], { mode: "open" });
var Ff = /* @__PURE__ */ Z('<div class="teach svelte-19tk5a0"><div class="head svelte-19tk5a0"><span class="title svelte-19tk5a0">Teach ROI</span> <span class="key svelte-19tk5a0"> </span></div> <!> <div class="fields svelte-19tk5a0"><xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper></div> <button class="apply svelte-19tk5a0">Apply ROI</button></div>', 2);
const Bf = {
  hash: "svelte-19tk5a0",
  code: ".teach.svelte-19tk5a0 {display:grid;gap:10px;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-19tk5a0 {display:flex;justify-content:space-between;align-items:baseline;}.title.svelte-19tk5a0 {font-weight:600;}.key.svelte-19tk5a0 {font-size:10px;opacity:0.6;font-family:monospace;}.fields.svelte-19tk5a0 {display:grid;grid-template-columns:repeat(2, 1fr);gap:8px;}.apply.svelte-19tk5a0 {padding:8px;border-radius:7px;cursor:pointer;font-weight:600;color:#fff;background:var(--xi-accent, #3b82f6);border:none;}.apply.svelte-19tk5a0:disabled {opacity:0.35;cursor:default;}"
};
function lo(e, t) {
  var T;
  ue(t, !0), me(e, Bf);
  let n = I(t, "values", 7), r = I(t, "pushDef", 7), s = I(t, "node", 7);
  const i = ((T = s()) == null ? void 0 : T.key) || "roi", a = (E) => {
    const [A, M, W, U] = String(E ?? "").split(",").map(Number);
    return { x: A || 0, y: M || 0, w: W || 120, h: U || 80 };
  };
  let o = /* @__PURE__ */ Ge(xt(a(n()[i])));
  Mr(() => {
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
      return r();
    },
    set pushDef(E) {
      r(E), O();
    },
    get node() {
      return s();
    },
    set node(E) {
      s(E), O();
    }
  }, d = Ff(), h = z(d), y = X(z(h), 2), p = z(y);
  F(y), F(h);
  var m = X(h, 2);
  oo(m, {
    get roi() {
      return R(o);
    }
  });
  var g = X(m, 2), x = z(g);
  se(x, "label", "X"), se(x, "min", "0"), se(x, "max", "320"), se(x, "step", "4"), G(() => se(x, "value", R(o).x));
  var f = /* @__PURE__ */ Rt(() => c("x")), v = X(x, 2);
  se(v, "label", "Y"), se(v, "min", "0"), se(v, "max", "180"), se(v, "step", "4"), G(() => se(v, "value", R(o).y));
  var w = /* @__PURE__ */ Rt(() => c("y")), _ = X(v, 2);
  se(_, "label", "W"), se(_, "min", "8"), se(_, "max", "320"), se(_, "step", "4"), G(() => se(_, "value", R(o).w));
  var C = /* @__PURE__ */ Rt(() => c("w")), S = X(_, 2);
  se(S, "label", "H"), se(S, "min", "8"), se(S, "max", "180"), se(S, "step", "4"), G(() => se(S, "value", R(o).h));
  var k = /* @__PURE__ */ Rt(() => c("h"));
  F(g);
  var $ = X(g, 2);
  return F(d), G(
    (E) => {
      ie(p, `def: ${i ?? ""}`), $.disabled = E;
    },
    [() => !l()]
  ), V("change", x, function(...E) {
    var A;
    (A = R(f)) == null || A.apply(this, E);
  }), V("change", v, function(...E) {
    var A;
    (A = R(w)) == null || A.apply(this, E);
  }), V("change", _, function(...E) {
    var A;
    (A = R(C)) == null || A.apply(this, E);
  }), V("change", S, function(...E) {
    var A;
    (A = R(k)) == null || A.apply(this, E);
  }), V("click", $, () => r()(i, `${R(o).x},${R(o).y},${R(o).w},${R(o).h}`)), Y(e, d), fe(u);
}
De(["change", "click"]);
ve(lo, { values: {}, pushDef: {}, node: {} }, [], [], { mode: "open" });
function gd() {
  of("teach_panel", (e, { instance: t, state: n, pushDef: r }) => {
    const s = document.createElement("div"), i = xt({ values: { ...n }, pushDef: r, node: e, instance: t }), a = $s(lo, { target: s, props: i });
    return {
      el: s,
      update: (o) => {
        i.values = { ...o };
      },
      // refresh → runes take it from here
      destroy: () => Na(a)
    };
  });
}
const qr = /* @__PURE__ */ new WeakMap();
let zf = 0;
function Wf(e, t) {
  var o;
  let n = qr.get(e);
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
    n = { cards: l, off: c }, qr.set(e, n);
  }
  n.cards.add(t);
  const r = (l) => e.exchange(t.binding.sink || "expose", {
    command: l,
    channels: [t.binding.channel],
    owner: t.owner,
    session: ds(e)
  }), s = () => r("subscribe").catch(() => {
    n.cards.has(t) && t.message("hmi.pill.noSource");
  }), i = e.onOpen(s), a = e.onClose(() => t.message("hmi.pill.staleWaiting"));
  return ((o = e.ws) == null ? void 0 : o.readyState) === 1 && s(), () => {
    var l;
    i(), a(), n.cards.delete(t), n.cards.size || (n.off(), qr.delete(e)), ((l = e.ws) == null ? void 0 : l.readyState) === 1 && r("unsubscribe").catch(() => {
    });
  };
}
function he(e, t) {
  const n = document.createElement(e);
  return t != null && (n.textContent = t), n;
}
class Ds extends HTMLElement {
  constructor() {
    super(...arguments);
    K(this, "owner", "hmi-" + ++zf);
    // Only channel frames change these cards.
    K(this, "revision", 0);
  }
  connectedCallback() {
    var n, r, s, i, a;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" }), this.locale = Lr(((n = this.config) == null ? void 0 : n.lang) || this.lang || navigator.language);
      const o = he("header", ((r = this.config) == null ? void 0 : r.title) || ((s = this.binding) == null ? void 0 : s.key) || ((i = this.binding) == null ? void 0 : i.channel));
      (a = this.binding) != null && a.instance && o.append(he("small", this.binding.instance)), this.body = he("div"), this.body.className = "body", this.shadowRoot.append(he("style", jf), o, this.body);
    }
    this.start();
  }
  disconnectedCallback() {
    var n;
    (n = this.stop) == null || n.call(this), this.stop = null, this.revision++;
  }
  set client(n) {
    var r;
    this._client !== n && ((r = this.stop) == null || r.call(this), this.stop = null, this._client = n, this.isConnected && this.start());
  }
  get client() {
    return this._client;
  }
  start() {
    var n;
    this.message("hmi.pill.waiting"), this.client && ((n = this.binding) != null && n.channel) && (this.stop = Wf(this.client, this));
  }
  feed() {
  }
  message(n) {
    this.revision++, this.body.replaceChildren(he("span", Je(this.locale, n)));
  }
  show(n) {
    const r = ++this.revision, { $origin: s, run_id: i } = n.values, a = i ?? (this.binding.seqIsRunId ? n.seq : void 0);
    s !== void 0 && s !== "live" && a != null && this.dispatchEvent(new CustomEvent("xi-nonlive", { bubbles: !0, detail: a })), this.render(n, r).catch(() => {
      r === this.revision && this.message("card.error");
    });
  }
}
const jf = `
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
  const { value: t, unit: n, min: r, max: s } = e && typeof e == "object" ? e : { value: e };
  if (!Number.isFinite(t) && typeof t != "string") return null;
  const i = Number.isFinite(r), a = Number.isFinite(s), o = Number.isFinite(t) && (i || a);
  return {
    text: String(t) + (typeof n == "string" && n ? " " + n : ""),
    limits: o ? i && a ? r + " – " + s : i ? "≥ " + r : "≤ " + s : "",
    state: o ? i && t < r || a && t > s ? "NG" : "OK" : ""
  };
}
function uo(e, t) {
  var r;
  const n = (r = e.report) == null ? void 0 : r.data;
  return t ? n && Object.hasOwn(n, t) ? n[t] : e[t] : n;
}
class Hf extends Ds {
  async render({ values: t }) {
    const n = co(uo(t, this.binding.key || "value"));
    if (!n) return this.message("card.empty");
    const r = he("section");
    r.dataset.state = n.state, r.append(he("strong", n.text)), n.state && r.append(he("b", n.state + " · " + n.limits)), this.body.replaceChildren(r);
  }
}
class qf extends Ds {
  async render({ values: t }) {
    const n = uo(t, this.binding.key);
    if (!n || typeof n != "object" || ArrayBuffer.isView(n)) return this.message("card.empty");
    const r = he("table"), s = r.createTHead().insertRow();
    for (const a of ["measure", "value", "limits", "status"]) s.append(he("th", Je(this.locale, "card." + a)));
    const i = r.createTBody();
    for (const [a, o] of Object.entries(n)) {
      const l = co(o);
      if (!l) continue;
      const c = i.insertRow();
      c.append(he("td", (o == null ? void 0 : o.name) ?? a), he("td", l.text), he("td", l.limits || "—"));
      const u = he("td", l.state || "—");
      u.dataset.state = l.state, c.append(u);
    }
    if (!i.rows.length) return this.message("card.empty");
    this.body.replaceChildren(r);
  }
}
function Vf({ w: e, h: t, crop: n, scale: r }, s, i) {
  const a = r > 0 ? r : 1, o = (n == null ? void 0 : n.x) ?? 0, l = (n == null ? void 0 : n.y) ?? 0, c = (n == null ? void 0 : n.w) ?? s / a, u = (n == null ? void 0 : n.h) ?? i / a;
  return { x: o, y: l, cw: c, ch: u, w: e || o + c, h: t || l + u };
}
class fo extends Ds {
  async render(t, n) {
    var v, w;
    const { images: r = [], values: s } = t, i = this.binding.key, a = i ? r.find((_) => _.key === i) : r.find((_) => _.key === (s.$key || "img") && _.preview) || r.find((_) => _.key === "image" && _.preview) || r.find((_) => _.key === "frame") || r.find((_) => _.key === (s.$key || "img")) || r[0], o = ((v = a == null ? void 0 : a.preview) == null ? void 0 : v.data) ?? (a == null ? void 0 : a.jpeg) ?? s[i || "frame"], l = he("canvas");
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
    const { x: u, y: d, cw: h, ch: y, w: p, h: m } = Vf(s, l.width, l.height), g = he("div");
    g.style.cssText = "position:relative;width:100%;height:100%;container-type:size";
    const x = he("div");
    x.style.cssText = `position:absolute;inset:0;margin:auto;aspect-ratio:${p}/${m};width:min(100cqw,${100 * p / m}cqh);overflow:hidden`, l.style.cssText = `position:absolute;left:${100 * u / p}%;top:${100 * d / m}%;width:${100 * h / p}%;height:${100 * y / m}%;object-fit:fill`, x.append(l), g.append(x);
    const f = this.overlayLayer(t, (a == null ? void 0 : a.key) ?? i ?? "frame");
    f && x.append(f), this.body.replaceChildren(g);
  }
  // xi.overlay/1 geometry riding the SAME frame (same seq) for this image entry,
  // drawn by the overlay plet's <xi-overlay-layer> over the full-image box. The
  // element is reused across frames so legend toggles (layers, NG only, labels)
  // persist. config.overlay: false disables; {legend, interactive, options}.
  overlayLayer(t, n) {
    var o;
    const r = (o = this.config) == null ? void 0 : o.overlay;
    if (r === !1) return null;
    const s = ja(t), i = s && Dn(s, n);
    if (!i) return null;
    let a = this.overlayEl;
    return a || (a = this.overlayEl = document.createElement("xi-overlay-layer"), r != null && r.legend && a.setAttribute("legend", ""), r != null && r.interactive && a.setAttribute("interactive", ""), r != null && r.options && (a.options = r.options)), a.target = i.target, a.overlay = s, a;
  }
}
const Uf = `
  :host { display:block; height:100%; box-sizing:border-box; background:var(--xi-bg,#1e1e1e);
          border:1px solid var(--xi-border,#444); border-radius:6px; color:var(--xi-fg,#ddd); overflow:hidden;
          font:13px/1.4 system-ui,sans-serif; }
  .hd { padding:4px 8px; font-size:11px; letter-spacing:.04em; text-transform:uppercase;
        color:var(--xi-muted,#aaa); border-bottom:1px solid var(--xi-border,#444); }
  .body { padding:8px; height:calc(100% - 24px); box-sizing:border-box; }
`;
function Jn(e, t) {
  return e.attachShadow({ mode: "open" }), e.shadowRoot.innerHTML = `<style>${Uf}</style>
    <div class="hd"></div><div class="body"></div>`, e.shadowRoot.querySelector(".hd").textContent = t || "", e.shadowRoot.querySelector(".body");
}
const Xf = (e, t) => e.config && e.config.title || t;
function ho(e) {
  return e == null ? { kind: "none", label: "—", color: "#bbb" } : e <= -99e4 ? { kind: "sys", label: "SYS", color: "#c084fc" } : e > 0 ? { kind: "ok", label: e > 1 ? `OK${e}` : "OK", color: "var(--xi-ok,#3ad17a)" } : e < 0 ? { kind: "ng", label: e < -1 ? `NG${-e}` : "NG", color: "var(--xi-ng,#ff5b5b)" } : { kind: "na", label: "NA", color: "var(--xi-warn,#ffb454)" };
}
class Gf extends HTMLElement {
  connectedCallback() {
    this.body = Jn(this, Xf(this, "Verdict")), this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center", this.big = document.createElement("div"), this.big.style.cssText = "font-weight:800;font-size:clamp(20px,7vw,72px);line-height:1", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa);max-width:96%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", this.body.append(this.big, this.sub);
  }
  feed(t) {
    const n = t.result, r = ho(n ? n.code : null);
    this.big.textContent = r.label, this.big.style.color = r.color, this.sub.textContent = n && n.msg ? n.msg : "";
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
    const r = this.stamps.length, s = r ? Math.max((t - this.stamps[0].time) / 1e3, 1) : this.windowSec, i = r > 1 ? r / s * 60 : 0;
    this.big.textContent = `${i.toFixed(0)} /min`, this.sub.textContent = `${r} in ${this.windowSec}s` + (this.lastCompute != null ? ` · compute ${((o = (a = this.lastCompute).toFixed) == null ? void 0 : o.call(a, 1)) ?? this.lastCompute} ms` : "");
  }
}
class Kf extends po {
  constructor() {
    super(...arguments);
    K(this, "recent", /* @__PURE__ */ new Map());
  }
  retract(n) {
    const r = this.recent.get(n);
    ["ok", "ng", "na"].includes(r) && this[r]--, this.recent.delete(n), this.feed({});
  }
  connectedCallback() {
    var n;
    this.body = Jn(this, ((n = this.config) == null ? void 0 : n.title) || "Yield"), this.ok = 0, this.ng = 0, this.last = -1, this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px", this.big = document.createElement("div"), this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa)", this.body.append(this.big, this.sub);
  }
  feed(n) {
    var a;
    const r = n.result;
    if (this.live(r) && r.run_id !== this.last) {
      this.last = r.run_id;
      const o = ho(r.code);
      this.recent.set(r.run_id, o.kind), this.recent.size > 512 && this.recent.delete(this.recent.keys().next().value), o.kind === "ok" ? this.ok++ : o.kind === "ng" ? this.ng++ : o.kind === "na" && (this.na = (this.na || 0) + 1);
    }
    const s = this.ok + this.ng, i = s ? 100 * this.ok / s : 0;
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
    for (const r of n) {
      const s = r.max_parallel || 1, i = r.running || 0;
      this.peak[r.name] = Math.max(this.peak[r.name] || 0, i);
      let a = this.rows[r.name];
      if (!a) {
        a = document.createElement("div"), a.style.cssText = "display:flex;flex-direction:column;gap:3px";
        const o = document.createElement("div");
        o.style.cssText = "display:flex;justify-content:space-between;font-size:12px";
        const l = document.createElement("span");
        l.style.fontWeight = "600";
        const c = document.createElement("span");
        c.style.color = "var(--xi-muted,#aaa)", o.append(l, c);
        const u = document.createElement("div");
        u.style.cssText = "display:flex;gap:3px;height:18px", a.append(o, u), this.body.appendChild(a), this.rows[r.name] = a = { row: a, name: l, meta: c, bar: u, cells: [] };
      }
      if (a.name.textContent = `${r.name}  ${i}/${s}`, a.name.style.color = i >= s ? "var(--xi-ok,#3ad17a)" : i > 0 ? "#9ad" : "#bbb", a.meta.textContent = `q ${r.queue_now ?? 0} · drop ${r.dropped ?? 0} · peak ${this.peak[r.name]}`, a.cells.length !== s) {
        a.bar.replaceChildren(), a.cells = [];
        for (let o = 0; o < s; o++) {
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
    var r, s, i;
    if (this.map) return;
    const t = ((r = this.config) == null ? void 0 : r.lang) || this.getAttribute("lang") || "", n = Lr(t || globalThis.navigator && navigator.language);
    this.body = Jn(this, ((s = this.config) == null ? void 0 : s.title) || Je(n, "hmi.card")), this.body.style.padding = "0", this.map = document.createElement("xi-step-map"), (i = this.config) != null && i.sink && this.map.setAttribute("sink", this.config.sink), t && this.map.setAttribute("lang", t), this.body.appendChild(this.map), this._client && (this.map.client = this._client);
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
  verdict: Gf,
  throughput: Yf,
  yield: Kf,
  groups: Jf,
  steps: Zf,
  value: Hf,
  image: fo,
  table: qf
};
for (const [e, t] of Object.entries(mo)) customElements.define(`xi-card-${e}`, t);
const Fs = (e) => !!(e && e.card), Zt = (e) => !!(e && (e.dir === "row" || e.dir === "col") && Array.isArray(e.children) && e.children.length >= 1), ht = (e) => !!(e && Array.isArray(e.tabs) && e.tabs.length >= 1 && e.tabs.every((t) => t && t.child)), Zn = () => ({ type: "verdict", bind: {}, config: { title: "(empty)" } });
function Bs(e) {
  const t = e.children.length;
  return (Array.isArray(e.weights) && e.weights.length === t ? e.weights.slice() : Array(t).fill(1)).map((r) => typeof r == "number" && r > 0 ? r : 1);
}
function Qf(e) {
  const t = Bs(e), n = t.reduce((r, s) => r + s, 0) || 1;
  return t.map((r) => r / n);
}
function vo(e, t) {
  return ht(e) ? e.tabs[t].child : e.children[t];
}
function ed(e, t, n) {
  if (ht(e)) {
    const s = e.tabs.slice();
    return s[t] = { ...s[t], child: n }, { ...e, tabs: s };
  }
  const r = e.children.slice();
  return r[t] = n, { ...e, children: r };
}
function kr(e, t, n = []) {
  if (Fs(e)) {
    t(e.card, n);
    return;
  }
  Zt(e) ? e.children.forEach((r, s) => kr(r, t, [...n, s])) : ht(e) && e.tabs.forEach((r, s) => kr(r.child, t, [...n, s]));
}
function yd(e) {
  let t = 0;
  return kr(e, () => t++), t;
}
function td(e, t) {
  let n = e;
  for (const r of t)
    if (Zt(n) || ht(n)) n = vo(n, r);
    else return;
  return n;
}
function Ue(e, t, n) {
  if (t.length === 0) return n(e);
  const [r, ...s] = t;
  return ed(e, r, Ue(vo(e, r), s, n));
}
function xd(e, t, n, r = Zn()) {
  return Ue(e, t, (s) => ({ dir: n === "col" ? "col" : "row", children: [s, { card: r }], weights: [1, 1] }));
}
function wd(e, t, n, r = Zn()) {
  if (n = n === "col" ? "col" : "row", t.length === 0) return { dir: n, children: [e, { card: r }], weights: [1, 1] };
  const s = t.slice(0, -1), i = t[t.length - 1], a = td(e, s);
  return Zt(a) && a.dir === n ? Ue(e, s, (o) => {
    const l = o.children.slice();
    l.splice(i + 1, 0, { card: r });
    const c = Bs(o);
    return c.splice(i + 1, 0, c[i]), { ...o, children: l, weights: c };
  }) : Ue(e, t, (o) => ({ dir: n, children: [o, { card: r }], weights: [1, 1] }));
}
function _d(e, t) {
  if (t.length === 0) return { card: Zn() };
  const n = t.slice(0, -1), r = t[t.length - 1];
  return Ue(e, n, (s) => {
    if (!Zt(s)) return s;
    const i = s.children.filter((o, l) => l !== r), a = Bs(s).filter((o, l) => l !== r);
    return i.length === 1 ? i[0] : { ...s, children: i, weights: a };
  });
}
function kd(e, t, n) {
  return Ue(e, t, () => ({ card: n }));
}
function Ed(e, t, n) {
  return Ue(e, t, (r) => Zt(r) ? { ...r, weights: n.slice() } : r);
}
function Td(e, t) {
  return Ue(e, t, (n) => ({ tabs: [{ name: "Page 1", child: n }, { name: "Page 2", child: { card: Zn() } }], active: 0 }));
}
function Cd(e, t, n, r = { card: Zn() }) {
  return Ue(e, t, (s) => ht(s) ? { ...s, tabs: [...s.tabs, { name: n || `Page ${s.tabs.length + 1}`, child: r }], active: s.tabs.length } : s);
}
function Sd(e, t, n) {
  return Ue(e, t, (r) => {
    if (!ht(r)) return r;
    const s = r.tabs.filter((i, a) => a !== n);
    return s.length === 1 ? s[0].child : { ...r, tabs: s, active: Math.max(0, Math.min(r.active || 0, s.length - 1)) };
  });
}
function Nd(e, t, n, r) {
  return Ue(e, t, (s) => ht(s) ? { ...s, tabs: s.tabs.map((i, a) => a === n ? { ...i, name: r } : i) } : s);
}
function Ad(e, t, n) {
  return Ue(e, t, (r) => ht(r) ? { ...r, active: n } : r);
}
function Ti(e, t = "root") {
  return Fs(e) ? e.card.type || e.card.contribution ? [] : [`${t}: leaf has no card.type`] : Zt(e) ? e.children.flatMap((n, r) => Ti(n, `${t}.${r}`)) : ht(e) ? e.tabs.flatMap((n, r) => Ti(n.child, `${t}.${n.name || r}`)) : [`${t}: node is not a leaf {card}, split {dir,children}, or tabs {tabs}`];
}
function nd(e) {
  var n, r;
  const t = e.filter((s) => s.plugin === "expose");
  return ((n = t.find((s) => s.name === "expose")) == null ? void 0 : n.name) ?? ((r = t[0]) == null ? void 0 : r.name) ?? "expose";
}
function $d(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Map(t.map((i) => {
    var a;
    return [i.name, (a = i.contributes) == null ? void 0 : a.cards];
  })), s = nd(e);
  for (const { name: i, plugin: a } of e) {
    const o = r.get(a);
    if (Array.isArray(o))
      for (const l of o) {
        const c = l == null ? void 0 : l.source;
        if (!["value", "image", "table"].includes(l == null ? void 0 : l.kind) || typeof l.id != "string" || !l.id || typeof l.title != "string" || !(typeof (c == null ? void 0 : c.channel) == "string" && c.channel || typeof (c == null ? void 0 : c.key) == "string" && c.key)) continue;
        const u = typeof c.channel == "string" && c.channel ? c.channel.replaceAll("{instance}", () => i) : i;
        n.set(i + "/" + l.id, {
          type: l.kind,
          config: { title: l.title },
          bind: { ...c, channel: u, instance: i, sink: c.sink || s }
        });
      }
  }
  return n;
}
function Md(e, t) {
  const n = /* @__PURE__ */ new Set();
  kr(e.layout, (s) => n.add(s.contribution));
  const r = Array.isArray(e.contributions) ? e.contributions : t.keys();
  return [...new Set(r)].filter((s) => t.has(s) && !n.has(s)).map((s) => t.get(s));
}
function Od(e, { client: t, dashboard: n, pollStatsMs: r = 200 }) {
  const s = e.ownerDocument || globalThis.document, i = globalThis.requestAnimationFrame || ((f) => setTimeout(f, 16)), a = { run_id: -1, compute_ms: null, status: null, result: null, groups: [] };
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
    const v = mo[f.type], w = s.createElement(v ? `xi-card-${f.type}` : "div");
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
    const w = s.createElement("div");
    w.style.cssText = "display:flex;flex-direction:column;min-width:0;min-height:0;width:100%;height:100%";
    const _ = s.createElement("div");
    _.style.cssText = "display:flex;gap:2px;flex:0 0 auto;align-items:center;padding:2px 2px 0;overflow:auto";
    const C = s.createElement("div");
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
      const A = s.createElement("div");
      A.style.cssText = "padding:4px 11px;cursor:pointer;border-radius:6px 6px 0 0;border:1px solid #333;border-bottom:none;font:12px system-ui,sans-serif", A.textContent = T.name || `Page ${E + 1}`, A.onclick = () => {
        v = E, $(), d();
      }, S.push(A), _.appendChild(A);
      const M = y(T.child);
      M.style.cssText += ";position:absolute;inset:0;min-width:0;min-height:0;border:1px solid #333;border-radius:0 6px 6px 6px;overflow:hidden", M.dataset.disp = M.style.display, k.push(M), C.appendChild(M);
    }), $(), w.append(_, C), w;
  }
  function y(f) {
    if (Fs(f)) return u(f.card);
    if (ht(f)) return h(f);
    if (!Zt(f)) {
      const C = s.createElement("div");
      return C.textContent = "bad layout node", C.style.color = "#f88", C;
    }
    const v = f.dir === "col", w = s.createElement("div");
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
  const g = [
    () => e.removeEventListener("xi-nonlive", m),
    t.onEvent((f) => {
      f.name === "run_finished" && f.data ? (typeof f.data.run_id == "number" && (a.run_id = f.data.run_id), typeof f.data.inspect_compute_us == "number" ? a.compute_ms = f.data.inspect_compute_us / 1e3 : typeof f.data.ms == "number" && (a.compute_ms = f.data.ms), c()) : f.name === "run_result" && f.data ? (a.result = f.data, c()) : f.name === "status" && (a.status = f.data, c());
    })
  ], x = setInterval(() => {
    t.cmd("dispatch_stats").then((f) => {
      f && Array.isArray(f.groups) && (a.groups = f.groups, c());
    }).catch(() => {
    });
  }, r);
  return p(), {
    setDashboard(f) {
      n = f, p();
    },
    state: a,
    destroy() {
      g.forEach((f) => f()), clearInterval(x), e.replaceChildren();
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
  qu as StepModel,
  ls as TOOLS,
  Id as XI_COMPONENTS,
  od as XiClient,
  wd as addSibling,
  Cd as addTab,
  Md as appendedCards,
  yd as countLeaves,
  af as createVsCodeApi,
  Ka as decodeXEX1,
  ru as describeOverlay,
  kr as eachLeaf,
  Zn as emptyCard,
  nd as exposeSink,
  td as getNode,
  Cf as heatmapRGBA,
  hu as hitTestOverlay,
  Tf as imageRGBA,
  uf as inferDescriptor,
  cd as installVsCodeShim,
  Fs as isLeaf,
  Zt as isSplit,
  ht as isTabs,
  Lr as langOf,
  ni as makeTool,
  Od as mountDashboard,
  bd as mountLiveView,
  vd as mountOverlayLayer,
  dd as mountPanel,
  hd as mountParamPanel,
  md as mountPluginlets,
  fd as mountSchema,
  io as normalize,
  su as overlayDrawOps,
  ja as overlayFromFrame,
  Af as overlayOps,
  ff as paramsToControls,
  Bu as parseStepTrace,
  If as pickRenderer,
  Sf as profilePoints,
  $d as projectCards,
  so as readScalars,
  ad as registerDrawHook,
  gd as registerTeachPanelDemo,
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
  Wu as traceFromFrame,
  ud as unregisterWidget,
  Ti as validate,
  Qf as weightsOf,
  Td as wrapInTabs,
  Je as xiT
};
