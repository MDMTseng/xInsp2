var La = Object.defineProperty;
var gs = (t) => {
  throw TypeError(t);
};
var Da = (t, e, n) => e in t ? La(t, e, { enumerable: !0, configurable: !0, writable: !0, value: n }) : t[e] = n;
var K = (t, e, n) => Da(t, typeof e != "symbol" ? e + "" : e, n), vr = (t, e, n) => e.has(t) || gs("Cannot " + n);
var g = (t, e, n) => (vr(t, e, "read from private field"), n ? n.call(t) : e.get(t)), B = (t, e, n) => e.has(t) ? gs("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, n), R = (t, e, n, r) => (vr(t, e, "write to private field"), r ? r.call(t, n) : e.set(t, n), n), W = (t, e, n) => (vr(t, e, "access private method"), n);
var ei;
typeof window < "u" && ((ei = window.__svelte ?? (window.__svelte = {})).v ?? (ei.v = /* @__PURE__ */ new Set())).add("5");
const Pa = 1, Ba = 2, ri = 4, Fa = 8, za = 16, Wa = 1, Ha = 4, qa = 8, Ua = 16, ja = 1, Va = 2, si = "[", Ur = "[!", xs = "[?", jr = "]", an = {}, re = Symbol("uninitialized"), Ga = "http://www.w3.org/1999/xhtml", ii = !1;
var Vr = Array.isArray, Xa = Array.prototype.indexOf, Yn = Array.prototype.includes, cr = Array.from, Kn = Object.keys, Jn = Object.defineProperty, Pt = Object.getOwnPropertyDescriptor, Ya = Object.getOwnPropertyDescriptors, Ka = Object.prototype, Ja = Array.prototype, ai = Object.getPrototypeOf, ys = Object.isExtensible;
const Za = () => {
};
function Qa(t) {
  for (var e = 0; e < t.length; e++)
    t[e]();
}
function oi() {
  var t, e, n = new Promise((r, s) => {
    t = r, e = s;
  });
  return { promise: n, resolve: t, reject: e };
}
const ue = 2, on = 4, ur = 8, li = 1 << 24, Xe = 16, Je = 32, gt = 64, Er = 128, Fe = 512, se = 1024, ie = 2048, st = 4096, ge = 8192, Me = 16384, Ut = 32768, Tr = 1 << 25, ln = 65536, Zn = 1 << 17, eo = 1 << 18, jt = 1 << 19, to = 1 << 20, tt = 1 << 25, Ht = 65536, Qn = 1 << 21, Jt = 1 << 22, Ct = 1 << 23, Bt = Symbol("$state"), ci = Symbol("legacy props"), no = Symbol(""), Hn = Symbol("attributes"), Cr = Symbol("class"), Sr = Symbol("style"), bn = Symbol("text"), ui = Symbol("form reset"), fr = new class extends Error {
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
), Gr = 3, On = 8;
function ro() {
  throw new Error("https://svelte.dev/e/async_derived_orphan");
}
function so(t, e, n) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function io(t) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function ao() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function oo(t) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function lo() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function co() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function uo(t) {
  throw new Error("https://svelte.dev/e/props_invalid_value");
}
function fo() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function ho() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function po() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function mo() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
function vo() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function dr(t) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function bo() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function go() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let H = !1;
function Ye(t) {
  H = t;
}
let J;
function Ie(t) {
  if (t === null)
    throw dr(), an;
  return J = t;
}
function Rn() {
  return Ie(/* @__PURE__ */ _t(J));
}
function L(t) {
  if (H) {
    if (/* @__PURE__ */ _t(J) !== null)
      throw dr(), an;
    J = t;
  }
}
function xo(t = 1) {
  if (H) {
    for (var e = t, n = J; e--; )
      n = /** @type {TemplateNode} */
      /* @__PURE__ */ _t(n);
    J = n;
  }
}
function er(t = !0) {
  for (var e = 0, n = J; ; ) {
    if (n.nodeType === On) {
      var r = (
        /** @type {Comment} */
        n.data
      );
      if (r === jr) {
        if (e === 0) return n;
        e -= 1;
      } else (r === si || r === Ur || // "[1", "[2", etc. for if blocks
      r[0] === "[" && !isNaN(Number(r.slice(1)))) && (e += 1);
    }
    var s = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ _t(n)
    );
    t && n.remove(), n = s;
  }
}
function di(t) {
  if (!t || t.nodeType !== On)
    throw dr(), an;
  return (
    /** @type {Comment} */
    t.data
  );
}
function hi(t) {
  return t === this.v;
}
function yo(t, e) {
  return t != t ? e == e : t !== e || t !== null && typeof t == "object" || typeof t == "function";
}
function pi(t) {
  return !yo(t, this.v);
}
let _o = !1, xe = null;
function cn(t) {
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
      F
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
    for (var r of n)
      Wi(r);
  }
  return t !== void 0 && (e.x = t), e.i = !0, xe = e.p, t ?? /** @type {T} */
  {};
}
function mi() {
  return !0;
}
let Nt = [];
function vi() {
  var t = Nt;
  Nt = [], Qa(t);
}
function bt(t) {
  if (Nt.length === 0 && !kn) {
    var e = Nt;
    queueMicrotask(() => {
      e === Nt && vi();
    });
  }
  Nt.push(t);
}
function wo() {
  for (; Nt.length > 0; )
    vi();
}
function bi(t) {
  var e = F;
  if (e === null)
    return z.f |= Ct, t;
  if ((e.f & Ut) === 0 && (e.f & on) === 0)
    throw t;
  Tt(t, e);
}
function Tt(t, e) {
  if (!(e !== null && (e.f & Me) !== 0)) {
    for (; e !== null; ) {
      if ((e.f & Er) !== 0) {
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
const ko = -7169;
function ee(t, e) {
  t.f = t.f & ko | e;
}
function Xr(t) {
  (t.f & Fe) !== 0 || t.deps === null ? ee(t, se) : ee(t, st);
}
function gi(t) {
  if (t !== null)
    for (const e of t)
      (e.f & ue) === 0 || (e.f & Ht) === 0 || (e.f ^= Ht, gi(
        /** @type {Derived} */
        e.deps
      ));
}
function xi(t, e, n) {
  (t.f & ie) !== 0 ? e.add(t) : (t.f & st) !== 0 && n.add(t), gi(t.deps), ee(t, se);
}
let Fn = !1;
function Eo(t) {
  var e = Fn;
  try {
    return Fn = !1, [t(), Fn];
  } finally {
    Fn = e;
  }
}
function To(t) {
  let e = 0, n = qt(0), r;
  return () => {
    es() && (O(n), ns(() => (e === 0 && (r = as(() => t(() => En(n)))), e += 1, () => {
      bt(() => {
        e -= 1, e === 0 && (r == null || r(), r = void 0, En(n));
      });
    })));
  };
}
var Co = ln | jt;
function So(t, e, n, r) {
  new No(t, e, n, r);
}
var Se, Sn, Le, It, we, De, ve, Ne, ut, Ot, kt, Zt, Nn, $n, ft, ar, Z, yi, _i, wi, Nr, qn, Un, $r, Ar;
class No {
  /**
   * @param {TemplateNode} node
   * @param {BoundaryProps} props
   * @param {((anchor: Node) => void)} children
   * @param {((error: unknown) => unknown) | undefined} [transform_error]
   */
  constructor(e, n, r, s) {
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
    B(this, Sn, H ? J : null);
    /** @type {BoundaryProps} */
    B(this, Le);
    /** @type {((anchor: Node) => void)} */
    B(this, It);
    /** @type {Effect} */
    B(this, we);
    /** @type {Effect | null} */
    B(this, De, null);
    /** @type {Effect | null} */
    B(this, ve, null);
    /** @type {Effect | null} */
    B(this, Ne, null);
    /** @type {DocumentFragment | null} */
    B(this, ut, null);
    B(this, Ot, 0);
    B(this, kt, 0);
    B(this, Zt, !1);
    /** @type {Set<Effect>} */
    B(this, Nn, /* @__PURE__ */ new Set());
    /** @type {Set<Effect>} */
    B(this, $n, /* @__PURE__ */ new Set());
    /**
     * A source containing the number of pending async deriveds/expressions.
     * Only created if `$effect.pending()` is used inside the boundary,
     * otherwise updating the source results in needless `Batch.ensure()`
     * calls followed by no-op flushes
     * @type {Source<number> | null}
     */
    B(this, ft, null);
    B(this, ar, To(() => (R(this, ft, qt(g(this, Ot))), () => {
      R(this, ft, null);
    })));
    var i;
    R(this, Se, e), R(this, Le, n), R(this, It, (a) => {
      var l = (
        /** @type {Effect} */
        F
      );
      l.b = this, l.f |= Er, r(a);
    }), this.parent = /** @type {Effect} */
    F.b, this.transform_error = s ?? ((i = this.parent) == null ? void 0 : i.transform_error) ?? ((a) => a), R(this, we, rs(() => {
      if (H) {
        const a = (
          /** @type {Comment} */
          g(this, Sn)
        );
        Rn();
        const l = a.data === Ur;
        if (a.data.startsWith(xs)) {
          const c = JSON.parse(a.data.slice(xs.length));
          W(this, Z, _i).call(this, c);
        } else l ? W(this, Z, wi).call(this) : W(this, Z, yi).call(this);
      } else
        W(this, Z, Nr).call(this);
    }, Co)), H && R(this, Se, J);
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(e) {
    xi(e, g(this, Nn), g(this, $n));
  }
  /**
   * Returns `false` if the effect exists inside a boundary whose pending snippet is shown
   * @returns {boolean}
   */
  is_rendered() {
    return !this.is_pending && (!this.parent || this.parent.is_rendered());
  }
  has_pending_snippet() {
    return !!g(this, Le).pending;
  }
  /**
   * Update the source that powers `$effect.pending()` inside this boundary,
   * and controls when the current `pending` snippet (if any) is removed.
   * Do not call from inside the class
   * @param {1 | -1} d
   * @param {Batch} batch
   */
  update_pending_count(e, n) {
    W(this, Z, $r).call(this, e, n), R(this, Ot, g(this, Ot) + e), !(!g(this, ft) || g(this, Zt)) && (R(this, Zt, !0), bt(() => {
      R(this, Zt, !1), g(this, ft) && un(g(this, ft), g(this, Ot));
    }));
  }
  get_effect_pending() {
    return g(this, ar).call(this), O(
      /** @type {Source<number>} */
      g(this, ft)
    );
  }
  /** @param {unknown} error */
  error(e) {
    if (!g(this, Le).onerror && !g(this, Le).failed)
      throw e;
    D != null && D.is_fork ? (g(this, De) && D.skip_effect(g(this, De)), g(this, ve) && D.skip_effect(g(this, ve)), g(this, Ne) && D.skip_effect(g(this, Ne)), D.oncommit(() => {
      W(this, Z, Ar).call(this, e);
    })) : W(this, Z, Ar).call(this, e);
  }
}
Se = new WeakMap(), Sn = new WeakMap(), Le = new WeakMap(), It = new WeakMap(), we = new WeakMap(), De = new WeakMap(), ve = new WeakMap(), Ne = new WeakMap(), ut = new WeakMap(), Ot = new WeakMap(), kt = new WeakMap(), Zt = new WeakMap(), Nn = new WeakMap(), $n = new WeakMap(), ft = new WeakMap(), ar = new WeakMap(), Z = new WeakSet(), yi = function() {
  try {
    R(this, De, Be(() => g(this, It).call(this, g(this, Se))));
  } catch (e) {
    this.error(e);
  }
}, /**
 * @param {unknown} error The deserialized error from the server's hydration comment
 */
_i = function(e) {
  const n = g(this, Le).failed;
  n && R(this, Ne, Be(() => {
    n(
      g(this, Se),
      () => e,
      () => () => {
      }
    );
  }));
}, wi = function() {
  const e = g(this, Le).pending;
  e && (this.is_pending = !0, R(this, ve, Be(() => e(g(this, Se)))), bt(() => {
    var n = R(this, ut, document.createDocumentFragment()), r = nt();
    n.append(r), R(this, De, W(this, Z, Un).call(this, () => Be(() => g(this, It).call(this, r)))), g(this, kt) === 0 && (g(this, Se).before(n), R(this, ut, null), zt(
      /** @type {Effect} */
      g(this, ve),
      () => {
        R(this, ve, null);
      }
    ), W(this, Z, qn).call(
      this,
      /** @type {Batch} */
      D
    ));
  }));
}, Nr = function() {
  try {
    if (this.is_pending = this.has_pending_snippet(), R(this, kt, 0), R(this, Ot, 0), R(this, De, Be(() => {
      g(this, It).call(this, g(this, Se));
    })), g(this, kt) > 0) {
      var e = R(this, ut, document.createDocumentFragment());
      is(g(this, De), e);
      const n = (
        /** @type {(anchor: Node) => void} */
        g(this, Le).pending
      );
      R(this, ve, Be(() => n(g(this, Se))));
    } else
      W(this, Z, qn).call(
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
qn = function(e) {
  this.is_pending = !1, e.transfer_effects(g(this, Nn), g(this, $n));
}, /**
 * @template T
 * @param {() => T} fn
 */
Un = function(e) {
  var n = F, r = z, s = xe;
  ze(g(this, we)), Te(g(this, we)), cn(g(this, we).ctx);
  try {
    return St.ensure(), e();
  } catch (i) {
    return bi(i), null;
  } finally {
    ze(n), Te(r), cn(s);
  }
}, /**
 * Updates the pending count associated with the currently visible pending snippet,
 * if any, such that we can replace the snippet with content once work is done
 * @param {1 | -1} d
 * @param {Batch} batch
 */
$r = function(e, n) {
  var r;
  if (!this.has_pending_snippet()) {
    this.parent && W(r = this.parent, Z, $r).call(r, e, n);
    return;
  }
  R(this, kt, g(this, kt) + e), g(this, kt) === 0 && (W(this, Z, qn).call(this, n), g(this, ve) && zt(g(this, ve), () => {
    R(this, ve, null);
  }), g(this, ut) && (g(this, Se).before(g(this, ut)), R(this, ut, null)));
}, /**
 * @param {unknown} error
 */
Ar = function(e) {
  g(this, De) && (ye(g(this, De)), R(this, De, null)), g(this, ve) && (ye(g(this, ve)), R(this, ve, null)), g(this, Ne) && (ye(g(this, Ne)), R(this, Ne, null)), H && (Ie(
    /** @type {TemplateNode} */
    g(this, Sn)
  ), xo(), Ie(er()));
  var n = g(this, Le).onerror;
  let r = g(this, Le).failed;
  var s = !1, i = !1;
  const a = () => {
    if (s) {
      go();
      return;
    }
    s = !0, i && mo(), g(this, Ne) !== null && zt(g(this, Ne), () => {
      R(this, Ne, null);
    }), W(this, Z, Un).call(this, () => {
      W(this, Z, Nr).call(this);
    });
  }, l = (o) => {
    try {
      i = !0, n == null || n(o, a), i = !1;
    } catch (c) {
      Tt(c, g(this, we) && g(this, we).parent);
    }
    r && R(this, Ne, W(this, Z, Un).call(this, () => {
      try {
        return Be(() => {
          var c = (
            /** @type {Effect} */
            F
          );
          c.b = this, c.f |= Er, r(
            g(this, Se),
            () => o,
            () => a
          );
        });
      } catch (c) {
        return Tt(
          c,
          /** @type {Effect} */
          g(this, we).parent
        ), null;
      }
    }));
  };
  bt(() => {
    var o;
    try {
      o = this.transform_error(e);
    } catch (c) {
      Tt(c, g(this, we) && g(this, we).parent);
      return;
    }
    o !== null && typeof o == "object" && typeof /** @type {any} */
    o.then == "function" ? o.then(
      l,
      /** @param {unknown} e */
      (c) => Tt(c, g(this, we) && g(this, we).parent)
    ) : l(o);
  });
};
function $o(t, e, n, r) {
  const s = Tn;
  var i = t.filter((m) => !m.settled), a = e.map(s);
  if (n.length === 0 && i.length === 0) {
    r(a);
    return;
  }
  var l = (
    /** @type {Effect} */
    F
  ), o = Ao(), c = i.length === 1 ? i[0].promise : i.length > 1 ? Promise.all(i.map((m) => m.promise)) : null;
  function u(m) {
    if ((l.f & Me) === 0) {
      o();
      try {
        r([...a, ...m]);
      } catch (y) {
        Tt(y, l);
      }
      tr();
    }
  }
  var d = ki();
  if (n.length === 0) {
    c.then(() => u([])).finally(d);
    return;
  }
  function f() {
    Promise.all(n.map((m) => /* @__PURE__ */ Mo(m))).then(u).catch((m) => Tt(m, l)).finally(d);
  }
  c ? c.then(() => {
    o(), f(), tr();
  }) : f();
}
function Ao() {
  var t = (
    /** @type {Effect} */
    F
  ), e = z, n = xe, r = (
    /** @type {Batch} */
    D
  );
  return function(i = !0) {
    ze(t), Te(e), cn(n), i && (t.f & Me) === 0 && (r == null || r.activate(), r == null || r.apply());
  };
}
function tr(t = !0) {
  ze(null), Te(null), cn(null), t && (D == null || D.deactivate());
}
function ki() {
  var t = (
    /** @type {Effect} */
    F
  ), e = t.b, n = (
    /** @type {Batch} */
    D
  ), r = !!(e != null && e.is_rendered());
  return e == null || e.update_pending_count(1, n), n.increment(r, t), () => {
    e == null || e.update_pending_count(-1, n), n.decrement(r, t);
  };
}
// @__NO_SIDE_EFFECTS__
function Tn(t) {
  var e = ue | ie;
  return F !== null && (F.f |= jt), {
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
      re
    ),
    wv: 0,
    parent: F,
    ac: null
  };
}
const gn = Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function Mo(t, e, n) {
  let r = (
    /** @type {Effect | null} */
    F
  );
  r === null && ro();
  var s = (
    /** @type {Promise<V>} */
    /** @type {unknown} */
    void 0
  ), i = qt(
    /** @type {V} */
    re
  ), a = !z, l = /* @__PURE__ */ new Set();
  return Uo(() => {
    var m, y;
    var o = (
      /** @type {Effect} */
      F
    ), c = oi();
    s = c.promise;
    try {
      Promise.resolve(t()).then(c.resolve, (v) => {
        v !== fr && c.reject(v);
      }).finally(tr);
    } catch (v) {
      c.reject(v), tr();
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
        (m = r.b) != null && m.is_rendered()
      )
        (y = u.async_deriveds.get(o)) == null || y.reject(gn);
      else
        for (const v of l.values())
          v.reject(gn);
      l.add(c), u.async_deriveds.set(o, c);
    }
    const f = (v, b = void 0) => {
      d == null || d(), l.delete(c), b !== gn && (u.activate(), b ? (i.f |= Ct, un(i, b)) : ((i.f & Ct) !== 0 && (i.f ^= Ct), un(i, v)), u.deactivate());
    };
    c.promise.then(f, (v) => f(null, v || "unknown"));
  }), ts(() => {
    for (const o of l)
      o.reject(gn);
  }), new Promise((o) => {
    function c(u) {
      function d() {
        u === s ? o(i) : c(s);
      }
      u.then(d, d);
    }
    c(s);
  });
}
// @__NO_SIDE_EFFECTS__
function $t(t) {
  const e = /* @__PURE__ */ Tn(t);
  return Gi(e), e;
}
// @__NO_SIDE_EFFECTS__
function Ei(t) {
  const e = /* @__PURE__ */ Tn(t);
  return e.equals = pi, e;
}
function Io(t) {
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
function Yr(t) {
  var e, n = F, r = t.parent;
  if (!xt && r !== null && t.v !== re && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (r.f & (Me | ge)) !== 0)
    return vo(), t.v;
  ze(r);
  try {
    t.f &= ~Ht, Io(t), e = Ji(t);
  } finally {
    ze(n);
  }
  return e;
}
function Ti(t) {
  var e = Yr(t);
  if (!t.equals(e) && (t.wv = Yi(), (!(D != null && D.is_fork) || t.deps === null) && (D !== null ? (D.capture(t, e, !0), wn == null || wn.capture(t, e, !0)) : t.v = e, t.deps === null))) {
    ee(t, se);
    return;
  }
  xt || (le !== null ? (es() || D != null && D.is_fork) && le.set(t, e) : Xr(t));
}
function Oo(t) {
  var e, n;
  if (t.effects !== null)
    for (const r of t.effects)
      (r.teardown || r.ac) && ((e = r.teardown) == null || e.call(r), (n = r.ac) == null || n.abort(fr), r.fn !== null && (r.teardown = Za), r.ac = null, Cn(r, 0), ss(r));
}
function Ci(t) {
  if (t.effects !== null)
    for (const e of t.effects)
      e.teardown && e.fn !== null && dn(e);
}
let br = null, Gt = null, D = null, wn = null, le = null, Mr = null, kn = !1, gr = !1, Kt = null, jn = null;
var _s = 0;
let Ro = 1;
var Qt, Et, Rt, en, tn, nn, dt, rn, ke, An, ht, je, Qe, sn, Lt, X, Ir, xn, Or, Si, Ni, Yt, Lo, yn;
const or = class or {
  constructor() {
    B(this, X);
    K(this, "id", Ro++);
    /** True as soon as `#process` was called */
    B(this, Qt, !1);
    K(this, "linked", !0);
    /** @type {Batch | null} */
    B(this, Et, null);
    /** @type {Batch | null} */
    B(this, Rt, null);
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
    B(this, en, /* @__PURE__ */ new Set());
    /**
     * If a fork is discarded, we need to destroy any effects that are no longer needed
     * @type {Set<(batch: Batch) => void>}
     */
    B(this, tn, /* @__PURE__ */ new Set());
    /**
     * The number of async effects that are currently in flight
     */
    B(this, nn, 0);
    /**
     * Async effects that are currently in flight, _not_ inside a pending boundary
     * @type {Map<Effect, number>}
     */
    B(this, dt, /* @__PURE__ */ new Map());
    /**
     * A deferred that resolves when the batch is committed, used with `settled()`
     * TODO replace with Promise.withResolvers once supported widely enough
     * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
     */
    B(this, rn, null);
    /**
     * The root effects that need to be flushed
     * @type {Effect[]}
     */
    B(this, ke, []);
    /**
     * Effects created while this batch was active.
     * @type {Effect[]}
     */
    B(this, An, []);
    /**
     * Deferred effects (which run after async work has completed) that are DIRTY
     * @type {Set<Effect>}
     */
    B(this, ht, /* @__PURE__ */ new Set());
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
    B(this, Qe, /* @__PURE__ */ new Map());
    /**
     * Inverse of #skipped_branches which we need to tell prior batches to unskip them when committing
     * @type {Set<Effect>}
     */
    B(this, sn, /* @__PURE__ */ new Set());
    K(this, "is_fork", !1);
    B(this, Lt, !1);
    Gt === null ? br = Gt = this : (R(Gt, Rt, this), R(this, Et, Gt)), Gt = this;
  }
  /**
   * Add an effect to the #skipped_branches map and reset its children
   * @param {Effect} effect
   */
  skip_effect(e) {
    g(this, Qe).has(e) || g(this, Qe).set(e, { d: [], m: [] }), g(this, sn).delete(e);
  }
  /**
   * Remove an effect from the #skipped_branches map and reschedule
   * any tracked dirty/maybe_dirty child effects
   * @param {Effect} effect
   * @param {(e: Effect) => void} callback
   */
  unskip_effect(e, n = (r) => this.schedule(r)) {
    var r = g(this, Qe).get(e);
    if (r) {
      g(this, Qe).delete(e);
      for (var s of r.d)
        ee(s, ie), n(s);
      for (s of r.m)
        ee(s, st), n(s);
    }
    g(this, sn).add(e);
  }
  /**
   * Associate a change to a given source with the current
   * batch, noting its previous and current values
   * @param {Value} source
   * @param {any} value
   * @param {boolean} [is_derived]
   */
  capture(e, n, r = !1) {
    e.v !== re && !this.previous.has(e) && this.previous.set(e, e.v), (e.f & Ct) === 0 && (this.current.set(e, [n, r]), le == null || le.set(e, n)), this.is_fork || (e.v = n);
  }
  activate() {
    D = this;
  }
  deactivate() {
    D = null, le = null;
  }
  flush() {
    try {
      gr = !0, D = this, W(this, X, xn).call(this);
    } finally {
      _s = 0, Mr = null, Kt = null, jn = null, gr = !1, D = null, le = null, Ft.clear();
    }
  }
  discard() {
    var e;
    for (const n of g(this, tn)) n(this);
    g(this, tn).clear();
    for (const n of this.async_deriveds.values())
      n.reject(gn);
    W(this, X, yn).call(this), (e = g(this, rn)) == null || e.resolve();
  }
  /**
   * @param {Effect} effect
   */
  register_created_effect(e) {
    g(this, An).push(e);
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  increment(e, n) {
    if (R(this, nn, g(this, nn) + 1), e) {
      let r = g(this, dt).get(n) ?? 0;
      g(this, dt).set(n, r + 1);
    }
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  decrement(e, n) {
    if (R(this, nn, g(this, nn) - 1), e) {
      let r = g(this, dt).get(n) ?? 0;
      r === 1 ? g(this, dt).delete(n) : g(this, dt).set(n, r - 1);
    }
    g(this, Lt) || (R(this, Lt, !0), bt(() => {
      R(this, Lt, !1), this.linked && this.flush();
    }));
  }
  /**
   * @param {Set<Effect>} dirty_effects
   * @param {Set<Effect>} maybe_dirty_effects
   */
  transfer_effects(e, n) {
    for (const r of e)
      g(this, ht).add(r);
    for (const r of n)
      g(this, je).add(r);
    e.clear(), n.clear();
  }
  /** @param {(batch: Batch) => void} fn */
  oncommit(e) {
    g(this, en).add(e);
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(e) {
    g(this, tn).add(e);
  }
  settled() {
    return (g(this, rn) ?? R(this, rn, oi())).promise;
  }
  static ensure() {
    if (D === null) {
      const e = D = new or();
      !gr && !kn && bt(() => {
        g(e, Qt) || e.flush();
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
    if (Mr = e, (s = e.b) != null && s.is_pending && (e.f & (on | ur | li)) !== 0 && (e.f & Ut) === 0) {
      e.b.defer_effect(e);
      return;
    }
    for (var n = e; n.parent !== null; ) {
      n = n.parent;
      var r = n.f;
      if (Kt !== null && n === F && (z === null || (z.f & ue) === 0))
        return;
      if ((r & (gt | Je)) !== 0) {
        if ((r & se) === 0)
          return;
        n.f ^= se;
      }
    }
    g(this, ke).push(n);
  }
};
Qt = new WeakMap(), Et = new WeakMap(), Rt = new WeakMap(), en = new WeakMap(), tn = new WeakMap(), nn = new WeakMap(), dt = new WeakMap(), rn = new WeakMap(), ke = new WeakMap(), An = new WeakMap(), ht = new WeakMap(), je = new WeakMap(), Qe = new WeakMap(), sn = new WeakMap(), Lt = new WeakMap(), X = new WeakSet(), Ir = function() {
  if (this.is_fork) return !0;
  for (const r of g(this, dt).keys()) {
    for (var e = r, n = !1; e.parent !== null; ) {
      if (g(this, Qe).has(e)) {
        n = !0;
        break;
      }
      e = e.parent;
    }
    if (!n)
      return !0;
  }
  return !1;
}, xn = function() {
  var o, c, u, d;
  R(this, Qt, !0), _s++ > 1e3 && (W(this, X, yn).call(this), Do());
  for (const f of g(this, ht))
    g(this, je).delete(f), ee(f, ie), this.schedule(f);
  for (const f of g(this, je))
    ee(f, st), this.schedule(f);
  const e = g(this, ke);
  R(this, ke, []), this.apply();
  var n = Kt = [], r = [], s = jn = [];
  for (const f of e)
    try {
      W(this, X, Or).call(this, f, n, r);
    } catch (m) {
      throw Mi(f), W(this, X, Ir).call(this) || this.discard(), m;
    }
  if (D = null, s.length > 0) {
    var i = or.ensure();
    for (const f of s)
      i.schedule(f);
  }
  if (Kt = null, jn = null, W(this, X, Ir).call(this)) {
    W(this, X, Yt).call(this, r), W(this, X, Yt).call(this, n);
    for (const [f, m] of g(this, Qe))
      Ai(f, m);
    s.length > 0 && /** @type {unknown} */
    W(o = D, X, xn).call(o);
    return;
  }
  const a = W(this, X, Si).call(this);
  if (a) {
    W(this, X, Yt).call(this, r), W(this, X, Yt).call(this, n), W(c = a, X, Ni).call(c, this);
    return;
  }
  g(this, ht).clear(), g(this, je).clear();
  for (const f of g(this, en)) f(this);
  g(this, en).clear(), wn = this, ws(r), ws(n), wn = null, (u = g(this, rn)) == null || u.resolve();
  var l = (
    /** @type {Batch | null} */
    /** @type {unknown} */
    D
  );
  if (g(this, nn) === 0 && (g(this, ke).length === 0 || l !== null) && W(this, X, yn).call(this), g(this, ke).length > 0)
    if (l !== null) {
      const f = l;
      g(f, ke).push(...g(this, ke).filter((m) => !g(f, ke).includes(m)));
    } else
      l = this;
  l !== null && W(d = l, X, xn).call(d);
}, /**
 * Traverse the effect tree, executing effects or stashing
 * them for later execution as appropriate
 * @param {Effect} root
 * @param {Effect[]} effects
 * @param {Effect[]} render_effects
 */
Or = function(e, n, r) {
  e.f ^= se;
  for (var s = e.first; s !== null; ) {
    var i = s.f, a = (i & (Je | gt)) !== 0, l = a && (i & se) !== 0, o = l || (i & ge) !== 0 || g(this, Qe).has(s);
    if (!o && s.fn !== null) {
      a ? s.f ^= se : (i & on) !== 0 ? n.push(s) : Ln(s) && ((i & Xe) !== 0 && g(this, je).add(s), dn(s));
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
}, Si = function() {
  for (var e = g(this, Et); e !== null; ) {
    if (!e.is_fork) {
      for (const [n, [, r]] of this.current)
        if (e.current.has(n) && !r)
          return e;
    }
    e = g(e, Et);
  }
  return null;
}, /**
 * @param {Batch} batch
 */
Ni = function(e) {
  var r;
  for (const [s, i] of e.current)
    !this.previous.has(s) && e.previous.has(s) && this.previous.set(s, e.previous.get(s)), this.current.set(s, i);
  for (const [s, i] of e.async_deriveds) {
    const a = this.async_deriveds.get(s);
    a && i.promise.then(a.resolve).catch(a.reject);
  }
  e.async_deriveds.clear(), this.transfer_effects(g(e, ht), g(e, je));
  const n = (s) => {
    var i = s.reactions;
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
          a & (Jt | Xe) && !this.async_deriveds.has(l) && (g(this, je).delete(l), ee(l, ie), this.schedule(l));
        }
      }
  };
  for (const s of this.current.keys())
    n(s);
  this.oncommit(() => e.discard()), W(r = e, X, yn).call(r), D = this, W(this, X, xn).call(this);
}, /**
 * @param {Effect[]} effects
 */
Yt = function(e) {
  for (var n = 0; n < e.length; n += 1)
    xi(e[n], g(this, ht), g(this, je));
}, Lo = function() {
  var d;
  for (let f = br; f !== null; f = g(f, Rt)) {
    var e = f.id < this.id, n = [];
    for (const [m, [y, v]] of this.current) {
      if (f.current.has(m)) {
        var r = (
          /** @type {[any, boolean]} */
          f.current.get(m)[0]
        );
        if (e && y !== r)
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
    var s = [...f.current.keys()].filter(
      (m) => !/** @type {[any, boolean]} */
      f.current.get(m)[1]
    );
    if (!(!g(f, Qt) || s.length === 0)) {
      var i = s.filter((m) => !this.current.has(m));
      if (i.length === 0)
        e && f.discard();
      else if (n.length > 0) {
        if (e)
          for (const m of g(this, sn))
            f.unskip_effect(m, (y) => {
              var v;
              (y.f & (Xe | Jt)) !== 0 ? f.schedule(y) : W(v = f, X, Yt).call(v, [y]);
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
          for (const m of g(this, An))
            (m.f & (Me | ge | Zn)) === 0 && Kr(m, c, l) && ((m.f & (Jt | Xe)) !== 0 ? (ee(m, ie), f.schedule(m)) : g(f, ht).add(m));
        if (g(f, ke).length > 0 && !g(f, Lt)) {
          f.apply();
          for (var u of g(f, ke))
            W(d = f, X, Or).call(d, u, [], []);
          R(f, ke, []);
        }
        f.deactivate();
      }
    }
  }
}, yn = function() {
  if (this.linked) {
    var e = g(this, Et), n = g(this, Rt);
    e === null ? br = n : R(e, Rt, n), n === null ? Gt = e : R(n, Et, e), this.linked = !1;
  }
};
let St = or;
function M(t) {
  var e = kn;
  kn = !0;
  try {
    for (var n; ; ) {
      if (wo(), D === null)
        return (
          /** @type {T} */
          n
        );
      D.flush();
    }
  } finally {
    kn = e;
  }
}
function Do() {
  try {
    lo();
  } catch (t) {
    Tt(t, Mr);
  }
}
let qe = null;
function ws(t) {
  var e = t.length;
  if (e !== 0) {
    for (var n = 0; n < e; ) {
      var r = t[n++];
      if ((r.f & (Me | ge)) === 0 && Ln(r) && (qe = /* @__PURE__ */ new Set(), dn(r), r.deps === null && r.first === null && r.nodes === null && r.teardown === null && r.ac === null && Ui(r), (qe == null ? void 0 : qe.size) > 0)) {
        Ft.clear();
        for (const s of qe) {
          if ((s.f & (Me | ge)) !== 0) continue;
          const i = [s];
          let a = s.parent;
          for (; a !== null; )
            qe.has(a) && (qe.delete(a), i.push(a)), a = a.parent;
          for (let l = i.length - 1; l >= 0; l--) {
            const o = i[l];
            (o.f & (Me | ge)) === 0 && dn(o);
          }
        }
        qe.clear();
      }
    }
    qe = null;
  }
}
function $i(t, e, n, r) {
  if (!n.has(t) && (n.add(t), t.reactions !== null))
    for (const s of t.reactions) {
      const i = s.f;
      (i & ue) !== 0 ? $i(
        /** @type {Derived} */
        s,
        e,
        n,
        r
      ) : (i & (Jt | Xe)) !== 0 && (i & ie) === 0 && Kr(s, e, r) && (ee(s, ie), Jr(
        /** @type {Effect} */
        s
      ));
    }
}
function Kr(t, e, n) {
  const r = n.get(t);
  if (r !== void 0) return r;
  if (t.deps !== null)
    for (const s of t.deps) {
      if (Yn.call(e, s))
        return !0;
      if ((s.f & ue) !== 0 && Kr(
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
function Jr(t) {
  D.schedule(t);
}
function Ai(t, e) {
  if (!((t.f & Je) !== 0 && (t.f & se) !== 0)) {
    (t.f & ie) !== 0 ? e.d.push(t) : (t.f & st) !== 0 && e.m.push(t), ee(t, se);
    for (var n = t.first; n !== null; )
      Ai(n, e), n = n.next;
  }
}
function Mi(t) {
  ee(t, se);
  for (var e = t.first; e !== null; )
    Mi(e), e = e.next;
}
let nr = /* @__PURE__ */ new Set();
const Ft = /* @__PURE__ */ new Map();
let Ii = !1;
function qt(t, e) {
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
function Ue(t, e) {
  const n = qt(t);
  return Gi(n), n;
}
// @__NO_SIDE_EFFECTS__
function Oi(t, e = !1, n = !0) {
  const r = qt(t);
  return e || (r.equals = pi), r;
}
function Ae(t, e, n = !1) {
  z !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!Ke || (z.f & Zn) !== 0) && mi() && (z.f & (ue | Xe | Jt | Zn)) !== 0 && (rt === null || !rt.has(t)) && po();
  let r = n ? mt(e) : e;
  return un(t, r, jn);
}
function un(t, e, n = null) {
  if (!t.equals(e)) {
    Ft.set(t, xt ? e : t.v);
    var r = St.ensure();
    if (r.capture(t, e), (t.f & ue) !== 0) {
      const s = (
        /** @type {Derived} */
        t
      );
      (t.f & ie) !== 0 && Yr(s), le === null && Xr(s);
    }
    t.wv = Yi(), Ri(t, ie, n), F !== null && (F.f & se) !== 0 && (F.f & (Je | gt)) === 0 && (Re === null ? Go([t]) : Re.push(t)), !r.is_fork && nr.size > 0 && !Ii && Po();
  }
  return e;
}
function Po() {
  Ii = !1;
  for (const t of nr) {
    (t.f & se) !== 0 && ee(t, st);
    let e;
    try {
      e = Ln(t);
    } catch {
      e = !0;
    }
    e && dn(t);
  }
  nr.clear();
}
function En(t) {
  Ae(t, t.v + 1);
}
function Ri(t, e, n) {
  var r = t.reactions;
  if (r !== null)
    for (var s = r.length, i = 0; i < s; i++) {
      var a = r[i], l = a.f, o = (l & ie) === 0;
      if (o && ee(a, e), (l & Zn) !== 0)
        nr.add(
          /** @type {Effect} */
          a
        );
      else if ((l & ue) !== 0) {
        var c = (
          /** @type {Derived} */
          a
        );
        le == null || le.delete(c), (l & Ht) === 0 && (l & Fe && (F === null || (F.f & Qn) === 0) && (a.f |= Ht), Ri(c, st, n));
      } else if (o) {
        var u = (
          /** @type {Effect} */
          a
        );
        (l & Xe) !== 0 && qe !== null && qe.add(u), n !== null ? n.push(u) : Jr(u);
      }
    }
}
function mt(t) {
  if (typeof t != "object" || t === null || Bt in t)
    return t;
  const e = ai(t);
  if (e !== Ka && e !== Ja)
    return t;
  var n = /* @__PURE__ */ new Map(), r = Vr(t), s = /* @__PURE__ */ Ue(0), i = Wt, a = (l) => {
    if (Wt === i)
      return l();
    var o = z, c = Wt;
    Te(null), Ss(i);
    var u = l();
    return Te(o), Ss(c), u;
  };
  return r && n.set("length", /* @__PURE__ */ Ue(
    /** @type {any[]} */
    t.length
  )), new Proxy(
    /** @type {any} */
    t,
    {
      defineProperty(l, o, c) {
        (!("value" in c) || c.configurable === !1 || c.enumerable === !1 || c.writable === !1) && fo();
        var u = n.get(o);
        return u === void 0 ? a(() => {
          var d = /* @__PURE__ */ Ue(c.value);
          return n.set(o, d), d;
        }) : Ae(u, c.value, !0), !0;
      },
      deleteProperty(l, o) {
        var c = n.get(o);
        if (c === void 0) {
          if (o in l) {
            const u = a(() => /* @__PURE__ */ Ue(re));
            n.set(o, u), En(s);
          }
        } else
          Ae(c, re), En(s);
        return !0;
      },
      get(l, o, c) {
        var m;
        if (o === Bt)
          return t;
        var u = n.get(o), d = o in l;
        if (u === void 0 && (!d || (m = Pt(l, o)) != null && m.writable) && (u = a(() => {
          var y = mt(d ? l[o] : re), v = /* @__PURE__ */ Ue(y);
          return v;
        }), n.set(o, u)), u !== void 0) {
          var f = O(u);
          return f === re ? void 0 : f;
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
        if (o === Bt)
          return !0;
        var c = n.get(o), u = c !== void 0 && c.v !== re || Reflect.has(l, o);
        if (c !== void 0 || F !== null && (!u || (f = Pt(l, o)) != null && f.writable)) {
          c === void 0 && (c = a(() => {
            var m = u ? mt(l[o]) : re, y = /* @__PURE__ */ Ue(m);
            return y;
          }), n.set(o, c));
          var d = O(c);
          if (d === re)
            return !1;
        }
        return u;
      },
      set(l, o, c, u) {
        var p;
        var d = n.get(o), f = o in l;
        if (r && o === "length")
          for (var m = c; m < /** @type {Source<number>} */
          d.v; m += 1) {
            var y = n.get(m + "");
            y !== void 0 ? Ae(y, re) : m in l && (y = a(() => /* @__PURE__ */ Ue(re)), n.set(m + "", y));
          }
        if (d === void 0)
          (!f || (p = Pt(l, o)) != null && p.writable) && (d = a(() => /* @__PURE__ */ Ue(void 0)), Ae(d, mt(c)), n.set(o, d));
        else {
          f = d.v !== re;
          var v = a(() => mt(c));
          Ae(d, v);
        }
        var b = Reflect.getOwnPropertyDescriptor(l, o);
        if (b != null && b.set && b.set.call(u, c), !f) {
          if (r && typeof o == "string") {
            var x = (
              /** @type {Source<number>} */
              n.get("length")
            ), h = Number(o);
            Number.isInteger(h) && h >= x.v && Ae(x, h + 1);
          }
          En(s);
        }
        return !0;
      },
      ownKeys(l) {
        O(s);
        var o = Reflect.ownKeys(l).filter((d) => {
          var f = n.get(d);
          return f === void 0 || f.v !== re;
        });
        for (var [c, u] of n)
          u.v !== re && !(c in l) && o.push(c);
        return o;
      },
      setPrototypeOf() {
        ho();
      }
    }
  );
}
function ks(t) {
  try {
    if (t !== null && typeof t == "object" && Bt in t)
      return t[Bt];
  } catch {
  }
  return t;
}
function Bo(t, e) {
  return Object.is(ks(t), ks(e));
}
var Es, Li, Di, Pi;
function Rr() {
  if (Es === void 0) {
    Es = window, Li = /Firefox/.test(navigator.userAgent);
    var t = Element.prototype, e = Node.prototype, n = Text.prototype;
    Di = Pt(e, "firstChild").get, Pi = Pt(e, "nextSibling").get, ys(t) && (t[Cr] = void 0, t[Hn] = null, t[Sr] = void 0, t.__e = void 0), ys(n) && (n[bn] = void 0);
  }
}
function nt(t = "") {
  return document.createTextNode(t);
}
// @__NO_SIDE_EFFECTS__
function fn(t) {
  return (
    /** @type {TemplateNode | null} */
    Di.call(t)
  );
}
// @__NO_SIDE_EFFECTS__
function _t(t) {
  return (
    /** @type {TemplateNode | null} */
    Pi.call(t)
  );
}
function P(t, e) {
  if (!H)
    return /* @__PURE__ */ fn(t);
  var n = /* @__PURE__ */ fn(J);
  if (n === null)
    n = J.appendChild(nt());
  else if (e && n.nodeType !== Gr) {
    var r = nt();
    return n == null || n.before(r), Ie(r), r;
  }
  return e && zi(
    /** @type {Text} */
    n
  ), Ie(n), n;
}
function j(t, e = 1, n = !1) {
  let r = H ? J : t;
  for (var s; e--; )
    s = r, r = /** @type {TemplateNode} */
    /* @__PURE__ */ _t(r);
  if (!H)
    return r;
  if (n) {
    if ((r == null ? void 0 : r.nodeType) !== Gr) {
      var i = nt();
      return r === null ? s == null || s.after(i) : r.before(i), Ie(i), i;
    }
    zi(
      /** @type {Text} */
      r
    );
  }
  return Ie(r), r;
}
function Bi(t) {
  t.textContent = "";
}
function Fi() {
  return !1;
}
function Zr(t, e, n) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    n ? document.createElement(t, { is: n }) : document.createElement(t)
  );
}
function zi(t) {
  if (
    /** @type {string} */
    t.nodeValue.length < 65536
  )
    return;
  let e = t.nextSibling;
  for (; e !== null && e.nodeType === Gr; )
    e.remove(), t.nodeValue += /** @type {string} */
    e.nodeValue, e = t.nextSibling;
}
let Ts = !1;
function Fo() {
  Ts || (Ts = !0, document.addEventListener(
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
function Qr(t) {
  var e = z, n = F;
  Te(null), ze(null);
  try {
    return t();
  } finally {
    Te(e), ze(n);
  }
}
function zo(t) {
  F === null && (z === null && oo(), ao()), xt && io();
}
function Wo(t, e) {
  var n = e.last;
  n === null ? e.last = e.first = t : (n.next = t, t.prev = n, e.last = t);
}
function at(t, e) {
  var n = F;
  n !== null && (n.f & ge) !== 0 && (t |= ge);
  var r = {
    ctx: xe,
    deps: null,
    nodes: null,
    f: t | ie | Fe,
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
  if ((t & on) !== 0)
    Kt !== null ? Kt.push(r) : St.ensure().schedule(r);
  else if (e !== null) {
    try {
      dn(r);
    } catch (a) {
      throw ye(r), a;
    }
    s.deps === null && s.teardown === null && s.nodes === null && s.first === s.last && // either `null`, or a singular child
    (s.f & jt) === 0 && (s = s.first, (t & Xe) !== 0 && (t & ln) !== 0 && s !== null && (s.f |= ln));
  }
  if (s !== null && (s.parent = n, n !== null && Wo(s, n), z !== null && (z.f & ue) !== 0 && (t & gt) === 0)) {
    var i = (
      /** @type {Derived} */
      z
    );
    (i.effects ?? (i.effects = [])).push(s);
  }
  return r;
}
function es() {
  return z !== null && !Ke;
}
function ts(t) {
  const e = at(ur, null);
  return ee(e, se), e.teardown = t, e;
}
function hr(t) {
  zo();
  var e = (
    /** @type {Effect} */
    F.f
  ), n = !z && (e & Je) !== 0 && xe !== null && !xe.i;
  if (n) {
    var r = (
      /** @type {ComponentContext} */
      xe
    );
    (r.e ?? (r.e = [])).push(t);
  } else
    return Wi(t);
}
function Wi(t) {
  return at(on | to, t);
}
function Ho(t) {
  St.ensure();
  const e = at(gt | jt, t);
  return () => {
    ye(e);
  };
}
function qo(t) {
  St.ensure();
  const e = at(gt | jt, t);
  return (n = {}) => new Promise((r) => {
    n.outro ? zt(e, () => {
      ye(e), r(void 0);
    }) : (ye(e), r(void 0));
  });
}
function Hi(t) {
  return at(on, t);
}
function Uo(t) {
  return at(Jt | jt, t);
}
function ns(t, e = 0) {
  return at(ur | e, t);
}
function V(t, e = [], n = [], r = []) {
  $o(r, e, n, (s) => {
    at(ur, () => {
      t(...s.map(O));
    });
  });
}
function rs(t, e = 0) {
  var n = at(Xe | e, t);
  return n;
}
function Be(t) {
  return at(Je | jt, t);
}
function qi(t) {
  var e = t.teardown;
  if (e !== null) {
    const n = xt, r = z;
    Cs(!0), Te(null);
    try {
      e.call(null);
    } finally {
      Cs(n), Te(r);
    }
  }
}
function ss(t, e = !1) {
  var n = t.first;
  for (t.first = t.last = null; n !== null; ) {
    const s = n.ac;
    s !== null && Qr(() => {
      s.abort(fr);
    });
    var r = n.next;
    (n.f & gt) !== 0 ? n.parent = null : ye(n, e), n = r;
  }
}
function jo(t) {
  for (var e = t.first; e !== null; ) {
    var n = e.next;
    (e.f & Je) === 0 && ye(e), e = n;
  }
}
function ye(t, e = !0) {
  var n = !1;
  (e || (t.f & eo) !== 0) && t.nodes !== null && t.nodes.end !== null && (Vo(
    t.nodes.start,
    /** @type {TemplateNode} */
    t.nodes.end
  ), n = !0), t.f |= Tr, ss(t, e && !n), Cn(t, 0);
  var r = t.nodes && t.nodes.t;
  if (r !== null)
    for (const i of r)
      i.stop();
  qi(t), t.f ^= Tr, t.f |= Me;
  var s = t.parent;
  s !== null && s.first !== null && Ui(t), t.next = t.prev = t.teardown = t.ctx = t.deps = t.fn = t.nodes = t.ac = t.b = null;
}
function Vo(t, e) {
  for (; t !== null; ) {
    var n = t === e ? null : /* @__PURE__ */ _t(t);
    t.remove(), t = n;
  }
}
function Ui(t) {
  var e = t.parent, n = t.prev, r = t.next;
  n !== null && (n.next = r), r !== null && (r.prev = n), e !== null && (e.first === t && (e.first = r), e.last === t && (e.last = n));
}
function zt(t, e, n = !0) {
  var r = [];
  ji(t, r, !0);
  var s = () => {
    n && ye(t), e && e();
  }, i = r.length;
  if (i > 0) {
    var a = () => --i || s();
    for (var l of r)
      l.out(a);
  } else
    s();
}
function ji(t, e, n) {
  if ((t.f & ge) === 0) {
    t.f ^= ge;
    var r = t.nodes && t.nodes.t;
    if (r !== null)
      for (const l of r)
        (l.is_global || n) && e.push(l);
    for (var s = t.first; s !== null; ) {
      var i = s.next;
      if ((s.f & gt) === 0) {
        var a = (s.f & ln) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (s.f & Je) !== 0 && (t.f & Xe) !== 0;
        ji(s, e, a ? n : !1);
      }
      s = i;
    }
  }
}
function rr(t) {
  Vi(t, !0);
}
function Vi(t, e) {
  if ((t.f & ge) !== 0) {
    t.f ^= ge, (t.f & se) === 0 && (ee(t, ie), St.ensure().schedule(t));
    for (var n = t.first; n !== null; ) {
      var r = n.next, s = (n.f & ln) !== 0 || (n.f & Je) !== 0;
      Vi(n, s ? e : !1), n = r;
    }
    var i = t.nodes && t.nodes.t;
    if (i !== null)
      for (const a of i)
        (a.is_global || e) && a.in();
  }
}
function is(t, e) {
  if (t.nodes)
    for (var n = t.nodes.start, r = t.nodes.end; n !== null; ) {
      var s = n === r ? null : /* @__PURE__ */ _t(n);
      e.append(n), n = s;
    }
}
let Vn = !1, xt = !1;
function Cs(t) {
  xt = t;
}
let z = null, Ke = !1;
function Te(t) {
  z = t;
}
let F = null;
function ze(t) {
  F = t;
}
let rt = null;
function Gi(t) {
  z !== null && (rt ?? (rt = /* @__PURE__ */ new Set())).add(t);
}
let Ee = null, Ce = 0, Re = null;
function Go(t) {
  Re = t;
}
let Xi = 1, At = 0, Wt = At;
function Ss(t) {
  Wt = t;
}
function Yi() {
  return ++Xi;
}
function Ln(t) {
  var e = t.f;
  if ((e & ie) !== 0)
    return !0;
  if (e & ue && (t.f &= ~Ht), (e & st) !== 0) {
    for (var n = (
      /** @type {Value[]} */
      t.deps
    ), r = n.length, s = 0; s < r; s++) {
      var i = n[s];
      if (Ln(
        /** @type {Derived} */
        i
      ) && Ti(
        /** @type {Derived} */
        i
      ), i.wv > t.wv)
        return !0;
    }
    (e & Fe) !== 0 && // During time traveling we don't want to reset the status so that
    // traversal of the graph in the other batches still happens
    le === null && ee(t, se);
  }
  return !1;
}
function Ki(t, e, n = !0) {
  var r = t.reactions;
  if (r !== null && !(rt !== null && rt.has(t)))
    for (var s = 0; s < r.length; s++) {
      var i = r[s];
      (i.f & ue) !== 0 ? Ki(
        /** @type {Derived} */
        i,
        e,
        !1
      ) : e === i && (n ? ee(i, ie) : (i.f & se) !== 0 && ee(i, st), Jr(
        /** @type {Effect} */
        i
      ));
    }
}
function Ji(t) {
  var v;
  var e = Ee, n = Ce, r = Re, s = z, i = rt, a = xe, l = Ke, o = Wt, c = t.f;
  Ee = /** @type {null | Value[]} */
  null, Ce = 0, Re = null, z = (c & (Je | gt)) === 0 ? t : null, rt = null, cn(t.ctx), Ke = !1, Wt = ++At, t.ac !== null && (Qr(() => {
    t.ac.abort(fr);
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
      if (m || Cn(t, Ce), f !== null && Ce > 0)
        for (f.length = Ce + Ee.length, y = 0; y < Ee.length; y++)
          f[Ce + y] = Ee[y];
      else
        t.deps = f = Ee;
      if (es() && (t.f & Fe) !== 0)
        for (y = Ce; y < f.length; y++)
          ((v = f[y]).reactions ?? (v.reactions = [])).push(t);
    } else !m && f !== null && Ce < f.length && (Cn(t, Ce), f.length = Ce);
    if (mi() && Re !== null && !Ke && f !== null && (t.f & (ue | st | ie)) === 0)
      for (y = 0; y < /** @type {Source[]} */
      Re.length; y++)
        Ki(
          Re[y],
          /** @type {Effect} */
          t
        );
    if (s !== null && s !== t) {
      if (At++, s.deps !== null)
        for (let b = 0; b < n; b += 1)
          s.deps[b].rv = At;
      if (e !== null)
        for (const b of e)
          b.rv = At;
      Re !== null && (r === null ? r = Re : r.push(.../** @type {Source[]} */
      Re));
    }
    return (t.f & Ct) !== 0 && (t.f ^= Ct), d;
  } catch (b) {
    return bi(b);
  } finally {
    t.f ^= Qn, Ee = e, Ce = n, Re = r, z = s, rt = i, cn(a), Ke = l, Wt = o;
  }
}
function Xo(t, e) {
  let n = e.reactions;
  if (n !== null) {
    var r = Xa.call(n, t);
    if (r !== -1) {
      var s = n.length - 1;
      s === 0 ? n = e.reactions = null : (n[r] = n[s], n.pop());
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
    (i.f & Fe) !== 0 && (i.f ^= Fe, i.f &= ~Ht), i.v !== re && Xr(i), Oo(i), Cn(i, 0);
  }
}
function Cn(t, e) {
  var n = t.deps;
  if (n !== null)
    for (var r = e; r < n.length; r++)
      Xo(t, n[r]);
}
function dn(t) {
  var e = t.f;
  if ((e & Me) === 0) {
    ee(t, se);
    var n = F, r = Vn;
    F = t, Vn = !0;
    try {
      (e & (Xe | li)) !== 0 ? jo(t) : ss(t), qi(t);
      var s = Ji(t);
      t.teardown = typeof s == "function" ? s : null, t.wv = Xi;
      var i;
      ii && _o && (t.f & ie) !== 0 && t.deps;
    } finally {
      Vn = r, F = n;
    }
  }
}
function O(t) {
  var e = t.f, n = (e & ue) !== 0;
  if (z !== null && !Ke) {
    var r = F !== null && (F.f & Me) !== 0;
    if (!r && (rt === null || !rt.has(t))) {
      var s = z.deps;
      if ((z.f & Qn) !== 0)
        t.rv < At && (t.rv = At, Ee === null && s !== null && s[Ce] === t ? Ce++ : Ee === null ? Ee = [t] : Ee.push(t));
      else {
        z.deps ?? (z.deps = []), Yn.call(z.deps, t) || z.deps.push(t);
        var i = t.reactions;
        i === null ? t.reactions = [z] : Yn.call(i, z) || i.push(z);
      }
    }
  }
  if (xt && Ft.has(t))
    return Ft.get(t);
  if (n) {
    var a = (
      /** @type {Derived} */
      t
    );
    if (xt) {
      var l = a.v;
      return ((a.f & se) === 0 && a.reactions !== null || Qi(a)) && (l = Yr(a)), Ft.set(a, l), l;
    }
    var o = (a.f & Fe) === 0 && !Ke && z !== null && (Vn || (z.f & Fe) !== 0), c = (a.f & Ut) === 0;
    Ln(a) && (o && (a.f |= Fe), Ti(a)), o && !c && (Ci(a), Zi(a));
  }
  if (le != null && le.has(t))
    return le.get(t);
  if ((t.f & Ct) !== 0)
    throw t.v;
  return t.v;
}
function Zi(t) {
  if (t.f |= Fe, t.deps !== null)
    for (const e of t.deps)
      (e.reactions ?? (e.reactions = [])).push(t), (e.f & ue) !== 0 && (e.f & Fe) === 0 && (Ci(
        /** @type {Derived} */
        e
      ), Zi(
        /** @type {Derived} */
        e
      ));
}
function Qi(t) {
  if (t.v === re) return !0;
  if (t.deps === null) return !1;
  for (const e of t.deps)
    if (Ft.has(e) || (e.f & ue) !== 0 && Qi(
      /** @type {Derived} */
      e
    ))
      return !0;
  return !1;
}
function as(t) {
  var e = Ke;
  try {
    return Ke = !0, t();
  } finally {
    Ke = e;
  }
}
const Mt = Symbol("events"), ea = /* @__PURE__ */ new Set(), Lr = /* @__PURE__ */ new Set();
function Yo(t, e, n, r = {}) {
  function s(i) {
    if (r.capture || Dr.call(e, i), !i.cancelBubble)
      return Qr(() => n == null ? void 0 : n.call(this, i));
  }
  return t.startsWith("pointer") || t.startsWith("touch") || t === "wheel" ? bt(() => {
    e.addEventListener(t, s, r);
  }) : e.addEventListener(t, s, r), s;
}
function pr(t, e, n, r, s) {
  var i = { capture: r, passive: s }, a = Yo(t, e, n, i);
  (e === document.body || // @ts-ignore
  e === window || // @ts-ignore
  e === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
  e instanceof HTMLMediaElement) && ts(() => {
    e.removeEventListener(t, a, i);
  });
}
function U(t, e, n) {
  (e[Mt] ?? (e[Mt] = {}))[t] = n;
}
function Oe(t) {
  for (var e = 0; e < t.length; e++)
    ea.add(t[e]);
  for (var n of Lr)
    n(t);
}
let Ns = null;
function Dr(t) {
  var v, b;
  var e = this, n = (
    /** @type {Node} */
    e.ownerDocument
  ), r = t.type, s = ((v = t.composedPath) == null ? void 0 : v.call(t)) || [], i = (
    /** @type {null | Element} */
    s[0] || t.target
  );
  Ns = t;
  var a = 0, l = Ns === t && t[Mt];
  if (l) {
    var o = s.indexOf(l);
    if (o !== -1 && (e === document || e === /** @type {any} */
    window)) {
      t[Mt] = e;
      return;
    }
    var c = s.indexOf(e);
    if (c === -1)
      return;
    o <= c && (a = o);
  }
  if (i = /** @type {Element} */
  s[a] || t.target, i !== e) {
    Jn(t, "currentTarget", {
      configurable: !0,
      get() {
        return i || n;
      }
    });
    var u = z, d = F;
    Te(null), ze(null);
    try {
      for (var f, m = []; i !== null && i !== e; ) {
        try {
          var y = (b = i[Mt]) == null ? void 0 : b[r];
          y != null && (!/** @type {any} */
          i.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
          // -> the target could not have been disabled because it emits the event in the first place
          t.target === i) && y.call(i, t);
        } catch (x) {
          f ? m.push(x) : f = x;
        }
        if (t.cancelBubble) break;
        a++, i = a < s.length ? (
          /** @type {Element} */
          s[a]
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
      t[Mt] = e, delete t.currentTarget, Te(u), ze(d);
    }
  }
}
var ni;
const xr = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  ((ni = globalThis == null ? void 0 : globalThis.window) == null ? void 0 : ni.trustedTypes) && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (t) => t
  })
);
function Ko(t) {
  return (
    /** @type {string} */
    (xr == null ? void 0 : xr.createHTML(t)) ?? t
  );
}
function Jo(t) {
  var e = Zr("template");
  return e.innerHTML = Ko(t.replaceAll("<!>", "<!---->")), e.content;
}
function Gn(t, e) {
  var n = (
    /** @type {Effect} */
    F
  );
  n.nodes === null && (n.nodes = { start: t, end: e, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function Y(t, e) {
  var n = (e & ja) !== 0, r = (e & Va) !== 0, s, i = !t.startsWith("<!>");
  return () => {
    if (H)
      return Gn(J, null), J;
    s === void 0 && (s = Jo(i ? t : "<!>" + t), n || (s = /** @type {TemplateNode} */
    /* @__PURE__ */ fn(s)));
    var a = (
      /** @type {TemplateNode} */
      r || Li ? document.importNode(s, !0) : s.cloneNode(!0)
    );
    if (n) {
      var l = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ fn(a)
      ), o = (
        /** @type {TemplateNode} */
        a.lastChild
      );
      Gn(l, o);
    } else
      Gn(a, a);
    return a;
  };
}
function G(t, e) {
  if (H) {
    var n = (
      /** @type {Effect & { nodes: EffectNodes }} */
      F
    );
    ((n.f & Ut) === 0 || n.nodes.end === null) && (n.nodes.end = J), Rn();
    return;
  }
  t !== null && t.before(
    /** @type {Node} */
    e
  );
}
const Zo = ["touchstart", "touchmove"];
function Qo(t) {
  return Zo.includes(t);
}
function ne(t, e) {
  var n = e == null ? "" : typeof e == "object" ? `${e}` : e;
  n !== /** @type {any} */
  (t[bn] ?? (t[bn] = t.nodeValue)) && (t[bn] = n, t.nodeValue = `${n}`);
}
function os(t, e) {
  return ta(t, e);
}
function el(t, e) {
  Rr(), e.intro = e.intro ?? !1;
  const n = e.target, r = H, s = J;
  try {
    for (var i = /* @__PURE__ */ fn(n); i && (i.nodeType !== On || /** @type {Comment} */
    i.data !== si); )
      i = /* @__PURE__ */ _t(i);
    if (!i)
      throw an;
    Ye(!0), Ie(
      /** @type {Comment} */
      i
    );
    const a = ta(t, { ...e, anchor: i });
    return Ye(!1), /**  @type {Exports} */
    a;
  } catch (a) {
    if (a instanceof Error && a.message.split(`
`).some((l) => l.startsWith("https://svelte.dev/e/")))
      throw a;
    return a !== an && console.warn("Failed to hydrate: ", a), e.recover === !1 && co(), Rr(), Bi(n), Ye(!1), os(t, e);
  } finally {
    Ye(r), Ie(s);
  }
}
const zn = /* @__PURE__ */ new Map();
function ta(t, { target: e, anchor: n, props: r = {}, events: s, context: i, intro: a = !0, transformError: l }) {
  Rr();
  var o = void 0, c = qo(() => {
    var u = n ?? e.appendChild(nt());
    So(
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
        if (i && (y.c = i), s && (r.$$events = s), H && Gn(
          /** @type {TemplateNode} */
          m,
          null
        ), o = t(m, r) || {}, H && (F.nodes.end = J, J === null || J.nodeType !== On || /** @type {Comment} */
        J.data !== jr))
          throw dr(), an;
        oe();
      },
      l
    );
    var d = /* @__PURE__ */ new Set(), f = (m) => {
      for (var y = 0; y < m.length; y++) {
        var v = m[y];
        if (!d.has(v)) {
          d.add(v);
          var b = Qo(v);
          for (const p of [e, document]) {
            var x = zn.get(p);
            x === void 0 && (x = /* @__PURE__ */ new Map(), zn.set(p, x));
            var h = x.get(v);
            h === void 0 ? (p.addEventListener(v, Dr, { passive: b }), x.set(v, 1)) : x.set(v, h + 1);
          }
        }
      }
    };
    return f(cr(ea)), Lr.add(f), () => {
      var b;
      for (var m of d)
        for (const x of [e, document]) {
          var y = (
            /** @type {Map<string, number>} */
            zn.get(x)
          ), v = (
            /** @type {number} */
            y.get(m)
          );
          --v == 0 ? (x.removeEventListener(m, Dr), y.delete(m), y.size === 0 && zn.delete(x)) : y.set(m, v);
        }
      Lr.delete(f), u !== n && ((b = u.parentNode) == null || b.removeChild(u));
    };
  });
  return Pr.set(o, c), o;
}
let Pr = /* @__PURE__ */ new WeakMap();
function na(t, e) {
  const n = Pr.get(t);
  return n ? (Pr.delete(t), n(e)) : Promise.resolve();
}
var Ve, et, $e, Dt, Mn, In, lr;
class tl {
  /**
   * @param {TemplateNode} anchor
   * @param {boolean} transition
   */
  constructor(e, n = !0) {
    /** @type {TemplateNode} */
    K(this, "anchor");
    /** @type {Map<Batch, Key>} */
    B(this, Ve, /* @__PURE__ */ new Map());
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
    B(this, et, /* @__PURE__ */ new Map());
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
    B(this, Dt, /* @__PURE__ */ new Set());
    /**
     * Whether to pause (i.e. outro) on change, or destroy immediately.
     * This is necessary for `<svelte:element>`
     */
    B(this, Mn, !0);
    /**
     * @param {Batch} batch
     */
    B(this, In, (e) => {
      if (g(this, Ve).has(e)) {
        var n = (
          /** @type {Key} */
          g(this, Ve).get(e)
        ), r = g(this, et).get(n);
        if (r)
          rr(r), g(this, Dt).delete(n);
        else {
          var s = g(this, $e).get(n);
          s && (rr(s.effect), g(this, et).set(n, s.effect), g(this, $e).delete(n), s.fragment.lastChild.remove(), this.anchor.before(s.fragment), r = s.effect);
        }
        for (const [i, a] of g(this, Ve)) {
          if (g(this, Ve).delete(i), i === e)
            break;
          const l = g(this, $e).get(a);
          l && (ye(l.effect), g(this, $e).delete(a));
        }
        for (const [i, a] of g(this, et)) {
          if (i === n || g(this, Dt).has(i)) continue;
          const l = () => {
            if (Array.from(g(this, Ve).values()).includes(i)) {
              var c = document.createDocumentFragment();
              is(a, c), c.append(nt()), g(this, $e).set(i, { effect: a, fragment: c });
            } else
              ye(a);
            g(this, Dt).delete(i), g(this, et).delete(i);
          };
          g(this, Mn) || !r ? (g(this, Dt).add(i), zt(a, l, !1)) : l();
        }
      }
    });
    /**
     * @param {Batch} batch
     */
    B(this, lr, (e) => {
      g(this, Ve).delete(e);
      const n = Array.from(g(this, Ve).values());
      for (const [r, s] of g(this, $e))
        n.includes(r) || (ye(s.effect), g(this, $e).delete(r));
    });
    this.anchor = e, R(this, Mn, n);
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
    ), s = Fi();
    if (n && !g(this, et).has(e) && !g(this, $e).has(e))
      if (s) {
        var i = document.createDocumentFragment(), a = nt();
        i.append(a), g(this, $e).set(e, {
          effect: Be(() => n(a)),
          fragment: i
        });
      } else
        g(this, et).set(
          e,
          Be(() => n(this.anchor))
        );
    if (g(this, Ve).set(r, e), s) {
      for (const [l, o] of g(this, et))
        l === e ? r.unskip_effect(o) : r.skip_effect(o);
      for (const [l, o] of g(this, $e))
        l === e ? r.unskip_effect(o.effect) : r.skip_effect(o.effect);
      r.oncommit(g(this, In)), r.ondiscard(g(this, lr));
    } else
      H && (this.anchor = J), g(this, In).call(this, r);
  }
}
Ve = new WeakMap(), et = new WeakMap(), $e = new WeakMap(), Dt = new WeakMap(), Mn = new WeakMap(), In = new WeakMap(), lr = new WeakMap();
function ot(t, e, n = !1) {
  var r;
  H && (r = J, Rn());
  var s = new tl(t), i = n ? ln : 0;
  function a(l, o) {
    if (H) {
      var c = di(
        /** @type {TemplateNode} */
        r
      );
      if (l !== parseInt(c.substring(1))) {
        var u = er();
        Ie(u), s.anchor = u, Ye(!1), s.ensure(l, o), Ye(!0);
        return;
      }
    }
    s.ensure(l, o);
  }
  rs(() => {
    var l = !1;
    e((o, c = 0) => {
      l = !0, a(c, o);
    }), l || a(-1, null);
  }, i);
}
function ra(t, e) {
  return e;
}
function nl(t, e, n) {
  for (var r = [], s = e.length, i, a = e.length, l = 0; l < s; l++) {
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
            Br(t, cr(i.done)), f.delete(i), f.size === 0 && (t.outrogroups = null);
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
      Bi(u), u.append(c), t.items.clear();
    }
    Br(t, e, !o);
  } else
    i = {
      pending: new Set(e),
      done: /* @__PURE__ */ new Set()
    }, (t.outrogroups ?? (t.outrogroups = /* @__PURE__ */ new Set())).add(i);
}
function Br(t, e, n = !0) {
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
      i.f |= tt;
      const a = document.createDocumentFragment();
      is(i, a);
    } else
      ye(e[s], n);
  }
}
var $s;
function sa(t, e, n, r, s, i = null) {
  var a = t, l = /* @__PURE__ */ new Map(), o = (e & ri) !== 0;
  if (o) {
    var c = (
      /** @type {Element} */
      t
    );
    a = H ? Ie(/* @__PURE__ */ fn(c)) : c.appendChild(nt());
  }
  H && Rn();
  var u = null, d = /* @__PURE__ */ Ei(() => {
    var p = n();
    return (
      /** @type {V[]} */
      Vr(p) ? p : p == null ? [] : cr(p)
    );
  }), f, m = /* @__PURE__ */ new Map(), y = !0;
  function v(p) {
    (h.effect.f & Me) === 0 && (h.pending.delete(p), h.fallback = u, rl(h, f, a, e, r), u !== null && (f.length === 0 ? (u.f & tt) === 0 ? rr(u) : (u.f ^= tt, _n(u, null, a)) : zt(u, () => {
      u = null;
    })));
  }
  function b(p) {
    h.pending.delete(p);
  }
  var x = rs(() => {
    f = /** @type {V[]} */
    O(d);
    var p = f.length;
    let _ = !1;
    if (H) {
      var w = di(a) === Ur;
      w !== (p === 0) && (a = er(), Ie(a), Ye(!1), _ = !0);
    }
    for (var E = /* @__PURE__ */ new Set(), C = (
      /** @type {Batch} */
      D
    ), k = Fi(), $ = 0; $ < p; $ += 1) {
      H && J.nodeType === On && /** @type {Comment} */
      J.data === jr && (a = /** @type {Comment} */
      J, _ = !0, Ye(!1));
      var T = f[$], S = r(T, $), N = y ? null : l.get(S);
      N ? (N.v && un(N.v, T), N.i && un(N.i, $), k && C.unskip_effect(N.e)) : (N = sl(
        l,
        y ? a : $s ?? ($s = nt()),
        T,
        S,
        $,
        s,
        e,
        n
      ), y || (N.e.f |= tt), l.set(S, N)), E.add(S);
    }
    if (p === 0 && i && !u && (y ? u = Be(() => i(a)) : (u = Be(() => i($s ?? ($s = nt()))), u.f |= tt)), p > E.size && so(), H && p > 0 && Ie(er()), !y)
      if (m.set(C, E), k) {
        for (const [q, me] of l)
          E.has(q) || C.skip_effect(me.e);
        C.oncommit(v), C.ondiscard(b);
      } else
        v(C);
    _ && Ye(!0), O(d);
  }), h = { effect: x, items: l, pending: m, outrogroups: null, fallback: u };
  y = !1, H && (a = J);
}
function hn(t) {
  for (; t !== null && (t.f & Je) === 0; )
    t = t.next;
  return t;
}
function rl(t, e, n, r, s) {
  var T, S, N, q, me, He, A, _e, vs;
  var i = (r & Fa) !== 0, a = e.length, l = t.items, o = hn(t.effect.first), c, u = null, d, f = [], m = [], y, v, b, x;
  if (i)
    for (x = 0; x < a; x += 1)
      y = e[x], v = s(y, x), b = /** @type {EachItem} */
      l.get(v).e, (b.f & tt) === 0 && ((S = (T = b.nodes) == null ? void 0 : T.a) == null || S.measure(), (d ?? (d = /* @__PURE__ */ new Set())).add(b));
  for (x = 0; x < a; x += 1) {
    if (y = e[x], v = s(y, x), b = /** @type {EachItem} */
    l.get(v).e, t.outrogroups !== null)
      for (const ct of t.outrogroups)
        ct.pending.delete(b), ct.done.delete(b);
    if ((b.f & ge) !== 0 && (rr(b), i && ((q = (N = b.nodes) == null ? void 0 : N.a) == null || q.unfix(), (d ?? (d = /* @__PURE__ */ new Set())).delete(b))), (b.f & tt) !== 0)
      if (b.f ^= tt, b === o)
        _n(b, null, n);
      else {
        var h = u ? u.next : o;
        b === t.effect.last && (t.effect.last = b.prev), b.prev && (b.prev.next = b.next), b.next && (b.next.prev = b.prev), wt(t, u, b), wt(t, b, h), _n(b, h, n), u = b, f = [], m = [], o = hn(u.next);
        continue;
      }
    if (b !== o) {
      if (c !== void 0 && c.has(b)) {
        if (f.length < m.length) {
          var p = m[0], _;
          u = p.prev;
          var w = f[0], E = f[f.length - 1];
          for (_ = 0; _ < f.length; _ += 1)
            _n(f[_], p, n);
          for (_ = 0; _ < m.length; _ += 1)
            c.delete(m[_]);
          wt(t, w.prev, E.next), wt(t, u, w), wt(t, E, p), o = p, u = E, x -= 1, f = [], m = [];
        } else
          c.delete(b), _n(b, o, n), wt(t, b.prev, b.next), wt(t, b, u === null ? t.effect.first : u.next), wt(t, u, b), u = b;
        continue;
      }
      for (f = [], m = []; o !== null && o !== b; )
        (c ?? (c = /* @__PURE__ */ new Set())).add(o), m.push(o), o = hn(o.next);
      if (o === null)
        continue;
    }
    (b.f & tt) === 0 && f.push(b), u = b, o = hn(b.next);
  }
  if (t.outrogroups !== null) {
    for (const ct of t.outrogroups)
      ct.pending.size === 0 && (Br(t, cr(ct.done)), (me = t.outrogroups) == null || me.delete(ct));
    t.outrogroups.size === 0 && (t.outrogroups = null);
  }
  if (o !== null || c !== void 0) {
    var C = [];
    if (c !== void 0)
      for (b of c)
        (b.f & ge) === 0 && C.push(b);
    for (; o !== null; )
      (o.f & ge) === 0 && o !== t.fallback && C.push(o), o = hn(o.next);
    var k = C.length;
    if (k > 0) {
      var $ = (r & ri) !== 0 && a === 0 ? n : null;
      if (i) {
        for (x = 0; x < k; x += 1)
          (A = (He = C[x].nodes) == null ? void 0 : He.a) == null || A.measure();
        for (x = 0; x < k; x += 1)
          (vs = (_e = C[x].nodes) == null ? void 0 : _e.a) == null || vs.fix();
      }
      nl(t, C, $);
    }
  }
  i && bt(() => {
    var ct, bs;
    if (d !== void 0)
      for (b of d)
        (bs = (ct = b.nodes) == null ? void 0 : ct.a) == null || bs.apply();
  });
}
function sl(t, e, n, r, s, i, a, l) {
  var o = (a & Pa) !== 0 ? (a & za) === 0 ? /* @__PURE__ */ Oi(n, !1, !1) : qt(n) : null, c = (a & Ba) !== 0 ? qt(s) : null;
  return {
    v: o,
    i: c,
    e: Be(() => (i(e, o ?? n, c ?? s, l), () => {
      t.delete(r);
    }))
  };
}
function _n(t, e, n) {
  if (t.nodes)
    for (var r = t.nodes.start, s = t.nodes.end, i = e && (e.f & tt) === 0 ? (
      /** @type {EffectNodes} */
      e.nodes.start
    ) : n; r !== null; ) {
      var a = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ _t(r)
      );
      if (i.before(r), r === s)
        return;
      r = a;
    }
}
function wt(t, e, n) {
  e === null ? t.effect.first = n : e.next = n, n === null ? t.effect.last = e : n.prev = e;
}
function ia(t, e, n, r, s) {
  var l;
  H && Rn();
  var i = (l = e.$$slots) == null ? void 0 : l[n], a = !1;
  i === !0 && (i = e.children, a = !0), i === void 0 || i(t, a ? () => r : r);
}
function fe(t, e) {
  Hi(() => {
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
      const s = Zr("style");
      s.id = e.hash, s.textContent = e.code, r.appendChild(s);
    }
  });
}
const As = [...` 	
\r\f \v\uFEFF`];
function il(t, e, n) {
  var r = t == null ? "" : "" + t;
  if (n) {
    for (var s of Object.keys(n))
      if (n[s])
        r = r ? r + " " + s : s;
      else if (r.length)
        for (var i = s.length, a = 0; (a = r.indexOf(s, a)) >= 0; ) {
          var l = a + i;
          (a === 0 || As.includes(r[a - 1])) && (l === r.length || As.includes(r[l])) ? r = (a === 0 ? "" : r.substring(0, a)) + r.substring(l + 1) : a = l;
        }
  }
  return r === "" ? null : r;
}
function al(t, e) {
  return t == null ? null : String(t);
}
function ls(t, e, n, r, s, i) {
  var a = (
    /** @type {any} */
    t[Cr]
  );
  if (H || a !== n || a === void 0) {
    var l = il(n, r, i);
    (!H || l !== t.getAttribute("class")) && (l == null ? t.removeAttribute("class") : t.className = l), t[Cr] = n;
  } else if (i && s !== i)
    for (var o in i) {
      var c = !!i[o];
      (s == null || c !== !!s[o]) && t.classList.toggle(o, c);
    }
  return i;
}
function aa(t, e, n, r) {
  var s = (
    /** @type {any} */
    t[Sr]
  );
  if (H || s !== e) {
    var i = al(e);
    (!H || i !== t.getAttribute("style")) && (i == null ? t.removeAttribute("style") : t.style.cssText = i), t[Sr] = e;
  }
  return r;
}
function oa(t, e, n = !1) {
  if (t.multiple) {
    if (e == null)
      return;
    if (!Vr(e))
      return bo();
    for (var r of t.options)
      r.selected = e.includes(Ms(r));
    return;
  }
  for (r of t.options) {
    var s = Ms(r);
    if (Bo(s, e)) {
      r.selected = !0;
      return;
    }
  }
  (!n || e !== void 0) && (t.selectedIndex = -1);
}
function ol(t) {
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
  }), ts(() => {
    e.disconnect();
  });
}
function Ms(t) {
  return "__value" in t ? t.__value : t.value;
}
const ll = Symbol("is custom element"), cl = Symbol("is html"), ul = fi ? "link" : "LINK", fl = fi ? "progress" : "PROGRESS";
function it(t) {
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
    t[ui] = n, bt(n), Fo();
  }
}
function yt(t, e) {
  var n = cs(t);
  n.value === (n.value = // treat null and undefined the same for the initial value
  e ?? void 0) || // @ts-expect-error
  // `progress` elements always need their value set when it's `0`
  t.value === e && (e !== 0 || t.nodeName !== fl) || (t.value = e ?? "");
}
function la(t, e) {
  var n = cs(t);
  n.checked !== (n.checked = // treat null and undefined the same for the initial value
  e ?? void 0) && (t.checked = e);
}
function dl(t, e) {
  e ? t.hasAttribute("selected") || t.setAttribute("selected", "") : t.removeAttribute("selected");
}
function Q(t, e, n, r) {
  var s = cs(t);
  H && (s[e] = t.getAttribute(e), e === "src" || e === "srcset" || e === "href" && t.nodeName === ul) || s[e] !== (s[e] = n) && (e === "loading" && (t[no] = n), n == null ? t.removeAttribute(e) : typeof n != "string" && ca(t).includes(e) ? t[e] = n : t.setAttribute(e, n));
}
function te(t, e, n) {
  var r = z, s = F;
  let i = H;
  H && Ye(!1), Te(null), ze(null);
  try {
    // `style` should use `set_attribute` rather than the setter
    e !== "style" && // Don't compute setters for custom elements while they aren't registered yet,
    // because during their upgrade/instantiation they might add more setters.
    // Instead, fall back to a simple "an object, then set as property" heuristic.
    (Fr.has(t.getAttribute("is") || t.nodeName) || // customElements may not be available in browser extension contexts
    !customElements || customElements.get(t.getAttribute("is") || t.nodeName.toLowerCase()) ? ca(t).includes(e) : n && typeof n == "object") ? t[e] = n : Q(t, e, n == null ? n : String(n));
  } finally {
    Te(r), ze(s), i && Ye(!0);
  }
}
function cs(t) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    t[Hn] ?? (t[Hn] = {
      [ll]: t.nodeName.includes("-"),
      [cl]: t.namespaceURI === Ga
    })
  );
}
var Fr = /* @__PURE__ */ new Map();
function ca(t) {
  var e = t.getAttribute("is") || t.nodeName, n = Fr.get(e);
  if (n) return n;
  Fr.set(e, n = []);
  for (var r, s = t, i = Element.prototype; i !== s; ) {
    r = Ya(s);
    for (var a in r)
      r[a].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      a !== "innerHTML" && a !== "textContent" && a !== "innerText" && n.push(a);
    s = ai(s);
  }
  return n;
}
function yr(t, e) {
  return t === e || (t == null ? void 0 : t[Bt]) === e;
}
function us(t = {}, e, n, r) {
  var s = (
    /** @type {ComponentContext} */
    xe.r
  ), i = (
    /** @type {Effect} */
    F
  );
  return Hi(() => {
    var a, l;
    return ns(() => {
      a = l, l = [], as(() => {
        yr(n(...l), t) || (e(t, ...l), a && yr(n(...a), t) && e(null, ...a));
      });
    }), () => {
      let o = i;
      for (; o !== s && o.parent !== null && o.parent.f & Tr; )
        o = o.parent;
      const c = () => {
        l && yr(n(...l), t) && e(null, ...l);
      }, u = o.teardown;
      o.teardown = () => {
        c(), u == null || u();
      };
    };
  }), t;
}
function I(t, e, n, r) {
  var _;
  var s = !0, i = (n & qa) !== 0, a = (n & Ua) !== 0, l = (
    /** @type {V} */
    r
  ), o = !0, c = (
    /** @type {Derived<V> | undefined} */
    void 0
  ), u = () => a && s ? (c ?? (c = /* @__PURE__ */ Tn(
    /** @type {() => V} */
    r
  )), O(c)) : (o && (o = !1, l = a ? as(
    /** @type {() => V} */
    r
  ) : (
    /** @type {V} */
    r
  )), l);
  let d;
  if (i) {
    var f = Bt in t || ci in t;
    d = ((_ = Pt(t, e)) == null ? void 0 : _.set) ?? (f && e in t ? (w) => t[e] = w : void 0);
  }
  var m, y = !1;
  i ? [m, y] = Eo(() => (
    /** @type {V} */
    t[e]
  )) : m = /** @type {V} */
  t[e], m === void 0 && r !== void 0 && (m = u(), d && (uo(), d(m)));
  var v;
  if (v = () => {
    var w = (
      /** @type {V} */
      t[e]
    );
    return w === void 0 ? u() : (o = !0, w);
  }, (n & Ha) === 0)
    return v;
  if (d) {
    var b = t.$$legacy;
    return (
      /** @type {() => V} */
      (function(w, E) {
        return arguments.length > 0 ? ((!E || b || y) && d(E ? v() : w), w) : v();
      })
    );
  }
  var x = !1, h = ((n & Wa) !== 0 ? Tn : Ei)(() => (x = !1, v()));
  i && O(h);
  var p = (
    /** @type {Effect} */
    F
  );
  return (
    /** @type {() => V} */
    (function(w, E) {
      if (arguments.length > 0) {
        const C = E ? O(h) : i ? mt(w) : w;
        return Ae(h, C), x = !0, l !== void 0 && (l = C), w;
      }
      return xt && x || (p.f & Me) !== 0 ? h.v : O(h);
    })
  );
}
function hl(t) {
  return new pl(t);
}
var pt, Pe;
class pl {
  /**
   * @param {ComponentConstructorOptions & {
   *  component: any;
   * }} options
   */
  constructor(e) {
    /** @type {any} */
    B(this, pt);
    /** @type {Record<string, any>} */
    B(this, Pe);
    var i;
    var n = /* @__PURE__ */ new Map(), r = (a, l) => {
      var o = /* @__PURE__ */ Oi(l, !1, !1);
      return n.set(a, o), o;
    };
    const s = new Proxy(
      { ...e.props || {}, $$events: {} },
      {
        get(a, l) {
          return O(n.get(l) ?? r(l, Reflect.get(a, l)));
        },
        has(a, l) {
          return l === ci ? !0 : (O(n.get(l) ?? r(l, Reflect.get(a, l))), Reflect.has(a, l));
        },
        set(a, l, o) {
          return Ae(n.get(l) ?? r(l, o), o), Reflect.set(a, l, o);
        }
      }
    );
    R(this, Pe, (e.hydrate ? el : os)(e.component, {
      target: e.target,
      anchor: e.anchor,
      props: s,
      context: e.context,
      intro: e.intro ?? !1,
      recover: e.recover,
      transformError: e.transformError
    })), (!((i = e == null ? void 0 : e.props) != null && i.$$host) || e.sync === !1) && M(), R(this, pt, s.$$events);
    for (const a of Object.keys(g(this, Pe)))
      a === "$set" || a === "$destroy" || a === "$on" || Jn(this, a, {
        get() {
          return g(this, Pe)[a];
        },
        /** @param {any} value */
        set(l) {
          g(this, Pe)[a] = l;
        },
        enumerable: !0
      });
    g(this, Pe).$set = /** @param {Record<string, any>} next */
    (a) => {
      Object.assign(s, a);
    }, g(this, Pe).$destroy = () => {
      na(g(this, Pe));
    };
  }
  /** @param {Record<string, any>} props */
  $set(e) {
    g(this, Pe).$set(e);
  }
  /**
   * @param {string} event
   * @param {(...args: any[]) => any} callback
   * @returns {any}
   */
  $on(e, n) {
    g(this, pt)[e] = g(this, pt)[e] || [];
    const r = (...s) => n.call(this, ...s);
    return g(this, pt)[e].push(r), () => {
      g(this, pt)[e] = g(this, pt)[e].filter(
        /** @param {any} fn */
        (s) => s !== r
      );
    };
  }
  $destroy() {
    g(this, Pe).$destroy();
  }
}
pt = new WeakMap(), Pe = new WeakMap();
let ua;
typeof HTMLElement == "function" && (ua = class extends HTMLElement {
  /**
   * @param {*} $$componentCtor
   * @param {*} $$slots
   * @param {ShadowRootInit | undefined} shadow_root_init
   */
  constructor(e, n, r) {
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
          const a = Zr("slot");
          s !== "default" && (a.name = s), G(i, a);
        };
      };
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const n = {}, r = ml(this);
      for (const s of this.$$s)
        s in r && (s === "default" && !this.$$d.children ? (this.$$d.children = e(s), n.default = !0) : n[s] = e(s));
      for (const s of this.attributes) {
        const i = this.$$g_p(s.name);
        i in this.$$d || (this.$$d[i] = Xn(i, s.value, this.$$p_d, "toProp"));
      }
      for (const s in this.$$p_d)
        !(s in this.$$d) && this[s] !== void 0 && (this.$$d[s] = this[s], delete this[s]);
      this.$$c = hl({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: n,
          $$host: this
        }
      }), this.$$me = Ho(() => {
        ns(() => {
          var s;
          this.$$r = !0;
          for (const i of Kn(this.$$c)) {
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
    return Kn(this.$$p_d).find(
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
function ml(t) {
  const e = {};
  return t.childNodes.forEach((n) => {
    e[
      /** @type {Element} node */
      n.slot || "default"
    ] = !0;
  }), e;
}
function de(t, e, n, r, s, i) {
  let a = class extends ua {
    constructor() {
      super(t, n, s), this.$$p_d = e;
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
        o = Xn(l, o, e), this.$$d[l] = o;
        var c = this.$$c;
        if (c) {
          var u = (d = Pt(c, l)) == null ? void 0 : d.get;
          u ? c[l] = o : c.$set({ [l]: o });
        }
      }
    });
  }), r.forEach((l) => {
    Jn(a.prototype, l, {
      get() {
        var o;
        return (o = this.$$c) == null ? void 0 : o[l];
      }
    });
  }), t.element = /** @type {any} */
  a, a;
}
var vl = /* @__PURE__ */ Y('<span class="lbl"> </span>'), bl = /* @__PURE__ */ Y('<label class="xi-slider svelte-1uvr863"><!> <input type="range" class="svelte-1uvr863"/> <span class="val svelte-1uvr863"> </span></label>');
const gl = {
  hash: "svelte-1uvr863",
  code: '.xi-slider.svelte-1uvr863 {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}input[type="range"].svelte-1uvr863 {accent-color:var(--xi-accent, #3b82f6);vertical-align:middle;}.val.svelte-1uvr863 {min-width:2.5em;text-align:right;font-variant-numeric:tabular-nums;}'
};
function xl(t, e) {
  ae(e, !0), fe(t, gl);
  let n = I(e, "value", 15, 0), r = I(e, "min", 7, 0), s = I(e, "max", 7, 100), i = I(e, "step", 7, 1), a = I(e, "label", 7, ""), l = I(e, "disabled", 7, !1);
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
      return r();
    },
    set min(p = 0) {
      r(p), M();
    },
    get max() {
      return s();
    },
    set max(p = 100) {
      s(p), M();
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
  }, m = bl(), y = P(m);
  {
    var v = (p) => {
      var _ = vl(), w = P(_, !0);
      L(_), V(() => ne(w, a())), G(p, _);
    };
    ot(y, (p) => {
      a() && p(v);
    });
  }
  var b = j(y, 2);
  it(b);
  var x = j(b, 2), h = P(x, !0);
  return L(x), L(m), V(() => {
    Q(b, "min", r()), Q(b, "max", s()), Q(b, "step", i()), yt(b, n()), b.disabled = l(), ne(h, n());
  }), U("input", b, u), U("change", b, d), G(t, m), oe(f);
}
Oe(["input", "change"]);
customElements.define("xi-slider", de(
  xl,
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
let pe = null, be = null;
const yl = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "±", "0", "."];
function _l(t) {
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
  for (const c of yl) s.appendChild(i(c, "xi-numpad-key", () => Is(c, r)));
  const a = t.createElement("div");
  a.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:0.4rem;margin-top:0.4rem", a.appendChild(i("⌫", "xi-numpad-back", () => Is("back", r)));
  const l = i("Cancel", "xi-numpad-cancel", () => sr()), o = i("OK", "xi-numpad-ok", () => wl());
  return o.style.background = "var(--xi-accent,#3b82f6)", o.style.color = "#fff", a.appendChild(l), a.appendChild(o), e.append(n, r, s, a), pe.appendChild(e), pe.addEventListener("click", (c) => {
    c.target === pe && sr();
  }), t.body.appendChild(pe), pe._parts = { cap: n, disp: r }, pe;
}
function Is(t, e) {
  be && (t === "back" ? be.buf = be.buf.slice(0, -1) : t === "±" ? be.buf = be.buf.startsWith("-") ? be.buf.slice(1) : "-" + be.buf : t === "." && be.buf.includes(".") || (be.buf += t), e.textContent = be.buf || "0");
}
function sr() {
  pe && (pe.style.display = "none"), be = null;
}
function wl() {
  if (!be) return;
  const { buf: t, min: e, max: n, onCommit: r } = be;
  let s = Number(t);
  if (t === "" || t === "-" || Number.isNaN(s)) return sr();
  e != null && s < e && (s = e), n != null && s > n && (s = n), sr(), r == null || r(s);
}
function fa(t = {}) {
  const e = t.document || globalThis.document;
  if (!e || !e.body) return !1;
  const n = _l(e);
  return be = {
    buf: t.value == null || t.value === "" ? "" : String(t.value),
    min: t.min,
    max: t.max,
    onCommit: t.onCommit
  }, n._parts.cap.textContent = t.label || "", n._parts.disp.textContent = be.buf || "0", n.style.display = "flex", !0;
}
var kl = /* @__PURE__ */ Y('<span class="lbl"> </span>'), El = /* @__PURE__ */ Y('<label class="xi-number svelte-rftut7"><!> <input type="number" class="svelte-rftut7"/></label>');
const Tl = {
  hash: "svelte-rftut7",
  code: ".xi-number.svelte-rftut7 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}input.svelte-rftut7 {width:6em;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);accent-color:var(--xi-accent, #3b82f6);}input.svelte-rftut7:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function Cl(t, e) {
  ae(e, !0), fe(t, Tl);
  let n = I(e, "value", 15, 0), r = I(e, "min", 7), s = I(e, "max", 7), i = I(e, "step", 7, 1), a = I(e, "label", 7, ""), l = I(e, "disabled", 7, !1), o = I(e, "numpad", 7, !1);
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
      n(_), M();
    },
    get min() {
      return r();
    },
    set min(_) {
      r(_), M();
    },
    get max() {
      return s();
    },
    set max(_) {
      s(_), M();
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
  }, b = El(), x = P(b);
  {
    var h = (_) => {
      var w = kl(), E = P(w, !0);
      L(w), V(() => ne(E, a())), G(_, w);
    };
    ot(x, (_) => {
      a() && _(h);
    });
  }
  var p = j(x, 2);
  return it(p), L(b), V(() => {
    Q(p, "min", r()), Q(p, "max", s()), Q(p, "step", i()), yt(p, n()), p.disabled = l();
  }), U("input", p, f), U("change", p, m), pr("focus", p, y), G(t, b), oe(v);
}
Oe(["input", "change"]);
customElements.define("xi-number", de(
  Cl,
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
var Sl = /* @__PURE__ */ Y('<span class="lbl"> </span>'), Nl = /* @__PURE__ */ Y('<div class="xi-stepper svelte-1lb9b19"><!> <div class="grp svelte-1lb9b19"><button type="button" class="pm svelte-1lb9b19" aria-label="decrement">−</button> <input type="number" class="svelte-1lb9b19"/> <button type="button" class="pm svelte-1lb9b19" aria-label="increment">+</button></div></div>');
const $l = {
  hash: "svelte-1lb9b19",
  code: `.xi-stepper.svelte-1lb9b19 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.grp.svelte-1lb9b19 {display:inline-flex;align-items:stretch;}.pm.svelte-1lb9b19 {\r
    /* big hit targets: kiosk/touch first */min-width:2.2rem;min-height:2.2rem;font-size:1.1rem;line-height:1;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);cursor:pointer;}.pm.svelte-1lb9b19:first-child {border-radius:var(--xi-radius, 3px) 0 0 var(--xi-radius, 3px);}.pm.svelte-1lb9b19:last-child  {border-radius:0 var(--xi-radius, 3px) var(--xi-radius, 3px) 0;}.pm.svelte-1lb9b19:disabled {opacity:0.5;cursor:default;}input.svelte-1lb9b19 {width:4.5em;text-align:center;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-left:0;border-right:0;accent-color:var(--xi-accent, #3b82f6);-moz-appearance:textfield;}input.svelte-1lb9b19::-webkit-outer-spin-button, input.svelte-1lb9b19::-webkit-inner-spin-button {-webkit-appearance:none;margin:0;   /* our own +/- replace the native spinners */}input.svelte-1lb9b19:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}`
};
function Al(t, e) {
  ae(e, !0), fe(t, $l);
  let n = I(e, "value", 15, 0), r = I(e, "min", 7), s = I(e, "max", 7), i = I(e, "step", 7, 1), a = I(e, "label", 7, ""), l = I(e, "disabled", 7, !1), o = I(e, "numpad", 7, !0);
  const c = e.$$host, u = () => c.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 })), d = (k) => (r() != null && k < r() && (k = r()), s() != null && k > s() && (k = s()), k), f = (k) => {
    const $ = Number(i()) || 1, T = r() != null ? Number(r()) : 0;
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
      min: r(),
      max: s(),
      label: a(),
      onCommit: (k) => {
        n(f(Number(k))), u();
      }
    });
  }
  var b = {
    get value() {
      return n();
    },
    set value(k = 0) {
      n(k), M();
    },
    get min() {
      return r();
    },
    set min(k) {
      r(k), M();
    },
    get max() {
      return s();
    },
    set max(k) {
      s(k), M();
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
  }, x = Nl(), h = P(x);
  {
    var p = (k) => {
      var $ = Sl(), T = P($, !0);
      L($), V(() => ne(T, a())), G(k, $);
    };
    ot(h, (k) => {
      a() && k(p);
    });
  }
  var _ = j(h, 2), w = P(_), E = j(w, 2);
  it(E);
  var C = j(E, 2);
  return L(_), L(x), V(() => {
    w.disabled = l(), Q(E, "min", r()), Q(E, "max", s()), Q(E, "step", i()), yt(E, n()), E.disabled = l(), C.disabled = l();
  }), U("click", w, () => m(-1)), U("change", E, y), pr("focus", E, v), U("click", C, () => m(1)), G(t, x), oe(b);
}
Oe(["click", "change"]);
customElements.define("xi-stepper", de(
  Al,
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
var Ml = /* @__PURE__ */ Y('<div class="head svelte-13cert5"><span class="lbl"> </span><span class="val svelte-13cert5"> </span></div>'), Il = /* @__PURE__ */ Y('<div><!> <div class="track svelte-13cert5"><div class="fill svelte-13cert5"></div> <input class="h lo svelte-13cert5" type="range"/> <input class="h hi svelte-13cert5" type="range"/></div></div>');
const Ol = {
  hash: "svelte-13cert5",
  code: `.xi-range.svelte-13cert5 {display:block;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-13cert5 {display:flex;justify-content:space-between;margin-bottom:0.3rem;}.val.svelte-13cert5 {color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}.track.svelte-13cert5 {position:relative;height:1.6rem;}.track.svelte-13cert5::before {content:"";position:absolute;left:0;right:0;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-border, #ccc);}.fill.svelte-13cert5 {position:absolute;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-accent, #3b82f6);}\r
  /* Two natives stacked on one track; only the thumbs take pointer events, so\r
     each handle stays independently draggable. */.h.svelte-13cert5 {position:absolute;left:0;right:0;top:0;width:100%;margin:0;height:1.6rem;background:none;pointer-events:none;-webkit-appearance:none;appearance:none;}.h.svelte-13cert5::-webkit-slider-thumb {-webkit-appearance:none;pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;background:var(--xi-accent, #3b82f6);border:2px solid var(--xi-bg, #fff);cursor:pointer;}.h.svelte-13cert5::-moz-range-thumb {pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;border:2px solid var(--xi-bg, #fff);background:var(--xi-accent, #3b82f6);cursor:pointer;}.disabled.svelte-13cert5 {opacity:0.5;}`
};
function Rl(t, e) {
  ae(e, !0), fe(t, Ol);
  let n = I(e, "low", 15, 0), r = I(e, "high", 15, 100), s = I(e, "min", 7, 0), i = I(e, "max", 7, 100), a = I(e, "step", 7, 1), l = I(e, "label", 7, ""), o = I(e, "disabled", 7, !1);
  const c = e.$$host, u = () => c.dispatchEvent(new CustomEvent("change", {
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
  function m(k) {
    r(Math.max(d(k.target.value), Number(n()))), u();
  }
  const y = (k) => {
    const $ = Number(i()) - Number(s());
    return $ > 0 ? (Number(k) - Number(s())) / $ * 100 : 0;
  };
  var v = {
    get low() {
      return n();
    },
    set low(k = 0) {
      n(k), M();
    },
    get high() {
      return r();
    },
    set high(k = 100) {
      r(k), M();
    },
    get min() {
      return s();
    },
    set min(k = 0) {
      s(k), M();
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
  }, b = Il();
  let x;
  var h = P(b);
  {
    var p = (k) => {
      var $ = Ml(), T = P($), S = P(T, !0);
      L(T);
      var N = j(T), q = P(N);
      L(N), L($), V(() => {
        ne(S, l()), ne(q, `${n() ?? ""} – ${r() ?? ""}`);
      }), G(k, $);
    };
    ot(h, (k) => {
      l() && k(p);
    });
  }
  var _ = j(h, 2), w = P(_), E = j(w, 2);
  it(E);
  var C = j(E, 2);
  return it(C), L(_), L(b), V(
    (k, $) => {
      x = ls(b, 1, "xi-range svelte-13cert5", null, x, { disabled: o() }), aa(w, `left:${k ?? ""}%; right:${$ ?? ""}%`), Q(E, "min", s()), Q(E, "max", i()), Q(E, "step", a()), yt(E, n()), E.disabled = o(), Q(E, "aria-label", `${l() ?? ""} low`), Q(C, "min", s()), Q(C, "max", i()), Q(C, "step", a()), yt(C, r()), C.disabled = o(), Q(C, "aria-label", `${l() ?? ""} high`);
    },
    [() => y(n()), () => 100 - y(r())]
  ), U("input", E, f), U("input", C, m), G(t, b), oe(v);
}
Oe(["input"]);
customElements.define("xi-range", de(
  Rl,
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
var Ll = /* @__PURE__ */ Y('<span class="lbl"> </span>'), Dl = /* @__PURE__ */ Y('<label class="xi-toggle svelte-134vqqw"><input type="checkbox" class="svelte-134vqqw"/> <!></label>');
const Pl = {
  hash: "svelte-134vqqw",
  code: ".xi-toggle.svelte-134vqqw {display:inline-flex;align-items:center;gap:0.4rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);cursor:pointer;}input.svelte-134vqqw {accent-color:var(--xi-accent, #3b82f6);}"
};
function Bl(t, e) {
  ae(e, !0), fe(t, Pl);
  let n = I(e, "value", 15, !1), r = I(e, "label", 7, ""), s = I(e, "disabled", 7, !1);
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
      return r();
    },
    set label(f = "") {
      r(f), M();
    },
    get disabled() {
      return s();
    },
    set disabled(f = !1) {
      s(f), M();
    }
  }, o = Dl(), c = P(o);
  it(c);
  var u = j(c, 2);
  {
    var d = (f) => {
      var m = Ll(), y = P(m, !0);
      L(m), V(() => ne(y, r())), G(f, m);
    };
    ot(u, (f) => {
      r() && f(d);
    });
  }
  return L(o), V(() => {
    la(c, n()), c.disabled = s();
  }), U("change", c, a), G(t, o), oe(l);
}
Oe(["change"]);
customElements.define("xi-toggle", de(
  Bl,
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
var Fl = /* @__PURE__ */ Y('<span class="lbl"> </span>'), zl = /* @__PURE__ */ Y('<label class="opt svelte-9xsguj"><input type="radio" class="svelte-9xsguj"/> <span> </span></label>'), Wl = /* @__PURE__ */ Y('<div class="xi-radio svelte-9xsguj" role="radiogroup"><!> <!></div>');
const Hl = {
  hash: "svelte-9xsguj",
  code: ".xi-radio.svelte-9xsguj {display:inline-flex;align-items:center;gap:0.75rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}.opt.svelte-9xsguj {display:inline-flex;align-items:center;gap:0.25rem;cursor:pointer;}input.svelte-9xsguj {accent-color:var(--xi-accent, #3b82f6);}"
};
function ql(t, e) {
  ae(e, !0), fe(t, Hl);
  let n = I(e, "value", 15, ""), r = I(e, "options", 23, () => []), s = I(e, "label", 7, ""), i = I(e, "disabled", 7, !1), a = I(e, "name", 7, "xi-radio");
  const l = e.$$host, o = /* @__PURE__ */ $t(() => da(r()));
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
      return r();
    },
    set options(v = []) {
      r(v), M();
    },
    get label() {
      return s();
    },
    set label(v = "") {
      s(v), M();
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
  }, d = Wl(), f = P(d);
  {
    var m = (v) => {
      var b = Fl(), x = P(b, !0);
      L(b), V(() => ne(x, s())), G(v, b);
    };
    ot(f, (v) => {
      s() && v(m);
    });
  }
  var y = j(f, 2);
  return sa(y, 17, () => O(o), ra, (v, b) => {
    var x = zl(), h = P(x);
    it(h);
    var p = j(h, 2), _ = P(p, !0);
    L(p), L(x), V(() => {
      Q(h, "name", a()), yt(h, O(b).value), la(h, O(b).value === n()), h.disabled = i(), ne(_, O(b).label);
    }), U("change", h, () => c(O(b).value)), G(v, x);
  }), L(d), G(t, d), oe(u);
}
Oe(["change"]);
customElements.define("xi-radio", de(
  ql,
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
var Ul = /* @__PURE__ */ Y('<span class="lbl"> </span>'), jl = /* @__PURE__ */ Y("<option> </option>"), Vl = /* @__PURE__ */ Y('<label class="xi-dropdown svelte-11hi6qb"><!> <select class="svelte-11hi6qb"></select></label>');
const Gl = {
  hash: "svelte-11hi6qb",
  code: ".xi-dropdown.svelte-11hi6qb {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}select.svelte-11hi6qb {padding:0.15rem 0.3rem;}"
};
function Xl(t, e) {
  ae(e, !0), fe(t, Gl);
  let n = I(e, "value", 15, ""), r = I(e, "options", 23, () => []), s = I(e, "label", 7, ""), i = I(e, "disabled", 7, !1);
  const a = e.$$host, l = /* @__PURE__ */ $t(() => da(r()));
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
      return r();
    },
    set options(v = []) {
      r(v), M();
    },
    get label() {
      return s();
    },
    set label(v = "") {
      s(v), M();
    },
    get disabled() {
      return i();
    },
    set disabled(v = !1) {
      i(v), M();
    }
  }, u = Vl(), d = P(u);
  {
    var f = (v) => {
      var b = Ul(), x = P(b, !0);
      L(b), V(() => ne(x, s())), G(v, b);
    };
    ot(d, (v) => {
      s() && v(f);
    });
  }
  var m = j(d, 2);
  sa(m, 21, () => O(l), ra, (v, b) => {
    var x = jl(), h = P(x, !0);
    L(x);
    var p = {};
    V(() => {
      dl(x, O(b).value === n()), ne(h, O(b).label), p !== (p = O(b).value) && (x.value = (x.__value = O(b).value) ?? "");
    }), G(v, x);
  }), L(m);
  var y;
  return ol(m), L(u), V(() => {
    m.disabled = i(), y !== (y = n()) && (m.value = (m.__value = n()) ?? "", oa(m, n()));
  }), U("change", m, o), G(t, u), oe(c);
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
var Yl = /* @__PURE__ */ Y('<input class="xi-text svelte-2ie6yp" type="text"/>');
const Kl = {
  hash: "svelte-2ie6yp",
  code: ".xi-text.svelte-2ie6yp {box-sizing:border-box;width:100%;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.3em 0.5em;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.xi-text.svelte-2ie6yp:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function Jl(t, e) {
  ae(e, !0), fe(t, Kl);
  let n = I(e, "value", 15, ""), r = I(e, "placeholder", 7, ""), s = I(e, "disabled", 7, !1);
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
      return r();
    },
    set placeholder(d = "") {
      r(d), M();
    },
    get disabled() {
      return s();
    },
    set disabled(d = !1) {
      s(d), M();
    }
  }, u = Yl();
  return it(u), V(() => {
    yt(u, n()), Q(u, "placeholder", r()), u.disabled = s();
  }), U("input", u, l), U("change", u, o), G(t, u), oe(c);
}
Oe(["input", "change"]);
customElements.define("xi-text", de(Jl, { value: { reflect: !0 }, placeholder: {}, disabled: {} }, [], [], { mode: "open" }));
var Zl = /* @__PURE__ */ Y('<span class="lbl"> </span>'), Ql = /* @__PURE__ */ Y('<label class="xi-file svelte-1k7rr2q"><!> <span class="wrap svelte-1k7rr2q"><input type="text" placeholder="path…" class="svelte-1k7rr2q"/> <button type="button" class="svelte-1k7rr2q">Browse…</button></span></label>');
const ec = {
  hash: "svelte-1k7rr2q",
  code: ".xi-file.svelte-1k7rr2q {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-1k7rr2q {display:inline-flex;align-items:stretch;gap:0.3rem;min-width:0;}input.svelte-1k7rr2q {flex:1;min-width:0;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}input.svelte-1k7rr2q:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}button.svelte-1k7rr2q {min-height:2.2rem;padding:0 0.7rem;cursor:pointer;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}button.svelte-1k7rr2q:disabled {opacity:0.5;cursor:default;}"
};
function tc(t, e) {
  ae(e, !0), fe(t, ec);
  let n = I(e, "value", 15, ""), r = I(e, "label", 7, ""), s = I(e, "disabled", 7, !1), i = I(e, "accept", 7, "");
  const a = e.$$host, l = (x, h) => a.dispatchEvent(new CustomEvent(x, { detail: h, bubbles: !0, composed: !0 }));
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
      n(x), M();
    },
    get label() {
      return r();
    },
    set label(x = "") {
      r(x), M();
    },
    get disabled() {
      return s();
    },
    set disabled(x = !1) {
      s(x), M();
    },
    get accept() {
      return i();
    },
    set accept(x = "") {
      i(x), M();
    }
  }, d = Ql(), f = P(d);
  {
    var m = (x) => {
      var h = Zl(), p = P(h, !0);
      L(h), V(() => ne(p, r())), G(x, h);
    };
    ot(f, (x) => {
      r() && x(m);
    });
  }
  var y = j(f, 2), v = P(y);
  it(v);
  var b = j(v, 2);
  return L(y), L(d), V(() => {
    yt(v, n()), v.disabled = s(), b.disabled = s();
  }), U("change", v, o), U("click", b, c), G(t, d), oe(u);
}
Oe(["change", "click"]);
customElements.define("xi-file", de(
  tc,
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
var nc = /* @__PURE__ */ Y('<span class="lbl"> </span>'), rc = /* @__PURE__ */ Y('<label class="xi-color svelte-1e63hlr"><!> <span class="wrap svelte-1e63hlr"><input type="color" class="svelte-1e63hlr"/> <code class="hex svelte-1e63hlr"> </code></span></label>');
const sc = {
  hash: "svelte-1e63hlr",
  code: `.xi-color.svelte-1e63hlr {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-1e63hlr {display:inline-flex;align-items:center;gap:0.4rem;}input[type="color"].svelte-1e63hlr {\r
    /* a big square swatch — touch-friendly, and reads as a colour, not a field */width:2.2rem;height:2.2rem;padding:0;cursor:pointer;background:none;border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.hex.svelte-1e63hlr {font-variant-numeric:tabular-nums;opacity:0.8;}`
};
function ic(t, e) {
  ae(e, !0), fe(t, sc);
  let n = I(e, "value", 15, "#000000"), r = I(e, "label", 7, ""), s = I(e, "disabled", 7, !1);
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
      return r();
    },
    set label(x = "") {
      r(x), M();
    },
    get disabled() {
      return s();
    },
    set disabled(x = !1) {
      s(x), M();
    }
  }, u = rc(), d = P(u);
  {
    var f = (x) => {
      var h = nc(), p = P(h, !0);
      L(h), V(() => ne(p, r())), G(x, h);
    };
    ot(d, (x) => {
      r() && x(f);
    });
  }
  var m = j(d, 2), y = P(m);
  it(y);
  var v = j(y, 2), b = P(v, !0);
  return L(v), L(m), L(u), V(() => {
    yt(y, n()), y.disabled = s(), ne(b, n());
  }), U("input", y, l), U("change", y, o), G(t, u), oe(c);
}
Oe(["input", "change"]);
customElements.define("xi-color", de(
  ic,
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
function fs(t, e, n) {
  return { x: (e - t.panX) / t.scale, y: (n - t.panY) / t.scale };
}
function ac(t, e, n) {
  return { x: t.panX + e * t.scale, y: t.panY + n * t.scale };
}
const oc = 0.05, lc = 64, cc = (t) => Math.max(oc, Math.min(lc, t));
function zr(t) {
  return !t.imgW || !t.imgH || !t.viewW || !t.viewH || (t.scale = Math.min(t.viewW / t.imgW, t.viewH / t.imgH) * 0.95, t.panX = (t.viewW - t.imgW * t.scale) / 2, t.panY = (t.viewH - t.imgH * t.scale) / 2), t;
}
function uc(t) {
  return t.scale = 1, t.panX = (t.viewW - t.imgW) / 2, t.panY = (t.viewH - t.imgH) / 2, t;
}
function pa(t, e, n, r) {
  const { x: s, y: i } = fs(t, e, n);
  return t.scale = cc(t.scale * r), t.panX = e - s * t.scale, t.panY = n - i * t.scale, t;
}
function fc(t, e, n) {
  return t.panX += e, t.panY += n, t;
}
var dc = /* @__PURE__ */ Y('<canvas class="svelte-189yyp4"></canvas>');
const hc = {
  hash: "svelte-189yyp4",
  code: ":host {display:block;width:100%;height:100%;}canvas.svelte-189yyp4 {width:100%;height:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:grab;touch-action:none;image-rendering:pixelated;}canvas.svelte-189yyp4:active {cursor:grabbing;}"
};
function pc(t, e) {
  ae(e, !0), fe(t, hc);
  const n = e.$$host;
  let r;
  const s = ha();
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
  function d(w) {
    if (u(w)) {
      f(w);
      return;
    }
    const E = new Image();
    E.onload = () => f(E), E.src = typeof w == "string" ? w : w.dataUrl;
  }
  function f(w) {
    const E = !s.imgW;
    i = w, s.imgW = w.naturalWidth || w.width, s.imgH = w.naturalHeight || w.height, a = document.createElement("canvas"), a.width = s.imgW, a.height = s.imgH, a.getContext("2d").drawImage(w, 0, 0), E && zr(s), l();
  }
  function m(w) {
    if (!i) return;
    w.preventDefault();
    const E = r.getBoundingClientRect();
    pa(s, w.clientX - E.left, w.clientY - E.top, w.deltaY < 0 ? 1.15 : 1 / 1.15), l(), c("viewchange", { scale: s.scale });
  }
  let y = null, v = !1;
  function b(w) {
    var E;
    i && (y = { x: w.clientX, y: w.clientY }, v = !1, (E = r.setPointerCapture) == null || E.call(r, w.pointerId));
  }
  function x(w) {
    if (!y) return;
    const E = w.clientX - y.x, C = w.clientY - y.y;
    (E || C) && (v = !0), fc(s, E, C), y = { x: w.clientX, y: w.clientY }, l();
  }
  function h(w) {
    y && !v && p(w), y = null;
  }
  function p(w) {
    if (!i || !a) return;
    const E = r.getBoundingClientRect(), C = fs(s, w.clientX - E.left, w.clientY - E.top), k = Math.floor(C.x), $ = Math.floor(C.y);
    let T = null;
    if (k >= 0 && $ >= 0 && k < s.imgW && $ < s.imgH) {
      const S = a.getContext("2d").getImageData(k, $, 1, 1).data;
      T = [S[0], S[1], S[2]];
    }
    c("pixelpick", { x: k, y: $, rgb: T });
  }
  hr(() => {
    n.setFrame = d, n.fit = () => {
      zr(s), l(), c("viewchange", { scale: s.scale });
    }, n.oneToOne = () => {
      uc(s), l(), c("viewchange", { scale: s.scale });
    }, o();
    const w = new ResizeObserver(o);
    return w.observe(r), () => w.disconnect();
  });
  var _ = dc();
  us(_, (w) => r = w, () => r), pr("wheel", _, m), U("pointerdown", _, b), U("pointermove", _, x), U("pointerup", _, h), G(t, _), oe();
}
Oe(["pointerdown", "pointermove", "pointerup"]);
customElements.define("xi-image-viewer", de(pc, {}, [], [], { mode: "open" }));
function mc() {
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
function vc() {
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
function bc() {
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
const Wr = { point: mc, rect: vc, polygon: bc };
function sf(t, e) {
  Wr[t] = e;
}
function Os(t) {
  return Wr[t] ? Wr[t]() : null;
}
var gc = /* @__PURE__ */ Y('<div class="xi-editor svelte-11roqa7"><div class="bar svelte-11roqa7"><span class="lbl"> </span> <span class="spacer svelte-11roqa7"></span> <button class="cancel svelte-11roqa7">Cancel</button> <button class="commit svelte-11roqa7">Commit</button></div> <canvas class="svelte-11roqa7"></canvas></div>');
const xc = {
  hash: "svelte-11roqa7",
  code: ":host {display:block;width:100%;height:100%;}.xi-editor.svelte-11roqa7 {display:flex;flex-direction:column;height:100%;}.bar.svelte-11roqa7 {display:flex;align-items:center;gap:0.5rem;padding:0.35rem 0.5rem;font:13px system-ui, sans-serif;background:var(--xi-bar-bg, #1f2937);color:#e5e7eb;}.spacer.svelte-11roqa7 {flex:1;}button.svelte-11roqa7 {padding:0.2rem 0.7rem;border:0;border-radius:4px;cursor:pointer;font:inherit;}.commit.svelte-11roqa7 {background:var(--xi-accent, #6366f1);color:#fff;}.cancel.svelte-11roqa7 {background:#374151;color:#e5e7eb;}canvas.svelte-11roqa7 {flex:1;width:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:crosshair;touch-action:none;image-rendering:pixelated;}"
};
function yc(t, e) {
  ae(e, !0), fe(t, xc);
  let n = I(e, "tool", 7, "rect"), r = I(e, "label", 7, "");
  const s = e.$$host;
  let i;
  const a = ha();
  let l = null, o = Os(n());
  const c = (A) => ac(a, A.x, A.y);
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
    l = A, a.imgW = A.naturalWidth || A.width, a.imgH = A.naturalHeight || A.height, _e && zr(a), u();
  }
  function v(A) {
    o = Os(A) || o, u();
  }
  const b = (A) => {
    const _e = i.getBoundingClientRect();
    return fs(a, A.clientX - _e.left, A.clientY - _e.top);
  };
  function x(A) {
    o && (o.onDown(b(A)), u());
  }
  function h(A) {
    o && A.buttons && (o.onMove(b(A)), u());
  }
  function p(A) {
    o && (o.onUp(b(A)), u());
  }
  function _(A) {
    o && (o.onDbl(b(A)), u());
  }
  function w(A) {
    if (!l) return;
    A.preventDefault();
    const _e = i.getBoundingClientRect();
    pa(a, A.clientX - _e.left, A.clientY - _e.top, A.deltaY < 0 ? 1.15 : 1 / 1.15), u();
  }
  function E() {
    !o || !o.done() || s.dispatchEvent(new CustomEvent("commit", {
      detail: { tool: o.type, result: o.result() },
      bubbles: !0,
      composed: !0
    }));
  }
  function C() {
    s.dispatchEvent(new CustomEvent("cancel", { detail: {}, bubbles: !0, composed: !0 }));
  }
  hr(() => {
    s.setFrame = m, s.setTool = v, s.getResult = () => o && o.done() ? o.result() : null, d();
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
      return r();
    },
    set label(A = "") {
      r(A), M();
    }
  }, $ = gc(), T = P($), S = P(T), N = P(S, !0);
  L(S);
  var q = j(S, 4), me = j(q, 2);
  L(T);
  var He = j(T, 2);
  return us(He, (A) => i = A, () => i), L($), V(() => ne(N, r() || n())), U("click", q, C), U("click", me, E), U("pointerdown", He, x), U("pointermove", He, h), U("pointerup", He, p), U("dblclick", He, _), pr("wheel", He, w), G(t, $), oe(k);
}
Oe([
  "click",
  "pointerdown",
  "pointermove",
  "pointerup",
  "dblclick"
]);
customElements.define("xi-image-editor", de(yc, { tool: {}, label: {} }, [], [], { mode: "open" }));
var _c = /* @__PURE__ */ Y('<span class="ico svelte-1v6o256" aria-hidden="true"> </span>'), wc = /* @__PURE__ */ Y("<button><!> <!></button>");
const kc = {
  hash: "svelte-1v6o256",
  code: ".xi-button.svelte-1v6o256 {display:inline-flex;align-items:center;gap:0.4em;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.35em 0.9em;border:1px solid transparent;border-radius:var(--xi-radius, 3px);background:var(--xi-btn-bg, #3b82f6);color:var(--xi-btn-fg, #fff);cursor:pointer;}.xi-button.svelte-1v6o256:hover {background:var(--xi-btn-hover-bg, #2f6fe0);}.xi-button.svelte-1v6o256:focus-visible {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:2px;}.xi-button.secondary.svelte-1v6o256 {background:var(--xi-btn-secondary-bg, #444);color:var(--xi-btn-secondary-fg, #fff);}.xi-button.secondary.svelte-1v6o256:hover {background:var(--xi-btn-secondary-hover-bg, #4f4f4f);}.xi-button.svelte-1v6o256:disabled {opacity:0.5;cursor:default;}.ico.svelte-1v6o256 {font-size:0.9em;line-height:1;}"
};
function Ec(t, e) {
  ae(e, !0), fe(t, kc);
  let n = I(e, "secondary", 7, !1), r = I(e, "disabled", 7, !1), s = I(e, "icon", 7, "");
  const i = { add: "＋", play: "▶", "debug-stop": "■", stop: "■" }, a = /* @__PURE__ */ $t(() => s() ? i[s()] ?? "" : "");
  var l = {
    get secondary() {
      return n();
    },
    set secondary(m = !1) {
      n(m), M();
    },
    get disabled() {
      return r();
    },
    set disabled(m = !1) {
      r(m), M();
    },
    get icon() {
      return s();
    },
    set icon(m = "") {
      s(m), M();
    }
  }, o = wc();
  let c;
  var u = P(o);
  {
    var d = (m) => {
      var y = _c(), v = P(y, !0);
      L(y), V(() => ne(v, O(a))), G(m, y);
    };
    ot(u, (m) => {
      O(a) && m(d);
    });
  }
  var f = j(u, 2);
  return ia(f, e, "default", {}), L(o), V(() => {
    c = ls(o, 1, "xi-button svelte-1v6o256", null, c, { secondary: n() }), o.disabled = r();
  }), G(t, o), oe(l);
}
customElements.define("xi-button", de(
  Ec,
  {
    secondary: { reflect: !0, type: "Boolean" },
    disabled: { reflect: !0, type: "Boolean" },
    icon: {}
  },
  ["default"],
  [],
  { mode: "open" }
));
var Tc = /* @__PURE__ */ Y("<span><!></span>");
const Cc = {
  hash: "svelte-e9efnj",
  code: ".xi-badge.svelte-e9efnj {display:inline-flex;align-items:center;font:var(--xi-font, 11px system-ui, sans-serif);font-size:0.85em;line-height:1;padding:0.2em 0.55em;border-radius:var(--xi-radius, 3px);background:var(--xi-badge-bg, #4d4d4d);color:var(--xi-badge-fg, #fff);white-space:nowrap;}.xi-badge.counter.svelte-e9efnj {border-radius:999px;padding:0.2em 0.6em;}"
};
function Sc(t, e) {
  ae(e, !0), fe(t, Cc);
  let n = I(e, "variant", 7, "");
  var r = {
    get variant() {
      return n();
    },
    set variant(l = "") {
      n(l), M();
    }
  }, s = Tc();
  let i;
  var a = P(s);
  return ia(a, e, "default", {}), L(s), V(() => i = ls(s, 1, "xi-badge svelte-e9efnj", null, i, { counter: n() === "counter" })), G(t, s), oe(r);
}
customElements.define("xi-badge", de(Sc, { variant: { reflect: !0 } }, ["default"], [], { mode: "open" }));
var Nc = /* @__PURE__ */ Y('<div class="xi-trace svelte-1m1z2sd"><span class="lbl"> </span> <canvas class="svelte-1m1z2sd"></canvas> <span class="val svelte-1m1z2sd"> </span></div>');
const $c = {
  hash: "svelte-1m1z2sd",
  code: ".xi-trace.svelte-1m1z2sd {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}canvas.svelte-1m1z2sd {width:120px;height:28px;display:block;}.val.svelte-1m1z2sd {min-width:3em;text-align:right;font-variant-numeric:tabular-nums;}"
};
function Ac(t, e) {
  ae(e, !0), fe(t, $c);
  let n = I(e, "key", 7, ""), r = I(e, "label", 7, ""), s = I(e, "max", 7, 60);
  const i = e.$$host;
  let a, l = /* @__PURE__ */ Ue(null), o = /* @__PURE__ */ Ue(mt([]));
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
    _ && (Ae(l, _.value, !0), typeof _.value == "number" && Number.isFinite(_.value) && (Ae(o, [...O(o), _.value].slice(-s()), !0), c()), i.dispatchEvent(new CustomEvent("sample", { detail: { value: _.value }, bubbles: !0, composed: !0 })));
  }
  hr(() => {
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
      return r();
    },
    set label(p = "") {
      r(p), M();
    },
    get max() {
      return s();
    },
    set max(p = 60) {
      s(p), M();
    }
  }, m = Nc(), y = P(m), v = P(y, !0);
  L(y);
  var b = j(y, 2);
  us(b, (p) => a = p, () => a);
  var x = j(b, 2), h = P(x, !0);
  return L(x), L(m), V(
    (p) => {
      ne(v, r() || n()), ne(h, p);
    },
    [() => d(O(l))]
  ), G(t, m), oe(f);
}
customElements.define("xi-trace", de(Ac, { key: {}, label: {}, max: { type: "Number" } }, [], [], { mode: "open" }));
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
    const r = this.read();
    e[r] = this.read();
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
const Mc = 8;
function Ic(t) {
  if (!(t instanceof Uint8Array) || t.length < 8) throw new Error("blob too short");
  if (t[0] !== 88 || t[1] !== 66 || t[2] !== 68 || t[3] !== 49) throw new Error("bad blob magic");
  const e = (t[4] | t[5] << 8 | t[6] << 16 | t[7] << 24) >>> 0;
  if (8 + e > t.length) throw new Error("blob desc_len overrun");
  const n = 8 + e + 63 & -64;
  if (n > t.length) throw new Error("blob payload_off out of range");
  const r = t.subarray(8, 8 + e), s = new he(r, 0).read();
  if (!s || typeof s != "object") throw new Error("blob descriptor is not a map");
  return { t: s.t, desc: s, descBytes: r, payload: t.subarray(n) };
}
function Oc(t) {
  const e = t && t.frame || {}, n = {}, r = [], s = [];
  for (const i in e) {
    const a = e[i];
    if (!Array.isArray(a) || a.length !== 2) continue;
    const l = a[0], o = a[1];
    if (l !== Mc) {
      n[i] = o;
      continue;
    }
    if (o instanceof Uint8Array) {
      let c;
      try {
        c = Ic(o);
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
function ma(t) {
  if (!t || t.length < 5 || t[0] !== 88 || t[1] !== 69 || t[2] !== 88 || t[3] !== 49) return null;
  let e;
  try {
    e = new he(t, 4).read();
  } catch (n) {
    return console.warn("XEX1 decode failed", n), null;
  }
  return e && e.v === 3 ? Oc(e) : e;
}
const Rs = ["ran", "ok", "ng", "error"], Rc = "<async>", Lc = "<root>", Ls = (t, e) => `${t}:${e | 0}`;
function Dc(t) {
  const e = t.files || [], n = (t.scopes || []).map(([v, b], x) => ({ i: x, name: v, parent: b < 0 ? null : b })), r = (v) => {
    const b = [];
    for (let x = v; x != null && x >= 0; x = n[x].parent) b.unshift(n[x]);
    return b;
  };
  for (const v of n)
    v.chain = r(v.i), v.tpl = v.chain.map((b) => b.name).join("/");
  const s = (t.sites || []).map(([v, b, x, h], p) => ({
    i: p,
    f: e[v],
    l: b,
    name: x,
    scope: h < 0 ? null : h,
    key: Ls(e[v], b),
    dup: 1
  })), i = /* @__PURE__ */ new Map();
  for (const v of s) {
    const b = `${v.scope}|${v.name}`;
    i.has(b) || i.set(b, []), i.get(b).push(v);
  }
  for (const v of i.values())
    v.sort((b, x) => b.f < x.f ? -1 : b.f > x.f ? 1 : b.l - x.l), v.forEach((b, x) => {
      b.dup = x + 1;
    });
  const a = (v) => v.dup > 1 ? `${v.name}#${v.dup}` : v.name;
  for (const v of s) {
    const b = v.scope == null ? [] : n[v.scope].chain;
    v.tpl = [...b.map((x) => x.name), a(v)].join("/");
  }
  const l = (v, b) => v == null ? "" : n[v].chain.map((x, h) => x.name === Rc ? x.name : `${x.name}[${b[h]}]`).join("/") + "/", o = (t.steps || []).map(([v, b, x, h, p, _], w) => {
    const E = s[v], C = l(E.scope, b);
    return {
      i: w,
      site: v,
      siteKey: E.key,
      f: E.f,
      l: E.l,
      name: E.name,
      tpl: E.tpl,
      chain: b,
      k: x,
      t0: h,
      dt: p,
      s: Rs[_] ?? "ran",
      path: C + a(E) + (x > 1 ? `~${x}` : ""),
      prefix: C
    };
  }), c = (t.csites || []).map(([v, b, x, h, p], _) => ({ i: _, f: e[v], l: b, name: x, code: h, unit: p, key: Ls(e[v], b) })), u = (t.checks || []).map(([v, b, x, h, p, _], w) => {
    const E = c[v], C = o[b];
    return {
      i: w,
      csite: v,
      siteKey: E.key,
      step: b,
      name: E.name,
      code: E.code,
      unit: E.unit,
      v: x,
      op: h,
      lim: p ?? void 0,
      ok: !!_,
      path: `${C ? C.path : Lc}:${E.name}`
    };
  }), d = (t.vals || []).map(([v, b, x]) => {
    var h;
    return { step: v, path: (h = o[v]) == null ? void 0 : h.path, k: b, v: x };
  }), f = (t.shows || []).map(([v, b, x, h, p]) => {
    var _;
    return { step: v, path: (_ = o[v]) == null ? void 0 : _.path, k: b, t: x, w: h, h: p };
  }), m = (t.iters || []).map(([v, b, x, h]) => ({
    scope: v,
    tpl: n[v].tpl,
    chain: b,
    label: x ?? null,
    s: Rs[h] ?? "ran",
    prefix: l(v, b)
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
function Pc(t) {
  if (typeof t == "string")
    try {
      const e = JSON.parse(t);
      return e && e.schema === "xi.trace/1" ? Bc(e) : !e || e.v !== 1 || !Array.isArray(e.steps) ? void 0 : e;
    } catch {
      return;
    }
}
function Bc(t) {
  const e = Dc(t), n = [...e.steps].sort((s, i) => s.t0 - i.t0 || s.i - i.i).map((s) => {
    const i = { p: s.path, f: s.f, l: s.l, s: s.s === "ng" || s.s === "error" ? "ng" : "ok" };
    return s.s === "error" && (i.x = 1), i;
  }), r = { v: 1, run: e.run, steps: n };
  return e.crashed && (r.x = 1), e.trunc && (r.trunc = 1), r;
}
function Fc(t) {
  return Pc(t && t.trace);
}
const zc = [88, 69, 88, 49];
function Wc(t, e = va) {
  let n;
  if (t instanceof Uint8Array) n = t;
  else if (t instanceof ArrayBuffer) n = new Uint8Array(t);
  else if (t && ArrayBuffer.isView(t)) n = new Uint8Array(t.buffer, t.byteOffset, t.byteLength);
  else return;
  if (n.length < 8) return;
  for (let s = 0; s < 4; s++) if (n[s] !== zc[s]) return;
  if (!Hc(n.subarray(0, 512), e)) return;
  let r;
  try {
    r = ma(n);
  } catch {
    return;
  }
  if (!(!r || r.channel !== e))
    return Fc(r.values);
}
function Hc(t, e) {
  const n = e.length;
  e: for (let r = 0; r + n <= t.length; r++) {
    for (let s = 0; s < n; s++) if (t[r + s] !== e.charCodeAt(s)) continue e;
    return !0;
  }
  return !1;
}
const ba = (t) => String(t || "").replace(/\\/g, "/").toLowerCase(), ga = (t) => {
  const e = String(t || "").replace(/\\/g, "/");
  return e.slice(e.lastIndexOf("/") + 1);
}, qc = (t, e) => `${ba(t)}:${e | 0}`;
function Hr(t) {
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
    const n = ba(e);
    return this.files.has(n) || this.files.set(n, this.files.size), this.files.get(n);
  }
  _site(e, n, r, s = !1) {
    const i = String(e ?? ""), a = r | 0, l = qc(n, a);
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
    return Hr(this.crash);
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
      base: ga(s.file),
      line: s.line,
      sites: s.sites.size,
      status: e.get(s.path) || "none",
      threw: n.has(s.path)
    }));
  }
}
const jc = "zh-TW";
function mr(t) {
  return /^zh\b/i.test(String(t || "").trim()) ? "zh-TW" : "en";
}
const Vc = {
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
  "hmi.empty": 'No steps yet. They appear with the first <code>{channel}</code> trace from the <code>{sink}</code> instance — the script needs <code>XI_STEP_RUN()</code> + <code>XI_STEP("…")</code> markers.',
  "seat.control": "Control",
  "seat.observer": "Observer",
  "seat.take": "Take control",
  "seat.confirm": "Another connection holds control. Take it anyway? It becomes read-only.",
  "seat.tip.control": "This connection holds control and can change settings.",
  "seat.tip.observer": "Observer: read-only — settings cannot be changed until you take control."
}, Ds = { "zh-TW": Vc, en: Gc }, Xc = (t) => t === "zh-TW" || t === "en" ? t : mr(t), Yc = (t) => t && typeof t == "object" && typeof t.key == "string";
function Ge(t, e, n) {
  const r = Xc(t), s = Ds[r][e] ?? Ds[jc][e];
  return s == null ? e : n ? s.replace(/\{(\w+)\}/g, (i, a) => {
    if (!(a in n)) return i;
    const l = n[a];
    return Yc(l) ? Ge(r, l.key, l.args) : String(l ?? "");
  }) : s;
}
const Ps = /* @__PURE__ */ new WeakMap(), qr = (t) => {
  const e = t && t.ws;
  if (!e) return "";
  let n = Ps.get(e);
  return n || (n = "web-" + Math.random().toString(36).slice(2), Ps.set(e, n)), n;
};
let Kc = 0;
const Jc = () => Math.random().toString(36).slice(2, 10), Zc = `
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
`, Qc = { ok: "✓", ng: "✕", none: "–" };
class eu extends HTMLElement {
  static get observedAttributes() {
    return ["lang"];
  }
  attributeChangedCallback(e, n, r) {
    e === "lang" && n !== r && (this._builtVersion = -1, this._schedule());
  }
  /** The UI language: the `lang` attribute, else navigator.language (zh-* → zh-TW, else en). */
  get locale() {
    return mr(this.getAttribute("lang") || globalThis.navigator && globalThis.navigator.language || "en");
  }
  _t(e, n) {
    return Ge(this.locale, e, n);
  }
  constructor() {
    super(), this._model = new Uc(), this._offs = [], this._client = null, this._owner = "xi-step-map#" + ++Kc + "-" + Jc(), this._subscribedOn = null, this._conn = "none", this._stale = !1, this._note = null, this._builtVersion = -1, this._btns = /* @__PURE__ */ new Map(), this._raf = 0;
    const e = this.attachShadow({ mode: "open" });
    e.innerHTML = `<style>${Zc}</style><div class="wrap">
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
          session: qr(e)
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
      session: qr(e)
    })).catch(() => {
    }));
  }
  // ---- data ----------------------------------------------------------------
  /** A raw binary frame; returns true when it was an xi.steps trace. */
  feedFrame(e) {
    const n = Wc(e, this.channel);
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
    for (const d of r) {
      const f = this._btns.get(d.key);
      if (!f) continue;
      f.className = `node ${d.status}` + (d.threw ? " threw" : ""), f.querySelector(".ic").textContent = Qc[d.status];
      const m = this._t(`hmi.${d.status}`) + (d.threw ? this._t("hmi.threw") : "");
      f.title = `${d.path} — ${m}
${d.file}:${d.line}`, f.setAttribute("aria-label", `${d.path}: ${m}`);
    }
    const s = n ? n.steps.filter((d) => d.s === "ng" && d.x !== 1).length : 0, i = Hr(n), a = (d, f) => this._t(d, f);
    this._runEl.textContent = n ? a("hmi.run", { run: n.run, n: n.steps.length }) + (n.x === 1 ? i ? a("hmi.threwIn", { step: i.p }) : a("hmi.threwBefore") : s ? a("hmi.ngCount", { n: s }) : a("hmi.allOk")) : a("hmi.noRun");
    const l = this._stale ? this._conn === "open" ? ["stale", "staleWaiting"] : ["down", "downStale"] : this._conn === "closed" ? ["down", "down"] : this._conn === "open" ? n ? ["live", "live"] : ["waiting", "waiting"] : n ? ["live", "fed"] : ["waiting", this._client ? "connecting" : "noSource"];
    this._pill.className = `pill ${l[0]}`, this._pill.textContent = a(`hmi.pill.${l[1]}`), this._wrap.classList.toggle("stale", this._stale);
    const o = this._note ? a(this._note.key, this._note.args) : "";
    this._noteEl.textContent = o + (n && n.trunc ? (o ? " · " : "") + a("hmi.trunc") : "");
    const c = e.bannerCrash(), u = Hr(c);
    this._crashEl.classList.toggle("on", !!c), this._crashEl.textContent = c ? a("hmi.crash", { run: c.run, where: u ? a("hmi.crashIn", { step: u.p, file: ga(u.f), line: u.l }) : a("hmi.threwBefore") }) : "";
  }
  _build(e) {
    this._builtVersion = this._model.version, this._btns.clear();
    const n = this.ownerDocument || document;
    if (this._body.replaceChildren(), !e.length) {
      const i = n.createElement("div");
      i.className = "empty", i.innerHTML = this._t("hmi.empty", { channel: Bs(this.channel), sink: Bs(this.sink) }), this._body.appendChild(i);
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
const Bs = (t) => String(t).replace(/[&<>"']/g, (e) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[e]);
customElements.get("xi-step-map") || customElements.define("xi-step-map", eu);
const tu = 4003, nu = /\d+\.\d+\.\d+/, xa = /single-client-busy|connection-limit/i;
function Fs(t, e) {
  const n = t && typeof t.code == "number" ? t.code : null, r = t && t.reason || "";
  return e && e.busy ? { busy: !0, code: n, reason: e.reason || "connection-limit" } : n === tu || xa.test(r) ? { busy: !0, code: n, reason: r || "connection-limit" } : { busy: !1, code: n, reason: r };
}
class af {
  /**
   * @param {string} url  e.g. "ws://127.0.0.1:7823/"
   * @param {{WebSocketImpl?: any, role?: "observer"}} [opts]  inject a WebSocket impl
   *   (node tests); `role: "observer"` asks the backend NOT to give this connection the
   *   control seat even when it is free (a viewer such as an HMI) — it is sent as
   *   `?role=observer` on the upgrade URL.
   */
  constructor(e, n = {}) {
    if (this.url = n.role === "observer" && !/[?&]role=/.test(e) ? e + (e.includes("?") ? "&" : "?") + "role=observer" : e, this.conn = null, this.role = null, this._WS = n.WebSocketImpl || (typeof WebSocket < "u" ? WebSocket : null), !this._WS) throw new Error("no WebSocket implementation (pass opts.WebSocketImpl in node)");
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
        const d = u && u.headers && u.headers["x-xi-reason"];
        a = {
          statusCode: u && u.statusCode,
          reason: d,
          busy: u && u.statusCode === 503 && xa.test(d || "")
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
        const u = Fs(c, a);
        this._emit("close", u);
        const d = new Error(u.busy ? "single-client-busy: the backend has no free connection slot" : "connection failed before open");
        d.busy = u.busy, d.reason = u.reason, d.code = u.code, d.beforeOpen = !0, r(d);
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
        this._emit("close", Fs(c, a));
      }, s.onopen = async () => {
        i = !0, this._emit("open", { url: this.url });
        try {
          if (e.checkVersion) {
            const c = await this.cmd("version"), u = c && c.version, d = e.checkVersion === !0 ? nu : e.checkVersion;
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
    r.type === "event" && this._trackSeat(r), this._listeners[r.type] && this._emit(r.type, r);
  }
  // Keep this.conn / this.role in step with the backend's seat events (before any
  // listener runs, so a handler reading client.role sees the new value).
  _trackSeat(e) {
    const n = e.data || {};
    e.name === "hello" && typeof n.conn == "number" ? (this.conn = n.conn, this.role = n.role === "control" ? "control" : "observer", this.controller = typeof n.controller == "number" ? n.controller : 0) : e.name === "control_changed" && this.conn !== null && (this.controller = typeof n.controller == "number" ? n.controller : this.controller, this.role = n.controller === this.conn ? "control" : "observer");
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
  // Take the control seat (ws-protocol.md "Seats"). Resolves {conn, role, previous};
  // rejects when another connection holds it and `force` is not set. force demotes the
  // current controller to observer.
  claimControl(e = !1) {
    return this.cmd("claim_control", e ? { force: !0 } : {});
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
class of {
  constructor() {
    this.reset();
  }
  /** Forget everything (connection lost / not yet greeted). */
  reset() {
    this.conn = null, this.role = null, this.controller = 0;
  }
  /** Feed one backend `event` message ({type:"event", name, data}). Returns true if state changed. */
  onEvent(e) {
    const n = e && e.data || {}, r = `${this.conn}|${this.role}|${this.controller}`;
    return e && e.name === "hello" && typeof n.conn == "number" ? (this.conn = n.conn, this.role = n.role === "control" ? "control" : "observer", this.controller = typeof n.controller == "number" ? n.controller : this.role === "control" ? n.conn : 0) : e && e.name === "control_changed" && this.conn !== null && typeof n.controller == "number" && (this.controller = n.controller, this.role = n.controller === this.conn ? "control" : "observer"), r !== `${this.conn}|${this.role}|${this.controller}`;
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
  view(e) {
    return this.known ? this.isControl ? {
      visible: !0,
      kind: "control",
      label: Ge(e, "seat.control"),
      button: !1,
      buttonText: "",
      confirm: null,
      tooltip: Ge(e, "seat.tip.control")
    } : {
      visible: !0,
      kind: "observer",
      label: Ge(e, "seat.observer"),
      button: !0,
      buttonText: Ge(e, "seat.take"),
      confirm: this.heldByOther ? Ge(e, "seat.confirm") : null,
      tooltip: Ge(e, "seat.tip.observer")
    } : { visible: !1, kind: "unknown", label: "", button: !1, buttonText: "", confirm: null, tooltip: "" };
  }
}
function ru(t) {
  return t && typeof t == "object" && !Array.isArray(t) ? { ...t, type: "status" } : { type: "status", value: t };
}
function su(t) {
  return !!(t && t.type === "exchange" && t.cmd);
}
const zs = "__xi_vscode_state__";
function iu(t = {}) {
  const { client: e, instance: n, onSend: r } = t, s = t.win || globalThis;
  if (!e || typeof e.exchange != "function")
    throw new Error("createVsCodeApi: opts.client needs an exchange(instance, cmd) method");
  if (!n) throw new Error("createVsCodeApi: opts.instance (the panel's instance id) is required");
  return {
    // The panel's ONLY outbound channel. Non-exchange messages are ignored (the
    // real host bridge only forwards exchange; other verbs are host details).
    postMessage(i) {
      if (su(i)) {
        if (r)
          try {
            r(i.cmd);
          } catch {
          }
        Promise.resolve().then(() => e.exchange(n, i.cmd)).then((a) => s.postMessage(ru(a), "*")).catch((a) => s.postMessage({ type: "status", error: String(a && a.message || a) }, "*"));
      }
    },
    getState() {
      try {
        const i = s.sessionStorage && s.sessionStorage.getItem(zs);
        return i ? JSON.parse(i) : null;
      } catch {
        return null;
      }
    },
    setState(i) {
      try {
        s.sessionStorage && s.sessionStorage.setItem(zs, JSON.stringify(i));
      } catch {
      }
      return i;
    }
  };
}
function lf(t = {}) {
  const e = t.win || globalThis, n = iu(t), r = e.acquireVsCodeApi;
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
const Ws = {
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
}, ds = /* @__PURE__ */ new Map();
function au(t, e) {
  ds.set(t, e);
}
function cf(t) {
  ds.delete(t);
}
function ou(t, e, { label: n, min: r, max: s, step: i }, a) {
  const l = t.createElement(e);
  n && l.setAttribute("label", n);
  for (const [o, c] of [["min", r], ["max", s], ["step", i]])
    c != null && l.setAttribute(o, String(c));
  return l.addEventListener("change", (o) => a(o.detail.value, l)), l;
}
async function uf(t, e) {
  const { client: n, instance: r, widgets: s } = e, i = t.ownerDocument || globalThis.document, a = await n.getInstanceDef(r) || {}, l = a.$schema;
  if (!l) return null;
  const o = {};
  for (const [h, p] of Object.entries(a))
    h !== "$schema" && h !== "$v" && h !== "$rev" && (o[h] = p);
  const c = [], u = [], d = async (h, p) => {
    o[h] = p;
    try {
      await n.setInstanceDef(r, { ...o });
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
      if (h.type === "section") return b(h, p);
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
        C.forEach((N, q) => {
          N.panel.style.display = q === $ ? "" : "none", N.btn.classList.toggle("active", q === $);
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
  }, b = (h, p) => {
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
    const _ = h.widget, w = s && _ in s ? s[_] : ds.get(_);
    if (typeof w == "function") {
      const T = w(h, { doc: i, client: n, instance: r, state: o, pushDef: d }), S = T && T.el ? T : { el: T };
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
        n.exchangeInstance && n.exchangeInstance(r, { command: h.command });
      }), f(T, h), p.appendChild(T);
      return;
    }
    if (!E && _ === "range") {
      const T = i.createElement("xi-range");
      h.label && T.setAttribute("label", h.label);
      for (const [N, q] of [["min", h.min], ["max", h.max], ["step", h.step]])
        q != null && T.setAttribute(N, String(q));
      h.sem && T.setAttribute("data-sem", h.sem), T.addEventListener("change", (N) => {
        const { low: q, high: me } = N.detail || {};
        h.key && q != null && (o[h.key] = q), h.key2 && me != null && (o[h.key2] = me), d(h.key, o[h.key]);
      });
      const S = i.createElement("div");
      S.className = "xi-control", S.appendChild(T), f(S, h), p.appendChild(S), h.key in o && (T.low = o[h.key]), h.key2 in o && (T.high = o[h.key2]), c.push({ el: T, key: h.key, key2: h.key2, range: !0 });
      return;
    }
    if (!E && !(_ in Ws)) {
      const T = i.createElement("div");
      T.className = "xi-missing", T.style.cssText = "border:1px dashed #d97706;border-radius:6px;padding:8px 10px;font-size:12px;opacity:.85", T.textContent = `⚠ no component for widget "${_}"` + (h.key ? ` (key: ${h.key})` : "") + ` — wire it with registerWidget("${_}", …)`, f(T, h), p.appendChild(T);
      return;
    }
    const C = E ? w : Ws[_], k = ou(i, C, {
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
      const h = await n.getInstanceDef(r) || {};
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
const lu = {
  slider: "xi-slider",
  number: "xi-number",
  toggle: "xi-toggle",
  radio: "xi-radio",
  dropdown: "xi-dropdown",
  text: "xi-text"
};
function ya(t, e, n) {
  const r = lu[e.type] || "xi-number", s = t.createElement(r);
  e.label && s.setAttribute("label", e.label);
  for (const i of ["min", "max", "step"]) e[i] != null && s.setAttribute(i, String(e[i]));
  return s.addEventListener("change", (i) => n(i.detail.value, s)), s;
}
function cu(t, { section: e = "Config", tag: n = "control" } = {}) {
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
async function ff(t, e) {
  const { client: n, instance: r, sectionFilter: s } = e, i = t.ownerDocument || globalThis.document, a = await n.getInstanceDef(r) || {}, l = { ...a }, o = e.descriptor && e.descriptor.length ? e.descriptor : cu(a), c = [];
  t.innerHTML = "";
  for (const u of o) {
    if (s && !s(u)) continue;
    const d = i.createElement("section");
    if (d.className = "xi-section", d.dataset.tag = u.tag || "control", u.section) {
      const f = i.createElement("h3");
      f.className = "xi-section-title", f.textContent = u.section, d.appendChild(f);
    }
    for (const f of u.controls || []) {
      const m = ya(i, f, async (v) => {
        l[f.key] = v;
        try {
          await n.setInstanceDef(r, { ...l });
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
      const u = await n.getInstanceDef(r) || {};
      Object.assign(l, u);
      for (const { el: d, key: f } of c) f in l && (d.value = l[f]);
    },
    destroy() {
      t.innerHTML = "";
    }
  };
}
function uu(t = []) {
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
function df(t, e) {
  const { client: n, params: r, section: s = "Parameters", values: i = {} } = e, a = t.ownerDocument || globalThis.document, l = uu(r), o = { ...i };
  for (const d of l) !(d.key in o) && d.default !== void 0 && (o[d.key] = d.default);
  const c = [];
  t.innerHTML = "";
  const u = a.createElement("section");
  if (u.className = "xi-section", u.dataset.tag = "param", s) {
    const d = a.createElement("h3");
    d.className = "xi-section-title", d.textContent = s, u.appendChild(d);
  }
  for (const d of l) {
    const f = ya(a, d, async (y) => {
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
const Hs = -(2n ** 63n), qs = 2n ** 63n - 1n, Us = 2n ** 64n - 1n, fu = 64, du = 2146959360, hu = 0;
class pu {
  constructor(e, n) {
    this.code = e, this.data = n;
  }
}
class _a extends Error {
  constructor(e) {
    super(e), this.name = new.target.name;
  }
}
class wa extends _a {
}
class mu extends wa {
}
class vt extends _a {
}
class pn extends vt {
}
class vu extends vt {
}
class js extends vt {
}
class Vs extends vt {
}
class bu extends vt {
}
new TextEncoder();
function Gs(t, e) {
  const n = Number(t >> 32n & 0xffffffffn), r = Number(t & 0xffffffffn);
  e.u32(n), e.u32(r);
}
function Xs(t, e) {
  if (e.u8(203), Number.isNaN(t)) {
    e.u32(du), e.u32(hu);
    return;
  }
  const n = new DataView(new ArrayBuffer(8));
  n.setFloat64(0, t, !1), e.bytes(new Uint8Array(n.buffer));
}
function gu(t, { maxDepth: e = fu, allowExt: n = [] } = {}) {
  const r = new yu(t, e, new Set(n)), s = r.readValue(0);
  if (r.off !== r.b.length)
    throw new vu(`${r.b.length - r.off} trailing byte(s) after the top-level value`);
  return s;
}
const xu = new TextDecoder("utf-8", { fatal: !1 });
class yu {
  constructor(e, n, r) {
    this.b = e, this.dv = new DataView(e.buffer, e.byteOffset, e.byteLength), this.off = 0, this.maxDepth = n, this.allowExt = r;
  }
  _remaining() {
    return this.b.length - this.off;
  }
  _need(e) {
    if (e < 0 || this.off + e > this.b.length)
      throw new pn(`need ${e} byte(s) at offset ${this.off} but only ${this._remaining()} remain`);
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
    if (e > this.maxDepth) throw new js(`nesting exceeded maxDepth=${this.maxDepth}`);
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
        throw new vt("0xc1 is not a valid msgpack byte");
      default:
        throw new vt(`unsupported msgpack byte 0x${n.toString(16)}`);
    }
  }
  _readStr(e) {
    const n = this._need(e);
    return xu.decode(this.b.subarray(n, n + e));
  }
  _readBin(e) {
    const n = this._need(e);
    return this.b.slice(n, n + e);
  }
  _readExt(e) {
    const n = Number(this._int(1)), r = this._need(e);
    if (!this.allowExt.has(n)) throw new bu(`ext type ${n} rejected (not in allowExt)`);
    return new pu(n, this.b.slice(r, r + e));
  }
  _readArray(e, n) {
    if (e > this._remaining())
      throw new pn(`array claims ${e} element(s) but only ${this._remaining()} byte(s) remain`);
    const r = new Array(e);
    for (let s = 0; s < e; s++) r[s] = this.readValue(n + 1);
    return r;
  }
  _readMap(e, n) {
    if (e > Math.floor(this._remaining() / 2))
      throw new pn(`map claims ${e} pair(s) but only ${this._remaining()} byte(s) remain`);
    const r = {};
    for (let s = 0; s < e; s++) {
      const i = this.readValue(n + 1);
      if (typeof i != "string") throw new Vs(`canonical map keys must be string, got ${typeof i}`);
      r[i] = this.readValue(n + 1);
    }
    return r;
  }
  // ---- transcode: read one value, re-emit canonically, preserving type ----
  transcodeValue(e, n) {
    if (e > this.maxDepth) throw new js(`nesting exceeded maxDepth=${this.maxDepth}`);
    const r = this._u8();
    if (r <= 127) {
      Ze(BigInt(r), n);
      return;
    }
    if (r >= 224) {
      Ze(BigInt(r - 256), n);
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
      mn(this._strBytes(r & 31), n);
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
        _r(this._readBin(Number(this._uint(1))), n);
        return;
      case 197:
        _r(this._readBin(Number(this._uint(2))), n);
        return;
      case 198:
        _r(this._readBin(Number(this._uint(4))), n);
        return;
      case 202: {
        const s = this._need(4);
        Xs(this.dv.getFloat32(s, !1), n);
        return;
      }
      case 203: {
        const s = this._need(8);
        Xs(this.dv.getFloat64(s, !1), n);
        return;
      }
      case 204:
        Ze(this._uint(1), n);
        return;
      case 205:
        Ze(this._uint(2), n);
        return;
      case 206:
        Ze(this._uint(4), n);
        return;
      case 207:
        Ze(this._uint(8), n);
        return;
      case 208:
        Ze(this._int(1), n);
        return;
      case 209:
        Ze(this._int(2), n);
        return;
      case 210:
        Ze(this._int(4), n);
        return;
      case 211:
        Ze(this._int(8), n);
        return;
      case 217:
        mn(this._strBytes(Number(this._uint(1))), n);
        return;
      case 218:
        mn(this._strBytes(Number(this._uint(2))), n);
        return;
      case 219:
        mn(this._strBytes(Number(this._uint(4))), n);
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
        throw new vt("0xc1 is not a valid msgpack byte");
      default:
        throw new vt(`unsupported msgpack byte 0x${r.toString(16)}`);
    }
    throw new wa("the default canonical writer cannot emit ext types");
  }
  _strBytes(e) {
    const n = this._need(e);
    return this.b.slice(n, n + e);
  }
  _transArray(e, n, r) {
    if (e > this._remaining())
      throw new pn(`array claims ${e} element(s) but only ${this._remaining()} byte(s) remain`);
    r.u8(221), r.u32(e);
    for (let s = 0; s < e; s++) this.transcodeValue(n + 1, r);
  }
  _transMap(e, n, r) {
    if (e > Math.floor(this._remaining() / 2))
      throw new pn(`map claims ${e} pair(s) but only ${this._remaining()} byte(s) remain`);
    r.u8(223), r.u32(e);
    for (let s = 0; s < e; s++) {
      const i = this._u8();
      let a;
      if (i >= 160 && i <= 191) a = this._strBytes(i & 31);
      else if (i === 217) a = this._strBytes(Number(this._uint(1)));
      else if (i === 218) a = this._strBytes(Number(this._uint(2)));
      else if (i === 219) a = this._strBytes(Number(this._uint(4)));
      else throw new Vs(`canonical map keys must be string (marker 0x${i.toString(16)})`);
      mn(a, r), this.transcodeValue(n + 1, r);
    }
  }
}
function Ze(t, e) {
  if (t >= Hs && t <= qs) {
    e.u8(211);
    const n = t < 0n ? (1n << 64n) + t : t;
    Gs(n, e);
  } else if (t > qs && t <= Us)
    e.u8(207), Gs(t, e);
  else
    throw new mu(`integer ${t} is outside the canonical range [${Hs}, ${Us}]`);
}
function mn(t, e) {
  e.u8(219), e.u32(t.length), e.bytes(t);
}
function _r(t, e) {
  e.u8(198), e.u32(t.length), e.bytes(t);
}
const _u = {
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
function ka(t, e, n) {
  const r = _u[e];
  if (!r) throw new Error(`readScalars: unsupported dt "${e}"`);
  const s = Dn(t);
  if (s.byteLength < n * r.size) throw new Error("readScalars: payload shorter than count*elem_size");
  const i = new Float64Array(n);
  for (let a = 0; a < n; a++) i[a] = r.read(s, a * r.size);
  return i;
}
function Ea(t, e) {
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
function wr(t, e, n) {
  return t + (e - t) * n;
}
function Ys(t, e) {
  const n = Math.min(1, Math.max(0, e)) * (t.length - 1), r = Math.floor(n), s = n - r, i = t[r], a = t[Math.min(t.length - 1, r + 1)];
  return [Math.round(wr(i[0], a[0], s)), Math.round(wr(i[1], a[1], s)), Math.round(wr(i[2], a[2], s))];
}
const wu = [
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
], ku = [[0, 0, 131], [0, 60, 170], [5, 255, 255], [255, 255, 0], [250, 0, 0], [128, 0, 0]], Ks = {
  gray: (t) => {
    const e = Math.round(Math.min(1, Math.max(0, t)) * 255);
    return [e, e, e];
  },
  viridis: (t) => Ys(wu, t),
  jet: (t) => Ys(ku, t)
};
function Eu(t, e, n, r) {
  const s = Dn(t);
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
function Tu(t, e, n, r, { range: s, colormap: i = "viridis" } = {}) {
  const a = ka(t, r, e * n), { norm: l, min: o, max: c } = Ea(a, s), u = Ks[i] || Ks.viridis, d = new Uint8ClampedArray(e * n * 4);
  for (let f = 0; f < e * n; f++) {
    const [m, y, v] = u(l[f]), b = f * 4;
    d[b] = m, d[b + 1] = y, d[b + 2] = v, d[b + 3] = 255;
  }
  return { rgba: d, min: o, max: c };
}
function Cu(t, { width: e, height: n, range: r, pad: s = 2 } = {}) {
  const i = t.length, { norm: a } = Ea(t, r), l = Math.max(1, e - 2 * s), o = Math.max(1, n - 2 * s), c = new Array(i);
  for (let u = 0; u < i; u++) {
    const d = s + (i === 1 ? l / 2 : u / (i - 1) * l), f = s + (1 - a[u]) * o;
    c[u] = [d, f];
  }
  return c;
}
function Su(t) {
  const e = t.w | 0, n = t.h | 0;
  return t.n ? t.n | 0 : n === 1 ? e : e === 1 ? n : Math.max(e, n);
}
function Nu(t, { w: e = 1, h: n = 1, vw: r = e, vh: s = n } = {}) {
  const i = r / e, a = s / n, l = (c, u) => [c * i, u * a], o = [];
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
function $u(t) {
  const e = t && typeof t == "object" && !Array.isArray(t) ? t : t instanceof Map ? Object.fromEntries(t) : { value: t }, n = (r) => r === null || typeof r != "object" ? String(r) : JSON.stringify(r);
  return Object.entries(e).map(([r, s]) => [r, n(s)]);
}
function Au(t, e = 16) {
  const n = Dn(t), r = Math.min(e, n.byteLength), s = [];
  for (let i = 0; i < r; i++) s.push(n.getUint8(i).toString(16).padStart(2, "0"));
  return s.join(" ") + (n.byteLength > r ? " …" : "");
}
function Mu(t, e) {
  const n = e ? Dn(e).byteLength : 0;
  return { type: t && t.t || "unknown", size: n, preview: e ? Au(e) : "" };
}
function Iu(t = {}) {
  if (t.render && Ta[t.render]) return t.render;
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
  const s = (t.ownerDocument || globalThis.document).createElement("canvas");
  return s.width = e, s.height = n, t.innerHTML = "", t.appendChild(s), s;
}
function Js(t, e, n, r) {
  const s = t.getContext && t.getContext("2d");
  if (!s || !s.putImageData) return !1;
  const i = t.ownerDocument || globalThis.document, a = s.createImageData ? s.createImageData(n, r) : new i.defaultView.ImageData(n, r);
  return a.data.set(e), s.putImageData(a, 0, 0), !0;
}
const Ta = {
  image(t, { desc: e, payload: n }) {
    const { w: r, h: s, c: i = 1 } = e, a = Eu(n, r, s, i);
    return Js(Wn(t, r, s), a, r, s), { kind: "image", w: r, h: s, c: i };
  },
  heatmap(t, { desc: e, payload: n }) {
    const { w: r, h: s, dt: i = "f32" } = e, { rgba: a, min: l, max: o } = Tu(n, r, s, i, { range: e.range, colormap: e.colormap });
    return Js(Wn(t, r, s), a, r, s), { kind: "heatmap", w: r, h: s, min: l, max: o, colormap: e.colormap || "viridis" };
  },
  profile(t, { desc: e, payload: n }) {
    const r = Su(e), s = ka(n, e.dt || "f32", r), i = e.width || 240, a = e.height || 80, l = Cu(s, { width: i, height: a, range: e.range }), o = Wn(t, i, a), c = o.getContext && o.getContext("2d");
    return c && c.beginPath && (c.strokeStyle = e.color || "#39f", c.beginPath(), l.forEach(([u, d], f) => f ? c.lineTo(u, d) : c.moveTo(u, d)), c.stroke()), { kind: "profile", n: r, points: l };
  },
  overlay(t, { desc: e, refs: n = {} }) {
    const { w: r = 1, h: s = 1 } = e, i = e.width || r, a = e.height || s, l = Nu(e.shapes, { w: r, h: s, vw: i, vh: a }), o = Wn(t, i, a), c = o.getContext && o.getContext("2d");
    if (c && c.beginPath) {
      const u = e.image && n[e.image];
      u && c.drawImage && c.drawImage(u, 0, 0, i, a);
      for (const d of l)
        c.strokeStyle = d.color, c.fillStyle = d.color, c.beginPath(), d.type === "point" ? (c.arc(d.x, d.y, d.r, 0, Math.PI * 2), c.fill()) : d.type === "box" ? c.strokeRect(d.x, d.y, d.w, d.h) : d.type === "polyline" && (d.points.forEach(([f, m], y) => y ? c.lineTo(f, m) : c.moveTo(f, m)), d.closed && c.closePath(), c.stroke());
    }
    return { kind: "overlay", ops: l };
  },
  table(t, { desc: e, payload: n }) {
    let r = e.value;
    if (n)
      try {
        r = gu(n instanceof Uint8Array ? n : new Uint8Array(Dn(n).buffer));
      } catch {
      }
    const s = $u(r ?? e), i = t.ownerDocument || globalThis.document;
    t.innerHTML = "";
    const a = i.createElement("table");
    a.className = "xi-render-table";
    for (const [l, o] of s) {
      const c = i.createElement("tr"), u = i.createElement("th");
      u.textContent = l;
      const d = i.createElement("td");
      d.textContent = o, c.appendChild(u), c.appendChild(d), a.appendChild(c);
    }
    return t.appendChild(a), { kind: "table", rows: s };
  },
  hex(t, { desc: e, payload: n }) {
    const r = Mu(e, n), s = t.ownerDocument || globalThis.document;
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
function hf(t, e) {
  const n = Iu(e.desc || {});
  return Ta[n](t, e);
}
async function pf(t, e) {
  const { client: n, instance: r, pluginlets: s = [], registry: i, onMissing: a } = e, l = t.ownerDocument || globalThis.document, o = i || await Ou(), c = [];
  for (const u of s) {
    const d = o[u];
    if (typeof d != "function") {
      (a || ((y) => console.warn(`[pluginlet] no UI registered for "${y}"`)))(u);
      continue;
    }
    const f = l.createElement("div");
    f.className = "xi-plet", f.dataset.pluginlet = u, t.appendChild(f);
    const m = await d(f, { client: n, instance: r });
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
let vn = null;
async function Ou() {
  if (vn) return vn;
  try {
    ({ PLUGINLET_UI: vn } = await import("./_virtual_xi-pluginlet-registry-D1QaCHN5.js"));
  } catch {
    vn = {};
  }
  return vn;
}
function Ru(t, e) {
  return { type: "viewport", channel: t, x: e.x | 0, y: e.y | 0, w: e.w | 0, h: e.h | 0 };
}
function mf(t, e, n, r = {}) {
  const s = r.viewportThrottleMs ?? 100, i = document.createElement("canvas");
  i.style.width = "100%", i.style.height = "100%", i.style.display = "block", t.appendChild(i);
  const a = i.getContext("2d");
  let l = 0, o = 0, c = { x: 0, y: 0, w: 0, h: 0 }, u = 0, d = null;
  const f = () => {
    d = null, !(c.w <= 0 || c.h <= 0) && (u = Zs(), n.send(Ru(e, c)));
  }, m = () => {
    if (d !== null) return;
    const C = Math.max(0, s - (Zs() - u));
    d = window.setTimeout(f, C);
  };
  let y = 0;
  const v = (C, k) => {
    const $ = ++y, T = new Blob([C], { type: "image/jpeg" }), S = URL.createObjectURL(T), N = new Image();
    N.onload = () => {
      if (URL.revokeObjectURL(S), $ !== y) return;
      const q = (k == null ? void 0 : k.w) ?? (l || N.naturalWidth), me = (k == null ? void 0 : k.h) ?? (o || N.naturalHeight);
      l !== q || o !== me ? (l = q, o = me, c = (k == null ? void 0 : k.crop) ?? { x: 0, y: 0, w: q, h: me }) : k && d === null && !h && (c = k.crop), i.width = N.naturalWidth, i.height = N.naturalHeight, a.drawImage(N, 0, 0);
    }, N.onerror = () => URL.revokeObjectURL(S), N.src = S;
  }, b = (C, k, $) => {
    if (l === 0) return;
    const T = Xt(c.w * $, Math.min(16, l), l), S = Xt(c.h * $, Math.min(16, o), o), N = C / i.clientWidth, q = k / i.clientHeight;
    c = {
      x: Xt(c.x + (c.w - T) * N, 0, l - T),
      y: Xt(c.y + (c.h - S) * q, 0, o - S),
      w: T,
      h: S
    }, m();
  }, x = (C) => {
    C.preventDefault(), b(C.offsetX, C.offsetY, C.deltaY > 0 ? 1.1 : 1 / 1.1);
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
function Zs() {
  return typeof performance < "u" ? performance.now() : Date.now();
}
var Lu = /* @__PURE__ */ Y('<div class="stage svelte-1i8due5"><div class="box svelte-1i8due5"><span class="tag svelte-1i8due5"> </span></div></div>');
const Du = {
  hash: "svelte-1i8due5",
  code: `.stage.svelte-1i8due5 {position:relative;width:100%;aspect-ratio:16 / 9;background:linear-gradient(45deg, var(--xi-border, #2b3444) 1px, transparent 1px) 0 0 / 24px 24px,\r
      var(--xi-bg, #05070c);border:1px solid var(--xi-border, #2b3444);border-radius:6px;overflow:hidden;}.box.svelte-1i8due5 {position:absolute;border:2px solid var(--xi-accent, #3b82f6);background:color-mix(in srgb, var(--xi-accent, #3b82f6) 15%, transparent);border-radius:2px;}.tag.svelte-1i8due5 {position:absolute;right:2px;bottom:2px;font-size:10px;color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}`
};
function Ca(t, e) {
  ae(e, !0), fe(t, Du);
  let n = I(e, "roi", 7), r = I(e, "img", 23, () => ({ w: 320, h: 180 }));
  const s = (u, d) => Math.max(0, Math.min(100, 100 * u / d));
  var i = {
    get roi() {
      return n();
    },
    set roi(u) {
      n(u), M();
    },
    get img() {
      return r();
    },
    set img(u = { w: 320, h: 180 }) {
      r(u), M();
    }
  }, a = Lu(), l = P(a), o = P(l), c = P(o);
  return L(o), L(l), L(a), V(
    (u, d, f, m) => {
      aa(l, `left:${u ?? ""}%; top:${d ?? ""}%;
              width:${f ?? ""}%; height:${m ?? ""}%`), ne(c, `${n().w ?? ""}×${n().h ?? ""}`);
    },
    [
      () => s(n().x, r().w),
      () => s(n().y, r().h),
      () => s(n().w, r().w),
      () => s(n().h, r().h)
    ]
  ), G(t, a), oe(i);
}
de(Ca, { roi: {}, img: {} }, [], [], { mode: "open" });
var Pu = /* @__PURE__ */ Y('<div class="teach svelte-19tk5a0"><div class="head svelte-19tk5a0"><span class="title svelte-19tk5a0">Teach ROI</span> <span class="key svelte-19tk5a0"> </span></div> <!> <div class="fields svelte-19tk5a0"><xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper></div> <button class="apply svelte-19tk5a0">Apply ROI</button></div>', 2);
const Bu = {
  hash: "svelte-19tk5a0",
  code: ".teach.svelte-19tk5a0 {display:grid;gap:10px;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-19tk5a0 {display:flex;justify-content:space-between;align-items:baseline;}.title.svelte-19tk5a0 {font-weight:600;}.key.svelte-19tk5a0 {font-size:10px;opacity:0.6;font-family:monospace;}.fields.svelte-19tk5a0 {display:grid;grid-template-columns:repeat(2, 1fr);gap:8px;}.apply.svelte-19tk5a0 {padding:8px;border-radius:7px;cursor:pointer;font-weight:600;color:#fff;background:var(--xi-accent, #3b82f6);border:none;}.apply.svelte-19tk5a0:disabled {opacity:0.35;cursor:default;}"
};
function Sa(t, e) {
  var T;
  ae(e, !0), fe(t, Bu);
  let n = I(e, "values", 7), r = I(e, "pushDef", 7), s = I(e, "node", 7);
  const i = ((T = s()) == null ? void 0 : T.key) || "roi", a = (S) => {
    const [N, q, me, He] = String(S ?? "").split(",").map(Number);
    return { x: N || 0, y: q || 0, w: me || 120, h: He || 80 };
  };
  let l = /* @__PURE__ */ Ue(mt(a(n()[i])));
  hr(() => {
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
      return r();
    },
    set pushDef(S) {
      r(S), M();
    },
    get node() {
      return s();
    },
    set node(S) {
      s(S), M();
    }
  }, d = Pu(), f = P(d), m = j(P(f), 2), y = P(m);
  L(m), L(f);
  var v = j(f, 2);
  Ca(v, {
    get roi() {
      return O(l);
    }
  });
  var b = j(v, 2), x = P(b);
  te(x, "label", "X"), te(x, "min", "0"), te(x, "max", "320"), te(x, "step", "4"), V(() => te(x, "value", O(l).x));
  var h = /* @__PURE__ */ $t(() => c("x")), p = j(x, 2);
  te(p, "label", "Y"), te(p, "min", "0"), te(p, "max", "180"), te(p, "step", "4"), V(() => te(p, "value", O(l).y));
  var _ = /* @__PURE__ */ $t(() => c("y")), w = j(p, 2);
  te(w, "label", "W"), te(w, "min", "8"), te(w, "max", "320"), te(w, "step", "4"), V(() => te(w, "value", O(l).w));
  var E = /* @__PURE__ */ $t(() => c("w")), C = j(w, 2);
  te(C, "label", "H"), te(C, "min", "8"), te(C, "max", "180"), te(C, "step", "4"), V(() => te(C, "value", O(l).h));
  var k = /* @__PURE__ */ $t(() => c("h"));
  L(b);
  var $ = j(b, 2);
  return L(d), V(
    (S) => {
      ne(y, `def: ${i ?? ""}`), $.disabled = S;
    },
    [() => !o()]
  ), U("change", x, function(...S) {
    var N;
    (N = O(h)) == null || N.apply(this, S);
  }), U("change", p, function(...S) {
    var N;
    (N = O(_)) == null || N.apply(this, S);
  }), U("change", w, function(...S) {
    var N;
    (N = O(E)) == null || N.apply(this, S);
  }), U("change", C, function(...S) {
    var N;
    (N = O(k)) == null || N.apply(this, S);
  }), U("click", $, () => r()(i, `${O(l).x},${O(l).y},${O(l).w},${O(l).h}`)), G(t, d), oe(u);
}
Oe(["change", "click"]);
de(Sa, { values: {}, pushDef: {}, node: {} }, [], [], { mode: "open" });
function vf() {
  au("teach_panel", (t, { instance: e, state: n, pushDef: r }) => {
    const s = document.createElement("div"), i = mt({ values: { ...n }, pushDef: r, node: t, instance: e }), a = os(Sa, { target: s, props: i });
    return {
      el: s,
      update: (l) => {
        i.values = { ...l };
      },
      // refresh → runes take it from here
      destroy: () => na(a)
    };
  });
}
const kr = /* @__PURE__ */ new WeakMap();
let Fu = 0;
function zu(t, e) {
  var l;
  let n = kr.get(t);
  if (!n) {
    const o = /* @__PURE__ */ new Set(), c = t.onBinary((u) => {
      const d = new Uint8Array(u);
      if (d[0] === 255 && d[1] === 216) {
        const m = [...o].filter((y) => y.binding.liveView === !0 && y instanceof Aa);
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
    n = { cards: o, off: c }, kr.set(t, n);
  }
  n.cards.add(e);
  const r = (o) => t.exchange(e.binding.sink || "expose", {
    command: o,
    channels: [e.binding.channel],
    owner: e.owner,
    session: qr(t)
  }), s = () => r("subscribe").catch(() => {
    n.cards.has(e) && e.message("hmi.pill.noSource");
  }), i = t.onOpen(s), a = t.onClose(() => e.message("hmi.pill.staleWaiting"));
  return ((l = t.ws) == null ? void 0 : l.readyState) === 1 && s(), () => {
    var o;
    i(), a(), n.cards.delete(e), n.cards.size || (n.off(), kr.delete(t)), ((o = t.ws) == null ? void 0 : o.readyState) === 1 && r("unsubscribe").catch(() => {
    });
  };
}
function ce(t, e) {
  const n = document.createElement(t);
  return e != null && (n.textContent = e), n;
}
class hs extends HTMLElement {
  constructor() {
    super(...arguments);
    K(this, "owner", "hmi-" + ++Fu);
    // Only channel frames change these cards.
    K(this, "revision", 0);
  }
  connectedCallback() {
    var n, r, s, i, a;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" }), this.locale = mr(((n = this.config) == null ? void 0 : n.lang) || this.lang || navigator.language);
      const l = ce("header", ((r = this.config) == null ? void 0 : r.title) || ((s = this.binding) == null ? void 0 : s.key) || ((i = this.binding) == null ? void 0 : i.channel));
      (a = this.binding) != null && a.instance && l.append(ce("small", this.binding.instance)), this.body = ce("div"), this.body.className = "body", this.shadowRoot.append(ce("style", Wu), l, this.body);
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
    this.message("hmi.pill.waiting"), this.client && ((n = this.binding) != null && n.channel) && (this.stop = zu(this.client, this));
  }
  feed() {
  }
  message(n) {
    this.revision++, this.body.replaceChildren(ce("span", Ge(this.locale, n)));
  }
  show(n) {
    const r = ++this.revision, { $origin: s, run_id: i } = n.values, a = i ?? (this.binding.seqIsRunId ? n.seq : void 0);
    s !== void 0 && s !== "live" && a != null && this.dispatchEvent(new CustomEvent("xi-nonlive", { bubbles: !0, detail: a })), this.render(n, r).catch(() => {
      r === this.revision && this.message("card.error");
    });
  }
}
const Wu = `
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
function Na(t) {
  const { value: e, unit: n, min: r, max: s } = t && typeof t == "object" ? t : { value: t };
  if (!Number.isFinite(e) && typeof e != "string") return null;
  const i = Number.isFinite(r), a = Number.isFinite(s), l = Number.isFinite(e) && (i || a);
  return {
    text: String(e) + (typeof n == "string" && n ? " " + n : ""),
    limits: l ? i && a ? r + " – " + s : i ? "≥ " + r : "≤ " + s : "",
    state: l ? i && e < r || a && e > s ? "NG" : "OK" : ""
  };
}
function $a(t, e) {
  var r;
  const n = (r = t.report) == null ? void 0 : r.data;
  return e ? n && Object.hasOwn(n, e) ? n[e] : t[e] : n;
}
class Hu extends hs {
  async render({ values: e }) {
    const n = Na($a(e, this.binding.key || "value"));
    if (!n) return this.message("card.empty");
    const r = ce("section");
    r.dataset.state = n.state, r.append(ce("strong", n.text)), n.state && r.append(ce("b", n.state + " · " + n.limits)), this.body.replaceChildren(r);
  }
}
class qu extends hs {
  async render({ values: e }) {
    const n = $a(e, this.binding.key);
    if (!n || typeof n != "object" || ArrayBuffer.isView(n)) return this.message("card.empty");
    const r = ce("table"), s = r.createTHead().insertRow();
    for (const a of ["measure", "value", "limits", "status"]) s.append(ce("th", Ge(this.locale, "card." + a)));
    const i = r.createTBody();
    for (const [a, l] of Object.entries(n)) {
      const o = Na(l);
      if (!o) continue;
      const c = i.insertRow();
      c.append(ce("td", (l == null ? void 0 : l.name) ?? a), ce("td", o.text), ce("td", o.limits || "—"));
      const u = ce("td", o.state || "—");
      u.dataset.state = o.state, c.append(u);
    }
    if (!i.rows.length) return this.message("card.empty");
    this.body.replaceChildren(r);
  }
}
function Uu({ w: t, h: e, crop: n, scale: r }, s, i) {
  const a = r > 0 ? r : 1, l = (n == null ? void 0 : n.x) ?? 0, o = (n == null ? void 0 : n.y) ?? 0, c = (n == null ? void 0 : n.w) ?? s / a, u = (n == null ? void 0 : n.h) ?? i / a;
  return { x: l, y: o, cw: c, ch: u, w: t || l + c, h: e || o + u };
}
class Aa extends hs {
  async render({ images: e = [], values: n }, r) {
    var x, h;
    const s = this.binding.key, i = s ? e.find((p) => p.key === s) : e.find((p) => p.key === "frame") || e[0], a = ((x = i == null ? void 0 : i.preview) == null ? void 0 : x.data) ?? (i == null ? void 0 : i.jpeg) ?? n[s || "frame"], l = ce("canvas");
    l.setAttribute("aria-label", ((h = this.config) == null ? void 0 : h.title) || this.binding.channel);
    const o = l.getContext("2d");
    if (a instanceof Uint8Array) {
      const p = await createImageBitmap(new Blob([a], { type: "image/jpeg" }));
      try {
        if (r !== this.revision) return;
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
    const b = ce("div");
    b.style.cssText = `position:absolute;inset:0;margin:auto;aspect-ratio:${m}/${y};width:min(100cqw,${100 * m / y}cqh);overflow:hidden`, l.style.cssText = `position:absolute;left:${100 * c / m}%;top:${100 * u / y}%;width:${100 * d / m}%;height:${100 * f / y}%;object-fit:fill`, b.append(l), v.append(b), this.body.replaceChildren(v);
  }
}
const ju = `
  :host { display:block; height:100%; box-sizing:border-box; background:var(--xi-bg,#1e1e1e);
          border:1px solid var(--xi-border,#444); border-radius:6px; color:var(--xi-fg,#ddd); overflow:hidden;
          font:13px/1.4 system-ui,sans-serif; }
  .hd { padding:4px 8px; font-size:11px; letter-spacing:.04em; text-transform:uppercase;
        color:var(--xi-muted,#aaa); border-bottom:1px solid var(--xi-border,#444); }
  .body { padding:8px; height:calc(100% - 24px); box-sizing:border-box; }
`;
function Pn(t, e) {
  return t.attachShadow({ mode: "open" }), t.shadowRoot.innerHTML = `<style>${ju}</style>
    <div class="hd"></div><div class="body"></div>`, t.shadowRoot.querySelector(".hd").textContent = e || "", t.shadowRoot.querySelector(".body");
}
const Vu = (t, e) => t.config && t.config.title || e;
function Ma(t) {
  return t == null ? { kind: "none", label: "—", color: "#bbb" } : t <= -99e4 ? { kind: "sys", label: "SYS", color: "#c084fc" } : t > 0 ? { kind: "ok", label: t > 1 ? `OK${t}` : "OK", color: "var(--xi-ok,#3ad17a)" } : t < 0 ? { kind: "ng", label: t < -1 ? `NG${-t}` : "NG", color: "var(--xi-ng,#ff5b5b)" } : { kind: "na", label: "NA", color: "var(--xi-warn,#ffb454)" };
}
class Gu extends HTMLElement {
  connectedCallback() {
    this.body = Pn(this, Vu(this, "Verdict")), this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center", this.big = document.createElement("div"), this.big.style.cssText = "font-weight:800;font-size:clamp(20px,7vw,72px);line-height:1", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa);max-width:96%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", this.body.append(this.big, this.sub);
  }
  feed(e) {
    const n = e.result, r = Ma(n ? n.code : null);
    this.big.textContent = r.label, this.big.style.color = r.color, this.sub.textContent = n && n.msg ? n.msg : "";
  }
}
class Ia extends HTMLElement {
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
class Xu extends Ia {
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
    const r = this.stamps.length, s = r ? Math.max((e - this.stamps[0].time) / 1e3, 1) : this.windowSec, i = r > 1 ? r / s * 60 : 0;
    this.big.textContent = `${i.toFixed(0)} /min`, this.sub.textContent = `${r} in ${this.windowSec}s` + (this.lastCompute != null ? ` · compute ${((l = (a = this.lastCompute).toFixed) == null ? void 0 : l.call(a, 1)) ?? this.lastCompute} ms` : "");
  }
}
class Yu extends Ia {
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
    this.body = Pn(this, ((n = this.config) == null ? void 0 : n.title) || "Yield"), this.ok = 0, this.ng = 0, this.last = -1, this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px", this.big = document.createElement("div"), this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa)", this.body.append(this.big, this.sub);
  }
  feed(n) {
    var a;
    const r = n.result;
    if (this.live(r) && r.run_id !== this.last) {
      this.last = r.run_id;
      const l = Ma(r.code);
      this.recent.set(r.run_id, l.kind), this.recent.size > 512 && this.recent.delete(this.recent.keys().next().value), l.kind === "ok" ? this.ok++ : l.kind === "ng" ? this.ng++ : l.kind === "na" && (this.na = (this.na || 0) + 1);
    }
    const s = this.ok + this.ng, i = s ? 100 * this.ok / s : 0;
    this.big.textContent = `${i.toFixed(1)}%`, this.big.style.color = i >= (((a = this.config) == null ? void 0 : a.warn) ?? 95) ? "var(--xi-ok,#3ad17a)" : "var(--xi-warn,#ffb454)", this.sub.textContent = `OK ${this.ok} / NG ${this.ng}` + (this.na ? ` · NA ${this.na}` : "");
  }
}
class Ku extends HTMLElement {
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
        c.style.color = "var(--xi-muted,#aaa)", l.append(o, c);
        const u = document.createElement("div");
        u.style.cssText = "display:flex;gap:3px;height:18px", a.append(l, u), this.body.appendChild(a), this.rows[r.name] = a = { row: a, name: o, meta: c, bar: u, cells: [] };
      }
      if (a.name.textContent = `${r.name}  ${i}/${s}`, a.name.style.color = i >= s ? "var(--xi-ok,#3ad17a)" : i > 0 ? "#9ad" : "#bbb", a.meta.textContent = `q ${r.queue_now ?? 0} · drop ${r.dropped ?? 0} · peak ${this.peak[r.name]}`, a.cells.length !== s) {
        a.bar.replaceChildren(), a.cells = [];
        for (let l = 0; l < s; l++) {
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
class Ju extends HTMLElement {
  connectedCallback() {
    var r, s, i;
    if (this.map) return;
    const e = ((r = this.config) == null ? void 0 : r.lang) || this.getAttribute("lang") || "", n = mr(e || globalThis.navigator && navigator.language);
    this.body = Pn(this, ((s = this.config) == null ? void 0 : s.title) || Ge(n, "hmi.card")), this.body.style.padding = "0", this.map = document.createElement("xi-step-map"), (i = this.config) != null && i.sink && this.map.setAttribute("sink", this.config.sink), e && this.map.setAttribute("lang", e), this.body.appendChild(this.map), this._client && (this.map.client = this._client);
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
const Oa = {
  verdict: Gu,
  throughput: Xu,
  yield: Yu,
  groups: Ku,
  steps: Ju,
  value: Hu,
  image: Aa,
  table: qu
};
for (const [t, e] of Object.entries(Oa)) customElements.define(`xi-card-${t}`, e);
const ps = (t) => !!(t && t.card), Vt = (t) => !!(t && (t.dir === "row" || t.dir === "col") && Array.isArray(t.children) && t.children.length >= 1), lt = (t) => !!(t && Array.isArray(t.tabs) && t.tabs.length >= 1 && t.tabs.every((e) => e && e.child)), Bn = () => ({ type: "verdict", bind: {}, config: { title: "(empty)" } });
function ms(t) {
  const e = t.children.length;
  return (Array.isArray(t.weights) && t.weights.length === e ? t.weights.slice() : Array(e).fill(1)).map((r) => typeof r == "number" && r > 0 ? r : 1);
}
function Zu(t) {
  const e = ms(t), n = e.reduce((r, s) => r + s, 0) || 1;
  return e.map((r) => r / n);
}
function Ra(t, e) {
  return lt(t) ? t.tabs[e].child : t.children[e];
}
function Qu(t, e, n) {
  if (lt(t)) {
    const s = t.tabs.slice();
    return s[e] = { ...s[e], child: n }, { ...t, tabs: s };
  }
  const r = t.children.slice();
  return r[e] = n, { ...t, children: r };
}
function ir(t, e, n = []) {
  if (ps(t)) {
    e(t.card, n);
    return;
  }
  Vt(t) ? t.children.forEach((r, s) => ir(r, e, [...n, s])) : lt(t) && t.tabs.forEach((r, s) => ir(r.child, e, [...n, s]));
}
function bf(t) {
  let e = 0;
  return ir(t, () => e++), e;
}
function ef(t, e) {
  let n = t;
  for (const r of e)
    if (Vt(n) || lt(n)) n = Ra(n, r);
    else return;
  return n;
}
function We(t, e, n) {
  if (e.length === 0) return n(t);
  const [r, ...s] = e;
  return Qu(t, r, We(Ra(t, r), s, n));
}
function gf(t, e, n, r = Bn()) {
  return We(t, e, (s) => ({ dir: n === "col" ? "col" : "row", children: [s, { card: r }], weights: [1, 1] }));
}
function xf(t, e, n, r = Bn()) {
  if (n = n === "col" ? "col" : "row", e.length === 0) return { dir: n, children: [t, { card: r }], weights: [1, 1] };
  const s = e.slice(0, -1), i = e[e.length - 1], a = ef(t, s);
  return Vt(a) && a.dir === n ? We(t, s, (l) => {
    const o = l.children.slice();
    o.splice(i + 1, 0, { card: r });
    const c = ms(l);
    return c.splice(i + 1, 0, c[i]), { ...l, children: o, weights: c };
  }) : We(t, e, (l) => ({ dir: n, children: [l, { card: r }], weights: [1, 1] }));
}
function yf(t, e) {
  if (e.length === 0) return { card: Bn() };
  const n = e.slice(0, -1), r = e[e.length - 1];
  return We(t, n, (s) => {
    if (!Vt(s)) return s;
    const i = s.children.filter((l, o) => o !== r), a = ms(s).filter((l, o) => o !== r);
    return i.length === 1 ? i[0] : { ...s, children: i, weights: a };
  });
}
function _f(t, e, n) {
  return We(t, e, () => ({ card: n }));
}
function wf(t, e, n) {
  return We(t, e, (r) => Vt(r) ? { ...r, weights: n.slice() } : r);
}
function kf(t, e) {
  return We(t, e, (n) => ({ tabs: [{ name: "Page 1", child: n }, { name: "Page 2", child: { card: Bn() } }], active: 0 }));
}
function Ef(t, e, n, r = { card: Bn() }) {
  return We(t, e, (s) => lt(s) ? { ...s, tabs: [...s.tabs, { name: n || `Page ${s.tabs.length + 1}`, child: r }], active: s.tabs.length } : s);
}
function Tf(t, e, n) {
  return We(t, e, (r) => {
    if (!lt(r)) return r;
    const s = r.tabs.filter((i, a) => a !== n);
    return s.length === 1 ? s[0].child : { ...r, tabs: s, active: Math.max(0, Math.min(r.active || 0, s.length - 1)) };
  });
}
function Cf(t, e, n, r) {
  return We(t, e, (s) => lt(s) ? { ...s, tabs: s.tabs.map((i, a) => a === n ? { ...i, name: r } : i) } : s);
}
function Sf(t, e, n) {
  return We(t, e, (r) => lt(r) ? { ...r, active: n } : r);
}
function Qs(t, e = "root") {
  return ps(t) ? t.card.type || t.card.contribution ? [] : [`${e}: leaf has no card.type`] : Vt(t) ? t.children.flatMap((n, r) => Qs(n, `${e}.${r}`)) : lt(t) ? t.tabs.flatMap((n, r) => Qs(n.child, `${e}.${n.name || r}`)) : [`${e}: node is not a leaf {card}, split {dir,children}, or tabs {tabs}`];
}
function tf(t) {
  var n, r;
  const e = t.filter((s) => s.plugin === "expose");
  return ((n = e.find((s) => s.name === "expose")) == null ? void 0 : n.name) ?? ((r = e[0]) == null ? void 0 : r.name) ?? "expose";
}
function Nf(t, e) {
  const n = /* @__PURE__ */ new Map(), r = new Map(e.map((i) => {
    var a;
    return [i.name, (a = i.contributes) == null ? void 0 : a.cards];
  })), s = tf(t);
  for (const { name: i, plugin: a } of t) {
    const l = r.get(a);
    if (Array.isArray(l))
      for (const o of l) {
        const c = o == null ? void 0 : o.source;
        if (!["value", "image", "table"].includes(o == null ? void 0 : o.kind) || typeof o.id != "string" || !o.id || typeof o.title != "string" || !(typeof (c == null ? void 0 : c.channel) == "string" && c.channel || typeof (c == null ? void 0 : c.key) == "string" && c.key)) continue;
        const u = typeof c.channel == "string" && c.channel ? c.channel.replaceAll("{instance}", () => i) : i;
        n.set(i + "/" + o.id, {
          type: o.kind,
          config: { title: o.title },
          bind: { ...c, channel: u, instance: i, sink: c.sink || s }
        });
      }
  }
  return n;
}
function $f(t, e) {
  const n = /* @__PURE__ */ new Set();
  ir(t.layout, (s) => n.add(s.contribution));
  const r = Array.isArray(t.contributions) ? t.contributions : e.keys();
  return [...new Set(r)].filter((s) => e.has(s) && !n.has(s)).map((s) => e.get(s));
}
function Af(t, { client: e, dashboard: n, pollStatsMs: r = 200 }) {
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
    const p = Oa[h.type], _ = s.createElement(p ? `xi-card-${h.type}` : "div");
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
    const _ = s.createElement("div");
    _.style.cssText = "display:flex;flex-direction:column;min-width:0;min-height:0;width:100%;height:100%";
    const w = s.createElement("div");
    w.style.cssText = "display:flex;gap:2px;flex:0 0 auto;align-items:center;padding:2px 2px 0;overflow:auto";
    const E = s.createElement("div");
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
      const N = s.createElement("div");
      N.style.cssText = "padding:4px 11px;cursor:pointer;border-radius:6px 6px 0 0;border:1px solid #333;border-bottom:none;font:12px system-ui,sans-serif", N.textContent = T.name || `Page ${S + 1}`, N.onclick = () => {
        p = S, $(), d();
      }, C.push(N), w.appendChild(N);
      const q = m(T.child);
      q.style.cssText += ";position:absolute;inset:0;min-width:0;min-height:0;border:1px solid #333;border-radius:0 6px 6px 6px;overflow:hidden", q.dataset.disp = q.style.display, k.push(q), E.appendChild(q);
    }), $(), _.append(w, E), _;
  }
  function m(h) {
    if (ps(h)) return u(h.card);
    if (lt(h)) return f(h);
    if (!Vt(h)) {
      const E = s.createElement("div");
      return E.textContent = "bad layout node", E.style.color = "#f88", E;
    }
    const p = h.dir === "col", _ = s.createElement("div");
    _.style.cssText = `display:flex;flex-direction:${p ? "column" : "row"};min-width:0;min-height:0;width:100%;height:100%`;
    const w = Zu(h);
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
  const b = [
    () => t.removeEventListener("xi-nonlive", v),
    e.onEvent((h) => {
      h.name === "run_finished" && h.data ? (typeof h.data.run_id == "number" && (a.run_id = h.data.run_id), typeof h.data.inspect_compute_us == "number" ? a.compute_ms = h.data.inspect_compute_us / 1e3 : typeof h.data.ms == "number" && (a.compute_ms = h.data.ms), c()) : h.name === "run_result" && h.data ? (a.result = h.data, c()) : h.name === "status" && (a.status = h.data, c());
    })
  ], x = setInterval(() => {
    e.cmd("dispatch_stats").then((h) => {
      h && Array.isArray(h.groups) && (a.groups = h.groups, c());
    }).catch(() => {
    });
  }, r);
  return y(), {
    setDashboard(h) {
      n = h, y();
    },
    state: a,
    destroy() {
      b.forEach((h) => h()), clearInterval(x), t.replaceChildren();
    }
  };
}
const Mf = [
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
  tu as BUSY_CLOSE_CODE,
  Oa as CARDS,
  Ks as COLORMAPS,
  lu as CONTROL_TAGS,
  Ta as RENDERERS,
  va as STEPS_CHANNEL,
  of as SeatModel,
  Uc as StepModel,
  Wr as TOOLS,
  Mf as XI_COMPONENTS,
  af as XiClient,
  xf as addSibling,
  Ef as addTab,
  $f as appendedCards,
  bf as countLeaves,
  iu as createVsCodeApi,
  ma as decodeXEX1,
  ir as eachLeaf,
  Bn as emptyCard,
  tf as exposeSink,
  ef as getNode,
  Tu as heatmapRGBA,
  Eu as imageRGBA,
  cu as inferDescriptor,
  lf as installVsCodeShim,
  ps as isLeaf,
  Vt as isSplit,
  lt as isTabs,
  mr as langOf,
  Os as makeTool,
  Af as mountDashboard,
  mf as mountLiveView,
  ff as mountPanel,
  df as mountParamPanel,
  pf as mountPluginlets,
  uf as mountSchema,
  Ea as normalize,
  Nu as overlayOps,
  uu as paramsToControls,
  Fc as parseStepTrace,
  Iu as pickRenderer,
  Cu as profilePoints,
  Nf as projectCards,
  ka as readScalars,
  vf as registerTeachPanelDemo,
  sf as registerTool,
  au as registerWidget,
  yf as removePane,
  Tf as removeTab,
  Cf as renameTab,
  hf as renderDescriptor,
  Sf as setActive,
  _f as setCard,
  wf as setWeights,
  gf as splitLeaf,
  $u as tableRows,
  Wc as traceFromFrame,
  cf as unregisterWidget,
  Qs as validate,
  Zu as weightsOf,
  kf as wrapInTabs,
  Ge as xiT
};
