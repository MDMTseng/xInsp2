var _l = Object.defineProperty;
var Mi = (e) => {
  throw TypeError(e);
};
var kl = (e, t, n) => t in e ? _l(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var Q = (e, t, n) => kl(e, typeof t != "symbol" ? t + "" : t, n), fs = (e, t, n) => t.has(e) || Mi("Cannot " + n);
var g = (e, t, n) => (fs(e, t, "read from private field"), n ? n.call(e) : t.get(e)), R = (e, t, n) => t.has(e) ? Mi("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), O = (e, t, n, r) => (fs(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n), P = (e, t, n) => (fs(e, t, "access private method"), n);
var hs = (e, t, n, r) => ({
  set _(s) {
    O(e, t, s, n);
  },
  get _() {
    return g(e, t, r);
  }
});
var wa;
typeof window < "u" && ((wa = window.__svelte ?? (window.__svelte = {})).v ?? (wa.v = /* @__PURE__ */ new Set())).add("5");
const El = 1, Tl = 2, Ea = 4, Cl = 8, Sl = 16, Nl = 1, Al = 4, $l = 8, Ml = 16, Ol = 1, Il = 2, Ta = "[", Qs = "[!", Oi = "[?", ei = "]", Ln = {}, pe = Symbol("uninitialized"), Ll = "http://www.w3.org/1999/xhtml", Ca = !1;
var ti = Array.isArray, Rl = Array.prototype.indexOf, Hr = Array.prototype.includes, is = Array.from, Ur = Object.keys, Vr = Object.defineProperty, ln = Object.getOwnPropertyDescriptor, Pl = Object.getOwnPropertyDescriptors, Dl = Object.prototype, jl = Array.prototype, Sa = Object.getPrototypeOf, Ii = Object.isExtensible;
const zl = () => {
};
function Fl(e) {
  for (var t = 0; t < e.length; t++)
    e[t]();
}
function Na() {
  var e, t, n = new Promise((r, s) => {
    e = r, t = s;
  });
  return { promise: n, resolve: e, reject: t };
}
const _e = 2, Rn = 4, as = 8, Aa = 1 << 24, ot = 16, ut = 32, Lt = 64, Es = 128, Qe = 512, me = 1024, ve = 2048, yt = 4096, $e = 8192, Ue = 16384, mn = 32768, Ts = 1 << 25, Pn = 65536, Xr = 1 << 17, Bl = 1 << 18, gn = 1 << 19, Wl = 1 << 20, gt = 1 << 25, hn = 65536, Gr = 1 << 21, kn = 1 << 22, Vt = 1 << 23, cn = Symbol("$state"), $a = Symbol("legacy props"), Hl = Symbol(""), Ar = Symbol("attributes"), Cs = Symbol("class"), Ss = Symbol("style"), Gn = Symbol("text"), Ma = Symbol("form reset"), os = new class extends Error {
  constructor() {
    super(...arguments);
    Q(this, "name", "StaleReactionError");
    Q(this, "message", "The reaction that called `getAbortSignal()` was re-run or destroyed");
  }
}();
var _a;
const Oa = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!((_a = globalThis.document) != null && _a.contentType) && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
), ni = 3, gr = 8;
function Ul() {
  throw new Error("https://svelte.dev/e/async_derived_orphan");
}
function Vl(e, t, n) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function Xl(e) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function Gl() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function ql(e) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function Yl() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function Kl() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function Jl(e) {
  throw new Error("https://svelte.dev/e/props_invalid_value");
}
function Zl() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function Ql() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function ec() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function tc() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
function nc() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function ls(e) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function rc() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function sc() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let q = !1;
function lt(e) {
  q = e;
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
function F(e) {
  if (q) {
    if (/* @__PURE__ */ Dt(se) !== null)
      throw ls(), Ln;
    se = e;
  }
}
function ic(e = 1) {
  if (q) {
    for (var t = e, n = se; t--; )
      n = /** @type {TemplateNode} */
      /* @__PURE__ */ Dt(n);
    se = n;
  }
}
function qr(e = !0) {
  for (var t = 0, n = se; ; ) {
    if (n.nodeType === gr) {
      var r = (
        /** @type {Comment} */
        n.data
      );
      if (r === ei) {
        if (t === 0) return n;
        t -= 1;
      } else (r === Ta || r === Qs || // "[1", "[2", etc. for if blocks
      r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
    }
    var s = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ Dt(n)
    );
    e && n.remove(), n = s;
  }
}
function Ia(e) {
  if (!e || e.nodeType !== gr)
    throw ls(), Ln;
  return (
    /** @type {Comment} */
    e.data
  );
}
function La(e) {
  return e === this.v;
}
function ac(e, t) {
  return e != e ? t == t : e !== t || e !== null && typeof e == "object" || typeof e == "function";
}
function Ra(e) {
  return !ac(e, this.v);
}
let oc = !1, Me = null;
function Dn(e) {
  Me = e;
}
function be(e, t = !1, n) {
  Me = {
    p: Me,
    i: !1,
    c: null,
    e: null,
    s: e,
    x: null,
    r: (
      /** @type {Effect} */
      U
    ),
    l: null
  };
}
function ye(e) {
  var t = (
    /** @type {ComponentContext} */
    Me
  ), n = t.e;
  if (n !== null) {
    t.e = null;
    for (var r of n)
      lo(r);
  }
  return e !== void 0 && (t.x = e), t.i = !0, Me = t.p, e ?? /** @type {T} */
  {};
}
function Pa() {
  return !0;
}
let qt = [];
function Da() {
  var e = qt;
  qt = [], Fl(e);
}
function It(e) {
  if (qt.length === 0 && !er) {
    var t = qt;
    queueMicrotask(() => {
      t === qt && Da();
    });
  }
  qt.push(e);
}
function lc() {
  for (; qt.length > 0; )
    Da();
}
function ja(e) {
  var t = U;
  if (t === null)
    return V.f |= Vt, e;
  if ((t.f & mn) === 0 && (t.f & Rn) === 0)
    throw e;
  Ut(e, t);
}
function Ut(e, t) {
  if (!(t !== null && (t.f & Ue) !== 0)) {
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
const cc = -7169;
function le(e, t) {
  e.f = e.f & cc | t;
}
function ri(e) {
  (e.f & Qe) !== 0 || e.deps === null ? le(e, me) : le(e, yt);
}
function za(e) {
  if (e !== null)
    for (const t of e)
      (t.f & _e) === 0 || (t.f & hn) === 0 || (t.f ^= hn, za(
        /** @type {Derived} */
        t.deps
      ));
}
function Fa(e, t, n) {
  (e.f & ve) !== 0 ? t.add(e) : (e.f & yt) !== 0 && n.add(e), za(e.deps), le(e, me);
}
let Er = !1;
function uc(e) {
  var t = Er;
  try {
    return Er = !1, [e(), Er];
  } finally {
    Er = t;
  }
}
function dc(e) {
  let t = 0, n = pn(0), r;
  return () => {
    ci() && (D(n), di(() => (t === 0 && (r = mi(() => e(() => tr(n)))), t += 1, () => {
      It(() => {
        t -= 1, t === 0 && (r == null || r(), r = void 0, tr(n));
      });
    })));
  };
}
var fc = Pn | gn;
function hc(e, t, n, r) {
  new pc(e, t, n, r);
}
var Fe, or, qe, Zt, Le, Ye, Se, Be, Tt, Qt, zt, En, lr, cr, Ct, ns, ie, Ba, Wa, Ha, Ns, $r, Mr, As, $s;
class pc {
  /**
   * @param {TemplateNode} node
   * @param {BoundaryProps} props
   * @param {((anchor: Node) => void)} children
   * @param {((error: unknown) => unknown) | undefined} [transform_error]
   */
  constructor(t, n, r, s) {
    R(this, ie);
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
    R(this, Fe);
    /** @type {TemplateNode | null} */
    R(this, or, q ? se : null);
    /** @type {BoundaryProps} */
    R(this, qe);
    /** @type {((anchor: Node) => void)} */
    R(this, Zt);
    /** @type {Effect} */
    R(this, Le);
    /** @type {Effect | null} */
    R(this, Ye, null);
    /** @type {Effect | null} */
    R(this, Se, null);
    /** @type {Effect | null} */
    R(this, Be, null);
    /** @type {DocumentFragment | null} */
    R(this, Tt, null);
    R(this, Qt, 0);
    R(this, zt, 0);
    R(this, En, !1);
    /** @type {Set<Effect>} */
    R(this, lr, /* @__PURE__ */ new Set());
    /** @type {Set<Effect>} */
    R(this, cr, /* @__PURE__ */ new Set());
    /**
     * A source containing the number of pending async deriveds/expressions.
     * Only created if `$effect.pending()` is used inside the boundary,
     * otherwise updating the source results in needless `Batch.ensure()`
     * calls followed by no-op flushes
     * @type {Source<number> | null}
     */
    R(this, Ct, null);
    R(this, ns, dc(() => (O(this, Ct, pn(g(this, Qt))), () => {
      O(this, Ct, null);
    })));
    var i;
    O(this, Fe, t), O(this, qe, n), O(this, Zt, (a) => {
      var o = (
        /** @type {Effect} */
        U
      );
      o.b = this, o.f |= Es, r(a);
    }), this.parent = /** @type {Effect} */
    U.b, this.transform_error = s ?? ((i = this.parent) == null ? void 0 : i.transform_error) ?? ((a) => a), O(this, Le, fi(() => {
      if (q) {
        const a = (
          /** @type {Comment} */
          g(this, or)
        );
        vr();
        const o = a.data === Qs;
        if (a.data.startsWith(Oi)) {
          const c = JSON.parse(a.data.slice(Oi.length));
          P(this, ie, Wa).call(this, c);
        } else o ? P(this, ie, Ha).call(this) : P(this, ie, Ba).call(this);
      } else
        P(this, ie, Ns).call(this);
    }, fc)), q && O(this, Fe, se);
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(t) {
    Fa(t, g(this, lr), g(this, cr));
  }
  /**
   * Returns `false` if the effect exists inside a boundary whose pending snippet is shown
   * @returns {boolean}
   */
  is_rendered() {
    return !this.is_pending && (!this.parent || this.parent.is_rendered());
  }
  has_pending_snippet() {
    return !!g(this, qe).pending;
  }
  /**
   * Update the source that powers `$effect.pending()` inside this boundary,
   * and controls when the current `pending` snippet (if any) is removed.
   * Do not call from inside the class
   * @param {1 | -1} d
   * @param {Batch} batch
   */
  update_pending_count(t, n) {
    P(this, ie, As).call(this, t, n), O(this, Qt, g(this, Qt) + t), !(!g(this, Ct) || g(this, En)) && (O(this, En, !0), It(() => {
      O(this, En, !1), g(this, Ct) && jn(g(this, Ct), g(this, Qt));
    }));
  }
  get_effect_pending() {
    return g(this, ns).call(this), D(
      /** @type {Source<number>} */
      g(this, Ct)
    );
  }
  /** @param {unknown} error */
  error(t) {
    if (!g(this, qe).onerror && !g(this, qe).failed)
      throw t;
    B != null && B.is_fork ? (g(this, Ye) && B.skip_effect(g(this, Ye)), g(this, Se) && B.skip_effect(g(this, Se)), g(this, Be) && B.skip_effect(g(this, Be)), B.oncommit(() => {
      P(this, ie, $s).call(this, t);
    })) : P(this, ie, $s).call(this, t);
  }
}
Fe = new WeakMap(), or = new WeakMap(), qe = new WeakMap(), Zt = new WeakMap(), Le = new WeakMap(), Ye = new WeakMap(), Se = new WeakMap(), Be = new WeakMap(), Tt = new WeakMap(), Qt = new WeakMap(), zt = new WeakMap(), En = new WeakMap(), lr = new WeakMap(), cr = new WeakMap(), Ct = new WeakMap(), ns = new WeakMap(), ie = new WeakSet(), Ba = function() {
  try {
    O(this, Ye, Je(() => g(this, Zt).call(this, g(this, Fe))));
  } catch (t) {
    this.error(t);
  }
}, /**
 * @param {unknown} error The deserialized error from the server's hydration comment
 */
Wa = function(t) {
  const n = g(this, qe).failed;
  n && O(this, Be, Je(() => {
    n(
      g(this, Fe),
      () => t,
      () => () => {
      }
    );
  }));
}, Ha = function() {
  const t = g(this, qe).pending;
  t && (this.is_pending = !0, O(this, Se, Je(() => t(g(this, Fe)))), It(() => {
    var n = O(this, Tt, document.createDocumentFragment()), r = vt();
    n.append(r), O(this, Ye, P(this, ie, Mr).call(this, () => Je(() => g(this, Zt).call(this, r)))), g(this, zt) === 0 && (g(this, Fe).before(n), O(this, Tt, null), dn(
      /** @type {Effect} */
      g(this, Se),
      () => {
        O(this, Se, null);
      }
    ), P(this, ie, $r).call(
      this,
      /** @type {Batch} */
      B
    ));
  }));
}, Ns = function() {
  try {
    if (this.is_pending = this.has_pending_snippet(), O(this, zt, 0), O(this, Qt, 0), O(this, Ye, Je(() => {
      g(this, Zt).call(this, g(this, Fe));
    })), g(this, zt) > 0) {
      var t = O(this, Tt, document.createDocumentFragment());
      pi(g(this, Ye), t);
      const n = (
        /** @type {(anchor: Node) => void} */
        g(this, qe).pending
      );
      O(this, Se, Je(() => n(g(this, Fe))));
    } else
      P(this, ie, $r).call(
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
$r = function(t) {
  this.is_pending = !1, t.transfer_effects(g(this, lr), g(this, cr));
}, /**
 * @template T
 * @param {() => T} fn
 */
Mr = function(t) {
  var n = U, r = V, s = Me;
  et(g(this, Le)), je(g(this, Le)), Dn(g(this, Le).ctx);
  try {
    return Xt.ensure(), t();
  } catch (i) {
    return ja(i), null;
  } finally {
    et(n), je(r), Dn(s);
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
    this.parent && P(r = this.parent, ie, As).call(r, t, n);
    return;
  }
  O(this, zt, g(this, zt) + t), g(this, zt) === 0 && (P(this, ie, $r).call(this, n), g(this, Se) && dn(g(this, Se), () => {
    O(this, Se, null);
  }), g(this, Tt) && (g(this, Fe).before(g(this, Tt)), O(this, Tt, null)));
}, /**
 * @param {unknown} error
 */
$s = function(t) {
  g(this, Ye) && (Oe(g(this, Ye)), O(this, Ye, null)), g(this, Se) && (Oe(g(this, Se)), O(this, Se, null)), g(this, Be) && (Oe(g(this, Be)), O(this, Be, null)), q && (Ve(
    /** @type {TemplateNode} */
    g(this, or)
  ), ic(), Ve(qr()));
  var n = g(this, qe).onerror;
  let r = g(this, qe).failed;
  var s = !1, i = !1;
  const a = () => {
    if (s) {
      sc();
      return;
    }
    s = !0, i && tc(), g(this, Be) !== null && dn(g(this, Be), () => {
      O(this, Be, null);
    }), P(this, ie, Mr).call(this, () => {
      P(this, ie, Ns).call(this);
    });
  }, o = (l) => {
    try {
      i = !0, n == null || n(l, a), i = !1;
    } catch (c) {
      Ut(c, g(this, Le) && g(this, Le).parent);
    }
    r && O(this, Be, P(this, ie, Mr).call(this, () => {
      try {
        return Je(() => {
          var c = (
            /** @type {Effect} */
            U
          );
          c.b = this, c.f |= Es, r(
            g(this, Fe),
            () => l,
            () => a
          );
        });
      } catch (c) {
        return Ut(
          c,
          /** @type {Effect} */
          g(this, Le).parent
        ), null;
      }
    }));
  };
  It(() => {
    var l;
    try {
      l = this.transform_error(t);
    } catch (c) {
      Ut(c, g(this, Le) && g(this, Le).parent);
      return;
    }
    l !== null && typeof l == "object" && typeof /** @type {any} */
    l.then == "function" ? l.then(
      o,
      /** @param {unknown} e */
      (c) => Ut(c, g(this, Le) && g(this, Le).parent)
    ) : o(l);
  });
};
function mc(e, t, n, r) {
  const s = rr;
  var i = e.filter((x) => !x.settled), a = t.map(s);
  if (n.length === 0 && i.length === 0) {
    r(a);
    return;
  }
  var o = (
    /** @type {Effect} */
    U
  ), l = gc(), c = i.length === 1 ? i[0].promise : i.length > 1 ? Promise.all(i.map((x) => x.promise)) : null;
  function u(x) {
    if ((o.f & Ue) === 0) {
      l();
      try {
        r([...a, ...x]);
      } catch (p) {
        Ut(p, o);
      }
      Yr();
    }
  }
  var d = Ua();
  if (n.length === 0) {
    c.then(() => u([])).finally(d);
    return;
  }
  function f() {
    Promise.all(n.map((x) => /* @__PURE__ */ vc(x))).then(u).catch((x) => Ut(x, o)).finally(d);
  }
  c ? c.then(() => {
    l(), f(), Yr();
  }) : f();
}
function gc() {
  var e = (
    /** @type {Effect} */
    U
  ), t = V, n = Me, r = (
    /** @type {Batch} */
    B
  );
  return function(i = !0) {
    et(e), je(t), Dn(n), i && (e.f & Ue) === 0 && (r == null || r.activate(), r == null || r.apply());
  };
}
function Yr(e = !0) {
  et(null), je(null), Dn(null), e && (B == null || B.deactivate());
}
function Ua() {
  var e = (
    /** @type {Effect} */
    U
  ), t = e.b, n = (
    /** @type {Batch} */
    B
  ), r = !!(t != null && t.is_rendered());
  return t == null || t.update_pending_count(1, n), n.increment(r, e), () => {
    t == null || t.update_pending_count(-1, n), n.decrement(r, e);
  };
}
// @__NO_SIDE_EFFECTS__
function rr(e) {
  var t = _e | ve;
  return U !== null && (U.f |= gn), {
    ctx: Me,
    deps: null,
    effects: null,
    equals: La,
    f: t,
    fn: e,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      pe
    ),
    wv: 0,
    parent: U,
    ac: null
  };
}
const qn = Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function vc(e, t, n) {
  let r = (
    /** @type {Effect | null} */
    U
  );
  r === null && Ul();
  var s = (
    /** @type {Promise<V>} */
    /** @type {unknown} */
    void 0
  ), i = pn(
    /** @type {V} */
    pe
  ), a = !V, o = /* @__PURE__ */ new Set();
  return $c(() => {
    var x, p;
    var l = (
      /** @type {Effect} */
      U
    ), c = Na();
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
      B
    );
    if (a) {
      if ((l.f & mn) !== 0)
        var d = Ua();
      if (
        // boundary can be null if the async derived is inside an $effect.root not connected to the component render tree
        (x = r.b) != null && x.is_rendered()
      )
        (p = u.async_deriveds.get(l)) == null || p.reject(qn);
      else
        for (const v of o.values())
          v.reject(qn);
      o.add(c), u.async_deriveds.set(l, c);
    }
    const f = (v, m = void 0) => {
      d == null || d(), o.delete(c), m !== qn && (u.activate(), m ? (i.f |= Vt, jn(i, m)) : ((i.f & Vt) !== 0 && (i.f ^= Vt), jn(i, v)), u.deactivate());
    };
    c.promise.then(f, (v) => f(null, v || "unknown"));
  }), ui(() => {
    for (const l of o)
      l.reject(qn);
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
  const t = /* @__PURE__ */ rr(e);
  return mo(t), t;
}
// @__NO_SIDE_EFFECTS__
function Va(e) {
  const t = /* @__PURE__ */ rr(e);
  return t.equals = Ra, t;
}
function bc(e) {
  var t = e.effects;
  if (t !== null) {
    e.effects = null;
    for (var n = 0; n < t.length; n += 1)
      Oe(
        /** @type {Effect} */
        t[n]
      );
  }
}
function si(e) {
  var t, n = U, r = e.parent;
  if (!Rt && r !== null && e.v !== pe && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (r.f & (Ue | $e)) !== 0)
    return nc(), e.v;
  et(r);
  try {
    e.f &= ~hn, bc(e), t = yo(e);
  } finally {
    et(n);
  }
  return t;
}
function Xa(e) {
  var t = si(e);
  if (!e.equals(t) && (e.wv = vo(), (!(B != null && B.is_fork) || e.deps === null) && (B !== null ? (B.capture(e, t, !0), Qn == null || Qn.capture(e, t, !0)) : e.v = t, e.deps === null))) {
    le(e, me);
    return;
  }
  Rt || (we !== null ? (ci() || B != null && B.is_fork) && we.set(e, t) : ri(e));
}
function yc(e) {
  var t, n;
  if (e.effects !== null)
    for (const r of e.effects)
      (r.teardown || r.ac) && ((t = r.teardown) == null || t.call(r), (n = r.ac) == null || n.abort(os), r.fn !== null && (r.teardown = zl), r.ac = null, sr(r, 0), hi(r));
}
function Ga(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      t.teardown && t.fn !== null && Fn(t);
}
let ps = null, yn = null, B = null, Qn = null, we = null, Ms = null, er = !1, ms = !1, _n = null, Or = null;
var Li = 0;
let xc = 1;
var Tn, Ft, en, Cn, Sn, Nn, St, An, Re, ur, Nt, it, ht, $n, tn, te, Os, Yn, Is, qa, Ya, wn, wc, Kn;
const rs = class rs {
  constructor() {
    R(this, te);
    Q(this, "id", xc++);
    /** True as soon as `#process` was called */
    R(this, Tn, !1);
    Q(this, "linked", !0);
    /** @type {Batch | null} */
    R(this, Ft, null);
    /** @type {Batch | null} */
    R(this, en, null);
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
    R(this, Cn, /* @__PURE__ */ new Set());
    /**
     * If a fork is discarded, we need to destroy any effects that are no longer needed
     * @type {Set<(batch: Batch) => void>}
     */
    R(this, Sn, /* @__PURE__ */ new Set());
    /**
     * The number of async effects that are currently in flight
     */
    R(this, Nn, 0);
    /**
     * Async effects that are currently in flight, _not_ inside a pending boundary
     * @type {Map<Effect, number>}
     */
    R(this, St, /* @__PURE__ */ new Map());
    /**
     * A deferred that resolves when the batch is committed, used with `settled()`
     * TODO replace with Promise.withResolvers once supported widely enough
     * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
     */
    R(this, An, null);
    /**
     * The root effects that need to be flushed
     * @type {Effect[]}
     */
    R(this, Re, []);
    /**
     * Effects created while this batch was active.
     * @type {Effect[]}
     */
    R(this, ur, []);
    /**
     * Deferred effects (which run after async work has completed) that are DIRTY
     * @type {Set<Effect>}
     */
    R(this, Nt, /* @__PURE__ */ new Set());
    /**
     * Deferred effects that are MAYBE_DIRTY
     * @type {Set<Effect>}
     */
    R(this, it, /* @__PURE__ */ new Set());
    /**
     * A map of branches that still exist, but will be destroyed when this batch
     * is committed — we skip over these during `process`.
     * The value contains child effects that were dirty/maybe_dirty before being reset,
     * so they can be rescheduled if the branch survives.
     * @type {Map<Effect, { d: Effect[], m: Effect[] }>}
     */
    R(this, ht, /* @__PURE__ */ new Map());
    /**
     * Inverse of #skipped_branches which we need to tell prior batches to unskip them when committing
     * @type {Set<Effect>}
     */
    R(this, $n, /* @__PURE__ */ new Set());
    Q(this, "is_fork", !1);
    R(this, tn, !1);
    yn === null ? ps = yn = this : (O(yn, en, this), O(this, Ft, yn)), yn = this;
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
        le(s, ve), n(s);
      for (s of r.m)
        le(s, yt), n(s);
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
    t.v !== pe && !this.previous.has(t) && this.previous.set(t, t.v), (t.f & Vt) === 0 && (this.current.set(t, [n, r]), we == null || we.set(t, n)), this.is_fork || (t.v = n);
  }
  activate() {
    B = this;
  }
  deactivate() {
    B = null, we = null;
  }
  flush() {
    try {
      ms = !0, B = this, P(this, te, Yn).call(this);
    } finally {
      Li = 0, Ms = null, _n = null, Or = null, ms = !1, B = null, we = null, un.clear();
    }
  }
  discard() {
    var t;
    for (const n of g(this, Sn)) n(this);
    g(this, Sn).clear();
    for (const n of this.async_deriveds.values())
      n.reject(qn);
    P(this, te, Kn).call(this), (t = g(this, An)) == null || t.resolve();
  }
  /**
   * @param {Effect} effect
   */
  register_created_effect(t) {
    g(this, ur).push(t);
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
    return (g(this, An) ?? O(this, An, Na())).promise;
  }
  static ensure() {
    if (B === null) {
      const t = B = new rs();
      !ms && !er && It(() => {
        g(t, Tn) || t.flush();
      });
    }
    return B;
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
    if (Ms = t, (s = t.b) != null && s.is_pending && (t.f & (Rn | as | Aa)) !== 0 && (t.f & mn) === 0) {
      t.b.defer_effect(t);
      return;
    }
    for (var n = t; n.parent !== null; ) {
      n = n.parent;
      var r = n.f;
      if (_n !== null && n === U && (V === null || (V.f & _e) === 0))
        return;
      if ((r & (Lt | ut)) !== 0) {
        if ((r & me) === 0)
          return;
        n.f ^= me;
      }
    }
    g(this, Re).push(n);
  }
};
Tn = new WeakMap(), Ft = new WeakMap(), en = new WeakMap(), Cn = new WeakMap(), Sn = new WeakMap(), Nn = new WeakMap(), St = new WeakMap(), An = new WeakMap(), Re = new WeakMap(), ur = new WeakMap(), Nt = new WeakMap(), it = new WeakMap(), ht = new WeakMap(), $n = new WeakMap(), tn = new WeakMap(), te = new WeakSet(), Os = function() {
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
}, Yn = function() {
  var l, c, u, d;
  O(this, Tn, !0), Li++ > 1e3 && (P(this, te, Kn).call(this), _c());
  for (const f of g(this, Nt))
    g(this, it).delete(f), le(f, ve), this.schedule(f);
  for (const f of g(this, it))
    le(f, yt), this.schedule(f);
  const t = g(this, Re);
  O(this, Re, []), this.apply();
  var n = _n = [], r = [], s = Or = [];
  for (const f of t)
    try {
      P(this, te, Is).call(this, f, n, r);
    } catch (x) {
      throw Za(f), P(this, te, Os).call(this) || this.discard(), x;
    }
  if (B = null, s.length > 0) {
    var i = rs.ensure();
    for (const f of s)
      i.schedule(f);
  }
  if (_n = null, Or = null, P(this, te, Os).call(this)) {
    P(this, te, wn).call(this, r), P(this, te, wn).call(this, n);
    for (const [f, x] of g(this, ht))
      Ja(f, x);
    s.length > 0 && /** @type {unknown} */
    P(l = B, te, Yn).call(l);
    return;
  }
  const a = P(this, te, qa).call(this);
  if (a) {
    P(this, te, wn).call(this, r), P(this, te, wn).call(this, n), P(c = a, te, Ya).call(c, this);
    return;
  }
  g(this, Nt).clear(), g(this, it).clear();
  for (const f of g(this, Cn)) f(this);
  g(this, Cn).clear(), Qn = this, Ri(r), Ri(n), Qn = null, (u = g(this, An)) == null || u.resolve();
  var o = (
    /** @type {Batch | null} */
    /** @type {unknown} */
    B
  );
  if (g(this, Nn) === 0 && (g(this, Re).length === 0 || o !== null) && P(this, te, Kn).call(this), g(this, Re).length > 0)
    if (o !== null) {
      const f = o;
      g(f, Re).push(...g(this, Re).filter((x) => !g(f, Re).includes(x)));
    } else
      o = this;
  o !== null && P(d = o, te, Yn).call(d);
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
    var i = s.f, a = (i & (ut | Lt)) !== 0, o = a && (i & me) !== 0, l = o || (i & $e) !== 0 || g(this, ht).has(s);
    if (!l && s.fn !== null) {
      a ? s.f ^= me : (i & Rn) !== 0 ? n.push(s) : br(s) && ((i & ot) !== 0 && g(this, it).add(s), Fn(s));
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
}, qa = function() {
  for (var t = g(this, Ft); t !== null; ) {
    if (!t.is_fork) {
      for (const [n, [, r]] of this.current)
        if (t.current.has(n) && !r)
          return t;
    }
    t = g(t, Ft);
  }
  return null;
}, /**
 * @param {Batch} batch
 */
Ya = function(t) {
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
          a & (kn | ot) && !this.async_deriveds.has(o) && (g(this, it).delete(o), le(o, ve), this.schedule(o));
        }
      }
  };
  for (const s of this.current.keys())
    n(s);
  this.oncommit(() => t.discard()), P(r = t, te, Kn).call(r), B = this, P(this, te, Yn).call(this);
}, /**
 * @param {Effect[]} effects
 */
wn = function(t) {
  for (var n = 0; n < t.length; n += 1)
    Fa(t[n], g(this, Nt), g(this, it));
}, wc = function() {
  var d;
  for (let f = ps; f !== null; f = g(f, en)) {
    var t = f.id < this.id, n = [];
    for (const [x, [p, v]] of this.current) {
      if (f.current.has(x)) {
        var r = (
          /** @type {[any, boolean]} */
          f.current.get(x)[0]
        );
        if (t && p !== r)
          f.current.set(x, [p, v]);
        else
          continue;
      }
      n.push(x);
    }
    if (t)
      for (const [x, p] of this.async_deriveds) {
        const v = f.async_deriveds.get(x);
        v && p.promise.then(v.resolve).catch(v.reject);
      }
    var s = [...f.current.keys()].filter(
      (x) => !/** @type {[any, boolean]} */
      f.current.get(x)[1]
    );
    if (!(!g(f, Tn) || s.length === 0)) {
      var i = s.filter((x) => !this.current.has(x));
      if (i.length === 0)
        t && f.discard();
      else if (n.length > 0) {
        if (t)
          for (const x of g(this, $n))
            f.unskip_effect(x, (p) => {
              var v;
              (p.f & (ot | kn)) !== 0 ? f.schedule(p) : P(v = f, te, wn).call(v, [p]);
            });
        f.activate();
        var a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map();
        for (var l of n)
          Ka(l, i, a, o);
        o = /* @__PURE__ */ new Map();
        var c = [...f.current].filter(([x, p]) => {
          const v = this.current.get(x);
          return v ? v[0] !== p[0] || v[1] !== p[1] : !0;
        }).map(([x]) => x);
        if (c.length > 0)
          for (const x of g(this, ur))
            (x.f & (Ue | $e | Xr)) === 0 && ii(x, c, o) && ((x.f & (kn | ot)) !== 0 ? (le(x, ve), f.schedule(x)) : g(f, Nt).add(x));
        if (g(f, Re).length > 0 && !g(f, tn)) {
          f.apply();
          for (var u of g(f, Re))
            P(d = f, te, Is).call(d, u, [], []);
          O(f, Re, []);
        }
        f.deactivate();
      }
    }
  }
}, Kn = function() {
  if (this.linked) {
    var t = g(this, Ft), n = g(this, en);
    t === null ? ps = n : O(t, en, n), n === null ? yn = t : O(n, Ft, t), this.linked = !1;
  }
};
let Xt = rs;
function I(e) {
  var t = er;
  er = !0;
  try {
    for (var n; ; ) {
      if (lc(), B === null)
        return (
          /** @type {T} */
          n
        );
      B.flush();
    }
  } finally {
    er = t;
  }
}
function _c() {
  try {
    Yl();
  } catch (e) {
    Ut(e, Ms);
  }
}
let rt = null;
function Ri(e) {
  var t = e.length;
  if (t !== 0) {
    for (var n = 0; n < t; ) {
      var r = e[n++];
      if ((r.f & (Ue | $e)) === 0 && br(r) && (rt = /* @__PURE__ */ new Set(), Fn(r), r.deps === null && r.first === null && r.nodes === null && r.teardown === null && r.ac === null && fo(r), (rt == null ? void 0 : rt.size) > 0)) {
        un.clear();
        for (const s of rt) {
          if ((s.f & (Ue | $e)) !== 0) continue;
          const i = [s];
          let a = s.parent;
          for (; a !== null; )
            rt.has(a) && (rt.delete(a), i.push(a)), a = a.parent;
          for (let o = i.length - 1; o >= 0; o--) {
            const l = i[o];
            (l.f & (Ue | $e)) === 0 && Fn(l);
          }
        }
        rt.clear();
      }
    }
    rt = null;
  }
}
function Ka(e, t, n, r) {
  if (!n.has(e) && (n.add(e), e.reactions !== null))
    for (const s of e.reactions) {
      const i = s.f;
      (i & _e) !== 0 ? Ka(
        /** @type {Derived} */
        s,
        t,
        n,
        r
      ) : (i & (kn | ot)) !== 0 && (i & ve) === 0 && ii(s, t, r) && (le(s, ve), ai(
        /** @type {Effect} */
        s
      ));
    }
}
function ii(e, t, n) {
  const r = n.get(e);
  if (r !== void 0) return r;
  if (e.deps !== null)
    for (const s of e.deps) {
      if (Hr.call(t, s))
        return !0;
      if ((s.f & _e) !== 0 && ii(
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
function ai(e) {
  B.schedule(e);
}
function Ja(e, t) {
  if (!((e.f & ut) !== 0 && (e.f & me) !== 0)) {
    (e.f & ve) !== 0 ? t.d.push(e) : (e.f & yt) !== 0 && t.m.push(e), le(e, me);
    for (var n = e.first; n !== null; )
      Ja(n, t), n = n.next;
  }
}
function Za(e) {
  le(e, me);
  for (var t = e.first; t !== null; )
    Za(t), t = t.next;
}
let Kr = /* @__PURE__ */ new Set();
const un = /* @__PURE__ */ new Map();
let Qa = !1;
function pn(e, t) {
  var n = {
    f: 0,
    // TODO ideally we could skip this altogether, but it causes type errors
    v: e,
    reactions: null,
    equals: La,
    rv: 0,
    wv: 0
  };
  return n;
}
// @__NO_SIDE_EFFECTS__
function st(e, t) {
  const n = pn(e);
  return mo(n), n;
}
// @__NO_SIDE_EFFECTS__
function eo(e, t = !1, n = !0) {
  const r = pn(e);
  return t || (r.equals = Ra), r;
}
function He(e, t, n = !1) {
  V !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!ct || (V.f & Xr) !== 0) && Pa() && (V.f & (_e | ot | kn | Xr)) !== 0 && (bt === null || !bt.has(e)) && ec();
  let r = n ? Mt(t) : t;
  return jn(e, r, Or);
}
function jn(e, t, n = null) {
  if (!e.equals(t)) {
    un.set(e, Rt ? t : e.v);
    var r = Xt.ensure();
    if (r.capture(e, t), (e.f & _e) !== 0) {
      const s = (
        /** @type {Derived} */
        e
      );
      (e.f & ve) !== 0 && si(s), we === null && ri(s);
    }
    e.wv = vo(), to(e, ve, n), U !== null && (U.f & me) !== 0 && (U.f & (ut | Lt)) === 0 && (Ge === null ? Ic([e]) : Ge.push(e)), !r.is_fork && Kr.size > 0 && !Qa && kc();
  }
  return t;
}
function kc() {
  Qa = !1;
  for (const e of Kr) {
    (e.f & me) !== 0 && le(e, yt);
    let t;
    try {
      t = br(e);
    } catch {
      t = !0;
    }
    t && Fn(e);
  }
  Kr.clear();
}
function tr(e) {
  He(e, e.v + 1);
}
function to(e, t, n) {
  var r = e.reactions;
  if (r !== null)
    for (var s = r.length, i = 0; i < s; i++) {
      var a = r[i], o = a.f, l = (o & ve) === 0;
      if (l && le(a, t), (o & Xr) !== 0)
        Kr.add(
          /** @type {Effect} */
          a
        );
      else if ((o & _e) !== 0) {
        var c = (
          /** @type {Derived} */
          a
        );
        we == null || we.delete(c), (o & hn) === 0 && (o & Qe && (U === null || (U.f & Gr) === 0) && (a.f |= hn), to(c, yt, n));
      } else if (l) {
        var u = (
          /** @type {Effect} */
          a
        );
        (o & ot) !== 0 && rt !== null && rt.add(u), n !== null ? n.push(u) : ai(u);
      }
    }
}
function Mt(e) {
  if (typeof e != "object" || e === null || cn in e)
    return e;
  const t = Sa(e);
  if (t !== Dl && t !== jl)
    return e;
  var n = /* @__PURE__ */ new Map(), r = ti(e), s = /* @__PURE__ */ st(0), i = fn, a = (o) => {
    if (fn === i)
      return o();
    var l = V, c = fn;
    je(null), Fi(i);
    var u = o();
    return je(l), Fi(c), u;
  };
  return r && n.set("length", /* @__PURE__ */ st(
    /** @type {any[]} */
    e.length
  )), new Proxy(
    /** @type {any} */
    e,
    {
      defineProperty(o, l, c) {
        (!("value" in c) || c.configurable === !1 || c.enumerable === !1 || c.writable === !1) && Zl();
        var u = n.get(l);
        return u === void 0 ? a(() => {
          var d = /* @__PURE__ */ st(c.value);
          return n.set(l, d), d;
        }) : He(u, c.value, !0), !0;
      },
      deleteProperty(o, l) {
        var c = n.get(l);
        if (c === void 0) {
          if (l in o) {
            const u = a(() => /* @__PURE__ */ st(pe));
            n.set(l, u), tr(s);
          }
        } else
          He(c, pe), tr(s);
        return !0;
      },
      get(o, l, c) {
        var x;
        if (l === cn)
          return e;
        var u = n.get(l), d = l in o;
        if (u === void 0 && (!d || (x = ln(o, l)) != null && x.writable) && (u = a(() => {
          var p = Mt(d ? o[l] : pe), v = /* @__PURE__ */ st(p);
          return v;
        }), n.set(l, u)), u !== void 0) {
          var f = D(u);
          return f === pe ? void 0 : f;
        }
        return Reflect.get(o, l, c);
      },
      getOwnPropertyDescriptor(o, l) {
        var c = Reflect.getOwnPropertyDescriptor(o, l);
        if (c && "value" in c) {
          var u = n.get(l);
          u && (c.value = D(u));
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
        if (c !== void 0 || U !== null && (!u || (f = ln(o, l)) != null && f.writable)) {
          c === void 0 && (c = a(() => {
            var x = u ? Mt(o[l]) : pe, p = /* @__PURE__ */ st(x);
            return p;
          }), n.set(l, c));
          var d = D(c);
          if (d === pe)
            return !1;
        }
        return u;
      },
      set(o, l, c, u) {
        var b;
        var d = n.get(l), f = l in o;
        if (r && l === "length")
          for (var x = c; x < /** @type {Source<number>} */
          d.v; x += 1) {
            var p = n.get(x + "");
            p !== void 0 ? He(p, pe) : x in o && (p = a(() => /* @__PURE__ */ st(pe)), n.set(x + "", p));
          }
        if (d === void 0)
          (!f || (b = ln(o, l)) != null && b.writable) && (d = a(() => /* @__PURE__ */ st(void 0)), He(d, Mt(c)), n.set(l, d));
        else {
          f = d.v !== pe;
          var v = a(() => Mt(c));
          He(d, v);
        }
        var m = Reflect.getOwnPropertyDescriptor(o, l);
        if (m != null && m.set && m.set.call(u, c), !f) {
          if (r && typeof l == "string") {
            var w = (
              /** @type {Source<number>} */
              n.get("length")
            ), h = Number(l);
            Number.isInteger(h) && h >= w.v && He(w, h + 1);
          }
          tr(s);
        }
        return !0;
      },
      ownKeys(o) {
        D(s);
        var l = Reflect.ownKeys(o).filter((d) => {
          var f = n.get(d);
          return f === void 0 || f.v !== pe;
        });
        for (var [c, u] of n)
          u.v !== pe && !(c in o) && l.push(c);
        return l;
      },
      setPrototypeOf() {
        Ql();
      }
    }
  );
}
function Pi(e) {
  try {
    if (e !== null && typeof e == "object" && cn in e)
      return e[cn];
  } catch {
  }
  return e;
}
function Ec(e, t) {
  return Object.is(Pi(e), Pi(t));
}
var Di, no, ro, so;
function Ls() {
  if (Di === void 0) {
    Di = window, no = /Firefox/.test(navigator.userAgent);
    var e = Element.prototype, t = Node.prototype, n = Text.prototype;
    ro = ln(t, "firstChild").get, so = ln(t, "nextSibling").get, Ii(e) && (e[Cs] = void 0, e[Ar] = null, e[Ss] = void 0, e.__e = void 0), Ii(n) && (n[Gn] = void 0);
  }
}
function vt(e = "") {
  return document.createTextNode(e);
}
// @__NO_SIDE_EFFECTS__
function zn(e) {
  return (
    /** @type {TemplateNode | null} */
    ro.call(e)
  );
}
// @__NO_SIDE_EFFECTS__
function Dt(e) {
  return (
    /** @type {TemplateNode | null} */
    so.call(e)
  );
}
function W(e, t) {
  if (!q)
    return /* @__PURE__ */ zn(e);
  var n = /* @__PURE__ */ zn(se);
  if (n === null)
    n = se.appendChild(vt());
  else if (t && n.nodeType !== ni) {
    var r = vt();
    return n == null || n.before(r), Ve(r), r;
  }
  return t && oo(
    /** @type {Text} */
    n
  ), Ve(n), n;
}
function J(e, t = 1, n = !1) {
  let r = q ? se : e;
  for (var s; t--; )
    s = r, r = /** @type {TemplateNode} */
    /* @__PURE__ */ Dt(r);
  if (!q)
    return r;
  if (n) {
    if ((r == null ? void 0 : r.nodeType) !== ni) {
      var i = vt();
      return r === null ? s == null || s.after(i) : r.before(i), Ve(i), i;
    }
    oo(
      /** @type {Text} */
      r
    );
  }
  return Ve(r), r;
}
function io(e) {
  e.textContent = "";
}
function ao() {
  return !1;
}
function oi(e, t, n) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    n ? document.createElement(e, { is: n }) : document.createElement(e)
  );
}
function oo(e) {
  if (
    /** @type {string} */
    e.nodeValue.length < 65536
  )
    return;
  let t = e.nextSibling;
  for (; t !== null && t.nodeType === ni; )
    t.remove(), e.nodeValue += /** @type {string} */
    t.nodeValue, t = e.nextSibling;
}
let ji = !1;
function Tc() {
  ji || (ji = !0, document.addEventListener(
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
            (t = n[Ma]) == null || t.call(n);
      });
    },
    // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
    { capture: !0 }
  ));
}
function li(e) {
  var t = V, n = U;
  je(null), et(null);
  try {
    return e();
  } finally {
    je(t), et(n);
  }
}
function Cc(e) {
  U === null && (V === null && ql(), Gl()), Rt && Xl();
}
function Sc(e, t) {
  var n = t.last;
  n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
}
function wt(e, t) {
  var n = U;
  n !== null && (n.f & $e) !== 0 && (e |= $e);
  var r = {
    ctx: Me,
    deps: null,
    nodes: null,
    f: e | ve | Qe,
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
  if ((e & Rn) !== 0)
    _n !== null ? _n.push(r) : Xt.ensure().schedule(r);
  else if (t !== null) {
    try {
      Fn(r);
    } catch (a) {
      throw Oe(r), a;
    }
    s.deps === null && s.teardown === null && s.nodes === null && s.first === s.last && // either `null`, or a singular child
    (s.f & gn) === 0 && (s = s.first, (e & ot) !== 0 && (e & Pn) !== 0 && s !== null && (s.f |= Pn));
  }
  if (s !== null && (s.parent = n, n !== null && Sc(s, n), V !== null && (V.f & _e) !== 0 && (e & Lt) === 0)) {
    var i = (
      /** @type {Derived} */
      V
    );
    (i.effects ?? (i.effects = [])).push(s);
  }
  return r;
}
function ci() {
  return V !== null && !ct;
}
function ui(e) {
  const t = wt(as, null);
  return le(t, me), t.teardown = e, t;
}
function cs(e) {
  Cc();
  var t = (
    /** @type {Effect} */
    U.f
  ), n = !V && (t & ut) !== 0 && Me !== null && !Me.i;
  if (n) {
    var r = (
      /** @type {ComponentContext} */
      Me
    );
    (r.e ?? (r.e = [])).push(e);
  } else
    return lo(e);
}
function lo(e) {
  return wt(Rn | Wl, e);
}
function Nc(e) {
  Xt.ensure();
  const t = wt(Lt | gn, e);
  return () => {
    Oe(t);
  };
}
function Ac(e) {
  Xt.ensure();
  const t = wt(Lt | gn, e);
  return (n = {}) => new Promise((r) => {
    n.outro ? dn(t, () => {
      Oe(t), r(void 0);
    }) : (Oe(t), r(void 0));
  });
}
function co(e) {
  return wt(Rn, e);
}
function $c(e) {
  return wt(kn | gn, e);
}
function di(e, t = 0) {
  return wt(as | t, e);
}
function Z(e, t = [], n = [], r = []) {
  mc(r, t, n, (s) => {
    wt(as, () => {
      e(...s.map(D));
    });
  });
}
function fi(e, t = 0) {
  var n = wt(ot | t, e);
  return n;
}
function Je(e) {
  return wt(ut | gn, e);
}
function uo(e) {
  var t = e.teardown;
  if (t !== null) {
    const n = Rt, r = V;
    zi(!0), je(null);
    try {
      t.call(null);
    } finally {
      zi(n), je(r);
    }
  }
}
function hi(e, t = !1) {
  var n = e.first;
  for (e.first = e.last = null; n !== null; ) {
    const s = n.ac;
    s !== null && li(() => {
      s.abort(os);
    });
    var r = n.next;
    (n.f & Lt) !== 0 ? n.parent = null : Oe(n, t), n = r;
  }
}
function Mc(e) {
  for (var t = e.first; t !== null; ) {
    var n = t.next;
    (t.f & ut) === 0 && Oe(t), t = n;
  }
}
function Oe(e, t = !0) {
  var n = !1;
  (t || (e.f & Bl) !== 0) && e.nodes !== null && e.nodes.end !== null && (Oc(
    e.nodes.start,
    /** @type {TemplateNode} */
    e.nodes.end
  ), n = !0), e.f |= Ts, hi(e, t && !n), sr(e, 0);
  var r = e.nodes && e.nodes.t;
  if (r !== null)
    for (const i of r)
      i.stop();
  uo(e), e.f ^= Ts, e.f |= Ue;
  var s = e.parent;
  s !== null && s.first !== null && fo(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.fn = e.nodes = e.ac = e.b = null;
}
function Oc(e, t) {
  for (; e !== null; ) {
    var n = e === t ? null : /* @__PURE__ */ Dt(e);
    e.remove(), e = n;
  }
}
function fo(e) {
  var t = e.parent, n = e.prev, r = e.next;
  n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n));
}
function dn(e, t, n = !0) {
  var r = [];
  ho(e, r, !0);
  var s = () => {
    n && Oe(e), t && t();
  }, i = r.length;
  if (i > 0) {
    var a = () => --i || s();
    for (var o of r)
      o.out(a);
  } else
    s();
}
function ho(e, t, n) {
  if ((e.f & $e) === 0) {
    e.f ^= $e;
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
        ho(s, t, a ? n : !1);
      }
      s = i;
    }
  }
}
function Jr(e) {
  po(e, !0);
}
function po(e, t) {
  if ((e.f & $e) !== 0) {
    e.f ^= $e, (e.f & me) === 0 && (le(e, ve), Xt.ensure().schedule(e));
    for (var n = e.first; n !== null; ) {
      var r = n.next, s = (n.f & Pn) !== 0 || (n.f & ut) !== 0;
      po(n, s ? t : !1), n = r;
    }
    var i = e.nodes && e.nodes.t;
    if (i !== null)
      for (const a of i)
        (a.is_global || t) && a.in();
  }
}
function pi(e, t) {
  if (e.nodes)
    for (var n = e.nodes.start, r = e.nodes.end; n !== null; ) {
      var s = n === r ? null : /* @__PURE__ */ Dt(n);
      t.append(n), n = s;
    }
}
let Ir = !1, Rt = !1;
function zi(e) {
  Rt = e;
}
let V = null, ct = !1;
function je(e) {
  V = e;
}
let U = null;
function et(e) {
  U = e;
}
let bt = null;
function mo(e) {
  V !== null && (bt ?? (bt = /* @__PURE__ */ new Set())).add(e);
}
let De = null, ze = 0, Ge = null;
function Ic(e) {
  Ge = e;
}
let go = 1, Kt = 0, fn = Kt;
function Fi(e) {
  fn = e;
}
function vo() {
  return ++go;
}
function br(e) {
  var t = e.f;
  if ((t & ve) !== 0)
    return !0;
  if (t & _e && (e.f &= ~hn), (t & yt) !== 0) {
    for (var n = (
      /** @type {Value[]} */
      e.deps
    ), r = n.length, s = 0; s < r; s++) {
      var i = n[s];
      if (br(
        /** @type {Derived} */
        i
      ) && Xa(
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
function bo(e, t, n = !0) {
  var r = e.reactions;
  if (r !== null && !(bt !== null && bt.has(e)))
    for (var s = 0; s < r.length; s++) {
      var i = r[s];
      (i.f & _e) !== 0 ? bo(
        /** @type {Derived} */
        i,
        t,
        !1
      ) : t === i && (n ? le(i, ve) : (i.f & me) !== 0 && le(i, yt), ai(
        /** @type {Effect} */
        i
      ));
    }
}
function yo(e) {
  var v;
  var t = De, n = ze, r = Ge, s = V, i = bt, a = Me, o = ct, l = fn, c = e.f;
  De = /** @type {null | Value[]} */
  null, ze = 0, Ge = null, V = (c & (ut | Lt)) === 0 ? e : null, bt = null, Dn(e.ctx), ct = !1, fn = ++Kt, e.ac !== null && (li(() => {
    e.ac.abort(os);
  }), e.ac = null);
  try {
    e.f |= Gr;
    var u = (
      /** @type {Function} */
      e.fn
    ), d = u();
    e.f |= mn;
    var f = e.deps, x = B == null ? void 0 : B.is_fork;
    if (De !== null) {
      var p;
      if (x || sr(e, ze), f !== null && ze > 0)
        for (f.length = ze + De.length, p = 0; p < De.length; p++)
          f[ze + p] = De[p];
      else
        e.deps = f = De;
      if (ci() && (e.f & Qe) !== 0)
        for (p = ze; p < f.length; p++)
          ((v = f[p]).reactions ?? (v.reactions = [])).push(e);
    } else !x && f !== null && ze < f.length && (sr(e, ze), f.length = ze);
    if (Pa() && Ge !== null && !ct && f !== null && (e.f & (_e | yt | ve)) === 0)
      for (p = 0; p < /** @type {Source[]} */
      Ge.length; p++)
        bo(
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
    return (e.f & Vt) !== 0 && (e.f ^= Vt), d;
  } catch (m) {
    return ja(m);
  } finally {
    e.f ^= Gr, De = t, ze = n, Ge = r, V = s, bt = i, Dn(a), ct = o, fn = l;
  }
}
function Lc(e, t) {
  let n = t.reactions;
  if (n !== null) {
    var r = Rl.call(n, e);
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
    (i.f & Qe) !== 0 && (i.f ^= Qe, i.f &= ~hn), i.v !== pe && ri(i), yc(i), sr(i, 0);
  }
}
function sr(e, t) {
  var n = e.deps;
  if (n !== null)
    for (var r = t; r < n.length; r++)
      Lc(e, n[r]);
}
function Fn(e) {
  var t = e.f;
  if ((t & Ue) === 0) {
    le(e, me);
    var n = U, r = Ir;
    U = e, Ir = !0;
    try {
      (t & (ot | Aa)) !== 0 ? Mc(e) : hi(e), uo(e);
      var s = yo(e);
      e.teardown = typeof s == "function" ? s : null, e.wv = go;
      var i;
      Ca && oc && (e.f & ve) !== 0 && e.deps;
    } finally {
      Ir = r, U = n;
    }
  }
}
function D(e) {
  var t = e.f, n = (t & _e) !== 0;
  if (V !== null && !ct) {
    var r = U !== null && (U.f & Ue) !== 0;
    if (!r && (bt === null || !bt.has(e))) {
      var s = V.deps;
      if ((V.f & Gr) !== 0)
        e.rv < Kt && (e.rv = Kt, De === null && s !== null && s[ze] === e ? ze++ : De === null ? De = [e] : De.push(e));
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
      return ((a.f & me) === 0 && a.reactions !== null || wo(a)) && (o = si(a)), un.set(a, o), o;
    }
    var l = (a.f & Qe) === 0 && !ct && V !== null && (Ir || (V.f & Qe) !== 0), c = (a.f & mn) === 0;
    br(a) && (l && (a.f |= Qe), Xa(a)), l && !c && (Ga(a), xo(a));
  }
  if (we != null && we.has(e))
    return we.get(e);
  if ((e.f & Vt) !== 0)
    throw e.v;
  return e.v;
}
function xo(e) {
  if (e.f |= Qe, e.deps !== null)
    for (const t of e.deps)
      (t.reactions ?? (t.reactions = [])).push(e), (t.f & _e) !== 0 && (t.f & Qe) === 0 && (Ga(
        /** @type {Derived} */
        t
      ), xo(
        /** @type {Derived} */
        t
      ));
}
function wo(e) {
  if (e.v === pe) return !0;
  if (e.deps === null) return !1;
  for (const t of e.deps)
    if (un.has(t) || (t.f & _e) !== 0 && wo(
      /** @type {Derived} */
      t
    ))
      return !0;
  return !1;
}
function mi(e) {
  var t = ct;
  try {
    return ct = !0, e();
  } finally {
    ct = t;
  }
}
const Jt = Symbol("events"), _o = /* @__PURE__ */ new Set(), Rs = /* @__PURE__ */ new Set();
function Rc(e, t, n, r = {}) {
  function s(i) {
    if (r.capture || Ps.call(t, i), !i.cancelBubble)
      return li(() => n == null ? void 0 : n.call(this, i));
  }
  return e.startsWith("pointer") || e.startsWith("touch") || e === "wheel" ? It(() => {
    t.addEventListener(e, s, r);
  }) : t.addEventListener(e, s, r), s;
}
function us(e, t, n, r, s) {
  var i = { capture: r, passive: s }, a = Rc(e, t, n, i);
  (t === document.body || // @ts-ignore
  t === window || // @ts-ignore
  t === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
  t instanceof HTMLMediaElement) && ui(() => {
    t.removeEventListener(e, a, i);
  });
}
function K(e, t, n) {
  (t[Jt] ?? (t[Jt] = {}))[e] = n;
}
function Xe(e) {
  for (var t = 0; t < e.length; t++)
    _o.add(e[t]);
  for (var n of Rs)
    n(e);
}
let Bi = null;
function Ps(e) {
  var v, m;
  var t = this, n = (
    /** @type {Node} */
    t.ownerDocument
  ), r = e.type, s = ((v = e.composedPath) == null ? void 0 : v.call(e)) || [], i = (
    /** @type {null | Element} */
    s[0] || e.target
  );
  Bi = e;
  var a = 0, o = Bi === e && e[Jt];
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
    Vr(e, "currentTarget", {
      configurable: !0,
      get() {
        return i || n;
      }
    });
    var u = V, d = U;
    je(null), et(null);
    try {
      for (var f, x = []; i !== null && i !== t; ) {
        try {
          var p = (m = i[Jt]) == null ? void 0 : m[r];
          p != null && (!/** @type {any} */
          i.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
          // -> the target could not have been disabled because it emits the event in the first place
          e.target === i) && p.call(i, e);
        } catch (w) {
          f ? x.push(w) : f = w;
        }
        if (e.cancelBubble) break;
        a++, i = a < s.length ? (
          /** @type {Element} */
          s[a]
        ) : null;
      }
      if (f) {
        for (let w of x)
          queueMicrotask(() => {
            throw w;
          });
        throw f;
      }
    } finally {
      e[Jt] = t, delete e.currentTarget, je(u), et(d);
    }
  }
}
var ka;
const gs = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  ((ka = globalThis == null ? void 0 : globalThis.window) == null ? void 0 : ka.trustedTypes) && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (e) => e
  })
);
function Pc(e) {
  return (
    /** @type {string} */
    (gs == null ? void 0 : gs.createHTML(e)) ?? e
  );
}
function Dc(e) {
  var t = oi("template");
  return t.innerHTML = Pc(e.replaceAll("<!>", "<!---->")), t.content;
}
function Lr(e, t) {
  var n = (
    /** @type {Effect} */
    U
  );
  n.nodes === null && (n.nodes = { start: e, end: t, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function ne(e, t) {
  var n = (t & Ol) !== 0, r = (t & Il) !== 0, s, i = !e.startsWith("<!>");
  return () => {
    if (q)
      return Lr(se, null), se;
    s === void 0 && (s = Dc(i ? e : "<!>" + e), n || (s = /** @type {TemplateNode} */
    /* @__PURE__ */ zn(s)));
    var a = (
      /** @type {TemplateNode} */
      r || no ? document.importNode(s, !0) : s.cloneNode(!0)
    );
    if (n) {
      var o = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ zn(a)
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
  if (q) {
    var n = (
      /** @type {Effect & { nodes: EffectNodes }} */
      U
    );
    ((n.f & mn) === 0 || n.nodes.end === null) && (n.nodes.end = se), vr();
    return;
  }
  e !== null && e.before(
    /** @type {Node} */
    t
  );
}
const jc = ["touchstart", "touchmove"];
function zc(e) {
  return jc.includes(e);
}
function fe(e, t) {
  var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
  n !== /** @type {any} */
  (e[Gn] ?? (e[Gn] = e.nodeValue)) && (e[Gn] = n, e.nodeValue = `${n}`);
}
function gi(e, t) {
  return ko(e, t);
}
function Fc(e, t) {
  Ls(), t.intro = t.intro ?? !1;
  const n = t.target, r = q, s = se;
  try {
    for (var i = /* @__PURE__ */ zn(n); i && (i.nodeType !== gr || /** @type {Comment} */
    i.data !== Ta); )
      i = /* @__PURE__ */ Dt(i);
    if (!i)
      throw Ln;
    lt(!0), Ve(
      /** @type {Comment} */
      i
    );
    const a = ko(e, { ...t, anchor: i });
    return lt(!1), /**  @type {Exports} */
    a;
  } catch (a) {
    if (a instanceof Error && a.message.split(`
`).some((o) => o.startsWith("https://svelte.dev/e/")))
      throw a;
    return a !== Ln && console.warn("Failed to hydrate: ", a), t.recover === !1 && Kl(), Ls(), io(n), lt(!1), gi(e, t);
  } finally {
    lt(r), Ve(s);
  }
}
const Tr = /* @__PURE__ */ new Map();
function ko(e, { target: t, anchor: n, props: r = {}, events: s, context: i, intro: a = !0, transformError: o }) {
  Ls();
  var l = void 0, c = Ac(() => {
    var u = n ?? t.appendChild(vt());
    hc(
      /** @type {TemplateNode} */
      u,
      {
        pending: () => {
        }
      },
      (x) => {
        be({});
        var p = (
          /** @type {ComponentContext} */
          Me
        );
        if (i && (p.c = i), s && (r.$$events = s), q && Lr(
          /** @type {TemplateNode} */
          x,
          null
        ), l = e(x, r) || {}, q && (U.nodes.end = se, se === null || se.nodeType !== gr || /** @type {Comment} */
        se.data !== ei))
          throw ls(), Ln;
        ye();
      },
      o
    );
    var d = /* @__PURE__ */ new Set(), f = (x) => {
      for (var p = 0; p < x.length; p++) {
        var v = x[p];
        if (!d.has(v)) {
          d.add(v);
          var m = zc(v);
          for (const b of [t, document]) {
            var w = Tr.get(b);
            w === void 0 && (w = /* @__PURE__ */ new Map(), Tr.set(b, w));
            var h = w.get(v);
            h === void 0 ? (b.addEventListener(v, Ps, { passive: m }), w.set(v, 1)) : w.set(v, h + 1);
          }
        }
      }
    };
    return f(is(_o)), Rs.add(f), () => {
      var m;
      for (var x of d)
        for (const w of [t, document]) {
          var p = (
            /** @type {Map<string, number>} */
            Tr.get(w)
          ), v = (
            /** @type {number} */
            p.get(x)
          );
          --v == 0 ? (w.removeEventListener(x, Ps), p.delete(x), p.size === 0 && Tr.delete(w)) : p.set(x, v);
        }
      Rs.delete(f), u !== n && ((m = u.parentNode) == null || m.removeChild(u));
    };
  });
  return Ds.set(l, c), l;
}
let Ds = /* @__PURE__ */ new WeakMap();
function Eo(e, t) {
  const n = Ds.get(e);
  return n ? (Ds.delete(e), n(t)) : Promise.resolve();
}
var at, pt, We, nn, dr, fr, ss;
class Bc {
  /**
   * @param {TemplateNode} anchor
   * @param {boolean} transition
   */
  constructor(t, n = !0) {
    /** @type {TemplateNode} */
    Q(this, "anchor");
    /** @type {Map<Batch, Key>} */
    R(this, at, /* @__PURE__ */ new Map());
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
    R(this, pt, /* @__PURE__ */ new Map());
    /**
     * Similar to #onscreen with respect to the keys, but contains branches that are not yet
     * in the DOM, because their insertion is deferred.
     * @type {Map<Key, Branch>}
     */
    R(this, We, /* @__PURE__ */ new Map());
    /**
     * Keys of effects that are currently outroing
     * @type {Set<Key>}
     */
    R(this, nn, /* @__PURE__ */ new Set());
    /**
     * Whether to pause (i.e. outro) on change, or destroy immediately.
     * This is necessary for `<svelte:element>`
     */
    R(this, dr, !0);
    /**
     * @param {Batch} batch
     */
    R(this, fr, (t) => {
      if (g(this, at).has(t)) {
        var n = (
          /** @type {Key} */
          g(this, at).get(t)
        ), r = g(this, pt).get(n);
        if (r)
          Jr(r), g(this, nn).delete(n);
        else {
          var s = g(this, We).get(n);
          s && (Jr(s.effect), g(this, pt).set(n, s.effect), g(this, We).delete(n), s.fragment.lastChild.remove(), this.anchor.before(s.fragment), r = s.effect);
        }
        for (const [i, a] of g(this, at)) {
          if (g(this, at).delete(i), i === t)
            break;
          const o = g(this, We).get(a);
          o && (Oe(o.effect), g(this, We).delete(a));
        }
        for (const [i, a] of g(this, pt)) {
          if (i === n || g(this, nn).has(i)) continue;
          const o = () => {
            if (Array.from(g(this, at).values()).includes(i)) {
              var c = document.createDocumentFragment();
              pi(a, c), c.append(vt()), g(this, We).set(i, { effect: a, fragment: c });
            } else
              Oe(a);
            g(this, nn).delete(i), g(this, pt).delete(i);
          };
          g(this, dr) || !r ? (g(this, nn).add(i), dn(a, o, !1)) : o();
        }
      }
    });
    /**
     * @param {Batch} batch
     */
    R(this, ss, (t) => {
      g(this, at).delete(t);
      const n = Array.from(g(this, at).values());
      for (const [r, s] of g(this, We))
        n.includes(r) || (Oe(s.effect), g(this, We).delete(r));
    });
    this.anchor = t, O(this, dr, n);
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
    ), s = ao();
    if (n && !g(this, pt).has(t) && !g(this, We).has(t))
      if (s) {
        var i = document.createDocumentFragment(), a = vt();
        i.append(a), g(this, We).set(t, {
          effect: Je(() => n(a)),
          fragment: i
        });
      } else
        g(this, pt).set(
          t,
          Je(() => n(this.anchor))
        );
    if (g(this, at).set(r, t), s) {
      for (const [o, l] of g(this, pt))
        o === t ? r.unskip_effect(l) : r.skip_effect(l);
      for (const [o, l] of g(this, We))
        o === t ? r.unskip_effect(l.effect) : r.skip_effect(l.effect);
      r.oncommit(g(this, fr)), r.ondiscard(g(this, ss));
    } else
      q && (this.anchor = se), g(this, fr).call(this, r);
  }
}
at = new WeakMap(), pt = new WeakMap(), We = new WeakMap(), nn = new WeakMap(), dr = new WeakMap(), fr = new WeakMap(), ss = new WeakMap();
function _t(e, t, n = !1) {
  var r;
  q && (r = se, vr());
  var s = new Bc(e), i = n ? Pn : 0;
  function a(o, l) {
    if (q) {
      var c = Ia(
        /** @type {TemplateNode} */
        r
      );
      if (o !== parseInt(c.substring(1))) {
        var u = qr();
        Ve(u), s.anchor = u, lt(!1), s.ensure(o, l), lt(!0);
        return;
      }
    }
    s.ensure(o, l);
  }
  fi(() => {
    var o = !1;
    t((l, c = 0) => {
      o = !0, a(c, l);
    }), o || a(-1, null);
  }, i);
}
function To(e, t) {
  return t;
}
function Wc(e, t, n) {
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
            js(e, is(i.done)), f.delete(i), f.size === 0 && (e.outrogroups = null);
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
      io(u), u.append(c), e.items.clear();
    }
    js(e, t, !l);
  } else
    i = {
      pending: new Set(t),
      done: /* @__PURE__ */ new Set()
    }, (e.outrogroups ?? (e.outrogroups = /* @__PURE__ */ new Set())).add(i);
}
function js(e, t, n = !0) {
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
      pi(i, a);
    } else
      Oe(t[s], n);
  }
}
var Wi;
function Co(e, t, n, r, s, i = null) {
  var a = e, o = /* @__PURE__ */ new Map(), l = (t & Ea) !== 0;
  if (l) {
    var c = (
      /** @type {Element} */
      e
    );
    a = q ? Ve(/* @__PURE__ */ zn(c)) : c.appendChild(vt());
  }
  q && vr();
  var u = null, d = /* @__PURE__ */ Va(() => {
    var b = n();
    return (
      /** @type {V[]} */
      ti(b) ? b : b == null ? [] : is(b)
    );
  }), f, x = /* @__PURE__ */ new Map(), p = !0;
  function v(b) {
    (h.effect.f & Ue) === 0 && (h.pending.delete(b), h.fallback = u, Hc(h, f, a, t, r), u !== null && (f.length === 0 ? (u.f & gt) === 0 ? Jr(u) : (u.f ^= gt, Jn(u, null, a)) : dn(u, () => {
      u = null;
    })));
  }
  function m(b) {
    h.pending.delete(b);
  }
  var w = fi(() => {
    f = /** @type {V[]} */
    D(d);
    var b = f.length;
    let y = !1;
    if (q) {
      var _ = Ia(a) === Qs;
      _ !== (b === 0) && (a = qr(), Ve(a), lt(!1), y = !0);
    }
    for (var k = /* @__PURE__ */ new Set(), C = (
      /** @type {Batch} */
      B
    ), E = ao(), $ = 0; $ < b; $ += 1) {
      q && se.nodeType === gr && /** @type {Comment} */
      se.data === ei && (a = /** @type {Comment} */
      se, y = !0, lt(!1));
      var T = f[$], S = r(T, $), A = p ? null : o.get(S);
      A ? (A.v && jn(A.v, T), A.i && jn(A.i, $), E && C.unskip_effect(A.e)) : (A = Uc(
        o,
        p ? a : Wi ?? (Wi = vt()),
        T,
        S,
        $,
        s,
        t,
        n
      ), p || (A.e.f |= gt), o.set(S, A)), k.add(S);
    }
    if (b === 0 && i && !u && (p ? u = Je(() => i(a)) : (u = Je(() => i(Wi ?? (Wi = vt()))), u.f |= gt)), b > k.size && Vl(), q && b > 0 && Ve(qr()), !p)
      if (x.set(C, k), E) {
        for (const [M, Y] of o)
          k.has(M) || C.skip_effect(Y.e);
        C.oncommit(v), C.ondiscard(m);
      } else
        v(C);
    y && lt(!0), D(d);
  }), h = { effect: w, items: o, pending: x, outrogroups: null, fallback: u };
  p = !1, q && (a = se);
}
function Wn(e) {
  for (; e !== null && (e.f & ut) === 0; )
    e = e.next;
  return e;
}
function Hc(e, t, n, r, s) {
  var T, S, A, M, Y, j, N, H, ue;
  var i = (r & Cl) !== 0, a = t.length, o = e.items, l = Wn(e.effect.first), c, u = null, d, f = [], x = [], p, v, m, w;
  if (i)
    for (w = 0; w < a; w += 1)
      p = t[w], v = s(p, w), m = /** @type {EachItem} */
      o.get(v).e, (m.f & gt) === 0 && ((S = (T = m.nodes) == null ? void 0 : T.a) == null || S.measure(), (d ?? (d = /* @__PURE__ */ new Set())).add(m));
  for (w = 0; w < a; w += 1) {
    if (p = t[w], v = s(p, w), m = /** @type {EachItem} */
    o.get(v).e, e.outrogroups !== null)
      for (const xe of e.outrogroups)
        xe.pending.delete(m), xe.done.delete(m);
    if ((m.f & $e) !== 0 && (Jr(m), i && ((M = (A = m.nodes) == null ? void 0 : A.a) == null || M.unfix(), (d ?? (d = /* @__PURE__ */ new Set())).delete(m))), (m.f & gt) !== 0)
      if (m.f ^= gt, m === l)
        Jn(m, null, n);
      else {
        var h = u ? u.next : l;
        m === e.effect.last && (e.effect.last = m.prev), m.prev && (m.prev.next = m.next), m.next && (m.next.prev = m.prev), jt(e, u, m), jt(e, m, h), Jn(m, h, n), u = m, f = [], x = [], l = Wn(u.next);
        continue;
      }
    if (m !== l) {
      if (c !== void 0 && c.has(m)) {
        if (f.length < x.length) {
          var b = x[0], y;
          u = b.prev;
          var _ = f[0], k = f[f.length - 1];
          for (y = 0; y < f.length; y += 1)
            Jn(f[y], b, n);
          for (y = 0; y < x.length; y += 1)
            c.delete(x[y]);
          jt(e, _.prev, k.next), jt(e, u, _), jt(e, k, b), l = b, u = k, w -= 1, f = [], x = [];
        } else
          c.delete(m), Jn(m, l, n), jt(e, m.prev, m.next), jt(e, m, u === null ? e.effect.first : u.next), jt(e, u, m), u = m;
        continue;
      }
      for (f = [], x = []; l !== null && l !== m; )
        (c ?? (c = /* @__PURE__ */ new Set())).add(l), x.push(l), l = Wn(l.next);
      if (l === null)
        continue;
    }
    (m.f & gt) === 0 && f.push(m), u = m, l = Wn(m.next);
  }
  if (e.outrogroups !== null) {
    for (const xe of e.outrogroups)
      xe.pending.size === 0 && (js(e, is(xe.done)), (Y = e.outrogroups) == null || Y.delete(xe));
    e.outrogroups.size === 0 && (e.outrogroups = null);
  }
  if (l !== null || c !== void 0) {
    var C = [];
    if (c !== void 0)
      for (m of c)
        (m.f & $e) === 0 && C.push(m);
    for (; l !== null; )
      (l.f & $e) === 0 && l !== e.fallback && C.push(l), l = Wn(l.next);
    var E = C.length;
    if (E > 0) {
      var $ = (r & Ea) !== 0 && a === 0 ? n : null;
      if (i) {
        for (w = 0; w < E; w += 1)
          (N = (j = C[w].nodes) == null ? void 0 : j.a) == null || N.measure();
        for (w = 0; w < E; w += 1)
          (ue = (H = C[w].nodes) == null ? void 0 : H.a) == null || ue.fix();
      }
      Wc(e, C, $);
    }
  }
  i && It(() => {
    var xe, Et;
    if (d !== void 0)
      for (m of d)
        (Et = (xe = m.nodes) == null ? void 0 : xe.a) == null || Et.apply();
  });
}
function Uc(e, t, n, r, s, i, a, o) {
  var l = (a & El) !== 0 ? (a & Sl) === 0 ? /* @__PURE__ */ eo(n, !1, !1) : pn(n) : null, c = (a & Tl) !== 0 ? pn(s) : null;
  return {
    v: l,
    i: c,
    e: Je(() => (i(t, l ?? n, c ?? s, o), () => {
      e.delete(r);
    }))
  };
}
function Jn(e, t, n) {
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
function jt(e, t, n) {
  t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
function So(e, t, n, r, s) {
  var o;
  q && vr();
  var i = (o = t.$$slots) == null ? void 0 : o[n], a = !1;
  i === !0 && (i = t.children, a = !0), i === void 0 || i(e, a ? () => r : r);
}
function ke(e, t) {
  co(() => {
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
      const s = oi("style");
      s.id = t.hash, s.textContent = t.code, r.appendChild(s);
    }
  });
}
const Hi = [...` 	
\r\f \v\uFEFF`];
function Vc(e, t, n) {
  var r = e == null ? "" : "" + e;
  if (n) {
    for (var s of Object.keys(n))
      if (n[s])
        r = r ? r + " " + s : s;
      else if (r.length)
        for (var i = s.length, a = 0; (a = r.indexOf(s, a)) >= 0; ) {
          var o = a + i;
          (a === 0 || Hi.includes(r[a - 1])) && (o === r.length || Hi.includes(r[o])) ? r = (a === 0 ? "" : r.substring(0, a)) + r.substring(o + 1) : a = o;
        }
  }
  return r === "" ? null : r;
}
function Xc(e, t) {
  return e == null ? null : String(e);
}
function vi(e, t, n, r, s, i) {
  var a = (
    /** @type {any} */
    e[Cs]
  );
  if (q || a !== n || a === void 0) {
    var o = Vc(n, r, i);
    (!q || o !== e.getAttribute("class")) && (o == null ? e.removeAttribute("class") : e.className = o), e[Cs] = n;
  } else if (i && s !== i)
    for (var l in i) {
      var c = !!i[l];
      (s == null || c !== !!s[l]) && e.classList.toggle(l, c);
    }
  return i;
}
function No(e, t, n, r) {
  var s = (
    /** @type {any} */
    e[Ss]
  );
  if (q || s !== t) {
    var i = Xc(t);
    (!q || i !== e.getAttribute("style")) && (i == null ? e.removeAttribute("style") : e.style.cssText = i), e[Ss] = t;
  }
  return r;
}
function Ao(e, t, n = !1) {
  if (e.multiple) {
    if (t == null)
      return;
    if (!ti(t))
      return rc();
    for (var r of e.options)
      r.selected = t.includes(Ui(r));
    return;
  }
  for (r of e.options) {
    var s = Ui(r);
    if (Ec(s, t)) {
      r.selected = !0;
      return;
    }
  }
  (!n || t !== void 0) && (e.selectedIndex = -1);
}
function Gc(e) {
  var t = new MutationObserver(() => {
    Ao(e, e.__value);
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
  }), ui(() => {
    t.disconnect();
  });
}
function Ui(e) {
  return "__value" in e ? e.__value : e.value;
}
const qc = Symbol("is custom element"), Yc = Symbol("is html"), Kc = Oa ? "link" : "LINK", Jc = Oa ? "progress" : "PROGRESS";
function xt(e) {
  if (q) {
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
    e[Ma] = n, It(n), Tc();
  }
}
function Pt(e, t) {
  var n = bi(e);
  n.value === (n.value = // treat null and undefined the same for the initial value
  t ?? void 0) || // @ts-expect-error
  // `progress` elements always need their value set when it's `0`
  e.value === t && (t !== 0 || e.nodeName !== Jc) || (e.value = t ?? "");
}
function $o(e, t) {
  var n = bi(e);
  n.checked !== (n.checked = // treat null and undefined the same for the initial value
  t ?? void 0) && (e.checked = t);
}
function Zc(e, t) {
  t ? e.hasAttribute("selected") || e.setAttribute("selected", "") : e.removeAttribute("selected");
}
function oe(e, t, n, r) {
  var s = bi(e);
  q && (s[t] = e.getAttribute(t), t === "src" || t === "srcset" || t === "href" && e.nodeName === Kc) || s[t] !== (s[t] = n) && (t === "loading" && (e[Hl] = n), n == null ? e.removeAttribute(t) : typeof n != "string" && Mo(e).includes(t) ? e[t] = n : e.setAttribute(t, n));
}
function de(e, t, n) {
  var r = V, s = U;
  let i = q;
  q && lt(!1), je(null), et(null);
  try {
    // `style` should use `set_attribute` rather than the setter
    t !== "style" && // Don't compute setters for custom elements while they aren't registered yet,
    // because during their upgrade/instantiation they might add more setters.
    // Instead, fall back to a simple "an object, then set as property" heuristic.
    (zs.has(e.getAttribute("is") || e.nodeName) || // customElements may not be available in browser extension contexts
    !customElements || customElements.get(e.getAttribute("is") || e.nodeName.toLowerCase()) ? Mo(e).includes(t) : n && typeof n == "object") ? e[t] = n : oe(e, t, n == null ? n : String(n));
  } finally {
    je(r), et(s), i && lt(!0);
  }
}
function bi(e) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    e[Ar] ?? (e[Ar] = {
      [qc]: e.nodeName.includes("-"),
      [Yc]: e.namespaceURI === Ll
    })
  );
}
var zs = /* @__PURE__ */ new Map();
function Mo(e) {
  var t = e.getAttribute("is") || e.nodeName, n = zs.get(t);
  if (n) return n;
  zs.set(t, n = []);
  for (var r, s = e, i = Element.prototype; i !== s; ) {
    r = Pl(s);
    for (var a in r)
      r[a].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      a !== "innerHTML" && a !== "textContent" && a !== "innerText" && n.push(a);
    s = Sa(s);
  }
  return n;
}
function vs(e, t) {
  return e === t || (e == null ? void 0 : e[cn]) === t;
}
function yi(e = {}, t, n, r) {
  var s = (
    /** @type {ComponentContext} */
    Me.r
  ), i = (
    /** @type {Effect} */
    U
  );
  return co(() => {
    var a, o;
    return di(() => {
      a = o, o = [], mi(() => {
        vs(n(...o), e) || (t(e, ...o), a && vs(n(...a), e) && t(null, ...a));
      });
    }), () => {
      let l = i;
      for (; l !== s && l.parent !== null && l.parent.f & Ts; )
        l = l.parent;
      const c = () => {
        o && vs(n(...o), e) && t(null, ...o);
      }, u = l.teardown;
      l.teardown = () => {
        c(), u == null || u();
      };
    };
  }), e;
}
function L(e, t, n, r) {
  var y;
  var s = !0, i = (n & $l) !== 0, a = (n & Ml) !== 0, o = (
    /** @type {V} */
    r
  ), l = !0, c = (
    /** @type {Derived<V> | undefined} */
    void 0
  ), u = () => a && s ? (c ?? (c = /* @__PURE__ */ rr(
    /** @type {() => V} */
    r
  )), D(c)) : (l && (l = !1, o = a ? mi(
    /** @type {() => V} */
    r
  ) : (
    /** @type {V} */
    r
  )), o);
  let d;
  if (i) {
    var f = cn in e || $a in e;
    d = ((y = ln(e, t)) == null ? void 0 : y.set) ?? (f && t in e ? (_) => e[t] = _ : void 0);
  }
  var x, p = !1;
  i ? [x, p] = uc(() => (
    /** @type {V} */
    e[t]
  )) : x = /** @type {V} */
  e[t], x === void 0 && r !== void 0 && (x = u(), d && (Jl(), d(x)));
  var v;
  if (v = () => {
    var _ = (
      /** @type {V} */
      e[t]
    );
    return _ === void 0 ? u() : (l = !0, _);
  }, (n & Al) === 0)
    return v;
  if (d) {
    var m = e.$$legacy;
    return (
      /** @type {() => V} */
      (function(_, k) {
        return arguments.length > 0 ? ((!k || m || p) && d(k ? v() : _), _) : v();
      })
    );
  }
  var w = !1, h = ((n & Nl) !== 0 ? rr : Va)(() => (w = !1, v()));
  i && D(h);
  var b = (
    /** @type {Effect} */
    U
  );
  return (
    /** @type {() => V} */
    (function(_, k) {
      if (arguments.length > 0) {
        const C = k ? D(h) : i ? Mt(_) : _;
        return He(h, C), w = !0, o !== void 0 && (o = C), _;
      }
      return Rt && w || (b.f & Ue) !== 0 ? h.v : D(h);
    })
  );
}
function Qc(e) {
  return new eu(e);
}
var At, Ke;
class eu {
  /**
   * @param {ComponentConstructorOptions & {
   *  component: any;
   * }} options
   */
  constructor(t) {
    /** @type {any} */
    R(this, At);
    /** @type {Record<string, any>} */
    R(this, Ke);
    var i;
    var n = /* @__PURE__ */ new Map(), r = (a, o) => {
      var l = /* @__PURE__ */ eo(o, !1, !1);
      return n.set(a, l), l;
    };
    const s = new Proxy(
      { ...t.props || {}, $$events: {} },
      {
        get(a, o) {
          return D(n.get(o) ?? r(o, Reflect.get(a, o)));
        },
        has(a, o) {
          return o === $a ? !0 : (D(n.get(o) ?? r(o, Reflect.get(a, o))), Reflect.has(a, o));
        },
        set(a, o, l) {
          return He(n.get(o) ?? r(o, l), l), Reflect.set(a, o, l);
        }
      }
    );
    O(this, Ke, (t.hydrate ? Fc : gi)(t.component, {
      target: t.target,
      anchor: t.anchor,
      props: s,
      context: t.context,
      intro: t.intro ?? !1,
      recover: t.recover,
      transformError: t.transformError
    })), (!((i = t == null ? void 0 : t.props) != null && i.$$host) || t.sync === !1) && I(), O(this, At, s.$$events);
    for (const a of Object.keys(g(this, Ke)))
      a === "$set" || a === "$destroy" || a === "$on" || Vr(this, a, {
        get() {
          return g(this, Ke)[a];
        },
        /** @param {any} value */
        set(o) {
          g(this, Ke)[a] = o;
        },
        enumerable: !0
      });
    g(this, Ke).$set = /** @param {Record<string, any>} next */
    (a) => {
      Object.assign(s, a);
    }, g(this, Ke).$destroy = () => {
      Eo(g(this, Ke));
    };
  }
  /** @param {Record<string, any>} props */
  $set(t) {
    g(this, Ke).$set(t);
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
    g(this, Ke).$destroy();
  }
}
At = new WeakMap(), Ke = new WeakMap();
let Oo;
typeof HTMLElement == "function" && (Oo = class extends HTMLElement {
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
          const a = oi("slot");
          s !== "default" && (a.name = s), ee(i, a);
        };
      };
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const n = {}, r = tu(this);
      for (const s of this.$$s)
        s in r && (s === "default" && !this.$$d.children ? (this.$$d.children = t(s), n.default = !0) : n[s] = t(s));
      for (const s of this.attributes) {
        const i = this.$$g_p(s.name);
        i in this.$$d || (this.$$d[i] = Rr(i, s.value, this.$$p_d, "toProp"));
      }
      for (const s in this.$$p_d)
        !(s in this.$$d) && this[s] !== void 0 && (this.$$d[s] = this[s], delete this[s]);
      this.$$c = Qc({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: n,
          $$host: this
        }
      }), this.$$me = Nc(() => {
        di(() => {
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
function tu(e) {
  const t = {};
  return e.childNodes.forEach((n) => {
    t[
      /** @type {Element} node */
      n.slot || "default"
    ] = !0;
  }), t;
}
function Ee(e, t, n, r, s, i) {
  let a = class extends Oo {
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
    Vr(a.prototype, o, {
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
    Vr(a.prototype, o, {
      get() {
        var l;
        return (l = this.$$c) == null ? void 0 : l[o];
      }
    });
  }), e.element = /** @type {any} */
  a, a;
}
var nu = /* @__PURE__ */ ne('<span class="lbl"> </span>'), ru = /* @__PURE__ */ ne('<label class="xi-slider svelte-2n7256"><!> <input type="range" class="svelte-2n7256"/> <span class="val svelte-2n7256"> </span></label>');
const su = {
  hash: "svelte-2n7256",
  code: '.xi-slider.svelte-2n7256 {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}input[type="range"].svelte-2n7256 {accent-color:var(--xi-accent, #3b82f6);vertical-align:middle;}.val.svelte-2n7256 {min-width:2.5em;text-align:right;font-variant-numeric:tabular-nums;}'
};
function iu(e, t) {
  be(t, !0), ke(e, su);
  let n = L(t, "value", 15, 0), r = L(t, "min", 7, 0), s = L(t, "max", 7, 100), i = L(t, "step", 7, 1), a = L(t, "label", 7, ""), o = L(t, "disabled", 7, !1);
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
      n(b), I();
    },
    get min() {
      return r();
    },
    set min(b = 0) {
      r(b), I();
    },
    get max() {
      return s();
    },
    set max(b = 100) {
      s(b), I();
    },
    get step() {
      return i();
    },
    set step(b = 1) {
      i(b), I();
    },
    get label() {
      return a();
    },
    set label(b = "") {
      a(b), I();
    },
    get disabled() {
      return o();
    },
    set disabled(b = !1) {
      o(b), I();
    }
  }, x = ru(), p = W(x);
  {
    var v = (b) => {
      var y = nu(), _ = W(y, !0);
      F(y), Z(() => fe(_, a())), ee(b, y);
    };
    _t(p, (b) => {
      a() && b(v);
    });
  }
  var m = J(p, 2);
  xt(m);
  var w = J(m, 2), h = W(w, !0);
  return F(w), F(x), Z(() => {
    oe(m, "min", r()), oe(m, "max", s()), oe(m, "step", i()), Pt(m, n()), m.disabled = o(), fe(h, n());
  }), K("input", m, u), K("change", m, d), ee(e, x), ye(f);
}
Xe(["input", "change"]);
customElements.define("xi-slider", Ee(
  iu,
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
let Ce = null, Ae = null;
const au = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "±", "0", "."];
function ou(e) {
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
  for (const c of au) s.appendChild(i(c, "xi-numpad-key", () => Vi(c, r)));
  const a = e.createElement("div");
  a.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:0.4rem;margin-top:0.4rem", a.appendChild(i("⌫", "xi-numpad-back", () => Vi("back", r)));
  const o = i("Cancel", "xi-numpad-cancel", () => Zr()), l = i("OK", "xi-numpad-ok", () => lu());
  return l.style.background = "var(--xi-accent,#3b82f6)", l.style.color = "#fff", a.appendChild(o), a.appendChild(l), t.append(n, r, s, a), Ce.appendChild(t), Ce.addEventListener("click", (c) => {
    c.target === Ce && Zr();
  }), e.body.appendChild(Ce), Ce._parts = { cap: n, disp: r }, Ce;
}
function Vi(e, t) {
  Ae && (e === "back" ? Ae.buf = Ae.buf.slice(0, -1) : e === "±" ? Ae.buf = Ae.buf.startsWith("-") ? Ae.buf.slice(1) : "-" + Ae.buf : e === "." && Ae.buf.includes(".") || (Ae.buf += e), t.textContent = Ae.buf || "0");
}
function Zr() {
  Ce && (Ce.style.display = "none"), Ae = null;
}
function lu() {
  if (!Ae) return;
  const { buf: e, min: t, max: n, onCommit: r } = Ae;
  let s = Number(e);
  if (e === "" || e === "-" || Number.isNaN(s)) return Zr();
  t != null && s < t && (s = t), n != null && s > n && (s = n), Zr(), r == null || r(s);
}
function Io(e = {}) {
  const t = e.document || globalThis.document;
  if (!t || !t.body) return !1;
  const n = ou(t);
  return Ae = {
    buf: e.value == null || e.value === "" ? "" : String(e.value),
    min: e.min,
    max: e.max,
    onCommit: e.onCommit
  }, n._parts.cap.textContent = e.label || "", n._parts.disp.textContent = Ae.buf || "0", n.style.display = "flex", !0;
}
var cu = /* @__PURE__ */ ne('<span class="lbl"> </span>'), uu = /* @__PURE__ */ ne('<label class="xi-number svelte-6dpfzu"><!> <input type="number" class="svelte-6dpfzu"/></label>');
const du = {
  hash: "svelte-6dpfzu",
  code: ".xi-number.svelte-6dpfzu {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}input.svelte-6dpfzu {width:6em;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);accent-color:var(--xi-accent, #3b82f6);}input.svelte-6dpfzu:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function fu(e, t) {
  be(t, !0), ke(e, du);
  let n = L(t, "value", 15, 0), r = L(t, "min", 7), s = L(t, "max", 7), i = L(t, "step", 7, 1), a = L(t, "label", 7, ""), o = L(t, "disabled", 7, !1), l = L(t, "numpad", 7, !1);
  const c = t.$$host, u = (y) => c.dispatchEvent(new CustomEvent(y, { detail: { value: n() }, bubbles: !0, composed: !0 })), d = (y) => y.target.value === "" ? null : Number(y.target.value);
  function f(y) {
    n(d(y)), u("input");
  }
  function x(y) {
    n(d(y)), u("change");
  }
  function p() {
    o() || l() === !1 || l() === void 0 || Io({
      value: n(),
      min: r(),
      max: s(),
      label: a(),
      onCommit: (y) => {
        n(y), u("change");
      }
    });
  }
  var v = {
    get value() {
      return n();
    },
    set value(y = 0) {
      n(y), I();
    },
    get min() {
      return r();
    },
    set min(y) {
      r(y), I();
    },
    get max() {
      return s();
    },
    set max(y) {
      s(y), I();
    },
    get step() {
      return i();
    },
    set step(y = 1) {
      i(y), I();
    },
    get label() {
      return a();
    },
    set label(y = "") {
      a(y), I();
    },
    get disabled() {
      return o();
    },
    set disabled(y = !1) {
      o(y), I();
    },
    get numpad() {
      return l();
    },
    set numpad(y = !1) {
      l(y), I();
    }
  }, m = uu(), w = W(m);
  {
    var h = (y) => {
      var _ = cu(), k = W(_, !0);
      F(_), Z(() => fe(k, a())), ee(y, _);
    };
    _t(w, (y) => {
      a() && y(h);
    });
  }
  var b = J(w, 2);
  return xt(b), F(m), Z(() => {
    oe(b, "min", r()), oe(b, "max", s()), oe(b, "step", i()), Pt(b, n()), b.disabled = o();
  }), K("input", b, f), K("change", b, x), us("focus", b, p), ee(e, m), ye(v);
}
Xe(["input", "change"]);
customElements.define("xi-number", Ee(
  fu,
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
var hu = /* @__PURE__ */ ne('<span class="lbl"> </span>'), pu = /* @__PURE__ */ ne('<div class="xi-stepper svelte-1otz43c"><!> <div class="grp svelte-1otz43c"><button type="button" class="pm svelte-1otz43c" aria-label="decrement">−</button> <input type="number" class="svelte-1otz43c"/> <button type="button" class="pm svelte-1otz43c" aria-label="increment">+</button></div></div>');
const mu = {
  hash: "svelte-1otz43c",
  code: `.xi-stepper.svelte-1otz43c {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.grp.svelte-1otz43c {display:inline-flex;align-items:stretch;}.pm.svelte-1otz43c {\r
    /* big hit targets: kiosk/touch first */min-width:2.2rem;min-height:2.2rem;font-size:1.1rem;line-height:1;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);cursor:pointer;}.pm.svelte-1otz43c:first-child {border-radius:var(--xi-radius, 3px) 0 0 var(--xi-radius, 3px);}.pm.svelte-1otz43c:last-child  {border-radius:0 var(--xi-radius, 3px) var(--xi-radius, 3px) 0;}.pm.svelte-1otz43c:disabled {opacity:0.5;cursor:default;}input.svelte-1otz43c {width:4.5em;text-align:center;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-left:0;border-right:0;accent-color:var(--xi-accent, #3b82f6);-moz-appearance:textfield;}input.svelte-1otz43c::-webkit-outer-spin-button, input.svelte-1otz43c::-webkit-inner-spin-button {-webkit-appearance:none;margin:0;   /* our own +/- replace the native spinners */}input.svelte-1otz43c:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}`
};
function gu(e, t) {
  be(t, !0), ke(e, mu);
  let n = L(t, "value", 15, 0), r = L(t, "min", 7), s = L(t, "max", 7), i = L(t, "step", 7, 1), a = L(t, "label", 7, ""), o = L(t, "disabled", 7, !1), l = L(t, "numpad", 7, !0);
  const c = t.$$host, u = () => c.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 })), d = (E) => (r() != null && E < r() && (E = r()), s() != null && E > s() && (E = s()), E), f = (E) => {
    const $ = Number(i()) || 1, T = r() != null ? Number(r()) : 0;
    return d(T + Math.round((E - T) / $) * $);
  };
  function x(E) {
    o() || (n(f(Number(n() || 0) + E * (Number(i()) || 1))), u());
  }
  function p(E) {
    const $ = E.target.value === "" ? null : Number(E.target.value);
    n($ == null ? $ : f($)), u();
  }
  function v() {
    o() || !l() || Io({
      value: n(),
      min: r(),
      max: s(),
      label: a(),
      onCommit: (E) => {
        n(f(Number(E))), u();
      }
    });
  }
  var m = {
    get value() {
      return n();
    },
    set value(E = 0) {
      n(E), I();
    },
    get min() {
      return r();
    },
    set min(E) {
      r(E), I();
    },
    get max() {
      return s();
    },
    set max(E) {
      s(E), I();
    },
    get step() {
      return i();
    },
    set step(E = 1) {
      i(E), I();
    },
    get label() {
      return a();
    },
    set label(E = "") {
      a(E), I();
    },
    get disabled() {
      return o();
    },
    set disabled(E = !1) {
      o(E), I();
    },
    get numpad() {
      return l();
    },
    set numpad(E = !0) {
      l(E), I();
    }
  }, w = pu(), h = W(w);
  {
    var b = (E) => {
      var $ = hu(), T = W($, !0);
      F($), Z(() => fe(T, a())), ee(E, $);
    };
    _t(h, (E) => {
      a() && E(b);
    });
  }
  var y = J(h, 2), _ = W(y), k = J(_, 2);
  xt(k);
  var C = J(k, 2);
  return F(y), F(w), Z(() => {
    _.disabled = o(), oe(k, "min", r()), oe(k, "max", s()), oe(k, "step", i()), Pt(k, n()), k.disabled = o(), C.disabled = o();
  }), K("click", _, () => x(-1)), K("change", k, p), us("focus", k, v), K("click", C, () => x(1)), ee(e, w), ye(m);
}
Xe(["click", "change"]);
customElements.define("xi-stepper", Ee(
  gu,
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
var vu = /* @__PURE__ */ ne('<div class="head svelte-ojl8ms"><span class="lbl"> </span><span class="val svelte-ojl8ms"> </span></div>'), bu = /* @__PURE__ */ ne('<div><!> <div class="track svelte-ojl8ms"><div class="fill svelte-ojl8ms"></div> <input class="h lo svelte-ojl8ms" type="range"/> <input class="h hi svelte-ojl8ms" type="range"/></div></div>');
const yu = {
  hash: "svelte-ojl8ms",
  code: `.xi-range.svelte-ojl8ms {display:block;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-ojl8ms {display:flex;justify-content:space-between;margin-bottom:0.3rem;}.val.svelte-ojl8ms {color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}.track.svelte-ojl8ms {position:relative;height:1.6rem;}.track.svelte-ojl8ms::before {content:"";position:absolute;left:0;right:0;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-border, #ccc);}.fill.svelte-ojl8ms {position:absolute;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-accent, #3b82f6);}\r
  /* Two natives stacked on one track; only the thumbs take pointer events, so\r
     each handle stays independently draggable. */.h.svelte-ojl8ms {position:absolute;left:0;right:0;top:0;width:100%;margin:0;height:1.6rem;background:none;pointer-events:none;-webkit-appearance:none;appearance:none;}.h.svelte-ojl8ms::-webkit-slider-thumb {-webkit-appearance:none;pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;background:var(--xi-accent, #3b82f6);border:2px solid var(--xi-bg, #fff);cursor:pointer;}.h.svelte-ojl8ms::-moz-range-thumb {pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;border:2px solid var(--xi-bg, #fff);background:var(--xi-accent, #3b82f6);cursor:pointer;}.disabled.svelte-ojl8ms {opacity:0.5;}`
};
function xu(e, t) {
  be(t, !0), ke(e, yu);
  let n = L(t, "low", 15, 0), r = L(t, "high", 15, 100), s = L(t, "min", 7, 0), i = L(t, "max", 7, 100), a = L(t, "step", 7, 1), o = L(t, "label", 7, ""), l = L(t, "disabled", 7, !1);
  const c = t.$$host, u = () => c.dispatchEvent(new CustomEvent("change", {
    detail: {
      low: n(),
      high: r(),
      value: { low: n(), high: r() }
    },
    bubbles: !0,
    composed: !0
  })), d = (E) => Math.min(Math.max(Number(E), Number(s())), Number(i()));
  function f(E) {
    n(Math.min(d(E.target.value), Number(r()))), u();
  }
  function x(E) {
    r(Math.max(d(E.target.value), Number(n()))), u();
  }
  const p = (E) => {
    const $ = Number(i()) - Number(s());
    return $ > 0 ? (Number(E) - Number(s())) / $ * 100 : 0;
  };
  var v = {
    get low() {
      return n();
    },
    set low(E = 0) {
      n(E), I();
    },
    get high() {
      return r();
    },
    set high(E = 100) {
      r(E), I();
    },
    get min() {
      return s();
    },
    set min(E = 0) {
      s(E), I();
    },
    get max() {
      return i();
    },
    set max(E = 100) {
      i(E), I();
    },
    get step() {
      return a();
    },
    set step(E = 1) {
      a(E), I();
    },
    get label() {
      return o();
    },
    set label(E = "") {
      o(E), I();
    },
    get disabled() {
      return l();
    },
    set disabled(E = !1) {
      l(E), I();
    }
  }, m = bu();
  let w;
  var h = W(m);
  {
    var b = (E) => {
      var $ = vu(), T = W($), S = W(T, !0);
      F(T);
      var A = J(T), M = W(A);
      F(A), F($), Z(() => {
        fe(S, o()), fe(M, `${n() ?? ""} – ${r() ?? ""}`);
      }), ee(E, $);
    };
    _t(h, (E) => {
      o() && E(b);
    });
  }
  var y = J(h, 2), _ = W(y), k = J(_, 2);
  xt(k);
  var C = J(k, 2);
  return xt(C), F(y), F(m), Z(
    (E, $) => {
      w = vi(m, 1, "xi-range svelte-ojl8ms", null, w, { disabled: l() }), No(_, `left:${E ?? ""}%; right:${$ ?? ""}%`), oe(k, "min", s()), oe(k, "max", i()), oe(k, "step", a()), Pt(k, n()), k.disabled = l(), oe(k, "aria-label", `${o() ?? ""} low`), oe(C, "min", s()), oe(C, "max", i()), oe(C, "step", a()), Pt(C, r()), C.disabled = l(), oe(C, "aria-label", `${o() ?? ""} high`);
    },
    [() => p(n()), () => 100 - p(r())]
  ), K("input", k, f), K("input", C, x), ee(e, m), ye(v);
}
Xe(["input"]);
customElements.define("xi-range", Ee(
  xu,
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
var wu = /* @__PURE__ */ ne('<span class="lbl"> </span>'), _u = /* @__PURE__ */ ne('<label class="xi-toggle svelte-uvh59"><input type="checkbox" class="svelte-uvh59"/> <!></label>');
const ku = {
  hash: "svelte-uvh59",
  code: ".xi-toggle.svelte-uvh59 {display:inline-flex;align-items:center;gap:0.4rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);cursor:pointer;}input.svelte-uvh59 {accent-color:var(--xi-accent, #3b82f6);}"
};
function Eu(e, t) {
  be(t, !0), ke(e, ku);
  let n = L(t, "value", 15, !1), r = L(t, "label", 7, ""), s = L(t, "disabled", 7, !1);
  const i = t.$$host;
  function a(f) {
    n(f.target.checked), i.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var o = {
    get value() {
      return n();
    },
    set value(f = !1) {
      n(f), I();
    },
    get label() {
      return r();
    },
    set label(f = "") {
      r(f), I();
    },
    get disabled() {
      return s();
    },
    set disabled(f = !1) {
      s(f), I();
    }
  }, l = _u(), c = W(l);
  xt(c);
  var u = J(c, 2);
  {
    var d = (f) => {
      var x = wu(), p = W(x, !0);
      F(x), Z(() => fe(p, r())), ee(f, x);
    };
    _t(u, (f) => {
      r() && f(d);
    });
  }
  return F(l), Z(() => {
    $o(c, n()), c.disabled = s();
  }), K("change", c, a), ee(e, l), ye(o);
}
Xe(["change"]);
customElements.define("xi-toggle", Ee(
  Eu,
  {
    value: { reflect: !0, type: "Boolean" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
function Lo(e) {
  let t = e;
  if (typeof e == "string")
    try {
      t = JSON.parse(e);
    } catch {
      t = [];
    }
  return Array.isArray(t) ? t.map((n) => n && typeof n == "object" ? { value: n.value, label: n.label ?? String(n.value) } : { value: n, label: String(n) }) : [];
}
var Tu = /* @__PURE__ */ ne('<span class="lbl"> </span>'), Cu = /* @__PURE__ */ ne('<label class="opt svelte-oqpoay"><input type="radio" class="svelte-oqpoay"/> <span> </span></label>'), Su = /* @__PURE__ */ ne('<div class="xi-radio svelte-oqpoay" role="radiogroup"><!> <!></div>');
const Nu = {
  hash: "svelte-oqpoay",
  code: ".xi-radio.svelte-oqpoay {display:inline-flex;align-items:center;gap:0.75rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}.opt.svelte-oqpoay {display:inline-flex;align-items:center;gap:0.25rem;cursor:pointer;}input.svelte-oqpoay {accent-color:var(--xi-accent, #3b82f6);}"
};
function Au(e, t) {
  be(t, !0), ke(e, Nu);
  let n = L(t, "value", 15, ""), r = L(t, "options", 23, () => []), s = L(t, "label", 7, ""), i = L(t, "disabled", 7, !1), a = L(t, "name", 7, "xi-radio");
  const o = t.$$host, l = /* @__PURE__ */ Yt(() => Lo(r()));
  function c(v) {
    n(v), o.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var u = {
    get value() {
      return n();
    },
    set value(v = "") {
      n(v), I();
    },
    get options() {
      return r();
    },
    set options(v = []) {
      r(v), I();
    },
    get label() {
      return s();
    },
    set label(v = "") {
      s(v), I();
    },
    get disabled() {
      return i();
    },
    set disabled(v = !1) {
      i(v), I();
    },
    get name() {
      return a();
    },
    set name(v = "xi-radio") {
      a(v), I();
    }
  }, d = Su(), f = W(d);
  {
    var x = (v) => {
      var m = Tu(), w = W(m, !0);
      F(m), Z(() => fe(w, s())), ee(v, m);
    };
    _t(f, (v) => {
      s() && v(x);
    });
  }
  var p = J(f, 2);
  return Co(p, 17, () => D(l), To, (v, m) => {
    var w = Cu(), h = W(w);
    xt(h);
    var b = J(h, 2), y = W(b, !0);
    F(b), F(w), Z(() => {
      oe(h, "name", a()), Pt(h, D(m).value), $o(h, D(m).value === n()), h.disabled = i(), fe(y, D(m).label);
    }), K("change", h, () => c(D(m).value)), ee(v, w);
  }), F(d), ee(e, d), ye(u);
}
Xe(["change"]);
customElements.define("xi-radio", Ee(
  Au,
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
var $u = /* @__PURE__ */ ne('<span class="lbl"> </span>'), Mu = /* @__PURE__ */ ne("<option> </option>"), Ou = /* @__PURE__ */ ne('<label class="xi-dropdown svelte-1vsmvm"><!> <select class="svelte-1vsmvm"></select></label>');
const Iu = {
  hash: "svelte-1vsmvm",
  code: ".xi-dropdown.svelte-1vsmvm {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}select.svelte-1vsmvm {padding:0.15rem 0.3rem;}"
};
function Lu(e, t) {
  be(t, !0), ke(e, Iu);
  let n = L(t, "value", 15, ""), r = L(t, "options", 23, () => []), s = L(t, "label", 7, ""), i = L(t, "disabled", 7, !1);
  const a = t.$$host, o = /* @__PURE__ */ Yt(() => Lo(r()));
  function l(v) {
    n(v.target.value), a.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var c = {
    get value() {
      return n();
    },
    set value(v = "") {
      n(v), I();
    },
    get options() {
      return r();
    },
    set options(v = []) {
      r(v), I();
    },
    get label() {
      return s();
    },
    set label(v = "") {
      s(v), I();
    },
    get disabled() {
      return i();
    },
    set disabled(v = !1) {
      i(v), I();
    }
  }, u = Ou(), d = W(u);
  {
    var f = (v) => {
      var m = $u(), w = W(m, !0);
      F(m), Z(() => fe(w, s())), ee(v, m);
    };
    _t(d, (v) => {
      s() && v(f);
    });
  }
  var x = J(d, 2);
  Co(x, 21, () => D(o), To, (v, m) => {
    var w = Mu(), h = W(w, !0);
    F(w);
    var b = {};
    Z(() => {
      Zc(w, D(m).value === n()), fe(h, D(m).label), b !== (b = D(m).value) && (w.value = (w.__value = D(m).value) ?? "");
    }), ee(v, w);
  }), F(x);
  var p;
  return Gc(x), F(u), Z(() => {
    x.disabled = i(), p !== (p = n()) && (x.value = (x.__value = n()) ?? "", Ao(x, n()));
  }), K("change", x, l), ee(e, u), ye(c);
}
Xe(["change"]);
customElements.define("xi-dropdown", Ee(
  Lu,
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
var Ru = /* @__PURE__ */ ne('<input class="xi-text svelte-dcc3jg" type="text"/>');
const Pu = {
  hash: "svelte-dcc3jg",
  code: ".xi-text.svelte-dcc3jg {box-sizing:border-box;width:100%;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.3em 0.5em;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.xi-text.svelte-dcc3jg:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function Du(e, t) {
  be(t, !0), ke(e, Pu);
  let n = L(t, "value", 15, ""), r = L(t, "placeholder", 7, ""), s = L(t, "disabled", 7, !1);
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
      n(d), I();
    },
    get placeholder() {
      return r();
    },
    set placeholder(d = "") {
      r(d), I();
    },
    get disabled() {
      return s();
    },
    set disabled(d = !1) {
      s(d), I();
    }
  }, u = Ru();
  return xt(u), Z(() => {
    Pt(u, n()), oe(u, "placeholder", r()), u.disabled = s();
  }), K("input", u, o), K("change", u, l), ee(e, u), ye(c);
}
Xe(["input", "change"]);
customElements.define("xi-text", Ee(Du, { value: { reflect: !0 }, placeholder: {}, disabled: {} }, [], [], { mode: "open" }));
var ju = /* @__PURE__ */ ne('<span class="lbl"> </span>'), zu = /* @__PURE__ */ ne('<label class="xi-file svelte-ksd8yb"><!> <span class="wrap svelte-ksd8yb"><input type="text" placeholder="path…" class="svelte-ksd8yb"/> <button type="button" class="svelte-ksd8yb">Browse…</button></span></label>');
const Fu = {
  hash: "svelte-ksd8yb",
  code: ".xi-file.svelte-ksd8yb {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-ksd8yb {display:inline-flex;align-items:stretch;gap:0.3rem;min-width:0;}input.svelte-ksd8yb {flex:1;min-width:0;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}input.svelte-ksd8yb:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}button.svelte-ksd8yb {min-height:2.2rem;padding:0 0.7rem;cursor:pointer;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}button.svelte-ksd8yb:disabled {opacity:0.5;cursor:default;}"
};
function Bu(e, t) {
  be(t, !0), ke(e, Fu);
  let n = L(t, "value", 15, ""), r = L(t, "label", 7, ""), s = L(t, "disabled", 7, !1), i = L(t, "accept", 7, "");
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
      n(w), I();
    },
    get label() {
      return r();
    },
    set label(w = "") {
      r(w), I();
    },
    get disabled() {
      return s();
    },
    set disabled(w = !1) {
      s(w), I();
    },
    get accept() {
      return i();
    },
    set accept(w = "") {
      i(w), I();
    }
  }, d = zu(), f = W(d);
  {
    var x = (w) => {
      var h = ju(), b = W(h, !0);
      F(h), Z(() => fe(b, r())), ee(w, h);
    };
    _t(f, (w) => {
      r() && w(x);
    });
  }
  var p = J(f, 2), v = W(p);
  xt(v);
  var m = J(v, 2);
  return F(p), F(d), Z(() => {
    Pt(v, n()), v.disabled = s(), m.disabled = s();
  }), K("change", v, l), K("click", m, c), ee(e, d), ye(u);
}
Xe(["change", "click"]);
customElements.define("xi-file", Ee(
  Bu,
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
var Wu = /* @__PURE__ */ ne('<span class="lbl"> </span>'), Hu = /* @__PURE__ */ ne('<label class="xi-color svelte-yqxoy6"><!> <span class="wrap svelte-yqxoy6"><input type="color" class="svelte-yqxoy6"/> <code class="hex svelte-yqxoy6"> </code></span></label>');
const Uu = {
  hash: "svelte-yqxoy6",
  code: `.xi-color.svelte-yqxoy6 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-yqxoy6 {display:inline-flex;align-items:center;gap:0.4rem;}input[type="color"].svelte-yqxoy6 {\r
    /* a big square swatch — touch-friendly, and reads as a colour, not a field */width:2.2rem;height:2.2rem;padding:0;cursor:pointer;background:none;border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.hex.svelte-yqxoy6 {font-variant-numeric:tabular-nums;opacity:0.8;}`
};
function Vu(e, t) {
  be(t, !0), ke(e, Uu);
  let n = L(t, "value", 15, "#000000"), r = L(t, "label", 7, ""), s = L(t, "disabled", 7, !1);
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
      n(w), I();
    },
    get label() {
      return r();
    },
    set label(w = "") {
      r(w), I();
    },
    get disabled() {
      return s();
    },
    set disabled(w = !1) {
      s(w), I();
    }
  }, u = Hu(), d = W(u);
  {
    var f = (w) => {
      var h = Wu(), b = W(h, !0);
      F(h), Z(() => fe(b, r())), ee(w, h);
    };
    _t(d, (w) => {
      r() && w(f);
    });
  }
  var x = J(d, 2), p = W(x);
  xt(p);
  var v = J(p, 2), m = W(v, !0);
  return F(v), F(x), F(u), Z(() => {
    Pt(p, n()), p.disabled = s(), fe(m, n());
  }), K("input", p, o), K("change", p, l), ee(e, u), ye(c);
}
Xe(["input", "change"]);
customElements.define("xi-color", Ee(
  Vu,
  {
    value: { reflect: !0, type: "String" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
function Ro() {
  return { scale: 1, panX: 0, panY: 0, imgW: 0, imgH: 0, viewW: 0, viewH: 0 };
}
function xi(e, t, n) {
  return { x: (t - e.panX) / e.scale, y: (n - e.panY) / e.scale };
}
function Xu(e, t, n) {
  return { x: e.panX + t * e.scale, y: e.panY + n * e.scale };
}
const Gu = 0.05, qu = 64, Yu = (e) => Math.max(Gu, Math.min(qu, e));
function Fs(e) {
  return !e.imgW || !e.imgH || !e.viewW || !e.viewH || (e.scale = Math.min(e.viewW / e.imgW, e.viewH / e.imgH) * 0.95, e.panX = (e.viewW - e.imgW * e.scale) / 2, e.panY = (e.viewH - e.imgH * e.scale) / 2), e;
}
function Ku(e) {
  return e.scale = 1, e.panX = (e.viewW - e.imgW) / 2, e.panY = (e.viewH - e.imgH) / 2, e;
}
function Po(e, t, n, r) {
  const { x: s, y: i } = xi(e, t, n);
  return e.scale = Yu(e.scale * r), e.panX = t - s * e.scale, e.panY = n - i * e.scale, e;
}
function Ju(e, t, n) {
  return e.panX += t, e.panY += n, e;
}
var Zu = /* @__PURE__ */ ne('<canvas class="svelte-5zyp3h"></canvas>');
const Qu = {
  hash: "svelte-5zyp3h",
  code: ":host {display:block;width:100%;height:100%;}canvas.svelte-5zyp3h {width:100%;height:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:grab;touch-action:none;image-rendering:pixelated;}canvas.svelte-5zyp3h:active {cursor:grabbing;}"
};
function ed(e, t) {
  be(t, !0), ke(e, Qu);
  const n = t.$$host;
  let r;
  const s = Ro();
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
  function c(_, k) {
    n.dispatchEvent(new CustomEvent(_, { detail: k, bubbles: !0, composed: !0 }));
  }
  function u(_) {
    return !!_ && typeof _ != "string" && !("dataUrl" in _) && (typeof HTMLImageElement < "u" && _ instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && _ instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && _ instanceof OffscreenCanvas || typeof ImageBitmap < "u" && _ instanceof ImageBitmap);
  }
  function d(_) {
    if (u(_)) {
      f(_);
      return;
    }
    const k = new Image();
    k.onload = () => f(k), k.src = typeof _ == "string" ? _ : _.dataUrl;
  }
  function f(_) {
    const k = !s.imgW;
    i = _, s.imgW = _.naturalWidth || _.width, s.imgH = _.naturalHeight || _.height, a = document.createElement("canvas"), a.width = s.imgW, a.height = s.imgH, a.getContext("2d").drawImage(_, 0, 0), k && Fs(s), o();
  }
  function x(_) {
    if (!i) return;
    _.preventDefault();
    const k = r.getBoundingClientRect();
    Po(s, _.clientX - k.left, _.clientY - k.top, _.deltaY < 0 ? 1.15 : 1 / 1.15), o(), c("viewchange", { scale: s.scale });
  }
  let p = null, v = !1;
  function m(_) {
    var k;
    i && (p = { x: _.clientX, y: _.clientY }, v = !1, (k = r.setPointerCapture) == null || k.call(r, _.pointerId));
  }
  function w(_) {
    if (!p) return;
    const k = _.clientX - p.x, C = _.clientY - p.y;
    (k || C) && (v = !0), Ju(s, k, C), p = { x: _.clientX, y: _.clientY }, o();
  }
  function h(_) {
    p && !v && b(_), p = null;
  }
  function b(_) {
    if (!i || !a) return;
    const k = r.getBoundingClientRect(), C = xi(s, _.clientX - k.left, _.clientY - k.top), E = Math.floor(C.x), $ = Math.floor(C.y);
    let T = null;
    if (E >= 0 && $ >= 0 && E < s.imgW && $ < s.imgH) {
      const S = a.getContext("2d").getImageData(E, $, 1, 1).data;
      T = [S[0], S[1], S[2]];
    }
    c("pixelpick", { x: E, y: $, rgb: T });
  }
  cs(() => {
    n.setFrame = d, n.fit = () => {
      Fs(s), o(), c("viewchange", { scale: s.scale });
    }, n.oneToOne = () => {
      Ku(s), o(), c("viewchange", { scale: s.scale });
    }, l();
    const _ = new ResizeObserver(l);
    return _.observe(r), () => _.disconnect();
  });
  var y = Zu();
  yi(y, (_) => r = _, () => r), us("wheel", y, x), K("pointerdown", y, m), K("pointermove", y, w), K("pointerup", y, h), ee(e, y), ye();
}
Xe(["pointerdown", "pointermove", "pointerup"]);
customElements.define("xi-image-viewer", Ee(ed, {}, [], [], { mode: "open" }));
function td() {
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
function nd() {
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
function rd() {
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
const Bs = { point: td, rect: nd, polygon: rd };
function Nh(e, t) {
  Bs[e] = t;
}
function Xi(e) {
  return Bs[e] ? Bs[e]() : null;
}
var sd = /* @__PURE__ */ ne('<div class="xi-editor svelte-7hjyf2"><div class="bar svelte-7hjyf2"><span class="lbl"> </span> <span class="spacer svelte-7hjyf2"></span> <button class="cancel svelte-7hjyf2">Cancel</button> <button class="commit svelte-7hjyf2">Commit</button></div> <canvas class="svelte-7hjyf2"></canvas></div>');
const id = {
  hash: "svelte-7hjyf2",
  code: ":host {display:block;width:100%;height:100%;}.xi-editor.svelte-7hjyf2 {display:flex;flex-direction:column;height:100%;}.bar.svelte-7hjyf2 {display:flex;align-items:center;gap:0.5rem;padding:0.35rem 0.5rem;font:13px system-ui, sans-serif;background:var(--xi-bar-bg, #1f2937);color:#e5e7eb;}.spacer.svelte-7hjyf2 {flex:1;}button.svelte-7hjyf2 {padding:0.2rem 0.7rem;border:0;border-radius:4px;cursor:pointer;font:inherit;}.commit.svelte-7hjyf2 {background:var(--xi-accent, #6366f1);color:#fff;}.cancel.svelte-7hjyf2 {background:#374151;color:#e5e7eb;}canvas.svelte-7hjyf2 {flex:1;width:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:crosshair;touch-action:none;image-rendering:pixelated;}"
};
function ad(e, t) {
  be(t, !0), ke(e, id);
  let n = L(t, "tool", 7, "rect"), r = L(t, "label", 7, "");
  const s = t.$$host;
  let i;
  const a = Ro();
  let o = null, l = Xi(n());
  const c = (N) => Xu(a, N.x, N.y);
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
  function f(N) {
    return !!N && typeof N != "string" && !("dataUrl" in N) && (typeof HTMLImageElement < "u" && N instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && N instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && N instanceof OffscreenCanvas || typeof ImageBitmap < "u" && N instanceof ImageBitmap);
  }
  function x(N) {
    if (f(N)) {
      p(N);
      return;
    }
    const H = new Image();
    H.onload = () => p(H), H.src = typeof N == "string" ? N : N.dataUrl;
  }
  function p(N) {
    const H = !a.imgW;
    o = N, a.imgW = N.naturalWidth || N.width, a.imgH = N.naturalHeight || N.height, H && Fs(a), u();
  }
  function v(N) {
    l = Xi(N) || l, u();
  }
  const m = (N) => {
    const H = i.getBoundingClientRect();
    return xi(a, N.clientX - H.left, N.clientY - H.top);
  };
  function w(N) {
    l && (l.onDown(m(N)), u());
  }
  function h(N) {
    l && N.buttons && (l.onMove(m(N)), u());
  }
  function b(N) {
    l && (l.onUp(m(N)), u());
  }
  function y(N) {
    l && (l.onDbl(m(N)), u());
  }
  function _(N) {
    if (!o) return;
    N.preventDefault();
    const H = i.getBoundingClientRect();
    Po(a, N.clientX - H.left, N.clientY - H.top, N.deltaY < 0 ? 1.15 : 1 / 1.15), u();
  }
  function k() {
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
    s.setFrame = x, s.setTool = v, s.getResult = () => l && l.done() ? l.result() : null, d();
    const N = new ResizeObserver(d);
    return N.observe(i), () => N.disconnect();
  });
  var E = {
    get tool() {
      return n();
    },
    set tool(N = "rect") {
      n(N), I();
    },
    get label() {
      return r();
    },
    set label(N = "") {
      r(N), I();
    }
  }, $ = sd(), T = W($), S = W(T), A = W(S, !0);
  F(S);
  var M = J(S, 4), Y = J(M, 2);
  F(T);
  var j = J(T, 2);
  return yi(j, (N) => i = N, () => i), F($), Z(() => fe(A, r() || n())), K("click", M, C), K("click", Y, k), K("pointerdown", j, w), K("pointermove", j, h), K("pointerup", j, b), K("dblclick", j, y), us("wheel", j, _), ee(e, $), ye(E);
}
Xe([
  "click",
  "pointerdown",
  "pointermove",
  "pointerup",
  "dblclick"
]);
customElements.define("xi-image-editor", Ee(ad, { tool: {}, label: {} }, [], [], { mode: "open" }));
const Hn = Object.freeze({
  prefix: "plet/xi.overlay/",
  version: "plet/xi.overlay/$v",
  meta: "plet/xi.overlay/meta",
  draw: "plet/xi.overlay/draw"
}), Gi = 1, Do = Object.freeze([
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
}), od = Object.freeze({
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
}), bs = { ok: 1, na: 2, ng: 3 }, qi = Symbol("xi.overlay.options");
function jo(e) {
  const t = e && typeof e == "object" && e.values && typeof e.values == "object" ? e.values : e;
  if (!t || typeof t != "object" || t[Hn.version] !== Gi) return null;
  const n = ft(t[Hn.meta]) ? t[Hn.meta] : {}, r = Array.isArray(t[Hn.draw]) ? t[Hn.draw] : [];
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
    i.push({ target: o.target, w: Yi(o.w), h: Yi(o.h), space: ft(o.space) ? o.space : null, prims: l });
  }
  const a = Array.isArray(n.layers) ? n.layers.filter((o) => ft(o) && typeof o.id == "string") : [];
  return {
    v: Gi,
    seq: e == null ? void 0 : e.seq,
    meta: {
      ...n,
      layers: a,
      roles: ft(n.roles) ? n.roles : {},
      settings: ft(n.settings) ? n.settings : {}
    },
    groups: i,
    invalid: s
  };
}
function ir(e, t) {
  return e ? t == null ? e.groups[0] || null : e.groups.find((n) => n.target === t) || null : null;
}
function yr(e = {}) {
  return e && e[qi] ? e : {
    [qi]: !0,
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
  const r = yr(n), s = ir(e, t);
  if (!s) return [];
  const i = [];
  for (const a of s.prims) {
    if (!Ws(e, a.layer, r) || Object.hasOwn(r.roles, a.role) && !r.roles[a.role]) continue;
    const o = r.ngOnly && a.st !== "ng";
    o && !r.keepContext || i.push({ p: a, faded: o });
  }
  return i;
}
function Zn(e, t = ds) {
  return typeof e != "string" || !e ? null : /^#[0-9a-fA-F]{6}$/.test(e) ? e : Object.hasOwn(t, e) ? t[e] : null;
}
function Fo(e, t, n) {
  var s, i, a, o;
  const r = n.palette;
  return Zn(n.roleColor[e.role], r) || (e.st === "ok" || e.st === "ng" ? r[e.st] : e.st === "na" ? r.neutral : null) || Zn((s = e.style) == null ? void 0 : s.stroke, r) || Zn((o = (a = (i = t.meta.roles) == null ? void 0 : i[e.role]) == null ? void 0 : a.style) == null ? void 0 : o.stroke, r) || Zn(od[e.role], r) || r.accent;
}
function ld(e, t, n = {}) {
  const r = yr(n), s = ir(e, t), i = s ? s.prims : [], a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
  for (const p of i) {
    a.set(p.layer, (a.get(p.layer) || 0) + 1), o.set(p.role, (o.get(p.role) || 0) + 1);
    let v = l.get(p.id);
    v || l.set(p.id, v = { id: p.id, st: void 0, v: {}, label: void 0 }), p.st && (bs[p.st] || 0) > (bs[v.st] || 0) && (v.st = p.st), ft(p.v) && Object.assign(v.v, p.v), v.label === void 0 && typeof p.label == "string" && (v.label = p.label);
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
      color: e ? Fo({ role: p }, e, r) : r.palette.accent,
      verdictOnly: i.filter((h) => h.role === p).every((h) => !!bs[h.st]),
      visible: !(Object.hasOwn(r.roles, p) && !r.roles[p])
    };
  }), f = { ok: 0, ng: 0, na: 0 };
  for (const p of l.values()) p.st && f[p.st]++;
  const x = i.filter((p) => !Do.includes(p.k) && !wi.has(p.k)).length;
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
    unsupported: x
  };
}
const wi = /* @__PURE__ */ new Map();
function Ah(e, t) {
  if (Do.includes(e)) throw new Error(`overlay: "${e}" is a built-in kind`);
  if (typeof t != "function") throw new Error("overlay: draw hook must be a function");
  wi.set(e, t);
}
function Bo(e = {}) {
  const t = Number.isFinite(e.scale) && e.scale > 0 ? e.scale : 1, n = e.offsetX || 0, r = e.offsetY || 0;
  return { s: t, x: (s) => (s + 0.5) * t + n, y: (s) => (s + 0.5) * t + r };
}
function cd(e, t, n = {}, r = {}) {
  var m, w, h, b;
  const s = yr(n), i = Bo(r), a = zo(e, t, s), o = [], l = [], c = Array.isArray(r.reserve) ? r.reserve.slice() : [];
  let u = 0, d = 0;
  const f = a.filter(({ p: y, faded: _ }) => !_ && typeof y.label == "string" && y.label).length, x = s.labels === "on" || s.labels === "auto" && f <= s.labelLimit, p = /* @__PURE__ */ new Map();
  for (const { p: y } of a) {
    let _ = NaN;
    if (y.k === "rect" || y.k === "rrect" ? _ = Math.min(Math.abs(Number(y.w)), Math.abs(Number(y.h))) : y.k === "circle" && (_ = 2 * Number(y.r)), Number.isFinite(_) && _ > 0) {
      const k = _ * i.s, C = p.get(y.id);
      p.set(y.id, C === void 0 ? k : Math.min(C, k));
    }
  }
  const v = (y, _) => {
    const k = Number(y.r) > 0 ? Number(y.r) : _, C = p.get(y.id);
    return C === void 0 ? k : Math.max(2, Math.min(k, C * 0.2));
  };
  for (const { p: y, faded: _ } of a) {
    const k = Fo(y, e, s), C = s.highlight !== null && y.id === s.highlight, E = y.st === "ng";
    let $ = (Number((m = y.style) == null ? void 0 : m.width) > 0 ? Number(y.style.width) : 1.5) * s.lineScale;
    E && ($ *= 1.6), C && ($ += 2);
    const T = {
      id: y.id,
      color: k,
      width: $,
      dash: E ? [6, 3] : (w = y.style) != null && w.dash ? _d(y.style.dash) : null,
      alpha: _ ? 0.35 : Number.isFinite((h = y.style) == null ? void 0 : h.alpha) ? wd(y.style.alpha) : 1,
      fill: Zn((b = y.style) == null ? void 0 : b.fill, s.palette),
      highlight: C
    }, S = o.length;
    let A = null;
    const M = (j) => Number(y[j]), Y = (...j) => j.every(Number.isFinite);
    switch (y.k) {
      case "point": {
        if (!Y(M("x"), M("y"))) break;
        const j = i.x(M("x")), N = i.y(M("y"));
        o.push({ op: "marker", x: j, y: N, mk: y.mk || "dot", r: v(y, 5), ...T }), A = { x: j + 7, y: N - 7, align: "left" };
        break;
      }
      case "points": {
        const j = Qr(y.pts);
        if (!j) break;
        for (let N = 0; N < j.length; N += 2)
          o.push({
            op: "marker",
            x: i.x(j[N]),
            y: i.y(j[N + 1]),
            mk: y.mk || "dot",
            r: Number(y.r) > 0 ? Number(y.r) : 3,
            ...T
          });
        j.length && (A = { x: i.x(j[0]) + 6, y: i.y(j[1]) - 6, align: "left" });
        break;
      }
      case "line": {
        if (!Y(M("x0"), M("y0"), M("x1"), M("y1"))) break;
        const j = i.x(M("x0")), N = i.y(M("y0")), H = i.x(M("x1")), ue = i.y(M("y1"));
        o.push({ op: "line", x0: j, y0: N, x1: H, y1: ue, arrow: !!y.arrow, ...T }), A = { x: (j + H) / 2, y: (N + ue) / 2 - 6, align: "center" };
        break;
      }
      case "polyline": {
        const j = Qr(y.pts);
        if (!j || j.length < 4) break;
        const N = j.map((H, ue) => ue % 2 ? i.y(H) : i.x(H));
        o.push({ op: "path", pts: N, closed: !!y.closed, ...T }), A = { x: N[0], y: N[1] - 6, align: "left" };
        break;
      }
      case "rect": {
        if (!Y(M("x"), M("y"), M("w"), M("h"))) break;
        const j = i.x(M("x")), N = i.y(M("y"));
        o.push({ op: "rect", x: j, y: N, w: M("w") * i.s, h: M("h") * i.s, ...T }), A = { x: j, y: N - 4, align: "left" };
        break;
      }
      case "rrect": {
        if (!Y(M("cx"), M("cy"), M("w"), M("h"), M("a"))) break;
        const j = Math.cos(M("a")), N = Math.sin(M("a")), H = M("w") / 2, ue = M("h") / 2, xe = [];
        for (const [Et, Bn] of [[-H, -ue], [H, -ue], [H, ue], [-H, ue]])
          xe.push(i.x(M("cx") + Et * j - Bn * N), i.y(M("cy") + Et * N + Bn * j));
        o.push({ op: "path", pts: xe, closed: !0, ...T }), A = { x: xe[0], y: xe[1] - 4, align: "left" };
        break;
      }
      case "circle":
      case "arc": {
        if (!Y(M("cx"), M("cy"), M("r"))) break;
        const j = y.k === "arc" && Y(M("a0"), M("a1")), N = i.x(M("cx")), H = i.y(M("cy")), ue = M("r") * i.s;
        o.push({ op: "circle", cx: N, cy: H, r: ue, a0: j ? M("a0") : 0, a1: j ? M("a1") : Math.PI * 2, ...T }), A = { x: N, y: H - ue - 4, align: "center" };
        break;
      }
      case "text": {
        if (!Y(M("x"), M("y")) || typeof y.text != "string") break;
        o.push({
          op: "text",
          x: i.x(M("x")),
          y: i.y(M("y")),
          text: y.text,
          align: y.anchor === "end" ? "right" : y.anchor === "middle" ? "center" : "left",
          ...T
        });
        break;
      }
      default: {
        const j = wi.get(y.k);
        if (j)
          try {
            const N = j(y, { map: (H, ue) => ({ x: i.x(H), y: i.y(ue) }), scale: i.s, ...T, faded: _ });
            if (Array.isArray(N)) for (const H of N) ft(H) && H.op && o.push({ ...T, ...H });
          } catch {
          }
      }
    }
    if (o.length === S) {
      d++;
      continue;
    }
    if (u++, x && A && !_ && typeof y.label == "string" && y.label) {
      const j = fd(A, (E ? "✕ " : "") + y.label, r, c, s.labels === "auto" && !C);
      j && l.push({ ...j, color: k, id: y.id, highlight: C });
    }
  }
  return { ops: o.concat(l), drawn: u, skipped: d };
}
const ud = 15;
function dd(e) {
  return Math.ceil(e.length * 6.4) + 10;
}
function fd(e, t, n, r, s) {
  const i = dd(t), a = ud, o = e.align === "center" ? e.x - i / 2 : e.align === "right" ? e.x - i : e.x;
  for (const l of [0, a + 6]) {
    let c = o, u = e.y + l;
    Number.isFinite(n.width) && n.width > 0 && (c = Math.max(0, Math.min(c, n.width - i))), Number.isFinite(n.height) && n.height > 0 ? u = Math.max(a, Math.min(u, n.height)) : u = Math.max(a, u);
    const d = { x: c, y: u - a, w: i, h: a };
    if (!(s && r.some((f) => d.x < f.x + f.w && f.x < d.x + d.w && d.y < f.y + f.h && f.y < d.y + d.h)))
      return r.push(d), { op: "label", x: c, y: u, align: "left", text: t };
  }
  return null;
}
function hd(e, t, n = ds) {
  for (const r of t) {
    if (e.save(), e.globalAlpha = r.alpha ?? 1, r.op === "label") {
      gd(e, r, n), e.restore();
      continue;
    }
    if (r.op === "text") {
      e.font = "12px system-ui, sans-serif", e.textAlign = r.align || "left", e.textBaseline = "middle", e.lineWidth = 3, e.strokeStyle = n.halo, e.strokeText(r.text, r.x, r.y), e.fillStyle = r.color, e.fillText(r.text, r.x, r.y), e.restore();
      continue;
    }
    e.beginPath(), pd(e, r), r.fill && (e.fillStyle = r.fill, e.globalAlpha = (r.alpha ?? 1) * 0.25, e.fill(), e.globalAlpha = r.alpha ?? 1), e.lineJoin = "round", e.lineCap = "round", e.setLineDash([]), e.strokeStyle = n.halo, e.lineWidth = r.width + 2, e.stroke(), e.setLineDash(r.dash || []), e.strokeStyle = r.color, e.lineWidth = r.width, e.stroke(), r.op === "line" && r.arrow && md(e, r), e.restore();
  }
}
function pd(e, t) {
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
function md(e, t) {
  const n = Math.atan2(t.y1 - t.y0, t.x1 - t.x0), r = 6 + t.width * 2;
  e.setLineDash([]), e.beginPath(), e.moveTo(t.x1, t.y1), e.lineTo(t.x1 - r * Math.cos(n - 0.45), t.y1 - r * Math.sin(n - 0.45)), e.moveTo(t.x1, t.y1), e.lineTo(t.x1 - r * Math.cos(n + 0.45), t.y1 - r * Math.sin(n + 0.45)), e.stroke();
}
function gd(e, t, n) {
  e.font = `${t.highlight ? "600 " : ""}11px system-ui, sans-serif`, e.textBaseline = "bottom";
  const r = e.measureText(t.text).width, s = 4, i = 15;
  let a = t.align === "center" ? t.x - r / 2 - s : t.align === "right" ? t.x - r - 2 * s : t.x;
  const o = t.y;
  e.fillStyle = n.labelBg, vd(e, a, o - i, r + 2 * s, i, 3), e.fill(), e.fillStyle = t.color, e.fillRect(a, o - i, 2, i), e.fillStyle = n.labelFg, e.textAlign = "left", e.fillText(t.text, a + s, o - 2);
}
function vd(e, t, n, r, s, i) {
  e.beginPath(), e.moveTo(t + i, n), e.arcTo(t + r, n, t + r, n + s, i), e.arcTo(t + r, n + s, t, n + s, i), e.arcTo(t, n + s, t, n, i), e.arcTo(t, n, t + r, n, i), e.closePath();
}
function bd(e, t, n, r, s = {}, i = {}, a = 6) {
  const o = yr(s), l = Number.isFinite(i.scale) && i.scale > 0 ? i.scale : 1, c = a / l, u = zo(e, t, o);
  for (let d = u.length - 1; d >= 0; d--) {
    const { p: f, faded: x } = u[d];
    if (!x && yd(f, n, r, c))
      return f.id;
  }
  return null;
}
function yd(e, t, n, r) {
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
      return ys(t, n, s("x0"), s("y0"), s("x1"), s("y1")) <= r;
    case "polyline": {
      const i = Qr(e.pts) || [];
      if (e.closed && i.length >= 6 && kd(t, n, i)) return !0;
      const a = i.length;
      for (let o = 0; o + 3 < a; o += 2) if (ys(t, n, i[o], i[o + 1], i[o + 2], i[o + 3]) <= r) return !0;
      return !!(e.closed && a >= 4 && ys(t, n, i[a - 2], i[a - 1], i[0], i[1]) <= r);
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
function xd(e, t, n) {
  const r = Bo(e);
  return { x: (t - (e.offsetX || 0)) / r.s - 0.5, y: (n - (e.offsetY || 0)) / r.s - 0.5 };
}
function ft(e) {
  return !!e && typeof e == "object" && !Array.isArray(e) && !ArrayBuffer.isView(e);
}
function Yi(e) {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}
function wd(e) {
  return e < 0 ? 0 : e > 1 ? 1 : e;
}
function Qr(e) {
  if (!Array.isArray(e) || e.length % 2) return null;
  for (const t of e) if (!Number.isFinite(t)) return null;
  return e;
}
function _d(e) {
  return Array.isArray(e) ? e.filter(Number.isFinite) : e === "dash" ? [6, 4] : e === "dot" ? [1.5, 3] : null;
}
function ys(e, t, n, r, s, i) {
  const a = s - n, o = i - r, l = a * a + o * o, c = l > 0 ? Math.max(0, Math.min(1, ((e - n) * a + (t - r) * o) / l)) : 0;
  return Math.hypot(e - (n + c * a), t - (r + c * o));
}
function kd(e, t, n) {
  let r = !1;
  for (let s = 0, i = n.length - 2; s < n.length; i = s, s += 2) {
    const a = n[s], o = n[s + 1], l = n[i], c = n[i + 1];
    o > t != c > t && e < (l - a) * (t - o) / (c - o) + a && (r = !r);
  }
  return r;
}
const Ed = {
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
}, Wo = `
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
`, Td = `
  :host { position:absolute; inset:0; display:block; pointer-events:none; }
  :host([interactive]) canvas { pointer-events:auto; cursor:crosshair; }
  canvas { position:absolute; inset:0; width:100%; height:100%; display:block; }
  .legend { position:absolute; left:6px; top:6px; right:6px; pointer-events:none; }
` + Wo;
var Pe, Ne, Mn, hr, Bt, $t, pr, rn, ae, Uo, Pr, Dr, Hs, jr, Vo, Xo;
class Ho extends HTMLElement {
  // an attached <xi-overlay-legend> (outside the image)
  constructor() {
    super();
    R(this, ae);
    R(this, Pe, null);
    R(this, Ne, {});
    R(this, Mn, null);
    R(this, hr, null);
    R(this, Bt, null);
    R(this, $t, 0);
    R(this, pr, null);
    // legend: null = auto (collapsed below 520 px wide)
    R(this, rn, null);
    const n = this.attachShadow({ mode: "open" }), r = document.createElement("style");
    r.textContent = Td, this.canvas = document.createElement("canvas"), this.legendEl = document.createElement("div"), this.legendEl.className = "legend", this.legendEl.hidden = !0, this.legendEl.setAttribute("role", "toolbar"), this.legendEl.setAttribute("aria-label", "Overlay"), n.append(r, this.canvas, this.legendEl), this.canvas.addEventListener("click", (s) => P(this, ae, Xo).call(this, s));
  }
  connectedCallback() {
    typeof ResizeObserver < "u" && !g(this, Bt) && (O(this, Bt, new ResizeObserver(() => this.render())), g(this, Bt).observe(this)), this.render();
  }
  disconnectedCallback() {
    var n;
    (n = g(this, Bt)) == null || n.disconnect(), O(this, Bt, null);
  }
  attributeChangedCallback() {
    this.render();
  }
  set overlay(n) {
    O(this, Pe, n && Array.isArray(n.groups) ? n : jo(n)), this.render();
  }
  get overlay() {
    return g(this, Pe);
  }
  set frame(n) {
    this.overlay = n;
  }
  set target(n) {
    O(this, hr, n == null ? null : String(n)), this.render();
  }
  get target() {
    var n;
    return g(this, hr) ?? this.getAttribute("target") ?? ((n = ir(g(this, Pe))) == null ? void 0 : n.target) ?? null;
  }
  set options(n) {
    O(this, Ne, { ...n || {} }), this.render();
  }
  get options() {
    return { ...g(this, Ne), layers: { ...g(this, Ne).layers || {} }, roles: { ...g(this, Ne).roles || {} } };
  }
  setOptions(n = {}) {
    const r = { ...g(this, Ne), ...n };
    n.layers && (r.layers = { ...g(this, Ne).layers || {}, ...n.layers }), n.roles && (r.roles = { ...g(this, Ne).roles || {}, ...n.roles }), O(this, Ne, r), this.render();
  }
  set view(n) {
    O(this, Mn, n || null), this.render();
  }
  get view() {
    return P(this, ae, Dr).call(this);
  }
  describe() {
    return ld(g(this, Pe), this.target, P(this, ae, Pr).call(this));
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
    if (!g(this, Pe)) return null;
    const s = this.getBoundingClientRect(), i = P(this, ae, Dr).call(this), a = xd(i, n - s.left, r - s.top);
    return bd(g(this, Pe), this.target, a.x, a.y, P(this, ae, Pr).call(this), i);
  }
  render() {
    if (g(this, $t)) return;
    const n = () => {
      O(this, $t, 0), P(this, ae, jr).call(this), P(this, ae, Hs).call(this);
    };
    typeof requestAnimationFrame == "function" && this.isConnected ? O(this, $t, requestAnimationFrame(n)) : n();
  }
  /** Synchronous paint (tests / screenshots). Returns { drawn, skipped }. */
  paintNow() {
    return g(this, $t) && (cancelAnimationFrame == null || cancelAnimationFrame(g(this, $t)), O(this, $t, 0)), P(this, ae, jr).call(this), P(this, ae, Hs).call(this);
  }
}
Pe = new WeakMap(), Ne = new WeakMap(), Mn = new WeakMap(), hr = new WeakMap(), Bt = new WeakMap(), $t = new WeakMap(), pr = new WeakMap(), rn = new WeakMap(), ae = new WeakSet(), Uo = function() {
  const n = { ...ds };
  if (typeof getComputedStyle != "function" || !this.isConnected) return n;
  const r = getComputedStyle(this);
  for (const [s, i] of Object.entries(Ed)) {
    const a = r.getPropertyValue(i).trim();
    a && (n[s] = a);
  }
  return n;
}, Pr = function() {
  return yr({ ...g(this, Ne), palette: { ...P(this, ae, Uo).call(this), ...g(this, Ne).palette || {} } });
}, Dr = function() {
  const n = this.clientWidth || 0, r = this.clientHeight || 0;
  if (g(this, Mn)) return { width: n, height: r, ...g(this, Mn) };
  const s = ir(g(this, Pe), this.target);
  return { scale: s && s.w > 0 && n > 0 ? n / s.w : 1, offsetX: 0, offsetY: 0, width: n, height: r };
}, Hs = function() {
  var f;
  const n = this.canvas, r = this.clientWidth, s = this.clientHeight, i = typeof devicePixelRatio == "number" && devicePixelRatio > 0 ? devicePixelRatio : 1, a = Math.max(1, Math.round(r * i)), o = Math.max(1, Math.round(s * i));
  n.width !== a && (n.width = a), n.height !== o && (n.height = o);
  const l = (f = n.getContext) == null ? void 0 : f.call(n, "2d");
  if (!l) return { drawn: 0, skipped: 0 };
  if (l.setTransform(1, 0, 0, 1, 0, 0), l.clearRect(0, 0, n.width, n.height), !g(this, Pe)) return { drawn: 0, skipped: 0 };
  l.setTransform(i, 0, 0, i, 0, 0);
  const c = P(this, ae, Pr).call(this), u = P(this, ae, Dr).call(this);
  if (!g(this, rn) && !this.legendEl.hidden && this.legendEl.getBoundingClientRect) {
    const x = this.getBoundingClientRect(), p = this.legendEl.getBoundingClientRect(), v = [...this.legendEl.children].map((m) => m.getBoundingClientRect());
    p.width > 0 && (u.reserve = v.map((m) => ({ x: m.left - x.left, y: m.top - x.top, w: m.width, h: m.height })));
  }
  const d = cd(g(this, Pe), this.target, c, u);
  return hd(l, d.ops, c.palette), this.dataset.drawn = String(d.drawn), this.dataset.skipped = String(d.skipped), { drawn: d.drawn, skipped: d.skipped };
}, jr = function() {
  const n = g(this, rn);
  n && (this.legendEl.hidden = !0, this.legendEl.replaceChildren());
  const r = n ? n.container : this.legendEl;
  if (r.hidden = !n && !this.hasAttribute("legend") || !g(this, Pe), n && (n.hidden = r.hidden), r.hidden) {
    r.replaceChildren();
    return;
  }
  const s = n || this, i = this.describe(), a = g(this, Ne), o = (d, f, x, p, v) => {
    const m = document.createElement("button");
    if (m.type = "button", m.className = d, m.setAttribute("aria-pressed", String(!!x)), v) {
      const w = document.createElement("i");
      w.style.background = v, m.append(w);
    }
    return m.append(f), m.addEventListener("click", (w) => {
      w.stopPropagation(), p(), P(this, ae, Vo).call(this);
    }), m;
  }, l = g(this, pr) ?? (s.clientWidth === 0 || s.clientWidth >= 520), c = document.createElement("button");
  if (c.type = "button", c.className = "sum", c.setAttribute("aria-expanded", String(l)), c.title = l ? "Hide overlay options" : "Show overlay options", c.append(`${i.objects.length} obj`), i.status.ng) {
    const d = document.createElement("b");
    d.className = "ng", d.textContent = ` · ${i.status.ng} NG`, c.append(d);
  }
  a.ngOnly && !l && c.append(" · NG only"), c.append(l ? " ◂" : " ▸"), c.addEventListener("click", (d) => {
    d.stopPropagation(), O(this, pr, !l), P(this, ae, jr).call(this);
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
}, Vo = function() {
  this.dispatchEvent(new CustomEvent("overlay-options", { detail: { options: this.options }, bubbles: !0, composed: !0 }));
}, Xo = function(n) {
  var s;
  if (!this.hasAttribute("interactive")) return;
  const r = this.hitTest(n.clientX, n.clientY);
  this.setOptions({ highlight: r !== null && r === g(this, Ne).highlight ? null : r }), this.dispatchEvent(new CustomEvent("overlay-pick", {
    detail: { id: r, seq: (s = g(this, Pe)) == null ? void 0 : s.seq, x: n.clientX, y: n.clientY },
    bubbles: !0,
    composed: !0
  }));
}, Q(Ho, "observedAttributes", ["target", "legend"]);
var Wt;
class Cd extends HTMLElement {
  constructor() {
    super();
    R(this, Wt, null);
    const n = this.attachShadow({ mode: "open" }), r = document.createElement("style");
    r.textContent = ":host{display:block}:host([hidden]){display:none}" + Wo, this.container = document.createElement("div"), this.container.className = "legend", this.container.setAttribute("role", "toolbar"), this.container.setAttribute("aria-label", "Overlay"), n.append(r, this.container);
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
typeof customElements < "u" && !customElements.get("xi-overlay-legend") && customElements.define("xi-overlay-legend", Cd);
typeof customElements < "u" && !customElements.get("xi-overlay-layer") && customElements.define("xi-overlay-layer", Ho);
var Sd = /* @__PURE__ */ ne('<span class="ico svelte-1v6o256" aria-hidden="true"> </span>'), Nd = /* @__PURE__ */ ne("<button><!> <!></button>");
const Ad = {
  hash: "svelte-1v6o256",
  code: ".xi-button.svelte-1v6o256 {display:inline-flex;align-items:center;gap:0.4em;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.35em 0.9em;border:1px solid transparent;border-radius:var(--xi-radius, 3px);background:var(--xi-btn-bg, #3b82f6);color:var(--xi-btn-fg, #fff);cursor:pointer;}.xi-button.svelte-1v6o256:hover {background:var(--xi-btn-hover-bg, #2f6fe0);}.xi-button.svelte-1v6o256:focus-visible {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:2px;}.xi-button.secondary.svelte-1v6o256 {background:var(--xi-btn-secondary-bg, #444);color:var(--xi-btn-secondary-fg, #fff);}.xi-button.secondary.svelte-1v6o256:hover {background:var(--xi-btn-secondary-hover-bg, #4f4f4f);}.xi-button.svelte-1v6o256:disabled {opacity:0.5;cursor:default;}.ico.svelte-1v6o256 {font-size:0.9em;line-height:1;}"
};
function $d(e, t) {
  be(t, !0), ke(e, Ad);
  let n = L(t, "secondary", 7, !1), r = L(t, "disabled", 7, !1), s = L(t, "icon", 7, "");
  const i = { add: "＋", play: "▶", "debug-stop": "■", stop: "■" }, a = /* @__PURE__ */ Yt(() => s() ? i[s()] ?? "" : "");
  var o = {
    get secondary() {
      return n();
    },
    set secondary(x = !1) {
      n(x), I();
    },
    get disabled() {
      return r();
    },
    set disabled(x = !1) {
      r(x), I();
    },
    get icon() {
      return s();
    },
    set icon(x = "") {
      s(x), I();
    }
  }, l = Nd();
  let c;
  var u = W(l);
  {
    var d = (x) => {
      var p = Sd(), v = W(p, !0);
      F(p), Z(() => fe(v, D(a))), ee(x, p);
    };
    _t(u, (x) => {
      D(a) && x(d);
    });
  }
  var f = J(u, 2);
  return So(f, t, "default", {}), F(l), Z(() => {
    c = vi(l, 1, "xi-button svelte-1v6o256", null, c, { secondary: n() }), l.disabled = r();
  }), ee(e, l), ye(o);
}
customElements.define("xi-button", Ee(
  $d,
  {
    secondary: { reflect: !0, type: "Boolean" },
    disabled: { reflect: !0, type: "Boolean" },
    icon: {}
  },
  ["default"],
  [],
  { mode: "open" }
));
var Md = /* @__PURE__ */ ne("<span><!></span>");
const Od = {
  hash: "svelte-e9efnj",
  code: ".xi-badge.svelte-e9efnj {display:inline-flex;align-items:center;font:var(--xi-font, 11px system-ui, sans-serif);font-size:0.85em;line-height:1;padding:0.2em 0.55em;border-radius:var(--xi-radius, 3px);background:var(--xi-badge-bg, #4d4d4d);color:var(--xi-badge-fg, #fff);white-space:nowrap;}.xi-badge.counter.svelte-e9efnj {border-radius:999px;padding:0.2em 0.6em;}"
};
function Id(e, t) {
  be(t, !0), ke(e, Od);
  let n = L(t, "variant", 7, "");
  var r = {
    get variant() {
      return n();
    },
    set variant(o = "") {
      n(o), I();
    }
  }, s = Md();
  let i;
  var a = W(s);
  return So(a, t, "default", {}), F(s), Z(() => i = vi(s, 1, "xi-badge svelte-e9efnj", null, i, { counter: n() === "counter" })), ee(e, s), ye(r);
}
customElements.define("xi-badge", Ee(Id, { variant: { reflect: !0 } }, ["default"], [], { mode: "open" }));
var Ld = /* @__PURE__ */ ne('<div class="xi-trace svelte-1m1z2sd"><span class="lbl"> </span> <canvas class="svelte-1m1z2sd"></canvas> <span class="val svelte-1m1z2sd"> </span></div>');
const Rd = {
  hash: "svelte-1m1z2sd",
  code: ".xi-trace.svelte-1m1z2sd {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}canvas.svelte-1m1z2sd {width:120px;height:28px;display:block;}.val.svelte-1m1z2sd {min-width:3em;text-align:right;font-variant-numeric:tabular-nums;}"
};
function Pd(e, t) {
  be(t, !0), ke(e, Rd);
  let n = L(t, "key", 7, ""), r = L(t, "label", 7, ""), s = L(t, "max", 7, 60);
  const i = t.$$host;
  let a, o = /* @__PURE__ */ st(null), l = /* @__PURE__ */ st(Mt([]));
  function c() {
    if (!a) return;
    const b = a.getContext && a.getContext("2d");
    if (!b) return;
    const y = a.width = a.clientWidth || 120, _ = a.height = a.clientHeight || 28;
    if (b.clearRect(0, 0, y, _), D(l).length < 2) return;
    const k = Math.min(...D(l)), C = Math.max(...D(l)), E = C - k || 1;
    b.beginPath(), D(l).forEach(($, T) => {
      const S = T / (D(l).length - 1) * (y - 2) + 1, A = _ - 2 - ($ - k) / E * (_ - 4);
      T ? b.lineTo(S, A) : b.moveTo(S, A);
    }), b.strokeStyle = getComputedStyle(i).getPropertyValue("--xi-accent") || "#3b82f6", b.lineWidth = 1.5, b.stroke();
  }
  function u(b) {
    const y = b && b[n()];
    y && (He(o, y.value, !0), typeof y.value == "number" && Number.isFinite(y.value) && (He(l, [...D(l), y.value].slice(-s()), !0), c()), i.dispatchEvent(new CustomEvent("sample", { detail: { value: y.value }, bubbles: !0, composed: !0 })));
  }
  cs(() => {
    i.update = u, Object.defineProperty(i, "latest", { get: () => D(o), configurable: !0 }), Object.defineProperty(i, "history", { get: () => D(l).slice(), configurable: !0 }), c();
  });
  const d = (b) => b == null ? "—" : typeof b == "number" ? Number.isInteger(b) ? b : b.toFixed(3) : String(b);
  var f = {
    get key() {
      return n();
    },
    set key(b = "") {
      n(b), I();
    },
    get label() {
      return r();
    },
    set label(b = "") {
      r(b), I();
    },
    get max() {
      return s();
    },
    set max(b = 60) {
      s(b), I();
    }
  }, x = Ld(), p = W(x), v = W(p, !0);
  F(p);
  var m = J(p, 2);
  yi(m, (b) => a = b, () => a);
  var w = J(m, 2), h = W(w, !0);
  return F(w), F(x), Z(
    (b) => {
      fe(v, r() || n()), fe(h, b);
    },
    [() => d(D(o))]
  ), ee(e, x), ye(f);
}
customElements.define("xi-trace", Ee(Pd, { key: {}, label: {}, max: { type: "Number" } }, [], [], { mode: "open" }));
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
const Dd = 8;
function jd(e) {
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
function zd(e) {
  const t = e && e.frame || {}, n = {}, r = [], s = [];
  for (const i in t) {
    const a = t[i];
    if (!Array.isArray(a) || a.length !== 2) continue;
    const o = a[0], l = a[1];
    if (o !== Dd) {
      n[i] = l;
      continue;
    }
    if (l instanceof Uint8Array) {
      let c;
      try {
        c = jd(l);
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
function Go(e) {
  if (!e || e.length < 5 || e[0] !== 88 || e[1] !== 69 || e[2] !== 88 || e[3] !== 49) return null;
  let t;
  try {
    t = new Te(e, 4).read();
  } catch (n) {
    return console.warn("XEX1 decode failed", n), null;
  }
  return t && t.v === 3 ? zd(t) : t;
}
const Ki = ["ran", "ok", "ng", "error"], Fd = "<async>", Bd = "<root>", Ji = (e, t) => `${e}:${t | 0}`;
function Wd(e) {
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
    key: Ji(t[v], m),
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
  const o = (v, m) => v == null ? "" : n[v].chain.map((w, h) => w.name === Fd ? w.name : `${w.name}[${m[h]}]`).join("/") + "/", l = (e.steps || []).map(([v, m, w, h, b, y], _) => {
    const k = s[v], C = o(k.scope, m);
    return {
      i: _,
      site: v,
      siteKey: k.key,
      f: k.f,
      l: k.l,
      name: k.name,
      tpl: k.tpl,
      chain: m,
      k: w,
      t0: h,
      dt: b,
      s: Ki[y] ?? "ran",
      path: C + a(k) + (w > 1 ? `~${w}` : ""),
      prefix: C
    };
  }), c = (e.csites || []).map(([v, m, w, h, b], y) => ({ i: y, f: t[v], l: m, name: w, code: h, unit: b, key: Ji(t[v], m) })), u = (e.checks || []).map(([v, m, w, h, b, y], _) => {
    const k = c[v], C = l[m];
    return {
      i: _,
      csite: v,
      siteKey: k.key,
      step: m,
      name: k.name,
      code: k.code,
      unit: k.unit,
      v: w,
      op: h,
      lim: b ?? void 0,
      ok: !!y,
      path: `${C ? C.path : Bd}:${k.name}`
    };
  }), d = (e.vals || []).map(([v, m, w]) => {
    var h;
    return { step: v, path: (h = l[v]) == null ? void 0 : h.path, k: m, v: w };
  }), f = (e.shows || []).map(([v, m, w, h, b]) => {
    var y;
    return { step: v, path: (y = l[v]) == null ? void 0 : y.path, k: m, t: w, w: h, h: b };
  }), x = (e.iters || []).map(([v, m, w, h]) => ({
    scope: v,
    tpl: n[v].tpl,
    chain: m,
    label: w ?? null,
    s: Ki[h] ?? "ran",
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
    iters: x,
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
const qo = "xi.steps";
function Hd(e) {
  if (typeof e == "string")
    try {
      const t = JSON.parse(e);
      return t && t.schema === "xi.trace/1" ? Ud(t) : !t || t.v !== 1 || !Array.isArray(t.steps) ? void 0 : t;
    } catch {
      return;
    }
}
function Ud(e) {
  const t = Wd(e), n = [...t.steps].sort((s, i) => s.t0 - i.t0 || s.i - i.i).map((s) => {
    const i = { p: s.path, f: s.f, l: s.l, s: s.s === "ng" || s.s === "error" ? "ng" : "ok" };
    return s.s === "error" && (i.x = 1), i;
  }), r = { v: 1, run: t.run, steps: n };
  return t.crashed && (r.x = 1), t.trunc && (r.trunc = 1), r;
}
function Vd(e) {
  return Hd(e && e.trace);
}
const Xd = [88, 69, 88, 49];
function Gd(e, t = qo) {
  let n;
  if (e instanceof Uint8Array) n = e;
  else if (e instanceof ArrayBuffer) n = new Uint8Array(e);
  else if (e && ArrayBuffer.isView(e)) n = new Uint8Array(e.buffer, e.byteOffset, e.byteLength);
  else return;
  if (n.length < 8) return;
  for (let s = 0; s < 4; s++) if (n[s] !== Xd[s]) return;
  if (!qd(n.subarray(0, 512), t)) return;
  let r;
  try {
    r = Go(n);
  } catch {
    return;
  }
  if (!(!r || r.channel !== t))
    return Vd(r.values);
}
function qd(e, t) {
  const n = t.length;
  e: for (let r = 0; r + n <= e.length; r++) {
    for (let s = 0; s < n; s++) if (e[r + s] !== t.charCodeAt(s)) continue e;
    return !0;
  }
  return !1;
}
const Yo = (e) => String(e || "").replace(/\\/g, "/").toLowerCase(), Ko = (e) => {
  const t = String(e || "").replace(/\\/g, "/");
  return t.slice(t.lastIndexOf("/") + 1);
}, Yd = (e, t) => `${Yo(e)}:${t | 0}`;
function Us(e) {
  return e && e.x === 1 ? e.steps.find((t) => t.x === 1) : void 0;
}
class Kd {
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
    const n = Yo(t);
    return this.files.has(n) || this.files.set(n, this.files.size), this.files.get(n);
  }
  _site(t, n, r, s = !1) {
    const i = String(t ?? ""), a = r | 0, o = Yd(n, a);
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
    return Us(this.crash);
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
      base: Ko(s.file),
      line: s.line,
      sites: s.sites.size,
      status: t.get(s.path) || "none",
      threw: n.has(s.path)
    }));
  }
}
const Jd = "zh-TW";
function xr(e) {
  return /^zh\b/i.test(String(e || "").trim()) ? "zh-TW" : "en";
}
const Zd = {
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
}, Qd = {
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
}, Zi = { "zh-TW": Zd, en: Qd }, ef = (e) => e === "zh-TW" || e === "en" ? e : xr(e), tf = (e) => e && typeof e == "object" && typeof e.key == "string";
function Ze(e, t, n) {
  const r = ef(e), s = Zi[r][t] ?? Zi[Jd][t];
  return s == null ? t : n ? s.replace(/\{(\w+)\}/g, (i, a) => {
    if (!(a in n)) return i;
    const o = n[a];
    return tf(o) ? Ze(r, o.key, o.args) : String(o ?? "");
  }) : s;
}
const Qi = /* @__PURE__ */ new WeakMap(), Vs = (e) => {
  const t = e && e.ws;
  if (!t) return "";
  let n = Qi.get(t);
  return n || (n = "web-" + Math.random().toString(36).slice(2), Qi.set(t, n)), n;
};
let nf = 0;
const rf = () => Math.random().toString(36).slice(2, 10), sf = `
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
`, af = { ok: "✓", ng: "✕", none: "–" };
class of extends HTMLElement {
  static get observedAttributes() {
    return ["lang"];
  }
  attributeChangedCallback(t, n, r) {
    t === "lang" && n !== r && (this._builtVersion = -1, this._schedule());
  }
  /** The UI language: the `lang` attribute, else navigator.language (zh-* → zh-TW, else en). */
  get locale() {
    return xr(this.getAttribute("lang") || globalThis.navigator && globalThis.navigator.language || "en");
  }
  _t(t, n) {
    return Ze(this.locale, t, n);
  }
  constructor() {
    super(), this._model = new Kd(), this._offs = [], this._client = null, this._owner = "xi-step-map#" + ++nf + "-" + rf(), this._subscribedOn = null, this._conn = "none", this._stale = !1, this._note = null, this._builtVersion = -1, this._btns = /* @__PURE__ */ new Map(), this._raf = 0;
    const t = this.attachShadow({ mode: "open" });
    t.innerHTML = `<style>${sf}</style><div class="wrap">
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
    return this.getAttribute("channel") || qo;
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
    const n = Gd(t, this.channel);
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
      f.className = `node ${d.status}` + (d.threw ? " threw" : ""), f.querySelector(".ic").textContent = af[d.status];
      const x = this._t(`hmi.${d.status}`) + (d.threw ? this._t("hmi.threw") : "");
      f.title = `${d.path} — ${x}
${d.file}:${d.line}`, f.setAttribute("aria-label", `${d.path}: ${x}`);
    }
    const s = n ? n.steps.filter((d) => d.s === "ng" && d.x !== 1).length : 0, i = Us(n), a = (d, f) => this._t(d, f);
    this._runEl.textContent = n ? a("hmi.run", { run: n.run, n: n.steps.length }) + (n.x === 1 ? i ? a("hmi.threwIn", { step: i.p }) : a("hmi.threwBefore") : s ? a("hmi.ngCount", { n: s }) : a("hmi.allOk")) : a("hmi.noRun");
    const o = this._stale ? this._conn === "open" ? ["stale", "staleWaiting"] : ["down", "downStale"] : this._conn === "closed" ? ["down", "down"] : this._conn === "open" ? n ? ["live", "live"] : ["waiting", "waiting"] : n ? ["live", "fed"] : ["waiting", this._client ? "connecting" : "noSource"];
    this._pill.className = `pill ${o[0]}`, this._pill.textContent = a(`hmi.pill.${o[1]}`), this._wrap.classList.toggle("stale", this._stale);
    const l = this._note ? a(this._note.key, this._note.args) : "";
    this._noteEl.textContent = l + (n && n.trunc ? (l ? " · " : "") + a("hmi.trunc") : "");
    const c = t.bannerCrash(), u = Us(c);
    this._crashEl.classList.toggle("on", !!c), this._crashEl.textContent = c ? a("hmi.crash", { run: c.run, where: u ? a("hmi.crashIn", { step: u.p, file: Ko(u.f), line: u.l }) : a("hmi.threwBefore") }) : "";
  }
  _build(t) {
    this._builtVersion = this._model.version, this._btns.clear();
    const n = this.ownerDocument || document;
    if (this._body.replaceChildren(), !t.length) {
      const i = n.createElement("div");
      i.className = "empty", i.innerHTML = this._t("hmi.empty", { channel: ea(this.channel), sink: ea(this.sink) }), this._body.appendChild(i);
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
const ea = (e) => String(e).replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
customElements.get("xi-step-map") || customElements.define("xi-step-map", of);
const lf = 4003, cf = /\d+\.\d+\.\d+/, Jo = /single-client-busy|connection-limit/i;
function ta(e, t) {
  const n = e && typeof e.code == "number" ? e.code : null, r = e && e.reason || "";
  return t && t.busy ? { busy: !0, code: n, reason: t.reason || "connection-limit" } : n === lf || Jo.test(r) ? { busy: !0, code: n, reason: r || "connection-limit" } : { busy: !1, code: n, reason: r };
}
class $h {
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
          busy: u && u.statusCode === 503 && Jo.test(d || "")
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
        const u = ta(c, a);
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
        this._emit("close", ta(c, a));
      }, s.onopen = async () => {
        i = !0, this._emit("open", { url: this.url });
        try {
          if (t.checkVersion) {
            const c = await this.cmd("version"), u = c && c.version, d = t.checkVersion === !0 ? cf : t.checkVersion;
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
class Mh {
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
function uf(e) {
  return e && typeof e == "object" && !Array.isArray(e) ? { ...e, type: "status" } : { type: "status", value: e };
}
function df(e) {
  return !!(e && e.type === "exchange" && e.cmd);
}
const na = "__xi_vscode_state__";
function ff(e = {}) {
  const { client: t, instance: n, onSend: r } = e, s = e.win || globalThis;
  if (!t || typeof t.exchange != "function")
    throw new Error("createVsCodeApi: opts.client needs an exchange(instance, cmd) method");
  if (!n) throw new Error("createVsCodeApi: opts.instance (the panel's instance id) is required");
  return {
    // The panel's ONLY outbound channel. Non-exchange messages are ignored (the
    // real host bridge only forwards exchange; other verbs are host details).
    postMessage(i) {
      if (df(i)) {
        if (r)
          try {
            r(i.cmd);
          } catch {
          }
        Promise.resolve().then(() => t.exchange(n, i.cmd)).then((a) => s.postMessage(uf(a), "*")).catch((a) => s.postMessage({ type: "status", error: String(a && a.message || a) }, "*"));
      }
    },
    getState() {
      try {
        const i = s.sessionStorage && s.sessionStorage.getItem(na);
        return i ? JSON.parse(i) : null;
      } catch {
        return null;
      }
    },
    setState(i) {
      try {
        s.sessionStorage && s.sessionStorage.setItem(na, JSON.stringify(i));
      } catch {
      }
      return i;
    }
  };
}
function Oh(e = {}) {
  const t = e.win || globalThis, n = ff(e), r = t.acquireVsCodeApi;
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
const ra = [1, 0, 0, 0, 1, 0];
function nr([e, t, n, r, s, i], [a, o]) {
  return [e * a + t * o + n, r * a + s * o + i];
}
function Zo(e) {
  if (!Array.isArray(e) || e.length !== 6 || !e.every(Number.isFinite)) return null;
  const [t, n, r, s, i, a] = e, o = t * i - n * s;
  if (!o || !Number.isFinite(o)) return null;
  const l = [i / o, -n / o, (n * a - i * r) / o, -s / o, t / o, (s * r - t * a) / o];
  return l.every(Number.isFinite) ? l : null;
}
function hf({ follow: e, target: t = "frame" }, n, r) {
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
  return Zo(i) ? i : null;
}
const _i = {
  rect: ["x", "y", "w", "h"],
  rrect: ["cx", "cy", "w", "h", "a"],
  circle: ["cx", "cy", "r"],
  line: ["x0", "y0", "x1", "y1"],
  point: ["x", "y"]
};
function Qo(e) {
  var t;
  if (e.shape === "poly") {
    const n = e.pts;
    if (n.length < 6 || n.length % 2 || !n.every(Number.isFinite)) return !1;
    let r = 0;
    for (let s = 0, i = n.length - 2; s < n.length; i = s, s += 2)
      r += n[i] * n[s + 1] - n[s] * n[i + 1];
    return Number.isFinite(r) && r !== 0;
  }
  return (t = _i[e.shape]) != null && t.every((n) => Number.isFinite(e[n])) ? e.shape === "line" ? e.x0 !== e.x1 || e.y0 !== e.y1 : e.shape === "circle" ? e.r > 0 : e.shape === "point" || e.w > 0 && e.h > 0 : !1;
}
const Xs = ([e, t], n) => [e * Math.cos(n) - t * Math.sin(n), e * Math.sin(n) + t * Math.cos(n)], ar = ([e, t], [n, r]) => [e + n, t + r], zr = ([e, t], [n, r]) => [e - n, t - r], el = ([e, t], [n, r]) => [(e + n) / 2, (t + r) / 2], Gs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
function tl(e) {
  switch (e.shape) {
    case "point":
      return [[e.x, e.y]];
    case "line":
      return [[e.x0, e.y0], [e.x1, e.y1]];
    case "poly":
      return Array.from({ length: e.pts.length / 2 }, (t, n) => e.pts.slice(2 * n, 2 * n + 2));
    case "circle":
      return Array.from({ length: 128 }, (t, n) => ar([e.cx, e.cy], Xs([e.r, 0], Math.PI * n / 64)));
    default: {
      const t = e.shape === "rect" ? [e.x + e.w / 2, e.y + e.h / 2] : [e.cx, e.cy];
      return Gs.map(([n, r]) => ar(t, Xs([n * e.w / 2, r * e.h / 2], e.a ?? 0)));
    }
  }
}
function sa(e, t, n) {
  const r = tl(e).map((o) => nr(t, o)), s = e.shape === "circle" || e.shape === "rrect" ? nr(t, [e.cx, e.cy]) : r.reduce(ar, [0, 0]).map((o) => o / r.length), i = { move: s };
  e.shape === "circle" ? i.radius = r[0] : e.shape !== "point" && r.forEach((o, l) => i[l] = o);
  let a;
  if (e.shape === "rrect") {
    const o = el(r[0], r[1]), l = zr(o, s);
    i.rotate = ar(o, l.map((c) => c * 26 / (n * Math.hypot(...l)))), a = [...o, ...i.rotate];
  }
  return { points: r, handles: i, stem: a };
}
function ia(e, t, n, r, s) {
  if (n[0] === r[0] && n[1] === r[1]) return e;
  const i = Zo(s), a = zr(nr(i, r), nr(i, n)), o = { ...e };
  if (t === "move")
    if (e.shape === "poly") o.pts = e.pts.map((l, c) => l + a[c % 2]);
    else for (const l of _i[e.shape])
      l.includes("x") && (o[l] += a[0]), l.includes("y") && (o[l] += a[1]);
  else if (t === "rotate") {
    const l = (c) => {
      const [u, d] = zr(nr(i, c), [e.cx, e.cy]);
      return Math.atan2(d, u);
    };
    o.a += l(r) - l(n);
  } else if (t === "radius")
    o.r = Math.hypot(e.r + a[0], a[1]);
  else {
    const l = Number(t), c = tl(e), u = ar(c[l], a);
    if (e.shape === "poly")
      o.pts = [...e.pts], o.pts.splice(2 * l, 2, ...u);
    else if (e.shape === "line")
      [o["x" + l], o["y" + l]] = u;
    else {
      const d = c[(l + 2) % 4], [f, x] = Xs(zr(u, d), -(e.a ?? 0));
      o.w = f * Gs[l][0], o.h = x * Gs[l][1];
      const [p, v] = el(u, d);
      e.shape === "rect" ? (o.x = p - o.w / 2, o.y = v - o.h / 2) : (o.cx = p, o.cy = v);
    }
  }
  return Qo(o) ? o : e;
}
function pf(e, { doc: t, client: n, instance: r, state: s, pushDef: i }) {
  var Bn;
  const a = e.bind.split("."), o = () => a.reduce((z, X) => z[X], s), l = t.createElement("section");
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
  const u = (z) => c.querySelector(z), d = u(".stage"), f = u("canvas"), x = u("xi-overlay-layer"), p = u("output"), v = u("[role=alert]"), m = /* @__PURE__ */ new Map(), w = /* @__PURE__ */ new Map();
  let h = o(), b, y, _, k = ra;
  const C = e.follow ?? h.follow, E = e.target ?? h.target ?? "frame";
  u("strong").textContent = e.label || e.bind, u("span").textContent = E + " · " + h.shape;
  const $ = "Not following: no pose", T = "No usable pose for this image: the ROI is drawn and edited in raw image coordinates.";
  p.textContent = C ? $ : "Waiting for image", C && (p.title = T), u(".space").textContent = C ? "Template pixels" : "Image pixels", p.toggleAttribute("data-warning", !!C);
  const S = () => d.getBoundingClientRect().width / b.projection.w, A = (z) => {
    const X = d.getBoundingClientRect();
    return [(z.clientX - X.left) / S() - 0.5, (z.clientY - X.top) / S() - 0.5];
  };
  function M(z) {
    if (Qo(z)) {
      h = z;
      const X = (he, Ie) => Ie === a.length ? h : { ...he, [a[Ie]]: X(he[a[Ie]], Ie + 1) }, re = a[0], G = X(s[re], 1);
      i(re, G).then(async (he) => {
        if (he || s[re] !== G) return;
        v.textContent = "Could not save geometry.";
        const Ie = await n.getInstanceDef(r).catch(() => null);
        Ie && s[re] === G && (s[re] = Ie[re], h = o(), H(h));
      }), v.textContent = "";
    } else v.textContent = "Invalid geometry. Check dimensions and vertices.";
    H(h);
  }
  const Y = h.shape === "poly";
  u(".numbers").classList.toggle("poly", Y);
  let j;
  for (const z of Y ? h.pts.keys() : _i[h.shape]) {
    const X = t.createElement("label"), re = t.createElement("input");
    X.textContent = Y ? "xy"[z % 2] + Math.floor(z / 2) : z === "a" ? "a (rad)" : z, re.type = "number", re.step = "any", re.addEventListener("change", () => {
      const G = { ...h };
      Y ? (G.pts = [...h.pts], G.pts[z] = re.valueAsNumber) : G[z] = re.valueAsNumber, M(G), re.value = String(Y ? h.pts[z] : h[z]);
    }), X.append(re), Y && z % 2 === 0 && (j = t.createElement("div"), j.className = "vertex", u(".numbers").append(j)), (Y ? j : u(".numbers")).append(X), w.set(z, re);
  }
  function N(z) {
    const X = t.createElement("button");
    X.type = "button", X.dataset.handle = z, X.title = z, X.setAttribute("aria-label", "ROI " + z), X.onpointerdown = (G) => {
      _ || G.button !== 0 || (X.setPointerCapture(G.pointerId), _ = { pointer: G.pointerId, start: A(G) });
    };
    const re = (G) => ia(h, z, _.start, A(G), k);
    return X.onpointermove = (G) => {
      (_ == null ? void 0 : _.pointer) === G.pointerId && H(re(G));
    }, X.onpointerup = X.onpointercancel = X.onlostpointercapture = (G) => {
      if ((_ == null ? void 0 : _.pointer) !== G.pointerId) return;
      const he = G.type === "pointerup" ? re(G) : h;
      _ = null, he !== h ? M(he) : H(h), y && ue(y);
    }, X.onkeydown = (G) => {
      const he = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[G.key];
      if (!he || _) return;
      G.preventDefault();
      const Ie = sa(h, k, S()).handles[z];
      M(ia(h, z, Ie, [Ie[0] + he[0], Ie[1] + he[1]], k));
    }, d.append(X), m.set(z, X), X;
  }
  function H(z) {
    for (const [Gt, bn] of w)
      (c.activeElement !== bn || _) && (bn.value = String(Number((Y ? z.pts[Gt] : z[Gt]).toFixed(6))));
    if (!b || !S()) return;
    const { points: X, handles: re, stem: G } = sa(z, k, S()), { w: he, h: Ie } = b.projection, Ni = [], Ai = (Gt, bn) => Ni.push({
      k: "polyline",
      id: "edit",
      role: "roi",
      layer: "edit",
      pts: Gt,
      closed: bn,
      style: { stroke: "#46e5fc", width: 2 }
    });
    X.length > 1 && Ai(X.flat(), z.shape !== "line"), G && Ai(G, !1), x.overlay = { meta: { layers: [{ id: "edit" }] }, groups: [{ target: "img", w: he, h: Ie, prims: Ni }] };
    for (const [Gt, [bn, wl]] of Object.entries(re)) {
      const $i = m.get(Gt) || N(Gt);
      $i.style.left = (bn + 0.5) * 100 / he + "%", $i.style.top = (wl + 0.5) * 100 / Ie + "%";
    }
  }
  function ue(z) {
    if (_) {
      y = z;
      return;
    }
    y = null, b = z;
    const { w: X, h: re, crop: G = { x: 0, y: 0, w: X, h: re } } = z.projection;
    d.hidden = !1, d.style.aspectRatio = X + "/" + re, f.width = z.image.width, f.height = z.image.height, Object.assign(f.style, {
      left: 100 * G.x / X + "%",
      top: 100 * G.y / re + "%",
      width: 100 * G.w / X + "%",
      height: 100 * G.h / re + "%"
    }), f.getContext("2d").drawImage(z.image, 0, 0);
    const he = hf({ follow: C, target: E }, z.values, z.key);
    k = he || ra, p.toggleAttribute("data-warning", !!C && !he), p.textContent = C ? he ? "Following " + C : $ : "Fixed", p.title = C && !he ? T : "", H(h);
  }
  const xe = new ResizeObserver(() => {
    _ || H(h);
  });
  xe.observe(d);
  const Et = (Bn = n.onLiveFrame) == null ? void 0 : Bn.call(n, r, (z) => {
    var re, G;
    const X = (G = (re = z.values["plet/xi.overlay/meta"]) == null ? void 0 : re.settings) == null ? void 0 : G.target;
    (z.key === E || z.key === "img" && (!X || X === E)) && ue(z);
  });
  return H(h), {
    el: l,
    update() {
      _ || (h = o(), H(h));
    },
    destroy() {
      Et == null || Et(), xe.disconnect();
    }
  };
}
const aa = {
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
}, ki = /* @__PURE__ */ new Map();
function mf(e, t) {
  ki.set(e, t);
}
function Ih(e) {
  ki.delete(e);
}
function gf(e, t, { label: n, min: r, max: s, step: i }, a) {
  const o = e.createElement(t);
  n && o.setAttribute("label", n);
  for (const [l, c] of [["min", r], ["max", s], ["step", i]])
    c != null && o.setAttribute(l, String(c));
  return o.addEventListener("change", (l) => a(l.detail.value, o)), o;
}
async function qs(e, t) {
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
  }, x = (h, b) => {
    if (h) {
      if (h.type === "control") return w(h, b);
      if (h.type === "tabs" || h.children && h.children.some((y) => y.type === "tab"))
        return p(h, b);
      if (h.type === "grid") return v(h, b);
      if (h.type === "section") return m(h, b);
      for (const y of h.children || []) x(y, b);
    }
  }, p = (h, b) => {
    const y = (h.children || []).filter((E) => E.type === "tab"), _ = i.createElement("div");
    _.className = "xi-tabs";
    const k = i.createElement("div");
    k.className = "xi-tabbar";
    const C = [];
    y.forEach((E, $) => {
      const T = i.createElement("button");
      T.className = "xi-tab", T.type = "button", T.textContent = E.title || `Tab ${$ + 1}`;
      const S = i.createElement("div");
      S.className = "xi-tabpanel", S.style.display = $ === 0 ? "" : "none", $ === 0 && T.classList.add("active"), T.addEventListener("click", () => {
        C.forEach((A, M) => {
          A.panel.style.display = M === $ ? "" : "none", A.btn.classList.toggle("active", M === $);
        });
      });
      for (const A of E.children || []) x(A, S);
      k.appendChild(T), _.appendChild(S), C.push({ btn: T, panel: S });
    }), _.insertBefore(k, _.firstChild), b.appendChild(_);
  }, v = (h, b) => {
    const y = i.createElement("div");
    y.className = "xi-grid", y.style.display = "grid", y.style.gridTemplateColumns = `repeat(${h.columns || 12}, 1fr)`;
    for (const _ of h.children || []) x(_, y);
    b.appendChild(y);
  }, m = (h, b) => {
    const y = i.createElement("section");
    if (y.className = "xi-section", h.collapsed && (y.dataset.collapsed = "1"), h.title) {
      const k = i.createElement("h3");
      k.className = "xi-section-title", k.textContent = h.title, y.appendChild(k);
    }
    const _ = i.createElement("div");
    _.className = "xi-section-body";
    for (const k of h.children || []) x(k, _);
    y.appendChild(_), f(y, h), b.appendChild(y);
  }, w = (h, b) => {
    const y = h.widget, _ = s && y in s ? s[y] : ki.get(y) ?? (y === "geom" ? pf : void 0);
    if (typeof _ == "function") {
      const T = _(h, { doc: i, client: n, instance: r, state: l, pushDef: d }), S = T && T.el ? T : { el: T };
      if (!S.el) return;
      f(S.el, h), b.appendChild(S.el), S.update && c.push({ update: S.update }), S.destroy && u.push(S.destroy);
      return;
    }
    const k = typeof _ == "string";
    if (!k && (y === "title" || y === "label")) {
      const T = i.createElement(y === "title" ? "h4" : "p");
      T.className = y === "title" ? "xi-title" : "xi-label", T.textContent = h.label || "", f(T, h), b.appendChild(T);
      return;
    }
    if (!k && y === "divider") {
      const T = i.createElement("hr");
      T.className = "xi-divider", b.appendChild(T);
      return;
    }
    if (!k && y === "readout") {
      const T = i.createElement("div");
      T.className = "xi-readout";
      const S = i.createElement("div");
      S.className = "xi-readout-k", S.textContent = h.label || h.key || "";
      const A = i.createElement("div");
      A.className = "xi-readout-v", A.textContent = String(l[h.key] ?? ""), T.appendChild(S), T.appendChild(A), f(T, h), h.key && c.push({ el: A, key: h.key, readout: !0 }), b.appendChild(T);
      return;
    }
    if (!k && y === "view") {
      const T = i.createElement("div");
      T.className = "xi-view", h.channel && (T.dataset.channel = h.channel), h.label && T.setAttribute("label", h.label), f(T, h), b.appendChild(T);
      return;
    }
    if (!k && y === "button") {
      const T = i.createElement("button");
      T.className = "xi-button", T.type = "button", T.textContent = h.label || h.command || "", T.addEventListener("click", () => {
        n.exchangeInstance && n.exchangeInstance(r, { command: h.command });
      }), f(T, h), b.appendChild(T);
      return;
    }
    if (!k && y === "range") {
      const T = i.createElement("xi-range");
      h.label && T.setAttribute("label", h.label);
      for (const [A, M] of [["min", h.min], ["max", h.max], ["step", h.step]])
        M != null && T.setAttribute(A, String(M));
      h.sem && T.setAttribute("data-sem", h.sem), T.addEventListener("change", (A) => {
        const { low: M, high: Y } = A.detail || {};
        h.key && M != null && (l[h.key] = M), h.key2 && Y != null && (l[h.key2] = Y), d(h.key, l[h.key]);
      });
      const S = i.createElement("div");
      S.className = "xi-control", S.appendChild(T), f(S, h), b.appendChild(S), h.key in l && (T.low = l[h.key]), h.key2 in l && (T.high = l[h.key2]), c.push({ el: T, key: h.key, key2: h.key2, range: !0 });
      return;
    }
    if (!k && !(y in aa)) {
      const T = i.createElement("div");
      T.className = "xi-missing", T.style.cssText = "border:1px dashed #d97706;border-radius:6px;padding:8px 10px;font-size:12px;opacity:.85", T.textContent = `⚠ no component for widget "${y}"` + (h.key ? ` (key: ${h.key})` : "") + ` — wire it with registerWidget("${y}", …)`, f(T, h), b.appendChild(T);
      return;
    }
    const C = k ? _ : aa[y], E = gf(i, C, {
      label: h.label,
      min: h.min,
      max: h.max,
      step: h.step
    }, (T) => d(h.key, T));
    h.sem && E.setAttribute("data-sem", h.sem), C !== `xi-${y}` && E.setAttribute("data-widget", y), y === "numpad" && E.setAttribute("numpad", "");
    const $ = i.createElement("div");
    $.className = "xi-control", $.appendChild(E), f($, h), b.appendChild($), h.options != null && (E.options = h.options), h.key in l && (E.value = l[h.key]), c.push({ el: E, key: h.key });
  };
  return e.innerHTML = "", x(o, e), {
    async refresh() {
      const h = await n.getInstanceDef(r) || {};
      for (const [b, y] of Object.entries(h))
        b !== "$schema" && b !== "$v" && b !== "$rev" && (l[b] = y);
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
const Ei = "1.0.0";
function Ys(e) {
  const t = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(String(e ?? "").trim());
  return t && { n: [+t[1], +t[2], +t[3]], pre: t[4] };
}
const nt = (e, t) => e[0] - t[0] || e[1] - t[1] || e[2] - t[2];
function vf(e, t) {
  const n = Ys(e), r = Ys(t);
  if (!n || !r) return (n ? 1 : 0) - (r ? 1 : 0);
  const s = nt(n.n, r.n);
  return s || n.pre === r.pre ? s : !n.pre || !r.pre ? n.pre ? -1 : 1 : n.pre.localeCompare(r.pre, "en", { numeric: !0 });
}
function bf(e, t = Ei) {
  var s;
  const n = (s = Ys(t)) == null ? void 0 : s.n, r = String(e ?? "").trim().split(/\s+/);
  return !!n && r.every((i) => {
    const a = /^(\^|~|>=|<=|>|<|=)?(\d+)(?:\.(\d+))?(?:\.(\d+))?$/.exec(i);
    if (!a) return !1;
    const [o, l, c] = [a[2], a[3], a[4]].map((x) => x === void 0 ? void 0 : +x), u = [o, l ?? 0, c ?? 0], d = l === void 0 ? [o + 1, 0, 0] : [o, l + 1, 0], f = c === void 0 ? d : [o, l, c + 1];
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
const oa = (e) => {
  if (typeof e != "string") return e;
  try {
    return JSON.parse(e);
  } catch {
    return e;
  }
};
function nl({ client: e, instance: t }) {
  return Object.freeze({
    hostApi: Ei,
    instance: t,
    client: Object.freeze({
      getInstanceDef: async (n) => oa(await e.getInstanceDef(n)),
      setInstanceDef: (n, r) => e.setInstanceDef(n, r),
      exchangeInstance: async (n, r) => oa(await (e.exchangeInstance ? e.exchangeInstance(n, r) : e.exchange(n, r)))
    })
  });
}
function yf(e, t = Ei) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    n.has(r.name) || n.set(r.name, { candidates: [], problems: [], warning: "" });
    const s = n.get(r.name), i = r.error || !r.pletApi && "it does not say which host API it needs (pletApi)" || !bf(r.pletApi, t) && `needs host API ${r.pletApi}, this client has ${t}`;
    i ? s.problems.push(es(`${Fr(r)}: ${i}`)) : s.candidates.push(r);
  }
  for (const r of n.values()) {
    const s = r.candidates;
    s.sort((i, a) => vf(a.version, i.version)), s.length > 1 && (r.warning = `More than one package brings the plet "${s[0].name}". Using ${Fr(s[0])}; not used: ${s.slice(1).map(Fr).join(", ")}.`);
  }
  return n;
}
const es = (e) => String(e).replace(/[.\s]*$/, "."), Fr = (e) => `${e.name}${e.version ? " " + e.version : ""}${e.package ? ` (package ${e.package})` : ""}`;
async function xf(e, t) {
  const { pluginlets: n = [], source: r, onMissing: s, onWarning: i = (m) => console.warn(`[pluginlet] ${m}`) } = t, a = e.ownerDocument || globalThis.document, o = nl(t), l = t.registry || await wf();
  let c = /* @__PURE__ */ new Map(), u = "";
  if (r && n.length)
    try {
      c = yf(await r.list());
    } catch (m) {
      u = `The plets of the packages could not be read: ${Cr(m)}`;
    }
  async function d(m, w) {
    const { candidates: h = [], problems: b = [], warning: y } = c.get(m) ?? {}, _ = [...b];
    y && i(y);
    const k = h.map((E) => ({
      what: Fr(E),
      load: async () => {
        const $ = await import(
          /* @vite-ignore */
          await r.url(E)
        );
        if (typeof $.mount != "function") throw new Error("the module does not export mount(el, ctx)");
        return $.mount;
      }
    }));
    Object.hasOwn(l, m) && k.push({ what: "the built-in version", load: async () => l[m] });
    const C = (E) => {
      i(E), w.prepend(rl(a, E));
    };
    for (const { what: E, load: $ } of k) {
      const T = a.createElement("div");
      w.appendChild(T);
      try {
        const S = await (await $())(T, o);
        return _.length && C(`${_.join(" ")} Using ${E} instead.`), S || T.remove(), { panel: S };
      } catch (S) {
        T.remove(), _.push(`${E} failed: ${Cr(S)}`);
      }
    }
    return _.length || (s == null || s(m), _.push(`No UI for the plet "${m}" was found.`, u || (r == null ? void 0 : r.note) || "")), C(_.filter(Boolean).join(" ")), { failed: !0 };
  }
  const f = n.map((m) => {
    const w = a.createElement("div");
    return w.className = "xi-plet", w.dataset.pluginlet = m, e.appendChild(w), w;
  }), x = await Promise.all(n.map((m, w) => d(m, f[w]))), p = [], v = [];
  return x.forEach((m, w) => {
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
function rl(e, t) {
  const n = e.createElement("div");
  return n.className = "xi-plet-notice", n.setAttribute("role", "status"), n.textContent = t, n.style.cssText = "margin:0 0 10px;padding:6px 10px;border:1px solid var(--xi-border,#ccc);border-left:4px solid var(--xi-warn,#d97706);font:var(--xi-font,13px system-ui,sans-serif);overflow-wrap:anywhere", n;
}
let Un = null;
async function wf() {
  if (Un) return Un;
  try {
    ({ PLUGINLET_UI: Un } = await Promise.resolve().then(() => Th));
  } catch {
    Un = {};
  }
  return Un;
}
const _f = {
  slider: "xi-slider",
  number: "xi-number",
  toggle: "xi-toggle",
  radio: "xi-radio",
  dropdown: "xi-dropdown",
  text: "xi-text"
};
function sl(e, t, n) {
  const r = _f[t.type] || "xi-number", s = e.createElement(r);
  t.label && s.setAttribute("label", t.label);
  for (const i of ["min", "max", "step"]) t[i] != null && s.setAttribute(i, String(t[i]));
  return s.addEventListener("change", (i) => n(i.detail.value, s)), s;
}
function kf(e, { section: t = "Config", tag: n = "control" } = {}) {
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
async function la(e, t) {
  const { client: n, instance: r, sectionFilter: s } = t, i = e.ownerDocument || globalThis.document, a = await n.getInstanceDef(r) || {}, o = Object.fromEntries(Object.entries(a).filter(([u]) => !u.startsWith("$"))), l = t.descriptor && t.descriptor.length ? t.descriptor : kf(a), c = [];
  e.innerHTML = "";
  for (const u of l) {
    if (s && !s(u)) continue;
    const d = i.createElement("section");
    if (d.className = "xi-section", d.dataset.tag = u.tag || "control", u.section) {
      const f = i.createElement("h3");
      f.className = "xi-section-title", f.textContent = u.section, d.appendChild(f);
    }
    for (const f of u.controls || []) {
      const x = sl(i, f, async (v) => {
        o[f.key] = v;
        try {
          await n.setInstanceDef(r, { ...o });
        } catch {
        }
        e.dispatchEvent(new CustomEvent("xi-change", { detail: { key: f.key, value: v }, bubbles: !0 }));
      }), p = i.createElement("div");
      p.className = "xi-control", p.appendChild(x), d.appendChild(p), f.options != null && (x.options = f.options), f.key in o && (x.value = o[f.key]), c.push({ el: x, key: f.key });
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
function Ef(e = []) {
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
function Lh(e, t) {
  const { client: n, params: r, section: s = "Parameters", values: i = {} } = t, a = e.ownerDocument || globalThis.document, o = Ef(r), l = { ...i };
  for (const d of o) !(d.key in l) && d.default !== void 0 && (l[d.key] = d.default);
  const c = [];
  e.innerHTML = "";
  const u = a.createElement("section");
  if (u.className = "xi-section", u.dataset.tag = "param", s) {
    const d = a.createElement("h3");
    d.className = "xi-section-title", d.textContent = s, u.appendChild(d);
  }
  for (const d of o) {
    const f = sl(a, d, async (p) => {
      l[d.key] = p;
      try {
        await n.setParam(d.key, p);
      } catch {
      }
      e.dispatchEvent(new CustomEvent("xi-param", { detail: { name: d.key, value: p }, bubbles: !0 }));
    }), x = a.createElement("div");
    x.className = "xi-control", x.appendChild(f), u.appendChild(x), d.options != null && (f.options = d.options), d.key in l && (f.value = l[d.key]), c.push({ el: f, key: d.key });
  }
  return e.appendChild(u), {
    setValues(d) {
      Object.assign(l, d);
      for (const { el: f, key: x } of c) x in l && (f.value = l[x]);
    },
    values() {
      return { ...l };
    },
    destroy() {
      e.innerHTML = "";
    }
  };
}
const Tf = `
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
async function Cf(e, t) {
  var x;
  if (!((x = t.pluginlets) != null && x.length)) return await qs(e, t) || la(e, t);
  const n = e.ownerDocument || globalThis.document, r = e.appendChild(n.createElement("style"));
  r.textContent = Tf, e.classList.add("xi-panel");
  const [s, i, a] = [0, 0, 0].map(() => e.appendChild(n.createElement("div")));
  let o = null;
  const l = (p) => s.replaceChildren(...p ? [rl(n, p)] : []), c = nl(t), u = {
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
  }, d = { ...t, client: u }, f = await xf(i, d);
  if (o = f, !f.mounted.length)
    try {
      o = await qs(a, d) || await la(a, d), a.firstChild || (a.textContent = "This instance has no settings to show.");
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
const ca = -(2n ** 63n), ua = 2n ** 63n - 1n, da = 2n ** 64n - 1n, Sf = 64, Nf = 2146959360, Af = 0;
class $f {
  constructor(t, n) {
    this.code = t, this.data = n;
  }
}
class il extends Error {
  constructor(t) {
    super(t), this.name = new.target.name;
  }
}
class al extends il {
}
class Mf extends al {
}
class Ot extends il {
}
class Vn extends Ot {
}
class Of extends Ot {
}
class fa extends Ot {
}
class ha extends Ot {
}
class If extends Ot {
}
new TextEncoder();
function pa(e, t) {
  const n = Number(e >> 32n & 0xffffffffn), r = Number(e & 0xffffffffn);
  t.u32(n), t.u32(r);
}
function ma(e, t) {
  if (t.u8(203), Number.isNaN(e)) {
    t.u32(Nf), t.u32(Af);
    return;
  }
  const n = new DataView(new ArrayBuffer(8));
  n.setFloat64(0, e, !1), t.bytes(new Uint8Array(n.buffer));
}
function Lf(e, { maxDepth: t = Sf, allowExt: n = [] } = {}) {
  const r = new Pf(e, t, new Set(n)), s = r.readValue(0);
  if (r.off !== r.b.length)
    throw new Of(`${r.b.length - r.off} trailing byte(s) after the top-level value`);
  return s;
}
const Rf = new TextDecoder("utf-8", { fatal: !1 });
class Pf {
  constructor(t, n, r) {
    this.b = t, this.dv = new DataView(t.buffer, t.byteOffset, t.byteLength), this.off = 0, this.maxDepth = n, this.allowExt = r;
  }
  _remaining() {
    return this.b.length - this.off;
  }
  _need(t) {
    if (t < 0 || this.off + t > this.b.length)
      throw new Vn(`need ${t} byte(s) at offset ${this.off} but only ${this._remaining()} remain`);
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
    if (t > this.maxDepth) throw new fa(`nesting exceeded maxDepth=${this.maxDepth}`);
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
    return Rf.decode(this.b.subarray(n, n + t));
  }
  _readBin(t) {
    const n = this._need(t);
    return this.b.slice(n, n + t);
  }
  _readExt(t) {
    const n = Number(this._int(1)), r = this._need(t);
    if (!this.allowExt.has(n)) throw new If(`ext type ${n} rejected (not in allowExt)`);
    return new $f(n, this.b.slice(r, r + t));
  }
  _readArray(t, n) {
    if (t > this._remaining())
      throw new Vn(`array claims ${t} element(s) but only ${this._remaining()} byte(s) remain`);
    const r = new Array(t);
    for (let s = 0; s < t; s++) r[s] = this.readValue(n + 1);
    return r;
  }
  _readMap(t, n) {
    if (t > Math.floor(this._remaining() / 2))
      throw new Vn(`map claims ${t} pair(s) but only ${this._remaining()} byte(s) remain`);
    const r = {};
    for (let s = 0; s < t; s++) {
      const i = this.readValue(n + 1);
      if (typeof i != "string") throw new ha(`canonical map keys must be string, got ${typeof i}`);
      r[i] = this.readValue(n + 1);
    }
    return r;
  }
  // ---- transcode: read one value, re-emit canonically, preserving type ----
  transcodeValue(t, n) {
    if (t > this.maxDepth) throw new fa(`nesting exceeded maxDepth=${this.maxDepth}`);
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
      Xn(this._strBytes(r & 31), n);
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
        xs(this._readBin(Number(this._uint(1))), n);
        return;
      case 197:
        xs(this._readBin(Number(this._uint(2))), n);
        return;
      case 198:
        xs(this._readBin(Number(this._uint(4))), n);
        return;
      case 202: {
        const s = this._need(4);
        ma(this.dv.getFloat32(s, !1), n);
        return;
      }
      case 203: {
        const s = this._need(8);
        ma(this.dv.getFloat64(s, !1), n);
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
        Xn(this._strBytes(Number(this._uint(1))), n);
        return;
      case 218:
        Xn(this._strBytes(Number(this._uint(2))), n);
        return;
      case 219:
        Xn(this._strBytes(Number(this._uint(4))), n);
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
    throw new al("the default canonical writer cannot emit ext types");
  }
  _strBytes(t) {
    const n = this._need(t);
    return this.b.slice(n, n + t);
  }
  _transArray(t, n, r) {
    if (t > this._remaining())
      throw new Vn(`array claims ${t} element(s) but only ${this._remaining()} byte(s) remain`);
    r.u8(221), r.u32(t);
    for (let s = 0; s < t; s++) this.transcodeValue(n + 1, r);
  }
  _transMap(t, n, r) {
    if (t > Math.floor(this._remaining() / 2))
      throw new Vn(`map claims ${t} pair(s) but only ${this._remaining()} byte(s) remain`);
    r.u8(223), r.u32(t);
    for (let s = 0; s < t; s++) {
      const i = this._u8();
      let a;
      if (i >= 160 && i <= 191) a = this._strBytes(i & 31);
      else if (i === 217) a = this._strBytes(Number(this._uint(1)));
      else if (i === 218) a = this._strBytes(Number(this._uint(2)));
      else if (i === 219) a = this._strBytes(Number(this._uint(4)));
      else throw new ha(`canonical map keys must be string (marker 0x${i.toString(16)})`);
      Xn(a, r), this.transcodeValue(n + 1, r);
    }
  }
}
function dt(e, t) {
  if (e >= ca && e <= ua) {
    t.u8(211);
    const n = e < 0n ? (1n << 64n) + e : e;
    pa(n, t);
  } else if (e > ua && e <= da)
    t.u8(207), pa(e, t);
  else
    throw new Mf(`integer ${e} is outside the canonical range [${ca}, ${da}]`);
}
function Xn(e, t) {
  t.u8(219), t.u32(e.length), t.bytes(e);
}
function xs(e, t) {
  t.u8(198), t.u32(e.length), t.bytes(e);
}
const Df = {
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
function ol(e, t, n) {
  const r = Df[t];
  if (!r) throw new Error(`readScalars: unsupported dt "${t}"`);
  const s = wr(e);
  if (s.byteLength < n * r.size) throw new Error("readScalars: payload shorter than count*elem_size");
  const i = new Float64Array(n);
  for (let a = 0; a < n; a++) i[a] = r.read(s, a * r.size);
  return i;
}
function ll(e, t) {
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
function ga(e, t) {
  const n = Math.min(1, Math.max(0, t)) * (e.length - 1), r = Math.floor(n), s = n - r, i = e[r], a = e[Math.min(e.length - 1, r + 1)];
  return [Math.round(ws(i[0], a[0], s)), Math.round(ws(i[1], a[1], s)), Math.round(ws(i[2], a[2], s))];
}
const jf = [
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
], zf = [[0, 0, 131], [0, 60, 170], [5, 255, 255], [255, 255, 0], [250, 0, 0], [128, 0, 0]], va = {
  gray: (e) => {
    const t = Math.round(Math.min(1, Math.max(0, e)) * 255);
    return [t, t, t];
  },
  viridis: (e) => ga(jf, e),
  jet: (e) => ga(zf, e)
};
function Ff(e, t, n, r) {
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
function Bf(e, t, n, r, { range: s, colormap: i = "viridis" } = {}) {
  const a = ol(e, r, t * n), { norm: o, min: l, max: c } = ll(a, s), u = va[i] || va.viridis, d = new Uint8ClampedArray(t * n * 4);
  for (let f = 0; f < t * n; f++) {
    const [x, p, v] = u(o[f]), m = f * 4;
    d[m] = x, d[m + 1] = p, d[m + 2] = v, d[m + 3] = 255;
  }
  return { rgba: d, min: l, max: c };
}
function Wf(e, { width: t, height: n, range: r, pad: s = 2 } = {}) {
  const i = e.length, { norm: a } = ll(e, r), o = Math.max(1, t - 2 * s), l = Math.max(1, n - 2 * s), c = new Array(i);
  for (let u = 0; u < i; u++) {
    const d = s + (i === 1 ? o / 2 : u / (i - 1) * o), f = s + (1 - a[u]) * l;
    c[u] = [d, f];
  }
  return c;
}
function Hf(e) {
  const t = e.w | 0, n = e.h | 0;
  return e.n ? e.n | 0 : n === 1 ? t : t === 1 ? n : Math.max(t, n);
}
function Uf(e, { w: t = 1, h: n = 1, vw: r = t, vh: s = n } = {}) {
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
function Vf(e) {
  const t = e && typeof e == "object" && !Array.isArray(e) ? e : e instanceof Map ? Object.fromEntries(e) : { value: e }, n = (r) => r === null || typeof r != "object" ? String(r) : JSON.stringify(r);
  return Object.entries(t).map(([r, s]) => [r, n(s)]);
}
function Xf(e, t = 16) {
  const n = wr(e), r = Math.min(t, n.byteLength), s = [];
  for (let i = 0; i < r; i++) s.push(n.getUint8(i).toString(16).padStart(2, "0"));
  return s.join(" ") + (n.byteLength > r ? " …" : "");
}
function Gf(e, t) {
  const n = t ? wr(t).byteLength : 0;
  return { type: e && e.t || "unknown", size: n, preview: t ? Xf(t) : "" };
}
function qf(e = {}) {
  if (e.render && cl[e.render]) return e.render;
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
function ba(e, t, n, r) {
  const s = e.getContext && e.getContext("2d");
  if (!s || !s.putImageData) return !1;
  const i = e.ownerDocument || globalThis.document, a = s.createImageData ? s.createImageData(n, r) : new i.defaultView.ImageData(n, r);
  return a.data.set(t), s.putImageData(a, 0, 0), !0;
}
const cl = {
  image(e, { desc: t, payload: n }) {
    const { w: r, h: s, c: i = 1 } = t, a = Ff(n, r, s, i);
    return ba(Sr(e, r, s), a, r, s), { kind: "image", w: r, h: s, c: i };
  },
  heatmap(e, { desc: t, payload: n }) {
    const { w: r, h: s, dt: i = "f32" } = t, { rgba: a, min: o, max: l } = Bf(n, r, s, i, { range: t.range, colormap: t.colormap });
    return ba(Sr(e, r, s), a, r, s), { kind: "heatmap", w: r, h: s, min: o, max: l, colormap: t.colormap || "viridis" };
  },
  profile(e, { desc: t, payload: n }) {
    const r = Hf(t), s = ol(n, t.dt || "f32", r), i = t.width || 240, a = t.height || 80, o = Wf(s, { width: i, height: a, range: t.range }), l = Sr(e, i, a), c = l.getContext && l.getContext("2d");
    return c && c.beginPath && (c.strokeStyle = t.color || "#39f", c.beginPath(), o.forEach(([u, d], f) => f ? c.lineTo(u, d) : c.moveTo(u, d)), c.stroke()), { kind: "profile", n: r, points: o };
  },
  overlay(e, { desc: t, refs: n = {} }) {
    const { w: r = 1, h: s = 1 } = t, i = t.width || r, a = t.height || s, o = Uf(t.shapes, { w: r, h: s, vw: i, vh: a }), l = Sr(e, i, a), c = l.getContext && l.getContext("2d");
    if (c && c.beginPath) {
      const u = t.image && n[t.image];
      u && c.drawImage && c.drawImage(u, 0, 0, i, a);
      for (const d of o)
        c.strokeStyle = d.color, c.fillStyle = d.color, c.beginPath(), d.type === "point" ? (c.arc(d.x, d.y, d.r, 0, Math.PI * 2), c.fill()) : d.type === "box" ? c.strokeRect(d.x, d.y, d.w, d.h) : d.type === "polyline" && (d.points.forEach(([f, x], p) => p ? c.lineTo(f, x) : c.moveTo(f, x)), d.closed && c.closePath(), c.stroke());
    }
    return { kind: "overlay", ops: o };
  },
  table(e, { desc: t, payload: n }) {
    let r = t.value;
    if (n)
      try {
        r = Lf(n instanceof Uint8Array ? n : new Uint8Array(wr(n).buffer));
      } catch {
      }
    const s = Vf(r ?? t), i = e.ownerDocument || globalThis.document;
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
    const r = Gf(t, n), s = e.ownerDocument || globalThis.document;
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
function Rh(e, t) {
  const n = qf(t.desc || {});
  return cl[n](e, t);
}
function Ph(e, t) {
  return { note: t, list: async () => e, url: async (n) => n.url };
}
async function ul(e, t) {
  const n = [];
  let r = t.sha256;
  for (let s = 0; s != null; ) {
    const i = await e.cmd("get_asset", { ...t, offset: s, ...r && { sha256: r } });
    if (typeof (i == null ? void 0 : i.bytes) != "string") throw new Error("the backend sent no content");
    n.push(Uint8Array.from(atob(i.bytes), (a) => a.charCodeAt(0))), r = i.sha256, s = i.next_offset;
  }
  return { blob: new Blob(n), sha256: r };
}
function Yf(e, t = [], n = Jf) {
  return {
    async list() {
      const r = /* @__PURE__ */ new Set(), s = t.filter((i) => i.ok === !1 ? !0 : r.has(i.name) ? !1 : r.add(i.name));
      return (await Promise.all(s.map((i) => Promise.all((i.plets ?? []).map((a) => Kf(e, i, a)))))).flat();
    },
    url: (r) => n(r.sha256, async () => (await ul(e, { package: r.package, name: r.file, sha256: r.sha256 })).blob)
  };
}
const _s = (...e) => e.join("/").split(/[\\/]+/).filter((t) => t && t !== ".").join("/");
async function Kf(e, t, n) {
  var i, a;
  const r = _s(n), s = { name: r.split("/").pop(), version: "", package: t.name };
  try {
    if (t.ok === !1) throw new Error(`its package has an error: ${((i = t.errors) == null ? void 0 : i[0]) ?? "not loaded"}`);
    const o = await (await ul(e, { package: t.name, name: _s(r, "pluginlet.json") })).blob.text(), l = JSON.parse(o);
    if (typeof l.name == "string" && l.name && (s.name = l.name), s.version = typeof l.version == "string" ? l.version : "", s.pletApi = l.pletApi, typeof ((a = l.ui) == null ? void 0 : a.artifact) != "string" || !l.ui.artifact) throw new Error("it has no prebuilt UI (ui.artifact in pluginlet.json)");
    s.file = _s(r, l.ui.artifact), s.sha256 = (await e.cmd("get_asset", { package: t.name, name: s.file, length: 0 })).sha256;
  } catch (o) {
    s.error = String((o == null ? void 0 : o.message) ?? o).replace(/^get_asset: /, "");
  }
  return s;
}
const Nr = /* @__PURE__ */ new Map();
function Jf(e, t) {
  if (!Nr.has(e)) {
    const n = t().then((r) => URL.createObjectURL(new Blob([r], { type: "text/javascript" })));
    Nr.set(e, n), n.catch(() => Nr.delete(e));
  }
  return Nr.get(e);
}
function Zf(e, t = {}) {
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
function Qf(e, t) {
  return { type: "viewport", channel: e, x: t.x | 0, y: t.y | 0, w: t.w | 0, h: t.h | 0 };
}
function eh(e, t, n, r = {}) {
  if (!n) return null;
  const s = r.viewportThrottleMs ?? 100, i = document.createElement("canvas");
  i.style.width = "100%", i.style.height = "100%", i.style.display = "block", e.appendChild(i);
  const a = i.getContext("2d");
  let o = 0, l = 0, c = { x: 0, y: 0, w: 0, h: 0 }, u = 0, d = null;
  const f = () => {
    d = null, !(c.w <= 0 || c.h <= 0) && (u = ya(), n.send(Qf(t, c)));
  }, x = () => {
    if (d !== null) return;
    const C = Math.max(0, s - (ya() - u));
    d = window.setTimeout(f, C);
  };
  let p = 0;
  const v = (C, E) => {
    const $ = ++p, T = new Blob([C], { type: "image/jpeg" }), S = URL.createObjectURL(T), A = new Image();
    A.onload = () => {
      if (URL.revokeObjectURL(S), $ !== p) return;
      const M = (E == null ? void 0 : E.w) ?? (o || A.naturalWidth), Y = (E == null ? void 0 : E.h) ?? (l || A.naturalHeight);
      o !== M || l !== Y ? (o = M, l = Y, c = (E == null ? void 0 : E.crop) ?? { x: 0, y: 0, w: M, h: Y }) : E && d === null && !h && (c = E.crop), i.width = A.naturalWidth, i.height = A.naturalHeight, a.drawImage(A, 0, 0);
    }, A.onerror = () => URL.revokeObjectURL(S), A.src = S;
  }, m = (C, E, $) => {
    if (o === 0) return;
    const T = xn(c.w * $, Math.min(16, o), o), S = xn(c.h * $, Math.min(16, l), l), A = C / i.clientWidth, M = E / i.clientHeight;
    c = {
      x: xn(c.x + (c.w - T) * A, 0, o - T),
      y: xn(c.y + (c.h - S) * M, 0, l - S),
      w: T,
      h: S
    }, x();
  }, w = (C) => {
    C.preventDefault(), m(C.offsetX, C.offsetY, C.deltaY > 0 ? 1.1 : 1 / 1.1);
  };
  let h = null;
  const b = (C) => h = { x: C.clientX, y: C.clientY }, y = () => h = null, _ = (C) => {
    if (!h || o === 0) return;
    const E = (C.clientX - h.x) / i.clientWidth * c.w, $ = (C.clientY - h.y) / i.clientHeight * c.h;
    c = {
      ...c,
      x: xn(c.x - E, 0, o - c.w),
      y: xn(c.y - $, 0, l - c.h)
    }, h = { x: C.clientX, y: C.clientY }, x();
  };
  i.addEventListener("wheel", w, { passive: !1 }), i.addEventListener("mousedown", b), window.addEventListener("mouseup", y), window.addEventListener("mousemove", _);
  const k = n.onFrame(t, v);
  return () => {
    ++p, d !== null && window.clearTimeout(d), i.removeEventListener("wheel", w), i.removeEventListener("mousedown", b), window.removeEventListener("mouseup", y), window.removeEventListener("mousemove", _), k(), e.removeChild(i);
  };
}
function xn(e, t, n) {
  return e < t ? t : e > n ? n : e;
}
function ya() {
  return typeof performance < "u" ? performance.now() : Date.now();
}
var th = /* @__PURE__ */ ne('<div class="stage svelte-1i8due5"><div class="box svelte-1i8due5"><span class="tag svelte-1i8due5"> </span></div></div>');
const nh = {
  hash: "svelte-1i8due5",
  code: `.stage.svelte-1i8due5 {position:relative;width:100%;aspect-ratio:16 / 9;background:linear-gradient(45deg, var(--xi-border, #2b3444) 1px, transparent 1px) 0 0 / 24px 24px,\r
      var(--xi-bg, #05070c);border:1px solid var(--xi-border, #2b3444);border-radius:6px;overflow:hidden;}.box.svelte-1i8due5 {position:absolute;border:2px solid var(--xi-accent, #3b82f6);background:color-mix(in srgb, var(--xi-accent, #3b82f6) 15%, transparent);border-radius:2px;}.tag.svelte-1i8due5 {position:absolute;right:2px;bottom:2px;font-size:10px;color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}`
};
function dl(e, t) {
  be(t, !0), ke(e, nh);
  let n = L(t, "roi", 7), r = L(t, "img", 23, () => ({ w: 320, h: 180 }));
  const s = (u, d) => Math.max(0, Math.min(100, 100 * u / d));
  var i = {
    get roi() {
      return n();
    },
    set roi(u) {
      n(u), I();
    },
    get img() {
      return r();
    },
    set img(u = { w: 320, h: 180 }) {
      r(u), I();
    }
  }, a = th(), o = W(a), l = W(o), c = W(l);
  return F(l), F(o), F(a), Z(
    (u, d, f, x) => {
      No(o, `left:${u ?? ""}%; top:${d ?? ""}%;
              width:${f ?? ""}%; height:${x ?? ""}%`), fe(c, `${n().w ?? ""}×${n().h ?? ""}`);
    },
    [
      () => s(n().x, r().w),
      () => s(n().y, r().h),
      () => s(n().w, r().w),
      () => s(n().h, r().h)
    ]
  ), ee(e, a), ye(i);
}
Ee(dl, { roi: {}, img: {} }, [], [], { mode: "open" });
var rh = /* @__PURE__ */ ne('<div class="teach svelte-19tk5a0"><div class="head svelte-19tk5a0"><span class="title svelte-19tk5a0">Teach ROI</span> <span class="key svelte-19tk5a0"> </span></div> <!> <div class="fields svelte-19tk5a0"><xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper></div> <button class="apply svelte-19tk5a0">Apply ROI</button></div>', 2);
const sh = {
  hash: "svelte-19tk5a0",
  code: ".teach.svelte-19tk5a0 {display:grid;gap:10px;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-19tk5a0 {display:flex;justify-content:space-between;align-items:baseline;}.title.svelte-19tk5a0 {font-weight:600;}.key.svelte-19tk5a0 {font-size:10px;opacity:0.6;font-family:monospace;}.fields.svelte-19tk5a0 {display:grid;grid-template-columns:repeat(2, 1fr);gap:8px;}.apply.svelte-19tk5a0 {padding:8px;border-radius:7px;cursor:pointer;font-weight:600;color:#fff;background:var(--xi-accent, #3b82f6);border:none;}.apply.svelte-19tk5a0:disabled {opacity:0.35;cursor:default;}"
};
function fl(e, t) {
  var T;
  be(t, !0), ke(e, sh);
  let n = L(t, "values", 7), r = L(t, "pushDef", 7), s = L(t, "node", 7);
  const i = ((T = s()) == null ? void 0 : T.key) || "roi", a = (S) => {
    const [A, M, Y, j] = String(S ?? "").split(",").map(Number);
    return { x: A || 0, y: M || 0, w: Y || 120, h: j || 80 };
  };
  let o = /* @__PURE__ */ st(Mt(a(n()[i])));
  cs(() => {
    He(o, a(n()[i]), !0);
  });
  const l = () => `${D(o).x},${D(o).y},${D(o).w},${D(o).h}` !== String(n()[i] ?? ""), c = (S) => (A) => {
    He(o, { ...D(o), [S]: Number(A.detail.value) || 0 }, !0);
  };
  var u = {
    get values() {
      return n();
    },
    set values(S) {
      n(S), I();
    },
    get pushDef() {
      return r();
    },
    set pushDef(S) {
      r(S), I();
    },
    get node() {
      return s();
    },
    set node(S) {
      s(S), I();
    }
  }, d = rh(), f = W(d), x = J(W(f), 2), p = W(x);
  F(x), F(f);
  var v = J(f, 2);
  dl(v, {
    get roi() {
      return D(o);
    }
  });
  var m = J(v, 2), w = W(m);
  de(w, "label", "X"), de(w, "min", "0"), de(w, "max", "320"), de(w, "step", "4"), Z(() => de(w, "value", D(o).x));
  var h = /* @__PURE__ */ Yt(() => c("x")), b = J(w, 2);
  de(b, "label", "Y"), de(b, "min", "0"), de(b, "max", "180"), de(b, "step", "4"), Z(() => de(b, "value", D(o).y));
  var y = /* @__PURE__ */ Yt(() => c("y")), _ = J(b, 2);
  de(_, "label", "W"), de(_, "min", "8"), de(_, "max", "320"), de(_, "step", "4"), Z(() => de(_, "value", D(o).w));
  var k = /* @__PURE__ */ Yt(() => c("w")), C = J(_, 2);
  de(C, "label", "H"), de(C, "min", "8"), de(C, "max", "180"), de(C, "step", "4"), Z(() => de(C, "value", D(o).h));
  var E = /* @__PURE__ */ Yt(() => c("h"));
  F(m);
  var $ = J(m, 2);
  return F(d), Z(
    (S) => {
      fe(p, `def: ${i ?? ""}`), $.disabled = S;
    },
    [() => !l()]
  ), K("change", w, function(...S) {
    var A;
    (A = D(h)) == null || A.apply(this, S);
  }), K("change", b, function(...S) {
    var A;
    (A = D(y)) == null || A.apply(this, S);
  }), K("change", _, function(...S) {
    var A;
    (A = D(k)) == null || A.apply(this, S);
  }), K("change", C, function(...S) {
    var A;
    (A = D(E)) == null || A.apply(this, S);
  }), K("click", $, () => r()(i, `${D(o).x},${D(o).y},${D(o).w},${D(o).h}`)), ee(e, d), ye(u);
}
Xe(["change", "click"]);
Ee(fl, { values: {}, pushDef: {}, node: {} }, [], [], { mode: "open" });
function Dh() {
  mf("teach_panel", (e, { instance: t, state: n, pushDef: r }) => {
    const s = document.createElement("div"), i = Mt({ values: { ...n }, pushDef: r, node: e, instance: t }), a = gi(fl, { target: s, props: i });
    return {
      el: s,
      update: (o) => {
        i.values = { ...o };
      },
      // refresh → runes take it from here
      destroy: () => Eo(a)
    };
  });
}
const ks = /* @__PURE__ */ new WeakMap();
let ih = 0;
function ah(e, t) {
  var o;
  let n = ks.get(e);
  if (!n) {
    const l = /* @__PURE__ */ new Set(), c = e.onBinary((u) => {
      const d = new Uint8Array(u);
      if (d[0] === 255 && d[1] === 216) {
        const x = [...l].filter((p) => p.binding.liveView === !0 && p instanceof ml);
        if (new Set(x.map((p) => p.binding.channel)).size === 1)
          for (const p of x) p.show({ values: {}, images: [{ key: p.binding.key, jpeg: d }] });
        return;
      }
      const f = Go(d);
      if (f != null && f.channel) {
        if (f.v === 1)
          try {
            f.values = JSON.parse(f.json);
          } catch {
            return;
          }
        if (f.values)
          for (const x of l) f.channel === x.binding.channel && x.show(f);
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
class Ti extends HTMLElement {
  constructor() {
    super(...arguments);
    Q(this, "owner", "hmi-" + ++ih);
    // Only channel frames change these cards.
    Q(this, "revision", 0);
  }
  connectedCallback() {
    var n, r, s, i, a;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" }), this.locale = xr(((n = this.config) == null ? void 0 : n.lang) || this.lang || navigator.language);
      const o = ge("header", ((r = this.config) == null ? void 0 : r.title) || ((s = this.binding) == null ? void 0 : s.key) || ((i = this.binding) == null ? void 0 : i.channel));
      (a = this.binding) != null && a.instance && o.append(ge("small", this.binding.instance)), this.body = ge("div"), this.body.className = "body", this.shadowRoot.append(ge("style", oh), o, this.body);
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
    this.message("hmi.pill.waiting"), this.client && ((n = this.binding) != null && n.channel) && (this.stop = ah(this.client, this));
  }
  feed() {
  }
  message(n) {
    this.revision++, this.body.replaceChildren(ge("span", Ze(this.locale, n)));
  }
  show(n) {
    const r = ++this.revision, { $origin: s, run_id: i } = n.values, a = i ?? (this.binding.seqIsRunId ? n.seq : void 0);
    s !== void 0 && s !== "live" && a != null && this.dispatchEvent(new CustomEvent("xi-nonlive", { bubbles: !0, detail: a })), this.render(n, r).catch(() => {
      r === this.revision && this.message("card.error");
    });
  }
}
const oh = `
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
function hl(e) {
  const { value: t, unit: n, min: r, max: s } = e && typeof e == "object" ? e : { value: e };
  if (!Number.isFinite(t) && typeof t != "string") return null;
  const i = Number.isFinite(r), a = Number.isFinite(s), o = Number.isFinite(t) && (i || a);
  return {
    text: String(t) + (typeof n == "string" && n ? " " + n : ""),
    limits: o ? i && a ? r + " – " + s : i ? "≥ " + r : "≤ " + s : "",
    state: o ? i && t < r || a && t > s ? "NG" : "OK" : ""
  };
}
function pl(e, t) {
  var r;
  const n = (r = e.report) == null ? void 0 : r.data;
  return t ? n && Object.hasOwn(n, t) ? n[t] : e[t] : n;
}
class lh extends Ti {
  async render({ values: t }) {
    const n = hl(pl(t, this.binding.key || "value"));
    if (!n) return this.message("card.empty");
    const r = ge("section");
    r.dataset.state = n.state, r.append(ge("strong", n.text)), n.state && r.append(ge("b", n.state + " · " + n.limits)), this.body.replaceChildren(r);
  }
}
class ch extends Ti {
  async render({ values: t }) {
    const n = pl(t, this.binding.key);
    if (!n || typeof n != "object" || ArrayBuffer.isView(n)) return this.message("card.empty");
    const r = ge("table"), s = r.createTHead().insertRow();
    for (const a of ["measure", "value", "limits", "status"]) s.append(ge("th", Ze(this.locale, "card." + a)));
    const i = r.createTBody();
    for (const [a, o] of Object.entries(n)) {
      const l = hl(o);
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
function uh({ w: e, h: t, crop: n, scale: r }, s, i) {
  const a = r > 0 ? r : 1, o = (n == null ? void 0 : n.x) ?? 0, l = (n == null ? void 0 : n.y) ?? 0, c = (n == null ? void 0 : n.w) ?? s / a, u = (n == null ? void 0 : n.h) ?? i / a;
  return { x: o, y: l, cw: c, ch: u, w: e || o + c, h: t || l + u };
}
class ml extends Ti {
  async render(t, n) {
    var y, _;
    const { images: r = [], values: s } = t, i = this.binding.key, a = i ? r.find((k) => k.key === i) : r.find((k) => k.key === (s.$key || "img") && k.preview) || r.find((k) => k.key === "image" && k.preview) || r.find((k) => k.key === "frame") || r.find((k) => k.key === (s.$key || "img")) || r[0], o = ((y = a == null ? void 0 : a.preview) == null ? void 0 : y.data) ?? (a == null ? void 0 : a.jpeg) ?? s[i || "frame"], l = ge("canvas");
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
      const { w: k, h: C, c: E, pixels: $ } = a;
      if ($.length !== k * C * E) return this.message("card.error");
      l.width = k, l.height = C;
      const T = c.createImageData(k, C);
      for (let S = 0, A = 0; S < $.length; S += E, A += 4)
        T.data[A] = $[S], T.data[A + 1] = $[S + (E === 1 ? 0 : 1)], T.data[A + 2] = $[S + (E === 1 ? 0 : 2)], T.data[A + 3] = E === 4 ? $[S + 3] : 255;
      c.putImageData(T, 0, 0);
    } else return this.message("card.empty");
    const { x: u, y: d, cw: f, ch: x, w: p, h: v } = uh(s, l.width, l.height), m = ge("div");
    m.style.cssText = "position:relative;flex:1;min-height:0;width:100%;container-type:size";
    const w = ge("div");
    w.style.cssText = `position:absolute;inset:0;margin:auto;aspect-ratio:${p}/${v};width:min(100cqw,${100 * p / v}cqh);overflow:hidden`, l.style.cssText = `position:absolute;left:${100 * u / p}%;top:${100 * d / v}%;width:${100 * f / p}%;height:${100 * x / v}%;object-fit:fill`, w.append(l), m.append(w);
    const h = this.overlayLayer(t, (a == null ? void 0 : a.key) ?? i ?? "frame");
    h && w.append(h);
    const b = ge("div");
    b.style.cssText = "display:flex;flex-direction:column;gap:6px;width:100%;height:100%;min-height:0", h && this.overlayLegend && b.append(this.overlayLegend), b.append(m), this.body.replaceChildren(b);
  }
  // xi.overlay/1 geometry riding the SAME frame (same seq) for this image entry,
  // drawn by the overlay plet's <xi-overlay-layer> over the full-image box. The
  // element is reused across frames so legend toggles (layers, NG only, labels)
  // persist. config.overlay: false disables; {legend, interactive, options}.
  overlayLayer(t, n) {
    var o;
    const r = (o = this.config) == null ? void 0 : o.overlay;
    if (r === !1) return null;
    const s = jo(t), i = s && ir(s, n);
    if (!i) return null;
    let a = this.overlayEl;
    return a || (a = this.overlayEl = document.createElement("xi-overlay-layer"), r != null && r.legend && (this.overlayLegend = document.createElement("xi-overlay-legend"), this.overlayLegend.layer = a), r != null && r.interactive && a.setAttribute("interactive", ""), r != null && r.options && (a.options = r.options)), a.target = i.target, a.overlay = s, a;
  }
}
const dh = `
  :host { display:flex; flex-direction:column; height:100%; box-sizing:border-box; overflow:hidden;
    background:var(--xi-bg,#1e1e1e); color:var(--xi-fg,#ddd); border:1px solid var(--xi-border,#444);
    border-radius:6px; font:14px/1.4 system-ui,sans-serif; }
  header { padding:4px 8px; font-size:11px; letter-spacing:.04em; text-transform:uppercase;
    color:var(--xi-muted,#aaa); border-bottom:1px solid var(--xi-border,#444); overflow-wrap:anywhere; }
  main { flex:1; min-height:0; overflow:auto; padding:12px; }
  p { margin:0 0 10px; color:var(--xi-muted,#aaa); } p:empty { display:none; }
  [inert] { opacity:.6; }
`;
var sn, Ht, mr, mt, On, an, on, In, ce, Br, Ks, Wr, Js, Zs, gl;
class fh extends HTMLElement {
  constructor() {
    super(...arguments);
    R(this, ce);
    Q(this, "pletSource", null);
    R(this, sn, null);
    R(this, Ht, !1);
    R(this, mr, []);
    R(this, mt, 0);
    R(this, On, 0);
    R(this, an, null);
    R(this, on, "");
    R(this, In, null);
  }
  connectedCallback() {
    var n, r;
    if (!this.shadowRoot) {
      const s = this.attachShadow({ mode: "open" });
      s.innerHTML = `<style>${dh}</style><header></header><main><p role="status"></p><div></div></main>`, s.querySelector("header").textContent = ((n = this.config) == null ? void 0 : n.title) || ((r = this.binding) == null ? void 0 : r.instance) || "", this.status = s.querySelector("p"), this.body = s.querySelector("div");
    }
    P(this, ce, Zs).call(this);
  }
  disconnectedCallback() {
    P(this, ce, Js).call(this);
  }
  feed() {
  }
  // not fed by run events
  get client() {
    return g(this, sn);
  }
  set client(n) {
    n !== g(this, sn) && (O(this, sn, n), this.isConnected && P(this, ce, Zs).call(this));
  }
  get readOnly() {
    return g(this, Ht);
  }
  set readOnly(n) {
    g(this, Ht) !== !!n && (O(this, Ht, !!n), g(this, an) && P(this, ce, Ks).call(this));
  }
}
sn = new WeakMap(), Ht = new WeakMap(), mr = new WeakMap(), mt = new WeakMap(), On = new WeakMap(), an = new WeakMap(), on = new WeakMap(), In = new WeakMap(), ce = new WeakSet(), Br = function(n, r) {
  var s;
  return Ze(xr(((s = this.config) == null ? void 0 : s.lang) || this.getAttribute("lang") || navigator.language), n, r);
}, Ks = function() {
  this.body.inert = g(this, Ht), this.status.textContent = g(this, Ht) ? P(this, ce, Br).call(this, "card.readOnly") : "";
}, Wr = function() {
  var n, r;
  O(this, on, ""), (n = g(this, an)) == null || n.destroy(), O(this, an, null), (r = this.body) == null || r.replaceChildren();
}, Js = function() {
  var n;
  hs(this, mt)._++, clearTimeout(g(this, On)), (n = g(this, In)) == null || n.call(this), O(this, In, null), P(this, ce, Wr).call(this);
}, Zs = function() {
  P(this, ce, Js).call(this), this.status.textContent = P(this, ce, Br).call(this, "hmi.pill.connecting");
  const n = g(this, sn), r = g(this, mt);
  n && (O(this, In, n.onInstances((s) => {
    O(this, mr, s.instances ?? []), clearTimeout(g(this, On)), O(this, On, setTimeout(() => void P(this, ce, gl).call(this, n), g(this, on) ? 300 : 0));
  })), n.listInstances().catch((s) => {
    r === g(this, mt) && (this.status.textContent = String((s == null ? void 0 : s.message) ?? s));
  }));
}, gl = async function(n) {
  var i, a;
  const r = ++hs(this, mt)._, s = (i = this.binding) == null ? void 0 : i.instance;
  try {
    const { data: o, packages: l } = await n.reply("list_plugins"), c = g(this, mr).find((p) => p.name === s), u = ((a = o.find((p) => p.name === (c == null ? void 0 : c.plugin))) == null ? void 0 : a.pluginlets) ?? [], d = this.pletSource ?? Yf(n, l), f = u.length ? (await d.list()).filter((p) => u.includes(p.name)) : [], x = JSON.stringify([c == null ? void 0 : c.plugin, u, f]);
    if (r !== g(this, mt) || x === g(this, on)) return;
    if (P(this, ce, Wr).call(this), c) {
      const p = document.createElement("div");
      this.body.replaceChildren(p);
      const v = await Cf(p, {
        client: n,
        instance: s,
        pluginlets: u,
        source: { note: d.note, list: async () => f, url: (m) => d.url(m) }
      });
      if (r !== g(this, mt)) {
        v.destroy();
        return;
      }
      O(this, an, v), P(this, ce, Ks).call(this);
    } else this.status.textContent = P(this, ce, Br).call(this, "card.noInstance", { name: s ?? "" });
    O(this, on, x);
  } catch (o) {
    if (r !== g(this, mt)) return;
    P(this, ce, Wr).call(this), this.status.textContent = String((o == null ? void 0 : o.message) ?? o);
  }
};
const hh = `
  :host { display:block; height:100%; box-sizing:border-box; background:var(--xi-bg,#1e1e1e);
          border:1px solid var(--xi-border,#444); border-radius:6px; color:var(--xi-fg,#ddd); overflow:hidden;
          font:13px/1.4 system-ui,sans-serif; }
  .hd { padding:4px 8px; font-size:11px; letter-spacing:.04em; text-transform:uppercase;
        color:var(--xi-muted,#aaa); border-bottom:1px solid var(--xi-border,#444); }
  .body { padding:8px; height:calc(100% - 24px); box-sizing:border-box; }
`;
function _r(e, t) {
  return e.attachShadow({ mode: "open" }), e.shadowRoot.innerHTML = `<style>${hh}</style>
    <div class="hd"></div><div class="body"></div>`, e.shadowRoot.querySelector(".hd").textContent = t || "", e.shadowRoot.querySelector(".body");
}
const ph = (e, t) => e.config && e.config.title || t;
function vl(e) {
  return e == null ? { kind: "none", label: "—", color: "#bbb" } : e <= -99e4 ? { kind: "sys", label: "SYS", color: "#c084fc" } : e > 0 ? { kind: "ok", label: e > 1 ? `OK${e}` : "OK", color: "var(--xi-ok,#3ad17a)" } : e < 0 ? { kind: "ng", label: e < -1 ? `NG${-e}` : "NG", color: "var(--xi-ng,#ff5b5b)" } : { kind: "na", label: "NA", color: "var(--xi-warn,#ffb454)" };
}
class mh extends HTMLElement {
  connectedCallback() {
    this.body = _r(this, ph(this, "Verdict")), this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center", this.big = document.createElement("div"), this.big.style.cssText = "font-weight:800;font-size:clamp(20px,7vw,72px);line-height:1", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa);max-width:96%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", this.body.append(this.big, this.sub);
  }
  feed(t) {
    const n = t.result, r = vl(n ? n.code : null);
    this.big.textContent = r.label, this.big.style.color = r.color, this.sub.textContent = n && n.msg ? n.msg : "";
  }
}
class bl extends HTMLElement {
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
class gh extends bl {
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
class vh extends bl {
  constructor() {
    super(...arguments);
    Q(this, "recent", /* @__PURE__ */ new Map());
  }
  retract(n) {
    const r = this.recent.get(n);
    ["ok", "ng", "na"].includes(r) && this[r]--, this.recent.delete(n), this.feed({});
  }
  connectedCallback() {
    var n;
    this.body = _r(this, ((n = this.config) == null ? void 0 : n.title) || "Yield"), this.ok = 0, this.ng = 0, this.last = -1, this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px", this.big = document.createElement("div"), this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa)", this.body.append(this.big, this.sub);
  }
  feed(n) {
    var a;
    const r = n.result;
    if (this.live(r) && r.run_id !== this.last) {
      this.last = r.run_id;
      const o = vl(r.code);
      this.recent.set(r.run_id, o.kind), this.recent.size > 512 && this.recent.delete(this.recent.keys().next().value), o.kind === "ok" ? this.ok++ : o.kind === "ng" ? this.ng++ : o.kind === "na" && (this.na = (this.na || 0) + 1);
    }
    const s = this.ok + this.ng, i = s ? 100 * this.ok / s : 0;
    this.big.textContent = `${i.toFixed(1)}%`, this.big.style.color = i >= (((a = this.config) == null ? void 0 : a.warn) ?? 95) ? "var(--xi-ok,#3ad17a)" : "var(--xi-warn,#ffb454)", this.sub.textContent = `OK ${this.ok} / NG ${this.ng}` + (this.na ? ` · NA ${this.na}` : "");
  }
}
class bh extends HTMLElement {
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
class yh extends HTMLElement {
  connectedCallback() {
    var r, s, i;
    if (this.map) return;
    const t = ((r = this.config) == null ? void 0 : r.lang) || this.getAttribute("lang") || "", n = xr(t || globalThis.navigator && navigator.language);
    this.body = _r(this, ((s = this.config) == null ? void 0 : s.title) || Ze(n, "hmi.card")), this.body.style.padding = "0", this.map = document.createElement("xi-step-map"), (i = this.config) != null && i.sink && this.map.setAttribute("sink", this.config.sink), t && this.map.setAttribute("lang", t), this.body.appendChild(this.map), this._client && (this.map.client = this._client);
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
const yl = {
  verdict: mh,
  throughput: gh,
  yield: vh,
  groups: bh,
  steps: yh,
  value: lh,
  image: ml,
  table: ch,
  settings: fh
};
for (const [e, t] of Object.entries(yl)) customElements.define(`xi-card-${e}`, t);
const Ci = (e) => !!(e && e.card), vn = (e) => !!(e && (e.dir === "row" || e.dir === "col") && Array.isArray(e.children) && e.children.length >= 1), kt = (e) => !!(e && Array.isArray(e.tabs) && e.tabs.length >= 1 && e.tabs.every((t) => t && t.child)), kr = () => ({ type: "verdict", bind: {}, config: { title: "(empty)" } });
function Si(e) {
  const t = e.children.length;
  return (Array.isArray(e.weights) && e.weights.length === t ? e.weights.slice() : Array(t).fill(1)).map((r) => typeof r == "number" && r > 0 ? r : 1);
}
function xh(e) {
  const t = Si(e), n = t.reduce((r, s) => r + s, 0) || 1;
  return t.map((r) => r / n);
}
function xl(e, t) {
  return kt(e) ? e.tabs[t].child : e.children[t];
}
function wh(e, t, n) {
  if (kt(e)) {
    const s = e.tabs.slice();
    return s[t] = { ...s[t], child: n }, { ...e, tabs: s };
  }
  const r = e.children.slice();
  return r[t] = n, { ...e, children: r };
}
function ts(e, t, n = []) {
  if (Ci(e)) {
    t(e.card, n);
    return;
  }
  vn(e) ? e.children.forEach((r, s) => ts(r, t, [...n, s])) : kt(e) && e.tabs.forEach((r, s) => ts(r.child, t, [...n, s]));
}
function jh(e) {
  let t = 0;
  return ts(e, () => t++), t;
}
function _h(e, t) {
  let n = e;
  for (const r of t)
    if (vn(n) || kt(n)) n = xl(n, r);
    else return;
  return n;
}
function tt(e, t, n) {
  if (t.length === 0) return n(e);
  const [r, ...s] = t;
  return wh(e, r, tt(xl(e, r), s, n));
}
function zh(e, t, n, r = kr()) {
  return tt(e, t, (s) => ({ dir: n === "col" ? "col" : "row", children: [s, { card: r }], weights: [1, 1] }));
}
function Fh(e, t, n, r = kr()) {
  if (n = n === "col" ? "col" : "row", t.length === 0) return { dir: n, children: [e, { card: r }], weights: [1, 1] };
  const s = t.slice(0, -1), i = t[t.length - 1], a = _h(e, s);
  return vn(a) && a.dir === n ? tt(e, s, (o) => {
    const l = o.children.slice();
    l.splice(i + 1, 0, { card: r });
    const c = Si(o);
    return c.splice(i + 1, 0, c[i]), { ...o, children: l, weights: c };
  }) : tt(e, t, (o) => ({ dir: n, children: [o, { card: r }], weights: [1, 1] }));
}
function Bh(e, t) {
  if (t.length === 0) return { card: kr() };
  const n = t.slice(0, -1), r = t[t.length - 1];
  return tt(e, n, (s) => {
    if (!vn(s)) return s;
    const i = s.children.filter((o, l) => l !== r), a = Si(s).filter((o, l) => l !== r);
    return i.length === 1 ? i[0] : { ...s, children: i, weights: a };
  });
}
function Wh(e, t, n) {
  return tt(e, t, () => ({ card: n }));
}
function Hh(e, t, n) {
  return tt(e, t, (r) => vn(r) ? { ...r, weights: n.slice() } : r);
}
function Uh(e, t) {
  return tt(e, t, (n) => ({ tabs: [{ name: "Page 1", child: n }, { name: "Page 2", child: { card: kr() } }], active: 0 }));
}
function Vh(e, t, n, r = { card: kr() }) {
  return tt(e, t, (s) => kt(s) ? { ...s, tabs: [...s.tabs, { name: n || `Page ${s.tabs.length + 1}`, child: r }], active: s.tabs.length } : s);
}
function Xh(e, t, n) {
  return tt(e, t, (r) => {
    if (!kt(r)) return r;
    const s = r.tabs.filter((i, a) => a !== n);
    return s.length === 1 ? s[0].child : { ...r, tabs: s, active: Math.max(0, Math.min(r.active || 0, s.length - 1)) };
  });
}
function Gh(e, t, n, r) {
  return tt(e, t, (s) => kt(s) ? { ...s, tabs: s.tabs.map((i, a) => a === n ? { ...i, name: r } : i) } : s);
}
function qh(e, t, n) {
  return tt(e, t, (r) => kt(r) ? { ...r, active: n } : r);
}
function xa(e, t = "root") {
  return Ci(e) ? e.card.type || e.card.contribution ? [] : [`${t}: leaf has no card.type`] : vn(e) ? e.children.flatMap((n, r) => xa(n, `${t}.${r}`)) : kt(e) ? e.tabs.flatMap((n, r) => xa(n.child, `${t}.${n.name || r}`)) : [`${t}: node is not a leaf {card}, split {dir,children}, or tabs {tabs}`];
}
function kh(e) {
  var n, r;
  const t = e.filter((s) => s.plugin === "expose");
  return ((n = t.find((s) => s.name === "expose")) == null ? void 0 : n.name) ?? ((r = t[0]) == null ? void 0 : r.name) ?? "expose";
}
function Yh(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Map(t.map((i) => {
    var a;
    return [i.name, (a = i.contributes) == null ? void 0 : a.cards];
  })), s = kh(e);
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
function Kh(e, t) {
  const n = /* @__PURE__ */ new Set();
  ts(e.layout, (s) => n.add(s.contribution));
  const r = Array.isArray(e.contributions) ? e.contributions : t.keys();
  return [...new Set(r)].filter((s) => t.has(s) && !n.has(s)).map((s) => t.get(s));
}
function Jh(e, { client: t, dashboard: n, pollStatsMs: r = 200 }) {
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
    const b = yl[h.type], y = s.createElement(b ? `xi-card-${h.type}` : "div");
    return b || (y.textContent = `unknown card: ${h.type}`, y.style.cssText = "color:#f88;padding:8px"), y.binding = h.bind || {}, y.config = h.config || {}, y.style.minWidth = "0", y.style.minHeight = "0", y.style.overflow = "hidden", b && o.push(y), y;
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
    const y = s.createElement("div");
    y.style.cssText = "display:flex;flex-direction:column;min-width:0;min-height:0;width:100%;height:100%";
    const _ = s.createElement("div");
    _.style.cssText = "display:flex;gap:2px;flex:0 0 auto;align-items:center;padding:2px 2px 0;overflow:auto";
    const k = s.createElement("div");
    k.style.cssText = "flex:1 1 0;min-width:0;min-height:0;position:relative";
    const C = [], E = [], $ = () => {
      C.forEach((T, S) => {
        const A = S === b;
        T.style.background = A ? "#1e1e1e" : "#121212", T.style.color = A ? "#ddd" : "#888";
      }), E.forEach((T, S) => {
        T.hidden = S !== b, T.style.display = S === b ? T.dataset.disp || "" : "none";
      });
    };
    return h.tabs.forEach((T, S) => {
      const A = s.createElement("div");
      A.style.cssText = "padding:4px 11px;cursor:pointer;border-radius:6px 6px 0 0;border:1px solid #333;border-bottom:none;font:12px system-ui,sans-serif", A.textContent = T.name || `Page ${S + 1}`, A.onclick = () => {
        b = S, $(), d();
      }, C.push(A), _.appendChild(A);
      const M = x(T.child);
      M.style.cssText += ";position:absolute;inset:0;min-width:0;min-height:0;border:1px solid #333;border-radius:0 6px 6px 6px;overflow:hidden", M.dataset.disp = M.style.display, E.push(M), k.appendChild(M);
    }), $(), y.append(_, k), y;
  }
  function x(h) {
    if (Ci(h)) return u(h.card);
    if (kt(h)) return f(h);
    if (!vn(h)) {
      const k = s.createElement("div");
      return k.textContent = "bad layout node", k.style.color = "#f88", k;
    }
    const b = h.dir === "col", y = s.createElement("div");
    y.style.cssText = `display:flex;flex-direction:${b ? "column" : "row"};min-width:0;min-height:0;width:100%;height:100%`;
    const _ = xh(h);
    return h.children.forEach((k, C) => {
      const E = x(k);
      E.style.flex = `${_[C]} 1 0`, E.style.minWidth = "0", E.style.minHeight = "0", y.appendChild(E);
    }), y;
  }
  function p() {
    o = [], e.replaceChildren(), e.style.cssText += ";display:flex;min-width:0;min-height:0";
    const h = n && n.layout;
    if (!h) return;
    const b = x(h);
    b.style.flex = "1 1 0", b.style.minWidth = "0", b.style.minHeight = "0", e.appendChild(b), d(), c();
  }
  const v = (h) => {
    var b;
    for (const y of o) (b = y.excludeRun) == null || b.call(y, h.detail);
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
const Zh = [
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
], Eh = {
  controls: qs,
  "live-view": eh,
  overlay: Zf
}, Th = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  PLUGINLET_UI: Eh
}, Symbol.toStringTag, { value: "Module" }));
export {
  lf as BUSY_CLOSE_CODE,
  yl as CARDS,
  va as COLORMAPS,
  _f as CONTROL_TAGS,
  Ei as PLET_HOST_VERSION,
  cl as RENDERERS,
  qo as STEPS_CHANNEL,
  Mh as SeatModel,
  Kd as StepModel,
  Bs as TOOLS,
  Zh as XI_COMPONENTS,
  $h as XiClient,
  Fh as addSibling,
  Vh as addTab,
  Kh as appendedCards,
  Yf as backendPletSource,
  jh as countLeaves,
  ff as createVsCodeApi,
  Go as decodeXEX1,
  ld as describeOverlay,
  ts as eachLeaf,
  kr as emptyCard,
  kh as exposeSink,
  _h as getNode,
  Bf as heatmapRGBA,
  bd as hitTestOverlay,
  Ff as imageRGBA,
  kf as inferDescriptor,
  Oh as installVsCodeShim,
  Ci as isLeaf,
  vn as isSplit,
  kt as isTabs,
  xr as langOf,
  Ph as listPletSource,
  Xi as makeTool,
  Jh as mountDashboard,
  Cf as mountInstancePanel,
  eh as mountLiveView,
  Zf as mountOverlayLayer,
  la as mountPanel,
  Lh as mountParamPanel,
  xf as mountPluginlets,
  qs as mountSchema,
  ll as normalize,
  cd as overlayDrawOps,
  jo as overlayFromFrame,
  Uf as overlayOps,
  Ef as paramsToControls,
  Vd as parseStepTrace,
  qf as pickRenderer,
  Wf as profilePoints,
  Yh as projectCards,
  ul as readAsset,
  ol as readScalars,
  Ah as registerDrawHook,
  Dh as registerTeachPanelDemo,
  Nh as registerTool,
  mf as registerWidget,
  Bh as removePane,
  Xh as removeTab,
  Gh as renameTab,
  Rh as renderDescriptor,
  qh as setActive,
  Wh as setCard,
  Hh as setWeights,
  zh as splitLeaf,
  Vf as tableRows,
  Gd as traceFromFrame,
  Ih as unregisterWidget,
  xa as validate,
  xh as weightsOf,
  Uh as wrapInTabs,
  Ze as xiT
};
