var Cl = Object.defineProperty;
var Oi = (e) => {
  throw TypeError(e);
};
var Sl = (e, t, n) => t in e ? Cl(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var Q = (e, t, n) => Sl(e, typeof t != "symbol" ? t + "" : t, n), fs = (e, t, n) => t.has(e) || Oi("Cannot " + n);
var g = (e, t, n) => (fs(e, t, "read from private field"), n ? n.call(e) : t.get(e)), P = (e, t, n) => t.has(e) ? Oi("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), O = (e, t, n, r) => (fs(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n), I = (e, t, n) => (fs(e, t, "access private method"), n);
var hs = (e, t, n, r) => ({
  set _(s) {
    O(e, t, s, n);
  },
  get _() {
    return g(e, t, r);
  }
});
var ka;
typeof window < "u" && ((ka = window.__svelte ?? (window.__svelte = {})).v ?? (ka.v = /* @__PURE__ */ new Set())).add("5");
const Nl = 1, Al = 2, Ca = 4, $l = 8, Ml = 16, Ol = 1, Il = 4, Ll = 8, Rl = 16, Pl = 1, Dl = 2, Sa = "[", ei = "[!", Ii = "[?", ti = "]", Ln = {}, pe = Symbol("uninitialized"), Fl = "http://www.w3.org/1999/xhtml", Na = !1;
var ni = Array.isArray, Bl = Array.prototype.indexOf, Hr = Array.prototype.includes, is = Array.from, Ur = Object.keys, qr = Object.defineProperty, ln = Object.getOwnPropertyDescriptor, jl = Object.getOwnPropertyDescriptors, zl = Object.prototype, Wl = Array.prototype, Aa = Object.getPrototypeOf, Li = Object.isExtensible;
const Hl = () => {
};
function Ul(e) {
  for (var t = 0; t < e.length; t++)
    e[t]();
}
function $a() {
  var e, t, n = new Promise((r, s) => {
    e = r, t = s;
  });
  return { promise: n, resolve: e, reject: t };
}
const _e = 2, Rn = 4, as = 8, Ma = 1 << 24, ot = 16, ut = 32, Lt = 64, Es = 128, Qe = 512, me = 1024, be = 2048, xt = 4096, Me = 8192, qe = 16384, mn = 32768, Ts = 1 << 25, Pn = 65536, Vr = 1 << 17, ql = 1 << 18, gn = 1 << 19, Vl = 1 << 20, gt = 1 << 25, hn = 65536, Xr = 1 << 21, kn = 1 << 22, qt = 1 << 23, cn = Symbol("$state"), Oa = Symbol("legacy props"), Xl = Symbol(""), Ar = Symbol("attributes"), Cs = Symbol("class"), Ss = Symbol("style"), Yn = Symbol("text"), Ia = Symbol("form reset"), os = new class extends Error {
  constructor() {
    super(...arguments);
    Q(this, "name", "StaleReactionError");
    Q(this, "message", "The reaction that called `getAbortSignal()` was re-run or destroyed");
  }
}();
var Ea;
const La = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!((Ea = globalThis.document) != null && Ea.contentType) && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
), ri = 3, br = 8;
function Gl() {
  throw new Error("https://svelte.dev/e/async_derived_orphan");
}
function Yl(e, t, n) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function Kl(e) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function Jl() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function Zl(e) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function Ql() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function ec() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function tc(e) {
  throw new Error("https://svelte.dev/e/props_invalid_value");
}
function nc() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function rc() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function sc() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function ic() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
function ac() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function ls(e) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function oc() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function lc() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let Y = !1;
function lt(e) {
  Y = e;
}
let se;
function Ve(e) {
  if (e === null)
    throw ls(), Ln;
  return se = e;
}
function vr() {
  return Ve(/* @__PURE__ */ Dt(se));
}
function j(e) {
  if (Y) {
    if (/* @__PURE__ */ Dt(se) !== null)
      throw ls(), Ln;
    se = e;
  }
}
function cc(e = 1) {
  if (Y) {
    for (var t = e, n = se; t--; )
      n = /** @type {TemplateNode} */
      /* @__PURE__ */ Dt(n);
    se = n;
  }
}
function Gr(e = !0) {
  for (var t = 0, n = se; ; ) {
    if (n.nodeType === br) {
      var r = (
        /** @type {Comment} */
        n.data
      );
      if (r === ti) {
        if (t === 0) return n;
        t -= 1;
      } else (r === Sa || r === ei || // "[1", "[2", etc. for if blocks
      r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
    }
    var s = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ Dt(n)
    );
    e && n.remove(), n = s;
  }
}
function Ra(e) {
  if (!e || e.nodeType !== br)
    throw ls(), Ln;
  return (
    /** @type {Comment} */
    e.data
  );
}
function Pa(e) {
  return e === this.v;
}
function uc(e, t) {
  return e != e ? t == t : e !== t || e !== null && typeof e == "object" || typeof e == "function";
}
function Da(e) {
  return !uc(e, this.v);
}
let dc = !1, Oe = null;
function Dn(e) {
  Oe = e;
}
function ve(e, t = !1, n) {
  Oe = {
    p: Oe,
    i: !1,
    c: null,
    e: null,
    s: e,
    x: null,
    r: (
      /** @type {Effect} */
      q
    ),
    l: null
  };
}
function xe(e) {
  var t = (
    /** @type {ComponentContext} */
    Oe
  ), n = t.e;
  if (n !== null) {
    t.e = null;
    for (var r of n)
      uo(r);
  }
  return e !== void 0 && (t.x = e), t.i = !0, Oe = t.p, e ?? /** @type {T} */
  {};
}
function Fa() {
  return !0;
}
let Gt = [];
function Ba() {
  var e = Gt;
  Gt = [], Ul(e);
}
function It(e) {
  if (Gt.length === 0 && !nr) {
    var t = Gt;
    queueMicrotask(() => {
      t === Gt && Ba();
    });
  }
  Gt.push(e);
}
function fc() {
  for (; Gt.length > 0; )
    Ba();
}
function ja(e) {
  var t = q;
  if (t === null)
    return V.f |= qt, e;
  if ((t.f & mn) === 0 && (t.f & Rn) === 0)
    throw e;
  Ut(e, t);
}
function Ut(e, t) {
  if (!(t !== null && (t.f & qe) !== 0)) {
    for (; t !== null; ) {
      if ((t.f & Es) !== 0) {
        if ((t.f & mn) === 0)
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
const hc = -7169;
function le(e, t) {
  e.f = e.f & hc | t;
}
function si(e) {
  (e.f & Qe) !== 0 || e.deps === null ? le(e, me) : le(e, xt);
}
function za(e) {
  if (e !== null)
    for (const t of e)
      (t.f & _e) === 0 || (t.f & hn) === 0 || (t.f ^= hn, za(
        /** @type {Derived} */
        t.deps
      ));
}
function Wa(e, t, n) {
  (e.f & be) !== 0 ? t.add(e) : (e.f & xt) !== 0 && n.add(e), za(e.deps), le(e, me);
}
let Er = !1;
function pc(e) {
  var t = Er;
  try {
    return Er = !1, [e(), Er];
  } finally {
    Er = t;
  }
}
function mc(e) {
  let t = 0, n = pn(0), r;
  return () => {
    ui() && (F(n), fi(() => (t === 0 && (r = gi(() => e(() => rr(n)))), t += 1, () => {
      It(() => {
        t -= 1, t === 0 && (r == null || r(), r = void 0, rr(n));
      });
    })));
  };
}
var gc = Pn | gn;
function bc(e, t, n, r) {
  new vc(e, t, n, r);
}
var ze, lr, Ye, Zt, Re, Ke, Ne, We, Tt, Qt, Bt, En, cr, ur, Ct, ns, ae, Ha, Ua, qa, Ns, $r, Mr, As, $s;
class vc {
  /**
   * @param {TemplateNode} node
   * @param {BoundaryProps} props
   * @param {((anchor: Node) => void)} children
   * @param {((error: unknown) => unknown) | undefined} [transform_error]
   */
  constructor(t, n, r, s) {
    P(this, ae);
    /** @type {Boundary | null} */
    Q(this, "parent");
    Q(this, "is_pending", !1);
    /**
     * API-level transformError transform function. Transforms errors before they reach the `failed` snippet.
     * Inherited from parent boundary, or defaults to identity.
     * @type {(error: unknown) => unknown}
     */
    Q(this, "transform_error");
    /** @type {TemplateNode} */
    P(this, ze);
    /** @type {TemplateNode | null} */
    P(this, lr, Y ? se : null);
    /** @type {BoundaryProps} */
    P(this, Ye);
    /** @type {((anchor: Node) => void)} */
    P(this, Zt);
    /** @type {Effect} */
    P(this, Re);
    /** @type {Effect | null} */
    P(this, Ke, null);
    /** @type {Effect | null} */
    P(this, Ne, null);
    /** @type {Effect | null} */
    P(this, We, null);
    /** @type {DocumentFragment | null} */
    P(this, Tt, null);
    P(this, Qt, 0);
    P(this, Bt, 0);
    P(this, En, !1);
    /** @type {Set<Effect>} */
    P(this, cr, /* @__PURE__ */ new Set());
    /** @type {Set<Effect>} */
    P(this, ur, /* @__PURE__ */ new Set());
    /**
     * A source containing the number of pending async deriveds/expressions.
     * Only created if `$effect.pending()` is used inside the boundary,
     * otherwise updating the source results in needless `Batch.ensure()`
     * calls followed by no-op flushes
     * @type {Source<number> | null}
     */
    P(this, Ct, null);
    P(this, ns, mc(() => (O(this, Ct, pn(g(this, Qt))), () => {
      O(this, Ct, null);
    })));
    var i;
    O(this, ze, t), O(this, Ye, n), O(this, Zt, (a) => {
      var o = (
        /** @type {Effect} */
        q
      );
      o.b = this, o.f |= Es, r(a);
    }), this.parent = /** @type {Effect} */
    q.b, this.transform_error = s ?? ((i = this.parent) == null ? void 0 : i.transform_error) ?? ((a) => a), O(this, Re, hi(() => {
      if (Y) {
        const a = (
          /** @type {Comment} */
          g(this, lr)
        );
        vr();
        const o = a.data === ei;
        if (a.data.startsWith(Ii)) {
          const c = JSON.parse(a.data.slice(Ii.length));
          I(this, ae, Ua).call(this, c);
        } else o ? I(this, ae, qa).call(this) : I(this, ae, Ha).call(this);
      } else
        I(this, ae, Ns).call(this);
    }, gc)), Y && O(this, ze, se);
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(t) {
    Wa(t, g(this, cr), g(this, ur));
  }
  /**
   * Returns `false` if the effect exists inside a boundary whose pending snippet is shown
   * @returns {boolean}
   */
  is_rendered() {
    return !this.is_pending && (!this.parent || this.parent.is_rendered());
  }
  has_pending_snippet() {
    return !!g(this, Ye).pending;
  }
  /**
   * Update the source that powers `$effect.pending()` inside this boundary,
   * and controls when the current `pending` snippet (if any) is removed.
   * Do not call from inside the class
   * @param {1 | -1} d
   * @param {Batch} batch
   */
  update_pending_count(t, n) {
    I(this, ae, As).call(this, t, n), O(this, Qt, g(this, Qt) + t), !(!g(this, Ct) || g(this, En)) && (O(this, En, !0), It(() => {
      O(this, En, !1), g(this, Ct) && Fn(g(this, Ct), g(this, Qt));
    }));
  }
  get_effect_pending() {
    return g(this, ns).call(this), F(
      /** @type {Source<number>} */
      g(this, Ct)
    );
  }
  /** @param {unknown} error */
  error(t) {
    if (!g(this, Ye).onerror && !g(this, Ye).failed)
      throw t;
    z != null && z.is_fork ? (g(this, Ke) && z.skip_effect(g(this, Ke)), g(this, Ne) && z.skip_effect(g(this, Ne)), g(this, We) && z.skip_effect(g(this, We)), z.oncommit(() => {
      I(this, ae, $s).call(this, t);
    })) : I(this, ae, $s).call(this, t);
  }
}
ze = new WeakMap(), lr = new WeakMap(), Ye = new WeakMap(), Zt = new WeakMap(), Re = new WeakMap(), Ke = new WeakMap(), Ne = new WeakMap(), We = new WeakMap(), Tt = new WeakMap(), Qt = new WeakMap(), Bt = new WeakMap(), En = new WeakMap(), cr = new WeakMap(), ur = new WeakMap(), Ct = new WeakMap(), ns = new WeakMap(), ae = new WeakSet(), Ha = function() {
  try {
    O(this, Ke, Ze(() => g(this, Zt).call(this, g(this, ze))));
  } catch (t) {
    this.error(t);
  }
}, /**
 * @param {unknown} error The deserialized error from the server's hydration comment
 */
Ua = function(t) {
  const n = g(this, Ye).failed;
  n && O(this, We, Ze(() => {
    n(
      g(this, ze),
      () => t,
      () => () => {
      }
    );
  }));
}, qa = function() {
  const t = g(this, Ye).pending;
  t && (this.is_pending = !0, O(this, Ne, Ze(() => t(g(this, ze)))), It(() => {
    var n = O(this, Tt, document.createDocumentFragment()), r = bt();
    n.append(r), O(this, Ke, I(this, ae, Mr).call(this, () => Ze(() => g(this, Zt).call(this, r)))), g(this, Bt) === 0 && (g(this, ze).before(n), O(this, Tt, null), dn(
      /** @type {Effect} */
      g(this, Ne),
      () => {
        O(this, Ne, null);
      }
    ), I(this, ae, $r).call(
      this,
      /** @type {Batch} */
      z
    ));
  }));
}, Ns = function() {
  try {
    if (this.is_pending = this.has_pending_snippet(), O(this, Bt, 0), O(this, Qt, 0), O(this, Ke, Ze(() => {
      g(this, Zt).call(this, g(this, ze));
    })), g(this, Bt) > 0) {
      var t = O(this, Tt, document.createDocumentFragment());
      mi(g(this, Ke), t);
      const n = (
        /** @type {(anchor: Node) => void} */
        g(this, Ye).pending
      );
      O(this, Ne, Ze(() => n(g(this, ze))));
    } else
      I(this, ae, $r).call(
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
$r = function(t) {
  this.is_pending = !1, t.transfer_effects(g(this, cr), g(this, ur));
}, /**
 * @template T
 * @param {() => T} fn
 */
Mr = function(t) {
  var n = q, r = V, s = Oe;
  et(g(this, Re)), Be(g(this, Re)), Dn(g(this, Re).ctx);
  try {
    return Vt.ensure(), t();
  } catch (i) {
    return ja(i), null;
  } finally {
    et(n), Be(r), Dn(s);
  }
}, /**
 * Updates the pending count associated with the currently visible pending snippet,
 * if any, such that we can replace the snippet with content once work is done
 * @param {1 | -1} d
 * @param {Batch} batch
 */
As = function(t, n) {
  var r;
  if (!this.has_pending_snippet()) {
    this.parent && I(r = this.parent, ae, As).call(r, t, n);
    return;
  }
  O(this, Bt, g(this, Bt) + t), g(this, Bt) === 0 && (I(this, ae, $r).call(this, n), g(this, Ne) && dn(g(this, Ne), () => {
    O(this, Ne, null);
  }), g(this, Tt) && (g(this, ze).before(g(this, Tt)), O(this, Tt, null)));
}, /**
 * @param {unknown} error
 */
$s = function(t) {
  g(this, Ke) && (Ie(g(this, Ke)), O(this, Ke, null)), g(this, Ne) && (Ie(g(this, Ne)), O(this, Ne, null)), g(this, We) && (Ie(g(this, We)), O(this, We, null)), Y && (Ve(
    /** @type {TemplateNode} */
    g(this, lr)
  ), cc(), Ve(Gr()));
  var n = g(this, Ye).onerror;
  let r = g(this, Ye).failed;
  var s = !1, i = !1;
  const a = () => {
    if (s) {
      lc();
      return;
    }
    s = !0, i && ic(), g(this, We) !== null && dn(g(this, We), () => {
      O(this, We, null);
    }), I(this, ae, Mr).call(this, () => {
      I(this, ae, Ns).call(this);
    });
  }, o = (l) => {
    try {
      i = !0, n == null || n(l, a), i = !1;
    } catch (c) {
      Ut(c, g(this, Re) && g(this, Re).parent);
    }
    r && O(this, We, I(this, ae, Mr).call(this, () => {
      try {
        return Ze(() => {
          var c = (
            /** @type {Effect} */
            q
          );
          c.b = this, c.f |= Es, r(
            g(this, ze),
            () => l,
            () => a
          );
        });
      } catch (c) {
        return Ut(
          c,
          /** @type {Effect} */
          g(this, Re).parent
        ), null;
      }
    }));
  };
  It(() => {
    var l;
    try {
      l = this.transform_error(t);
    } catch (c) {
      Ut(c, g(this, Re) && g(this, Re).parent);
      return;
    }
    l !== null && typeof l == "object" && typeof /** @type {any} */
    l.then == "function" ? l.then(
      o,
      /** @param {unknown} e */
      (c) => Ut(c, g(this, Re) && g(this, Re).parent)
    ) : o(l);
  });
};
function xc(e, t, n, r) {
  const s = ir;
  var i = e.filter((y) => !y.settled), a = t.map(s);
  if (n.length === 0 && i.length === 0) {
    r(a);
    return;
  }
  var o = (
    /** @type {Effect} */
    q
  ), l = yc(), c = i.length === 1 ? i[0].promise : i.length > 1 ? Promise.all(i.map((y) => y.promise)) : null;
  function u(y) {
    if ((o.f & qe) === 0) {
      l();
      try {
        r([...a, ...y]);
      } catch (p) {
        Ut(p, o);
      }
      Yr();
    }
  }
  var d = Va();
  if (n.length === 0) {
    c.then(() => u([])).finally(d);
    return;
  }
  function f() {
    Promise.all(n.map((y) => /* @__PURE__ */ wc(y))).then(u).catch((y) => Ut(y, o)).finally(d);
  }
  c ? c.then(() => {
    l(), f(), Yr();
  }) : f();
}
function yc() {
  var e = (
    /** @type {Effect} */
    q
  ), t = V, n = Oe, r = (
    /** @type {Batch} */
    z
  );
  return function(i = !0) {
    et(e), Be(t), Dn(n), i && (e.f & qe) === 0 && (r == null || r.activate(), r == null || r.apply());
  };
}
function Yr(e = !0) {
  et(null), Be(null), Dn(null), e && (z == null || z.deactivate());
}
function Va() {
  var e = (
    /** @type {Effect} */
    q
  ), t = e.b, n = (
    /** @type {Batch} */
    z
  ), r = !!(t != null && t.is_rendered());
  return t == null || t.update_pending_count(1, n), n.increment(r, e), () => {
    t == null || t.update_pending_count(-1, n), n.decrement(r, e);
  };
}
// @__NO_SIDE_EFFECTS__
function ir(e) {
  var t = _e | be;
  return q !== null && (q.f |= gn), {
    ctx: Oe,
    deps: null,
    effects: null,
    equals: Pa,
    f: t,
    fn: e,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      pe
    ),
    wv: 0,
    parent: q,
    ac: null
  };
}
const Kn = Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function wc(e, t, n) {
  let r = (
    /** @type {Effect | null} */
    q
  );
  r === null && Gl();
  var s = (
    /** @type {Promise<V>} */
    /** @type {unknown} */
    void 0
  ), i = pn(
    /** @type {V} */
    pe
  ), a = !V, o = /* @__PURE__ */ new Set();
  return Lc(() => {
    var y, p;
    var l = (
      /** @type {Effect} */
      q
    ), c = $a();
    s = c.promise;
    try {
      Promise.resolve(e()).then(c.resolve, (v) => {
        v !== os && c.reject(v);
      }).finally(Yr);
    } catch (v) {
      c.reject(v), Yr();
    }
    var u = (
      /** @type {Batch} */
      z
    );
    if (a) {
      if ((l.f & mn) !== 0)
        var d = Va();
      if (
        // boundary can be null if the async derived is inside an $effect.root not connected to the component render tree
        (y = r.b) != null && y.is_rendered()
      )
        (p = u.async_deriveds.get(l)) == null || p.reject(Kn);
      else
        for (const v of o.values())
          v.reject(Kn);
      o.add(c), u.async_deriveds.set(l, c);
    }
    const f = (v, m = void 0) => {
      d == null || d(), o.delete(c), m !== Kn && (u.activate(), m ? (i.f |= qt, Fn(i, m)) : ((i.f & qt) !== 0 && (i.f ^= qt), Fn(i, v)), u.deactivate());
    };
    c.promise.then(f, (v) => f(null, v || "unknown"));
  }), di(() => {
    for (const l of o)
      l.reject(Kn);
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
function Yt(e) {
  const t = /* @__PURE__ */ ir(e);
  return bo(t), t;
}
// @__NO_SIDE_EFFECTS__
function Xa(e) {
  const t = /* @__PURE__ */ ir(e);
  return t.equals = Da, t;
}
function _c(e) {
  var t = e.effects;
  if (t !== null) {
    e.effects = null;
    for (var n = 0; n < t.length; n += 1)
      Ie(
        /** @type {Effect} */
        t[n]
      );
  }
}
function ii(e) {
  var t, n = q, r = e.parent;
  if (!Rt && r !== null && e.v !== pe && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (r.f & (qe | Me)) !== 0)
    return ac(), e.v;
  et(r);
  try {
    e.f &= ~hn, _c(e), t = wo(e);
  } finally {
    et(n);
  }
  return t;
}
function Ga(e) {
  var t = ii(e);
  if (!e.equals(t) && (e.wv = xo(), (!(z != null && z.is_fork) || e.deps === null) && (z !== null ? (z.capture(e, t, !0), tr == null || tr.capture(e, t, !0)) : e.v = t, e.deps === null))) {
    le(e, me);
    return;
  }
  Rt || (we !== null ? (ui() || z != null && z.is_fork) && we.set(e, t) : si(e));
}
function kc(e) {
  var t, n;
  if (e.effects !== null)
    for (const r of e.effects)
      (r.teardown || r.ac) && ((t = r.teardown) == null || t.call(r), (n = r.ac) == null || n.abort(os), r.fn !== null && (r.teardown = Hl), r.ac = null, ar(r, 0), pi(r));
}
function Ya(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      t.teardown && t.fn !== null && jn(t);
}
let ps = null, xn = null, z = null, tr = null, we = null, Ms = null, nr = !1, ms = !1, _n = null, Or = null;
var Ri = 0;
let Ec = 1;
var Tn, jt, en, Cn, Sn, Nn, St, An, Pe, dr, Nt, it, ht, $n, tn, te, Os, Jn, Is, Ka, Ja, wn, Tc, Zn;
const rs = class rs {
  constructor() {
    P(this, te);
    Q(this, "id", Ec++);
    /** True as soon as `#process` was called */
    P(this, Tn, !1);
    Q(this, "linked", !0);
    /** @type {Batch | null} */
    P(this, jt, null);
    /** @type {Batch | null} */
    P(this, en, null);
    /** @type {Map<Effect, ReturnType<typeof deferred<any>>>} */
    Q(this, "async_deriveds", /* @__PURE__ */ new Map());
    /**
     * The current values of any signals that are updated in this batch.
     * Tuple format: [value, is_derived] (note: is_derived is false for deriveds, too, if they were overridden via assignment)
     * They keys of this map are identical to `this.#previous`
     * @type {Map<Value, [any, boolean]>}
     */
    Q(this, "current", /* @__PURE__ */ new Map());
    /**
     * The values of any signals (sources and deriveds) that are updated in this batch _before_ those updates took place.
     * They keys of this map are identical to `this.#current`
     * @type {Map<Value, any>}
     */
    Q(this, "previous", /* @__PURE__ */ new Map());
    /**
     * When the batch is committed (and the DOM is updated), we need to remove old branches
     * and append new ones by calling the functions added inside (if/each/key/etc) blocks
     * @type {Set<(batch: Batch) => void>}
     */
    P(this, Cn, /* @__PURE__ */ new Set());
    /**
     * If a fork is discarded, we need to destroy any effects that are no longer needed
     * @type {Set<(batch: Batch) => void>}
     */
    P(this, Sn, /* @__PURE__ */ new Set());
    /**
     * The number of async effects that are currently in flight
     */
    P(this, Nn, 0);
    /**
     * Async effects that are currently in flight, _not_ inside a pending boundary
     * @type {Map<Effect, number>}
     */
    P(this, St, /* @__PURE__ */ new Map());
    /**
     * A deferred that resolves when the batch is committed, used with `settled()`
     * TODO replace with Promise.withResolvers once supported widely enough
     * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
     */
    P(this, An, null);
    /**
     * The root effects that need to be flushed
     * @type {Effect[]}
     */
    P(this, Pe, []);
    /**
     * Effects created while this batch was active.
     * @type {Effect[]}
     */
    P(this, dr, []);
    /**
     * Deferred effects (which run after async work has completed) that are DIRTY
     * @type {Set<Effect>}
     */
    P(this, Nt, /* @__PURE__ */ new Set());
    /**
     * Deferred effects that are MAYBE_DIRTY
     * @type {Set<Effect>}
     */
    P(this, it, /* @__PURE__ */ new Set());
    /**
     * A map of branches that still exist, but will be destroyed when this batch
     * is committed — we skip over these during `process`.
     * The value contains child effects that were dirty/maybe_dirty before being reset,
     * so they can be rescheduled if the branch survives.
     * @type {Map<Effect, { d: Effect[], m: Effect[] }>}
     */
    P(this, ht, /* @__PURE__ */ new Map());
    /**
     * Inverse of #skipped_branches which we need to tell prior batches to unskip them when committing
     * @type {Set<Effect>}
     */
    P(this, $n, /* @__PURE__ */ new Set());
    Q(this, "is_fork", !1);
    P(this, tn, !1);
    xn === null ? ps = xn = this : (O(xn, en, this), O(this, jt, xn)), xn = this;
  }
  /**
   * Add an effect to the #skipped_branches map and reset its children
   * @param {Effect} effect
   */
  skip_effect(t) {
    g(this, ht).has(t) || g(this, ht).set(t, { d: [], m: [] }), g(this, $n).delete(t);
  }
  /**
   * Remove an effect from the #skipped_branches map and reschedule
   * any tracked dirty/maybe_dirty child effects
   * @param {Effect} effect
   * @param {(e: Effect) => void} callback
   */
  unskip_effect(t, n = (r) => this.schedule(r)) {
    var r = g(this, ht).get(t);
    if (r) {
      g(this, ht).delete(t);
      for (var s of r.d)
        le(s, be), n(s);
      for (s of r.m)
        le(s, xt), n(s);
    }
    g(this, $n).add(t);
  }
  /**
   * Associate a change to a given source with the current
   * batch, noting its previous and current values
   * @param {Value} source
   * @param {any} value
   * @param {boolean} [is_derived]
   */
  capture(t, n, r = !1) {
    t.v !== pe && !this.previous.has(t) && this.previous.set(t, t.v), (t.f & qt) === 0 && (this.current.set(t, [n, r]), we == null || we.set(t, n)), this.is_fork || (t.v = n);
  }
  activate() {
    z = this;
  }
  deactivate() {
    z = null, we = null;
  }
  flush() {
    try {
      ms = !0, z = this, I(this, te, Jn).call(this);
    } finally {
      Ri = 0, Ms = null, _n = null, Or = null, ms = !1, z = null, we = null, un.clear();
    }
  }
  discard() {
    var t;
    for (const n of g(this, Sn)) n(this);
    g(this, Sn).clear();
    for (const n of this.async_deriveds.values())
      n.reject(Kn);
    I(this, te, Zn).call(this), (t = g(this, An)) == null || t.resolve();
  }
  /**
   * @param {Effect} effect
   */
  register_created_effect(t) {
    g(this, dr).push(t);
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  increment(t, n) {
    if (O(this, Nn, g(this, Nn) + 1), t) {
      let r = g(this, St).get(n) ?? 0;
      g(this, St).set(n, r + 1);
    }
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  decrement(t, n) {
    if (O(this, Nn, g(this, Nn) - 1), t) {
      let r = g(this, St).get(n) ?? 0;
      r === 1 ? g(this, St).delete(n) : g(this, St).set(n, r - 1);
    }
    g(this, tn) || (O(this, tn, !0), It(() => {
      O(this, tn, !1), this.linked && this.flush();
    }));
  }
  /**
   * @param {Set<Effect>} dirty_effects
   * @param {Set<Effect>} maybe_dirty_effects
   */
  transfer_effects(t, n) {
    for (const r of t)
      g(this, Nt).add(r);
    for (const r of n)
      g(this, it).add(r);
    t.clear(), n.clear();
  }
  /** @param {(batch: Batch) => void} fn */
  oncommit(t) {
    g(this, Cn).add(t);
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(t) {
    g(this, Sn).add(t);
  }
  settled() {
    return (g(this, An) ?? O(this, An, $a())).promise;
  }
  static ensure() {
    if (z === null) {
      const t = z = new rs();
      !ms && !nr && It(() => {
        g(t, Tn) || t.flush();
      });
    }
    return z;
  }
  apply() {
    {
      we = null;
      return;
    }
  }
  /**
   *
   * @param {Effect} effect
   */
  schedule(t) {
    var s;
    if (Ms = t, (s = t.b) != null && s.is_pending && (t.f & (Rn | as | Ma)) !== 0 && (t.f & mn) === 0) {
      t.b.defer_effect(t);
      return;
    }
    for (var n = t; n.parent !== null; ) {
      n = n.parent;
      var r = n.f;
      if (_n !== null && n === q && (V === null || (V.f & _e) === 0))
        return;
      if ((r & (Lt | ut)) !== 0) {
        if ((r & me) === 0)
          return;
        n.f ^= me;
      }
    }
    g(this, Pe).push(n);
  }
};
Tn = new WeakMap(), jt = new WeakMap(), en = new WeakMap(), Cn = new WeakMap(), Sn = new WeakMap(), Nn = new WeakMap(), St = new WeakMap(), An = new WeakMap(), Pe = new WeakMap(), dr = new WeakMap(), Nt = new WeakMap(), it = new WeakMap(), ht = new WeakMap(), $n = new WeakMap(), tn = new WeakMap(), te = new WeakSet(), Os = function() {
  if (this.is_fork) return !0;
  for (const r of g(this, St).keys()) {
    for (var t = r, n = !1; t.parent !== null; ) {
      if (g(this, ht).has(t)) {
        n = !0;
        break;
      }
      t = t.parent;
    }
    if (!n)
      return !0;
  }
  return !1;
}, Jn = function() {
  var l, c, u, d;
  O(this, Tn, !0), Ri++ > 1e3 && (I(this, te, Zn).call(this), Cc());
  for (const f of g(this, Nt))
    g(this, it).delete(f), le(f, be), this.schedule(f);
  for (const f of g(this, it))
    le(f, xt), this.schedule(f);
  const t = g(this, Pe);
  O(this, Pe, []), this.apply();
  var n = _n = [], r = [], s = Or = [];
  for (const f of t)
    try {
      I(this, te, Is).call(this, f, n, r);
    } catch (y) {
      throw eo(f), I(this, te, Os).call(this) || this.discard(), y;
    }
  if (z = null, s.length > 0) {
    var i = rs.ensure();
    for (const f of s)
      i.schedule(f);
  }
  if (_n = null, Or = null, I(this, te, Os).call(this)) {
    I(this, te, wn).call(this, r), I(this, te, wn).call(this, n);
    for (const [f, y] of g(this, ht))
      Qa(f, y);
    s.length > 0 && /** @type {unknown} */
    I(l = z, te, Jn).call(l);
    return;
  }
  const a = I(this, te, Ka).call(this);
  if (a) {
    I(this, te, wn).call(this, r), I(this, te, wn).call(this, n), I(c = a, te, Ja).call(c, this);
    return;
  }
  g(this, Nt).clear(), g(this, it).clear();
  for (const f of g(this, Cn)) f(this);
  g(this, Cn).clear(), tr = this, Pi(r), Pi(n), tr = null, (u = g(this, An)) == null || u.resolve();
  var o = (
    /** @type {Batch | null} */
    /** @type {unknown} */
    z
  );
  if (g(this, Nn) === 0 && (g(this, Pe).length === 0 || o !== null) && I(this, te, Zn).call(this), g(this, Pe).length > 0)
    if (o !== null) {
      const f = o;
      g(f, Pe).push(...g(this, Pe).filter((y) => !g(f, Pe).includes(y)));
    } else
      o = this;
  o !== null && I(d = o, te, Jn).call(d);
}, /**
 * Traverse the effect tree, executing effects or stashing
 * them for later execution as appropriate
 * @param {Effect} root
 * @param {Effect[]} effects
 * @param {Effect[]} render_effects
 */
Is = function(t, n, r) {
  t.f ^= me;
  for (var s = t.first; s !== null; ) {
    var i = s.f, a = (i & (ut | Lt)) !== 0, o = a && (i & me) !== 0, l = o || (i & Me) !== 0 || g(this, ht).has(s);
    if (!l && s.fn !== null) {
      a ? s.f ^= me : (i & Rn) !== 0 ? n.push(s) : xr(s) && ((i & ot) !== 0 && g(this, it).add(s), jn(s));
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
}, Ka = function() {
  for (var t = g(this, jt); t !== null; ) {
    if (!t.is_fork) {
      for (const [n, [, r]] of this.current)
        if (t.current.has(n) && !r)
          return t;
    }
    t = g(t, jt);
  }
  return null;
}, /**
 * @param {Batch} batch
 */
Ja = function(t) {
  var r;
  for (const [s, i] of t.current)
    !this.previous.has(s) && t.previous.has(s) && this.previous.set(s, t.previous.get(s)), this.current.set(s, i);
  for (const [s, i] of t.async_deriveds) {
    const a = this.async_deriveds.get(s);
    a && i.promise.then(a.resolve).catch(a.reject);
  }
  t.async_deriveds.clear(), this.transfer_effects(g(t, Nt), g(t, it));
  const n = (s) => {
    var i = s.reactions;
    if (i !== null)
      for (const l of i) {
        var a = l.f;
        if ((a & _e) !== 0)
          n(
            /** @type {Derived} */
            l
          );
        else {
          var o = (
            /** @type {Effect} */
            l
          );
          a & (kn | ot) && !this.async_deriveds.has(o) && (g(this, it).delete(o), le(o, be), this.schedule(o));
        }
      }
  };
  for (const s of this.current.keys())
    n(s);
  this.oncommit(() => t.discard()), I(r = t, te, Zn).call(r), z = this, I(this, te, Jn).call(this);
}, /**
 * @param {Effect[]} effects
 */
wn = function(t) {
  for (var n = 0; n < t.length; n += 1)
    Wa(t[n], g(this, Nt), g(this, it));
}, Tc = function() {
  var d;
  for (let f = ps; f !== null; f = g(f, en)) {
    var t = f.id < this.id, n = [];
    for (const [y, [p, v]] of this.current) {
      if (f.current.has(y)) {
        var r = (
          /** @type {[any, boolean]} */
          f.current.get(y)[0]
        );
        if (t && p !== r)
          f.current.set(y, [p, v]);
        else
          continue;
      }
      n.push(y);
    }
    if (t)
      for (const [y, p] of this.async_deriveds) {
        const v = f.async_deriveds.get(y);
        v && p.promise.then(v.resolve).catch(v.reject);
      }
    var s = [...f.current.keys()].filter(
      (y) => !/** @type {[any, boolean]} */
      f.current.get(y)[1]
    );
    if (!(!g(f, Tn) || s.length === 0)) {
      var i = s.filter((y) => !this.current.has(y));
      if (i.length === 0)
        t && f.discard();
      else if (n.length > 0) {
        if (t)
          for (const y of g(this, $n))
            f.unskip_effect(y, (p) => {
              var v;
              (p.f & (ot | kn)) !== 0 ? f.schedule(p) : I(v = f, te, wn).call(v, [p]);
            });
        f.activate();
        var a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map();
        for (var l of n)
          Za(l, i, a, o);
        o = /* @__PURE__ */ new Map();
        var c = [...f.current].filter(([y, p]) => {
          const v = this.current.get(y);
          return v ? v[0] !== p[0] || v[1] !== p[1] : !0;
        }).map(([y]) => y);
        if (c.length > 0)
          for (const y of g(this, dr))
            (y.f & (qe | Me | Vr)) === 0 && ai(y, c, o) && ((y.f & (kn | ot)) !== 0 ? (le(y, be), f.schedule(y)) : g(f, Nt).add(y));
        if (g(f, Pe).length > 0 && !g(f, tn)) {
          f.apply();
          for (var u of g(f, Pe))
            I(d = f, te, Is).call(d, u, [], []);
          O(f, Pe, []);
        }
        f.deactivate();
      }
    }
  }
}, Zn = function() {
  if (this.linked) {
    var t = g(this, jt), n = g(this, en);
    t === null ? ps = n : O(t, en, n), n === null ? xn = t : O(n, jt, t), this.linked = !1;
  }
};
let Vt = rs;
function L(e) {
  var t = nr;
  nr = !0;
  try {
    for (var n; ; ) {
      if (fc(), z === null)
        return (
          /** @type {T} */
          n
        );
      z.flush();
    }
  } finally {
    nr = t;
  }
}
function Cc() {
  try {
    Ql();
  } catch (e) {
    Ut(e, Ms);
  }
}
let rt = null;
function Pi(e) {
  var t = e.length;
  if (t !== 0) {
    for (var n = 0; n < t; ) {
      var r = e[n++];
      if ((r.f & (qe | Me)) === 0 && xr(r) && (rt = /* @__PURE__ */ new Set(), jn(r), r.deps === null && r.first === null && r.nodes === null && r.teardown === null && r.ac === null && po(r), (rt == null ? void 0 : rt.size) > 0)) {
        un.clear();
        for (const s of rt) {
          if ((s.f & (qe | Me)) !== 0) continue;
          const i = [s];
          let a = s.parent;
          for (; a !== null; )
            rt.has(a) && (rt.delete(a), i.push(a)), a = a.parent;
          for (let o = i.length - 1; o >= 0; o--) {
            const l = i[o];
            (l.f & (qe | Me)) === 0 && jn(l);
          }
        }
        rt.clear();
      }
    }
    rt = null;
  }
}
function Za(e, t, n, r) {
  if (!n.has(e) && (n.add(e), e.reactions !== null))
    for (const s of e.reactions) {
      const i = s.f;
      (i & _e) !== 0 ? Za(
        /** @type {Derived} */
        s,
        t,
        n,
        r
      ) : (i & (kn | ot)) !== 0 && (i & be) === 0 && ai(s, t, r) && (le(s, be), oi(
        /** @type {Effect} */
        s
      ));
    }
}
function ai(e, t, n) {
  const r = n.get(e);
  if (r !== void 0) return r;
  if (e.deps !== null)
    for (const s of e.deps) {
      if (Hr.call(t, s))
        return !0;
      if ((s.f & _e) !== 0 && ai(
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
function oi(e) {
  z.schedule(e);
}
function Qa(e, t) {
  if (!((e.f & ut) !== 0 && (e.f & me) !== 0)) {
    (e.f & be) !== 0 ? t.d.push(e) : (e.f & xt) !== 0 && t.m.push(e), le(e, me);
    for (var n = e.first; n !== null; )
      Qa(n, t), n = n.next;
  }
}
function eo(e) {
  le(e, me);
  for (var t = e.first; t !== null; )
    eo(t), t = t.next;
}
let Kr = /* @__PURE__ */ new Set();
const un = /* @__PURE__ */ new Map();
let to = !1;
function pn(e, t) {
  var n = {
    f: 0,
    // TODO ideally we could skip this altogether, but it causes type errors
    v: e,
    reactions: null,
    equals: Pa,
    rv: 0,
    wv: 0
  };
  return n;
}
// @__NO_SIDE_EFFECTS__
function st(e, t) {
  const n = pn(e);
  return bo(n), n;
}
// @__NO_SIDE_EFFECTS__
function no(e, t = !1, n = !0) {
  const r = pn(e);
  return t || (r.equals = Da), r;
}
function Ue(e, t, n = !1) {
  V !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!ct || (V.f & Vr) !== 0) && Fa() && (V.f & (_e | ot | kn | Vr)) !== 0 && (vt === null || !vt.has(e)) && sc();
  let r = n ? Mt(t) : t;
  return Fn(e, r, Or);
}
function Fn(e, t, n = null) {
  if (!e.equals(t)) {
    un.set(e, Rt ? t : e.v);
    var r = Vt.ensure();
    if (r.capture(e, t), (e.f & _e) !== 0) {
      const s = (
        /** @type {Derived} */
        e
      );
      (e.f & be) !== 0 && ii(s), we === null && si(s);
    }
    e.wv = xo(), ro(e, be, n), q !== null && (q.f & me) !== 0 && (q.f & (ut | Lt)) === 0 && (Ge === null ? Dc([e]) : Ge.push(e)), !r.is_fork && Kr.size > 0 && !to && Sc();
  }
  return t;
}
function Sc() {
  to = !1;
  for (const e of Kr) {
    (e.f & me) !== 0 && le(e, xt);
    let t;
    try {
      t = xr(e);
    } catch {
      t = !0;
    }
    t && jn(e);
  }
  Kr.clear();
}
function rr(e) {
  Ue(e, e.v + 1);
}
function ro(e, t, n) {
  var r = e.reactions;
  if (r !== null)
    for (var s = r.length, i = 0; i < s; i++) {
      var a = r[i], o = a.f, l = (o & be) === 0;
      if (l && le(a, t), (o & Vr) !== 0)
        Kr.add(
          /** @type {Effect} */
          a
        );
      else if ((o & _e) !== 0) {
        var c = (
          /** @type {Derived} */
          a
        );
        we == null || we.delete(c), (o & hn) === 0 && (o & Qe && (q === null || (q.f & Xr) === 0) && (a.f |= hn), ro(c, xt, n));
      } else if (l) {
        var u = (
          /** @type {Effect} */
          a
        );
        (o & ot) !== 0 && rt !== null && rt.add(u), n !== null ? n.push(u) : oi(u);
      }
    }
}
function Mt(e) {
  if (typeof e != "object" || e === null || cn in e)
    return e;
  const t = Aa(e);
  if (t !== zl && t !== Wl)
    return e;
  var n = /* @__PURE__ */ new Map(), r = ni(e), s = /* @__PURE__ */ st(0), i = fn, a = (o) => {
    if (fn === i)
      return o();
    var l = V, c = fn;
    Be(null), zi(i);
    var u = o();
    return Be(l), zi(c), u;
  };
  return r && n.set("length", /* @__PURE__ */ st(
    /** @type {any[]} */
    e.length
  )), new Proxy(
    /** @type {any} */
    e,
    {
      defineProperty(o, l, c) {
        (!("value" in c) || c.configurable === !1 || c.enumerable === !1 || c.writable === !1) && nc();
        var u = n.get(l);
        return u === void 0 ? a(() => {
          var d = /* @__PURE__ */ st(c.value);
          return n.set(l, d), d;
        }) : Ue(u, c.value, !0), !0;
      },
      deleteProperty(o, l) {
        var c = n.get(l);
        if (c === void 0) {
          if (l in o) {
            const u = a(() => /* @__PURE__ */ st(pe));
            n.set(l, u), rr(s);
          }
        } else
          Ue(c, pe), rr(s);
        return !0;
      },
      get(o, l, c) {
        var y;
        if (l === cn)
          return e;
        var u = n.get(l), d = l in o;
        if (u === void 0 && (!d || (y = ln(o, l)) != null && y.writable) && (u = a(() => {
          var p = Mt(d ? o[l] : pe), v = /* @__PURE__ */ st(p);
          return v;
        }), n.set(l, u)), u !== void 0) {
          var f = F(u);
          return f === pe ? void 0 : f;
        }
        return Reflect.get(o, l, c);
      },
      getOwnPropertyDescriptor(o, l) {
        var c = Reflect.getOwnPropertyDescriptor(o, l);
        if (c && "value" in c) {
          var u = n.get(l);
          u && (c.value = F(u));
        } else if (c === void 0) {
          var d = n.get(l), f = d == null ? void 0 : d.v;
          if (d !== void 0 && f !== pe)
            return {
              enumerable: !0,
              configurable: !0,
              value: f,
              writable: !0
            };
        }
        return c;
      },
      has(o, l) {
        var f;
        if (l === cn)
          return !0;
        var c = n.get(l), u = c !== void 0 && c.v !== pe || Reflect.has(o, l);
        if (c !== void 0 || q !== null && (!u || (f = ln(o, l)) != null && f.writable)) {
          c === void 0 && (c = a(() => {
            var y = u ? Mt(o[l]) : pe, p = /* @__PURE__ */ st(y);
            return p;
          }), n.set(l, c));
          var d = F(c);
          if (d === pe)
            return !1;
        }
        return u;
      },
      set(o, l, c, u) {
        var b;
        var d = n.get(l), f = l in o;
        if (r && l === "length")
          for (var y = c; y < /** @type {Source<number>} */
          d.v; y += 1) {
            var p = n.get(y + "");
            p !== void 0 ? Ue(p, pe) : y in o && (p = a(() => /* @__PURE__ */ st(pe)), n.set(y + "", p));
          }
        if (d === void 0)
          (!f || (b = ln(o, l)) != null && b.writable) && (d = a(() => /* @__PURE__ */ st(void 0)), Ue(d, Mt(c)), n.set(l, d));
        else {
          f = d.v !== pe;
          var v = a(() => Mt(c));
          Ue(d, v);
        }
        var m = Reflect.getOwnPropertyDescriptor(o, l);
        if (m != null && m.set && m.set.call(u, c), !f) {
          if (r && typeof l == "string") {
            var w = (
              /** @type {Source<number>} */
              n.get("length")
            ), h = Number(l);
            Number.isInteger(h) && h >= w.v && Ue(w, h + 1);
          }
          rr(s);
        }
        return !0;
      },
      ownKeys(o) {
        F(s);
        var l = Reflect.ownKeys(o).filter((d) => {
          var f = n.get(d);
          return f === void 0 || f.v !== pe;
        });
        for (var [c, u] of n)
          u.v !== pe && !(c in o) && l.push(c);
        return l;
      },
      setPrototypeOf() {
        rc();
      }
    }
  );
}
function Di(e) {
  try {
    if (e !== null && typeof e == "object" && cn in e)
      return e[cn];
  } catch {
  }
  return e;
}
function Nc(e, t) {
  return Object.is(Di(e), Di(t));
}
var Fi, so, io, ao;
function Ls() {
  if (Fi === void 0) {
    Fi = window, so = /Firefox/.test(navigator.userAgent);
    var e = Element.prototype, t = Node.prototype, n = Text.prototype;
    io = ln(t, "firstChild").get, ao = ln(t, "nextSibling").get, Li(e) && (e[Cs] = void 0, e[Ar] = null, e[Ss] = void 0, e.__e = void 0), Li(n) && (n[Yn] = void 0);
  }
}
function bt(e = "") {
  return document.createTextNode(e);
}
// @__NO_SIDE_EFFECTS__
function Bn(e) {
  return (
    /** @type {TemplateNode | null} */
    io.call(e)
  );
}
// @__NO_SIDE_EFFECTS__
function Dt(e) {
  return (
    /** @type {TemplateNode | null} */
    ao.call(e)
  );
}
function W(e, t) {
  if (!Y)
    return /* @__PURE__ */ Bn(e);
  var n = /* @__PURE__ */ Bn(se);
  if (n === null)
    n = se.appendChild(bt());
  else if (t && n.nodeType !== ri) {
    var r = bt();
    return n == null || n.before(r), Ve(r), r;
  }
  return t && co(
    /** @type {Text} */
    n
  ), Ve(n), n;
}
function J(e, t = 1, n = !1) {
  let r = Y ? se : e;
  for (var s; t--; )
    s = r, r = /** @type {TemplateNode} */
    /* @__PURE__ */ Dt(r);
  if (!Y)
    return r;
  if (n) {
    if ((r == null ? void 0 : r.nodeType) !== ri) {
      var i = bt();
      return r === null ? s == null || s.after(i) : r.before(i), Ve(i), i;
    }
    co(
      /** @type {Text} */
      r
    );
  }
  return Ve(r), r;
}
function oo(e) {
  e.textContent = "";
}
function lo() {
  return !1;
}
function li(e, t, n) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    n ? document.createElement(e, { is: n }) : document.createElement(e)
  );
}
function co(e) {
  if (
    /** @type {string} */
    e.nodeValue.length < 65536
  )
    return;
  let t = e.nextSibling;
  for (; t !== null && t.nodeType === ri; )
    t.remove(), e.nodeValue += /** @type {string} */
    t.nodeValue, t = e.nextSibling;
}
let Bi = !1;
function Ac() {
  Bi || (Bi = !0, document.addEventListener(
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
            (t = n[Ia]) == null || t.call(n);
      });
    },
    // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
    { capture: !0 }
  ));
}
function ci(e) {
  var t = V, n = q;
  Be(null), et(null);
  try {
    return e();
  } finally {
    Be(t), et(n);
  }
}
function $c(e) {
  q === null && (V === null && Zl(), Jl()), Rt && Kl();
}
function Mc(e, t) {
  var n = t.last;
  n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
}
function wt(e, t) {
  var n = q;
  n !== null && (n.f & Me) !== 0 && (e |= Me);
  var r = {
    ctx: Oe,
    deps: null,
    nodes: null,
    f: e | be | Qe,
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
  z == null || z.register_created_effect(r);
  var s = r;
  if ((e & Rn) !== 0)
    _n !== null ? _n.push(r) : Vt.ensure().schedule(r);
  else if (t !== null) {
    try {
      jn(r);
    } catch (a) {
      throw Ie(r), a;
    }
    s.deps === null && s.teardown === null && s.nodes === null && s.first === s.last && // either `null`, or a singular child
    (s.f & gn) === 0 && (s = s.first, (e & ot) !== 0 && (e & Pn) !== 0 && s !== null && (s.f |= Pn));
  }
  if (s !== null && (s.parent = n, n !== null && Mc(s, n), V !== null && (V.f & _e) !== 0 && (e & Lt) === 0)) {
    var i = (
      /** @type {Derived} */
      V
    );
    (i.effects ?? (i.effects = [])).push(s);
  }
  return r;
}
function ui() {
  return V !== null && !ct;
}
function di(e) {
  const t = wt(as, null);
  return le(t, me), t.teardown = e, t;
}
function cs(e) {
  $c();
  var t = (
    /** @type {Effect} */
    q.f
  ), n = !V && (t & ut) !== 0 && Oe !== null && !Oe.i;
  if (n) {
    var r = (
      /** @type {ComponentContext} */
      Oe
    );
    (r.e ?? (r.e = [])).push(e);
  } else
    return uo(e);
}
function uo(e) {
  return wt(Rn | Vl, e);
}
function Oc(e) {
  Vt.ensure();
  const t = wt(Lt | gn, e);
  return () => {
    Ie(t);
  };
}
function Ic(e) {
  Vt.ensure();
  const t = wt(Lt | gn, e);
  return (n = {}) => new Promise((r) => {
    n.outro ? dn(t, () => {
      Ie(t), r(void 0);
    }) : (Ie(t), r(void 0));
  });
}
function fo(e) {
  return wt(Rn, e);
}
function Lc(e) {
  return wt(kn | gn, e);
}
function fi(e, t = 0) {
  return wt(as | t, e);
}
function Z(e, t = [], n = [], r = []) {
  xc(r, t, n, (s) => {
    wt(as, () => {
      e(...s.map(F));
    });
  });
}
function hi(e, t = 0) {
  var n = wt(ot | t, e);
  return n;
}
function Ze(e) {
  return wt(ut | gn, e);
}
function ho(e) {
  var t = e.teardown;
  if (t !== null) {
    const n = Rt, r = V;
    ji(!0), Be(null);
    try {
      t.call(null);
    } finally {
      ji(n), Be(r);
    }
  }
}
function pi(e, t = !1) {
  var n = e.first;
  for (e.first = e.last = null; n !== null; ) {
    const s = n.ac;
    s !== null && ci(() => {
      s.abort(os);
    });
    var r = n.next;
    (n.f & Lt) !== 0 ? n.parent = null : Ie(n, t), n = r;
  }
}
function Rc(e) {
  for (var t = e.first; t !== null; ) {
    var n = t.next;
    (t.f & ut) === 0 && Ie(t), t = n;
  }
}
function Ie(e, t = !0) {
  var n = !1;
  (t || (e.f & ql) !== 0) && e.nodes !== null && e.nodes.end !== null && (Pc(
    e.nodes.start,
    /** @type {TemplateNode} */
    e.nodes.end
  ), n = !0), e.f |= Ts, pi(e, t && !n), ar(e, 0);
  var r = e.nodes && e.nodes.t;
  if (r !== null)
    for (const i of r)
      i.stop();
  ho(e), e.f ^= Ts, e.f |= qe;
  var s = e.parent;
  s !== null && s.first !== null && po(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.fn = e.nodes = e.ac = e.b = null;
}
function Pc(e, t) {
  for (; e !== null; ) {
    var n = e === t ? null : /* @__PURE__ */ Dt(e);
    e.remove(), e = n;
  }
}
function po(e) {
  var t = e.parent, n = e.prev, r = e.next;
  n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n));
}
function dn(e, t, n = !0) {
  var r = [];
  mo(e, r, !0);
  var s = () => {
    n && Ie(e), t && t();
  }, i = r.length;
  if (i > 0) {
    var a = () => --i || s();
    for (var o of r)
      o.out(a);
  } else
    s();
}
function mo(e, t, n) {
  if ((e.f & Me) === 0) {
    e.f ^= Me;
    var r = e.nodes && e.nodes.t;
    if (r !== null)
      for (const o of r)
        (o.is_global || n) && t.push(o);
    for (var s = e.first; s !== null; ) {
      var i = s.next;
      if ((s.f & Lt) === 0) {
        var a = (s.f & Pn) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (s.f & ut) !== 0 && (e.f & ot) !== 0;
        mo(s, t, a ? n : !1);
      }
      s = i;
    }
  }
}
function Jr(e) {
  go(e, !0);
}
function go(e, t) {
  if ((e.f & Me) !== 0) {
    e.f ^= Me, (e.f & me) === 0 && (le(e, be), Vt.ensure().schedule(e));
    for (var n = e.first; n !== null; ) {
      var r = n.next, s = (n.f & Pn) !== 0 || (n.f & ut) !== 0;
      go(n, s ? t : !1), n = r;
    }
    var i = e.nodes && e.nodes.t;
    if (i !== null)
      for (const a of i)
        (a.is_global || t) && a.in();
  }
}
function mi(e, t) {
  if (e.nodes)
    for (var n = e.nodes.start, r = e.nodes.end; n !== null; ) {
      var s = n === r ? null : /* @__PURE__ */ Dt(n);
      t.append(n), n = s;
    }
}
let Ir = !1, Rt = !1;
function ji(e) {
  Rt = e;
}
let V = null, ct = !1;
function Be(e) {
  V = e;
}
let q = null;
function et(e) {
  q = e;
}
let vt = null;
function bo(e) {
  V !== null && (vt ?? (vt = /* @__PURE__ */ new Set())).add(e);
}
let De = null, je = 0, Ge = null;
function Dc(e) {
  Ge = e;
}
let vo = 1, Kt = 0, fn = Kt;
function zi(e) {
  fn = e;
}
function xo() {
  return ++vo;
}
function xr(e) {
  var t = e.f;
  if ((t & be) !== 0)
    return !0;
  if (t & _e && (e.f &= ~hn), (t & xt) !== 0) {
    for (var n = (
      /** @type {Value[]} */
      e.deps
    ), r = n.length, s = 0; s < r; s++) {
      var i = n[s];
      if (xr(
        /** @type {Derived} */
        i
      ) && Ga(
        /** @type {Derived} */
        i
      ), i.wv > e.wv)
        return !0;
    }
    (t & Qe) !== 0 && // During time traveling we don't want to reset the status so that
    // traversal of the graph in the other batches still happens
    we === null && le(e, me);
  }
  return !1;
}
function yo(e, t, n = !0) {
  var r = e.reactions;
  if (r !== null && !(vt !== null && vt.has(e)))
    for (var s = 0; s < r.length; s++) {
      var i = r[s];
      (i.f & _e) !== 0 ? yo(
        /** @type {Derived} */
        i,
        t,
        !1
      ) : t === i && (n ? le(i, be) : (i.f & me) !== 0 && le(i, xt), oi(
        /** @type {Effect} */
        i
      ));
    }
}
function wo(e) {
  var v;
  var t = De, n = je, r = Ge, s = V, i = vt, a = Oe, o = ct, l = fn, c = e.f;
  De = /** @type {null | Value[]} */
  null, je = 0, Ge = null, V = (c & (ut | Lt)) === 0 ? e : null, vt = null, Dn(e.ctx), ct = !1, fn = ++Kt, e.ac !== null && (ci(() => {
    e.ac.abort(os);
  }), e.ac = null);
  try {
    e.f |= Xr;
    var u = (
      /** @type {Function} */
      e.fn
    ), d = u();
    e.f |= mn;
    var f = e.deps, y = z == null ? void 0 : z.is_fork;
    if (De !== null) {
      var p;
      if (y || ar(e, je), f !== null && je > 0)
        for (f.length = je + De.length, p = 0; p < De.length; p++)
          f[je + p] = De[p];
      else
        e.deps = f = De;
      if (ui() && (e.f & Qe) !== 0)
        for (p = je; p < f.length; p++)
          ((v = f[p]).reactions ?? (v.reactions = [])).push(e);
    } else !y && f !== null && je < f.length && (ar(e, je), f.length = je);
    if (Fa() && Ge !== null && !ct && f !== null && (e.f & (_e | xt | be)) === 0)
      for (p = 0; p < /** @type {Source[]} */
      Ge.length; p++)
        yo(
          Ge[p],
          /** @type {Effect} */
          e
        );
    if (s !== null && s !== e) {
      if (Kt++, s.deps !== null)
        for (let m = 0; m < n; m += 1)
          s.deps[m].rv = Kt;
      if (t !== null)
        for (const m of t)
          m.rv = Kt;
      Ge !== null && (r === null ? r = Ge : r.push(.../** @type {Source[]} */
      Ge));
    }
    return (e.f & qt) !== 0 && (e.f ^= qt), d;
  } catch (m) {
    return ja(m);
  } finally {
    e.f ^= Xr, De = t, je = n, Ge = r, V = s, vt = i, Dn(a), ct = o, fn = l;
  }
}
function Fc(e, t) {
  let n = t.reactions;
  if (n !== null) {
    var r = Bl.call(n, e);
    if (r !== -1) {
      var s = n.length - 1;
      s === 0 ? n = t.reactions = null : (n[r] = n[s], n.pop());
    }
  }
  if (n === null && (t.f & _e) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (De === null || !Hr.call(De, t))) {
    var i = (
      /** @type {Derived} */
      t
    );
    (i.f & Qe) !== 0 && (i.f ^= Qe, i.f &= ~hn), i.v !== pe && si(i), kc(i), ar(i, 0);
  }
}
function ar(e, t) {
  var n = e.deps;
  if (n !== null)
    for (var r = t; r < n.length; r++)
      Fc(e, n[r]);
}
function jn(e) {
  var t = e.f;
  if ((t & qe) === 0) {
    le(e, me);
    var n = q, r = Ir;
    q = e, Ir = !0;
    try {
      (t & (ot | Ma)) !== 0 ? Rc(e) : pi(e), ho(e);
      var s = wo(e);
      e.teardown = typeof s == "function" ? s : null, e.wv = vo;
      var i;
      Na && dc && (e.f & be) !== 0 && e.deps;
    } finally {
      Ir = r, q = n;
    }
  }
}
function F(e) {
  var t = e.f, n = (t & _e) !== 0;
  if (V !== null && !ct) {
    var r = q !== null && (q.f & qe) !== 0;
    if (!r && (vt === null || !vt.has(e))) {
      var s = V.deps;
      if ((V.f & Xr) !== 0)
        e.rv < Kt && (e.rv = Kt, De === null && s !== null && s[je] === e ? je++ : De === null ? De = [e] : De.push(e));
      else {
        V.deps ?? (V.deps = []), Hr.call(V.deps, e) || V.deps.push(e);
        var i = e.reactions;
        i === null ? e.reactions = [V] : Hr.call(i, V) || i.push(V);
      }
    }
  }
  if (Rt && un.has(e))
    return un.get(e);
  if (n) {
    var a = (
      /** @type {Derived} */
      e
    );
    if (Rt) {
      var o = a.v;
      return ((a.f & me) === 0 && a.reactions !== null || ko(a)) && (o = ii(a)), un.set(a, o), o;
    }
    var l = (a.f & Qe) === 0 && !ct && V !== null && (Ir || (V.f & Qe) !== 0), c = (a.f & mn) === 0;
    xr(a) && (l && (a.f |= Qe), Ga(a)), l && !c && (Ya(a), _o(a));
  }
  if (we != null && we.has(e))
    return we.get(e);
  if ((e.f & qt) !== 0)
    throw e.v;
  return e.v;
}
function _o(e) {
  if (e.f |= Qe, e.deps !== null)
    for (const t of e.deps)
      (t.reactions ?? (t.reactions = [])).push(e), (t.f & _e) !== 0 && (t.f & Qe) === 0 && (Ya(
        /** @type {Derived} */
        t
      ), _o(
        /** @type {Derived} */
        t
      ));
}
function ko(e) {
  if (e.v === pe) return !0;
  if (e.deps === null) return !1;
  for (const t of e.deps)
    if (un.has(t) || (t.f & _e) !== 0 && ko(
      /** @type {Derived} */
      t
    ))
      return !0;
  return !1;
}
function gi(e) {
  var t = ct;
  try {
    return ct = !0, e();
  } finally {
    ct = t;
  }
}
const Jt = Symbol("events"), Eo = /* @__PURE__ */ new Set(), Rs = /* @__PURE__ */ new Set();
function Bc(e, t, n, r = {}) {
  function s(i) {
    if (r.capture || Ps.call(t, i), !i.cancelBubble)
      return ci(() => n == null ? void 0 : n.call(this, i));
  }
  return e.startsWith("pointer") || e.startsWith("touch") || e === "wheel" ? It(() => {
    t.addEventListener(e, s, r);
  }) : t.addEventListener(e, s, r), s;
}
function us(e, t, n, r, s) {
  var i = { capture: r, passive: s }, a = Bc(e, t, n, i);
  (t === document.body || // @ts-ignore
  t === window || // @ts-ignore
  t === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
  t instanceof HTMLMediaElement) && di(() => {
    t.removeEventListener(e, a, i);
  });
}
function K(e, t, n) {
  (t[Jt] ?? (t[Jt] = {}))[e] = n;
}
function Xe(e) {
  for (var t = 0; t < e.length; t++)
    Eo.add(e[t]);
  for (var n of Rs)
    n(e);
}
let Wi = null;
function Ps(e) {
  var v, m;
  var t = this, n = (
    /** @type {Node} */
    t.ownerDocument
  ), r = e.type, s = ((v = e.composedPath) == null ? void 0 : v.call(e)) || [], i = (
    /** @type {null | Element} */
    s[0] || e.target
  );
  Wi = e;
  var a = 0, o = Wi === e && e[Jt];
  if (o) {
    var l = s.indexOf(o);
    if (l !== -1 && (t === document || t === /** @type {any} */
    window)) {
      e[Jt] = t;
      return;
    }
    var c = s.indexOf(t);
    if (c === -1)
      return;
    l <= c && (a = l);
  }
  if (i = /** @type {Element} */
  s[a] || e.target, i !== t) {
    qr(e, "currentTarget", {
      configurable: !0,
      get() {
        return i || n;
      }
    });
    var u = V, d = q;
    Be(null), et(null);
    try {
      for (var f, y = []; i !== null && i !== t; ) {
        try {
          var p = (m = i[Jt]) == null ? void 0 : m[r];
          p != null && (!/** @type {any} */
          i.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
          // -> the target could not have been disabled because it emits the event in the first place
          e.target === i) && p.call(i, e);
        } catch (w) {
          f ? y.push(w) : f = w;
        }
        if (e.cancelBubble) break;
        a++, i = a < s.length ? (
          /** @type {Element} */
          s[a]
        ) : null;
      }
      if (f) {
        for (let w of y)
          queueMicrotask(() => {
            throw w;
          });
        throw f;
      }
    } finally {
      e[Jt] = t, delete e.currentTarget, Be(u), et(d);
    }
  }
}
var Ta;
const gs = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  ((Ta = globalThis == null ? void 0 : globalThis.window) == null ? void 0 : Ta.trustedTypes) && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (e) => e
  })
);
function jc(e) {
  return (
    /** @type {string} */
    (gs == null ? void 0 : gs.createHTML(e)) ?? e
  );
}
function zc(e) {
  var t = li("template");
  return t.innerHTML = jc(e.replaceAll("<!>", "<!---->")), t.content;
}
function Lr(e, t) {
  var n = (
    /** @type {Effect} */
    q
  );
  n.nodes === null && (n.nodes = { start: e, end: t, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function ne(e, t) {
  var n = (t & Pl) !== 0, r = (t & Dl) !== 0, s, i = !e.startsWith("<!>");
  return () => {
    if (Y)
      return Lr(se, null), se;
    s === void 0 && (s = zc(i ? e : "<!>" + e), n || (s = /** @type {TemplateNode} */
    /* @__PURE__ */ Bn(s)));
    var a = (
      /** @type {TemplateNode} */
      r || so ? document.importNode(s, !0) : s.cloneNode(!0)
    );
    if (n) {
      var o = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ Bn(a)
      ), l = (
        /** @type {TemplateNode} */
        a.lastChild
      );
      Lr(o, l);
    } else
      Lr(a, a);
    return a;
  };
}
function ee(e, t) {
  if (Y) {
    var n = (
      /** @type {Effect & { nodes: EffectNodes }} */
      q
    );
    ((n.f & mn) === 0 || n.nodes.end === null) && (n.nodes.end = se), vr();
    return;
  }
  e !== null && e.before(
    /** @type {Node} */
    t
  );
}
const Wc = ["touchstart", "touchmove"];
function Hc(e) {
  return Wc.includes(e);
}
function fe(e, t) {
  var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
  n !== /** @type {any} */
  (e[Yn] ?? (e[Yn] = e.nodeValue)) && (e[Yn] = n, e.nodeValue = `${n}`);
}
function bi(e, t) {
  return To(e, t);
}
function Uc(e, t) {
  Ls(), t.intro = t.intro ?? !1;
  const n = t.target, r = Y, s = se;
  try {
    for (var i = /* @__PURE__ */ Bn(n); i && (i.nodeType !== br || /** @type {Comment} */
    i.data !== Sa); )
      i = /* @__PURE__ */ Dt(i);
    if (!i)
      throw Ln;
    lt(!0), Ve(
      /** @type {Comment} */
      i
    );
    const a = To(e, { ...t, anchor: i });
    return lt(!1), /**  @type {Exports} */
    a;
  } catch (a) {
    if (a instanceof Error && a.message.split(`
`).some((o) => o.startsWith("https://svelte.dev/e/")))
      throw a;
    return a !== Ln && console.warn("Failed to hydrate: ", a), t.recover === !1 && ec(), Ls(), oo(n), lt(!1), bi(e, t);
  } finally {
    lt(r), Ve(s);
  }
}
const Tr = /* @__PURE__ */ new Map();
function To(e, { target: t, anchor: n, props: r = {}, events: s, context: i, intro: a = !0, transformError: o }) {
  Ls();
  var l = void 0, c = Ic(() => {
    var u = n ?? t.appendChild(bt());
    bc(
      /** @type {TemplateNode} */
      u,
      {
        pending: () => {
        }
      },
      (y) => {
        ve({});
        var p = (
          /** @type {ComponentContext} */
          Oe
        );
        if (i && (p.c = i), s && (r.$$events = s), Y && Lr(
          /** @type {TemplateNode} */
          y,
          null
        ), l = e(y, r) || {}, Y && (q.nodes.end = se, se === null || se.nodeType !== br || /** @type {Comment} */
        se.data !== ti))
          throw ls(), Ln;
        xe();
      },
      o
    );
    var d = /* @__PURE__ */ new Set(), f = (y) => {
      for (var p = 0; p < y.length; p++) {
        var v = y[p];
        if (!d.has(v)) {
          d.add(v);
          var m = Hc(v);
          for (const b of [t, document]) {
            var w = Tr.get(b);
            w === void 0 && (w = /* @__PURE__ */ new Map(), Tr.set(b, w));
            var h = w.get(v);
            h === void 0 ? (b.addEventListener(v, Ps, { passive: m }), w.set(v, 1)) : w.set(v, h + 1);
          }
        }
      }
    };
    return f(is(Eo)), Rs.add(f), () => {
      var m;
      for (var y of d)
        for (const w of [t, document]) {
          var p = (
            /** @type {Map<string, number>} */
            Tr.get(w)
          ), v = (
            /** @type {number} */
            p.get(y)
          );
          --v == 0 ? (w.removeEventListener(y, Ps), p.delete(y), p.size === 0 && Tr.delete(w)) : p.set(y, v);
        }
      Rs.delete(f), u !== n && ((m = u.parentNode) == null || m.removeChild(u));
    };
  });
  return Ds.set(l, c), l;
}
let Ds = /* @__PURE__ */ new WeakMap();
function Co(e, t) {
  const n = Ds.get(e);
  return n ? (Ds.delete(e), n(t)) : Promise.resolve();
}
var at, pt, He, nn, fr, hr, ss;
class qc {
  /**
   * @param {TemplateNode} anchor
   * @param {boolean} transition
   */
  constructor(t, n = !0) {
    /** @type {TemplateNode} */
    Q(this, "anchor");
    /** @type {Map<Batch, Key>} */
    P(this, at, /* @__PURE__ */ new Map());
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
    P(this, pt, /* @__PURE__ */ new Map());
    /**
     * Similar to #onscreen with respect to the keys, but contains branches that are not yet
     * in the DOM, because their insertion is deferred.
     * @type {Map<Key, Branch>}
     */
    P(this, He, /* @__PURE__ */ new Map());
    /**
     * Keys of effects that are currently outroing
     * @type {Set<Key>}
     */
    P(this, nn, /* @__PURE__ */ new Set());
    /**
     * Whether to pause (i.e. outro) on change, or destroy immediately.
     * This is necessary for `<svelte:element>`
     */
    P(this, fr, !0);
    /**
     * @param {Batch} batch
     */
    P(this, hr, (t) => {
      if (g(this, at).has(t)) {
        var n = (
          /** @type {Key} */
          g(this, at).get(t)
        ), r = g(this, pt).get(n);
        if (r)
          Jr(r), g(this, nn).delete(n);
        else {
          var s = g(this, He).get(n);
          s && (Jr(s.effect), g(this, pt).set(n, s.effect), g(this, He).delete(n), s.fragment.lastChild.remove(), this.anchor.before(s.fragment), r = s.effect);
        }
        for (const [i, a] of g(this, at)) {
          if (g(this, at).delete(i), i === t)
            break;
          const o = g(this, He).get(a);
          o && (Ie(o.effect), g(this, He).delete(a));
        }
        for (const [i, a] of g(this, pt)) {
          if (i === n || g(this, nn).has(i)) continue;
          const o = () => {
            if (Array.from(g(this, at).values()).includes(i)) {
              var c = document.createDocumentFragment();
              mi(a, c), c.append(bt()), g(this, He).set(i, { effect: a, fragment: c });
            } else
              Ie(a);
            g(this, nn).delete(i), g(this, pt).delete(i);
          };
          g(this, fr) || !r ? (g(this, nn).add(i), dn(a, o, !1)) : o();
        }
      }
    });
    /**
     * @param {Batch} batch
     */
    P(this, ss, (t) => {
      g(this, at).delete(t);
      const n = Array.from(g(this, at).values());
      for (const [r, s] of g(this, He))
        n.includes(r) || (Ie(s.effect), g(this, He).delete(r));
    });
    this.anchor = t, O(this, fr, n);
  }
  /**
   *
   * @param {any} key
   * @param {null | ((target: TemplateNode) => void)} fn
   */
  ensure(t, n) {
    var r = (
      /** @type {Batch} */
      z
    ), s = lo();
    if (n && !g(this, pt).has(t) && !g(this, He).has(t))
      if (s) {
        var i = document.createDocumentFragment(), a = bt();
        i.append(a), g(this, He).set(t, {
          effect: Ze(() => n(a)),
          fragment: i
        });
      } else
        g(this, pt).set(
          t,
          Ze(() => n(this.anchor))
        );
    if (g(this, at).set(r, t), s) {
      for (const [o, l] of g(this, pt))
        o === t ? r.unskip_effect(l) : r.skip_effect(l);
      for (const [o, l] of g(this, He))
        o === t ? r.unskip_effect(l.effect) : r.skip_effect(l.effect);
      r.oncommit(g(this, hr)), r.ondiscard(g(this, ss));
    } else
      Y && (this.anchor = se), g(this, hr).call(this, r);
  }
}
at = new WeakMap(), pt = new WeakMap(), He = new WeakMap(), nn = new WeakMap(), fr = new WeakMap(), hr = new WeakMap(), ss = new WeakMap();
function _t(e, t, n = !1) {
  var r;
  Y && (r = se, vr());
  var s = new qc(e), i = n ? Pn : 0;
  function a(o, l) {
    if (Y) {
      var c = Ra(
        /** @type {TemplateNode} */
        r
      );
      if (o !== parseInt(c.substring(1))) {
        var u = Gr();
        Ve(u), s.anchor = u, lt(!1), s.ensure(o, l), lt(!0);
        return;
      }
    }
    s.ensure(o, l);
  }
  hi(() => {
    var o = !1;
    t((l, c = 0) => {
      o = !0, a(c, l);
    }), o || a(-1, null);
  }, i);
}
function So(e, t) {
  return t;
}
function Vc(e, t, n) {
  for (var r = [], s = t.length, i, a = t.length, o = 0; o < s; o++) {
    let d = t[o];
    dn(
      d,
      () => {
        if (i) {
          if (i.pending.delete(d), i.done.add(d), i.pending.size === 0) {
            var f = (
              /** @type {Set<EachOutroGroup>} */
              e.outrogroups
            );
            Fs(e, is(i.done)), f.delete(i), f.size === 0 && (e.outrogroups = null);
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
      oo(u), u.append(c), e.items.clear();
    }
    Fs(e, t, !l);
  } else
    i = {
      pending: new Set(t),
      done: /* @__PURE__ */ new Set()
    }, (e.outrogroups ?? (e.outrogroups = /* @__PURE__ */ new Set())).add(i);
}
function Fs(e, t, n = !0) {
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
      i.f |= gt;
      const a = document.createDocumentFragment();
      mi(i, a);
    } else
      Ie(t[s], n);
  }
}
var Hi;
function No(e, t, n, r, s, i = null) {
  var a = e, o = /* @__PURE__ */ new Map(), l = (t & Ca) !== 0;
  if (l) {
    var c = (
      /** @type {Element} */
      e
    );
    a = Y ? Ve(/* @__PURE__ */ Bn(c)) : c.appendChild(bt());
  }
  Y && vr();
  var u = null, d = /* @__PURE__ */ Xa(() => {
    var b = n();
    return (
      /** @type {V[]} */
      ni(b) ? b : b == null ? [] : is(b)
    );
  }), f, y = /* @__PURE__ */ new Map(), p = !0;
  function v(b) {
    (h.effect.f & qe) === 0 && (h.pending.delete(b), h.fallback = u, Xc(h, f, a, t, r), u !== null && (f.length === 0 ? (u.f & gt) === 0 ? Jr(u) : (u.f ^= gt, Qn(u, null, a)) : dn(u, () => {
      u = null;
    })));
  }
  function m(b) {
    h.pending.delete(b);
  }
  var w = hi(() => {
    f = /** @type {V[]} */
    F(d);
    var b = f.length;
    let x = !1;
    if (Y) {
      var _ = Ra(a) === ei;
      _ !== (b === 0) && (a = Gr(), Ve(a), lt(!1), x = !0);
    }
    for (var E = /* @__PURE__ */ new Set(), C = (
      /** @type {Batch} */
      z
    ), k = lo(), S = 0; S < b; S += 1) {
      Y && se.nodeType === br && /** @type {Comment} */
      se.data === ti && (a = /** @type {Comment} */
      se, x = !0, lt(!1));
      var T = f[S], N = r(T, S), $ = p ? null : o.get(N);
      $ ? ($.v && Fn($.v, T), $.i && Fn($.i, S), k && C.unskip_effect($.e)) : ($ = Gc(
        o,
        p ? a : Hi ?? (Hi = bt()),
        T,
        N,
        S,
        s,
        t,
        n
      ), p || ($.e.f |= gt), o.set(N, $)), E.add(N);
    }
    if (b === 0 && i && !u && (p ? u = Ze(() => i(a)) : (u = Ze(() => i(Hi ?? (Hi = bt()))), u.f |= gt)), b > E.size && Yl(), Y && b > 0 && Ve(Gr()), !p)
      if (y.set(C, E), k) {
        for (const [M, U] of o)
          E.has(M) || C.skip_effect(U.e);
        C.oncommit(v), C.ondiscard(m);
      } else
        v(C);
    x && lt(!0), F(d);
  }), h = { effect: w, items: o, pending: y, outrogroups: null, fallback: u };
  p = !1, Y && (a = se);
}
function Un(e) {
  for (; e !== null && (e.f & ut) === 0; )
    e = e.next;
  return e;
}
function Xc(e, t, n, r, s) {
  var T, N, $, M, U, D, A, H, ue;
  var i = (r & $l) !== 0, a = t.length, o = e.items, l = Un(e.effect.first), c, u = null, d, f = [], y = [], p, v, m, w;
  if (i)
    for (w = 0; w < a; w += 1)
      p = t[w], v = s(p, w), m = /** @type {EachItem} */
      o.get(v).e, (m.f & gt) === 0 && ((N = (T = m.nodes) == null ? void 0 : T.a) == null || N.measure(), (d ?? (d = /* @__PURE__ */ new Set())).add(m));
  for (w = 0; w < a; w += 1) {
    if (p = t[w], v = s(p, w), m = /** @type {EachItem} */
    o.get(v).e, e.outrogroups !== null)
      for (const ye of e.outrogroups)
        ye.pending.delete(m), ye.done.delete(m);
    if ((m.f & Me) !== 0 && (Jr(m), i && ((M = ($ = m.nodes) == null ? void 0 : $.a) == null || M.unfix(), (d ?? (d = /* @__PURE__ */ new Set())).delete(m))), (m.f & gt) !== 0)
      if (m.f ^= gt, m === l)
        Qn(m, null, n);
      else {
        var h = u ? u.next : l;
        m === e.effect.last && (e.effect.last = m.prev), m.prev && (m.prev.next = m.next), m.next && (m.next.prev = m.prev), Ft(e, u, m), Ft(e, m, h), Qn(m, h, n), u = m, f = [], y = [], l = Un(u.next);
        continue;
      }
    if (m !== l) {
      if (c !== void 0 && c.has(m)) {
        if (f.length < y.length) {
          var b = y[0], x;
          u = b.prev;
          var _ = f[0], E = f[f.length - 1];
          for (x = 0; x < f.length; x += 1)
            Qn(f[x], b, n);
          for (x = 0; x < y.length; x += 1)
            c.delete(y[x]);
          Ft(e, _.prev, E.next), Ft(e, u, _), Ft(e, E, b), l = b, u = E, w -= 1, f = [], y = [];
        } else
          c.delete(m), Qn(m, l, n), Ft(e, m.prev, m.next), Ft(e, m, u === null ? e.effect.first : u.next), Ft(e, u, m), u = m;
        continue;
      }
      for (f = [], y = []; l !== null && l !== m; )
        (c ?? (c = /* @__PURE__ */ new Set())).add(l), y.push(l), l = Un(l.next);
      if (l === null)
        continue;
    }
    (m.f & gt) === 0 && f.push(m), u = m, l = Un(m.next);
  }
  if (e.outrogroups !== null) {
    for (const ye of e.outrogroups)
      ye.pending.size === 0 && (Fs(e, is(ye.done)), (U = e.outrogroups) == null || U.delete(ye));
    e.outrogroups.size === 0 && (e.outrogroups = null);
  }
  if (l !== null || c !== void 0) {
    var C = [];
    if (c !== void 0)
      for (m of c)
        (m.f & Me) === 0 && C.push(m);
    for (; l !== null; )
      (l.f & Me) === 0 && l !== e.fallback && C.push(l), l = Un(l.next);
    var k = C.length;
    if (k > 0) {
      var S = (r & Ca) !== 0 && a === 0 ? n : null;
      if (i) {
        for (w = 0; w < k; w += 1)
          (A = (D = C[w].nodes) == null ? void 0 : D.a) == null || A.measure();
        for (w = 0; w < k; w += 1)
          (ue = (H = C[w].nodes) == null ? void 0 : H.a) == null || ue.fix();
      }
      Vc(e, C, S);
    }
  }
  i && It(() => {
    var ye, Et;
    if (d !== void 0)
      for (m of d)
        (Et = (ye = m.nodes) == null ? void 0 : ye.a) == null || Et.apply();
  });
}
function Gc(e, t, n, r, s, i, a, o) {
  var l = (a & Nl) !== 0 ? (a & Ml) === 0 ? /* @__PURE__ */ no(n, !1, !1) : pn(n) : null, c = (a & Al) !== 0 ? pn(s) : null;
  return {
    v: l,
    i: c,
    e: Ze(() => (i(t, l ?? n, c ?? s, o), () => {
      e.delete(r);
    }))
  };
}
function Qn(e, t, n) {
  if (e.nodes)
    for (var r = e.nodes.start, s = e.nodes.end, i = t && (t.f & gt) === 0 ? (
      /** @type {EffectNodes} */
      t.nodes.start
    ) : n; r !== null; ) {
      var a = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ Dt(r)
      );
      if (i.before(r), r === s)
        return;
      r = a;
    }
}
function Ft(e, t, n) {
  t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
function Ao(e, t, n, r, s) {
  var o;
  Y && vr();
  var i = (o = t.$$slots) == null ? void 0 : o[n], a = !1;
  i === !0 && (i = t.children, a = !0), i === void 0 || i(e, a ? () => r : r);
}
function ke(e, t) {
  fo(() => {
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
      const s = li("style");
      s.id = t.hash, s.textContent = t.code, r.appendChild(s);
    }
  });
}
const Ui = [...` 	
\r\f \v\uFEFF`];
function Yc(e, t, n) {
  var r = e == null ? "" : "" + e;
  if (n) {
    for (var s of Object.keys(n))
      if (n[s])
        r = r ? r + " " + s : s;
      else if (r.length)
        for (var i = s.length, a = 0; (a = r.indexOf(s, a)) >= 0; ) {
          var o = a + i;
          (a === 0 || Ui.includes(r[a - 1])) && (o === r.length || Ui.includes(r[o])) ? r = (a === 0 ? "" : r.substring(0, a)) + r.substring(o + 1) : a = o;
        }
  }
  return r === "" ? null : r;
}
function Kc(e, t) {
  return e == null ? null : String(e);
}
function vi(e, t, n, r, s, i) {
  var a = (
    /** @type {any} */
    e[Cs]
  );
  if (Y || a !== n || a === void 0) {
    var o = Yc(n, r, i);
    (!Y || o !== e.getAttribute("class")) && (o == null ? e.removeAttribute("class") : e.className = o), e[Cs] = n;
  } else if (i && s !== i)
    for (var l in i) {
      var c = !!i[l];
      (s == null || c !== !!s[l]) && e.classList.toggle(l, c);
    }
  return i;
}
function $o(e, t, n, r) {
  var s = (
    /** @type {any} */
    e[Ss]
  );
  if (Y || s !== t) {
    var i = Kc(t);
    (!Y || i !== e.getAttribute("style")) && (i == null ? e.removeAttribute("style") : e.style.cssText = i), e[Ss] = t;
  }
  return r;
}
function Mo(e, t, n = !1) {
  if (e.multiple) {
    if (t == null)
      return;
    if (!ni(t))
      return oc();
    for (var r of e.options)
      r.selected = t.includes(qi(r));
    return;
  }
  for (r of e.options) {
    var s = qi(r);
    if (Nc(s, t)) {
      r.selected = !0;
      return;
    }
  }
  (!n || t !== void 0) && (e.selectedIndex = -1);
}
function Jc(e) {
  var t = new MutationObserver(() => {
    Mo(e, e.__value);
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
  }), di(() => {
    t.disconnect();
  });
}
function qi(e) {
  return "__value" in e ? e.__value : e.value;
}
const Zc = Symbol("is custom element"), Qc = Symbol("is html"), eu = La ? "link" : "LINK", tu = La ? "progress" : "PROGRESS";
function yt(e) {
  if (Y) {
    var t = !1, n = () => {
      if (!t) {
        if (t = !0, e.hasAttribute("value")) {
          var r = e.value;
          oe(e, "value", null), e.value = r;
        }
        if (e.hasAttribute("checked")) {
          var s = e.checked;
          oe(e, "checked", null), e.checked = s;
        }
      }
    };
    e[Ia] = n, It(n), Ac();
  }
}
function Pt(e, t) {
  var n = xi(e);
  n.value === (n.value = // treat null and undefined the same for the initial value
  t ?? void 0) || // @ts-expect-error
  // `progress` elements always need their value set when it's `0`
  e.value === t && (t !== 0 || e.nodeName !== tu) || (e.value = t ?? "");
}
function Oo(e, t) {
  var n = xi(e);
  n.checked !== (n.checked = // treat null and undefined the same for the initial value
  t ?? void 0) && (e.checked = t);
}
function nu(e, t) {
  t ? e.hasAttribute("selected") || e.setAttribute("selected", "") : e.removeAttribute("selected");
}
function oe(e, t, n, r) {
  var s = xi(e);
  Y && (s[t] = e.getAttribute(t), t === "src" || t === "srcset" || t === "href" && e.nodeName === eu) || s[t] !== (s[t] = n) && (t === "loading" && (e[Xl] = n), n == null ? e.removeAttribute(t) : typeof n != "string" && Io(e).includes(t) ? e[t] = n : e.setAttribute(t, n));
}
function de(e, t, n) {
  var r = V, s = q;
  let i = Y;
  Y && lt(!1), Be(null), et(null);
  try {
    // `style` should use `set_attribute` rather than the setter
    t !== "style" && // Don't compute setters for custom elements while they aren't registered yet,
    // because during their upgrade/instantiation they might add more setters.
    // Instead, fall back to a simple "an object, then set as property" heuristic.
    (Bs.has(e.getAttribute("is") || e.nodeName) || // customElements may not be available in browser extension contexts
    !customElements || customElements.get(e.getAttribute("is") || e.nodeName.toLowerCase()) ? Io(e).includes(t) : n && typeof n == "object") ? e[t] = n : oe(e, t, n == null ? n : String(n));
  } finally {
    Be(r), et(s), i && lt(!0);
  }
}
function xi(e) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    e[Ar] ?? (e[Ar] = {
      [Zc]: e.nodeName.includes("-"),
      [Qc]: e.namespaceURI === Fl
    })
  );
}
var Bs = /* @__PURE__ */ new Map();
function Io(e) {
  var t = e.getAttribute("is") || e.nodeName, n = Bs.get(t);
  if (n) return n;
  Bs.set(t, n = []);
  for (var r, s = e, i = Element.prototype; i !== s; ) {
    r = jl(s);
    for (var a in r)
      r[a].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      a !== "innerHTML" && a !== "textContent" && a !== "innerText" && n.push(a);
    s = Aa(s);
  }
  return n;
}
function bs(e, t) {
  return e === t || (e == null ? void 0 : e[cn]) === t;
}
function yi(e = {}, t, n, r) {
  var s = (
    /** @type {ComponentContext} */
    Oe.r
  ), i = (
    /** @type {Effect} */
    q
  );
  return fo(() => {
    var a, o;
    return fi(() => {
      a = o, o = [], gi(() => {
        bs(n(...o), e) || (t(e, ...o), a && bs(n(...a), e) && t(null, ...a));
      });
    }), () => {
      let l = i;
      for (; l !== s && l.parent !== null && l.parent.f & Ts; )
        l = l.parent;
      const c = () => {
        o && bs(n(...o), e) && t(null, ...o);
      }, u = l.teardown;
      l.teardown = () => {
        c(), u == null || u();
      };
    };
  }), e;
}
function R(e, t, n, r) {
  var x;
  var s = !0, i = (n & Ll) !== 0, a = (n & Rl) !== 0, o = (
    /** @type {V} */
    r
  ), l = !0, c = (
    /** @type {Derived<V> | undefined} */
    void 0
  ), u = () => a && s ? (c ?? (c = /* @__PURE__ */ ir(
    /** @type {() => V} */
    r
  )), F(c)) : (l && (l = !1, o = a ? gi(
    /** @type {() => V} */
    r
  ) : (
    /** @type {V} */
    r
  )), o);
  let d;
  if (i) {
    var f = cn in e || Oa in e;
    d = ((x = ln(e, t)) == null ? void 0 : x.set) ?? (f && t in e ? (_) => e[t] = _ : void 0);
  }
  var y, p = !1;
  i ? [y, p] = pc(() => (
    /** @type {V} */
    e[t]
  )) : y = /** @type {V} */
  e[t], y === void 0 && r !== void 0 && (y = u(), d && (tc(), d(y)));
  var v;
  if (v = () => {
    var _ = (
      /** @type {V} */
      e[t]
    );
    return _ === void 0 ? u() : (l = !0, _);
  }, (n & Il) === 0)
    return v;
  if (d) {
    var m = e.$$legacy;
    return (
      /** @type {() => V} */
      (function(_, E) {
        return arguments.length > 0 ? ((!E || m || p) && d(E ? v() : _), _) : v();
      })
    );
  }
  var w = !1, h = ((n & Ol) !== 0 ? ir : Xa)(() => (w = !1, v()));
  i && F(h);
  var b = (
    /** @type {Effect} */
    q
  );
  return (
    /** @type {() => V} */
    (function(_, E) {
      if (arguments.length > 0) {
        const C = E ? F(h) : i ? Mt(_) : _;
        return Ue(h, C), w = !0, o !== void 0 && (o = C), _;
      }
      return Rt && w || (b.f & qe) !== 0 ? h.v : F(h);
    })
  );
}
function ru(e) {
  return new su(e);
}
var At, Je;
class su {
  /**
   * @param {ComponentConstructorOptions & {
   *  component: any;
   * }} options
   */
  constructor(t) {
    /** @type {any} */
    P(this, At);
    /** @type {Record<string, any>} */
    P(this, Je);
    var i;
    var n = /* @__PURE__ */ new Map(), r = (a, o) => {
      var l = /* @__PURE__ */ no(o, !1, !1);
      return n.set(a, l), l;
    };
    const s = new Proxy(
      { ...t.props || {}, $$events: {} },
      {
        get(a, o) {
          return F(n.get(o) ?? r(o, Reflect.get(a, o)));
        },
        has(a, o) {
          return o === Oa ? !0 : (F(n.get(o) ?? r(o, Reflect.get(a, o))), Reflect.has(a, o));
        },
        set(a, o, l) {
          return Ue(n.get(o) ?? r(o, l), l), Reflect.set(a, o, l);
        }
      }
    );
    O(this, Je, (t.hydrate ? Uc : bi)(t.component, {
      target: t.target,
      anchor: t.anchor,
      props: s,
      context: t.context,
      intro: t.intro ?? !1,
      recover: t.recover,
      transformError: t.transformError
    })), (!((i = t == null ? void 0 : t.props) != null && i.$$host) || t.sync === !1) && L(), O(this, At, s.$$events);
    for (const a of Object.keys(g(this, Je)))
      a === "$set" || a === "$destroy" || a === "$on" || qr(this, a, {
        get() {
          return g(this, Je)[a];
        },
        /** @param {any} value */
        set(o) {
          g(this, Je)[a] = o;
        },
        enumerable: !0
      });
    g(this, Je).$set = /** @param {Record<string, any>} next */
    (a) => {
      Object.assign(s, a);
    }, g(this, Je).$destroy = () => {
      Co(g(this, Je));
    };
  }
  /** @param {Record<string, any>} props */
  $set(t) {
    g(this, Je).$set(t);
  }
  /**
   * @param {string} event
   * @param {(...args: any[]) => any} callback
   * @returns {any}
   */
  $on(t, n) {
    g(this, At)[t] = g(this, At)[t] || [];
    const r = (...s) => n.call(this, ...s);
    return g(this, At)[t].push(r), () => {
      g(this, At)[t] = g(this, At)[t].filter(
        /** @param {any} fn */
        (s) => s !== r
      );
    };
  }
  $destroy() {
    g(this, Je).$destroy();
  }
}
At = new WeakMap(), Je = new WeakMap();
let Lo;
typeof HTMLElement == "function" && (Lo = class extends HTMLElement {
  /**
   * @param {*} $$componentCtor
   * @param {*} $$slots
   * @param {ShadowRootInit | undefined} shadow_root_init
   */
  constructor(t, n, r) {
    super();
    /** The Svelte component constructor */
    Q(this, "$$ctor");
    /** Slots */
    Q(this, "$$s");
    /** @type {any} The Svelte component instance */
    Q(this, "$$c");
    /** Whether or not the custom element is connected */
    Q(this, "$$cn", !1);
    /** @type {Record<string, any>} Component props data */
    Q(this, "$$d", {});
    /** `true` if currently in the process of reflecting component props back to attributes */
    Q(this, "$$r", !1);
    /** @type {Record<string, CustomElementPropDefinition>} Props definition (name, reflected, type etc) */
    Q(this, "$$p_d", {});
    /** @type {Record<string, EventListenerOrEventListenerObject[]>} Event listeners */
    Q(this, "$$l", {});
    /** @type {Map<EventListenerOrEventListenerObject, Function>} Event listener unsubscribe functions */
    Q(this, "$$l_u", /* @__PURE__ */ new Map());
    /** @type {any} The managed render effect for reflecting attributes */
    Q(this, "$$me");
    /** @type {ShadowRoot | null} The ShadowRoot of the custom element */
    Q(this, "$$shadowRoot", null);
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
          const a = li("slot");
          s !== "default" && (a.name = s), ee(i, a);
        };
      };
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const n = {}, r = iu(this);
      for (const s of this.$$s)
        s in r && (s === "default" && !this.$$d.children ? (this.$$d.children = t(s), n.default = !0) : n[s] = t(s));
      for (const s of this.attributes) {
        const i = this.$$g_p(s.name);
        i in this.$$d || (this.$$d[i] = Rr(i, s.value, this.$$p_d, "toProp"));
      }
      for (const s in this.$$p_d)
        !(s in this.$$d) && this[s] !== void 0 && (this.$$d[s] = this[s], delete this[s]);
      this.$$c = ru({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: n,
          $$host: this
        }
      }), this.$$me = Oc(() => {
        fi(() => {
          var s;
          this.$$r = !0;
          for (const i of Ur(this.$$c)) {
            if (!((s = this.$$p_d[i]) != null && s.reflect)) continue;
            this.$$d[i] = this.$$c[i];
            const a = Rr(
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
    this.$$r || (t = this.$$g_p(t), this.$$d[t] = Rr(t, r, this.$$p_d, "toProp"), (s = this.$$c) == null || s.$set({ [t]: this.$$d[t] }));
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
    return Ur(this.$$p_d).find(
      (n) => this.$$p_d[n].attribute === t || !this.$$p_d[n].attribute && n.toLowerCase() === t
    ) || t;
  }
});
function Rr(e, t, n, r) {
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
function iu(e) {
  const t = {};
  return e.childNodes.forEach((n) => {
    t[
      /** @type {Element} node */
      n.slot || "default"
    ] = !0;
  }), t;
}
function Ee(e, t, n, r, s, i) {
  let a = class extends Lo {
    constructor() {
      super(e, n, s), this.$$p_d = t;
    }
    static get observedAttributes() {
      return Ur(t).map(
        (o) => (t[o].attribute || o).toLowerCase()
      );
    }
  };
  return Ur(t).forEach((o) => {
    qr(a.prototype, o, {
      get() {
        return this.$$c && o in this.$$c ? this.$$c[o] : this.$$d[o];
      },
      set(l) {
        var d;
        l = Rr(o, l, t), this.$$d[o] = l;
        var c = this.$$c;
        if (c) {
          var u = (d = ln(c, o)) == null ? void 0 : d.get;
          u ? c[o] = l : c.$set({ [o]: l });
        }
      }
    });
  }), r.forEach((o) => {
    qr(a.prototype, o, {
      get() {
        var l;
        return (l = this.$$c) == null ? void 0 : l[o];
      }
    });
  }), e.element = /** @type {any} */
  a, a;
}
var au = /* @__PURE__ */ ne('<span class="lbl"> </span>'), ou = /* @__PURE__ */ ne('<label class="xi-slider svelte-1uvr863"><!> <input type="range" class="svelte-1uvr863"/> <span class="val svelte-1uvr863"> </span></label>');
const lu = {
  hash: "svelte-1uvr863",
  code: '.xi-slider.svelte-1uvr863 {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}input[type="range"].svelte-1uvr863 {accent-color:var(--xi-accent, #3b82f6);vertical-align:middle;}.val.svelte-1uvr863 {min-width:2.5em;text-align:right;font-variant-numeric:tabular-nums;}'
};
function cu(e, t) {
  ve(t, !0), ke(e, lu);
  let n = R(t, "value", 15, 0), r = R(t, "min", 7, 0), s = R(t, "max", 7, 100), i = R(t, "step", 7, 1), a = R(t, "label", 7, ""), o = R(t, "disabled", 7, !1);
  const l = t.$$host, c = (b) => l.dispatchEvent(new CustomEvent(b, { detail: { value: n() }, bubbles: !0, composed: !0 }));
  function u(b) {
    n(Number(b.target.value)), c("input");
  }
  function d(b) {
    n(Number(b.target.value)), c("change");
  }
  var f = {
    get value() {
      return n();
    },
    set value(b = 0) {
      n(b), L();
    },
    get min() {
      return r();
    },
    set min(b = 0) {
      r(b), L();
    },
    get max() {
      return s();
    },
    set max(b = 100) {
      s(b), L();
    },
    get step() {
      return i();
    },
    set step(b = 1) {
      i(b), L();
    },
    get label() {
      return a();
    },
    set label(b = "") {
      a(b), L();
    },
    get disabled() {
      return o();
    },
    set disabled(b = !1) {
      o(b), L();
    }
  }, y = ou(), p = W(y);
  {
    var v = (b) => {
      var x = au(), _ = W(x, !0);
      j(x), Z(() => fe(_, a())), ee(b, x);
    };
    _t(p, (b) => {
      a() && b(v);
    });
  }
  var m = J(p, 2);
  yt(m);
  var w = J(m, 2), h = W(w, !0);
  return j(w), j(y), Z(() => {
    oe(m, "min", r()), oe(m, "max", s()), oe(m, "step", i()), Pt(m, n()), m.disabled = o(), fe(h, n());
  }), K("input", m, u), K("change", m, d), ee(e, y), xe(f);
}
Xe(["input", "change"]);
customElements.define("xi-slider", Ee(
  cu,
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
let Ce = null, $e = null;
const uu = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "±", "0", "."];
function du(e) {
  if (Ce && Ce.ownerDocument === e) return Ce;
  Ce = e.createElement("div"), Ce.className = "xi-numpad", Ce.setAttribute("role", "dialog"), Ce.setAttribute("aria-label", "numeric keypad"), Ce.style.cssText = [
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
    const f = e.createElement("button");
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
  for (const c of uu) s.appendChild(i(c, "xi-numpad-key", () => Vi(c, r)));
  const a = e.createElement("div");
  a.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:0.4rem;margin-top:0.4rem", a.appendChild(i("⌫", "xi-numpad-back", () => Vi("back", r)));
  const o = i("Cancel", "xi-numpad-cancel", () => Zr()), l = i("OK", "xi-numpad-ok", () => fu());
  return l.style.background = "var(--xi-accent,#3b82f6)", l.style.color = "#fff", a.appendChild(o), a.appendChild(l), t.append(n, r, s, a), Ce.appendChild(t), Ce.addEventListener("click", (c) => {
    c.target === Ce && Zr();
  }), e.body.appendChild(Ce), Ce._parts = { cap: n, disp: r }, Ce;
}
function Vi(e, t) {
  $e && (e === "back" ? $e.buf = $e.buf.slice(0, -1) : e === "±" ? $e.buf = $e.buf.startsWith("-") ? $e.buf.slice(1) : "-" + $e.buf : e === "." && $e.buf.includes(".") || ($e.buf += e), t.textContent = $e.buf || "0");
}
function Zr() {
  Ce && (Ce.style.display = "none"), $e = null;
}
function fu() {
  if (!$e) return;
  const { buf: e, min: t, max: n, onCommit: r } = $e;
  let s = Number(e);
  if (e === "" || e === "-" || Number.isNaN(s)) return Zr();
  t != null && s < t && (s = t), n != null && s > n && (s = n), Zr(), r == null || r(s);
}
function Ro(e = {}) {
  const t = e.document || globalThis.document;
  if (!t || !t.body) return !1;
  const n = du(t);
  return $e = {
    buf: e.value == null || e.value === "" ? "" : String(e.value),
    min: e.min,
    max: e.max,
    onCommit: e.onCommit
  }, n._parts.cap.textContent = e.label || "", n._parts.disp.textContent = $e.buf || "0", n.style.display = "flex", !0;
}
var hu = /* @__PURE__ */ ne('<span class="lbl"> </span>'), pu = /* @__PURE__ */ ne('<label class="xi-number svelte-rftut7"><!> <input type="number" class="svelte-rftut7"/></label>');
const mu = {
  hash: "svelte-rftut7",
  code: ".xi-number.svelte-rftut7 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}input.svelte-rftut7 {width:6em;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);accent-color:var(--xi-accent, #3b82f6);}input.svelte-rftut7:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function gu(e, t) {
  ve(t, !0), ke(e, mu);
  let n = R(t, "value", 15, 0), r = R(t, "min", 7), s = R(t, "max", 7), i = R(t, "step", 7, 1), a = R(t, "label", 7, ""), o = R(t, "disabled", 7, !1), l = R(t, "numpad", 7, !1);
  const c = t.$$host, u = (x) => c.dispatchEvent(new CustomEvent(x, { detail: { value: n() }, bubbles: !0, composed: !0 })), d = (x) => x.target.value === "" ? null : Number(x.target.value);
  function f(x) {
    n(d(x)), u("input");
  }
  function y(x) {
    n(d(x)), u("change");
  }
  function p() {
    o() || l() === !1 || l() === void 0 || Ro({
      value: n(),
      min: r(),
      max: s(),
      label: a(),
      onCommit: (x) => {
        n(x), u("change");
      }
    });
  }
  var v = {
    get value() {
      return n();
    },
    set value(x = 0) {
      n(x), L();
    },
    get min() {
      return r();
    },
    set min(x) {
      r(x), L();
    },
    get max() {
      return s();
    },
    set max(x) {
      s(x), L();
    },
    get step() {
      return i();
    },
    set step(x = 1) {
      i(x), L();
    },
    get label() {
      return a();
    },
    set label(x = "") {
      a(x), L();
    },
    get disabled() {
      return o();
    },
    set disabled(x = !1) {
      o(x), L();
    },
    get numpad() {
      return l();
    },
    set numpad(x = !1) {
      l(x), L();
    }
  }, m = pu(), w = W(m);
  {
    var h = (x) => {
      var _ = hu(), E = W(_, !0);
      j(_), Z(() => fe(E, a())), ee(x, _);
    };
    _t(w, (x) => {
      a() && x(h);
    });
  }
  var b = J(w, 2);
  return yt(b), j(m), Z(() => {
    oe(b, "min", r()), oe(b, "max", s()), oe(b, "step", i()), Pt(b, n()), b.disabled = o();
  }), K("input", b, f), K("change", b, y), us("focus", b, p), ee(e, m), xe(v);
}
Xe(["input", "change"]);
customElements.define("xi-number", Ee(
  gu,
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
var bu = /* @__PURE__ */ ne('<span class="lbl"> </span>'), vu = /* @__PURE__ */ ne('<div class="xi-stepper svelte-1lb9b19"><!> <div class="grp svelte-1lb9b19"><button type="button" class="pm svelte-1lb9b19" aria-label="decrement">−</button> <input type="number" class="svelte-1lb9b19"/> <button type="button" class="pm svelte-1lb9b19" aria-label="increment">+</button></div></div>');
const xu = {
  hash: "svelte-1lb9b19",
  code: `.xi-stepper.svelte-1lb9b19 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.grp.svelte-1lb9b19 {display:inline-flex;align-items:stretch;}.pm.svelte-1lb9b19 {\r
    /* big hit targets: kiosk/touch first */min-width:2.2rem;min-height:2.2rem;font-size:1.1rem;line-height:1;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);cursor:pointer;}.pm.svelte-1lb9b19:first-child {border-radius:var(--xi-radius, 3px) 0 0 var(--xi-radius, 3px);}.pm.svelte-1lb9b19:last-child  {border-radius:0 var(--xi-radius, 3px) var(--xi-radius, 3px) 0;}.pm.svelte-1lb9b19:disabled {opacity:0.5;cursor:default;}input.svelte-1lb9b19 {width:4.5em;text-align:center;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-left:0;border-right:0;accent-color:var(--xi-accent, #3b82f6);-moz-appearance:textfield;}input.svelte-1lb9b19::-webkit-outer-spin-button, input.svelte-1lb9b19::-webkit-inner-spin-button {-webkit-appearance:none;margin:0;   /* our own +/- replace the native spinners */}input.svelte-1lb9b19:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}`
};
function yu(e, t) {
  ve(t, !0), ke(e, xu);
  let n = R(t, "value", 15, 0), r = R(t, "min", 7), s = R(t, "max", 7), i = R(t, "step", 7, 1), a = R(t, "label", 7, ""), o = R(t, "disabled", 7, !1), l = R(t, "numpad", 7, !0);
  const c = t.$$host, u = () => c.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 })), d = (k) => (r() != null && k < r() && (k = r()), s() != null && k > s() && (k = s()), k), f = (k) => {
    const S = Number(i()) || 1, T = r() != null ? Number(r()) : 0;
    return d(T + Math.round((k - T) / S) * S);
  };
  function y(k) {
    o() || (n(f(Number(n() || 0) + k * (Number(i()) || 1))), u());
  }
  function p(k) {
    const S = k.target.value === "" ? null : Number(k.target.value);
    n(S == null ? S : f(S)), u();
  }
  function v() {
    o() || !l() || Ro({
      value: n(),
      min: r(),
      max: s(),
      label: a(),
      onCommit: (k) => {
        n(f(Number(k))), u();
      }
    });
  }
  var m = {
    get value() {
      return n();
    },
    set value(k = 0) {
      n(k), L();
    },
    get min() {
      return r();
    },
    set min(k) {
      r(k), L();
    },
    get max() {
      return s();
    },
    set max(k) {
      s(k), L();
    },
    get step() {
      return i();
    },
    set step(k = 1) {
      i(k), L();
    },
    get label() {
      return a();
    },
    set label(k = "") {
      a(k), L();
    },
    get disabled() {
      return o();
    },
    set disabled(k = !1) {
      o(k), L();
    },
    get numpad() {
      return l();
    },
    set numpad(k = !0) {
      l(k), L();
    }
  }, w = vu(), h = W(w);
  {
    var b = (k) => {
      var S = bu(), T = W(S, !0);
      j(S), Z(() => fe(T, a())), ee(k, S);
    };
    _t(h, (k) => {
      a() && k(b);
    });
  }
  var x = J(h, 2), _ = W(x), E = J(_, 2);
  yt(E);
  var C = J(E, 2);
  return j(x), j(w), Z(() => {
    _.disabled = o(), oe(E, "min", r()), oe(E, "max", s()), oe(E, "step", i()), Pt(E, n()), E.disabled = o(), C.disabled = o();
  }), K("click", _, () => y(-1)), K("change", E, p), us("focus", E, v), K("click", C, () => y(1)), ee(e, w), xe(m);
}
Xe(["click", "change"]);
customElements.define("xi-stepper", Ee(
  yu,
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
var wu = /* @__PURE__ */ ne('<div class="head svelte-13cert5"><span class="lbl"> </span><span class="val svelte-13cert5"> </span></div>'), _u = /* @__PURE__ */ ne('<div><!> <div class="track svelte-13cert5"><div class="fill svelte-13cert5"></div> <input class="h lo svelte-13cert5" type="range"/> <input class="h hi svelte-13cert5" type="range"/></div></div>');
const ku = {
  hash: "svelte-13cert5",
  code: `.xi-range.svelte-13cert5 {display:block;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-13cert5 {display:flex;justify-content:space-between;margin-bottom:0.3rem;}.val.svelte-13cert5 {color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}.track.svelte-13cert5 {position:relative;height:1.6rem;}.track.svelte-13cert5::before {content:"";position:absolute;left:0;right:0;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-border, #ccc);}.fill.svelte-13cert5 {position:absolute;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-accent, #3b82f6);}\r
  /* Two natives stacked on one track; only the thumbs take pointer events, so\r
     each handle stays independently draggable. */.h.svelte-13cert5 {position:absolute;left:0;right:0;top:0;width:100%;margin:0;height:1.6rem;background:none;pointer-events:none;-webkit-appearance:none;appearance:none;}.h.svelte-13cert5::-webkit-slider-thumb {-webkit-appearance:none;pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;background:var(--xi-accent, #3b82f6);border:2px solid var(--xi-bg, #fff);cursor:pointer;}.h.svelte-13cert5::-moz-range-thumb {pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;border:2px solid var(--xi-bg, #fff);background:var(--xi-accent, #3b82f6);cursor:pointer;}.disabled.svelte-13cert5 {opacity:0.5;}`
};
function Eu(e, t) {
  ve(t, !0), ke(e, ku);
  let n = R(t, "low", 15, 0), r = R(t, "high", 15, 100), s = R(t, "min", 7, 0), i = R(t, "max", 7, 100), a = R(t, "step", 7, 1), o = R(t, "label", 7, ""), l = R(t, "disabled", 7, !1);
  const c = t.$$host, u = () => c.dispatchEvent(new CustomEvent("change", {
    detail: {
      low: n(),
      high: r(),
      value: { low: n(), high: r() }
    },
    bubbles: !0,
    composed: !0
  })), d = (k) => Math.min(Math.max(Number(k), Number(s())), Number(i()));
  function f(k) {
    n(Math.min(d(k.target.value), Number(r()))), u();
  }
  function y(k) {
    r(Math.max(d(k.target.value), Number(n()))), u();
  }
  const p = (k) => {
    const S = Number(i()) - Number(s());
    return S > 0 ? (Number(k) - Number(s())) / S * 100 : 0;
  };
  var v = {
    get low() {
      return n();
    },
    set low(k = 0) {
      n(k), L();
    },
    get high() {
      return r();
    },
    set high(k = 100) {
      r(k), L();
    },
    get min() {
      return s();
    },
    set min(k = 0) {
      s(k), L();
    },
    get max() {
      return i();
    },
    set max(k = 100) {
      i(k), L();
    },
    get step() {
      return a();
    },
    set step(k = 1) {
      a(k), L();
    },
    get label() {
      return o();
    },
    set label(k = "") {
      o(k), L();
    },
    get disabled() {
      return l();
    },
    set disabled(k = !1) {
      l(k), L();
    }
  }, m = _u();
  let w;
  var h = W(m);
  {
    var b = (k) => {
      var S = wu(), T = W(S), N = W(T, !0);
      j(T);
      var $ = J(T), M = W($);
      j($), j(S), Z(() => {
        fe(N, o()), fe(M, `${n() ?? ""} – ${r() ?? ""}`);
      }), ee(k, S);
    };
    _t(h, (k) => {
      o() && k(b);
    });
  }
  var x = J(h, 2), _ = W(x), E = J(_, 2);
  yt(E);
  var C = J(E, 2);
  return yt(C), j(x), j(m), Z(
    (k, S) => {
      w = vi(m, 1, "xi-range svelte-13cert5", null, w, { disabled: l() }), $o(_, `left:${k ?? ""}%; right:${S ?? ""}%`), oe(E, "min", s()), oe(E, "max", i()), oe(E, "step", a()), Pt(E, n()), E.disabled = l(), oe(E, "aria-label", `${o() ?? ""} low`), oe(C, "min", s()), oe(C, "max", i()), oe(C, "step", a()), Pt(C, r()), C.disabled = l(), oe(C, "aria-label", `${o() ?? ""} high`);
    },
    [() => p(n()), () => 100 - p(r())]
  ), K("input", E, f), K("input", C, y), ee(e, m), xe(v);
}
Xe(["input"]);
customElements.define("xi-range", Ee(
  Eu,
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
var Tu = /* @__PURE__ */ ne('<span class="lbl"> </span>'), Cu = /* @__PURE__ */ ne('<label class="xi-toggle svelte-134vqqw"><input type="checkbox" class="svelte-134vqqw"/> <!></label>');
const Su = {
  hash: "svelte-134vqqw",
  code: ".xi-toggle.svelte-134vqqw {display:inline-flex;align-items:center;gap:0.4rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);cursor:pointer;}input.svelte-134vqqw {accent-color:var(--xi-accent, #3b82f6);}"
};
function Nu(e, t) {
  ve(t, !0), ke(e, Su);
  let n = R(t, "value", 15, !1), r = R(t, "label", 7, ""), s = R(t, "disabled", 7, !1);
  const i = t.$$host;
  function a(f) {
    n(f.target.checked), i.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var o = {
    get value() {
      return n();
    },
    set value(f = !1) {
      n(f), L();
    },
    get label() {
      return r();
    },
    set label(f = "") {
      r(f), L();
    },
    get disabled() {
      return s();
    },
    set disabled(f = !1) {
      s(f), L();
    }
  }, l = Cu(), c = W(l);
  yt(c);
  var u = J(c, 2);
  {
    var d = (f) => {
      var y = Tu(), p = W(y, !0);
      j(y), Z(() => fe(p, r())), ee(f, y);
    };
    _t(u, (f) => {
      r() && f(d);
    });
  }
  return j(l), Z(() => {
    Oo(c, n()), c.disabled = s();
  }), K("change", c, a), ee(e, l), xe(o);
}
Xe(["change"]);
customElements.define("xi-toggle", Ee(
  Nu,
  {
    value: { reflect: !0, type: "Boolean" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
function Po(e) {
  let t = e;
  if (typeof e == "string")
    try {
      t = JSON.parse(e);
    } catch {
      t = [];
    }
  return Array.isArray(t) ? t.map((n) => n && typeof n == "object" ? { value: n.value, label: n.label ?? String(n.value) } : { value: n, label: String(n) }) : [];
}
var Au = /* @__PURE__ */ ne('<span class="lbl"> </span>'), $u = /* @__PURE__ */ ne('<label class="opt svelte-9xsguj"><input type="radio" class="svelte-9xsguj"/> <span> </span></label>'), Mu = /* @__PURE__ */ ne('<div class="xi-radio svelte-9xsguj" role="radiogroup"><!> <!></div>');
const Ou = {
  hash: "svelte-9xsguj",
  code: ".xi-radio.svelte-9xsguj {display:inline-flex;align-items:center;gap:0.75rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}.opt.svelte-9xsguj {display:inline-flex;align-items:center;gap:0.25rem;cursor:pointer;}input.svelte-9xsguj {accent-color:var(--xi-accent, #3b82f6);}"
};
function Iu(e, t) {
  ve(t, !0), ke(e, Ou);
  let n = R(t, "value", 15, ""), r = R(t, "options", 23, () => []), s = R(t, "label", 7, ""), i = R(t, "disabled", 7, !1), a = R(t, "name", 7, "xi-radio");
  const o = t.$$host, l = /* @__PURE__ */ Yt(() => Po(r()));
  function c(v) {
    n(v), o.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var u = {
    get value() {
      return n();
    },
    set value(v = "") {
      n(v), L();
    },
    get options() {
      return r();
    },
    set options(v = []) {
      r(v), L();
    },
    get label() {
      return s();
    },
    set label(v = "") {
      s(v), L();
    },
    get disabled() {
      return i();
    },
    set disabled(v = !1) {
      i(v), L();
    },
    get name() {
      return a();
    },
    set name(v = "xi-radio") {
      a(v), L();
    }
  }, d = Mu(), f = W(d);
  {
    var y = (v) => {
      var m = Au(), w = W(m, !0);
      j(m), Z(() => fe(w, s())), ee(v, m);
    };
    _t(f, (v) => {
      s() && v(y);
    });
  }
  var p = J(f, 2);
  return No(p, 17, () => F(l), So, (v, m) => {
    var w = $u(), h = W(w);
    yt(h);
    var b = J(h, 2), x = W(b, !0);
    j(b), j(w), Z(() => {
      oe(h, "name", a()), Pt(h, F(m).value), Oo(h, F(m).value === n()), h.disabled = i(), fe(x, F(m).label);
    }), K("change", h, () => c(F(m).value)), ee(v, w);
  }), j(d), ee(e, d), xe(u);
}
Xe(["change"]);
customElements.define("xi-radio", Ee(
  Iu,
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
var Lu = /* @__PURE__ */ ne('<span class="lbl"> </span>'), Ru = /* @__PURE__ */ ne("<option> </option>"), Pu = /* @__PURE__ */ ne('<label class="xi-dropdown svelte-11hi6qb"><!> <select class="svelte-11hi6qb"></select></label>');
const Du = {
  hash: "svelte-11hi6qb",
  code: ".xi-dropdown.svelte-11hi6qb {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}select.svelte-11hi6qb {padding:0.15rem 0.3rem;}"
};
function Fu(e, t) {
  ve(t, !0), ke(e, Du);
  let n = R(t, "value", 15, ""), r = R(t, "options", 23, () => []), s = R(t, "label", 7, ""), i = R(t, "disabled", 7, !1);
  const a = t.$$host, o = /* @__PURE__ */ Yt(() => Po(r()));
  function l(v) {
    n(v.target.value), a.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var c = {
    get value() {
      return n();
    },
    set value(v = "") {
      n(v), L();
    },
    get options() {
      return r();
    },
    set options(v = []) {
      r(v), L();
    },
    get label() {
      return s();
    },
    set label(v = "") {
      s(v), L();
    },
    get disabled() {
      return i();
    },
    set disabled(v = !1) {
      i(v), L();
    }
  }, u = Pu(), d = W(u);
  {
    var f = (v) => {
      var m = Lu(), w = W(m, !0);
      j(m), Z(() => fe(w, s())), ee(v, m);
    };
    _t(d, (v) => {
      s() && v(f);
    });
  }
  var y = J(d, 2);
  No(y, 21, () => F(o), So, (v, m) => {
    var w = Ru(), h = W(w, !0);
    j(w);
    var b = {};
    Z(() => {
      nu(w, F(m).value === n()), fe(h, F(m).label), b !== (b = F(m).value) && (w.value = (w.__value = F(m).value) ?? "");
    }), ee(v, w);
  }), j(y);
  var p;
  return Jc(y), j(u), Z(() => {
    y.disabled = i(), p !== (p = n()) && (y.value = (y.__value = n()) ?? "", Mo(y, n()));
  }), K("change", y, l), ee(e, u), xe(c);
}
Xe(["change"]);
customElements.define("xi-dropdown", Ee(
  Fu,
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
var Bu = /* @__PURE__ */ ne('<input class="xi-text svelte-2ie6yp" type="text"/>');
const ju = {
  hash: "svelte-2ie6yp",
  code: ".xi-text.svelte-2ie6yp {box-sizing:border-box;width:100%;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.3em 0.5em;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.xi-text.svelte-2ie6yp:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function zu(e, t) {
  ve(t, !0), ke(e, ju);
  let n = R(t, "value", 15, ""), r = R(t, "placeholder", 7, ""), s = R(t, "disabled", 7, !1);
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
      n(d), L();
    },
    get placeholder() {
      return r();
    },
    set placeholder(d = "") {
      r(d), L();
    },
    get disabled() {
      return s();
    },
    set disabled(d = !1) {
      s(d), L();
    }
  }, u = Bu();
  return yt(u), Z(() => {
    Pt(u, n()), oe(u, "placeholder", r()), u.disabled = s();
  }), K("input", u, o), K("change", u, l), ee(e, u), xe(c);
}
Xe(["input", "change"]);
customElements.define("xi-text", Ee(zu, { value: { reflect: !0 }, placeholder: {}, disabled: {} }, [], [], { mode: "open" }));
var Wu = /* @__PURE__ */ ne('<span class="lbl"> </span>'), Hu = /* @__PURE__ */ ne('<label class="xi-file svelte-1k7rr2q"><!> <span class="wrap svelte-1k7rr2q"><input type="text" placeholder="path…" class="svelte-1k7rr2q"/> <button type="button" class="svelte-1k7rr2q">Browse…</button></span></label>');
const Uu = {
  hash: "svelte-1k7rr2q",
  code: ".xi-file.svelte-1k7rr2q {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-1k7rr2q {display:inline-flex;align-items:stretch;gap:0.3rem;min-width:0;}input.svelte-1k7rr2q {flex:1;min-width:0;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}input.svelte-1k7rr2q:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}button.svelte-1k7rr2q {min-height:2.2rem;padding:0 0.7rem;cursor:pointer;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}button.svelte-1k7rr2q:disabled {opacity:0.5;cursor:default;}"
};
function qu(e, t) {
  ve(t, !0), ke(e, Uu);
  let n = R(t, "value", 15, ""), r = R(t, "label", 7, ""), s = R(t, "disabled", 7, !1), i = R(t, "accept", 7, "");
  const a = t.$$host, o = (w, h) => a.dispatchEvent(new CustomEvent(w, { detail: h, bubbles: !0, composed: !0 }));
  function l(w) {
    n(w.target.value), o("change", { value: n() });
  }
  function c() {
    s() || o("browse", { value: n(), accept: i() });
  }
  var u = {
    get value() {
      return n();
    },
    set value(w = "") {
      n(w), L();
    },
    get label() {
      return r();
    },
    set label(w = "") {
      r(w), L();
    },
    get disabled() {
      return s();
    },
    set disabled(w = !1) {
      s(w), L();
    },
    get accept() {
      return i();
    },
    set accept(w = "") {
      i(w), L();
    }
  }, d = Hu(), f = W(d);
  {
    var y = (w) => {
      var h = Wu(), b = W(h, !0);
      j(h), Z(() => fe(b, r())), ee(w, h);
    };
    _t(f, (w) => {
      r() && w(y);
    });
  }
  var p = J(f, 2), v = W(p);
  yt(v);
  var m = J(v, 2);
  return j(p), j(d), Z(() => {
    Pt(v, n()), v.disabled = s(), m.disabled = s();
  }), K("change", v, l), K("click", m, c), ee(e, d), xe(u);
}
Xe(["change", "click"]);
customElements.define("xi-file", Ee(
  qu,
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
var Vu = /* @__PURE__ */ ne('<span class="lbl"> </span>'), Xu = /* @__PURE__ */ ne('<label class="xi-color svelte-1e63hlr"><!> <span class="wrap svelte-1e63hlr"><input type="color" class="svelte-1e63hlr"/> <code class="hex svelte-1e63hlr"> </code></span></label>');
const Gu = {
  hash: "svelte-1e63hlr",
  code: `.xi-color.svelte-1e63hlr {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-1e63hlr {display:inline-flex;align-items:center;gap:0.4rem;}input[type="color"].svelte-1e63hlr {\r
    /* a big square swatch — touch-friendly, and reads as a colour, not a field */width:2.2rem;height:2.2rem;padding:0;cursor:pointer;background:none;border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.hex.svelte-1e63hlr {font-variant-numeric:tabular-nums;opacity:0.8;}`
};
function Yu(e, t) {
  ve(t, !0), ke(e, Gu);
  let n = R(t, "value", 15, "#000000"), r = R(t, "label", 7, ""), s = R(t, "disabled", 7, !1);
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
      n(w), L();
    },
    get label() {
      return r();
    },
    set label(w = "") {
      r(w), L();
    },
    get disabled() {
      return s();
    },
    set disabled(w = !1) {
      s(w), L();
    }
  }, u = Xu(), d = W(u);
  {
    var f = (w) => {
      var h = Vu(), b = W(h, !0);
      j(h), Z(() => fe(b, r())), ee(w, h);
    };
    _t(d, (w) => {
      r() && w(f);
    });
  }
  var y = J(d, 2), p = W(y);
  yt(p);
  var v = J(p, 2), m = W(v, !0);
  return j(v), j(y), j(u), Z(() => {
    Pt(p, n()), p.disabled = s(), fe(m, n());
  }), K("input", p, o), K("change", p, l), ee(e, u), xe(c);
}
Xe(["input", "change"]);
customElements.define("xi-color", Ee(
  Yu,
  {
    value: { reflect: !0, type: "String" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
function Do() {
  return { scale: 1, panX: 0, panY: 0, imgW: 0, imgH: 0, viewW: 0, viewH: 0 };
}
function wi(e, t, n) {
  return { x: (t - e.panX) / e.scale, y: (n - e.panY) / e.scale };
}
function Ku(e, t, n) {
  return { x: e.panX + t * e.scale, y: e.panY + n * e.scale };
}
const Ju = 0.05, Zu = 64, Qu = (e) => Math.max(Ju, Math.min(Zu, e));
function js(e) {
  return !e.imgW || !e.imgH || !e.viewW || !e.viewH || (e.scale = Math.min(e.viewW / e.imgW, e.viewH / e.imgH) * 0.95, e.panX = (e.viewW - e.imgW * e.scale) / 2, e.panY = (e.viewH - e.imgH * e.scale) / 2), e;
}
function ed(e) {
  return e.scale = 1, e.panX = (e.viewW - e.imgW) / 2, e.panY = (e.viewH - e.imgH) / 2, e;
}
function Fo(e, t, n, r) {
  const { x: s, y: i } = wi(e, t, n);
  return e.scale = Qu(e.scale * r), e.panX = t - s * e.scale, e.panY = n - i * e.scale, e;
}
function td(e, t, n) {
  return e.panX += t, e.panY += n, e;
}
var nd = /* @__PURE__ */ ne('<canvas class="svelte-189yyp4"></canvas>');
const rd = {
  hash: "svelte-189yyp4",
  code: ":host {display:block;width:100%;height:100%;}canvas.svelte-189yyp4 {width:100%;height:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:grab;touch-action:none;image-rendering:pixelated;}canvas.svelte-189yyp4:active {cursor:grabbing;}"
};
function sd(e, t) {
  ve(t, !0), ke(e, rd);
  const n = t.$$host;
  let r;
  const s = Do();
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
  function c(_, E) {
    n.dispatchEvent(new CustomEvent(_, { detail: E, bubbles: !0, composed: !0 }));
  }
  function u(_) {
    return !!_ && typeof _ != "string" && !("dataUrl" in _) && (typeof HTMLImageElement < "u" && _ instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && _ instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && _ instanceof OffscreenCanvas || typeof ImageBitmap < "u" && _ instanceof ImageBitmap);
  }
  function d(_) {
    if (u(_)) {
      f(_);
      return;
    }
    const E = new Image();
    E.onload = () => f(E), E.src = typeof _ == "string" ? _ : _.dataUrl;
  }
  function f(_) {
    const E = !s.imgW;
    i = _, s.imgW = _.naturalWidth || _.width, s.imgH = _.naturalHeight || _.height, a = document.createElement("canvas"), a.width = s.imgW, a.height = s.imgH, a.getContext("2d").drawImage(_, 0, 0), E && js(s), o();
  }
  function y(_) {
    if (!i) return;
    _.preventDefault();
    const E = r.getBoundingClientRect();
    Fo(s, _.clientX - E.left, _.clientY - E.top, _.deltaY < 0 ? 1.15 : 1 / 1.15), o(), c("viewchange", { scale: s.scale });
  }
  let p = null, v = !1;
  function m(_) {
    var E;
    i && (p = { x: _.clientX, y: _.clientY }, v = !1, (E = r.setPointerCapture) == null || E.call(r, _.pointerId));
  }
  function w(_) {
    if (!p) return;
    const E = _.clientX - p.x, C = _.clientY - p.y;
    (E || C) && (v = !0), td(s, E, C), p = { x: _.clientX, y: _.clientY }, o();
  }
  function h(_) {
    p && !v && b(_), p = null;
  }
  function b(_) {
    if (!i || !a) return;
    const E = r.getBoundingClientRect(), C = wi(s, _.clientX - E.left, _.clientY - E.top), k = Math.floor(C.x), S = Math.floor(C.y);
    let T = null;
    if (k >= 0 && S >= 0 && k < s.imgW && S < s.imgH) {
      const N = a.getContext("2d").getImageData(k, S, 1, 1).data;
      T = [N[0], N[1], N[2]];
    }
    c("pixelpick", { x: k, y: S, rgb: T });
  }
  cs(() => {
    n.setFrame = d, n.fit = () => {
      js(s), o(), c("viewchange", { scale: s.scale });
    }, n.oneToOne = () => {
      ed(s), o(), c("viewchange", { scale: s.scale });
    }, l();
    const _ = new ResizeObserver(l);
    return _.observe(r), () => _.disconnect();
  });
  var x = nd();
  yi(x, (_) => r = _, () => r), us("wheel", x, y), K("pointerdown", x, m), K("pointermove", x, w), K("pointerup", x, h), ee(e, x), xe();
}
Xe(["pointerdown", "pointermove", "pointerup"]);
customElements.define("xi-image-viewer", Ee(sd, {}, [], [], { mode: "open" }));
function id() {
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
function ad() {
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
function od() {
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
const zs = { point: id, rect: ad, polygon: od };
function Lh(e, t) {
  zs[e] = t;
}
function Xi(e) {
  return zs[e] ? zs[e]() : null;
}
var ld = /* @__PURE__ */ ne('<div class="xi-editor svelte-11roqa7"><div class="bar svelte-11roqa7"><span class="lbl"> </span> <span class="spacer svelte-11roqa7"></span> <button class="cancel svelte-11roqa7">Cancel</button> <button class="commit svelte-11roqa7">Commit</button></div> <canvas class="svelte-11roqa7"></canvas></div>');
const cd = {
  hash: "svelte-11roqa7",
  code: ":host {display:block;width:100%;height:100%;}.xi-editor.svelte-11roqa7 {display:flex;flex-direction:column;height:100%;}.bar.svelte-11roqa7 {display:flex;align-items:center;gap:0.5rem;padding:0.35rem 0.5rem;font:13px system-ui, sans-serif;background:var(--xi-bar-bg, #1f2937);color:#e5e7eb;}.spacer.svelte-11roqa7 {flex:1;}button.svelte-11roqa7 {padding:0.2rem 0.7rem;border:0;border-radius:4px;cursor:pointer;font:inherit;}.commit.svelte-11roqa7 {background:var(--xi-accent, #6366f1);color:#fff;}.cancel.svelte-11roqa7 {background:#374151;color:#e5e7eb;}canvas.svelte-11roqa7 {flex:1;width:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:crosshair;touch-action:none;image-rendering:pixelated;}"
};
function ud(e, t) {
  ve(t, !0), ke(e, cd);
  let n = R(t, "tool", 7, "rect"), r = R(t, "label", 7, "");
  const s = t.$$host;
  let i;
  const a = Do();
  let o = null, l = Xi(n());
  const c = (A) => Ku(a, A.x, A.y);
  function u() {
    if (!i) return;
    const A = i.getContext("2d");
    A && (A.imageSmoothingEnabled = !1, A.setTransform(1, 0, 0, 1, 0, 0), A.clearRect(0, 0, i.width, i.height), o && (A.setTransform(a.scale, 0, 0, a.scale, a.panX, a.panY), A.drawImage(o, 0, 0), A.setTransform(1, 0, 0, 1, 0, 0)), l && l.draw(A, c));
  }
  function d() {
    if (!i) return;
    const A = i.getBoundingClientRect();
    i.width = Math.max(1, Math.round(A.width)), i.height = Math.max(1, Math.round(A.height)), a.viewW = i.width, a.viewH = i.height, u();
  }
  function f(A) {
    return !!A && typeof A != "string" && !("dataUrl" in A) && (typeof HTMLImageElement < "u" && A instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && A instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && A instanceof OffscreenCanvas || typeof ImageBitmap < "u" && A instanceof ImageBitmap);
  }
  function y(A) {
    if (f(A)) {
      p(A);
      return;
    }
    const H = new Image();
    H.onload = () => p(H), H.src = typeof A == "string" ? A : A.dataUrl;
  }
  function p(A) {
    const H = !a.imgW;
    o = A, a.imgW = A.naturalWidth || A.width, a.imgH = A.naturalHeight || A.height, H && js(a), u();
  }
  function v(A) {
    l = Xi(A) || l, u();
  }
  const m = (A) => {
    const H = i.getBoundingClientRect();
    return wi(a, A.clientX - H.left, A.clientY - H.top);
  };
  function w(A) {
    l && (l.onDown(m(A)), u());
  }
  function h(A) {
    l && A.buttons && (l.onMove(m(A)), u());
  }
  function b(A) {
    l && (l.onUp(m(A)), u());
  }
  function x(A) {
    l && (l.onDbl(m(A)), u());
  }
  function _(A) {
    if (!o) return;
    A.preventDefault();
    const H = i.getBoundingClientRect();
    Fo(a, A.clientX - H.left, A.clientY - H.top, A.deltaY < 0 ? 1.15 : 1 / 1.15), u();
  }
  function E() {
    !l || !l.done() || s.dispatchEvent(new CustomEvent("commit", {
      detail: { tool: l.type, result: l.result() },
      bubbles: !0,
      composed: !0
    }));
  }
  function C() {
    s.dispatchEvent(new CustomEvent("cancel", { detail: {}, bubbles: !0, composed: !0 }));
  }
  cs(() => {
    s.setFrame = y, s.setTool = v, s.getResult = () => l && l.done() ? l.result() : null, d();
    const A = new ResizeObserver(d);
    return A.observe(i), () => A.disconnect();
  });
  var k = {
    get tool() {
      return n();
    },
    set tool(A = "rect") {
      n(A), L();
    },
    get label() {
      return r();
    },
    set label(A = "") {
      r(A), L();
    }
  }, S = ld(), T = W(S), N = W(T), $ = W(N, !0);
  j(N);
  var M = J(N, 4), U = J(M, 2);
  j(T);
  var D = J(T, 2);
  return yi(D, (A) => i = A, () => i), j(S), Z(() => fe($, r() || n())), K("click", M, C), K("click", U, E), K("pointerdown", D, w), K("pointermove", D, h), K("pointerup", D, b), K("dblclick", D, x), us("wheel", D, _), ee(e, S), xe(k);
}
Xe([
  "click",
  "pointerdown",
  "pointermove",
  "pointerup",
  "dblclick"
]);
customElements.define("xi-image-editor", Ee(ud, { tool: {}, label: {} }, [], [], { mode: "open" }));
const qn = Object.freeze({
  prefix: "plet/xi.overlay/",
  version: "plet/xi.overlay/$v",
  meta: "plet/xi.overlay/meta",
  draw: "plet/xi.overlay/draw"
}), Gi = 1, Yi = 160, Bo = Object.freeze([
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
]), ds = Object.freeze({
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
}), dd = Object.freeze({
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
}), vs = { ok: 1, na: 2, ng: 3 }, Ki = Symbol("xi.overlay.options");
function jo(e) {
  const t = e && typeof e == "object" && e.values && typeof e.values == "object" ? e.values : e;
  if (!t || typeof t != "object" || t[qn.version] !== Gi) return null;
  const n = ft(t[qn.meta]) ? t[qn.meta] : {}, r = Array.isArray(t[qn.draw]) ? t[qn.draw] : [];
  let s = 0;
  const i = [];
  for (const o of r) {
    if (!ft(o) || typeof o.target != "string" || !Array.isArray(o.prims)) {
      s++;
      continue;
    }
    const l = [];
    for (const c of o.prims) {
      if (!ft(c) || typeof c.k != "string") {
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
    i.push({ target: o.target, w: Ji(o.w), h: Ji(o.h), space: ft(o.space) ? o.space : null, prims: l });
  }
  const a = Array.isArray(n.layers) ? n.layers.filter((o) => ft(o) && typeof o.id == "string") : [];
  return {
    v: Gi,
    seq: e == null ? void 0 : e.seq,
    meta: {
      ...n,
      layers: a,
      roles: ft(n.roles) ? n.roles : {},
      settings: ft(n.settings) ? n.settings : {},
      reason: fd(n.reason)
    },
    groups: i,
    invalid: s
  };
}
function fd(e) {
  if (typeof e != "string") return null;
  let t = e.replace(/[\s\u0000-\u001f\u007f\u2028\u2029]+/g, " ").trim();
  if (!t) return null;
  const n = new TextEncoder();
  if (n.encode(t).length > Yi) {
    let r = "", s = 0;
    for (const i of t) {
      const a = n.encode(i).length;
      if (s + a > Yi) break;
      r += i, s += a;
    }
    t = r.trimEnd();
  }
  return t || null;
}
function zn(e, t) {
  return e ? t == null ? e.groups[0] || null : e.groups.find((n) => n.target === t) || null : null;
}
function yr(e = {}) {
  return e && e[Ki] ? e : {
    [Ki]: !0,
    layers: { ...e.layers || {} },
    roles: { ...e.roles || {} },
    roleColor: { ...e.roleColor || {} },
    ngOnly: !!e.ngOnly,
    keepContext: !!e.keepContext,
    labels: e.labels === "on" || e.labels === "off" ? e.labels : e.labels === !0 ? "on" : e.labels === !1 ? "off" : "auto",
    labelLimit: Number.isFinite(e.labelLimit) ? e.labelLimit : 60,
    lineScale: Number.isFinite(e.lineScale) && e.lineScale > 0 ? e.lineScale : 1,
    highlight: e.highlight == null ? null : String(e.highlight),
    palette: { ...ds, ...e.palette || {} }
  };
}
function Ws(e, t, n) {
  if (Object.hasOwn(n.layers, t)) return !!n.layers[t];
  const r = e.meta.layers.find((s) => s.id === t);
  return !(r && r.debug);
}
function zo(e, t, n = {}) {
  const r = yr(n), s = zn(e, t);
  if (!s) return [];
  const i = [];
  for (const a of s.prims) {
    if (!Ws(e, a.layer, r) || Object.hasOwn(r.roles, a.role) && !r.roles[a.role]) continue;
    const o = r.ngOnly && a.st !== "ng";
    o && !r.keepContext || i.push({ p: a, faded: o });
  }
  return i;
}
function er(e, t = ds) {
  return typeof e != "string" || !e ? null : /^#[0-9a-fA-F]{6}$/.test(e) ? e : Object.hasOwn(t, e) ? t[e] : null;
}
function Wo(e, t, n) {
  var s, i, a, o;
  const r = n.palette;
  return er(n.roleColor[e.role], r) || (e.st === "ok" || e.st === "ng" ? r[e.st] : e.st === "na" ? r.neutral : null) || er((s = e.style) == null ? void 0 : s.stroke, r) || er((o = (a = (i = t.meta.roles) == null ? void 0 : i[e.role]) == null ? void 0 : a.style) == null ? void 0 : o.stroke, r) || er(dd[e.role], r) || r.accent;
}
function hd(e, t, n = {}) {
  const r = yr(n), s = zn(e, t), i = s ? s.prims : [], a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
  for (const p of i) {
    a.set(p.layer, (a.get(p.layer) || 0) + 1), o.set(p.role, (o.get(p.role) || 0) + 1);
    let v = l.get(p.id);
    v || l.set(p.id, v = { id: p.id, st: void 0, v: {}, label: void 0 }), p.st && (vs[p.st] || 0) > (vs[v.st] || 0) && (v.st = p.st), ft(p.v) && Object.assign(v.v, p.v), v.label === void 0 && typeof p.label == "string" && (v.label = p.label);
  }
  const c = e ? e.meta.layers : [], u = c.map((p) => ({
    id: p.id,
    label: String(p.label ?? p.id),
    debug: !!p.debug,
    count: a.get(p.id) || 0,
    visible: e ? Ws(e, p.id, r) : !0
  }));
  for (const [p, v] of a)
    c.some((m) => m.id === p) || u.push({ id: p, label: p, debug: !1, count: v, visible: e ? Ws(e, p, r) : !0 });
  const d = [...o].map(([p, v]) => {
    var m, w;
    return {
      id: p,
      count: v,
      label: String(((w = (m = e == null ? void 0 : e.meta.roles) == null ? void 0 : m[p]) == null ? void 0 : w.label) ?? p),
      color: e ? Wo({ role: p }, e, r) : r.palette.accent,
      verdictOnly: i.filter((h) => h.role === p).every((h) => !!vs[h.st]),
      visible: !(Object.hasOwn(r.roles, p) && !r.roles[p])
    };
  }), f = { ok: 0, ng: 0, na: 0 };
  for (const p of l.values()) p.st && f[p.st]++;
  const y = i.filter((p) => !Bo.includes(p.k) && !_i.has(p.k)).length;
  return {
    target: s ? s.target : null,
    w: s ? s.w : 0,
    h: s ? s.h : 0,
    layers: u,
    roles: d,
    objects: [...l.values()],
    status: f,
    settings: e ? e.meta.settings : {},
    units: ft(e == null ? void 0 : e.meta.units) ? e.meta.units : {},
    trunc: e == null ? void 0 : e.meta.trunc,
    invalid: e ? e.invalid : 0,
    unsupported: y,
    metaStatus: typeof (e == null ? void 0 : e.meta.status) == "string" ? e.meta.status : null,
    reason: (e == null ? void 0 : e.meta.reason) ?? null
  };
}
const _i = /* @__PURE__ */ new Map();
function Rh(e, t) {
  if (Bo.includes(e)) throw new Error(`overlay: "${e}" is a built-in kind`);
  if (typeof t != "function") throw new Error("overlay: draw hook must be a function");
  _i.set(e, t);
}
function Ho(e = {}) {
  const t = Number.isFinite(e.scale) && e.scale > 0 ? e.scale : 1, n = e.offsetX || 0, r = e.offsetY || 0;
  return { s: t, x: (s) => (s + 0.5) * t + n, y: (s) => (s + 0.5) * t + r };
}
function pd(e, t, n = {}, r = {}) {
  var m, w, h, b;
  const s = yr(n), i = Ho(r), a = zo(e, t, s), o = [], l = [], c = Array.isArray(r.reserve) ? r.reserve.slice() : [];
  let u = 0, d = 0;
  const f = a.filter(({ p: x, faded: _ }) => !_ && typeof x.label == "string" && x.label).length, y = s.labels === "on" || s.labels === "auto" && f <= s.labelLimit, p = /* @__PURE__ */ new Map();
  for (const { p: x } of a) {
    let _ = NaN;
    if (x.k === "rect" || x.k === "rrect" ? _ = Math.min(Math.abs(Number(x.w)), Math.abs(Number(x.h))) : x.k === "circle" && (_ = 2 * Number(x.r)), Number.isFinite(_) && _ > 0) {
      const E = _ * i.s, C = p.get(x.id);
      p.set(x.id, C === void 0 ? E : Math.min(C, E));
    }
  }
  const v = (x, _) => {
    const E = Number(x.r) > 0 ? Number(x.r) : _, C = p.get(x.id);
    return C === void 0 ? E : Math.max(2, Math.min(E, C * 0.2));
  };
  for (const { p: x, faded: _ } of a) {
    const E = Wo(x, e, s), C = s.highlight !== null && x.id === s.highlight, k = x.st === "ng";
    let S = (Number((m = x.style) == null ? void 0 : m.width) > 0 ? Number(x.style.width) : 1.5) * s.lineScale;
    k && (S *= 1.6), C && (S += 2);
    const T = {
      id: x.id,
      color: E,
      width: S,
      dash: k ? [6, 3] : (w = x.style) != null && w.dash ? Sd(x.style.dash) : null,
      alpha: _ ? 0.35 : Number.isFinite((h = x.style) == null ? void 0 : h.alpha) ? Cd(x.style.alpha) : 1,
      fill: er((b = x.style) == null ? void 0 : b.fill, s.palette),
      highlight: C
    }, N = o.length;
    let $ = null;
    const M = (D) => Number(x[D]), U = (...D) => D.every(Number.isFinite);
    switch (x.k) {
      case "point": {
        if (!U(M("x"), M("y"))) break;
        const D = i.x(M("x")), A = i.y(M("y"));
        o.push({ op: "marker", x: D, y: A, mk: x.mk || "dot", r: v(x, 5), ...T }), $ = { x: D + 7, y: A - 7, align: "left" };
        break;
      }
      case "points": {
        const D = Qr(x.pts);
        if (!D) break;
        for (let A = 0; A < D.length; A += 2)
          o.push({
            op: "marker",
            x: i.x(D[A]),
            y: i.y(D[A + 1]),
            mk: x.mk || "dot",
            r: Number(x.r) > 0 ? Number(x.r) : 3,
            ...T
          });
        D.length && ($ = { x: i.x(D[0]) + 6, y: i.y(D[1]) - 6, align: "left" });
        break;
      }
      case "line": {
        if (!U(M("x0"), M("y0"), M("x1"), M("y1"))) break;
        const D = i.x(M("x0")), A = i.y(M("y0")), H = i.x(M("x1")), ue = i.y(M("y1"));
        o.push({ op: "line", x0: D, y0: A, x1: H, y1: ue, arrow: !!x.arrow, ...T }), $ = { x: (D + H) / 2, y: (A + ue) / 2 - 6, align: "center" };
        break;
      }
      case "polyline": {
        const D = Qr(x.pts);
        if (!D || D.length < 4) break;
        const A = D.map((H, ue) => ue % 2 ? i.y(H) : i.x(H));
        o.push({ op: "path", pts: A, closed: !!x.closed, ...T }), $ = { x: A[0], y: A[1] - 6, align: "left" };
        break;
      }
      case "rect": {
        if (!U(M("x"), M("y"), M("w"), M("h"))) break;
        const D = i.x(M("x")), A = i.y(M("y"));
        o.push({ op: "rect", x: D, y: A, w: M("w") * i.s, h: M("h") * i.s, ...T }), $ = { x: D, y: A - 4, align: "left" };
        break;
      }
      case "rrect": {
        if (!U(M("cx"), M("cy"), M("w"), M("h"), M("a"))) break;
        const D = Math.cos(M("a")), A = Math.sin(M("a")), H = M("w") / 2, ue = M("h") / 2, ye = [];
        for (const [Et, Hn] of [[-H, -ue], [H, -ue], [H, ue], [-H, ue]])
          ye.push(i.x(M("cx") + Et * D - Hn * A), i.y(M("cy") + Et * A + Hn * D));
        o.push({ op: "path", pts: ye, closed: !0, ...T }), $ = { x: ye[0], y: ye[1] - 4, align: "left" };
        break;
      }
      case "circle":
      case "arc": {
        if (!U(M("cx"), M("cy"), M("r"))) break;
        const D = x.k === "arc" && U(M("a0"), M("a1")), A = i.x(M("cx")), H = i.y(M("cy")), ue = M("r") * i.s;
        o.push({ op: "circle", cx: A, cy: H, r: ue, a0: D ? M("a0") : 0, a1: D ? M("a1") : Math.PI * 2, ...T }), $ = { x: A, y: H - ue - 4, align: "center" };
        break;
      }
      case "text": {
        if (!U(M("x"), M("y")) || typeof x.text != "string") break;
        o.push({
          op: "text",
          x: i.x(M("x")),
          y: i.y(M("y")),
          text: x.text,
          align: x.anchor === "end" ? "right" : x.anchor === "middle" ? "center" : "left",
          ...T
        });
        break;
      }
      default: {
        const D = _i.get(x.k);
        if (D)
          try {
            const A = D(x, { map: (H, ue) => ({ x: i.x(H), y: i.y(ue) }), scale: i.s, ...T, faded: _ });
            if (Array.isArray(A)) for (const H of A) ft(H) && H.op && o.push({ ...T, ...H });
          } catch {
          }
      }
    }
    if (o.length === N) {
      d++;
      continue;
    }
    if (u++, y && $ && !_ && typeof x.label == "string" && x.label) {
      const D = bd($, (k ? "✕ " : "") + x.label, r, c, s.labels === "auto" && !C);
      D && l.push({ ...D, color: E, id: x.id, highlight: C });
    }
  }
  return { ops: o.concat(l), drawn: u, skipped: d };
}
const md = 15;
function gd(e) {
  return Math.ceil(e.length * 6.4) + 10;
}
function bd(e, t, n, r, s) {
  const i = gd(t), a = md, o = e.align === "center" ? e.x - i / 2 : e.align === "right" ? e.x - i : e.x;
  for (const l of [0, a + 6]) {
    let c = o, u = e.y + l;
    Number.isFinite(n.width) && n.width > 0 && (c = Math.max(0, Math.min(c, n.width - i))), Number.isFinite(n.height) && n.height > 0 ? u = Math.max(a, Math.min(u, n.height)) : u = Math.max(a, u);
    const d = { x: c, y: u - a, w: i, h: a };
    if (!(s && r.some((f) => d.x < f.x + f.w && f.x < d.x + d.w && d.y < f.y + f.h && f.y < d.y + d.h)))
      return r.push(d), { op: "label", x: c, y: u, align: "left", text: t };
  }
  return null;
}
function vd(e, t, n = ds) {
  for (const r of t) {
    if (e.save(), e.globalAlpha = r.alpha ?? 1, r.op === "label") {
      wd(e, r, n), e.restore();
      continue;
    }
    if (r.op === "text") {
      e.font = "12px system-ui, sans-serif", e.textAlign = r.align || "left", e.textBaseline = "middle", e.lineWidth = 3, e.strokeStyle = n.halo, e.strokeText(r.text, r.x, r.y), e.fillStyle = r.color, e.fillText(r.text, r.x, r.y), e.restore();
      continue;
    }
    e.beginPath(), xd(e, r), r.fill && (e.fillStyle = r.fill, e.globalAlpha = (r.alpha ?? 1) * 0.25, e.fill(), e.globalAlpha = r.alpha ?? 1), e.lineJoin = "round", e.lineCap = "round", e.setLineDash([]), e.strokeStyle = n.halo, e.lineWidth = r.width + 2, e.stroke(), e.setLineDash(r.dash || []), e.strokeStyle = r.color, e.lineWidth = r.width, e.stroke(), r.op === "line" && r.arrow && yd(e, r), e.restore();
  }
}
function xd(e, t) {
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
function yd(e, t) {
  const n = Math.atan2(t.y1 - t.y0, t.x1 - t.x0), r = 6 + t.width * 2;
  e.setLineDash([]), e.beginPath(), e.moveTo(t.x1, t.y1), e.lineTo(t.x1 - r * Math.cos(n - 0.45), t.y1 - r * Math.sin(n - 0.45)), e.moveTo(t.x1, t.y1), e.lineTo(t.x1 - r * Math.cos(n + 0.45), t.y1 - r * Math.sin(n + 0.45)), e.stroke();
}
function wd(e, t, n) {
  e.font = `${t.highlight ? "600 " : ""}11px system-ui, sans-serif`, e.textBaseline = "bottom";
  const r = e.measureText(t.text).width, s = 4, i = 15;
  let a = t.align === "center" ? t.x - r / 2 - s : t.align === "right" ? t.x - r - 2 * s : t.x;
  const o = t.y;
  e.fillStyle = n.labelBg, _d(e, a, o - i, r + 2 * s, i, 3), e.fill(), e.fillStyle = t.color, e.fillRect(a, o - i, 2, i), e.fillStyle = n.labelFg, e.textAlign = "left", e.fillText(t.text, a + s, o - 2);
}
function _d(e, t, n, r, s, i) {
  e.beginPath(), e.moveTo(t + i, n), e.arcTo(t + r, n, t + r, n + s, i), e.arcTo(t + r, n + s, t, n + s, i), e.arcTo(t, n + s, t, n, i), e.arcTo(t, n, t + r, n, i), e.closePath();
}
function kd(e, t, n, r, s = {}, i = {}, a = 6) {
  const o = yr(s), l = Number.isFinite(i.scale) && i.scale > 0 ? i.scale : 1, c = a / l, u = zo(e, t, o);
  for (let d = u.length - 1; d >= 0; d--) {
    const { p: f, faded: y } = u[d];
    if (!y && Ed(f, n, r, c))
      return f.id;
  }
  return null;
}
function Ed(e, t, n, r) {
  const s = (i) => Number(e[i]);
  switch (e.k) {
    case "point":
      return Math.hypot(t - s("x"), n - s("y")) <= r + (Number(e.r) > 0 ? Number(e.r) : 0);
    case "points": {
      const i = Qr(e.pts) || [];
      for (let a = 0; a < i.length; a += 2) if (Math.hypot(t - i[a], n - i[a + 1]) <= r) return !0;
      return !1;
    }
    case "line":
      return xs(t, n, s("x0"), s("y0"), s("x1"), s("y1")) <= r;
    case "polyline": {
      const i = Qr(e.pts) || [];
      if (e.closed && i.length >= 6 && Nd(t, n, i)) return !0;
      const a = i.length;
      for (let o = 0; o + 3 < a; o += 2) if (xs(t, n, i[o], i[o + 1], i[o + 2], i[o + 3]) <= r) return !0;
      return !!(e.closed && a >= 4 && xs(t, n, i[a - 2], i[a - 1], i[0], i[1]) <= r);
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
function Td(e, t, n) {
  const r = Ho(e);
  return { x: (t - (e.offsetX || 0)) / r.s - 0.5, y: (n - (e.offsetY || 0)) / r.s - 0.5 };
}
function ft(e) {
  return !!e && typeof e == "object" && !Array.isArray(e) && !ArrayBuffer.isView(e);
}
function Ji(e) {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}
function Cd(e) {
  return e < 0 ? 0 : e > 1 ? 1 : e;
}
function Qr(e) {
  if (!Array.isArray(e) || e.length % 2) return null;
  for (const t of e) if (!Number.isFinite(t)) return null;
  return e;
}
function Sd(e) {
  return Array.isArray(e) ? e.filter(Number.isFinite) : e === "dash" ? [6, 4] : e === "dot" ? [1.5, 3] : null;
}
function xs(e, t, n, r, s, i) {
  const a = s - n, o = i - r, l = a * a + o * o, c = l > 0 ? Math.max(0, Math.min(1, ((e - n) * a + (t - r) * o) / l)) : 0;
  return Math.hypot(e - (n + c * a), t - (r + c * o));
}
function Nd(e, t, n) {
  let r = !1;
  for (let s = 0, i = n.length - 2; s < n.length; i = s, s += 2) {
    const a = n[s], o = n[s + 1], l = n[i], c = n[i + 1];
    o > t != c > t && e < (l - a) * (t - o) / (c - o) + a && (r = !r);
  }
  return r;
}
const Ad = {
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
}, Uo = `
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
`, $d = `
  :host { position:absolute; inset:0; display:block; pointer-events:none; }
  :host([interactive]) canvas { pointer-events:auto; cursor:crosshair; }
  canvas { position:absolute; inset:0; width:100%; height:100%; display:block; }
  .legend { position:absolute; left:6px; top:6px; right:6px; pointer-events:none; }
  .reason { position:absolute; left:6px; bottom:6px; max-width:calc(100% - 12px); box-sizing:border-box;
    padding:3px 8px; border-radius:4px; font:12px/1.3 system-ui,sans-serif;
    white-space:nowrap; overflow:hidden; text-overflow:ellipsis; pointer-events:auto;
    color:var(--xi-ov-legend-fg, var(--xi-fg, #1f2937));
    background:var(--xi-ov-legend-bg, color-mix(in srgb, var(--xi-bg, #ffffff) 88%, transparent));
    border:1px solid var(--xi-ov-legend-border, var(--xi-border, #cbd5e1));
    border-left:3px solid var(--xi-ov-neutral, #9ca3af); }
  .reason[hidden] { display:none; }
  .reason[data-st=ng] { border-left-color:var(--xi-ov-ng, #ef4444); }
  .reason b { font-weight:600; margin-right:6px; }
  .reason[data-st=ng] b { color:var(--xi-ov-ng, #ef4444); }
` + Uo;
var Se, Ae, Mn, pr, zt, $t, mr, rn, ie, Vo, Pr, Dr, Hs, Us, Fr, Xo, Go;
class qo extends HTMLElement {
  // an attached <xi-overlay-legend> (outside the image)
  constructor() {
    super();
    P(this, ie);
    P(this, Se, null);
    P(this, Ae, {});
    P(this, Mn, null);
    P(this, pr, null);
    P(this, zt, null);
    P(this, $t, 0);
    P(this, mr, null);
    // legend: null = auto (collapsed below 520 px wide)
    P(this, rn, null);
    const n = this.attachShadow({ mode: "open" }), r = document.createElement("style");
    r.textContent = $d, this.canvas = document.createElement("canvas"), this.legendEl = document.createElement("div"), this.legendEl.className = "legend", this.legendEl.hidden = !0, this.legendEl.setAttribute("role", "toolbar"), this.legendEl.setAttribute("aria-label", "Overlay"), this.reasonEl = document.createElement("div"), this.reasonEl.className = "reason", this.reasonEl.hidden = !0, this.reasonEl.setAttribute("role", "status"), n.append(r, this.canvas, this.legendEl, this.reasonEl), this.canvas.addEventListener("click", (s) => I(this, ie, Go).call(this, s));
  }
  connectedCallback() {
    typeof ResizeObserver < "u" && !g(this, zt) && (O(this, zt, new ResizeObserver(() => this.render())), g(this, zt).observe(this)), this.render();
  }
  disconnectedCallback() {
    var n;
    (n = g(this, zt)) == null || n.disconnect(), O(this, zt, null);
  }
  attributeChangedCallback() {
    this.render();
  }
  set overlay(n) {
    O(this, Se, n && Array.isArray(n.groups) ? n : jo(n)), this.render();
  }
  get overlay() {
    return g(this, Se);
  }
  set frame(n) {
    this.overlay = n;
  }
  set target(n) {
    O(this, pr, n == null ? null : String(n)), this.render();
  }
  get target() {
    var n;
    return g(this, pr) ?? this.getAttribute("target") ?? ((n = zn(g(this, Se))) == null ? void 0 : n.target) ?? null;
  }
  set options(n) {
    O(this, Ae, { ...n || {} }), this.render();
  }
  get options() {
    return { ...g(this, Ae), layers: { ...g(this, Ae).layers || {} }, roles: { ...g(this, Ae).roles || {} } };
  }
  setOptions(n = {}) {
    const r = { ...g(this, Ae), ...n };
    n.layers && (r.layers = { ...g(this, Ae).layers || {}, ...n.layers }), n.roles && (r.roles = { ...g(this, Ae).roles || {}, ...n.roles }), O(this, Ae, r), this.render();
  }
  set view(n) {
    O(this, Mn, n || null), this.render();
  }
  get view() {
    return I(this, ie, Dr).call(this);
  }
  describe() {
    return hd(g(this, Se), this.target, I(this, ie, Pr).call(this));
  }
  /** Render the legend into an external <xi-overlay-legend> instead of over the
   *  image, so it can never cover prims or labels. null = back inside. */
  attachLegend(n) {
    O(this, rn, n || null), this.render();
  }
  get externalLegend() {
    return g(this, rn);
  }
  hitTest(n, r) {
    if (!g(this, Se)) return null;
    const s = this.getBoundingClientRect(), i = I(this, ie, Dr).call(this), a = Td(i, n - s.left, r - s.top);
    return kd(g(this, Se), this.target, a.x, a.y, I(this, ie, Pr).call(this), i);
  }
  render() {
    if (g(this, $t)) return;
    const n = () => {
      O(this, $t, 0), I(this, ie, Fr).call(this), I(this, ie, Hs).call(this), I(this, ie, Us).call(this);
    };
    typeof requestAnimationFrame == "function" && this.isConnected ? O(this, $t, requestAnimationFrame(n)) : n();
  }
  /** Synchronous paint (tests / screenshots). Returns { drawn, skipped }. */
  paintNow() {
    return g(this, $t) && (cancelAnimationFrame == null || cancelAnimationFrame(g(this, $t)), O(this, $t, 0)), I(this, ie, Fr).call(this), I(this, ie, Hs).call(this), I(this, ie, Us).call(this);
  }
}
Se = new WeakMap(), Ae = new WeakMap(), Mn = new WeakMap(), pr = new WeakMap(), zt = new WeakMap(), $t = new WeakMap(), mr = new WeakMap(), rn = new WeakMap(), ie = new WeakSet(), Vo = function() {
  const n = { ...ds };
  if (typeof getComputedStyle != "function" || !this.isConnected) return n;
  const r = getComputedStyle(this);
  for (const [s, i] of Object.entries(Ad)) {
    const a = r.getPropertyValue(i).trim();
    a && (n[s] = a);
  }
  return n;
}, Pr = function() {
  return yr({ ...g(this, Ae), palette: { ...I(this, ie, Vo).call(this), ...g(this, Ae).palette || {} } });
}, Dr = function() {
  const n = this.clientWidth || 0, r = this.clientHeight || 0;
  if (g(this, Mn)) return { width: n, height: r, ...g(this, Mn) };
  const s = zn(g(this, Se), this.target);
  return { scale: s && s.w > 0 && n > 0 ? n / s.w : 1, offsetX: 0, offsetY: 0, width: n, height: r };
}, Hs = function() {
  var o, l;
  const n = this.reasonEl, r = ((o = g(this, Se)) == null ? void 0 : o.meta.reason) || null, s = (l = g(this, Se)) == null ? void 0 : l.meta.status;
  if (n.hidden = !r, !r) {
    n.replaceChildren(), delete n.dataset.st, n.removeAttribute("title");
    return;
  }
  const i = s === "ng" || s === "na" || s === "ok" ? s : null;
  i ? n.dataset.st = i : delete n.dataset.st;
  const a = [];
  if (i) {
    const c = document.createElement("b");
    c.textContent = i.toUpperCase(), a.push(c);
  }
  a.push(r), n.replaceChildren(...a), n.title = r;
}, Us = function() {
  var f;
  const n = this.canvas, r = this.clientWidth, s = this.clientHeight, i = typeof devicePixelRatio == "number" && devicePixelRatio > 0 ? devicePixelRatio : 1, a = Math.max(1, Math.round(r * i)), o = Math.max(1, Math.round(s * i));
  n.width !== a && (n.width = a), n.height !== o && (n.height = o);
  const l = (f = n.getContext) == null ? void 0 : f.call(n, "2d");
  if (!l) return { drawn: 0, skipped: 0 };
  if (l.setTransform(1, 0, 0, 1, 0, 0), l.clearRect(0, 0, n.width, n.height), !g(this, Se)) return { drawn: 0, skipped: 0 };
  l.setTransform(i, 0, 0, i, 0, 0);
  const c = I(this, ie, Pr).call(this), u = I(this, ie, Dr).call(this);
  if (!g(this, rn) && !this.legendEl.hidden && this.legendEl.getBoundingClientRect) {
    const y = this.getBoundingClientRect(), p = this.legendEl.getBoundingClientRect(), v = [...this.legendEl.children].map((m) => m.getBoundingClientRect());
    p.width > 0 && (u.reserve = v.map((m) => ({ x: m.left - y.left, y: m.top - y.top, w: m.width, h: m.height })));
  }
  const d = pd(g(this, Se), this.target, c, u);
  return vd(l, d.ops, c.palette), this.dataset.drawn = String(d.drawn), this.dataset.skipped = String(d.skipped), { drawn: d.drawn, skipped: d.skipped };
}, Fr = function() {
  const n = g(this, rn);
  n && (this.legendEl.hidden = !0, this.legendEl.replaceChildren());
  const r = n ? n.container : this.legendEl;
  if (r.hidden = !n && !this.hasAttribute("legend") || !g(this, Se), n && (n.hidden = r.hidden), r.hidden) {
    r.replaceChildren();
    return;
  }
  const s = n || this, i = this.describe(), a = g(this, Ae), o = (d, f, y, p, v) => {
    const m = document.createElement("button");
    if (m.type = "button", m.className = d, m.setAttribute("aria-pressed", String(!!y)), v) {
      const w = document.createElement("i");
      w.style.background = v, m.append(w);
    }
    return m.append(f), m.addEventListener("click", (w) => {
      w.stopPropagation(), p(), I(this, ie, Xo).call(this);
    }), m;
  }, l = g(this, mr) ?? (s.clientWidth === 0 || s.clientWidth >= 520), c = document.createElement("button");
  if (c.type = "button", c.className = "sum", c.setAttribute("aria-expanded", String(l)), c.title = l ? "Hide overlay options" : "Show overlay options", c.append(`${i.objects.length} obj`), i.status.ng) {
    const d = document.createElement("b");
    d.className = "ng", d.textContent = ` · ${i.status.ng} NG`, c.append(d);
  }
  a.ngOnly && !l && c.append(" · NG only"), c.append(l ? " ◂" : " ▸"), c.addEventListener("click", (d) => {
    d.stopPropagation(), O(this, mr, !l), I(this, ie, Fr).call(this);
  });
  const u = [c];
  if (l) {
    for (const f of i.layers)
      u.push(o("vis", `${f.label} ${f.count}`, f.visible, () => this.setOptions({ layers: { [f.id]: !f.visible } })));
    if (i.roles.length > 1)
      for (const f of i.roles)
        u.push(o(
          "vis",
          f.label,
          f.visible,
          () => this.setOptions({ roles: { [f.id]: !f.visible } }),
          f.verdictOnly ? null : f.color
        ));
    const d = a.labels !== "off" && a.labels !== !1;
    u.push(o("vis", "Labels", d, () => this.setOptions({ labels: d ? "off" : "on" }))), u.push(o("mode", "NG only", !!a.ngOnly, () => this.setOptions({ ngOnly: !a.ngOnly })));
  }
  r.replaceChildren(...u);
}, Xo = function() {
  this.dispatchEvent(new CustomEvent("overlay-options", { detail: { options: this.options }, bubbles: !0, composed: !0 }));
}, Go = function(n) {
  var s;
  if (!this.hasAttribute("interactive")) return;
  const r = this.hitTest(n.clientX, n.clientY);
  this.setOptions({ highlight: r !== null && r === g(this, Ae).highlight ? null : r }), this.dispatchEvent(new CustomEvent("overlay-pick", {
    detail: { id: r, seq: (s = g(this, Se)) == null ? void 0 : s.seq, x: n.clientX, y: n.clientY },
    bubbles: !0,
    composed: !0
  }));
}, Q(qo, "observedAttributes", ["target", "legend"]);
var Wt;
class Md extends HTMLElement {
  constructor() {
    super();
    P(this, Wt, null);
    const n = this.attachShadow({ mode: "open" }), r = document.createElement("style");
    r.textContent = ":host{display:block}:host([hidden]){display:none}" + Uo, this.container = document.createElement("div"), this.container.className = "legend", this.container.setAttribute("role", "toolbar"), this.container.setAttribute("aria-label", "Overlay"), n.append(r, this.container);
  }
  set layer(n) {
    var r, s;
    g(this, Wt) !== n && ((r = g(this, Wt)) == null || r.attachLegend(null), O(this, Wt, n || null), (s = g(this, Wt)) == null || s.attachLegend(this));
  }
  get layer() {
    return g(this, Wt);
  }
}
Wt = new WeakMap();
typeof customElements < "u" && !customElements.get("xi-overlay-legend") && customElements.define("xi-overlay-legend", Md);
typeof customElements < "u" && !customElements.get("xi-overlay-layer") && customElements.define("xi-overlay-layer", qo);
var Od = /* @__PURE__ */ ne('<span class="ico svelte-1v6o256" aria-hidden="true"> </span>'), Id = /* @__PURE__ */ ne("<button><!> <!></button>");
const Ld = {
  hash: "svelte-1v6o256",
  code: ".xi-button.svelte-1v6o256 {display:inline-flex;align-items:center;gap:0.4em;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.35em 0.9em;border:1px solid transparent;border-radius:var(--xi-radius, 3px);background:var(--xi-btn-bg, #3b82f6);color:var(--xi-btn-fg, #fff);cursor:pointer;}.xi-button.svelte-1v6o256:hover {background:var(--xi-btn-hover-bg, #2f6fe0);}.xi-button.svelte-1v6o256:focus-visible {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:2px;}.xi-button.secondary.svelte-1v6o256 {background:var(--xi-btn-secondary-bg, #444);color:var(--xi-btn-secondary-fg, #fff);}.xi-button.secondary.svelte-1v6o256:hover {background:var(--xi-btn-secondary-hover-bg, #4f4f4f);}.xi-button.svelte-1v6o256:disabled {opacity:0.5;cursor:default;}.ico.svelte-1v6o256 {font-size:0.9em;line-height:1;}"
};
function Rd(e, t) {
  ve(t, !0), ke(e, Ld);
  let n = R(t, "secondary", 7, !1), r = R(t, "disabled", 7, !1), s = R(t, "icon", 7, "");
  const i = { add: "＋", play: "▶", "debug-stop": "■", stop: "■" }, a = /* @__PURE__ */ Yt(() => s() ? i[s()] ?? "" : "");
  var o = {
    get secondary() {
      return n();
    },
    set secondary(y = !1) {
      n(y), L();
    },
    get disabled() {
      return r();
    },
    set disabled(y = !1) {
      r(y), L();
    },
    get icon() {
      return s();
    },
    set icon(y = "") {
      s(y), L();
    }
  }, l = Id();
  let c;
  var u = W(l);
  {
    var d = (y) => {
      var p = Od(), v = W(p, !0);
      j(p), Z(() => fe(v, F(a))), ee(y, p);
    };
    _t(u, (y) => {
      F(a) && y(d);
    });
  }
  var f = J(u, 2);
  return Ao(f, t, "default", {}), j(l), Z(() => {
    c = vi(l, 1, "xi-button svelte-1v6o256", null, c, { secondary: n() }), l.disabled = r();
  }), ee(e, l), xe(o);
}
customElements.define("xi-button", Ee(
  Rd,
  {
    secondary: { reflect: !0, type: "Boolean" },
    disabled: { reflect: !0, type: "Boolean" },
    icon: {}
  },
  ["default"],
  [],
  { mode: "open" }
));
var Pd = /* @__PURE__ */ ne("<span><!></span>");
const Dd = {
  hash: "svelte-e9efnj",
  code: ".xi-badge.svelte-e9efnj {display:inline-flex;align-items:center;font:var(--xi-font, 11px system-ui, sans-serif);font-size:0.85em;line-height:1;padding:0.2em 0.55em;border-radius:var(--xi-radius, 3px);background:var(--xi-badge-bg, #4d4d4d);color:var(--xi-badge-fg, #fff);white-space:nowrap;}.xi-badge.counter.svelte-e9efnj {border-radius:999px;padding:0.2em 0.6em;}"
};
function Fd(e, t) {
  ve(t, !0), ke(e, Dd);
  let n = R(t, "variant", 7, "");
  var r = {
    get variant() {
      return n();
    },
    set variant(o = "") {
      n(o), L();
    }
  }, s = Pd();
  let i;
  var a = W(s);
  return Ao(a, t, "default", {}), j(s), Z(() => i = vi(s, 1, "xi-badge svelte-e9efnj", null, i, { counter: n() === "counter" })), ee(e, s), xe(r);
}
customElements.define("xi-badge", Ee(Fd, { variant: { reflect: !0 } }, ["default"], [], { mode: "open" }));
var Bd = /* @__PURE__ */ ne('<div class="xi-trace svelte-1m1z2sd"><span class="lbl"> </span> <canvas class="svelte-1m1z2sd"></canvas> <span class="val svelte-1m1z2sd"> </span></div>');
const jd = {
  hash: "svelte-1m1z2sd",
  code: ".xi-trace.svelte-1m1z2sd {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}canvas.svelte-1m1z2sd {width:120px;height:28px;display:block;}.val.svelte-1m1z2sd {min-width:3em;text-align:right;font-variant-numeric:tabular-nums;}"
};
function zd(e, t) {
  ve(t, !0), ke(e, jd);
  let n = R(t, "key", 7, ""), r = R(t, "label", 7, ""), s = R(t, "max", 7, 60);
  const i = t.$$host;
  let a, o = /* @__PURE__ */ st(null), l = /* @__PURE__ */ st(Mt([]));
  function c() {
    if (!a) return;
    const b = a.getContext && a.getContext("2d");
    if (!b) return;
    const x = a.width = a.clientWidth || 120, _ = a.height = a.clientHeight || 28;
    if (b.clearRect(0, 0, x, _), F(l).length < 2) return;
    const E = Math.min(...F(l)), C = Math.max(...F(l)), k = C - E || 1;
    b.beginPath(), F(l).forEach((S, T) => {
      const N = T / (F(l).length - 1) * (x - 2) + 1, $ = _ - 2 - (S - E) / k * (_ - 4);
      T ? b.lineTo(N, $) : b.moveTo(N, $);
    }), b.strokeStyle = getComputedStyle(i).getPropertyValue("--xi-accent") || "#3b82f6", b.lineWidth = 1.5, b.stroke();
  }
  function u(b) {
    const x = b && b[n()];
    x && (Ue(o, x.value, !0), typeof x.value == "number" && Number.isFinite(x.value) && (Ue(l, [...F(l), x.value].slice(-s()), !0), c()), i.dispatchEvent(new CustomEvent("sample", { detail: { value: x.value }, bubbles: !0, composed: !0 })));
  }
  cs(() => {
    i.update = u, Object.defineProperty(i, "latest", { get: () => F(o), configurable: !0 }), Object.defineProperty(i, "history", { get: () => F(l).slice(), configurable: !0 }), c();
  });
  const d = (b) => b == null ? "—" : typeof b == "number" ? Number.isInteger(b) ? b : b.toFixed(3) : String(b);
  var f = {
    get key() {
      return n();
    },
    set key(b = "") {
      n(b), L();
    },
    get label() {
      return r();
    },
    set label(b = "") {
      r(b), L();
    },
    get max() {
      return s();
    },
    set max(b = 60) {
      s(b), L();
    }
  }, y = Bd(), p = W(y), v = W(p, !0);
  j(p);
  var m = J(p, 2);
  yi(m, (b) => a = b, () => a);
  var w = J(m, 2), h = W(w, !0);
  return j(w), j(y), Z(
    (b) => {
      fe(v, r() || n()), fe(h, b);
    },
    [() => d(F(o))]
  ), ee(e, y), xe(f);
}
customElements.define("xi-trace", Ee(zd, { key: {}, label: {}, max: { type: "Number" } }, [], [], { mode: "open" }));
function Te(e, t) {
  this.b = e, this.o = t || 0, this.dv = new DataView(e.buffer, e.byteOffset, e.byteLength);
}
Te.prototype.u8 = function() {
  return this.b[this.o++];
};
Te.prototype.u16 = function() {
  const e = this.dv.getUint16(this.o, !1);
  return this.o += 2, e;
};
Te.prototype.u32 = function() {
  const e = this.dv.getUint32(this.o, !1);
  return this.o += 4, e;
};
Te.prototype.u64 = function() {
  const e = this.dv.getUint32(this.o, !1), t = this.dv.getUint32(this.o + 4, !1);
  return this.o += 8, e * 4294967296 + t;
};
Te.prototype.str = function(e) {
  const t = new TextDecoder().decode(this.b.subarray(this.o, this.o + e));
  return this.o += e, t;
};
Te.prototype.bin = function(e) {
  const t = this.b.subarray(this.o, this.o + e);
  return this.o += e, t;
};
Te.prototype.i8 = function() {
  const e = this.dv.getInt8(this.o);
  return this.o += 1, e;
};
Te.prototype.i16 = function() {
  const e = this.dv.getInt16(this.o, !1);
  return this.o += 2, e;
};
Te.prototype.i32 = function() {
  const e = this.dv.getInt32(this.o, !1);
  return this.o += 4, e;
};
Te.prototype.i64 = function() {
  const e = this.dv.getInt32(this.o, !1), t = this.dv.getUint32(this.o + 4, !1);
  return this.o += 8, e * 4294967296 + t;
};
Te.prototype.f32 = function() {
  const e = this.dv.getFloat32(this.o, !1);
  return this.o += 4, e;
};
Te.prototype.f64 = function() {
  const e = this.dv.getFloat64(this.o, !1);
  return this.o += 8, e;
};
Te.prototype.arr = function(e) {
  const t = new Array(e);
  for (let n = 0; n < e; n++) t[n] = this.read();
  return t;
};
Te.prototype.map = function(e) {
  const t = {};
  for (let n = 0; n < e; n++) {
    const r = this.read();
    t[r] = this.read();
  }
  return t;
};
Te.prototype.read = function() {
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
const Wd = 8;
function Hd(e) {
  if (!(e instanceof Uint8Array) || e.length < 8) throw new Error("blob too short");
  if (e[0] !== 88 || e[1] !== 66 || e[2] !== 68 || e[3] !== 49) throw new Error("bad blob magic");
  const t = (e[4] | e[5] << 8 | e[6] << 16 | e[7] << 24) >>> 0;
  if (8 + t > e.length) throw new Error("blob desc_len overrun");
  const n = 8 + t + 63 & -64;
  if (n > e.length) throw new Error("blob payload_off out of range");
  const r = e.subarray(8, 8 + t), s = new Te(r, 0).read();
  if (!s || typeof s != "object") throw new Error("blob descriptor is not a map");
  return { t: s.t, desc: s, descBytes: r, payload: e.subarray(n) };
}
function Ud(e) {
  const t = e && e.frame || {}, n = {}, r = [], s = [];
  for (const i in t) {
    const a = t[i];
    if (!Array.isArray(a) || a.length !== 2) continue;
    const o = a[0], l = a[1];
    if (o !== Wd) {
      n[i] = l;
      continue;
    }
    if (l instanceof Uint8Array) {
      let c;
      try {
        c = Hd(l);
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
function Yo(e) {
  if (!e || e.length < 5 || e[0] !== 88 || e[1] !== 69 || e[2] !== 88 || e[3] !== 49) return null;
  let t;
  try {
    t = new Te(e, 4).read();
  } catch (n) {
    return console.warn("XEX1 decode failed", n), null;
  }
  return t && t.v === 3 ? Ud(t) : t;
}
const Zi = ["ran", "ok", "ng", "error"], qd = "<async>", Vd = "<root>", Qi = (e, t) => `${e}:${t | 0}`;
function Xd(e) {
  const t = e.files || [], n = (e.scopes || []).map(([v, m], w) => ({ i: w, name: v, parent: m < 0 ? null : m })), r = (v) => {
    const m = [];
    for (let w = v; w != null && w >= 0; w = n[w].parent) m.unshift(n[w]);
    return m;
  };
  for (const v of n)
    v.chain = r(v.i), v.tpl = v.chain.map((m) => m.name).join("/");
  const s = (e.sites || []).map(([v, m, w, h], b) => ({
    i: b,
    f: t[v],
    l: m,
    name: w,
    scope: h < 0 ? null : h,
    key: Qi(t[v], m),
    dup: 1
  })), i = /* @__PURE__ */ new Map();
  for (const v of s) {
    const m = `${v.scope}|${v.name}`;
    i.has(m) || i.set(m, []), i.get(m).push(v);
  }
  for (const v of i.values())
    v.sort((m, w) => m.f < w.f ? -1 : m.f > w.f ? 1 : m.l - w.l), v.forEach((m, w) => {
      m.dup = w + 1;
    });
  const a = (v) => v.dup > 1 ? `${v.name}#${v.dup}` : v.name;
  for (const v of s) {
    const m = v.scope == null ? [] : n[v.scope].chain;
    v.tpl = [...m.map((w) => w.name), a(v)].join("/");
  }
  const o = (v, m) => v == null ? "" : n[v].chain.map((w, h) => w.name === qd ? w.name : `${w.name}[${m[h]}]`).join("/") + "/", l = (e.steps || []).map(([v, m, w, h, b, x], _) => {
    const E = s[v], C = o(E.scope, m);
    return {
      i: _,
      site: v,
      siteKey: E.key,
      f: E.f,
      l: E.l,
      name: E.name,
      tpl: E.tpl,
      chain: m,
      k: w,
      t0: h,
      dt: b,
      s: Zi[x] ?? "ran",
      path: C + a(E) + (w > 1 ? `~${w}` : ""),
      prefix: C
    };
  }), c = (e.csites || []).map(([v, m, w, h, b], x) => ({ i: x, f: t[v], l: m, name: w, code: h, unit: b, key: Qi(t[v], m) })), u = (e.checks || []).map(([v, m, w, h, b, x], _) => {
    const E = c[v], C = l[m];
    return {
      i: _,
      csite: v,
      siteKey: E.key,
      step: m,
      name: E.name,
      code: E.code,
      unit: E.unit,
      v: w,
      op: h,
      lim: b ?? void 0,
      ok: !!x,
      path: `${C ? C.path : Vd}:${E.name}`
    };
  }), d = (e.vals || []).map(([v, m, w]) => {
    var h;
    return { step: v, path: (h = l[v]) == null ? void 0 : h.path, k: m, v: w };
  }), f = (e.shows || []).map(([v, m, w, h, b]) => {
    var x;
    return { step: v, path: (x = l[v]) == null ? void 0 : x.path, k: m, t: w, w: h, h: b };
  }), y = (e.iters || []).map(([v, m, w, h]) => ({
    scope: v,
    tpl: n[v].tpl,
    chain: m,
    label: w ?? null,
    s: Zi[h] ?? "ran",
    prefix: o(v, m)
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
    shows: f,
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
const Ko = "xi.steps";
function Gd(e) {
  if (typeof e == "string")
    try {
      const t = JSON.parse(e);
      return t && t.schema === "xi.trace/1" ? Yd(t) : !t || t.v !== 1 || !Array.isArray(t.steps) ? void 0 : t;
    } catch {
      return;
    }
}
function Yd(e) {
  const t = Xd(e), n = [...t.steps].sort((s, i) => s.t0 - i.t0 || s.i - i.i).map((s) => {
    const i = { p: s.path, f: s.f, l: s.l, s: s.s === "ng" || s.s === "error" ? "ng" : "ok" };
    return s.s === "error" && (i.x = 1), i;
  }), r = { v: 1, run: t.run, steps: n };
  return t.crashed && (r.x = 1), t.trunc && (r.trunc = 1), r;
}
function Kd(e) {
  return Gd(e && e.trace);
}
const Jd = [88, 69, 88, 49];
function Zd(e, t = Ko) {
  let n;
  if (e instanceof Uint8Array) n = e;
  else if (e instanceof ArrayBuffer) n = new Uint8Array(e);
  else if (e && ArrayBuffer.isView(e)) n = new Uint8Array(e.buffer, e.byteOffset, e.byteLength);
  else return;
  if (n.length < 8) return;
  for (let s = 0; s < 4; s++) if (n[s] !== Jd[s]) return;
  if (!Qd(n.subarray(0, 512), t)) return;
  let r;
  try {
    r = Yo(n);
  } catch {
    return;
  }
  if (!(!r || r.channel !== t))
    return Kd(r.values);
}
function Qd(e, t) {
  const n = t.length;
  e: for (let r = 0; r + n <= e.length; r++) {
    for (let s = 0; s < n; s++) if (e[r + s] !== t.charCodeAt(s)) continue e;
    return !0;
  }
  return !1;
}
const Jo = (e) => String(e || "").replace(/\\/g, "/").toLowerCase(), Zo = (e) => {
  const t = String(e || "").replace(/\\/g, "/");
  return t.slice(t.lastIndexOf("/") + 1);
}, ef = (e, t) => `${Jo(e)}:${t | 0}`;
function qs(e) {
  return e && e.x === 1 ? e.steps.find((t) => t.x === 1) : void 0;
}
class tf {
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
    const n = Jo(t);
    return this.files.has(n) || this.files.set(n, this.files.size), this.files.get(n);
  }
  _site(t, n, r, s = !1) {
    const i = String(t ?? ""), a = r | 0, o = ef(n, a);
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
    return qs(this.crash);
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
      base: Zo(s.file),
      line: s.line,
      sites: s.sites.size,
      status: t.get(s.path) || "none",
      threw: n.has(s.path)
    }));
  }
}
const nf = "zh-TW";
function Wn(e) {
  return /^zh\b/i.test(String(e || "").trim()) ? "zh-TW" : "en";
}
const rf = {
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
  "card.undelivered": "未送達：{names}",
  "card.undeliveredRuns": "{n} 次未送達",
  "card.readOnly": "僅供檢視：此頁面沒有控制權。",
  "card.noInstance": "沒有名為「{name}」的實例。",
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
}, sf = {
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
  "card.undelivered": "Not delivered: {names}",
  "card.undeliveredRuns": "{n} not delivered",
  "card.readOnly": "View only: this page is not in control.",
  "card.noInstance": "There is no instance named “{name}”.",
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
}, ea = { "zh-TW": rf, en: sf }, af = (e) => e === "zh-TW" || e === "en" ? e : Wn(e), of = (e) => e && typeof e == "object" && typeof e.key == "string";
function Fe(e, t, n) {
  const r = af(e), s = ea[r][t] ?? ea[nf][t];
  return s == null ? t : n ? s.replace(/\{(\w+)\}/g, (i, a) => {
    if (!(a in n)) return i;
    const o = n[a];
    return of(o) ? Fe(r, o.key, o.args) : String(o ?? "");
  }) : s;
}
const ta = /* @__PURE__ */ new WeakMap(), Vs = (e) => {
  const t = e && e.ws;
  if (!t) return "";
  let n = ta.get(t);
  return n || (n = "web-" + Math.random().toString(36).slice(2), ta.set(t, n)), n;
};
let lf = 0;
const cf = () => Math.random().toString(36).slice(2, 10), uf = `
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
`, df = { ok: "✓", ng: "✕", none: "–" };
class ff extends HTMLElement {
  static get observedAttributes() {
    return ["lang"];
  }
  attributeChangedCallback(t, n, r) {
    t === "lang" && n !== r && (this._builtVersion = -1, this._schedule());
  }
  /** The UI language: the `lang` attribute, else navigator.language (zh-* → zh-TW, else en). */
  get locale() {
    return Wn(this.getAttribute("lang") || globalThis.navigator && globalThis.navigator.language || "en");
  }
  _t(t, n) {
    return Fe(this.locale, t, n);
  }
  constructor() {
    super(), this._model = new tf(), this._offs = [], this._client = null, this._owner = "xi-step-map#" + ++lf + "-" + cf(), this._subscribedOn = null, this._conn = "none", this._stale = !1, this._note = null, this._builtVersion = -1, this._btns = /* @__PURE__ */ new Map(), this._raf = 0;
    const t = this.attachShadow({ mode: "open" });
    t.innerHTML = `<style>${uf}</style><div class="wrap">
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
    return this.getAttribute("channel") || Ko;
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
          session: Vs(t)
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
      session: Vs(t)
    })).catch(() => {
    }));
  }
  // ---- data ----------------------------------------------------------------
  /** A raw binary frame; returns true when it was an xi.steps trace. */
  feedFrame(t) {
    const n = Zd(t, this.channel);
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
      const f = this._btns.get(d.key);
      if (!f) continue;
      f.className = `node ${d.status}` + (d.threw ? " threw" : ""), f.querySelector(".ic").textContent = df[d.status];
      const y = this._t(`hmi.${d.status}`) + (d.threw ? this._t("hmi.threw") : "");
      f.title = `${d.path} — ${y}
${d.file}:${d.line}`, f.setAttribute("aria-label", `${d.path}: ${y}`);
    }
    const s = n ? n.steps.filter((d) => d.s === "ng" && d.x !== 1).length : 0, i = qs(n), a = (d, f) => this._t(d, f);
    this._runEl.textContent = n ? a("hmi.run", { run: n.run, n: n.steps.length }) + (n.x === 1 ? i ? a("hmi.threwIn", { step: i.p }) : a("hmi.threwBefore") : s ? a("hmi.ngCount", { n: s }) : a("hmi.allOk")) : a("hmi.noRun");
    const o = this._stale ? this._conn === "open" ? ["stale", "staleWaiting"] : ["down", "downStale"] : this._conn === "closed" ? ["down", "down"] : this._conn === "open" ? n ? ["live", "live"] : ["waiting", "waiting"] : n ? ["live", "fed"] : ["waiting", this._client ? "connecting" : "noSource"];
    this._pill.className = `pill ${o[0]}`, this._pill.textContent = a(`hmi.pill.${o[1]}`), this._wrap.classList.toggle("stale", this._stale);
    const l = this._note ? a(this._note.key, this._note.args) : "";
    this._noteEl.textContent = l + (n && n.trunc ? (l ? " · " : "") + a("hmi.trunc") : "");
    const c = t.bannerCrash(), u = qs(c);
    this._crashEl.classList.toggle("on", !!c), this._crashEl.textContent = c ? a("hmi.crash", { run: c.run, where: u ? a("hmi.crashIn", { step: u.p, file: Zo(u.f), line: u.l }) : a("hmi.threwBefore") }) : "";
  }
  _build(t) {
    this._builtVersion = this._model.version, this._btns.clear();
    const n = this.ownerDocument || document;
    if (this._body.replaceChildren(), !t.length) {
      const i = n.createElement("div");
      i.className = "empty", i.innerHTML = this._t("hmi.empty", { channel: na(this.channel), sink: na(this.sink) }), this._body.appendChild(i);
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
const na = (e) => String(e).replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
customElements.get("xi-step-map") || customElements.define("xi-step-map", ff);
const hf = 4003, pf = /\d+\.\d+\.\d+/, Qo = /single-client-busy|connection-limit/i;
function ra(e, t) {
  const n = e && typeof e.code == "number" ? e.code : null, r = e && e.reason || "";
  return t && t.busy ? { busy: !0, code: n, reason: t.reason || "connection-limit" } : n === hf || Qo.test(r) ? { busy: !0, code: n, reason: r || "connection-limit" } : { busy: !1, code: n, reason: r };
}
class Ph {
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
          busy: u && u.statusCode === 503 && Qo.test(d || "")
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
        const u = ra(c, a);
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
        this._emit("close", ra(c, a));
      }, s.onopen = async () => {
        i = !0, this._emit("open", { url: this.url });
        try {
          if (t.checkVersion) {
            const c = await this.cmd("version"), u = c && c.version, d = t.checkVersion === !0 ? pf : t.checkVersion;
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
      s && (this._pending.delete(r.id), r.ok ? s.resolve({ ...r, data: this._parseData(r.data) }) : s.reject(new Error(r.error || "command failed")));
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
    return this.reply(t, n).then((r) => r.data);
  }
  // The whole rsp: some replies carry more next to `data` (list_plugins: `packages`).
  reply(t, n) {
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
  // sel: { instances?, group?, plugin?, workflow? }  (workflow = scoped barrier, ws-protocol.md)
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
class Dh {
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
      label: Fe(t, "seat.control"),
      button: !1,
      buttonText: "",
      confirm: null,
      tooltip: Fe(t, "seat.tip.control")
    } : {
      visible: !0,
      kind: "observer",
      label: Fe(t, "seat.observer"),
      button: !0,
      buttonText: Fe(t, "seat.take"),
      confirm: this.heldByOther ? Fe(t, "seat.confirm") : null,
      tooltip: Fe(t, "seat.tip.observer")
    } : { visible: !1, kind: "unknown", label: "", button: !1, buttonText: "", confirm: null, tooltip: "" };
  }
}
function mf(e) {
  return e && typeof e == "object" && !Array.isArray(e) ? { ...e, type: "status" } : { type: "status", value: e };
}
function gf(e) {
  return !!(e && e.type === "exchange" && e.cmd);
}
const sa = "__xi_vscode_state__";
function bf(e = {}) {
  const { client: t, instance: n, onSend: r } = e, s = e.win || globalThis;
  if (!t || typeof t.exchange != "function")
    throw new Error("createVsCodeApi: opts.client needs an exchange(instance, cmd) method");
  if (!n) throw new Error("createVsCodeApi: opts.instance (the panel's instance id) is required");
  return {
    // The panel's ONLY outbound channel. Non-exchange messages are ignored (the
    // real host bridge only forwards exchange; other verbs are host details).
    postMessage(i) {
      if (gf(i)) {
        if (r)
          try {
            r(i.cmd);
          } catch {
          }
        Promise.resolve().then(() => t.exchange(n, i.cmd)).then((a) => s.postMessage(mf(a), "*")).catch((a) => s.postMessage({ type: "status", error: String(a && a.message || a) }, "*"));
      }
    },
    getState() {
      try {
        const i = s.sessionStorage && s.sessionStorage.getItem(sa);
        return i ? JSON.parse(i) : null;
      } catch {
        return null;
      }
    },
    setState(i) {
      try {
        s.sessionStorage && s.sessionStorage.setItem(sa, JSON.stringify(i));
      } catch {
      }
      return i;
    }
  };
}
function Fh(e = {}) {
  const t = e.win || globalThis, n = bf(e), r = t.acquireVsCodeApi;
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
const ia = [1, 0, 0, 0, 1, 0];
function sr([e, t, n, r, s, i], [a, o]) {
  return [e * a + t * o + n, r * a + s * o + i];
}
function el(e) {
  if (!Array.isArray(e) || e.length !== 6 || !e.every(Number.isFinite)) return null;
  const [t, n, r, s, i, a] = e, o = t * i - n * s;
  if (!o || !Number.isFinite(o)) return null;
  const l = [i / o, -n / o, (n * a - i * r) / o, -s / o, t / o, (s * r - t * a) / o];
  return l.every(Number.isFinite) ? l : null;
}
function vf({ follow: e, target: t = "frame" }, n, r) {
  var a, o;
  if (!e || n.$fault) return null;
  const s = "pose/" + e + "/";
  let i;
  if (Object.keys(n).some((l) => l.startsWith(s))) {
    if (n[s + "ok"] !== !0 || n[s + "target"] !== t || typeof n[s + "ref"] != "string" || !n[s + "ref"] || !Number.isFinite(n[s + "score"])) return null;
    i = n[s + "to_cur"];
  } else {
    const l = (a = n["plet/xi.overlay/meta"]) == null ? void 0 : a.settings;
    if ((l == null ? void 0 : l.follow) !== e || l.target !== t) return null;
    const c = n["plet/xi.overlay/draw"];
    if (!Array.isArray(c)) return null;
    i = (o = c.find((u) => {
      var d;
      return (u == null ? void 0 : u.target) === r && ((d = u.space) == null ? void 0 : d.id) === "template" && u.space.parent === r;
    })) == null ? void 0 : o.space.to_parent;
  }
  return el(i) ? i : null;
}
const ki = {
  rect: ["x", "y", "w", "h"],
  rrect: ["cx", "cy", "w", "h", "a"],
  circle: ["cx", "cy", "r"],
  line: ["x0", "y0", "x1", "y1"],
  point: ["x", "y"]
};
function tl(e) {
  var t;
  if (e.shape === "poly") {
    const n = e.pts;
    if (n.length < 6 || n.length % 2 || !n.every(Number.isFinite)) return !1;
    let r = 0;
    for (let s = 0, i = n.length - 2; s < n.length; i = s, s += 2)
      r += n[i] * n[s + 1] - n[s] * n[i + 1];
    return Number.isFinite(r) && r !== 0;
  }
  return (t = ki[e.shape]) != null && t.every((n) => Number.isFinite(e[n])) ? e.shape === "line" ? e.x0 !== e.x1 || e.y0 !== e.y1 : e.shape === "circle" ? e.r > 0 : e.shape === "point" || e.w > 0 && e.h > 0 : !1;
}
const Xs = ([e, t], n) => [e * Math.cos(n) - t * Math.sin(n), e * Math.sin(n) + t * Math.cos(n)], or = ([e, t], [n, r]) => [e + n, t + r], Br = ([e, t], [n, r]) => [e - n, t - r], nl = ([e, t], [n, r]) => [(e + n) / 2, (t + r) / 2], Gs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
function rl(e) {
  switch (e.shape) {
    case "point":
      return [[e.x, e.y]];
    case "line":
      return [[e.x0, e.y0], [e.x1, e.y1]];
    case "poly":
      return Array.from({ length: e.pts.length / 2 }, (t, n) => e.pts.slice(2 * n, 2 * n + 2));
    case "circle":
      return Array.from({ length: 128 }, (t, n) => or([e.cx, e.cy], Xs([e.r, 0], Math.PI * n / 64)));
    default: {
      const t = e.shape === "rect" ? [e.x + e.w / 2, e.y + e.h / 2] : [e.cx, e.cy];
      return Gs.map(([n, r]) => or(t, Xs([n * e.w / 2, r * e.h / 2], e.a ?? 0)));
    }
  }
}
function aa(e, t, n) {
  const r = rl(e).map((o) => sr(t, o)), s = e.shape === "circle" || e.shape === "rrect" ? sr(t, [e.cx, e.cy]) : r.reduce(or, [0, 0]).map((o) => o / r.length), i = { move: s };
  e.shape === "circle" ? i.radius = r[0] : e.shape !== "point" && r.forEach((o, l) => i[l] = o);
  let a;
  if (e.shape === "rrect") {
    const o = nl(r[0], r[1]), l = Br(o, s);
    i.rotate = or(o, l.map((c) => c * 26 / (n * Math.hypot(...l)))), a = [...o, ...i.rotate];
  }
  return { points: r, handles: i, stem: a };
}
function oa(e, t, n, r, s) {
  if (n[0] === r[0] && n[1] === r[1]) return e;
  const i = el(s), a = Br(sr(i, r), sr(i, n)), o = { ...e };
  if (t === "move")
    if (e.shape === "poly") o.pts = e.pts.map((l, c) => l + a[c % 2]);
    else for (const l of ki[e.shape])
      l.includes("x") && (o[l] += a[0]), l.includes("y") && (o[l] += a[1]);
  else if (t === "rotate") {
    const l = (c) => {
      const [u, d] = Br(sr(i, c), [e.cx, e.cy]);
      return Math.atan2(d, u);
    };
    o.a += l(r) - l(n);
  } else if (t === "radius")
    o.r = Math.hypot(e.r + a[0], a[1]);
  else {
    const l = Number(t), c = rl(e), u = or(c[l], a);
    if (e.shape === "poly")
      o.pts = [...e.pts], o.pts.splice(2 * l, 2, ...u);
    else if (e.shape === "line")
      [o["x" + l], o["y" + l]] = u;
    else {
      const d = c[(l + 2) % 4], [f, y] = Xs(Br(u, d), -(e.a ?? 0));
      o.w = f * Gs[l][0], o.h = y * Gs[l][1];
      const [p, v] = nl(u, d);
      e.shape === "rect" ? (o.x = p - o.w / 2, o.y = v - o.h / 2) : (o.cx = p, o.cy = v);
    }
  }
  return tl(o) ? o : e;
}
function xf(e, { doc: t, client: n, instance: r, state: s, pushDef: i }) {
  var Hn;
  const a = e.bind.split("."), o = () => a.reduce((B, X) => B[X], s), l = t.createElement("section");
  l.className = "xi-geom";
  const c = l.attachShadow({ mode: "open" });
  c.innerHTML = `
    <style>
      :host{display:block;min-width:0;font:var(--xi-font,14px system-ui);color:var(--xi-fg,inherit)}
      header,footer{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0}
      strong{font-size:1.14em;margin-right:auto}
      output{padding:2px 9px;border-radius:10px;font-size:.86em;line-height:1.4;
        border:1px solid var(--xi-border,#cbd5e1);background:color-mix(in srgb,currentColor 8%,transparent)}
      output[data-warning]{color:#713c04;background:#ffe2a4;border-color:#e0a530}
      .stage{position:relative;background:#11151a;isolation:isolate;border-radius:6px;overflow:hidden}
      canvas{position:absolute;image-rendering:pixelated}
      button{position:absolute;width:12px;height:12px;transform:translate(-50%,-50%);padding:0;
        border:2px solid #122539;box-shadow:0 0 0 1px white;background:#46e5fc;cursor:grab;touch-action:none}
      button::after{content:"";position:absolute;inset:-3px;border-radius:50%}
      button[data-handle=rotate],button[data-handle=radius]{border-radius:50%;background:#ffd065}
      button[data-handle=move]{border-radius:50%;cursor:move;background:white;width:10px;height:10px}
      button:focus-visible,button:active{outline:3px solid #ffbc48}
      .numbers{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(85px,1fr))}
      .numbers.poly{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
      .vertex{display:grid;gap:6px;grid-template-columns:1fr 1fr}
      label{display:grid;gap:5px;font-size:.92em}
      input{min-width:0;font:inherit;font-variant-numeric:tabular-nums;color:var(--vscode-input-foreground,inherit);
        background:var(--xi-bg,transparent);border:1px solid var(--xi-border,#8996a5);border-radius:4px;padding:7px 6px}
      small{opacity:.8} [role=alert]{color:var(--vscode-errorForeground,#ce5424)}
    </style>
    <header><strong></strong><span></span><output></output></header>
    <div class="stage" hidden><canvas></canvas><xi-overlay-layer></xi-overlay-layer></div>
    <footer><span class="space">Template pixels</span> <small>Drag a handle or use the arrow keys</small></footer>
    <div class="numbers"></div><p role="alert"></p>`;
  const u = (B) => c.querySelector(B), d = u(".stage"), f = u("canvas"), y = u("xi-overlay-layer"), p = u("output"), v = u("[role=alert]"), m = /* @__PURE__ */ new Map(), w = /* @__PURE__ */ new Map();
  let h = o(), b, x, _, E = ia;
  const C = e.follow ?? h.follow, k = e.target ?? h.target ?? "frame";
  u("strong").textContent = e.label || e.bind, u("span").textContent = k + " · " + h.shape;
  const S = "Not following: no pose", T = "No usable pose for this image: the ROI is drawn and edited in raw image coordinates.";
  p.textContent = C ? S : "Waiting for image", C && (p.title = T), u(".space").textContent = C ? "Template pixels" : "Image pixels", p.toggleAttribute("data-warning", !!C);
  const N = () => d.getBoundingClientRect().width / b.projection.w, $ = (B) => {
    const X = d.getBoundingClientRect();
    return [(B.clientX - X.left) / N() - 0.5, (B.clientY - X.top) / N() - 0.5];
  };
  function M(B) {
    if (tl(B)) {
      h = B;
      const X = (he, Le) => Le === a.length ? h : { ...he, [a[Le]]: X(he[a[Le]], Le + 1) }, re = a[0], G = X(s[re], 1);
      i(re, G).then(async (he) => {
        if (he || s[re] !== G) return;
        v.textContent = "Could not save geometry.";
        const Le = await n.getInstanceDef(r).catch(() => null);
        Le && s[re] === G && (s[re] = Le[re], h = o(), H(h));
      }), v.textContent = "";
    } else v.textContent = "Invalid geometry. Check dimensions and vertices.";
    H(h);
  }
  const U = h.shape === "poly";
  u(".numbers").classList.toggle("poly", U);
  let D;
  for (const B of U ? h.pts.keys() : ki[h.shape]) {
    const X = t.createElement("label"), re = t.createElement("input");
    X.textContent = U ? "xy"[B % 2] + Math.floor(B / 2) : B === "a" ? "a (rad)" : B, re.type = "number", re.step = "any", re.addEventListener("change", () => {
      const G = { ...h };
      U ? (G.pts = [...h.pts], G.pts[B] = re.valueAsNumber) : G[B] = re.valueAsNumber, M(G), re.value = String(U ? h.pts[B] : h[B]);
    }), X.append(re), U && B % 2 === 0 && (D = t.createElement("div"), D.className = "vertex", u(".numbers").append(D)), (U ? D : u(".numbers")).append(X), w.set(B, re);
  }
  function A(B) {
    const X = t.createElement("button");
    X.type = "button", X.dataset.handle = B, X.title = B, X.setAttribute("aria-label", "ROI " + B), X.onpointerdown = (G) => {
      _ || G.button !== 0 || (X.setPointerCapture(G.pointerId), _ = { pointer: G.pointerId, start: $(G) });
    };
    const re = (G) => oa(h, B, _.start, $(G), E);
    return X.onpointermove = (G) => {
      (_ == null ? void 0 : _.pointer) === G.pointerId && H(re(G));
    }, X.onpointerup = X.onpointercancel = X.onlostpointercapture = (G) => {
      if ((_ == null ? void 0 : _.pointer) !== G.pointerId) return;
      const he = G.type === "pointerup" ? re(G) : h;
      _ = null, he !== h ? M(he) : H(h), x && ue(x);
    }, X.onkeydown = (G) => {
      const he = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[G.key];
      if (!he || _) return;
      G.preventDefault();
      const Le = aa(h, E, N()).handles[B];
      M(oa(h, B, Le, [Le[0] + he[0], Le[1] + he[1]], E));
    }, d.append(X), m.set(B, X), X;
  }
  function H(B) {
    for (const [Xt, vn] of w)
      (c.activeElement !== vn || _) && (vn.value = String(Number((U ? B.pts[Xt] : B[Xt]).toFixed(6))));
    if (!b || !N()) return;
    const { points: X, handles: re, stem: G } = aa(B, E, N()), { w: he, h: Le } = b.projection, Ai = [], $i = (Xt, vn) => Ai.push({
      k: "polyline",
      id: "edit",
      role: "roi",
      layer: "edit",
      pts: Xt,
      closed: vn,
      style: { stroke: "#46e5fc", width: 2 }
    });
    X.length > 1 && $i(X.flat(), B.shape !== "line"), G && $i(G, !1), y.overlay = { meta: { layers: [{ id: "edit" }] }, groups: [{ target: "img", w: he, h: Le, prims: Ai }] };
    for (const [Xt, [vn, Tl]] of Object.entries(re)) {
      const Mi = m.get(Xt) || A(Xt);
      Mi.style.left = (vn + 0.5) * 100 / he + "%", Mi.style.top = (Tl + 0.5) * 100 / Le + "%";
    }
  }
  function ue(B) {
    if (_) {
      x = B;
      return;
    }
    x = null, b = B;
    const { w: X, h: re, crop: G = { x: 0, y: 0, w: X, h: re } } = B.projection;
    d.hidden = !1, d.style.aspectRatio = X + "/" + re, f.width = B.image.width, f.height = B.image.height, Object.assign(f.style, {
      left: 100 * G.x / X + "%",
      top: 100 * G.y / re + "%",
      width: 100 * G.w / X + "%",
      height: 100 * G.h / re + "%"
    }), f.getContext("2d").drawImage(B.image, 0, 0);
    const he = vf({ follow: C, target: k }, B.values, B.key);
    E = he || ia, p.toggleAttribute("data-warning", !!C && !he), p.textContent = C ? he ? "Following " + C : S : "Fixed", p.title = C && !he ? T : "", H(h);
  }
  const ye = new ResizeObserver(() => {
    _ || H(h);
  });
  ye.observe(d);
  const Et = (Hn = n.onLiveFrame) == null ? void 0 : Hn.call(n, r, (B) => {
    var re, G;
    const X = (G = (re = B.values["plet/xi.overlay/meta"]) == null ? void 0 : re.settings) == null ? void 0 : G.target;
    (B.key === k || B.key === "img" && (!X || X === k)) && ue(B);
  });
  return H(h), {
    el: l,
    update() {
      _ || (h = o(), H(h));
    },
    destroy() {
      Et == null || Et(), ye.disconnect();
    }
  };
}
const la = {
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
}, Ei = /* @__PURE__ */ new Map();
function yf(e, t) {
  Ei.set(e, t);
}
function Bh(e) {
  Ei.delete(e);
}
function wf(e, t, { label: n, min: r, max: s, step: i }, a) {
  const o = e.createElement(t);
  n && o.setAttribute("label", n);
  for (const [l, c] of [["min", r], ["max", s], ["step", i]])
    c != null && o.setAttribute(l, String(c));
  return o.addEventListener("change", (l) => a(l.detail.value, o)), o;
}
async function Ys(e, t) {
  const { client: n, instance: r, widgets: s } = t, i = e.ownerDocument || globalThis.document, a = await n.getInstanceDef(r) || {}, o = a.$schema;
  if (!o) return null;
  const l = {};
  for (const [h, b] of Object.entries(a))
    h !== "$schema" && h !== "$v" && h !== "$rev" && (l[h] = b);
  const c = [], u = [], d = async (h, b) => {
    l[h] = b;
    try {
      await n.setInstanceDef(r, { ...l });
    } catch {
      return !1;
    }
    return e.dispatchEvent(new CustomEvent("xi-change", { detail: { key: h, value: b }, bubbles: !0 })), !0;
  }, f = (h, b) => {
    b.span && (h.style.gridColumn = `span ${b.span}`), b.rows && (h.style.gridRow = `span ${b.rows}`);
  }, y = (h, b) => {
    if (h) {
      if (h.type === "control") return w(h, b);
      if (h.type === "tabs" || h.children && h.children.some((x) => x.type === "tab"))
        return p(h, b);
      if (h.type === "grid") return v(h, b);
      if (h.type === "section") return m(h, b);
      for (const x of h.children || []) y(x, b);
    }
  }, p = (h, b) => {
    const x = (h.children || []).filter((k) => k.type === "tab"), _ = i.createElement("div");
    _.className = "xi-tabs";
    const E = i.createElement("div");
    E.className = "xi-tabbar";
    const C = [];
    x.forEach((k, S) => {
      const T = i.createElement("button");
      T.className = "xi-tab", T.type = "button", T.textContent = k.title || `Tab ${S + 1}`;
      const N = i.createElement("div");
      N.className = "xi-tabpanel", N.style.display = S === 0 ? "" : "none", S === 0 && T.classList.add("active"), T.addEventListener("click", () => {
        C.forEach(($, M) => {
          $.panel.style.display = M === S ? "" : "none", $.btn.classList.toggle("active", M === S);
        });
      });
      for (const $ of k.children || []) y($, N);
      E.appendChild(T), _.appendChild(N), C.push({ btn: T, panel: N });
    }), _.insertBefore(E, _.firstChild), b.appendChild(_);
  }, v = (h, b) => {
    const x = i.createElement("div");
    x.className = "xi-grid", x.style.display = "grid", x.style.gridTemplateColumns = `repeat(${h.columns || 12}, 1fr)`;
    for (const _ of h.children || []) y(_, x);
    b.appendChild(x);
  }, m = (h, b) => {
    const x = i.createElement("section");
    if (x.className = "xi-section", h.collapsed && (x.dataset.collapsed = "1"), h.title) {
      const E = i.createElement("h3");
      E.className = "xi-section-title", E.textContent = h.title, x.appendChild(E);
    }
    const _ = i.createElement("div");
    _.className = "xi-section-body";
    for (const E of h.children || []) y(E, _);
    x.appendChild(_), f(x, h), b.appendChild(x);
  }, w = (h, b) => {
    const x = h.widget, _ = s && x in s ? s[x] : Ei.get(x) ?? (x === "geom" ? xf : void 0);
    if (typeof _ == "function") {
      const T = _(h, { doc: i, client: n, instance: r, state: l, pushDef: d }), N = T && T.el ? T : { el: T };
      if (!N.el) return;
      f(N.el, h), b.appendChild(N.el), N.update && c.push({ update: N.update }), N.destroy && u.push(N.destroy);
      return;
    }
    const E = typeof _ == "string";
    if (!E && (x === "title" || x === "label")) {
      const T = i.createElement(x === "title" ? "h4" : "p");
      T.className = x === "title" ? "xi-title" : "xi-label", T.textContent = h.label || "", f(T, h), b.appendChild(T);
      return;
    }
    if (!E && x === "divider") {
      const T = i.createElement("hr");
      T.className = "xi-divider", b.appendChild(T);
      return;
    }
    if (!E && x === "readout") {
      const T = i.createElement("div");
      T.className = "xi-readout";
      const N = i.createElement("div");
      N.className = "xi-readout-k", N.textContent = h.label || h.key || "";
      const $ = i.createElement("div");
      $.className = "xi-readout-v", $.textContent = String(l[h.key] ?? ""), T.appendChild(N), T.appendChild($), f(T, h), h.key && c.push({ el: $, key: h.key, readout: !0 }), b.appendChild(T);
      return;
    }
    if (!E && x === "view") {
      const T = i.createElement("div");
      T.className = "xi-view", h.channel && (T.dataset.channel = h.channel), h.label && T.setAttribute("label", h.label), f(T, h), b.appendChild(T);
      return;
    }
    if (!E && x === "button") {
      const T = i.createElement("button");
      T.className = "xi-button", T.type = "button", T.textContent = h.label || h.command || "", T.addEventListener("click", () => {
        n.exchangeInstance && n.exchangeInstance(r, { command: h.command });
      }), f(T, h), b.appendChild(T);
      return;
    }
    if (!E && x === "range") {
      const T = i.createElement("xi-range");
      h.label && T.setAttribute("label", h.label);
      for (const [$, M] of [["min", h.min], ["max", h.max], ["step", h.step]])
        M != null && T.setAttribute($, String(M));
      h.sem && T.setAttribute("data-sem", h.sem), T.addEventListener("change", ($) => {
        const { low: M, high: U } = $.detail || {};
        h.key && M != null && (l[h.key] = M), h.key2 && U != null && (l[h.key2] = U), d(h.key, l[h.key]);
      });
      const N = i.createElement("div");
      N.className = "xi-control", N.appendChild(T), f(N, h), b.appendChild(N), h.key in l && (T.low = l[h.key]), h.key2 in l && (T.high = l[h.key2]), c.push({ el: T, key: h.key, key2: h.key2, range: !0 });
      return;
    }
    if (!E && !(x in la)) {
      const T = i.createElement("div");
      T.className = "xi-missing", T.style.cssText = "border:1px dashed #d97706;border-radius:6px;padding:8px 10px;font-size:12px;opacity:.85", T.textContent = `⚠ no component for widget "${x}"` + (h.key ? ` (key: ${h.key})` : "") + ` — wire it with registerWidget("${x}", …)`, f(T, h), b.appendChild(T);
      return;
    }
    const C = E ? _ : la[x], k = wf(i, C, {
      label: h.label,
      min: h.min,
      max: h.max,
      step: h.step
    }, (T) => d(h.key, T));
    h.sem && k.setAttribute("data-sem", h.sem), C !== `xi-${x}` && k.setAttribute("data-widget", x), x === "numpad" && k.setAttribute("numpad", "");
    const S = i.createElement("div");
    S.className = "xi-control", S.appendChild(k), f(S, h), b.appendChild(S), h.options != null && (k.options = h.options), h.key in l && (k.value = l[h.key]), c.push({ el: k, key: h.key });
  };
  return e.innerHTML = "", y(o, e), {
    async refresh() {
      const h = await n.getInstanceDef(r) || {};
      for (const [b, x] of Object.entries(h))
        b !== "$schema" && b !== "$v" && b !== "$rev" && (l[b] = x);
      for (const b of c) {
        if (b.update) {
          b.update(l);
          continue;
        }
        if (b.range) {
          b.key in l && (b.el.low = l[b.key]), b.key2 in l && (b.el.high = l[b.key2]);
          continue;
        }
        b.key in l && (b.readout ? b.el.textContent = String(l[b.key]) : b.el.value = l[b.key]);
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
const Ti = "1.0.0";
function Ks(e) {
  const t = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(String(e ?? "").trim());
  return t && { n: [+t[1], +t[2], +t[3]], pre: t[4] };
}
const nt = (e, t) => e[0] - t[0] || e[1] - t[1] || e[2] - t[2];
function _f(e, t) {
  const n = Ks(e), r = Ks(t);
  if (!n || !r) return (n ? 1 : 0) - (r ? 1 : 0);
  const s = nt(n.n, r.n);
  return s || n.pre === r.pre ? s : !n.pre || !r.pre ? n.pre ? -1 : 1 : n.pre.localeCompare(r.pre, "en", { numeric: !0 });
}
function kf(e, t = Ti) {
  var s;
  const n = (s = Ks(t)) == null ? void 0 : s.n, r = String(e ?? "").trim().split(/\s+/);
  return !!n && r.every((i) => {
    const a = /^(\^|~|>=|<=|>|<|=)?(\d+)(?:\.(\d+))?(?:\.(\d+))?$/.exec(i);
    if (!a) return !1;
    const [o, l, c] = [a[2], a[3], a[4]].map((y) => y === void 0 ? void 0 : +y), u = [o, l ?? 0, c ?? 0], d = l === void 0 ? [o + 1, 0, 0] : [o, l + 1, 0], f = c === void 0 ? d : [o, l, c + 1];
    switch (a[1]) {
      case ">=":
        return nt(n, u) >= 0;
      case ">":
        return nt(n, f) >= 0;
      case "<":
        return nt(n, u) < 0;
      case "<=":
        return nt(n, f) < 0;
      case "~":
        return nt(n, u) >= 0 && nt(n, d) < 0;
      case "^":
        return nt(n, u) >= 0 && nt(n, o ? [o + 1, 0, 0] : d) < 0;
      default:
        return nt(n, u) >= 0 && nt(n, f) < 0;
    }
  });
}
const ca = (e) => {
  if (typeof e != "string") return e;
  try {
    return JSON.parse(e);
  } catch {
    return e;
  }
};
function sl({ client: e, instance: t }) {
  return Object.freeze({
    hostApi: Ti,
    instance: t,
    client: Object.freeze({
      getInstanceDef: async (n) => ca(await e.getInstanceDef(n)),
      setInstanceDef: (n, r) => e.setInstanceDef(n, r),
      exchangeInstance: async (n, r) => ca(await (e.exchangeInstance ? e.exchangeInstance(n, r) : e.exchange(n, r)))
    })
  });
}
function Ef(e, t = Ti) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    n.has(r.name) || n.set(r.name, { candidates: [], problems: [], warning: "" });
    const s = n.get(r.name), i = r.error || !r.pletApi && "it does not say which host API it needs (pletApi)" || !kf(r.pletApi, t) && `needs host API ${r.pletApi}, this client has ${t}`;
    i ? s.problems.push(es(`${jr(r)}: ${i}`)) : s.candidates.push(r);
  }
  for (const r of n.values()) {
    const s = r.candidates;
    s.sort((i, a) => _f(a.version, i.version)), s.length > 1 && (r.warning = `More than one package brings the plet "${s[0].name}". Using ${jr(s[0])}; not used: ${s.slice(1).map(jr).join(", ")}.`);
  }
  return n;
}
const es = (e) => String(e).replace(/[.\s]*$/, "."), jr = (e) => `${e.name}${e.version ? " " + e.version : ""}${e.package ? ` (package ${e.package})` : ""}`;
async function Tf(e, t) {
  const { pluginlets: n = [], source: r, onMissing: s, onWarning: i = (m) => console.warn(`[pluginlet] ${m}`) } = t, a = e.ownerDocument || globalThis.document, o = sl(t), l = t.registry || await Cf();
  let c = /* @__PURE__ */ new Map(), u = "";
  if (r && n.length)
    try {
      c = Ef(await r.list());
    } catch (m) {
      u = `The plets of the packages could not be read: ${Cr(m)}`;
    }
  async function d(m, w) {
    const { candidates: h = [], problems: b = [], warning: x } = c.get(m) ?? {}, _ = [...b];
    x && i(x);
    const E = h.map((k) => ({
      what: jr(k),
      load: async () => {
        const S = await import(
          /* @vite-ignore */
          await r.url(k)
        );
        if (typeof S.mount != "function") throw new Error("the module does not export mount(el, ctx)");
        return S.mount;
      }
    }));
    Object.hasOwn(l, m) && E.push({ what: "the built-in version", load: async () => l[m] });
    const C = (k) => {
      i(k), w.prepend(il(a, k));
    };
    for (const { what: k, load: S } of E) {
      const T = a.createElement("div");
      w.appendChild(T);
      try {
        const N = await (await S())(T, o);
        return _.length && C(`${_.join(" ")} Using ${k} instead.`), N || T.remove(), { panel: N };
      } catch (N) {
        T.remove(), _.push(`${k} failed: ${Cr(N)}`);
      }
    }
    return _.length || (s == null || s(m), _.push(`No UI for the plet "${m}" was found.`, u || (r == null ? void 0 : r.note) || "")), C(_.filter(Boolean).join(" ")), { failed: !0 };
  }
  const f = n.map((m) => {
    const w = a.createElement("div");
    return w.className = "xi-plet", w.dataset.pluginlet = m, e.appendChild(w), w;
  }), y = await Promise.all(n.map((m, w) => d(m, f[w]))), p = [], v = [];
  return y.forEach((m, w) => {
    m.panel ? p.push({ name: n[w], panel: m.panel }) : m.failed ? v.push(n[w]) : f[w].firstChild || f[w].remove();
  }), {
    mounted: p,
    failed: v,
    // One plet's error must not stop the others.
    async refresh() {
      var m;
      for (const { name: w, panel: h } of p)
        try {
          await ((m = h.refresh) == null ? void 0 : m.call(h));
        } catch (b) {
          i(`${w}.refresh(): ${Cr(b)}`);
        }
    },
    destroy() {
      var m;
      for (const { name: w, panel: h } of p)
        try {
          (m = h.destroy) == null || m.call(h);
        } catch (b) {
          i(`${w}.destroy(): ${Cr(b)}`);
        }
      e.innerHTML = "";
    }
  };
}
const Cr = (e) => es((e == null ? void 0 : e.message) ?? e);
function il(e, t) {
  const n = e.createElement("div");
  return n.className = "xi-plet-notice", n.setAttribute("role", "status"), n.textContent = t, n.style.cssText = "margin:0 0 10px;padding:6px 10px;border:1px solid var(--xi-border,#ccc);border-left:4px solid var(--xi-warn,#d97706);font:var(--xi-font,13px system-ui,sans-serif);overflow-wrap:anywhere", n;
}
let Vn = null;
async function Cf() {
  if (Vn) return Vn;
  try {
    ({ PLUGINLET_UI: Vn } = await Promise.resolve().then(() => Mh));
  } catch {
    Vn = {};
  }
  return Vn;
}
const Sf = {
  slider: "xi-slider",
  number: "xi-number",
  toggle: "xi-toggle",
  radio: "xi-radio",
  dropdown: "xi-dropdown",
  text: "xi-text"
};
function al(e, t, n) {
  const r = Sf[t.type] || "xi-number", s = e.createElement(r);
  t.label && s.setAttribute("label", t.label);
  for (const i of ["min", "max", "step"]) t[i] != null && s.setAttribute(i, String(t[i]));
  return s.addEventListener("change", (i) => n(i.detail.value, s)), s;
}
function Nf(e, { section: t = "Config", tag: n = "control" } = {}) {
  const r = [];
  for (const [s, i] of Object.entries(e || {})) {
    if (s.startsWith("$")) continue;
    let a = "number";
    if (typeof i == "boolean") a = "toggle";
    else if (typeof i == "string") a = "text";
    else if (typeof i == "number") a = "number";
    else continue;
    r.push({ type: a, key: s, label: s });
  }
  return r.length ? [{ section: t, tag: n, controls: r }] : [];
}
async function ua(e, t) {
  const { client: n, instance: r, sectionFilter: s } = t, i = e.ownerDocument || globalThis.document, a = await n.getInstanceDef(r) || {}, o = Object.fromEntries(Object.entries(a).filter(([u]) => !u.startsWith("$"))), l = t.descriptor && t.descriptor.length ? t.descriptor : Nf(a), c = [];
  e.innerHTML = "";
  for (const u of l) {
    if (s && !s(u)) continue;
    const d = i.createElement("section");
    if (d.className = "xi-section", d.dataset.tag = u.tag || "control", u.section) {
      const f = i.createElement("h3");
      f.className = "xi-section-title", f.textContent = u.section, d.appendChild(f);
    }
    for (const f of u.controls || []) {
      const y = al(i, f, async (v) => {
        o[f.key] = v;
        try {
          await n.setInstanceDef(r, { ...o });
        } catch {
        }
        e.dispatchEvent(new CustomEvent("xi-change", { detail: { key: f.key, value: v }, bubbles: !0 }));
      }), p = i.createElement("div");
      p.className = "xi-control", p.appendChild(y), d.appendChild(p), f.options != null && (y.options = f.options), f.key in o && (y.value = o[f.key]), c.push({ el: y, key: f.key });
    }
    e.appendChild(d);
  }
  return {
    // Re-read the def from the backend and push values back into the controls.
    async refresh() {
      const u = await n.getInstanceDef(r) || {};
      Object.assign(o, u);
      for (const { el: d, key: f } of c) f in o && (d.value = o[f]);
    },
    destroy() {
      e.innerHTML = "";
    }
  };
}
function Af(e = []) {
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
function jh(e, t) {
  const { client: n, params: r, section: s = "Parameters", values: i = {} } = t, a = e.ownerDocument || globalThis.document, o = Af(r), l = { ...i };
  for (const d of o) !(d.key in l) && d.default !== void 0 && (l[d.key] = d.default);
  const c = [];
  e.innerHTML = "";
  const u = a.createElement("section");
  if (u.className = "xi-section", u.dataset.tag = "param", s) {
    const d = a.createElement("h3");
    d.className = "xi-section-title", d.textContent = s, u.appendChild(d);
  }
  for (const d of o) {
    const f = al(a, d, async (p) => {
      l[d.key] = p;
      try {
        await n.setParam(d.key, p);
      } catch {
      }
      e.dispatchEvent(new CustomEvent("xi-param", { detail: { name: d.key, value: p }, bubbles: !0 }));
    }), y = a.createElement("div");
    y.className = "xi-control", y.appendChild(f), u.appendChild(y), d.options != null && (f.options = d.options), d.key in l && (f.value = l[d.key]), c.push({ el: f, key: d.key });
  }
  return e.appendChild(u), {
    setValues(d) {
      Object.assign(l, d);
      for (const { el: f, key: y } of c) y in l && (f.value = l[y]);
    },
    values() {
      return { ...l };
    },
    destroy() {
      e.innerHTML = "";
    }
  };
}
const $f = `
  .xi-panel { display:grid; grid-template-columns:minmax(0,1fr); gap:12px; overflow-wrap:anywhere; container-type:inline-size; }
  .xi-panel > :empty { display:none; }
  .xi-panel .xi-plet + .xi-plet { margin-top:20px; }
  .xi-panel .xi-tabbar { display:flex; flex-wrap:wrap; gap:2px; margin-bottom:14px; border-bottom:1px solid var(--xi-border,#ccc); }
  .xi-panel .xi-tab { padding:6px 12px; font:inherit; color:var(--xi-muted,inherit); background:none; border:0;
    border-bottom:2px solid transparent; cursor:pointer; }
  .xi-panel .xi-tab.active { color:inherit; border-bottom-color:var(--xi-accent,#3b82f6); }
  .xi-panel .xi-grid { gap:14px 16px; margin-bottom:14px; }
  .xi-panel .xi-grid > *, .xi-panel .xi-control { min-width:0; }
  .xi-panel .xi-section { margin-bottom:18px; }
  .xi-panel .xi-section-title, .xi-panel .xi-title { margin:0 0 10px; font-size:1.05em; font-weight:600; }
  .xi-panel .xi-section > .xi-control, .xi-panel .xi-section-body > .xi-control { margin-bottom:10px; }
  .xi-panel .xi-label, .xi-panel .xi-readout-k { margin:0; color:var(--xi-muted,inherit); }
  .xi-panel .xi-divider { width:100%; border:0; border-top:1px solid var(--xi-border,#ccc); }
  .xi-panel .xi-button { padding:5px 14px; font:inherit; color:var(--xi-btn-fg,#fff); background:var(--xi-btn-bg,#2563eb);
    border:1px solid var(--xi-border,transparent); border-radius:3px; cursor:pointer; }
  .xi-panel :is(.xi-tab, .xi-button):focus-visible { outline:2px solid var(--xi-accent,#3b82f6); outline-offset:1px; }
  @container (max-width: 480px) { .xi-panel .xi-grid { grid-template-columns:1fr !important; }
    .xi-panel .xi-grid > * { grid-column:auto !important; } }
`;
async function Mf(e, t) {
  var y;
  if (!((y = t.pluginlets) != null && y.length)) return await Ys(e, t) || ua(e, t);
  const n = e.ownerDocument || globalThis.document, r = e.appendChild(n.createElement("style"));
  r.textContent = $f, e.classList.add("xi-panel");
  const [s, i, a] = [0, 0, 0].map(() => e.appendChild(n.createElement("div")));
  let o = null;
  const l = (p) => s.replaceChildren(...p ? [il(n, p)] : []), c = sl(t), u = {
    ...c.client,
    async setInstanceDef(p, v) {
      var m;
      try {
        const w = await c.client.setInstanceDef(p, v);
        return l(""), w;
      } catch (w) {
        throw l(es(`Not saved: ${(w == null ? void 0 : w.message) ?? w}`)), (m = o == null ? void 0 : o.refresh) == null || m.call(o), w;
      }
    }
  }, d = { ...t, client: u }, f = await Tf(i, d);
  if (o = f, !f.mounted.length)
    try {
      o = await Ys(a, d) || await ua(a, d), a.firstChild || (a.textContent = "This instance has no settings to show.");
    } catch (p) {
      l(es(`The settings could not be read: ${(p == null ? void 0 : p.message) ?? p}`));
    }
  return {
    mounted: f.mounted,
    failed: f.failed,
    refresh: () => {
      var p;
      return (p = o == null ? void 0 : o.refresh) == null ? void 0 : p.call(o);
    },
    destroy() {
      var p;
      f.destroy(), o !== f && ((p = o == null ? void 0 : o.destroy) == null || p.call(o)), e.innerHTML = "";
    }
  };
}
const da = -(2n ** 63n), fa = 2n ** 63n - 1n, ha = 2n ** 64n - 1n, Of = 64, If = 2146959360, Lf = 0;
class Rf {
  constructor(t, n) {
    this.code = t, this.data = n;
  }
}
class ol extends Error {
  constructor(t) {
    super(t), this.name = new.target.name;
  }
}
class ll extends ol {
}
class Pf extends ll {
}
class Ot extends ol {
}
class Xn extends Ot {
}
class Df extends Ot {
}
class pa extends Ot {
}
class ma extends Ot {
}
class Ff extends Ot {
}
new TextEncoder();
function ga(e, t) {
  const n = Number(e >> 32n & 0xffffffffn), r = Number(e & 0xffffffffn);
  t.u32(n), t.u32(r);
}
function ba(e, t) {
  if (t.u8(203), Number.isNaN(e)) {
    t.u32(If), t.u32(Lf);
    return;
  }
  const n = new DataView(new ArrayBuffer(8));
  n.setFloat64(0, e, !1), t.bytes(new Uint8Array(n.buffer));
}
function Bf(e, { maxDepth: t = Of, allowExt: n = [] } = {}) {
  const r = new zf(e, t, new Set(n)), s = r.readValue(0);
  if (r.off !== r.b.length)
    throw new Df(`${r.b.length - r.off} trailing byte(s) after the top-level value`);
  return s;
}
const jf = new TextDecoder("utf-8", { fatal: !1 });
class zf {
  constructor(t, n, r) {
    this.b = t, this.dv = new DataView(t.buffer, t.byteOffset, t.byteLength), this.off = 0, this.maxDepth = n, this.allowExt = r;
  }
  _remaining() {
    return this.b.length - this.off;
  }
  _need(t) {
    if (t < 0 || this.off + t > this.b.length)
      throw new Xn(`need ${t} byte(s) at offset ${this.off} but only ${this._remaining()} remain`);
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
    if (t > this.maxDepth) throw new pa(`nesting exceeded maxDepth=${this.maxDepth}`);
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
        throw new Ot("0xc1 is not a valid msgpack byte");
      default:
        throw new Ot(`unsupported msgpack byte 0x${n.toString(16)}`);
    }
  }
  _readStr(t) {
    const n = this._need(t);
    return jf.decode(this.b.subarray(n, n + t));
  }
  _readBin(t) {
    const n = this._need(t);
    return this.b.slice(n, n + t);
  }
  _readExt(t) {
    const n = Number(this._int(1)), r = this._need(t);
    if (!this.allowExt.has(n)) throw new Ff(`ext type ${n} rejected (not in allowExt)`);
    return new Rf(n, this.b.slice(r, r + t));
  }
  _readArray(t, n) {
    if (t > this._remaining())
      throw new Xn(`array claims ${t} element(s) but only ${this._remaining()} byte(s) remain`);
    const r = new Array(t);
    for (let s = 0; s < t; s++) r[s] = this.readValue(n + 1);
    return r;
  }
  _readMap(t, n) {
    if (t > Math.floor(this._remaining() / 2))
      throw new Xn(`map claims ${t} pair(s) but only ${this._remaining()} byte(s) remain`);
    const r = {};
    for (let s = 0; s < t; s++) {
      const i = this.readValue(n + 1);
      if (typeof i != "string") throw new ma(`canonical map keys must be string, got ${typeof i}`);
      r[i] = this.readValue(n + 1);
    }
    return r;
  }
  // ---- transcode: read one value, re-emit canonically, preserving type ----
  transcodeValue(t, n) {
    if (t > this.maxDepth) throw new pa(`nesting exceeded maxDepth=${this.maxDepth}`);
    const r = this._u8();
    if (r <= 127) {
      dt(BigInt(r), n);
      return;
    }
    if (r >= 224) {
      dt(BigInt(r - 256), n);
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
      Gn(this._strBytes(r & 31), n);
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
        ys(this._readBin(Number(this._uint(1))), n);
        return;
      case 197:
        ys(this._readBin(Number(this._uint(2))), n);
        return;
      case 198:
        ys(this._readBin(Number(this._uint(4))), n);
        return;
      case 202: {
        const s = this._need(4);
        ba(this.dv.getFloat32(s, !1), n);
        return;
      }
      case 203: {
        const s = this._need(8);
        ba(this.dv.getFloat64(s, !1), n);
        return;
      }
      case 204:
        dt(this._uint(1), n);
        return;
      case 205:
        dt(this._uint(2), n);
        return;
      case 206:
        dt(this._uint(4), n);
        return;
      case 207:
        dt(this._uint(8), n);
        return;
      case 208:
        dt(this._int(1), n);
        return;
      case 209:
        dt(this._int(2), n);
        return;
      case 210:
        dt(this._int(4), n);
        return;
      case 211:
        dt(this._int(8), n);
        return;
      case 217:
        Gn(this._strBytes(Number(this._uint(1))), n);
        return;
      case 218:
        Gn(this._strBytes(Number(this._uint(2))), n);
        return;
      case 219:
        Gn(this._strBytes(Number(this._uint(4))), n);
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
        throw new Ot("0xc1 is not a valid msgpack byte");
      default:
        throw new Ot(`unsupported msgpack byte 0x${r.toString(16)}`);
    }
    throw new ll("the default canonical writer cannot emit ext types");
  }
  _strBytes(t) {
    const n = this._need(t);
    return this.b.slice(n, n + t);
  }
  _transArray(t, n, r) {
    if (t > this._remaining())
      throw new Xn(`array claims ${t} element(s) but only ${this._remaining()} byte(s) remain`);
    r.u8(221), r.u32(t);
    for (let s = 0; s < t; s++) this.transcodeValue(n + 1, r);
  }
  _transMap(t, n, r) {
    if (t > Math.floor(this._remaining() / 2))
      throw new Xn(`map claims ${t} pair(s) but only ${this._remaining()} byte(s) remain`);
    r.u8(223), r.u32(t);
    for (let s = 0; s < t; s++) {
      const i = this._u8();
      let a;
      if (i >= 160 && i <= 191) a = this._strBytes(i & 31);
      else if (i === 217) a = this._strBytes(Number(this._uint(1)));
      else if (i === 218) a = this._strBytes(Number(this._uint(2)));
      else if (i === 219) a = this._strBytes(Number(this._uint(4)));
      else throw new ma(`canonical map keys must be string (marker 0x${i.toString(16)})`);
      Gn(a, r), this.transcodeValue(n + 1, r);
    }
  }
}
function dt(e, t) {
  if (e >= da && e <= fa) {
    t.u8(211);
    const n = e < 0n ? (1n << 64n) + e : e;
    ga(n, t);
  } else if (e > fa && e <= ha)
    t.u8(207), ga(e, t);
  else
    throw new Pf(`integer ${e} is outside the canonical range [${da}, ${ha}]`);
}
function Gn(e, t) {
  t.u8(219), t.u32(e.length), t.bytes(e);
}
function ys(e, t) {
  t.u8(198), t.u32(e.length), t.bytes(e);
}
const Wf = {
  u8: { size: 1, read: (e, t) => e.getUint8(t) },
  u16: { size: 2, read: (e, t) => e.getUint16(t, !0) },
  i32: { size: 4, read: (e, t) => e.getInt32(t, !0) },
  f32: { size: 4, read: (e, t) => e.getFloat32(t, !0) },
  f64: { size: 8, read: (e, t) => e.getFloat64(t, !0) }
};
function wr(e) {
  if (e instanceof DataView) return e;
  if (e instanceof ArrayBuffer) return new DataView(e);
  if (ArrayBuffer.isView(e)) return new DataView(e.buffer, e.byteOffset, e.byteLength);
  throw new Error("payload must be an ArrayBuffer / TypedArray / DataView");
}
function cl(e, t, n) {
  const r = Wf[t];
  if (!r) throw new Error(`readScalars: unsupported dt "${t}"`);
  const s = wr(e);
  if (s.byteLength < n * r.size) throw new Error("readScalars: payload shorter than count*elem_size");
  const i = new Float64Array(n);
  for (let a = 0; a < n; a++) i[a] = r.read(s, a * r.size);
  return i;
}
function ul(e, t) {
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
function ws(e, t, n) {
  return e + (t - e) * n;
}
function va(e, t) {
  const n = Math.min(1, Math.max(0, t)) * (e.length - 1), r = Math.floor(n), s = n - r, i = e[r], a = e[Math.min(e.length - 1, r + 1)];
  return [Math.round(ws(i[0], a[0], s)), Math.round(ws(i[1], a[1], s)), Math.round(ws(i[2], a[2], s))];
}
const Hf = [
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
], Uf = [[0, 0, 131], [0, 60, 170], [5, 255, 255], [255, 255, 0], [250, 0, 0], [128, 0, 0]], xa = {
  gray: (e) => {
    const t = Math.round(Math.min(1, Math.max(0, e)) * 255);
    return [t, t, t];
  },
  viridis: (e) => va(Hf, e),
  jet: (e) => va(Uf, e)
};
function qf(e, t, n, r) {
  const s = wr(e);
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
function Vf(e, t, n, r, { range: s, colormap: i = "viridis" } = {}) {
  const a = cl(e, r, t * n), { norm: o, min: l, max: c } = ul(a, s), u = xa[i] || xa.viridis, d = new Uint8ClampedArray(t * n * 4);
  for (let f = 0; f < t * n; f++) {
    const [y, p, v] = u(o[f]), m = f * 4;
    d[m] = y, d[m + 1] = p, d[m + 2] = v, d[m + 3] = 255;
  }
  return { rgba: d, min: l, max: c };
}
function Xf(e, { width: t, height: n, range: r, pad: s = 2 } = {}) {
  const i = e.length, { norm: a } = ul(e, r), o = Math.max(1, t - 2 * s), l = Math.max(1, n - 2 * s), c = new Array(i);
  for (let u = 0; u < i; u++) {
    const d = s + (i === 1 ? o / 2 : u / (i - 1) * o), f = s + (1 - a[u]) * l;
    c[u] = [d, f];
  }
  return c;
}
function Gf(e) {
  const t = e.w | 0, n = e.h | 0;
  return e.n ? e.n | 0 : n === 1 ? t : t === 1 ? n : Math.max(t, n);
}
function Yf(e, { w: t = 1, h: n = 1, vw: r = t, vh: s = n } = {}) {
  const i = r / t, a = s / n, o = (c, u) => [c * i, u * a], l = [];
  for (const c of e || []) {
    const u = c.color || "#39f";
    if (c.type === "point") {
      const [d, f] = o(c.x, c.y);
      l.push({ type: "point", x: d, y: f, r: c.r || 3, color: u });
    } else if (c.type === "box") {
      const [d, f] = o(c.x, c.y);
      l.push({ type: "box", x: d, y: f, w: c.w * i, h: c.h * a, color: u });
    } else c.type === "polyline" && l.push({ type: "polyline", points: (c.points || []).map(([d, f]) => o(d, f)), closed: !!c.closed, color: u });
  }
  return l;
}
function Kf(e) {
  const t = e && typeof e == "object" && !Array.isArray(e) ? e : e instanceof Map ? Object.fromEntries(e) : { value: e }, n = (r) => r === null || typeof r != "object" ? String(r) : JSON.stringify(r);
  return Object.entries(t).map(([r, s]) => [r, n(s)]);
}
function Jf(e, t = 16) {
  const n = wr(e), r = Math.min(t, n.byteLength), s = [];
  for (let i = 0; i < r; i++) s.push(n.getUint8(i).toString(16).padStart(2, "0"));
  return s.join(" ") + (n.byteLength > r ? " …" : "");
}
function Zf(e, t) {
  const n = t ? wr(t).byteLength : 0;
  return { type: e && e.t || "unknown", size: n, preview: t ? Jf(t) : "" };
}
function Qf(e = {}) {
  if (e.render && dl[e.render]) return e.render;
  if (e.render === "table") return "table";
  const t = e.t, n = e.dt;
  if (t === "xi/image") {
    if (n === "u8") return "image";
    if (n === "f32" || n === "u16" || n === "f64")
      return e.h === 1 || e.w === 1 ? "profile" : "heatmap";
  }
  return "hex";
}
function Sr(e, t, n) {
  const s = (e.ownerDocument || globalThis.document).createElement("canvas");
  return s.width = t, s.height = n, e.innerHTML = "", e.appendChild(s), s;
}
function ya(e, t, n, r) {
  const s = e.getContext && e.getContext("2d");
  if (!s || !s.putImageData) return !1;
  const i = e.ownerDocument || globalThis.document, a = s.createImageData ? s.createImageData(n, r) : new i.defaultView.ImageData(n, r);
  return a.data.set(t), s.putImageData(a, 0, 0), !0;
}
const dl = {
  image(e, { desc: t, payload: n }) {
    const { w: r, h: s, c: i = 1 } = t, a = qf(n, r, s, i);
    return ya(Sr(e, r, s), a, r, s), { kind: "image", w: r, h: s, c: i };
  },
  heatmap(e, { desc: t, payload: n }) {
    const { w: r, h: s, dt: i = "f32" } = t, { rgba: a, min: o, max: l } = Vf(n, r, s, i, { range: t.range, colormap: t.colormap });
    return ya(Sr(e, r, s), a, r, s), { kind: "heatmap", w: r, h: s, min: o, max: l, colormap: t.colormap || "viridis" };
  },
  profile(e, { desc: t, payload: n }) {
    const r = Gf(t), s = cl(n, t.dt || "f32", r), i = t.width || 240, a = t.height || 80, o = Xf(s, { width: i, height: a, range: t.range }), l = Sr(e, i, a), c = l.getContext && l.getContext("2d");
    return c && c.beginPath && (c.strokeStyle = t.color || "#39f", c.beginPath(), o.forEach(([u, d], f) => f ? c.lineTo(u, d) : c.moveTo(u, d)), c.stroke()), { kind: "profile", n: r, points: o };
  },
  overlay(e, { desc: t, refs: n = {} }) {
    const { w: r = 1, h: s = 1 } = t, i = t.width || r, a = t.height || s, o = Yf(t.shapes, { w: r, h: s, vw: i, vh: a }), l = Sr(e, i, a), c = l.getContext && l.getContext("2d");
    if (c && c.beginPath) {
      const u = t.image && n[t.image];
      u && c.drawImage && c.drawImage(u, 0, 0, i, a);
      for (const d of o)
        c.strokeStyle = d.color, c.fillStyle = d.color, c.beginPath(), d.type === "point" ? (c.arc(d.x, d.y, d.r, 0, Math.PI * 2), c.fill()) : d.type === "box" ? c.strokeRect(d.x, d.y, d.w, d.h) : d.type === "polyline" && (d.points.forEach(([f, y], p) => p ? c.lineTo(f, y) : c.moveTo(f, y)), d.closed && c.closePath(), c.stroke());
    }
    return { kind: "overlay", ops: o };
  },
  table(e, { desc: t, payload: n }) {
    let r = t.value;
    if (n)
      try {
        r = Bf(n instanceof Uint8Array ? n : new Uint8Array(wr(n).buffer));
      } catch {
      }
    const s = Kf(r ?? t), i = e.ownerDocument || globalThis.document;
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
    const r = Zf(t, n), s = e.ownerDocument || globalThis.document;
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
function zh(e, t) {
  const n = Qf(t.desc || {});
  return dl[n](e, t);
}
function Wh(e, t) {
  return { note: t, list: async () => e, url: async (n) => n.url };
}
async function fl(e, t) {
  const n = [];
  let r = t.sha256;
  for (let s = 0; s != null; ) {
    const i = await e.cmd("get_asset", { ...t, offset: s, ...r && { sha256: r } });
    if (typeof (i == null ? void 0 : i.bytes) != "string") throw new Error("the backend sent no content");
    n.push(Uint8Array.from(atob(i.bytes), (a) => a.charCodeAt(0))), r = i.sha256, s = i.next_offset;
  }
  return { blob: new Blob(n), sha256: r };
}
function eh(e, t = [], n = nh) {
  return {
    async list() {
      const r = /* @__PURE__ */ new Set(), s = t.filter((i) => i.ok === !1 ? !0 : r.has(i.name) ? !1 : r.add(i.name));
      return (await Promise.all(s.map((i) => Promise.all((i.plets ?? []).map((a) => th(e, i, a)))))).flat();
    },
    url: (r) => n(r.sha256, async () => (await fl(e, { package: r.package, name: r.file, sha256: r.sha256 })).blob)
  };
}
const _s = (...e) => e.join("/").split(/[\\/]+/).filter((t) => t && t !== ".").join("/");
async function th(e, t, n) {
  var i, a;
  const r = _s(n), s = { name: r.split("/").pop(), version: "", package: t.name };
  try {
    if (t.ok === !1) throw new Error(`its package has an error: ${((i = t.errors) == null ? void 0 : i[0]) ?? "not loaded"}`);
    const o = await (await fl(e, { package: t.name, name: _s(r, "pluginlet.json") })).blob.text(), l = JSON.parse(o);
    if (typeof l.name == "string" && l.name && (s.name = l.name), s.version = typeof l.version == "string" ? l.version : "", s.pletApi = l.pletApi, typeof ((a = l.ui) == null ? void 0 : a.artifact) != "string" || !l.ui.artifact) throw new Error("it has no prebuilt UI (ui.artifact in pluginlet.json)");
    s.file = _s(r, l.ui.artifact), s.sha256 = (await e.cmd("get_asset", { package: t.name, name: s.file, length: 0 })).sha256;
  } catch (o) {
    s.error = String((o == null ? void 0 : o.message) ?? o).replace(/^get_asset: /, "");
  }
  return s;
}
const Nr = /* @__PURE__ */ new Map();
function nh(e, t) {
  if (!Nr.has(e)) {
    const n = t().then((r) => URL.createObjectURL(new Blob([r], { type: "text/javascript" })));
    Nr.set(e, n), n.catch(() => Nr.delete(e));
  }
  return Nr.get(e);
}
function rh(e, t = {}) {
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
    hitTest(d, f) {
      return u.hitTest(d, f);
    },
    destroy() {
      u.remove();
    }
  };
}
function sh(e, t) {
  return { type: "viewport", channel: e, x: t.x | 0, y: t.y | 0, w: t.w | 0, h: t.h | 0 };
}
function ih(e, t, n, r = {}) {
  if (!n) return null;
  const s = r.viewportThrottleMs ?? 100, i = document.createElement("canvas");
  i.style.width = "100%", i.style.height = "100%", i.style.display = "block", e.appendChild(i);
  const a = i.getContext("2d");
  let o = 0, l = 0, c = { x: 0, y: 0, w: 0, h: 0 }, u = 0, d = null;
  const f = () => {
    d = null, !(c.w <= 0 || c.h <= 0) && (u = wa(), n.send(sh(t, c)));
  }, y = () => {
    if (d !== null) return;
    const C = Math.max(0, s - (wa() - u));
    d = window.setTimeout(f, C);
  };
  let p = 0;
  const v = (C, k) => {
    const S = ++p;
    if (!C) {
      a.clearRect(0, 0, i.width, i.height), e.dataset.noImage = "";
      return;
    }
    delete e.dataset.noImage;
    const T = new Blob([C], { type: "image/jpeg" }), N = URL.createObjectURL(T), $ = new Image();
    $.onload = () => {
      if (URL.revokeObjectURL(N), S !== p) return;
      const M = (k == null ? void 0 : k.w) ?? (o || $.naturalWidth), U = (k == null ? void 0 : k.h) ?? (l || $.naturalHeight);
      o !== M || l !== U ? (o = M, l = U, c = (k == null ? void 0 : k.crop) ?? { x: 0, y: 0, w: M, h: U }) : k && d === null && !h && (c = k.crop), i.width = $.naturalWidth, i.height = $.naturalHeight, a.drawImage($, 0, 0);
    }, $.onerror = () => URL.revokeObjectURL(N), $.src = N;
  }, m = (C, k, S) => {
    if (o === 0) return;
    const T = yn(c.w * S, Math.min(16, o), o), N = yn(c.h * S, Math.min(16, l), l), $ = C / i.clientWidth, M = k / i.clientHeight;
    c = {
      x: yn(c.x + (c.w - T) * $, 0, o - T),
      y: yn(c.y + (c.h - N) * M, 0, l - N),
      w: T,
      h: N
    }, y();
  }, w = (C) => {
    C.preventDefault(), m(C.offsetX, C.offsetY, C.deltaY > 0 ? 1.1 : 1 / 1.1);
  };
  let h = null;
  const b = (C) => h = { x: C.clientX, y: C.clientY }, x = () => h = null, _ = (C) => {
    if (!h || o === 0) return;
    const k = (C.clientX - h.x) / i.clientWidth * c.w, S = (C.clientY - h.y) / i.clientHeight * c.h;
    c = {
      ...c,
      x: yn(c.x - k, 0, o - c.w),
      y: yn(c.y - S, 0, l - c.h)
    }, h = { x: C.clientX, y: C.clientY }, y();
  };
  i.addEventListener("wheel", w, { passive: !1 }), i.addEventListener("mousedown", b), window.addEventListener("mouseup", x), window.addEventListener("mousemove", _);
  const E = n.onFrame(t, v);
  return () => {
    ++p, d !== null && window.clearTimeout(d), i.removeEventListener("wheel", w), i.removeEventListener("mousedown", b), window.removeEventListener("mouseup", x), window.removeEventListener("mousemove", _), E(), e.removeChild(i);
  };
}
function yn(e, t, n) {
  return e < t ? t : e > n ? n : e;
}
function wa() {
  return typeof performance < "u" ? performance.now() : Date.now();
}
var ah = /* @__PURE__ */ ne('<div class="stage svelte-1i8due5"><div class="box svelte-1i8due5"><span class="tag svelte-1i8due5"> </span></div></div>');
const oh = {
  hash: "svelte-1i8due5",
  code: `.stage.svelte-1i8due5 {position:relative;width:100%;aspect-ratio:16 / 9;background:linear-gradient(45deg, var(--xi-border, #2b3444) 1px, transparent 1px) 0 0 / 24px 24px,\r
      var(--xi-bg, #05070c);border:1px solid var(--xi-border, #2b3444);border-radius:6px;overflow:hidden;}.box.svelte-1i8due5 {position:absolute;border:2px solid var(--xi-accent, #3b82f6);background:color-mix(in srgb, var(--xi-accent, #3b82f6) 15%, transparent);border-radius:2px;}.tag.svelte-1i8due5 {position:absolute;right:2px;bottom:2px;font-size:10px;color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}`
};
function hl(e, t) {
  ve(t, !0), ke(e, oh);
  let n = R(t, "roi", 7), r = R(t, "img", 23, () => ({ w: 320, h: 180 }));
  const s = (u, d) => Math.max(0, Math.min(100, 100 * u / d));
  var i = {
    get roi() {
      return n();
    },
    set roi(u) {
      n(u), L();
    },
    get img() {
      return r();
    },
    set img(u = { w: 320, h: 180 }) {
      r(u), L();
    }
  }, a = ah(), o = W(a), l = W(o), c = W(l);
  return j(l), j(o), j(a), Z(
    (u, d, f, y) => {
      $o(o, `left:${u ?? ""}%; top:${d ?? ""}%;
              width:${f ?? ""}%; height:${y ?? ""}%`), fe(c, `${n().w ?? ""}×${n().h ?? ""}`);
    },
    [
      () => s(n().x, r().w),
      () => s(n().y, r().h),
      () => s(n().w, r().w),
      () => s(n().h, r().h)
    ]
  ), ee(e, a), xe(i);
}
Ee(hl, { roi: {}, img: {} }, [], [], { mode: "open" });
var lh = /* @__PURE__ */ ne('<div class="teach svelte-19tk5a0"><div class="head svelte-19tk5a0"><span class="title svelte-19tk5a0">Teach ROI</span> <span class="key svelte-19tk5a0"> </span></div> <!> <div class="fields svelte-19tk5a0"><xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper></div> <button class="apply svelte-19tk5a0">Apply ROI</button></div>', 2);
const ch = {
  hash: "svelte-19tk5a0",
  code: ".teach.svelte-19tk5a0 {display:grid;gap:10px;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-19tk5a0 {display:flex;justify-content:space-between;align-items:baseline;}.title.svelte-19tk5a0 {font-weight:600;}.key.svelte-19tk5a0 {font-size:10px;opacity:0.6;font-family:monospace;}.fields.svelte-19tk5a0 {display:grid;grid-template-columns:repeat(2, 1fr);gap:8px;}.apply.svelte-19tk5a0 {padding:8px;border-radius:7px;cursor:pointer;font-weight:600;color:#fff;background:var(--xi-accent, #3b82f6);border:none;}.apply.svelte-19tk5a0:disabled {opacity:0.35;cursor:default;}"
};
function pl(e, t) {
  var T;
  ve(t, !0), ke(e, ch);
  let n = R(t, "values", 7), r = R(t, "pushDef", 7), s = R(t, "node", 7);
  const i = ((T = s()) == null ? void 0 : T.key) || "roi", a = (N) => {
    const [$, M, U, D] = String(N ?? "").split(",").map(Number);
    return { x: $ || 0, y: M || 0, w: U || 120, h: D || 80 };
  };
  let o = /* @__PURE__ */ st(Mt(a(n()[i])));
  cs(() => {
    Ue(o, a(n()[i]), !0);
  });
  const l = () => `${F(o).x},${F(o).y},${F(o).w},${F(o).h}` !== String(n()[i] ?? ""), c = (N) => ($) => {
    Ue(o, { ...F(o), [N]: Number($.detail.value) || 0 }, !0);
  };
  var u = {
    get values() {
      return n();
    },
    set values(N) {
      n(N), L();
    },
    get pushDef() {
      return r();
    },
    set pushDef(N) {
      r(N), L();
    },
    get node() {
      return s();
    },
    set node(N) {
      s(N), L();
    }
  }, d = lh(), f = W(d), y = J(W(f), 2), p = W(y);
  j(y), j(f);
  var v = J(f, 2);
  hl(v, {
    get roi() {
      return F(o);
    }
  });
  var m = J(v, 2), w = W(m);
  de(w, "label", "X"), de(w, "min", "0"), de(w, "max", "320"), de(w, "step", "4"), Z(() => de(w, "value", F(o).x));
  var h = /* @__PURE__ */ Yt(() => c("x")), b = J(w, 2);
  de(b, "label", "Y"), de(b, "min", "0"), de(b, "max", "180"), de(b, "step", "4"), Z(() => de(b, "value", F(o).y));
  var x = /* @__PURE__ */ Yt(() => c("y")), _ = J(b, 2);
  de(_, "label", "W"), de(_, "min", "8"), de(_, "max", "320"), de(_, "step", "4"), Z(() => de(_, "value", F(o).w));
  var E = /* @__PURE__ */ Yt(() => c("w")), C = J(_, 2);
  de(C, "label", "H"), de(C, "min", "8"), de(C, "max", "180"), de(C, "step", "4"), Z(() => de(C, "value", F(o).h));
  var k = /* @__PURE__ */ Yt(() => c("h"));
  j(m);
  var S = J(m, 2);
  return j(d), Z(
    (N) => {
      fe(p, `def: ${i ?? ""}`), S.disabled = N;
    },
    [() => !l()]
  ), K("change", w, function(...N) {
    var $;
    ($ = F(h)) == null || $.apply(this, N);
  }), K("change", b, function(...N) {
    var $;
    ($ = F(x)) == null || $.apply(this, N);
  }), K("change", _, function(...N) {
    var $;
    ($ = F(E)) == null || $.apply(this, N);
  }), K("change", C, function(...N) {
    var $;
    ($ = F(k)) == null || $.apply(this, N);
  }), K("click", S, () => r()(i, `${F(o).x},${F(o).y},${F(o).w},${F(o).h}`)), ee(e, d), xe(u);
}
Xe(["change", "click"]);
Ee(pl, { values: {}, pushDef: {}, node: {} }, [], [], { mode: "open" });
function Hh() {
  yf("teach_panel", (e, { instance: t, state: n, pushDef: r }) => {
    const s = document.createElement("div"), i = Mt({ values: { ...n }, pushDef: r, node: e, instance: t }), a = bi(pl, { target: s, props: i });
    return {
      el: s,
      update: (o) => {
        i.values = { ...o };
      },
      // refresh → runes take it from here
      destroy: () => Co(a)
    };
  });
}
const ks = /* @__PURE__ */ new WeakMap();
let uh = 0;
function dh(e, t) {
  var o;
  let n = ks.get(e);
  if (!n) {
    const l = /* @__PURE__ */ new Set(), c = e.onBinary((u) => {
      const d = new Uint8Array(u);
      if (d[0] === 255 && d[1] === 216) {
        const y = [...l].filter((p) => p.binding.liveView === !0 && p instanceof bl);
        if (new Set(y.map((p) => p.binding.channel)).size === 1)
          for (const p of y) p.show({ values: {}, images: [{ key: p.binding.key, jpeg: d }] });
        return;
      }
      const f = Yo(d);
      if (f != null && f.channel) {
        if (f.v === 1)
          try {
            f.values = JSON.parse(f.json);
          } catch {
            return;
          }
        if (f.values)
          for (const y of l) f.channel === y.binding.channel && y.show(f);
      }
    });
    n = { cards: l, off: c }, ks.set(e, n);
  }
  n.cards.add(t);
  const r = (l) => e.exchange(t.binding.sink || "expose", {
    command: l,
    channels: [t.binding.channel],
    owner: t.owner,
    session: Vs(e)
  }), s = () => r("subscribe").catch(() => {
    n.cards.has(t) && t.message("hmi.pill.noSource");
  }), i = e.onOpen(s), a = e.onClose(() => t.message("hmi.pill.staleWaiting"));
  return ((o = e.ws) == null ? void 0 : o.readyState) === 1 && s(), () => {
    var l;
    i(), a(), n.cards.delete(t), n.cards.size || (n.off(), ks.delete(e)), ((l = e.ws) == null ? void 0 : l.readyState) === 1 && r("unsubscribe").catch(() => {
    });
  };
}
function ge(e, t) {
  const n = document.createElement(e);
  return t != null && (n.textContent = t), n;
}
class Ci extends HTMLElement {
  constructor() {
    super(...arguments);
    Q(this, "owner", "hmi-" + ++uh);
    // Only channel frames change these cards.
    Q(this, "revision", 0);
  }
  connectedCallback() {
    var n, r, s, i, a;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" }), this.locale = Wn(((n = this.config) == null ? void 0 : n.lang) || this.lang || navigator.language);
      const o = ge("header", ((r = this.config) == null ? void 0 : r.title) || ((s = this.binding) == null ? void 0 : s.key) || ((i = this.binding) == null ? void 0 : i.channel));
      (a = this.binding) != null && a.instance && o.append(ge("small", this.binding.instance)), this.body = ge("div"), this.body.className = "body", this.shadowRoot.append(ge("style", fh), o, this.body);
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
    this.message("hmi.pill.waiting"), this.client && ((n = this.binding) != null && n.channel) && (this.stop = dh(this.client, this));
  }
  feed() {
  }
  message(n) {
    this.revision++, this.body.replaceChildren(ge("span", Fe(this.locale, n)));
  }
  show(n) {
    const r = ++this.revision, { $origin: s, run_id: i } = n.values, a = i ?? (this.binding.seqIsRunId ? n.seq : void 0);
    s !== void 0 && s !== "live" && a != null && this.dispatchEvent(new CustomEvent("xi-nonlive", { bubbles: !0, detail: a })), this.render(n, r).catch(() => {
      r === this.revision && this.message("card.error");
    });
  }
}
const fh = `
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
function ml(e) {
  const { value: t, unit: n, min: r, max: s } = e && typeof e == "object" ? e : { value: e };
  if (!Number.isFinite(t) && typeof t != "string") return null;
  const i = Number.isFinite(r), a = Number.isFinite(s), o = Number.isFinite(t) && (i || a);
  return {
    text: String(t) + (typeof n == "string" && n ? " " + n : ""),
    limits: o ? i && a ? r + " – " + s : i ? "≥ " + r : "≤ " + s : "",
    state: o ? i && t < r || a && t > s ? "NG" : "OK" : ""
  };
}
function gl(e, t) {
  var r;
  const n = (r = e.report) == null ? void 0 : r.data;
  return t ? n && Object.hasOwn(n, t) ? n[t] : e[t] : n;
}
class hh extends Ci {
  async render({ values: t }) {
    const n = ml(gl(t, this.binding.key || "value"));
    if (!n) return this.message("card.empty");
    const r = ge("section");
    r.dataset.state = n.state, r.append(ge("strong", n.text)), n.state && r.append(ge("b", n.state + " · " + n.limits)), this.body.replaceChildren(r);
  }
}
class ph extends Ci {
  async render({ values: t }) {
    const n = gl(t, this.binding.key);
    if (!n || typeof n != "object" || ArrayBuffer.isView(n)) return this.message("card.empty");
    const r = ge("table"), s = r.createTHead().insertRow();
    for (const a of ["measure", "value", "limits", "status"]) s.append(ge("th", Fe(this.locale, "card." + a)));
    const i = r.createTBody();
    for (const [a, o] of Object.entries(n)) {
      const l = ml(o);
      if (!l) continue;
      const c = i.insertRow();
      c.append(ge("td", (o == null ? void 0 : o.name) ?? a), ge("td", l.text), ge("td", l.limits || "—"));
      const u = ge("td", l.state || "—");
      u.dataset.state = l.state, c.append(u);
    }
    if (!i.rows.length) return this.message("card.empty");
    this.body.replaceChildren(r);
  }
}
function mh({ w: e, h: t, crop: n, scale: r }, s, i) {
  const a = r > 0 ? r : 1, o = (n == null ? void 0 : n.x) ?? 0, l = (n == null ? void 0 : n.y) ?? 0, c = (n == null ? void 0 : n.w) ?? s / a, u = (n == null ? void 0 : n.h) ?? i / a;
  return { x: o, y: l, cw: c, ch: u, w: e || o + c, h: t || l + u };
}
const gh = Object.freeze({ w: 4, h: 3 });
class bl extends Ci {
  async render(t, n) {
    var E, C, k;
    const { images: r = [], values: s } = t, i = ((E = this.config) == null ? void 0 : E.overlay) === !1 ? null : jo(t), a = this.binding.key, o = a ? r.find((S) => S.key === a) : r.find((S) => S.key === (s.$key || "img") && S.preview) || r.find((S) => S.key === "image" && S.preview) || r.find((S) => S.key === "frame") || r.find((S) => S.key === (s.$key || "img")) || r[0], l = ((C = o == null ? void 0 : o.preview) == null ? void 0 : C.data) ?? (o == null ? void 0 : o.jpeg) ?? s[a || "frame"], c = ge("canvas");
    let u = !1;
    c.setAttribute("aria-label", ((k = this.config) == null ? void 0 : k.title) || this.binding.channel);
    const d = c.getContext("2d");
    if (l instanceof Uint8Array) {
      const S = await createImageBitmap(new Blob([l], { type: "image/jpeg" }));
      try {
        if (n !== this.revision) return;
        c.width = S.width, c.height = S.height, d.drawImage(S, 0, 0);
      } finally {
        S.close();
      }
    } else if (o != null && o.pixels && o.dt === "u8" && [1, 3, 4].includes(o.c)) {
      const { w: S, h: T, c: N, pixels: $ } = o;
      if ($.length !== S * T * N) return this.message("card.error");
      c.width = S, c.height = T;
      const M = d.createImageData(S, T);
      for (let U = 0, D = 0; U < $.length; U += N, D += 4)
        M.data[D] = $[U], M.data[D + 1] = $[U + (N === 1 ? 0 : 1)], M.data[D + 2] = $[U + (N === 1 ? 0 : 2)], M.data[D + 3] = N === 4 ? $[U + 3] : 255;
      d.putImageData(M, 0, 0);
    } else if (i != null && i.meta.reason) {
      const S = zn(i, a), T = s.w ? s : this.lastBox || S || gh;
      c.width = T.w, c.height = T.h, u = !0;
    } else return this.message("card.empty");
    const { x: f, y, cw: p, ch: v, w: m, h: w } = mh(u ? {} : s, c.width, c.height);
    u || (this.lastBox = { w: m, h: w });
    const h = ge("div");
    h.style.cssText = "position:relative;flex:1;min-height:0;width:100%;container-type:size";
    const b = ge("div");
    b.style.cssText = `position:absolute;inset:0;margin:auto;aspect-ratio:${m}/${w};width:min(100cqw,${100 * m / w}cqh);overflow:hidden`, c.style.cssText = `position:absolute;left:${100 * f / m}%;top:${100 * y / w}%;width:${100 * p / m}%;height:${100 * v / w}%;object-fit:fill`, u && (b.dataset.noImage = "", b.style.background = "var(--xi-card-noimage-bg, color-mix(in srgb, var(--xi-fg, #1f2937) 10%, transparent))"), b.append(c), h.append(b);
    const x = this.overlayLayer(i, (o == null ? void 0 : o.key) ?? a ?? "frame");
    x && b.append(x);
    const _ = ge("div");
    _.style.cssText = "display:flex;flex-direction:column;gap:6px;width:100%;height:100%;min-height:0", x && this.overlayLegend && _.append(this.overlayLegend), _.append(h), this.body.replaceChildren(_);
  }
  // xi.overlay/1 geometry riding the SAME frame (same seq) for this image entry,
  // drawn by the overlay plet's <xi-overlay-layer> over the full-image box. The
  // element is reused across frames so legend toggles (layers, NG only, labels)
  // persist. config.overlay: false disables; {legend, interactive, options}.
  // A failed run sends no shapes but a meta.reason line: mount for that too.
  overlayLayer(t, n) {
    var a;
    const r = (a = this.config) == null ? void 0 : a.overlay;
    if (r === !1) return null;
    const s = t && zn(t, n);
    if (!s && !(t != null && t.meta.reason)) return null;
    let i = this.overlayEl;
    return i || (i = this.overlayEl = document.createElement("xi-overlay-layer"), r != null && r.legend && (this.overlayLegend = document.createElement("xi-overlay-legend"), this.overlayLegend.layer = i), r != null && r.interactive && i.setAttribute("interactive", ""), r != null && r.options && (i.options = r.options)), i.target = s ? s.target : n, i.overlay = t, i;
  }
}
const bh = `
  :host { display:flex; flex-direction:column; height:100%; box-sizing:border-box; overflow:hidden;
    background:var(--xi-bg,#1e1e1e); color:var(--xi-fg,#ddd); border:1px solid var(--xi-border,#444);
    border-radius:6px; font:14px/1.4 system-ui,sans-serif; }
  header { padding:4px 8px; font-size:11px; letter-spacing:.04em; text-transform:uppercase;
    color:var(--xi-muted,#aaa); border-bottom:1px solid var(--xi-border,#444); overflow-wrap:anywhere; }
  main { flex:1; min-height:0; overflow:auto; padding:12px; }
  p { margin:0 0 10px; color:var(--xi-muted,#aaa); } p:empty { display:none; }
  [inert] { opacity:.6; }
`;
var sn, Ht, gr, mt, On, an, on, In, ce, zr, Js, Wr, Zs, Qs, vl;
class vh extends HTMLElement {
  constructor() {
    super(...arguments);
    P(this, ce);
    Q(this, "pletSource", null);
    P(this, sn, null);
    P(this, Ht, !1);
    P(this, gr, []);
    P(this, mt, 0);
    P(this, On, 0);
    P(this, an, null);
    P(this, on, "");
    P(this, In, null);
  }
  connectedCallback() {
    var n, r;
    if (!this.shadowRoot) {
      const s = this.attachShadow({ mode: "open" });
      s.innerHTML = `<style>${bh}</style><header></header><main><p role="status"></p><div></div></main>`, s.querySelector("header").textContent = ((n = this.config) == null ? void 0 : n.title) || ((r = this.binding) == null ? void 0 : r.instance) || "", this.status = s.querySelector("p"), this.body = s.querySelector("div");
    }
    I(this, ce, Qs).call(this);
  }
  disconnectedCallback() {
    I(this, ce, Zs).call(this);
  }
  feed() {
  }
  // not fed by run events
  get client() {
    return g(this, sn);
  }
  set client(n) {
    n !== g(this, sn) && (O(this, sn, n), this.isConnected && I(this, ce, Qs).call(this));
  }
  get readOnly() {
    return g(this, Ht);
  }
  set readOnly(n) {
    g(this, Ht) !== !!n && (O(this, Ht, !!n), g(this, an) && I(this, ce, Js).call(this));
  }
}
sn = new WeakMap(), Ht = new WeakMap(), gr = new WeakMap(), mt = new WeakMap(), On = new WeakMap(), an = new WeakMap(), on = new WeakMap(), In = new WeakMap(), ce = new WeakSet(), zr = function(n, r) {
  var s;
  return Fe(Wn(((s = this.config) == null ? void 0 : s.lang) || this.getAttribute("lang") || navigator.language), n, r);
}, Js = function() {
  this.body.inert = g(this, Ht), this.status.textContent = g(this, Ht) ? I(this, ce, zr).call(this, "card.readOnly") : "";
}, Wr = function() {
  var n, r;
  O(this, on, ""), (n = g(this, an)) == null || n.destroy(), O(this, an, null), (r = this.body) == null || r.replaceChildren();
}, Zs = function() {
  var n;
  hs(this, mt)._++, clearTimeout(g(this, On)), (n = g(this, In)) == null || n.call(this), O(this, In, null), I(this, ce, Wr).call(this);
}, Qs = function() {
  I(this, ce, Zs).call(this), this.status.textContent = I(this, ce, zr).call(this, "hmi.pill.connecting");
  const n = g(this, sn), r = g(this, mt);
  n && (O(this, In, n.onInstances((s) => {
    O(this, gr, s.instances ?? []), clearTimeout(g(this, On)), O(this, On, setTimeout(() => void I(this, ce, vl).call(this, n), g(this, on) ? 300 : 0));
  })), n.listInstances().catch((s) => {
    r === g(this, mt) && (this.status.textContent = String((s == null ? void 0 : s.message) ?? s));
  }));
}, vl = async function(n) {
  var i, a;
  const r = ++hs(this, mt)._, s = (i = this.binding) == null ? void 0 : i.instance;
  try {
    const { data: o, packages: l } = await n.reply("list_plugins"), c = g(this, gr).find((p) => p.name === s), u = ((a = o.find((p) => p.name === (c == null ? void 0 : c.plugin))) == null ? void 0 : a.pluginlets) ?? [], d = this.pletSource ?? eh(n, l), f = u.length ? (await d.list()).filter((p) => u.includes(p.name)) : [], y = JSON.stringify([c == null ? void 0 : c.plugin, u, f]);
    if (r !== g(this, mt) || y === g(this, on)) return;
    if (I(this, ce, Wr).call(this), c) {
      const p = document.createElement("div");
      this.body.replaceChildren(p);
      const v = await Mf(p, {
        client: n,
        instance: s,
        pluginlets: u,
        source: { note: d.note, list: async () => f, url: (m) => d.url(m) }
      });
      if (r !== g(this, mt)) {
        v.destroy();
        return;
      }
      O(this, an, v), I(this, ce, Js).call(this);
    } else this.status.textContent = I(this, ce, zr).call(this, "card.noInstance", { name: s ?? "" });
    O(this, on, y);
  } catch (o) {
    if (r !== g(this, mt)) return;
    I(this, ce, Wr).call(this), this.status.textContent = String((o == null ? void 0 : o.message) ?? o);
  }
};
const xh = `
  :host { display:block; height:100%; box-sizing:border-box; background:var(--xi-bg,#1e1e1e);
          border:1px solid var(--xi-border,#444); border-radius:6px; color:var(--xi-fg,#ddd); overflow:hidden;
          font:13px/1.4 system-ui,sans-serif; }
  .hd { padding:4px 8px; font-size:11px; letter-spacing:.04em; text-transform:uppercase;
        color:var(--xi-muted,#aaa); border-bottom:1px solid var(--xi-border,#444); }
  .body { padding:8px; height:calc(100% - 24px); box-sizing:border-box; }
  .undelivered { flex:none; max-width:100%; box-sizing:border-box; padding:2px 8px; border-radius:4px; font-weight:600;
                 color:var(--xi-fg,#ddd); border:1px solid var(--xi-warn,#ffb454); border-left-width:5px;
                 overflow:hidden; overflow-wrap:anywhere; display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:4; }
  .undelivered[hidden] { display:none; }
`;
function _r(e, t) {
  return e.attachShadow({ mode: "open" }), e.shadowRoot.innerHTML = `<style>${xh}</style>
    <div class="hd"></div><div class="body"></div>`, e.shadowRoot.querySelector(".hd").textContent = t || "", e.shadowRoot.querySelector(".body");
}
const yh = (e, t) => e.config && e.config.title || t, xl = (e) => {
  var t, n;
  return Wn(((t = e.config) == null ? void 0 : t.lang) || e.getAttribute("lang") || ((n = globalThis.navigator) == null ? void 0 : n.language));
}, yl = (e) => Array.isArray(e == null ? void 0 : e.undelivered) ? e.undelivered : [];
function wl(e) {
  return e == null ? { kind: "none", label: "—", color: "#bbb" } : e <= -99e4 ? { kind: "sys", label: "SYS", color: "#c084fc" } : e > 0 ? { kind: "ok", label: e > 1 ? `OK${e}` : "OK", color: "var(--xi-ok,#3ad17a)" } : e < 0 ? { kind: "ng", label: e < -1 ? `NG${-e}` : "NG", color: "var(--xi-ng,#ff5b5b)" } : { kind: "na", label: "NA", color: "var(--xi-warn,#ffb454)" };
}
class wh extends HTMLElement {
  connectedCallback() {
    this.body = _r(this, yh(this, "Verdict")), this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center", this.big = document.createElement("div"), this.big.style.cssText = "font-weight:800;font-size:clamp(20px,7vw,72px);line-height:1", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa);max-width:96%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", this.lost = document.createElement("div"), this.lost.className = "undelivered", this.lost.hidden = !0, this.body.append(this.big, this.sub, this.lost);
  }
  feed(t) {
    const n = t.result, r = wl(n ? n.code : null), s = yl(n);
    this.lost.hidden = !s.length, this.lost.textContent = s.length ? Fe(xl(this), "card.undelivered", { names: s.join(", ") }) : "", this.lost.title = this.lost.textContent, this.big.textContent = r.label, this.big.style.color = r.color, this.sub.textContent = n && n.msg ? n.msg : "";
  }
}
class _l extends HTMLElement {
  constructor() {
    super(...arguments);
    Q(this, "excluded", /* @__PURE__ */ new Set());
  }
  live(n) {
    return (n == null ? void 0 : n.run_id) != null && (n.$origin === void 0 || n.$origin === "live") && !this.excluded.has(n.run_id);
  }
  excludeRun(n) {
    this.excluded.has(n) || (this.excluded.add(n), this.excluded.size > 512 && this.excluded.delete(this.excluded.values().next().value), this.retract(n));
  }
}
class _h extends _l {
  connectedCallback() {
    var t, n;
    this.body = _r(this, ((t = this.config) == null ? void 0 : t.title) || "Throughput"), this.windowSec = ((n = this.config) == null ? void 0 : n.windowSec) || 60, this.stamps = [], this.lastResult = -1, this.lastCompute = null, this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px", this.big = document.createElement("div"), this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700;color:var(--xi-accent,#9ad)", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa)", this.body.append(this.big, this.sub), this.timer = setInterval(() => this.render(), 1e3);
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
class kh extends _l {
  constructor() {
    super(...arguments);
    Q(this, "recent", /* @__PURE__ */ new Map());
  }
  retract(n) {
    const { kind: r, lost: s } = this.recent.get(n) || {};
    s && this.lost--, ["ok", "ng", "na"].includes(r) && this[r]--, this.recent.delete(n), this.feed({});
  }
  connectedCallback() {
    var n;
    this.body = _r(this, ((n = this.config) == null ? void 0 : n.title) || "Yield"), this.ok = 0, this.ng = 0, this.lost = 0, this.last = -1, this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px", this.big = document.createElement("div"), this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa)", this.miss = document.createElement("div"), this.miss.className = "undelivered", this.miss.hidden = !0, this.body.append(this.big, this.sub, this.miss);
  }
  feed(n) {
    var a;
    const r = n.result;
    if (this.live(r) && r.run_id !== this.last) {
      this.last = r.run_id;
      const o = wl(r.code), l = yl(r).length > 0;
      l && this.lost++, this.recent.set(r.run_id, { kind: o.kind, lost: l }), this.recent.size > 512 && this.recent.delete(this.recent.keys().next().value), o.kind === "ok" ? this.ok++ : o.kind === "ng" ? this.ng++ : o.kind === "na" && (this.na = (this.na || 0) + 1);
    }
    const s = this.ok + this.ng, i = s ? 100 * this.ok / s : 0;
    this.big.textContent = `${i.toFixed(1)}%`, this.big.style.color = i >= (((a = this.config) == null ? void 0 : a.warn) ?? 95) ? "var(--xi-ok,#3ad17a)" : "var(--xi-warn,#ffb454)", this.sub.textContent = `OK ${this.ok} / NG ${this.ng}` + (this.na ? ` · NA ${this.na}` : ""), this.miss.hidden = !this.lost, this.miss.textContent = this.lost ? Fe(xl(this), "card.undeliveredRuns", { n: this.lost }) : "";
  }
}
class Eh extends HTMLElement {
  connectedCallback() {
    var t;
    this.body = _r(this, ((t = this.config) == null ? void 0 : t.title) || "Dispatch groups"), this.body.style.cssText = "display:flex;flex-direction:column;gap:10px;padding:10px;overflow:auto", this.peak = {}, this.rows = {};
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
class Th extends HTMLElement {
  connectedCallback() {
    var r, s, i;
    if (this.map) return;
    const t = ((r = this.config) == null ? void 0 : r.lang) || this.getAttribute("lang") || "", n = Wn(t || globalThis.navigator && navigator.language);
    this.body = _r(this, ((s = this.config) == null ? void 0 : s.title) || Fe(n, "hmi.card")), this.body.style.padding = "0", this.map = document.createElement("xi-step-map"), (i = this.config) != null && i.sink && this.map.setAttribute("sink", this.config.sink), t && this.map.setAttribute("lang", t), this.body.appendChild(this.map), this._client && (this.map.client = this._client);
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
const kl = {
  verdict: wh,
  throughput: _h,
  yield: kh,
  groups: Eh,
  steps: Th,
  value: hh,
  image: bl,
  table: ph,
  settings: vh
};
for (const [e, t] of Object.entries(kl)) customElements.define(`xi-card-${e}`, t);
const Si = (e) => !!(e && e.card), bn = (e) => !!(e && (e.dir === "row" || e.dir === "col") && Array.isArray(e.children) && e.children.length >= 1), kt = (e) => !!(e && Array.isArray(e.tabs) && e.tabs.length >= 1 && e.tabs.every((t) => t && t.child)), kr = () => ({ type: "verdict", bind: {}, config: { title: "(empty)" } });
function Ni(e) {
  const t = e.children.length;
  return (Array.isArray(e.weights) && e.weights.length === t ? e.weights.slice() : Array(t).fill(1)).map((r) => typeof r == "number" && r > 0 ? r : 1);
}
function Ch(e) {
  const t = Ni(e), n = t.reduce((r, s) => r + s, 0) || 1;
  return t.map((r) => r / n);
}
function El(e, t) {
  return kt(e) ? e.tabs[t].child : e.children[t];
}
function Sh(e, t, n) {
  if (kt(e)) {
    const s = e.tabs.slice();
    return s[t] = { ...s[t], child: n }, { ...e, tabs: s };
  }
  const r = e.children.slice();
  return r[t] = n, { ...e, children: r };
}
function ts(e, t, n = []) {
  if (Si(e)) {
    t(e.card, n);
    return;
  }
  bn(e) ? e.children.forEach((r, s) => ts(r, t, [...n, s])) : kt(e) && e.tabs.forEach((r, s) => ts(r.child, t, [...n, s]));
}
function Uh(e) {
  let t = 0;
  return ts(e, () => t++), t;
}
function Nh(e, t) {
  let n = e;
  for (const r of t)
    if (bn(n) || kt(n)) n = El(n, r);
    else return;
  return n;
}
function tt(e, t, n) {
  if (t.length === 0) return n(e);
  const [r, ...s] = t;
  return Sh(e, r, tt(El(e, r), s, n));
}
function qh(e, t, n, r = kr()) {
  return tt(e, t, (s) => ({ dir: n === "col" ? "col" : "row", children: [s, { card: r }], weights: [1, 1] }));
}
function Vh(e, t, n, r = kr()) {
  if (n = n === "col" ? "col" : "row", t.length === 0) return { dir: n, children: [e, { card: r }], weights: [1, 1] };
  const s = t.slice(0, -1), i = t[t.length - 1], a = Nh(e, s);
  return bn(a) && a.dir === n ? tt(e, s, (o) => {
    const l = o.children.slice();
    l.splice(i + 1, 0, { card: r });
    const c = Ni(o);
    return c.splice(i + 1, 0, c[i]), { ...o, children: l, weights: c };
  }) : tt(e, t, (o) => ({ dir: n, children: [o, { card: r }], weights: [1, 1] }));
}
function Xh(e, t) {
  if (t.length === 0) return { card: kr() };
  const n = t.slice(0, -1), r = t[t.length - 1];
  return tt(e, n, (s) => {
    if (!bn(s)) return s;
    const i = s.children.filter((o, l) => l !== r), a = Ni(s).filter((o, l) => l !== r);
    return i.length === 1 ? i[0] : { ...s, children: i, weights: a };
  });
}
function Gh(e, t, n) {
  return tt(e, t, () => ({ card: n }));
}
function Yh(e, t, n) {
  return tt(e, t, (r) => bn(r) ? { ...r, weights: n.slice() } : r);
}
function Kh(e, t) {
  return tt(e, t, (n) => ({ tabs: [{ name: "Page 1", child: n }, { name: "Page 2", child: { card: kr() } }], active: 0 }));
}
function Jh(e, t, n, r = { card: kr() }) {
  return tt(e, t, (s) => kt(s) ? { ...s, tabs: [...s.tabs, { name: n || `Page ${s.tabs.length + 1}`, child: r }], active: s.tabs.length } : s);
}
function Zh(e, t, n) {
  return tt(e, t, (r) => {
    if (!kt(r)) return r;
    const s = r.tabs.filter((i, a) => a !== n);
    return s.length === 1 ? s[0].child : { ...r, tabs: s, active: Math.max(0, Math.min(r.active || 0, s.length - 1)) };
  });
}
function Qh(e, t, n, r) {
  return tt(e, t, (s) => kt(s) ? { ...s, tabs: s.tabs.map((i, a) => a === n ? { ...i, name: r } : i) } : s);
}
function ep(e, t, n) {
  return tt(e, t, (r) => kt(r) ? { ...r, active: n } : r);
}
function _a(e, t = "root") {
  return Si(e) ? e.card.type || e.card.contribution ? [] : [`${t}: leaf has no card.type`] : bn(e) ? e.children.flatMap((n, r) => _a(n, `${t}.${r}`)) : kt(e) ? e.tabs.flatMap((n, r) => _a(n.child, `${t}.${n.name || r}`)) : [`${t}: node is not a leaf {card}, split {dir,children}, or tabs {tabs}`];
}
function Ah(e) {
  var n, r;
  const t = e.filter((s) => s.plugin === "expose");
  return ((n = t.find((s) => s.name === "expose")) == null ? void 0 : n.name) ?? ((r = t[0]) == null ? void 0 : r.name) ?? "expose";
}
function tp(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Map(t.map((i) => {
    var a;
    return [i.name, (a = i.contributes) == null ? void 0 : a.cards];
  })), s = Ah(e);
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
function np(e, t) {
  const n = /* @__PURE__ */ new Set();
  ts(e.layout, (s) => n.add(s.contribution));
  const r = Array.isArray(e.contributions) ? e.contributions : t.keys();
  return [...new Set(r)].filter((s) => t.has(s) && !n.has(s)).map((s) => t.get(s));
}
function rp(e, { client: t, dashboard: n, pollStatsMs: r = 200 }) {
  const s = e.ownerDocument || globalThis.document, i = globalThis.requestAnimationFrame || ((h) => setTimeout(h, 16)), a = { run_id: -1, compute_ms: null, status: null, result: null, groups: [] };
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
    const b = kl[h.type], x = s.createElement(b ? `xi-card-${h.type}` : "div");
    return b || (x.textContent = `unknown card: ${h.type}`, x.style.cssText = "color:#f88;padding:8px"), x.binding = h.bind || {}, x.config = h.config || {}, x.style.minWidth = "0", x.style.minHeight = "0", x.style.overflow = "hidden", b && o.push(x), x;
  }
  function d() {
    for (const h of o) {
      if (!("client" in h)) continue;
      const b = h.closest("[hidden]") ? null : t;
      h.client !== b && (h.client = b);
    }
  }
  function f(h) {
    let b = Math.min(h.active || 0, h.tabs.length - 1);
    const x = s.createElement("div");
    x.style.cssText = "display:flex;flex-direction:column;min-width:0;min-height:0;width:100%;height:100%";
    const _ = s.createElement("div");
    _.style.cssText = "display:flex;gap:2px;flex:0 0 auto;align-items:center;padding:2px 2px 0;overflow:auto";
    const E = s.createElement("div");
    E.style.cssText = "flex:1 1 0;min-width:0;min-height:0;position:relative";
    const C = [], k = [], S = () => {
      C.forEach((T, N) => {
        const $ = N === b;
        T.style.background = $ ? "#1e1e1e" : "#121212", T.style.color = $ ? "#ddd" : "#888";
      }), k.forEach((T, N) => {
        T.hidden = N !== b, T.style.display = N === b ? T.dataset.disp || "" : "none";
      });
    };
    return h.tabs.forEach((T, N) => {
      const $ = s.createElement("div");
      $.style.cssText = "padding:4px 11px;cursor:pointer;border-radius:6px 6px 0 0;border:1px solid #333;border-bottom:none;font:12px system-ui,sans-serif", $.textContent = T.name || `Page ${N + 1}`, $.onclick = () => {
        b = N, S(), d();
      }, C.push($), _.appendChild($);
      const M = y(T.child);
      M.style.cssText += ";position:absolute;inset:0;min-width:0;min-height:0;border:1px solid #333;border-radius:0 6px 6px 6px;overflow:hidden", M.dataset.disp = M.style.display, k.push(M), E.appendChild(M);
    }), S(), x.append(_, E), x;
  }
  function y(h) {
    if (Si(h)) return u(h.card);
    if (kt(h)) return f(h);
    if (!bn(h)) {
      const E = s.createElement("div");
      return E.textContent = "bad layout node", E.style.color = "#f88", E;
    }
    const b = h.dir === "col", x = s.createElement("div");
    x.style.cssText = `display:flex;flex-direction:${b ? "column" : "row"};min-width:0;min-height:0;width:100%;height:100%`;
    const _ = Ch(h);
    return h.children.forEach((E, C) => {
      const k = y(E);
      k.style.flex = `${_[C]} 1 0`, k.style.minWidth = "0", k.style.minHeight = "0", x.appendChild(k);
    }), x;
  }
  function p() {
    o = [], e.replaceChildren(), e.style.cssText += ";display:flex;min-width:0;min-height:0";
    const h = n && n.layout;
    if (!h) return;
    const b = y(h);
    b.style.flex = "1 1 0", b.style.minWidth = "0", b.style.minHeight = "0", e.appendChild(b), d(), c();
  }
  const v = (h) => {
    var b;
    for (const x of o) (b = x.excludeRun) == null || b.call(x, h.detail);
  };
  e.addEventListener("xi-nonlive", v);
  const m = [
    () => e.removeEventListener("xi-nonlive", v),
    t.onEvent((h) => {
      h.name === "run_finished" && h.data ? (typeof h.data.run_id == "number" && (a.run_id = h.data.run_id), typeof h.data.inspect_compute_us == "number" ? a.compute_ms = h.data.inspect_compute_us / 1e3 : typeof h.data.ms == "number" && (a.compute_ms = h.data.ms), c()) : h.name === "run_result" && h.data ? (a.result = h.data, c()) : h.name === "status" && (a.status = h.data, c());
    })
  ], w = setInterval(() => {
    t.cmd("dispatch_stats").then((h) => {
      h && Array.isArray(h.groups) && (a.groups = h.groups, c());
    }).catch(() => {
    });
  }, r);
  return p(), {
    setDashboard(h) {
      n = h, p();
    },
    state: a,
    destroy() {
      m.forEach((h) => h()), clearInterval(w), e.replaceChildren();
    }
  };
}
const sp = [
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
], $h = {
  controls: Ys,
  "live-view": ih,
  overlay: rh
}, Mh = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  PLUGINLET_UI: $h
}, Symbol.toStringTag, { value: "Module" }));
export {
  hf as BUSY_CLOSE_CODE,
  kl as CARDS,
  xa as COLORMAPS,
  Sf as CONTROL_TAGS,
  Ti as PLET_HOST_VERSION,
  dl as RENDERERS,
  Ko as STEPS_CHANNEL,
  Dh as SeatModel,
  tf as StepModel,
  zs as TOOLS,
  sp as XI_COMPONENTS,
  Ph as XiClient,
  Vh as addSibling,
  Jh as addTab,
  np as appendedCards,
  eh as backendPletSource,
  Uh as countLeaves,
  bf as createVsCodeApi,
  Yo as decodeXEX1,
  hd as describeOverlay,
  ts as eachLeaf,
  kr as emptyCard,
  Ah as exposeSink,
  Nh as getNode,
  Vf as heatmapRGBA,
  kd as hitTestOverlay,
  qf as imageRGBA,
  Nf as inferDescriptor,
  Fh as installVsCodeShim,
  Si as isLeaf,
  bn as isSplit,
  kt as isTabs,
  Wn as langOf,
  Wh as listPletSource,
  Xi as makeTool,
  rp as mountDashboard,
  Mf as mountInstancePanel,
  ih as mountLiveView,
  rh as mountOverlayLayer,
  ua as mountPanel,
  jh as mountParamPanel,
  Tf as mountPluginlets,
  Ys as mountSchema,
  ul as normalize,
  pd as overlayDrawOps,
  jo as overlayFromFrame,
  Yf as overlayOps,
  Af as paramsToControls,
  Kd as parseStepTrace,
  Qf as pickRenderer,
  Xf as profilePoints,
  tp as projectCards,
  fl as readAsset,
  cl as readScalars,
  Rh as registerDrawHook,
  Hh as registerTeachPanelDemo,
  Lh as registerTool,
  yf as registerWidget,
  Xh as removePane,
  Zh as removeTab,
  Qh as renameTab,
  zh as renderDescriptor,
  ep as setActive,
  Gh as setCard,
  Yh as setWeights,
  qh as splitLeaf,
  Kf as tableRows,
  Zd as traceFromFrame,
  Bh as unregisterWidget,
  _a as validate,
  Ch as weightsOf,
  Kh as wrapInTabs,
  Fe as xiT
};
