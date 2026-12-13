var wo = Object.defineProperty;
var Vr = (e) => {
  throw TypeError(e);
};
var _o = (e, t, n) => t in e ? wo(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var K = (e, t, n) => _o(e, typeof t != "symbol" ? t + "" : t, n), Fs = (e, t, n) => t.has(e) || Vr("Cannot " + n);
var p = (e, t, n) => (Fs(e, t, "read from private field"), n ? n.call(e) : t.get(e)), P = (e, t, n) => t.has(e) ? Vr("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), I = (e, t, n, s) => (Fs(e, t, "write to private field"), s ? s.call(e, n) : t.set(e, n), n), D = (e, t, n) => (Fs(e, t, "access private method"), n);
var Ai;
typeof window < "u" && ((Ai = window.__svelte ?? (window.__svelte = {})).v ?? (Ai.v = /* @__PURE__ */ new Set())).add("5");
const ko = 1, Eo = 2, Oi = 4, To = 8, Co = 16, So = 1, No = 4, Ao = 8, $o = 16, Mo = 1, Oo = 2, Li = "[", vr = "[!", Ur = "[?", gr = "]", vn = {}, oe = Symbol("uninitialized"), Lo = "http://www.w3.org/1999/xhtml", Ii = !1;
var br = Array.isArray, Io = Array.prototype.indexOf, ms = Array.prototype.includes, $s = Array.from, vs = Object.keys, gs = Object.defineProperty, Xt = Object.getOwnPropertyDescriptor, Ro = Object.getOwnPropertyDescriptors, Po = Object.prototype, Do = Array.prototype, Ri = Object.getPrototypeOf, Xr = Object.isExtensible;
const Fo = () => {
};
function Bo(e) {
  for (var t = 0; t < e.length; t++)
    e[t]();
}
function Pi() {
  var e, t, n = new Promise((s, r) => {
    e = s, t = r;
  });
  return { promise: n, resolve: e, reject: t };
}
const me = 2, gn = 4, Ms = 8, Di = 1 << 24, Qe = 16, nt = 32, Et = 64, qs = 128, Ue = 512, le = 1024, ue = 2048, ut = 4096, ke = 8192, De = 16384, Qt = 32768, Ys = 1 << 25, bn = 65536, bs = 1 << 17, zo = 1 << 18, en = 1 << 19, Wo = 1 << 20, ot = 1 << 25, Jt = 65536, ys = 1 << 21, on = 1 << 22, It = 1 << 23, Gt = Symbol("$state"), Fi = Symbol("legacy props"), Ho = Symbol(""), is = Symbol("attributes"), Ks = Symbol("class"), Js = Symbol("style"), An = Symbol("text"), Bi = Symbol("form reset"), Os = new class extends Error {
  constructor() {
    super(...arguments);
    K(this, "name", "StaleReactionError");
    K(this, "message", "The reaction that called `getAbortSignal()` was re-run or destroyed");
  }
}();
var $i;
const zi = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!(($i = globalThis.document) != null && $i.contentType) && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
), yr = 3, Yn = 8;
function jo() {
  throw new Error("https://svelte.dev/e/async_derived_orphan");
}
function Vo(e, t, n) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function Uo(e) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function Xo() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function Go(e) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function qo() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function Yo() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function Ko(e) {
  throw new Error("https://svelte.dev/e/props_invalid_value");
}
function Jo() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function Zo() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function Qo() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function el() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
function tl() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function Ls(e) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function nl() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function sl() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let U = !1;
function et(e) {
  U = e;
}
let Q;
function Fe(e) {
  if (e === null)
    throw Ls(), vn;
  return Q = e;
}
function Kn() {
  return Fe(/* @__PURE__ */ St(Q));
}
function B(e) {
  if (U) {
    if (/* @__PURE__ */ St(Q) !== null)
      throw Ls(), vn;
    Q = e;
  }
}
function rl(e = 1) {
  if (U) {
    for (var t = e, n = Q; t--; )
      n = /** @type {TemplateNode} */
      /* @__PURE__ */ St(n);
    Q = n;
  }
}
function xs(e = !0) {
  for (var t = 0, n = Q; ; ) {
    if (n.nodeType === Yn) {
      var s = (
        /** @type {Comment} */
        n.data
      );
      if (s === gr) {
        if (t === 0) return n;
        t -= 1;
      } else (s === Li || s === vr || // "[1", "[2", etc. for if blocks
      s[0] === "[" && !isNaN(Number(s.slice(1)))) && (t += 1);
    }
    var r = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ St(n)
    );
    e && n.remove(), n = r;
  }
}
function Wi(e) {
  if (!e || e.nodeType !== Yn)
    throw Ls(), vn;
  return (
    /** @type {Comment} */
    e.data
  );
}
function Hi(e) {
  return e === this.v;
}
function il(e, t) {
  return e != e ? t == t : e !== t || e !== null && typeof e == "object" || typeof e == "function";
}
function ji(e) {
  return !il(e, this.v);
}
let al = !1, Ee = null;
function yn(e) {
  Ee = e;
}
function fe(e, t = !1, n) {
  Ee = {
    p: Ee,
    i: !1,
    c: null,
    e: null,
    s: e,
    x: null,
    r: (
      /** @type {Effect} */
      H
    ),
    l: null
  };
}
function de(e) {
  var t = (
    /** @type {ComponentContext} */
    Ee
  ), n = t.e;
  if (n !== null) {
    t.e = null;
    for (var s of n)
      va(s);
  }
  return e !== void 0 && (t.x = e), t.i = !0, Ee = t.p, e ?? /** @type {T} */
  {};
}
function Vi() {
  return !0;
}
let Pt = [];
function Ui() {
  var e = Pt;
  Pt = [], Bo(e);
}
function kt(e) {
  if (Pt.length === 0 && !Pn) {
    var t = Pt;
    queueMicrotask(() => {
      t === Pt && Ui();
    });
  }
  Pt.push(e);
}
function ol() {
  for (; Pt.length > 0; )
    Ui();
}
function Xi(e) {
  var t = H;
  if (t === null)
    return j.f |= It, e;
  if ((t.f & Qt) === 0 && (t.f & gn) === 0)
    throw e;
  Lt(e, t);
}
function Lt(e, t) {
  if (!(t !== null && (t.f & De) !== 0)) {
    for (; t !== null; ) {
      if ((t.f & qs) !== 0) {
        if ((t.f & Qt) === 0)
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
const ll = -7169;
function re(e, t) {
  e.f = e.f & ll | t;
}
function xr(e) {
  (e.f & Ue) !== 0 || e.deps === null ? re(e, le) : re(e, ut);
}
function Gi(e) {
  if (e !== null)
    for (const t of e)
      (t.f & me) === 0 || (t.f & Jt) === 0 || (t.f ^= Jt, Gi(
        /** @type {Derived} */
        t.deps
      ));
}
function qi(e, t, n) {
  (e.f & ue) !== 0 ? t.add(e) : (e.f & ut) !== 0 && n.add(e), Gi(e.deps), re(e, le);
}
let ns = !1;
function cl(e) {
  var t = ns;
  try {
    return ns = !1, [e(), ns];
  } finally {
    ns = t;
  }
}
function ul(e) {
  let t = 0, n = Zt(0), s;
  return () => {
    Cr() && (R(n), Nr(() => (t === 0 && (s = Or(() => e(() => Dn(n)))), t += 1, () => {
      kt(() => {
        t -= 1, t === 0 && (s == null || s(), s = void 0, Dn(n));
      });
    })));
  };
}
var fl = bn | en;
function dl(e, t, n, s) {
  new hl(e, t, n, s);
}
var Le, Wn, We, zt, Se, He, xe, Ie, mt, Wt, At, ln, Hn, jn, vt, Ss, ee, Yi, Ki, Ji, Zs, as, os, Qs, er;
class hl {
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
    P(this, Le);
    /** @type {TemplateNode | null} */
    P(this, Wn, U ? Q : null);
    /** @type {BoundaryProps} */
    P(this, We);
    /** @type {((anchor: Node) => void)} */
    P(this, zt);
    /** @type {Effect} */
    P(this, Se);
    /** @type {Effect | null} */
    P(this, He, null);
    /** @type {Effect | null} */
    P(this, xe, null);
    /** @type {Effect | null} */
    P(this, Ie, null);
    /** @type {DocumentFragment | null} */
    P(this, mt, null);
    P(this, Wt, 0);
    P(this, At, 0);
    P(this, ln, !1);
    /** @type {Set<Effect>} */
    P(this, Hn, /* @__PURE__ */ new Set());
    /** @type {Set<Effect>} */
    P(this, jn, /* @__PURE__ */ new Set());
    /**
     * A source containing the number of pending async deriveds/expressions.
     * Only created if `$effect.pending()` is used inside the boundary,
     * otherwise updating the source results in needless `Batch.ensure()`
     * calls followed by no-op flushes
     * @type {Source<number> | null}
     */
    P(this, vt, null);
    P(this, Ss, ul(() => (I(this, vt, Zt(p(this, Wt))), () => {
      I(this, vt, null);
    })));
    var i;
    I(this, Le, t), I(this, We, n), I(this, zt, (a) => {
      var o = (
        /** @type {Effect} */
        H
      );
      o.b = this, o.f |= qs, s(a);
    }), this.parent = /** @type {Effect} */
    H.b, this.transform_error = r ?? ((i = this.parent) == null ? void 0 : i.transform_error) ?? ((a) => a), I(this, Se, Ar(() => {
      if (U) {
        const a = (
          /** @type {Comment} */
          p(this, Wn)
        );
        Kn();
        const o = a.data === vr;
        if (a.data.startsWith(Ur)) {
          const c = JSON.parse(a.data.slice(Ur.length));
          D(this, ee, Ki).call(this, c);
        } else o ? D(this, ee, Ji).call(this) : D(this, ee, Yi).call(this);
      } else
        D(this, ee, Zs).call(this);
    }, fl)), U && I(this, Le, Q);
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(t) {
    qi(t, p(this, Hn), p(this, jn));
  }
  /**
   * Returns `false` if the effect exists inside a boundary whose pending snippet is shown
   * @returns {boolean}
   */
  is_rendered() {
    return !this.is_pending && (!this.parent || this.parent.is_rendered());
  }
  has_pending_snippet() {
    return !!p(this, We).pending;
  }
  /**
   * Update the source that powers `$effect.pending()` inside this boundary,
   * and controls when the current `pending` snippet (if any) is removed.
   * Do not call from inside the class
   * @param {1 | -1} d
   * @param {Batch} batch
   */
  update_pending_count(t, n) {
    D(this, ee, Qs).call(this, t, n), I(this, Wt, p(this, Wt) + t), !(!p(this, vt) || p(this, ln)) && (I(this, ln, !0), kt(() => {
      I(this, ln, !1), p(this, vt) && xn(p(this, vt), p(this, Wt));
    }));
  }
  get_effect_pending() {
    return p(this, Ss).call(this), R(
      /** @type {Source<number>} */
      p(this, vt)
    );
  }
  /** @param {unknown} error */
  error(t) {
    if (!p(this, We).onerror && !p(this, We).failed)
      throw t;
    z != null && z.is_fork ? (p(this, He) && z.skip_effect(p(this, He)), p(this, xe) && z.skip_effect(p(this, xe)), p(this, Ie) && z.skip_effect(p(this, Ie)), z.oncommit(() => {
      D(this, ee, er).call(this, t);
    })) : D(this, ee, er).call(this, t);
  }
}
Le = new WeakMap(), Wn = new WeakMap(), We = new WeakMap(), zt = new WeakMap(), Se = new WeakMap(), He = new WeakMap(), xe = new WeakMap(), Ie = new WeakMap(), mt = new WeakMap(), Wt = new WeakMap(), At = new WeakMap(), ln = new WeakMap(), Hn = new WeakMap(), jn = new WeakMap(), vt = new WeakMap(), Ss = new WeakMap(), ee = new WeakSet(), Yi = function() {
  try {
    I(this, He, Ve(() => p(this, zt).call(this, p(this, Le))));
  } catch (t) {
    this.error(t);
  }
}, /**
 * @param {unknown} error The deserialized error from the server's hydration comment
 */
Ki = function(t) {
  const n = p(this, We).failed;
  n && I(this, Ie, Ve(() => {
    n(
      p(this, Le),
      () => t,
      () => () => {
      }
    );
  }));
}, Ji = function() {
  const t = p(this, We).pending;
  t && (this.is_pending = !0, I(this, xe, Ve(() => t(p(this, Le)))), kt(() => {
    var n = I(this, mt, document.createDocumentFragment()), s = lt();
    n.append(s), I(this, He, D(this, ee, os).call(this, () => Ve(() => p(this, zt).call(this, s)))), p(this, At) === 0 && (p(this, Le).before(n), I(this, mt, null), Yt(
      /** @type {Effect} */
      p(this, xe),
      () => {
        I(this, xe, null);
      }
    ), D(this, ee, as).call(
      this,
      /** @type {Batch} */
      z
    ));
  }));
}, Zs = function() {
  try {
    if (this.is_pending = this.has_pending_snippet(), I(this, At, 0), I(this, Wt, 0), I(this, He, Ve(() => {
      p(this, zt).call(this, p(this, Le));
    })), p(this, At) > 0) {
      var t = I(this, mt, document.createDocumentFragment());
      Mr(p(this, He), t);
      const n = (
        /** @type {(anchor: Node) => void} */
        p(this, We).pending
      );
      I(this, xe, Ve(() => n(p(this, Le))));
    } else
      D(this, ee, as).call(
        this,
        /** @type {Batch} */
        z
      );
  } catch (n) {
    this.error(n);
  }
}, /**
 * @param {Batch} batch
 */
as = function(t) {
  this.is_pending = !1, t.transfer_effects(p(this, Hn), p(this, jn));
}, /**
 * @template T
 * @param {() => T} fn
 */
os = function(t) {
  var n = H, s = j, r = Ee;
  Xe(p(this, Se)), Me(p(this, Se)), yn(p(this, Se).ctx);
  try {
    return Rt.ensure(), t();
  } catch (i) {
    return Xi(i), null;
  } finally {
    Xe(n), Me(s), yn(r);
  }
}, /**
 * Updates the pending count associated with the currently visible pending snippet,
 * if any, such that we can replace the snippet with content once work is done
 * @param {1 | -1} d
 * @param {Batch} batch
 */
Qs = function(t, n) {
  var s;
  if (!this.has_pending_snippet()) {
    this.parent && D(s = this.parent, ee, Qs).call(s, t, n);
    return;
  }
  I(this, At, p(this, At) + t), p(this, At) === 0 && (D(this, ee, as).call(this, n), p(this, xe) && Yt(p(this, xe), () => {
    I(this, xe, null);
  }), p(this, mt) && (p(this, Le).before(p(this, mt)), I(this, mt, null)));
}, /**
 * @param {unknown} error
 */
er = function(t) {
  p(this, He) && (Te(p(this, He)), I(this, He, null)), p(this, xe) && (Te(p(this, xe)), I(this, xe, null)), p(this, Ie) && (Te(p(this, Ie)), I(this, Ie, null)), U && (Fe(
    /** @type {TemplateNode} */
    p(this, Wn)
  ), rl(), Fe(xs()));
  var n = p(this, We).onerror;
  let s = p(this, We).failed;
  var r = !1, i = !1;
  const a = () => {
    if (r) {
      sl();
      return;
    }
    r = !0, i && el(), p(this, Ie) !== null && Yt(p(this, Ie), () => {
      I(this, Ie, null);
    }), D(this, ee, os).call(this, () => {
      D(this, ee, Zs).call(this);
    });
  }, o = (l) => {
    try {
      i = !0, n == null || n(l, a), i = !1;
    } catch (c) {
      Lt(c, p(this, Se) && p(this, Se).parent);
    }
    s && I(this, Ie, D(this, ee, os).call(this, () => {
      try {
        return Ve(() => {
          var c = (
            /** @type {Effect} */
            H
          );
          c.b = this, c.f |= qs, s(
            p(this, Le),
            () => l,
            () => a
          );
        });
      } catch (c) {
        return Lt(
          c,
          /** @type {Effect} */
          p(this, Se).parent
        ), null;
      }
    }));
  };
  kt(() => {
    var l;
    try {
      l = this.transform_error(t);
    } catch (c) {
      Lt(c, p(this, Se) && p(this, Se).parent);
      return;
    }
    l !== null && typeof l == "object" && typeof /** @type {any} */
    l.then == "function" ? l.then(
      o,
      /** @param {unknown} e */
      (c) => Lt(c, p(this, Se) && p(this, Se).parent)
    ) : o(l);
  });
};
function pl(e, t, n, s) {
  const r = Fn;
  var i = e.filter((x) => !x.settled), a = t.map(r);
  if (n.length === 0 && i.length === 0) {
    s(a);
    return;
  }
  var o = (
    /** @type {Effect} */
    H
  ), l = ml(), c = i.length === 1 ? i[0].promise : i.length > 1 ? Promise.all(i.map((x) => x.promise)) : null;
  function u(x) {
    if ((o.f & De) === 0) {
      l();
      try {
        s([...a, ...x]);
      } catch (v) {
        Lt(v, o);
      }
      ws();
    }
  }
  var f = Zi();
  if (n.length === 0) {
    c.then(() => u([])).finally(f);
    return;
  }
  function d() {
    Promise.all(n.map((x) => /* @__PURE__ */ vl(x))).then(u).catch((x) => Lt(x, o)).finally(f);
  }
  c ? c.then(() => {
    l(), d(), ws();
  }) : d();
}
function ml() {
  var e = (
    /** @type {Effect} */
    H
  ), t = j, n = Ee, s = (
    /** @type {Batch} */
    z
  );
  return function(i = !0) {
    Xe(e), Me(t), yn(n), i && (e.f & De) === 0 && (s == null || s.activate(), s == null || s.apply());
  };
}
function ws(e = !0) {
  Xe(null), Me(null), yn(null), e && (z == null || z.deactivate());
}
function Zi() {
  var e = (
    /** @type {Effect} */
    H
  ), t = e.b, n = (
    /** @type {Batch} */
    z
  ), s = !!(t != null && t.is_rendered());
  return t == null || t.update_pending_count(1, n), n.increment(s, e), () => {
    t == null || t.update_pending_count(-1, n), n.decrement(s, e);
  };
}
// @__NO_SIDE_EFFECTS__
function Fn(e) {
  var t = me | ue;
  return H !== null && (H.f |= en), {
    ctx: Ee,
    deps: null,
    effects: null,
    equals: Hi,
    f: t,
    fn: e,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      oe
    ),
    wv: 0,
    parent: H,
    ac: null
  };
}
const $n = Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function vl(e, t, n) {
  let s = (
    /** @type {Effect | null} */
    H
  );
  s === null && jo();
  var r = (
    /** @type {Promise<V>} */
    /** @type {unknown} */
    void 0
  ), i = Zt(
    /** @type {V} */
    oe
  ), a = !j, o = /* @__PURE__ */ new Set();
  return Al(() => {
    var x, v;
    var l = (
      /** @type {Effect} */
      H
    ), c = Pi();
    r = c.promise;
    try {
      Promise.resolve(e()).then(c.resolve, (b) => {
        b !== Os && c.reject(b);
      }).finally(ws);
    } catch (b) {
      c.reject(b), ws();
    }
    var u = (
      /** @type {Batch} */
      z
    );
    if (a) {
      if ((l.f & Qt) !== 0)
        var f = Zi();
      if (
        // boundary can be null if the async derived is inside an $effect.root not connected to the component render tree
        (x = s.b) != null && x.is_rendered()
      )
        (v = u.async_deriveds.get(l)) == null || v.reject($n);
      else
        for (const b of o.values())
          b.reject($n);
      o.add(c), u.async_deriveds.set(l, c);
    }
    const d = (b, m = void 0) => {
      f == null || f(), o.delete(c), m !== $n && (u.activate(), m ? (i.f |= It, xn(i, m)) : ((i.f & It) !== 0 && (i.f ^= It), xn(i, b)), u.deactivate());
    };
    c.promise.then(d, (b) => d(null, b || "unknown"));
  }), Sr(() => {
    for (const l of o)
      l.reject($n);
  }), new Promise((l) => {
    function c(u) {
      function f() {
        u === r ? l(i) : c(r);
      }
      u.then(f, f);
    }
    c(r);
  });
}
// @__NO_SIDE_EFFECTS__
function Dt(e) {
  const t = /* @__PURE__ */ Fn(e);
  return _a(t), t;
}
// @__NO_SIDE_EFFECTS__
function Qi(e) {
  const t = /* @__PURE__ */ Fn(e);
  return t.equals = ji, t;
}
function gl(e) {
  var t = e.effects;
  if (t !== null) {
    e.effects = null;
    for (var n = 0; n < t.length; n += 1)
      Te(
        /** @type {Effect} */
        t[n]
      );
  }
}
function wr(e) {
  var t, n = H, s = e.parent;
  if (!Tt && s !== null && e.v !== oe && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (s.f & (De | ke)) !== 0)
    return tl(), e.v;
  Xe(s);
  try {
    e.f &= ~Jt, gl(e), t = Ca(e);
  } finally {
    Xe(n);
  }
  return t;
}
function ea(e) {
  var t = wr(e);
  if (!e.equals(t) && (e.wv = Ea(), (!(z != null && z.is_fork) || e.deps === null) && (z !== null ? (z.capture(e, t, !0), Rn == null || Rn.capture(e, t, !0)) : e.v = t, e.deps === null))) {
    re(e, le);
    return;
  }
  Tt || (pe !== null ? (Cr() || z != null && z.is_fork) && pe.set(e, t) : xr(e));
}
function bl(e) {
  var t, n;
  if (e.effects !== null)
    for (const s of e.effects)
      (s.teardown || s.ac) && ((t = s.teardown) == null || t.call(s), (n = s.ac) == null || n.abort(Os), s.fn !== null && (s.teardown = Fo), s.ac = null, Bn(s, 0), $r(s));
}
function ta(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      t.teardown && t.fn !== null && _n(t);
}
let Bs = null, nn = null, z = null, Rn = null, pe = null, tr = null, Pn = !1, zs = !1, an = null, ls = null;
var Gr = 0;
let yl = 1;
var cn, $t, Ht, un, fn, dn, gt, hn, Ne, Vn, bt, Ke, it, pn, jt, J, nr, Mn, sr, na, sa, rn, xl, On;
const Ns = class Ns {
  constructor() {
    P(this, J);
    K(this, "id", yl++);
    /** True as soon as `#process` was called */
    P(this, cn, !1);
    K(this, "linked", !0);
    /** @type {Batch | null} */
    P(this, $t, null);
    /** @type {Batch | null} */
    P(this, Ht, null);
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
    P(this, un, /* @__PURE__ */ new Set());
    /**
     * If a fork is discarded, we need to destroy any effects that are no longer needed
     * @type {Set<(batch: Batch) => void>}
     */
    P(this, fn, /* @__PURE__ */ new Set());
    /**
     * The number of async effects that are currently in flight
     */
    P(this, dn, 0);
    /**
     * Async effects that are currently in flight, _not_ inside a pending boundary
     * @type {Map<Effect, number>}
     */
    P(this, gt, /* @__PURE__ */ new Map());
    /**
     * A deferred that resolves when the batch is committed, used with `settled()`
     * TODO replace with Promise.withResolvers once supported widely enough
     * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
     */
    P(this, hn, null);
    /**
     * The root effects that need to be flushed
     * @type {Effect[]}
     */
    P(this, Ne, []);
    /**
     * Effects created while this batch was active.
     * @type {Effect[]}
     */
    P(this, Vn, []);
    /**
     * Deferred effects (which run after async work has completed) that are DIRTY
     * @type {Set<Effect>}
     */
    P(this, bt, /* @__PURE__ */ new Set());
    /**
     * Deferred effects that are MAYBE_DIRTY
     * @type {Set<Effect>}
     */
    P(this, Ke, /* @__PURE__ */ new Set());
    /**
     * A map of branches that still exist, but will be destroyed when this batch
     * is committed — we skip over these during `process`.
     * The value contains child effects that were dirty/maybe_dirty before being reset,
     * so they can be rescheduled if the branch survives.
     * @type {Map<Effect, { d: Effect[], m: Effect[] }>}
     */
    P(this, it, /* @__PURE__ */ new Map());
    /**
     * Inverse of #skipped_branches which we need to tell prior batches to unskip them when committing
     * @type {Set<Effect>}
     */
    P(this, pn, /* @__PURE__ */ new Set());
    K(this, "is_fork", !1);
    P(this, jt, !1);
    nn === null ? Bs = nn = this : (I(nn, Ht, this), I(this, $t, nn)), nn = this;
  }
  /**
   * Add an effect to the #skipped_branches map and reset its children
   * @param {Effect} effect
   */
  skip_effect(t) {
    p(this, it).has(t) || p(this, it).set(t, { d: [], m: [] }), p(this, pn).delete(t);
  }
  /**
   * Remove an effect from the #skipped_branches map and reschedule
   * any tracked dirty/maybe_dirty child effects
   * @param {Effect} effect
   * @param {(e: Effect) => void} callback
   */
  unskip_effect(t, n = (s) => this.schedule(s)) {
    var s = p(this, it).get(t);
    if (s) {
      p(this, it).delete(t);
      for (var r of s.d)
        re(r, ue), n(r);
      for (r of s.m)
        re(r, ut), n(r);
    }
    p(this, pn).add(t);
  }
  /**
   * Associate a change to a given source with the current
   * batch, noting its previous and current values
   * @param {Value} source
   * @param {any} value
   * @param {boolean} [is_derived]
   */
  capture(t, n, s = !1) {
    t.v !== oe && !this.previous.has(t) && this.previous.set(t, t.v), (t.f & It) === 0 && (this.current.set(t, [n, s]), pe == null || pe.set(t, n)), this.is_fork || (t.v = n);
  }
  activate() {
    z = this;
  }
  deactivate() {
    z = null, pe = null;
  }
  flush() {
    try {
      zs = !0, z = this, D(this, J, Mn).call(this);
    } finally {
      Gr = 0, tr = null, an = null, ls = null, zs = !1, z = null, pe = null, qt.clear();
    }
  }
  discard() {
    var t;
    for (const n of p(this, fn)) n(this);
    p(this, fn).clear();
    for (const n of this.async_deriveds.values())
      n.reject($n);
    D(this, J, On).call(this), (t = p(this, hn)) == null || t.resolve();
  }
  /**
   * @param {Effect} effect
   */
  register_created_effect(t) {
    p(this, Vn).push(t);
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  increment(t, n) {
    if (I(this, dn, p(this, dn) + 1), t) {
      let s = p(this, gt).get(n) ?? 0;
      p(this, gt).set(n, s + 1);
    }
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  decrement(t, n) {
    if (I(this, dn, p(this, dn) - 1), t) {
      let s = p(this, gt).get(n) ?? 0;
      s === 1 ? p(this, gt).delete(n) : p(this, gt).set(n, s - 1);
    }
    p(this, jt) || (I(this, jt, !0), kt(() => {
      I(this, jt, !1), this.linked && this.flush();
    }));
  }
  /**
   * @param {Set<Effect>} dirty_effects
   * @param {Set<Effect>} maybe_dirty_effects
   */
  transfer_effects(t, n) {
    for (const s of t)
      p(this, bt).add(s);
    for (const s of n)
      p(this, Ke).add(s);
    t.clear(), n.clear();
  }
  /** @param {(batch: Batch) => void} fn */
  oncommit(t) {
    p(this, un).add(t);
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(t) {
    p(this, fn).add(t);
  }
  settled() {
    return (p(this, hn) ?? I(this, hn, Pi())).promise;
  }
  static ensure() {
    if (z === null) {
      const t = z = new Ns();
      !zs && !Pn && kt(() => {
        p(t, cn) || t.flush();
      });
    }
    return z;
  }
  apply() {
    {
      pe = null;
      return;
    }
  }
  /**
   *
   * @param {Effect} effect
   */
  schedule(t) {
    var r;
    if (tr = t, (r = t.b) != null && r.is_pending && (t.f & (gn | Ms | Di)) !== 0 && (t.f & Qt) === 0) {
      t.b.defer_effect(t);
      return;
    }
    for (var n = t; n.parent !== null; ) {
      n = n.parent;
      var s = n.f;
      if (an !== null && n === H && (j === null || (j.f & me) === 0))
        return;
      if ((s & (Et | nt)) !== 0) {
        if ((s & le) === 0)
          return;
        n.f ^= le;
      }
    }
    p(this, Ne).push(n);
  }
};
cn = new WeakMap(), $t = new WeakMap(), Ht = new WeakMap(), un = new WeakMap(), fn = new WeakMap(), dn = new WeakMap(), gt = new WeakMap(), hn = new WeakMap(), Ne = new WeakMap(), Vn = new WeakMap(), bt = new WeakMap(), Ke = new WeakMap(), it = new WeakMap(), pn = new WeakMap(), jt = new WeakMap(), J = new WeakSet(), nr = function() {
  if (this.is_fork) return !0;
  for (const s of p(this, gt).keys()) {
    for (var t = s, n = !1; t.parent !== null; ) {
      if (p(this, it).has(t)) {
        n = !0;
        break;
      }
      t = t.parent;
    }
    if (!n)
      return !0;
  }
  return !1;
}, Mn = function() {
  var l, c, u, f;
  I(this, cn, !0), Gr++ > 1e3 && (D(this, J, On).call(this), wl());
  for (const d of p(this, bt))
    p(this, Ke).delete(d), re(d, ue), this.schedule(d);
  for (const d of p(this, Ke))
    re(d, ut), this.schedule(d);
  const t = p(this, Ne);
  I(this, Ne, []), this.apply();
  var n = an = [], s = [], r = ls = [];
  for (const d of t)
    try {
      D(this, J, sr).call(this, d, n, s);
    } catch (x) {
      throw aa(d), D(this, J, nr).call(this) || this.discard(), x;
    }
  if (z = null, r.length > 0) {
    var i = Ns.ensure();
    for (const d of r)
      i.schedule(d);
  }
  if (an = null, ls = null, D(this, J, nr).call(this)) {
    D(this, J, rn).call(this, s), D(this, J, rn).call(this, n);
    for (const [d, x] of p(this, it))
      ia(d, x);
    r.length > 0 && /** @type {unknown} */
    D(l = z, J, Mn).call(l);
    return;
  }
  const a = D(this, J, na).call(this);
  if (a) {
    D(this, J, rn).call(this, s), D(this, J, rn).call(this, n), D(c = a, J, sa).call(c, this);
    return;
  }
  p(this, bt).clear(), p(this, Ke).clear();
  for (const d of p(this, un)) d(this);
  p(this, un).clear(), Rn = this, qr(s), qr(n), Rn = null, (u = p(this, hn)) == null || u.resolve();
  var o = (
    /** @type {Batch | null} */
    /** @type {unknown} */
    z
  );
  if (p(this, dn) === 0 && (p(this, Ne).length === 0 || o !== null) && D(this, J, On).call(this), p(this, Ne).length > 0)
    if (o !== null) {
      const d = o;
      p(d, Ne).push(...p(this, Ne).filter((x) => !p(d, Ne).includes(x)));
    } else
      o = this;
  o !== null && D(f = o, J, Mn).call(f);
}, /**
 * Traverse the effect tree, executing effects or stashing
 * them for later execution as appropriate
 * @param {Effect} root
 * @param {Effect[]} effects
 * @param {Effect[]} render_effects
 */
sr = function(t, n, s) {
  t.f ^= le;
  for (var r = t.first; r !== null; ) {
    var i = r.f, a = (i & (nt | Et)) !== 0, o = a && (i & le) !== 0, l = o || (i & ke) !== 0 || p(this, it).has(r);
    if (!l && r.fn !== null) {
      a ? r.f ^= le : (i & gn) !== 0 ? n.push(r) : Jn(r) && ((i & Qe) !== 0 && p(this, Ke).add(r), _n(r));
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
}, na = function() {
  for (var t = p(this, $t); t !== null; ) {
    if (!t.is_fork) {
      for (const [n, [, s]] of this.current)
        if (t.current.has(n) && !s)
          return t;
    }
    t = p(t, $t);
  }
  return null;
}, /**
 * @param {Batch} batch
 */
sa = function(t) {
  var s;
  for (const [r, i] of t.current)
    !this.previous.has(r) && t.previous.has(r) && this.previous.set(r, t.previous.get(r)), this.current.set(r, i);
  for (const [r, i] of t.async_deriveds) {
    const a = this.async_deriveds.get(r);
    a && i.promise.then(a.resolve).catch(a.reject);
  }
  t.async_deriveds.clear(), this.transfer_effects(p(t, bt), p(t, Ke));
  const n = (r) => {
    var i = r.reactions;
    if (i !== null)
      for (const l of i) {
        var a = l.f;
        if ((a & me) !== 0)
          n(
            /** @type {Derived} */
            l
          );
        else {
          var o = (
            /** @type {Effect} */
            l
          );
          a & (on | Qe) && !this.async_deriveds.has(o) && (p(this, Ke).delete(o), re(o, ue), this.schedule(o));
        }
      }
  };
  for (const r of this.current.keys())
    n(r);
  this.oncommit(() => t.discard()), D(s = t, J, On).call(s), z = this, D(this, J, Mn).call(this);
}, /**
 * @param {Effect[]} effects
 */
rn = function(t) {
  for (var n = 0; n < t.length; n += 1)
    qi(t[n], p(this, bt), p(this, Ke));
}, xl = function() {
  var f;
  for (let d = Bs; d !== null; d = p(d, Ht)) {
    var t = d.id < this.id, n = [];
    for (const [x, [v, b]] of this.current) {
      if (d.current.has(x)) {
        var s = (
          /** @type {[any, boolean]} */
          d.current.get(x)[0]
        );
        if (t && v !== s)
          d.current.set(x, [v, b]);
        else
          continue;
      }
      n.push(x);
    }
    if (t)
      for (const [x, v] of this.async_deriveds) {
        const b = d.async_deriveds.get(x);
        b && v.promise.then(b.resolve).catch(b.reject);
      }
    var r = [...d.current.keys()].filter(
      (x) => !/** @type {[any, boolean]} */
      d.current.get(x)[1]
    );
    if (!(!p(d, cn) || r.length === 0)) {
      var i = r.filter((x) => !this.current.has(x));
      if (i.length === 0)
        t && d.discard();
      else if (n.length > 0) {
        if (t)
          for (const x of p(this, pn))
            d.unskip_effect(x, (v) => {
              var b;
              (v.f & (Qe | on)) !== 0 ? d.schedule(v) : D(b = d, J, rn).call(b, [v]);
            });
        d.activate();
        var a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map();
        for (var l of n)
          ra(l, i, a, o);
        o = /* @__PURE__ */ new Map();
        var c = [...d.current].filter(([x, v]) => {
          const b = this.current.get(x);
          return b ? b[0] !== v[0] || b[1] !== v[1] : !0;
        }).map(([x]) => x);
        if (c.length > 0)
          for (const x of p(this, Vn))
            (x.f & (De | ke | bs)) === 0 && _r(x, c, o) && ((x.f & (on | Qe)) !== 0 ? (re(x, ue), d.schedule(x)) : p(d, bt).add(x));
        if (p(d, Ne).length > 0 && !p(d, jt)) {
          d.apply();
          for (var u of p(d, Ne))
            D(f = d, J, sr).call(f, u, [], []);
          I(d, Ne, []);
        }
        d.deactivate();
      }
    }
  }
}, On = function() {
  if (this.linked) {
    var t = p(this, $t), n = p(this, Ht);
    t === null ? Bs = n : I(t, Ht, n), n === null ? nn = t : I(n, $t, t), this.linked = !1;
  }
};
let Rt = Ns;
function O(e) {
  var t = Pn;
  Pn = !0;
  try {
    for (var n; ; ) {
      if (ol(), z === null)
        return (
          /** @type {T} */
          n
        );
      z.flush();
    }
  } finally {
    Pn = t;
  }
}
function wl() {
  try {
    qo();
  } catch (e) {
    Lt(e, tr);
  }
}
let qe = null;
function qr(e) {
  var t = e.length;
  if (t !== 0) {
    for (var n = 0; n < t; ) {
      var s = e[n++];
      if ((s.f & (De | ke)) === 0 && Jn(s) && (qe = /* @__PURE__ */ new Set(), _n(s), s.deps === null && s.first === null && s.nodes === null && s.teardown === null && s.ac === null && ya(s), (qe == null ? void 0 : qe.size) > 0)) {
        qt.clear();
        for (const r of qe) {
          if ((r.f & (De | ke)) !== 0) continue;
          const i = [r];
          let a = r.parent;
          for (; a !== null; )
            qe.has(a) && (qe.delete(a), i.push(a)), a = a.parent;
          for (let o = i.length - 1; o >= 0; o--) {
            const l = i[o];
            (l.f & (De | ke)) === 0 && _n(l);
          }
        }
        qe.clear();
      }
    }
    qe = null;
  }
}
function ra(e, t, n, s) {
  if (!n.has(e) && (n.add(e), e.reactions !== null))
    for (const r of e.reactions) {
      const i = r.f;
      (i & me) !== 0 ? ra(
        /** @type {Derived} */
        r,
        t,
        n,
        s
      ) : (i & (on | Qe)) !== 0 && (i & ue) === 0 && _r(r, t, s) && (re(r, ue), kr(
        /** @type {Effect} */
        r
      ));
    }
}
function _r(e, t, n) {
  const s = n.get(e);
  if (s !== void 0) return s;
  if (e.deps !== null)
    for (const r of e.deps) {
      if (ms.call(t, r))
        return !0;
      if ((r.f & me) !== 0 && _r(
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
function kr(e) {
  z.schedule(e);
}
function ia(e, t) {
  if (!((e.f & nt) !== 0 && (e.f & le) !== 0)) {
    (e.f & ue) !== 0 ? t.d.push(e) : (e.f & ut) !== 0 && t.m.push(e), re(e, le);
    for (var n = e.first; n !== null; )
      ia(n, t), n = n.next;
  }
}
function aa(e) {
  re(e, le);
  for (var t = e.first; t !== null; )
    aa(t), t = t.next;
}
let _s = /* @__PURE__ */ new Set();
const qt = /* @__PURE__ */ new Map();
let oa = !1;
function Zt(e, t) {
  var n = {
    f: 0,
    // TODO ideally we could skip this altogether, but it causes type errors
    v: e,
    reactions: null,
    equals: Hi,
    rv: 0,
    wv: 0
  };
  return n;
}
// @__NO_SIDE_EFFECTS__
function Ye(e, t) {
  const n = Zt(e);
  return _a(n), n;
}
// @__NO_SIDE_EFFECTS__
function la(e, t = !1, n = !0) {
  const s = Zt(e);
  return t || (s.equals = ji), s;
}
function Pe(e, t, n = !1) {
  j !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!tt || (j.f & bs) !== 0) && Vi() && (j.f & (me | Qe | on | bs)) !== 0 && (ct === null || !ct.has(e)) && Qo();
  let s = n ? wt(t) : t;
  return xn(e, s, ls);
}
function xn(e, t, n = null) {
  if (!e.equals(t)) {
    qt.set(e, Tt ? t : e.v);
    var s = Rt.ensure();
    if (s.capture(e, t), (e.f & me) !== 0) {
      const r = (
        /** @type {Derived} */
        e
      );
      (e.f & ue) !== 0 && wr(r), pe === null && xr(r);
    }
    e.wv = Ea(), ca(e, ue, n), H !== null && (H.f & le) !== 0 && (H.f & (nt | Et)) === 0 && (ze === null ? Ol([e]) : ze.push(e)), !s.is_fork && _s.size > 0 && !oa && _l();
  }
  return t;
}
function _l() {
  oa = !1;
  for (const e of _s) {
    (e.f & le) !== 0 && re(e, ut);
    let t;
    try {
      t = Jn(e);
    } catch {
      t = !0;
    }
    t && _n(e);
  }
  _s.clear();
}
function Dn(e) {
  Pe(e, e.v + 1);
}
function ca(e, t, n) {
  var s = e.reactions;
  if (s !== null)
    for (var r = s.length, i = 0; i < r; i++) {
      var a = s[i], o = a.f, l = (o & ue) === 0;
      if (l && re(a, t), (o & bs) !== 0)
        _s.add(
          /** @type {Effect} */
          a
        );
      else if ((o & me) !== 0) {
        var c = (
          /** @type {Derived} */
          a
        );
        pe == null || pe.delete(c), (o & Jt) === 0 && (o & Ue && (H === null || (H.f & ys) === 0) && (a.f |= Jt), ca(c, ut, n));
      } else if (l) {
        var u = (
          /** @type {Effect} */
          a
        );
        (o & Qe) !== 0 && qe !== null && qe.add(u), n !== null ? n.push(u) : kr(u);
      }
    }
}
function wt(e) {
  if (typeof e != "object" || e === null || Gt in e)
    return e;
  const t = Ri(e);
  if (t !== Po && t !== Do)
    return e;
  var n = /* @__PURE__ */ new Map(), s = br(e), r = /* @__PURE__ */ Ye(0), i = Kt, a = (o) => {
    if (Kt === i)
      return o();
    var l = j, c = Kt;
    Me(null), Qr(i);
    var u = o();
    return Me(l), Qr(c), u;
  };
  return s && n.set("length", /* @__PURE__ */ Ye(
    /** @type {any[]} */
    e.length
  )), new Proxy(
    /** @type {any} */
    e,
    {
      defineProperty(o, l, c) {
        (!("value" in c) || c.configurable === !1 || c.enumerable === !1 || c.writable === !1) && Jo();
        var u = n.get(l);
        return u === void 0 ? a(() => {
          var f = /* @__PURE__ */ Ye(c.value);
          return n.set(l, f), f;
        }) : Pe(u, c.value, !0), !0;
      },
      deleteProperty(o, l) {
        var c = n.get(l);
        if (c === void 0) {
          if (l in o) {
            const u = a(() => /* @__PURE__ */ Ye(oe));
            n.set(l, u), Dn(r);
          }
        } else
          Pe(c, oe), Dn(r);
        return !0;
      },
      get(o, l, c) {
        var x;
        if (l === Gt)
          return e;
        var u = n.get(l), f = l in o;
        if (u === void 0 && (!f || (x = Xt(o, l)) != null && x.writable) && (u = a(() => {
          var v = wt(f ? o[l] : oe), b = /* @__PURE__ */ Ye(v);
          return b;
        }), n.set(l, u)), u !== void 0) {
          var d = R(u);
          return d === oe ? void 0 : d;
        }
        return Reflect.get(o, l, c);
      },
      getOwnPropertyDescriptor(o, l) {
        var c = Reflect.getOwnPropertyDescriptor(o, l);
        if (c && "value" in c) {
          var u = n.get(l);
          u && (c.value = R(u));
        } else if (c === void 0) {
          var f = n.get(l), d = f == null ? void 0 : f.v;
          if (f !== void 0 && d !== oe)
            return {
              enumerable: !0,
              configurable: !0,
              value: d,
              writable: !0
            };
        }
        return c;
      },
      has(o, l) {
        var d;
        if (l === Gt)
          return !0;
        var c = n.get(l), u = c !== void 0 && c.v !== oe || Reflect.has(o, l);
        if (c !== void 0 || H !== null && (!u || (d = Xt(o, l)) != null && d.writable)) {
          c === void 0 && (c = a(() => {
            var x = u ? wt(o[l]) : oe, v = /* @__PURE__ */ Ye(x);
            return v;
          }), n.set(l, c));
          var f = R(c);
          if (f === oe)
            return !1;
        }
        return u;
      },
      set(o, l, c, u) {
        var g;
        var f = n.get(l), d = l in o;
        if (s && l === "length")
          for (var x = c; x < /** @type {Source<number>} */
          f.v; x += 1) {
            var v = n.get(x + "");
            v !== void 0 ? Pe(v, oe) : x in o && (v = a(() => /* @__PURE__ */ Ye(oe)), n.set(x + "", v));
          }
        if (f === void 0)
          (!d || (g = Xt(o, l)) != null && g.writable) && (f = a(() => /* @__PURE__ */ Ye(void 0)), Pe(f, wt(c)), n.set(l, f));
        else {
          d = f.v !== oe;
          var b = a(() => wt(c));
          Pe(f, b);
        }
        var m = Reflect.getOwnPropertyDescriptor(o, l);
        if (m != null && m.set && m.set.call(u, c), !d) {
          if (s && typeof l == "string") {
            var w = (
              /** @type {Source<number>} */
              n.get("length")
            ), h = Number(l);
            Number.isInteger(h) && h >= w.v && Pe(w, h + 1);
          }
          Dn(r);
        }
        return !0;
      },
      ownKeys(o) {
        R(r);
        var l = Reflect.ownKeys(o).filter((f) => {
          var d = n.get(f);
          return d === void 0 || d.v !== oe;
        });
        for (var [c, u] of n)
          u.v !== oe && !(c in o) && l.push(c);
        return l;
      },
      setPrototypeOf() {
        Zo();
      }
    }
  );
}
function Yr(e) {
  try {
    if (e !== null && typeof e == "object" && Gt in e)
      return e[Gt];
  } catch {
  }
  return e;
}
function kl(e, t) {
  return Object.is(Yr(e), Yr(t));
}
var Kr, ua, fa, da;
function rr() {
  if (Kr === void 0) {
    Kr = window, ua = /Firefox/.test(navigator.userAgent);
    var e = Element.prototype, t = Node.prototype, n = Text.prototype;
    fa = Xt(t, "firstChild").get, da = Xt(t, "nextSibling").get, Xr(e) && (e[Ks] = void 0, e[is] = null, e[Js] = void 0, e.__e = void 0), Xr(n) && (n[An] = void 0);
  }
}
function lt(e = "") {
  return document.createTextNode(e);
}
// @__NO_SIDE_EFFECTS__
function wn(e) {
  return (
    /** @type {TemplateNode | null} */
    fa.call(e)
  );
}
// @__NO_SIDE_EFFECTS__
function St(e) {
  return (
    /** @type {TemplateNode | null} */
    da.call(e)
  );
}
function W(e, t) {
  if (!U)
    return /* @__PURE__ */ wn(e);
  var n = /* @__PURE__ */ wn(Q);
  if (n === null)
    n = Q.appendChild(lt());
  else if (t && n.nodeType !== yr) {
    var s = lt();
    return n == null || n.before(s), Fe(s), s;
  }
  return t && ma(
    /** @type {Text} */
    n
  ), Fe(n), n;
}
function G(e, t = 1, n = !1) {
  let s = U ? Q : e;
  for (var r; t--; )
    r = s, s = /** @type {TemplateNode} */
    /* @__PURE__ */ St(s);
  if (!U)
    return s;
  if (n) {
    if ((s == null ? void 0 : s.nodeType) !== yr) {
      var i = lt();
      return s === null ? r == null || r.after(i) : s.before(i), Fe(i), i;
    }
    ma(
      /** @type {Text} */
      s
    );
  }
  return Fe(s), s;
}
function ha(e) {
  e.textContent = "";
}
function pa() {
  return !1;
}
function Er(e, t, n) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    n ? document.createElement(e, { is: n }) : document.createElement(e)
  );
}
function ma(e) {
  if (
    /** @type {string} */
    e.nodeValue.length < 65536
  )
    return;
  let t = e.nextSibling;
  for (; t !== null && t.nodeType === yr; )
    t.remove(), e.nodeValue += /** @type {string} */
    t.nodeValue, t = e.nextSibling;
}
let Jr = !1;
function El() {
  Jr || (Jr = !0, document.addEventListener(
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
            (t = n[Bi]) == null || t.call(n);
      });
    },
    // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
    { capture: !0 }
  ));
}
function Tr(e) {
  var t = j, n = H;
  Me(null), Xe(null);
  try {
    return e();
  } finally {
    Me(t), Xe(n);
  }
}
function Tl(e) {
  H === null && (j === null && Go(), Xo()), Tt && Uo();
}
function Cl(e, t) {
  var n = t.last;
  n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
}
function dt(e, t) {
  var n = H;
  n !== null && (n.f & ke) !== 0 && (e |= ke);
  var s = {
    ctx: Ee,
    deps: null,
    nodes: null,
    f: e | ue | Ue,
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
  z == null || z.register_created_effect(s);
  var r = s;
  if ((e & gn) !== 0)
    an !== null ? an.push(s) : Rt.ensure().schedule(s);
  else if (t !== null) {
    try {
      _n(s);
    } catch (a) {
      throw Te(s), a;
    }
    r.deps === null && r.teardown === null && r.nodes === null && r.first === r.last && // either `null`, or a singular child
    (r.f & en) === 0 && (r = r.first, (e & Qe) !== 0 && (e & bn) !== 0 && r !== null && (r.f |= bn));
  }
  if (r !== null && (r.parent = n, n !== null && Cl(r, n), j !== null && (j.f & me) !== 0 && (e & Et) === 0)) {
    var i = (
      /** @type {Derived} */
      j
    );
    (i.effects ?? (i.effects = [])).push(r);
  }
  return s;
}
function Cr() {
  return j !== null && !tt;
}
function Sr(e) {
  const t = dt(Ms, null);
  return re(t, le), t.teardown = e, t;
}
function Is(e) {
  Tl();
  var t = (
    /** @type {Effect} */
    H.f
  ), n = !j && (t & nt) !== 0 && Ee !== null && !Ee.i;
  if (n) {
    var s = (
      /** @type {ComponentContext} */
      Ee
    );
    (s.e ?? (s.e = [])).push(e);
  } else
    return va(e);
}
function va(e) {
  return dt(gn | Wo, e);
}
function Sl(e) {
  Rt.ensure();
  const t = dt(Et | en, e);
  return () => {
    Te(t);
  };
}
function Nl(e) {
  Rt.ensure();
  const t = dt(Et | en, e);
  return (n = {}) => new Promise((s) => {
    n.outro ? Yt(t, () => {
      Te(t), s(void 0);
    }) : (Te(t), s(void 0));
  });
}
function ga(e) {
  return dt(gn, e);
}
function Al(e) {
  return dt(on | en, e);
}
function Nr(e, t = 0) {
  return dt(Ms | t, e);
}
function q(e, t = [], n = [], s = []) {
  pl(s, t, n, (r) => {
    dt(Ms, () => {
      e(...r.map(R));
    });
  });
}
function Ar(e, t = 0) {
  var n = dt(Qe | t, e);
  return n;
}
function Ve(e) {
  return dt(nt | en, e);
}
function ba(e) {
  var t = e.teardown;
  if (t !== null) {
    const n = Tt, s = j;
    Zr(!0), Me(null);
    try {
      t.call(null);
    } finally {
      Zr(n), Me(s);
    }
  }
}
function $r(e, t = !1) {
  var n = e.first;
  for (e.first = e.last = null; n !== null; ) {
    const r = n.ac;
    r !== null && Tr(() => {
      r.abort(Os);
    });
    var s = n.next;
    (n.f & Et) !== 0 ? n.parent = null : Te(n, t), n = s;
  }
}
function $l(e) {
  for (var t = e.first; t !== null; ) {
    var n = t.next;
    (t.f & nt) === 0 && Te(t), t = n;
  }
}
function Te(e, t = !0) {
  var n = !1;
  (t || (e.f & zo) !== 0) && e.nodes !== null && e.nodes.end !== null && (Ml(
    e.nodes.start,
    /** @type {TemplateNode} */
    e.nodes.end
  ), n = !0), e.f |= Ys, $r(e, t && !n), Bn(e, 0);
  var s = e.nodes && e.nodes.t;
  if (s !== null)
    for (const i of s)
      i.stop();
  ba(e), e.f ^= Ys, e.f |= De;
  var r = e.parent;
  r !== null && r.first !== null && ya(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.fn = e.nodes = e.ac = e.b = null;
}
function Ml(e, t) {
  for (; e !== null; ) {
    var n = e === t ? null : /* @__PURE__ */ St(e);
    e.remove(), e = n;
  }
}
function ya(e) {
  var t = e.parent, n = e.prev, s = e.next;
  n !== null && (n.next = s), s !== null && (s.prev = n), t !== null && (t.first === e && (t.first = s), t.last === e && (t.last = n));
}
function Yt(e, t, n = !0) {
  var s = [];
  xa(e, s, !0);
  var r = () => {
    n && Te(e), t && t();
  }, i = s.length;
  if (i > 0) {
    var a = () => --i || r();
    for (var o of s)
      o.out(a);
  } else
    r();
}
function xa(e, t, n) {
  if ((e.f & ke) === 0) {
    e.f ^= ke;
    var s = e.nodes && e.nodes.t;
    if (s !== null)
      for (const o of s)
        (o.is_global || n) && t.push(o);
    for (var r = e.first; r !== null; ) {
      var i = r.next;
      if ((r.f & Et) === 0) {
        var a = (r.f & bn) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (r.f & nt) !== 0 && (e.f & Qe) !== 0;
        xa(r, t, a ? n : !1);
      }
      r = i;
    }
  }
}
function ks(e) {
  wa(e, !0);
}
function wa(e, t) {
  if ((e.f & ke) !== 0) {
    e.f ^= ke, (e.f & le) === 0 && (re(e, ue), Rt.ensure().schedule(e));
    for (var n = e.first; n !== null; ) {
      var s = n.next, r = (n.f & bn) !== 0 || (n.f & nt) !== 0;
      wa(n, r ? t : !1), n = s;
    }
    var i = e.nodes && e.nodes.t;
    if (i !== null)
      for (const a of i)
        (a.is_global || t) && a.in();
  }
}
function Mr(e, t) {
  if (e.nodes)
    for (var n = e.nodes.start, s = e.nodes.end; n !== null; ) {
      var r = n === s ? null : /* @__PURE__ */ St(n);
      t.append(n), n = r;
    }
}
let cs = !1, Tt = !1;
function Zr(e) {
  Tt = e;
}
let j = null, tt = !1;
function Me(e) {
  j = e;
}
let H = null;
function Xe(e) {
  H = e;
}
let ct = null;
function _a(e) {
  j !== null && (ct ?? (ct = /* @__PURE__ */ new Set())).add(e);
}
let $e = null, Oe = 0, ze = null;
function Ol(e) {
  ze = e;
}
let ka = 1, Ft = 0, Kt = Ft;
function Qr(e) {
  Kt = e;
}
function Ea() {
  return ++ka;
}
function Jn(e) {
  var t = e.f;
  if ((t & ue) !== 0)
    return !0;
  if (t & me && (e.f &= ~Jt), (t & ut) !== 0) {
    for (var n = (
      /** @type {Value[]} */
      e.deps
    ), s = n.length, r = 0; r < s; r++) {
      var i = n[r];
      if (Jn(
        /** @type {Derived} */
        i
      ) && ea(
        /** @type {Derived} */
        i
      ), i.wv > e.wv)
        return !0;
    }
    (t & Ue) !== 0 && // During time traveling we don't want to reset the status so that
    // traversal of the graph in the other batches still happens
    pe === null && re(e, le);
  }
  return !1;
}
function Ta(e, t, n = !0) {
  var s = e.reactions;
  if (s !== null && !(ct !== null && ct.has(e)))
    for (var r = 0; r < s.length; r++) {
      var i = s[r];
      (i.f & me) !== 0 ? Ta(
        /** @type {Derived} */
        i,
        t,
        !1
      ) : t === i && (n ? re(i, ue) : (i.f & le) !== 0 && re(i, ut), kr(
        /** @type {Effect} */
        i
      ));
    }
}
function Ca(e) {
  var b;
  var t = $e, n = Oe, s = ze, r = j, i = ct, a = Ee, o = tt, l = Kt, c = e.f;
  $e = /** @type {null | Value[]} */
  null, Oe = 0, ze = null, j = (c & (nt | Et)) === 0 ? e : null, ct = null, yn(e.ctx), tt = !1, Kt = ++Ft, e.ac !== null && (Tr(() => {
    e.ac.abort(Os);
  }), e.ac = null);
  try {
    e.f |= ys;
    var u = (
      /** @type {Function} */
      e.fn
    ), f = u();
    e.f |= Qt;
    var d = e.deps, x = z == null ? void 0 : z.is_fork;
    if ($e !== null) {
      var v;
      if (x || Bn(e, Oe), d !== null && Oe > 0)
        for (d.length = Oe + $e.length, v = 0; v < $e.length; v++)
          d[Oe + v] = $e[v];
      else
        e.deps = d = $e;
      if (Cr() && (e.f & Ue) !== 0)
        for (v = Oe; v < d.length; v++)
          ((b = d[v]).reactions ?? (b.reactions = [])).push(e);
    } else !x && d !== null && Oe < d.length && (Bn(e, Oe), d.length = Oe);
    if (Vi() && ze !== null && !tt && d !== null && (e.f & (me | ut | ue)) === 0)
      for (v = 0; v < /** @type {Source[]} */
      ze.length; v++)
        Ta(
          ze[v],
          /** @type {Effect} */
          e
        );
    if (r !== null && r !== e) {
      if (Ft++, r.deps !== null)
        for (let m = 0; m < n; m += 1)
          r.deps[m].rv = Ft;
      if (t !== null)
        for (const m of t)
          m.rv = Ft;
      ze !== null && (s === null ? s = ze : s.push(.../** @type {Source[]} */
      ze));
    }
    return (e.f & It) !== 0 && (e.f ^= It), f;
  } catch (m) {
    return Xi(m);
  } finally {
    e.f ^= ys, $e = t, Oe = n, ze = s, j = r, ct = i, yn(a), tt = o, Kt = l;
  }
}
function Ll(e, t) {
  let n = t.reactions;
  if (n !== null) {
    var s = Io.call(n, e);
    if (s !== -1) {
      var r = n.length - 1;
      r === 0 ? n = t.reactions = null : (n[s] = n[r], n.pop());
    }
  }
  if (n === null && (t.f & me) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  ($e === null || !ms.call($e, t))) {
    var i = (
      /** @type {Derived} */
      t
    );
    (i.f & Ue) !== 0 && (i.f ^= Ue, i.f &= ~Jt), i.v !== oe && xr(i), bl(i), Bn(i, 0);
  }
}
function Bn(e, t) {
  var n = e.deps;
  if (n !== null)
    for (var s = t; s < n.length; s++)
      Ll(e, n[s]);
}
function _n(e) {
  var t = e.f;
  if ((t & De) === 0) {
    re(e, le);
    var n = H, s = cs;
    H = e, cs = !0;
    try {
      (t & (Qe | Di)) !== 0 ? $l(e) : $r(e), ba(e);
      var r = Ca(e);
      e.teardown = typeof r == "function" ? r : null, e.wv = ka;
      var i;
      Ii && al && (e.f & ue) !== 0 && e.deps;
    } finally {
      cs = s, H = n;
    }
  }
}
function R(e) {
  var t = e.f, n = (t & me) !== 0;
  if (j !== null && !tt) {
    var s = H !== null && (H.f & De) !== 0;
    if (!s && (ct === null || !ct.has(e))) {
      var r = j.deps;
      if ((j.f & ys) !== 0)
        e.rv < Ft && (e.rv = Ft, $e === null && r !== null && r[Oe] === e ? Oe++ : $e === null ? $e = [e] : $e.push(e));
      else {
        j.deps ?? (j.deps = []), ms.call(j.deps, e) || j.deps.push(e);
        var i = e.reactions;
        i === null ? e.reactions = [j] : ms.call(i, j) || i.push(j);
      }
    }
  }
  if (Tt && qt.has(e))
    return qt.get(e);
  if (n) {
    var a = (
      /** @type {Derived} */
      e
    );
    if (Tt) {
      var o = a.v;
      return ((a.f & le) === 0 && a.reactions !== null || Na(a)) && (o = wr(a)), qt.set(a, o), o;
    }
    var l = (a.f & Ue) === 0 && !tt && j !== null && (cs || (j.f & Ue) !== 0), c = (a.f & Qt) === 0;
    Jn(a) && (l && (a.f |= Ue), ea(a)), l && !c && (ta(a), Sa(a));
  }
  if (pe != null && pe.has(e))
    return pe.get(e);
  if ((e.f & It) !== 0)
    throw e.v;
  return e.v;
}
function Sa(e) {
  if (e.f |= Ue, e.deps !== null)
    for (const t of e.deps)
      (t.reactions ?? (t.reactions = [])).push(e), (t.f & me) !== 0 && (t.f & Ue) === 0 && (ta(
        /** @type {Derived} */
        t
      ), Sa(
        /** @type {Derived} */
        t
      ));
}
function Na(e) {
  if (e.v === oe) return !0;
  if (e.deps === null) return !1;
  for (const t of e.deps)
    if (qt.has(t) || (t.f & me) !== 0 && Na(
      /** @type {Derived} */
      t
    ))
      return !0;
  return !1;
}
function Or(e) {
  var t = tt;
  try {
    return tt = !0, e();
  } finally {
    tt = t;
  }
}
const Bt = Symbol("events"), Aa = /* @__PURE__ */ new Set(), ir = /* @__PURE__ */ new Set();
function Il(e, t, n, s = {}) {
  function r(i) {
    if (s.capture || ar.call(t, i), !i.cancelBubble)
      return Tr(() => n == null ? void 0 : n.call(this, i));
  }
  return e.startsWith("pointer") || e.startsWith("touch") || e === "wheel" ? kt(() => {
    t.addEventListener(e, r, s);
  }) : t.addEventListener(e, r, s), r;
}
function Rs(e, t, n, s, r) {
  var i = { capture: s, passive: r }, a = Il(e, t, n, i);
  (t === document.body || // @ts-ignore
  t === window || // @ts-ignore
  t === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
  t instanceof HTMLMediaElement) && Sr(() => {
    t.removeEventListener(e, a, i);
  });
}
function X(e, t, n) {
  (t[Bt] ?? (t[Bt] = {}))[e] = n;
}
function Be(e) {
  for (var t = 0; t < e.length; t++)
    Aa.add(e[t]);
  for (var n of ir)
    n(e);
}
let ei = null;
function ar(e) {
  var b, m;
  var t = this, n = (
    /** @type {Node} */
    t.ownerDocument
  ), s = e.type, r = ((b = e.composedPath) == null ? void 0 : b.call(e)) || [], i = (
    /** @type {null | Element} */
    r[0] || e.target
  );
  ei = e;
  var a = 0, o = ei === e && e[Bt];
  if (o) {
    var l = r.indexOf(o);
    if (l !== -1 && (t === document || t === /** @type {any} */
    window)) {
      e[Bt] = t;
      return;
    }
    var c = r.indexOf(t);
    if (c === -1)
      return;
    l <= c && (a = l);
  }
  if (i = /** @type {Element} */
  r[a] || e.target, i !== t) {
    gs(e, "currentTarget", {
      configurable: !0,
      get() {
        return i || n;
      }
    });
    var u = j, f = H;
    Me(null), Xe(null);
    try {
      for (var d, x = []; i !== null && i !== t; ) {
        try {
          var v = (m = i[Bt]) == null ? void 0 : m[s];
          v != null && (!/** @type {any} */
          i.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
          // -> the target could not have been disabled because it emits the event in the first place
          e.target === i) && v.call(i, e);
        } catch (w) {
          d ? x.push(w) : d = w;
        }
        if (e.cancelBubble) break;
        a++, i = a < r.length ? (
          /** @type {Element} */
          r[a]
        ) : null;
      }
      if (d) {
        for (let w of x)
          queueMicrotask(() => {
            throw w;
          });
        throw d;
      }
    } finally {
      e[Bt] = t, delete e.currentTarget, Me(u), Xe(f);
    }
  }
}
var Mi;
const Ws = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  ((Mi = globalThis == null ? void 0 : globalThis.window) == null ? void 0 : Mi.trustedTypes) && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (e) => e
  })
);
function Rl(e) {
  return (
    /** @type {string} */
    (Ws == null ? void 0 : Ws.createHTML(e)) ?? e
  );
}
function Pl(e) {
  var t = Er("template");
  return t.innerHTML = Rl(e.replaceAll("<!>", "<!---->")), t.content;
}
function us(e, t) {
  var n = (
    /** @type {Effect} */
    H
  );
  n.nodes === null && (n.nodes = { start: e, end: t, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function Z(e, t) {
  var n = (t & Mo) !== 0, s = (t & Oo) !== 0, r, i = !e.startsWith("<!>");
  return () => {
    if (U)
      return us(Q, null), Q;
    r === void 0 && (r = Pl(i ? e : "<!>" + e), n || (r = /** @type {TemplateNode} */
    /* @__PURE__ */ wn(r)));
    var a = (
      /** @type {TemplateNode} */
      s || ua ? document.importNode(r, !0) : r.cloneNode(!0)
    );
    if (n) {
      var o = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ wn(a)
      ), l = (
        /** @type {TemplateNode} */
        a.lastChild
      );
      us(o, l);
    } else
      us(a, a);
    return a;
  };
}
function Y(e, t) {
  if (U) {
    var n = (
      /** @type {Effect & { nodes: EffectNodes }} */
      H
    );
    ((n.f & Qt) === 0 || n.nodes.end === null) && (n.nodes.end = Q), Kn();
    return;
  }
  e !== null && e.before(
    /** @type {Node} */
    t
  );
}
const Dl = ["touchstart", "touchmove"];
function Fl(e) {
  return Dl.includes(e);
}
function ae(e, t) {
  var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
  n !== /** @type {any} */
  (e[An] ?? (e[An] = e.nodeValue)) && (e[An] = n, e.nodeValue = `${n}`);
}
function Lr(e, t) {
  return $a(e, t);
}
function Bl(e, t) {
  rr(), t.intro = t.intro ?? !1;
  const n = t.target, s = U, r = Q;
  try {
    for (var i = /* @__PURE__ */ wn(n); i && (i.nodeType !== Yn || /** @type {Comment} */
    i.data !== Li); )
      i = /* @__PURE__ */ St(i);
    if (!i)
      throw vn;
    et(!0), Fe(
      /** @type {Comment} */
      i
    );
    const a = $a(e, { ...t, anchor: i });
    return et(!1), /**  @type {Exports} */
    a;
  } catch (a) {
    if (a instanceof Error && a.message.split(`
`).some((o) => o.startsWith("https://svelte.dev/e/")))
      throw a;
    return a !== vn && console.warn("Failed to hydrate: ", a), t.recover === !1 && Yo(), rr(), ha(n), et(!1), Lr(e, t);
  } finally {
    et(s), Fe(r);
  }
}
const ss = /* @__PURE__ */ new Map();
function $a(e, { target: t, anchor: n, props: s = {}, events: r, context: i, intro: a = !0, transformError: o }) {
  rr();
  var l = void 0, c = Nl(() => {
    var u = n ?? t.appendChild(lt());
    dl(
      /** @type {TemplateNode} */
      u,
      {
        pending: () => {
        }
      },
      (x) => {
        fe({});
        var v = (
          /** @type {ComponentContext} */
          Ee
        );
        if (i && (v.c = i), r && (s.$$events = r), U && us(
          /** @type {TemplateNode} */
          x,
          null
        ), l = e(x, s) || {}, U && (H.nodes.end = Q, Q === null || Q.nodeType !== Yn || /** @type {Comment} */
        Q.data !== gr))
          throw Ls(), vn;
        de();
      },
      o
    );
    var f = /* @__PURE__ */ new Set(), d = (x) => {
      for (var v = 0; v < x.length; v++) {
        var b = x[v];
        if (!f.has(b)) {
          f.add(b);
          var m = Fl(b);
          for (const g of [t, document]) {
            var w = ss.get(g);
            w === void 0 && (w = /* @__PURE__ */ new Map(), ss.set(g, w));
            var h = w.get(b);
            h === void 0 ? (g.addEventListener(b, ar, { passive: m }), w.set(b, 1)) : w.set(b, h + 1);
          }
        }
      }
    };
    return d($s(Aa)), ir.add(d), () => {
      var m;
      for (var x of f)
        for (const w of [t, document]) {
          var v = (
            /** @type {Map<string, number>} */
            ss.get(w)
          ), b = (
            /** @type {number} */
            v.get(x)
          );
          --b == 0 ? (w.removeEventListener(x, ar), v.delete(x), v.size === 0 && ss.delete(w)) : v.set(x, b);
        }
      ir.delete(d), u !== n && ((m = u.parentNode) == null || m.removeChild(u));
    };
  });
  return or.set(l, c), l;
}
let or = /* @__PURE__ */ new WeakMap();
function Ma(e, t) {
  const n = or.get(e);
  return n ? (or.delete(e), n(t)) : Promise.resolve();
}
var Je, at, Re, Vt, Un, Xn, As;
class zl {
  /**
   * @param {TemplateNode} anchor
   * @param {boolean} transition
   */
  constructor(t, n = !0) {
    /** @type {TemplateNode} */
    K(this, "anchor");
    /** @type {Map<Batch, Key>} */
    P(this, Je, /* @__PURE__ */ new Map());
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
    P(this, at, /* @__PURE__ */ new Map());
    /**
     * Similar to #onscreen with respect to the keys, but contains branches that are not yet
     * in the DOM, because their insertion is deferred.
     * @type {Map<Key, Branch>}
     */
    P(this, Re, /* @__PURE__ */ new Map());
    /**
     * Keys of effects that are currently outroing
     * @type {Set<Key>}
     */
    P(this, Vt, /* @__PURE__ */ new Set());
    /**
     * Whether to pause (i.e. outro) on change, or destroy immediately.
     * This is necessary for `<svelte:element>`
     */
    P(this, Un, !0);
    /**
     * @param {Batch} batch
     */
    P(this, Xn, (t) => {
      if (p(this, Je).has(t)) {
        var n = (
          /** @type {Key} */
          p(this, Je).get(t)
        ), s = p(this, at).get(n);
        if (s)
          ks(s), p(this, Vt).delete(n);
        else {
          var r = p(this, Re).get(n);
          r && (ks(r.effect), p(this, at).set(n, r.effect), p(this, Re).delete(n), r.fragment.lastChild.remove(), this.anchor.before(r.fragment), s = r.effect);
        }
        for (const [i, a] of p(this, Je)) {
          if (p(this, Je).delete(i), i === t)
            break;
          const o = p(this, Re).get(a);
          o && (Te(o.effect), p(this, Re).delete(a));
        }
        for (const [i, a] of p(this, at)) {
          if (i === n || p(this, Vt).has(i)) continue;
          const o = () => {
            if (Array.from(p(this, Je).values()).includes(i)) {
              var c = document.createDocumentFragment();
              Mr(a, c), c.append(lt()), p(this, Re).set(i, { effect: a, fragment: c });
            } else
              Te(a);
            p(this, Vt).delete(i), p(this, at).delete(i);
          };
          p(this, Un) || !s ? (p(this, Vt).add(i), Yt(a, o, !1)) : o();
        }
      }
    });
    /**
     * @param {Batch} batch
     */
    P(this, As, (t) => {
      p(this, Je).delete(t);
      const n = Array.from(p(this, Je).values());
      for (const [s, r] of p(this, Re))
        n.includes(s) || (Te(r.effect), p(this, Re).delete(s));
    });
    this.anchor = t, I(this, Un, n);
  }
  /**
   *
   * @param {any} key
   * @param {null | ((target: TemplateNode) => void)} fn
   */
  ensure(t, n) {
    var s = (
      /** @type {Batch} */
      z
    ), r = pa();
    if (n && !p(this, at).has(t) && !p(this, Re).has(t))
      if (r) {
        var i = document.createDocumentFragment(), a = lt();
        i.append(a), p(this, Re).set(t, {
          effect: Ve(() => n(a)),
          fragment: i
        });
      } else
        p(this, at).set(
          t,
          Ve(() => n(this.anchor))
        );
    if (p(this, Je).set(s, t), r) {
      for (const [o, l] of p(this, at))
        o === t ? s.unskip_effect(l) : s.skip_effect(l);
      for (const [o, l] of p(this, Re))
        o === t ? s.unskip_effect(l.effect) : s.skip_effect(l.effect);
      s.oncommit(p(this, Xn)), s.ondiscard(p(this, As));
    } else
      U && (this.anchor = Q), p(this, Xn).call(this, s);
  }
}
Je = new WeakMap(), at = new WeakMap(), Re = new WeakMap(), Vt = new WeakMap(), Un = new WeakMap(), Xn = new WeakMap(), As = new WeakMap();
function ht(e, t, n = !1) {
  var s;
  U && (s = Q, Kn());
  var r = new zl(e), i = n ? bn : 0;
  function a(o, l) {
    if (U) {
      var c = Wi(
        /** @type {TemplateNode} */
        s
      );
      if (o !== parseInt(c.substring(1))) {
        var u = xs();
        Fe(u), r.anchor = u, et(!1), r.ensure(o, l), et(!0);
        return;
      }
    }
    r.ensure(o, l);
  }
  Ar(() => {
    var o = !1;
    t((l, c = 0) => {
      o = !0, a(c, l);
    }), o || a(-1, null);
  }, i);
}
function Oa(e, t) {
  return t;
}
function Wl(e, t, n) {
  for (var s = [], r = t.length, i, a = t.length, o = 0; o < r; o++) {
    let f = t[o];
    Yt(
      f,
      () => {
        if (i) {
          if (i.pending.delete(f), i.done.add(f), i.pending.size === 0) {
            var d = (
              /** @type {Set<EachOutroGroup>} */
              e.outrogroups
            );
            lr(e, $s(i.done)), d.delete(i), d.size === 0 && (e.outrogroups = null);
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
      ha(u), u.append(c), e.items.clear();
    }
    lr(e, t, !l);
  } else
    i = {
      pending: new Set(t),
      done: /* @__PURE__ */ new Set()
    }, (e.outrogroups ?? (e.outrogroups = /* @__PURE__ */ new Set())).add(i);
}
function lr(e, t, n = !0) {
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
      i.f |= ot;
      const a = document.createDocumentFragment();
      Mr(i, a);
    } else
      Te(t[r], n);
  }
}
var ti;
function La(e, t, n, s, r, i = null) {
  var a = e, o = /* @__PURE__ */ new Map(), l = (t & Oi) !== 0;
  if (l) {
    var c = (
      /** @type {Element} */
      e
    );
    a = U ? Fe(/* @__PURE__ */ wn(c)) : c.appendChild(lt());
  }
  U && Kn();
  var u = null, f = /* @__PURE__ */ Qi(() => {
    var g = n();
    return (
      /** @type {V[]} */
      br(g) ? g : g == null ? [] : $s(g)
    );
  }), d, x = /* @__PURE__ */ new Map(), v = !0;
  function b(g) {
    (h.effect.f & De) === 0 && (h.pending.delete(g), h.fallback = u, Hl(h, d, a, t, s), u !== null && (d.length === 0 ? (u.f & ot) === 0 ? ks(u) : (u.f ^= ot, Ln(u, null, a)) : Yt(u, () => {
      u = null;
    })));
  }
  function m(g) {
    h.pending.delete(g);
  }
  var w = Ar(() => {
    d = /** @type {V[]} */
    R(f);
    var g = d.length;
    let y = !1;
    if (U) {
      var _ = Wi(a) === vr;
      _ !== (g === 0) && (a = xs(), Fe(a), et(!1), y = !0);
    }
    for (var k = /* @__PURE__ */ new Set(), C = (
      /** @type {Batch} */
      z
    ), E = pa(), M = 0; M < g; M += 1) {
      U && Q.nodeType === Yn && /** @type {Comment} */
      Q.data === gr && (a = /** @type {Comment} */
      Q, y = !0, et(!1));
      var T = d[M], N = s(T, M), A = v ? null : o.get(N);
      A ? (A.v && xn(A.v, T), A.i && xn(A.i, M), E && C.unskip_effect(A.e)) : (A = jl(
        o,
        v ? a : ti ?? (ti = lt()),
        T,
        N,
        M,
        r,
        t,
        n
      ), v || (A.e.f |= ot), o.set(N, A)), k.add(N);
    }
    if (g === 0 && i && !u && (v ? u = Ve(() => i(a)) : (u = Ve(() => i(ti ?? (ti = lt()))), u.f |= ot)), g > k.size && Vo(), U && g > 0 && Fe(xs()), !v)
      if (x.set(C, k), E) {
        for (const [$, te] of o)
          k.has($) || C.skip_effect(te.e);
        C.oncommit(b), C.ondiscard(m);
      } else
        b(C);
    y && et(!0), R(f);
  }), h = { effect: w, items: o, pending: x, outrogroups: null, fallback: u };
  v = !1, U && (a = Q);
}
function En(e) {
  for (; e !== null && (e.f & nt) === 0; )
    e = e.next;
  return e;
}
function Hl(e, t, n, s, r) {
  var T, N, A, $, te, F, S, V, he;
  var i = (s & To) !== 0, a = t.length, o = e.items, l = En(e.effect.first), c, u = null, f, d = [], x = [], v, b, m, w;
  if (i)
    for (w = 0; w < a; w += 1)
      v = t[w], b = r(v, w), m = /** @type {EachItem} */
      o.get(b).e, (m.f & ot) === 0 && ((N = (T = m.nodes) == null ? void 0 : T.a) == null || N.measure(), (f ?? (f = /* @__PURE__ */ new Set())).add(m));
  for (w = 0; w < a; w += 1) {
    if (v = t[w], b = r(v, w), m = /** @type {EachItem} */
    o.get(b).e, e.outrogroups !== null)
      for (const Ce of e.outrogroups)
        Ce.pending.delete(m), Ce.done.delete(m);
    if ((m.f & ke) !== 0 && (ks(m), i && (($ = (A = m.nodes) == null ? void 0 : A.a) == null || $.unfix(), (f ?? (f = /* @__PURE__ */ new Set())).delete(m))), (m.f & ot) !== 0)
      if (m.f ^= ot, m === l)
        Ln(m, null, n);
      else {
        var h = u ? u.next : l;
        m === e.effect.last && (e.effect.last = m.prev), m.prev && (m.prev.next = m.next), m.next && (m.next.prev = m.prev), Nt(e, u, m), Nt(e, m, h), Ln(m, h, n), u = m, d = [], x = [], l = En(u.next);
        continue;
      }
    if (m !== l) {
      if (c !== void 0 && c.has(m)) {
        if (d.length < x.length) {
          var g = x[0], y;
          u = g.prev;
          var _ = d[0], k = d[d.length - 1];
          for (y = 0; y < d.length; y += 1)
            Ln(d[y], g, n);
          for (y = 0; y < x.length; y += 1)
            c.delete(x[y]);
          Nt(e, _.prev, k.next), Nt(e, u, _), Nt(e, k, g), l = g, u = k, w -= 1, d = [], x = [];
        } else
          c.delete(m), Ln(m, l, n), Nt(e, m.prev, m.next), Nt(e, m, u === null ? e.effect.first : u.next), Nt(e, u, m), u = m;
        continue;
      }
      for (d = [], x = []; l !== null && l !== m; )
        (c ?? (c = /* @__PURE__ */ new Set())).add(l), x.push(l), l = En(l.next);
      if (l === null)
        continue;
    }
    (m.f & ot) === 0 && d.push(m), u = m, l = En(m.next);
  }
  if (e.outrogroups !== null) {
    for (const Ce of e.outrogroups)
      Ce.pending.size === 0 && (lr(e, $s(Ce.done)), (te = e.outrogroups) == null || te.delete(Ce));
    e.outrogroups.size === 0 && (e.outrogroups = null);
  }
  if (l !== null || c !== void 0) {
    var C = [];
    if (c !== void 0)
      for (m of c)
        (m.f & ke) === 0 && C.push(m);
    for (; l !== null; )
      (l.f & ke) === 0 && l !== e.fallback && C.push(l), l = En(l.next);
    var E = C.length;
    if (E > 0) {
      var M = (s & Oi) !== 0 && a === 0 ? n : null;
      if (i) {
        for (w = 0; w < E; w += 1)
          (S = (F = C[w].nodes) == null ? void 0 : F.a) == null || S.measure();
        for (w = 0; w < E; w += 1)
          (he = (V = C[w].nodes) == null ? void 0 : V.a) == null || he.fix();
      }
      Wl(e, C, M);
    }
  }
  i && kt(() => {
    var Ce, kn;
    if (f !== void 0)
      for (m of f)
        (kn = (Ce = m.nodes) == null ? void 0 : Ce.a) == null || kn.apply();
  });
}
function jl(e, t, n, s, r, i, a, o) {
  var l = (a & ko) !== 0 ? (a & Co) === 0 ? /* @__PURE__ */ la(n, !1, !1) : Zt(n) : null, c = (a & Eo) !== 0 ? Zt(r) : null;
  return {
    v: l,
    i: c,
    e: Ve(() => (i(t, l ?? n, c ?? r, o), () => {
      e.delete(s);
    }))
  };
}
function Ln(e, t, n) {
  if (e.nodes)
    for (var s = e.nodes.start, r = e.nodes.end, i = t && (t.f & ot) === 0 ? (
      /** @type {EffectNodes} */
      t.nodes.start
    ) : n; s !== null; ) {
      var a = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ St(s)
      );
      if (i.before(s), s === r)
        return;
      s = a;
    }
}
function Nt(e, t, n) {
  t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
function Ia(e, t, n, s, r) {
  var o;
  U && Kn();
  var i = (o = t.$$slots) == null ? void 0 : o[n], a = !1;
  i === !0 && (i = t.children, a = !0), i === void 0 || i(e, a ? () => s : s);
}
function ve(e, t) {
  ga(() => {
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
      const r = Er("style");
      r.id = t.hash, r.textContent = t.code, s.appendChild(r);
    }
  });
}
const ni = [...` 	
\r\f \v\uFEFF`];
function Vl(e, t, n) {
  var s = e == null ? "" : "" + e;
  if (n) {
    for (var r of Object.keys(n))
      if (n[r])
        s = s ? s + " " + r : r;
      else if (s.length)
        for (var i = r.length, a = 0; (a = s.indexOf(r, a)) >= 0; ) {
          var o = a + i;
          (a === 0 || ni.includes(s[a - 1])) && (o === s.length || ni.includes(s[o])) ? s = (a === 0 ? "" : s.substring(0, a)) + s.substring(o + 1) : a = o;
        }
  }
  return s === "" ? null : s;
}
function Ul(e, t) {
  return e == null ? null : String(e);
}
function Ir(e, t, n, s, r, i) {
  var a = (
    /** @type {any} */
    e[Ks]
  );
  if (U || a !== n || a === void 0) {
    var o = Vl(n, s, i);
    (!U || o !== e.getAttribute("class")) && (o == null ? e.removeAttribute("class") : e.className = o), e[Ks] = n;
  } else if (i && r !== i)
    for (var l in i) {
      var c = !!i[l];
      (r == null || c !== !!r[l]) && e.classList.toggle(l, c);
    }
  return i;
}
function Ra(e, t, n, s) {
  var r = (
    /** @type {any} */
    e[Js]
  );
  if (U || r !== t) {
    var i = Ul(t);
    (!U || i !== e.getAttribute("style")) && (i == null ? e.removeAttribute("style") : e.style.cssText = i), e[Js] = t;
  }
  return s;
}
function Pa(e, t, n = !1) {
  if (e.multiple) {
    if (t == null)
      return;
    if (!br(t))
      return nl();
    for (var s of e.options)
      s.selected = t.includes(si(s));
    return;
  }
  for (s of e.options) {
    var r = si(s);
    if (kl(r, t)) {
      s.selected = !0;
      return;
    }
  }
  (!n || t !== void 0) && (e.selectedIndex = -1);
}
function Xl(e) {
  var t = new MutationObserver(() => {
    Pa(e, e.__value);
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
  }), Sr(() => {
    t.disconnect();
  });
}
function si(e) {
  return "__value" in e ? e.__value : e.value;
}
const Gl = Symbol("is custom element"), ql = Symbol("is html"), Yl = zi ? "link" : "LINK", Kl = zi ? "progress" : "PROGRESS";
function ft(e) {
  if (U) {
    var t = !1, n = () => {
      if (!t) {
        if (t = !0, e.hasAttribute("value")) {
          var s = e.value;
          se(e, "value", null), e.value = s;
        }
        if (e.hasAttribute("checked")) {
          var r = e.checked;
          se(e, "checked", null), e.checked = r;
        }
      }
    };
    e[Bi] = n, kt(n), El();
  }
}
function Ct(e, t) {
  var n = Rr(e);
  n.value === (n.value = // treat null and undefined the same for the initial value
  t ?? void 0) || // @ts-expect-error
  // `progress` elements always need their value set when it's `0`
  e.value === t && (t !== 0 || e.nodeName !== Kl) || (e.value = t ?? "");
}
function Da(e, t) {
  var n = Rr(e);
  n.checked !== (n.checked = // treat null and undefined the same for the initial value
  t ?? void 0) && (e.checked = t);
}
function Jl(e, t) {
  t ? e.hasAttribute("selected") || e.setAttribute("selected", "") : e.removeAttribute("selected");
}
function se(e, t, n, s) {
  var r = Rr(e);
  U && (r[t] = e.getAttribute(t), t === "src" || t === "srcset" || t === "href" && e.nodeName === Yl) || r[t] !== (r[t] = n) && (t === "loading" && (e[Ho] = n), n == null ? e.removeAttribute(t) : typeof n != "string" && Fa(e).includes(t) ? e[t] = n : e.setAttribute(t, n));
}
function ie(e, t, n) {
  var s = j, r = H;
  let i = U;
  U && et(!1), Me(null), Xe(null);
  try {
    // `style` should use `set_attribute` rather than the setter
    t !== "style" && // Don't compute setters for custom elements while they aren't registered yet,
    // because during their upgrade/instantiation they might add more setters.
    // Instead, fall back to a simple "an object, then set as property" heuristic.
    (cr.has(e.getAttribute("is") || e.nodeName) || // customElements may not be available in browser extension contexts
    !customElements || customElements.get(e.getAttribute("is") || e.nodeName.toLowerCase()) ? Fa(e).includes(t) : n && typeof n == "object") ? e[t] = n : se(e, t, n == null ? n : String(n));
  } finally {
    Me(s), Xe(r), i && et(!0);
  }
}
function Rr(e) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    e[is] ?? (e[is] = {
      [Gl]: e.nodeName.includes("-"),
      [ql]: e.namespaceURI === Lo
    })
  );
}
var cr = /* @__PURE__ */ new Map();
function Fa(e) {
  var t = e.getAttribute("is") || e.nodeName, n = cr.get(t);
  if (n) return n;
  cr.set(t, n = []);
  for (var s, r = e, i = Element.prototype; i !== r; ) {
    s = Ro(r);
    for (var a in s)
      s[a].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      a !== "innerHTML" && a !== "textContent" && a !== "innerText" && n.push(a);
    r = Ri(r);
  }
  return n;
}
function Hs(e, t) {
  return e === t || (e == null ? void 0 : e[Gt]) === t;
}
function Pr(e = {}, t, n, s) {
  var r = (
    /** @type {ComponentContext} */
    Ee.r
  ), i = (
    /** @type {Effect} */
    H
  );
  return ga(() => {
    var a, o;
    return Nr(() => {
      a = o, o = [], Or(() => {
        Hs(n(...o), e) || (t(e, ...o), a && Hs(n(...a), e) && t(null, ...a));
      });
    }), () => {
      let l = i;
      for (; l !== r && l.parent !== null && l.parent.f & Ys; )
        l = l.parent;
      const c = () => {
        o && Hs(n(...o), e) && t(null, ...o);
      }, u = l.teardown;
      l.teardown = () => {
        c(), u == null || u();
      };
    };
  }), e;
}
function L(e, t, n, s) {
  var y;
  var r = !0, i = (n & Ao) !== 0, a = (n & $o) !== 0, o = (
    /** @type {V} */
    s
  ), l = !0, c = (
    /** @type {Derived<V> | undefined} */
    void 0
  ), u = () => a && r ? (c ?? (c = /* @__PURE__ */ Fn(
    /** @type {() => V} */
    s
  )), R(c)) : (l && (l = !1, o = a ? Or(
    /** @type {() => V} */
    s
  ) : (
    /** @type {V} */
    s
  )), o);
  let f;
  if (i) {
    var d = Gt in e || Fi in e;
    f = ((y = Xt(e, t)) == null ? void 0 : y.set) ?? (d && t in e ? (_) => e[t] = _ : void 0);
  }
  var x, v = !1;
  i ? [x, v] = cl(() => (
    /** @type {V} */
    e[t]
  )) : x = /** @type {V} */
  e[t], x === void 0 && s !== void 0 && (x = u(), f && (Ko(), f(x)));
  var b;
  if (b = () => {
    var _ = (
      /** @type {V} */
      e[t]
    );
    return _ === void 0 ? u() : (l = !0, _);
  }, (n & No) === 0)
    return b;
  if (f) {
    var m = e.$$legacy;
    return (
      /** @type {() => V} */
      (function(_, k) {
        return arguments.length > 0 ? ((!k || m || v) && f(k ? b() : _), _) : b();
      })
    );
  }
  var w = !1, h = ((n & So) !== 0 ? Fn : Qi)(() => (w = !1, b()));
  i && R(h);
  var g = (
    /** @type {Effect} */
    H
  );
  return (
    /** @type {() => V} */
    (function(_, k) {
      if (arguments.length > 0) {
        const C = k ? R(h) : i ? wt(_) : _;
        return Pe(h, C), w = !0, o !== void 0 && (o = C), _;
      }
      return Tt && w || (g.f & De) !== 0 ? h.v : R(h);
    })
  );
}
function Zl(e) {
  return new Ql(e);
}
var yt, je;
class Ql {
  /**
   * @param {ComponentConstructorOptions & {
   *  component: any;
   * }} options
   */
  constructor(t) {
    /** @type {any} */
    P(this, yt);
    /** @type {Record<string, any>} */
    P(this, je);
    var i;
    var n = /* @__PURE__ */ new Map(), s = (a, o) => {
      var l = /* @__PURE__ */ la(o, !1, !1);
      return n.set(a, l), l;
    };
    const r = new Proxy(
      { ...t.props || {}, $$events: {} },
      {
        get(a, o) {
          return R(n.get(o) ?? s(o, Reflect.get(a, o)));
        },
        has(a, o) {
          return o === Fi ? !0 : (R(n.get(o) ?? s(o, Reflect.get(a, o))), Reflect.has(a, o));
        },
        set(a, o, l) {
          return Pe(n.get(o) ?? s(o, l), l), Reflect.set(a, o, l);
        }
      }
    );
    I(this, je, (t.hydrate ? Bl : Lr)(t.component, {
      target: t.target,
      anchor: t.anchor,
      props: r,
      context: t.context,
      intro: t.intro ?? !1,
      recover: t.recover,
      transformError: t.transformError
    })), (!((i = t == null ? void 0 : t.props) != null && i.$$host) || t.sync === !1) && O(), I(this, yt, r.$$events);
    for (const a of Object.keys(p(this, je)))
      a === "$set" || a === "$destroy" || a === "$on" || gs(this, a, {
        get() {
          return p(this, je)[a];
        },
        /** @param {any} value */
        set(o) {
          p(this, je)[a] = o;
        },
        enumerable: !0
      });
    p(this, je).$set = /** @param {Record<string, any>} next */
    (a) => {
      Object.assign(r, a);
    }, p(this, je).$destroy = () => {
      Ma(p(this, je));
    };
  }
  /** @param {Record<string, any>} props */
  $set(t) {
    p(this, je).$set(t);
  }
  /**
   * @param {string} event
   * @param {(...args: any[]) => any} callback
   * @returns {any}
   */
  $on(t, n) {
    p(this, yt)[t] = p(this, yt)[t] || [];
    const s = (...r) => n.call(this, ...r);
    return p(this, yt)[t].push(s), () => {
      p(this, yt)[t] = p(this, yt)[t].filter(
        /** @param {any} fn */
        (r) => r !== s
      );
    };
  }
  $destroy() {
    p(this, je).$destroy();
  }
}
yt = new WeakMap(), je = new WeakMap();
let Ba;
typeof HTMLElement == "function" && (Ba = class extends HTMLElement {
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
          const a = Er("slot");
          r !== "default" && (a.name = r), Y(i, a);
        };
      };
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const n = {}, s = ec(this);
      for (const r of this.$$s)
        r in s && (r === "default" && !this.$$d.children ? (this.$$d.children = t(r), n.default = !0) : n[r] = t(r));
      for (const r of this.attributes) {
        const i = this.$$g_p(r.name);
        i in this.$$d || (this.$$d[i] = fs(i, r.value, this.$$p_d, "toProp"));
      }
      for (const r in this.$$p_d)
        !(r in this.$$d) && this[r] !== void 0 && (this.$$d[r] = this[r], delete this[r]);
      this.$$c = Zl({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: n,
          $$host: this
        }
      }), this.$$me = Sl(() => {
        Nr(() => {
          var r;
          this.$$r = !0;
          for (const i of vs(this.$$c)) {
            if (!((r = this.$$p_d[i]) != null && r.reflect)) continue;
            this.$$d[i] = this.$$c[i];
            const a = fs(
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
    this.$$r || (t = this.$$g_p(t), this.$$d[t] = fs(t, s, this.$$p_d, "toProp"), (r = this.$$c) == null || r.$set({ [t]: this.$$d[t] }));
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
    return vs(this.$$p_d).find(
      (n) => this.$$p_d[n].attribute === t || !this.$$p_d[n].attribute && n.toLowerCase() === t
    ) || t;
  }
});
function fs(e, t, n, s) {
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
function ec(e) {
  const t = {};
  return e.childNodes.forEach((n) => {
    t[
      /** @type {Element} node */
      n.slot || "default"
    ] = !0;
  }), t;
}
function ge(e, t, n, s, r, i) {
  let a = class extends Ba {
    constructor() {
      super(e, n, r), this.$$p_d = t;
    }
    static get observedAttributes() {
      return vs(t).map(
        (o) => (t[o].attribute || o).toLowerCase()
      );
    }
  };
  return vs(t).forEach((o) => {
    gs(a.prototype, o, {
      get() {
        return this.$$c && o in this.$$c ? this.$$c[o] : this.$$d[o];
      },
      set(l) {
        var f;
        l = fs(o, l, t), this.$$d[o] = l;
        var c = this.$$c;
        if (c) {
          var u = (f = Xt(c, o)) == null ? void 0 : f.get;
          u ? c[o] = l : c.$set({ [o]: l });
        }
      }
    });
  }), s.forEach((o) => {
    gs(a.prototype, o, {
      get() {
        var l;
        return (l = this.$$c) == null ? void 0 : l[o];
      }
    });
  }), e.element = /** @type {any} */
  a, a;
}
var tc = /* @__PURE__ */ Z('<span class="lbl"> </span>'), nc = /* @__PURE__ */ Z('<label class="xi-slider svelte-ayba00"><!> <input type="range" class="svelte-ayba00"/> <span class="val svelte-ayba00"> </span></label>');
const sc = {
  hash: "svelte-ayba00",
  code: '.xi-slider.svelte-ayba00 {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}input[type="range"].svelte-ayba00 {accent-color:var(--xi-accent, #3b82f6);vertical-align:middle;}.val.svelte-ayba00 {min-width:2.5em;text-align:right;font-variant-numeric:tabular-nums;}'
};
function rc(e, t) {
  fe(t, !0), ve(e, sc);
  let n = L(t, "value", 15, 0), s = L(t, "min", 7, 0), r = L(t, "max", 7, 100), i = L(t, "step", 7, 1), a = L(t, "label", 7, ""), o = L(t, "disabled", 7, !1);
  const l = t.$$host, c = (g) => l.dispatchEvent(new CustomEvent(g, { detail: { value: n() }, bubbles: !0, composed: !0 }));
  function u(g) {
    n(Number(g.target.value)), c("input");
  }
  function f(g) {
    n(Number(g.target.value)), c("change");
  }
  var d = {
    get value() {
      return n();
    },
    set value(g = 0) {
      n(g), O();
    },
    get min() {
      return s();
    },
    set min(g = 0) {
      s(g), O();
    },
    get max() {
      return r();
    },
    set max(g = 100) {
      r(g), O();
    },
    get step() {
      return i();
    },
    set step(g = 1) {
      i(g), O();
    },
    get label() {
      return a();
    },
    set label(g = "") {
      a(g), O();
    },
    get disabled() {
      return o();
    },
    set disabled(g = !1) {
      o(g), O();
    }
  }, x = nc(), v = W(x);
  {
    var b = (g) => {
      var y = tc(), _ = W(y, !0);
      B(y), q(() => ae(_, a())), Y(g, y);
    };
    ht(v, (g) => {
      a() && g(b);
    });
  }
  var m = G(v, 2);
  ft(m);
  var w = G(m, 2), h = W(w, !0);
  return B(w), B(x), q(() => {
    se(m, "min", s()), se(m, "max", r()), se(m, "step", i()), Ct(m, n()), m.disabled = o(), ae(h, n());
  }), X("input", m, u), X("change", m, f), Y(e, x), de(d);
}
Be(["input", "change"]);
customElements.define("xi-slider", ge(
  rc,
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
let ye = null, _e = null;
const ic = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "±", "0", "."];
function ac(e) {
  if (ye && ye.ownerDocument === e) return ye;
  ye = e.createElement("div"), ye.className = "xi-numpad", ye.setAttribute("role", "dialog"), ye.setAttribute("aria-label", "numeric keypad"), ye.style.cssText = [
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
  const i = (c, u, f) => {
    const d = e.createElement("button");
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
  for (const c of ic) r.appendChild(i(c, "xi-numpad-key", () => ri(c, s)));
  const a = e.createElement("div");
  a.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:0.4rem;margin-top:0.4rem", a.appendChild(i("⌫", "xi-numpad-back", () => ri("back", s)));
  const o = i("Cancel", "xi-numpad-cancel", () => Es()), l = i("OK", "xi-numpad-ok", () => oc());
  return l.style.background = "var(--xi-accent,#3b82f6)", l.style.color = "#fff", a.appendChild(o), a.appendChild(l), t.append(n, s, r, a), ye.appendChild(t), ye.addEventListener("click", (c) => {
    c.target === ye && Es();
  }), e.body.appendChild(ye), ye._parts = { cap: n, disp: s }, ye;
}
function ri(e, t) {
  _e && (e === "back" ? _e.buf = _e.buf.slice(0, -1) : e === "±" ? _e.buf = _e.buf.startsWith("-") ? _e.buf.slice(1) : "-" + _e.buf : e === "." && _e.buf.includes(".") || (_e.buf += e), t.textContent = _e.buf || "0");
}
function Es() {
  ye && (ye.style.display = "none"), _e = null;
}
function oc() {
  if (!_e) return;
  const { buf: e, min: t, max: n, onCommit: s } = _e;
  let r = Number(e);
  if (e === "" || e === "-" || Number.isNaN(r)) return Es();
  t != null && r < t && (r = t), n != null && r > n && (r = n), Es(), s == null || s(r);
}
function za(e = {}) {
  const t = e.document || globalThis.document;
  if (!t || !t.body) return !1;
  const n = ac(t);
  return _e = {
    buf: e.value == null || e.value === "" ? "" : String(e.value),
    min: e.min,
    max: e.max,
    onCommit: e.onCommit
  }, n._parts.cap.textContent = e.label || "", n._parts.disp.textContent = _e.buf || "0", n.style.display = "flex", !0;
}
var lc = /* @__PURE__ */ Z('<span class="lbl"> </span>'), cc = /* @__PURE__ */ Z('<label class="xi-number svelte-1gtvx4w"><!> <input type="number" class="svelte-1gtvx4w"/></label>');
const uc = {
  hash: "svelte-1gtvx4w",
  code: ".xi-number.svelte-1gtvx4w {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}input.svelte-1gtvx4w {width:6em;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);accent-color:var(--xi-accent, #3b82f6);}input.svelte-1gtvx4w:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function fc(e, t) {
  fe(t, !0), ve(e, uc);
  let n = L(t, "value", 15, 0), s = L(t, "min", 7), r = L(t, "max", 7), i = L(t, "step", 7, 1), a = L(t, "label", 7, ""), o = L(t, "disabled", 7, !1), l = L(t, "numpad", 7, !1);
  const c = t.$$host, u = (y) => c.dispatchEvent(new CustomEvent(y, { detail: { value: n() }, bubbles: !0, composed: !0 })), f = (y) => y.target.value === "" ? null : Number(y.target.value);
  function d(y) {
    n(f(y)), u("input");
  }
  function x(y) {
    n(f(y)), u("change");
  }
  function v() {
    o() || l() === !1 || l() === void 0 || za({
      value: n(),
      min: s(),
      max: r(),
      label: a(),
      onCommit: (y) => {
        n(y), u("change");
      }
    });
  }
  var b = {
    get value() {
      return n();
    },
    set value(y = 0) {
      n(y), O();
    },
    get min() {
      return s();
    },
    set min(y) {
      s(y), O();
    },
    get max() {
      return r();
    },
    set max(y) {
      r(y), O();
    },
    get step() {
      return i();
    },
    set step(y = 1) {
      i(y), O();
    },
    get label() {
      return a();
    },
    set label(y = "") {
      a(y), O();
    },
    get disabled() {
      return o();
    },
    set disabled(y = !1) {
      o(y), O();
    },
    get numpad() {
      return l();
    },
    set numpad(y = !1) {
      l(y), O();
    }
  }, m = cc(), w = W(m);
  {
    var h = (y) => {
      var _ = lc(), k = W(_, !0);
      B(_), q(() => ae(k, a())), Y(y, _);
    };
    ht(w, (y) => {
      a() && y(h);
    });
  }
  var g = G(w, 2);
  return ft(g), B(m), q(() => {
    se(g, "min", s()), se(g, "max", r()), se(g, "step", i()), Ct(g, n()), g.disabled = o();
  }), X("input", g, d), X("change", g, x), Rs("focus", g, v), Y(e, m), de(b);
}
Be(["input", "change"]);
customElements.define("xi-number", ge(
  fc,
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
var dc = /* @__PURE__ */ Z('<span class="lbl"> </span>'), hc = /* @__PURE__ */ Z('<div class="xi-stepper svelte-1p0cy8a"><!> <div class="grp svelte-1p0cy8a"><button type="button" class="pm svelte-1p0cy8a" aria-label="decrement">−</button> <input type="number" class="svelte-1p0cy8a"/> <button type="button" class="pm svelte-1p0cy8a" aria-label="increment">+</button></div></div>');
const pc = {
  hash: "svelte-1p0cy8a",
  code: `.xi-stepper.svelte-1p0cy8a {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.grp.svelte-1p0cy8a {display:inline-flex;align-items:stretch;}.pm.svelte-1p0cy8a {
    /* big hit targets: kiosk/touch first */min-width:2.2rem;min-height:2.2rem;font-size:1.1rem;line-height:1;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);cursor:pointer;}.pm.svelte-1p0cy8a:first-child {border-radius:var(--xi-radius, 3px) 0 0 var(--xi-radius, 3px);}.pm.svelte-1p0cy8a:last-child  {border-radius:0 var(--xi-radius, 3px) var(--xi-radius, 3px) 0;}.pm.svelte-1p0cy8a:disabled {opacity:0.5;cursor:default;}input.svelte-1p0cy8a {width:4.5em;text-align:center;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-left:0;border-right:0;accent-color:var(--xi-accent, #3b82f6);-moz-appearance:textfield;}input.svelte-1p0cy8a::-webkit-outer-spin-button, input.svelte-1p0cy8a::-webkit-inner-spin-button {-webkit-appearance:none;margin:0;   /* our own +/- replace the native spinners */}input.svelte-1p0cy8a:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}`
};
function mc(e, t) {
  fe(t, !0), ve(e, pc);
  let n = L(t, "value", 15, 0), s = L(t, "min", 7), r = L(t, "max", 7), i = L(t, "step", 7, 1), a = L(t, "label", 7, ""), o = L(t, "disabled", 7, !1), l = L(t, "numpad", 7, !0);
  const c = t.$$host, u = () => c.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 })), f = (E) => (s() != null && E < s() && (E = s()), r() != null && E > r() && (E = r()), E), d = (E) => {
    const M = Number(i()) || 1, T = s() != null ? Number(s()) : 0;
    return f(T + Math.round((E - T) / M) * M);
  };
  function x(E) {
    o() || (n(d(Number(n() || 0) + E * (Number(i()) || 1))), u());
  }
  function v(E) {
    const M = E.target.value === "" ? null : Number(E.target.value);
    n(M == null ? M : d(M)), u();
  }
  function b() {
    o() || !l() || za({
      value: n(),
      min: s(),
      max: r(),
      label: a(),
      onCommit: (E) => {
        n(d(Number(E))), u();
      }
    });
  }
  var m = {
    get value() {
      return n();
    },
    set value(E = 0) {
      n(E), O();
    },
    get min() {
      return s();
    },
    set min(E) {
      s(E), O();
    },
    get max() {
      return r();
    },
    set max(E) {
      r(E), O();
    },
    get step() {
      return i();
    },
    set step(E = 1) {
      i(E), O();
    },
    get label() {
      return a();
    },
    set label(E = "") {
      a(E), O();
    },
    get disabled() {
      return o();
    },
    set disabled(E = !1) {
      o(E), O();
    },
    get numpad() {
      return l();
    },
    set numpad(E = !0) {
      l(E), O();
    }
  }, w = hc(), h = W(w);
  {
    var g = (E) => {
      var M = dc(), T = W(M, !0);
      B(M), q(() => ae(T, a())), Y(E, M);
    };
    ht(h, (E) => {
      a() && E(g);
    });
  }
  var y = G(h, 2), _ = W(y), k = G(_, 2);
  ft(k);
  var C = G(k, 2);
  return B(y), B(w), q(() => {
    _.disabled = o(), se(k, "min", s()), se(k, "max", r()), se(k, "step", i()), Ct(k, n()), k.disabled = o(), C.disabled = o();
  }), X("click", _, () => x(-1)), X("change", k, v), Rs("focus", k, b), X("click", C, () => x(1)), Y(e, w), de(m);
}
Be(["click", "change"]);
customElements.define("xi-stepper", ge(
  mc,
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
var vc = /* @__PURE__ */ Z('<div class="head svelte-149masm"><span class="lbl"> </span><span class="val svelte-149masm"> </span></div>'), gc = /* @__PURE__ */ Z('<div><!> <div class="track svelte-149masm"><div class="fill svelte-149masm"></div> <input class="h lo svelte-149masm" type="range"/> <input class="h hi svelte-149masm" type="range"/></div></div>');
const bc = {
  hash: "svelte-149masm",
  code: `.xi-range.svelte-149masm {display:block;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-149masm {display:flex;justify-content:space-between;margin-bottom:0.3rem;}.val.svelte-149masm {color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}.track.svelte-149masm {position:relative;height:1.6rem;}.track.svelte-149masm::before {content:"";position:absolute;left:0;right:0;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-border, #ccc);}.fill.svelte-149masm {position:absolute;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-accent, #3b82f6);}
  /* Two natives stacked on one track; only the thumbs take pointer events, so
     each handle stays independently draggable. */.h.svelte-149masm {position:absolute;left:0;right:0;top:0;width:100%;margin:0;height:1.6rem;background:none;pointer-events:none;-webkit-appearance:none;appearance:none;}.h.svelte-149masm::-webkit-slider-thumb {-webkit-appearance:none;pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;background:var(--xi-accent, #3b82f6);border:2px solid var(--xi-bg, #fff);cursor:pointer;}.h.svelte-149masm::-moz-range-thumb {pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;border:2px solid var(--xi-bg, #fff);background:var(--xi-accent, #3b82f6);cursor:pointer;}.disabled.svelte-149masm {opacity:0.5;}`
};
function yc(e, t) {
  fe(t, !0), ve(e, bc);
  let n = L(t, "low", 15, 0), s = L(t, "high", 15, 100), r = L(t, "min", 7, 0), i = L(t, "max", 7, 100), a = L(t, "step", 7, 1), o = L(t, "label", 7, ""), l = L(t, "disabled", 7, !1);
  const c = t.$$host, u = () => c.dispatchEvent(new CustomEvent("change", {
    detail: {
      low: n(),
      high: s(),
      value: { low: n(), high: s() }
    },
    bubbles: !0,
    composed: !0
  })), f = (E) => Math.min(Math.max(Number(E), Number(r())), Number(i()));
  function d(E) {
    n(Math.min(f(E.target.value), Number(s()))), u();
  }
  function x(E) {
    s(Math.max(f(E.target.value), Number(n()))), u();
  }
  const v = (E) => {
    const M = Number(i()) - Number(r());
    return M > 0 ? (Number(E) - Number(r())) / M * 100 : 0;
  };
  var b = {
    get low() {
      return n();
    },
    set low(E = 0) {
      n(E), O();
    },
    get high() {
      return s();
    },
    set high(E = 100) {
      s(E), O();
    },
    get min() {
      return r();
    },
    set min(E = 0) {
      r(E), O();
    },
    get max() {
      return i();
    },
    set max(E = 100) {
      i(E), O();
    },
    get step() {
      return a();
    },
    set step(E = 1) {
      a(E), O();
    },
    get label() {
      return o();
    },
    set label(E = "") {
      o(E), O();
    },
    get disabled() {
      return l();
    },
    set disabled(E = !1) {
      l(E), O();
    }
  }, m = gc();
  let w;
  var h = W(m);
  {
    var g = (E) => {
      var M = vc(), T = W(M), N = W(T, !0);
      B(T);
      var A = G(T), $ = W(A);
      B(A), B(M), q(() => {
        ae(N, o()), ae($, `${n() ?? ""} – ${s() ?? ""}`);
      }), Y(E, M);
    };
    ht(h, (E) => {
      o() && E(g);
    });
  }
  var y = G(h, 2), _ = W(y), k = G(_, 2);
  ft(k);
  var C = G(k, 2);
  return ft(C), B(y), B(m), q(
    (E, M) => {
      w = Ir(m, 1, "xi-range svelte-149masm", null, w, { disabled: l() }), Ra(_, `left:${E ?? ""}%; right:${M ?? ""}%`), se(k, "min", r()), se(k, "max", i()), se(k, "step", a()), Ct(k, n()), k.disabled = l(), se(k, "aria-label", `${o() ?? ""} low`), se(C, "min", r()), se(C, "max", i()), se(C, "step", a()), Ct(C, s()), C.disabled = l(), se(C, "aria-label", `${o() ?? ""} high`);
    },
    [() => v(n()), () => 100 - v(s())]
  ), X("input", k, d), X("input", C, x), Y(e, m), de(b);
}
Be(["input"]);
customElements.define("xi-range", ge(
  yc,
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
var xc = /* @__PURE__ */ Z('<span class="lbl"> </span>'), wc = /* @__PURE__ */ Z('<label class="xi-toggle svelte-1wgpv5v"><input type="checkbox" class="svelte-1wgpv5v"/> <!></label>');
const _c = {
  hash: "svelte-1wgpv5v",
  code: ".xi-toggle.svelte-1wgpv5v {display:inline-flex;align-items:center;gap:0.4rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);cursor:pointer;}input.svelte-1wgpv5v {accent-color:var(--xi-accent, #3b82f6);}"
};
function kc(e, t) {
  fe(t, !0), ve(e, _c);
  let n = L(t, "value", 15, !1), s = L(t, "label", 7, ""), r = L(t, "disabled", 7, !1);
  const i = t.$$host;
  function a(d) {
    n(d.target.checked), i.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var o = {
    get value() {
      return n();
    },
    set value(d = !1) {
      n(d), O();
    },
    get label() {
      return s();
    },
    set label(d = "") {
      s(d), O();
    },
    get disabled() {
      return r();
    },
    set disabled(d = !1) {
      r(d), O();
    }
  }, l = wc(), c = W(l);
  ft(c);
  var u = G(c, 2);
  {
    var f = (d) => {
      var x = xc(), v = W(x, !0);
      B(x), q(() => ae(v, s())), Y(d, x);
    };
    ht(u, (d) => {
      s() && d(f);
    });
  }
  return B(l), q(() => {
    Da(c, n()), c.disabled = r();
  }), X("change", c, a), Y(e, l), de(o);
}
Be(["change"]);
customElements.define("xi-toggle", ge(
  kc,
  {
    value: { reflect: !0, type: "Boolean" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
function Wa(e) {
  let t = e;
  if (typeof e == "string")
    try {
      t = JSON.parse(e);
    } catch {
      t = [];
    }
  return Array.isArray(t) ? t.map((n) => n && typeof n == "object" ? { value: n.value, label: n.label ?? String(n.value) } : { value: n, label: String(n) }) : [];
}
var Ec = /* @__PURE__ */ Z('<span class="lbl"> </span>'), Tc = /* @__PURE__ */ Z('<label class="opt svelte-e7v234"><input type="radio" class="svelte-e7v234"/> <span> </span></label>'), Cc = /* @__PURE__ */ Z('<div class="xi-radio svelte-e7v234" role="radiogroup"><!> <!></div>');
const Sc = {
  hash: "svelte-e7v234",
  code: ".xi-radio.svelte-e7v234 {display:inline-flex;align-items:center;gap:0.75rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}.opt.svelte-e7v234 {display:inline-flex;align-items:center;gap:0.25rem;cursor:pointer;}input.svelte-e7v234 {accent-color:var(--xi-accent, #3b82f6);}"
};
function Nc(e, t) {
  fe(t, !0), ve(e, Sc);
  let n = L(t, "value", 15, ""), s = L(t, "options", 23, () => []), r = L(t, "label", 7, ""), i = L(t, "disabled", 7, !1), a = L(t, "name", 7, "xi-radio");
  const o = t.$$host, l = /* @__PURE__ */ Dt(() => Wa(s()));
  function c(b) {
    n(b), o.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var u = {
    get value() {
      return n();
    },
    set value(b = "") {
      n(b), O();
    },
    get options() {
      return s();
    },
    set options(b = []) {
      s(b), O();
    },
    get label() {
      return r();
    },
    set label(b = "") {
      r(b), O();
    },
    get disabled() {
      return i();
    },
    set disabled(b = !1) {
      i(b), O();
    },
    get name() {
      return a();
    },
    set name(b = "xi-radio") {
      a(b), O();
    }
  }, f = Cc(), d = W(f);
  {
    var x = (b) => {
      var m = Ec(), w = W(m, !0);
      B(m), q(() => ae(w, r())), Y(b, m);
    };
    ht(d, (b) => {
      r() && b(x);
    });
  }
  var v = G(d, 2);
  return La(v, 17, () => R(l), Oa, (b, m) => {
    var w = Tc(), h = W(w);
    ft(h);
    var g = G(h, 2), y = W(g, !0);
    B(g), B(w), q(() => {
      se(h, "name", a()), Ct(h, R(m).value), Da(h, R(m).value === n()), h.disabled = i(), ae(y, R(m).label);
    }), X("change", h, () => c(R(m).value)), Y(b, w);
  }), B(f), Y(e, f), de(u);
}
Be(["change"]);
customElements.define("xi-radio", ge(
  Nc,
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
var Ac = /* @__PURE__ */ Z('<span class="lbl"> </span>'), $c = /* @__PURE__ */ Z("<option> </option>"), Mc = /* @__PURE__ */ Z('<label class="xi-dropdown svelte-1qytueg"><!> <select class="svelte-1qytueg"></select></label>');
const Oc = {
  hash: "svelte-1qytueg",
  code: ".xi-dropdown.svelte-1qytueg {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}select.svelte-1qytueg {padding:0.15rem 0.3rem;}"
};
function Lc(e, t) {
  fe(t, !0), ve(e, Oc);
  let n = L(t, "value", 15, ""), s = L(t, "options", 23, () => []), r = L(t, "label", 7, ""), i = L(t, "disabled", 7, !1);
  const a = t.$$host, o = /* @__PURE__ */ Dt(() => Wa(s()));
  function l(b) {
    n(b.target.value), a.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var c = {
    get value() {
      return n();
    },
    set value(b = "") {
      n(b), O();
    },
    get options() {
      return s();
    },
    set options(b = []) {
      s(b), O();
    },
    get label() {
      return r();
    },
    set label(b = "") {
      r(b), O();
    },
    get disabled() {
      return i();
    },
    set disabled(b = !1) {
      i(b), O();
    }
  }, u = Mc(), f = W(u);
  {
    var d = (b) => {
      var m = Ac(), w = W(m, !0);
      B(m), q(() => ae(w, r())), Y(b, m);
    };
    ht(f, (b) => {
      r() && b(d);
    });
  }
  var x = G(f, 2);
  La(x, 21, () => R(o), Oa, (b, m) => {
    var w = $c(), h = W(w, !0);
    B(w);
    var g = {};
    q(() => {
      Jl(w, R(m).value === n()), ae(h, R(m).label), g !== (g = R(m).value) && (w.value = (w.__value = R(m).value) ?? "");
    }), Y(b, w);
  }), B(x);
  var v;
  return Xl(x), B(u), q(() => {
    x.disabled = i(), v !== (v = n()) && (x.value = (x.__value = n()) ?? "", Pa(x, n()));
  }), X("change", x, l), Y(e, u), de(c);
}
Be(["change"]);
customElements.define("xi-dropdown", ge(
  Lc,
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
var Ic = /* @__PURE__ */ Z('<input class="xi-text svelte-ziilla" type="text"/>');
const Rc = {
  hash: "svelte-ziilla",
  code: ".xi-text.svelte-ziilla {box-sizing:border-box;width:100%;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.3em 0.5em;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.xi-text.svelte-ziilla:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function Pc(e, t) {
  fe(t, !0), ve(e, Rc);
  let n = L(t, "value", 15, ""), s = L(t, "placeholder", 7, ""), r = L(t, "disabled", 7, !1);
  const i = t.$$host, a = (f) => i.dispatchEvent(new CustomEvent(f, { detail: { value: n() }, bubbles: !0, composed: !0 }));
  function o(f) {
    n(f.target.value), a("input");
  }
  function l(f) {
    n(f.target.value), a("change");
  }
  var c = {
    get value() {
      return n();
    },
    set value(f = "") {
      n(f), O();
    },
    get placeholder() {
      return s();
    },
    set placeholder(f = "") {
      s(f), O();
    },
    get disabled() {
      return r();
    },
    set disabled(f = !1) {
      r(f), O();
    }
  }, u = Ic();
  return ft(u), q(() => {
    Ct(u, n()), se(u, "placeholder", s()), u.disabled = r();
  }), X("input", u, o), X("change", u, l), Y(e, u), de(c);
}
Be(["input", "change"]);
customElements.define("xi-text", ge(Pc, { value: { reflect: !0 }, placeholder: {}, disabled: {} }, [], [], { mode: "open" }));
var Dc = /* @__PURE__ */ Z('<span class="lbl"> </span>'), Fc = /* @__PURE__ */ Z('<label class="xi-file svelte-1if66th"><!> <span class="wrap svelte-1if66th"><input type="text" placeholder="path…" class="svelte-1if66th"/> <button type="button" class="svelte-1if66th">Browse…</button></span></label>');
const Bc = {
  hash: "svelte-1if66th",
  code: ".xi-file.svelte-1if66th {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-1if66th {display:inline-flex;align-items:stretch;gap:0.3rem;min-width:0;}input.svelte-1if66th {flex:1;min-width:0;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}input.svelte-1if66th:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}button.svelte-1if66th {min-height:2.2rem;padding:0 0.7rem;cursor:pointer;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}button.svelte-1if66th:disabled {opacity:0.5;cursor:default;}"
};
function zc(e, t) {
  fe(t, !0), ve(e, Bc);
  let n = L(t, "value", 15, ""), s = L(t, "label", 7, ""), r = L(t, "disabled", 7, !1), i = L(t, "accept", 7, "");
  const a = t.$$host, o = (w, h) => a.dispatchEvent(new CustomEvent(w, { detail: h, bubbles: !0, composed: !0 }));
  function l(w) {
    n(w.target.value), o("change", { value: n() });
  }
  function c() {
    r() || o("browse", { value: n(), accept: i() });
  }
  var u = {
    get value() {
      return n();
    },
    set value(w = "") {
      n(w), O();
    },
    get label() {
      return s();
    },
    set label(w = "") {
      s(w), O();
    },
    get disabled() {
      return r();
    },
    set disabled(w = !1) {
      r(w), O();
    },
    get accept() {
      return i();
    },
    set accept(w = "") {
      i(w), O();
    }
  }, f = Fc(), d = W(f);
  {
    var x = (w) => {
      var h = Dc(), g = W(h, !0);
      B(h), q(() => ae(g, s())), Y(w, h);
    };
    ht(d, (w) => {
      s() && w(x);
    });
  }
  var v = G(d, 2), b = W(v);
  ft(b);
  var m = G(b, 2);
  return B(v), B(f), q(() => {
    Ct(b, n()), b.disabled = r(), m.disabled = r();
  }), X("change", b, l), X("click", m, c), Y(e, f), de(u);
}
Be(["change", "click"]);
customElements.define("xi-file", ge(
  zc,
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
var Wc = /* @__PURE__ */ Z('<span class="lbl"> </span>'), Hc = /* @__PURE__ */ Z('<label class="xi-color svelte-hifq2s"><!> <span class="wrap svelte-hifq2s"><input type="color" class="svelte-hifq2s"/> <code class="hex svelte-hifq2s"> </code></span></label>');
const jc = {
  hash: "svelte-hifq2s",
  code: `.xi-color.svelte-hifq2s {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-hifq2s {display:inline-flex;align-items:center;gap:0.4rem;}input[type="color"].svelte-hifq2s {
    /* a big square swatch — touch-friendly, and reads as a colour, not a field */width:2.2rem;height:2.2rem;padding:0;cursor:pointer;background:none;border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.hex.svelte-hifq2s {font-variant-numeric:tabular-nums;opacity:0.8;}`
};
function Vc(e, t) {
  fe(t, !0), ve(e, jc);
  let n = L(t, "value", 15, "#000000"), s = L(t, "label", 7, ""), r = L(t, "disabled", 7, !1);
  const i = t.$$host, a = (w) => i.dispatchEvent(new CustomEvent(w, { detail: { value: n() }, bubbles: !0, composed: !0 }));
  function o(w) {
    n(w.target.value), a("input");
  }
  function l(w) {
    n(w.target.value), a("change");
  }
  var c = {
    get value() {
      return n();
    },
    set value(w = "#000000") {
      n(w), O();
    },
    get label() {
      return s();
    },
    set label(w = "") {
      s(w), O();
    },
    get disabled() {
      return r();
    },
    set disabled(w = !1) {
      r(w), O();
    }
  }, u = Hc(), f = W(u);
  {
    var d = (w) => {
      var h = Wc(), g = W(h, !0);
      B(h), q(() => ae(g, s())), Y(w, h);
    };
    ht(f, (w) => {
      s() && w(d);
    });
  }
  var x = G(f, 2), v = W(x);
  ft(v);
  var b = G(v, 2), m = W(b, !0);
  return B(b), B(x), B(u), q(() => {
    Ct(v, n()), v.disabled = r(), ae(m, n());
  }), X("input", v, o), X("change", v, l), Y(e, u), de(c);
}
Be(["input", "change"]);
customElements.define("xi-color", ge(
  Vc,
  {
    value: { reflect: !0, type: "String" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
function Ha() {
  return { scale: 1, panX: 0, panY: 0, imgW: 0, imgH: 0, viewW: 0, viewH: 0 };
}
function Dr(e, t, n) {
  return { x: (t - e.panX) / e.scale, y: (n - e.panY) / e.scale };
}
function Uc(e, t, n) {
  return { x: e.panX + t * e.scale, y: e.panY + n * e.scale };
}
const Xc = 0.05, Gc = 64, qc = (e) => Math.max(Xc, Math.min(Gc, e));
function ur(e) {
  return !e.imgW || !e.imgH || !e.viewW || !e.viewH || (e.scale = Math.min(e.viewW / e.imgW, e.viewH / e.imgH) * 0.95, e.panX = (e.viewW - e.imgW * e.scale) / 2, e.panY = (e.viewH - e.imgH * e.scale) / 2), e;
}
function Yc(e) {
  return e.scale = 1, e.panX = (e.viewW - e.imgW) / 2, e.panY = (e.viewH - e.imgH) / 2, e;
}
function ja(e, t, n, s) {
  const { x: r, y: i } = Dr(e, t, n);
  return e.scale = qc(e.scale * s), e.panX = t - r * e.scale, e.panY = n - i * e.scale, e;
}
function Kc(e, t, n) {
  return e.panX += t, e.panY += n, e;
}
var Jc = /* @__PURE__ */ Z('<canvas class="svelte-1hjcbur"></canvas>');
const Zc = {
  hash: "svelte-1hjcbur",
  code: ":host {display:block;width:100%;height:100%;}canvas.svelte-1hjcbur {width:100%;height:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:grab;touch-action:none;image-rendering:pixelated;}canvas.svelte-1hjcbur:active {cursor:grabbing;}"
};
function Qc(e, t) {
  fe(t, !0), ve(e, Zc);
  const n = t.$$host;
  let s;
  const r = Ha();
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
  function c(_, k) {
    n.dispatchEvent(new CustomEvent(_, { detail: k, bubbles: !0, composed: !0 }));
  }
  function u(_) {
    return !!_ && typeof _ != "string" && !("dataUrl" in _) && (typeof HTMLImageElement < "u" && _ instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && _ instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && _ instanceof OffscreenCanvas || typeof ImageBitmap < "u" && _ instanceof ImageBitmap);
  }
  function f(_) {
    if (u(_)) {
      d(_);
      return;
    }
    const k = new Image();
    k.onload = () => d(k), k.src = typeof _ == "string" ? _ : _.dataUrl;
  }
  function d(_) {
    const k = !r.imgW;
    i = _, r.imgW = _.naturalWidth || _.width, r.imgH = _.naturalHeight || _.height, a = document.createElement("canvas"), a.width = r.imgW, a.height = r.imgH, a.getContext("2d").drawImage(_, 0, 0), k && ur(r), o();
  }
  function x(_) {
    if (!i) return;
    _.preventDefault();
    const k = s.getBoundingClientRect();
    ja(r, _.clientX - k.left, _.clientY - k.top, _.deltaY < 0 ? 1.15 : 1 / 1.15), o(), c("viewchange", { scale: r.scale });
  }
  let v = null, b = !1;
  function m(_) {
    var k;
    i && (v = { x: _.clientX, y: _.clientY }, b = !1, (k = s.setPointerCapture) == null || k.call(s, _.pointerId));
  }
  function w(_) {
    if (!v) return;
    const k = _.clientX - v.x, C = _.clientY - v.y;
    (k || C) && (b = !0), Kc(r, k, C), v = { x: _.clientX, y: _.clientY }, o();
  }
  function h(_) {
    v && !b && g(_), v = null;
  }
  function g(_) {
    if (!i || !a) return;
    const k = s.getBoundingClientRect(), C = Dr(r, _.clientX - k.left, _.clientY - k.top), E = Math.floor(C.x), M = Math.floor(C.y);
    let T = null;
    if (E >= 0 && M >= 0 && E < r.imgW && M < r.imgH) {
      const N = a.getContext("2d").getImageData(E, M, 1, 1).data;
      T = [N[0], N[1], N[2]];
    }
    c("pixelpick", { x: E, y: M, rgb: T });
  }
  Is(() => {
    n.setFrame = f, n.fit = () => {
      ur(r), o(), c("viewchange", { scale: r.scale });
    }, n.oneToOne = () => {
      Yc(r), o(), c("viewchange", { scale: r.scale });
    }, l();
    const _ = new ResizeObserver(l);
    return _.observe(s), () => _.disconnect();
  });
  var y = Jc();
  Pr(y, (_) => s = _, () => s), Rs("wheel", y, x), X("pointerdown", y, m), X("pointermove", y, w), X("pointerup", y, h), Y(e, y), de();
}
Be(["pointerdown", "pointermove", "pointerup"]);
customElements.define("xi-image-viewer", ge(Qc, {}, [], [], { mode: "open" }));
function eu() {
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
function tu() {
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
function nu() {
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
const fr = { point: eu, rect: tu, polygon: nu };
function ud(e, t) {
  fr[e] = t;
}
function ii(e) {
  return fr[e] ? fr[e]() : null;
}
var su = /* @__PURE__ */ Z('<div class="xi-editor svelte-ob1m0k"><div class="bar svelte-ob1m0k"><span class="lbl"> </span> <span class="spacer svelte-ob1m0k"></span> <button class="cancel svelte-ob1m0k">Cancel</button> <button class="commit svelte-ob1m0k">Commit</button></div> <canvas class="svelte-ob1m0k"></canvas></div>');
const ru = {
  hash: "svelte-ob1m0k",
  code: ":host {display:block;width:100%;height:100%;}.xi-editor.svelte-ob1m0k {display:flex;flex-direction:column;height:100%;}.bar.svelte-ob1m0k {display:flex;align-items:center;gap:0.5rem;padding:0.35rem 0.5rem;font:13px system-ui, sans-serif;background:var(--xi-bar-bg, #1f2937);color:#e5e7eb;}.spacer.svelte-ob1m0k {flex:1;}button.svelte-ob1m0k {padding:0.2rem 0.7rem;border:0;border-radius:4px;cursor:pointer;font:inherit;}.commit.svelte-ob1m0k {background:var(--xi-accent, #6366f1);color:#fff;}.cancel.svelte-ob1m0k {background:#374151;color:#e5e7eb;}canvas.svelte-ob1m0k {flex:1;width:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:crosshair;touch-action:none;image-rendering:pixelated;}"
};
function iu(e, t) {
  fe(t, !0), ve(e, ru);
  let n = L(t, "tool", 7, "rect"), s = L(t, "label", 7, "");
  const r = t.$$host;
  let i;
  const a = Ha();
  let o = null, l = ii(n());
  const c = (S) => Uc(a, S.x, S.y);
  function u() {
    if (!i) return;
    const S = i.getContext("2d");
    S && (S.imageSmoothingEnabled = !1, S.setTransform(1, 0, 0, 1, 0, 0), S.clearRect(0, 0, i.width, i.height), o && (S.setTransform(a.scale, 0, 0, a.scale, a.panX, a.panY), S.drawImage(o, 0, 0), S.setTransform(1, 0, 0, 1, 0, 0)), l && l.draw(S, c));
  }
  function f() {
    if (!i) return;
    const S = i.getBoundingClientRect();
    i.width = Math.max(1, Math.round(S.width)), i.height = Math.max(1, Math.round(S.height)), a.viewW = i.width, a.viewH = i.height, u();
  }
  function d(S) {
    return !!S && typeof S != "string" && !("dataUrl" in S) && (typeof HTMLImageElement < "u" && S instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && S instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && S instanceof OffscreenCanvas || typeof ImageBitmap < "u" && S instanceof ImageBitmap);
  }
  function x(S) {
    if (d(S)) {
      v(S);
      return;
    }
    const V = new Image();
    V.onload = () => v(V), V.src = typeof S == "string" ? S : S.dataUrl;
  }
  function v(S) {
    const V = !a.imgW;
    o = S, a.imgW = S.naturalWidth || S.width, a.imgH = S.naturalHeight || S.height, V && ur(a), u();
  }
  function b(S) {
    l = ii(S) || l, u();
  }
  const m = (S) => {
    const V = i.getBoundingClientRect();
    return Dr(a, S.clientX - V.left, S.clientY - V.top);
  };
  function w(S) {
    l && (l.onDown(m(S)), u());
  }
  function h(S) {
    l && S.buttons && (l.onMove(m(S)), u());
  }
  function g(S) {
    l && (l.onUp(m(S)), u());
  }
  function y(S) {
    l && (l.onDbl(m(S)), u());
  }
  function _(S) {
    if (!o) return;
    S.preventDefault();
    const V = i.getBoundingClientRect();
    ja(a, S.clientX - V.left, S.clientY - V.top, S.deltaY < 0 ? 1.15 : 1 / 1.15), u();
  }
  function k() {
    !l || !l.done() || r.dispatchEvent(new CustomEvent("commit", {
      detail: { tool: l.type, result: l.result() },
      bubbles: !0,
      composed: !0
    }));
  }
  function C() {
    r.dispatchEvent(new CustomEvent("cancel", { detail: {}, bubbles: !0, composed: !0 }));
  }
  Is(() => {
    r.setFrame = x, r.setTool = b, r.getResult = () => l && l.done() ? l.result() : null, f();
    const S = new ResizeObserver(f);
    return S.observe(i), () => S.disconnect();
  });
  var E = {
    get tool() {
      return n();
    },
    set tool(S = "rect") {
      n(S), O();
    },
    get label() {
      return s();
    },
    set label(S = "") {
      s(S), O();
    }
  }, M = su(), T = W(M), N = W(T), A = W(N, !0);
  B(N);
  var $ = G(N, 4), te = G($, 2);
  B(T);
  var F = G(T, 2);
  return Pr(F, (S) => i = S, () => i), B(M), q(() => ae(A, s() || n())), X("click", $, C), X("click", te, k), X("pointerdown", F, w), X("pointermove", F, h), X("pointerup", F, g), X("dblclick", F, y), Rs("wheel", F, _), Y(e, M), de(E);
}
Be([
  "click",
  "pointerdown",
  "pointermove",
  "pointerup",
  "dblclick"
]);
customElements.define("xi-image-editor", ge(iu, { tool: {}, label: {} }, [], [], { mode: "open" }));
const Tn = Object.freeze({
  prefix: "plet/xi.overlay/",
  version: "plet/xi.overlay/$v",
  meta: "plet/xi.overlay/meta",
  draw: "plet/xi.overlay/draw"
}), ai = 1, Va = Object.freeze([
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
]), Ps = Object.freeze({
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
}), au = Object.freeze({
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
}), js = { ok: 1, na: 2, ng: 3 }, oi = Symbol("xi.overlay.options");
function Ua(e) {
  const t = e && typeof e == "object" && e.values && typeof e.values == "object" ? e.values : e;
  if (!t || typeof t != "object" || t[Tn.version] !== ai) return null;
  const n = rt(t[Tn.meta]) ? t[Tn.meta] : {}, s = Array.isArray(t[Tn.draw]) ? t[Tn.draw] : [];
  let r = 0;
  const i = [];
  for (const o of s) {
    if (!rt(o) || typeof o.target != "string" || !Array.isArray(o.prims)) {
      r++;
      continue;
    }
    const l = [];
    for (const c of o.prims) {
      if (!rt(c) || typeof c.k != "string") {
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
    i.push({ target: o.target, w: li(o.w), h: li(o.h), space: rt(o.space) ? o.space : null, prims: l });
  }
  const a = Array.isArray(n.layers) ? n.layers.filter((o) => rt(o) && typeof o.id == "string") : [];
  return {
    v: ai,
    seq: e == null ? void 0 : e.seq,
    meta: {
      ...n,
      layers: a,
      roles: rt(n.roles) ? n.roles : {},
      settings: rt(n.settings) ? n.settings : {}
    },
    groups: i,
    invalid: r
  };
}
function zn(e, t) {
  return e ? t == null ? e.groups[0] || null : e.groups.find((n) => n.target === t) || null : null;
}
function Zn(e = {}) {
  return e && e[oi] ? e : {
    [oi]: !0,
    layers: { ...e.layers || {} },
    roles: { ...e.roles || {} },
    roleColor: { ...e.roleColor || {} },
    ngOnly: !!e.ngOnly,
    keepContext: !!e.keepContext,
    labels: e.labels === "on" || e.labels === "off" ? e.labels : e.labels === !0 ? "on" : e.labels === !1 ? "off" : "auto",
    labelLimit: Number.isFinite(e.labelLimit) ? e.labelLimit : 60,
    lineScale: Number.isFinite(e.lineScale) && e.lineScale > 0 ? e.lineScale : 1,
    highlight: e.highlight == null ? null : String(e.highlight),
    palette: { ...Ps, ...e.palette || {} }
  };
}
function dr(e, t, n) {
  if (Object.hasOwn(n.layers, t)) return !!n.layers[t];
  const s = e.meta.layers.find((r) => r.id === t);
  return !(s && s.debug);
}
function Xa(e, t, n = {}) {
  const s = Zn(n), r = zn(e, t);
  if (!r) return [];
  const i = [];
  for (const a of r.prims) {
    if (!dr(e, a.layer, s) || Object.hasOwn(s.roles, a.role) && !s.roles[a.role]) continue;
    const o = s.ngOnly && a.st !== "ng";
    o && !s.keepContext || i.push({ p: a, faded: o });
  }
  return i;
}
function In(e, t = Ps) {
  return typeof e != "string" || !e ? null : /^#[0-9a-fA-F]{6}$/.test(e) ? e : Object.hasOwn(t, e) ? t[e] : null;
}
function Ga(e, t, n) {
  var r, i, a, o;
  const s = n.palette;
  return In(n.roleColor[e.role], s) || (e.st === "ok" || e.st === "ng" ? s[e.st] : e.st === "na" ? s.neutral : null) || In((r = e.style) == null ? void 0 : r.stroke, s) || In((o = (a = (i = t.meta.roles) == null ? void 0 : i[e.role]) == null ? void 0 : a.style) == null ? void 0 : o.stroke, s) || In(au[e.role], s) || s.accent;
}
function ou(e, t, n = {}) {
  const s = Zn(n), r = zn(e, t), i = r ? r.prims : [], a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
  for (const v of i) {
    a.set(v.layer, (a.get(v.layer) || 0) + 1), o.set(v.role, (o.get(v.role) || 0) + 1);
    let b = l.get(v.id);
    b || l.set(v.id, b = { id: v.id, st: void 0, v: {}, label: void 0 }), v.st && (js[v.st] || 0) > (js[b.st] || 0) && (b.st = v.st), rt(v.v) && Object.assign(b.v, v.v), b.label === void 0 && typeof v.label == "string" && (b.label = v.label);
  }
  const c = e ? e.meta.layers : [], u = c.map((v) => ({
    id: v.id,
    label: String(v.label ?? v.id),
    debug: !!v.debug,
    count: a.get(v.id) || 0,
    visible: e ? dr(e, v.id, s) : !0
  }));
  for (const [v, b] of a)
    c.some((m) => m.id === v) || u.push({ id: v, label: v, debug: !1, count: b, visible: e ? dr(e, v, s) : !0 });
  const f = [...o].map(([v, b]) => {
    var m, w;
    return {
      id: v,
      count: b,
      label: String(((w = (m = e == null ? void 0 : e.meta.roles) == null ? void 0 : m[v]) == null ? void 0 : w.label) ?? v),
      color: e ? Ga({ role: v }, e, s) : s.palette.accent,
      verdictOnly: i.filter((h) => h.role === v).every((h) => !!js[h.st]),
      visible: !(Object.hasOwn(s.roles, v) && !s.roles[v])
    };
  }), d = { ok: 0, ng: 0, na: 0 };
  for (const v of l.values()) v.st && d[v.st]++;
  const x = i.filter((v) => !Va.includes(v.k) && !Fr.has(v.k)).length;
  return {
    target: r ? r.target : null,
    w: r ? r.w : 0,
    h: r ? r.h : 0,
    layers: u,
    roles: f,
    objects: [...l.values()],
    status: d,
    settings: e ? e.meta.settings : {},
    units: rt(e == null ? void 0 : e.meta.units) ? e.meta.units : {},
    trunc: e == null ? void 0 : e.meta.trunc,
    invalid: e ? e.invalid : 0,
    unsupported: x
  };
}
const Fr = /* @__PURE__ */ new Map();
function fd(e, t) {
  if (Va.includes(e)) throw new Error(`overlay: "${e}" is a built-in kind`);
  if (typeof t != "function") throw new Error("overlay: draw hook must be a function");
  Fr.set(e, t);
}
function qa(e = {}) {
  const t = Number.isFinite(e.scale) && e.scale > 0 ? e.scale : 1, n = e.offsetX || 0, s = e.offsetY || 0;
  return { s: t, x: (r) => (r + 0.5) * t + n, y: (r) => (r + 0.5) * t + s };
}
function lu(e, t, n = {}, s = {}) {
  var m, w, h, g;
  const r = Zn(n), i = qa(s), a = Xa(e, t, r), o = [], l = [], c = Array.isArray(s.reserve) ? s.reserve.slice() : [];
  let u = 0, f = 0;
  const d = a.filter(({ p: y, faded: _ }) => !_ && typeof y.label == "string" && y.label).length, x = r.labels === "on" || r.labels === "auto" && d <= r.labelLimit, v = /* @__PURE__ */ new Map();
  for (const { p: y } of a) {
    let _ = NaN;
    if (y.k === "rect" || y.k === "rrect" ? _ = Math.min(Math.abs(Number(y.w)), Math.abs(Number(y.h))) : y.k === "circle" && (_ = 2 * Number(y.r)), Number.isFinite(_) && _ > 0) {
      const k = _ * i.s, C = v.get(y.id);
      v.set(y.id, C === void 0 ? k : Math.min(C, k));
    }
  }
  const b = (y, _) => {
    const k = Number(y.r) > 0 ? Number(y.r) : _, C = v.get(y.id);
    return C === void 0 ? k : Math.max(2, Math.min(k, C * 0.2));
  };
  for (const { p: y, faded: _ } of a) {
    const k = Ga(y, e, r), C = r.highlight !== null && y.id === r.highlight, E = y.st === "ng";
    let M = (Number((m = y.style) == null ? void 0 : m.width) > 0 ? Number(y.style.width) : 1.5) * r.lineScale;
    E && (M *= 1.6), C && (M += 2);
    const T = {
      id: y.id,
      color: k,
      width: M,
      dash: E ? [6, 3] : (w = y.style) != null && w.dash ? wu(y.style.dash) : null,
      alpha: _ ? 0.35 : Number.isFinite((h = y.style) == null ? void 0 : h.alpha) ? xu(y.style.alpha) : 1,
      fill: In((g = y.style) == null ? void 0 : g.fill, r.palette),
      highlight: C
    }, N = o.length;
    let A = null;
    const $ = (F) => Number(y[F]), te = (...F) => F.every(Number.isFinite);
    switch (y.k) {
      case "point": {
        if (!te($("x"), $("y"))) break;
        const F = i.x($("x")), S = i.y($("y"));
        o.push({ op: "marker", x: F, y: S, mk: y.mk || "dot", r: b(y, 5), ...T }), A = { x: F + 7, y: S - 7, align: "left" };
        break;
      }
      case "points": {
        const F = Ts(y.pts);
        if (!F) break;
        for (let S = 0; S < F.length; S += 2)
          o.push({
            op: "marker",
            x: i.x(F[S]),
            y: i.y(F[S + 1]),
            mk: y.mk || "dot",
            r: Number(y.r) > 0 ? Number(y.r) : 3,
            ...T
          });
        F.length && (A = { x: i.x(F[0]) + 6, y: i.y(F[1]) - 6, align: "left" });
        break;
      }
      case "line": {
        if (!te($("x0"), $("y0"), $("x1"), $("y1"))) break;
        const F = i.x($("x0")), S = i.y($("y0")), V = i.x($("x1")), he = i.y($("y1"));
        o.push({ op: "line", x0: F, y0: S, x1: V, y1: he, arrow: !!y.arrow, ...T }), A = { x: (F + V) / 2, y: (S + he) / 2 - 6, align: "center" };
        break;
      }
      case "polyline": {
        const F = Ts(y.pts);
        if (!F || F.length < 4) break;
        const S = F.map((V, he) => he % 2 ? i.y(V) : i.x(V));
        o.push({ op: "path", pts: S, closed: !!y.closed, ...T }), A = { x: S[0], y: S[1] - 6, align: "left" };
        break;
      }
      case "rect": {
        if (!te($("x"), $("y"), $("w"), $("h"))) break;
        const F = i.x($("x")), S = i.y($("y"));
        o.push({ op: "rect", x: F, y: S, w: $("w") * i.s, h: $("h") * i.s, ...T }), A = { x: F, y: S - 4, align: "left" };
        break;
      }
      case "rrect": {
        if (!te($("cx"), $("cy"), $("w"), $("h"), $("a"))) break;
        const F = Math.cos($("a")), S = Math.sin($("a")), V = $("w") / 2, he = $("h") / 2, Ce = [];
        for (const [kn, jr] of [[-V, -he], [V, -he], [V, he], [-V, he]])
          Ce.push(i.x($("cx") + kn * F - jr * S), i.y($("cy") + kn * S + jr * F));
        o.push({ op: "path", pts: Ce, closed: !0, ...T }), A = { x: Ce[0], y: Ce[1] - 4, align: "left" };
        break;
      }
      case "circle":
      case "arc": {
        if (!te($("cx"), $("cy"), $("r"))) break;
        const F = y.k === "arc" && te($("a0"), $("a1")), S = i.x($("cx")), V = i.y($("cy")), he = $("r") * i.s;
        o.push({ op: "circle", cx: S, cy: V, r: he, a0: F ? $("a0") : 0, a1: F ? $("a1") : Math.PI * 2, ...T }), A = { x: S, y: V - he - 4, align: "center" };
        break;
      }
      case "text": {
        if (!te($("x"), $("y")) || typeof y.text != "string") break;
        o.push({
          op: "text",
          x: i.x($("x")),
          y: i.y($("y")),
          text: y.text,
          align: y.anchor === "end" ? "right" : y.anchor === "middle" ? "center" : "left",
          ...T
        });
        break;
      }
      default: {
        const F = Fr.get(y.k);
        if (F)
          try {
            const S = F(y, { map: (V, he) => ({ x: i.x(V), y: i.y(he) }), scale: i.s, ...T, faded: _ });
            if (Array.isArray(S)) for (const V of S) rt(V) && V.op && o.push({ ...T, ...V });
          } catch {
          }
      }
    }
    if (o.length === N) {
      f++;
      continue;
    }
    if (u++, x && A && !_ && typeof y.label == "string" && y.label) {
      const F = fu(A, (E ? "✕ " : "") + y.label, s, c, r.labels === "auto" && !C);
      F && l.push({ ...F, color: k, id: y.id, highlight: C });
    }
  }
  return { ops: o.concat(l), drawn: u, skipped: f };
}
const cu = 15;
function uu(e) {
  return Math.ceil(e.length * 6.4) + 10;
}
function fu(e, t, n, s, r) {
  const i = uu(t), a = cu, o = e.align === "center" ? e.x - i / 2 : e.align === "right" ? e.x - i : e.x;
  for (const l of [0, a + 6]) {
    let c = o, u = e.y + l;
    Number.isFinite(n.width) && n.width > 0 && (c = Math.max(0, Math.min(c, n.width - i))), Number.isFinite(n.height) && n.height > 0 ? u = Math.max(a, Math.min(u, n.height)) : u = Math.max(a, u);
    const f = { x: c, y: u - a, w: i, h: a };
    if (!(r && s.some((d) => f.x < d.x + d.w && d.x < f.x + f.w && f.y < d.y + d.h && d.y < f.y + f.h)))
      return s.push(f), { op: "label", x: c, y: u, align: "left", text: t };
  }
  return null;
}
function du(e, t, n = Ps) {
  for (const s of t) {
    if (e.save(), e.globalAlpha = s.alpha ?? 1, s.op === "label") {
      mu(e, s, n), e.restore();
      continue;
    }
    if (s.op === "text") {
      e.font = "12px system-ui, sans-serif", e.textAlign = s.align || "left", e.textBaseline = "middle", e.lineWidth = 3, e.strokeStyle = n.halo, e.strokeText(s.text, s.x, s.y), e.fillStyle = s.color, e.fillText(s.text, s.x, s.y), e.restore();
      continue;
    }
    e.beginPath(), hu(e, s), s.fill && (e.fillStyle = s.fill, e.globalAlpha = (s.alpha ?? 1) * 0.25, e.fill(), e.globalAlpha = s.alpha ?? 1), e.lineJoin = "round", e.lineCap = "round", e.setLineDash([]), e.strokeStyle = n.halo, e.lineWidth = s.width + 2, e.stroke(), e.setLineDash(s.dash || []), e.strokeStyle = s.color, e.lineWidth = s.width, e.stroke(), s.op === "line" && s.arrow && pu(e, s), e.restore();
  }
}
function hu(e, t) {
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
function pu(e, t) {
  const n = Math.atan2(t.y1 - t.y0, t.x1 - t.x0), s = 6 + t.width * 2;
  e.setLineDash([]), e.beginPath(), e.moveTo(t.x1, t.y1), e.lineTo(t.x1 - s * Math.cos(n - 0.45), t.y1 - s * Math.sin(n - 0.45)), e.moveTo(t.x1, t.y1), e.lineTo(t.x1 - s * Math.cos(n + 0.45), t.y1 - s * Math.sin(n + 0.45)), e.stroke();
}
function mu(e, t, n) {
  e.font = `${t.highlight ? "600 " : ""}11px system-ui, sans-serif`, e.textBaseline = "bottom";
  const s = e.measureText(t.text).width, r = 4, i = 15;
  let a = t.align === "center" ? t.x - s / 2 - r : t.align === "right" ? t.x - s - 2 * r : t.x;
  const o = t.y;
  e.fillStyle = n.labelBg, vu(e, a, o - i, s + 2 * r, i, 3), e.fill(), e.fillStyle = t.color, e.fillRect(a, o - i, 2, i), e.fillStyle = n.labelFg, e.textAlign = "left", e.fillText(t.text, a + r, o - 2);
}
function vu(e, t, n, s, r, i) {
  e.beginPath(), e.moveTo(t + i, n), e.arcTo(t + s, n, t + s, n + r, i), e.arcTo(t + s, n + r, t, n + r, i), e.arcTo(t, n + r, t, n, i), e.arcTo(t, n, t + s, n, i), e.closePath();
}
function gu(e, t, n, s, r = {}, i = {}, a = 6) {
  const o = Zn(r), l = Number.isFinite(i.scale) && i.scale > 0 ? i.scale : 1, c = a / l, u = Xa(e, t, o);
  for (let f = u.length - 1; f >= 0; f--) {
    const { p: d, faded: x } = u[f];
    if (!x && bu(d, n, s, c))
      return d.id;
  }
  return null;
}
function bu(e, t, n, s) {
  const r = (i) => Number(e[i]);
  switch (e.k) {
    case "point":
      return Math.hypot(t - r("x"), n - r("y")) <= s + (Number(e.r) > 0 ? Number(e.r) : 0);
    case "points": {
      const i = Ts(e.pts) || [];
      for (let a = 0; a < i.length; a += 2) if (Math.hypot(t - i[a], n - i[a + 1]) <= s) return !0;
      return !1;
    }
    case "line":
      return Vs(t, n, r("x0"), r("y0"), r("x1"), r("y1")) <= s;
    case "polyline": {
      const i = Ts(e.pts) || [];
      if (e.closed && i.length >= 6 && _u(t, n, i)) return !0;
      const a = i.length;
      for (let o = 0; o + 3 < a; o += 2) if (Vs(t, n, i[o], i[o + 1], i[o + 2], i[o + 3]) <= s) return !0;
      return !!(e.closed && a >= 4 && Vs(t, n, i[a - 2], i[a - 1], i[0], i[1]) <= s);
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
function yu(e, t, n) {
  const s = qa(e);
  return { x: (t - (e.offsetX || 0)) / s.s - 0.5, y: (n - (e.offsetY || 0)) / s.s - 0.5 };
}
function rt(e) {
  return !!e && typeof e == "object" && !Array.isArray(e) && !ArrayBuffer.isView(e);
}
function li(e) {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}
function xu(e) {
  return e < 0 ? 0 : e > 1 ? 1 : e;
}
function Ts(e) {
  if (!Array.isArray(e) || e.length % 2) return null;
  for (const t of e) if (!Number.isFinite(t)) return null;
  return e;
}
function wu(e) {
  return Array.isArray(e) ? e.filter(Number.isFinite) : e === "dash" ? [6, 4] : e === "dot" ? [1.5, 3] : null;
}
function Vs(e, t, n, s, r, i) {
  const a = r - n, o = i - s, l = a * a + o * o, c = l > 0 ? Math.max(0, Math.min(1, ((e - n) * a + (t - s) * o) / l)) : 0;
  return Math.hypot(e - (n + c * a), t - (s + c * o));
}
function _u(e, t, n) {
  let s = !1;
  for (let r = 0, i = n.length - 2; r < n.length; i = r, r += 2) {
    const a = n[r], o = n[r + 1], l = n[i], c = n[i + 1];
    o > t != c > t && e < (l - a) * (t - o) / (c - o) + a && (s = !s);
  }
  return s;
}
const ku = {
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
}, Ya = `
  .legend { display:flex; flex-wrap:wrap; gap:4px; align-items:center;
    font:11px/1.2 system-ui,sans-serif; }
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
`, Eu = `
  :host { position:absolute; inset:0; display:block; pointer-events:none; }
  :host([interactive]) canvas { pointer-events:auto; cursor:crosshair; }
  canvas { position:absolute; inset:0; width:100%; height:100%; display:block; }
  .legend { position:absolute; left:6px; top:6px; right:6px; pointer-events:none; }
` + Ya;
var Ae, we, mn, Gn, Mt, xt, qn, Ut, ne, Ja, ds, hs, hr, ps, Za, Qa;
class Ka extends HTMLElement {
  // an attached <xi-overlay-legend> (outside the image)
  constructor() {
    super();
    P(this, ne);
    P(this, Ae, null);
    P(this, we, {});
    P(this, mn, null);
    P(this, Gn, null);
    P(this, Mt, null);
    P(this, xt, 0);
    P(this, qn, null);
    // legend: null = auto (collapsed below 520 px wide)
    P(this, Ut, null);
    const n = this.attachShadow({ mode: "open" }), s = document.createElement("style");
    s.textContent = Eu, this.canvas = document.createElement("canvas"), this.legendEl = document.createElement("div"), this.legendEl.className = "legend", this.legendEl.hidden = !0, this.legendEl.setAttribute("role", "toolbar"), this.legendEl.setAttribute("aria-label", "Overlay"), n.append(s, this.canvas, this.legendEl), this.canvas.addEventListener("click", (r) => D(this, ne, Qa).call(this, r));
  }
  connectedCallback() {
    typeof ResizeObserver < "u" && !p(this, Mt) && (I(this, Mt, new ResizeObserver(() => this.render())), p(this, Mt).observe(this)), this.render();
  }
  disconnectedCallback() {
    var n;
    (n = p(this, Mt)) == null || n.disconnect(), I(this, Mt, null);
  }
  attributeChangedCallback() {
    this.render();
  }
  set overlay(n) {
    I(this, Ae, n && Array.isArray(n.groups) ? n : Ua(n)), this.render();
  }
  get overlay() {
    return p(this, Ae);
  }
  set frame(n) {
    this.overlay = n;
  }
  set target(n) {
    I(this, Gn, n == null ? null : String(n)), this.render();
  }
  get target() {
    var n;
    return p(this, Gn) ?? this.getAttribute("target") ?? ((n = zn(p(this, Ae))) == null ? void 0 : n.target) ?? null;
  }
  set options(n) {
    I(this, we, { ...n || {} }), this.render();
  }
  get options() {
    return { ...p(this, we), layers: { ...p(this, we).layers || {} }, roles: { ...p(this, we).roles || {} } };
  }
  setOptions(n = {}) {
    const s = { ...p(this, we), ...n };
    n.layers && (s.layers = { ...p(this, we).layers || {}, ...n.layers }), n.roles && (s.roles = { ...p(this, we).roles || {}, ...n.roles }), I(this, we, s), this.render();
  }
  set view(n) {
    I(this, mn, n || null), this.render();
  }
  get view() {
    return D(this, ne, hs).call(this);
  }
  describe() {
    return ou(p(this, Ae), this.target, D(this, ne, ds).call(this));
  }
  /** Render the legend into an external <xi-overlay-legend> instead of over the
   *  image, so it can never cover prims or labels. null = back inside. */
  attachLegend(n) {
    I(this, Ut, n || null), this.render();
  }
  get externalLegend() {
    return p(this, Ut);
  }
  hitTest(n, s) {
    if (!p(this, Ae)) return null;
    const r = this.getBoundingClientRect(), i = D(this, ne, hs).call(this), a = yu(i, n - r.left, s - r.top);
    return gu(p(this, Ae), this.target, a.x, a.y, D(this, ne, ds).call(this), i);
  }
  render() {
    if (p(this, xt)) return;
    const n = () => {
      I(this, xt, 0), D(this, ne, ps).call(this), D(this, ne, hr).call(this);
    };
    typeof requestAnimationFrame == "function" && this.isConnected ? I(this, xt, requestAnimationFrame(n)) : n();
  }
  /** Synchronous paint (tests / screenshots). Returns { drawn, skipped }. */
  paintNow() {
    return p(this, xt) && (cancelAnimationFrame == null || cancelAnimationFrame(p(this, xt)), I(this, xt, 0)), D(this, ne, ps).call(this), D(this, ne, hr).call(this);
  }
}
Ae = new WeakMap(), we = new WeakMap(), mn = new WeakMap(), Gn = new WeakMap(), Mt = new WeakMap(), xt = new WeakMap(), qn = new WeakMap(), Ut = new WeakMap(), ne = new WeakSet(), Ja = function() {
  const n = { ...Ps };
  if (typeof getComputedStyle != "function" || !this.isConnected) return n;
  const s = getComputedStyle(this);
  for (const [r, i] of Object.entries(ku)) {
    const a = s.getPropertyValue(i).trim();
    a && (n[r] = a);
  }
  return n;
}, ds = function() {
  return Zn({ ...p(this, we), palette: { ...D(this, ne, Ja).call(this), ...p(this, we).palette || {} } });
}, hs = function() {
  const n = this.clientWidth || 0, s = this.clientHeight || 0;
  if (p(this, mn)) return { width: n, height: s, ...p(this, mn) };
  const r = zn(p(this, Ae), this.target);
  return { scale: r && r.w > 0 && n > 0 ? n / r.w : 1, offsetX: 0, offsetY: 0, width: n, height: s };
}, hr = function() {
  var d;
  const n = this.canvas, s = this.clientWidth, r = this.clientHeight, i = typeof devicePixelRatio == "number" && devicePixelRatio > 0 ? devicePixelRatio : 1, a = Math.max(1, Math.round(s * i)), o = Math.max(1, Math.round(r * i));
  n.width !== a && (n.width = a), n.height !== o && (n.height = o);
  const l = (d = n.getContext) == null ? void 0 : d.call(n, "2d");
  if (!l) return { drawn: 0, skipped: 0 };
  if (l.setTransform(1, 0, 0, 1, 0, 0), l.clearRect(0, 0, n.width, n.height), !p(this, Ae)) return { drawn: 0, skipped: 0 };
  l.setTransform(i, 0, 0, i, 0, 0);
  const c = D(this, ne, ds).call(this), u = D(this, ne, hs).call(this);
  if (!p(this, Ut) && !this.legendEl.hidden && this.legendEl.getBoundingClientRect) {
    const x = this.getBoundingClientRect(), v = this.legendEl.getBoundingClientRect(), b = [...this.legendEl.children].map((m) => m.getBoundingClientRect());
    v.width > 0 && (u.reserve = b.map((m) => ({ x: m.left - x.left, y: m.top - x.top, w: m.width, h: m.height })));
  }
  const f = lu(p(this, Ae), this.target, c, u);
  return du(l, f.ops, c.palette), this.dataset.drawn = String(f.drawn), this.dataset.skipped = String(f.skipped), { drawn: f.drawn, skipped: f.skipped };
}, ps = function() {
  const n = p(this, Ut);
  n && (this.legendEl.hidden = !0, this.legendEl.replaceChildren());
  const s = n ? n.container : this.legendEl;
  if (s.hidden = !n && !this.hasAttribute("legend") || !p(this, Ae), n && (n.hidden = s.hidden), s.hidden) {
    s.replaceChildren();
    return;
  }
  const r = n || this, i = this.describe(), a = p(this, we), o = (f, d, x, v, b) => {
    const m = document.createElement("button");
    if (m.type = "button", m.className = f, m.setAttribute("aria-pressed", String(!!x)), b) {
      const w = document.createElement("i");
      w.style.background = b, m.append(w);
    }
    return m.append(d), m.addEventListener("click", (w) => {
      w.stopPropagation(), v(), D(this, ne, Za).call(this);
    }), m;
  }, l = p(this, qn) ?? (r.clientWidth === 0 || r.clientWidth >= 520), c = document.createElement("button");
  if (c.type = "button", c.className = "sum", c.setAttribute("aria-expanded", String(l)), c.title = l ? "Hide overlay options" : "Show overlay options", c.append(`${i.objects.length} obj`), i.status.ng) {
    const f = document.createElement("b");
    f.className = "ng", f.textContent = ` · ${i.status.ng} NG`, c.append(f);
  }
  a.ngOnly && !l && c.append(" · NG only"), c.append(l ? " ◂" : " ▸"), c.addEventListener("click", (f) => {
    f.stopPropagation(), I(this, qn, !l), D(this, ne, ps).call(this);
  });
  const u = [c];
  if (l) {
    for (const d of i.layers)
      u.push(o("vis", `${d.label} ${d.count}`, d.visible, () => this.setOptions({ layers: { [d.id]: !d.visible } })));
    if (i.roles.length > 1)
      for (const d of i.roles)
        u.push(o(
          "vis",
          d.label,
          d.visible,
          () => this.setOptions({ roles: { [d.id]: !d.visible } }),
          d.verdictOnly ? null : d.color
        ));
    const f = a.labels !== "off" && a.labels !== !1;
    u.push(o("vis", "Labels", f, () => this.setOptions({ labels: f ? "off" : "on" }))), u.push(o("mode", "NG only", !!a.ngOnly, () => this.setOptions({ ngOnly: !a.ngOnly })));
  }
  s.replaceChildren(...u);
}, Za = function() {
  this.dispatchEvent(new CustomEvent("overlay-options", { detail: { options: this.options }, bubbles: !0, composed: !0 }));
}, Qa = function(n) {
  var r;
  if (!this.hasAttribute("interactive")) return;
  const s = this.hitTest(n.clientX, n.clientY);
  this.setOptions({ highlight: s !== null && s === p(this, we).highlight ? null : s }), this.dispatchEvent(new CustomEvent("overlay-pick", {
    detail: { id: s, seq: (r = p(this, Ae)) == null ? void 0 : r.seq, x: n.clientX, y: n.clientY },
    bubbles: !0,
    composed: !0
  }));
}, K(Ka, "observedAttributes", ["target", "legend"]);
var Ot;
class Tu extends HTMLElement {
  constructor() {
    super();
    P(this, Ot, null);
    const n = this.attachShadow({ mode: "open" }), s = document.createElement("style");
    s.textContent = ":host{display:block}:host([hidden]){display:none}" + Ya, this.container = document.createElement("div"), this.container.className = "legend", this.container.setAttribute("role", "toolbar"), this.container.setAttribute("aria-label", "Overlay"), n.append(s, this.container);
  }
  set layer(n) {
    var s, r;
    p(this, Ot) !== n && ((s = p(this, Ot)) == null || s.attachLegend(null), I(this, Ot, n || null), (r = p(this, Ot)) == null || r.attachLegend(this));
  }
  get layer() {
    return p(this, Ot);
  }
}
Ot = new WeakMap();
typeof customElements < "u" && !customElements.get("xi-overlay-legend") && customElements.define("xi-overlay-legend", Tu);
typeof customElements < "u" && !customElements.get("xi-overlay-layer") && customElements.define("xi-overlay-layer", Ka);
var Cu = /* @__PURE__ */ Z('<span class="ico svelte-1v6o256" aria-hidden="true"> </span>'), Su = /* @__PURE__ */ Z("<button><!> <!></button>");
const Nu = {
  hash: "svelte-1v6o256",
  code: ".xi-button.svelte-1v6o256 {display:inline-flex;align-items:center;gap:0.4em;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.35em 0.9em;border:1px solid transparent;border-radius:var(--xi-radius, 3px);background:var(--xi-btn-bg, #3b82f6);color:var(--xi-btn-fg, #fff);cursor:pointer;}.xi-button.svelte-1v6o256:hover {background:var(--xi-btn-hover-bg, #2f6fe0);}.xi-button.svelte-1v6o256:focus-visible {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:2px;}.xi-button.secondary.svelte-1v6o256 {background:var(--xi-btn-secondary-bg, #444);color:var(--xi-btn-secondary-fg, #fff);}.xi-button.secondary.svelte-1v6o256:hover {background:var(--xi-btn-secondary-hover-bg, #4f4f4f);}.xi-button.svelte-1v6o256:disabled {opacity:0.5;cursor:default;}.ico.svelte-1v6o256 {font-size:0.9em;line-height:1;}"
};
function Au(e, t) {
  fe(t, !0), ve(e, Nu);
  let n = L(t, "secondary", 7, !1), s = L(t, "disabled", 7, !1), r = L(t, "icon", 7, "");
  const i = { add: "＋", play: "▶", "debug-stop": "■", stop: "■" }, a = /* @__PURE__ */ Dt(() => r() ? i[r()] ?? "" : "");
  var o = {
    get secondary() {
      return n();
    },
    set secondary(x = !1) {
      n(x), O();
    },
    get disabled() {
      return s();
    },
    set disabled(x = !1) {
      s(x), O();
    },
    get icon() {
      return r();
    },
    set icon(x = "") {
      r(x), O();
    }
  }, l = Su();
  let c;
  var u = W(l);
  {
    var f = (x) => {
      var v = Cu(), b = W(v, !0);
      B(v), q(() => ae(b, R(a))), Y(x, v);
    };
    ht(u, (x) => {
      R(a) && x(f);
    });
  }
  var d = G(u, 2);
  return Ia(d, t, "default", {}), B(l), q(() => {
    c = Ir(l, 1, "xi-button svelte-1v6o256", null, c, { secondary: n() }), l.disabled = s();
  }), Y(e, l), de(o);
}
customElements.define("xi-button", ge(
  Au,
  {
    secondary: { reflect: !0, type: "Boolean" },
    disabled: { reflect: !0, type: "Boolean" },
    icon: {}
  },
  ["default"],
  [],
  { mode: "open" }
));
var $u = /* @__PURE__ */ Z("<span><!></span>");
const Mu = {
  hash: "svelte-e9efnj",
  code: ".xi-badge.svelte-e9efnj {display:inline-flex;align-items:center;font:var(--xi-font, 11px system-ui, sans-serif);font-size:0.85em;line-height:1;padding:0.2em 0.55em;border-radius:var(--xi-radius, 3px);background:var(--xi-badge-bg, #4d4d4d);color:var(--xi-badge-fg, #fff);white-space:nowrap;}.xi-badge.counter.svelte-e9efnj {border-radius:999px;padding:0.2em 0.6em;}"
};
function Ou(e, t) {
  fe(t, !0), ve(e, Mu);
  let n = L(t, "variant", 7, "");
  var s = {
    get variant() {
      return n();
    },
    set variant(o = "") {
      n(o), O();
    }
  }, r = $u();
  let i;
  var a = W(r);
  return Ia(a, t, "default", {}), B(r), q(() => i = Ir(r, 1, "xi-badge svelte-e9efnj", null, i, { counter: n() === "counter" })), Y(e, r), de(s);
}
customElements.define("xi-badge", ge(Ou, { variant: { reflect: !0 } }, ["default"], [], { mode: "open" }));
var Lu = /* @__PURE__ */ Z('<div class="xi-trace svelte-1m1z2sd"><span class="lbl"> </span> <canvas class="svelte-1m1z2sd"></canvas> <span class="val svelte-1m1z2sd"> </span></div>');
const Iu = {
  hash: "svelte-1m1z2sd",
  code: ".xi-trace.svelte-1m1z2sd {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}canvas.svelte-1m1z2sd {width:120px;height:28px;display:block;}.val.svelte-1m1z2sd {min-width:3em;text-align:right;font-variant-numeric:tabular-nums;}"
};
function Ru(e, t) {
  fe(t, !0), ve(e, Iu);
  let n = L(t, "key", 7, ""), s = L(t, "label", 7, ""), r = L(t, "max", 7, 60);
  const i = t.$$host;
  let a, o = /* @__PURE__ */ Ye(null), l = /* @__PURE__ */ Ye(wt([]));
  function c() {
    if (!a) return;
    const g = a.getContext && a.getContext("2d");
    if (!g) return;
    const y = a.width = a.clientWidth || 120, _ = a.height = a.clientHeight || 28;
    if (g.clearRect(0, 0, y, _), R(l).length < 2) return;
    const k = Math.min(...R(l)), C = Math.max(...R(l)), E = C - k || 1;
    g.beginPath(), R(l).forEach((M, T) => {
      const N = T / (R(l).length - 1) * (y - 2) + 1, A = _ - 2 - (M - k) / E * (_ - 4);
      T ? g.lineTo(N, A) : g.moveTo(N, A);
    }), g.strokeStyle = getComputedStyle(i).getPropertyValue("--xi-accent") || "#3b82f6", g.lineWidth = 1.5, g.stroke();
  }
  function u(g) {
    const y = g && g[n()];
    y && (Pe(o, y.value, !0), typeof y.value == "number" && Number.isFinite(y.value) && (Pe(l, [...R(l), y.value].slice(-r()), !0), c()), i.dispatchEvent(new CustomEvent("sample", { detail: { value: y.value }, bubbles: !0, composed: !0 })));
  }
  Is(() => {
    i.update = u, Object.defineProperty(i, "latest", { get: () => R(o), configurable: !0 }), Object.defineProperty(i, "history", { get: () => R(l).slice(), configurable: !0 }), c();
  });
  const f = (g) => g == null ? "—" : typeof g == "number" ? Number.isInteger(g) ? g : g.toFixed(3) : String(g);
  var d = {
    get key() {
      return n();
    },
    set key(g = "") {
      n(g), O();
    },
    get label() {
      return s();
    },
    set label(g = "") {
      s(g), O();
    },
    get max() {
      return r();
    },
    set max(g = 60) {
      r(g), O();
    }
  }, x = Lu(), v = W(x), b = W(v, !0);
  B(v);
  var m = G(v, 2);
  Pr(m, (g) => a = g, () => a);
  var w = G(m, 2), h = W(w, !0);
  return B(w), B(x), q(
    (g) => {
      ae(b, s() || n()), ae(h, g);
    },
    [() => f(R(o))]
  ), Y(e, x), de(d);
}
customElements.define("xi-trace", ge(Ru, { key: {}, label: {}, max: { type: "Number" } }, [], [], { mode: "open" }));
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
    const s = this.read();
    t[s] = this.read();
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
const Pu = 8;
function Du(e) {
  if (!(e instanceof Uint8Array) || e.length < 8) throw new Error("blob too short");
  if (e[0] !== 88 || e[1] !== 66 || e[2] !== 68 || e[3] !== 49) throw new Error("bad blob magic");
  const t = (e[4] | e[5] << 8 | e[6] << 16 | e[7] << 24) >>> 0;
  if (8 + t > e.length) throw new Error("blob desc_len overrun");
  const n = 8 + t + 63 & -64;
  if (n > e.length) throw new Error("blob payload_off out of range");
  const s = e.subarray(8, 8 + t), r = new be(s, 0).read();
  if (!r || typeof r != "object") throw new Error("blob descriptor is not a map");
  return { t: r.t, desc: r, descBytes: s, payload: e.subarray(n) };
}
function Fu(e) {
  const t = e && e.frame || {}, n = {}, s = [], r = [];
  for (const i in t) {
    const a = t[i];
    if (!Array.isArray(a) || a.length !== 2) continue;
    const o = a[0], l = a[1];
    if (o !== Pu) {
      n[i] = l;
      continue;
    }
    if (l instanceof Uint8Array) {
      let c;
      try {
        c = Du(l);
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
function eo(e) {
  if (!e || e.length < 5 || e[0] !== 88 || e[1] !== 69 || e[2] !== 88 || e[3] !== 49) return null;
  let t;
  try {
    t = new be(e, 4).read();
  } catch (n) {
    return console.warn("XEX1 decode failed", n), null;
  }
  return t && t.v === 3 ? Fu(t) : t;
}
const ci = ["ran", "ok", "ng", "error"], Bu = "<async>", zu = "<root>", ui = (e, t) => `${e}:${t | 0}`;
function Wu(e) {
  const t = e.files || [], n = (e.scopes || []).map(([b, m], w) => ({ i: w, name: b, parent: m < 0 ? null : m })), s = (b) => {
    const m = [];
    for (let w = b; w != null && w >= 0; w = n[w].parent) m.unshift(n[w]);
    return m;
  };
  for (const b of n)
    b.chain = s(b.i), b.tpl = b.chain.map((m) => m.name).join("/");
  const r = (e.sites || []).map(([b, m, w, h], g) => ({
    i: g,
    f: t[b],
    l: m,
    name: w,
    scope: h < 0 ? null : h,
    key: ui(t[b], m),
    dup: 1
  })), i = /* @__PURE__ */ new Map();
  for (const b of r) {
    const m = `${b.scope}|${b.name}`;
    i.has(m) || i.set(m, []), i.get(m).push(b);
  }
  for (const b of i.values())
    b.sort((m, w) => m.f < w.f ? -1 : m.f > w.f ? 1 : m.l - w.l), b.forEach((m, w) => {
      m.dup = w + 1;
    });
  const a = (b) => b.dup > 1 ? `${b.name}#${b.dup}` : b.name;
  for (const b of r) {
    const m = b.scope == null ? [] : n[b.scope].chain;
    b.tpl = [...m.map((w) => w.name), a(b)].join("/");
  }
  const o = (b, m) => b == null ? "" : n[b].chain.map((w, h) => w.name === Bu ? w.name : `${w.name}[${m[h]}]`).join("/") + "/", l = (e.steps || []).map(([b, m, w, h, g, y], _) => {
    const k = r[b], C = o(k.scope, m);
    return {
      i: _,
      site: b,
      siteKey: k.key,
      f: k.f,
      l: k.l,
      name: k.name,
      tpl: k.tpl,
      chain: m,
      k: w,
      t0: h,
      dt: g,
      s: ci[y] ?? "ran",
      path: C + a(k) + (w > 1 ? `~${w}` : ""),
      prefix: C
    };
  }), c = (e.csites || []).map(([b, m, w, h, g], y) => ({ i: y, f: t[b], l: m, name: w, code: h, unit: g, key: ui(t[b], m) })), u = (e.checks || []).map(([b, m, w, h, g, y], _) => {
    const k = c[b], C = l[m];
    return {
      i: _,
      csite: b,
      siteKey: k.key,
      step: m,
      name: k.name,
      code: k.code,
      unit: k.unit,
      v: w,
      op: h,
      lim: g ?? void 0,
      ok: !!y,
      path: `${C ? C.path : zu}:${k.name}`
    };
  }), f = (e.vals || []).map(([b, m, w]) => {
    var h;
    return { step: b, path: (h = l[b]) == null ? void 0 : h.path, k: m, v: w };
  }), d = (e.shows || []).map(([b, m, w, h, g]) => {
    var y;
    return { step: b, path: (y = l[b]) == null ? void 0 : y.path, k: m, t: w, w: h, h: g };
  }), x = (e.iters || []).map(([b, m, w, h]) => ({
    scope: b,
    tpl: n[b].tpl,
    chain: m,
    label: w ?? null,
    s: ci[h] ?? "ran",
    prefix: o(b, m)
  })), v = e.verdict;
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
    vals: f,
    shows: d,
    iters: x,
    verdict: v ? {
      code: v.code,
      msg: v.msg,
      src: v.src,
      step: v.step ?? null,
      check: v.check ?? null,
      path: v.step != null && l[v.step] ? l[v.step].path : null
    } : null,
    trunc: e.trunc ?? null,
    crashed: e.crashed === 1
  };
}
const to = "xi.steps";
function Hu(e) {
  if (typeof e == "string")
    try {
      const t = JSON.parse(e);
      return t && t.schema === "xi.trace/1" ? ju(t) : !t || t.v !== 1 || !Array.isArray(t.steps) ? void 0 : t;
    } catch {
      return;
    }
}
function ju(e) {
  const t = Wu(e), n = [...t.steps].sort((r, i) => r.t0 - i.t0 || r.i - i.i).map((r) => {
    const i = { p: r.path, f: r.f, l: r.l, s: r.s === "ng" || r.s === "error" ? "ng" : "ok" };
    return r.s === "error" && (i.x = 1), i;
  }), s = { v: 1, run: t.run, steps: n };
  return t.crashed && (s.x = 1), t.trunc && (s.trunc = 1), s;
}
function Vu(e) {
  return Hu(e && e.trace);
}
const Uu = [88, 69, 88, 49];
function Xu(e, t = to) {
  let n;
  if (e instanceof Uint8Array) n = e;
  else if (e instanceof ArrayBuffer) n = new Uint8Array(e);
  else if (e && ArrayBuffer.isView(e)) n = new Uint8Array(e.buffer, e.byteOffset, e.byteLength);
  else return;
  if (n.length < 8) return;
  for (let r = 0; r < 4; r++) if (n[r] !== Uu[r]) return;
  if (!Gu(n.subarray(0, 512), t)) return;
  let s;
  try {
    s = eo(n);
  } catch {
    return;
  }
  if (!(!s || s.channel !== t))
    return Vu(s.values);
}
function Gu(e, t) {
  const n = t.length;
  e: for (let s = 0; s + n <= e.length; s++) {
    for (let r = 0; r < n; r++) if (e[s + r] !== t.charCodeAt(r)) continue e;
    return !0;
  }
  return !1;
}
const no = (e) => String(e || "").replace(/\\/g, "/").toLowerCase(), so = (e) => {
  const t = String(e || "").replace(/\\/g, "/");
  return t.slice(t.lastIndexOf("/") + 1);
}, qu = (e, t) => `${no(e)}:${t | 0}`;
function pr(e) {
  return e && e.x === 1 ? e.steps.find((t) => t.x === 1) : void 0;
}
class Yu {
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
    const n = no(t);
    return this.files.has(n) || this.files.set(n, this.files.size), this.files.get(n);
  }
  _site(t, n, s, r = !1) {
    const i = String(t ?? ""), a = s | 0, o = qu(n, a);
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
    return pr(this.crash);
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
      base: so(r.file),
      line: r.line,
      sites: r.sites.size,
      status: t.get(r.path) || "none",
      threw: n.has(r.path)
    }));
  }
}
const Ku = "zh-TW";
function Ds(e) {
  return /^zh\b/i.test(String(e || "").trim()) ? "zh-TW" : "en";
}
const Ju = {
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
}, Zu = {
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
}, fi = { "zh-TW": Ju, en: Zu }, Qu = (e) => e === "zh-TW" || e === "en" ? e : Ds(e), ef = (e) => e && typeof e == "object" && typeof e.key == "string";
function Ze(e, t, n) {
  const s = Qu(e), r = fi[s][t] ?? fi[Ku][t];
  return r == null ? t : n ? r.replace(/\{(\w+)\}/g, (i, a) => {
    if (!(a in n)) return i;
    const o = n[a];
    return ef(o) ? Ze(s, o.key, o.args) : String(o ?? "");
  }) : r;
}
const di = /* @__PURE__ */ new WeakMap(), mr = (e) => {
  const t = e && e.ws;
  if (!t) return "";
  let n = di.get(t);
  return n || (n = "web-" + Math.random().toString(36).slice(2), di.set(t, n)), n;
};
let tf = 0;
const nf = () => Math.random().toString(36).slice(2, 10), sf = `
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
`, rf = { ok: "✓", ng: "✕", none: "–" };
class af extends HTMLElement {
  static get observedAttributes() {
    return ["lang"];
  }
  attributeChangedCallback(t, n, s) {
    t === "lang" && n !== s && (this._builtVersion = -1, this._schedule());
  }
  /** The UI language: the `lang` attribute, else navigator.language (zh-* → zh-TW, else en). */
  get locale() {
    return Ds(this.getAttribute("lang") || globalThis.navigator && globalThis.navigator.language || "en");
  }
  _t(t, n) {
    return Ze(this.locale, t, n);
  }
  constructor() {
    super(), this._model = new Yu(), this._offs = [], this._client = null, this._owner = "xi-step-map#" + ++tf + "-" + nf(), this._subscribedOn = null, this._conn = "none", this._stale = !1, this._note = null, this._builtVersion = -1, this._btns = /* @__PURE__ */ new Map(), this._raf = 0;
    const t = this.attachShadow({ mode: "open" });
    t.innerHTML = `<style>${sf}</style><div class="wrap">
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
    return this.getAttribute("channel") || to;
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
          session: mr(t)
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
      session: mr(t)
    })).catch(() => {
    }));
  }
  // ---- data ----------------------------------------------------------------
  /** A raw binary frame; returns true when it was an xi.steps trace. */
  feedFrame(t) {
    const n = Xu(t, this.channel);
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
    for (const f of s) {
      const d = this._btns.get(f.key);
      if (!d) continue;
      d.className = `node ${f.status}` + (f.threw ? " threw" : ""), d.querySelector(".ic").textContent = rf[f.status];
      const x = this._t(`hmi.${f.status}`) + (f.threw ? this._t("hmi.threw") : "");
      d.title = `${f.path} — ${x}
${f.file}:${f.line}`, d.setAttribute("aria-label", `${f.path}: ${x}`);
    }
    const r = n ? n.steps.filter((f) => f.s === "ng" && f.x !== 1).length : 0, i = pr(n), a = (f, d) => this._t(f, d);
    this._runEl.textContent = n ? a("hmi.run", { run: n.run, n: n.steps.length }) + (n.x === 1 ? i ? a("hmi.threwIn", { step: i.p }) : a("hmi.threwBefore") : r ? a("hmi.ngCount", { n: r }) : a("hmi.allOk")) : a("hmi.noRun");
    const o = this._stale ? this._conn === "open" ? ["stale", "staleWaiting"] : ["down", "downStale"] : this._conn === "closed" ? ["down", "down"] : this._conn === "open" ? n ? ["live", "live"] : ["waiting", "waiting"] : n ? ["live", "fed"] : ["waiting", this._client ? "connecting" : "noSource"];
    this._pill.className = `pill ${o[0]}`, this._pill.textContent = a(`hmi.pill.${o[1]}`), this._wrap.classList.toggle("stale", this._stale);
    const l = this._note ? a(this._note.key, this._note.args) : "";
    this._noteEl.textContent = l + (n && n.trunc ? (l ? " · " : "") + a("hmi.trunc") : "");
    const c = t.bannerCrash(), u = pr(c);
    this._crashEl.classList.toggle("on", !!c), this._crashEl.textContent = c ? a("hmi.crash", { run: c.run, where: u ? a("hmi.crashIn", { step: u.p, file: so(u.f), line: u.l }) : a("hmi.threwBefore") }) : "";
  }
  _build(t) {
    this._builtVersion = this._model.version, this._btns.clear();
    const n = this.ownerDocument || document;
    if (this._body.replaceChildren(), !t.length) {
      const i = n.createElement("div");
      i.className = "empty", i.innerHTML = this._t("hmi.empty", { channel: hi(this.channel), sink: hi(this.sink) }), this._body.appendChild(i);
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
const hi = (e) => String(e).replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
customElements.get("xi-step-map") || customElements.define("xi-step-map", af);
const of = 4003, lf = /\d+\.\d+\.\d+/, ro = /single-client-busy|connection-limit/i;
function pi(e, t) {
  const n = e && typeof e.code == "number" ? e.code : null, s = e && e.reason || "";
  return t && t.busy ? { busy: !0, code: n, reason: t.reason || "connection-limit" } : n === of || ro.test(s) ? { busy: !0, code: n, reason: s || "connection-limit" } : { busy: !1, code: n, reason: s };
}
class dd {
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
        const f = u && u.headers && u.headers["x-xi-reason"];
        a = {
          statusCode: u && u.statusCode,
          reason: f,
          busy: u && u.statusCode === 503 && ro.test(f || "")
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
        const u = pi(c, a);
        this._emit("close", u);
        const f = new Error(u.busy ? "single-client-busy: the backend has no free connection slot" : "connection failed before open");
        f.busy = u.busy, f.reason = u.reason, f.code = u.code, f.beforeOpen = !0, s(f);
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
        this._emit("close", pi(c, a));
      }, r.onopen = async () => {
        i = !0, this._emit("open", { url: this.url });
        try {
          if (t.checkVersion) {
            const c = await this.cmd("version"), u = c && c.version, f = t.checkVersion === !0 ? lf : t.checkVersion;
            if (!(typeof f == "function" ? f(c) : f instanceof RegExp ? f.test(u) : u === f)) {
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
class hd {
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
      label: Ze(t, "seat.control"),
      button: !1,
      buttonText: "",
      confirm: null,
      tooltip: Ze(t, "seat.tip.control")
    } : {
      visible: !0,
      kind: "observer",
      label: Ze(t, "seat.observer"),
      button: !0,
      buttonText: Ze(t, "seat.take"),
      confirm: this.heldByOther ? Ze(t, "seat.confirm") : null,
      tooltip: Ze(t, "seat.tip.observer")
    } : { visible: !1, kind: "unknown", label: "", button: !1, buttonText: "", confirm: null, tooltip: "" };
  }
}
function cf(e) {
  return e && typeof e == "object" && !Array.isArray(e) ? { ...e, type: "status" } : { type: "status", value: e };
}
function uf(e) {
  return !!(e && e.type === "exchange" && e.cmd);
}
const mi = "__xi_vscode_state__";
function ff(e = {}) {
  const { client: t, instance: n, onSend: s } = e, r = e.win || globalThis;
  if (!t || typeof t.exchange != "function")
    throw new Error("createVsCodeApi: opts.client needs an exchange(instance, cmd) method");
  if (!n) throw new Error("createVsCodeApi: opts.instance (the panel's instance id) is required");
  return {
    // The panel's ONLY outbound channel. Non-exchange messages are ignored (the
    // real host bridge only forwards exchange; other verbs are host details).
    postMessage(i) {
      if (uf(i)) {
        if (s)
          try {
            s(i.cmd);
          } catch {
          }
        Promise.resolve().then(() => t.exchange(n, i.cmd)).then((a) => r.postMessage(cf(a), "*")).catch((a) => r.postMessage({ type: "status", error: String(a && a.message || a) }, "*"));
      }
    },
    getState() {
      try {
        const i = r.sessionStorage && r.sessionStorage.getItem(mi);
        return i ? JSON.parse(i) : null;
      } catch {
        return null;
      }
    },
    setState(i) {
      try {
        r.sessionStorage && r.sessionStorage.setItem(mi, JSON.stringify(i));
      } catch {
      }
      return i;
    }
  };
}
function pd(e = {}) {
  const t = e.win || globalThis, n = ff(e), s = t.acquireVsCodeApi;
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
const vi = {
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
}, Br = /* @__PURE__ */ new Map();
function df(e, t) {
  Br.set(e, t);
}
function md(e) {
  Br.delete(e);
}
function hf(e, t, { label: n, min: s, max: r, step: i }, a) {
  const o = e.createElement(t);
  n && o.setAttribute("label", n);
  for (const [l, c] of [["min", s], ["max", r], ["step", i]])
    c != null && o.setAttribute(l, String(c));
  return o.addEventListener("change", (l) => a(l.detail.value, o)), o;
}
async function vd(e, t) {
  const { client: n, instance: s, widgets: r } = t, i = e.ownerDocument || globalThis.document, a = await n.getInstanceDef(s) || {}, o = a.$schema;
  if (!o) return null;
  const l = {};
  for (const [h, g] of Object.entries(a))
    h !== "$schema" && h !== "$v" && h !== "$rev" && (l[h] = g);
  const c = [], u = [], f = async (h, g) => {
    l[h] = g;
    try {
      await n.setInstanceDef(s, { ...l });
    } catch {
    }
    e.dispatchEvent(new CustomEvent("xi-change", { detail: { key: h, value: g }, bubbles: !0 }));
  }, d = (h, g) => {
    g.span && (h.style.gridColumn = `span ${g.span}`), g.rows && (h.style.gridRow = `span ${g.rows}`);
  }, x = (h, g) => {
    if (h) {
      if (h.type === "control") return w(h, g);
      if (h.type === "tabs" || h.children && h.children.some((y) => y.type === "tab"))
        return v(h, g);
      if (h.type === "grid") return b(h, g);
      if (h.type === "section") return m(h, g);
      for (const y of h.children || []) x(y, g);
    }
  }, v = (h, g) => {
    const y = (h.children || []).filter((E) => E.type === "tab"), _ = i.createElement("div");
    _.className = "xi-tabs";
    const k = i.createElement("div");
    k.className = "xi-tabbar";
    const C = [];
    y.forEach((E, M) => {
      const T = i.createElement("button");
      T.className = "xi-tab", T.type = "button", T.textContent = E.title || `Tab ${M + 1}`;
      const N = i.createElement("div");
      N.className = "xi-tabpanel", N.style.display = M === 0 ? "" : "none", M === 0 && T.classList.add("active"), T.addEventListener("click", () => {
        C.forEach((A, $) => {
          A.panel.style.display = $ === M ? "" : "none", A.btn.classList.toggle("active", $ === M);
        });
      });
      for (const A of E.children || []) x(A, N);
      k.appendChild(T), _.appendChild(N), C.push({ btn: T, panel: N });
    }), _.insertBefore(k, _.firstChild), g.appendChild(_);
  }, b = (h, g) => {
    const y = i.createElement("div");
    y.className = "xi-grid", y.style.display = "grid", y.style.gridTemplateColumns = `repeat(${h.columns || 12}, 1fr)`;
    for (const _ of h.children || []) x(_, y);
    g.appendChild(y);
  }, m = (h, g) => {
    const y = i.createElement("section");
    if (y.className = "xi-section", h.collapsed && (y.dataset.collapsed = "1"), h.title) {
      const k = i.createElement("h3");
      k.className = "xi-section-title", k.textContent = h.title, y.appendChild(k);
    }
    const _ = i.createElement("div");
    _.className = "xi-section-body";
    for (const k of h.children || []) x(k, _);
    y.appendChild(_), d(y, h), g.appendChild(y);
  }, w = (h, g) => {
    const y = h.widget, _ = r && y in r ? r[y] : Br.get(y);
    if (typeof _ == "function") {
      const T = _(h, { doc: i, client: n, instance: s, state: l, pushDef: f }), N = T && T.el ? T : { el: T };
      if (!N.el) return;
      d(N.el, h), g.appendChild(N.el), N.update && c.push({ update: N.update }), N.destroy && u.push(N.destroy);
      return;
    }
    const k = typeof _ == "string";
    if (!k && (y === "title" || y === "label")) {
      const T = i.createElement(y === "title" ? "h4" : "p");
      T.className = y === "title" ? "xi-title" : "xi-label", T.textContent = h.label || "", d(T, h), g.appendChild(T);
      return;
    }
    if (!k && y === "divider") {
      const T = i.createElement("hr");
      T.className = "xi-divider", g.appendChild(T);
      return;
    }
    if (!k && y === "readout") {
      const T = i.createElement("div");
      T.className = "xi-readout";
      const N = i.createElement("div");
      N.className = "xi-readout-k", N.textContent = h.label || h.key || "";
      const A = i.createElement("div");
      A.className = "xi-readout-v", A.textContent = String(l[h.key] ?? ""), T.appendChild(N), T.appendChild(A), d(T, h), h.key && c.push({ el: A, key: h.key, readout: !0 }), g.appendChild(T);
      return;
    }
    if (!k && y === "view") {
      const T = i.createElement("div");
      T.className = "xi-view", h.channel && (T.dataset.channel = h.channel), h.label && T.setAttribute("label", h.label), d(T, h), g.appendChild(T);
      return;
    }
    if (!k && y === "button") {
      const T = i.createElement("button");
      T.className = "xi-button", T.type = "button", T.textContent = h.label || h.command || "", T.addEventListener("click", () => {
        n.exchangeInstance && n.exchangeInstance(s, { command: h.command });
      }), d(T, h), g.appendChild(T);
      return;
    }
    if (!k && y === "range") {
      const T = i.createElement("xi-range");
      h.label && T.setAttribute("label", h.label);
      for (const [A, $] of [["min", h.min], ["max", h.max], ["step", h.step]])
        $ != null && T.setAttribute(A, String($));
      h.sem && T.setAttribute("data-sem", h.sem), T.addEventListener("change", (A) => {
        const { low: $, high: te } = A.detail || {};
        h.key && $ != null && (l[h.key] = $), h.key2 && te != null && (l[h.key2] = te), f(h.key, l[h.key]);
      });
      const N = i.createElement("div");
      N.className = "xi-control", N.appendChild(T), d(N, h), g.appendChild(N), h.key in l && (T.low = l[h.key]), h.key2 in l && (T.high = l[h.key2]), c.push({ el: T, key: h.key, key2: h.key2, range: !0 });
      return;
    }
    if (!k && !(y in vi)) {
      const T = i.createElement("div");
      T.className = "xi-missing", T.style.cssText = "border:1px dashed #d97706;border-radius:6px;padding:8px 10px;font-size:12px;opacity:.85", T.textContent = `⚠ no component for widget "${y}"` + (h.key ? ` (key: ${h.key})` : "") + ` — wire it with registerWidget("${y}", …)`, d(T, h), g.appendChild(T);
      return;
    }
    const C = k ? _ : vi[y], E = hf(i, C, {
      label: h.label,
      min: h.min,
      max: h.max,
      step: h.step
    }, (T) => f(h.key, T));
    h.sem && E.setAttribute("data-sem", h.sem), C !== `xi-${y}` && E.setAttribute("data-widget", y), y === "numpad" && E.setAttribute("numpad", "");
    const M = i.createElement("div");
    M.className = "xi-control", M.appendChild(E), d(M, h), g.appendChild(M), h.options != null && (E.options = h.options), h.key in l && (E.value = l[h.key]), c.push({ el: E, key: h.key });
  };
  return e.innerHTML = "", x(o, e), {
    async refresh() {
      const h = await n.getInstanceDef(s) || {};
      for (const [g, y] of Object.entries(h))
        g !== "$schema" && g !== "$v" && g !== "$rev" && (l[g] = y);
      for (const g of c) {
        if (g.update) {
          g.update(l);
          continue;
        }
        if (g.range) {
          g.key in l && (g.el.low = l[g.key]), g.key2 in l && (g.el.high = l[g.key2]);
          continue;
        }
        g.key in l && (g.readout ? g.el.textContent = String(l[g.key]) : g.el.value = l[g.key]);
      }
    },
    destroy() {
      for (const h of u)
        try {
          h();
        } catch {
        }
      e.innerHTML = "";
    }
  };
}
const pf = {
  slider: "xi-slider",
  number: "xi-number",
  toggle: "xi-toggle",
  radio: "xi-radio",
  dropdown: "xi-dropdown",
  text: "xi-text"
};
function io(e, t, n) {
  const s = pf[t.type] || "xi-number", r = e.createElement(s);
  t.label && r.setAttribute("label", t.label);
  for (const i of ["min", "max", "step"]) t[i] != null && r.setAttribute(i, String(t[i]));
  return r.addEventListener("change", (i) => n(i.detail.value, r)), r;
}
function mf(e, { section: t = "Config", tag: n = "control" } = {}) {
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
async function gd(e, t) {
  const { client: n, instance: s, sectionFilter: r } = t, i = e.ownerDocument || globalThis.document, a = await n.getInstanceDef(s) || {}, o = { ...a }, l = t.descriptor && t.descriptor.length ? t.descriptor : mf(a), c = [];
  e.innerHTML = "";
  for (const u of l) {
    if (r && !r(u)) continue;
    const f = i.createElement("section");
    if (f.className = "xi-section", f.dataset.tag = u.tag || "control", u.section) {
      const d = i.createElement("h3");
      d.className = "xi-section-title", d.textContent = u.section, f.appendChild(d);
    }
    for (const d of u.controls || []) {
      const x = io(i, d, async (b) => {
        o[d.key] = b;
        try {
          await n.setInstanceDef(s, { ...o });
        } catch {
        }
        e.dispatchEvent(new CustomEvent("xi-change", { detail: { key: d.key, value: b }, bubbles: !0 }));
      }), v = i.createElement("div");
      v.className = "xi-control", v.appendChild(x), f.appendChild(v), d.options != null && (x.options = d.options), d.key in o && (x.value = o[d.key]), c.push({ el: x, key: d.key });
    }
    e.appendChild(f);
  }
  return {
    // Re-read the def from the backend and push values back into the controls.
    async refresh() {
      const u = await n.getInstanceDef(s) || {};
      Object.assign(o, u);
      for (const { el: f, key: d } of c) d in o && (f.value = o[d]);
    },
    destroy() {
      e.innerHTML = "";
    }
  };
}
function vf(e = []) {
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
function bd(e, t) {
  const { client: n, params: s, section: r = "Parameters", values: i = {} } = t, a = e.ownerDocument || globalThis.document, o = vf(s), l = { ...i };
  for (const f of o) !(f.key in l) && f.default !== void 0 && (l[f.key] = f.default);
  const c = [];
  e.innerHTML = "";
  const u = a.createElement("section");
  if (u.className = "xi-section", u.dataset.tag = "param", r) {
    const f = a.createElement("h3");
    f.className = "xi-section-title", f.textContent = r, u.appendChild(f);
  }
  for (const f of o) {
    const d = io(a, f, async (v) => {
      l[f.key] = v;
      try {
        await n.setParam(f.key, v);
      } catch {
      }
      e.dispatchEvent(new CustomEvent("xi-param", { detail: { name: f.key, value: v }, bubbles: !0 }));
    }), x = a.createElement("div");
    x.className = "xi-control", x.appendChild(d), u.appendChild(x), f.options != null && (d.options = f.options), f.key in l && (d.value = l[f.key]), c.push({ el: d, key: f.key });
  }
  return e.appendChild(u), {
    setValues(f) {
      Object.assign(l, f);
      for (const { el: d, key: x } of c) x in l && (d.value = l[x]);
    },
    values() {
      return { ...l };
    },
    destroy() {
      e.innerHTML = "";
    }
  };
}
const gi = -(2n ** 63n), bi = 2n ** 63n - 1n, yi = 2n ** 64n - 1n, gf = 64, bf = 2146959360, yf = 0;
class xf {
  constructor(t, n) {
    this.code = t, this.data = n;
  }
}
class ao extends Error {
  constructor(t) {
    super(t), this.name = new.target.name;
  }
}
class oo extends ao {
}
class wf extends oo {
}
class _t extends ao {
}
class Cn extends _t {
}
class _f extends _t {
}
class xi extends _t {
}
class wi extends _t {
}
class kf extends _t {
}
new TextEncoder();
function _i(e, t) {
  const n = Number(e >> 32n & 0xffffffffn), s = Number(e & 0xffffffffn);
  t.u32(n), t.u32(s);
}
function ki(e, t) {
  if (t.u8(203), Number.isNaN(e)) {
    t.u32(bf), t.u32(yf);
    return;
  }
  const n = new DataView(new ArrayBuffer(8));
  n.setFloat64(0, e, !1), t.bytes(new Uint8Array(n.buffer));
}
function Ef(e, { maxDepth: t = gf, allowExt: n = [] } = {}) {
  const s = new Cf(e, t, new Set(n)), r = s.readValue(0);
  if (s.off !== s.b.length)
    throw new _f(`${s.b.length - s.off} trailing byte(s) after the top-level value`);
  return r;
}
const Tf = new TextDecoder("utf-8", { fatal: !1 });
class Cf {
  constructor(t, n, s) {
    this.b = t, this.dv = new DataView(t.buffer, t.byteOffset, t.byteLength), this.off = 0, this.maxDepth = n, this.allowExt = s;
  }
  _remaining() {
    return this.b.length - this.off;
  }
  _need(t) {
    if (t < 0 || this.off + t > this.b.length)
      throw new Cn(`need ${t} byte(s) at offset ${this.off} but only ${this._remaining()} remain`);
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
    if (t > this.maxDepth) throw new xi(`nesting exceeded maxDepth=${this.maxDepth}`);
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
        throw new _t("0xc1 is not a valid msgpack byte");
      default:
        throw new _t(`unsupported msgpack byte 0x${n.toString(16)}`);
    }
  }
  _readStr(t) {
    const n = this._need(t);
    return Tf.decode(this.b.subarray(n, n + t));
  }
  _readBin(t) {
    const n = this._need(t);
    return this.b.slice(n, n + t);
  }
  _readExt(t) {
    const n = Number(this._int(1)), s = this._need(t);
    if (!this.allowExt.has(n)) throw new kf(`ext type ${n} rejected (not in allowExt)`);
    return new xf(n, this.b.slice(s, s + t));
  }
  _readArray(t, n) {
    if (t > this._remaining())
      throw new Cn(`array claims ${t} element(s) but only ${this._remaining()} byte(s) remain`);
    const s = new Array(t);
    for (let r = 0; r < t; r++) s[r] = this.readValue(n + 1);
    return s;
  }
  _readMap(t, n) {
    if (t > Math.floor(this._remaining() / 2))
      throw new Cn(`map claims ${t} pair(s) but only ${this._remaining()} byte(s) remain`);
    const s = {};
    for (let r = 0; r < t; r++) {
      const i = this.readValue(n + 1);
      if (typeof i != "string") throw new wi(`canonical map keys must be string, got ${typeof i}`);
      s[i] = this.readValue(n + 1);
    }
    return s;
  }
  // ---- transcode: read one value, re-emit canonically, preserving type ----
  transcodeValue(t, n) {
    if (t > this.maxDepth) throw new xi(`nesting exceeded maxDepth=${this.maxDepth}`);
    const s = this._u8();
    if (s <= 127) {
      st(BigInt(s), n);
      return;
    }
    if (s >= 224) {
      st(BigInt(s - 256), n);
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
      Sn(this._strBytes(s & 31), n);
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
        Us(this._readBin(Number(this._uint(1))), n);
        return;
      case 197:
        Us(this._readBin(Number(this._uint(2))), n);
        return;
      case 198:
        Us(this._readBin(Number(this._uint(4))), n);
        return;
      case 202: {
        const r = this._need(4);
        ki(this.dv.getFloat32(r, !1), n);
        return;
      }
      case 203: {
        const r = this._need(8);
        ki(this.dv.getFloat64(r, !1), n);
        return;
      }
      case 204:
        st(this._uint(1), n);
        return;
      case 205:
        st(this._uint(2), n);
        return;
      case 206:
        st(this._uint(4), n);
        return;
      case 207:
        st(this._uint(8), n);
        return;
      case 208:
        st(this._int(1), n);
        return;
      case 209:
        st(this._int(2), n);
        return;
      case 210:
        st(this._int(4), n);
        return;
      case 211:
        st(this._int(8), n);
        return;
      case 217:
        Sn(this._strBytes(Number(this._uint(1))), n);
        return;
      case 218:
        Sn(this._strBytes(Number(this._uint(2))), n);
        return;
      case 219:
        Sn(this._strBytes(Number(this._uint(4))), n);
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
        throw new _t("0xc1 is not a valid msgpack byte");
      default:
        throw new _t(`unsupported msgpack byte 0x${s.toString(16)}`);
    }
    throw new oo("the default canonical writer cannot emit ext types");
  }
  _strBytes(t) {
    const n = this._need(t);
    return this.b.slice(n, n + t);
  }
  _transArray(t, n, s) {
    if (t > this._remaining())
      throw new Cn(`array claims ${t} element(s) but only ${this._remaining()} byte(s) remain`);
    s.u8(221), s.u32(t);
    for (let r = 0; r < t; r++) this.transcodeValue(n + 1, s);
  }
  _transMap(t, n, s) {
    if (t > Math.floor(this._remaining() / 2))
      throw new Cn(`map claims ${t} pair(s) but only ${this._remaining()} byte(s) remain`);
    s.u8(223), s.u32(t);
    for (let r = 0; r < t; r++) {
      const i = this._u8();
      let a;
      if (i >= 160 && i <= 191) a = this._strBytes(i & 31);
      else if (i === 217) a = this._strBytes(Number(this._uint(1)));
      else if (i === 218) a = this._strBytes(Number(this._uint(2)));
      else if (i === 219) a = this._strBytes(Number(this._uint(4)));
      else throw new wi(`canonical map keys must be string (marker 0x${i.toString(16)})`);
      Sn(a, s), this.transcodeValue(n + 1, s);
    }
  }
}
function st(e, t) {
  if (e >= gi && e <= bi) {
    t.u8(211);
    const n = e < 0n ? (1n << 64n) + e : e;
    _i(n, t);
  } else if (e > bi && e <= yi)
    t.u8(207), _i(e, t);
  else
    throw new wf(`integer ${e} is outside the canonical range [${gi}, ${yi}]`);
}
function Sn(e, t) {
  t.u8(219), t.u32(e.length), t.bytes(e);
}
function Us(e, t) {
  t.u8(198), t.u32(e.length), t.bytes(e);
}
const Sf = {
  u8: { size: 1, read: (e, t) => e.getUint8(t) },
  u16: { size: 2, read: (e, t) => e.getUint16(t, !0) },
  i32: { size: 4, read: (e, t) => e.getInt32(t, !0) },
  f32: { size: 4, read: (e, t) => e.getFloat32(t, !0) },
  f64: { size: 8, read: (e, t) => e.getFloat64(t, !0) }
};
function Qn(e) {
  if (e instanceof DataView) return e;
  if (e instanceof ArrayBuffer) return new DataView(e);
  if (ArrayBuffer.isView(e)) return new DataView(e.buffer, e.byteOffset, e.byteLength);
  throw new Error("payload must be an ArrayBuffer / TypedArray / DataView");
}
function lo(e, t, n) {
  const s = Sf[t];
  if (!s) throw new Error(`readScalars: unsupported dt "${t}"`);
  const r = Qn(e);
  if (r.byteLength < n * s.size) throw new Error("readScalars: payload shorter than count*elem_size");
  const i = new Float64Array(n);
  for (let a = 0; a < n; a++) i[a] = s.read(r, a * s.size);
  return i;
}
function co(e, t) {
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
function Xs(e, t, n) {
  return e + (t - e) * n;
}
function Ei(e, t) {
  const n = Math.min(1, Math.max(0, t)) * (e.length - 1), s = Math.floor(n), r = n - s, i = e[s], a = e[Math.min(e.length - 1, s + 1)];
  return [Math.round(Xs(i[0], a[0], r)), Math.round(Xs(i[1], a[1], r)), Math.round(Xs(i[2], a[2], r))];
}
const Nf = [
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
], Af = [[0, 0, 131], [0, 60, 170], [5, 255, 255], [255, 255, 0], [250, 0, 0], [128, 0, 0]], Ti = {
  gray: (e) => {
    const t = Math.round(Math.min(1, Math.max(0, e)) * 255);
    return [t, t, t];
  },
  viridis: (e) => Ei(Nf, e),
  jet: (e) => Ei(Af, e)
};
function $f(e, t, n, s) {
  const r = Qn(e);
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
function Mf(e, t, n, s, { range: r, colormap: i = "viridis" } = {}) {
  const a = lo(e, s, t * n), { norm: o, min: l, max: c } = co(a, r), u = Ti[i] || Ti.viridis, f = new Uint8ClampedArray(t * n * 4);
  for (let d = 0; d < t * n; d++) {
    const [x, v, b] = u(o[d]), m = d * 4;
    f[m] = x, f[m + 1] = v, f[m + 2] = b, f[m + 3] = 255;
  }
  return { rgba: f, min: l, max: c };
}
function Of(e, { width: t, height: n, range: s, pad: r = 2 } = {}) {
  const i = e.length, { norm: a } = co(e, s), o = Math.max(1, t - 2 * r), l = Math.max(1, n - 2 * r), c = new Array(i);
  for (let u = 0; u < i; u++) {
    const f = r + (i === 1 ? o / 2 : u / (i - 1) * o), d = r + (1 - a[u]) * l;
    c[u] = [f, d];
  }
  return c;
}
function Lf(e) {
  const t = e.w | 0, n = e.h | 0;
  return e.n ? e.n | 0 : n === 1 ? t : t === 1 ? n : Math.max(t, n);
}
function If(e, { w: t = 1, h: n = 1, vw: s = t, vh: r = n } = {}) {
  const i = s / t, a = r / n, o = (c, u) => [c * i, u * a], l = [];
  for (const c of e || []) {
    const u = c.color || "#39f";
    if (c.type === "point") {
      const [f, d] = o(c.x, c.y);
      l.push({ type: "point", x: f, y: d, r: c.r || 3, color: u });
    } else if (c.type === "box") {
      const [f, d] = o(c.x, c.y);
      l.push({ type: "box", x: f, y: d, w: c.w * i, h: c.h * a, color: u });
    } else c.type === "polyline" && l.push({ type: "polyline", points: (c.points || []).map(([f, d]) => o(f, d)), closed: !!c.closed, color: u });
  }
  return l;
}
function Rf(e) {
  const t = e && typeof e == "object" && !Array.isArray(e) ? e : e instanceof Map ? Object.fromEntries(e) : { value: e }, n = (s) => s === null || typeof s != "object" ? String(s) : JSON.stringify(s);
  return Object.entries(t).map(([s, r]) => [s, n(r)]);
}
function Pf(e, t = 16) {
  const n = Qn(e), s = Math.min(t, n.byteLength), r = [];
  for (let i = 0; i < s; i++) r.push(n.getUint8(i).toString(16).padStart(2, "0"));
  return r.join(" ") + (n.byteLength > s ? " …" : "");
}
function Df(e, t) {
  const n = t ? Qn(t).byteLength : 0;
  return { type: e && e.t || "unknown", size: n, preview: t ? Pf(t) : "" };
}
function Ff(e = {}) {
  if (e.render && uo[e.render]) return e.render;
  if (e.render === "table") return "table";
  const t = e.t, n = e.dt;
  if (t === "xi/image") {
    if (n === "u8") return "image";
    if (n === "f32" || n === "u16" || n === "f64")
      return e.h === 1 || e.w === 1 ? "profile" : "heatmap";
  }
  return "hex";
}
function rs(e, t, n) {
  const r = (e.ownerDocument || globalThis.document).createElement("canvas");
  return r.width = t, r.height = n, e.innerHTML = "", e.appendChild(r), r;
}
function Ci(e, t, n, s) {
  const r = e.getContext && e.getContext("2d");
  if (!r || !r.putImageData) return !1;
  const i = e.ownerDocument || globalThis.document, a = r.createImageData ? r.createImageData(n, s) : new i.defaultView.ImageData(n, s);
  return a.data.set(t), r.putImageData(a, 0, 0), !0;
}
const uo = {
  image(e, { desc: t, payload: n }) {
    const { w: s, h: r, c: i = 1 } = t, a = $f(n, s, r, i);
    return Ci(rs(e, s, r), a, s, r), { kind: "image", w: s, h: r, c: i };
  },
  heatmap(e, { desc: t, payload: n }) {
    const { w: s, h: r, dt: i = "f32" } = t, { rgba: a, min: o, max: l } = Mf(n, s, r, i, { range: t.range, colormap: t.colormap });
    return Ci(rs(e, s, r), a, s, r), { kind: "heatmap", w: s, h: r, min: o, max: l, colormap: t.colormap || "viridis" };
  },
  profile(e, { desc: t, payload: n }) {
    const s = Lf(t), r = lo(n, t.dt || "f32", s), i = t.width || 240, a = t.height || 80, o = Of(r, { width: i, height: a, range: t.range }), l = rs(e, i, a), c = l.getContext && l.getContext("2d");
    return c && c.beginPath && (c.strokeStyle = t.color || "#39f", c.beginPath(), o.forEach(([u, f], d) => d ? c.lineTo(u, f) : c.moveTo(u, f)), c.stroke()), { kind: "profile", n: s, points: o };
  },
  overlay(e, { desc: t, refs: n = {} }) {
    const { w: s = 1, h: r = 1 } = t, i = t.width || s, a = t.height || r, o = If(t.shapes, { w: s, h: r, vw: i, vh: a }), l = rs(e, i, a), c = l.getContext && l.getContext("2d");
    if (c && c.beginPath) {
      const u = t.image && n[t.image];
      u && c.drawImage && c.drawImage(u, 0, 0, i, a);
      for (const f of o)
        c.strokeStyle = f.color, c.fillStyle = f.color, c.beginPath(), f.type === "point" ? (c.arc(f.x, f.y, f.r, 0, Math.PI * 2), c.fill()) : f.type === "box" ? c.strokeRect(f.x, f.y, f.w, f.h) : f.type === "polyline" && (f.points.forEach(([d, x], v) => v ? c.lineTo(d, x) : c.moveTo(d, x)), f.closed && c.closePath(), c.stroke());
    }
    return { kind: "overlay", ops: o };
  },
  table(e, { desc: t, payload: n }) {
    let s = t.value;
    if (n)
      try {
        s = Ef(n instanceof Uint8Array ? n : new Uint8Array(Qn(n).buffer));
      } catch {
      }
    const r = Rf(s ?? t), i = e.ownerDocument || globalThis.document;
    e.innerHTML = "";
    const a = i.createElement("table");
    a.className = "xi-render-table";
    for (const [o, l] of r) {
      const c = i.createElement("tr"), u = i.createElement("th");
      u.textContent = o;
      const f = i.createElement("td");
      f.textContent = l, c.appendChild(u), c.appendChild(f), a.appendChild(c);
    }
    return e.appendChild(a), { kind: "table", rows: r };
  },
  hex(e, { desc: t, payload: n }) {
    const s = Df(t, n), r = e.ownerDocument || globalThis.document;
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
function yd(e, t) {
  const n = Ff(t.desc || {});
  return uo[n](e, t);
}
async function xd(e, t) {
  const { client: n, instance: s, pluginlets: r = [], registry: i, onMissing: a } = t, o = e.ownerDocument || globalThis.document, l = i || await Bf(), c = [];
  for (const u of r) {
    const f = l[u];
    if (typeof f != "function") {
      (a || ((v) => console.warn(`[pluginlet] no UI registered for "${v}"`)))(u);
      continue;
    }
    const d = o.createElement("div");
    d.className = "xi-plet", d.dataset.pluginlet = u, e.appendChild(d);
    const x = await f(d, { client: n, instance: s });
    x ? c.push({ name: u, panel: x }) : d.remove();
  }
  return {
    mounted: c,
    destroy() {
      var u, f;
      for (const d of c) (f = (u = d.panel) == null ? void 0 : u.destroy) == null || f.call(u);
      e.innerHTML = "";
    }
  };
}
let Nn = null;
async function Bf() {
  if (Nn) return Nn;
  try {
    ({ PLUGINLET_UI: Nn } = await import("./_virtual_xi-pluginlet-registry-9IRbe6lg.js"));
  } catch {
    Nn = {};
  }
  return Nn;
}
function wd(e, t = {}) {
  const { frame: n, overlay: s, target: r, options: i, view: a, legend: o, interactive: l } = t;
  if (!n && !s && !t.image && (t.client || t.instance)) return null;
  const u = (e.ownerDocument || globalThis.document).createElement("xi-overlay-layer");
  return o && u.setAttribute("legend", ""), l && u.setAttribute("interactive", ""), r != null && (u.target = r), i && (u.options = i), a && (u.view = a), e.appendChild(u), (s || n) && (u.overlay = s || n), {
    element: u,
    update(f) {
      u.overlay = f;
    },
    setOptions(f) {
      u.setOptions(f);
    },
    describe() {
      return u.describe();
    },
    hitTest(f, d) {
      return u.hitTest(f, d);
    },
    destroy() {
      u.remove();
    }
  };
}
function zf(e, t) {
  return { type: "viewport", channel: e, x: t.x | 0, y: t.y | 0, w: t.w | 0, h: t.h | 0 };
}
function _d(e, t, n, s = {}) {
  const r = s.viewportThrottleMs ?? 100, i = document.createElement("canvas");
  i.style.width = "100%", i.style.height = "100%", i.style.display = "block", e.appendChild(i);
  const a = i.getContext("2d");
  let o = 0, l = 0, c = { x: 0, y: 0, w: 0, h: 0 }, u = 0, f = null;
  const d = () => {
    f = null, !(c.w <= 0 || c.h <= 0) && (u = Si(), n.send(zf(t, c)));
  }, x = () => {
    if (f !== null) return;
    const C = Math.max(0, r - (Si() - u));
    f = window.setTimeout(d, C);
  };
  let v = 0;
  const b = (C, E) => {
    const M = ++v, T = new Blob([C], { type: "image/jpeg" }), N = URL.createObjectURL(T), A = new Image();
    A.onload = () => {
      if (URL.revokeObjectURL(N), M !== v) return;
      const $ = (E == null ? void 0 : E.w) ?? (o || A.naturalWidth), te = (E == null ? void 0 : E.h) ?? (l || A.naturalHeight);
      o !== $ || l !== te ? (o = $, l = te, c = (E == null ? void 0 : E.crop) ?? { x: 0, y: 0, w: $, h: te }) : E && f === null && !h && (c = E.crop), i.width = A.naturalWidth, i.height = A.naturalHeight, a.drawImage(A, 0, 0);
    }, A.onerror = () => URL.revokeObjectURL(N), A.src = N;
  }, m = (C, E, M) => {
    if (o === 0) return;
    const T = sn(c.w * M, Math.min(16, o), o), N = sn(c.h * M, Math.min(16, l), l), A = C / i.clientWidth, $ = E / i.clientHeight;
    c = {
      x: sn(c.x + (c.w - T) * A, 0, o - T),
      y: sn(c.y + (c.h - N) * $, 0, l - N),
      w: T,
      h: N
    }, x();
  }, w = (C) => {
    C.preventDefault(), m(C.offsetX, C.offsetY, C.deltaY > 0 ? 1.1 : 1 / 1.1);
  };
  let h = null;
  const g = (C) => h = { x: C.clientX, y: C.clientY }, y = () => h = null, _ = (C) => {
    if (!h || o === 0) return;
    const E = (C.clientX - h.x) / i.clientWidth * c.w, M = (C.clientY - h.y) / i.clientHeight * c.h;
    c = {
      ...c,
      x: sn(c.x - E, 0, o - c.w),
      y: sn(c.y - M, 0, l - c.h)
    }, h = { x: C.clientX, y: C.clientY }, x();
  };
  i.addEventListener("wheel", w, { passive: !1 }), i.addEventListener("mousedown", g), window.addEventListener("mouseup", y), window.addEventListener("mousemove", _);
  const k = n.onFrame(t, b);
  return () => {
    ++v, f !== null && window.clearTimeout(f), i.removeEventListener("wheel", w), i.removeEventListener("mousedown", g), window.removeEventListener("mouseup", y), window.removeEventListener("mousemove", _), k(), e.removeChild(i);
  };
}
function sn(e, t, n) {
  return e < t ? t : e > n ? n : e;
}
function Si() {
  return typeof performance < "u" ? performance.now() : Date.now();
}
var Wf = /* @__PURE__ */ Z('<div class="stage svelte-1i8due5"><div class="box svelte-1i8due5"><span class="tag svelte-1i8due5"> </span></div></div>');
const Hf = {
  hash: "svelte-1i8due5",
  code: `.stage.svelte-1i8due5 {position:relative;width:100%;aspect-ratio:16 / 9;background:linear-gradient(45deg, var(--xi-border, #2b3444) 1px, transparent 1px) 0 0 / 24px 24px,
      var(--xi-bg, #05070c);border:1px solid var(--xi-border, #2b3444);border-radius:6px;overflow:hidden;}.box.svelte-1i8due5 {position:absolute;border:2px solid var(--xi-accent, #3b82f6);background:color-mix(in srgb, var(--xi-accent, #3b82f6) 15%, transparent);border-radius:2px;}.tag.svelte-1i8due5 {position:absolute;right:2px;bottom:2px;font-size:10px;color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}`
};
function fo(e, t) {
  fe(t, !0), ve(e, Hf);
  let n = L(t, "roi", 7), s = L(t, "img", 23, () => ({ w: 320, h: 180 }));
  const r = (u, f) => Math.max(0, Math.min(100, 100 * u / f));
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
  }, a = Wf(), o = W(a), l = W(o), c = W(l);
  return B(l), B(o), B(a), q(
    (u, f, d, x) => {
      Ra(o, `left:${u ?? ""}%; top:${f ?? ""}%;
              width:${d ?? ""}%; height:${x ?? ""}%`), ae(c, `${n().w ?? ""}×${n().h ?? ""}`);
    },
    [
      () => r(n().x, s().w),
      () => r(n().y, s().h),
      () => r(n().w, s().w),
      () => r(n().h, s().h)
    ]
  ), Y(e, a), de(i);
}
ge(fo, { roi: {}, img: {} }, [], [], { mode: "open" });
var jf = /* @__PURE__ */ Z('<div class="teach svelte-19tk5a0"><div class="head svelte-19tk5a0"><span class="title svelte-19tk5a0">Teach ROI</span> <span class="key svelte-19tk5a0"> </span></div> <!> <div class="fields svelte-19tk5a0"><xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper></div> <button class="apply svelte-19tk5a0">Apply ROI</button></div>', 2);
const Vf = {
  hash: "svelte-19tk5a0",
  code: ".teach.svelte-19tk5a0 {display:grid;gap:10px;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-19tk5a0 {display:flex;justify-content:space-between;align-items:baseline;}.title.svelte-19tk5a0 {font-weight:600;}.key.svelte-19tk5a0 {font-size:10px;opacity:0.6;font-family:monospace;}.fields.svelte-19tk5a0 {display:grid;grid-template-columns:repeat(2, 1fr);gap:8px;}.apply.svelte-19tk5a0 {padding:8px;border-radius:7px;cursor:pointer;font-weight:600;color:#fff;background:var(--xi-accent, #3b82f6);border:none;}.apply.svelte-19tk5a0:disabled {opacity:0.35;cursor:default;}"
};
function ho(e, t) {
  var T;
  fe(t, !0), ve(e, Vf);
  let n = L(t, "values", 7), s = L(t, "pushDef", 7), r = L(t, "node", 7);
  const i = ((T = r()) == null ? void 0 : T.key) || "roi", a = (N) => {
    const [A, $, te, F] = String(N ?? "").split(",").map(Number);
    return { x: A || 0, y: $ || 0, w: te || 120, h: F || 80 };
  };
  let o = /* @__PURE__ */ Ye(wt(a(n()[i])));
  Is(() => {
    Pe(o, a(n()[i]), !0);
  });
  const l = () => `${R(o).x},${R(o).y},${R(o).w},${R(o).h}` !== String(n()[i] ?? ""), c = (N) => (A) => {
    Pe(o, { ...R(o), [N]: Number(A.detail.value) || 0 }, !0);
  };
  var u = {
    get values() {
      return n();
    },
    set values(N) {
      n(N), O();
    },
    get pushDef() {
      return s();
    },
    set pushDef(N) {
      s(N), O();
    },
    get node() {
      return r();
    },
    set node(N) {
      r(N), O();
    }
  }, f = jf(), d = W(f), x = G(W(d), 2), v = W(x);
  B(x), B(d);
  var b = G(d, 2);
  fo(b, {
    get roi() {
      return R(o);
    }
  });
  var m = G(b, 2), w = W(m);
  ie(w, "label", "X"), ie(w, "min", "0"), ie(w, "max", "320"), ie(w, "step", "4"), q(() => ie(w, "value", R(o).x));
  var h = /* @__PURE__ */ Dt(() => c("x")), g = G(w, 2);
  ie(g, "label", "Y"), ie(g, "min", "0"), ie(g, "max", "180"), ie(g, "step", "4"), q(() => ie(g, "value", R(o).y));
  var y = /* @__PURE__ */ Dt(() => c("y")), _ = G(g, 2);
  ie(_, "label", "W"), ie(_, "min", "8"), ie(_, "max", "320"), ie(_, "step", "4"), q(() => ie(_, "value", R(o).w));
  var k = /* @__PURE__ */ Dt(() => c("w")), C = G(_, 2);
  ie(C, "label", "H"), ie(C, "min", "8"), ie(C, "max", "180"), ie(C, "step", "4"), q(() => ie(C, "value", R(o).h));
  var E = /* @__PURE__ */ Dt(() => c("h"));
  B(m);
  var M = G(m, 2);
  return B(f), q(
    (N) => {
      ae(v, `def: ${i ?? ""}`), M.disabled = N;
    },
    [() => !l()]
  ), X("change", w, function(...N) {
    var A;
    (A = R(h)) == null || A.apply(this, N);
  }), X("change", g, function(...N) {
    var A;
    (A = R(y)) == null || A.apply(this, N);
  }), X("change", _, function(...N) {
    var A;
    (A = R(k)) == null || A.apply(this, N);
  }), X("change", C, function(...N) {
    var A;
    (A = R(E)) == null || A.apply(this, N);
  }), X("click", M, () => s()(i, `${R(o).x},${R(o).y},${R(o).w},${R(o).h}`)), Y(e, f), de(u);
}
Be(["change", "click"]);
ge(ho, { values: {}, pushDef: {}, node: {} }, [], [], { mode: "open" });
function kd() {
  df("teach_panel", (e, { instance: t, state: n, pushDef: s }) => {
    const r = document.createElement("div"), i = wt({ values: { ...n }, pushDef: s, node: e, instance: t }), a = Lr(ho, { target: r, props: i });
    return {
      el: r,
      update: (o) => {
        i.values = { ...o };
      },
      // refresh → runes take it from here
      destroy: () => Ma(a)
    };
  });
}
const Gs = /* @__PURE__ */ new WeakMap();
let Uf = 0;
function Xf(e, t) {
  var o;
  let n = Gs.get(e);
  if (!n) {
    const l = /* @__PURE__ */ new Set(), c = e.onBinary((u) => {
      const f = new Uint8Array(u);
      if (f[0] === 255 && f[1] === 216) {
        const x = [...l].filter((v) => v.binding.liveView === !0 && v instanceof vo);
        if (new Set(x.map((v) => v.binding.channel)).size === 1)
          for (const v of x) v.show({ values: {}, images: [{ key: v.binding.key, jpeg: f }] });
        return;
      }
      const d = eo(f);
      if (d != null && d.channel) {
        if (d.v === 1)
          try {
            d.values = JSON.parse(d.json);
          } catch {
            return;
          }
        if (d.values)
          for (const x of l) d.channel === x.binding.channel && x.show(d);
      }
    });
    n = { cards: l, off: c }, Gs.set(e, n);
  }
  n.cards.add(t);
  const s = (l) => e.exchange(t.binding.sink || "expose", {
    command: l,
    channels: [t.binding.channel],
    owner: t.owner,
    session: mr(e)
  }), r = () => s("subscribe").catch(() => {
    n.cards.has(t) && t.message("hmi.pill.noSource");
  }), i = e.onOpen(r), a = e.onClose(() => t.message("hmi.pill.staleWaiting"));
  return ((o = e.ws) == null ? void 0 : o.readyState) === 1 && r(), () => {
    var l;
    i(), a(), n.cards.delete(t), n.cards.size || (n.off(), Gs.delete(e)), ((l = e.ws) == null ? void 0 : l.readyState) === 1 && s("unsubscribe").catch(() => {
    });
  };
}
function ce(e, t) {
  const n = document.createElement(e);
  return t != null && (n.textContent = t), n;
}
class zr extends HTMLElement {
  constructor() {
    super(...arguments);
    K(this, "owner", "hmi-" + ++Uf);
    // Only channel frames change these cards.
    K(this, "revision", 0);
  }
  connectedCallback() {
    var n, s, r, i, a;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" }), this.locale = Ds(((n = this.config) == null ? void 0 : n.lang) || this.lang || navigator.language);
      const o = ce("header", ((s = this.config) == null ? void 0 : s.title) || ((r = this.binding) == null ? void 0 : r.key) || ((i = this.binding) == null ? void 0 : i.channel));
      (a = this.binding) != null && a.instance && o.append(ce("small", this.binding.instance)), this.body = ce("div"), this.body.className = "body", this.shadowRoot.append(ce("style", Gf), o, this.body);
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
    this.message("hmi.pill.waiting"), this.client && ((n = this.binding) != null && n.channel) && (this.stop = Xf(this.client, this));
  }
  feed() {
  }
  message(n) {
    this.revision++, this.body.replaceChildren(ce("span", Ze(this.locale, n)));
  }
  show(n) {
    const s = ++this.revision, { $origin: r, run_id: i } = n.values, a = i ?? (this.binding.seqIsRunId ? n.seq : void 0);
    r !== void 0 && r !== "live" && a != null && this.dispatchEvent(new CustomEvent("xi-nonlive", { bubbles: !0, detail: a })), this.render(n, s).catch(() => {
      s === this.revision && this.message("card.error");
    });
  }
}
const Gf = `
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
function po(e) {
  const { value: t, unit: n, min: s, max: r } = e && typeof e == "object" ? e : { value: e };
  if (!Number.isFinite(t) && typeof t != "string") return null;
  const i = Number.isFinite(s), a = Number.isFinite(r), o = Number.isFinite(t) && (i || a);
  return {
    text: String(t) + (typeof n == "string" && n ? " " + n : ""),
    limits: o ? i && a ? s + " – " + r : i ? "≥ " + s : "≤ " + r : "",
    state: o ? i && t < s || a && t > r ? "NG" : "OK" : ""
  };
}
function mo(e, t) {
  var s;
  const n = (s = e.report) == null ? void 0 : s.data;
  return t ? n && Object.hasOwn(n, t) ? n[t] : e[t] : n;
}
class qf extends zr {
  async render({ values: t }) {
    const n = po(mo(t, this.binding.key || "value"));
    if (!n) return this.message("card.empty");
    const s = ce("section");
    s.dataset.state = n.state, s.append(ce("strong", n.text)), n.state && s.append(ce("b", n.state + " · " + n.limits)), this.body.replaceChildren(s);
  }
}
class Yf extends zr {
  async render({ values: t }) {
    const n = mo(t, this.binding.key);
    if (!n || typeof n != "object" || ArrayBuffer.isView(n)) return this.message("card.empty");
    const s = ce("table"), r = s.createTHead().insertRow();
    for (const a of ["measure", "value", "limits", "status"]) r.append(ce("th", Ze(this.locale, "card." + a)));
    const i = s.createTBody();
    for (const [a, o] of Object.entries(n)) {
      const l = po(o);
      if (!l) continue;
      const c = i.insertRow();
      c.append(ce("td", (o == null ? void 0 : o.name) ?? a), ce("td", l.text), ce("td", l.limits || "—"));
      const u = ce("td", l.state || "—");
      u.dataset.state = l.state, c.append(u);
    }
    if (!i.rows.length) return this.message("card.empty");
    this.body.replaceChildren(s);
  }
}
function Kf({ w: e, h: t, crop: n, scale: s }, r, i) {
  const a = s > 0 ? s : 1, o = (n == null ? void 0 : n.x) ?? 0, l = (n == null ? void 0 : n.y) ?? 0, c = (n == null ? void 0 : n.w) ?? r / a, u = (n == null ? void 0 : n.h) ?? i / a;
  return { x: o, y: l, cw: c, ch: u, w: e || o + c, h: t || l + u };
}
class vo extends zr {
  async render(t, n) {
    var y, _;
    const { images: s = [], values: r } = t, i = this.binding.key, a = i ? s.find((k) => k.key === i) : s.find((k) => k.key === (r.$key || "img") && k.preview) || s.find((k) => k.key === "image" && k.preview) || s.find((k) => k.key === "frame") || s.find((k) => k.key === (r.$key || "img")) || s[0], o = ((y = a == null ? void 0 : a.preview) == null ? void 0 : y.data) ?? (a == null ? void 0 : a.jpeg) ?? r[i || "frame"], l = ce("canvas");
    l.setAttribute("aria-label", ((_ = this.config) == null ? void 0 : _.title) || this.binding.channel);
    const c = l.getContext("2d");
    if (o instanceof Uint8Array) {
      const k = await createImageBitmap(new Blob([o], { type: "image/jpeg" }));
      try {
        if (n !== this.revision) return;
        l.width = k.width, l.height = k.height, c.drawImage(k, 0, 0);
      } finally {
        k.close();
      }
    } else if (a != null && a.pixels && a.dt === "u8" && [1, 3, 4].includes(a.c)) {
      const { w: k, h: C, c: E, pixels: M } = a;
      if (M.length !== k * C * E) return this.message("card.error");
      l.width = k, l.height = C;
      const T = c.createImageData(k, C);
      for (let N = 0, A = 0; N < M.length; N += E, A += 4)
        T.data[A] = M[N], T.data[A + 1] = M[N + (E === 1 ? 0 : 1)], T.data[A + 2] = M[N + (E === 1 ? 0 : 2)], T.data[A + 3] = E === 4 ? M[N + 3] : 255;
      c.putImageData(T, 0, 0);
    } else return this.message("card.empty");
    const { x: u, y: f, cw: d, ch: x, w: v, h: b } = Kf(r, l.width, l.height), m = ce("div");
    m.style.cssText = "position:relative;flex:1;min-height:0;width:100%;container-type:size";
    const w = ce("div");
    w.style.cssText = `position:absolute;inset:0;margin:auto;aspect-ratio:${v}/${b};width:min(100cqw,${100 * v / b}cqh);overflow:hidden`, l.style.cssText = `position:absolute;left:${100 * u / v}%;top:${100 * f / b}%;width:${100 * d / v}%;height:${100 * x / b}%;object-fit:fill`, w.append(l), m.append(w);
    const h = this.overlayLayer(t, (a == null ? void 0 : a.key) ?? i ?? "frame");
    h && w.append(h);
    const g = ce("div");
    g.style.cssText = "display:flex;flex-direction:column;gap:6px;width:100%;height:100%;min-height:0", h && this.overlayLegend && g.append(this.overlayLegend), g.append(m), this.body.replaceChildren(g);
  }
  // xi.overlay/1 geometry riding the SAME frame (same seq) for this image entry,
  // drawn by the overlay plet's <xi-overlay-layer> over the full-image box. The
  // element is reused across frames so legend toggles (layers, NG only, labels)
  // persist. config.overlay: false disables; {legend, interactive, options}.
  overlayLayer(t, n) {
    var o;
    const s = (o = this.config) == null ? void 0 : o.overlay;
    if (s === !1) return null;
    const r = Ua(t), i = r && zn(r, n);
    if (!i) return null;
    let a = this.overlayEl;
    return a || (a = this.overlayEl = document.createElement("xi-overlay-layer"), s != null && s.legend && (this.overlayLegend = document.createElement("xi-overlay-legend"), this.overlayLegend.layer = a), s != null && s.interactive && a.setAttribute("interactive", ""), s != null && s.options && (a.options = s.options)), a.target = i.target, a.overlay = r, a;
  }
}
const Jf = `
  :host { display:block; height:100%; box-sizing:border-box; background:var(--xi-bg,#1e1e1e);
          border:1px solid var(--xi-border,#444); border-radius:6px; color:var(--xi-fg,#ddd); overflow:hidden;
          font:13px/1.4 system-ui,sans-serif; }
  .hd { padding:4px 8px; font-size:11px; letter-spacing:.04em; text-transform:uppercase;
        color:var(--xi-muted,#aaa); border-bottom:1px solid var(--xi-border,#444); }
  .body { padding:8px; height:calc(100% - 24px); box-sizing:border-box; }
`;
function es(e, t) {
  return e.attachShadow({ mode: "open" }), e.shadowRoot.innerHTML = `<style>${Jf}</style>
    <div class="hd"></div><div class="body"></div>`, e.shadowRoot.querySelector(".hd").textContent = t || "", e.shadowRoot.querySelector(".body");
}
const Zf = (e, t) => e.config && e.config.title || t;
function go(e) {
  return e == null ? { kind: "none", label: "—", color: "#bbb" } : e <= -99e4 ? { kind: "sys", label: "SYS", color: "#c084fc" } : e > 0 ? { kind: "ok", label: e > 1 ? `OK${e}` : "OK", color: "var(--xi-ok,#3ad17a)" } : e < 0 ? { kind: "ng", label: e < -1 ? `NG${-e}` : "NG", color: "var(--xi-ng,#ff5b5b)" } : { kind: "na", label: "NA", color: "var(--xi-warn,#ffb454)" };
}
class Qf extends HTMLElement {
  connectedCallback() {
    this.body = es(this, Zf(this, "Verdict")), this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center", this.big = document.createElement("div"), this.big.style.cssText = "font-weight:800;font-size:clamp(20px,7vw,72px);line-height:1", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa);max-width:96%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", this.body.append(this.big, this.sub);
  }
  feed(t) {
    const n = t.result, s = go(n ? n.code : null);
    this.big.textContent = s.label, this.big.style.color = s.color, this.sub.textContent = n && n.msg ? n.msg : "";
  }
}
class bo extends HTMLElement {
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
class ed extends bo {
  connectedCallback() {
    var t, n;
    this.body = es(this, ((t = this.config) == null ? void 0 : t.title) || "Throughput"), this.windowSec = ((n = this.config) == null ? void 0 : n.windowSec) || 60, this.stamps = [], this.lastResult = -1, this.lastCompute = null, this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px", this.big = document.createElement("div"), this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700;color:var(--xi-accent,#9ad)", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa)", this.body.append(this.big, this.sub), this.timer = setInterval(() => this.render(), 1e3);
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
class td extends bo {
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
    this.body = es(this, ((n = this.config) == null ? void 0 : n.title) || "Yield"), this.ok = 0, this.ng = 0, this.last = -1, this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px", this.big = document.createElement("div"), this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa)", this.body.append(this.big, this.sub);
  }
  feed(n) {
    var a;
    const s = n.result;
    if (this.live(s) && s.run_id !== this.last) {
      this.last = s.run_id;
      const o = go(s.code);
      this.recent.set(s.run_id, o.kind), this.recent.size > 512 && this.recent.delete(this.recent.keys().next().value), o.kind === "ok" ? this.ok++ : o.kind === "ng" ? this.ng++ : o.kind === "na" && (this.na = (this.na || 0) + 1);
    }
    const r = this.ok + this.ng, i = r ? 100 * this.ok / r : 0;
    this.big.textContent = `${i.toFixed(1)}%`, this.big.style.color = i >= (((a = this.config) == null ? void 0 : a.warn) ?? 95) ? "var(--xi-ok,#3ad17a)" : "var(--xi-warn,#ffb454)", this.sub.textContent = `OK ${this.ok} / NG ${this.ng}` + (this.na ? ` · NA ${this.na}` : "");
  }
}
class nd extends HTMLElement {
  connectedCallback() {
    var t;
    this.body = es(this, ((t = this.config) == null ? void 0 : t.title) || "Dispatch groups"), this.body.style.cssText = "display:flex;flex-direction:column;gap:10px;padding:10px;overflow:auto", this.peak = {}, this.rows = {};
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
class sd extends HTMLElement {
  connectedCallback() {
    var s, r, i;
    if (this.map) return;
    const t = ((s = this.config) == null ? void 0 : s.lang) || this.getAttribute("lang") || "", n = Ds(t || globalThis.navigator && navigator.language);
    this.body = es(this, ((r = this.config) == null ? void 0 : r.title) || Ze(n, "hmi.card")), this.body.style.padding = "0", this.map = document.createElement("xi-step-map"), (i = this.config) != null && i.sink && this.map.setAttribute("sink", this.config.sink), t && this.map.setAttribute("lang", t), this.body.appendChild(this.map), this._client && (this.map.client = this._client);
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
const yo = {
  verdict: Qf,
  throughput: ed,
  yield: td,
  groups: nd,
  steps: sd,
  value: qf,
  image: vo,
  table: Yf
};
for (const [e, t] of Object.entries(yo)) customElements.define(`xi-card-${e}`, t);
const Wr = (e) => !!(e && e.card), tn = (e) => !!(e && (e.dir === "row" || e.dir === "col") && Array.isArray(e.children) && e.children.length >= 1), pt = (e) => !!(e && Array.isArray(e.tabs) && e.tabs.length >= 1 && e.tabs.every((t) => t && t.child)), ts = () => ({ type: "verdict", bind: {}, config: { title: "(empty)" } });
function Hr(e) {
  const t = e.children.length;
  return (Array.isArray(e.weights) && e.weights.length === t ? e.weights.slice() : Array(t).fill(1)).map((s) => typeof s == "number" && s > 0 ? s : 1);
}
function rd(e) {
  const t = Hr(e), n = t.reduce((s, r) => s + r, 0) || 1;
  return t.map((s) => s / n);
}
function xo(e, t) {
  return pt(e) ? e.tabs[t].child : e.children[t];
}
function id(e, t, n) {
  if (pt(e)) {
    const r = e.tabs.slice();
    return r[t] = { ...r[t], child: n }, { ...e, tabs: r };
  }
  const s = e.children.slice();
  return s[t] = n, { ...e, children: s };
}
function Cs(e, t, n = []) {
  if (Wr(e)) {
    t(e.card, n);
    return;
  }
  tn(e) ? e.children.forEach((s, r) => Cs(s, t, [...n, r])) : pt(e) && e.tabs.forEach((s, r) => Cs(s.child, t, [...n, r]));
}
function Ed(e) {
  let t = 0;
  return Cs(e, () => t++), t;
}
function ad(e, t) {
  let n = e;
  for (const s of t)
    if (tn(n) || pt(n)) n = xo(n, s);
    else return;
  return n;
}
function Ge(e, t, n) {
  if (t.length === 0) return n(e);
  const [s, ...r] = t;
  return id(e, s, Ge(xo(e, s), r, n));
}
function Td(e, t, n, s = ts()) {
  return Ge(e, t, (r) => ({ dir: n === "col" ? "col" : "row", children: [r, { card: s }], weights: [1, 1] }));
}
function Cd(e, t, n, s = ts()) {
  if (n = n === "col" ? "col" : "row", t.length === 0) return { dir: n, children: [e, { card: s }], weights: [1, 1] };
  const r = t.slice(0, -1), i = t[t.length - 1], a = ad(e, r);
  return tn(a) && a.dir === n ? Ge(e, r, (o) => {
    const l = o.children.slice();
    l.splice(i + 1, 0, { card: s });
    const c = Hr(o);
    return c.splice(i + 1, 0, c[i]), { ...o, children: l, weights: c };
  }) : Ge(e, t, (o) => ({ dir: n, children: [o, { card: s }], weights: [1, 1] }));
}
function Sd(e, t) {
  if (t.length === 0) return { card: ts() };
  const n = t.slice(0, -1), s = t[t.length - 1];
  return Ge(e, n, (r) => {
    if (!tn(r)) return r;
    const i = r.children.filter((o, l) => l !== s), a = Hr(r).filter((o, l) => l !== s);
    return i.length === 1 ? i[0] : { ...r, children: i, weights: a };
  });
}
function Nd(e, t, n) {
  return Ge(e, t, () => ({ card: n }));
}
function Ad(e, t, n) {
  return Ge(e, t, (s) => tn(s) ? { ...s, weights: n.slice() } : s);
}
function $d(e, t) {
  return Ge(e, t, (n) => ({ tabs: [{ name: "Page 1", child: n }, { name: "Page 2", child: { card: ts() } }], active: 0 }));
}
function Md(e, t, n, s = { card: ts() }) {
  return Ge(e, t, (r) => pt(r) ? { ...r, tabs: [...r.tabs, { name: n || `Page ${r.tabs.length + 1}`, child: s }], active: r.tabs.length } : r);
}
function Od(e, t, n) {
  return Ge(e, t, (s) => {
    if (!pt(s)) return s;
    const r = s.tabs.filter((i, a) => a !== n);
    return r.length === 1 ? r[0].child : { ...s, tabs: r, active: Math.max(0, Math.min(s.active || 0, r.length - 1)) };
  });
}
function Ld(e, t, n, s) {
  return Ge(e, t, (r) => pt(r) ? { ...r, tabs: r.tabs.map((i, a) => a === n ? { ...i, name: s } : i) } : r);
}
function Id(e, t, n) {
  return Ge(e, t, (s) => pt(s) ? { ...s, active: n } : s);
}
function Ni(e, t = "root") {
  return Wr(e) ? e.card.type || e.card.contribution ? [] : [`${t}: leaf has no card.type`] : tn(e) ? e.children.flatMap((n, s) => Ni(n, `${t}.${s}`)) : pt(e) ? e.tabs.flatMap((n, s) => Ni(n.child, `${t}.${n.name || s}`)) : [`${t}: node is not a leaf {card}, split {dir,children}, or tabs {tabs}`];
}
function od(e) {
  var n, s;
  const t = e.filter((r) => r.plugin === "expose");
  return ((n = t.find((r) => r.name === "expose")) == null ? void 0 : n.name) ?? ((s = t[0]) == null ? void 0 : s.name) ?? "expose";
}
function Rd(e, t) {
  const n = /* @__PURE__ */ new Map(), s = new Map(t.map((i) => {
    var a;
    return [i.name, (a = i.contributes) == null ? void 0 : a.cards];
  })), r = od(e);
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
function Pd(e, t) {
  const n = /* @__PURE__ */ new Set();
  Cs(e.layout, (r) => n.add(r.contribution));
  const s = Array.isArray(e.contributions) ? e.contributions : t.keys();
  return [...new Set(s)].filter((r) => t.has(r) && !n.has(r)).map((r) => t.get(r));
}
function Dd(e, { client: t, dashboard: n, pollStatsMs: s = 200 }) {
  const r = e.ownerDocument || globalThis.document, i = globalThis.requestAnimationFrame || ((h) => setTimeout(h, 16)), a = { run_id: -1, compute_ms: null, status: null, result: null, groups: [] };
  let o = [], l = 0;
  function c() {
    l || (l = i(() => {
      l = 0;
      for (const h of o)
        try {
          h.feed(a);
        } catch {
        }
    }));
  }
  function u(h) {
    const g = yo[h.type], y = r.createElement(g ? `xi-card-${h.type}` : "div");
    return g || (y.textContent = `unknown card: ${h.type}`, y.style.cssText = "color:#f88;padding:8px"), y.binding = h.bind || {}, y.config = h.config || {}, y.style.minWidth = "0", y.style.minHeight = "0", y.style.overflow = "hidden", g && o.push(y), y;
  }
  function f() {
    for (const h of o) {
      if (!("client" in h)) continue;
      const g = h.closest("[hidden]") ? null : t;
      h.client !== g && (h.client = g);
    }
  }
  function d(h) {
    let g = Math.min(h.active || 0, h.tabs.length - 1);
    const y = r.createElement("div");
    y.style.cssText = "display:flex;flex-direction:column;min-width:0;min-height:0;width:100%;height:100%";
    const _ = r.createElement("div");
    _.style.cssText = "display:flex;gap:2px;flex:0 0 auto;align-items:center;padding:2px 2px 0;overflow:auto";
    const k = r.createElement("div");
    k.style.cssText = "flex:1 1 0;min-width:0;min-height:0;position:relative";
    const C = [], E = [], M = () => {
      C.forEach((T, N) => {
        const A = N === g;
        T.style.background = A ? "#1e1e1e" : "#121212", T.style.color = A ? "#ddd" : "#888";
      }), E.forEach((T, N) => {
        T.hidden = N !== g, T.style.display = N === g ? T.dataset.disp || "" : "none";
      });
    };
    return h.tabs.forEach((T, N) => {
      const A = r.createElement("div");
      A.style.cssText = "padding:4px 11px;cursor:pointer;border-radius:6px 6px 0 0;border:1px solid #333;border-bottom:none;font:12px system-ui,sans-serif", A.textContent = T.name || `Page ${N + 1}`, A.onclick = () => {
        g = N, M(), f();
      }, C.push(A), _.appendChild(A);
      const $ = x(T.child);
      $.style.cssText += ";position:absolute;inset:0;min-width:0;min-height:0;border:1px solid #333;border-radius:0 6px 6px 6px;overflow:hidden", $.dataset.disp = $.style.display, E.push($), k.appendChild($);
    }), M(), y.append(_, k), y;
  }
  function x(h) {
    if (Wr(h)) return u(h.card);
    if (pt(h)) return d(h);
    if (!tn(h)) {
      const k = r.createElement("div");
      return k.textContent = "bad layout node", k.style.color = "#f88", k;
    }
    const g = h.dir === "col", y = r.createElement("div");
    y.style.cssText = `display:flex;flex-direction:${g ? "column" : "row"};min-width:0;min-height:0;width:100%;height:100%`;
    const _ = rd(h);
    return h.children.forEach((k, C) => {
      const E = x(k);
      E.style.flex = `${_[C]} 1 0`, E.style.minWidth = "0", E.style.minHeight = "0", y.appendChild(E);
    }), y;
  }
  function v() {
    o = [], e.replaceChildren(), e.style.cssText += ";display:flex;min-width:0;min-height:0";
    const h = n && n.layout;
    if (!h) return;
    const g = x(h);
    g.style.flex = "1 1 0", g.style.minWidth = "0", g.style.minHeight = "0", e.appendChild(g), f(), c();
  }
  const b = (h) => {
    var g;
    for (const y of o) (g = y.excludeRun) == null || g.call(y, h.detail);
  };
  e.addEventListener("xi-nonlive", b);
  const m = [
    () => e.removeEventListener("xi-nonlive", b),
    t.onEvent((h) => {
      h.name === "run_finished" && h.data ? (typeof h.data.run_id == "number" && (a.run_id = h.data.run_id), typeof h.data.inspect_compute_us == "number" ? a.compute_ms = h.data.inspect_compute_us / 1e3 : typeof h.data.ms == "number" && (a.compute_ms = h.data.ms), c()) : h.name === "run_result" && h.data ? (a.result = h.data, c()) : h.name === "status" && (a.status = h.data, c());
    })
  ], w = setInterval(() => {
    t.cmd("dispatch_stats").then((h) => {
      h && Array.isArray(h.groups) && (a.groups = h.groups, c());
    }).catch(() => {
    });
  }, s);
  return v(), {
    setDashboard(h) {
      n = h, v();
    },
    state: a,
    destroy() {
      m.forEach((h) => h()), clearInterval(w), e.replaceChildren();
    }
  };
}
const Fd = [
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
  of as BUSY_CLOSE_CODE,
  yo as CARDS,
  Ti as COLORMAPS,
  pf as CONTROL_TAGS,
  uo as RENDERERS,
  to as STEPS_CHANNEL,
  hd as SeatModel,
  Yu as StepModel,
  fr as TOOLS,
  Fd as XI_COMPONENTS,
  dd as XiClient,
  Cd as addSibling,
  Md as addTab,
  Pd as appendedCards,
  Ed as countLeaves,
  ff as createVsCodeApi,
  eo as decodeXEX1,
  ou as describeOverlay,
  Cs as eachLeaf,
  ts as emptyCard,
  od as exposeSink,
  ad as getNode,
  Mf as heatmapRGBA,
  gu as hitTestOverlay,
  $f as imageRGBA,
  mf as inferDescriptor,
  pd as installVsCodeShim,
  Wr as isLeaf,
  tn as isSplit,
  pt as isTabs,
  Ds as langOf,
  ii as makeTool,
  Dd as mountDashboard,
  _d as mountLiveView,
  wd as mountOverlayLayer,
  gd as mountPanel,
  bd as mountParamPanel,
  xd as mountPluginlets,
  vd as mountSchema,
  co as normalize,
  lu as overlayDrawOps,
  Ua as overlayFromFrame,
  If as overlayOps,
  vf as paramsToControls,
  Vu as parseStepTrace,
  Ff as pickRenderer,
  Of as profilePoints,
  Rd as projectCards,
  lo as readScalars,
  fd as registerDrawHook,
  kd as registerTeachPanelDemo,
  ud as registerTool,
  df as registerWidget,
  Sd as removePane,
  Od as removeTab,
  Ld as renameTab,
  yd as renderDescriptor,
  Id as setActive,
  Nd as setCard,
  Ad as setWeights,
  Td as splitLeaf,
  Rf as tableRows,
  Xu as traceFromFrame,
  md as unregisterWidget,
  Ni as validate,
  rd as weightsOf,
  $d as wrapInTabs,
  Ze as xiT
};
