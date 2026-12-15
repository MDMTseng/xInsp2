var pl = Object.defineProperty;
var Ei = (e) => {
  throw TypeError(e);
};
var ml = (e, t, n) => t in e ? pl(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var Q = (e, t, n) => ml(e, typeof t != "symbol" ? t + "" : t, n), os = (e, t, n) => t.has(e) || Ei("Cannot " + n);
var v = (e, t, n) => (os(e, t, "read from private field"), n ? n.call(e) : t.get(e)), R = (e, t, n) => t.has(e) ? Ei("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), O = (e, t, n, r) => (os(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n), P = (e, t, n) => (os(e, t, "access private method"), n);
var Ti = (e, t, n, r) => ({
  set _(s) {
    O(e, t, s, n);
  },
  get _() {
    return v(e, t, r);
  }
});
var ma;
typeof window < "u" && ((ma = window.__svelte ?? (window.__svelte = {})).v ?? (ma.v = /* @__PURE__ */ new Set())).add("5");
const vl = 1, gl = 2, ba = 4, bl = 8, yl = 16, xl = 1, wl = 4, _l = 8, kl = 16, El = 1, Tl = 2, ya = "[", Xs = "[!", Ci = "[?", Gs = "]", On = {}, he = Symbol("uninitialized"), Cl = "http://www.w3.org/1999/xhtml", xa = !1;
var qs = Array.isArray, Sl = Array.prototype.indexOf, zr = Array.prototype.includes, es = Array.from, jr = Object.keys, Fr = Object.defineProperty, on = Object.getOwnPropertyDescriptor, Nl = Object.getOwnPropertyDescriptors, Al = Object.prototype, $l = Array.prototype, wa = Object.getPrototypeOf, Si = Object.isExtensible;
const Ml = () => {
};
function Ol(e) {
  for (var t = 0; t < e.length; t++)
    e[t]();
}
function _a() {
  var e, t, n = new Promise((r, s) => {
    e = r, t = s;
  });
  return { promise: n, resolve: e, reject: t };
}
const we = 2, In = 4, ts = 8, ka = 1 << 24, ot = 16, ut = 32, It = 64, gs = 128, Qe = 512, pe = 1024, ve = 2048, bt = 4096, Ae = 8192, Ue = 16384, pn = 32768, bs = 1 << 25, Ln = 65536, Br = 1 << 17, Il = 1 << 18, mn = 1 << 19, Ll = 1 << 20, mt = 1 << 25, fn = 65536, Wr = 1 << 21, _n = 1 << 22, Vt = 1 << 23, ln = Symbol("$state"), Ea = Symbol("legacy props"), Rl = Symbol(""), Tr = Symbol("attributes"), ys = Symbol("class"), xs = Symbol("style"), Vn = Symbol("text"), Ta = Symbol("form reset"), ns = new class extends Error {
  constructor() {
    super(...arguments);
    Q(this, "name", "StaleReactionError");
    Q(this, "message", "The reaction that called `getAbortSignal()` was re-run or destroyed");
  }
}();
var va;
const Ca = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!((va = globalThis.document) != null && va.contentType) && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
), Ys = 3, hr = 8;
function Pl() {
  throw new Error("https://svelte.dev/e/async_derived_orphan");
}
function Dl(e, t, n) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function zl(e) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function jl() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function Fl(e) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function Bl() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function Wl() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function Hl(e) {
  throw new Error("https://svelte.dev/e/props_invalid_value");
}
function Ul() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function Vl() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function Xl() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function Gl() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
function ql() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function rs(e) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function Yl() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function Kl() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let q = !1;
function lt(e) {
  q = e;
}
let se;
function Ve(e) {
  if (e === null)
    throw rs(), On;
  return se = e;
}
function pr() {
  return Ve(/* @__PURE__ */ Pt(se));
}
function F(e) {
  if (q) {
    if (/* @__PURE__ */ Pt(se) !== null)
      throw rs(), On;
    se = e;
  }
}
function Jl(e = 1) {
  if (q) {
    for (var t = e, n = se; t--; )
      n = /** @type {TemplateNode} */
      /* @__PURE__ */ Pt(n);
    se = n;
  }
}
function Hr(e = !0) {
  for (var t = 0, n = se; ; ) {
    if (n.nodeType === hr) {
      var r = (
        /** @type {Comment} */
        n.data
      );
      if (r === Gs) {
        if (t === 0) return n;
        t -= 1;
      } else (r === ya || r === Xs || // "[1", "[2", etc. for if blocks
      r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
    }
    var s = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ Pt(n)
    );
    e && n.remove(), n = s;
  }
}
function Sa(e) {
  if (!e || e.nodeType !== hr)
    throw rs(), On;
  return (
    /** @type {Comment} */
    e.data
  );
}
function Na(e) {
  return e === this.v;
}
function Zl(e, t) {
  return e != e ? t == t : e !== t || e !== null && typeof e == "object" || typeof e == "function";
}
function Aa(e) {
  return !Zl(e, this.v);
}
let Ql = !1, $e = null;
function Rn(e) {
  $e = e;
}
function ge(e, t = !1, n) {
  $e = {
    p: $e,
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
function be(e) {
  var t = (
    /** @type {ComponentContext} */
    $e
  ), n = t.e;
  if (n !== null) {
    t.e = null;
    for (var r of n)
      no(r);
  }
  return e !== void 0 && (t.x = e), t.i = !0, $e = t.p, e ?? /** @type {T} */
  {};
}
function $a() {
  return !0;
}
let qt = [];
function Ma() {
  var e = qt;
  qt = [], Ol(e);
}
function Ot(e) {
  if (qt.length === 0 && !Zn) {
    var t = qt;
    queueMicrotask(() => {
      t === qt && Ma();
    });
  }
  qt.push(e);
}
function ec() {
  for (; qt.length > 0; )
    Ma();
}
function Oa(e) {
  var t = U;
  if (t === null)
    return V.f |= Vt, e;
  if ((t.f & pn) === 0 && (t.f & In) === 0)
    throw e;
  Ut(e, t);
}
function Ut(e, t) {
  if (!(t !== null && (t.f & Ue) !== 0)) {
    for (; t !== null; ) {
      if ((t.f & gs) !== 0) {
        if ((t.f & pn) === 0)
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
const tc = -7169;
function le(e, t) {
  e.f = e.f & tc | t;
}
function Ks(e) {
  (e.f & Qe) !== 0 || e.deps === null ? le(e, pe) : le(e, bt);
}
function Ia(e) {
  if (e !== null)
    for (const t of e)
      (t.f & we) === 0 || (t.f & fn) === 0 || (t.f ^= fn, Ia(
        /** @type {Derived} */
        t.deps
      ));
}
function La(e, t, n) {
  (e.f & ve) !== 0 ? t.add(e) : (e.f & bt) !== 0 && n.add(e), Ia(e.deps), le(e, pe);
}
let wr = !1;
function nc(e) {
  var t = wr;
  try {
    return wr = !1, [e(), wr];
  } finally {
    wr = t;
  }
}
function rc(e) {
  let t = 0, n = hn(0), r;
  return () => {
    ni() && (D(n), si(() => (t === 0 && (r = li(() => e(() => Qn(n)))), t += 1, () => {
      Ot(() => {
        t -= 1, t === 0 && (r == null || r(), r = void 0, Qn(n));
      });
    })));
  };
}
var sc = Ln | mn;
function ic(e, t, n, r) {
  new ac(e, t, n, r);
}
var Fe, ir, qe, Zt, Le, Ye, Ce, Be, Et, Qt, zt, kn, ar, or, Tt, Jr, ie, Ra, Pa, Da, ws, Cr, Sr, _s, ks;
class ac {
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
    R(this, ir, q ? se : null);
    /** @type {BoundaryProps} */
    R(this, qe);
    /** @type {((anchor: Node) => void)} */
    R(this, Zt);
    /** @type {Effect} */
    R(this, Le);
    /** @type {Effect | null} */
    R(this, Ye, null);
    /** @type {Effect | null} */
    R(this, Ce, null);
    /** @type {Effect | null} */
    R(this, Be, null);
    /** @type {DocumentFragment | null} */
    R(this, Et, null);
    R(this, Qt, 0);
    R(this, zt, 0);
    R(this, kn, !1);
    /** @type {Set<Effect>} */
    R(this, ar, /* @__PURE__ */ new Set());
    /** @type {Set<Effect>} */
    R(this, or, /* @__PURE__ */ new Set());
    /**
     * A source containing the number of pending async deriveds/expressions.
     * Only created if `$effect.pending()` is used inside the boundary,
     * otherwise updating the source results in needless `Batch.ensure()`
     * calls followed by no-op flushes
     * @type {Source<number> | null}
     */
    R(this, Tt, null);
    R(this, Jr, rc(() => (O(this, Tt, hn(v(this, Qt))), () => {
      O(this, Tt, null);
    })));
    var i;
    O(this, Fe, t), O(this, qe, n), O(this, Zt, (a) => {
      var o = (
        /** @type {Effect} */
        U
      );
      o.b = this, o.f |= gs, r(a);
    }), this.parent = /** @type {Effect} */
    U.b, this.transform_error = s ?? ((i = this.parent) == null ? void 0 : i.transform_error) ?? ((a) => a), O(this, Le, ii(() => {
      if (q) {
        const a = (
          /** @type {Comment} */
          v(this, ir)
        );
        pr();
        const o = a.data === Xs;
        if (a.data.startsWith(Ci)) {
          const c = JSON.parse(a.data.slice(Ci.length));
          P(this, ie, Pa).call(this, c);
        } else o ? P(this, ie, Da).call(this) : P(this, ie, Ra).call(this);
      } else
        P(this, ie, ws).call(this);
    }, sc)), q && O(this, Fe, se);
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(t) {
    La(t, v(this, ar), v(this, or));
  }
  /**
   * Returns `false` if the effect exists inside a boundary whose pending snippet is shown
   * @returns {boolean}
   */
  is_rendered() {
    return !this.is_pending && (!this.parent || this.parent.is_rendered());
  }
  has_pending_snippet() {
    return !!v(this, qe).pending;
  }
  /**
   * Update the source that powers `$effect.pending()` inside this boundary,
   * and controls when the current `pending` snippet (if any) is removed.
   * Do not call from inside the class
   * @param {1 | -1} d
   * @param {Batch} batch
   */
  update_pending_count(t, n) {
    P(this, ie, _s).call(this, t, n), O(this, Qt, v(this, Qt) + t), !(!v(this, Tt) || v(this, kn)) && (O(this, kn, !0), Ot(() => {
      O(this, kn, !1), v(this, Tt) && Pn(v(this, Tt), v(this, Qt));
    }));
  }
  get_effect_pending() {
    return v(this, Jr).call(this), D(
      /** @type {Source<number>} */
      v(this, Tt)
    );
  }
  /** @param {unknown} error */
  error(t) {
    if (!v(this, qe).onerror && !v(this, qe).failed)
      throw t;
    B != null && B.is_fork ? (v(this, Ye) && B.skip_effect(v(this, Ye)), v(this, Ce) && B.skip_effect(v(this, Ce)), v(this, Be) && B.skip_effect(v(this, Be)), B.oncommit(() => {
      P(this, ie, ks).call(this, t);
    })) : P(this, ie, ks).call(this, t);
  }
}
Fe = new WeakMap(), ir = new WeakMap(), qe = new WeakMap(), Zt = new WeakMap(), Le = new WeakMap(), Ye = new WeakMap(), Ce = new WeakMap(), Be = new WeakMap(), Et = new WeakMap(), Qt = new WeakMap(), zt = new WeakMap(), kn = new WeakMap(), ar = new WeakMap(), or = new WeakMap(), Tt = new WeakMap(), Jr = new WeakMap(), ie = new WeakSet(), Ra = function() {
  try {
    O(this, Ye, Je(() => v(this, Zt).call(this, v(this, Fe))));
  } catch (t) {
    this.error(t);
  }
}, /**
 * @param {unknown} error The deserialized error from the server's hydration comment
 */
Pa = function(t) {
  const n = v(this, qe).failed;
  n && O(this, Be, Je(() => {
    n(
      v(this, Fe),
      () => t,
      () => () => {
      }
    );
  }));
}, Da = function() {
  const t = v(this, qe).pending;
  t && (this.is_pending = !0, O(this, Ce, Je(() => t(v(this, Fe)))), Ot(() => {
    var n = O(this, Et, document.createDocumentFragment()), r = vt();
    n.append(r), O(this, Ye, P(this, ie, Sr).call(this, () => Je(() => v(this, Zt).call(this, r)))), v(this, zt) === 0 && (v(this, Fe).before(n), O(this, Et, null), un(
      /** @type {Effect} */
      v(this, Ce),
      () => {
        O(this, Ce, null);
      }
    ), P(this, ie, Cr).call(
      this,
      /** @type {Batch} */
      B
    ));
  }));
}, ws = function() {
  try {
    if (this.is_pending = this.has_pending_snippet(), O(this, zt, 0), O(this, Qt, 0), O(this, Ye, Je(() => {
      v(this, Zt).call(this, v(this, Fe));
    })), v(this, zt) > 0) {
      var t = O(this, Et, document.createDocumentFragment());
      oi(v(this, Ye), t);
      const n = (
        /** @type {(anchor: Node) => void} */
        v(this, qe).pending
      );
      O(this, Ce, Je(() => n(v(this, Fe))));
    } else
      P(this, ie, Cr).call(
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
Cr = function(t) {
  this.is_pending = !1, t.transfer_effects(v(this, ar), v(this, or));
}, /**
 * @template T
 * @param {() => T} fn
 */
Sr = function(t) {
  var n = U, r = V, s = $e;
  et(v(this, Le)), ze(v(this, Le)), Rn(v(this, Le).ctx);
  try {
    return Xt.ensure(), t();
  } catch (i) {
    return Oa(i), null;
  } finally {
    et(n), ze(r), Rn(s);
  }
}, /**
 * Updates the pending count associated with the currently visible pending snippet,
 * if any, such that we can replace the snippet with content once work is done
 * @param {1 | -1} d
 * @param {Batch} batch
 */
_s = function(t, n) {
  var r;
  if (!this.has_pending_snippet()) {
    this.parent && P(r = this.parent, ie, _s).call(r, t, n);
    return;
  }
  O(this, zt, v(this, zt) + t), v(this, zt) === 0 && (P(this, ie, Cr).call(this, n), v(this, Ce) && un(v(this, Ce), () => {
    O(this, Ce, null);
  }), v(this, Et) && (v(this, Fe).before(v(this, Et)), O(this, Et, null)));
}, /**
 * @param {unknown} error
 */
ks = function(t) {
  v(this, Ye) && (Me(v(this, Ye)), O(this, Ye, null)), v(this, Ce) && (Me(v(this, Ce)), O(this, Ce, null)), v(this, Be) && (Me(v(this, Be)), O(this, Be, null)), q && (Ve(
    /** @type {TemplateNode} */
    v(this, ir)
  ), Jl(), Ve(Hr()));
  var n = v(this, qe).onerror;
  let r = v(this, qe).failed;
  var s = !1, i = !1;
  const a = () => {
    if (s) {
      Kl();
      return;
    }
    s = !0, i && Gl(), v(this, Be) !== null && un(v(this, Be), () => {
      O(this, Be, null);
    }), P(this, ie, Sr).call(this, () => {
      P(this, ie, ws).call(this);
    });
  }, o = (l) => {
    try {
      i = !0, n == null || n(l, a), i = !1;
    } catch (c) {
      Ut(c, v(this, Le) && v(this, Le).parent);
    }
    r && O(this, Be, P(this, ie, Sr).call(this, () => {
      try {
        return Je(() => {
          var c = (
            /** @type {Effect} */
            U
          );
          c.b = this, c.f |= gs, r(
            v(this, Fe),
            () => l,
            () => a
          );
        });
      } catch (c) {
        return Ut(
          c,
          /** @type {Effect} */
          v(this, Le).parent
        ), null;
      }
    }));
  };
  Ot(() => {
    var l;
    try {
      l = this.transform_error(t);
    } catch (c) {
      Ut(c, v(this, Le) && v(this, Le).parent);
      return;
    }
    l !== null && typeof l == "object" && typeof /** @type {any} */
    l.then == "function" ? l.then(
      o,
      /** @param {unknown} e */
      (c) => Ut(c, v(this, Le) && v(this, Le).parent)
    ) : o(l);
  });
};
function oc(e, t, n, r) {
  const s = tr;
  var i = e.filter((y) => !y.settled), a = t.map(s);
  if (n.length === 0 && i.length === 0) {
    r(a);
    return;
  }
  var o = (
    /** @type {Effect} */
    U
  ), l = lc(), c = i.length === 1 ? i[0].promise : i.length > 1 ? Promise.all(i.map((y) => y.promise)) : null;
  function u(y) {
    if ((o.f & Ue) === 0) {
      l();
      try {
        r([...a, ...y]);
      } catch (p) {
        Ut(p, o);
      }
      Ur();
    }
  }
  var d = za();
  if (n.length === 0) {
    c.then(() => u([])).finally(d);
    return;
  }
  function f() {
    Promise.all(n.map((y) => /* @__PURE__ */ cc(y))).then(u).catch((y) => Ut(y, o)).finally(d);
  }
  c ? c.then(() => {
    l(), f(), Ur();
  }) : f();
}
function lc() {
  var e = (
    /** @type {Effect} */
    U
  ), t = V, n = $e, r = (
    /** @type {Batch} */
    B
  );
  return function(i = !0) {
    et(e), ze(t), Rn(n), i && (e.f & Ue) === 0 && (r == null || r.activate(), r == null || r.apply());
  };
}
function Ur(e = !0) {
  et(null), ze(null), Rn(null), e && (B == null || B.deactivate());
}
function za() {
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
function tr(e) {
  var t = we | ve;
  return U !== null && (U.f |= mn), {
    ctx: $e,
    deps: null,
    effects: null,
    equals: Na,
    f: t,
    fn: e,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      he
    ),
    wv: 0,
    parent: U,
    ac: null
  };
}
const Xn = Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function cc(e, t, n) {
  let r = (
    /** @type {Effect | null} */
    U
  );
  r === null && Pl();
  var s = (
    /** @type {Promise<V>} */
    /** @type {unknown} */
    void 0
  ), i = hn(
    /** @type {V} */
    he
  ), a = !V, o = /* @__PURE__ */ new Set();
  return _c(() => {
    var y, p;
    var l = (
      /** @type {Effect} */
      U
    ), c = _a();
    s = c.promise;
    try {
      Promise.resolve(e()).then(c.resolve, (b) => {
        b !== ns && c.reject(b);
      }).finally(Ur);
    } catch (b) {
      c.reject(b), Ur();
    }
    var u = (
      /** @type {Batch} */
      B
    );
    if (a) {
      if ((l.f & pn) !== 0)
        var d = za();
      if (
        // boundary can be null if the async derived is inside an $effect.root not connected to the component render tree
        (y = r.b) != null && y.is_rendered()
      )
        (p = u.async_deriveds.get(l)) == null || p.reject(Xn);
      else
        for (const b of o.values())
          b.reject(Xn);
      o.add(c), u.async_deriveds.set(l, c);
    }
    const f = (b, m = void 0) => {
      d == null || d(), o.delete(c), m !== Xn && (u.activate(), m ? (i.f |= Vt, Pn(i, m)) : ((i.f & Vt) !== 0 && (i.f ^= Vt), Pn(i, b)), u.deactivate());
    };
    c.promise.then(f, (b) => f(null, b || "unknown"));
  }), ri(() => {
    for (const l of o)
      l.reject(Xn);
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
  const t = /* @__PURE__ */ tr(e);
  return lo(t), t;
}
// @__NO_SIDE_EFFECTS__
function ja(e) {
  const t = /* @__PURE__ */ tr(e);
  return t.equals = Aa, t;
}
function uc(e) {
  var t = e.effects;
  if (t !== null) {
    e.effects = null;
    for (var n = 0; n < t.length; n += 1)
      Me(
        /** @type {Effect} */
        t[n]
      );
  }
}
function Js(e) {
  var t, n = U, r = e.parent;
  if (!Lt && r !== null && e.v !== he && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (r.f & (Ue | Ae)) !== 0)
    return ql(), e.v;
  et(r);
  try {
    e.f &= ~fn, uc(e), t = ho(e);
  } finally {
    et(n);
  }
  return t;
}
function Fa(e) {
  var t = Js(e);
  if (!e.equals(t) && (e.wv = uo(), (!(B != null && B.is_fork) || e.deps === null) && (B !== null ? (B.capture(e, t, !0), Jn == null || Jn.capture(e, t, !0)) : e.v = t, e.deps === null))) {
    le(e, pe);
    return;
  }
  Lt || (xe !== null ? (ni() || B != null && B.is_fork) && xe.set(e, t) : Ks(e));
}
function dc(e) {
  var t, n;
  if (e.effects !== null)
    for (const r of e.effects)
      (r.teardown || r.ac) && ((t = r.teardown) == null || t.call(r), (n = r.ac) == null || n.abort(ns), r.fn !== null && (r.teardown = Ml), r.ac = null, nr(r, 0), ai(r));
}
function Ba(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      t.teardown && t.fn !== null && zn(t);
}
let ls = null, bn = null, B = null, Jn = null, xe = null, Es = null, Zn = !1, cs = !1, wn = null, Nr = null;
var Ni = 0;
let fc = 1;
var En, jt, en, Tn, Cn, Sn, Ct, Nn, Re, lr, St, it, ht, An, tn, te, Ts, Gn, Cs, Wa, Ha, xn, hc, qn;
const Zr = class Zr {
  constructor() {
    R(this, te);
    Q(this, "id", fc++);
    /** True as soon as `#process` was called */
    R(this, En, !1);
    Q(this, "linked", !0);
    /** @type {Batch | null} */
    R(this, jt, null);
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
    R(this, Tn, /* @__PURE__ */ new Set());
    /**
     * If a fork is discarded, we need to destroy any effects that are no longer needed
     * @type {Set<(batch: Batch) => void>}
     */
    R(this, Cn, /* @__PURE__ */ new Set());
    /**
     * The number of async effects that are currently in flight
     */
    R(this, Sn, 0);
    /**
     * Async effects that are currently in flight, _not_ inside a pending boundary
     * @type {Map<Effect, number>}
     */
    R(this, Ct, /* @__PURE__ */ new Map());
    /**
     * A deferred that resolves when the batch is committed, used with `settled()`
     * TODO replace with Promise.withResolvers once supported widely enough
     * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
     */
    R(this, Nn, null);
    /**
     * The root effects that need to be flushed
     * @type {Effect[]}
     */
    R(this, Re, []);
    /**
     * Effects created while this batch was active.
     * @type {Effect[]}
     */
    R(this, lr, []);
    /**
     * Deferred effects (which run after async work has completed) that are DIRTY
     * @type {Set<Effect>}
     */
    R(this, St, /* @__PURE__ */ new Set());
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
    R(this, An, /* @__PURE__ */ new Set());
    Q(this, "is_fork", !1);
    R(this, tn, !1);
    bn === null ? ls = bn = this : (O(bn, en, this), O(this, jt, bn)), bn = this;
  }
  /**
   * Add an effect to the #skipped_branches map and reset its children
   * @param {Effect} effect
   */
  skip_effect(t) {
    v(this, ht).has(t) || v(this, ht).set(t, { d: [], m: [] }), v(this, An).delete(t);
  }
  /**
   * Remove an effect from the #skipped_branches map and reschedule
   * any tracked dirty/maybe_dirty child effects
   * @param {Effect} effect
   * @param {(e: Effect) => void} callback
   */
  unskip_effect(t, n = (r) => this.schedule(r)) {
    var r = v(this, ht).get(t);
    if (r) {
      v(this, ht).delete(t);
      for (var s of r.d)
        le(s, ve), n(s);
      for (s of r.m)
        le(s, bt), n(s);
    }
    v(this, An).add(t);
  }
  /**
   * Associate a change to a given source with the current
   * batch, noting its previous and current values
   * @param {Value} source
   * @param {any} value
   * @param {boolean} [is_derived]
   */
  capture(t, n, r = !1) {
    t.v !== he && !this.previous.has(t) && this.previous.set(t, t.v), (t.f & Vt) === 0 && (this.current.set(t, [n, r]), xe == null || xe.set(t, n)), this.is_fork || (t.v = n);
  }
  activate() {
    B = this;
  }
  deactivate() {
    B = null, xe = null;
  }
  flush() {
    try {
      cs = !0, B = this, P(this, te, Gn).call(this);
    } finally {
      Ni = 0, Es = null, wn = null, Nr = null, cs = !1, B = null, xe = null, cn.clear();
    }
  }
  discard() {
    var t;
    for (const n of v(this, Cn)) n(this);
    v(this, Cn).clear();
    for (const n of this.async_deriveds.values())
      n.reject(Xn);
    P(this, te, qn).call(this), (t = v(this, Nn)) == null || t.resolve();
  }
  /**
   * @param {Effect} effect
   */
  register_created_effect(t) {
    v(this, lr).push(t);
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  increment(t, n) {
    if (O(this, Sn, v(this, Sn) + 1), t) {
      let r = v(this, Ct).get(n) ?? 0;
      v(this, Ct).set(n, r + 1);
    }
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  decrement(t, n) {
    if (O(this, Sn, v(this, Sn) - 1), t) {
      let r = v(this, Ct).get(n) ?? 0;
      r === 1 ? v(this, Ct).delete(n) : v(this, Ct).set(n, r - 1);
    }
    v(this, tn) || (O(this, tn, !0), Ot(() => {
      O(this, tn, !1), this.linked && this.flush();
    }));
  }
  /**
   * @param {Set<Effect>} dirty_effects
   * @param {Set<Effect>} maybe_dirty_effects
   */
  transfer_effects(t, n) {
    for (const r of t)
      v(this, St).add(r);
    for (const r of n)
      v(this, it).add(r);
    t.clear(), n.clear();
  }
  /** @param {(batch: Batch) => void} fn */
  oncommit(t) {
    v(this, Tn).add(t);
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(t) {
    v(this, Cn).add(t);
  }
  settled() {
    return (v(this, Nn) ?? O(this, Nn, _a())).promise;
  }
  static ensure() {
    if (B === null) {
      const t = B = new Zr();
      !cs && !Zn && Ot(() => {
        v(t, En) || t.flush();
      });
    }
    return B;
  }
  apply() {
    {
      xe = null;
      return;
    }
  }
  /**
   *
   * @param {Effect} effect
   */
  schedule(t) {
    var s;
    if (Es = t, (s = t.b) != null && s.is_pending && (t.f & (In | ts | ka)) !== 0 && (t.f & pn) === 0) {
      t.b.defer_effect(t);
      return;
    }
    for (var n = t; n.parent !== null; ) {
      n = n.parent;
      var r = n.f;
      if (wn !== null && n === U && (V === null || (V.f & we) === 0))
        return;
      if ((r & (It | ut)) !== 0) {
        if ((r & pe) === 0)
          return;
        n.f ^= pe;
      }
    }
    v(this, Re).push(n);
  }
};
En = new WeakMap(), jt = new WeakMap(), en = new WeakMap(), Tn = new WeakMap(), Cn = new WeakMap(), Sn = new WeakMap(), Ct = new WeakMap(), Nn = new WeakMap(), Re = new WeakMap(), lr = new WeakMap(), St = new WeakMap(), it = new WeakMap(), ht = new WeakMap(), An = new WeakMap(), tn = new WeakMap(), te = new WeakSet(), Ts = function() {
  if (this.is_fork) return !0;
  for (const r of v(this, Ct).keys()) {
    for (var t = r, n = !1; t.parent !== null; ) {
      if (v(this, ht).has(t)) {
        n = !0;
        break;
      }
      t = t.parent;
    }
    if (!n)
      return !0;
  }
  return !1;
}, Gn = function() {
  var l, c, u, d;
  O(this, En, !0), Ni++ > 1e3 && (P(this, te, qn).call(this), pc());
  for (const f of v(this, St))
    v(this, it).delete(f), le(f, ve), this.schedule(f);
  for (const f of v(this, it))
    le(f, bt), this.schedule(f);
  const t = v(this, Re);
  O(this, Re, []), this.apply();
  var n = wn = [], r = [], s = Nr = [];
  for (const f of t)
    try {
      P(this, te, Cs).call(this, f, n, r);
    } catch (y) {
      throw Xa(f), P(this, te, Ts).call(this) || this.discard(), y;
    }
  if (B = null, s.length > 0) {
    var i = Zr.ensure();
    for (const f of s)
      i.schedule(f);
  }
  if (wn = null, Nr = null, P(this, te, Ts).call(this)) {
    P(this, te, xn).call(this, r), P(this, te, xn).call(this, n);
    for (const [f, y] of v(this, ht))
      Va(f, y);
    s.length > 0 && /** @type {unknown} */
    P(l = B, te, Gn).call(l);
    return;
  }
  const a = P(this, te, Wa).call(this);
  if (a) {
    P(this, te, xn).call(this, r), P(this, te, xn).call(this, n), P(c = a, te, Ha).call(c, this);
    return;
  }
  v(this, St).clear(), v(this, it).clear();
  for (const f of v(this, Tn)) f(this);
  v(this, Tn).clear(), Jn = this, Ai(r), Ai(n), Jn = null, (u = v(this, Nn)) == null || u.resolve();
  var o = (
    /** @type {Batch | null} */
    /** @type {unknown} */
    B
  );
  if (v(this, Sn) === 0 && (v(this, Re).length === 0 || o !== null) && P(this, te, qn).call(this), v(this, Re).length > 0)
    if (o !== null) {
      const f = o;
      v(f, Re).push(...v(this, Re).filter((y) => !v(f, Re).includes(y)));
    } else
      o = this;
  o !== null && P(d = o, te, Gn).call(d);
}, /**
 * Traverse the effect tree, executing effects or stashing
 * them for later execution as appropriate
 * @param {Effect} root
 * @param {Effect[]} effects
 * @param {Effect[]} render_effects
 */
Cs = function(t, n, r) {
  t.f ^= pe;
  for (var s = t.first; s !== null; ) {
    var i = s.f, a = (i & (ut | It)) !== 0, o = a && (i & pe) !== 0, l = o || (i & Ae) !== 0 || v(this, ht).has(s);
    if (!l && s.fn !== null) {
      a ? s.f ^= pe : (i & In) !== 0 ? n.push(s) : mr(s) && ((i & ot) !== 0 && v(this, it).add(s), zn(s));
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
}, Wa = function() {
  for (var t = v(this, jt); t !== null; ) {
    if (!t.is_fork) {
      for (const [n, [, r]] of this.current)
        if (t.current.has(n) && !r)
          return t;
    }
    t = v(t, jt);
  }
  return null;
}, /**
 * @param {Batch} batch
 */
Ha = function(t) {
  var r;
  for (const [s, i] of t.current)
    !this.previous.has(s) && t.previous.has(s) && this.previous.set(s, t.previous.get(s)), this.current.set(s, i);
  for (const [s, i] of t.async_deriveds) {
    const a = this.async_deriveds.get(s);
    a && i.promise.then(a.resolve).catch(a.reject);
  }
  t.async_deriveds.clear(), this.transfer_effects(v(t, St), v(t, it));
  const n = (s) => {
    var i = s.reactions;
    if (i !== null)
      for (const l of i) {
        var a = l.f;
        if ((a & we) !== 0)
          n(
            /** @type {Derived} */
            l
          );
        else {
          var o = (
            /** @type {Effect} */
            l
          );
          a & (_n | ot) && !this.async_deriveds.has(o) && (v(this, it).delete(o), le(o, ve), this.schedule(o));
        }
      }
  };
  for (const s of this.current.keys())
    n(s);
  this.oncommit(() => t.discard()), P(r = t, te, qn).call(r), B = this, P(this, te, Gn).call(this);
}, /**
 * @param {Effect[]} effects
 */
xn = function(t) {
  for (var n = 0; n < t.length; n += 1)
    La(t[n], v(this, St), v(this, it));
}, hc = function() {
  var d;
  for (let f = ls; f !== null; f = v(f, en)) {
    var t = f.id < this.id, n = [];
    for (const [y, [p, b]] of this.current) {
      if (f.current.has(y)) {
        var r = (
          /** @type {[any, boolean]} */
          f.current.get(y)[0]
        );
        if (t && p !== r)
          f.current.set(y, [p, b]);
        else
          continue;
      }
      n.push(y);
    }
    if (t)
      for (const [y, p] of this.async_deriveds) {
        const b = f.async_deriveds.get(y);
        b && p.promise.then(b.resolve).catch(b.reject);
      }
    var s = [...f.current.keys()].filter(
      (y) => !/** @type {[any, boolean]} */
      f.current.get(y)[1]
    );
    if (!(!v(f, En) || s.length === 0)) {
      var i = s.filter((y) => !this.current.has(y));
      if (i.length === 0)
        t && f.discard();
      else if (n.length > 0) {
        if (t)
          for (const y of v(this, An))
            f.unskip_effect(y, (p) => {
              var b;
              (p.f & (ot | _n)) !== 0 ? f.schedule(p) : P(b = f, te, xn).call(b, [p]);
            });
        f.activate();
        var a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map();
        for (var l of n)
          Ua(l, i, a, o);
        o = /* @__PURE__ */ new Map();
        var c = [...f.current].filter(([y, p]) => {
          const b = this.current.get(y);
          return b ? b[0] !== p[0] || b[1] !== p[1] : !0;
        }).map(([y]) => y);
        if (c.length > 0)
          for (const y of v(this, lr))
            (y.f & (Ue | Ae | Br)) === 0 && Zs(y, c, o) && ((y.f & (_n | ot)) !== 0 ? (le(y, ve), f.schedule(y)) : v(f, St).add(y));
        if (v(f, Re).length > 0 && !v(f, tn)) {
          f.apply();
          for (var u of v(f, Re))
            P(d = f, te, Cs).call(d, u, [], []);
          O(f, Re, []);
        }
        f.deactivate();
      }
    }
  }
}, qn = function() {
  if (this.linked) {
    var t = v(this, jt), n = v(this, en);
    t === null ? ls = n : O(t, en, n), n === null ? bn = t : O(n, jt, t), this.linked = !1;
  }
};
let Xt = Zr;
function I(e) {
  var t = Zn;
  Zn = !0;
  try {
    for (var n; ; ) {
      if (ec(), B === null)
        return (
          /** @type {T} */
          n
        );
      B.flush();
    }
  } finally {
    Zn = t;
  }
}
function pc() {
  try {
    Bl();
  } catch (e) {
    Ut(e, Es);
  }
}
let rt = null;
function Ai(e) {
  var t = e.length;
  if (t !== 0) {
    for (var n = 0; n < t; ) {
      var r = e[n++];
      if ((r.f & (Ue | Ae)) === 0 && mr(r) && (rt = /* @__PURE__ */ new Set(), zn(r), r.deps === null && r.first === null && r.nodes === null && r.teardown === null && r.ac === null && io(r), (rt == null ? void 0 : rt.size) > 0)) {
        cn.clear();
        for (const s of rt) {
          if ((s.f & (Ue | Ae)) !== 0) continue;
          const i = [s];
          let a = s.parent;
          for (; a !== null; )
            rt.has(a) && (rt.delete(a), i.push(a)), a = a.parent;
          for (let o = i.length - 1; o >= 0; o--) {
            const l = i[o];
            (l.f & (Ue | Ae)) === 0 && zn(l);
          }
        }
        rt.clear();
      }
    }
    rt = null;
  }
}
function Ua(e, t, n, r) {
  if (!n.has(e) && (n.add(e), e.reactions !== null))
    for (const s of e.reactions) {
      const i = s.f;
      (i & we) !== 0 ? Ua(
        /** @type {Derived} */
        s,
        t,
        n,
        r
      ) : (i & (_n | ot)) !== 0 && (i & ve) === 0 && Zs(s, t, r) && (le(s, ve), Qs(
        /** @type {Effect} */
        s
      ));
    }
}
function Zs(e, t, n) {
  const r = n.get(e);
  if (r !== void 0) return r;
  if (e.deps !== null)
    for (const s of e.deps) {
      if (zr.call(t, s))
        return !0;
      if ((s.f & we) !== 0 && Zs(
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
function Qs(e) {
  B.schedule(e);
}
function Va(e, t) {
  if (!((e.f & ut) !== 0 && (e.f & pe) !== 0)) {
    (e.f & ve) !== 0 ? t.d.push(e) : (e.f & bt) !== 0 && t.m.push(e), le(e, pe);
    for (var n = e.first; n !== null; )
      Va(n, t), n = n.next;
  }
}
function Xa(e) {
  le(e, pe);
  for (var t = e.first; t !== null; )
    Xa(t), t = t.next;
}
let Vr = /* @__PURE__ */ new Set();
const cn = /* @__PURE__ */ new Map();
let Ga = !1;
function hn(e, t) {
  var n = {
    f: 0,
    // TODO ideally we could skip this altogether, but it causes type errors
    v: e,
    reactions: null,
    equals: Na,
    rv: 0,
    wv: 0
  };
  return n;
}
// @__NO_SIDE_EFFECTS__
function st(e, t) {
  const n = hn(e);
  return lo(n), n;
}
// @__NO_SIDE_EFFECTS__
function qa(e, t = !1, n = !0) {
  const r = hn(e);
  return t || (r.equals = Aa), r;
}
function He(e, t, n = !1) {
  V !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!ct || (V.f & Br) !== 0) && $a() && (V.f & (we | ot | _n | Br)) !== 0 && (gt === null || !gt.has(e)) && Xl();
  let r = n ? $t(t) : t;
  return Pn(e, r, Nr);
}
function Pn(e, t, n = null) {
  if (!e.equals(t)) {
    cn.set(e, Lt ? t : e.v);
    var r = Xt.ensure();
    if (r.capture(e, t), (e.f & we) !== 0) {
      const s = (
        /** @type {Derived} */
        e
      );
      (e.f & ve) !== 0 && Js(s), xe === null && Ks(s);
    }
    e.wv = uo(), Ya(e, ve, n), U !== null && (U.f & pe) !== 0 && (U.f & (ut | It)) === 0 && (Ge === null ? Tc([e]) : Ge.push(e)), !r.is_fork && Vr.size > 0 && !Ga && mc();
  }
  return t;
}
function mc() {
  Ga = !1;
  for (const e of Vr) {
    (e.f & pe) !== 0 && le(e, bt);
    let t;
    try {
      t = mr(e);
    } catch {
      t = !0;
    }
    t && zn(e);
  }
  Vr.clear();
}
function Qn(e) {
  He(e, e.v + 1);
}
function Ya(e, t, n) {
  var r = e.reactions;
  if (r !== null)
    for (var s = r.length, i = 0; i < s; i++) {
      var a = r[i], o = a.f, l = (o & ve) === 0;
      if (l && le(a, t), (o & Br) !== 0)
        Vr.add(
          /** @type {Effect} */
          a
        );
      else if ((o & we) !== 0) {
        var c = (
          /** @type {Derived} */
          a
        );
        xe == null || xe.delete(c), (o & fn) === 0 && (o & Qe && (U === null || (U.f & Wr) === 0) && (a.f |= fn), Ya(c, bt, n));
      } else if (l) {
        var u = (
          /** @type {Effect} */
          a
        );
        (o & ot) !== 0 && rt !== null && rt.add(u), n !== null ? n.push(u) : Qs(u);
      }
    }
}
function $t(e) {
  if (typeof e != "object" || e === null || ln in e)
    return e;
  const t = wa(e);
  if (t !== Al && t !== $l)
    return e;
  var n = /* @__PURE__ */ new Map(), r = qs(e), s = /* @__PURE__ */ st(0), i = dn, a = (o) => {
    if (dn === i)
      return o();
    var l = V, c = dn;
    ze(null), Li(i);
    var u = o();
    return ze(l), Li(c), u;
  };
  return r && n.set("length", /* @__PURE__ */ st(
    /** @type {any[]} */
    e.length
  )), new Proxy(
    /** @type {any} */
    e,
    {
      defineProperty(o, l, c) {
        (!("value" in c) || c.configurable === !1 || c.enumerable === !1 || c.writable === !1) && Ul();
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
            const u = a(() => /* @__PURE__ */ st(he));
            n.set(l, u), Qn(s);
          }
        } else
          He(c, he), Qn(s);
        return !0;
      },
      get(o, l, c) {
        var y;
        if (l === ln)
          return e;
        var u = n.get(l), d = l in o;
        if (u === void 0 && (!d || (y = on(o, l)) != null && y.writable) && (u = a(() => {
          var p = $t(d ? o[l] : he), b = /* @__PURE__ */ st(p);
          return b;
        }), n.set(l, u)), u !== void 0) {
          var f = D(u);
          return f === he ? void 0 : f;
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
          if (d !== void 0 && f !== he)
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
        if (l === ln)
          return !0;
        var c = n.get(l), u = c !== void 0 && c.v !== he || Reflect.has(o, l);
        if (c !== void 0 || U !== null && (!u || (f = on(o, l)) != null && f.writable)) {
          c === void 0 && (c = a(() => {
            var y = u ? $t(o[l]) : he, p = /* @__PURE__ */ st(y);
            return p;
          }), n.set(l, c));
          var d = D(c);
          if (d === he)
            return !1;
        }
        return u;
      },
      set(o, l, c, u) {
        var g;
        var d = n.get(l), f = l in o;
        if (r && l === "length")
          for (var y = c; y < /** @type {Source<number>} */
          d.v; y += 1) {
            var p = n.get(y + "");
            p !== void 0 ? He(p, he) : y in o && (p = a(() => /* @__PURE__ */ st(he)), n.set(y + "", p));
          }
        if (d === void 0)
          (!f || (g = on(o, l)) != null && g.writable) && (d = a(() => /* @__PURE__ */ st(void 0)), He(d, $t(c)), n.set(l, d));
        else {
          f = d.v !== he;
          var b = a(() => $t(c));
          He(d, b);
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
          Qn(s);
        }
        return !0;
      },
      ownKeys(o) {
        D(s);
        var l = Reflect.ownKeys(o).filter((d) => {
          var f = n.get(d);
          return f === void 0 || f.v !== he;
        });
        for (var [c, u] of n)
          u.v !== he && !(c in o) && l.push(c);
        return l;
      },
      setPrototypeOf() {
        Vl();
      }
    }
  );
}
function $i(e) {
  try {
    if (e !== null && typeof e == "object" && ln in e)
      return e[ln];
  } catch {
  }
  return e;
}
function vc(e, t) {
  return Object.is($i(e), $i(t));
}
var Mi, Ka, Ja, Za;
function Ss() {
  if (Mi === void 0) {
    Mi = window, Ka = /Firefox/.test(navigator.userAgent);
    var e = Element.prototype, t = Node.prototype, n = Text.prototype;
    Ja = on(t, "firstChild").get, Za = on(t, "nextSibling").get, Si(e) && (e[ys] = void 0, e[Tr] = null, e[xs] = void 0, e.__e = void 0), Si(n) && (n[Vn] = void 0);
  }
}
function vt(e = "") {
  return document.createTextNode(e);
}
// @__NO_SIDE_EFFECTS__
function Dn(e) {
  return (
    /** @type {TemplateNode | null} */
    Ja.call(e)
  );
}
// @__NO_SIDE_EFFECTS__
function Pt(e) {
  return (
    /** @type {TemplateNode | null} */
    Za.call(e)
  );
}
function W(e, t) {
  if (!q)
    return /* @__PURE__ */ Dn(e);
  var n = /* @__PURE__ */ Dn(se);
  if (n === null)
    n = se.appendChild(vt());
  else if (t && n.nodeType !== Ys) {
    var r = vt();
    return n == null || n.before(r), Ve(r), r;
  }
  return t && to(
    /** @type {Text} */
    n
  ), Ve(n), n;
}
function J(e, t = 1, n = !1) {
  let r = q ? se : e;
  for (var s; t--; )
    s = r, r = /** @type {TemplateNode} */
    /* @__PURE__ */ Pt(r);
  if (!q)
    return r;
  if (n) {
    if ((r == null ? void 0 : r.nodeType) !== Ys) {
      var i = vt();
      return r === null ? s == null || s.after(i) : r.before(i), Ve(i), i;
    }
    to(
      /** @type {Text} */
      r
    );
  }
  return Ve(r), r;
}
function Qa(e) {
  e.textContent = "";
}
function eo() {
  return !1;
}
function ei(e, t, n) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    n ? document.createElement(e, { is: n }) : document.createElement(e)
  );
}
function to(e) {
  if (
    /** @type {string} */
    e.nodeValue.length < 65536
  )
    return;
  let t = e.nextSibling;
  for (; t !== null && t.nodeType === Ys; )
    t.remove(), e.nodeValue += /** @type {string} */
    t.nodeValue, t = e.nextSibling;
}
let Oi = !1;
function gc() {
  Oi || (Oi = !0, document.addEventListener(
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
            (t = n[Ta]) == null || t.call(n);
      });
    },
    // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
    { capture: !0 }
  ));
}
function ti(e) {
  var t = V, n = U;
  ze(null), et(null);
  try {
    return e();
  } finally {
    ze(t), et(n);
  }
}
function bc(e) {
  U === null && (V === null && Fl(), jl()), Lt && zl();
}
function yc(e, t) {
  var n = t.last;
  n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
}
function xt(e, t) {
  var n = U;
  n !== null && (n.f & Ae) !== 0 && (e |= Ae);
  var r = {
    ctx: $e,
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
  if ((e & In) !== 0)
    wn !== null ? wn.push(r) : Xt.ensure().schedule(r);
  else if (t !== null) {
    try {
      zn(r);
    } catch (a) {
      throw Me(r), a;
    }
    s.deps === null && s.teardown === null && s.nodes === null && s.first === s.last && // either `null`, or a singular child
    (s.f & mn) === 0 && (s = s.first, (e & ot) !== 0 && (e & Ln) !== 0 && s !== null && (s.f |= Ln));
  }
  if (s !== null && (s.parent = n, n !== null && yc(s, n), V !== null && (V.f & we) !== 0 && (e & It) === 0)) {
    var i = (
      /** @type {Derived} */
      V
    );
    (i.effects ?? (i.effects = [])).push(s);
  }
  return r;
}
function ni() {
  return V !== null && !ct;
}
function ri(e) {
  const t = xt(ts, null);
  return le(t, pe), t.teardown = e, t;
}
function ss(e) {
  bc();
  var t = (
    /** @type {Effect} */
    U.f
  ), n = !V && (t & ut) !== 0 && $e !== null && !$e.i;
  if (n) {
    var r = (
      /** @type {ComponentContext} */
      $e
    );
    (r.e ?? (r.e = [])).push(e);
  } else
    return no(e);
}
function no(e) {
  return xt(In | Ll, e);
}
function xc(e) {
  Xt.ensure();
  const t = xt(It | mn, e);
  return () => {
    Me(t);
  };
}
function wc(e) {
  Xt.ensure();
  const t = xt(It | mn, e);
  return (n = {}) => new Promise((r) => {
    n.outro ? un(t, () => {
      Me(t), r(void 0);
    }) : (Me(t), r(void 0));
  });
}
function ro(e) {
  return xt(In, e);
}
function _c(e) {
  return xt(_n | mn, e);
}
function si(e, t = 0) {
  return xt(ts | t, e);
}
function Z(e, t = [], n = [], r = []) {
  oc(r, t, n, (s) => {
    xt(ts, () => {
      e(...s.map(D));
    });
  });
}
function ii(e, t = 0) {
  var n = xt(ot | t, e);
  return n;
}
function Je(e) {
  return xt(ut | mn, e);
}
function so(e) {
  var t = e.teardown;
  if (t !== null) {
    const n = Lt, r = V;
    Ii(!0), ze(null);
    try {
      t.call(null);
    } finally {
      Ii(n), ze(r);
    }
  }
}
function ai(e, t = !1) {
  var n = e.first;
  for (e.first = e.last = null; n !== null; ) {
    const s = n.ac;
    s !== null && ti(() => {
      s.abort(ns);
    });
    var r = n.next;
    (n.f & It) !== 0 ? n.parent = null : Me(n, t), n = r;
  }
}
function kc(e) {
  for (var t = e.first; t !== null; ) {
    var n = t.next;
    (t.f & ut) === 0 && Me(t), t = n;
  }
}
function Me(e, t = !0) {
  var n = !1;
  (t || (e.f & Il) !== 0) && e.nodes !== null && e.nodes.end !== null && (Ec(
    e.nodes.start,
    /** @type {TemplateNode} */
    e.nodes.end
  ), n = !0), e.f |= bs, ai(e, t && !n), nr(e, 0);
  var r = e.nodes && e.nodes.t;
  if (r !== null)
    for (const i of r)
      i.stop();
  so(e), e.f ^= bs, e.f |= Ue;
  var s = e.parent;
  s !== null && s.first !== null && io(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.fn = e.nodes = e.ac = e.b = null;
}
function Ec(e, t) {
  for (; e !== null; ) {
    var n = e === t ? null : /* @__PURE__ */ Pt(e);
    e.remove(), e = n;
  }
}
function io(e) {
  var t = e.parent, n = e.prev, r = e.next;
  n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n));
}
function un(e, t, n = !0) {
  var r = [];
  ao(e, r, !0);
  var s = () => {
    n && Me(e), t && t();
  }, i = r.length;
  if (i > 0) {
    var a = () => --i || s();
    for (var o of r)
      o.out(a);
  } else
    s();
}
function ao(e, t, n) {
  if ((e.f & Ae) === 0) {
    e.f ^= Ae;
    var r = e.nodes && e.nodes.t;
    if (r !== null)
      for (const o of r)
        (o.is_global || n) && t.push(o);
    for (var s = e.first; s !== null; ) {
      var i = s.next;
      if ((s.f & It) === 0) {
        var a = (s.f & Ln) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (s.f & ut) !== 0 && (e.f & ot) !== 0;
        ao(s, t, a ? n : !1);
      }
      s = i;
    }
  }
}
function Xr(e) {
  oo(e, !0);
}
function oo(e, t) {
  if ((e.f & Ae) !== 0) {
    e.f ^= Ae, (e.f & pe) === 0 && (le(e, ve), Xt.ensure().schedule(e));
    for (var n = e.first; n !== null; ) {
      var r = n.next, s = (n.f & Ln) !== 0 || (n.f & ut) !== 0;
      oo(n, s ? t : !1), n = r;
    }
    var i = e.nodes && e.nodes.t;
    if (i !== null)
      for (const a of i)
        (a.is_global || t) && a.in();
  }
}
function oi(e, t) {
  if (e.nodes)
    for (var n = e.nodes.start, r = e.nodes.end; n !== null; ) {
      var s = n === r ? null : /* @__PURE__ */ Pt(n);
      t.append(n), n = s;
    }
}
let Ar = !1, Lt = !1;
function Ii(e) {
  Lt = e;
}
let V = null, ct = !1;
function ze(e) {
  V = e;
}
let U = null;
function et(e) {
  U = e;
}
let gt = null;
function lo(e) {
  V !== null && (gt ?? (gt = /* @__PURE__ */ new Set())).add(e);
}
let De = null, je = 0, Ge = null;
function Tc(e) {
  Ge = e;
}
let co = 1, Kt = 0, dn = Kt;
function Li(e) {
  dn = e;
}
function uo() {
  return ++co;
}
function mr(e) {
  var t = e.f;
  if ((t & ve) !== 0)
    return !0;
  if (t & we && (e.f &= ~fn), (t & bt) !== 0) {
    for (var n = (
      /** @type {Value[]} */
      e.deps
    ), r = n.length, s = 0; s < r; s++) {
      var i = n[s];
      if (mr(
        /** @type {Derived} */
        i
      ) && Fa(
        /** @type {Derived} */
        i
      ), i.wv > e.wv)
        return !0;
    }
    (t & Qe) !== 0 && // During time traveling we don't want to reset the status so that
    // traversal of the graph in the other batches still happens
    xe === null && le(e, pe);
  }
  return !1;
}
function fo(e, t, n = !0) {
  var r = e.reactions;
  if (r !== null && !(gt !== null && gt.has(e)))
    for (var s = 0; s < r.length; s++) {
      var i = r[s];
      (i.f & we) !== 0 ? fo(
        /** @type {Derived} */
        i,
        t,
        !1
      ) : t === i && (n ? le(i, ve) : (i.f & pe) !== 0 && le(i, bt), Qs(
        /** @type {Effect} */
        i
      ));
    }
}
function ho(e) {
  var b;
  var t = De, n = je, r = Ge, s = V, i = gt, a = $e, o = ct, l = dn, c = e.f;
  De = /** @type {null | Value[]} */
  null, je = 0, Ge = null, V = (c & (ut | It)) === 0 ? e : null, gt = null, Rn(e.ctx), ct = !1, dn = ++Kt, e.ac !== null && (ti(() => {
    e.ac.abort(ns);
  }), e.ac = null);
  try {
    e.f |= Wr;
    var u = (
      /** @type {Function} */
      e.fn
    ), d = u();
    e.f |= pn;
    var f = e.deps, y = B == null ? void 0 : B.is_fork;
    if (De !== null) {
      var p;
      if (y || nr(e, je), f !== null && je > 0)
        for (f.length = je + De.length, p = 0; p < De.length; p++)
          f[je + p] = De[p];
      else
        e.deps = f = De;
      if (ni() && (e.f & Qe) !== 0)
        for (p = je; p < f.length; p++)
          ((b = f[p]).reactions ?? (b.reactions = [])).push(e);
    } else !y && f !== null && je < f.length && (nr(e, je), f.length = je);
    if ($a() && Ge !== null && !ct && f !== null && (e.f & (we | bt | ve)) === 0)
      for (p = 0; p < /** @type {Source[]} */
      Ge.length; p++)
        fo(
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
    return Oa(m);
  } finally {
    e.f ^= Wr, De = t, je = n, Ge = r, V = s, gt = i, Rn(a), ct = o, dn = l;
  }
}
function Cc(e, t) {
  let n = t.reactions;
  if (n !== null) {
    var r = Sl.call(n, e);
    if (r !== -1) {
      var s = n.length - 1;
      s === 0 ? n = t.reactions = null : (n[r] = n[s], n.pop());
    }
  }
  if (n === null && (t.f & we) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (De === null || !zr.call(De, t))) {
    var i = (
      /** @type {Derived} */
      t
    );
    (i.f & Qe) !== 0 && (i.f ^= Qe, i.f &= ~fn), i.v !== he && Ks(i), dc(i), nr(i, 0);
  }
}
function nr(e, t) {
  var n = e.deps;
  if (n !== null)
    for (var r = t; r < n.length; r++)
      Cc(e, n[r]);
}
function zn(e) {
  var t = e.f;
  if ((t & Ue) === 0) {
    le(e, pe);
    var n = U, r = Ar;
    U = e, Ar = !0;
    try {
      (t & (ot | ka)) !== 0 ? kc(e) : ai(e), so(e);
      var s = ho(e);
      e.teardown = typeof s == "function" ? s : null, e.wv = co;
      var i;
      xa && Ql && (e.f & ve) !== 0 && e.deps;
    } finally {
      Ar = r, U = n;
    }
  }
}
function D(e) {
  var t = e.f, n = (t & we) !== 0;
  if (V !== null && !ct) {
    var r = U !== null && (U.f & Ue) !== 0;
    if (!r && (gt === null || !gt.has(e))) {
      var s = V.deps;
      if ((V.f & Wr) !== 0)
        e.rv < Kt && (e.rv = Kt, De === null && s !== null && s[je] === e ? je++ : De === null ? De = [e] : De.push(e));
      else {
        V.deps ?? (V.deps = []), zr.call(V.deps, e) || V.deps.push(e);
        var i = e.reactions;
        i === null ? e.reactions = [V] : zr.call(i, V) || i.push(V);
      }
    }
  }
  if (Lt && cn.has(e))
    return cn.get(e);
  if (n) {
    var a = (
      /** @type {Derived} */
      e
    );
    if (Lt) {
      var o = a.v;
      return ((a.f & pe) === 0 && a.reactions !== null || mo(a)) && (o = Js(a)), cn.set(a, o), o;
    }
    var l = (a.f & Qe) === 0 && !ct && V !== null && (Ar || (V.f & Qe) !== 0), c = (a.f & pn) === 0;
    mr(a) && (l && (a.f |= Qe), Fa(a)), l && !c && (Ba(a), po(a));
  }
  if (xe != null && xe.has(e))
    return xe.get(e);
  if ((e.f & Vt) !== 0)
    throw e.v;
  return e.v;
}
function po(e) {
  if (e.f |= Qe, e.deps !== null)
    for (const t of e.deps)
      (t.reactions ?? (t.reactions = [])).push(e), (t.f & we) !== 0 && (t.f & Qe) === 0 && (Ba(
        /** @type {Derived} */
        t
      ), po(
        /** @type {Derived} */
        t
      ));
}
function mo(e) {
  if (e.v === he) return !0;
  if (e.deps === null) return !1;
  for (const t of e.deps)
    if (cn.has(t) || (t.f & we) !== 0 && mo(
      /** @type {Derived} */
      t
    ))
      return !0;
  return !1;
}
function li(e) {
  var t = ct;
  try {
    return ct = !0, e();
  } finally {
    ct = t;
  }
}
const Jt = Symbol("events"), vo = /* @__PURE__ */ new Set(), Ns = /* @__PURE__ */ new Set();
function Sc(e, t, n, r = {}) {
  function s(i) {
    if (r.capture || As.call(t, i), !i.cancelBubble)
      return ti(() => n == null ? void 0 : n.call(this, i));
  }
  return e.startsWith("pointer") || e.startsWith("touch") || e === "wheel" ? Ot(() => {
    t.addEventListener(e, s, r);
  }) : t.addEventListener(e, s, r), s;
}
function is(e, t, n, r, s) {
  var i = { capture: r, passive: s }, a = Sc(e, t, n, i);
  (t === document.body || // @ts-ignore
  t === window || // @ts-ignore
  t === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
  t instanceof HTMLMediaElement) && ri(() => {
    t.removeEventListener(e, a, i);
  });
}
function K(e, t, n) {
  (t[Jt] ?? (t[Jt] = {}))[e] = n;
}
function Xe(e) {
  for (var t = 0; t < e.length; t++)
    vo.add(e[t]);
  for (var n of Ns)
    n(e);
}
let Ri = null;
function As(e) {
  var b, m;
  var t = this, n = (
    /** @type {Node} */
    t.ownerDocument
  ), r = e.type, s = ((b = e.composedPath) == null ? void 0 : b.call(e)) || [], i = (
    /** @type {null | Element} */
    s[0] || e.target
  );
  Ri = e;
  var a = 0, o = Ri === e && e[Jt];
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
    Fr(e, "currentTarget", {
      configurable: !0,
      get() {
        return i || n;
      }
    });
    var u = V, d = U;
    ze(null), et(null);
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
      e[Jt] = t, delete e.currentTarget, ze(u), et(d);
    }
  }
}
var ga;
const us = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  ((ga = globalThis == null ? void 0 : globalThis.window) == null ? void 0 : ga.trustedTypes) && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (e) => e
  })
);
function Nc(e) {
  return (
    /** @type {string} */
    (us == null ? void 0 : us.createHTML(e)) ?? e
  );
}
function Ac(e) {
  var t = ei("template");
  return t.innerHTML = Nc(e.replaceAll("<!>", "<!---->")), t.content;
}
function $r(e, t) {
  var n = (
    /** @type {Effect} */
    U
  );
  n.nodes === null && (n.nodes = { start: e, end: t, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function ne(e, t) {
  var n = (t & El) !== 0, r = (t & Tl) !== 0, s, i = !e.startsWith("<!>");
  return () => {
    if (q)
      return $r(se, null), se;
    s === void 0 && (s = Ac(i ? e : "<!>" + e), n || (s = /** @type {TemplateNode} */
    /* @__PURE__ */ Dn(s)));
    var a = (
      /** @type {TemplateNode} */
      r || Ka ? document.importNode(s, !0) : s.cloneNode(!0)
    );
    if (n) {
      var o = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ Dn(a)
      ), l = (
        /** @type {TemplateNode} */
        a.lastChild
      );
      $r(o, l);
    } else
      $r(a, a);
    return a;
  };
}
function ee(e, t) {
  if (q) {
    var n = (
      /** @type {Effect & { nodes: EffectNodes }} */
      U
    );
    ((n.f & pn) === 0 || n.nodes.end === null) && (n.nodes.end = se), pr();
    return;
  }
  e !== null && e.before(
    /** @type {Node} */
    t
  );
}
const $c = ["touchstart", "touchmove"];
function Mc(e) {
  return $c.includes(e);
}
function de(e, t) {
  var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
  n !== /** @type {any} */
  (e[Vn] ?? (e[Vn] = e.nodeValue)) && (e[Vn] = n, e.nodeValue = `${n}`);
}
function ci(e, t) {
  return go(e, t);
}
function Oc(e, t) {
  Ss(), t.intro = t.intro ?? !1;
  const n = t.target, r = q, s = se;
  try {
    for (var i = /* @__PURE__ */ Dn(n); i && (i.nodeType !== hr || /** @type {Comment} */
    i.data !== ya); )
      i = /* @__PURE__ */ Pt(i);
    if (!i)
      throw On;
    lt(!0), Ve(
      /** @type {Comment} */
      i
    );
    const a = go(e, { ...t, anchor: i });
    return lt(!1), /**  @type {Exports} */
    a;
  } catch (a) {
    if (a instanceof Error && a.message.split(`
`).some((o) => o.startsWith("https://svelte.dev/e/")))
      throw a;
    return a !== On && console.warn("Failed to hydrate: ", a), t.recover === !1 && Wl(), Ss(), Qa(n), lt(!1), ci(e, t);
  } finally {
    lt(r), Ve(s);
  }
}
const _r = /* @__PURE__ */ new Map();
function go(e, { target: t, anchor: n, props: r = {}, events: s, context: i, intro: a = !0, transformError: o }) {
  Ss();
  var l = void 0, c = wc(() => {
    var u = n ?? t.appendChild(vt());
    ic(
      /** @type {TemplateNode} */
      u,
      {
        pending: () => {
        }
      },
      (y) => {
        ge({});
        var p = (
          /** @type {ComponentContext} */
          $e
        );
        if (i && (p.c = i), s && (r.$$events = s), q && $r(
          /** @type {TemplateNode} */
          y,
          null
        ), l = e(y, r) || {}, q && (U.nodes.end = se, se === null || se.nodeType !== hr || /** @type {Comment} */
        se.data !== Gs))
          throw rs(), On;
        be();
      },
      o
    );
    var d = /* @__PURE__ */ new Set(), f = (y) => {
      for (var p = 0; p < y.length; p++) {
        var b = y[p];
        if (!d.has(b)) {
          d.add(b);
          var m = Mc(b);
          for (const g of [t, document]) {
            var w = _r.get(g);
            w === void 0 && (w = /* @__PURE__ */ new Map(), _r.set(g, w));
            var h = w.get(b);
            h === void 0 ? (g.addEventListener(b, As, { passive: m }), w.set(b, 1)) : w.set(b, h + 1);
          }
        }
      }
    };
    return f(es(vo)), Ns.add(f), () => {
      var m;
      for (var y of d)
        for (const w of [t, document]) {
          var p = (
            /** @type {Map<string, number>} */
            _r.get(w)
          ), b = (
            /** @type {number} */
            p.get(y)
          );
          --b == 0 ? (w.removeEventListener(y, As), p.delete(y), p.size === 0 && _r.delete(w)) : p.set(y, b);
        }
      Ns.delete(f), u !== n && ((m = u.parentNode) == null || m.removeChild(u));
    };
  });
  return $s.set(l, c), l;
}
let $s = /* @__PURE__ */ new WeakMap();
function bo(e, t) {
  const n = $s.get(e);
  return n ? ($s.delete(e), n(t)) : Promise.resolve();
}
var at, pt, We, nn, cr, ur, Qr;
class Ic {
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
    R(this, cr, !0);
    /**
     * @param {Batch} batch
     */
    R(this, ur, (t) => {
      if (v(this, at).has(t)) {
        var n = (
          /** @type {Key} */
          v(this, at).get(t)
        ), r = v(this, pt).get(n);
        if (r)
          Xr(r), v(this, nn).delete(n);
        else {
          var s = v(this, We).get(n);
          s && (Xr(s.effect), v(this, pt).set(n, s.effect), v(this, We).delete(n), s.fragment.lastChild.remove(), this.anchor.before(s.fragment), r = s.effect);
        }
        for (const [i, a] of v(this, at)) {
          if (v(this, at).delete(i), i === t)
            break;
          const o = v(this, We).get(a);
          o && (Me(o.effect), v(this, We).delete(a));
        }
        for (const [i, a] of v(this, pt)) {
          if (i === n || v(this, nn).has(i)) continue;
          const o = () => {
            if (Array.from(v(this, at).values()).includes(i)) {
              var c = document.createDocumentFragment();
              oi(a, c), c.append(vt()), v(this, We).set(i, { effect: a, fragment: c });
            } else
              Me(a);
            v(this, nn).delete(i), v(this, pt).delete(i);
          };
          v(this, cr) || !r ? (v(this, nn).add(i), un(a, o, !1)) : o();
        }
      }
    });
    /**
     * @param {Batch} batch
     */
    R(this, Qr, (t) => {
      v(this, at).delete(t);
      const n = Array.from(v(this, at).values());
      for (const [r, s] of v(this, We))
        n.includes(r) || (Me(s.effect), v(this, We).delete(r));
    });
    this.anchor = t, O(this, cr, n);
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
    ), s = eo();
    if (n && !v(this, pt).has(t) && !v(this, We).has(t))
      if (s) {
        var i = document.createDocumentFragment(), a = vt();
        i.append(a), v(this, We).set(t, {
          effect: Je(() => n(a)),
          fragment: i
        });
      } else
        v(this, pt).set(
          t,
          Je(() => n(this.anchor))
        );
    if (v(this, at).set(r, t), s) {
      for (const [o, l] of v(this, pt))
        o === t ? r.unskip_effect(l) : r.skip_effect(l);
      for (const [o, l] of v(this, We))
        o === t ? r.unskip_effect(l.effect) : r.skip_effect(l.effect);
      r.oncommit(v(this, ur)), r.ondiscard(v(this, Qr));
    } else
      q && (this.anchor = se), v(this, ur).call(this, r);
  }
}
at = new WeakMap(), pt = new WeakMap(), We = new WeakMap(), nn = new WeakMap(), cr = new WeakMap(), ur = new WeakMap(), Qr = new WeakMap();
function wt(e, t, n = !1) {
  var r;
  q && (r = se, pr());
  var s = new Ic(e), i = n ? Ln : 0;
  function a(o, l) {
    if (q) {
      var c = Sa(
        /** @type {TemplateNode} */
        r
      );
      if (o !== parseInt(c.substring(1))) {
        var u = Hr();
        Ve(u), s.anchor = u, lt(!1), s.ensure(o, l), lt(!0);
        return;
      }
    }
    s.ensure(o, l);
  }
  ii(() => {
    var o = !1;
    t((l, c = 0) => {
      o = !0, a(c, l);
    }), o || a(-1, null);
  }, i);
}
function yo(e, t) {
  return t;
}
function Lc(e, t, n) {
  for (var r = [], s = t.length, i, a = t.length, o = 0; o < s; o++) {
    let d = t[o];
    un(
      d,
      () => {
        if (i) {
          if (i.pending.delete(d), i.done.add(d), i.pending.size === 0) {
            var f = (
              /** @type {Set<EachOutroGroup>} */
              e.outrogroups
            );
            Ms(e, es(i.done)), f.delete(i), f.size === 0 && (e.outrogroups = null);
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
      Qa(u), u.append(c), e.items.clear();
    }
    Ms(e, t, !l);
  } else
    i = {
      pending: new Set(t),
      done: /* @__PURE__ */ new Set()
    }, (e.outrogroups ?? (e.outrogroups = /* @__PURE__ */ new Set())).add(i);
}
function Ms(e, t, n = !0) {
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
      i.f |= mt;
      const a = document.createDocumentFragment();
      oi(i, a);
    } else
      Me(t[s], n);
  }
}
var Pi;
function xo(e, t, n, r, s, i = null) {
  var a = e, o = /* @__PURE__ */ new Map(), l = (t & ba) !== 0;
  if (l) {
    var c = (
      /** @type {Element} */
      e
    );
    a = q ? Ve(/* @__PURE__ */ Dn(c)) : c.appendChild(vt());
  }
  q && pr();
  var u = null, d = /* @__PURE__ */ ja(() => {
    var g = n();
    return (
      /** @type {V[]} */
      qs(g) ? g : g == null ? [] : es(g)
    );
  }), f, y = /* @__PURE__ */ new Map(), p = !0;
  function b(g) {
    (h.effect.f & Ue) === 0 && (h.pending.delete(g), h.fallback = u, Rc(h, f, a, t, r), u !== null && (f.length === 0 ? (u.f & mt) === 0 ? Xr(u) : (u.f ^= mt, Yn(u, null, a)) : un(u, () => {
      u = null;
    })));
  }
  function m(g) {
    h.pending.delete(g);
  }
  var w = ii(() => {
    f = /** @type {V[]} */
    D(d);
    var g = f.length;
    let x = !1;
    if (q) {
      var _ = Sa(a) === Xs;
      _ !== (g === 0) && (a = Hr(), Ve(a), lt(!1), x = !0);
    }
    for (var k = /* @__PURE__ */ new Set(), C = (
      /** @type {Batch} */
      B
    ), E = eo(), $ = 0; $ < g; $ += 1) {
      q && se.nodeType === hr && /** @type {Comment} */
      se.data === Gs && (a = /** @type {Comment} */
      se, x = !0, lt(!1));
      var T = f[$], S = r(T, $), A = p ? null : o.get(S);
      A ? (A.v && Pn(A.v, T), A.i && Pn(A.i, $), E && C.unskip_effect(A.e)) : (A = Pc(
        o,
        p ? a : Pi ?? (Pi = vt()),
        T,
        S,
        $,
        s,
        t,
        n
      ), p || (A.e.f |= mt), o.set(S, A)), k.add(S);
    }
    if (g === 0 && i && !u && (p ? u = Je(() => i(a)) : (u = Je(() => i(Pi ?? (Pi = vt()))), u.f |= mt)), g > k.size && Dl(), q && g > 0 && Ve(Hr()), !p)
      if (y.set(C, k), E) {
        for (const [M, Y] of o)
          k.has(M) || C.skip_effect(Y.e);
        C.oncommit(b), C.ondiscard(m);
      } else
        b(C);
    x && lt(!0), D(d);
  }), h = { effect: w, items: o, pending: y, outrogroups: null, fallback: u };
  p = !1, q && (a = se);
}
function Fn(e) {
  for (; e !== null && (e.f & ut) === 0; )
    e = e.next;
  return e;
}
function Rc(e, t, n, r, s) {
  var T, S, A, M, Y, z, N, H, ce;
  var i = (r & bl) !== 0, a = t.length, o = e.items, l = Fn(e.effect.first), c, u = null, d, f = [], y = [], p, b, m, w;
  if (i)
    for (w = 0; w < a; w += 1)
      p = t[w], b = s(p, w), m = /** @type {EachItem} */
      o.get(b).e, (m.f & mt) === 0 && ((S = (T = m.nodes) == null ? void 0 : T.a) == null || S.measure(), (d ?? (d = /* @__PURE__ */ new Set())).add(m));
  for (w = 0; w < a; w += 1) {
    if (p = t[w], b = s(p, w), m = /** @type {EachItem} */
    o.get(b).e, e.outrogroups !== null)
      for (const ye of e.outrogroups)
        ye.pending.delete(m), ye.done.delete(m);
    if ((m.f & Ae) !== 0 && (Xr(m), i && ((M = (A = m.nodes) == null ? void 0 : A.a) == null || M.unfix(), (d ?? (d = /* @__PURE__ */ new Set())).delete(m))), (m.f & mt) !== 0)
      if (m.f ^= mt, m === l)
        Yn(m, null, n);
      else {
        var h = u ? u.next : l;
        m === e.effect.last && (e.effect.last = m.prev), m.prev && (m.prev.next = m.next), m.next && (m.next.prev = m.prev), Dt(e, u, m), Dt(e, m, h), Yn(m, h, n), u = m, f = [], y = [], l = Fn(u.next);
        continue;
      }
    if (m !== l) {
      if (c !== void 0 && c.has(m)) {
        if (f.length < y.length) {
          var g = y[0], x;
          u = g.prev;
          var _ = f[0], k = f[f.length - 1];
          for (x = 0; x < f.length; x += 1)
            Yn(f[x], g, n);
          for (x = 0; x < y.length; x += 1)
            c.delete(y[x]);
          Dt(e, _.prev, k.next), Dt(e, u, _), Dt(e, k, g), l = g, u = k, w -= 1, f = [], y = [];
        } else
          c.delete(m), Yn(m, l, n), Dt(e, m.prev, m.next), Dt(e, m, u === null ? e.effect.first : u.next), Dt(e, u, m), u = m;
        continue;
      }
      for (f = [], y = []; l !== null && l !== m; )
        (c ?? (c = /* @__PURE__ */ new Set())).add(l), y.push(l), l = Fn(l.next);
      if (l === null)
        continue;
    }
    (m.f & mt) === 0 && f.push(m), u = m, l = Fn(m.next);
  }
  if (e.outrogroups !== null) {
    for (const ye of e.outrogroups)
      ye.pending.size === 0 && (Ms(e, es(ye.done)), (Y = e.outrogroups) == null || Y.delete(ye));
    e.outrogroups.size === 0 && (e.outrogroups = null);
  }
  if (l !== null || c !== void 0) {
    var C = [];
    if (c !== void 0)
      for (m of c)
        (m.f & Ae) === 0 && C.push(m);
    for (; l !== null; )
      (l.f & Ae) === 0 && l !== e.fallback && C.push(l), l = Fn(l.next);
    var E = C.length;
    if (E > 0) {
      var $ = (r & ba) !== 0 && a === 0 ? n : null;
      if (i) {
        for (w = 0; w < E; w += 1)
          (N = (z = C[w].nodes) == null ? void 0 : z.a) == null || N.measure();
        for (w = 0; w < E; w += 1)
          (ce = (H = C[w].nodes) == null ? void 0 : H.a) == null || ce.fix();
      }
      Lc(e, C, $);
    }
  }
  i && Ot(() => {
    var ye, kt;
    if (d !== void 0)
      for (m of d)
        (kt = (ye = m.nodes) == null ? void 0 : ye.a) == null || kt.apply();
  });
}
function Pc(e, t, n, r, s, i, a, o) {
  var l = (a & vl) !== 0 ? (a & yl) === 0 ? /* @__PURE__ */ qa(n, !1, !1) : hn(n) : null, c = (a & gl) !== 0 ? hn(s) : null;
  return {
    v: l,
    i: c,
    e: Je(() => (i(t, l ?? n, c ?? s, o), () => {
      e.delete(r);
    }))
  };
}
function Yn(e, t, n) {
  if (e.nodes)
    for (var r = e.nodes.start, s = e.nodes.end, i = t && (t.f & mt) === 0 ? (
      /** @type {EffectNodes} */
      t.nodes.start
    ) : n; r !== null; ) {
      var a = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ Pt(r)
      );
      if (i.before(r), r === s)
        return;
      r = a;
    }
}
function Dt(e, t, n) {
  t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
function wo(e, t, n, r, s) {
  var o;
  q && pr();
  var i = (o = t.$$slots) == null ? void 0 : o[n], a = !1;
  i === !0 && (i = t.children, a = !0), i === void 0 || i(e, a ? () => r : r);
}
function _e(e, t) {
  ro(() => {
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
      const s = ei("style");
      s.id = t.hash, s.textContent = t.code, r.appendChild(s);
    }
  });
}
const Di = [...` 	
\r\f \v\uFEFF`];
function Dc(e, t, n) {
  var r = e == null ? "" : "" + e;
  if (n) {
    for (var s of Object.keys(n))
      if (n[s])
        r = r ? r + " " + s : s;
      else if (r.length)
        for (var i = s.length, a = 0; (a = r.indexOf(s, a)) >= 0; ) {
          var o = a + i;
          (a === 0 || Di.includes(r[a - 1])) && (o === r.length || Di.includes(r[o])) ? r = (a === 0 ? "" : r.substring(0, a)) + r.substring(o + 1) : a = o;
        }
  }
  return r === "" ? null : r;
}
function zc(e, t) {
  return e == null ? null : String(e);
}
function ui(e, t, n, r, s, i) {
  var a = (
    /** @type {any} */
    e[ys]
  );
  if (q || a !== n || a === void 0) {
    var o = Dc(n, r, i);
    (!q || o !== e.getAttribute("class")) && (o == null ? e.removeAttribute("class") : e.className = o), e[ys] = n;
  } else if (i && s !== i)
    for (var l in i) {
      var c = !!i[l];
      (s == null || c !== !!s[l]) && e.classList.toggle(l, c);
    }
  return i;
}
function _o(e, t, n, r) {
  var s = (
    /** @type {any} */
    e[xs]
  );
  if (q || s !== t) {
    var i = zc(t);
    (!q || i !== e.getAttribute("style")) && (i == null ? e.removeAttribute("style") : e.style.cssText = i), e[xs] = t;
  }
  return r;
}
function ko(e, t, n = !1) {
  if (e.multiple) {
    if (t == null)
      return;
    if (!qs(t))
      return Yl();
    for (var r of e.options)
      r.selected = t.includes(zi(r));
    return;
  }
  for (r of e.options) {
    var s = zi(r);
    if (vc(s, t)) {
      r.selected = !0;
      return;
    }
  }
  (!n || t !== void 0) && (e.selectedIndex = -1);
}
function jc(e) {
  var t = new MutationObserver(() => {
    ko(e, e.__value);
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
  }), ri(() => {
    t.disconnect();
  });
}
function zi(e) {
  return "__value" in e ? e.__value : e.value;
}
const Fc = Symbol("is custom element"), Bc = Symbol("is html"), Wc = Ca ? "link" : "LINK", Hc = Ca ? "progress" : "PROGRESS";
function yt(e) {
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
    e[Ta] = n, Ot(n), gc();
  }
}
function Rt(e, t) {
  var n = di(e);
  n.value === (n.value = // treat null and undefined the same for the initial value
  t ?? void 0) || // @ts-expect-error
  // `progress` elements always need their value set when it's `0`
  e.value === t && (t !== 0 || e.nodeName !== Hc) || (e.value = t ?? "");
}
function Eo(e, t) {
  var n = di(e);
  n.checked !== (n.checked = // treat null and undefined the same for the initial value
  t ?? void 0) && (e.checked = t);
}
function Uc(e, t) {
  t ? e.hasAttribute("selected") || e.setAttribute("selected", "") : e.removeAttribute("selected");
}
function oe(e, t, n, r) {
  var s = di(e);
  q && (s[t] = e.getAttribute(t), t === "src" || t === "srcset" || t === "href" && e.nodeName === Wc) || s[t] !== (s[t] = n) && (t === "loading" && (e[Rl] = n), n == null ? e.removeAttribute(t) : typeof n != "string" && To(e).includes(t) ? e[t] = n : e.setAttribute(t, n));
}
function ue(e, t, n) {
  var r = V, s = U;
  let i = q;
  q && lt(!1), ze(null), et(null);
  try {
    // `style` should use `set_attribute` rather than the setter
    t !== "style" && // Don't compute setters for custom elements while they aren't registered yet,
    // because during their upgrade/instantiation they might add more setters.
    // Instead, fall back to a simple "an object, then set as property" heuristic.
    (Os.has(e.getAttribute("is") || e.nodeName) || // customElements may not be available in browser extension contexts
    !customElements || customElements.get(e.getAttribute("is") || e.nodeName.toLowerCase()) ? To(e).includes(t) : n && typeof n == "object") ? e[t] = n : oe(e, t, n == null ? n : String(n));
  } finally {
    ze(r), et(s), i && lt(!0);
  }
}
function di(e) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    e[Tr] ?? (e[Tr] = {
      [Fc]: e.nodeName.includes("-"),
      [Bc]: e.namespaceURI === Cl
    })
  );
}
var Os = /* @__PURE__ */ new Map();
function To(e) {
  var t = e.getAttribute("is") || e.nodeName, n = Os.get(t);
  if (n) return n;
  Os.set(t, n = []);
  for (var r, s = e, i = Element.prototype; i !== s; ) {
    r = Nl(s);
    for (var a in r)
      r[a].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      a !== "innerHTML" && a !== "textContent" && a !== "innerText" && n.push(a);
    s = wa(s);
  }
  return n;
}
function ds(e, t) {
  return e === t || (e == null ? void 0 : e[ln]) === t;
}
function fi(e = {}, t, n, r) {
  var s = (
    /** @type {ComponentContext} */
    $e.r
  ), i = (
    /** @type {Effect} */
    U
  );
  return ro(() => {
    var a, o;
    return si(() => {
      a = o, o = [], li(() => {
        ds(n(...o), e) || (t(e, ...o), a && ds(n(...a), e) && t(null, ...a));
      });
    }), () => {
      let l = i;
      for (; l !== s && l.parent !== null && l.parent.f & bs; )
        l = l.parent;
      const c = () => {
        o && ds(n(...o), e) && t(null, ...o);
      }, u = l.teardown;
      l.teardown = () => {
        c(), u == null || u();
      };
    };
  }), e;
}
function L(e, t, n, r) {
  var x;
  var s = !0, i = (n & _l) !== 0, a = (n & kl) !== 0, o = (
    /** @type {V} */
    r
  ), l = !0, c = (
    /** @type {Derived<V> | undefined} */
    void 0
  ), u = () => a && s ? (c ?? (c = /* @__PURE__ */ tr(
    /** @type {() => V} */
    r
  )), D(c)) : (l && (l = !1, o = a ? li(
    /** @type {() => V} */
    r
  ) : (
    /** @type {V} */
    r
  )), o);
  let d;
  if (i) {
    var f = ln in e || Ea in e;
    d = ((x = on(e, t)) == null ? void 0 : x.set) ?? (f && t in e ? (_) => e[t] = _ : void 0);
  }
  var y, p = !1;
  i ? [y, p] = nc(() => (
    /** @type {V} */
    e[t]
  )) : y = /** @type {V} */
  e[t], y === void 0 && r !== void 0 && (y = u(), d && (Hl(), d(y)));
  var b;
  if (b = () => {
    var _ = (
      /** @type {V} */
      e[t]
    );
    return _ === void 0 ? u() : (l = !0, _);
  }, (n & wl) === 0)
    return b;
  if (d) {
    var m = e.$$legacy;
    return (
      /** @type {() => V} */
      (function(_, k) {
        return arguments.length > 0 ? ((!k || m || p) && d(k ? b() : _), _) : b();
      })
    );
  }
  var w = !1, h = ((n & xl) !== 0 ? tr : ja)(() => (w = !1, b()));
  i && D(h);
  var g = (
    /** @type {Effect} */
    U
  );
  return (
    /** @type {() => V} */
    (function(_, k) {
      if (arguments.length > 0) {
        const C = k ? D(h) : i ? $t(_) : _;
        return He(h, C), w = !0, o !== void 0 && (o = C), _;
      }
      return Lt && w || (g.f & Ue) !== 0 ? h.v : D(h);
    })
  );
}
function Vc(e) {
  return new Xc(e);
}
var Nt, Ke;
class Xc {
  /**
   * @param {ComponentConstructorOptions & {
   *  component: any;
   * }} options
   */
  constructor(t) {
    /** @type {any} */
    R(this, Nt);
    /** @type {Record<string, any>} */
    R(this, Ke);
    var i;
    var n = /* @__PURE__ */ new Map(), r = (a, o) => {
      var l = /* @__PURE__ */ qa(o, !1, !1);
      return n.set(a, l), l;
    };
    const s = new Proxy(
      { ...t.props || {}, $$events: {} },
      {
        get(a, o) {
          return D(n.get(o) ?? r(o, Reflect.get(a, o)));
        },
        has(a, o) {
          return o === Ea ? !0 : (D(n.get(o) ?? r(o, Reflect.get(a, o))), Reflect.has(a, o));
        },
        set(a, o, l) {
          return He(n.get(o) ?? r(o, l), l), Reflect.set(a, o, l);
        }
      }
    );
    O(this, Ke, (t.hydrate ? Oc : ci)(t.component, {
      target: t.target,
      anchor: t.anchor,
      props: s,
      context: t.context,
      intro: t.intro ?? !1,
      recover: t.recover,
      transformError: t.transformError
    })), (!((i = t == null ? void 0 : t.props) != null && i.$$host) || t.sync === !1) && I(), O(this, Nt, s.$$events);
    for (const a of Object.keys(v(this, Ke)))
      a === "$set" || a === "$destroy" || a === "$on" || Fr(this, a, {
        get() {
          return v(this, Ke)[a];
        },
        /** @param {any} value */
        set(o) {
          v(this, Ke)[a] = o;
        },
        enumerable: !0
      });
    v(this, Ke).$set = /** @param {Record<string, any>} next */
    (a) => {
      Object.assign(s, a);
    }, v(this, Ke).$destroy = () => {
      bo(v(this, Ke));
    };
  }
  /** @param {Record<string, any>} props */
  $set(t) {
    v(this, Ke).$set(t);
  }
  /**
   * @param {string} event
   * @param {(...args: any[]) => any} callback
   * @returns {any}
   */
  $on(t, n) {
    v(this, Nt)[t] = v(this, Nt)[t] || [];
    const r = (...s) => n.call(this, ...s);
    return v(this, Nt)[t].push(r), () => {
      v(this, Nt)[t] = v(this, Nt)[t].filter(
        /** @param {any} fn */
        (s) => s !== r
      );
    };
  }
  $destroy() {
    v(this, Ke).$destroy();
  }
}
Nt = new WeakMap(), Ke = new WeakMap();
let Co;
typeof HTMLElement == "function" && (Co = class extends HTMLElement {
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
          const a = ei("slot");
          s !== "default" && (a.name = s), ee(i, a);
        };
      };
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const n = {}, r = Gc(this);
      for (const s of this.$$s)
        s in r && (s === "default" && !this.$$d.children ? (this.$$d.children = t(s), n.default = !0) : n[s] = t(s));
      for (const s of this.attributes) {
        const i = this.$$g_p(s.name);
        i in this.$$d || (this.$$d[i] = Mr(i, s.value, this.$$p_d, "toProp"));
      }
      for (const s in this.$$p_d)
        !(s in this.$$d) && this[s] !== void 0 && (this.$$d[s] = this[s], delete this[s]);
      this.$$c = Vc({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: n,
          $$host: this
        }
      }), this.$$me = xc(() => {
        si(() => {
          var s;
          this.$$r = !0;
          for (const i of jr(this.$$c)) {
            if (!((s = this.$$p_d[i]) != null && s.reflect)) continue;
            this.$$d[i] = this.$$c[i];
            const a = Mr(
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
    this.$$r || (t = this.$$g_p(t), this.$$d[t] = Mr(t, r, this.$$p_d, "toProp"), (s = this.$$c) == null || s.$set({ [t]: this.$$d[t] }));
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
    return jr(this.$$p_d).find(
      (n) => this.$$p_d[n].attribute === t || !this.$$p_d[n].attribute && n.toLowerCase() === t
    ) || t;
  }
});
function Mr(e, t, n, r) {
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
function Gc(e) {
  const t = {};
  return e.childNodes.forEach((n) => {
    t[
      /** @type {Element} node */
      n.slot || "default"
    ] = !0;
  }), t;
}
function ke(e, t, n, r, s, i) {
  let a = class extends Co {
    constructor() {
      super(e, n, s), this.$$p_d = t;
    }
    static get observedAttributes() {
      return jr(t).map(
        (o) => (t[o].attribute || o).toLowerCase()
      );
    }
  };
  return jr(t).forEach((o) => {
    Fr(a.prototype, o, {
      get() {
        return this.$$c && o in this.$$c ? this.$$c[o] : this.$$d[o];
      },
      set(l) {
        var d;
        l = Mr(o, l, t), this.$$d[o] = l;
        var c = this.$$c;
        if (c) {
          var u = (d = on(c, o)) == null ? void 0 : d.get;
          u ? c[o] = l : c.$set({ [o]: l });
        }
      }
    });
  }), r.forEach((o) => {
    Fr(a.prototype, o, {
      get() {
        var l;
        return (l = this.$$c) == null ? void 0 : l[o];
      }
    });
  }), e.element = /** @type {any} */
  a, a;
}
var qc = /* @__PURE__ */ ne('<span class="lbl"> </span>'), Yc = /* @__PURE__ */ ne('<label class="xi-slider svelte-2n7256"><!> <input type="range" class="svelte-2n7256"/> <span class="val svelte-2n7256"> </span></label>');
const Kc = {
  hash: "svelte-2n7256",
  code: '.xi-slider.svelte-2n7256 {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}input[type="range"].svelte-2n7256 {accent-color:var(--xi-accent, #3b82f6);vertical-align:middle;}.val.svelte-2n7256 {min-width:2.5em;text-align:right;font-variant-numeric:tabular-nums;}'
};
function Jc(e, t) {
  ge(t, !0), _e(e, Kc);
  let n = L(t, "value", 15, 0), r = L(t, "min", 7, 0), s = L(t, "max", 7, 100), i = L(t, "step", 7, 1), a = L(t, "label", 7, ""), o = L(t, "disabled", 7, !1);
  const l = t.$$host, c = (g) => l.dispatchEvent(new CustomEvent(g, { detail: { value: n() }, bubbles: !0, composed: !0 }));
  function u(g) {
    n(Number(g.target.value)), c("input");
  }
  function d(g) {
    n(Number(g.target.value)), c("change");
  }
  var f = {
    get value() {
      return n();
    },
    set value(g = 0) {
      n(g), I();
    },
    get min() {
      return r();
    },
    set min(g = 0) {
      r(g), I();
    },
    get max() {
      return s();
    },
    set max(g = 100) {
      s(g), I();
    },
    get step() {
      return i();
    },
    set step(g = 1) {
      i(g), I();
    },
    get label() {
      return a();
    },
    set label(g = "") {
      a(g), I();
    },
    get disabled() {
      return o();
    },
    set disabled(g = !1) {
      o(g), I();
    }
  }, y = Yc(), p = W(y);
  {
    var b = (g) => {
      var x = qc(), _ = W(x, !0);
      F(x), Z(() => de(_, a())), ee(g, x);
    };
    wt(p, (g) => {
      a() && g(b);
    });
  }
  var m = J(p, 2);
  yt(m);
  var w = J(m, 2), h = W(w, !0);
  return F(w), F(y), Z(() => {
    oe(m, "min", r()), oe(m, "max", s()), oe(m, "step", i()), Rt(m, n()), m.disabled = o(), de(h, n());
  }), K("input", m, u), K("change", m, d), ee(e, y), be(f);
}
Xe(["input", "change"]);
customElements.define("xi-slider", ke(
  Jc,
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
let Te = null, Ne = null;
const Zc = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "±", "0", "."];
function Qc(e) {
  if (Te && Te.ownerDocument === e) return Te;
  Te = e.createElement("div"), Te.className = "xi-numpad", Te.setAttribute("role", "dialog"), Te.setAttribute("aria-label", "numeric keypad"), Te.style.cssText = [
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
  for (const c of Zc) s.appendChild(i(c, "xi-numpad-key", () => ji(c, r)));
  const a = e.createElement("div");
  a.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:0.4rem;margin-top:0.4rem", a.appendChild(i("⌫", "xi-numpad-back", () => ji("back", r)));
  const o = i("Cancel", "xi-numpad-cancel", () => Gr()), l = i("OK", "xi-numpad-ok", () => eu());
  return l.style.background = "var(--xi-accent,#3b82f6)", l.style.color = "#fff", a.appendChild(o), a.appendChild(l), t.append(n, r, s, a), Te.appendChild(t), Te.addEventListener("click", (c) => {
    c.target === Te && Gr();
  }), e.body.appendChild(Te), Te._parts = { cap: n, disp: r }, Te;
}
function ji(e, t) {
  Ne && (e === "back" ? Ne.buf = Ne.buf.slice(0, -1) : e === "±" ? Ne.buf = Ne.buf.startsWith("-") ? Ne.buf.slice(1) : "-" + Ne.buf : e === "." && Ne.buf.includes(".") || (Ne.buf += e), t.textContent = Ne.buf || "0");
}
function Gr() {
  Te && (Te.style.display = "none"), Ne = null;
}
function eu() {
  if (!Ne) return;
  const { buf: e, min: t, max: n, onCommit: r } = Ne;
  let s = Number(e);
  if (e === "" || e === "-" || Number.isNaN(s)) return Gr();
  t != null && s < t && (s = t), n != null && s > n && (s = n), Gr(), r == null || r(s);
}
function So(e = {}) {
  const t = e.document || globalThis.document;
  if (!t || !t.body) return !1;
  const n = Qc(t);
  return Ne = {
    buf: e.value == null || e.value === "" ? "" : String(e.value),
    min: e.min,
    max: e.max,
    onCommit: e.onCommit
  }, n._parts.cap.textContent = e.label || "", n._parts.disp.textContent = Ne.buf || "0", n.style.display = "flex", !0;
}
var tu = /* @__PURE__ */ ne('<span class="lbl"> </span>'), nu = /* @__PURE__ */ ne('<label class="xi-number svelte-6dpfzu"><!> <input type="number" class="svelte-6dpfzu"/></label>');
const ru = {
  hash: "svelte-6dpfzu",
  code: ".xi-number.svelte-6dpfzu {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}input.svelte-6dpfzu {width:6em;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);accent-color:var(--xi-accent, #3b82f6);}input.svelte-6dpfzu:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function su(e, t) {
  ge(t, !0), _e(e, ru);
  let n = L(t, "value", 15, 0), r = L(t, "min", 7), s = L(t, "max", 7), i = L(t, "step", 7, 1), a = L(t, "label", 7, ""), o = L(t, "disabled", 7, !1), l = L(t, "numpad", 7, !1);
  const c = t.$$host, u = (x) => c.dispatchEvent(new CustomEvent(x, { detail: { value: n() }, bubbles: !0, composed: !0 })), d = (x) => x.target.value === "" ? null : Number(x.target.value);
  function f(x) {
    n(d(x)), u("input");
  }
  function y(x) {
    n(d(x)), u("change");
  }
  function p() {
    o() || l() === !1 || l() === void 0 || So({
      value: n(),
      min: r(),
      max: s(),
      label: a(),
      onCommit: (x) => {
        n(x), u("change");
      }
    });
  }
  var b = {
    get value() {
      return n();
    },
    set value(x = 0) {
      n(x), I();
    },
    get min() {
      return r();
    },
    set min(x) {
      r(x), I();
    },
    get max() {
      return s();
    },
    set max(x) {
      s(x), I();
    },
    get step() {
      return i();
    },
    set step(x = 1) {
      i(x), I();
    },
    get label() {
      return a();
    },
    set label(x = "") {
      a(x), I();
    },
    get disabled() {
      return o();
    },
    set disabled(x = !1) {
      o(x), I();
    },
    get numpad() {
      return l();
    },
    set numpad(x = !1) {
      l(x), I();
    }
  }, m = nu(), w = W(m);
  {
    var h = (x) => {
      var _ = tu(), k = W(_, !0);
      F(_), Z(() => de(k, a())), ee(x, _);
    };
    wt(w, (x) => {
      a() && x(h);
    });
  }
  var g = J(w, 2);
  return yt(g), F(m), Z(() => {
    oe(g, "min", r()), oe(g, "max", s()), oe(g, "step", i()), Rt(g, n()), g.disabled = o();
  }), K("input", g, f), K("change", g, y), is("focus", g, p), ee(e, m), be(b);
}
Xe(["input", "change"]);
customElements.define("xi-number", ke(
  su,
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
var iu = /* @__PURE__ */ ne('<span class="lbl"> </span>'), au = /* @__PURE__ */ ne('<div class="xi-stepper svelte-1otz43c"><!> <div class="grp svelte-1otz43c"><button type="button" class="pm svelte-1otz43c" aria-label="decrement">−</button> <input type="number" class="svelte-1otz43c"/> <button type="button" class="pm svelte-1otz43c" aria-label="increment">+</button></div></div>');
const ou = {
  hash: "svelte-1otz43c",
  code: `.xi-stepper.svelte-1otz43c {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.grp.svelte-1otz43c {display:inline-flex;align-items:stretch;}.pm.svelte-1otz43c {\r
    /* big hit targets: kiosk/touch first */min-width:2.2rem;min-height:2.2rem;font-size:1.1rem;line-height:1;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);cursor:pointer;}.pm.svelte-1otz43c:first-child {border-radius:var(--xi-radius, 3px) 0 0 var(--xi-radius, 3px);}.pm.svelte-1otz43c:last-child  {border-radius:0 var(--xi-radius, 3px) var(--xi-radius, 3px) 0;}.pm.svelte-1otz43c:disabled {opacity:0.5;cursor:default;}input.svelte-1otz43c {width:4.5em;text-align:center;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-left:0;border-right:0;accent-color:var(--xi-accent, #3b82f6);-moz-appearance:textfield;}input.svelte-1otz43c::-webkit-outer-spin-button, input.svelte-1otz43c::-webkit-inner-spin-button {-webkit-appearance:none;margin:0;   /* our own +/- replace the native spinners */}input.svelte-1otz43c:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}`
};
function lu(e, t) {
  ge(t, !0), _e(e, ou);
  let n = L(t, "value", 15, 0), r = L(t, "min", 7), s = L(t, "max", 7), i = L(t, "step", 7, 1), a = L(t, "label", 7, ""), o = L(t, "disabled", 7, !1), l = L(t, "numpad", 7, !0);
  const c = t.$$host, u = () => c.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 })), d = (E) => (r() != null && E < r() && (E = r()), s() != null && E > s() && (E = s()), E), f = (E) => {
    const $ = Number(i()) || 1, T = r() != null ? Number(r()) : 0;
    return d(T + Math.round((E - T) / $) * $);
  };
  function y(E) {
    o() || (n(f(Number(n() || 0) + E * (Number(i()) || 1))), u());
  }
  function p(E) {
    const $ = E.target.value === "" ? null : Number(E.target.value);
    n($ == null ? $ : f($)), u();
  }
  function b() {
    o() || !l() || So({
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
  }, w = au(), h = W(w);
  {
    var g = (E) => {
      var $ = iu(), T = W($, !0);
      F($), Z(() => de(T, a())), ee(E, $);
    };
    wt(h, (E) => {
      a() && E(g);
    });
  }
  var x = J(h, 2), _ = W(x), k = J(_, 2);
  yt(k);
  var C = J(k, 2);
  return F(x), F(w), Z(() => {
    _.disabled = o(), oe(k, "min", r()), oe(k, "max", s()), oe(k, "step", i()), Rt(k, n()), k.disabled = o(), C.disabled = o();
  }), K("click", _, () => y(-1)), K("change", k, p), is("focus", k, b), K("click", C, () => y(1)), ee(e, w), be(m);
}
Xe(["click", "change"]);
customElements.define("xi-stepper", ke(
  lu,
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
var cu = /* @__PURE__ */ ne('<div class="head svelte-ojl8ms"><span class="lbl"> </span><span class="val svelte-ojl8ms"> </span></div>'), uu = /* @__PURE__ */ ne('<div><!> <div class="track svelte-ojl8ms"><div class="fill svelte-ojl8ms"></div> <input class="h lo svelte-ojl8ms" type="range"/> <input class="h hi svelte-ojl8ms" type="range"/></div></div>');
const du = {
  hash: "svelte-ojl8ms",
  code: `.xi-range.svelte-ojl8ms {display:block;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-ojl8ms {display:flex;justify-content:space-between;margin-bottom:0.3rem;}.val.svelte-ojl8ms {color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}.track.svelte-ojl8ms {position:relative;height:1.6rem;}.track.svelte-ojl8ms::before {content:"";position:absolute;left:0;right:0;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-border, #ccc);}.fill.svelte-ojl8ms {position:absolute;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-accent, #3b82f6);}\r
  /* Two natives stacked on one track; only the thumbs take pointer events, so\r
     each handle stays independently draggable. */.h.svelte-ojl8ms {position:absolute;left:0;right:0;top:0;width:100%;margin:0;height:1.6rem;background:none;pointer-events:none;-webkit-appearance:none;appearance:none;}.h.svelte-ojl8ms::-webkit-slider-thumb {-webkit-appearance:none;pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;background:var(--xi-accent, #3b82f6);border:2px solid var(--xi-bg, #fff);cursor:pointer;}.h.svelte-ojl8ms::-moz-range-thumb {pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;border:2px solid var(--xi-bg, #fff);background:var(--xi-accent, #3b82f6);cursor:pointer;}.disabled.svelte-ojl8ms {opacity:0.5;}`
};
function fu(e, t) {
  ge(t, !0), _e(e, du);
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
  function y(E) {
    r(Math.max(d(E.target.value), Number(n()))), u();
  }
  const p = (E) => {
    const $ = Number(i()) - Number(s());
    return $ > 0 ? (Number(E) - Number(s())) / $ * 100 : 0;
  };
  var b = {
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
  }, m = uu();
  let w;
  var h = W(m);
  {
    var g = (E) => {
      var $ = cu(), T = W($), S = W(T, !0);
      F(T);
      var A = J(T), M = W(A);
      F(A), F($), Z(() => {
        de(S, o()), de(M, `${n() ?? ""} – ${r() ?? ""}`);
      }), ee(E, $);
    };
    wt(h, (E) => {
      o() && E(g);
    });
  }
  var x = J(h, 2), _ = W(x), k = J(_, 2);
  yt(k);
  var C = J(k, 2);
  return yt(C), F(x), F(m), Z(
    (E, $) => {
      w = ui(m, 1, "xi-range svelte-ojl8ms", null, w, { disabled: l() }), _o(_, `left:${E ?? ""}%; right:${$ ?? ""}%`), oe(k, "min", s()), oe(k, "max", i()), oe(k, "step", a()), Rt(k, n()), k.disabled = l(), oe(k, "aria-label", `${o() ?? ""} low`), oe(C, "min", s()), oe(C, "max", i()), oe(C, "step", a()), Rt(C, r()), C.disabled = l(), oe(C, "aria-label", `${o() ?? ""} high`);
    },
    [() => p(n()), () => 100 - p(r())]
  ), K("input", k, f), K("input", C, y), ee(e, m), be(b);
}
Xe(["input"]);
customElements.define("xi-range", ke(
  fu,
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
var hu = /* @__PURE__ */ ne('<span class="lbl"> </span>'), pu = /* @__PURE__ */ ne('<label class="xi-toggle svelte-uvh59"><input type="checkbox" class="svelte-uvh59"/> <!></label>');
const mu = {
  hash: "svelte-uvh59",
  code: ".xi-toggle.svelte-uvh59 {display:inline-flex;align-items:center;gap:0.4rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);cursor:pointer;}input.svelte-uvh59 {accent-color:var(--xi-accent, #3b82f6);}"
};
function vu(e, t) {
  ge(t, !0), _e(e, mu);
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
  }, l = pu(), c = W(l);
  yt(c);
  var u = J(c, 2);
  {
    var d = (f) => {
      var y = hu(), p = W(y, !0);
      F(y), Z(() => de(p, r())), ee(f, y);
    };
    wt(u, (f) => {
      r() && f(d);
    });
  }
  return F(l), Z(() => {
    Eo(c, n()), c.disabled = s();
  }), K("change", c, a), ee(e, l), be(o);
}
Xe(["change"]);
customElements.define("xi-toggle", ke(
  vu,
  {
    value: { reflect: !0, type: "Boolean" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
function No(e) {
  let t = e;
  if (typeof e == "string")
    try {
      t = JSON.parse(e);
    } catch {
      t = [];
    }
  return Array.isArray(t) ? t.map((n) => n && typeof n == "object" ? { value: n.value, label: n.label ?? String(n.value) } : { value: n, label: String(n) }) : [];
}
var gu = /* @__PURE__ */ ne('<span class="lbl"> </span>'), bu = /* @__PURE__ */ ne('<label class="opt svelte-oqpoay"><input type="radio" class="svelte-oqpoay"/> <span> </span></label>'), yu = /* @__PURE__ */ ne('<div class="xi-radio svelte-oqpoay" role="radiogroup"><!> <!></div>');
const xu = {
  hash: "svelte-oqpoay",
  code: ".xi-radio.svelte-oqpoay {display:inline-flex;align-items:center;gap:0.75rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}.opt.svelte-oqpoay {display:inline-flex;align-items:center;gap:0.25rem;cursor:pointer;}input.svelte-oqpoay {accent-color:var(--xi-accent, #3b82f6);}"
};
function wu(e, t) {
  ge(t, !0), _e(e, xu);
  let n = L(t, "value", 15, ""), r = L(t, "options", 23, () => []), s = L(t, "label", 7, ""), i = L(t, "disabled", 7, !1), a = L(t, "name", 7, "xi-radio");
  const o = t.$$host, l = /* @__PURE__ */ Yt(() => No(r()));
  function c(b) {
    n(b), o.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var u = {
    get value() {
      return n();
    },
    set value(b = "") {
      n(b), I();
    },
    get options() {
      return r();
    },
    set options(b = []) {
      r(b), I();
    },
    get label() {
      return s();
    },
    set label(b = "") {
      s(b), I();
    },
    get disabled() {
      return i();
    },
    set disabled(b = !1) {
      i(b), I();
    },
    get name() {
      return a();
    },
    set name(b = "xi-radio") {
      a(b), I();
    }
  }, d = yu(), f = W(d);
  {
    var y = (b) => {
      var m = gu(), w = W(m, !0);
      F(m), Z(() => de(w, s())), ee(b, m);
    };
    wt(f, (b) => {
      s() && b(y);
    });
  }
  var p = J(f, 2);
  return xo(p, 17, () => D(l), yo, (b, m) => {
    var w = bu(), h = W(w);
    yt(h);
    var g = J(h, 2), x = W(g, !0);
    F(g), F(w), Z(() => {
      oe(h, "name", a()), Rt(h, D(m).value), Eo(h, D(m).value === n()), h.disabled = i(), de(x, D(m).label);
    }), K("change", h, () => c(D(m).value)), ee(b, w);
  }), F(d), ee(e, d), be(u);
}
Xe(["change"]);
customElements.define("xi-radio", ke(
  wu,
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
var _u = /* @__PURE__ */ ne('<span class="lbl"> </span>'), ku = /* @__PURE__ */ ne("<option> </option>"), Eu = /* @__PURE__ */ ne('<label class="xi-dropdown svelte-1vsmvm"><!> <select class="svelte-1vsmvm"></select></label>');
const Tu = {
  hash: "svelte-1vsmvm",
  code: ".xi-dropdown.svelte-1vsmvm {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}select.svelte-1vsmvm {padding:0.15rem 0.3rem;}"
};
function Cu(e, t) {
  ge(t, !0), _e(e, Tu);
  let n = L(t, "value", 15, ""), r = L(t, "options", 23, () => []), s = L(t, "label", 7, ""), i = L(t, "disabled", 7, !1);
  const a = t.$$host, o = /* @__PURE__ */ Yt(() => No(r()));
  function l(b) {
    n(b.target.value), a.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
  }
  var c = {
    get value() {
      return n();
    },
    set value(b = "") {
      n(b), I();
    },
    get options() {
      return r();
    },
    set options(b = []) {
      r(b), I();
    },
    get label() {
      return s();
    },
    set label(b = "") {
      s(b), I();
    },
    get disabled() {
      return i();
    },
    set disabled(b = !1) {
      i(b), I();
    }
  }, u = Eu(), d = W(u);
  {
    var f = (b) => {
      var m = _u(), w = W(m, !0);
      F(m), Z(() => de(w, s())), ee(b, m);
    };
    wt(d, (b) => {
      s() && b(f);
    });
  }
  var y = J(d, 2);
  xo(y, 21, () => D(o), yo, (b, m) => {
    var w = ku(), h = W(w, !0);
    F(w);
    var g = {};
    Z(() => {
      Uc(w, D(m).value === n()), de(h, D(m).label), g !== (g = D(m).value) && (w.value = (w.__value = D(m).value) ?? "");
    }), ee(b, w);
  }), F(y);
  var p;
  return jc(y), F(u), Z(() => {
    y.disabled = i(), p !== (p = n()) && (y.value = (y.__value = n()) ?? "", ko(y, n()));
  }), K("change", y, l), ee(e, u), be(c);
}
Xe(["change"]);
customElements.define("xi-dropdown", ke(
  Cu,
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
var Su = /* @__PURE__ */ ne('<input class="xi-text svelte-dcc3jg" type="text"/>');
const Nu = {
  hash: "svelte-dcc3jg",
  code: ".xi-text.svelte-dcc3jg {box-sizing:border-box;width:100%;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.3em 0.5em;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.xi-text.svelte-dcc3jg:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function Au(e, t) {
  ge(t, !0), _e(e, Nu);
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
  }, u = Su();
  return yt(u), Z(() => {
    Rt(u, n()), oe(u, "placeholder", r()), u.disabled = s();
  }), K("input", u, o), K("change", u, l), ee(e, u), be(c);
}
Xe(["input", "change"]);
customElements.define("xi-text", ke(Au, { value: { reflect: !0 }, placeholder: {}, disabled: {} }, [], [], { mode: "open" }));
var $u = /* @__PURE__ */ ne('<span class="lbl"> </span>'), Mu = /* @__PURE__ */ ne('<label class="xi-file svelte-ksd8yb"><!> <span class="wrap svelte-ksd8yb"><input type="text" placeholder="path…" class="svelte-ksd8yb"/> <button type="button" class="svelte-ksd8yb">Browse…</button></span></label>');
const Ou = {
  hash: "svelte-ksd8yb",
  code: ".xi-file.svelte-ksd8yb {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-ksd8yb {display:inline-flex;align-items:stretch;gap:0.3rem;min-width:0;}input.svelte-ksd8yb {flex:1;min-width:0;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}input.svelte-ksd8yb:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}button.svelte-ksd8yb {min-height:2.2rem;padding:0 0.7rem;cursor:pointer;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}button.svelte-ksd8yb:disabled {opacity:0.5;cursor:default;}"
};
function Iu(e, t) {
  ge(t, !0), _e(e, Ou);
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
  }, d = Mu(), f = W(d);
  {
    var y = (w) => {
      var h = $u(), g = W(h, !0);
      F(h), Z(() => de(g, r())), ee(w, h);
    };
    wt(f, (w) => {
      r() && w(y);
    });
  }
  var p = J(f, 2), b = W(p);
  yt(b);
  var m = J(b, 2);
  return F(p), F(d), Z(() => {
    Rt(b, n()), b.disabled = s(), m.disabled = s();
  }), K("change", b, l), K("click", m, c), ee(e, d), be(u);
}
Xe(["change", "click"]);
customElements.define("xi-file", ke(
  Iu,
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
var Lu = /* @__PURE__ */ ne('<span class="lbl"> </span>'), Ru = /* @__PURE__ */ ne('<label class="xi-color svelte-yqxoy6"><!> <span class="wrap svelte-yqxoy6"><input type="color" class="svelte-yqxoy6"/> <code class="hex svelte-yqxoy6"> </code></span></label>');
const Pu = {
  hash: "svelte-yqxoy6",
  code: `.xi-color.svelte-yqxoy6 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-yqxoy6 {display:inline-flex;align-items:center;gap:0.4rem;}input[type="color"].svelte-yqxoy6 {\r
    /* a big square swatch — touch-friendly, and reads as a colour, not a field */width:2.2rem;height:2.2rem;padding:0;cursor:pointer;background:none;border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.hex.svelte-yqxoy6 {font-variant-numeric:tabular-nums;opacity:0.8;}`
};
function Du(e, t) {
  ge(t, !0), _e(e, Pu);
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
  }, u = Ru(), d = W(u);
  {
    var f = (w) => {
      var h = Lu(), g = W(h, !0);
      F(h), Z(() => de(g, r())), ee(w, h);
    };
    wt(d, (w) => {
      r() && w(f);
    });
  }
  var y = J(d, 2), p = W(y);
  yt(p);
  var b = J(p, 2), m = W(b, !0);
  return F(b), F(y), F(u), Z(() => {
    Rt(p, n()), p.disabled = s(), de(m, n());
  }), K("input", p, o), K("change", p, l), ee(e, u), be(c);
}
Xe(["input", "change"]);
customElements.define("xi-color", ke(
  Du,
  {
    value: { reflect: !0, type: "String" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
function Ao() {
  return { scale: 1, panX: 0, panY: 0, imgW: 0, imgH: 0, viewW: 0, viewH: 0 };
}
function hi(e, t, n) {
  return { x: (t - e.panX) / e.scale, y: (n - e.panY) / e.scale };
}
function zu(e, t, n) {
  return { x: e.panX + t * e.scale, y: e.panY + n * e.scale };
}
const ju = 0.05, Fu = 64, Bu = (e) => Math.max(ju, Math.min(Fu, e));
function Is(e) {
  return !e.imgW || !e.imgH || !e.viewW || !e.viewH || (e.scale = Math.min(e.viewW / e.imgW, e.viewH / e.imgH) * 0.95, e.panX = (e.viewW - e.imgW * e.scale) / 2, e.panY = (e.viewH - e.imgH * e.scale) / 2), e;
}
function Wu(e) {
  return e.scale = 1, e.panX = (e.viewW - e.imgW) / 2, e.panY = (e.viewH - e.imgH) / 2, e;
}
function $o(e, t, n, r) {
  const { x: s, y: i } = hi(e, t, n);
  return e.scale = Bu(e.scale * r), e.panX = t - s * e.scale, e.panY = n - i * e.scale, e;
}
function Hu(e, t, n) {
  return e.panX += t, e.panY += n, e;
}
var Uu = /* @__PURE__ */ ne('<canvas class="svelte-5zyp3h"></canvas>');
const Vu = {
  hash: "svelte-5zyp3h",
  code: ":host {display:block;width:100%;height:100%;}canvas.svelte-5zyp3h {width:100%;height:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:grab;touch-action:none;image-rendering:pixelated;}canvas.svelte-5zyp3h:active {cursor:grabbing;}"
};
function Xu(e, t) {
  ge(t, !0), _e(e, Vu);
  const n = t.$$host;
  let r;
  const s = Ao();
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
    i = _, s.imgW = _.naturalWidth || _.width, s.imgH = _.naturalHeight || _.height, a = document.createElement("canvas"), a.width = s.imgW, a.height = s.imgH, a.getContext("2d").drawImage(_, 0, 0), k && Is(s), o();
  }
  function y(_) {
    if (!i) return;
    _.preventDefault();
    const k = r.getBoundingClientRect();
    $o(s, _.clientX - k.left, _.clientY - k.top, _.deltaY < 0 ? 1.15 : 1 / 1.15), o(), c("viewchange", { scale: s.scale });
  }
  let p = null, b = !1;
  function m(_) {
    var k;
    i && (p = { x: _.clientX, y: _.clientY }, b = !1, (k = r.setPointerCapture) == null || k.call(r, _.pointerId));
  }
  function w(_) {
    if (!p) return;
    const k = _.clientX - p.x, C = _.clientY - p.y;
    (k || C) && (b = !0), Hu(s, k, C), p = { x: _.clientX, y: _.clientY }, o();
  }
  function h(_) {
    p && !b && g(_), p = null;
  }
  function g(_) {
    if (!i || !a) return;
    const k = r.getBoundingClientRect(), C = hi(s, _.clientX - k.left, _.clientY - k.top), E = Math.floor(C.x), $ = Math.floor(C.y);
    let T = null;
    if (E >= 0 && $ >= 0 && E < s.imgW && $ < s.imgH) {
      const S = a.getContext("2d").getImageData(E, $, 1, 1).data;
      T = [S[0], S[1], S[2]];
    }
    c("pixelpick", { x: E, y: $, rgb: T });
  }
  ss(() => {
    n.setFrame = d, n.fit = () => {
      Is(s), o(), c("viewchange", { scale: s.scale });
    }, n.oneToOne = () => {
      Wu(s), o(), c("viewchange", { scale: s.scale });
    }, l();
    const _ = new ResizeObserver(l);
    return _.observe(r), () => _.disconnect();
  });
  var x = Uu();
  fi(x, (_) => r = _, () => r), is("wheel", x, y), K("pointerdown", x, m), K("pointermove", x, w), K("pointerup", x, h), ee(e, x), be();
}
Xe(["pointerdown", "pointermove", "pointerup"]);
customElements.define("xi-image-viewer", ke(Xu, {}, [], [], { mode: "open" }));
function Gu() {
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
function qu() {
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
function Yu() {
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
const Ls = { point: Gu, rect: qu, polygon: Yu };
function yh(e, t) {
  Ls[e] = t;
}
function Fi(e) {
  return Ls[e] ? Ls[e]() : null;
}
var Ku = /* @__PURE__ */ ne('<div class="xi-editor svelte-7hjyf2"><div class="bar svelte-7hjyf2"><span class="lbl"> </span> <span class="spacer svelte-7hjyf2"></span> <button class="cancel svelte-7hjyf2">Cancel</button> <button class="commit svelte-7hjyf2">Commit</button></div> <canvas class="svelte-7hjyf2"></canvas></div>');
const Ju = {
  hash: "svelte-7hjyf2",
  code: ":host {display:block;width:100%;height:100%;}.xi-editor.svelte-7hjyf2 {display:flex;flex-direction:column;height:100%;}.bar.svelte-7hjyf2 {display:flex;align-items:center;gap:0.5rem;padding:0.35rem 0.5rem;font:13px system-ui, sans-serif;background:var(--xi-bar-bg, #1f2937);color:#e5e7eb;}.spacer.svelte-7hjyf2 {flex:1;}button.svelte-7hjyf2 {padding:0.2rem 0.7rem;border:0;border-radius:4px;cursor:pointer;font:inherit;}.commit.svelte-7hjyf2 {background:var(--xi-accent, #6366f1);color:#fff;}.cancel.svelte-7hjyf2 {background:#374151;color:#e5e7eb;}canvas.svelte-7hjyf2 {flex:1;width:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:crosshair;touch-action:none;image-rendering:pixelated;}"
};
function Zu(e, t) {
  ge(t, !0), _e(e, Ju);
  let n = L(t, "tool", 7, "rect"), r = L(t, "label", 7, "");
  const s = t.$$host;
  let i;
  const a = Ao();
  let o = null, l = Fi(n());
  const c = (N) => zu(a, N.x, N.y);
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
  function y(N) {
    if (f(N)) {
      p(N);
      return;
    }
    const H = new Image();
    H.onload = () => p(H), H.src = typeof N == "string" ? N : N.dataUrl;
  }
  function p(N) {
    const H = !a.imgW;
    o = N, a.imgW = N.naturalWidth || N.width, a.imgH = N.naturalHeight || N.height, H && Is(a), u();
  }
  function b(N) {
    l = Fi(N) || l, u();
  }
  const m = (N) => {
    const H = i.getBoundingClientRect();
    return hi(a, N.clientX - H.left, N.clientY - H.top);
  };
  function w(N) {
    l && (l.onDown(m(N)), u());
  }
  function h(N) {
    l && N.buttons && (l.onMove(m(N)), u());
  }
  function g(N) {
    l && (l.onUp(m(N)), u());
  }
  function x(N) {
    l && (l.onDbl(m(N)), u());
  }
  function _(N) {
    if (!o) return;
    N.preventDefault();
    const H = i.getBoundingClientRect();
    $o(a, N.clientX - H.left, N.clientY - H.top, N.deltaY < 0 ? 1.15 : 1 / 1.15), u();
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
  ss(() => {
    s.setFrame = y, s.setTool = b, s.getResult = () => l && l.done() ? l.result() : null, d();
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
  }, $ = Ku(), T = W($), S = W(T), A = W(S, !0);
  F(S);
  var M = J(S, 4), Y = J(M, 2);
  F(T);
  var z = J(T, 2);
  return fi(z, (N) => i = N, () => i), F($), Z(() => de(A, r() || n())), K("click", M, C), K("click", Y, k), K("pointerdown", z, w), K("pointermove", z, h), K("pointerup", z, g), K("dblclick", z, x), is("wheel", z, _), ee(e, $), be(E);
}
Xe([
  "click",
  "pointerdown",
  "pointermove",
  "pointerup",
  "dblclick"
]);
customElements.define("xi-image-editor", ke(Zu, { tool: {}, label: {} }, [], [], { mode: "open" }));
const Bn = Object.freeze({
  prefix: "plet/xi.overlay/",
  version: "plet/xi.overlay/$v",
  meta: "plet/xi.overlay/meta",
  draw: "plet/xi.overlay/draw"
}), Bi = 1, Mo = Object.freeze([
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
]), as = Object.freeze({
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
}), Qu = Object.freeze({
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
}), fs = { ok: 1, na: 2, ng: 3 }, Wi = Symbol("xi.overlay.options");
function Oo(e) {
  const t = e && typeof e == "object" && e.values && typeof e.values == "object" ? e.values : e;
  if (!t || typeof t != "object" || t[Bn.version] !== Bi) return null;
  const n = ft(t[Bn.meta]) ? t[Bn.meta] : {}, r = Array.isArray(t[Bn.draw]) ? t[Bn.draw] : [];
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
    i.push({ target: o.target, w: Hi(o.w), h: Hi(o.h), space: ft(o.space) ? o.space : null, prims: l });
  }
  const a = Array.isArray(n.layers) ? n.layers.filter((o) => ft(o) && typeof o.id == "string") : [];
  return {
    v: Bi,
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
function rr(e, t) {
  return e ? t == null ? e.groups[0] || null : e.groups.find((n) => n.target === t) || null : null;
}
function vr(e = {}) {
  return e && e[Wi] ? e : {
    [Wi]: !0,
    layers: { ...e.layers || {} },
    roles: { ...e.roles || {} },
    roleColor: { ...e.roleColor || {} },
    ngOnly: !!e.ngOnly,
    keepContext: !!e.keepContext,
    labels: e.labels === "on" || e.labels === "off" ? e.labels : e.labels === !0 ? "on" : e.labels === !1 ? "off" : "auto",
    labelLimit: Number.isFinite(e.labelLimit) ? e.labelLimit : 60,
    lineScale: Number.isFinite(e.lineScale) && e.lineScale > 0 ? e.lineScale : 1,
    highlight: e.highlight == null ? null : String(e.highlight),
    palette: { ...as, ...e.palette || {} }
  };
}
function Rs(e, t, n) {
  if (Object.hasOwn(n.layers, t)) return !!n.layers[t];
  const r = e.meta.layers.find((s) => s.id === t);
  return !(r && r.debug);
}
function Io(e, t, n = {}) {
  const r = vr(n), s = rr(e, t);
  if (!s) return [];
  const i = [];
  for (const a of s.prims) {
    if (!Rs(e, a.layer, r) || Object.hasOwn(r.roles, a.role) && !r.roles[a.role]) continue;
    const o = r.ngOnly && a.st !== "ng";
    o && !r.keepContext || i.push({ p: a, faded: o });
  }
  return i;
}
function Kn(e, t = as) {
  return typeof e != "string" || !e ? null : /^#[0-9a-fA-F]{6}$/.test(e) ? e : Object.hasOwn(t, e) ? t[e] : null;
}
function Lo(e, t, n) {
  var s, i, a, o;
  const r = n.palette;
  return Kn(n.roleColor[e.role], r) || (e.st === "ok" || e.st === "ng" ? r[e.st] : e.st === "na" ? r.neutral : null) || Kn((s = e.style) == null ? void 0 : s.stroke, r) || Kn((o = (a = (i = t.meta.roles) == null ? void 0 : i[e.role]) == null ? void 0 : a.style) == null ? void 0 : o.stroke, r) || Kn(Qu[e.role], r) || r.accent;
}
function ed(e, t, n = {}) {
  const r = vr(n), s = rr(e, t), i = s ? s.prims : [], a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
  for (const p of i) {
    a.set(p.layer, (a.get(p.layer) || 0) + 1), o.set(p.role, (o.get(p.role) || 0) + 1);
    let b = l.get(p.id);
    b || l.set(p.id, b = { id: p.id, st: void 0, v: {}, label: void 0 }), p.st && (fs[p.st] || 0) > (fs[b.st] || 0) && (b.st = p.st), ft(p.v) && Object.assign(b.v, p.v), b.label === void 0 && typeof p.label == "string" && (b.label = p.label);
  }
  const c = e ? e.meta.layers : [], u = c.map((p) => ({
    id: p.id,
    label: String(p.label ?? p.id),
    debug: !!p.debug,
    count: a.get(p.id) || 0,
    visible: e ? Rs(e, p.id, r) : !0
  }));
  for (const [p, b] of a)
    c.some((m) => m.id === p) || u.push({ id: p, label: p, debug: !1, count: b, visible: e ? Rs(e, p, r) : !0 });
  const d = [...o].map(([p, b]) => {
    var m, w;
    return {
      id: p,
      count: b,
      label: String(((w = (m = e == null ? void 0 : e.meta.roles) == null ? void 0 : m[p]) == null ? void 0 : w.label) ?? p),
      color: e ? Lo({ role: p }, e, r) : r.palette.accent,
      verdictOnly: i.filter((h) => h.role === p).every((h) => !!fs[h.st]),
      visible: !(Object.hasOwn(r.roles, p) && !r.roles[p])
    };
  }), f = { ok: 0, ng: 0, na: 0 };
  for (const p of l.values()) p.st && f[p.st]++;
  const y = i.filter((p) => !Mo.includes(p.k) && !pi.has(p.k)).length;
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
    unsupported: y
  };
}
const pi = /* @__PURE__ */ new Map();
function xh(e, t) {
  if (Mo.includes(e)) throw new Error(`overlay: "${e}" is a built-in kind`);
  if (typeof t != "function") throw new Error("overlay: draw hook must be a function");
  pi.set(e, t);
}
function Ro(e = {}) {
  const t = Number.isFinite(e.scale) && e.scale > 0 ? e.scale : 1, n = e.offsetX || 0, r = e.offsetY || 0;
  return { s: t, x: (s) => (s + 0.5) * t + n, y: (s) => (s + 0.5) * t + r };
}
function td(e, t, n = {}, r = {}) {
  var m, w, h, g;
  const s = vr(n), i = Ro(r), a = Io(e, t, s), o = [], l = [], c = Array.isArray(r.reserve) ? r.reserve.slice() : [];
  let u = 0, d = 0;
  const f = a.filter(({ p: x, faded: _ }) => !_ && typeof x.label == "string" && x.label).length, y = s.labels === "on" || s.labels === "auto" && f <= s.labelLimit, p = /* @__PURE__ */ new Map();
  for (const { p: x } of a) {
    let _ = NaN;
    if (x.k === "rect" || x.k === "rrect" ? _ = Math.min(Math.abs(Number(x.w)), Math.abs(Number(x.h))) : x.k === "circle" && (_ = 2 * Number(x.r)), Number.isFinite(_) && _ > 0) {
      const k = _ * i.s, C = p.get(x.id);
      p.set(x.id, C === void 0 ? k : Math.min(C, k));
    }
  }
  const b = (x, _) => {
    const k = Number(x.r) > 0 ? Number(x.r) : _, C = p.get(x.id);
    return C === void 0 ? k : Math.max(2, Math.min(k, C * 0.2));
  };
  for (const { p: x, faded: _ } of a) {
    const k = Lo(x, e, s), C = s.highlight !== null && x.id === s.highlight, E = x.st === "ng";
    let $ = (Number((m = x.style) == null ? void 0 : m.width) > 0 ? Number(x.style.width) : 1.5) * s.lineScale;
    E && ($ *= 1.6), C && ($ += 2);
    const T = {
      id: x.id,
      color: k,
      width: $,
      dash: E ? [6, 3] : (w = x.style) != null && w.dash ? pd(x.style.dash) : null,
      alpha: _ ? 0.35 : Number.isFinite((h = x.style) == null ? void 0 : h.alpha) ? hd(x.style.alpha) : 1,
      fill: Kn((g = x.style) == null ? void 0 : g.fill, s.palette),
      highlight: C
    }, S = o.length;
    let A = null;
    const M = (z) => Number(x[z]), Y = (...z) => z.every(Number.isFinite);
    switch (x.k) {
      case "point": {
        if (!Y(M("x"), M("y"))) break;
        const z = i.x(M("x")), N = i.y(M("y"));
        o.push({ op: "marker", x: z, y: N, mk: x.mk || "dot", r: b(x, 5), ...T }), A = { x: z + 7, y: N - 7, align: "left" };
        break;
      }
      case "points": {
        const z = qr(x.pts);
        if (!z) break;
        for (let N = 0; N < z.length; N += 2)
          o.push({
            op: "marker",
            x: i.x(z[N]),
            y: i.y(z[N + 1]),
            mk: x.mk || "dot",
            r: Number(x.r) > 0 ? Number(x.r) : 3,
            ...T
          });
        z.length && (A = { x: i.x(z[0]) + 6, y: i.y(z[1]) - 6, align: "left" });
        break;
      }
      case "line": {
        if (!Y(M("x0"), M("y0"), M("x1"), M("y1"))) break;
        const z = i.x(M("x0")), N = i.y(M("y0")), H = i.x(M("x1")), ce = i.y(M("y1"));
        o.push({ op: "line", x0: z, y0: N, x1: H, y1: ce, arrow: !!x.arrow, ...T }), A = { x: (z + H) / 2, y: (N + ce) / 2 - 6, align: "center" };
        break;
      }
      case "polyline": {
        const z = qr(x.pts);
        if (!z || z.length < 4) break;
        const N = z.map((H, ce) => ce % 2 ? i.y(H) : i.x(H));
        o.push({ op: "path", pts: N, closed: !!x.closed, ...T }), A = { x: N[0], y: N[1] - 6, align: "left" };
        break;
      }
      case "rect": {
        if (!Y(M("x"), M("y"), M("w"), M("h"))) break;
        const z = i.x(M("x")), N = i.y(M("y"));
        o.push({ op: "rect", x: z, y: N, w: M("w") * i.s, h: M("h") * i.s, ...T }), A = { x: z, y: N - 4, align: "left" };
        break;
      }
      case "rrect": {
        if (!Y(M("cx"), M("cy"), M("w"), M("h"), M("a"))) break;
        const z = Math.cos(M("a")), N = Math.sin(M("a")), H = M("w") / 2, ce = M("h") / 2, ye = [];
        for (const [kt, jn] of [[-H, -ce], [H, -ce], [H, ce], [-H, ce]])
          ye.push(i.x(M("cx") + kt * z - jn * N), i.y(M("cy") + kt * N + jn * z));
        o.push({ op: "path", pts: ye, closed: !0, ...T }), A = { x: ye[0], y: ye[1] - 4, align: "left" };
        break;
      }
      case "circle":
      case "arc": {
        if (!Y(M("cx"), M("cy"), M("r"))) break;
        const z = x.k === "arc" && Y(M("a0"), M("a1")), N = i.x(M("cx")), H = i.y(M("cy")), ce = M("r") * i.s;
        o.push({ op: "circle", cx: N, cy: H, r: ce, a0: z ? M("a0") : 0, a1: z ? M("a1") : Math.PI * 2, ...T }), A = { x: N, y: H - ce - 4, align: "center" };
        break;
      }
      case "text": {
        if (!Y(M("x"), M("y")) || typeof x.text != "string") break;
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
        const z = pi.get(x.k);
        if (z)
          try {
            const N = z(x, { map: (H, ce) => ({ x: i.x(H), y: i.y(ce) }), scale: i.s, ...T, faded: _ });
            if (Array.isArray(N)) for (const H of N) ft(H) && H.op && o.push({ ...T, ...H });
          } catch {
          }
      }
    }
    if (o.length === S) {
      d++;
      continue;
    }
    if (u++, y && A && !_ && typeof x.label == "string" && x.label) {
      const z = sd(A, (E ? "✕ " : "") + x.label, r, c, s.labels === "auto" && !C);
      z && l.push({ ...z, color: k, id: x.id, highlight: C });
    }
  }
  return { ops: o.concat(l), drawn: u, skipped: d };
}
const nd = 15;
function rd(e) {
  return Math.ceil(e.length * 6.4) + 10;
}
function sd(e, t, n, r, s) {
  const i = rd(t), a = nd, o = e.align === "center" ? e.x - i / 2 : e.align === "right" ? e.x - i : e.x;
  for (const l of [0, a + 6]) {
    let c = o, u = e.y + l;
    Number.isFinite(n.width) && n.width > 0 && (c = Math.max(0, Math.min(c, n.width - i))), Number.isFinite(n.height) && n.height > 0 ? u = Math.max(a, Math.min(u, n.height)) : u = Math.max(a, u);
    const d = { x: c, y: u - a, w: i, h: a };
    if (!(s && r.some((f) => d.x < f.x + f.w && f.x < d.x + d.w && d.y < f.y + f.h && f.y < d.y + d.h)))
      return r.push(d), { op: "label", x: c, y: u, align: "left", text: t };
  }
  return null;
}
function id(e, t, n = as) {
  for (const r of t) {
    if (e.save(), e.globalAlpha = r.alpha ?? 1, r.op === "label") {
      ld(e, r, n), e.restore();
      continue;
    }
    if (r.op === "text") {
      e.font = "12px system-ui, sans-serif", e.textAlign = r.align || "left", e.textBaseline = "middle", e.lineWidth = 3, e.strokeStyle = n.halo, e.strokeText(r.text, r.x, r.y), e.fillStyle = r.color, e.fillText(r.text, r.x, r.y), e.restore();
      continue;
    }
    e.beginPath(), ad(e, r), r.fill && (e.fillStyle = r.fill, e.globalAlpha = (r.alpha ?? 1) * 0.25, e.fill(), e.globalAlpha = r.alpha ?? 1), e.lineJoin = "round", e.lineCap = "round", e.setLineDash([]), e.strokeStyle = n.halo, e.lineWidth = r.width + 2, e.stroke(), e.setLineDash(r.dash || []), e.strokeStyle = r.color, e.lineWidth = r.width, e.stroke(), r.op === "line" && r.arrow && od(e, r), e.restore();
  }
}
function ad(e, t) {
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
function od(e, t) {
  const n = Math.atan2(t.y1 - t.y0, t.x1 - t.x0), r = 6 + t.width * 2;
  e.setLineDash([]), e.beginPath(), e.moveTo(t.x1, t.y1), e.lineTo(t.x1 - r * Math.cos(n - 0.45), t.y1 - r * Math.sin(n - 0.45)), e.moveTo(t.x1, t.y1), e.lineTo(t.x1 - r * Math.cos(n + 0.45), t.y1 - r * Math.sin(n + 0.45)), e.stroke();
}
function ld(e, t, n) {
  e.font = `${t.highlight ? "600 " : ""}11px system-ui, sans-serif`, e.textBaseline = "bottom";
  const r = e.measureText(t.text).width, s = 4, i = 15;
  let a = t.align === "center" ? t.x - r / 2 - s : t.align === "right" ? t.x - r - 2 * s : t.x;
  const o = t.y;
  e.fillStyle = n.labelBg, cd(e, a, o - i, r + 2 * s, i, 3), e.fill(), e.fillStyle = t.color, e.fillRect(a, o - i, 2, i), e.fillStyle = n.labelFg, e.textAlign = "left", e.fillText(t.text, a + s, o - 2);
}
function cd(e, t, n, r, s, i) {
  e.beginPath(), e.moveTo(t + i, n), e.arcTo(t + r, n, t + r, n + s, i), e.arcTo(t + r, n + s, t, n + s, i), e.arcTo(t, n + s, t, n, i), e.arcTo(t, n, t + r, n, i), e.closePath();
}
function ud(e, t, n, r, s = {}, i = {}, a = 6) {
  const o = vr(s), l = Number.isFinite(i.scale) && i.scale > 0 ? i.scale : 1, c = a / l, u = Io(e, t, o);
  for (let d = u.length - 1; d >= 0; d--) {
    const { p: f, faded: y } = u[d];
    if (!y && dd(f, n, r, c))
      return f.id;
  }
  return null;
}
function dd(e, t, n, r) {
  const s = (i) => Number(e[i]);
  switch (e.k) {
    case "point":
      return Math.hypot(t - s("x"), n - s("y")) <= r + (Number(e.r) > 0 ? Number(e.r) : 0);
    case "points": {
      const i = qr(e.pts) || [];
      for (let a = 0; a < i.length; a += 2) if (Math.hypot(t - i[a], n - i[a + 1]) <= r) return !0;
      return !1;
    }
    case "line":
      return hs(t, n, s("x0"), s("y0"), s("x1"), s("y1")) <= r;
    case "polyline": {
      const i = qr(e.pts) || [];
      if (e.closed && i.length >= 6 && md(t, n, i)) return !0;
      const a = i.length;
      for (let o = 0; o + 3 < a; o += 2) if (hs(t, n, i[o], i[o + 1], i[o + 2], i[o + 3]) <= r) return !0;
      return !!(e.closed && a >= 4 && hs(t, n, i[a - 2], i[a - 1], i[0], i[1]) <= r);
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
function fd(e, t, n) {
  const r = Ro(e);
  return { x: (t - (e.offsetX || 0)) / r.s - 0.5, y: (n - (e.offsetY || 0)) / r.s - 0.5 };
}
function ft(e) {
  return !!e && typeof e == "object" && !Array.isArray(e) && !ArrayBuffer.isView(e);
}
function Hi(e) {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}
function hd(e) {
  return e < 0 ? 0 : e > 1 ? 1 : e;
}
function qr(e) {
  if (!Array.isArray(e) || e.length % 2) return null;
  for (const t of e) if (!Number.isFinite(t)) return null;
  return e;
}
function pd(e) {
  return Array.isArray(e) ? e.filter(Number.isFinite) : e === "dash" ? [6, 4] : e === "dot" ? [1.5, 3] : null;
}
function hs(e, t, n, r, s, i) {
  const a = s - n, o = i - r, l = a * a + o * o, c = l > 0 ? Math.max(0, Math.min(1, ((e - n) * a + (t - r) * o) / l)) : 0;
  return Math.hypot(e - (n + c * a), t - (r + c * o));
}
function md(e, t, n) {
  let r = !1;
  for (let s = 0, i = n.length - 2; s < n.length; i = s, s += 2) {
    const a = n[s], o = n[s + 1], l = n[i], c = n[i + 1];
    o > t != c > t && e < (l - a) * (t - o) / (c - o) + a && (r = !r);
  }
  return r;
}
const vd = {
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
}, Po = `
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
`, gd = `
  :host { position:absolute; inset:0; display:block; pointer-events:none; }
  :host([interactive]) canvas { pointer-events:auto; cursor:crosshair; }
  canvas { position:absolute; inset:0; width:100%; height:100%; display:block; }
  .legend { position:absolute; left:6px; top:6px; right:6px; pointer-events:none; }
` + Po;
var Pe, Se, $n, dr, Ft, At, fr, rn, ae, zo, Or, Ir, Ps, Lr, jo, Fo;
class Do extends HTMLElement {
  // an attached <xi-overlay-legend> (outside the image)
  constructor() {
    super();
    R(this, ae);
    R(this, Pe, null);
    R(this, Se, {});
    R(this, $n, null);
    R(this, dr, null);
    R(this, Ft, null);
    R(this, At, 0);
    R(this, fr, null);
    // legend: null = auto (collapsed below 520 px wide)
    R(this, rn, null);
    const n = this.attachShadow({ mode: "open" }), r = document.createElement("style");
    r.textContent = gd, this.canvas = document.createElement("canvas"), this.legendEl = document.createElement("div"), this.legendEl.className = "legend", this.legendEl.hidden = !0, this.legendEl.setAttribute("role", "toolbar"), this.legendEl.setAttribute("aria-label", "Overlay"), n.append(r, this.canvas, this.legendEl), this.canvas.addEventListener("click", (s) => P(this, ae, Fo).call(this, s));
  }
  connectedCallback() {
    typeof ResizeObserver < "u" && !v(this, Ft) && (O(this, Ft, new ResizeObserver(() => this.render())), v(this, Ft).observe(this)), this.render();
  }
  disconnectedCallback() {
    var n;
    (n = v(this, Ft)) == null || n.disconnect(), O(this, Ft, null);
  }
  attributeChangedCallback() {
    this.render();
  }
  set overlay(n) {
    O(this, Pe, n && Array.isArray(n.groups) ? n : Oo(n)), this.render();
  }
  get overlay() {
    return v(this, Pe);
  }
  set frame(n) {
    this.overlay = n;
  }
  set target(n) {
    O(this, dr, n == null ? null : String(n)), this.render();
  }
  get target() {
    var n;
    return v(this, dr) ?? this.getAttribute("target") ?? ((n = rr(v(this, Pe))) == null ? void 0 : n.target) ?? null;
  }
  set options(n) {
    O(this, Se, { ...n || {} }), this.render();
  }
  get options() {
    return { ...v(this, Se), layers: { ...v(this, Se).layers || {} }, roles: { ...v(this, Se).roles || {} } };
  }
  setOptions(n = {}) {
    const r = { ...v(this, Se), ...n };
    n.layers && (r.layers = { ...v(this, Se).layers || {}, ...n.layers }), n.roles && (r.roles = { ...v(this, Se).roles || {}, ...n.roles }), O(this, Se, r), this.render();
  }
  set view(n) {
    O(this, $n, n || null), this.render();
  }
  get view() {
    return P(this, ae, Ir).call(this);
  }
  describe() {
    return ed(v(this, Pe), this.target, P(this, ae, Or).call(this));
  }
  /** Render the legend into an external <xi-overlay-legend> instead of over the
   *  image, so it can never cover prims or labels. null = back inside. */
  attachLegend(n) {
    O(this, rn, n || null), this.render();
  }
  get externalLegend() {
    return v(this, rn);
  }
  hitTest(n, r) {
    if (!v(this, Pe)) return null;
    const s = this.getBoundingClientRect(), i = P(this, ae, Ir).call(this), a = fd(i, n - s.left, r - s.top);
    return ud(v(this, Pe), this.target, a.x, a.y, P(this, ae, Or).call(this), i);
  }
  render() {
    if (v(this, At)) return;
    const n = () => {
      O(this, At, 0), P(this, ae, Lr).call(this), P(this, ae, Ps).call(this);
    };
    typeof requestAnimationFrame == "function" && this.isConnected ? O(this, At, requestAnimationFrame(n)) : n();
  }
  /** Synchronous paint (tests / screenshots). Returns { drawn, skipped }. */
  paintNow() {
    return v(this, At) && (cancelAnimationFrame == null || cancelAnimationFrame(v(this, At)), O(this, At, 0)), P(this, ae, Lr).call(this), P(this, ae, Ps).call(this);
  }
}
Pe = new WeakMap(), Se = new WeakMap(), $n = new WeakMap(), dr = new WeakMap(), Ft = new WeakMap(), At = new WeakMap(), fr = new WeakMap(), rn = new WeakMap(), ae = new WeakSet(), zo = function() {
  const n = { ...as };
  if (typeof getComputedStyle != "function" || !this.isConnected) return n;
  const r = getComputedStyle(this);
  for (const [s, i] of Object.entries(vd)) {
    const a = r.getPropertyValue(i).trim();
    a && (n[s] = a);
  }
  return n;
}, Or = function() {
  return vr({ ...v(this, Se), palette: { ...P(this, ae, zo).call(this), ...v(this, Se).palette || {} } });
}, Ir = function() {
  const n = this.clientWidth || 0, r = this.clientHeight || 0;
  if (v(this, $n)) return { width: n, height: r, ...v(this, $n) };
  const s = rr(v(this, Pe), this.target);
  return { scale: s && s.w > 0 && n > 0 ? n / s.w : 1, offsetX: 0, offsetY: 0, width: n, height: r };
}, Ps = function() {
  var f;
  const n = this.canvas, r = this.clientWidth, s = this.clientHeight, i = typeof devicePixelRatio == "number" && devicePixelRatio > 0 ? devicePixelRatio : 1, a = Math.max(1, Math.round(r * i)), o = Math.max(1, Math.round(s * i));
  n.width !== a && (n.width = a), n.height !== o && (n.height = o);
  const l = (f = n.getContext) == null ? void 0 : f.call(n, "2d");
  if (!l) return { drawn: 0, skipped: 0 };
  if (l.setTransform(1, 0, 0, 1, 0, 0), l.clearRect(0, 0, n.width, n.height), !v(this, Pe)) return { drawn: 0, skipped: 0 };
  l.setTransform(i, 0, 0, i, 0, 0);
  const c = P(this, ae, Or).call(this), u = P(this, ae, Ir).call(this);
  if (!v(this, rn) && !this.legendEl.hidden && this.legendEl.getBoundingClientRect) {
    const y = this.getBoundingClientRect(), p = this.legendEl.getBoundingClientRect(), b = [...this.legendEl.children].map((m) => m.getBoundingClientRect());
    p.width > 0 && (u.reserve = b.map((m) => ({ x: m.left - y.left, y: m.top - y.top, w: m.width, h: m.height })));
  }
  const d = td(v(this, Pe), this.target, c, u);
  return id(l, d.ops, c.palette), this.dataset.drawn = String(d.drawn), this.dataset.skipped = String(d.skipped), { drawn: d.drawn, skipped: d.skipped };
}, Lr = function() {
  const n = v(this, rn);
  n && (this.legendEl.hidden = !0, this.legendEl.replaceChildren());
  const r = n ? n.container : this.legendEl;
  if (r.hidden = !n && !this.hasAttribute("legend") || !v(this, Pe), n && (n.hidden = r.hidden), r.hidden) {
    r.replaceChildren();
    return;
  }
  const s = n || this, i = this.describe(), a = v(this, Se), o = (d, f, y, p, b) => {
    const m = document.createElement("button");
    if (m.type = "button", m.className = d, m.setAttribute("aria-pressed", String(!!y)), b) {
      const w = document.createElement("i");
      w.style.background = b, m.append(w);
    }
    return m.append(f), m.addEventListener("click", (w) => {
      w.stopPropagation(), p(), P(this, ae, jo).call(this);
    }), m;
  }, l = v(this, fr) ?? (s.clientWidth === 0 || s.clientWidth >= 520), c = document.createElement("button");
  if (c.type = "button", c.className = "sum", c.setAttribute("aria-expanded", String(l)), c.title = l ? "Hide overlay options" : "Show overlay options", c.append(`${i.objects.length} obj`), i.status.ng) {
    const d = document.createElement("b");
    d.className = "ng", d.textContent = ` · ${i.status.ng} NG`, c.append(d);
  }
  a.ngOnly && !l && c.append(" · NG only"), c.append(l ? " ◂" : " ▸"), c.addEventListener("click", (d) => {
    d.stopPropagation(), O(this, fr, !l), P(this, ae, Lr).call(this);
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
}, jo = function() {
  this.dispatchEvent(new CustomEvent("overlay-options", { detail: { options: this.options }, bubbles: !0, composed: !0 }));
}, Fo = function(n) {
  var s;
  if (!this.hasAttribute("interactive")) return;
  const r = this.hitTest(n.clientX, n.clientY);
  this.setOptions({ highlight: r !== null && r === v(this, Se).highlight ? null : r }), this.dispatchEvent(new CustomEvent("overlay-pick", {
    detail: { id: r, seq: (s = v(this, Pe)) == null ? void 0 : s.seq, x: n.clientX, y: n.clientY },
    bubbles: !0,
    composed: !0
  }));
}, Q(Do, "observedAttributes", ["target", "legend"]);
var Bt;
class bd extends HTMLElement {
  constructor() {
    super();
    R(this, Bt, null);
    const n = this.attachShadow({ mode: "open" }), r = document.createElement("style");
    r.textContent = ":host{display:block}:host([hidden]){display:none}" + Po, this.container = document.createElement("div"), this.container.className = "legend", this.container.setAttribute("role", "toolbar"), this.container.setAttribute("aria-label", "Overlay"), n.append(r, this.container);
  }
  set layer(n) {
    var r, s;
    v(this, Bt) !== n && ((r = v(this, Bt)) == null || r.attachLegend(null), O(this, Bt, n || null), (s = v(this, Bt)) == null || s.attachLegend(this));
  }
  get layer() {
    return v(this, Bt);
  }
}
Bt = new WeakMap();
typeof customElements < "u" && !customElements.get("xi-overlay-legend") && customElements.define("xi-overlay-legend", bd);
typeof customElements < "u" && !customElements.get("xi-overlay-layer") && customElements.define("xi-overlay-layer", Do);
var yd = /* @__PURE__ */ ne('<span class="ico svelte-1v6o256" aria-hidden="true"> </span>'), xd = /* @__PURE__ */ ne("<button><!> <!></button>");
const wd = {
  hash: "svelte-1v6o256",
  code: ".xi-button.svelte-1v6o256 {display:inline-flex;align-items:center;gap:0.4em;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.35em 0.9em;border:1px solid transparent;border-radius:var(--xi-radius, 3px);background:var(--xi-btn-bg, #3b82f6);color:var(--xi-btn-fg, #fff);cursor:pointer;}.xi-button.svelte-1v6o256:hover {background:var(--xi-btn-hover-bg, #2f6fe0);}.xi-button.svelte-1v6o256:focus-visible {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:2px;}.xi-button.secondary.svelte-1v6o256 {background:var(--xi-btn-secondary-bg, #444);color:var(--xi-btn-secondary-fg, #fff);}.xi-button.secondary.svelte-1v6o256:hover {background:var(--xi-btn-secondary-hover-bg, #4f4f4f);}.xi-button.svelte-1v6o256:disabled {opacity:0.5;cursor:default;}.ico.svelte-1v6o256 {font-size:0.9em;line-height:1;}"
};
function _d(e, t) {
  ge(t, !0), _e(e, wd);
  let n = L(t, "secondary", 7, !1), r = L(t, "disabled", 7, !1), s = L(t, "icon", 7, "");
  const i = { add: "＋", play: "▶", "debug-stop": "■", stop: "■" }, a = /* @__PURE__ */ Yt(() => s() ? i[s()] ?? "" : "");
  var o = {
    get secondary() {
      return n();
    },
    set secondary(y = !1) {
      n(y), I();
    },
    get disabled() {
      return r();
    },
    set disabled(y = !1) {
      r(y), I();
    },
    get icon() {
      return s();
    },
    set icon(y = "") {
      s(y), I();
    }
  }, l = xd();
  let c;
  var u = W(l);
  {
    var d = (y) => {
      var p = yd(), b = W(p, !0);
      F(p), Z(() => de(b, D(a))), ee(y, p);
    };
    wt(u, (y) => {
      D(a) && y(d);
    });
  }
  var f = J(u, 2);
  return wo(f, t, "default", {}), F(l), Z(() => {
    c = ui(l, 1, "xi-button svelte-1v6o256", null, c, { secondary: n() }), l.disabled = r();
  }), ee(e, l), be(o);
}
customElements.define("xi-button", ke(
  _d,
  {
    secondary: { reflect: !0, type: "Boolean" },
    disabled: { reflect: !0, type: "Boolean" },
    icon: {}
  },
  ["default"],
  [],
  { mode: "open" }
));
var kd = /* @__PURE__ */ ne("<span><!></span>");
const Ed = {
  hash: "svelte-e9efnj",
  code: ".xi-badge.svelte-e9efnj {display:inline-flex;align-items:center;font:var(--xi-font, 11px system-ui, sans-serif);font-size:0.85em;line-height:1;padding:0.2em 0.55em;border-radius:var(--xi-radius, 3px);background:var(--xi-badge-bg, #4d4d4d);color:var(--xi-badge-fg, #fff);white-space:nowrap;}.xi-badge.counter.svelte-e9efnj {border-radius:999px;padding:0.2em 0.6em;}"
};
function Td(e, t) {
  ge(t, !0), _e(e, Ed);
  let n = L(t, "variant", 7, "");
  var r = {
    get variant() {
      return n();
    },
    set variant(o = "") {
      n(o), I();
    }
  }, s = kd();
  let i;
  var a = W(s);
  return wo(a, t, "default", {}), F(s), Z(() => i = ui(s, 1, "xi-badge svelte-e9efnj", null, i, { counter: n() === "counter" })), ee(e, s), be(r);
}
customElements.define("xi-badge", ke(Td, { variant: { reflect: !0 } }, ["default"], [], { mode: "open" }));
var Cd = /* @__PURE__ */ ne('<div class="xi-trace svelte-1m1z2sd"><span class="lbl"> </span> <canvas class="svelte-1m1z2sd"></canvas> <span class="val svelte-1m1z2sd"> </span></div>');
const Sd = {
  hash: "svelte-1m1z2sd",
  code: ".xi-trace.svelte-1m1z2sd {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}canvas.svelte-1m1z2sd {width:120px;height:28px;display:block;}.val.svelte-1m1z2sd {min-width:3em;text-align:right;font-variant-numeric:tabular-nums;}"
};
function Nd(e, t) {
  ge(t, !0), _e(e, Sd);
  let n = L(t, "key", 7, ""), r = L(t, "label", 7, ""), s = L(t, "max", 7, 60);
  const i = t.$$host;
  let a, o = /* @__PURE__ */ st(null), l = /* @__PURE__ */ st($t([]));
  function c() {
    if (!a) return;
    const g = a.getContext && a.getContext("2d");
    if (!g) return;
    const x = a.width = a.clientWidth || 120, _ = a.height = a.clientHeight || 28;
    if (g.clearRect(0, 0, x, _), D(l).length < 2) return;
    const k = Math.min(...D(l)), C = Math.max(...D(l)), E = C - k || 1;
    g.beginPath(), D(l).forEach(($, T) => {
      const S = T / (D(l).length - 1) * (x - 2) + 1, A = _ - 2 - ($ - k) / E * (_ - 4);
      T ? g.lineTo(S, A) : g.moveTo(S, A);
    }), g.strokeStyle = getComputedStyle(i).getPropertyValue("--xi-accent") || "#3b82f6", g.lineWidth = 1.5, g.stroke();
  }
  function u(g) {
    const x = g && g[n()];
    x && (He(o, x.value, !0), typeof x.value == "number" && Number.isFinite(x.value) && (He(l, [...D(l), x.value].slice(-s()), !0), c()), i.dispatchEvent(new CustomEvent("sample", { detail: { value: x.value }, bubbles: !0, composed: !0 })));
  }
  ss(() => {
    i.update = u, Object.defineProperty(i, "latest", { get: () => D(o), configurable: !0 }), Object.defineProperty(i, "history", { get: () => D(l).slice(), configurable: !0 }), c();
  });
  const d = (g) => g == null ? "—" : typeof g == "number" ? Number.isInteger(g) ? g : g.toFixed(3) : String(g);
  var f = {
    get key() {
      return n();
    },
    set key(g = "") {
      n(g), I();
    },
    get label() {
      return r();
    },
    set label(g = "") {
      r(g), I();
    },
    get max() {
      return s();
    },
    set max(g = 60) {
      s(g), I();
    }
  }, y = Cd(), p = W(y), b = W(p, !0);
  F(p);
  var m = J(p, 2);
  fi(m, (g) => a = g, () => a);
  var w = J(m, 2), h = W(w, !0);
  return F(w), F(y), Z(
    (g) => {
      de(b, r() || n()), de(h, g);
    },
    [() => d(D(o))]
  ), ee(e, y), be(f);
}
customElements.define("xi-trace", ke(Nd, { key: {}, label: {}, max: { type: "Number" } }, [], [], { mode: "open" }));
function Ee(e, t) {
  this.b = e, this.o = t || 0, this.dv = new DataView(e.buffer, e.byteOffset, e.byteLength);
}
Ee.prototype.u8 = function() {
  return this.b[this.o++];
};
Ee.prototype.u16 = function() {
  const e = this.dv.getUint16(this.o, !1);
  return this.o += 2, e;
};
Ee.prototype.u32 = function() {
  const e = this.dv.getUint32(this.o, !1);
  return this.o += 4, e;
};
Ee.prototype.u64 = function() {
  const e = this.dv.getUint32(this.o, !1), t = this.dv.getUint32(this.o + 4, !1);
  return this.o += 8, e * 4294967296 + t;
};
Ee.prototype.str = function(e) {
  const t = new TextDecoder().decode(this.b.subarray(this.o, this.o + e));
  return this.o += e, t;
};
Ee.prototype.bin = function(e) {
  const t = this.b.subarray(this.o, this.o + e);
  return this.o += e, t;
};
Ee.prototype.i8 = function() {
  const e = this.dv.getInt8(this.o);
  return this.o += 1, e;
};
Ee.prototype.i16 = function() {
  const e = this.dv.getInt16(this.o, !1);
  return this.o += 2, e;
};
Ee.prototype.i32 = function() {
  const e = this.dv.getInt32(this.o, !1);
  return this.o += 4, e;
};
Ee.prototype.i64 = function() {
  const e = this.dv.getInt32(this.o, !1), t = this.dv.getUint32(this.o + 4, !1);
  return this.o += 8, e * 4294967296 + t;
};
Ee.prototype.f32 = function() {
  const e = this.dv.getFloat32(this.o, !1);
  return this.o += 4, e;
};
Ee.prototype.f64 = function() {
  const e = this.dv.getFloat64(this.o, !1);
  return this.o += 8, e;
};
Ee.prototype.arr = function(e) {
  const t = new Array(e);
  for (let n = 0; n < e; n++) t[n] = this.read();
  return t;
};
Ee.prototype.map = function(e) {
  const t = {};
  for (let n = 0; n < e; n++) {
    const r = this.read();
    t[r] = this.read();
  }
  return t;
};
Ee.prototype.read = function() {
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
const Ad = 8;
function $d(e) {
  if (!(e instanceof Uint8Array) || e.length < 8) throw new Error("blob too short");
  if (e[0] !== 88 || e[1] !== 66 || e[2] !== 68 || e[3] !== 49) throw new Error("bad blob magic");
  const t = (e[4] | e[5] << 8 | e[6] << 16 | e[7] << 24) >>> 0;
  if (8 + t > e.length) throw new Error("blob desc_len overrun");
  const n = 8 + t + 63 & -64;
  if (n > e.length) throw new Error("blob payload_off out of range");
  const r = e.subarray(8, 8 + t), s = new Ee(r, 0).read();
  if (!s || typeof s != "object") throw new Error("blob descriptor is not a map");
  return { t: s.t, desc: s, descBytes: r, payload: e.subarray(n) };
}
function Md(e) {
  const t = e && e.frame || {}, n = {}, r = [], s = [];
  for (const i in t) {
    const a = t[i];
    if (!Array.isArray(a) || a.length !== 2) continue;
    const o = a[0], l = a[1];
    if (o !== Ad) {
      n[i] = l;
      continue;
    }
    if (l instanceof Uint8Array) {
      let c;
      try {
        c = $d(l);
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
function Bo(e) {
  if (!e || e.length < 5 || e[0] !== 88 || e[1] !== 69 || e[2] !== 88 || e[3] !== 49) return null;
  let t;
  try {
    t = new Ee(e, 4).read();
  } catch (n) {
    return console.warn("XEX1 decode failed", n), null;
  }
  return t && t.v === 3 ? Md(t) : t;
}
const Ui = ["ran", "ok", "ng", "error"], Od = "<async>", Id = "<root>", Vi = (e, t) => `${e}:${t | 0}`;
function Ld(e) {
  const t = e.files || [], n = (e.scopes || []).map(([b, m], w) => ({ i: w, name: b, parent: m < 0 ? null : m })), r = (b) => {
    const m = [];
    for (let w = b; w != null && w >= 0; w = n[w].parent) m.unshift(n[w]);
    return m;
  };
  for (const b of n)
    b.chain = r(b.i), b.tpl = b.chain.map((m) => m.name).join("/");
  const s = (e.sites || []).map(([b, m, w, h], g) => ({
    i: g,
    f: t[b],
    l: m,
    name: w,
    scope: h < 0 ? null : h,
    key: Vi(t[b], m),
    dup: 1
  })), i = /* @__PURE__ */ new Map();
  for (const b of s) {
    const m = `${b.scope}|${b.name}`;
    i.has(m) || i.set(m, []), i.get(m).push(b);
  }
  for (const b of i.values())
    b.sort((m, w) => m.f < w.f ? -1 : m.f > w.f ? 1 : m.l - w.l), b.forEach((m, w) => {
      m.dup = w + 1;
    });
  const a = (b) => b.dup > 1 ? `${b.name}#${b.dup}` : b.name;
  for (const b of s) {
    const m = b.scope == null ? [] : n[b.scope].chain;
    b.tpl = [...m.map((w) => w.name), a(b)].join("/");
  }
  const o = (b, m) => b == null ? "" : n[b].chain.map((w, h) => w.name === Od ? w.name : `${w.name}[${m[h]}]`).join("/") + "/", l = (e.steps || []).map(([b, m, w, h, g, x], _) => {
    const k = s[b], C = o(k.scope, m);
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
      s: Ui[x] ?? "ran",
      path: C + a(k) + (w > 1 ? `~${w}` : ""),
      prefix: C
    };
  }), c = (e.csites || []).map(([b, m, w, h, g], x) => ({ i: x, f: t[b], l: m, name: w, code: h, unit: g, key: Vi(t[b], m) })), u = (e.checks || []).map(([b, m, w, h, g, x], _) => {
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
      ok: !!x,
      path: `${C ? C.path : Id}:${k.name}`
    };
  }), d = (e.vals || []).map(([b, m, w]) => {
    var h;
    return { step: b, path: (h = l[b]) == null ? void 0 : h.path, k: m, v: w };
  }), f = (e.shows || []).map(([b, m, w, h, g]) => {
    var x;
    return { step: b, path: (x = l[b]) == null ? void 0 : x.path, k: m, t: w, w: h, h: g };
  }), y = (e.iters || []).map(([b, m, w, h]) => ({
    scope: b,
    tpl: n[b].tpl,
    chain: m,
    label: w ?? null,
    s: Ui[h] ?? "ran",
    prefix: o(b, m)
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
const Wo = "xi.steps";
function Rd(e) {
  if (typeof e == "string")
    try {
      const t = JSON.parse(e);
      return t && t.schema === "xi.trace/1" ? Pd(t) : !t || t.v !== 1 || !Array.isArray(t.steps) ? void 0 : t;
    } catch {
      return;
    }
}
function Pd(e) {
  const t = Ld(e), n = [...t.steps].sort((s, i) => s.t0 - i.t0 || s.i - i.i).map((s) => {
    const i = { p: s.path, f: s.f, l: s.l, s: s.s === "ng" || s.s === "error" ? "ng" : "ok" };
    return s.s === "error" && (i.x = 1), i;
  }), r = { v: 1, run: t.run, steps: n };
  return t.crashed && (r.x = 1), t.trunc && (r.trunc = 1), r;
}
function Dd(e) {
  return Rd(e && e.trace);
}
const zd = [88, 69, 88, 49];
function jd(e, t = Wo) {
  let n;
  if (e instanceof Uint8Array) n = e;
  else if (e instanceof ArrayBuffer) n = new Uint8Array(e);
  else if (e && ArrayBuffer.isView(e)) n = new Uint8Array(e.buffer, e.byteOffset, e.byteLength);
  else return;
  if (n.length < 8) return;
  for (let s = 0; s < 4; s++) if (n[s] !== zd[s]) return;
  if (!Fd(n.subarray(0, 512), t)) return;
  let r;
  try {
    r = Bo(n);
  } catch {
    return;
  }
  if (!(!r || r.channel !== t))
    return Dd(r.values);
}
function Fd(e, t) {
  const n = t.length;
  e: for (let r = 0; r + n <= e.length; r++) {
    for (let s = 0; s < n; s++) if (e[r + s] !== t.charCodeAt(s)) continue e;
    return !0;
  }
  return !1;
}
const Ho = (e) => String(e || "").replace(/\\/g, "/").toLowerCase(), Uo = (e) => {
  const t = String(e || "").replace(/\\/g, "/");
  return t.slice(t.lastIndexOf("/") + 1);
}, Bd = (e, t) => `${Ho(e)}:${t | 0}`;
function Ds(e) {
  return e && e.x === 1 ? e.steps.find((t) => t.x === 1) : void 0;
}
class Wd {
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
    const n = Ho(t);
    return this.files.has(n) || this.files.set(n, this.files.size), this.files.get(n);
  }
  _site(t, n, r, s = !1) {
    const i = String(t ?? ""), a = r | 0, o = Bd(n, a);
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
    return Ds(this.crash);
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
      base: Uo(s.file),
      line: s.line,
      sites: s.sites.size,
      status: t.get(s.path) || "none",
      threw: n.has(s.path)
    }));
  }
}
const Hd = "zh-TW";
function gr(e) {
  return /^zh\b/i.test(String(e || "").trim()) ? "zh-TW" : "en";
}
const Ud = {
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
}, Vd = {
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
}, Xi = { "zh-TW": Ud, en: Vd }, Xd = (e) => e === "zh-TW" || e === "en" ? e : gr(e), Gd = (e) => e && typeof e == "object" && typeof e.key == "string";
function Ze(e, t, n) {
  const r = Xd(e), s = Xi[r][t] ?? Xi[Hd][t];
  return s == null ? t : n ? s.replace(/\{(\w+)\}/g, (i, a) => {
    if (!(a in n)) return i;
    const o = n[a];
    return Gd(o) ? Ze(r, o.key, o.args) : String(o ?? "");
  }) : s;
}
const Gi = /* @__PURE__ */ new WeakMap(), zs = (e) => {
  const t = e && e.ws;
  if (!t) return "";
  let n = Gi.get(t);
  return n || (n = "web-" + Math.random().toString(36).slice(2), Gi.set(t, n)), n;
};
let qd = 0;
const Yd = () => Math.random().toString(36).slice(2, 10), Kd = `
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
`, Jd = { ok: "✓", ng: "✕", none: "–" };
class Zd extends HTMLElement {
  static get observedAttributes() {
    return ["lang"];
  }
  attributeChangedCallback(t, n, r) {
    t === "lang" && n !== r && (this._builtVersion = -1, this._schedule());
  }
  /** The UI language: the `lang` attribute, else navigator.language (zh-* → zh-TW, else en). */
  get locale() {
    return gr(this.getAttribute("lang") || globalThis.navigator && globalThis.navigator.language || "en");
  }
  _t(t, n) {
    return Ze(this.locale, t, n);
  }
  constructor() {
    super(), this._model = new Wd(), this._offs = [], this._client = null, this._owner = "xi-step-map#" + ++qd + "-" + Yd(), this._subscribedOn = null, this._conn = "none", this._stale = !1, this._note = null, this._builtVersion = -1, this._btns = /* @__PURE__ */ new Map(), this._raf = 0;
    const t = this.attachShadow({ mode: "open" });
    t.innerHTML = `<style>${Kd}</style><div class="wrap">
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
    return this.getAttribute("channel") || Wo;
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
          session: zs(t)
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
      session: zs(t)
    })).catch(() => {
    }));
  }
  // ---- data ----------------------------------------------------------------
  /** A raw binary frame; returns true when it was an xi.steps trace. */
  feedFrame(t) {
    const n = jd(t, this.channel);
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
      f.className = `node ${d.status}` + (d.threw ? " threw" : ""), f.querySelector(".ic").textContent = Jd[d.status];
      const y = this._t(`hmi.${d.status}`) + (d.threw ? this._t("hmi.threw") : "");
      f.title = `${d.path} — ${y}
${d.file}:${d.line}`, f.setAttribute("aria-label", `${d.path}: ${y}`);
    }
    const s = n ? n.steps.filter((d) => d.s === "ng" && d.x !== 1).length : 0, i = Ds(n), a = (d, f) => this._t(d, f);
    this._runEl.textContent = n ? a("hmi.run", { run: n.run, n: n.steps.length }) + (n.x === 1 ? i ? a("hmi.threwIn", { step: i.p }) : a("hmi.threwBefore") : s ? a("hmi.ngCount", { n: s }) : a("hmi.allOk")) : a("hmi.noRun");
    const o = this._stale ? this._conn === "open" ? ["stale", "staleWaiting"] : ["down", "downStale"] : this._conn === "closed" ? ["down", "down"] : this._conn === "open" ? n ? ["live", "live"] : ["waiting", "waiting"] : n ? ["live", "fed"] : ["waiting", this._client ? "connecting" : "noSource"];
    this._pill.className = `pill ${o[0]}`, this._pill.textContent = a(`hmi.pill.${o[1]}`), this._wrap.classList.toggle("stale", this._stale);
    const l = this._note ? a(this._note.key, this._note.args) : "";
    this._noteEl.textContent = l + (n && n.trunc ? (l ? " · " : "") + a("hmi.trunc") : "");
    const c = t.bannerCrash(), u = Ds(c);
    this._crashEl.classList.toggle("on", !!c), this._crashEl.textContent = c ? a("hmi.crash", { run: c.run, where: u ? a("hmi.crashIn", { step: u.p, file: Uo(u.f), line: u.l }) : a("hmi.threwBefore") }) : "";
  }
  _build(t) {
    this._builtVersion = this._model.version, this._btns.clear();
    const n = this.ownerDocument || document;
    if (this._body.replaceChildren(), !t.length) {
      const i = n.createElement("div");
      i.className = "empty", i.innerHTML = this._t("hmi.empty", { channel: qi(this.channel), sink: qi(this.sink) }), this._body.appendChild(i);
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
const qi = (e) => String(e).replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
customElements.get("xi-step-map") || customElements.define("xi-step-map", Zd);
const Qd = 4003, ef = /\d+\.\d+\.\d+/, Vo = /single-client-busy|connection-limit/i;
function Yi(e, t) {
  const n = e && typeof e.code == "number" ? e.code : null, r = e && e.reason || "";
  return t && t.busy ? { busy: !0, code: n, reason: t.reason || "connection-limit" } : n === Qd || Vo.test(r) ? { busy: !0, code: n, reason: r || "connection-limit" } : { busy: !1, code: n, reason: r };
}
class wh {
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
          busy: u && u.statusCode === 503 && Vo.test(d || "")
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
        const u = Yi(c, a);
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
        this._emit("close", Yi(c, a));
      }, s.onopen = async () => {
        i = !0, this._emit("open", { url: this.url });
        try {
          if (t.checkVersion) {
            const c = await this.cmd("version"), u = c && c.version, d = t.checkVersion === !0 ? ef : t.checkVersion;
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
class _h {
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
function tf(e) {
  return e && typeof e == "object" && !Array.isArray(e) ? { ...e, type: "status" } : { type: "status", value: e };
}
function nf(e) {
  return !!(e && e.type === "exchange" && e.cmd);
}
const Ki = "__xi_vscode_state__";
function rf(e = {}) {
  const { client: t, instance: n, onSend: r } = e, s = e.win || globalThis;
  if (!t || typeof t.exchange != "function")
    throw new Error("createVsCodeApi: opts.client needs an exchange(instance, cmd) method");
  if (!n) throw new Error("createVsCodeApi: opts.instance (the panel's instance id) is required");
  return {
    // The panel's ONLY outbound channel. Non-exchange messages are ignored (the
    // real host bridge only forwards exchange; other verbs are host details).
    postMessage(i) {
      if (nf(i)) {
        if (r)
          try {
            r(i.cmd);
          } catch {
          }
        Promise.resolve().then(() => t.exchange(n, i.cmd)).then((a) => s.postMessage(tf(a), "*")).catch((a) => s.postMessage({ type: "status", error: String(a && a.message || a) }, "*"));
      }
    },
    getState() {
      try {
        const i = s.sessionStorage && s.sessionStorage.getItem(Ki);
        return i ? JSON.parse(i) : null;
      } catch {
        return null;
      }
    },
    setState(i) {
      try {
        s.sessionStorage && s.sessionStorage.setItem(Ki, JSON.stringify(i));
      } catch {
      }
      return i;
    }
  };
}
function kh(e = {}) {
  const t = e.win || globalThis, n = rf(e), r = t.acquireVsCodeApi;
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
const Ji = [1, 0, 0, 0, 1, 0];
function er([e, t, n, r, s, i], [a, o]) {
  return [e * a + t * o + n, r * a + s * o + i];
}
function Xo(e) {
  if (!Array.isArray(e) || e.length !== 6 || !e.every(Number.isFinite)) return null;
  const [t, n, r, s, i, a] = e, o = t * i - n * s;
  if (!o || !Number.isFinite(o)) return null;
  const l = [i / o, -n / o, (n * a - i * r) / o, -s / o, t / o, (s * r - t * a) / o];
  return l.every(Number.isFinite) ? l : null;
}
function sf({ follow: e, target: t = "frame" }, n, r) {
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
  return Xo(i) ? i : null;
}
const mi = {
  rect: ["x", "y", "w", "h"],
  rrect: ["cx", "cy", "w", "h", "a"],
  circle: ["cx", "cy", "r"],
  line: ["x0", "y0", "x1", "y1"],
  point: ["x", "y"]
};
function Go(e) {
  var t;
  if (e.shape === "poly") {
    const n = e.pts;
    if (n.length < 6 || n.length % 2 || !n.every(Number.isFinite)) return !1;
    let r = 0;
    for (let s = 0, i = n.length - 2; s < n.length; i = s, s += 2)
      r += n[i] * n[s + 1] - n[s] * n[i + 1];
    return Number.isFinite(r) && r !== 0;
  }
  return (t = mi[e.shape]) != null && t.every((n) => Number.isFinite(e[n])) ? e.shape === "line" ? e.x0 !== e.x1 || e.y0 !== e.y1 : e.shape === "circle" ? e.r > 0 : e.shape === "point" || e.w > 0 && e.h > 0 : !1;
}
const js = ([e, t], n) => [e * Math.cos(n) - t * Math.sin(n), e * Math.sin(n) + t * Math.cos(n)], sr = ([e, t], [n, r]) => [e + n, t + r], Rr = ([e, t], [n, r]) => [e - n, t - r], qo = ([e, t], [n, r]) => [(e + n) / 2, (t + r) / 2], Fs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
function Yo(e) {
  switch (e.shape) {
    case "point":
      return [[e.x, e.y]];
    case "line":
      return [[e.x0, e.y0], [e.x1, e.y1]];
    case "poly":
      return Array.from({ length: e.pts.length / 2 }, (t, n) => e.pts.slice(2 * n, 2 * n + 2));
    case "circle":
      return Array.from({ length: 128 }, (t, n) => sr([e.cx, e.cy], js([e.r, 0], Math.PI * n / 64)));
    default: {
      const t = e.shape === "rect" ? [e.x + e.w / 2, e.y + e.h / 2] : [e.cx, e.cy];
      return Fs.map(([n, r]) => sr(t, js([n * e.w / 2, r * e.h / 2], e.a ?? 0)));
    }
  }
}
function Zi(e, t, n) {
  const r = Yo(e).map((o) => er(t, o)), s = e.shape === "circle" || e.shape === "rrect" ? er(t, [e.cx, e.cy]) : r.reduce(sr, [0, 0]).map((o) => o / r.length), i = { move: s };
  e.shape === "circle" ? i.radius = r[0] : e.shape !== "point" && r.forEach((o, l) => i[l] = o);
  let a;
  if (e.shape === "rrect") {
    const o = qo(r[0], r[1]), l = Rr(o, s);
    i.rotate = sr(o, l.map((c) => c * 26 / (n * Math.hypot(...l)))), a = [...o, ...i.rotate];
  }
  return { points: r, handles: i, stem: a };
}
function Qi(e, t, n, r, s) {
  if (n[0] === r[0] && n[1] === r[1]) return e;
  const i = Xo(s), a = Rr(er(i, r), er(i, n)), o = { ...e };
  if (t === "move")
    if (e.shape === "poly") o.pts = e.pts.map((l, c) => l + a[c % 2]);
    else for (const l of mi[e.shape])
      l.includes("x") && (o[l] += a[0]), l.includes("y") && (o[l] += a[1]);
  else if (t === "rotate") {
    const l = (c) => {
      const [u, d] = Rr(er(i, c), [e.cx, e.cy]);
      return Math.atan2(d, u);
    };
    o.a += l(r) - l(n);
  } else if (t === "radius")
    o.r = Math.hypot(e.r + a[0], a[1]);
  else {
    const l = Number(t), c = Yo(e), u = sr(c[l], a);
    if (e.shape === "poly")
      o.pts = [...e.pts], o.pts.splice(2 * l, 2, ...u);
    else if (e.shape === "line")
      [o["x" + l], o["y" + l]] = u;
    else {
      const d = c[(l + 2) % 4], [f, y] = js(Rr(u, d), -(e.a ?? 0));
      o.w = f * Fs[l][0], o.h = y * Fs[l][1];
      const [p, b] = qo(u, d);
      e.shape === "rect" ? (o.x = p - o.w / 2, o.y = b - o.h / 2) : (o.cx = p, o.cy = b);
    }
  }
  return Go(o) ? o : e;
}
function af(e, { doc: t, client: n, instance: r, state: s, pushDef: i }) {
  var jn;
  const a = e.bind.split("."), o = () => a.reduce((j, X) => j[X], s), l = t.createElement("section");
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
  const u = (j) => c.querySelector(j), d = u(".stage"), f = u("canvas"), y = u("xi-overlay-layer"), p = u("output"), b = u("[role=alert]"), m = /* @__PURE__ */ new Map(), w = /* @__PURE__ */ new Map();
  let h = o(), g, x, _, k = Ji;
  const C = e.follow ?? h.follow, E = e.target ?? h.target ?? "frame";
  u("strong").textContent = e.label || e.bind, u("span").textContent = E + " · " + h.shape;
  const $ = "Not following: no pose", T = "No usable pose for this image: the ROI is drawn and edited in raw image coordinates.";
  p.textContent = C ? $ : "Waiting for image", C && (p.title = T), u(".space").textContent = C ? "Template pixels" : "Image pixels", p.toggleAttribute("data-warning", !!C);
  const S = () => d.getBoundingClientRect().width / g.projection.w, A = (j) => {
    const X = d.getBoundingClientRect();
    return [(j.clientX - X.left) / S() - 0.5, (j.clientY - X.top) / S() - 0.5];
  };
  function M(j) {
    if (Go(j)) {
      h = j;
      const X = (fe, Ie) => Ie === a.length ? h : { ...fe, [a[Ie]]: X(fe[a[Ie]], Ie + 1) }, re = a[0], G = X(s[re], 1);
      i(re, G).then(async (fe) => {
        if (fe || s[re] !== G) return;
        b.textContent = "Could not save geometry.";
        const Ie = await n.getInstanceDef(r).catch(() => null);
        Ie && s[re] === G && (s[re] = Ie[re], h = o(), H(h));
      }), b.textContent = "";
    } else b.textContent = "Invalid geometry. Check dimensions and vertices.";
    H(h);
  }
  const Y = h.shape === "poly";
  u(".numbers").classList.toggle("poly", Y);
  let z;
  for (const j of Y ? h.pts.keys() : mi[h.shape]) {
    const X = t.createElement("label"), re = t.createElement("input");
    X.textContent = Y ? "xy"[j % 2] + Math.floor(j / 2) : j === "a" ? "a (rad)" : j, re.type = "number", re.step = "any", re.addEventListener("change", () => {
      const G = { ...h };
      Y ? (G.pts = [...h.pts], G.pts[j] = re.valueAsNumber) : G[j] = re.valueAsNumber, M(G), re.value = String(Y ? h.pts[j] : h[j]);
    }), X.append(re), Y && j % 2 === 0 && (z = t.createElement("div"), z.className = "vertex", u(".numbers").append(z)), (Y ? z : u(".numbers")).append(X), w.set(j, re);
  }
  function N(j) {
    const X = t.createElement("button");
    X.type = "button", X.dataset.handle = j, X.title = j, X.setAttribute("aria-label", "ROI " + j), X.onpointerdown = (G) => {
      _ || G.button !== 0 || (X.setPointerCapture(G.pointerId), _ = { pointer: G.pointerId, start: A(G) });
    };
    const re = (G) => Qi(h, j, _.start, A(G), k);
    return X.onpointermove = (G) => {
      (_ == null ? void 0 : _.pointer) === G.pointerId && H(re(G));
    }, X.onpointerup = X.onpointercancel = X.onlostpointercapture = (G) => {
      if ((_ == null ? void 0 : _.pointer) !== G.pointerId) return;
      const fe = G.type === "pointerup" ? re(G) : h;
      _ = null, fe !== h ? M(fe) : H(h), x && ce(x);
    }, X.onkeydown = (G) => {
      const fe = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[G.key];
      if (!fe || _) return;
      G.preventDefault();
      const Ie = Zi(h, k, S()).handles[j];
      M(Qi(h, j, Ie, [Ie[0] + fe[0], Ie[1] + fe[1]], k));
    }, d.append(X), m.set(j, X), X;
  }
  function H(j) {
    for (const [Gt, gn] of w)
      (c.activeElement !== gn || _) && (gn.value = String(Number((Y ? j.pts[Gt] : j[Gt]).toFixed(6))));
    if (!g || !S()) return;
    const { points: X, handles: re, stem: G } = Zi(j, k, S()), { w: fe, h: Ie } = g.projection, wi = [], _i = (Gt, gn) => wi.push({
      k: "polyline",
      id: "edit",
      role: "roi",
      layer: "edit",
      pts: Gt,
      closed: gn,
      style: { stroke: "#46e5fc", width: 2 }
    });
    X.length > 1 && _i(X.flat(), j.shape !== "line"), G && _i(G, !1), y.overlay = { meta: { layers: [{ id: "edit" }] }, groups: [{ target: "img", w: fe, h: Ie, prims: wi }] };
    for (const [Gt, [gn, hl]] of Object.entries(re)) {
      const ki = m.get(Gt) || N(Gt);
      ki.style.left = (gn + 0.5) * 100 / fe + "%", ki.style.top = (hl + 0.5) * 100 / Ie + "%";
    }
  }
  function ce(j) {
    if (_) {
      x = j;
      return;
    }
    x = null, g = j;
    const { w: X, h: re, crop: G = { x: 0, y: 0, w: X, h: re } } = j.projection;
    d.hidden = !1, d.style.aspectRatio = X + "/" + re, f.width = j.image.width, f.height = j.image.height, Object.assign(f.style, {
      left: 100 * G.x / X + "%",
      top: 100 * G.y / re + "%",
      width: 100 * G.w / X + "%",
      height: 100 * G.h / re + "%"
    }), f.getContext("2d").drawImage(j.image, 0, 0);
    const fe = sf({ follow: C, target: E }, j.values, j.key);
    k = fe || Ji, p.toggleAttribute("data-warning", !!C && !fe), p.textContent = C ? fe ? "Following " + C : $ : "Fixed", p.title = C && !fe ? T : "", H(h);
  }
  const ye = new ResizeObserver(() => {
    _ || H(h);
  });
  ye.observe(d);
  const kt = (jn = n.onLiveFrame) == null ? void 0 : jn.call(n, r, (j) => {
    var re, G;
    const X = (G = (re = j.values["plet/xi.overlay/meta"]) == null ? void 0 : re.settings) == null ? void 0 : G.target;
    (j.key === E || j.key === "img" && (!X || X === E)) && ce(j);
  });
  return H(h), {
    el: l,
    update() {
      _ || (h = o(), H(h));
    },
    destroy() {
      kt == null || kt(), ye.disconnect();
    }
  };
}
const ea = {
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
}, vi = /* @__PURE__ */ new Map();
function of(e, t) {
  vi.set(e, t);
}
function Eh(e) {
  vi.delete(e);
}
function lf(e, t, { label: n, min: r, max: s, step: i }, a) {
  const o = e.createElement(t);
  n && o.setAttribute("label", n);
  for (const [l, c] of [["min", r], ["max", s], ["step", i]])
    c != null && o.setAttribute(l, String(c));
  return o.addEventListener("change", (l) => a(l.detail.value, o)), o;
}
async function Bs(e, t) {
  const { client: n, instance: r, widgets: s } = t, i = e.ownerDocument || globalThis.document, a = await n.getInstanceDef(r) || {}, o = a.$schema;
  if (!o) return null;
  const l = {};
  for (const [h, g] of Object.entries(a))
    h !== "$schema" && h !== "$v" && h !== "$rev" && (l[h] = g);
  const c = [], u = [], d = async (h, g) => {
    l[h] = g;
    try {
      await n.setInstanceDef(r, { ...l });
    } catch {
      return !1;
    }
    return e.dispatchEvent(new CustomEvent("xi-change", { detail: { key: h, value: g }, bubbles: !0 })), !0;
  }, f = (h, g) => {
    g.span && (h.style.gridColumn = `span ${g.span}`), g.rows && (h.style.gridRow = `span ${g.rows}`);
  }, y = (h, g) => {
    if (h) {
      if (h.type === "control") return w(h, g);
      if (h.type === "tabs" || h.children && h.children.some((x) => x.type === "tab"))
        return p(h, g);
      if (h.type === "grid") return b(h, g);
      if (h.type === "section") return m(h, g);
      for (const x of h.children || []) y(x, g);
    }
  }, p = (h, g) => {
    const x = (h.children || []).filter((E) => E.type === "tab"), _ = i.createElement("div");
    _.className = "xi-tabs";
    const k = i.createElement("div");
    k.className = "xi-tabbar";
    const C = [];
    x.forEach((E, $) => {
      const T = i.createElement("button");
      T.className = "xi-tab", T.type = "button", T.textContent = E.title || `Tab ${$ + 1}`;
      const S = i.createElement("div");
      S.className = "xi-tabpanel", S.style.display = $ === 0 ? "" : "none", $ === 0 && T.classList.add("active"), T.addEventListener("click", () => {
        C.forEach((A, M) => {
          A.panel.style.display = M === $ ? "" : "none", A.btn.classList.toggle("active", M === $);
        });
      });
      for (const A of E.children || []) y(A, S);
      k.appendChild(T), _.appendChild(S), C.push({ btn: T, panel: S });
    }), _.insertBefore(k, _.firstChild), g.appendChild(_);
  }, b = (h, g) => {
    const x = i.createElement("div");
    x.className = "xi-grid", x.style.display = "grid", x.style.gridTemplateColumns = `repeat(${h.columns || 12}, 1fr)`;
    for (const _ of h.children || []) y(_, x);
    g.appendChild(x);
  }, m = (h, g) => {
    const x = i.createElement("section");
    if (x.className = "xi-section", h.collapsed && (x.dataset.collapsed = "1"), h.title) {
      const k = i.createElement("h3");
      k.className = "xi-section-title", k.textContent = h.title, x.appendChild(k);
    }
    const _ = i.createElement("div");
    _.className = "xi-section-body";
    for (const k of h.children || []) y(k, _);
    x.appendChild(_), f(x, h), g.appendChild(x);
  }, w = (h, g) => {
    const x = h.widget, _ = s && x in s ? s[x] : vi.get(x) ?? (x === "geom" ? af : void 0);
    if (typeof _ == "function") {
      const T = _(h, { doc: i, client: n, instance: r, state: l, pushDef: d }), S = T && T.el ? T : { el: T };
      if (!S.el) return;
      f(S.el, h), g.appendChild(S.el), S.update && c.push({ update: S.update }), S.destroy && u.push(S.destroy);
      return;
    }
    const k = typeof _ == "string";
    if (!k && (x === "title" || x === "label")) {
      const T = i.createElement(x === "title" ? "h4" : "p");
      T.className = x === "title" ? "xi-title" : "xi-label", T.textContent = h.label || "", f(T, h), g.appendChild(T);
      return;
    }
    if (!k && x === "divider") {
      const T = i.createElement("hr");
      T.className = "xi-divider", g.appendChild(T);
      return;
    }
    if (!k && x === "readout") {
      const T = i.createElement("div");
      T.className = "xi-readout";
      const S = i.createElement("div");
      S.className = "xi-readout-k", S.textContent = h.label || h.key || "";
      const A = i.createElement("div");
      A.className = "xi-readout-v", A.textContent = String(l[h.key] ?? ""), T.appendChild(S), T.appendChild(A), f(T, h), h.key && c.push({ el: A, key: h.key, readout: !0 }), g.appendChild(T);
      return;
    }
    if (!k && x === "view") {
      const T = i.createElement("div");
      T.className = "xi-view", h.channel && (T.dataset.channel = h.channel), h.label && T.setAttribute("label", h.label), f(T, h), g.appendChild(T);
      return;
    }
    if (!k && x === "button") {
      const T = i.createElement("button");
      T.className = "xi-button", T.type = "button", T.textContent = h.label || h.command || "", T.addEventListener("click", () => {
        n.exchangeInstance && n.exchangeInstance(r, { command: h.command });
      }), f(T, h), g.appendChild(T);
      return;
    }
    if (!k && x === "range") {
      const T = i.createElement("xi-range");
      h.label && T.setAttribute("label", h.label);
      for (const [A, M] of [["min", h.min], ["max", h.max], ["step", h.step]])
        M != null && T.setAttribute(A, String(M));
      h.sem && T.setAttribute("data-sem", h.sem), T.addEventListener("change", (A) => {
        const { low: M, high: Y } = A.detail || {};
        h.key && M != null && (l[h.key] = M), h.key2 && Y != null && (l[h.key2] = Y), d(h.key, l[h.key]);
      });
      const S = i.createElement("div");
      S.className = "xi-control", S.appendChild(T), f(S, h), g.appendChild(S), h.key in l && (T.low = l[h.key]), h.key2 in l && (T.high = l[h.key2]), c.push({ el: T, key: h.key, key2: h.key2, range: !0 });
      return;
    }
    if (!k && !(x in ea)) {
      const T = i.createElement("div");
      T.className = "xi-missing", T.style.cssText = "border:1px dashed #d97706;border-radius:6px;padding:8px 10px;font-size:12px;opacity:.85", T.textContent = `⚠ no component for widget "${x}"` + (h.key ? ` (key: ${h.key})` : "") + ` — wire it with registerWidget("${x}", …)`, f(T, h), g.appendChild(T);
      return;
    }
    const C = k ? _ : ea[x], E = lf(i, C, {
      label: h.label,
      min: h.min,
      max: h.max,
      step: h.step
    }, (T) => d(h.key, T));
    h.sem && E.setAttribute("data-sem", h.sem), C !== `xi-${x}` && E.setAttribute("data-widget", x), x === "numpad" && E.setAttribute("numpad", "");
    const $ = i.createElement("div");
    $.className = "xi-control", $.appendChild(E), f($, h), g.appendChild($), h.options != null && (E.options = h.options), h.key in l && (E.value = l[h.key]), c.push({ el: E, key: h.key });
  };
  return e.innerHTML = "", y(o, e), {
    async refresh() {
      const h = await n.getInstanceDef(r) || {};
      for (const [g, x] of Object.entries(h))
        g !== "$schema" && g !== "$v" && g !== "$rev" && (l[g] = x);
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
const gi = "1.0.0";
function Ws(e) {
  const t = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(String(e ?? "").trim());
  return t && { n: [+t[1], +t[2], +t[3]], pre: t[4] };
}
const nt = (e, t) => e[0] - t[0] || e[1] - t[1] || e[2] - t[2];
function cf(e, t) {
  const n = Ws(e), r = Ws(t);
  if (!n || !r) return (n ? 1 : 0) - (r ? 1 : 0);
  const s = nt(n.n, r.n);
  return s || n.pre === r.pre ? s : !n.pre || !r.pre ? n.pre ? -1 : 1 : n.pre.localeCompare(r.pre, "en", { numeric: !0 });
}
function uf(e, t = gi) {
  var s;
  const n = (s = Ws(t)) == null ? void 0 : s.n, r = String(e ?? "").trim().split(/\s+/);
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
const ta = (e) => {
  if (typeof e != "string") return e;
  try {
    return JSON.parse(e);
  } catch {
    return e;
  }
};
function Ko({ client: e, instance: t }) {
  return Object.freeze({
    hostApi: gi,
    instance: t,
    client: Object.freeze({
      getInstanceDef: async (n) => ta(await e.getInstanceDef(n)),
      setInstanceDef: (n, r) => e.setInstanceDef(n, r),
      exchangeInstance: async (n, r) => ta(await (e.exchangeInstance ? e.exchangeInstance(n, r) : e.exchange(n, r)))
    })
  });
}
function df(e, t = gi) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    n.has(r.name) || n.set(r.name, { candidates: [], problems: [], warning: "" });
    const s = n.get(r.name), i = r.error || !r.pletApi && "it does not say which host API it needs (pletApi)" || !uf(r.pletApi, t) && `needs host API ${r.pletApi}, this client has ${t}`;
    i ? s.problems.push(Yr(`${Pr(r)}: ${i}`)) : s.candidates.push(r);
  }
  for (const r of n.values()) {
    const s = r.candidates;
    s.sort((i, a) => cf(a.version, i.version)), s.length > 1 && (r.warning = `More than one package brings the plet "${s[0].name}". Using ${Pr(s[0])}; not used: ${s.slice(1).map(Pr).join(", ")}.`);
  }
  return n;
}
const Yr = (e) => String(e).replace(/[.\s]*$/, "."), Pr = (e) => `${e.name}${e.version ? " " + e.version : ""}${e.package ? ` (package ${e.package})` : ""}`;
async function ff(e, t) {
  const { pluginlets: n = [], source: r, onMissing: s, onWarning: i = (m) => console.warn(`[pluginlet] ${m}`) } = t, a = e.ownerDocument || globalThis.document, o = Ko(t), l = t.registry || await hf();
  let c = /* @__PURE__ */ new Map(), u = "";
  if (r && n.length)
    try {
      c = df(await r.list());
    } catch (m) {
      u = `The plets of the packages could not be read: ${kr(m)}`;
    }
  async function d(m, w) {
    const { candidates: h = [], problems: g = [], warning: x } = c.get(m) ?? {}, _ = [...g];
    x && i(x);
    const k = h.map((E) => ({
      what: Pr(E),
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
      i(E), w.prepend(Jo(a, E));
    };
    for (const { what: E, load: $ } of k) {
      const T = a.createElement("div");
      w.appendChild(T);
      try {
        const S = await (await $())(T, o);
        return _.length && C(`${_.join(" ")} Using ${E} instead.`), S || T.remove(), { panel: S };
      } catch (S) {
        T.remove(), _.push(`${E} failed: ${kr(S)}`);
      }
    }
    return _.length || (s == null || s(m), _.push(`No UI for the plet "${m}" was found.`, u || (r == null ? void 0 : r.note) || "")), C(_.filter(Boolean).join(" ")), { failed: !0 };
  }
  const f = n.map((m) => {
    const w = a.createElement("div");
    return w.className = "xi-plet", w.dataset.pluginlet = m, e.appendChild(w), w;
  }), y = await Promise.all(n.map((m, w) => d(m, f[w]))), p = [], b = [];
  return y.forEach((m, w) => {
    m.panel ? p.push({ name: n[w], panel: m.panel }) : m.failed ? b.push(n[w]) : f[w].firstChild || f[w].remove();
  }), {
    mounted: p,
    failed: b,
    // One plet's error must not stop the others.
    async refresh() {
      var m;
      for (const { name: w, panel: h } of p)
        try {
          await ((m = h.refresh) == null ? void 0 : m.call(h));
        } catch (g) {
          i(`${w}.refresh(): ${kr(g)}`);
        }
    },
    destroy() {
      var m;
      for (const { name: w, panel: h } of p)
        try {
          (m = h.destroy) == null || m.call(h);
        } catch (g) {
          i(`${w}.destroy(): ${kr(g)}`);
        }
      e.innerHTML = "";
    }
  };
}
const kr = (e) => Yr((e == null ? void 0 : e.message) ?? e);
function Jo(e, t) {
  const n = e.createElement("div");
  return n.className = "xi-plet-notice", n.setAttribute("role", "status"), n.textContent = t, n.style.cssText = "margin:0 0 10px;padding:6px 10px;border:1px solid var(--xi-border,#ccc);border-left:4px solid var(--xi-warn,#d97706);font:var(--xi-font,13px system-ui,sans-serif);overflow-wrap:anywhere", n;
}
let Wn = null;
async function hf() {
  if (Wn) return Wn;
  try {
    ({ PLUGINLET_UI: Wn } = await Promise.resolve().then(() => vh));
  } catch {
    Wn = {};
  }
  return Wn;
}
const pf = {
  slider: "xi-slider",
  number: "xi-number",
  toggle: "xi-toggle",
  radio: "xi-radio",
  dropdown: "xi-dropdown",
  text: "xi-text"
};
function Zo(e, t, n) {
  const r = pf[t.type] || "xi-number", s = e.createElement(r);
  t.label && s.setAttribute("label", t.label);
  for (const i of ["min", "max", "step"]) t[i] != null && s.setAttribute(i, String(t[i]));
  return s.addEventListener("change", (i) => n(i.detail.value, s)), s;
}
function mf(e, { section: t = "Config", tag: n = "control" } = {}) {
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
async function na(e, t) {
  const { client: n, instance: r, sectionFilter: s } = t, i = e.ownerDocument || globalThis.document, a = await n.getInstanceDef(r) || {}, o = Object.fromEntries(Object.entries(a).filter(([u]) => !u.startsWith("$"))), l = t.descriptor && t.descriptor.length ? t.descriptor : mf(a), c = [];
  e.innerHTML = "";
  for (const u of l) {
    if (s && !s(u)) continue;
    const d = i.createElement("section");
    if (d.className = "xi-section", d.dataset.tag = u.tag || "control", u.section) {
      const f = i.createElement("h3");
      f.className = "xi-section-title", f.textContent = u.section, d.appendChild(f);
    }
    for (const f of u.controls || []) {
      const y = Zo(i, f, async (b) => {
        o[f.key] = b;
        try {
          await n.setInstanceDef(r, { ...o });
        } catch {
        }
        e.dispatchEvent(new CustomEvent("xi-change", { detail: { key: f.key, value: b }, bubbles: !0 }));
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
function Th(e, t) {
  const { client: n, params: r, section: s = "Parameters", values: i = {} } = t, a = e.ownerDocument || globalThis.document, o = vf(r), l = { ...i };
  for (const d of o) !(d.key in l) && d.default !== void 0 && (l[d.key] = d.default);
  const c = [];
  e.innerHTML = "";
  const u = a.createElement("section");
  if (u.className = "xi-section", u.dataset.tag = "param", s) {
    const d = a.createElement("h3");
    d.className = "xi-section-title", d.textContent = s, u.appendChild(d);
  }
  for (const d of o) {
    const f = Zo(a, d, async (p) => {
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
const gf = `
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
async function bf(e, t) {
  var y;
  if (!((y = t.pluginlets) != null && y.length)) return await Bs(e, t) || na(e, t);
  const n = e.ownerDocument || globalThis.document, r = e.appendChild(n.createElement("style"));
  r.textContent = gf, e.classList.add("xi-panel");
  const [s, i, a] = [0, 0, 0].map(() => e.appendChild(n.createElement("div")));
  let o = null;
  const l = (p) => s.replaceChildren(...p ? [Jo(n, p)] : []), c = Ko(t), u = {
    ...c.client,
    async setInstanceDef(p, b) {
      var m;
      try {
        const w = await c.client.setInstanceDef(p, b);
        return l(""), w;
      } catch (w) {
        throw l(Yr(`Not saved: ${(w == null ? void 0 : w.message) ?? w}`)), (m = o == null ? void 0 : o.refresh) == null || m.call(o), w;
      }
    }
  }, d = { ...t, client: u }, f = await ff(i, d);
  if (o = f, !f.mounted.length)
    try {
      o = await Bs(a, d) || await na(a, d), a.firstChild || (a.textContent = "This instance has no settings to show.");
    } catch (p) {
      l(Yr(`The settings could not be read: ${(p == null ? void 0 : p.message) ?? p}`));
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
const ra = -(2n ** 63n), sa = 2n ** 63n - 1n, ia = 2n ** 64n - 1n, yf = 64, xf = 2146959360, wf = 0;
class _f {
  constructor(t, n) {
    this.code = t, this.data = n;
  }
}
class Qo extends Error {
  constructor(t) {
    super(t), this.name = new.target.name;
  }
}
class el extends Qo {
}
class kf extends el {
}
class Mt extends Qo {
}
class Hn extends Mt {
}
class Ef extends Mt {
}
class aa extends Mt {
}
class oa extends Mt {
}
class Tf extends Mt {
}
new TextEncoder();
function la(e, t) {
  const n = Number(e >> 32n & 0xffffffffn), r = Number(e & 0xffffffffn);
  t.u32(n), t.u32(r);
}
function ca(e, t) {
  if (t.u8(203), Number.isNaN(e)) {
    t.u32(xf), t.u32(wf);
    return;
  }
  const n = new DataView(new ArrayBuffer(8));
  n.setFloat64(0, e, !1), t.bytes(new Uint8Array(n.buffer));
}
function Cf(e, { maxDepth: t = yf, allowExt: n = [] } = {}) {
  const r = new Nf(e, t, new Set(n)), s = r.readValue(0);
  if (r.off !== r.b.length)
    throw new Ef(`${r.b.length - r.off} trailing byte(s) after the top-level value`);
  return s;
}
const Sf = new TextDecoder("utf-8", { fatal: !1 });
class Nf {
  constructor(t, n, r) {
    this.b = t, this.dv = new DataView(t.buffer, t.byteOffset, t.byteLength), this.off = 0, this.maxDepth = n, this.allowExt = r;
  }
  _remaining() {
    return this.b.length - this.off;
  }
  _need(t) {
    if (t < 0 || this.off + t > this.b.length)
      throw new Hn(`need ${t} byte(s) at offset ${this.off} but only ${this._remaining()} remain`);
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
    if (t > this.maxDepth) throw new aa(`nesting exceeded maxDepth=${this.maxDepth}`);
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
        throw new Mt("0xc1 is not a valid msgpack byte");
      default:
        throw new Mt(`unsupported msgpack byte 0x${n.toString(16)}`);
    }
  }
  _readStr(t) {
    const n = this._need(t);
    return Sf.decode(this.b.subarray(n, n + t));
  }
  _readBin(t) {
    const n = this._need(t);
    return this.b.slice(n, n + t);
  }
  _readExt(t) {
    const n = Number(this._int(1)), r = this._need(t);
    if (!this.allowExt.has(n)) throw new Tf(`ext type ${n} rejected (not in allowExt)`);
    return new _f(n, this.b.slice(r, r + t));
  }
  _readArray(t, n) {
    if (t > this._remaining())
      throw new Hn(`array claims ${t} element(s) but only ${this._remaining()} byte(s) remain`);
    const r = new Array(t);
    for (let s = 0; s < t; s++) r[s] = this.readValue(n + 1);
    return r;
  }
  _readMap(t, n) {
    if (t > Math.floor(this._remaining() / 2))
      throw new Hn(`map claims ${t} pair(s) but only ${this._remaining()} byte(s) remain`);
    const r = {};
    for (let s = 0; s < t; s++) {
      const i = this.readValue(n + 1);
      if (typeof i != "string") throw new oa(`canonical map keys must be string, got ${typeof i}`);
      r[i] = this.readValue(n + 1);
    }
    return r;
  }
  // ---- transcode: read one value, re-emit canonically, preserving type ----
  transcodeValue(t, n) {
    if (t > this.maxDepth) throw new aa(`nesting exceeded maxDepth=${this.maxDepth}`);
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
      Un(this._strBytes(r & 31), n);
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
        ps(this._readBin(Number(this._uint(1))), n);
        return;
      case 197:
        ps(this._readBin(Number(this._uint(2))), n);
        return;
      case 198:
        ps(this._readBin(Number(this._uint(4))), n);
        return;
      case 202: {
        const s = this._need(4);
        ca(this.dv.getFloat32(s, !1), n);
        return;
      }
      case 203: {
        const s = this._need(8);
        ca(this.dv.getFloat64(s, !1), n);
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
        Un(this._strBytes(Number(this._uint(1))), n);
        return;
      case 218:
        Un(this._strBytes(Number(this._uint(2))), n);
        return;
      case 219:
        Un(this._strBytes(Number(this._uint(4))), n);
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
        throw new Mt("0xc1 is not a valid msgpack byte");
      default:
        throw new Mt(`unsupported msgpack byte 0x${r.toString(16)}`);
    }
    throw new el("the default canonical writer cannot emit ext types");
  }
  _strBytes(t) {
    const n = this._need(t);
    return this.b.slice(n, n + t);
  }
  _transArray(t, n, r) {
    if (t > this._remaining())
      throw new Hn(`array claims ${t} element(s) but only ${this._remaining()} byte(s) remain`);
    r.u8(221), r.u32(t);
    for (let s = 0; s < t; s++) this.transcodeValue(n + 1, r);
  }
  _transMap(t, n, r) {
    if (t > Math.floor(this._remaining() / 2))
      throw new Hn(`map claims ${t} pair(s) but only ${this._remaining()} byte(s) remain`);
    r.u8(223), r.u32(t);
    for (let s = 0; s < t; s++) {
      const i = this._u8();
      let a;
      if (i >= 160 && i <= 191) a = this._strBytes(i & 31);
      else if (i === 217) a = this._strBytes(Number(this._uint(1)));
      else if (i === 218) a = this._strBytes(Number(this._uint(2)));
      else if (i === 219) a = this._strBytes(Number(this._uint(4)));
      else throw new oa(`canonical map keys must be string (marker 0x${i.toString(16)})`);
      Un(a, r), this.transcodeValue(n + 1, r);
    }
  }
}
function dt(e, t) {
  if (e >= ra && e <= sa) {
    t.u8(211);
    const n = e < 0n ? (1n << 64n) + e : e;
    la(n, t);
  } else if (e > sa && e <= ia)
    t.u8(207), la(e, t);
  else
    throw new kf(`integer ${e} is outside the canonical range [${ra}, ${ia}]`);
}
function Un(e, t) {
  t.u8(219), t.u32(e.length), t.bytes(e);
}
function ps(e, t) {
  t.u8(198), t.u32(e.length), t.bytes(e);
}
const Af = {
  u8: { size: 1, read: (e, t) => e.getUint8(t) },
  u16: { size: 2, read: (e, t) => e.getUint16(t, !0) },
  i32: { size: 4, read: (e, t) => e.getInt32(t, !0) },
  f32: { size: 4, read: (e, t) => e.getFloat32(t, !0) },
  f64: { size: 8, read: (e, t) => e.getFloat64(t, !0) }
};
function br(e) {
  if (e instanceof DataView) return e;
  if (e instanceof ArrayBuffer) return new DataView(e);
  if (ArrayBuffer.isView(e)) return new DataView(e.buffer, e.byteOffset, e.byteLength);
  throw new Error("payload must be an ArrayBuffer / TypedArray / DataView");
}
function tl(e, t, n) {
  const r = Af[t];
  if (!r) throw new Error(`readScalars: unsupported dt "${t}"`);
  const s = br(e);
  if (s.byteLength < n * r.size) throw new Error("readScalars: payload shorter than count*elem_size");
  const i = new Float64Array(n);
  for (let a = 0; a < n; a++) i[a] = r.read(s, a * r.size);
  return i;
}
function nl(e, t) {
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
function ms(e, t, n) {
  return e + (t - e) * n;
}
function ua(e, t) {
  const n = Math.min(1, Math.max(0, t)) * (e.length - 1), r = Math.floor(n), s = n - r, i = e[r], a = e[Math.min(e.length - 1, r + 1)];
  return [Math.round(ms(i[0], a[0], s)), Math.round(ms(i[1], a[1], s)), Math.round(ms(i[2], a[2], s))];
}
const $f = [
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
], Mf = [[0, 0, 131], [0, 60, 170], [5, 255, 255], [255, 255, 0], [250, 0, 0], [128, 0, 0]], da = {
  gray: (e) => {
    const t = Math.round(Math.min(1, Math.max(0, e)) * 255);
    return [t, t, t];
  },
  viridis: (e) => ua($f, e),
  jet: (e) => ua(Mf, e)
};
function Of(e, t, n, r) {
  const s = br(e);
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
function If(e, t, n, r, { range: s, colormap: i = "viridis" } = {}) {
  const a = tl(e, r, t * n), { norm: o, min: l, max: c } = nl(a, s), u = da[i] || da.viridis, d = new Uint8ClampedArray(t * n * 4);
  for (let f = 0; f < t * n; f++) {
    const [y, p, b] = u(o[f]), m = f * 4;
    d[m] = y, d[m + 1] = p, d[m + 2] = b, d[m + 3] = 255;
  }
  return { rgba: d, min: l, max: c };
}
function Lf(e, { width: t, height: n, range: r, pad: s = 2 } = {}) {
  const i = e.length, { norm: a } = nl(e, r), o = Math.max(1, t - 2 * s), l = Math.max(1, n - 2 * s), c = new Array(i);
  for (let u = 0; u < i; u++) {
    const d = s + (i === 1 ? o / 2 : u / (i - 1) * o), f = s + (1 - a[u]) * l;
    c[u] = [d, f];
  }
  return c;
}
function Rf(e) {
  const t = e.w | 0, n = e.h | 0;
  return e.n ? e.n | 0 : n === 1 ? t : t === 1 ? n : Math.max(t, n);
}
function Pf(e, { w: t = 1, h: n = 1, vw: r = t, vh: s = n } = {}) {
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
function Df(e) {
  const t = e && typeof e == "object" && !Array.isArray(e) ? e : e instanceof Map ? Object.fromEntries(e) : { value: e }, n = (r) => r === null || typeof r != "object" ? String(r) : JSON.stringify(r);
  return Object.entries(t).map(([r, s]) => [r, n(s)]);
}
function zf(e, t = 16) {
  const n = br(e), r = Math.min(t, n.byteLength), s = [];
  for (let i = 0; i < r; i++) s.push(n.getUint8(i).toString(16).padStart(2, "0"));
  return s.join(" ") + (n.byteLength > r ? " …" : "");
}
function jf(e, t) {
  const n = t ? br(t).byteLength : 0;
  return { type: e && e.t || "unknown", size: n, preview: t ? zf(t) : "" };
}
function Ff(e = {}) {
  if (e.render && rl[e.render]) return e.render;
  if (e.render === "table") return "table";
  const t = e.t, n = e.dt;
  if (t === "xi/image") {
    if (n === "u8") return "image";
    if (n === "f32" || n === "u16" || n === "f64")
      return e.h === 1 || e.w === 1 ? "profile" : "heatmap";
  }
  return "hex";
}
function Er(e, t, n) {
  const s = (e.ownerDocument || globalThis.document).createElement("canvas");
  return s.width = t, s.height = n, e.innerHTML = "", e.appendChild(s), s;
}
function fa(e, t, n, r) {
  const s = e.getContext && e.getContext("2d");
  if (!s || !s.putImageData) return !1;
  const i = e.ownerDocument || globalThis.document, a = s.createImageData ? s.createImageData(n, r) : new i.defaultView.ImageData(n, r);
  return a.data.set(t), s.putImageData(a, 0, 0), !0;
}
const rl = {
  image(e, { desc: t, payload: n }) {
    const { w: r, h: s, c: i = 1 } = t, a = Of(n, r, s, i);
    return fa(Er(e, r, s), a, r, s), { kind: "image", w: r, h: s, c: i };
  },
  heatmap(e, { desc: t, payload: n }) {
    const { w: r, h: s, dt: i = "f32" } = t, { rgba: a, min: o, max: l } = If(n, r, s, i, { range: t.range, colormap: t.colormap });
    return fa(Er(e, r, s), a, r, s), { kind: "heatmap", w: r, h: s, min: o, max: l, colormap: t.colormap || "viridis" };
  },
  profile(e, { desc: t, payload: n }) {
    const r = Rf(t), s = tl(n, t.dt || "f32", r), i = t.width || 240, a = t.height || 80, o = Lf(s, { width: i, height: a, range: t.range }), l = Er(e, i, a), c = l.getContext && l.getContext("2d");
    return c && c.beginPath && (c.strokeStyle = t.color || "#39f", c.beginPath(), o.forEach(([u, d], f) => f ? c.lineTo(u, d) : c.moveTo(u, d)), c.stroke()), { kind: "profile", n: r, points: o };
  },
  overlay(e, { desc: t, refs: n = {} }) {
    const { w: r = 1, h: s = 1 } = t, i = t.width || r, a = t.height || s, o = Pf(t.shapes, { w: r, h: s, vw: i, vh: a }), l = Er(e, i, a), c = l.getContext && l.getContext("2d");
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
        r = Cf(n instanceof Uint8Array ? n : new Uint8Array(br(n).buffer));
      } catch {
      }
    const s = Df(r ?? t), i = e.ownerDocument || globalThis.document;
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
    const r = jf(t, n), s = e.ownerDocument || globalThis.document;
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
function Ch(e, t) {
  const n = Ff(t.desc || {});
  return rl[n](e, t);
}
function Bf(e, t) {
  return { note: t, list: async () => e, url: async (n) => n.url };
}
function Wf() {
  return Bf([], "This client cannot load plets from packages yet.");
}
function Hf(e, t = {}) {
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
function Uf(e, t) {
  return { type: "viewport", channel: e, x: t.x | 0, y: t.y | 0, w: t.w | 0, h: t.h | 0 };
}
function Vf(e, t, n, r = {}) {
  if (!n) return null;
  const s = r.viewportThrottleMs ?? 100, i = document.createElement("canvas");
  i.style.width = "100%", i.style.height = "100%", i.style.display = "block", e.appendChild(i);
  const a = i.getContext("2d");
  let o = 0, l = 0, c = { x: 0, y: 0, w: 0, h: 0 }, u = 0, d = null;
  const f = () => {
    d = null, !(c.w <= 0 || c.h <= 0) && (u = ha(), n.send(Uf(t, c)));
  }, y = () => {
    if (d !== null) return;
    const C = Math.max(0, s - (ha() - u));
    d = window.setTimeout(f, C);
  };
  let p = 0;
  const b = (C, E) => {
    const $ = ++p, T = new Blob([C], { type: "image/jpeg" }), S = URL.createObjectURL(T), A = new Image();
    A.onload = () => {
      if (URL.revokeObjectURL(S), $ !== p) return;
      const M = (E == null ? void 0 : E.w) ?? (o || A.naturalWidth), Y = (E == null ? void 0 : E.h) ?? (l || A.naturalHeight);
      o !== M || l !== Y ? (o = M, l = Y, c = (E == null ? void 0 : E.crop) ?? { x: 0, y: 0, w: M, h: Y }) : E && d === null && !h && (c = E.crop), i.width = A.naturalWidth, i.height = A.naturalHeight, a.drawImage(A, 0, 0);
    }, A.onerror = () => URL.revokeObjectURL(S), A.src = S;
  }, m = (C, E, $) => {
    if (o === 0) return;
    const T = yn(c.w * $, Math.min(16, o), o), S = yn(c.h * $, Math.min(16, l), l), A = C / i.clientWidth, M = E / i.clientHeight;
    c = {
      x: yn(c.x + (c.w - T) * A, 0, o - T),
      y: yn(c.y + (c.h - S) * M, 0, l - S),
      w: T,
      h: S
    }, y();
  }, w = (C) => {
    C.preventDefault(), m(C.offsetX, C.offsetY, C.deltaY > 0 ? 1.1 : 1 / 1.1);
  };
  let h = null;
  const g = (C) => h = { x: C.clientX, y: C.clientY }, x = () => h = null, _ = (C) => {
    if (!h || o === 0) return;
    const E = (C.clientX - h.x) / i.clientWidth * c.w, $ = (C.clientY - h.y) / i.clientHeight * c.h;
    c = {
      ...c,
      x: yn(c.x - E, 0, o - c.w),
      y: yn(c.y - $, 0, l - c.h)
    }, h = { x: C.clientX, y: C.clientY }, y();
  };
  i.addEventListener("wheel", w, { passive: !1 }), i.addEventListener("mousedown", g), window.addEventListener("mouseup", x), window.addEventListener("mousemove", _);
  const k = n.onFrame(t, b);
  return () => {
    ++p, d !== null && window.clearTimeout(d), i.removeEventListener("wheel", w), i.removeEventListener("mousedown", g), window.removeEventListener("mouseup", x), window.removeEventListener("mousemove", _), k(), e.removeChild(i);
  };
}
function yn(e, t, n) {
  return e < t ? t : e > n ? n : e;
}
function ha() {
  return typeof performance < "u" ? performance.now() : Date.now();
}
var Xf = /* @__PURE__ */ ne('<div class="stage svelte-1i8due5"><div class="box svelte-1i8due5"><span class="tag svelte-1i8due5"> </span></div></div>');
const Gf = {
  hash: "svelte-1i8due5",
  code: `.stage.svelte-1i8due5 {position:relative;width:100%;aspect-ratio:16 / 9;background:linear-gradient(45deg, var(--xi-border, #2b3444) 1px, transparent 1px) 0 0 / 24px 24px,\r
      var(--xi-bg, #05070c);border:1px solid var(--xi-border, #2b3444);border-radius:6px;overflow:hidden;}.box.svelte-1i8due5 {position:absolute;border:2px solid var(--xi-accent, #3b82f6);background:color-mix(in srgb, var(--xi-accent, #3b82f6) 15%, transparent);border-radius:2px;}.tag.svelte-1i8due5 {position:absolute;right:2px;bottom:2px;font-size:10px;color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}`
};
function sl(e, t) {
  ge(t, !0), _e(e, Gf);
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
  }, a = Xf(), o = W(a), l = W(o), c = W(l);
  return F(l), F(o), F(a), Z(
    (u, d, f, y) => {
      _o(o, `left:${u ?? ""}%; top:${d ?? ""}%;
              width:${f ?? ""}%; height:${y ?? ""}%`), de(c, `${n().w ?? ""}×${n().h ?? ""}`);
    },
    [
      () => s(n().x, r().w),
      () => s(n().y, r().h),
      () => s(n().w, r().w),
      () => s(n().h, r().h)
    ]
  ), ee(e, a), be(i);
}
ke(sl, { roi: {}, img: {} }, [], [], { mode: "open" });
var qf = /* @__PURE__ */ ne('<div class="teach svelte-19tk5a0"><div class="head svelte-19tk5a0"><span class="title svelte-19tk5a0">Teach ROI</span> <span class="key svelte-19tk5a0"> </span></div> <!> <div class="fields svelte-19tk5a0"><xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper></div> <button class="apply svelte-19tk5a0">Apply ROI</button></div>', 2);
const Yf = {
  hash: "svelte-19tk5a0",
  code: ".teach.svelte-19tk5a0 {display:grid;gap:10px;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-19tk5a0 {display:flex;justify-content:space-between;align-items:baseline;}.title.svelte-19tk5a0 {font-weight:600;}.key.svelte-19tk5a0 {font-size:10px;opacity:0.6;font-family:monospace;}.fields.svelte-19tk5a0 {display:grid;grid-template-columns:repeat(2, 1fr);gap:8px;}.apply.svelte-19tk5a0 {padding:8px;border-radius:7px;cursor:pointer;font-weight:600;color:#fff;background:var(--xi-accent, #3b82f6);border:none;}.apply.svelte-19tk5a0:disabled {opacity:0.35;cursor:default;}"
};
function il(e, t) {
  var T;
  ge(t, !0), _e(e, Yf);
  let n = L(t, "values", 7), r = L(t, "pushDef", 7), s = L(t, "node", 7);
  const i = ((T = s()) == null ? void 0 : T.key) || "roi", a = (S) => {
    const [A, M, Y, z] = String(S ?? "").split(",").map(Number);
    return { x: A || 0, y: M || 0, w: Y || 120, h: z || 80 };
  };
  let o = /* @__PURE__ */ st($t(a(n()[i])));
  ss(() => {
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
  }, d = qf(), f = W(d), y = J(W(f), 2), p = W(y);
  F(y), F(f);
  var b = J(f, 2);
  sl(b, {
    get roi() {
      return D(o);
    }
  });
  var m = J(b, 2), w = W(m);
  ue(w, "label", "X"), ue(w, "min", "0"), ue(w, "max", "320"), ue(w, "step", "4"), Z(() => ue(w, "value", D(o).x));
  var h = /* @__PURE__ */ Yt(() => c("x")), g = J(w, 2);
  ue(g, "label", "Y"), ue(g, "min", "0"), ue(g, "max", "180"), ue(g, "step", "4"), Z(() => ue(g, "value", D(o).y));
  var x = /* @__PURE__ */ Yt(() => c("y")), _ = J(g, 2);
  ue(_, "label", "W"), ue(_, "min", "8"), ue(_, "max", "320"), ue(_, "step", "4"), Z(() => ue(_, "value", D(o).w));
  var k = /* @__PURE__ */ Yt(() => c("w")), C = J(_, 2);
  ue(C, "label", "H"), ue(C, "min", "8"), ue(C, "max", "180"), ue(C, "step", "4"), Z(() => ue(C, "value", D(o).h));
  var E = /* @__PURE__ */ Yt(() => c("h"));
  F(m);
  var $ = J(m, 2);
  return F(d), Z(
    (S) => {
      de(p, `def: ${i ?? ""}`), $.disabled = S;
    },
    [() => !l()]
  ), K("change", w, function(...S) {
    var A;
    (A = D(h)) == null || A.apply(this, S);
  }), K("change", g, function(...S) {
    var A;
    (A = D(x)) == null || A.apply(this, S);
  }), K("change", _, function(...S) {
    var A;
    (A = D(k)) == null || A.apply(this, S);
  }), K("change", C, function(...S) {
    var A;
    (A = D(E)) == null || A.apply(this, S);
  }), K("click", $, () => r()(i, `${D(o).x},${D(o).y},${D(o).w},${D(o).h}`)), ee(e, d), be(u);
}
Xe(["change", "click"]);
ke(il, { values: {}, pushDef: {}, node: {} }, [], [], { mode: "open" });
function Sh() {
  of("teach_panel", (e, { instance: t, state: n, pushDef: r }) => {
    const s = document.createElement("div"), i = $t({ values: { ...n }, pushDef: r, node: e, instance: t }), a = ci(il, { target: s, props: i });
    return {
      el: s,
      update: (o) => {
        i.values = { ...o };
      },
      // refresh → runes take it from here
      destroy: () => bo(a)
    };
  });
}
const vs = /* @__PURE__ */ new WeakMap();
let Kf = 0;
function Jf(e, t) {
  var o;
  let n = vs.get(e);
  if (!n) {
    const l = /* @__PURE__ */ new Set(), c = e.onBinary((u) => {
      const d = new Uint8Array(u);
      if (d[0] === 255 && d[1] === 216) {
        const y = [...l].filter((p) => p.binding.liveView === !0 && p instanceof ll);
        if (new Set(y.map((p) => p.binding.channel)).size === 1)
          for (const p of y) p.show({ values: {}, images: [{ key: p.binding.key, jpeg: d }] });
        return;
      }
      const f = Bo(d);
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
    n = { cards: l, off: c }, vs.set(e, n);
  }
  n.cards.add(t);
  const r = (l) => e.exchange(t.binding.sink || "expose", {
    command: l,
    channels: [t.binding.channel],
    owner: t.owner,
    session: zs(e)
  }), s = () => r("subscribe").catch(() => {
    n.cards.has(t) && t.message("hmi.pill.noSource");
  }), i = e.onOpen(s), a = e.onClose(() => t.message("hmi.pill.staleWaiting"));
  return ((o = e.ws) == null ? void 0 : o.readyState) === 1 && s(), () => {
    var l;
    i(), a(), n.cards.delete(t), n.cards.size || (n.off(), vs.delete(e)), ((l = e.ws) == null ? void 0 : l.readyState) === 1 && r("unsubscribe").catch(() => {
    });
  };
}
function me(e, t) {
  const n = document.createElement(e);
  return t != null && (n.textContent = t), n;
}
class bi extends HTMLElement {
  constructor() {
    super(...arguments);
    Q(this, "owner", "hmi-" + ++Kf);
    // Only channel frames change these cards.
    Q(this, "revision", 0);
  }
  connectedCallback() {
    var n, r, s, i, a;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" }), this.locale = gr(((n = this.config) == null ? void 0 : n.lang) || this.lang || navigator.language);
      const o = me("header", ((r = this.config) == null ? void 0 : r.title) || ((s = this.binding) == null ? void 0 : s.key) || ((i = this.binding) == null ? void 0 : i.channel));
      (a = this.binding) != null && a.instance && o.append(me("small", this.binding.instance)), this.body = me("div"), this.body.className = "body", this.shadowRoot.append(me("style", Zf), o, this.body);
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
    this.message("hmi.pill.waiting"), this.client && ((n = this.binding) != null && n.channel) && (this.stop = Jf(this.client, this));
  }
  feed() {
  }
  message(n) {
    this.revision++, this.body.replaceChildren(me("span", Ze(this.locale, n)));
  }
  show(n) {
    const r = ++this.revision, { $origin: s, run_id: i } = n.values, a = i ?? (this.binding.seqIsRunId ? n.seq : void 0);
    s !== void 0 && s !== "live" && a != null && this.dispatchEvent(new CustomEvent("xi-nonlive", { bubbles: !0, detail: a })), this.render(n, r).catch(() => {
      r === this.revision && this.message("card.error");
    });
  }
}
const Zf = `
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
function al(e) {
  const { value: t, unit: n, min: r, max: s } = e && typeof e == "object" ? e : { value: e };
  if (!Number.isFinite(t) && typeof t != "string") return null;
  const i = Number.isFinite(r), a = Number.isFinite(s), o = Number.isFinite(t) && (i || a);
  return {
    text: String(t) + (typeof n == "string" && n ? " " + n : ""),
    limits: o ? i && a ? r + " – " + s : i ? "≥ " + r : "≤ " + s : "",
    state: o ? i && t < r || a && t > s ? "NG" : "OK" : ""
  };
}
function ol(e, t) {
  var r;
  const n = (r = e.report) == null ? void 0 : r.data;
  return t ? n && Object.hasOwn(n, t) ? n[t] : e[t] : n;
}
class Qf extends bi {
  async render({ values: t }) {
    const n = al(ol(t, this.binding.key || "value"));
    if (!n) return this.message("card.empty");
    const r = me("section");
    r.dataset.state = n.state, r.append(me("strong", n.text)), n.state && r.append(me("b", n.state + " · " + n.limits)), this.body.replaceChildren(r);
  }
}
class eh extends bi {
  async render({ values: t }) {
    const n = ol(t, this.binding.key);
    if (!n || typeof n != "object" || ArrayBuffer.isView(n)) return this.message("card.empty");
    const r = me("table"), s = r.createTHead().insertRow();
    for (const a of ["measure", "value", "limits", "status"]) s.append(me("th", Ze(this.locale, "card." + a)));
    const i = r.createTBody();
    for (const [a, o] of Object.entries(n)) {
      const l = al(o);
      if (!l) continue;
      const c = i.insertRow();
      c.append(me("td", (o == null ? void 0 : o.name) ?? a), me("td", l.text), me("td", l.limits || "—"));
      const u = me("td", l.state || "—");
      u.dataset.state = l.state, c.append(u);
    }
    if (!i.rows.length) return this.message("card.empty");
    this.body.replaceChildren(r);
  }
}
function th({ w: e, h: t, crop: n, scale: r }, s, i) {
  const a = r > 0 ? r : 1, o = (n == null ? void 0 : n.x) ?? 0, l = (n == null ? void 0 : n.y) ?? 0, c = (n == null ? void 0 : n.w) ?? s / a, u = (n == null ? void 0 : n.h) ?? i / a;
  return { x: o, y: l, cw: c, ch: u, w: e || o + c, h: t || l + u };
}
class ll extends bi {
  async render(t, n) {
    var x, _;
    const { images: r = [], values: s } = t, i = this.binding.key, a = i ? r.find((k) => k.key === i) : r.find((k) => k.key === (s.$key || "img") && k.preview) || r.find((k) => k.key === "image" && k.preview) || r.find((k) => k.key === "frame") || r.find((k) => k.key === (s.$key || "img")) || r[0], o = ((x = a == null ? void 0 : a.preview) == null ? void 0 : x.data) ?? (a == null ? void 0 : a.jpeg) ?? s[i || "frame"], l = me("canvas");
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
    const { x: u, y: d, cw: f, ch: y, w: p, h: b } = th(s, l.width, l.height), m = me("div");
    m.style.cssText = "position:relative;flex:1;min-height:0;width:100%;container-type:size";
    const w = me("div");
    w.style.cssText = `position:absolute;inset:0;margin:auto;aspect-ratio:${p}/${b};width:min(100cqw,${100 * p / b}cqh);overflow:hidden`, l.style.cssText = `position:absolute;left:${100 * u / p}%;top:${100 * d / b}%;width:${100 * f / p}%;height:${100 * y / b}%;object-fit:fill`, w.append(l), m.append(w);
    const h = this.overlayLayer(t, (a == null ? void 0 : a.key) ?? i ?? "frame");
    h && w.append(h);
    const g = me("div");
    g.style.cssText = "display:flex;flex-direction:column;gap:6px;width:100%;height:100%;min-height:0", h && this.overlayLegend && g.append(this.overlayLegend), g.append(m), this.body.replaceChildren(g);
  }
  // xi.overlay/1 geometry riding the SAME frame (same seq) for this image entry,
  // drawn by the overlay plet's <xi-overlay-layer> over the full-image box. The
  // element is reused across frames so legend toggles (layers, NG only, labels)
  // persist. config.overlay: false disables; {legend, interactive, options}.
  overlayLayer(t, n) {
    var o;
    const r = (o = this.config) == null ? void 0 : o.overlay;
    if (r === !1) return null;
    const s = Oo(t), i = s && rr(s, n);
    if (!i) return null;
    let a = this.overlayEl;
    return a || (a = this.overlayEl = document.createElement("xi-overlay-layer"), r != null && r.legend && (this.overlayLegend = document.createElement("xi-overlay-legend"), this.overlayLegend.layer = a), r != null && r.interactive && a.setAttribute("interactive", ""), r != null && r.options && (a.options = r.options)), a.target = i.target, a.overlay = s, a;
  }
}
const nh = `
  :host { display:flex; flex-direction:column; height:100%; box-sizing:border-box; overflow:hidden;
    background:var(--xi-bg,#1e1e1e); color:var(--xi-fg,#ddd); border:1px solid var(--xi-border,#444);
    border-radius:6px; font:14px/1.4 system-ui,sans-serif; }
  header { padding:4px 8px; font-size:11px; letter-spacing:.04em; text-transform:uppercase;
    color:var(--xi-muted,#aaa); border-bottom:1px solid var(--xi-border,#444); overflow-wrap:anywhere; }
  main { flex:1; min-height:0; overflow:auto; padding:12px; }
  p { margin:0 0 10px; color:var(--xi-muted,#aaa); } p:empty { display:none; }
  [inert] { opacity:.6; }
`;
var sn, Wt, Ht, an, Mn, Oe, Dr, Hs, Us, Vs;
class rh extends HTMLElement {
  constructor() {
    super(...arguments);
    R(this, Oe);
    Q(this, "pletSource", Wf());
    R(this, sn, null);
    R(this, Wt, !1);
    R(this, Ht, 0);
    R(this, an, null);
    R(this, Mn, null);
  }
  connectedCallback() {
    var n, r;
    if (!this.shadowRoot) {
      const s = this.attachShadow({ mode: "open" });
      s.innerHTML = `<style>${nh}</style><header></header><main><p role="status"></p><div></div></main>`, s.querySelector("header").textContent = ((n = this.config) == null ? void 0 : n.title) || ((r = this.binding) == null ? void 0 : r.instance) || "", this.status = s.querySelector("p"), this.body = s.querySelector("div");
    }
    P(this, Oe, Vs).call(this);
  }
  disconnectedCallback() {
    P(this, Oe, Us).call(this);
  }
  feed() {
  }
  // not fed by run events
  get client() {
    return v(this, sn);
  }
  set client(n) {
    n !== v(this, sn) && (O(this, sn, n), this.isConnected && P(this, Oe, Vs).call(this));
  }
  get readOnly() {
    return v(this, Wt);
  }
  set readOnly(n) {
    v(this, Wt) !== !!n && (O(this, Wt, !!n), v(this, an) && P(this, Oe, Hs).call(this));
  }
}
sn = new WeakMap(), Wt = new WeakMap(), Ht = new WeakMap(), an = new WeakMap(), Mn = new WeakMap(), Oe = new WeakSet(), Dr = function(n, r) {
  var s;
  return Ze(gr(((s = this.config) == null ? void 0 : s.lang) || this.getAttribute("lang") || navigator.language), n, r);
}, Hs = function() {
  this.body.inert = v(this, Wt), this.status.textContent = v(this, Wt) ? P(this, Oe, Dr).call(this, "card.readOnly") : "";
}, Us = function() {
  var n, r, s;
  Ti(this, Ht)._++, (n = v(this, Mn)) == null || n.call(this), O(this, Mn, null), (r = v(this, an)) == null || r.destroy(), O(this, an, null), (s = this.body) == null || s.replaceChildren();
}, Vs = async function() {
  var i, a;
  P(this, Oe, Us).call(this);
  const n = v(this, Ht), r = v(this, sn), s = (i = this.binding) == null ? void 0 : i.instance;
  if (this.status.textContent = P(this, Oe, Dr).call(this, "hmi.pill.connecting"), !!r)
    try {
      const o = new Promise((y) => {
        O(this, Mn, r.onInstances((p) => y(p.instances ?? [])));
      }), [l] = await Promise.all([r.cmd("list_plugins"), r.listInstances()]), c = (await o).find((y) => y.name === s);
      if (n !== v(this, Ht)) return;
      if (!c) {
        this.status.textContent = P(this, Oe, Dr).call(this, "card.noInstance", { name: s ?? "" });
        return;
      }
      const u = ((a = l.find((y) => y.name === c.plugin)) == null ? void 0 : a.pluginlets) ?? [], d = document.createElement("div");
      this.body.replaceChildren(d);
      const f = await bf(d, { client: r, instance: s, pluginlets: u, source: this.pletSource });
      if (n !== v(this, Ht)) {
        f.destroy();
        return;
      }
      O(this, an, f), P(this, Oe, Hs).call(this);
    } catch (o) {
      n === v(this, Ht) && (this.status.textContent = String((o == null ? void 0 : o.message) ?? o));
    }
};
const sh = `
  :host { display:block; height:100%; box-sizing:border-box; background:var(--xi-bg,#1e1e1e);
          border:1px solid var(--xi-border,#444); border-radius:6px; color:var(--xi-fg,#ddd); overflow:hidden;
          font:13px/1.4 system-ui,sans-serif; }
  .hd { padding:4px 8px; font-size:11px; letter-spacing:.04em; text-transform:uppercase;
        color:var(--xi-muted,#aaa); border-bottom:1px solid var(--xi-border,#444); }
  .body { padding:8px; height:calc(100% - 24px); box-sizing:border-box; }
`;
function yr(e, t) {
  return e.attachShadow({ mode: "open" }), e.shadowRoot.innerHTML = `<style>${sh}</style>
    <div class="hd"></div><div class="body"></div>`, e.shadowRoot.querySelector(".hd").textContent = t || "", e.shadowRoot.querySelector(".body");
}
const ih = (e, t) => e.config && e.config.title || t;
function cl(e) {
  return e == null ? { kind: "none", label: "—", color: "#bbb" } : e <= -99e4 ? { kind: "sys", label: "SYS", color: "#c084fc" } : e > 0 ? { kind: "ok", label: e > 1 ? `OK${e}` : "OK", color: "var(--xi-ok,#3ad17a)" } : e < 0 ? { kind: "ng", label: e < -1 ? `NG${-e}` : "NG", color: "var(--xi-ng,#ff5b5b)" } : { kind: "na", label: "NA", color: "var(--xi-warn,#ffb454)" };
}
class ah extends HTMLElement {
  connectedCallback() {
    this.body = yr(this, ih(this, "Verdict")), this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center", this.big = document.createElement("div"), this.big.style.cssText = "font-weight:800;font-size:clamp(20px,7vw,72px);line-height:1", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa);max-width:96%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", this.body.append(this.big, this.sub);
  }
  feed(t) {
    const n = t.result, r = cl(n ? n.code : null);
    this.big.textContent = r.label, this.big.style.color = r.color, this.sub.textContent = n && n.msg ? n.msg : "";
  }
}
class ul extends HTMLElement {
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
class oh extends ul {
  connectedCallback() {
    var t, n;
    this.body = yr(this, ((t = this.config) == null ? void 0 : t.title) || "Throughput"), this.windowSec = ((n = this.config) == null ? void 0 : n.windowSec) || 60, this.stamps = [], this.lastResult = -1, this.lastCompute = null, this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px", this.big = document.createElement("div"), this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700;color:var(--xi-accent,#9ad)", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa)", this.body.append(this.big, this.sub), this.timer = setInterval(() => this.render(), 1e3);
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
class lh extends ul {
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
    this.body = yr(this, ((n = this.config) == null ? void 0 : n.title) || "Yield"), this.ok = 0, this.ng = 0, this.last = -1, this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px", this.big = document.createElement("div"), this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa)", this.body.append(this.big, this.sub);
  }
  feed(n) {
    var a;
    const r = n.result;
    if (this.live(r) && r.run_id !== this.last) {
      this.last = r.run_id;
      const o = cl(r.code);
      this.recent.set(r.run_id, o.kind), this.recent.size > 512 && this.recent.delete(this.recent.keys().next().value), o.kind === "ok" ? this.ok++ : o.kind === "ng" ? this.ng++ : o.kind === "na" && (this.na = (this.na || 0) + 1);
    }
    const s = this.ok + this.ng, i = s ? 100 * this.ok / s : 0;
    this.big.textContent = `${i.toFixed(1)}%`, this.big.style.color = i >= (((a = this.config) == null ? void 0 : a.warn) ?? 95) ? "var(--xi-ok,#3ad17a)" : "var(--xi-warn,#ffb454)", this.sub.textContent = `OK ${this.ok} / NG ${this.ng}` + (this.na ? ` · NA ${this.na}` : "");
  }
}
class ch extends HTMLElement {
  connectedCallback() {
    var t;
    this.body = yr(this, ((t = this.config) == null ? void 0 : t.title) || "Dispatch groups"), this.body.style.cssText = "display:flex;flex-direction:column;gap:10px;padding:10px;overflow:auto", this.peak = {}, this.rows = {};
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
class uh extends HTMLElement {
  connectedCallback() {
    var r, s, i;
    if (this.map) return;
    const t = ((r = this.config) == null ? void 0 : r.lang) || this.getAttribute("lang") || "", n = gr(t || globalThis.navigator && navigator.language);
    this.body = yr(this, ((s = this.config) == null ? void 0 : s.title) || Ze(n, "hmi.card")), this.body.style.padding = "0", this.map = document.createElement("xi-step-map"), (i = this.config) != null && i.sink && this.map.setAttribute("sink", this.config.sink), t && this.map.setAttribute("lang", t), this.body.appendChild(this.map), this._client && (this.map.client = this._client);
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
const dl = {
  verdict: ah,
  throughput: oh,
  yield: lh,
  groups: ch,
  steps: uh,
  value: Qf,
  image: ll,
  table: eh,
  settings: rh
};
for (const [e, t] of Object.entries(dl)) customElements.define(`xi-card-${e}`, t);
const yi = (e) => !!(e && e.card), vn = (e) => !!(e && (e.dir === "row" || e.dir === "col") && Array.isArray(e.children) && e.children.length >= 1), _t = (e) => !!(e && Array.isArray(e.tabs) && e.tabs.length >= 1 && e.tabs.every((t) => t && t.child)), xr = () => ({ type: "verdict", bind: {}, config: { title: "(empty)" } });
function xi(e) {
  const t = e.children.length;
  return (Array.isArray(e.weights) && e.weights.length === t ? e.weights.slice() : Array(t).fill(1)).map((r) => typeof r == "number" && r > 0 ? r : 1);
}
function dh(e) {
  const t = xi(e), n = t.reduce((r, s) => r + s, 0) || 1;
  return t.map((r) => r / n);
}
function fl(e, t) {
  return _t(e) ? e.tabs[t].child : e.children[t];
}
function fh(e, t, n) {
  if (_t(e)) {
    const s = e.tabs.slice();
    return s[t] = { ...s[t], child: n }, { ...e, tabs: s };
  }
  const r = e.children.slice();
  return r[t] = n, { ...e, children: r };
}
function Kr(e, t, n = []) {
  if (yi(e)) {
    t(e.card, n);
    return;
  }
  vn(e) ? e.children.forEach((r, s) => Kr(r, t, [...n, s])) : _t(e) && e.tabs.forEach((r, s) => Kr(r.child, t, [...n, s]));
}
function Nh(e) {
  let t = 0;
  return Kr(e, () => t++), t;
}
function hh(e, t) {
  let n = e;
  for (const r of t)
    if (vn(n) || _t(n)) n = fl(n, r);
    else return;
  return n;
}
function tt(e, t, n) {
  if (t.length === 0) return n(e);
  const [r, ...s] = t;
  return fh(e, r, tt(fl(e, r), s, n));
}
function Ah(e, t, n, r = xr()) {
  return tt(e, t, (s) => ({ dir: n === "col" ? "col" : "row", children: [s, { card: r }], weights: [1, 1] }));
}
function $h(e, t, n, r = xr()) {
  if (n = n === "col" ? "col" : "row", t.length === 0) return { dir: n, children: [e, { card: r }], weights: [1, 1] };
  const s = t.slice(0, -1), i = t[t.length - 1], a = hh(e, s);
  return vn(a) && a.dir === n ? tt(e, s, (o) => {
    const l = o.children.slice();
    l.splice(i + 1, 0, { card: r });
    const c = xi(o);
    return c.splice(i + 1, 0, c[i]), { ...o, children: l, weights: c };
  }) : tt(e, t, (o) => ({ dir: n, children: [o, { card: r }], weights: [1, 1] }));
}
function Mh(e, t) {
  if (t.length === 0) return { card: xr() };
  const n = t.slice(0, -1), r = t[t.length - 1];
  return tt(e, n, (s) => {
    if (!vn(s)) return s;
    const i = s.children.filter((o, l) => l !== r), a = xi(s).filter((o, l) => l !== r);
    return i.length === 1 ? i[0] : { ...s, children: i, weights: a };
  });
}
function Oh(e, t, n) {
  return tt(e, t, () => ({ card: n }));
}
function Ih(e, t, n) {
  return tt(e, t, (r) => vn(r) ? { ...r, weights: n.slice() } : r);
}
function Lh(e, t) {
  return tt(e, t, (n) => ({ tabs: [{ name: "Page 1", child: n }, { name: "Page 2", child: { card: xr() } }], active: 0 }));
}
function Rh(e, t, n, r = { card: xr() }) {
  return tt(e, t, (s) => _t(s) ? { ...s, tabs: [...s.tabs, { name: n || `Page ${s.tabs.length + 1}`, child: r }], active: s.tabs.length } : s);
}
function Ph(e, t, n) {
  return tt(e, t, (r) => {
    if (!_t(r)) return r;
    const s = r.tabs.filter((i, a) => a !== n);
    return s.length === 1 ? s[0].child : { ...r, tabs: s, active: Math.max(0, Math.min(r.active || 0, s.length - 1)) };
  });
}
function Dh(e, t, n, r) {
  return tt(e, t, (s) => _t(s) ? { ...s, tabs: s.tabs.map((i, a) => a === n ? { ...i, name: r } : i) } : s);
}
function zh(e, t, n) {
  return tt(e, t, (r) => _t(r) ? { ...r, active: n } : r);
}
function pa(e, t = "root") {
  return yi(e) ? e.card.type || e.card.contribution ? [] : [`${t}: leaf has no card.type`] : vn(e) ? e.children.flatMap((n, r) => pa(n, `${t}.${r}`)) : _t(e) ? e.tabs.flatMap((n, r) => pa(n.child, `${t}.${n.name || r}`)) : [`${t}: node is not a leaf {card}, split {dir,children}, or tabs {tabs}`];
}
function ph(e) {
  var n, r;
  const t = e.filter((s) => s.plugin === "expose");
  return ((n = t.find((s) => s.name === "expose")) == null ? void 0 : n.name) ?? ((r = t[0]) == null ? void 0 : r.name) ?? "expose";
}
function jh(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Map(t.map((i) => {
    var a;
    return [i.name, (a = i.contributes) == null ? void 0 : a.cards];
  })), s = ph(e);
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
function Fh(e, t) {
  const n = /* @__PURE__ */ new Set();
  Kr(e.layout, (s) => n.add(s.contribution));
  const r = Array.isArray(e.contributions) ? e.contributions : t.keys();
  return [...new Set(r)].filter((s) => t.has(s) && !n.has(s)).map((s) => t.get(s));
}
function Bh(e, { client: t, dashboard: n, pollStatsMs: r = 200 }) {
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
    const g = dl[h.type], x = s.createElement(g ? `xi-card-${h.type}` : "div");
    return g || (x.textContent = `unknown card: ${h.type}`, x.style.cssText = "color:#f88;padding:8px"), x.binding = h.bind || {}, x.config = h.config || {}, x.style.minWidth = "0", x.style.minHeight = "0", x.style.overflow = "hidden", g && o.push(x), x;
  }
  function d() {
    for (const h of o) {
      if (!("client" in h)) continue;
      const g = h.closest("[hidden]") ? null : t;
      h.client !== g && (h.client = g);
    }
  }
  function f(h) {
    let g = Math.min(h.active || 0, h.tabs.length - 1);
    const x = s.createElement("div");
    x.style.cssText = "display:flex;flex-direction:column;min-width:0;min-height:0;width:100%;height:100%";
    const _ = s.createElement("div");
    _.style.cssText = "display:flex;gap:2px;flex:0 0 auto;align-items:center;padding:2px 2px 0;overflow:auto";
    const k = s.createElement("div");
    k.style.cssText = "flex:1 1 0;min-width:0;min-height:0;position:relative";
    const C = [], E = [], $ = () => {
      C.forEach((T, S) => {
        const A = S === g;
        T.style.background = A ? "#1e1e1e" : "#121212", T.style.color = A ? "#ddd" : "#888";
      }), E.forEach((T, S) => {
        T.hidden = S !== g, T.style.display = S === g ? T.dataset.disp || "" : "none";
      });
    };
    return h.tabs.forEach((T, S) => {
      const A = s.createElement("div");
      A.style.cssText = "padding:4px 11px;cursor:pointer;border-radius:6px 6px 0 0;border:1px solid #333;border-bottom:none;font:12px system-ui,sans-serif", A.textContent = T.name || `Page ${S + 1}`, A.onclick = () => {
        g = S, $(), d();
      }, C.push(A), _.appendChild(A);
      const M = y(T.child);
      M.style.cssText += ";position:absolute;inset:0;min-width:0;min-height:0;border:1px solid #333;border-radius:0 6px 6px 6px;overflow:hidden", M.dataset.disp = M.style.display, E.push(M), k.appendChild(M);
    }), $(), x.append(_, k), x;
  }
  function y(h) {
    if (yi(h)) return u(h.card);
    if (_t(h)) return f(h);
    if (!vn(h)) {
      const k = s.createElement("div");
      return k.textContent = "bad layout node", k.style.color = "#f88", k;
    }
    const g = h.dir === "col", x = s.createElement("div");
    x.style.cssText = `display:flex;flex-direction:${g ? "column" : "row"};min-width:0;min-height:0;width:100%;height:100%`;
    const _ = dh(h);
    return h.children.forEach((k, C) => {
      const E = y(k);
      E.style.flex = `${_[C]} 1 0`, E.style.minWidth = "0", E.style.minHeight = "0", x.appendChild(E);
    }), x;
  }
  function p() {
    o = [], e.replaceChildren(), e.style.cssText += ";display:flex;min-width:0;min-height:0";
    const h = n && n.layout;
    if (!h) return;
    const g = y(h);
    g.style.flex = "1 1 0", g.style.minWidth = "0", g.style.minHeight = "0", e.appendChild(g), d(), c();
  }
  const b = (h) => {
    var g;
    for (const x of o) (g = x.excludeRun) == null || g.call(x, h.detail);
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
const Wh = [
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
], mh = {
  controls: Bs,
  "live-view": Vf,
  overlay: Hf
}, vh = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  PLUGINLET_UI: mh
}, Symbol.toStringTag, { value: "Module" }));
export {
  Qd as BUSY_CLOSE_CODE,
  dl as CARDS,
  da as COLORMAPS,
  pf as CONTROL_TAGS,
  gi as PLET_HOST_VERSION,
  rl as RENDERERS,
  Wo as STEPS_CHANNEL,
  _h as SeatModel,
  Wd as StepModel,
  Ls as TOOLS,
  Wh as XI_COMPONENTS,
  wh as XiClient,
  $h as addSibling,
  Rh as addTab,
  Fh as appendedCards,
  Wf as backendPletSource,
  Nh as countLeaves,
  rf as createVsCodeApi,
  Bo as decodeXEX1,
  ed as describeOverlay,
  Kr as eachLeaf,
  xr as emptyCard,
  ph as exposeSink,
  hh as getNode,
  If as heatmapRGBA,
  ud as hitTestOverlay,
  Of as imageRGBA,
  mf as inferDescriptor,
  kh as installVsCodeShim,
  yi as isLeaf,
  vn as isSplit,
  _t as isTabs,
  gr as langOf,
  Bf as listPletSource,
  Fi as makeTool,
  Bh as mountDashboard,
  bf as mountInstancePanel,
  Vf as mountLiveView,
  Hf as mountOverlayLayer,
  na as mountPanel,
  Th as mountParamPanel,
  ff as mountPluginlets,
  Bs as mountSchema,
  nl as normalize,
  td as overlayDrawOps,
  Oo as overlayFromFrame,
  Pf as overlayOps,
  vf as paramsToControls,
  Dd as parseStepTrace,
  Ff as pickRenderer,
  Lf as profilePoints,
  jh as projectCards,
  tl as readScalars,
  xh as registerDrawHook,
  Sh as registerTeachPanelDemo,
  yh as registerTool,
  of as registerWidget,
  Mh as removePane,
  Ph as removeTab,
  Dh as renameTab,
  Ch as renderDescriptor,
  zh as setActive,
  Oh as setCard,
  Ih as setWeights,
  Ah as splitLeaf,
  Df as tableRows,
  jd as traceFromFrame,
  Eh as unregisterWidget,
  pa as validate,
  dh as weightsOf,
  Lh as wrapInTabs,
  Ze as xiT
};
