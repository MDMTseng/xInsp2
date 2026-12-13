var Ho = Object.defineProperty;
var si = (e) => {
  throw TypeError(e);
};
var qo = (e, t, n) => t in e ? Ho(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var te = (e, t, n) => qo(e, typeof t != "symbol" ? t + "" : t, n), Xr = (e, t, n) => t.has(e) || si("Cannot " + n);
var g = (e, t, n) => (Xr(e, t, "read from private field"), n ? n.call(e) : t.get(e)), D = (e, t, n) => t.has(e) ? si("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), R = (e, t, n, r) => (Xr(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n), B = (e, t, n) => (Xr(e, t, "access private method"), n);
var Vi;
typeof window < "u" && ((Vi = window.__svelte ?? (window.__svelte = {})).v ?? (Vi.v = /* @__PURE__ */ new Set())).add("5");
const Uo = 1, Vo = 2, Yi = 4, Xo = 8, Go = 16, Yo = 1, Ko = 4, Jo = 8, Zo = 16, Qo = 1, el = 2, Ki = "[", Ns = "[!", ii = "[?", Ss = "]", kn = {}, de = Symbol("uninitialized"), tl = "http://www.w3.org/1999/xhtml", Ji = !1;
var As = Array.isArray, nl = Array.prototype.indexOf, Er = Array.prototype.includes, Br = Array.from, Tr = Object.keys, Cr = Object.defineProperty, Zt = Object.getOwnPropertyDescriptor, rl = Object.getOwnPropertyDescriptors, sl = Object.prototype, il = Array.prototype, Zi = Object.getPrototypeOf, ai = Object.isExtensible;
const al = () => {
};
function ol(e) {
  for (var t = 0; t < e.length; t++)
    e[t]();
}
function Qi() {
  var e, t, n = new Promise((r, s) => {
    e = r, t = s;
  });
  return { promise: n, resolve: e, reject: t };
}
const xe = 2, En = 4, zr = 8, ea = 1 << 24, st = 16, ot = 32, At = 64, rs = 128, Ke = 512, he = 1024, ve = 2048, mt = 4096, Se = 8192, We = 16384, an = 32768, ss = 1 << 25, Tn = 65536, Nr = 1 << 17, ll = 1 << 18, on = 1 << 19, cl = 1 << 20, dt = 1 << 25, rn = 65536, Sr = 1 << 21, pn = 1 << 22, Bt = 1 << 23, Qt = Symbol("$state"), ta = Symbol("legacy props"), ul = Symbol(""), hr = Symbol("attributes"), is = Symbol("class"), as = Symbol("style"), Rn = Symbol("text"), na = Symbol("form reset"), jr = new class extends Error {
  constructor() {
    super(...arguments);
    te(this, "name", "StaleReactionError");
    te(this, "message", "The reaction that called `getAbortSignal()` was re-run or destroyed");
  }
}();
var Xi;
const ra = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!((Xi = globalThis.document) != null && Xi.contentType) && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
), Ms = 3, rr = 8;
function fl() {
  throw new Error("https://svelte.dev/e/async_derived_orphan");
}
function dl(e, t, n) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function hl(e) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function pl() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function ml(e) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function vl() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function bl() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function gl(e) {
  throw new Error("https://svelte.dev/e/props_invalid_value");
}
function yl() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function xl() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function wl() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function _l() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
function kl() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function Wr(e) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function El() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function Tl() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let G = !1;
function it(e) {
  G = e;
}
let se;
function He(e) {
  if (e === null)
    throw Wr(), kn;
  return se = e;
}
function sr() {
  return He(/* @__PURE__ */ Ot(se));
}
function z(e) {
  if (G) {
    if (/* @__PURE__ */ Ot(se) !== null)
      throw Wr(), kn;
    se = e;
  }
}
function Cl(e = 1) {
  if (G) {
    for (var t = e, n = se; t--; )
      n = /** @type {TemplateNode} */
      /* @__PURE__ */ Ot(n);
    se = n;
  }
}
function Ar(e = !0) {
  for (var t = 0, n = se; ; ) {
    if (n.nodeType === rr) {
      var r = (
        /** @type {Comment} */
        n.data
      );
      if (r === Ss) {
        if (t === 0) return n;
        t -= 1;
      } else (r === Ki || r === Ns || // "[1", "[2", etc. for if blocks
      r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
    }
    var s = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ Ot(n)
    );
    e && n.remove(), n = s;
  }
}
function sa(e) {
  if (!e || e.nodeType !== rr)
    throw Wr(), kn;
  return (
    /** @type {Comment} */
    e.data
  );
}
function ia(e) {
  return e === this.v;
}
function Nl(e, t) {
  return e != e ? t == t : e !== t || e !== null && typeof e == "object" || typeof e == "function";
}
function aa(e) {
  return !Nl(e, this.v);
}
let Sl = !1, Ae = null;
function Cn(e) {
  Ae = e;
}
function be(e, t = !1, n) {
  Ae = {
    p: Ae,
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
function ge(e) {
  var t = (
    /** @type {ComponentContext} */
    Ae
  ), n = t.e;
  if (n !== null) {
    t.e = null;
    for (var r of n)
      Ia(r);
  }
  return e !== void 0 && (t.x = e), t.i = !0, Ae = t.p, e ?? /** @type {T} */
  {};
}
function oa() {
  return !0;
}
let Wt = [];
function la() {
  var e = Wt;
  Wt = [], ol(e);
}
function St(e) {
  if (Wt.length === 0 && !Wn) {
    var t = Wt;
    queueMicrotask(() => {
      t === Wt && la();
    });
  }
  Wt.push(e);
}
function Al() {
  for (; Wt.length > 0; )
    la();
}
function ca(e) {
  var t = q;
  if (t === null)
    return V.f |= Bt, e;
  if ((t.f & an) === 0 && (t.f & En) === 0)
    throw e;
  Ft(e, t);
}
function Ft(e, t) {
  if (!(t !== null && (t.f & We) !== 0)) {
    for (; t !== null; ) {
      if ((t.f & rs) !== 0) {
        if ((t.f & an) === 0)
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
const Ml = -7169;
function le(e, t) {
  e.f = e.f & Ml | t;
}
function $s(e) {
  (e.f & Ke) !== 0 || e.deps === null ? le(e, he) : le(e, mt);
}
function ua(e) {
  if (e !== null)
    for (const t of e)
      (t.f & xe) === 0 || (t.f & rn) === 0 || (t.f ^= rn, ua(
        /** @type {Derived} */
        t.deps
      ));
}
function fa(e, t, n) {
  (e.f & ve) !== 0 ? t.add(e) : (e.f & mt) !== 0 && n.add(e), ua(e.deps), le(e, he);
}
let ur = !1;
function $l(e) {
  var t = ur;
  try {
    return ur = !1, [e(), ur];
  } finally {
    ur = t;
  }
}
function Ol(e) {
  let t = 0, n = sn(0), r;
  return () => {
    Ds() && (P(n), Bs(() => (t === 0 && (r = Hs(() => e(() => Hn(n)))), t += 1, () => {
      St(() => {
        t -= 1, t === 0 && (r == null || r(), r = void 0, Hn(n));
      });
    })));
  };
}
var Il = Tn | on;
function Ll(e, t, n, r) {
  new Rl(e, t, n, r);
}
var Fe, Yn, Ve, Vt, Oe, Xe, Te, Be, xt, Xt, Lt, mn, Kn, Jn, wt, Pr, ie, da, ha, pa, os, pr, mr, ls, cs;
class Rl {
  /**
   * @param {TemplateNode} node
   * @param {BoundaryProps} props
   * @param {((anchor: Node) => void)} children
   * @param {((error: unknown) => unknown) | undefined} [transform_error]
   */
  constructor(t, n, r, s) {
    D(this, ie);
    /** @type {Boundary | null} */
    te(this, "parent");
    te(this, "is_pending", !1);
    /**
     * API-level transformError transform function. Transforms errors before they reach the `failed` snippet.
     * Inherited from parent boundary, or defaults to identity.
     * @type {(error: unknown) => unknown}
     */
    te(this, "transform_error");
    /** @type {TemplateNode} */
    D(this, Fe);
    /** @type {TemplateNode | null} */
    D(this, Yn, G ? se : null);
    /** @type {BoundaryProps} */
    D(this, Ve);
    /** @type {((anchor: Node) => void)} */
    D(this, Vt);
    /** @type {Effect} */
    D(this, Oe);
    /** @type {Effect | null} */
    D(this, Xe, null);
    /** @type {Effect | null} */
    D(this, Te, null);
    /** @type {Effect | null} */
    D(this, Be, null);
    /** @type {DocumentFragment | null} */
    D(this, xt, null);
    D(this, Xt, 0);
    D(this, Lt, 0);
    D(this, mn, !1);
    /** @type {Set<Effect>} */
    D(this, Kn, /* @__PURE__ */ new Set());
    /** @type {Set<Effect>} */
    D(this, Jn, /* @__PURE__ */ new Set());
    /**
     * A source containing the number of pending async deriveds/expressions.
     * Only created if `$effect.pending()` is used inside the boundary,
     * otherwise updating the source results in needless `Batch.ensure()`
     * calls followed by no-op flushes
     * @type {Source<number> | null}
     */
    D(this, wt, null);
    D(this, Pr, Ol(() => (R(this, wt, sn(g(this, Xt))), () => {
      R(this, wt, null);
    })));
    var i;
    R(this, Fe, t), R(this, Ve, n), R(this, Vt, (a) => {
      var o = (
        /** @type {Effect} */
        q
      );
      o.b = this, o.f |= rs, r(a);
    }), this.parent = /** @type {Effect} */
    q.b, this.transform_error = s ?? ((i = this.parent) == null ? void 0 : i.transform_error) ?? ((a) => a), R(this, Oe, zs(() => {
      if (G) {
        const a = (
          /** @type {Comment} */
          g(this, Yn)
        );
        sr();
        const o = a.data === Ns;
        if (a.data.startsWith(ii)) {
          const c = JSON.parse(a.data.slice(ii.length));
          B(this, ie, ha).call(this, c);
        } else o ? B(this, ie, pa).call(this) : B(this, ie, da).call(this);
      } else
        B(this, ie, os).call(this);
    }, Il)), G && R(this, Fe, se);
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(t) {
    fa(t, g(this, Kn), g(this, Jn));
  }
  /**
   * Returns `false` if the effect exists inside a boundary whose pending snippet is shown
   * @returns {boolean}
   */
  is_rendered() {
    return !this.is_pending && (!this.parent || this.parent.is_rendered());
  }
  has_pending_snippet() {
    return !!g(this, Ve).pending;
  }
  /**
   * Update the source that powers `$effect.pending()` inside this boundary,
   * and controls when the current `pending` snippet (if any) is removed.
   * Do not call from inside the class
   * @param {1 | -1} d
   * @param {Batch} batch
   */
  update_pending_count(t, n) {
    B(this, ie, ls).call(this, t, n), R(this, Xt, g(this, Xt) + t), !(!g(this, wt) || g(this, mn)) && (R(this, mn, !0), St(() => {
      R(this, mn, !1), g(this, wt) && Nn(g(this, wt), g(this, Xt));
    }));
  }
  get_effect_pending() {
    return g(this, Pr).call(this), P(
      /** @type {Source<number>} */
      g(this, wt)
    );
  }
  /** @param {unknown} error */
  error(t) {
    if (!g(this, Ve).onerror && !g(this, Ve).failed)
      throw t;
    j != null && j.is_fork ? (g(this, Xe) && j.skip_effect(g(this, Xe)), g(this, Te) && j.skip_effect(g(this, Te)), g(this, Be) && j.skip_effect(g(this, Be)), j.oncommit(() => {
      B(this, ie, cs).call(this, t);
    })) : B(this, ie, cs).call(this, t);
  }
}
Fe = new WeakMap(), Yn = new WeakMap(), Ve = new WeakMap(), Vt = new WeakMap(), Oe = new WeakMap(), Xe = new WeakMap(), Te = new WeakMap(), Be = new WeakMap(), xt = new WeakMap(), Xt = new WeakMap(), Lt = new WeakMap(), mn = new WeakMap(), Kn = new WeakMap(), Jn = new WeakMap(), wt = new WeakMap(), Pr = new WeakMap(), ie = new WeakSet(), da = function() {
  try {
    R(this, Xe, Ye(() => g(this, Vt).call(this, g(this, Fe))));
  } catch (t) {
    this.error(t);
  }
}, /**
 * @param {unknown} error The deserialized error from the server's hydration comment
 */
ha = function(t) {
  const n = g(this, Ve).failed;
  n && R(this, Be, Ye(() => {
    n(
      g(this, Fe),
      () => t,
      () => () => {
      }
    );
  }));
}, pa = function() {
  const t = g(this, Ve).pending;
  t && (this.is_pending = !0, R(this, Te, Ye(() => t(g(this, Fe)))), St(() => {
    var n = R(this, xt, document.createDocumentFragment()), r = ht();
    n.append(r), R(this, Xe, B(this, ie, mr).call(this, () => Ye(() => g(this, Vt).call(this, r)))), g(this, Lt) === 0 && (g(this, Fe).before(n), R(this, xt, null), tn(
      /** @type {Effect} */
      g(this, Te),
      () => {
        R(this, Te, null);
      }
    ), B(this, ie, pr).call(
      this,
      /** @type {Batch} */
      j
    ));
  }));
}, os = function() {
  try {
    if (this.is_pending = this.has_pending_snippet(), R(this, Lt, 0), R(this, Xt, 0), R(this, Xe, Ye(() => {
      g(this, Vt).call(this, g(this, Fe));
    })), g(this, Lt) > 0) {
      var t = R(this, xt, document.createDocumentFragment());
      Ws(g(this, Xe), t);
      const n = (
        /** @type {(anchor: Node) => void} */
        g(this, Ve).pending
      );
      R(this, Te, Ye(() => n(g(this, Fe))));
    } else
      B(this, ie, pr).call(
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
pr = function(t) {
  this.is_pending = !1, t.transfer_effects(g(this, Kn), g(this, Jn));
}, /**
 * @template T
 * @param {() => T} fn
 */
mr = function(t) {
  var n = q, r = V, s = Ae;
  Je(g(this, Oe)), Pe(g(this, Oe)), Cn(g(this, Oe).ctx);
  try {
    return zt.ensure(), t();
  } catch (i) {
    return ca(i), null;
  } finally {
    Je(n), Pe(r), Cn(s);
  }
}, /**
 * Updates the pending count associated with the currently visible pending snippet,
 * if any, such that we can replace the snippet with content once work is done
 * @param {1 | -1} d
 * @param {Batch} batch
 */
ls = function(t, n) {
  var r;
  if (!this.has_pending_snippet()) {
    this.parent && B(r = this.parent, ie, ls).call(r, t, n);
    return;
  }
  R(this, Lt, g(this, Lt) + t), g(this, Lt) === 0 && (B(this, ie, pr).call(this, n), g(this, Te) && tn(g(this, Te), () => {
    R(this, Te, null);
  }), g(this, xt) && (g(this, Fe).before(g(this, xt)), R(this, xt, null)));
}, /**
 * @param {unknown} error
 */
cs = function(t) {
  g(this, Xe) && (Me(g(this, Xe)), R(this, Xe, null)), g(this, Te) && (Me(g(this, Te)), R(this, Te, null)), g(this, Be) && (Me(g(this, Be)), R(this, Be, null)), G && (He(
    /** @type {TemplateNode} */
    g(this, Yn)
  ), Cl(), He(Ar()));
  var n = g(this, Ve).onerror;
  let r = g(this, Ve).failed;
  var s = !1, i = !1;
  const a = () => {
    if (s) {
      Tl();
      return;
    }
    s = !0, i && _l(), g(this, Be) !== null && tn(g(this, Be), () => {
      R(this, Be, null);
    }), B(this, ie, mr).call(this, () => {
      B(this, ie, os).call(this);
    });
  }, o = (l) => {
    try {
      i = !0, n == null || n(l, a), i = !1;
    } catch (c) {
      Ft(c, g(this, Oe) && g(this, Oe).parent);
    }
    r && R(this, Be, B(this, ie, mr).call(this, () => {
      try {
        return Ye(() => {
          var c = (
            /** @type {Effect} */
            q
          );
          c.b = this, c.f |= rs, r(
            g(this, Fe),
            () => l,
            () => a
          );
        });
      } catch (c) {
        return Ft(
          c,
          /** @type {Effect} */
          g(this, Oe).parent
        ), null;
      }
    }));
  };
  St(() => {
    var l;
    try {
      l = this.transform_error(t);
    } catch (c) {
      Ft(c, g(this, Oe) && g(this, Oe).parent);
      return;
    }
    l !== null && typeof l == "object" && typeof /** @type {any} */
    l.then == "function" ? l.then(
      o,
      /** @param {unknown} e */
      (c) => Ft(c, g(this, Oe) && g(this, Oe).parent)
    ) : o(l);
  });
};
function Pl(e, t, n, r) {
  const s = Un;
  var i = e.filter((x) => !x.settled), a = t.map(s);
  if (n.length === 0 && i.length === 0) {
    r(a);
    return;
  }
  var o = (
    /** @type {Effect} */
    q
  ), l = Dl(), c = i.length === 1 ? i[0].promise : i.length > 1 ? Promise.all(i.map((x) => x.promise)) : null;
  function u(x) {
    if ((o.f & We) === 0) {
      l();
      try {
        r([...a, ...x]);
      } catch (p) {
        Ft(p, o);
      }
      Mr();
    }
  }
  var f = ma();
  if (n.length === 0) {
    c.then(() => u([])).finally(f);
    return;
  }
  function d() {
    Promise.all(n.map((x) => /* @__PURE__ */ Fl(x))).then(u).catch((x) => Ft(x, o)).finally(f);
  }
  c ? c.then(() => {
    l(), d(), Mr();
  }) : d();
}
function Dl() {
  var e = (
    /** @type {Effect} */
    q
  ), t = V, n = Ae, r = (
    /** @type {Batch} */
    j
  );
  return function(i = !0) {
    Je(e), Pe(t), Cn(n), i && (e.f & We) === 0 && (r == null || r.activate(), r == null || r.apply());
  };
}
function Mr(e = !0) {
  Je(null), Pe(null), Cn(null), e && (j == null || j.deactivate());
}
function ma() {
  var e = (
    /** @type {Effect} */
    q
  ), t = e.b, n = (
    /** @type {Batch} */
    j
  ), r = !!(t != null && t.is_rendered());
  return t == null || t.update_pending_count(1, n), n.increment(r, e), () => {
    t == null || t.update_pending_count(-1, n), n.decrement(r, e);
  };
}
// @__NO_SIDE_EFFECTS__
function Un(e) {
  var t = xe | ve;
  return q !== null && (q.f |= on), {
    ctx: Ae,
    deps: null,
    effects: null,
    equals: ia,
    f: t,
    fn: e,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      de
    ),
    wv: 0,
    parent: q,
    ac: null
  };
}
const Pn = Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function Fl(e, t, n) {
  let r = (
    /** @type {Effect | null} */
    q
  );
  r === null && fl();
  var s = (
    /** @type {Promise<V>} */
    /** @type {unknown} */
    void 0
  ), i = sn(
    /** @type {V} */
    de
  ), a = !V, o = /* @__PURE__ */ new Set();
  return Jl(() => {
    var x, p;
    var l = (
      /** @type {Effect} */
      q
    ), c = Qi();
    s = c.promise;
    try {
      Promise.resolve(e()).then(c.resolve, (m) => {
        m !== jr && c.reject(m);
      }).finally(Mr);
    } catch (m) {
      c.reject(m), Mr();
    }
    var u = (
      /** @type {Batch} */
      j
    );
    if (a) {
      if ((l.f & an) !== 0)
        var f = ma();
      if (
        // boundary can be null if the async derived is inside an $effect.root not connected to the component render tree
        (x = r.b) != null && x.is_rendered()
      )
        (p = u.async_deriveds.get(l)) == null || p.reject(Pn);
      else
        for (const m of o.values())
          m.reject(Pn);
      o.add(c), u.async_deriveds.set(l, c);
    }
    const d = (m, b = void 0) => {
      f == null || f(), o.delete(c), b !== Pn && (u.activate(), b ? (i.f |= Bt, Nn(i, b)) : ((i.f & Bt) !== 0 && (i.f ^= Bt), Nn(i, m)), u.deactivate());
    };
    c.promise.then(d, (m) => d(null, m || "unknown"));
  }), Fs(() => {
    for (const l of o)
      l.reject(Pn);
  }), new Promise((l) => {
    function c(u) {
      function f() {
        u === s ? l(i) : c(s);
      }
      u.then(f, f);
    }
    c(s);
  });
}
// @__NO_SIDE_EFFECTS__
function Ht(e) {
  const t = /* @__PURE__ */ Un(e);
  return Ba(t), t;
}
// @__NO_SIDE_EFFECTS__
function va(e) {
  const t = /* @__PURE__ */ Un(e);
  return t.equals = aa, t;
}
function Bl(e) {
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
function Os(e) {
  var t, n = q, r = e.parent;
  if (!Mt && r !== null && e.v !== de && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (r.f & (We | Se)) !== 0)
    return kl(), e.v;
  Je(r);
  try {
    e.f &= ~rn, Bl(e), t = Ha(e);
  } finally {
    Je(n);
  }
  return t;
}
function ba(e) {
  var t = Os(e);
  if (!e.equals(t) && (e.wv = ja(), (!(j != null && j.is_fork) || e.deps === null) && (j !== null ? (j.capture(e, t, !0), jn == null || jn.capture(e, t, !0)) : e.v = t, e.deps === null))) {
    le(e, he);
    return;
  }
  Mt || (ye !== null ? (Ds() || j != null && j.is_fork) && ye.set(e, t) : $s(e));
}
function zl(e) {
  var t, n;
  if (e.effects !== null)
    for (const r of e.effects)
      (r.teardown || r.ac) && ((t = r.teardown) == null || t.call(r), (n = r.ac) == null || n.abort(jr), r.fn !== null && (r.teardown = al), r.ac = null, Vn(r, 0), js(r));
}
function ga(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      t.teardown && t.fn !== null && An(t);
}
let Gr = null, un = null, j = null, jn = null, ye = null, us = null, Wn = !1, Yr = !1, hn = null, vr = null;
var oi = 0;
let jl = 1;
var vn, Rt, Gt, bn, gn, yn, _t, xn, Ie, Zn, kt, tt, ut, wn, Yt, ne, fs, Dn, ds, ya, xa, dn, Wl, Fn;
const Dr = class Dr {
  constructor() {
    D(this, ne);
    te(this, "id", jl++);
    /** True as soon as `#process` was called */
    D(this, vn, !1);
    te(this, "linked", !0);
    /** @type {Batch | null} */
    D(this, Rt, null);
    /** @type {Batch | null} */
    D(this, Gt, null);
    /** @type {Map<Effect, ReturnType<typeof deferred<any>>>} */
    te(this, "async_deriveds", /* @__PURE__ */ new Map());
    /**
     * The current values of any signals that are updated in this batch.
     * Tuple format: [value, is_derived] (note: is_derived is false for deriveds, too, if they were overridden via assignment)
     * They keys of this map are identical to `this.#previous`
     * @type {Map<Value, [any, boolean]>}
     */
    te(this, "current", /* @__PURE__ */ new Map());
    /**
     * The values of any signals (sources and deriveds) that are updated in this batch _before_ those updates took place.
     * They keys of this map are identical to `this.#current`
     * @type {Map<Value, any>}
     */
    te(this, "previous", /* @__PURE__ */ new Map());
    /**
     * When the batch is committed (and the DOM is updated), we need to remove old branches
     * and append new ones by calling the functions added inside (if/each/key/etc) blocks
     * @type {Set<(batch: Batch) => void>}
     */
    D(this, bn, /* @__PURE__ */ new Set());
    /**
     * If a fork is discarded, we need to destroy any effects that are no longer needed
     * @type {Set<(batch: Batch) => void>}
     */
    D(this, gn, /* @__PURE__ */ new Set());
    /**
     * The number of async effects that are currently in flight
     */
    D(this, yn, 0);
    /**
     * Async effects that are currently in flight, _not_ inside a pending boundary
     * @type {Map<Effect, number>}
     */
    D(this, _t, /* @__PURE__ */ new Map());
    /**
     * A deferred that resolves when the batch is committed, used with `settled()`
     * TODO replace with Promise.withResolvers once supported widely enough
     * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
     */
    D(this, xn, null);
    /**
     * The root effects that need to be flushed
     * @type {Effect[]}
     */
    D(this, Ie, []);
    /**
     * Effects created while this batch was active.
     * @type {Effect[]}
     */
    D(this, Zn, []);
    /**
     * Deferred effects (which run after async work has completed) that are DIRTY
     * @type {Set<Effect>}
     */
    D(this, kt, /* @__PURE__ */ new Set());
    /**
     * Deferred effects that are MAYBE_DIRTY
     * @type {Set<Effect>}
     */
    D(this, tt, /* @__PURE__ */ new Set());
    /**
     * A map of branches that still exist, but will be destroyed when this batch
     * is committed — we skip over these during `process`.
     * The value contains child effects that were dirty/maybe_dirty before being reset,
     * so they can be rescheduled if the branch survives.
     * @type {Map<Effect, { d: Effect[], m: Effect[] }>}
     */
    D(this, ut, /* @__PURE__ */ new Map());
    /**
     * Inverse of #skipped_branches which we need to tell prior batches to unskip them when committing
     * @type {Set<Effect>}
     */
    D(this, wn, /* @__PURE__ */ new Set());
    te(this, "is_fork", !1);
    D(this, Yt, !1);
    un === null ? Gr = un = this : (R(un, Gt, this), R(this, Rt, un)), un = this;
  }
  /**
   * Add an effect to the #skipped_branches map and reset its children
   * @param {Effect} effect
   */
  skip_effect(t) {
    g(this, ut).has(t) || g(this, ut).set(t, { d: [], m: [] }), g(this, wn).delete(t);
  }
  /**
   * Remove an effect from the #skipped_branches map and reschedule
   * any tracked dirty/maybe_dirty child effects
   * @param {Effect} effect
   * @param {(e: Effect) => void} callback
   */
  unskip_effect(t, n = (r) => this.schedule(r)) {
    var r = g(this, ut).get(t);
    if (r) {
      g(this, ut).delete(t);
      for (var s of r.d)
        le(s, ve), n(s);
      for (s of r.m)
        le(s, mt), n(s);
    }
    g(this, wn).add(t);
  }
  /**
   * Associate a change to a given source with the current
   * batch, noting its previous and current values
   * @param {Value} source
   * @param {any} value
   * @param {boolean} [is_derived]
   */
  capture(t, n, r = !1) {
    t.v !== de && !this.previous.has(t) && this.previous.set(t, t.v), (t.f & Bt) === 0 && (this.current.set(t, [n, r]), ye == null || ye.set(t, n)), this.is_fork || (t.v = n);
  }
  activate() {
    j = this;
  }
  deactivate() {
    j = null, ye = null;
  }
  flush() {
    try {
      Yr = !0, j = this, B(this, ne, Dn).call(this);
    } finally {
      oi = 0, us = null, hn = null, vr = null, Yr = !1, j = null, ye = null, en.clear();
    }
  }
  discard() {
    var t;
    for (const n of g(this, gn)) n(this);
    g(this, gn).clear();
    for (const n of this.async_deriveds.values())
      n.reject(Pn);
    B(this, ne, Fn).call(this), (t = g(this, xn)) == null || t.resolve();
  }
  /**
   * @param {Effect} effect
   */
  register_created_effect(t) {
    g(this, Zn).push(t);
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  increment(t, n) {
    if (R(this, yn, g(this, yn) + 1), t) {
      let r = g(this, _t).get(n) ?? 0;
      g(this, _t).set(n, r + 1);
    }
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  decrement(t, n) {
    if (R(this, yn, g(this, yn) - 1), t) {
      let r = g(this, _t).get(n) ?? 0;
      r === 1 ? g(this, _t).delete(n) : g(this, _t).set(n, r - 1);
    }
    g(this, Yt) || (R(this, Yt, !0), St(() => {
      R(this, Yt, !1), this.linked && this.flush();
    }));
  }
  /**
   * @param {Set<Effect>} dirty_effects
   * @param {Set<Effect>} maybe_dirty_effects
   */
  transfer_effects(t, n) {
    for (const r of t)
      g(this, kt).add(r);
    for (const r of n)
      g(this, tt).add(r);
    t.clear(), n.clear();
  }
  /** @param {(batch: Batch) => void} fn */
  oncommit(t) {
    g(this, bn).add(t);
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(t) {
    g(this, gn).add(t);
  }
  settled() {
    return (g(this, xn) ?? R(this, xn, Qi())).promise;
  }
  static ensure() {
    if (j === null) {
      const t = j = new Dr();
      !Yr && !Wn && St(() => {
        g(t, vn) || t.flush();
      });
    }
    return j;
  }
  apply() {
    {
      ye = null;
      return;
    }
  }
  /**
   *
   * @param {Effect} effect
   */
  schedule(t) {
    var s;
    if (us = t, (s = t.b) != null && s.is_pending && (t.f & (En | zr | ea)) !== 0 && (t.f & an) === 0) {
      t.b.defer_effect(t);
      return;
    }
    for (var n = t; n.parent !== null; ) {
      n = n.parent;
      var r = n.f;
      if (hn !== null && n === q && (V === null || (V.f & xe) === 0))
        return;
      if ((r & (At | ot)) !== 0) {
        if ((r & he) === 0)
          return;
        n.f ^= he;
      }
    }
    g(this, Ie).push(n);
  }
};
vn = new WeakMap(), Rt = new WeakMap(), Gt = new WeakMap(), bn = new WeakMap(), gn = new WeakMap(), yn = new WeakMap(), _t = new WeakMap(), xn = new WeakMap(), Ie = new WeakMap(), Zn = new WeakMap(), kt = new WeakMap(), tt = new WeakMap(), ut = new WeakMap(), wn = new WeakMap(), Yt = new WeakMap(), ne = new WeakSet(), fs = function() {
  if (this.is_fork) return !0;
  for (const r of g(this, _t).keys()) {
    for (var t = r, n = !1; t.parent !== null; ) {
      if (g(this, ut).has(t)) {
        n = !0;
        break;
      }
      t = t.parent;
    }
    if (!n)
      return !0;
  }
  return !1;
}, Dn = function() {
  var l, c, u, f;
  R(this, vn, !0), oi++ > 1e3 && (B(this, ne, Fn).call(this), Hl());
  for (const d of g(this, kt))
    g(this, tt).delete(d), le(d, ve), this.schedule(d);
  for (const d of g(this, tt))
    le(d, mt), this.schedule(d);
  const t = g(this, Ie);
  R(this, Ie, []), this.apply();
  var n = hn = [], r = [], s = vr = [];
  for (const d of t)
    try {
      B(this, ne, ds).call(this, d, n, r);
    } catch (x) {
      throw ka(d), B(this, ne, fs).call(this) || this.discard(), x;
    }
  if (j = null, s.length > 0) {
    var i = Dr.ensure();
    for (const d of s)
      i.schedule(d);
  }
  if (hn = null, vr = null, B(this, ne, fs).call(this)) {
    B(this, ne, dn).call(this, r), B(this, ne, dn).call(this, n);
    for (const [d, x] of g(this, ut))
      _a(d, x);
    s.length > 0 && /** @type {unknown} */
    B(l = j, ne, Dn).call(l);
    return;
  }
  const a = B(this, ne, ya).call(this);
  if (a) {
    B(this, ne, dn).call(this, r), B(this, ne, dn).call(this, n), B(c = a, ne, xa).call(c, this);
    return;
  }
  g(this, kt).clear(), g(this, tt).clear();
  for (const d of g(this, bn)) d(this);
  g(this, bn).clear(), jn = this, li(r), li(n), jn = null, (u = g(this, xn)) == null || u.resolve();
  var o = (
    /** @type {Batch | null} */
    /** @type {unknown} */
    j
  );
  if (g(this, yn) === 0 && (g(this, Ie).length === 0 || o !== null) && B(this, ne, Fn).call(this), g(this, Ie).length > 0)
    if (o !== null) {
      const d = o;
      g(d, Ie).push(...g(this, Ie).filter((x) => !g(d, Ie).includes(x)));
    } else
      o = this;
  o !== null && B(f = o, ne, Dn).call(f);
}, /**
 * Traverse the effect tree, executing effects or stashing
 * them for later execution as appropriate
 * @param {Effect} root
 * @param {Effect[]} effects
 * @param {Effect[]} render_effects
 */
ds = function(t, n, r) {
  t.f ^= he;
  for (var s = t.first; s !== null; ) {
    var i = s.f, a = (i & (ot | At)) !== 0, o = a && (i & he) !== 0, l = o || (i & Se) !== 0 || g(this, ut).has(s);
    if (!l && s.fn !== null) {
      a ? s.f ^= he : (i & En) !== 0 ? n.push(s) : ir(s) && ((i & st) !== 0 && g(this, tt).add(s), An(s));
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
}, ya = function() {
  for (var t = g(this, Rt); t !== null; ) {
    if (!t.is_fork) {
      for (const [n, [, r]] of this.current)
        if (t.current.has(n) && !r)
          return t;
    }
    t = g(t, Rt);
  }
  return null;
}, /**
 * @param {Batch} batch
 */
xa = function(t) {
  var r;
  for (const [s, i] of t.current)
    !this.previous.has(s) && t.previous.has(s) && this.previous.set(s, t.previous.get(s)), this.current.set(s, i);
  for (const [s, i] of t.async_deriveds) {
    const a = this.async_deriveds.get(s);
    a && i.promise.then(a.resolve).catch(a.reject);
  }
  t.async_deriveds.clear(), this.transfer_effects(g(t, kt), g(t, tt));
  const n = (s) => {
    var i = s.reactions;
    if (i !== null)
      for (const l of i) {
        var a = l.f;
        if ((a & xe) !== 0)
          n(
            /** @type {Derived} */
            l
          );
        else {
          var o = (
            /** @type {Effect} */
            l
          );
          a & (pn | st) && !this.async_deriveds.has(o) && (g(this, tt).delete(o), le(o, ve), this.schedule(o));
        }
      }
  };
  for (const s of this.current.keys())
    n(s);
  this.oncommit(() => t.discard()), B(r = t, ne, Fn).call(r), j = this, B(this, ne, Dn).call(this);
}, /**
 * @param {Effect[]} effects
 */
dn = function(t) {
  for (var n = 0; n < t.length; n += 1)
    fa(t[n], g(this, kt), g(this, tt));
}, Wl = function() {
  var f;
  for (let d = Gr; d !== null; d = g(d, Gt)) {
    var t = d.id < this.id, n = [];
    for (const [x, [p, m]] of this.current) {
      if (d.current.has(x)) {
        var r = (
          /** @type {[any, boolean]} */
          d.current.get(x)[0]
        );
        if (t && p !== r)
          d.current.set(x, [p, m]);
        else
          continue;
      }
      n.push(x);
    }
    if (t)
      for (const [x, p] of this.async_deriveds) {
        const m = d.async_deriveds.get(x);
        m && p.promise.then(m.resolve).catch(m.reject);
      }
    var s = [...d.current.keys()].filter(
      (x) => !/** @type {[any, boolean]} */
      d.current.get(x)[1]
    );
    if (!(!g(d, vn) || s.length === 0)) {
      var i = s.filter((x) => !this.current.has(x));
      if (i.length === 0)
        t && d.discard();
      else if (n.length > 0) {
        if (t)
          for (const x of g(this, wn))
            d.unskip_effect(x, (p) => {
              var m;
              (p.f & (st | pn)) !== 0 ? d.schedule(p) : B(m = d, ne, dn).call(m, [p]);
            });
        d.activate();
        var a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map();
        for (var l of n)
          wa(l, i, a, o);
        o = /* @__PURE__ */ new Map();
        var c = [...d.current].filter(([x, p]) => {
          const m = this.current.get(x);
          return m ? m[0] !== p[0] || m[1] !== p[1] : !0;
        }).map(([x]) => x);
        if (c.length > 0)
          for (const x of g(this, Zn))
            (x.f & (We | Se | Nr)) === 0 && Is(x, c, o) && ((x.f & (pn | st)) !== 0 ? (le(x, ve), d.schedule(x)) : g(d, kt).add(x));
        if (g(d, Ie).length > 0 && !g(d, Yt)) {
          d.apply();
          for (var u of g(d, Ie))
            B(f = d, ne, ds).call(f, u, [], []);
          R(d, Ie, []);
        }
        d.deactivate();
      }
    }
  }
}, Fn = function() {
  if (this.linked) {
    var t = g(this, Rt), n = g(this, Gt);
    t === null ? Gr = n : R(t, Gt, n), n === null ? un = t : R(n, Rt, t), this.linked = !1;
  }
};
let zt = Dr;
function O(e) {
  var t = Wn;
  Wn = !0;
  try {
    for (var n; ; ) {
      if (Al(), j === null)
        return (
          /** @type {T} */
          n
        );
      j.flush();
    }
  } finally {
    Wn = t;
  }
}
function Hl() {
  try {
    vl();
  } catch (e) {
    Ft(e, us);
  }
}
let Qe = null;
function li(e) {
  var t = e.length;
  if (t !== 0) {
    for (var n = 0; n < t; ) {
      var r = e[n++];
      if ((r.f & (We | Se)) === 0 && ir(r) && (Qe = /* @__PURE__ */ new Set(), An(r), r.deps === null && r.first === null && r.nodes === null && r.teardown === null && r.ac === null && Pa(r), (Qe == null ? void 0 : Qe.size) > 0)) {
        en.clear();
        for (const s of Qe) {
          if ((s.f & (We | Se)) !== 0) continue;
          const i = [s];
          let a = s.parent;
          for (; a !== null; )
            Qe.has(a) && (Qe.delete(a), i.push(a)), a = a.parent;
          for (let o = i.length - 1; o >= 0; o--) {
            const l = i[o];
            (l.f & (We | Se)) === 0 && An(l);
          }
        }
        Qe.clear();
      }
    }
    Qe = null;
  }
}
function wa(e, t, n, r) {
  if (!n.has(e) && (n.add(e), e.reactions !== null))
    for (const s of e.reactions) {
      const i = s.f;
      (i & xe) !== 0 ? wa(
        /** @type {Derived} */
        s,
        t,
        n,
        r
      ) : (i & (pn | st)) !== 0 && (i & ve) === 0 && Is(s, t, r) && (le(s, ve), Ls(
        /** @type {Effect} */
        s
      ));
    }
}
function Is(e, t, n) {
  const r = n.get(e);
  if (r !== void 0) return r;
  if (e.deps !== null)
    for (const s of e.deps) {
      if (Er.call(t, s))
        return !0;
      if ((s.f & xe) !== 0 && Is(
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
function Ls(e) {
  j.schedule(e);
}
function _a(e, t) {
  if (!((e.f & ot) !== 0 && (e.f & he) !== 0)) {
    (e.f & ve) !== 0 ? t.d.push(e) : (e.f & mt) !== 0 && t.m.push(e), le(e, he);
    for (var n = e.first; n !== null; )
      _a(n, t), n = n.next;
  }
}
function ka(e) {
  le(e, he);
  for (var t = e.first; t !== null; )
    ka(t), t = t.next;
}
let $r = /* @__PURE__ */ new Set();
const en = /* @__PURE__ */ new Map();
let Ea = !1;
function sn(e, t) {
  var n = {
    f: 0,
    // TODO ideally we could skip this altogether, but it causes type errors
    v: e,
    reactions: null,
    equals: ia,
    rv: 0,
    wv: 0
  };
  return n;
}
// @__NO_SIDE_EFFECTS__
function et(e, t) {
  const n = sn(e);
  return Ba(n), n;
}
// @__NO_SIDE_EFFECTS__
function Ta(e, t = !1, n = !0) {
  const r = sn(e);
  return t || (r.equals = aa), r;
}
function je(e, t, n = !1) {
  V !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!at || (V.f & Nr) !== 0) && oa() && (V.f & (xe | st | pn | Nr)) !== 0 && (pt === null || !pt.has(e)) && wl();
  let r = n ? Ct(t) : t;
  return Nn(e, r, vr);
}
function Nn(e, t, n = null) {
  if (!e.equals(t)) {
    en.set(e, Mt ? t : e.v);
    var r = zt.ensure();
    if (r.capture(e, t), (e.f & xe) !== 0) {
      const s = (
        /** @type {Derived} */
        e
      );
      (e.f & ve) !== 0 && Os(s), ye === null && $s(s);
    }
    e.wv = ja(), Ca(e, ve, n), q !== null && (q.f & he) !== 0 && (q.f & (ot | At)) === 0 && (Ue === null ? ec([e]) : Ue.push(e)), !r.is_fork && $r.size > 0 && !Ea && ql();
  }
  return t;
}
function ql() {
  Ea = !1;
  for (const e of $r) {
    (e.f & he) !== 0 && le(e, mt);
    let t;
    try {
      t = ir(e);
    } catch {
      t = !0;
    }
    t && An(e);
  }
  $r.clear();
}
function Hn(e) {
  je(e, e.v + 1);
}
function Ca(e, t, n) {
  var r = e.reactions;
  if (r !== null)
    for (var s = r.length, i = 0; i < s; i++) {
      var a = r[i], o = a.f, l = (o & ve) === 0;
      if (l && le(a, t), (o & Nr) !== 0)
        $r.add(
          /** @type {Effect} */
          a
        );
      else if ((o & xe) !== 0) {
        var c = (
          /** @type {Derived} */
          a
        );
        ye == null || ye.delete(c), (o & rn) === 0 && (o & Ke && (q === null || (q.f & Sr) === 0) && (a.f |= rn), Ca(c, mt, n));
      } else if (l) {
        var u = (
          /** @type {Effect} */
          a
        );
        (o & st) !== 0 && Qe !== null && Qe.add(u), n !== null ? n.push(u) : Ls(u);
      }
    }
}
function Ct(e) {
  if (typeof e != "object" || e === null || Qt in e)
    return e;
  const t = Zi(e);
  if (t !== sl && t !== il)
    return e;
  var n = /* @__PURE__ */ new Map(), r = As(e), s = /* @__PURE__ */ et(0), i = nn, a = (o) => {
    if (nn === i)
      return o();
    var l = V, c = nn;
    Pe(null), hi(i);
    var u = o();
    return Pe(l), hi(c), u;
  };
  return r && n.set("length", /* @__PURE__ */ et(
    /** @type {any[]} */
    e.length
  )), new Proxy(
    /** @type {any} */
    e,
    {
      defineProperty(o, l, c) {
        (!("value" in c) || c.configurable === !1 || c.enumerable === !1 || c.writable === !1) && yl();
        var u = n.get(l);
        return u === void 0 ? a(() => {
          var f = /* @__PURE__ */ et(c.value);
          return n.set(l, f), f;
        }) : je(u, c.value, !0), !0;
      },
      deleteProperty(o, l) {
        var c = n.get(l);
        if (c === void 0) {
          if (l in o) {
            const u = a(() => /* @__PURE__ */ et(de));
            n.set(l, u), Hn(s);
          }
        } else
          je(c, de), Hn(s);
        return !0;
      },
      get(o, l, c) {
        var x;
        if (l === Qt)
          return e;
        var u = n.get(l), f = l in o;
        if (u === void 0 && (!f || (x = Zt(o, l)) != null && x.writable) && (u = a(() => {
          var p = Ct(f ? o[l] : de), m = /* @__PURE__ */ et(p);
          return m;
        }), n.set(l, u)), u !== void 0) {
          var d = P(u);
          return d === de ? void 0 : d;
        }
        return Reflect.get(o, l, c);
      },
      getOwnPropertyDescriptor(o, l) {
        var c = Reflect.getOwnPropertyDescriptor(o, l);
        if (c && "value" in c) {
          var u = n.get(l);
          u && (c.value = P(u));
        } else if (c === void 0) {
          var f = n.get(l), d = f == null ? void 0 : f.v;
          if (f !== void 0 && d !== de)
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
        if (l === Qt)
          return !0;
        var c = n.get(l), u = c !== void 0 && c.v !== de || Reflect.has(o, l);
        if (c !== void 0 || q !== null && (!u || (d = Zt(o, l)) != null && d.writable)) {
          c === void 0 && (c = a(() => {
            var x = u ? Ct(o[l]) : de, p = /* @__PURE__ */ et(x);
            return p;
          }), n.set(l, c));
          var f = P(c);
          if (f === de)
            return !1;
        }
        return u;
      },
      set(o, l, c, u) {
        var v;
        var f = n.get(l), d = l in o;
        if (r && l === "length")
          for (var x = c; x < /** @type {Source<number>} */
          f.v; x += 1) {
            var p = n.get(x + "");
            p !== void 0 ? je(p, de) : x in o && (p = a(() => /* @__PURE__ */ et(de)), n.set(x + "", p));
          }
        if (f === void 0)
          (!d || (v = Zt(o, l)) != null && v.writable) && (f = a(() => /* @__PURE__ */ et(void 0)), je(f, Ct(c)), n.set(l, f));
        else {
          d = f.v !== de;
          var m = a(() => Ct(c));
          je(f, m);
        }
        var b = Reflect.getOwnPropertyDescriptor(o, l);
        if (b != null && b.set && b.set.call(u, c), !d) {
          if (r && typeof l == "string") {
            var w = (
              /** @type {Source<number>} */
              n.get("length")
            ), h = Number(l);
            Number.isInteger(h) && h >= w.v && je(w, h + 1);
          }
          Hn(s);
        }
        return !0;
      },
      ownKeys(o) {
        P(s);
        var l = Reflect.ownKeys(o).filter((f) => {
          var d = n.get(f);
          return d === void 0 || d.v !== de;
        });
        for (var [c, u] of n)
          u.v !== de && !(c in o) && l.push(c);
        return l;
      },
      setPrototypeOf() {
        xl();
      }
    }
  );
}
function ci(e) {
  try {
    if (e !== null && typeof e == "object" && Qt in e)
      return e[Qt];
  } catch {
  }
  return e;
}
function Ul(e, t) {
  return Object.is(ci(e), ci(t));
}
var ui, Na, Sa, Aa;
function hs() {
  if (ui === void 0) {
    ui = window, Na = /Firefox/.test(navigator.userAgent);
    var e = Element.prototype, t = Node.prototype, n = Text.prototype;
    Sa = Zt(t, "firstChild").get, Aa = Zt(t, "nextSibling").get, ai(e) && (e[is] = void 0, e[hr] = null, e[as] = void 0, e.__e = void 0), ai(n) && (n[Rn] = void 0);
  }
}
function ht(e = "") {
  return document.createTextNode(e);
}
// @__NO_SIDE_EFFECTS__
function Sn(e) {
  return (
    /** @type {TemplateNode | null} */
    Sa.call(e)
  );
}
// @__NO_SIDE_EFFECTS__
function Ot(e) {
  return (
    /** @type {TemplateNode | null} */
    Aa.call(e)
  );
}
function W(e, t) {
  if (!G)
    return /* @__PURE__ */ Sn(e);
  var n = /* @__PURE__ */ Sn(se);
  if (n === null)
    n = se.appendChild(ht());
  else if (t && n.nodeType !== Ms) {
    var r = ht();
    return n == null || n.before(r), He(r), r;
  }
  return t && Oa(
    /** @type {Text} */
    n
  ), He(n), n;
}
function Z(e, t = 1, n = !1) {
  let r = G ? se : e;
  for (var s; t--; )
    s = r, r = /** @type {TemplateNode} */
    /* @__PURE__ */ Ot(r);
  if (!G)
    return r;
  if (n) {
    if ((r == null ? void 0 : r.nodeType) !== Ms) {
      var i = ht();
      return r === null ? s == null || s.after(i) : r.before(i), He(i), i;
    }
    Oa(
      /** @type {Text} */
      r
    );
  }
  return He(r), r;
}
function Ma(e) {
  e.textContent = "";
}
function $a() {
  return !1;
}
function Rs(e, t, n) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    n ? document.createElement(e, { is: n }) : document.createElement(e)
  );
}
function Oa(e) {
  if (
    /** @type {string} */
    e.nodeValue.length < 65536
  )
    return;
  let t = e.nextSibling;
  for (; t !== null && t.nodeType === Ms; )
    t.remove(), e.nodeValue += /** @type {string} */
    t.nodeValue, t = e.nextSibling;
}
let fi = !1;
function Vl() {
  fi || (fi = !0, document.addEventListener(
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
            (t = n[na]) == null || t.call(n);
      });
    },
    // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
    { capture: !0 }
  ));
}
function Ps(e) {
  var t = V, n = q;
  Pe(null), Je(null);
  try {
    return e();
  } finally {
    Pe(t), Je(n);
  }
}
function Xl(e) {
  q === null && (V === null && ml(), pl()), Mt && hl();
}
function Gl(e, t) {
  var n = t.last;
  n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
}
function bt(e, t) {
  var n = q;
  n !== null && (n.f & Se) !== 0 && (e |= Se);
  var r = {
    ctx: Ae,
    deps: null,
    nodes: null,
    f: e | ve | Ke,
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
  j == null || j.register_created_effect(r);
  var s = r;
  if ((e & En) !== 0)
    hn !== null ? hn.push(r) : zt.ensure().schedule(r);
  else if (t !== null) {
    try {
      An(r);
    } catch (a) {
      throw Me(r), a;
    }
    s.deps === null && s.teardown === null && s.nodes === null && s.first === s.last && // either `null`, or a singular child
    (s.f & on) === 0 && (s = s.first, (e & st) !== 0 && (e & Tn) !== 0 && s !== null && (s.f |= Tn));
  }
  if (s !== null && (s.parent = n, n !== null && Gl(s, n), V !== null && (V.f & xe) !== 0 && (e & At) === 0)) {
    var i = (
      /** @type {Derived} */
      V
    );
    (i.effects ?? (i.effects = [])).push(s);
  }
  return r;
}
function Ds() {
  return V !== null && !at;
}
function Fs(e) {
  const t = bt(zr, null);
  return le(t, he), t.teardown = e, t;
}
function Hr(e) {
  Xl();
  var t = (
    /** @type {Effect} */
    q.f
  ), n = !V && (t & ot) !== 0 && Ae !== null && !Ae.i;
  if (n) {
    var r = (
      /** @type {ComponentContext} */
      Ae
    );
    (r.e ?? (r.e = [])).push(e);
  } else
    return Ia(e);
}
function Ia(e) {
  return bt(En | cl, e);
}
function Yl(e) {
  zt.ensure();
  const t = bt(At | on, e);
  return () => {
    Me(t);
  };
}
function Kl(e) {
  zt.ensure();
  const t = bt(At | on, e);
  return (n = {}) => new Promise((r) => {
    n.outro ? tn(t, () => {
      Me(t), r(void 0);
    }) : (Me(t), r(void 0));
  });
}
function La(e) {
  return bt(En, e);
}
function Jl(e) {
  return bt(pn | on, e);
}
function Bs(e, t = 0) {
  return bt(zr | t, e);
}
function Q(e, t = [], n = [], r = []) {
  Pl(r, t, n, (s) => {
    bt(zr, () => {
      e(...s.map(P));
    });
  });
}
function zs(e, t = 0) {
  var n = bt(st | t, e);
  return n;
}
function Ye(e) {
  return bt(ot | on, e);
}
function Ra(e) {
  var t = e.teardown;
  if (t !== null) {
    const n = Mt, r = V;
    di(!0), Pe(null);
    try {
      t.call(null);
    } finally {
      di(n), Pe(r);
    }
  }
}
function js(e, t = !1) {
  var n = e.first;
  for (e.first = e.last = null; n !== null; ) {
    const s = n.ac;
    s !== null && Ps(() => {
      s.abort(jr);
    });
    var r = n.next;
    (n.f & At) !== 0 ? n.parent = null : Me(n, t), n = r;
  }
}
function Zl(e) {
  for (var t = e.first; t !== null; ) {
    var n = t.next;
    (t.f & ot) === 0 && Me(t), t = n;
  }
}
function Me(e, t = !0) {
  var n = !1;
  (t || (e.f & ll) !== 0) && e.nodes !== null && e.nodes.end !== null && (Ql(
    e.nodes.start,
    /** @type {TemplateNode} */
    e.nodes.end
  ), n = !0), e.f |= ss, js(e, t && !n), Vn(e, 0);
  var r = e.nodes && e.nodes.t;
  if (r !== null)
    for (const i of r)
      i.stop();
  Ra(e), e.f ^= ss, e.f |= We;
  var s = e.parent;
  s !== null && s.first !== null && Pa(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.fn = e.nodes = e.ac = e.b = null;
}
function Ql(e, t) {
  for (; e !== null; ) {
    var n = e === t ? null : /* @__PURE__ */ Ot(e);
    e.remove(), e = n;
  }
}
function Pa(e) {
  var t = e.parent, n = e.prev, r = e.next;
  n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n));
}
function tn(e, t, n = !0) {
  var r = [];
  Da(e, r, !0);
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
function Da(e, t, n) {
  if ((e.f & Se) === 0) {
    e.f ^= Se;
    var r = e.nodes && e.nodes.t;
    if (r !== null)
      for (const o of r)
        (o.is_global || n) && t.push(o);
    for (var s = e.first; s !== null; ) {
      var i = s.next;
      if ((s.f & At) === 0) {
        var a = (s.f & Tn) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (s.f & ot) !== 0 && (e.f & st) !== 0;
        Da(s, t, a ? n : !1);
      }
      s = i;
    }
  }
}
function Or(e) {
  Fa(e, !0);
}
function Fa(e, t) {
  if ((e.f & Se) !== 0) {
    e.f ^= Se, (e.f & he) === 0 && (le(e, ve), zt.ensure().schedule(e));
    for (var n = e.first; n !== null; ) {
      var r = n.next, s = (n.f & Tn) !== 0 || (n.f & ot) !== 0;
      Fa(n, s ? t : !1), n = r;
    }
    var i = e.nodes && e.nodes.t;
    if (i !== null)
      for (const a of i)
        (a.is_global || t) && a.in();
  }
}
function Ws(e, t) {
  if (e.nodes)
    for (var n = e.nodes.start, r = e.nodes.end; n !== null; ) {
      var s = n === r ? null : /* @__PURE__ */ Ot(n);
      t.append(n), n = s;
    }
}
let br = !1, Mt = !1;
function di(e) {
  Mt = e;
}
let V = null, at = !1;
function Pe(e) {
  V = e;
}
let q = null;
function Je(e) {
  q = e;
}
let pt = null;
function Ba(e) {
  V !== null && (pt ?? (pt = /* @__PURE__ */ new Set())).add(e);
}
let Re = null, De = 0, Ue = null;
function ec(e) {
  Ue = e;
}
let za = 1, qt = 0, nn = qt;
function hi(e) {
  nn = e;
}
function ja() {
  return ++za;
}
function ir(e) {
  var t = e.f;
  if ((t & ve) !== 0)
    return !0;
  if (t & xe && (e.f &= ~rn), (t & mt) !== 0) {
    for (var n = (
      /** @type {Value[]} */
      e.deps
    ), r = n.length, s = 0; s < r; s++) {
      var i = n[s];
      if (ir(
        /** @type {Derived} */
        i
      ) && ba(
        /** @type {Derived} */
        i
      ), i.wv > e.wv)
        return !0;
    }
    (t & Ke) !== 0 && // During time traveling we don't want to reset the status so that
    // traversal of the graph in the other batches still happens
    ye === null && le(e, he);
  }
  return !1;
}
function Wa(e, t, n = !0) {
  var r = e.reactions;
  if (r !== null && !(pt !== null && pt.has(e)))
    for (var s = 0; s < r.length; s++) {
      var i = r[s];
      (i.f & xe) !== 0 ? Wa(
        /** @type {Derived} */
        i,
        t,
        !1
      ) : t === i && (n ? le(i, ve) : (i.f & he) !== 0 && le(i, mt), Ls(
        /** @type {Effect} */
        i
      ));
    }
}
function Ha(e) {
  var m;
  var t = Re, n = De, r = Ue, s = V, i = pt, a = Ae, o = at, l = nn, c = e.f;
  Re = /** @type {null | Value[]} */
  null, De = 0, Ue = null, V = (c & (ot | At)) === 0 ? e : null, pt = null, Cn(e.ctx), at = !1, nn = ++qt, e.ac !== null && (Ps(() => {
    e.ac.abort(jr);
  }), e.ac = null);
  try {
    e.f |= Sr;
    var u = (
      /** @type {Function} */
      e.fn
    ), f = u();
    e.f |= an;
    var d = e.deps, x = j == null ? void 0 : j.is_fork;
    if (Re !== null) {
      var p;
      if (x || Vn(e, De), d !== null && De > 0)
        for (d.length = De + Re.length, p = 0; p < Re.length; p++)
          d[De + p] = Re[p];
      else
        e.deps = d = Re;
      if (Ds() && (e.f & Ke) !== 0)
        for (p = De; p < d.length; p++)
          ((m = d[p]).reactions ?? (m.reactions = [])).push(e);
    } else !x && d !== null && De < d.length && (Vn(e, De), d.length = De);
    if (oa() && Ue !== null && !at && d !== null && (e.f & (xe | mt | ve)) === 0)
      for (p = 0; p < /** @type {Source[]} */
      Ue.length; p++)
        Wa(
          Ue[p],
          /** @type {Effect} */
          e
        );
    if (s !== null && s !== e) {
      if (qt++, s.deps !== null)
        for (let b = 0; b < n; b += 1)
          s.deps[b].rv = qt;
      if (t !== null)
        for (const b of t)
          b.rv = qt;
      Ue !== null && (r === null ? r = Ue : r.push(.../** @type {Source[]} */
      Ue));
    }
    return (e.f & Bt) !== 0 && (e.f ^= Bt), f;
  } catch (b) {
    return ca(b);
  } finally {
    e.f ^= Sr, Re = t, De = n, Ue = r, V = s, pt = i, Cn(a), at = o, nn = l;
  }
}
function tc(e, t) {
  let n = t.reactions;
  if (n !== null) {
    var r = nl.call(n, e);
    if (r !== -1) {
      var s = n.length - 1;
      s === 0 ? n = t.reactions = null : (n[r] = n[s], n.pop());
    }
  }
  if (n === null && (t.f & xe) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (Re === null || !Er.call(Re, t))) {
    var i = (
      /** @type {Derived} */
      t
    );
    (i.f & Ke) !== 0 && (i.f ^= Ke, i.f &= ~rn), i.v !== de && $s(i), zl(i), Vn(i, 0);
  }
}
function Vn(e, t) {
  var n = e.deps;
  if (n !== null)
    for (var r = t; r < n.length; r++)
      tc(e, n[r]);
}
function An(e) {
  var t = e.f;
  if ((t & We) === 0) {
    le(e, he);
    var n = q, r = br;
    q = e, br = !0;
    try {
      (t & (st | ea)) !== 0 ? Zl(e) : js(e), Ra(e);
      var s = Ha(e);
      e.teardown = typeof s == "function" ? s : null, e.wv = za;
      var i;
      Ji && Sl && (e.f & ve) !== 0 && e.deps;
    } finally {
      br = r, q = n;
    }
  }
}
function P(e) {
  var t = e.f, n = (t & xe) !== 0;
  if (V !== null && !at) {
    var r = q !== null && (q.f & We) !== 0;
    if (!r && (pt === null || !pt.has(e))) {
      var s = V.deps;
      if ((V.f & Sr) !== 0)
        e.rv < qt && (e.rv = qt, Re === null && s !== null && s[De] === e ? De++ : Re === null ? Re = [e] : Re.push(e));
      else {
        V.deps ?? (V.deps = []), Er.call(V.deps, e) || V.deps.push(e);
        var i = e.reactions;
        i === null ? e.reactions = [V] : Er.call(i, V) || i.push(V);
      }
    }
  }
  if (Mt && en.has(e))
    return en.get(e);
  if (n) {
    var a = (
      /** @type {Derived} */
      e
    );
    if (Mt) {
      var o = a.v;
      return ((a.f & he) === 0 && a.reactions !== null || Ua(a)) && (o = Os(a)), en.set(a, o), o;
    }
    var l = (a.f & Ke) === 0 && !at && V !== null && (br || (V.f & Ke) !== 0), c = (a.f & an) === 0;
    ir(a) && (l && (a.f |= Ke), ba(a)), l && !c && (ga(a), qa(a));
  }
  if (ye != null && ye.has(e))
    return ye.get(e);
  if ((e.f & Bt) !== 0)
    throw e.v;
  return e.v;
}
function qa(e) {
  if (e.f |= Ke, e.deps !== null)
    for (const t of e.deps)
      (t.reactions ?? (t.reactions = [])).push(e), (t.f & xe) !== 0 && (t.f & Ke) === 0 && (ga(
        /** @type {Derived} */
        t
      ), qa(
        /** @type {Derived} */
        t
      ));
}
function Ua(e) {
  if (e.v === de) return !0;
  if (e.deps === null) return !1;
  for (const t of e.deps)
    if (en.has(t) || (t.f & xe) !== 0 && Ua(
      /** @type {Derived} */
      t
    ))
      return !0;
  return !1;
}
function Hs(e) {
  var t = at;
  try {
    return at = !0, e();
  } finally {
    at = t;
  }
}
const Ut = Symbol("events"), Va = /* @__PURE__ */ new Set(), ps = /* @__PURE__ */ new Set();
function nc(e, t, n, r = {}) {
  function s(i) {
    if (r.capture || ms.call(t, i), !i.cancelBubble)
      return Ps(() => n == null ? void 0 : n.call(this, i));
  }
  return e.startsWith("pointer") || e.startsWith("touch") || e === "wheel" ? St(() => {
    t.addEventListener(e, s, r);
  }) : t.addEventListener(e, s, r), s;
}
function qr(e, t, n, r, s) {
  var i = { capture: r, passive: s }, a = nc(e, t, n, i);
  (t === document.body || // @ts-ignore
  t === window || // @ts-ignore
  t === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
  t instanceof HTMLMediaElement) && Fs(() => {
    t.removeEventListener(e, a, i);
  });
}
function K(e, t, n) {
  (t[Ut] ?? (t[Ut] = {}))[e] = n;
}
function qe(e) {
  for (var t = 0; t < e.length; t++)
    Va.add(e[t]);
  for (var n of ps)
    n(e);
}
let pi = null;
function ms(e) {
  var m, b;
  var t = this, n = (
    /** @type {Node} */
    t.ownerDocument
  ), r = e.type, s = ((m = e.composedPath) == null ? void 0 : m.call(e)) || [], i = (
    /** @type {null | Element} */
    s[0] || e.target
  );
  pi = e;
  var a = 0, o = pi === e && e[Ut];
  if (o) {
    var l = s.indexOf(o);
    if (l !== -1 && (t === document || t === /** @type {any} */
    window)) {
      e[Ut] = t;
      return;
    }
    var c = s.indexOf(t);
    if (c === -1)
      return;
    l <= c && (a = l);
  }
  if (i = /** @type {Element} */
  s[a] || e.target, i !== t) {
    Cr(e, "currentTarget", {
      configurable: !0,
      get() {
        return i || n;
      }
    });
    var u = V, f = q;
    Pe(null), Je(null);
    try {
      for (var d, x = []; i !== null && i !== t; ) {
        try {
          var p = (b = i[Ut]) == null ? void 0 : b[r];
          p != null && (!/** @type {any} */
          i.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
          // -> the target could not have been disabled because it emits the event in the first place
          e.target === i) && p.call(i, e);
        } catch (w) {
          d ? x.push(w) : d = w;
        }
        if (e.cancelBubble) break;
        a++, i = a < s.length ? (
          /** @type {Element} */
          s[a]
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
      e[Ut] = t, delete e.currentTarget, Pe(u), Je(f);
    }
  }
}
var Gi;
const Kr = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  ((Gi = globalThis == null ? void 0 : globalThis.window) == null ? void 0 : Gi.trustedTypes) && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (e) => e
  })
);
function rc(e) {
  return (
    /** @type {string} */
    (Kr == null ? void 0 : Kr.createHTML(e)) ?? e
  );
}
function sc(e) {
  var t = Rs("template");
  return t.innerHTML = rc(e.replaceAll("<!>", "<!---->")), t.content;
}
function gr(e, t) {
  var n = (
    /** @type {Effect} */
    q
  );
  n.nodes === null && (n.nodes = { start: e, end: t, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function re(e, t) {
  var n = (t & Qo) !== 0, r = (t & el) !== 0, s, i = !e.startsWith("<!>");
  return () => {
    if (G)
      return gr(se, null), se;
    s === void 0 && (s = sc(i ? e : "<!>" + e), n || (s = /** @type {TemplateNode} */
    /* @__PURE__ */ Sn(s)));
    var a = (
      /** @type {TemplateNode} */
      r || Na ? document.importNode(s, !0) : s.cloneNode(!0)
    );
    if (n) {
      var o = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ Sn(a)
      ), l = (
        /** @type {TemplateNode} */
        a.lastChild
      );
      gr(o, l);
    } else
      gr(a, a);
    return a;
  };
}
function ee(e, t) {
  if (G) {
    var n = (
      /** @type {Effect & { nodes: EffectNodes }} */
      q
    );
    ((n.f & an) === 0 || n.nodes.end === null) && (n.nodes.end = se), sr();
    return;
  }
  e !== null && e.before(
    /** @type {Node} */
    t
  );
}
const ic = ["touchstart", "touchmove"];
function ac(e) {
  return ic.includes(e);
}
function fe(e, t) {
  var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
  n !== /** @type {any} */
  (e[Rn] ?? (e[Rn] = e.nodeValue)) && (e[Rn] = n, e.nodeValue = `${n}`);
}
function qs(e, t) {
  return Xa(e, t);
}
function oc(e, t) {
  hs(), t.intro = t.intro ?? !1;
  const n = t.target, r = G, s = se;
  try {
    for (var i = /* @__PURE__ */ Sn(n); i && (i.nodeType !== rr || /** @type {Comment} */
    i.data !== Ki); )
      i = /* @__PURE__ */ Ot(i);
    if (!i)
      throw kn;
    it(!0), He(
      /** @type {Comment} */
      i
    );
    const a = Xa(e, { ...t, anchor: i });
    return it(!1), /**  @type {Exports} */
    a;
  } catch (a) {
    if (a instanceof Error && a.message.split(`
`).some((o) => o.startsWith("https://svelte.dev/e/")))
      throw a;
    return a !== kn && console.warn("Failed to hydrate: ", a), t.recover === !1 && bl(), hs(), Ma(n), it(!1), qs(e, t);
  } finally {
    it(r), He(s);
  }
}
const fr = /* @__PURE__ */ new Map();
function Xa(e, { target: t, anchor: n, props: r = {}, events: s, context: i, intro: a = !0, transformError: o }) {
  hs();
  var l = void 0, c = Kl(() => {
    var u = n ?? t.appendChild(ht());
    Ll(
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
          Ae
        );
        if (i && (p.c = i), s && (r.$$events = s), G && gr(
          /** @type {TemplateNode} */
          x,
          null
        ), l = e(x, r) || {}, G && (q.nodes.end = se, se === null || se.nodeType !== rr || /** @type {Comment} */
        se.data !== Ss))
          throw Wr(), kn;
        ge();
      },
      o
    );
    var f = /* @__PURE__ */ new Set(), d = (x) => {
      for (var p = 0; p < x.length; p++) {
        var m = x[p];
        if (!f.has(m)) {
          f.add(m);
          var b = ac(m);
          for (const v of [t, document]) {
            var w = fr.get(v);
            w === void 0 && (w = /* @__PURE__ */ new Map(), fr.set(v, w));
            var h = w.get(m);
            h === void 0 ? (v.addEventListener(m, ms, { passive: b }), w.set(m, 1)) : w.set(m, h + 1);
          }
        }
      }
    };
    return d(Br(Va)), ps.add(d), () => {
      var b;
      for (var x of f)
        for (const w of [t, document]) {
          var p = (
            /** @type {Map<string, number>} */
            fr.get(w)
          ), m = (
            /** @type {number} */
            p.get(x)
          );
          --m == 0 ? (w.removeEventListener(x, ms), p.delete(x), p.size === 0 && fr.delete(w)) : p.set(x, m);
        }
      ps.delete(d), u !== n && ((b = u.parentNode) == null || b.removeChild(u));
    };
  });
  return vs.set(l, c), l;
}
let vs = /* @__PURE__ */ new WeakMap();
function Ga(e, t) {
  const n = vs.get(e);
  return n ? (vs.delete(e), n(t)) : Promise.resolve();
}
var nt, ft, ze, Kt, Qn, er, Fr;
class lc {
  /**
   * @param {TemplateNode} anchor
   * @param {boolean} transition
   */
  constructor(t, n = !0) {
    /** @type {TemplateNode} */
    te(this, "anchor");
    /** @type {Map<Batch, Key>} */
    D(this, nt, /* @__PURE__ */ new Map());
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
    D(this, ft, /* @__PURE__ */ new Map());
    /**
     * Similar to #onscreen with respect to the keys, but contains branches that are not yet
     * in the DOM, because their insertion is deferred.
     * @type {Map<Key, Branch>}
     */
    D(this, ze, /* @__PURE__ */ new Map());
    /**
     * Keys of effects that are currently outroing
     * @type {Set<Key>}
     */
    D(this, Kt, /* @__PURE__ */ new Set());
    /**
     * Whether to pause (i.e. outro) on change, or destroy immediately.
     * This is necessary for `<svelte:element>`
     */
    D(this, Qn, !0);
    /**
     * @param {Batch} batch
     */
    D(this, er, (t) => {
      if (g(this, nt).has(t)) {
        var n = (
          /** @type {Key} */
          g(this, nt).get(t)
        ), r = g(this, ft).get(n);
        if (r)
          Or(r), g(this, Kt).delete(n);
        else {
          var s = g(this, ze).get(n);
          s && (Or(s.effect), g(this, ft).set(n, s.effect), g(this, ze).delete(n), s.fragment.lastChild.remove(), this.anchor.before(s.fragment), r = s.effect);
        }
        for (const [i, a] of g(this, nt)) {
          if (g(this, nt).delete(i), i === t)
            break;
          const o = g(this, ze).get(a);
          o && (Me(o.effect), g(this, ze).delete(a));
        }
        for (const [i, a] of g(this, ft)) {
          if (i === n || g(this, Kt).has(i)) continue;
          const o = () => {
            if (Array.from(g(this, nt).values()).includes(i)) {
              var c = document.createDocumentFragment();
              Ws(a, c), c.append(ht()), g(this, ze).set(i, { effect: a, fragment: c });
            } else
              Me(a);
            g(this, Kt).delete(i), g(this, ft).delete(i);
          };
          g(this, Qn) || !r ? (g(this, Kt).add(i), tn(a, o, !1)) : o();
        }
      }
    });
    /**
     * @param {Batch} batch
     */
    D(this, Fr, (t) => {
      g(this, nt).delete(t);
      const n = Array.from(g(this, nt).values());
      for (const [r, s] of g(this, ze))
        n.includes(r) || (Me(s.effect), g(this, ze).delete(r));
    });
    this.anchor = t, R(this, Qn, n);
  }
  /**
   *
   * @param {any} key
   * @param {null | ((target: TemplateNode) => void)} fn
   */
  ensure(t, n) {
    var r = (
      /** @type {Batch} */
      j
    ), s = $a();
    if (n && !g(this, ft).has(t) && !g(this, ze).has(t))
      if (s) {
        var i = document.createDocumentFragment(), a = ht();
        i.append(a), g(this, ze).set(t, {
          effect: Ye(() => n(a)),
          fragment: i
        });
      } else
        g(this, ft).set(
          t,
          Ye(() => n(this.anchor))
        );
    if (g(this, nt).set(r, t), s) {
      for (const [o, l] of g(this, ft))
        o === t ? r.unskip_effect(l) : r.skip_effect(l);
      for (const [o, l] of g(this, ze))
        o === t ? r.unskip_effect(l.effect) : r.skip_effect(l.effect);
      r.oncommit(g(this, er)), r.ondiscard(g(this, Fr));
    } else
      G && (this.anchor = se), g(this, er).call(this, r);
  }
}
nt = new WeakMap(), ft = new WeakMap(), ze = new WeakMap(), Kt = new WeakMap(), Qn = new WeakMap(), er = new WeakMap(), Fr = new WeakMap();
function gt(e, t, n = !1) {
  var r;
  G && (r = se, sr());
  var s = new lc(e), i = n ? Tn : 0;
  function a(o, l) {
    if (G) {
      var c = sa(
        /** @type {TemplateNode} */
        r
      );
      if (o !== parseInt(c.substring(1))) {
        var u = Ar();
        He(u), s.anchor = u, it(!1), s.ensure(o, l), it(!0);
        return;
      }
    }
    s.ensure(o, l);
  }
  zs(() => {
    var o = !1;
    t((l, c = 0) => {
      o = !0, a(c, l);
    }), o || a(-1, null);
  }, i);
}
function Ya(e, t) {
  return t;
}
function cc(e, t, n) {
  for (var r = [], s = t.length, i, a = t.length, o = 0; o < s; o++) {
    let f = t[o];
    tn(
      f,
      () => {
        if (i) {
          if (i.pending.delete(f), i.done.add(f), i.pending.size === 0) {
            var d = (
              /** @type {Set<EachOutroGroup>} */
              e.outrogroups
            );
            bs(e, Br(i.done)), d.delete(i), d.size === 0 && (e.outrogroups = null);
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
      Ma(u), u.append(c), e.items.clear();
    }
    bs(e, t, !l);
  } else
    i = {
      pending: new Set(t),
      done: /* @__PURE__ */ new Set()
    }, (e.outrogroups ?? (e.outrogroups = /* @__PURE__ */ new Set())).add(i);
}
function bs(e, t, n = !0) {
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
      i.f |= dt;
      const a = document.createDocumentFragment();
      Ws(i, a);
    } else
      Me(t[s], n);
  }
}
var mi;
function Ka(e, t, n, r, s, i = null) {
  var a = e, o = /* @__PURE__ */ new Map(), l = (t & Yi) !== 0;
  if (l) {
    var c = (
      /** @type {Element} */
      e
    );
    a = G ? He(/* @__PURE__ */ Sn(c)) : c.appendChild(ht());
  }
  G && sr();
  var u = null, f = /* @__PURE__ */ va(() => {
    var v = n();
    return (
      /** @type {V[]} */
      As(v) ? v : v == null ? [] : Br(v)
    );
  }), d, x = /* @__PURE__ */ new Map(), p = !0;
  function m(v) {
    (h.effect.f & We) === 0 && (h.pending.delete(v), h.fallback = u, uc(h, d, a, t, r), u !== null && (d.length === 0 ? (u.f & dt) === 0 ? Or(u) : (u.f ^= dt, Bn(u, null, a)) : tn(u, () => {
      u = null;
    })));
  }
  function b(v) {
    h.pending.delete(v);
  }
  var w = zs(() => {
    d = /** @type {V[]} */
    P(f);
    var v = d.length;
    let y = !1;
    if (G) {
      var _ = sa(a) === Ns;
      _ !== (v === 0) && (a = Ar(), He(a), it(!1), y = !0);
    }
    for (var k = /* @__PURE__ */ new Set(), C = (
      /** @type {Batch} */
      j
    ), E = $a(), M = 0; M < v; M += 1) {
      G && se.nodeType === rr && /** @type {Comment} */
      se.data === Ss && (a = /** @type {Comment} */
      se, y = !0, it(!1));
      var T = d[M], S = r(T, M), A = p ? null : o.get(S);
      A ? (A.v && Nn(A.v, T), A.i && Nn(A.i, M), E && C.unskip_effect(A.e)) : (A = fc(
        o,
        p ? a : mi ?? (mi = ht()),
        T,
        S,
        M,
        s,
        t,
        n
      ), p || (A.e.f |= dt), o.set(S, A)), k.add(S);
    }
    if (v === 0 && i && !u && (p ? u = Ye(() => i(a)) : (u = Ye(() => i(mi ?? (mi = ht()))), u.f |= dt)), v > k.size && dl(), G && v > 0 && He(Ar()), !p)
      if (x.set(C, k), E) {
        for (const [$, Y] of o)
          k.has($) || C.skip_effect(Y.e);
        C.oncommit(m), C.ondiscard(b);
      } else
        m(C);
    y && it(!0), P(f);
  }), h = { effect: w, items: o, pending: x, outrogroups: null, fallback: u };
  p = !1, G && (a = se);
}
function Mn(e) {
  for (; e !== null && (e.f & ot) === 0; )
    e = e.next;
  return e;
}
function uc(e, t, n, r, s) {
  var T, S, A, $, Y, F, N, U, ce;
  var i = (r & Xo) !== 0, a = t.length, o = e.items, l = Mn(e.effect.first), c, u = null, f, d = [], x = [], p, m, b, w;
  if (i)
    for (w = 0; w < a; w += 1)
      p = t[w], m = s(p, w), b = /** @type {EachItem} */
      o.get(m).e, (b.f & dt) === 0 && ((S = (T = b.nodes) == null ? void 0 : T.a) == null || S.measure(), (f ?? (f = /* @__PURE__ */ new Set())).add(b));
  for (w = 0; w < a; w += 1) {
    if (p = t[w], m = s(p, w), b = /** @type {EachItem} */
    o.get(m).e, e.outrogroups !== null)
      for (const L of e.outrogroups)
        L.pending.delete(b), L.done.delete(b);
    if ((b.f & Se) !== 0 && (Or(b), i && (($ = (A = b.nodes) == null ? void 0 : A.a) == null || $.unfix(), (f ?? (f = /* @__PURE__ */ new Set())).delete(b))), (b.f & dt) !== 0)
      if (b.f ^= dt, b === l)
        Bn(b, null, n);
      else {
        var h = u ? u.next : l;
        b === e.effect.last && (e.effect.last = b.prev), b.prev && (b.prev.next = b.next), b.next && (b.next.prev = b.prev), It(e, u, b), It(e, b, h), Bn(b, h, n), u = b, d = [], x = [], l = Mn(u.next);
        continue;
      }
    if (b !== l) {
      if (c !== void 0 && c.has(b)) {
        if (d.length < x.length) {
          var v = x[0], y;
          u = v.prev;
          var _ = d[0], k = d[d.length - 1];
          for (y = 0; y < d.length; y += 1)
            Bn(d[y], v, n);
          for (y = 0; y < x.length; y += 1)
            c.delete(x[y]);
          It(e, _.prev, k.next), It(e, u, _), It(e, k, v), l = v, u = k, w -= 1, d = [], x = [];
        } else
          c.delete(b), Bn(b, l, n), It(e, b.prev, b.next), It(e, b, u === null ? e.effect.first : u.next), It(e, u, b), u = b;
        continue;
      }
      for (d = [], x = []; l !== null && l !== b; )
        (c ?? (c = /* @__PURE__ */ new Set())).add(l), x.push(l), l = Mn(l.next);
      if (l === null)
        continue;
    }
    (b.f & dt) === 0 && d.push(b), u = b, l = Mn(b.next);
  }
  if (e.outrogroups !== null) {
    for (const L of e.outrogroups)
      L.pending.size === 0 && (bs(e, Br(L.done)), (Y = e.outrogroups) == null || Y.delete(L));
    e.outrogroups.size === 0 && (e.outrogroups = null);
  }
  if (l !== null || c !== void 0) {
    var C = [];
    if (c !== void 0)
      for (b of c)
        (b.f & Se) === 0 && C.push(b);
    for (; l !== null; )
      (l.f & Se) === 0 && l !== e.fallback && C.push(l), l = Mn(l.next);
    var E = C.length;
    if (E > 0) {
      var M = (r & Yi) !== 0 && a === 0 ? n : null;
      if (i) {
        for (w = 0; w < E; w += 1)
          (N = (F = C[w].nodes) == null ? void 0 : F.a) == null || N.measure();
        for (w = 0; w < E; w += 1)
          (ce = (U = C[w].nodes) == null ? void 0 : U.a) == null || ce.fix();
      }
      cc(e, C, M);
    }
  }
  i && St(() => {
    var L, H;
    if (f !== void 0)
      for (b of f)
        (H = (L = b.nodes) == null ? void 0 : L.a) == null || H.apply();
  });
}
function fc(e, t, n, r, s, i, a, o) {
  var l = (a & Uo) !== 0 ? (a & Go) === 0 ? /* @__PURE__ */ Ta(n, !1, !1) : sn(n) : null, c = (a & Vo) !== 0 ? sn(s) : null;
  return {
    v: l,
    i: c,
    e: Ye(() => (i(t, l ?? n, c ?? s, o), () => {
      e.delete(r);
    }))
  };
}
function Bn(e, t, n) {
  if (e.nodes)
    for (var r = e.nodes.start, s = e.nodes.end, i = t && (t.f & dt) === 0 ? (
      /** @type {EffectNodes} */
      t.nodes.start
    ) : n; r !== null; ) {
      var a = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ Ot(r)
      );
      if (i.before(r), r === s)
        return;
      r = a;
    }
}
function It(e, t, n) {
  t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
function Ja(e, t, n, r, s) {
  var o;
  G && sr();
  var i = (o = t.$$slots) == null ? void 0 : o[n], a = !1;
  i === !0 && (i = t.children, a = !0), i === void 0 || i(e, a ? () => r : r);
}
function we(e, t) {
  La(() => {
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
      const s = Rs("style");
      s.id = t.hash, s.textContent = t.code, r.appendChild(s);
    }
  });
}
const vi = [...` 	
\r\f \v\uFEFF`];
function dc(e, t, n) {
  var r = e == null ? "" : "" + e;
  if (n) {
    for (var s of Object.keys(n))
      if (n[s])
        r = r ? r + " " + s : s;
      else if (r.length)
        for (var i = s.length, a = 0; (a = r.indexOf(s, a)) >= 0; ) {
          var o = a + i;
          (a === 0 || vi.includes(r[a - 1])) && (o === r.length || vi.includes(r[o])) ? r = (a === 0 ? "" : r.substring(0, a)) + r.substring(o + 1) : a = o;
        }
  }
  return r === "" ? null : r;
}
function hc(e, t) {
  return e == null ? null : String(e);
}
function Us(e, t, n, r, s, i) {
  var a = (
    /** @type {any} */
    e[is]
  );
  if (G || a !== n || a === void 0) {
    var o = dc(n, r, i);
    (!G || o !== e.getAttribute("class")) && (o == null ? e.removeAttribute("class") : e.className = o), e[is] = n;
  } else if (i && s !== i)
    for (var l in i) {
      var c = !!i[l];
      (s == null || c !== !!s[l]) && e.classList.toggle(l, c);
    }
  return i;
}
function Za(e, t, n, r) {
  var s = (
    /** @type {any} */
    e[as]
  );
  if (G || s !== t) {
    var i = hc(t);
    (!G || i !== e.getAttribute("style")) && (i == null ? e.removeAttribute("style") : e.style.cssText = i), e[as] = t;
  }
  return r;
}
function Qa(e, t, n = !1) {
  if (e.multiple) {
    if (t == null)
      return;
    if (!As(t))
      return El();
    for (var r of e.options)
      r.selected = t.includes(bi(r));
    return;
  }
  for (r of e.options) {
    var s = bi(r);
    if (Ul(s, t)) {
      r.selected = !0;
      return;
    }
  }
  (!n || t !== void 0) && (e.selectedIndex = -1);
}
function pc(e) {
  var t = new MutationObserver(() => {
    Qa(e, e.__value);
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
  }), Fs(() => {
    t.disconnect();
  });
}
function bi(e) {
  return "__value" in e ? e.__value : e.value;
}
const mc = Symbol("is custom element"), vc = Symbol("is html"), bc = ra ? "link" : "LINK", gc = ra ? "progress" : "PROGRESS";
function vt(e) {
  if (G) {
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
    e[na] = n, St(n), Vl();
  }
}
function $t(e, t) {
  var n = Vs(e);
  n.value === (n.value = // treat null and undefined the same for the initial value
  t ?? void 0) || // @ts-expect-error
  // `progress` elements always need their value set when it's `0`
  e.value === t && (t !== 0 || e.nodeName !== gc) || (e.value = t ?? "");
}
function eo(e, t) {
  var n = Vs(e);
  n.checked !== (n.checked = // treat null and undefined the same for the initial value
  t ?? void 0) && (e.checked = t);
}
function yc(e, t) {
  t ? e.hasAttribute("selected") || e.setAttribute("selected", "") : e.removeAttribute("selected");
}
function oe(e, t, n, r) {
  var s = Vs(e);
  G && (s[t] = e.getAttribute(t), t === "src" || t === "srcset" || t === "href" && e.nodeName === bc) || s[t] !== (s[t] = n) && (t === "loading" && (e[ul] = n), n == null ? e.removeAttribute(t) : typeof n != "string" && to(e).includes(t) ? e[t] = n : e.setAttribute(t, n));
}
function ue(e, t, n) {
  var r = V, s = q;
  let i = G;
  G && it(!1), Pe(null), Je(null);
  try {
    // `style` should use `set_attribute` rather than the setter
    t !== "style" && // Don't compute setters for custom elements while they aren't registered yet,
    // because during their upgrade/instantiation they might add more setters.
    // Instead, fall back to a simple "an object, then set as property" heuristic.
    (gs.has(e.getAttribute("is") || e.nodeName) || // customElements may not be available in browser extension contexts
    !customElements || customElements.get(e.getAttribute("is") || e.nodeName.toLowerCase()) ? to(e).includes(t) : n && typeof n == "object") ? e[t] = n : oe(e, t, n == null ? n : String(n));
  } finally {
    Pe(r), Je(s), i && it(!0);
  }
}
function Vs(e) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    e[hr] ?? (e[hr] = {
      [mc]: e.nodeName.includes("-"),
      [vc]: e.namespaceURI === tl
    })
  );
}
var gs = /* @__PURE__ */ new Map();
function to(e) {
  var t = e.getAttribute("is") || e.nodeName, n = gs.get(t);
  if (n) return n;
  gs.set(t, n = []);
  for (var r, s = e, i = Element.prototype; i !== s; ) {
    r = rl(s);
    for (var a in r)
      r[a].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      a !== "innerHTML" && a !== "textContent" && a !== "innerText" && n.push(a);
    s = Zi(s);
  }
  return n;
}
function Jr(e, t) {
  return e === t || (e == null ? void 0 : e[Qt]) === t;
}
function Xs(e = {}, t, n, r) {
  var s = (
    /** @type {ComponentContext} */
    Ae.r
  ), i = (
    /** @type {Effect} */
    q
  );
  return La(() => {
    var a, o;
    return Bs(() => {
      a = o, o = [], Hs(() => {
        Jr(n(...o), e) || (t(e, ...o), a && Jr(n(...a), e) && t(null, ...a));
      });
    }), () => {
      let l = i;
      for (; l !== s && l.parent !== null && l.parent.f & ss; )
        l = l.parent;
      const c = () => {
        o && Jr(n(...o), e) && t(null, ...o);
      }, u = l.teardown;
      l.teardown = () => {
        c(), u == null || u();
      };
    };
  }), e;
}
function I(e, t, n, r) {
  var y;
  var s = !0, i = (n & Jo) !== 0, a = (n & Zo) !== 0, o = (
    /** @type {V} */
    r
  ), l = !0, c = (
    /** @type {Derived<V> | undefined} */
    void 0
  ), u = () => a && s ? (c ?? (c = /* @__PURE__ */ Un(
    /** @type {() => V} */
    r
  )), P(c)) : (l && (l = !1, o = a ? Hs(
    /** @type {() => V} */
    r
  ) : (
    /** @type {V} */
    r
  )), o);
  let f;
  if (i) {
    var d = Qt in e || ta in e;
    f = ((y = Zt(e, t)) == null ? void 0 : y.set) ?? (d && t in e ? (_) => e[t] = _ : void 0);
  }
  var x, p = !1;
  i ? [x, p] = $l(() => (
    /** @type {V} */
    e[t]
  )) : x = /** @type {V} */
  e[t], x === void 0 && r !== void 0 && (x = u(), f && (gl(), f(x)));
  var m;
  if (m = () => {
    var _ = (
      /** @type {V} */
      e[t]
    );
    return _ === void 0 ? u() : (l = !0, _);
  }, (n & Ko) === 0)
    return m;
  if (f) {
    var b = e.$$legacy;
    return (
      /** @type {() => V} */
      (function(_, k) {
        return arguments.length > 0 ? ((!k || b || p) && f(k ? m() : _), _) : m();
      })
    );
  }
  var w = !1, h = ((n & Yo) !== 0 ? Un : va)(() => (w = !1, m()));
  i && P(h);
  var v = (
    /** @type {Effect} */
    q
  );
  return (
    /** @type {() => V} */
    (function(_, k) {
      if (arguments.length > 0) {
        const C = k ? P(h) : i ? Ct(_) : _;
        return je(h, C), w = !0, o !== void 0 && (o = C), _;
      }
      return Mt && w || (v.f & We) !== 0 ? h.v : P(h);
    })
  );
}
function xc(e) {
  return new wc(e);
}
var Et, Ge;
class wc {
  /**
   * @param {ComponentConstructorOptions & {
   *  component: any;
   * }} options
   */
  constructor(t) {
    /** @type {any} */
    D(this, Et);
    /** @type {Record<string, any>} */
    D(this, Ge);
    var i;
    var n = /* @__PURE__ */ new Map(), r = (a, o) => {
      var l = /* @__PURE__ */ Ta(o, !1, !1);
      return n.set(a, l), l;
    };
    const s = new Proxy(
      { ...t.props || {}, $$events: {} },
      {
        get(a, o) {
          return P(n.get(o) ?? r(o, Reflect.get(a, o)));
        },
        has(a, o) {
          return o === ta ? !0 : (P(n.get(o) ?? r(o, Reflect.get(a, o))), Reflect.has(a, o));
        },
        set(a, o, l) {
          return je(n.get(o) ?? r(o, l), l), Reflect.set(a, o, l);
        }
      }
    );
    R(this, Ge, (t.hydrate ? oc : qs)(t.component, {
      target: t.target,
      anchor: t.anchor,
      props: s,
      context: t.context,
      intro: t.intro ?? !1,
      recover: t.recover,
      transformError: t.transformError
    })), (!((i = t == null ? void 0 : t.props) != null && i.$$host) || t.sync === !1) && O(), R(this, Et, s.$$events);
    for (const a of Object.keys(g(this, Ge)))
      a === "$set" || a === "$destroy" || a === "$on" || Cr(this, a, {
        get() {
          return g(this, Ge)[a];
        },
        /** @param {any} value */
        set(o) {
          g(this, Ge)[a] = o;
        },
        enumerable: !0
      });
    g(this, Ge).$set = /** @param {Record<string, any>} next */
    (a) => {
      Object.assign(s, a);
    }, g(this, Ge).$destroy = () => {
      Ga(g(this, Ge));
    };
  }
  /** @param {Record<string, any>} props */
  $set(t) {
    g(this, Ge).$set(t);
  }
  /**
   * @param {string} event
   * @param {(...args: any[]) => any} callback
   * @returns {any}
   */
  $on(t, n) {
    g(this, Et)[t] = g(this, Et)[t] || [];
    const r = (...s) => n.call(this, ...s);
    return g(this, Et)[t].push(r), () => {
      g(this, Et)[t] = g(this, Et)[t].filter(
        /** @param {any} fn */
        (s) => s !== r
      );
    };
  }
  $destroy() {
    g(this, Ge).$destroy();
  }
}
Et = new WeakMap(), Ge = new WeakMap();
let no;
typeof HTMLElement == "function" && (no = class extends HTMLElement {
  /**
   * @param {*} $$componentCtor
   * @param {*} $$slots
   * @param {ShadowRootInit | undefined} shadow_root_init
   */
  constructor(t, n, r) {
    super();
    /** The Svelte component constructor */
    te(this, "$$ctor");
    /** Slots */
    te(this, "$$s");
    /** @type {any} The Svelte component instance */
    te(this, "$$c");
    /** Whether or not the custom element is connected */
    te(this, "$$cn", !1);
    /** @type {Record<string, any>} Component props data */
    te(this, "$$d", {});
    /** `true` if currently in the process of reflecting component props back to attributes */
    te(this, "$$r", !1);
    /** @type {Record<string, CustomElementPropDefinition>} Props definition (name, reflected, type etc) */
    te(this, "$$p_d", {});
    /** @type {Record<string, EventListenerOrEventListenerObject[]>} Event listeners */
    te(this, "$$l", {});
    /** @type {Map<EventListenerOrEventListenerObject, Function>} Event listener unsubscribe functions */
    te(this, "$$l_u", /* @__PURE__ */ new Map());
    /** @type {any} The managed render effect for reflecting attributes */
    te(this, "$$me");
    /** @type {ShadowRoot | null} The ShadowRoot of the custom element */
    te(this, "$$shadowRoot", null);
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
          const a = Rs("slot");
          s !== "default" && (a.name = s), ee(i, a);
        };
      };
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const n = {}, r = _c(this);
      for (const s of this.$$s)
        s in r && (s === "default" && !this.$$d.children ? (this.$$d.children = t(s), n.default = !0) : n[s] = t(s));
      for (const s of this.attributes) {
        const i = this.$$g_p(s.name);
        i in this.$$d || (this.$$d[i] = yr(i, s.value, this.$$p_d, "toProp"));
      }
      for (const s in this.$$p_d)
        !(s in this.$$d) && this[s] !== void 0 && (this.$$d[s] = this[s], delete this[s]);
      this.$$c = xc({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: n,
          $$host: this
        }
      }), this.$$me = Yl(() => {
        Bs(() => {
          var s;
          this.$$r = !0;
          for (const i of Tr(this.$$c)) {
            if (!((s = this.$$p_d[i]) != null && s.reflect)) continue;
            this.$$d[i] = this.$$c[i];
            const a = yr(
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
    this.$$r || (t = this.$$g_p(t), this.$$d[t] = yr(t, r, this.$$p_d, "toProp"), (s = this.$$c) == null || s.$set({ [t]: this.$$d[t] }));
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
    return Tr(this.$$p_d).find(
      (n) => this.$$p_d[n].attribute === t || !this.$$p_d[n].attribute && n.toLowerCase() === t
    ) || t;
  }
});
function yr(e, t, n, r) {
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
function _c(e) {
  const t = {};
  return e.childNodes.forEach((n) => {
    t[
      /** @type {Element} node */
      n.slot || "default"
    ] = !0;
  }), t;
}
function _e(e, t, n, r, s, i) {
  let a = class extends no {
    constructor() {
      super(e, n, s), this.$$p_d = t;
    }
    static get observedAttributes() {
      return Tr(t).map(
        (o) => (t[o].attribute || o).toLowerCase()
      );
    }
  };
  return Tr(t).forEach((o) => {
    Cr(a.prototype, o, {
      get() {
        return this.$$c && o in this.$$c ? this.$$c[o] : this.$$d[o];
      },
      set(l) {
        var f;
        l = yr(o, l, t), this.$$d[o] = l;
        var c = this.$$c;
        if (c) {
          var u = (f = Zt(c, o)) == null ? void 0 : f.get;
          u ? c[o] = l : c.$set({ [o]: l });
        }
      }
    });
  }), r.forEach((o) => {
    Cr(a.prototype, o, {
      get() {
        var l;
        return (l = this.$$c) == null ? void 0 : l[o];
      }
    });
  }), e.element = /** @type {any} */
  a, a;
}
var kc = /* @__PURE__ */ re('<span class="lbl"> </span>'), Ec = /* @__PURE__ */ re('<label class="xi-slider svelte-1uvr863"><!> <input type="range" class="svelte-1uvr863"/> <span class="val svelte-1uvr863"> </span></label>');
const Tc = {
  hash: "svelte-1uvr863",
  code: '.xi-slider.svelte-1uvr863 {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}input[type="range"].svelte-1uvr863 {accent-color:var(--xi-accent, #3b82f6);vertical-align:middle;}.val.svelte-1uvr863 {min-width:2.5em;text-align:right;font-variant-numeric:tabular-nums;}'
};
function Cc(e, t) {
  be(t, !0), we(e, Tc);
  let n = I(t, "value", 15, 0), r = I(t, "min", 7, 0), s = I(t, "max", 7, 100), i = I(t, "step", 7, 1), a = I(t, "label", 7, ""), o = I(t, "disabled", 7, !1);
  const l = t.$$host, c = (v) => l.dispatchEvent(new CustomEvent(v, { detail: { value: n() }, bubbles: !0, composed: !0 }));
  function u(v) {
    n(Number(v.target.value)), c("input");
  }
  function f(v) {
    n(Number(v.target.value)), c("change");
  }
  var d = {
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
  }, x = Ec(), p = W(x);
  {
    var m = (v) => {
      var y = kc(), _ = W(y, !0);
      z(y), Q(() => fe(_, a())), ee(v, y);
    };
    gt(p, (v) => {
      a() && v(m);
    });
  }
  var b = Z(p, 2);
  vt(b);
  var w = Z(b, 2), h = W(w, !0);
  return z(w), z(x), Q(() => {
    oe(b, "min", r()), oe(b, "max", s()), oe(b, "step", i()), $t(b, n()), b.disabled = o(), fe(h, n());
  }), K("input", b, u), K("change", b, f), ee(e, x), ge(d);
}
qe(["input", "change"]);
customElements.define("xi-slider", _e(
  Cc,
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
let Ee = null, Ne = null;
const Nc = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "±", "0", "."];
function Sc(e) {
  if (Ee && Ee.ownerDocument === e) return Ee;
  Ee = e.createElement("div"), Ee.className = "xi-numpad", Ee.setAttribute("role", "dialog"), Ee.setAttribute("aria-label", "numeric keypad"), Ee.style.cssText = [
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
  for (const c of Nc) s.appendChild(i(c, "xi-numpad-key", () => gi(c, r)));
  const a = e.createElement("div");
  a.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:0.4rem;margin-top:0.4rem", a.appendChild(i("⌫", "xi-numpad-back", () => gi("back", r)));
  const o = i("Cancel", "xi-numpad-cancel", () => Ir()), l = i("OK", "xi-numpad-ok", () => Ac());
  return l.style.background = "var(--xi-accent,#3b82f6)", l.style.color = "#fff", a.appendChild(o), a.appendChild(l), t.append(n, r, s, a), Ee.appendChild(t), Ee.addEventListener("click", (c) => {
    c.target === Ee && Ir();
  }), e.body.appendChild(Ee), Ee._parts = { cap: n, disp: r }, Ee;
}
function gi(e, t) {
  Ne && (e === "back" ? Ne.buf = Ne.buf.slice(0, -1) : e === "±" ? Ne.buf = Ne.buf.startsWith("-") ? Ne.buf.slice(1) : "-" + Ne.buf : e === "." && Ne.buf.includes(".") || (Ne.buf += e), t.textContent = Ne.buf || "0");
}
function Ir() {
  Ee && (Ee.style.display = "none"), Ne = null;
}
function Ac() {
  if (!Ne) return;
  const { buf: e, min: t, max: n, onCommit: r } = Ne;
  let s = Number(e);
  if (e === "" || e === "-" || Number.isNaN(s)) return Ir();
  t != null && s < t && (s = t), n != null && s > n && (s = n), Ir(), r == null || r(s);
}
function ro(e = {}) {
  const t = e.document || globalThis.document;
  if (!t || !t.body) return !1;
  const n = Sc(t);
  return Ne = {
    buf: e.value == null || e.value === "" ? "" : String(e.value),
    min: e.min,
    max: e.max,
    onCommit: e.onCommit
  }, n._parts.cap.textContent = e.label || "", n._parts.disp.textContent = Ne.buf || "0", n.style.display = "flex", !0;
}
var Mc = /* @__PURE__ */ re('<span class="lbl"> </span>'), $c = /* @__PURE__ */ re('<label class="xi-number svelte-rftut7"><!> <input type="number" class="svelte-rftut7"/></label>');
const Oc = {
  hash: "svelte-rftut7",
  code: ".xi-number.svelte-rftut7 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}input.svelte-rftut7 {width:6em;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);accent-color:var(--xi-accent, #3b82f6);}input.svelte-rftut7:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function Ic(e, t) {
  be(t, !0), we(e, Oc);
  let n = I(t, "value", 15, 0), r = I(t, "min", 7), s = I(t, "max", 7), i = I(t, "step", 7, 1), a = I(t, "label", 7, ""), o = I(t, "disabled", 7, !1), l = I(t, "numpad", 7, !1);
  const c = t.$$host, u = (y) => c.dispatchEvent(new CustomEvent(y, { detail: { value: n() }, bubbles: !0, composed: !0 })), f = (y) => y.target.value === "" ? null : Number(y.target.value);
  function d(y) {
    n(f(y)), u("input");
  }
  function x(y) {
    n(f(y)), u("change");
  }
  function p() {
    o() || l() === !1 || l() === void 0 || ro({
      value: n(),
      min: r(),
      max: s(),
      label: a(),
      onCommit: (y) => {
        n(y), u("change");
      }
    });
  }
  var m = {
    get value() {
      return n();
    },
    set value(y = 0) {
      n(y), O();
    },
    get min() {
      return r();
    },
    set min(y) {
      r(y), O();
    },
    get max() {
      return s();
    },
    set max(y) {
      s(y), O();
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
  }, b = $c(), w = W(b);
  {
    var h = (y) => {
      var _ = Mc(), k = W(_, !0);
      z(_), Q(() => fe(k, a())), ee(y, _);
    };
    gt(w, (y) => {
      a() && y(h);
    });
  }
  var v = Z(w, 2);
  return vt(v), z(b), Q(() => {
    oe(v, "min", r()), oe(v, "max", s()), oe(v, "step", i()), $t(v, n()), v.disabled = o();
  }), K("input", v, d), K("change", v, x), qr("focus", v, p), ee(e, b), ge(m);
}
qe(["input", "change"]);
customElements.define("xi-number", _e(
  Ic,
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
var Lc = /* @__PURE__ */ re('<span class="lbl"> </span>'), Rc = /* @__PURE__ */ re('<div class="xi-stepper svelte-1lb9b19"><!> <div class="grp svelte-1lb9b19"><button type="button" class="pm svelte-1lb9b19" aria-label="decrement">−</button> <input type="number" class="svelte-1lb9b19"/> <button type="button" class="pm svelte-1lb9b19" aria-label="increment">+</button></div></div>');
const Pc = {
  hash: "svelte-1lb9b19",
  code: `.xi-stepper.svelte-1lb9b19 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.grp.svelte-1lb9b19 {display:inline-flex;align-items:stretch;}.pm.svelte-1lb9b19 {\r
    /* big hit targets: kiosk/touch first */min-width:2.2rem;min-height:2.2rem;font-size:1.1rem;line-height:1;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);cursor:pointer;}.pm.svelte-1lb9b19:first-child {border-radius:var(--xi-radius, 3px) 0 0 var(--xi-radius, 3px);}.pm.svelte-1lb9b19:last-child  {border-radius:0 var(--xi-radius, 3px) var(--xi-radius, 3px) 0;}.pm.svelte-1lb9b19:disabled {opacity:0.5;cursor:default;}input.svelte-1lb9b19 {width:4.5em;text-align:center;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-left:0;border-right:0;accent-color:var(--xi-accent, #3b82f6);-moz-appearance:textfield;}input.svelte-1lb9b19::-webkit-outer-spin-button, input.svelte-1lb9b19::-webkit-inner-spin-button {-webkit-appearance:none;margin:0;   /* our own +/- replace the native spinners */}input.svelte-1lb9b19:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}`
};
function Dc(e, t) {
  be(t, !0), we(e, Pc);
  let n = I(t, "value", 15, 0), r = I(t, "min", 7), s = I(t, "max", 7), i = I(t, "step", 7, 1), a = I(t, "label", 7, ""), o = I(t, "disabled", 7, !1), l = I(t, "numpad", 7, !0);
  const c = t.$$host, u = () => c.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 })), f = (E) => (r() != null && E < r() && (E = r()), s() != null && E > s() && (E = s()), E), d = (E) => {
    const M = Number(i()) || 1, T = r() != null ? Number(r()) : 0;
    return f(T + Math.round((E - T) / M) * M);
  };
  function x(E) {
    o() || (n(d(Number(n() || 0) + E * (Number(i()) || 1))), u());
  }
  function p(E) {
    const M = E.target.value === "" ? null : Number(E.target.value);
    n(M == null ? M : d(M)), u();
  }
  function m() {
    o() || !l() || ro({
      value: n(),
      min: r(),
      max: s(),
      label: a(),
      onCommit: (E) => {
        n(d(Number(E))), u();
      }
    });
  }
  var b = {
    get value() {
      return n();
    },
    set value(E = 0) {
      n(E), O();
    },
    get min() {
      return r();
    },
    set min(E) {
      r(E), O();
    },
    get max() {
      return s();
    },
    set max(E) {
      s(E), O();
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
  }, w = Rc(), h = W(w);
  {
    var v = (E) => {
      var M = Lc(), T = W(M, !0);
      z(M), Q(() => fe(T, a())), ee(E, M);
    };
    gt(h, (E) => {
      a() && E(v);
    });
  }
  var y = Z(h, 2), _ = W(y), k = Z(_, 2);
  vt(k);
  var C = Z(k, 2);
  return z(y), z(w), Q(() => {
    _.disabled = o(), oe(k, "min", r()), oe(k, "max", s()), oe(k, "step", i()), $t(k, n()), k.disabled = o(), C.disabled = o();
  }), K("click", _, () => x(-1)), K("change", k, p), qr("focus", k, m), K("click", C, () => x(1)), ee(e, w), ge(b);
}
qe(["click", "change"]);
customElements.define("xi-stepper", _e(
  Dc,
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
var Fc = /* @__PURE__ */ re('<div class="head svelte-13cert5"><span class="lbl"> </span><span class="val svelte-13cert5"> </span></div>'), Bc = /* @__PURE__ */ re('<div><!> <div class="track svelte-13cert5"><div class="fill svelte-13cert5"></div> <input class="h lo svelte-13cert5" type="range"/> <input class="h hi svelte-13cert5" type="range"/></div></div>');
const zc = {
  hash: "svelte-13cert5",
  code: `.xi-range.svelte-13cert5 {display:block;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-13cert5 {display:flex;justify-content:space-between;margin-bottom:0.3rem;}.val.svelte-13cert5 {color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}.track.svelte-13cert5 {position:relative;height:1.6rem;}.track.svelte-13cert5::before {content:"";position:absolute;left:0;right:0;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-border, #ccc);}.fill.svelte-13cert5 {position:absolute;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-accent, #3b82f6);}\r
  /* Two natives stacked on one track; only the thumbs take pointer events, so\r
     each handle stays independently draggable. */.h.svelte-13cert5 {position:absolute;left:0;right:0;top:0;width:100%;margin:0;height:1.6rem;background:none;pointer-events:none;-webkit-appearance:none;appearance:none;}.h.svelte-13cert5::-webkit-slider-thumb {-webkit-appearance:none;pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;background:var(--xi-accent, #3b82f6);border:2px solid var(--xi-bg, #fff);cursor:pointer;}.h.svelte-13cert5::-moz-range-thumb {pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;border:2px solid var(--xi-bg, #fff);background:var(--xi-accent, #3b82f6);cursor:pointer;}.disabled.svelte-13cert5 {opacity:0.5;}`
};
function jc(e, t) {
  be(t, !0), we(e, zc);
  let n = I(t, "low", 15, 0), r = I(t, "high", 15, 100), s = I(t, "min", 7, 0), i = I(t, "max", 7, 100), a = I(t, "step", 7, 1), o = I(t, "label", 7, ""), l = I(t, "disabled", 7, !1);
  const c = t.$$host, u = () => c.dispatchEvent(new CustomEvent("change", {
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
  function x(E) {
    r(Math.max(f(E.target.value), Number(n()))), u();
  }
  const p = (E) => {
    const M = Number(i()) - Number(s());
    return M > 0 ? (Number(E) - Number(s())) / M * 100 : 0;
  };
  var m = {
    get low() {
      return n();
    },
    set low(E = 0) {
      n(E), O();
    },
    get high() {
      return r();
    },
    set high(E = 100) {
      r(E), O();
    },
    get min() {
      return s();
    },
    set min(E = 0) {
      s(E), O();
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
  }, b = Bc();
  let w;
  var h = W(b);
  {
    var v = (E) => {
      var M = Fc(), T = W(M), S = W(T, !0);
      z(T);
      var A = Z(T), $ = W(A);
      z(A), z(M), Q(() => {
        fe(S, o()), fe($, `${n() ?? ""} – ${r() ?? ""}`);
      }), ee(E, M);
    };
    gt(h, (E) => {
      o() && E(v);
    });
  }
  var y = Z(h, 2), _ = W(y), k = Z(_, 2);
  vt(k);
  var C = Z(k, 2);
  return vt(C), z(y), z(b), Q(
    (E, M) => {
      w = Us(b, 1, "xi-range svelte-13cert5", null, w, { disabled: l() }), Za(_, `left:${E ?? ""}%; right:${M ?? ""}%`), oe(k, "min", s()), oe(k, "max", i()), oe(k, "step", a()), $t(k, n()), k.disabled = l(), oe(k, "aria-label", `${o() ?? ""} low`), oe(C, "min", s()), oe(C, "max", i()), oe(C, "step", a()), $t(C, r()), C.disabled = l(), oe(C, "aria-label", `${o() ?? ""} high`);
    },
    [() => p(n()), () => 100 - p(r())]
  ), K("input", k, d), K("input", C, x), ee(e, b), ge(m);
}
qe(["input"]);
customElements.define("xi-range", _e(
  jc,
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
var Wc = /* @__PURE__ */ re('<span class="lbl"> </span>'), Hc = /* @__PURE__ */ re('<label class="xi-toggle svelte-134vqqw"><input type="checkbox" class="svelte-134vqqw"/> <!></label>');
const qc = {
  hash: "svelte-134vqqw",
  code: ".xi-toggle.svelte-134vqqw {display:inline-flex;align-items:center;gap:0.4rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);cursor:pointer;}input.svelte-134vqqw {accent-color:var(--xi-accent, #3b82f6);}"
};
function Uc(e, t) {
  be(t, !0), we(e, qc);
  let n = I(t, "value", 15, !1), r = I(t, "label", 7, ""), s = I(t, "disabled", 7, !1);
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
      return r();
    },
    set label(d = "") {
      r(d), O();
    },
    get disabled() {
      return s();
    },
    set disabled(d = !1) {
      s(d), O();
    }
  }, l = Hc(), c = W(l);
  vt(c);
  var u = Z(c, 2);
  {
    var f = (d) => {
      var x = Wc(), p = W(x, !0);
      z(x), Q(() => fe(p, r())), ee(d, x);
    };
    gt(u, (d) => {
      r() && d(f);
    });
  }
  return z(l), Q(() => {
    eo(c, n()), c.disabled = s();
  }), K("change", c, a), ee(e, l), ge(o);
}
qe(["change"]);
customElements.define("xi-toggle", _e(
  Uc,
  {
    value: { reflect: !0, type: "Boolean" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
function so(e) {
  let t = e;
  if (typeof e == "string")
    try {
      t = JSON.parse(e);
    } catch {
      t = [];
    }
  return Array.isArray(t) ? t.map((n) => n && typeof n == "object" ? { value: n.value, label: n.label ?? String(n.value) } : { value: n, label: String(n) }) : [];
}
var Vc = /* @__PURE__ */ re('<span class="lbl"> </span>'), Xc = /* @__PURE__ */ re('<label class="opt svelte-9xsguj"><input type="radio" class="svelte-9xsguj"/> <span> </span></label>'), Gc = /* @__PURE__ */ re('<div class="xi-radio svelte-9xsguj" role="radiogroup"><!> <!></div>');
const Yc = {
  hash: "svelte-9xsguj",
  code: ".xi-radio.svelte-9xsguj {display:inline-flex;align-items:center;gap:0.75rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}.opt.svelte-9xsguj {display:inline-flex;align-items:center;gap:0.25rem;cursor:pointer;}input.svelte-9xsguj {accent-color:var(--xi-accent, #3b82f6);}"
};
function Kc(e, t) {
  be(t, !0), we(e, Yc);
  let n = I(t, "value", 15, ""), r = I(t, "options", 23, () => []), s = I(t, "label", 7, ""), i = I(t, "disabled", 7, !1), a = I(t, "name", 7, "xi-radio");
  const o = t.$$host, l = /* @__PURE__ */ Ht(() => so(r()));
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
  }, f = Gc(), d = W(f);
  {
    var x = (m) => {
      var b = Vc(), w = W(b, !0);
      z(b), Q(() => fe(w, s())), ee(m, b);
    };
    gt(d, (m) => {
      s() && m(x);
    });
  }
  var p = Z(d, 2);
  return Ka(p, 17, () => P(l), Ya, (m, b) => {
    var w = Xc(), h = W(w);
    vt(h);
    var v = Z(h, 2), y = W(v, !0);
    z(v), z(w), Q(() => {
      oe(h, "name", a()), $t(h, P(b).value), eo(h, P(b).value === n()), h.disabled = i(), fe(y, P(b).label);
    }), K("change", h, () => c(P(b).value)), ee(m, w);
  }), z(f), ee(e, f), ge(u);
}
qe(["change"]);
customElements.define("xi-radio", _e(
  Kc,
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
var Jc = /* @__PURE__ */ re('<span class="lbl"> </span>'), Zc = /* @__PURE__ */ re("<option> </option>"), Qc = /* @__PURE__ */ re('<label class="xi-dropdown svelte-11hi6qb"><!> <select class="svelte-11hi6qb"></select></label>');
const eu = {
  hash: "svelte-11hi6qb",
  code: ".xi-dropdown.svelte-11hi6qb {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}select.svelte-11hi6qb {padding:0.15rem 0.3rem;}"
};
function tu(e, t) {
  be(t, !0), we(e, eu);
  let n = I(t, "value", 15, ""), r = I(t, "options", 23, () => []), s = I(t, "label", 7, ""), i = I(t, "disabled", 7, !1);
  const a = t.$$host, o = /* @__PURE__ */ Ht(() => so(r()));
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
  }, u = Qc(), f = W(u);
  {
    var d = (m) => {
      var b = Jc(), w = W(b, !0);
      z(b), Q(() => fe(w, s())), ee(m, b);
    };
    gt(f, (m) => {
      s() && m(d);
    });
  }
  var x = Z(f, 2);
  Ka(x, 21, () => P(o), Ya, (m, b) => {
    var w = Zc(), h = W(w, !0);
    z(w);
    var v = {};
    Q(() => {
      yc(w, P(b).value === n()), fe(h, P(b).label), v !== (v = P(b).value) && (w.value = (w.__value = P(b).value) ?? "");
    }), ee(m, w);
  }), z(x);
  var p;
  return pc(x), z(u), Q(() => {
    x.disabled = i(), p !== (p = n()) && (x.value = (x.__value = n()) ?? "", Qa(x, n()));
  }), K("change", x, l), ee(e, u), ge(c);
}
qe(["change"]);
customElements.define("xi-dropdown", _e(
  tu,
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
var nu = /* @__PURE__ */ re('<input class="xi-text svelte-2ie6yp" type="text"/>');
const ru = {
  hash: "svelte-2ie6yp",
  code: ".xi-text.svelte-2ie6yp {box-sizing:border-box;width:100%;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.3em 0.5em;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.xi-text.svelte-2ie6yp:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function su(e, t) {
  be(t, !0), we(e, ru);
  let n = I(t, "value", 15, ""), r = I(t, "placeholder", 7, ""), s = I(t, "disabled", 7, !1);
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
      return r();
    },
    set placeholder(f = "") {
      r(f), O();
    },
    get disabled() {
      return s();
    },
    set disabled(f = !1) {
      s(f), O();
    }
  }, u = nu();
  return vt(u), Q(() => {
    $t(u, n()), oe(u, "placeholder", r()), u.disabled = s();
  }), K("input", u, o), K("change", u, l), ee(e, u), ge(c);
}
qe(["input", "change"]);
customElements.define("xi-text", _e(su, { value: { reflect: !0 }, placeholder: {}, disabled: {} }, [], [], { mode: "open" }));
var iu = /* @__PURE__ */ re('<span class="lbl"> </span>'), au = /* @__PURE__ */ re('<label class="xi-file svelte-1k7rr2q"><!> <span class="wrap svelte-1k7rr2q"><input type="text" placeholder="path…" class="svelte-1k7rr2q"/> <button type="button" class="svelte-1k7rr2q">Browse…</button></span></label>');
const ou = {
  hash: "svelte-1k7rr2q",
  code: ".xi-file.svelte-1k7rr2q {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-1k7rr2q {display:inline-flex;align-items:stretch;gap:0.3rem;min-width:0;}input.svelte-1k7rr2q {flex:1;min-width:0;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}input.svelte-1k7rr2q:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}button.svelte-1k7rr2q {min-height:2.2rem;padding:0 0.7rem;cursor:pointer;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}button.svelte-1k7rr2q:disabled {opacity:0.5;cursor:default;}"
};
function lu(e, t) {
  be(t, !0), we(e, ou);
  let n = I(t, "value", 15, ""), r = I(t, "label", 7, ""), s = I(t, "disabled", 7, !1), i = I(t, "accept", 7, "");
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
      n(w), O();
    },
    get label() {
      return r();
    },
    set label(w = "") {
      r(w), O();
    },
    get disabled() {
      return s();
    },
    set disabled(w = !1) {
      s(w), O();
    },
    get accept() {
      return i();
    },
    set accept(w = "") {
      i(w), O();
    }
  }, f = au(), d = W(f);
  {
    var x = (w) => {
      var h = iu(), v = W(h, !0);
      z(h), Q(() => fe(v, r())), ee(w, h);
    };
    gt(d, (w) => {
      r() && w(x);
    });
  }
  var p = Z(d, 2), m = W(p);
  vt(m);
  var b = Z(m, 2);
  return z(p), z(f), Q(() => {
    $t(m, n()), m.disabled = s(), b.disabled = s();
  }), K("change", m, l), K("click", b, c), ee(e, f), ge(u);
}
qe(["change", "click"]);
customElements.define("xi-file", _e(
  lu,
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
var cu = /* @__PURE__ */ re('<span class="lbl"> </span>'), uu = /* @__PURE__ */ re('<label class="xi-color svelte-1e63hlr"><!> <span class="wrap svelte-1e63hlr"><input type="color" class="svelte-1e63hlr"/> <code class="hex svelte-1e63hlr"> </code></span></label>');
const fu = {
  hash: "svelte-1e63hlr",
  code: `.xi-color.svelte-1e63hlr {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-1e63hlr {display:inline-flex;align-items:center;gap:0.4rem;}input[type="color"].svelte-1e63hlr {\r
    /* a big square swatch — touch-friendly, and reads as a colour, not a field */width:2.2rem;height:2.2rem;padding:0;cursor:pointer;background:none;border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.hex.svelte-1e63hlr {font-variant-numeric:tabular-nums;opacity:0.8;}`
};
function du(e, t) {
  be(t, !0), we(e, fu);
  let n = I(t, "value", 15, "#000000"), r = I(t, "label", 7, ""), s = I(t, "disabled", 7, !1);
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
      return r();
    },
    set label(w = "") {
      r(w), O();
    },
    get disabled() {
      return s();
    },
    set disabled(w = !1) {
      s(w), O();
    }
  }, u = uu(), f = W(u);
  {
    var d = (w) => {
      var h = cu(), v = W(h, !0);
      z(h), Q(() => fe(v, r())), ee(w, h);
    };
    gt(f, (w) => {
      r() && w(d);
    });
  }
  var x = Z(f, 2), p = W(x);
  vt(p);
  var m = Z(p, 2), b = W(m, !0);
  return z(m), z(x), z(u), Q(() => {
    $t(p, n()), p.disabled = s(), fe(b, n());
  }), K("input", p, o), K("change", p, l), ee(e, u), ge(c);
}
qe(["input", "change"]);
customElements.define("xi-color", _e(
  du,
  {
    value: { reflect: !0, type: "String" },
    label: {},
    disabled: {}
  },
  [],
  [],
  { mode: "open" }
));
function io() {
  return { scale: 1, panX: 0, panY: 0, imgW: 0, imgH: 0, viewW: 0, viewH: 0 };
}
function Gs(e, t, n) {
  return { x: (t - e.panX) / e.scale, y: (n - e.panY) / e.scale };
}
function hu(e, t, n) {
  return { x: e.panX + t * e.scale, y: e.panY + n * e.scale };
}
const pu = 0.05, mu = 64, vu = (e) => Math.max(pu, Math.min(mu, e));
function ys(e) {
  return !e.imgW || !e.imgH || !e.viewW || !e.viewH || (e.scale = Math.min(e.viewW / e.imgW, e.viewH / e.imgH) * 0.95, e.panX = (e.viewW - e.imgW * e.scale) / 2, e.panY = (e.viewH - e.imgH * e.scale) / 2), e;
}
function bu(e) {
  return e.scale = 1, e.panX = (e.viewW - e.imgW) / 2, e.panY = (e.viewH - e.imgH) / 2, e;
}
function ao(e, t, n, r) {
  const { x: s, y: i } = Gs(e, t, n);
  return e.scale = vu(e.scale * r), e.panX = t - s * e.scale, e.panY = n - i * e.scale, e;
}
function gu(e, t, n) {
  return e.panX += t, e.panY += n, e;
}
var yu = /* @__PURE__ */ re('<canvas class="svelte-189yyp4"></canvas>');
const xu = {
  hash: "svelte-189yyp4",
  code: ":host {display:block;width:100%;height:100%;}canvas.svelte-189yyp4 {width:100%;height:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:grab;touch-action:none;image-rendering:pixelated;}canvas.svelte-189yyp4:active {cursor:grabbing;}"
};
function wu(e, t) {
  be(t, !0), we(e, xu);
  const n = t.$$host;
  let r;
  const s = io();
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
  function f(_) {
    if (u(_)) {
      d(_);
      return;
    }
    const k = new Image();
    k.onload = () => d(k), k.src = typeof _ == "string" ? _ : _.dataUrl;
  }
  function d(_) {
    const k = !s.imgW;
    i = _, s.imgW = _.naturalWidth || _.width, s.imgH = _.naturalHeight || _.height, a = document.createElement("canvas"), a.width = s.imgW, a.height = s.imgH, a.getContext("2d").drawImage(_, 0, 0), k && ys(s), o();
  }
  function x(_) {
    if (!i) return;
    _.preventDefault();
    const k = r.getBoundingClientRect();
    ao(s, _.clientX - k.left, _.clientY - k.top, _.deltaY < 0 ? 1.15 : 1 / 1.15), o(), c("viewchange", { scale: s.scale });
  }
  let p = null, m = !1;
  function b(_) {
    var k;
    i && (p = { x: _.clientX, y: _.clientY }, m = !1, (k = r.setPointerCapture) == null || k.call(r, _.pointerId));
  }
  function w(_) {
    if (!p) return;
    const k = _.clientX - p.x, C = _.clientY - p.y;
    (k || C) && (m = !0), gu(s, k, C), p = { x: _.clientX, y: _.clientY }, o();
  }
  function h(_) {
    p && !m && v(_), p = null;
  }
  function v(_) {
    if (!i || !a) return;
    const k = r.getBoundingClientRect(), C = Gs(s, _.clientX - k.left, _.clientY - k.top), E = Math.floor(C.x), M = Math.floor(C.y);
    let T = null;
    if (E >= 0 && M >= 0 && E < s.imgW && M < s.imgH) {
      const S = a.getContext("2d").getImageData(E, M, 1, 1).data;
      T = [S[0], S[1], S[2]];
    }
    c("pixelpick", { x: E, y: M, rgb: T });
  }
  Hr(() => {
    n.setFrame = f, n.fit = () => {
      ys(s), o(), c("viewchange", { scale: s.scale });
    }, n.oneToOne = () => {
      bu(s), o(), c("viewchange", { scale: s.scale });
    }, l();
    const _ = new ResizeObserver(l);
    return _.observe(r), () => _.disconnect();
  });
  var y = yu();
  Xs(y, (_) => r = _, () => r), qr("wheel", y, x), K("pointerdown", y, b), K("pointermove", y, w), K("pointerup", y, h), ee(e, y), ge();
}
qe(["pointerdown", "pointermove", "pointerup"]);
customElements.define("xi-image-viewer", _e(wu, {}, [], [], { mode: "open" }));
function _u() {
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
function ku() {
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
function Eu() {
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
const xs = { point: _u, rect: ku, polygon: Eu };
function Ld(e, t) {
  xs[e] = t;
}
function yi(e) {
  return xs[e] ? xs[e]() : null;
}
var Tu = /* @__PURE__ */ re('<div class="xi-editor svelte-11roqa7"><div class="bar svelte-11roqa7"><span class="lbl"> </span> <span class="spacer svelte-11roqa7"></span> <button class="cancel svelte-11roqa7">Cancel</button> <button class="commit svelte-11roqa7">Commit</button></div> <canvas class="svelte-11roqa7"></canvas></div>');
const Cu = {
  hash: "svelte-11roqa7",
  code: ":host {display:block;width:100%;height:100%;}.xi-editor.svelte-11roqa7 {display:flex;flex-direction:column;height:100%;}.bar.svelte-11roqa7 {display:flex;align-items:center;gap:0.5rem;padding:0.35rem 0.5rem;font:13px system-ui, sans-serif;background:var(--xi-bar-bg, #1f2937);color:#e5e7eb;}.spacer.svelte-11roqa7 {flex:1;}button.svelte-11roqa7 {padding:0.2rem 0.7rem;border:0;border-radius:4px;cursor:pointer;font:inherit;}.commit.svelte-11roqa7 {background:var(--xi-accent, #6366f1);color:#fff;}.cancel.svelte-11roqa7 {background:#374151;color:#e5e7eb;}canvas.svelte-11roqa7 {flex:1;width:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:crosshair;touch-action:none;image-rendering:pixelated;}"
};
function Nu(e, t) {
  be(t, !0), we(e, Cu);
  let n = I(t, "tool", 7, "rect"), r = I(t, "label", 7, "");
  const s = t.$$host;
  let i;
  const a = io();
  let o = null, l = yi(n());
  const c = (N) => hu(a, N.x, N.y);
  function u() {
    if (!i) return;
    const N = i.getContext("2d");
    N && (N.imageSmoothingEnabled = !1, N.setTransform(1, 0, 0, 1, 0, 0), N.clearRect(0, 0, i.width, i.height), o && (N.setTransform(a.scale, 0, 0, a.scale, a.panX, a.panY), N.drawImage(o, 0, 0), N.setTransform(1, 0, 0, 1, 0, 0)), l && l.draw(N, c));
  }
  function f() {
    if (!i) return;
    const N = i.getBoundingClientRect();
    i.width = Math.max(1, Math.round(N.width)), i.height = Math.max(1, Math.round(N.height)), a.viewW = i.width, a.viewH = i.height, u();
  }
  function d(N) {
    return !!N && typeof N != "string" && !("dataUrl" in N) && (typeof HTMLImageElement < "u" && N instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && N instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && N instanceof OffscreenCanvas || typeof ImageBitmap < "u" && N instanceof ImageBitmap);
  }
  function x(N) {
    if (d(N)) {
      p(N);
      return;
    }
    const U = new Image();
    U.onload = () => p(U), U.src = typeof N == "string" ? N : N.dataUrl;
  }
  function p(N) {
    const U = !a.imgW;
    o = N, a.imgW = N.naturalWidth || N.width, a.imgH = N.naturalHeight || N.height, U && ys(a), u();
  }
  function m(N) {
    l = yi(N) || l, u();
  }
  const b = (N) => {
    const U = i.getBoundingClientRect();
    return Gs(a, N.clientX - U.left, N.clientY - U.top);
  };
  function w(N) {
    l && (l.onDown(b(N)), u());
  }
  function h(N) {
    l && N.buttons && (l.onMove(b(N)), u());
  }
  function v(N) {
    l && (l.onUp(b(N)), u());
  }
  function y(N) {
    l && (l.onDbl(b(N)), u());
  }
  function _(N) {
    if (!o) return;
    N.preventDefault();
    const U = i.getBoundingClientRect();
    ao(a, N.clientX - U.left, N.clientY - U.top, N.deltaY < 0 ? 1.15 : 1 / 1.15), u();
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
  Hr(() => {
    s.setFrame = x, s.setTool = m, s.getResult = () => l && l.done() ? l.result() : null, f();
    const N = new ResizeObserver(f);
    return N.observe(i), () => N.disconnect();
  });
  var E = {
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
  }, M = Tu(), T = W(M), S = W(T), A = W(S, !0);
  z(S);
  var $ = Z(S, 4), Y = Z($, 2);
  z(T);
  var F = Z(T, 2);
  return Xs(F, (N) => i = N, () => i), z(M), Q(() => fe(A, r() || n())), K("click", $, C), K("click", Y, k), K("pointerdown", F, w), K("pointermove", F, h), K("pointerup", F, v), K("dblclick", F, y), qr("wheel", F, _), ee(e, M), ge(E);
}
qe([
  "click",
  "pointerdown",
  "pointermove",
  "pointerup",
  "dblclick"
]);
customElements.define("xi-image-editor", _e(Nu, { tool: {}, label: {} }, [], [], { mode: "open" }));
const $n = Object.freeze({
  prefix: "plet/xi.overlay/",
  version: "plet/xi.overlay/$v",
  meta: "plet/xi.overlay/meta",
  draw: "plet/xi.overlay/draw"
}), xi = 1, oo = Object.freeze([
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
]), Ur = Object.freeze({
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
}), Su = Object.freeze({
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
}), Zr = { ok: 1, na: 2, ng: 3 }, wi = Symbol("xi.overlay.options");
function lo(e) {
  const t = e && typeof e == "object" && e.values && typeof e.values == "object" ? e.values : e;
  if (!t || typeof t != "object" || t[$n.version] !== xi) return null;
  const n = ct(t[$n.meta]) ? t[$n.meta] : {}, r = Array.isArray(t[$n.draw]) ? t[$n.draw] : [];
  let s = 0;
  const i = [];
  for (const o of r) {
    if (!ct(o) || typeof o.target != "string" || !Array.isArray(o.prims)) {
      s++;
      continue;
    }
    const l = [];
    for (const c of o.prims) {
      if (!ct(c) || typeof c.k != "string") {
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
    i.push({ target: o.target, w: _i(o.w), h: _i(o.h), space: ct(o.space) ? o.space : null, prims: l });
  }
  const a = Array.isArray(n.layers) ? n.layers.filter((o) => ct(o) && typeof o.id == "string") : [];
  return {
    v: xi,
    seq: e == null ? void 0 : e.seq,
    meta: {
      ...n,
      layers: a,
      roles: ct(n.roles) ? n.roles : {},
      settings: ct(n.settings) ? n.settings : {}
    },
    groups: i,
    invalid: s
  };
}
function Xn(e, t) {
  return e ? t == null ? e.groups[0] || null : e.groups.find((n) => n.target === t) || null : null;
}
function ar(e = {}) {
  return e && e[wi] ? e : {
    [wi]: !0,
    layers: { ...e.layers || {} },
    roles: { ...e.roles || {} },
    roleColor: { ...e.roleColor || {} },
    ngOnly: !!e.ngOnly,
    keepContext: !!e.keepContext,
    labels: e.labels === "on" || e.labels === "off" ? e.labels : e.labels === !0 ? "on" : e.labels === !1 ? "off" : "auto",
    labelLimit: Number.isFinite(e.labelLimit) ? e.labelLimit : 60,
    lineScale: Number.isFinite(e.lineScale) && e.lineScale > 0 ? e.lineScale : 1,
    highlight: e.highlight == null ? null : String(e.highlight),
    palette: { ...Ur, ...e.palette || {} }
  };
}
function ws(e, t, n) {
  if (Object.hasOwn(n.layers, t)) return !!n.layers[t];
  const r = e.meta.layers.find((s) => s.id === t);
  return !(r && r.debug);
}
function co(e, t, n = {}) {
  const r = ar(n), s = Xn(e, t);
  if (!s) return [];
  const i = [];
  for (const a of s.prims) {
    if (!ws(e, a.layer, r) || Object.hasOwn(r.roles, a.role) && !r.roles[a.role]) continue;
    const o = r.ngOnly && a.st !== "ng";
    o && !r.keepContext || i.push({ p: a, faded: o });
  }
  return i;
}
function zn(e, t = Ur) {
  return typeof e != "string" || !e ? null : /^#[0-9a-fA-F]{6}$/.test(e) ? e : Object.hasOwn(t, e) ? t[e] : null;
}
function uo(e, t, n) {
  var s, i, a, o;
  const r = n.palette;
  return zn(n.roleColor[e.role], r) || (e.st === "ok" || e.st === "ng" ? r[e.st] : e.st === "na" ? r.neutral : null) || zn((s = e.style) == null ? void 0 : s.stroke, r) || zn((o = (a = (i = t.meta.roles) == null ? void 0 : i[e.role]) == null ? void 0 : a.style) == null ? void 0 : o.stroke, r) || zn(Su[e.role], r) || r.accent;
}
function Au(e, t, n = {}) {
  const r = ar(n), s = Xn(e, t), i = s ? s.prims : [], a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
  for (const p of i) {
    a.set(p.layer, (a.get(p.layer) || 0) + 1), o.set(p.role, (o.get(p.role) || 0) + 1);
    let m = l.get(p.id);
    m || l.set(p.id, m = { id: p.id, st: void 0, v: {}, label: void 0 }), p.st && (Zr[p.st] || 0) > (Zr[m.st] || 0) && (m.st = p.st), ct(p.v) && Object.assign(m.v, p.v), m.label === void 0 && typeof p.label == "string" && (m.label = p.label);
  }
  const c = e ? e.meta.layers : [], u = c.map((p) => ({
    id: p.id,
    label: String(p.label ?? p.id),
    debug: !!p.debug,
    count: a.get(p.id) || 0,
    visible: e ? ws(e, p.id, r) : !0
  }));
  for (const [p, m] of a)
    c.some((b) => b.id === p) || u.push({ id: p, label: p, debug: !1, count: m, visible: e ? ws(e, p, r) : !0 });
  const f = [...o].map(([p, m]) => {
    var b, w;
    return {
      id: p,
      count: m,
      label: String(((w = (b = e == null ? void 0 : e.meta.roles) == null ? void 0 : b[p]) == null ? void 0 : w.label) ?? p),
      color: e ? uo({ role: p }, e, r) : r.palette.accent,
      verdictOnly: i.filter((h) => h.role === p).every((h) => !!Zr[h.st]),
      visible: !(Object.hasOwn(r.roles, p) && !r.roles[p])
    };
  }), d = { ok: 0, ng: 0, na: 0 };
  for (const p of l.values()) p.st && d[p.st]++;
  const x = i.filter((p) => !oo.includes(p.k) && !Ys.has(p.k)).length;
  return {
    target: s ? s.target : null,
    w: s ? s.w : 0,
    h: s ? s.h : 0,
    layers: u,
    roles: f,
    objects: [...l.values()],
    status: d,
    settings: e ? e.meta.settings : {},
    units: ct(e == null ? void 0 : e.meta.units) ? e.meta.units : {},
    trunc: e == null ? void 0 : e.meta.trunc,
    invalid: e ? e.invalid : 0,
    unsupported: x
  };
}
const Ys = /* @__PURE__ */ new Map();
function Rd(e, t) {
  if (oo.includes(e)) throw new Error(`overlay: "${e}" is a built-in kind`);
  if (typeof t != "function") throw new Error("overlay: draw hook must be a function");
  Ys.set(e, t);
}
function fo(e = {}) {
  const t = Number.isFinite(e.scale) && e.scale > 0 ? e.scale : 1, n = e.offsetX || 0, r = e.offsetY || 0;
  return { s: t, x: (s) => (s + 0.5) * t + n, y: (s) => (s + 0.5) * t + r };
}
function Mu(e, t, n = {}, r = {}) {
  var b, w, h, v;
  const s = ar(n), i = fo(r), a = co(e, t, s), o = [], l = [], c = Array.isArray(r.reserve) ? r.reserve.slice() : [];
  let u = 0, f = 0;
  const d = a.filter(({ p: y, faded: _ }) => !_ && typeof y.label == "string" && y.label).length, x = s.labels === "on" || s.labels === "auto" && d <= s.labelLimit, p = /* @__PURE__ */ new Map();
  for (const { p: y } of a) {
    let _ = NaN;
    if (y.k === "rect" || y.k === "rrect" ? _ = Math.min(Math.abs(Number(y.w)), Math.abs(Number(y.h))) : y.k === "circle" && (_ = 2 * Number(y.r)), Number.isFinite(_) && _ > 0) {
      const k = _ * i.s, C = p.get(y.id);
      p.set(y.id, C === void 0 ? k : Math.min(C, k));
    }
  }
  const m = (y, _) => {
    const k = Number(y.r) > 0 ? Number(y.r) : _, C = p.get(y.id);
    return C === void 0 ? k : Math.max(2, Math.min(k, C * 0.2));
  };
  for (const { p: y, faded: _ } of a) {
    const k = uo(y, e, s), C = s.highlight !== null && y.id === s.highlight, E = y.st === "ng";
    let M = (Number((b = y.style) == null ? void 0 : b.width) > 0 ? Number(y.style.width) : 1.5) * s.lineScale;
    E && (M *= 1.6), C && (M += 2);
    const T = {
      id: y.id,
      color: k,
      width: M,
      dash: E ? [6, 3] : (w = y.style) != null && w.dash ? Hu(y.style.dash) : null,
      alpha: _ ? 0.35 : Number.isFinite((h = y.style) == null ? void 0 : h.alpha) ? Wu(y.style.alpha) : 1,
      fill: zn((v = y.style) == null ? void 0 : v.fill, s.palette),
      highlight: C
    }, S = o.length;
    let A = null;
    const $ = (F) => Number(y[F]), Y = (...F) => F.every(Number.isFinite);
    switch (y.k) {
      case "point": {
        if (!Y($("x"), $("y"))) break;
        const F = i.x($("x")), N = i.y($("y"));
        o.push({ op: "marker", x: F, y: N, mk: y.mk || "dot", r: m(y, 5), ...T }), A = { x: F + 7, y: N - 7, align: "left" };
        break;
      }
      case "points": {
        const F = Lr(y.pts);
        if (!F) break;
        for (let N = 0; N < F.length; N += 2)
          o.push({
            op: "marker",
            x: i.x(F[N]),
            y: i.y(F[N + 1]),
            mk: y.mk || "dot",
            r: Number(y.r) > 0 ? Number(y.r) : 3,
            ...T
          });
        F.length && (A = { x: i.x(F[0]) + 6, y: i.y(F[1]) - 6, align: "left" });
        break;
      }
      case "line": {
        if (!Y($("x0"), $("y0"), $("x1"), $("y1"))) break;
        const F = i.x($("x0")), N = i.y($("y0")), U = i.x($("x1")), ce = i.y($("y1"));
        o.push({ op: "line", x0: F, y0: N, x1: U, y1: ce, arrow: !!y.arrow, ...T }), A = { x: (F + U) / 2, y: (N + ce) / 2 - 6, align: "center" };
        break;
      }
      case "polyline": {
        const F = Lr(y.pts);
        if (!F || F.length < 4) break;
        const N = F.map((U, ce) => ce % 2 ? i.y(U) : i.x(U));
        o.push({ op: "path", pts: N, closed: !!y.closed, ...T }), A = { x: N[0], y: N[1] - 6, align: "left" };
        break;
      }
      case "rect": {
        if (!Y($("x"), $("y"), $("w"), $("h"))) break;
        const F = i.x($("x")), N = i.y($("y"));
        o.push({ op: "rect", x: F, y: N, w: $("w") * i.s, h: $("h") * i.s, ...T }), A = { x: F, y: N - 4, align: "left" };
        break;
      }
      case "rrect": {
        if (!Y($("cx"), $("cy"), $("w"), $("h"), $("a"))) break;
        const F = Math.cos($("a")), N = Math.sin($("a")), U = $("w") / 2, ce = $("h") / 2, L = [];
        for (const [H, J] of [[-U, -ce], [U, -ce], [U, ce], [-U, ce]])
          L.push(i.x($("cx") + H * F - J * N), i.y($("cy") + H * N + J * F));
        o.push({ op: "path", pts: L, closed: !0, ...T }), A = { x: L[0], y: L[1] - 4, align: "left" };
        break;
      }
      case "circle":
      case "arc": {
        if (!Y($("cx"), $("cy"), $("r"))) break;
        const F = y.k === "arc" && Y($("a0"), $("a1")), N = i.x($("cx")), U = i.y($("cy")), ce = $("r") * i.s;
        o.push({ op: "circle", cx: N, cy: U, r: ce, a0: F ? $("a0") : 0, a1: F ? $("a1") : Math.PI * 2, ...T }), A = { x: N, y: U - ce - 4, align: "center" };
        break;
      }
      case "text": {
        if (!Y($("x"), $("y")) || typeof y.text != "string") break;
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
        const F = Ys.get(y.k);
        if (F)
          try {
            const N = F(y, { map: (U, ce) => ({ x: i.x(U), y: i.y(ce) }), scale: i.s, ...T, faded: _ });
            if (Array.isArray(N)) for (const U of N) ct(U) && U.op && o.push({ ...T, ...U });
          } catch {
          }
      }
    }
    if (o.length === S) {
      f++;
      continue;
    }
    if (u++, x && A && !_ && typeof y.label == "string" && y.label) {
      const F = Iu(A, (E ? "✕ " : "") + y.label, r, c, s.labels === "auto" && !C);
      F && l.push({ ...F, color: k, id: y.id, highlight: C });
    }
  }
  return { ops: o.concat(l), drawn: u, skipped: f };
}
const $u = 15;
function Ou(e) {
  return Math.ceil(e.length * 6.4) + 10;
}
function Iu(e, t, n, r, s) {
  const i = Ou(t), a = $u, o = e.align === "center" ? e.x - i / 2 : e.align === "right" ? e.x - i : e.x;
  for (const l of [0, a + 6]) {
    let c = o, u = e.y + l;
    Number.isFinite(n.width) && n.width > 0 && (c = Math.max(0, Math.min(c, n.width - i))), Number.isFinite(n.height) && n.height > 0 ? u = Math.max(a, Math.min(u, n.height)) : u = Math.max(a, u);
    const f = { x: c, y: u - a, w: i, h: a };
    if (!(s && r.some((d) => f.x < d.x + d.w && d.x < f.x + f.w && f.y < d.y + d.h && d.y < f.y + f.h)))
      return r.push(f), { op: "label", x: c, y: u, align: "left", text: t };
  }
  return null;
}
function Lu(e, t, n = Ur) {
  for (const r of t) {
    if (e.save(), e.globalAlpha = r.alpha ?? 1, r.op === "label") {
      Du(e, r, n), e.restore();
      continue;
    }
    if (r.op === "text") {
      e.font = "12px system-ui, sans-serif", e.textAlign = r.align || "left", e.textBaseline = "middle", e.lineWidth = 3, e.strokeStyle = n.halo, e.strokeText(r.text, r.x, r.y), e.fillStyle = r.color, e.fillText(r.text, r.x, r.y), e.restore();
      continue;
    }
    e.beginPath(), Ru(e, r), r.fill && (e.fillStyle = r.fill, e.globalAlpha = (r.alpha ?? 1) * 0.25, e.fill(), e.globalAlpha = r.alpha ?? 1), e.lineJoin = "round", e.lineCap = "round", e.setLineDash([]), e.strokeStyle = n.halo, e.lineWidth = r.width + 2, e.stroke(), e.setLineDash(r.dash || []), e.strokeStyle = r.color, e.lineWidth = r.width, e.stroke(), r.op === "line" && r.arrow && Pu(e, r), e.restore();
  }
}
function Ru(e, t) {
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
function Pu(e, t) {
  const n = Math.atan2(t.y1 - t.y0, t.x1 - t.x0), r = 6 + t.width * 2;
  e.setLineDash([]), e.beginPath(), e.moveTo(t.x1, t.y1), e.lineTo(t.x1 - r * Math.cos(n - 0.45), t.y1 - r * Math.sin(n - 0.45)), e.moveTo(t.x1, t.y1), e.lineTo(t.x1 - r * Math.cos(n + 0.45), t.y1 - r * Math.sin(n + 0.45)), e.stroke();
}
function Du(e, t, n) {
  e.font = `${t.highlight ? "600 " : ""}11px system-ui, sans-serif`, e.textBaseline = "bottom";
  const r = e.measureText(t.text).width, s = 4, i = 15;
  let a = t.align === "center" ? t.x - r / 2 - s : t.align === "right" ? t.x - r - 2 * s : t.x;
  const o = t.y;
  e.fillStyle = n.labelBg, Fu(e, a, o - i, r + 2 * s, i, 3), e.fill(), e.fillStyle = t.color, e.fillRect(a, o - i, 2, i), e.fillStyle = n.labelFg, e.textAlign = "left", e.fillText(t.text, a + s, o - 2);
}
function Fu(e, t, n, r, s, i) {
  e.beginPath(), e.moveTo(t + i, n), e.arcTo(t + r, n, t + r, n + s, i), e.arcTo(t + r, n + s, t, n + s, i), e.arcTo(t, n + s, t, n, i), e.arcTo(t, n, t + r, n, i), e.closePath();
}
function Bu(e, t, n, r, s = {}, i = {}, a = 6) {
  const o = ar(s), l = Number.isFinite(i.scale) && i.scale > 0 ? i.scale : 1, c = a / l, u = co(e, t, o);
  for (let f = u.length - 1; f >= 0; f--) {
    const { p: d, faded: x } = u[f];
    if (!x && zu(d, n, r, c))
      return d.id;
  }
  return null;
}
function zu(e, t, n, r) {
  const s = (i) => Number(e[i]);
  switch (e.k) {
    case "point":
      return Math.hypot(t - s("x"), n - s("y")) <= r + (Number(e.r) > 0 ? Number(e.r) : 0);
    case "points": {
      const i = Lr(e.pts) || [];
      for (let a = 0; a < i.length; a += 2) if (Math.hypot(t - i[a], n - i[a + 1]) <= r) return !0;
      return !1;
    }
    case "line":
      return Qr(t, n, s("x0"), s("y0"), s("x1"), s("y1")) <= r;
    case "polyline": {
      const i = Lr(e.pts) || [];
      if (e.closed && i.length >= 6 && qu(t, n, i)) return !0;
      const a = i.length;
      for (let o = 0; o + 3 < a; o += 2) if (Qr(t, n, i[o], i[o + 1], i[o + 2], i[o + 3]) <= r) return !0;
      return !!(e.closed && a >= 4 && Qr(t, n, i[a - 2], i[a - 1], i[0], i[1]) <= r);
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
function ju(e, t, n) {
  const r = fo(e);
  return { x: (t - (e.offsetX || 0)) / r.s - 0.5, y: (n - (e.offsetY || 0)) / r.s - 0.5 };
}
function ct(e) {
  return !!e && typeof e == "object" && !Array.isArray(e) && !ArrayBuffer.isView(e);
}
function _i(e) {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}
function Wu(e) {
  return e < 0 ? 0 : e > 1 ? 1 : e;
}
function Lr(e) {
  if (!Array.isArray(e) || e.length % 2) return null;
  for (const t of e) if (!Number.isFinite(t)) return null;
  return e;
}
function Hu(e) {
  return Array.isArray(e) ? e.filter(Number.isFinite) : e === "dash" ? [6, 4] : e === "dot" ? [1.5, 3] : null;
}
function Qr(e, t, n, r, s, i) {
  const a = s - n, o = i - r, l = a * a + o * o, c = l > 0 ? Math.max(0, Math.min(1, ((e - n) * a + (t - r) * o) / l)) : 0;
  return Math.hypot(e - (n + c * a), t - (r + c * o));
}
function qu(e, t, n) {
  let r = !1;
  for (let s = 0, i = n.length - 2; s < n.length; i = s, s += 2) {
    const a = n[s], o = n[s + 1], l = n[i], c = n[i + 1];
    o > t != c > t && e < (l - a) * (t - o) / (c - o) + a && (r = !r);
  }
  return r;
}
const Uu = {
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
}, ho = `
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
`, Vu = `
  :host { position:absolute; inset:0; display:block; pointer-events:none; }
  :host([interactive]) canvas { pointer-events:auto; cursor:crosshair; }
  canvas { position:absolute; inset:0; width:100%; height:100%; display:block; }
  .legend { position:absolute; left:6px; top:6px; right:6px; pointer-events:none; }
` + ho;
var Le, Ce, _n, tr, Pt, Tt, nr, Jt, ae, mo, xr, wr, _s, _r, vo, bo;
class po extends HTMLElement {
  // an attached <xi-overlay-legend> (outside the image)
  constructor() {
    super();
    D(this, ae);
    D(this, Le, null);
    D(this, Ce, {});
    D(this, _n, null);
    D(this, tr, null);
    D(this, Pt, null);
    D(this, Tt, 0);
    D(this, nr, null);
    // legend: null = auto (collapsed below 520 px wide)
    D(this, Jt, null);
    const n = this.attachShadow({ mode: "open" }), r = document.createElement("style");
    r.textContent = Vu, this.canvas = document.createElement("canvas"), this.legendEl = document.createElement("div"), this.legendEl.className = "legend", this.legendEl.hidden = !0, this.legendEl.setAttribute("role", "toolbar"), this.legendEl.setAttribute("aria-label", "Overlay"), n.append(r, this.canvas, this.legendEl), this.canvas.addEventListener("click", (s) => B(this, ae, bo).call(this, s));
  }
  connectedCallback() {
    typeof ResizeObserver < "u" && !g(this, Pt) && (R(this, Pt, new ResizeObserver(() => this.render())), g(this, Pt).observe(this)), this.render();
  }
  disconnectedCallback() {
    var n;
    (n = g(this, Pt)) == null || n.disconnect(), R(this, Pt, null);
  }
  attributeChangedCallback() {
    this.render();
  }
  set overlay(n) {
    R(this, Le, n && Array.isArray(n.groups) ? n : lo(n)), this.render();
  }
  get overlay() {
    return g(this, Le);
  }
  set frame(n) {
    this.overlay = n;
  }
  set target(n) {
    R(this, tr, n == null ? null : String(n)), this.render();
  }
  get target() {
    var n;
    return g(this, tr) ?? this.getAttribute("target") ?? ((n = Xn(g(this, Le))) == null ? void 0 : n.target) ?? null;
  }
  set options(n) {
    R(this, Ce, { ...n || {} }), this.render();
  }
  get options() {
    return { ...g(this, Ce), layers: { ...g(this, Ce).layers || {} }, roles: { ...g(this, Ce).roles || {} } };
  }
  setOptions(n = {}) {
    const r = { ...g(this, Ce), ...n };
    n.layers && (r.layers = { ...g(this, Ce).layers || {}, ...n.layers }), n.roles && (r.roles = { ...g(this, Ce).roles || {}, ...n.roles }), R(this, Ce, r), this.render();
  }
  set view(n) {
    R(this, _n, n || null), this.render();
  }
  get view() {
    return B(this, ae, wr).call(this);
  }
  describe() {
    return Au(g(this, Le), this.target, B(this, ae, xr).call(this));
  }
  /** Render the legend into an external <xi-overlay-legend> instead of over the
   *  image, so it can never cover prims or labels. null = back inside. */
  attachLegend(n) {
    R(this, Jt, n || null), this.render();
  }
  get externalLegend() {
    return g(this, Jt);
  }
  hitTest(n, r) {
    if (!g(this, Le)) return null;
    const s = this.getBoundingClientRect(), i = B(this, ae, wr).call(this), a = ju(i, n - s.left, r - s.top);
    return Bu(g(this, Le), this.target, a.x, a.y, B(this, ae, xr).call(this), i);
  }
  render() {
    if (g(this, Tt)) return;
    const n = () => {
      R(this, Tt, 0), B(this, ae, _r).call(this), B(this, ae, _s).call(this);
    };
    typeof requestAnimationFrame == "function" && this.isConnected ? R(this, Tt, requestAnimationFrame(n)) : n();
  }
  /** Synchronous paint (tests / screenshots). Returns { drawn, skipped }. */
  paintNow() {
    return g(this, Tt) && (cancelAnimationFrame == null || cancelAnimationFrame(g(this, Tt)), R(this, Tt, 0)), B(this, ae, _r).call(this), B(this, ae, _s).call(this);
  }
}
Le = new WeakMap(), Ce = new WeakMap(), _n = new WeakMap(), tr = new WeakMap(), Pt = new WeakMap(), Tt = new WeakMap(), nr = new WeakMap(), Jt = new WeakMap(), ae = new WeakSet(), mo = function() {
  const n = { ...Ur };
  if (typeof getComputedStyle != "function" || !this.isConnected) return n;
  const r = getComputedStyle(this);
  for (const [s, i] of Object.entries(Uu)) {
    const a = r.getPropertyValue(i).trim();
    a && (n[s] = a);
  }
  return n;
}, xr = function() {
  return ar({ ...g(this, Ce), palette: { ...B(this, ae, mo).call(this), ...g(this, Ce).palette || {} } });
}, wr = function() {
  const n = this.clientWidth || 0, r = this.clientHeight || 0;
  if (g(this, _n)) return { width: n, height: r, ...g(this, _n) };
  const s = Xn(g(this, Le), this.target);
  return { scale: s && s.w > 0 && n > 0 ? n / s.w : 1, offsetX: 0, offsetY: 0, width: n, height: r };
}, _s = function() {
  var d;
  const n = this.canvas, r = this.clientWidth, s = this.clientHeight, i = typeof devicePixelRatio == "number" && devicePixelRatio > 0 ? devicePixelRatio : 1, a = Math.max(1, Math.round(r * i)), o = Math.max(1, Math.round(s * i));
  n.width !== a && (n.width = a), n.height !== o && (n.height = o);
  const l = (d = n.getContext) == null ? void 0 : d.call(n, "2d");
  if (!l) return { drawn: 0, skipped: 0 };
  if (l.setTransform(1, 0, 0, 1, 0, 0), l.clearRect(0, 0, n.width, n.height), !g(this, Le)) return { drawn: 0, skipped: 0 };
  l.setTransform(i, 0, 0, i, 0, 0);
  const c = B(this, ae, xr).call(this), u = B(this, ae, wr).call(this);
  if (!g(this, Jt) && !this.legendEl.hidden && this.legendEl.getBoundingClientRect) {
    const x = this.getBoundingClientRect(), p = this.legendEl.getBoundingClientRect(), m = [...this.legendEl.children].map((b) => b.getBoundingClientRect());
    p.width > 0 && (u.reserve = m.map((b) => ({ x: b.left - x.left, y: b.top - x.top, w: b.width, h: b.height })));
  }
  const f = Mu(g(this, Le), this.target, c, u);
  return Lu(l, f.ops, c.palette), this.dataset.drawn = String(f.drawn), this.dataset.skipped = String(f.skipped), { drawn: f.drawn, skipped: f.skipped };
}, _r = function() {
  const n = g(this, Jt);
  n && (this.legendEl.hidden = !0, this.legendEl.replaceChildren());
  const r = n ? n.container : this.legendEl;
  if (r.hidden = !n && !this.hasAttribute("legend") || !g(this, Le), n && (n.hidden = r.hidden), r.hidden) {
    r.replaceChildren();
    return;
  }
  const s = n || this, i = this.describe(), a = g(this, Ce), o = (f, d, x, p, m) => {
    const b = document.createElement("button");
    if (b.type = "button", b.className = f, b.setAttribute("aria-pressed", String(!!x)), m) {
      const w = document.createElement("i");
      w.style.background = m, b.append(w);
    }
    return b.append(d), b.addEventListener("click", (w) => {
      w.stopPropagation(), p(), B(this, ae, vo).call(this);
    }), b;
  }, l = g(this, nr) ?? (s.clientWidth === 0 || s.clientWidth >= 520), c = document.createElement("button");
  if (c.type = "button", c.className = "sum", c.setAttribute("aria-expanded", String(l)), c.title = l ? "Hide overlay options" : "Show overlay options", c.append(`${i.objects.length} obj`), i.status.ng) {
    const f = document.createElement("b");
    f.className = "ng", f.textContent = ` · ${i.status.ng} NG`, c.append(f);
  }
  a.ngOnly && !l && c.append(" · NG only"), c.append(l ? " ◂" : " ▸"), c.addEventListener("click", (f) => {
    f.stopPropagation(), R(this, nr, !l), B(this, ae, _r).call(this);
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
  r.replaceChildren(...u);
}, vo = function() {
  this.dispatchEvent(new CustomEvent("overlay-options", { detail: { options: this.options }, bubbles: !0, composed: !0 }));
}, bo = function(n) {
  var s;
  if (!this.hasAttribute("interactive")) return;
  const r = this.hitTest(n.clientX, n.clientY);
  this.setOptions({ highlight: r !== null && r === g(this, Ce).highlight ? null : r }), this.dispatchEvent(new CustomEvent("overlay-pick", {
    detail: { id: r, seq: (s = g(this, Le)) == null ? void 0 : s.seq, x: n.clientX, y: n.clientY },
    bubbles: !0,
    composed: !0
  }));
}, te(po, "observedAttributes", ["target", "legend"]);
var Dt;
class Xu extends HTMLElement {
  constructor() {
    super();
    D(this, Dt, null);
    const n = this.attachShadow({ mode: "open" }), r = document.createElement("style");
    r.textContent = ":host{display:block}:host([hidden]){display:none}" + ho, this.container = document.createElement("div"), this.container.className = "legend", this.container.setAttribute("role", "toolbar"), this.container.setAttribute("aria-label", "Overlay"), n.append(r, this.container);
  }
  set layer(n) {
    var r, s;
    g(this, Dt) !== n && ((r = g(this, Dt)) == null || r.attachLegend(null), R(this, Dt, n || null), (s = g(this, Dt)) == null || s.attachLegend(this));
  }
  get layer() {
    return g(this, Dt);
  }
}
Dt = new WeakMap();
typeof customElements < "u" && !customElements.get("xi-overlay-legend") && customElements.define("xi-overlay-legend", Xu);
typeof customElements < "u" && !customElements.get("xi-overlay-layer") && customElements.define("xi-overlay-layer", po);
var Gu = /* @__PURE__ */ re('<span class="ico svelte-1v6o256" aria-hidden="true"> </span>'), Yu = /* @__PURE__ */ re("<button><!> <!></button>");
const Ku = {
  hash: "svelte-1v6o256",
  code: ".xi-button.svelte-1v6o256 {display:inline-flex;align-items:center;gap:0.4em;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.35em 0.9em;border:1px solid transparent;border-radius:var(--xi-radius, 3px);background:var(--xi-btn-bg, #3b82f6);color:var(--xi-btn-fg, #fff);cursor:pointer;}.xi-button.svelte-1v6o256:hover {background:var(--xi-btn-hover-bg, #2f6fe0);}.xi-button.svelte-1v6o256:focus-visible {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:2px;}.xi-button.secondary.svelte-1v6o256 {background:var(--xi-btn-secondary-bg, #444);color:var(--xi-btn-secondary-fg, #fff);}.xi-button.secondary.svelte-1v6o256:hover {background:var(--xi-btn-secondary-hover-bg, #4f4f4f);}.xi-button.svelte-1v6o256:disabled {opacity:0.5;cursor:default;}.ico.svelte-1v6o256 {font-size:0.9em;line-height:1;}"
};
function Ju(e, t) {
  be(t, !0), we(e, Ku);
  let n = I(t, "secondary", 7, !1), r = I(t, "disabled", 7, !1), s = I(t, "icon", 7, "");
  const i = { add: "＋", play: "▶", "debug-stop": "■", stop: "■" }, a = /* @__PURE__ */ Ht(() => s() ? i[s()] ?? "" : "");
  var o = {
    get secondary() {
      return n();
    },
    set secondary(x = !1) {
      n(x), O();
    },
    get disabled() {
      return r();
    },
    set disabled(x = !1) {
      r(x), O();
    },
    get icon() {
      return s();
    },
    set icon(x = "") {
      s(x), O();
    }
  }, l = Yu();
  let c;
  var u = W(l);
  {
    var f = (x) => {
      var p = Gu(), m = W(p, !0);
      z(p), Q(() => fe(m, P(a))), ee(x, p);
    };
    gt(u, (x) => {
      P(a) && x(f);
    });
  }
  var d = Z(u, 2);
  return Ja(d, t, "default", {}), z(l), Q(() => {
    c = Us(l, 1, "xi-button svelte-1v6o256", null, c, { secondary: n() }), l.disabled = r();
  }), ee(e, l), ge(o);
}
customElements.define("xi-button", _e(
  Ju,
  {
    secondary: { reflect: !0, type: "Boolean" },
    disabled: { reflect: !0, type: "Boolean" },
    icon: {}
  },
  ["default"],
  [],
  { mode: "open" }
));
var Zu = /* @__PURE__ */ re("<span><!></span>");
const Qu = {
  hash: "svelte-e9efnj",
  code: ".xi-badge.svelte-e9efnj {display:inline-flex;align-items:center;font:var(--xi-font, 11px system-ui, sans-serif);font-size:0.85em;line-height:1;padding:0.2em 0.55em;border-radius:var(--xi-radius, 3px);background:var(--xi-badge-bg, #4d4d4d);color:var(--xi-badge-fg, #fff);white-space:nowrap;}.xi-badge.counter.svelte-e9efnj {border-radius:999px;padding:0.2em 0.6em;}"
};
function ef(e, t) {
  be(t, !0), we(e, Qu);
  let n = I(t, "variant", 7, "");
  var r = {
    get variant() {
      return n();
    },
    set variant(o = "") {
      n(o), O();
    }
  }, s = Zu();
  let i;
  var a = W(s);
  return Ja(a, t, "default", {}), z(s), Q(() => i = Us(s, 1, "xi-badge svelte-e9efnj", null, i, { counter: n() === "counter" })), ee(e, s), ge(r);
}
customElements.define("xi-badge", _e(ef, { variant: { reflect: !0 } }, ["default"], [], { mode: "open" }));
var tf = /* @__PURE__ */ re('<div class="xi-trace svelte-1m1z2sd"><span class="lbl"> </span> <canvas class="svelte-1m1z2sd"></canvas> <span class="val svelte-1m1z2sd"> </span></div>');
const nf = {
  hash: "svelte-1m1z2sd",
  code: ".xi-trace.svelte-1m1z2sd {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}canvas.svelte-1m1z2sd {width:120px;height:28px;display:block;}.val.svelte-1m1z2sd {min-width:3em;text-align:right;font-variant-numeric:tabular-nums;}"
};
function rf(e, t) {
  be(t, !0), we(e, nf);
  let n = I(t, "key", 7, ""), r = I(t, "label", 7, ""), s = I(t, "max", 7, 60);
  const i = t.$$host;
  let a, o = /* @__PURE__ */ et(null), l = /* @__PURE__ */ et(Ct([]));
  function c() {
    if (!a) return;
    const v = a.getContext && a.getContext("2d");
    if (!v) return;
    const y = a.width = a.clientWidth || 120, _ = a.height = a.clientHeight || 28;
    if (v.clearRect(0, 0, y, _), P(l).length < 2) return;
    const k = Math.min(...P(l)), C = Math.max(...P(l)), E = C - k || 1;
    v.beginPath(), P(l).forEach((M, T) => {
      const S = T / (P(l).length - 1) * (y - 2) + 1, A = _ - 2 - (M - k) / E * (_ - 4);
      T ? v.lineTo(S, A) : v.moveTo(S, A);
    }), v.strokeStyle = getComputedStyle(i).getPropertyValue("--xi-accent") || "#3b82f6", v.lineWidth = 1.5, v.stroke();
  }
  function u(v) {
    const y = v && v[n()];
    y && (je(o, y.value, !0), typeof y.value == "number" && Number.isFinite(y.value) && (je(l, [...P(l), y.value].slice(-s()), !0), c()), i.dispatchEvent(new CustomEvent("sample", { detail: { value: y.value }, bubbles: !0, composed: !0 })));
  }
  Hr(() => {
    i.update = u, Object.defineProperty(i, "latest", { get: () => P(o), configurable: !0 }), Object.defineProperty(i, "history", { get: () => P(l).slice(), configurable: !0 }), c();
  });
  const f = (v) => v == null ? "—" : typeof v == "number" ? Number.isInteger(v) ? v : v.toFixed(3) : String(v);
  var d = {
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
  }, x = tf(), p = W(x), m = W(p, !0);
  z(p);
  var b = Z(p, 2);
  Xs(b, (v) => a = v, () => a);
  var w = Z(b, 2), h = W(w, !0);
  return z(w), z(x), Q(
    (v) => {
      fe(m, r() || n()), fe(h, v);
    },
    [() => f(P(o))]
  ), ee(e, x), ge(d);
}
customElements.define("xi-trace", _e(rf, { key: {}, label: {}, max: { type: "Number" } }, [], [], { mode: "open" }));
function ke(e, t) {
  this.b = e, this.o = t || 0, this.dv = new DataView(e.buffer, e.byteOffset, e.byteLength);
}
ke.prototype.u8 = function() {
  return this.b[this.o++];
};
ke.prototype.u16 = function() {
  const e = this.dv.getUint16(this.o, !1);
  return this.o += 2, e;
};
ke.prototype.u32 = function() {
  const e = this.dv.getUint32(this.o, !1);
  return this.o += 4, e;
};
ke.prototype.u64 = function() {
  const e = this.dv.getUint32(this.o, !1), t = this.dv.getUint32(this.o + 4, !1);
  return this.o += 8, e * 4294967296 + t;
};
ke.prototype.str = function(e) {
  const t = new TextDecoder().decode(this.b.subarray(this.o, this.o + e));
  return this.o += e, t;
};
ke.prototype.bin = function(e) {
  const t = this.b.subarray(this.o, this.o + e);
  return this.o += e, t;
};
ke.prototype.i8 = function() {
  const e = this.dv.getInt8(this.o);
  return this.o += 1, e;
};
ke.prototype.i16 = function() {
  const e = this.dv.getInt16(this.o, !1);
  return this.o += 2, e;
};
ke.prototype.i32 = function() {
  const e = this.dv.getInt32(this.o, !1);
  return this.o += 4, e;
};
ke.prototype.i64 = function() {
  const e = this.dv.getInt32(this.o, !1), t = this.dv.getUint32(this.o + 4, !1);
  return this.o += 8, e * 4294967296 + t;
};
ke.prototype.f32 = function() {
  const e = this.dv.getFloat32(this.o, !1);
  return this.o += 4, e;
};
ke.prototype.f64 = function() {
  const e = this.dv.getFloat64(this.o, !1);
  return this.o += 8, e;
};
ke.prototype.arr = function(e) {
  const t = new Array(e);
  for (let n = 0; n < e; n++) t[n] = this.read();
  return t;
};
ke.prototype.map = function(e) {
  const t = {};
  for (let n = 0; n < e; n++) {
    const r = this.read();
    t[r] = this.read();
  }
  return t;
};
ke.prototype.read = function() {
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
const sf = 8;
function af(e) {
  if (!(e instanceof Uint8Array) || e.length < 8) throw new Error("blob too short");
  if (e[0] !== 88 || e[1] !== 66 || e[2] !== 68 || e[3] !== 49) throw new Error("bad blob magic");
  const t = (e[4] | e[5] << 8 | e[6] << 16 | e[7] << 24) >>> 0;
  if (8 + t > e.length) throw new Error("blob desc_len overrun");
  const n = 8 + t + 63 & -64;
  if (n > e.length) throw new Error("blob payload_off out of range");
  const r = e.subarray(8, 8 + t), s = new ke(r, 0).read();
  if (!s || typeof s != "object") throw new Error("blob descriptor is not a map");
  return { t: s.t, desc: s, descBytes: r, payload: e.subarray(n) };
}
function of(e) {
  const t = e && e.frame || {}, n = {}, r = [], s = [];
  for (const i in t) {
    const a = t[i];
    if (!Array.isArray(a) || a.length !== 2) continue;
    const o = a[0], l = a[1];
    if (o !== sf) {
      n[i] = l;
      continue;
    }
    if (l instanceof Uint8Array) {
      let c;
      try {
        c = af(l);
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
function go(e) {
  if (!e || e.length < 5 || e[0] !== 88 || e[1] !== 69 || e[2] !== 88 || e[3] !== 49) return null;
  let t;
  try {
    t = new ke(e, 4).read();
  } catch (n) {
    return console.warn("XEX1 decode failed", n), null;
  }
  return t && t.v === 3 ? of(t) : t;
}
const ki = ["ran", "ok", "ng", "error"], lf = "<async>", cf = "<root>", Ei = (e, t) => `${e}:${t | 0}`;
function uf(e) {
  const t = e.files || [], n = (e.scopes || []).map(([m, b], w) => ({ i: w, name: m, parent: b < 0 ? null : b })), r = (m) => {
    const b = [];
    for (let w = m; w != null && w >= 0; w = n[w].parent) b.unshift(n[w]);
    return b;
  };
  for (const m of n)
    m.chain = r(m.i), m.tpl = m.chain.map((b) => b.name).join("/");
  const s = (e.sites || []).map(([m, b, w, h], v) => ({
    i: v,
    f: t[m],
    l: b,
    name: w,
    scope: h < 0 ? null : h,
    key: Ei(t[m], b),
    dup: 1
  })), i = /* @__PURE__ */ new Map();
  for (const m of s) {
    const b = `${m.scope}|${m.name}`;
    i.has(b) || i.set(b, []), i.get(b).push(m);
  }
  for (const m of i.values())
    m.sort((b, w) => b.f < w.f ? -1 : b.f > w.f ? 1 : b.l - w.l), m.forEach((b, w) => {
      b.dup = w + 1;
    });
  const a = (m) => m.dup > 1 ? `${m.name}#${m.dup}` : m.name;
  for (const m of s) {
    const b = m.scope == null ? [] : n[m.scope].chain;
    m.tpl = [...b.map((w) => w.name), a(m)].join("/");
  }
  const o = (m, b) => m == null ? "" : n[m].chain.map((w, h) => w.name === lf ? w.name : `${w.name}[${b[h]}]`).join("/") + "/", l = (e.steps || []).map(([m, b, w, h, v, y], _) => {
    const k = s[m], C = o(k.scope, b);
    return {
      i: _,
      site: m,
      siteKey: k.key,
      f: k.f,
      l: k.l,
      name: k.name,
      tpl: k.tpl,
      chain: b,
      k: w,
      t0: h,
      dt: v,
      s: ki[y] ?? "ran",
      path: C + a(k) + (w > 1 ? `~${w}` : ""),
      prefix: C
    };
  }), c = (e.csites || []).map(([m, b, w, h, v], y) => ({ i: y, f: t[m], l: b, name: w, code: h, unit: v, key: Ei(t[m], b) })), u = (e.checks || []).map(([m, b, w, h, v, y], _) => {
    const k = c[m], C = l[b];
    return {
      i: _,
      csite: m,
      siteKey: k.key,
      step: b,
      name: k.name,
      code: k.code,
      unit: k.unit,
      v: w,
      op: h,
      lim: v ?? void 0,
      ok: !!y,
      path: `${C ? C.path : cf}:${k.name}`
    };
  }), f = (e.vals || []).map(([m, b, w]) => {
    var h;
    return { step: m, path: (h = l[m]) == null ? void 0 : h.path, k: b, v: w };
  }), d = (e.shows || []).map(([m, b, w, h, v]) => {
    var y;
    return { step: m, path: (y = l[m]) == null ? void 0 : y.path, k: b, t: w, w: h, h: v };
  }), x = (e.iters || []).map(([m, b, w, h]) => ({
    scope: m,
    tpl: n[m].tpl,
    chain: b,
    label: w ?? null,
    s: ki[h] ?? "ran",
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
    sites: s,
    csites: c,
    steps: l,
    checks: u,
    vals: f,
    shows: d,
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
const yo = "xi.steps";
function ff(e) {
  if (typeof e == "string")
    try {
      const t = JSON.parse(e);
      return t && t.schema === "xi.trace/1" ? df(t) : !t || t.v !== 1 || !Array.isArray(t.steps) ? void 0 : t;
    } catch {
      return;
    }
}
function df(e) {
  const t = uf(e), n = [...t.steps].sort((s, i) => s.t0 - i.t0 || s.i - i.i).map((s) => {
    const i = { p: s.path, f: s.f, l: s.l, s: s.s === "ng" || s.s === "error" ? "ng" : "ok" };
    return s.s === "error" && (i.x = 1), i;
  }), r = { v: 1, run: t.run, steps: n };
  return t.crashed && (r.x = 1), t.trunc && (r.trunc = 1), r;
}
function hf(e) {
  return ff(e && e.trace);
}
const pf = [88, 69, 88, 49];
function mf(e, t = yo) {
  let n;
  if (e instanceof Uint8Array) n = e;
  else if (e instanceof ArrayBuffer) n = new Uint8Array(e);
  else if (e && ArrayBuffer.isView(e)) n = new Uint8Array(e.buffer, e.byteOffset, e.byteLength);
  else return;
  if (n.length < 8) return;
  for (let s = 0; s < 4; s++) if (n[s] !== pf[s]) return;
  if (!vf(n.subarray(0, 512), t)) return;
  let r;
  try {
    r = go(n);
  } catch {
    return;
  }
  if (!(!r || r.channel !== t))
    return hf(r.values);
}
function vf(e, t) {
  const n = t.length;
  e: for (let r = 0; r + n <= e.length; r++) {
    for (let s = 0; s < n; s++) if (e[r + s] !== t.charCodeAt(s)) continue e;
    return !0;
  }
  return !1;
}
const xo = (e) => String(e || "").replace(/\\/g, "/").toLowerCase(), wo = (e) => {
  const t = String(e || "").replace(/\\/g, "/");
  return t.slice(t.lastIndexOf("/") + 1);
}, bf = (e, t) => `${xo(e)}:${t | 0}`;
function ks(e) {
  return e && e.x === 1 ? e.steps.find((t) => t.x === 1) : void 0;
}
class gf {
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
    const n = xo(t);
    return this.files.has(n) || this.files.set(n, this.files.size), this.files.get(n);
  }
  _site(t, n, r, s = !1) {
    const i = String(t ?? ""), a = r | 0, o = bf(n, a);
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
    return ks(this.crash);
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
      base: wo(s.file),
      line: s.line,
      sites: s.sites.size,
      status: t.get(s.path) || "none",
      threw: n.has(s.path)
    }));
  }
}
const yf = "zh-TW";
function Vr(e) {
  return /^zh\b/i.test(String(e || "").trim()) ? "zh-TW" : "en";
}
const xf = {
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
}, wf = {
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
}, Ti = { "zh-TW": xf, en: wf }, _f = (e) => e === "zh-TW" || e === "en" ? e : Vr(e), kf = (e) => e && typeof e == "object" && typeof e.key == "string";
function rt(e, t, n) {
  const r = _f(e), s = Ti[r][t] ?? Ti[yf][t];
  return s == null ? t : n ? s.replace(/\{(\w+)\}/g, (i, a) => {
    if (!(a in n)) return i;
    const o = n[a];
    return kf(o) ? rt(r, o.key, o.args) : String(o ?? "");
  }) : s;
}
const Ci = /* @__PURE__ */ new WeakMap(), Es = (e) => {
  const t = e && e.ws;
  if (!t) return "";
  let n = Ci.get(t);
  return n || (n = "web-" + Math.random().toString(36).slice(2), Ci.set(t, n)), n;
};
let Ef = 0;
const Tf = () => Math.random().toString(36).slice(2, 10), Cf = `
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
`, Nf = { ok: "✓", ng: "✕", none: "–" };
class Sf extends HTMLElement {
  static get observedAttributes() {
    return ["lang"];
  }
  attributeChangedCallback(t, n, r) {
    t === "lang" && n !== r && (this._builtVersion = -1, this._schedule());
  }
  /** The UI language: the `lang` attribute, else navigator.language (zh-* → zh-TW, else en). */
  get locale() {
    return Vr(this.getAttribute("lang") || globalThis.navigator && globalThis.navigator.language || "en");
  }
  _t(t, n) {
    return rt(this.locale, t, n);
  }
  constructor() {
    super(), this._model = new gf(), this._offs = [], this._client = null, this._owner = "xi-step-map#" + ++Ef + "-" + Tf(), this._subscribedOn = null, this._conn = "none", this._stale = !1, this._note = null, this._builtVersion = -1, this._btns = /* @__PURE__ */ new Map(), this._raf = 0;
    const t = this.attachShadow({ mode: "open" });
    t.innerHTML = `<style>${Cf}</style><div class="wrap">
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
    return this.getAttribute("channel") || yo;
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
          session: Es(t)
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
      session: Es(t)
    })).catch(() => {
    }));
  }
  // ---- data ----------------------------------------------------------------
  /** A raw binary frame; returns true when it was an xi.steps trace. */
  feedFrame(t) {
    const n = mf(t, this.channel);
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
    for (const f of r) {
      const d = this._btns.get(f.key);
      if (!d) continue;
      d.className = `node ${f.status}` + (f.threw ? " threw" : ""), d.querySelector(".ic").textContent = Nf[f.status];
      const x = this._t(`hmi.${f.status}`) + (f.threw ? this._t("hmi.threw") : "");
      d.title = `${f.path} — ${x}
${f.file}:${f.line}`, d.setAttribute("aria-label", `${f.path}: ${x}`);
    }
    const s = n ? n.steps.filter((f) => f.s === "ng" && f.x !== 1).length : 0, i = ks(n), a = (f, d) => this._t(f, d);
    this._runEl.textContent = n ? a("hmi.run", { run: n.run, n: n.steps.length }) + (n.x === 1 ? i ? a("hmi.threwIn", { step: i.p }) : a("hmi.threwBefore") : s ? a("hmi.ngCount", { n: s }) : a("hmi.allOk")) : a("hmi.noRun");
    const o = this._stale ? this._conn === "open" ? ["stale", "staleWaiting"] : ["down", "downStale"] : this._conn === "closed" ? ["down", "down"] : this._conn === "open" ? n ? ["live", "live"] : ["waiting", "waiting"] : n ? ["live", "fed"] : ["waiting", this._client ? "connecting" : "noSource"];
    this._pill.className = `pill ${o[0]}`, this._pill.textContent = a(`hmi.pill.${o[1]}`), this._wrap.classList.toggle("stale", this._stale);
    const l = this._note ? a(this._note.key, this._note.args) : "";
    this._noteEl.textContent = l + (n && n.trunc ? (l ? " · " : "") + a("hmi.trunc") : "");
    const c = t.bannerCrash(), u = ks(c);
    this._crashEl.classList.toggle("on", !!c), this._crashEl.textContent = c ? a("hmi.crash", { run: c.run, where: u ? a("hmi.crashIn", { step: u.p, file: wo(u.f), line: u.l }) : a("hmi.threwBefore") }) : "";
  }
  _build(t) {
    this._builtVersion = this._model.version, this._btns.clear();
    const n = this.ownerDocument || document;
    if (this._body.replaceChildren(), !t.length) {
      const i = n.createElement("div");
      i.className = "empty", i.innerHTML = this._t("hmi.empty", { channel: Ni(this.channel), sink: Ni(this.sink) }), this._body.appendChild(i);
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
const Ni = (e) => String(e).replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
customElements.get("xi-step-map") || customElements.define("xi-step-map", Sf);
const Af = 4003, Mf = /\d+\.\d+\.\d+/, _o = /single-client-busy|connection-limit/i;
function Si(e, t) {
  const n = e && typeof e.code == "number" ? e.code : null, r = e && e.reason || "";
  return t && t.busy ? { busy: !0, code: n, reason: t.reason || "connection-limit" } : n === Af || _o.test(r) ? { busy: !0, code: n, reason: r || "connection-limit" } : { busy: !1, code: n, reason: r };
}
class Pd {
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
        const f = u && u.headers && u.headers["x-xi-reason"];
        a = {
          statusCode: u && u.statusCode,
          reason: f,
          busy: u && u.statusCode === 503 && _o.test(f || "")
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
        const u = Si(c, a);
        this._emit("close", u);
        const f = new Error(u.busy ? "single-client-busy: the backend has no free connection slot" : "connection failed before open");
        f.busy = u.busy, f.reason = u.reason, f.code = u.code, f.beforeOpen = !0, r(f);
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
        this._emit("close", Si(c, a));
      }, s.onopen = async () => {
        i = !0, this._emit("open", { url: this.url });
        try {
          if (t.checkVersion) {
            const c = await this.cmd("version"), u = c && c.version, f = t.checkVersion === !0 ? Mf : t.checkVersion;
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
class Dd {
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
      label: rt(t, "seat.control"),
      button: !1,
      buttonText: "",
      confirm: null,
      tooltip: rt(t, "seat.tip.control")
    } : {
      visible: !0,
      kind: "observer",
      label: rt(t, "seat.observer"),
      button: !0,
      buttonText: rt(t, "seat.take"),
      confirm: this.heldByOther ? rt(t, "seat.confirm") : null,
      tooltip: rt(t, "seat.tip.observer")
    } : { visible: !1, kind: "unknown", label: "", button: !1, buttonText: "", confirm: null, tooltip: "" };
  }
}
function $f(e) {
  return e && typeof e == "object" && !Array.isArray(e) ? { ...e, type: "status" } : { type: "status", value: e };
}
function Of(e) {
  return !!(e && e.type === "exchange" && e.cmd);
}
const Ai = "__xi_vscode_state__";
function If(e = {}) {
  const { client: t, instance: n, onSend: r } = e, s = e.win || globalThis;
  if (!t || typeof t.exchange != "function")
    throw new Error("createVsCodeApi: opts.client needs an exchange(instance, cmd) method");
  if (!n) throw new Error("createVsCodeApi: opts.instance (the panel's instance id) is required");
  return {
    // The panel's ONLY outbound channel. Non-exchange messages are ignored (the
    // real host bridge only forwards exchange; other verbs are host details).
    postMessage(i) {
      if (Of(i)) {
        if (r)
          try {
            r(i.cmd);
          } catch {
          }
        Promise.resolve().then(() => t.exchange(n, i.cmd)).then((a) => s.postMessage($f(a), "*")).catch((a) => s.postMessage({ type: "status", error: String(a && a.message || a) }, "*"));
      }
    },
    getState() {
      try {
        const i = s.sessionStorage && s.sessionStorage.getItem(Ai);
        return i ? JSON.parse(i) : null;
      } catch {
        return null;
      }
    },
    setState(i) {
      try {
        s.sessionStorage && s.sessionStorage.setItem(Ai, JSON.stringify(i));
      } catch {
      }
      return i;
    }
  };
}
function Fd(e = {}) {
  const t = e.win || globalThis, n = If(e), r = t.acquireVsCodeApi;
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
const Mi = [1, 0, 0, 0, 1, 0];
function qn([e, t, n, r, s, i], [a, o]) {
  return [e * a + t * o + n, r * a + s * o + i];
}
function ko(e) {
  if (!Array.isArray(e) || e.length !== 6 || !e.every(Number.isFinite)) return null;
  const [t, n, r, s, i, a] = e, o = t * i - n * s;
  if (!o || !Number.isFinite(o)) return null;
  const l = [i / o, -n / o, (n * a - i * r) / o, -s / o, t / o, (s * r - t * a) / o];
  return l.every(Number.isFinite) ? l : null;
}
function Lf({ follow: e, target: t = "frame" }, n, r) {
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
      var f;
      return (u == null ? void 0 : u.target) === r && ((f = u.space) == null ? void 0 : f.id) === "template" && u.space.parent === r;
    })) == null ? void 0 : o.space.to_parent;
  }
  return ko(i) ? i : null;
}
const Ks = {
  rect: ["x", "y", "w", "h"],
  rrect: ["cx", "cy", "w", "h", "a"],
  circle: ["cx", "cy", "r"],
  line: ["x0", "y0", "x1", "y1"],
  point: ["x", "y"]
};
function Eo(e) {
  var t;
  if (e.shape === "poly") {
    const n = e.pts;
    if (n.length < 6 || n.length % 2 || !n.every(Number.isFinite)) return !1;
    let r = 0;
    for (let s = 0, i = n.length - 2; s < n.length; i = s, s += 2)
      r += n[i] * n[s + 1] - n[s] * n[i + 1];
    return Number.isFinite(r) && r !== 0;
  }
  return (t = Ks[e.shape]) != null && t.every((n) => Number.isFinite(e[n])) ? e.shape === "line" ? e.x0 !== e.x1 || e.y0 !== e.y1 : e.shape === "circle" ? e.r > 0 : e.shape === "point" || e.w > 0 && e.h > 0 : !1;
}
const Ts = ([e, t], n) => [e * Math.cos(n) - t * Math.sin(n), e * Math.sin(n) + t * Math.cos(n)], Gn = ([e, t], [n, r]) => [e + n, t + r], kr = ([e, t], [n, r]) => [e - n, t - r], To = ([e, t], [n, r]) => [(e + n) / 2, (t + r) / 2], Cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
function Co(e) {
  switch (e.shape) {
    case "point":
      return [[e.x, e.y]];
    case "line":
      return [[e.x0, e.y0], [e.x1, e.y1]];
    case "poly":
      return Array.from({ length: e.pts.length / 2 }, (t, n) => e.pts.slice(2 * n, 2 * n + 2));
    case "circle":
      return Array.from({ length: 128 }, (t, n) => Gn([e.cx, e.cy], Ts([e.r, 0], Math.PI * n / 64)));
    default: {
      const t = e.shape === "rect" ? [e.x + e.w / 2, e.y + e.h / 2] : [e.cx, e.cy];
      return Cs.map(([n, r]) => Gn(t, Ts([n * e.w / 2, r * e.h / 2], e.a ?? 0)));
    }
  }
}
function $i(e, t, n) {
  const r = Co(e).map((o) => qn(t, o)), s = e.shape === "circle" || e.shape === "rrect" ? qn(t, [e.cx, e.cy]) : r.reduce(Gn, [0, 0]).map((o) => o / r.length), i = { move: s };
  e.shape === "circle" ? i.radius = r[0] : e.shape !== "point" && r.forEach((o, l) => i[l] = o);
  let a;
  if (e.shape === "rrect") {
    const o = To(r[0], r[1]), l = kr(o, s);
    i.rotate = Gn(o, l.map((c) => c * 26 / (n * Math.hypot(...l)))), a = [...o, ...i.rotate];
  }
  return { points: r, handles: i, stem: a };
}
function Oi(e, t, n, r, s) {
  if (n[0] === r[0] && n[1] === r[1]) return e;
  const i = ko(s), a = kr(qn(i, r), qn(i, n)), o = { ...e };
  if (t === "move")
    if (e.shape === "poly") o.pts = e.pts.map((l, c) => l + a[c % 2]);
    else for (const l of Ks[e.shape])
      l.includes("x") && (o[l] += a[0]), l.includes("y") && (o[l] += a[1]);
  else if (t === "rotate") {
    const l = (c) => {
      const [u, f] = kr(qn(i, c), [e.cx, e.cy]);
      return Math.atan2(f, u);
    };
    o.a += l(r) - l(n);
  } else if (t === "radius")
    o.r = Math.hypot(e.r + a[0], a[1]);
  else {
    const l = Number(t), c = Co(e), u = Gn(c[l], a);
    if (e.shape === "poly")
      o.pts = [...e.pts], o.pts.splice(2 * l, 2, ...u);
    else if (e.shape === "line")
      [o["x" + l], o["y" + l]] = u;
    else {
      const f = c[(l + 2) % 4], [d, x] = Ts(kr(u, f), -(e.a ?? 0));
      o.w = d * Cs[l][0], o.h = x * Cs[l][1];
      const [p, m] = To(u, f);
      e.shape === "rect" ? (o.x = p - o.w / 2, o.y = m - o.h / 2) : (o.cx = p, o.cy = m);
    }
  }
  return Eo(o) ? o : e;
}
function Rf(e, { doc: t, client: n, instance: r, state: s, pushDef: i }) {
  var ce;
  const a = e.bind.split("."), o = () => a.reduce((L, H) => L[H], s), l = t.createElement("section");
  l.className = "xi-geom";
  const c = l.attachShadow({ mode: "open" });
  c.innerHTML = `
    <style>
      :host{display:block;min-width:0;font:var(--xi-font,14px system-ui);color:var(--xi-fg,inherit)}
      header,footer{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0}
      strong{font-size:1.14em;margin-right:auto}
      output{padding:4px 9px;border-radius:6px;background:color-mix(in srgb,currentColor 10%,transparent)}
      output[data-warning]{color:#713c04;background:#ffe2a4}
      .stage{position:relative;background:#11151a;isolation:isolate;border-radius:6px;overflow:hidden}
      canvas{position:absolute;image-rendering:pixelated}
      button{position:absolute;width:12px;height:12px;transform:translate(-50%,-50%);padding:0;
        border:2px solid #122539;box-shadow:0 0 0 1px white;background:#46e5fc;cursor:grab;touch-action:none}
      button::after{content:"";position:absolute;inset:-3px;border-radius:50%}
      button[data-handle=rotate],button[data-handle=radius]{border-radius:50%;background:#ffd065}
      button[data-handle=move]{border-radius:50%;cursor:move;background:white;width:10px;height:10px}
      button:focus-visible,button:active{outline:3px solid #ffbc48}
      .numbers{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(85px,1fr))}
      label{display:grid;gap:5px;font-size:.92em}
      input{min-width:0;font:inherit;font-variant-numeric:tabular-nums;color:inherit;
        background:var(--xi-bg,transparent);border:1px solid var(--xi-border,#8996a5);border-radius:4px;padding:8px}
      small{opacity:.8} [role=alert]{color:var(--vscode-errorForeground,#ce5424)}
    </style>
    <header><strong></strong><span></span><output></output></header>
    <div class="stage" hidden><canvas></canvas><xi-overlay-layer></xi-overlay-layer></div>
    <footer>Template pixels <small>Drag a handle or use the arrow keys</small></footer>
    <div class="numbers"></div><p role="alert"></p>`;
  const u = (L) => c.querySelector(L), f = u(".stage"), d = u("canvas"), x = u("xi-overlay-layer"), p = u("output"), m = u("[role=alert]"), b = /* @__PURE__ */ new Map(), w = /* @__PURE__ */ new Map();
  let h = o(), v, y, _, k = Mi;
  const C = e.follow ?? h.follow, E = e.target ?? h.target ?? "frame";
  u("strong").textContent = e.label || e.bind, u("span").textContent = E + " · " + h.shape, p.textContent = C ? "not following: no pose" : "Waiting for image", p.toggleAttribute("data-warning", !!C);
  const M = () => f.getBoundingClientRect().width / v.projection.w, T = (L) => {
    const H = f.getBoundingClientRect();
    return [(L.clientX - H.left) / M() - 0.5, (L.clientY - H.top) / M() - 0.5];
  };
  function S(L) {
    if (Eo(L)) {
      h = L;
      const H = (pe, $e) => $e === a.length ? h : { ...pe, [a[$e]]: H(pe[a[$e]], $e + 1) }, J = a[0], X = H(s[J], 1);
      i(J, X).then(async (pe) => {
        if (pe || s[J] !== X) return;
        m.textContent = "Could not save geometry.";
        const $e = await n.getInstanceDef(r).catch(() => null);
        $e && s[J] === X && (s[J] = $e[J], h = o(), Y(h));
      }), m.textContent = "";
    } else m.textContent = "Invalid geometry. Check dimensions and vertices.";
    Y(h);
  }
  const A = h.shape === "poly";
  for (const L of A ? h.pts.keys() : Ks[h.shape]) {
    const H = t.createElement("label"), J = t.createElement("input");
    H.textContent = A ? "xy"[L % 2] + Math.floor(L / 2) : L === "a" ? "a (rad)" : L, J.type = "number", J.step = "any", J.addEventListener("change", () => {
      const X = { ...h };
      A ? (X.pts = [...h.pts], X.pts[L] = J.valueAsNumber) : X[L] = J.valueAsNumber, S(X), J.value = String(A ? h.pts[L] : h[L]);
    }), H.append(J), u(".numbers").append(H), w.set(L, J);
  }
  function $(L) {
    const H = t.createElement("button");
    H.type = "button", H.dataset.handle = L, H.title = L, H.setAttribute("aria-label", "ROI " + L), H.onpointerdown = (X) => {
      _ || X.button !== 0 || (H.setPointerCapture(X.pointerId), _ = { pointer: X.pointerId, start: T(X) });
    };
    const J = (X) => Oi(h, L, _.start, T(X), k);
    return H.onpointermove = (X) => {
      (_ == null ? void 0 : _.pointer) === X.pointerId && Y(J(X));
    }, H.onpointerup = H.onpointercancel = H.onlostpointercapture = (X) => {
      if ((_ == null ? void 0 : _.pointer) !== X.pointerId) return;
      const pe = X.type === "pointerup" ? J(X) : h;
      _ = null, pe !== h ? S(pe) : Y(h), y && F(y);
    }, H.onkeydown = (X) => {
      const pe = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[X.key];
      if (!pe || _) return;
      X.preventDefault();
      const $e = $i(h, k, M()).handles[L];
      S(Oi(h, L, $e, [$e[0] + pe[0], $e[1] + pe[1]], k));
    }, f.append(H), b.set(L, H), H;
  }
  function Y(L) {
    for (const [jt, cn] of w)
      (c.activeElement !== cn || _) && (cn.value = String(Number((A ? L.pts[jt] : L[jt]).toFixed(6))));
    if (!v || !M()) return;
    const { points: H, handles: J, stem: X } = $i(L, k, M()), { w: pe, h: $e } = v.projection, ti = [], ni = (jt, cn) => ti.push({
      k: "polyline",
      id: "edit",
      role: "roi",
      layer: "edit",
      pts: jt,
      closed: cn,
      style: { stroke: "#46e5fc", width: 2 }
    });
    H.length > 1 && ni(H.flat(), L.shape !== "line"), X && ni(X, !1), x.overlay = { meta: { layers: [{ id: "edit" }] }, groups: [{ target: "img", w: pe, h: $e, prims: ti }] };
    for (const [jt, [cn, Wo]] of Object.entries(J)) {
      const ri = b.get(jt) || $(jt);
      ri.style.left = (cn + 0.5) * 100 / pe + "%", ri.style.top = (Wo + 0.5) * 100 / $e + "%";
    }
  }
  function F(L) {
    if (_) {
      y = L;
      return;
    }
    y = null, v = L;
    const { w: H, h: J, crop: X = { x: 0, y: 0, w: H, h: J } } = L.projection;
    f.hidden = !1, f.style.aspectRatio = H + "/" + J, d.width = L.image.width, d.height = L.image.height, Object.assign(d.style, {
      left: 100 * X.x / H + "%",
      top: 100 * X.y / J + "%",
      width: 100 * X.w / H + "%",
      height: 100 * X.h / J + "%"
    }), d.getContext("2d").drawImage(L.image, 0, 0);
    const pe = Lf({ follow: C, target: E }, L.values, L.key);
    k = pe || Mi, p.toggleAttribute("data-warning", !!C && !pe), p.textContent = C ? pe ? "Following " + C : "not following: no pose" : "Fixed", Y(h);
  }
  const N = new ResizeObserver(() => {
    _ || Y(h);
  });
  N.observe(f);
  const U = (ce = n.onLiveFrame) == null ? void 0 : ce.call(n, r, (L) => {
    var J, X;
    const H = (X = (J = L.values["plet/xi.overlay/meta"]) == null ? void 0 : J.settings) == null ? void 0 : X.target;
    (L.key === E || L.key === "img" && (!H || H === E)) && F(L);
  });
  return Y(h), {
    el: l,
    update() {
      _ || (h = o(), Y(h));
    },
    destroy() {
      U == null || U(), N.disconnect();
    }
  };
}
const Ii = {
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
}, Js = /* @__PURE__ */ new Map();
function Pf(e, t) {
  Js.set(e, t);
}
function Bd(e) {
  Js.delete(e);
}
function Df(e, t, { label: n, min: r, max: s, step: i }, a) {
  const o = e.createElement(t);
  n && o.setAttribute("label", n);
  for (const [l, c] of [["min", r], ["max", s], ["step", i]])
    c != null && o.setAttribute(l, String(c));
  return o.addEventListener("change", (l) => a(l.detail.value, o)), o;
}
async function zd(e, t) {
  const { client: n, instance: r, widgets: s } = t, i = e.ownerDocument || globalThis.document, a = await n.getInstanceDef(r) || {}, o = a.$schema;
  if (!o) return null;
  const l = {};
  for (const [h, v] of Object.entries(a))
    h !== "$schema" && h !== "$v" && h !== "$rev" && (l[h] = v);
  const c = [], u = [], f = async (h, v) => {
    l[h] = v;
    try {
      await n.setInstanceDef(r, { ...l });
    } catch {
      return !1;
    }
    return e.dispatchEvent(new CustomEvent("xi-change", { detail: { key: h, value: v }, bubbles: !0 })), !0;
  }, d = (h, v) => {
    v.span && (h.style.gridColumn = `span ${v.span}`), v.rows && (h.style.gridRow = `span ${v.rows}`);
  }, x = (h, v) => {
    if (h) {
      if (h.type === "control") return w(h, v);
      if (h.type === "tabs" || h.children && h.children.some((y) => y.type === "tab"))
        return p(h, v);
      if (h.type === "grid") return m(h, v);
      if (h.type === "section") return b(h, v);
      for (const y of h.children || []) x(y, v);
    }
  }, p = (h, v) => {
    const y = (h.children || []).filter((E) => E.type === "tab"), _ = i.createElement("div");
    _.className = "xi-tabs";
    const k = i.createElement("div");
    k.className = "xi-tabbar";
    const C = [];
    y.forEach((E, M) => {
      const T = i.createElement("button");
      T.className = "xi-tab", T.type = "button", T.textContent = E.title || `Tab ${M + 1}`;
      const S = i.createElement("div");
      S.className = "xi-tabpanel", S.style.display = M === 0 ? "" : "none", M === 0 && T.classList.add("active"), T.addEventListener("click", () => {
        C.forEach((A, $) => {
          A.panel.style.display = $ === M ? "" : "none", A.btn.classList.toggle("active", $ === M);
        });
      });
      for (const A of E.children || []) x(A, S);
      k.appendChild(T), _.appendChild(S), C.push({ btn: T, panel: S });
    }), _.insertBefore(k, _.firstChild), v.appendChild(_);
  }, m = (h, v) => {
    const y = i.createElement("div");
    y.className = "xi-grid", y.style.display = "grid", y.style.gridTemplateColumns = `repeat(${h.columns || 12}, 1fr)`;
    for (const _ of h.children || []) x(_, y);
    v.appendChild(y);
  }, b = (h, v) => {
    const y = i.createElement("section");
    if (y.className = "xi-section", h.collapsed && (y.dataset.collapsed = "1"), h.title) {
      const k = i.createElement("h3");
      k.className = "xi-section-title", k.textContent = h.title, y.appendChild(k);
    }
    const _ = i.createElement("div");
    _.className = "xi-section-body";
    for (const k of h.children || []) x(k, _);
    y.appendChild(_), d(y, h), v.appendChild(y);
  }, w = (h, v) => {
    const y = h.widget, _ = s && y in s ? s[y] : Js.get(y) ?? (y === "geom" ? Rf : void 0);
    if (typeof _ == "function") {
      const T = _(h, { doc: i, client: n, instance: r, state: l, pushDef: f }), S = T && T.el ? T : { el: T };
      if (!S.el) return;
      d(S.el, h), v.appendChild(S.el), S.update && c.push({ update: S.update }), S.destroy && u.push(S.destroy);
      return;
    }
    const k = typeof _ == "string";
    if (!k && (y === "title" || y === "label")) {
      const T = i.createElement(y === "title" ? "h4" : "p");
      T.className = y === "title" ? "xi-title" : "xi-label", T.textContent = h.label || "", d(T, h), v.appendChild(T);
      return;
    }
    if (!k && y === "divider") {
      const T = i.createElement("hr");
      T.className = "xi-divider", v.appendChild(T);
      return;
    }
    if (!k && y === "readout") {
      const T = i.createElement("div");
      T.className = "xi-readout";
      const S = i.createElement("div");
      S.className = "xi-readout-k", S.textContent = h.label || h.key || "";
      const A = i.createElement("div");
      A.className = "xi-readout-v", A.textContent = String(l[h.key] ?? ""), T.appendChild(S), T.appendChild(A), d(T, h), h.key && c.push({ el: A, key: h.key, readout: !0 }), v.appendChild(T);
      return;
    }
    if (!k && y === "view") {
      const T = i.createElement("div");
      T.className = "xi-view", h.channel && (T.dataset.channel = h.channel), h.label && T.setAttribute("label", h.label), d(T, h), v.appendChild(T);
      return;
    }
    if (!k && y === "button") {
      const T = i.createElement("button");
      T.className = "xi-button", T.type = "button", T.textContent = h.label || h.command || "", T.addEventListener("click", () => {
        n.exchangeInstance && n.exchangeInstance(r, { command: h.command });
      }), d(T, h), v.appendChild(T);
      return;
    }
    if (!k && y === "range") {
      const T = i.createElement("xi-range");
      h.label && T.setAttribute("label", h.label);
      for (const [A, $] of [["min", h.min], ["max", h.max], ["step", h.step]])
        $ != null && T.setAttribute(A, String($));
      h.sem && T.setAttribute("data-sem", h.sem), T.addEventListener("change", (A) => {
        const { low: $, high: Y } = A.detail || {};
        h.key && $ != null && (l[h.key] = $), h.key2 && Y != null && (l[h.key2] = Y), f(h.key, l[h.key]);
      });
      const S = i.createElement("div");
      S.className = "xi-control", S.appendChild(T), d(S, h), v.appendChild(S), h.key in l && (T.low = l[h.key]), h.key2 in l && (T.high = l[h.key2]), c.push({ el: T, key: h.key, key2: h.key2, range: !0 });
      return;
    }
    if (!k && !(y in Ii)) {
      const T = i.createElement("div");
      T.className = "xi-missing", T.style.cssText = "border:1px dashed #d97706;border-radius:6px;padding:8px 10px;font-size:12px;opacity:.85", T.textContent = `⚠ no component for widget "${y}"` + (h.key ? ` (key: ${h.key})` : "") + ` — wire it with registerWidget("${y}", …)`, d(T, h), v.appendChild(T);
      return;
    }
    const C = k ? _ : Ii[y], E = Df(i, C, {
      label: h.label,
      min: h.min,
      max: h.max,
      step: h.step
    }, (T) => f(h.key, T));
    h.sem && E.setAttribute("data-sem", h.sem), C !== `xi-${y}` && E.setAttribute("data-widget", y), y === "numpad" && E.setAttribute("numpad", "");
    const M = i.createElement("div");
    M.className = "xi-control", M.appendChild(E), d(M, h), v.appendChild(M), h.options != null && (E.options = h.options), h.key in l && (E.value = l[h.key]), c.push({ el: E, key: h.key });
  };
  return e.innerHTML = "", x(o, e), {
    async refresh() {
      const h = await n.getInstanceDef(r) || {};
      for (const [v, y] of Object.entries(h))
        v !== "$schema" && v !== "$v" && v !== "$rev" && (l[v] = y);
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
      for (const h of u)
        try {
          h();
        } catch {
        }
      e.innerHTML = "";
    }
  };
}
const Ff = {
  slider: "xi-slider",
  number: "xi-number",
  toggle: "xi-toggle",
  radio: "xi-radio",
  dropdown: "xi-dropdown",
  text: "xi-text"
};
function No(e, t, n) {
  const r = Ff[t.type] || "xi-number", s = e.createElement(r);
  t.label && s.setAttribute("label", t.label);
  for (const i of ["min", "max", "step"]) t[i] != null && s.setAttribute(i, String(t[i]));
  return s.addEventListener("change", (i) => n(i.detail.value, s)), s;
}
function Bf(e, { section: t = "Config", tag: n = "control" } = {}) {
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
async function jd(e, t) {
  const { client: n, instance: r, sectionFilter: s } = t, i = e.ownerDocument || globalThis.document, a = await n.getInstanceDef(r) || {}, o = { ...a }, l = t.descriptor && t.descriptor.length ? t.descriptor : Bf(a), c = [];
  e.innerHTML = "";
  for (const u of l) {
    if (s && !s(u)) continue;
    const f = i.createElement("section");
    if (f.className = "xi-section", f.dataset.tag = u.tag || "control", u.section) {
      const d = i.createElement("h3");
      d.className = "xi-section-title", d.textContent = u.section, f.appendChild(d);
    }
    for (const d of u.controls || []) {
      const x = No(i, d, async (m) => {
        o[d.key] = m;
        try {
          await n.setInstanceDef(r, { ...o });
        } catch {
        }
        e.dispatchEvent(new CustomEvent("xi-change", { detail: { key: d.key, value: m }, bubbles: !0 }));
      }), p = i.createElement("div");
      p.className = "xi-control", p.appendChild(x), f.appendChild(p), d.options != null && (x.options = d.options), d.key in o && (x.value = o[d.key]), c.push({ el: x, key: d.key });
    }
    e.appendChild(f);
  }
  return {
    // Re-read the def from the backend and push values back into the controls.
    async refresh() {
      const u = await n.getInstanceDef(r) || {};
      Object.assign(o, u);
      for (const { el: f, key: d } of c) d in o && (f.value = o[d]);
    },
    destroy() {
      e.innerHTML = "";
    }
  };
}
function zf(e = []) {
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
function Wd(e, t) {
  const { client: n, params: r, section: s = "Parameters", values: i = {} } = t, a = e.ownerDocument || globalThis.document, o = zf(r), l = { ...i };
  for (const f of o) !(f.key in l) && f.default !== void 0 && (l[f.key] = f.default);
  const c = [];
  e.innerHTML = "";
  const u = a.createElement("section");
  if (u.className = "xi-section", u.dataset.tag = "param", s) {
    const f = a.createElement("h3");
    f.className = "xi-section-title", f.textContent = s, u.appendChild(f);
  }
  for (const f of o) {
    const d = No(a, f, async (p) => {
      l[f.key] = p;
      try {
        await n.setParam(f.key, p);
      } catch {
      }
      e.dispatchEvent(new CustomEvent("xi-param", { detail: { name: f.key, value: p }, bubbles: !0 }));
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
const Li = -(2n ** 63n), Ri = 2n ** 63n - 1n, Pi = 2n ** 64n - 1n, jf = 64, Wf = 2146959360, Hf = 0;
class qf {
  constructor(t, n) {
    this.code = t, this.data = n;
  }
}
class So extends Error {
  constructor(t) {
    super(t), this.name = new.target.name;
  }
}
class Ao extends So {
}
class Uf extends Ao {
}
class Nt extends So {
}
class On extends Nt {
}
class Vf extends Nt {
}
class Di extends Nt {
}
class Fi extends Nt {
}
class Xf extends Nt {
}
new TextEncoder();
function Bi(e, t) {
  const n = Number(e >> 32n & 0xffffffffn), r = Number(e & 0xffffffffn);
  t.u32(n), t.u32(r);
}
function zi(e, t) {
  if (t.u8(203), Number.isNaN(e)) {
    t.u32(Wf), t.u32(Hf);
    return;
  }
  const n = new DataView(new ArrayBuffer(8));
  n.setFloat64(0, e, !1), t.bytes(new Uint8Array(n.buffer));
}
function Gf(e, { maxDepth: t = jf, allowExt: n = [] } = {}) {
  const r = new Kf(e, t, new Set(n)), s = r.readValue(0);
  if (r.off !== r.b.length)
    throw new Vf(`${r.b.length - r.off} trailing byte(s) after the top-level value`);
  return s;
}
const Yf = new TextDecoder("utf-8", { fatal: !1 });
class Kf {
  constructor(t, n, r) {
    this.b = t, this.dv = new DataView(t.buffer, t.byteOffset, t.byteLength), this.off = 0, this.maxDepth = n, this.allowExt = r;
  }
  _remaining() {
    return this.b.length - this.off;
  }
  _need(t) {
    if (t < 0 || this.off + t > this.b.length)
      throw new On(`need ${t} byte(s) at offset ${this.off} but only ${this._remaining()} remain`);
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
    if (t > this.maxDepth) throw new Di(`nesting exceeded maxDepth=${this.maxDepth}`);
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
        throw new Nt("0xc1 is not a valid msgpack byte");
      default:
        throw new Nt(`unsupported msgpack byte 0x${n.toString(16)}`);
    }
  }
  _readStr(t) {
    const n = this._need(t);
    return Yf.decode(this.b.subarray(n, n + t));
  }
  _readBin(t) {
    const n = this._need(t);
    return this.b.slice(n, n + t);
  }
  _readExt(t) {
    const n = Number(this._int(1)), r = this._need(t);
    if (!this.allowExt.has(n)) throw new Xf(`ext type ${n} rejected (not in allowExt)`);
    return new qf(n, this.b.slice(r, r + t));
  }
  _readArray(t, n) {
    if (t > this._remaining())
      throw new On(`array claims ${t} element(s) but only ${this._remaining()} byte(s) remain`);
    const r = new Array(t);
    for (let s = 0; s < t; s++) r[s] = this.readValue(n + 1);
    return r;
  }
  _readMap(t, n) {
    if (t > Math.floor(this._remaining() / 2))
      throw new On(`map claims ${t} pair(s) but only ${this._remaining()} byte(s) remain`);
    const r = {};
    for (let s = 0; s < t; s++) {
      const i = this.readValue(n + 1);
      if (typeof i != "string") throw new Fi(`canonical map keys must be string, got ${typeof i}`);
      r[i] = this.readValue(n + 1);
    }
    return r;
  }
  // ---- transcode: read one value, re-emit canonically, preserving type ----
  transcodeValue(t, n) {
    if (t > this.maxDepth) throw new Di(`nesting exceeded maxDepth=${this.maxDepth}`);
    const r = this._u8();
    if (r <= 127) {
      lt(BigInt(r), n);
      return;
    }
    if (r >= 224) {
      lt(BigInt(r - 256), n);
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
      In(this._strBytes(r & 31), n);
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
        es(this._readBin(Number(this._uint(1))), n);
        return;
      case 197:
        es(this._readBin(Number(this._uint(2))), n);
        return;
      case 198:
        es(this._readBin(Number(this._uint(4))), n);
        return;
      case 202: {
        const s = this._need(4);
        zi(this.dv.getFloat32(s, !1), n);
        return;
      }
      case 203: {
        const s = this._need(8);
        zi(this.dv.getFloat64(s, !1), n);
        return;
      }
      case 204:
        lt(this._uint(1), n);
        return;
      case 205:
        lt(this._uint(2), n);
        return;
      case 206:
        lt(this._uint(4), n);
        return;
      case 207:
        lt(this._uint(8), n);
        return;
      case 208:
        lt(this._int(1), n);
        return;
      case 209:
        lt(this._int(2), n);
        return;
      case 210:
        lt(this._int(4), n);
        return;
      case 211:
        lt(this._int(8), n);
        return;
      case 217:
        In(this._strBytes(Number(this._uint(1))), n);
        return;
      case 218:
        In(this._strBytes(Number(this._uint(2))), n);
        return;
      case 219:
        In(this._strBytes(Number(this._uint(4))), n);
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
        throw new Nt("0xc1 is not a valid msgpack byte");
      default:
        throw new Nt(`unsupported msgpack byte 0x${r.toString(16)}`);
    }
    throw new Ao("the default canonical writer cannot emit ext types");
  }
  _strBytes(t) {
    const n = this._need(t);
    return this.b.slice(n, n + t);
  }
  _transArray(t, n, r) {
    if (t > this._remaining())
      throw new On(`array claims ${t} element(s) but only ${this._remaining()} byte(s) remain`);
    r.u8(221), r.u32(t);
    for (let s = 0; s < t; s++) this.transcodeValue(n + 1, r);
  }
  _transMap(t, n, r) {
    if (t > Math.floor(this._remaining() / 2))
      throw new On(`map claims ${t} pair(s) but only ${this._remaining()} byte(s) remain`);
    r.u8(223), r.u32(t);
    for (let s = 0; s < t; s++) {
      const i = this._u8();
      let a;
      if (i >= 160 && i <= 191) a = this._strBytes(i & 31);
      else if (i === 217) a = this._strBytes(Number(this._uint(1)));
      else if (i === 218) a = this._strBytes(Number(this._uint(2)));
      else if (i === 219) a = this._strBytes(Number(this._uint(4)));
      else throw new Fi(`canonical map keys must be string (marker 0x${i.toString(16)})`);
      In(a, r), this.transcodeValue(n + 1, r);
    }
  }
}
function lt(e, t) {
  if (e >= Li && e <= Ri) {
    t.u8(211);
    const n = e < 0n ? (1n << 64n) + e : e;
    Bi(n, t);
  } else if (e > Ri && e <= Pi)
    t.u8(207), Bi(e, t);
  else
    throw new Uf(`integer ${e} is outside the canonical range [${Li}, ${Pi}]`);
}
function In(e, t) {
  t.u8(219), t.u32(e.length), t.bytes(e);
}
function es(e, t) {
  t.u8(198), t.u32(e.length), t.bytes(e);
}
const Jf = {
  u8: { size: 1, read: (e, t) => e.getUint8(t) },
  u16: { size: 2, read: (e, t) => e.getUint16(t, !0) },
  i32: { size: 4, read: (e, t) => e.getInt32(t, !0) },
  f32: { size: 4, read: (e, t) => e.getFloat32(t, !0) },
  f64: { size: 8, read: (e, t) => e.getFloat64(t, !0) }
};
function or(e) {
  if (e instanceof DataView) return e;
  if (e instanceof ArrayBuffer) return new DataView(e);
  if (ArrayBuffer.isView(e)) return new DataView(e.buffer, e.byteOffset, e.byteLength);
  throw new Error("payload must be an ArrayBuffer / TypedArray / DataView");
}
function Mo(e, t, n) {
  const r = Jf[t];
  if (!r) throw new Error(`readScalars: unsupported dt "${t}"`);
  const s = or(e);
  if (s.byteLength < n * r.size) throw new Error("readScalars: payload shorter than count*elem_size");
  const i = new Float64Array(n);
  for (let a = 0; a < n; a++) i[a] = r.read(s, a * r.size);
  return i;
}
function $o(e, t) {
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
function ts(e, t, n) {
  return e + (t - e) * n;
}
function ji(e, t) {
  const n = Math.min(1, Math.max(0, t)) * (e.length - 1), r = Math.floor(n), s = n - r, i = e[r], a = e[Math.min(e.length - 1, r + 1)];
  return [Math.round(ts(i[0], a[0], s)), Math.round(ts(i[1], a[1], s)), Math.round(ts(i[2], a[2], s))];
}
const Zf = [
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
], Qf = [[0, 0, 131], [0, 60, 170], [5, 255, 255], [255, 255, 0], [250, 0, 0], [128, 0, 0]], Wi = {
  gray: (e) => {
    const t = Math.round(Math.min(1, Math.max(0, e)) * 255);
    return [t, t, t];
  },
  viridis: (e) => ji(Zf, e),
  jet: (e) => ji(Qf, e)
};
function ed(e, t, n, r) {
  const s = or(e);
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
function td(e, t, n, r, { range: s, colormap: i = "viridis" } = {}) {
  const a = Mo(e, r, t * n), { norm: o, min: l, max: c } = $o(a, s), u = Wi[i] || Wi.viridis, f = new Uint8ClampedArray(t * n * 4);
  for (let d = 0; d < t * n; d++) {
    const [x, p, m] = u(o[d]), b = d * 4;
    f[b] = x, f[b + 1] = p, f[b + 2] = m, f[b + 3] = 255;
  }
  return { rgba: f, min: l, max: c };
}
function nd(e, { width: t, height: n, range: r, pad: s = 2 } = {}) {
  const i = e.length, { norm: a } = $o(e, r), o = Math.max(1, t - 2 * s), l = Math.max(1, n - 2 * s), c = new Array(i);
  for (let u = 0; u < i; u++) {
    const f = s + (i === 1 ? o / 2 : u / (i - 1) * o), d = s + (1 - a[u]) * l;
    c[u] = [f, d];
  }
  return c;
}
function rd(e) {
  const t = e.w | 0, n = e.h | 0;
  return e.n ? e.n | 0 : n === 1 ? t : t === 1 ? n : Math.max(t, n);
}
function sd(e, { w: t = 1, h: n = 1, vw: r = t, vh: s = n } = {}) {
  const i = r / t, a = s / n, o = (c, u) => [c * i, u * a], l = [];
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
function id(e) {
  const t = e && typeof e == "object" && !Array.isArray(e) ? e : e instanceof Map ? Object.fromEntries(e) : { value: e }, n = (r) => r === null || typeof r != "object" ? String(r) : JSON.stringify(r);
  return Object.entries(t).map(([r, s]) => [r, n(s)]);
}
function ad(e, t = 16) {
  const n = or(e), r = Math.min(t, n.byteLength), s = [];
  for (let i = 0; i < r; i++) s.push(n.getUint8(i).toString(16).padStart(2, "0"));
  return s.join(" ") + (n.byteLength > r ? " …" : "");
}
function od(e, t) {
  const n = t ? or(t).byteLength : 0;
  return { type: e && e.t || "unknown", size: n, preview: t ? ad(t) : "" };
}
function ld(e = {}) {
  if (e.render && Oo[e.render]) return e.render;
  if (e.render === "table") return "table";
  const t = e.t, n = e.dt;
  if (t === "xi/image") {
    if (n === "u8") return "image";
    if (n === "f32" || n === "u16" || n === "f64")
      return e.h === 1 || e.w === 1 ? "profile" : "heatmap";
  }
  return "hex";
}
function dr(e, t, n) {
  const s = (e.ownerDocument || globalThis.document).createElement("canvas");
  return s.width = t, s.height = n, e.innerHTML = "", e.appendChild(s), s;
}
function Hi(e, t, n, r) {
  const s = e.getContext && e.getContext("2d");
  if (!s || !s.putImageData) return !1;
  const i = e.ownerDocument || globalThis.document, a = s.createImageData ? s.createImageData(n, r) : new i.defaultView.ImageData(n, r);
  return a.data.set(t), s.putImageData(a, 0, 0), !0;
}
const Oo = {
  image(e, { desc: t, payload: n }) {
    const { w: r, h: s, c: i = 1 } = t, a = ed(n, r, s, i);
    return Hi(dr(e, r, s), a, r, s), { kind: "image", w: r, h: s, c: i };
  },
  heatmap(e, { desc: t, payload: n }) {
    const { w: r, h: s, dt: i = "f32" } = t, { rgba: a, min: o, max: l } = td(n, r, s, i, { range: t.range, colormap: t.colormap });
    return Hi(dr(e, r, s), a, r, s), { kind: "heatmap", w: r, h: s, min: o, max: l, colormap: t.colormap || "viridis" };
  },
  profile(e, { desc: t, payload: n }) {
    const r = rd(t), s = Mo(n, t.dt || "f32", r), i = t.width || 240, a = t.height || 80, o = nd(s, { width: i, height: a, range: t.range }), l = dr(e, i, a), c = l.getContext && l.getContext("2d");
    return c && c.beginPath && (c.strokeStyle = t.color || "#39f", c.beginPath(), o.forEach(([u, f], d) => d ? c.lineTo(u, f) : c.moveTo(u, f)), c.stroke()), { kind: "profile", n: r, points: o };
  },
  overlay(e, { desc: t, refs: n = {} }) {
    const { w: r = 1, h: s = 1 } = t, i = t.width || r, a = t.height || s, o = sd(t.shapes, { w: r, h: s, vw: i, vh: a }), l = dr(e, i, a), c = l.getContext && l.getContext("2d");
    if (c && c.beginPath) {
      const u = t.image && n[t.image];
      u && c.drawImage && c.drawImage(u, 0, 0, i, a);
      for (const f of o)
        c.strokeStyle = f.color, c.fillStyle = f.color, c.beginPath(), f.type === "point" ? (c.arc(f.x, f.y, f.r, 0, Math.PI * 2), c.fill()) : f.type === "box" ? c.strokeRect(f.x, f.y, f.w, f.h) : f.type === "polyline" && (f.points.forEach(([d, x], p) => p ? c.lineTo(d, x) : c.moveTo(d, x)), f.closed && c.closePath(), c.stroke());
    }
    return { kind: "overlay", ops: o };
  },
  table(e, { desc: t, payload: n }) {
    let r = t.value;
    if (n)
      try {
        r = Gf(n instanceof Uint8Array ? n : new Uint8Array(or(n).buffer));
      } catch {
      }
    const s = id(r ?? t), i = e.ownerDocument || globalThis.document;
    e.innerHTML = "";
    const a = i.createElement("table");
    a.className = "xi-render-table";
    for (const [o, l] of s) {
      const c = i.createElement("tr"), u = i.createElement("th");
      u.textContent = o;
      const f = i.createElement("td");
      f.textContent = l, c.appendChild(u), c.appendChild(f), a.appendChild(c);
    }
    return e.appendChild(a), { kind: "table", rows: s };
  },
  hex(e, { desc: t, payload: n }) {
    const r = od(t, n), s = e.ownerDocument || globalThis.document;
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
function Hd(e, t) {
  const n = ld(t.desc || {});
  return Oo[n](e, t);
}
async function qd(e, t) {
  const { client: n, instance: r, pluginlets: s = [], registry: i, onMissing: a } = t, o = e.ownerDocument || globalThis.document, l = i || await cd(), c = [];
  for (const u of s) {
    const f = l[u];
    if (typeof f != "function") {
      (a || ((p) => console.warn(`[pluginlet] no UI registered for "${p}"`)))(u);
      continue;
    }
    const d = o.createElement("div");
    d.className = "xi-plet", d.dataset.pluginlet = u, e.appendChild(d);
    const x = await f(d, { client: n, instance: r });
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
let Ln = null;
async function cd() {
  if (Ln) return Ln;
  try {
    ({ PLUGINLET_UI: Ln } = await import("./_virtual_xi-pluginlet-registry-9IRbe6lg.js"));
  } catch {
    Ln = {};
  }
  return Ln;
}
function Ud(e, t = {}) {
  const { frame: n, overlay: r, target: s, options: i, view: a, legend: o, interactive: l } = t;
  if (!n && !r && !t.image && (t.client || t.instance)) return null;
  const u = (e.ownerDocument || globalThis.document).createElement("xi-overlay-layer");
  return o && u.setAttribute("legend", ""), l && u.setAttribute("interactive", ""), s != null && (u.target = s), i && (u.options = i), a && (u.view = a), e.appendChild(u), (r || n) && (u.overlay = r || n), {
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
function ud(e, t) {
  return { type: "viewport", channel: e, x: t.x | 0, y: t.y | 0, w: t.w | 0, h: t.h | 0 };
}
function Vd(e, t, n, r = {}) {
  const s = r.viewportThrottleMs ?? 100, i = document.createElement("canvas");
  i.style.width = "100%", i.style.height = "100%", i.style.display = "block", e.appendChild(i);
  const a = i.getContext("2d");
  let o = 0, l = 0, c = { x: 0, y: 0, w: 0, h: 0 }, u = 0, f = null;
  const d = () => {
    f = null, !(c.w <= 0 || c.h <= 0) && (u = qi(), n.send(ud(t, c)));
  }, x = () => {
    if (f !== null) return;
    const C = Math.max(0, s - (qi() - u));
    f = window.setTimeout(d, C);
  };
  let p = 0;
  const m = (C, E) => {
    const M = ++p, T = new Blob([C], { type: "image/jpeg" }), S = URL.createObjectURL(T), A = new Image();
    A.onload = () => {
      if (URL.revokeObjectURL(S), M !== p) return;
      const $ = (E == null ? void 0 : E.w) ?? (o || A.naturalWidth), Y = (E == null ? void 0 : E.h) ?? (l || A.naturalHeight);
      o !== $ || l !== Y ? (o = $, l = Y, c = (E == null ? void 0 : E.crop) ?? { x: 0, y: 0, w: $, h: Y }) : E && f === null && !h && (c = E.crop), i.width = A.naturalWidth, i.height = A.naturalHeight, a.drawImage(A, 0, 0);
    }, A.onerror = () => URL.revokeObjectURL(S), A.src = S;
  }, b = (C, E, M) => {
    if (o === 0) return;
    const T = fn(c.w * M, Math.min(16, o), o), S = fn(c.h * M, Math.min(16, l), l), A = C / i.clientWidth, $ = E / i.clientHeight;
    c = {
      x: fn(c.x + (c.w - T) * A, 0, o - T),
      y: fn(c.y + (c.h - S) * $, 0, l - S),
      w: T,
      h: S
    }, x();
  }, w = (C) => {
    C.preventDefault(), b(C.offsetX, C.offsetY, C.deltaY > 0 ? 1.1 : 1 / 1.1);
  };
  let h = null;
  const v = (C) => h = { x: C.clientX, y: C.clientY }, y = () => h = null, _ = (C) => {
    if (!h || o === 0) return;
    const E = (C.clientX - h.x) / i.clientWidth * c.w, M = (C.clientY - h.y) / i.clientHeight * c.h;
    c = {
      ...c,
      x: fn(c.x - E, 0, o - c.w),
      y: fn(c.y - M, 0, l - c.h)
    }, h = { x: C.clientX, y: C.clientY }, x();
  };
  i.addEventListener("wheel", w, { passive: !1 }), i.addEventListener("mousedown", v), window.addEventListener("mouseup", y), window.addEventListener("mousemove", _);
  const k = n.onFrame(t, m);
  return () => {
    ++p, f !== null && window.clearTimeout(f), i.removeEventListener("wheel", w), i.removeEventListener("mousedown", v), window.removeEventListener("mouseup", y), window.removeEventListener("mousemove", _), k(), e.removeChild(i);
  };
}
function fn(e, t, n) {
  return e < t ? t : e > n ? n : e;
}
function qi() {
  return typeof performance < "u" ? performance.now() : Date.now();
}
var fd = /* @__PURE__ */ re('<div class="stage svelte-1i8due5"><div class="box svelte-1i8due5"><span class="tag svelte-1i8due5"> </span></div></div>');
const dd = {
  hash: "svelte-1i8due5",
  code: `.stage.svelte-1i8due5 {position:relative;width:100%;aspect-ratio:16 / 9;background:linear-gradient(45deg, var(--xi-border, #2b3444) 1px, transparent 1px) 0 0 / 24px 24px,\r
      var(--xi-bg, #05070c);border:1px solid var(--xi-border, #2b3444);border-radius:6px;overflow:hidden;}.box.svelte-1i8due5 {position:absolute;border:2px solid var(--xi-accent, #3b82f6);background:color-mix(in srgb, var(--xi-accent, #3b82f6) 15%, transparent);border-radius:2px;}.tag.svelte-1i8due5 {position:absolute;right:2px;bottom:2px;font-size:10px;color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}`
};
function Io(e, t) {
  be(t, !0), we(e, dd);
  let n = I(t, "roi", 7), r = I(t, "img", 23, () => ({ w: 320, h: 180 }));
  const s = (u, f) => Math.max(0, Math.min(100, 100 * u / f));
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
  }, a = fd(), o = W(a), l = W(o), c = W(l);
  return z(l), z(o), z(a), Q(
    (u, f, d, x) => {
      Za(o, `left:${u ?? ""}%; top:${f ?? ""}%;
              width:${d ?? ""}%; height:${x ?? ""}%`), fe(c, `${n().w ?? ""}×${n().h ?? ""}`);
    },
    [
      () => s(n().x, r().w),
      () => s(n().y, r().h),
      () => s(n().w, r().w),
      () => s(n().h, r().h)
    ]
  ), ee(e, a), ge(i);
}
_e(Io, { roi: {}, img: {} }, [], [], { mode: "open" });
var hd = /* @__PURE__ */ re('<div class="teach svelte-19tk5a0"><div class="head svelte-19tk5a0"><span class="title svelte-19tk5a0">Teach ROI</span> <span class="key svelte-19tk5a0"> </span></div> <!> <div class="fields svelte-19tk5a0"><xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper></div> <button class="apply svelte-19tk5a0">Apply ROI</button></div>', 2);
const pd = {
  hash: "svelte-19tk5a0",
  code: ".teach.svelte-19tk5a0 {display:grid;gap:10px;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-19tk5a0 {display:flex;justify-content:space-between;align-items:baseline;}.title.svelte-19tk5a0 {font-weight:600;}.key.svelte-19tk5a0 {font-size:10px;opacity:0.6;font-family:monospace;}.fields.svelte-19tk5a0 {display:grid;grid-template-columns:repeat(2, 1fr);gap:8px;}.apply.svelte-19tk5a0 {padding:8px;border-radius:7px;cursor:pointer;font-weight:600;color:#fff;background:var(--xi-accent, #3b82f6);border:none;}.apply.svelte-19tk5a0:disabled {opacity:0.35;cursor:default;}"
};
function Lo(e, t) {
  var T;
  be(t, !0), we(e, pd);
  let n = I(t, "values", 7), r = I(t, "pushDef", 7), s = I(t, "node", 7);
  const i = ((T = s()) == null ? void 0 : T.key) || "roi", a = (S) => {
    const [A, $, Y, F] = String(S ?? "").split(",").map(Number);
    return { x: A || 0, y: $ || 0, w: Y || 120, h: F || 80 };
  };
  let o = /* @__PURE__ */ et(Ct(a(n()[i])));
  Hr(() => {
    je(o, a(n()[i]), !0);
  });
  const l = () => `${P(o).x},${P(o).y},${P(o).w},${P(o).h}` !== String(n()[i] ?? ""), c = (S) => (A) => {
    je(o, { ...P(o), [S]: Number(A.detail.value) || 0 }, !0);
  };
  var u = {
    get values() {
      return n();
    },
    set values(S) {
      n(S), O();
    },
    get pushDef() {
      return r();
    },
    set pushDef(S) {
      r(S), O();
    },
    get node() {
      return s();
    },
    set node(S) {
      s(S), O();
    }
  }, f = hd(), d = W(f), x = Z(W(d), 2), p = W(x);
  z(x), z(d);
  var m = Z(d, 2);
  Io(m, {
    get roi() {
      return P(o);
    }
  });
  var b = Z(m, 2), w = W(b);
  ue(w, "label", "X"), ue(w, "min", "0"), ue(w, "max", "320"), ue(w, "step", "4"), Q(() => ue(w, "value", P(o).x));
  var h = /* @__PURE__ */ Ht(() => c("x")), v = Z(w, 2);
  ue(v, "label", "Y"), ue(v, "min", "0"), ue(v, "max", "180"), ue(v, "step", "4"), Q(() => ue(v, "value", P(o).y));
  var y = /* @__PURE__ */ Ht(() => c("y")), _ = Z(v, 2);
  ue(_, "label", "W"), ue(_, "min", "8"), ue(_, "max", "320"), ue(_, "step", "4"), Q(() => ue(_, "value", P(o).w));
  var k = /* @__PURE__ */ Ht(() => c("w")), C = Z(_, 2);
  ue(C, "label", "H"), ue(C, "min", "8"), ue(C, "max", "180"), ue(C, "step", "4"), Q(() => ue(C, "value", P(o).h));
  var E = /* @__PURE__ */ Ht(() => c("h"));
  z(b);
  var M = Z(b, 2);
  return z(f), Q(
    (S) => {
      fe(p, `def: ${i ?? ""}`), M.disabled = S;
    },
    [() => !l()]
  ), K("change", w, function(...S) {
    var A;
    (A = P(h)) == null || A.apply(this, S);
  }), K("change", v, function(...S) {
    var A;
    (A = P(y)) == null || A.apply(this, S);
  }), K("change", _, function(...S) {
    var A;
    (A = P(k)) == null || A.apply(this, S);
  }), K("change", C, function(...S) {
    var A;
    (A = P(E)) == null || A.apply(this, S);
  }), K("click", M, () => r()(i, `${P(o).x},${P(o).y},${P(o).w},${P(o).h}`)), ee(e, f), ge(u);
}
qe(["change", "click"]);
_e(Lo, { values: {}, pushDef: {}, node: {} }, [], [], { mode: "open" });
function Xd() {
  Pf("teach_panel", (e, { instance: t, state: n, pushDef: r }) => {
    const s = document.createElement("div"), i = Ct({ values: { ...n }, pushDef: r, node: e, instance: t }), a = qs(Lo, { target: s, props: i });
    return {
      el: s,
      update: (o) => {
        i.values = { ...o };
      },
      // refresh → runes take it from here
      destroy: () => Ga(a)
    };
  });
}
const ns = /* @__PURE__ */ new WeakMap();
let md = 0;
function vd(e, t) {
  var o;
  let n = ns.get(e);
  if (!n) {
    const l = /* @__PURE__ */ new Set(), c = e.onBinary((u) => {
      const f = new Uint8Array(u);
      if (f[0] === 255 && f[1] === 216) {
        const x = [...l].filter((p) => p.binding.liveView === !0 && p instanceof Do);
        if (new Set(x.map((p) => p.binding.channel)).size === 1)
          for (const p of x) p.show({ values: {}, images: [{ key: p.binding.key, jpeg: f }] });
        return;
      }
      const d = go(f);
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
    n = { cards: l, off: c }, ns.set(e, n);
  }
  n.cards.add(t);
  const r = (l) => e.exchange(t.binding.sink || "expose", {
    command: l,
    channels: [t.binding.channel],
    owner: t.owner,
    session: Es(e)
  }), s = () => r("subscribe").catch(() => {
    n.cards.has(t) && t.message("hmi.pill.noSource");
  }), i = e.onOpen(s), a = e.onClose(() => t.message("hmi.pill.staleWaiting"));
  return ((o = e.ws) == null ? void 0 : o.readyState) === 1 && s(), () => {
    var l;
    i(), a(), n.cards.delete(t), n.cards.size || (n.off(), ns.delete(e)), ((l = e.ws) == null ? void 0 : l.readyState) === 1 && r("unsubscribe").catch(() => {
    });
  };
}
function me(e, t) {
  const n = document.createElement(e);
  return t != null && (n.textContent = t), n;
}
class Zs extends HTMLElement {
  constructor() {
    super(...arguments);
    te(this, "owner", "hmi-" + ++md);
    // Only channel frames change these cards.
    te(this, "revision", 0);
  }
  connectedCallback() {
    var n, r, s, i, a;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" }), this.locale = Vr(((n = this.config) == null ? void 0 : n.lang) || this.lang || navigator.language);
      const o = me("header", ((r = this.config) == null ? void 0 : r.title) || ((s = this.binding) == null ? void 0 : s.key) || ((i = this.binding) == null ? void 0 : i.channel));
      (a = this.binding) != null && a.instance && o.append(me("small", this.binding.instance)), this.body = me("div"), this.body.className = "body", this.shadowRoot.append(me("style", bd), o, this.body);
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
    this.message("hmi.pill.waiting"), this.client && ((n = this.binding) != null && n.channel) && (this.stop = vd(this.client, this));
  }
  feed() {
  }
  message(n) {
    this.revision++, this.body.replaceChildren(me("span", rt(this.locale, n)));
  }
  show(n) {
    const r = ++this.revision, { $origin: s, run_id: i } = n.values, a = i ?? (this.binding.seqIsRunId ? n.seq : void 0);
    s !== void 0 && s !== "live" && a != null && this.dispatchEvent(new CustomEvent("xi-nonlive", { bubbles: !0, detail: a })), this.render(n, r).catch(() => {
      r === this.revision && this.message("card.error");
    });
  }
}
const bd = `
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
function Ro(e) {
  const { value: t, unit: n, min: r, max: s } = e && typeof e == "object" ? e : { value: e };
  if (!Number.isFinite(t) && typeof t != "string") return null;
  const i = Number.isFinite(r), a = Number.isFinite(s), o = Number.isFinite(t) && (i || a);
  return {
    text: String(t) + (typeof n == "string" && n ? " " + n : ""),
    limits: o ? i && a ? r + " – " + s : i ? "≥ " + r : "≤ " + s : "",
    state: o ? i && t < r || a && t > s ? "NG" : "OK" : ""
  };
}
function Po(e, t) {
  var r;
  const n = (r = e.report) == null ? void 0 : r.data;
  return t ? n && Object.hasOwn(n, t) ? n[t] : e[t] : n;
}
class gd extends Zs {
  async render({ values: t }) {
    const n = Ro(Po(t, this.binding.key || "value"));
    if (!n) return this.message("card.empty");
    const r = me("section");
    r.dataset.state = n.state, r.append(me("strong", n.text)), n.state && r.append(me("b", n.state + " · " + n.limits)), this.body.replaceChildren(r);
  }
}
class yd extends Zs {
  async render({ values: t }) {
    const n = Po(t, this.binding.key);
    if (!n || typeof n != "object" || ArrayBuffer.isView(n)) return this.message("card.empty");
    const r = me("table"), s = r.createTHead().insertRow();
    for (const a of ["measure", "value", "limits", "status"]) s.append(me("th", rt(this.locale, "card." + a)));
    const i = r.createTBody();
    for (const [a, o] of Object.entries(n)) {
      const l = Ro(o);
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
function xd({ w: e, h: t, crop: n, scale: r }, s, i) {
  const a = r > 0 ? r : 1, o = (n == null ? void 0 : n.x) ?? 0, l = (n == null ? void 0 : n.y) ?? 0, c = (n == null ? void 0 : n.w) ?? s / a, u = (n == null ? void 0 : n.h) ?? i / a;
  return { x: o, y: l, cw: c, ch: u, w: e || o + c, h: t || l + u };
}
class Do extends Zs {
  async render(t, n) {
    var y, _;
    const { images: r = [], values: s } = t, i = this.binding.key, a = i ? r.find((k) => k.key === i) : r.find((k) => k.key === (s.$key || "img") && k.preview) || r.find((k) => k.key === "image" && k.preview) || r.find((k) => k.key === "frame") || r.find((k) => k.key === (s.$key || "img")) || r[0], o = ((y = a == null ? void 0 : a.preview) == null ? void 0 : y.data) ?? (a == null ? void 0 : a.jpeg) ?? s[i || "frame"], l = me("canvas");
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
      for (let S = 0, A = 0; S < M.length; S += E, A += 4)
        T.data[A] = M[S], T.data[A + 1] = M[S + (E === 1 ? 0 : 1)], T.data[A + 2] = M[S + (E === 1 ? 0 : 2)], T.data[A + 3] = E === 4 ? M[S + 3] : 255;
      c.putImageData(T, 0, 0);
    } else return this.message("card.empty");
    const { x: u, y: f, cw: d, ch: x, w: p, h: m } = xd(s, l.width, l.height), b = me("div");
    b.style.cssText = "position:relative;flex:1;min-height:0;width:100%;container-type:size";
    const w = me("div");
    w.style.cssText = `position:absolute;inset:0;margin:auto;aspect-ratio:${p}/${m};width:min(100cqw,${100 * p / m}cqh);overflow:hidden`, l.style.cssText = `position:absolute;left:${100 * u / p}%;top:${100 * f / m}%;width:${100 * d / p}%;height:${100 * x / m}%;object-fit:fill`, w.append(l), b.append(w);
    const h = this.overlayLayer(t, (a == null ? void 0 : a.key) ?? i ?? "frame");
    h && w.append(h);
    const v = me("div");
    v.style.cssText = "display:flex;flex-direction:column;gap:6px;width:100%;height:100%;min-height:0", h && this.overlayLegend && v.append(this.overlayLegend), v.append(b), this.body.replaceChildren(v);
  }
  // xi.overlay/1 geometry riding the SAME frame (same seq) for this image entry,
  // drawn by the overlay plet's <xi-overlay-layer> over the full-image box. The
  // element is reused across frames so legend toggles (layers, NG only, labels)
  // persist. config.overlay: false disables; {legend, interactive, options}.
  overlayLayer(t, n) {
    var o;
    const r = (o = this.config) == null ? void 0 : o.overlay;
    if (r === !1) return null;
    const s = lo(t), i = s && Xn(s, n);
    if (!i) return null;
    let a = this.overlayEl;
    return a || (a = this.overlayEl = document.createElement("xi-overlay-layer"), r != null && r.legend && (this.overlayLegend = document.createElement("xi-overlay-legend"), this.overlayLegend.layer = a), r != null && r.interactive && a.setAttribute("interactive", ""), r != null && r.options && (a.options = r.options)), a.target = i.target, a.overlay = s, a;
  }
}
const wd = `
  :host { display:block; height:100%; box-sizing:border-box; background:var(--xi-bg,#1e1e1e);
          border:1px solid var(--xi-border,#444); border-radius:6px; color:var(--xi-fg,#ddd); overflow:hidden;
          font:13px/1.4 system-ui,sans-serif; }
  .hd { padding:4px 8px; font-size:11px; letter-spacing:.04em; text-transform:uppercase;
        color:var(--xi-muted,#aaa); border-bottom:1px solid var(--xi-border,#444); }
  .body { padding:8px; height:calc(100% - 24px); box-sizing:border-box; }
`;
function lr(e, t) {
  return e.attachShadow({ mode: "open" }), e.shadowRoot.innerHTML = `<style>${wd}</style>
    <div class="hd"></div><div class="body"></div>`, e.shadowRoot.querySelector(".hd").textContent = t || "", e.shadowRoot.querySelector(".body");
}
const _d = (e, t) => e.config && e.config.title || t;
function Fo(e) {
  return e == null ? { kind: "none", label: "—", color: "#bbb" } : e <= -99e4 ? { kind: "sys", label: "SYS", color: "#c084fc" } : e > 0 ? { kind: "ok", label: e > 1 ? `OK${e}` : "OK", color: "var(--xi-ok,#3ad17a)" } : e < 0 ? { kind: "ng", label: e < -1 ? `NG${-e}` : "NG", color: "var(--xi-ng,#ff5b5b)" } : { kind: "na", label: "NA", color: "var(--xi-warn,#ffb454)" };
}
class kd extends HTMLElement {
  connectedCallback() {
    this.body = lr(this, _d(this, "Verdict")), this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center", this.big = document.createElement("div"), this.big.style.cssText = "font-weight:800;font-size:clamp(20px,7vw,72px);line-height:1", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa);max-width:96%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", this.body.append(this.big, this.sub);
  }
  feed(t) {
    const n = t.result, r = Fo(n ? n.code : null);
    this.big.textContent = r.label, this.big.style.color = r.color, this.sub.textContent = n && n.msg ? n.msg : "";
  }
}
class Bo extends HTMLElement {
  constructor() {
    super(...arguments);
    te(this, "excluded", /* @__PURE__ */ new Set());
  }
  live(n) {
    return (n == null ? void 0 : n.run_id) != null && (n.$origin === void 0 || n.$origin === "live") && !this.excluded.has(n.run_id);
  }
  excludeRun(n) {
    this.excluded.has(n) || (this.excluded.add(n), this.excluded.size > 512 && this.excluded.delete(this.excluded.values().next().value), this.retract(n));
  }
}
class Ed extends Bo {
  connectedCallback() {
    var t, n;
    this.body = lr(this, ((t = this.config) == null ? void 0 : t.title) || "Throughput"), this.windowSec = ((n = this.config) == null ? void 0 : n.windowSec) || 60, this.stamps = [], this.lastResult = -1, this.lastCompute = null, this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px", this.big = document.createElement("div"), this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700;color:var(--xi-accent,#9ad)", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa)", this.body.append(this.big, this.sub), this.timer = setInterval(() => this.render(), 1e3);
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
class Td extends Bo {
  constructor() {
    super(...arguments);
    te(this, "recent", /* @__PURE__ */ new Map());
  }
  retract(n) {
    const r = this.recent.get(n);
    ["ok", "ng", "na"].includes(r) && this[r]--, this.recent.delete(n), this.feed({});
  }
  connectedCallback() {
    var n;
    this.body = lr(this, ((n = this.config) == null ? void 0 : n.title) || "Yield"), this.ok = 0, this.ng = 0, this.last = -1, this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px", this.big = document.createElement("div"), this.big.style.cssText = "font-size:clamp(18px,6vw,44px);font-weight:700", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa)", this.body.append(this.big, this.sub);
  }
  feed(n) {
    var a;
    const r = n.result;
    if (this.live(r) && r.run_id !== this.last) {
      this.last = r.run_id;
      const o = Fo(r.code);
      this.recent.set(r.run_id, o.kind), this.recent.size > 512 && this.recent.delete(this.recent.keys().next().value), o.kind === "ok" ? this.ok++ : o.kind === "ng" ? this.ng++ : o.kind === "na" && (this.na = (this.na || 0) + 1);
    }
    const s = this.ok + this.ng, i = s ? 100 * this.ok / s : 0;
    this.big.textContent = `${i.toFixed(1)}%`, this.big.style.color = i >= (((a = this.config) == null ? void 0 : a.warn) ?? 95) ? "var(--xi-ok,#3ad17a)" : "var(--xi-warn,#ffb454)", this.sub.textContent = `OK ${this.ok} / NG ${this.ng}` + (this.na ? ` · NA ${this.na}` : "");
  }
}
class Cd extends HTMLElement {
  connectedCallback() {
    var t;
    this.body = lr(this, ((t = this.config) == null ? void 0 : t.title) || "Dispatch groups"), this.body.style.cssText = "display:flex;flex-direction:column;gap:10px;padding:10px;overflow:auto", this.peak = {}, this.rows = {};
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
class Nd extends HTMLElement {
  connectedCallback() {
    var r, s, i;
    if (this.map) return;
    const t = ((r = this.config) == null ? void 0 : r.lang) || this.getAttribute("lang") || "", n = Vr(t || globalThis.navigator && navigator.language);
    this.body = lr(this, ((s = this.config) == null ? void 0 : s.title) || rt(n, "hmi.card")), this.body.style.padding = "0", this.map = document.createElement("xi-step-map"), (i = this.config) != null && i.sink && this.map.setAttribute("sink", this.config.sink), t && this.map.setAttribute("lang", t), this.body.appendChild(this.map), this._client && (this.map.client = this._client);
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
const zo = {
  verdict: kd,
  throughput: Ed,
  yield: Td,
  groups: Cd,
  steps: Nd,
  value: gd,
  image: Do,
  table: yd
};
for (const [e, t] of Object.entries(zo)) customElements.define(`xi-card-${e}`, t);
const Qs = (e) => !!(e && e.card), ln = (e) => !!(e && (e.dir === "row" || e.dir === "col") && Array.isArray(e.children) && e.children.length >= 1), yt = (e) => !!(e && Array.isArray(e.tabs) && e.tabs.length >= 1 && e.tabs.every((t) => t && t.child)), cr = () => ({ type: "verdict", bind: {}, config: { title: "(empty)" } });
function ei(e) {
  const t = e.children.length;
  return (Array.isArray(e.weights) && e.weights.length === t ? e.weights.slice() : Array(t).fill(1)).map((r) => typeof r == "number" && r > 0 ? r : 1);
}
function Sd(e) {
  const t = ei(e), n = t.reduce((r, s) => r + s, 0) || 1;
  return t.map((r) => r / n);
}
function jo(e, t) {
  return yt(e) ? e.tabs[t].child : e.children[t];
}
function Ad(e, t, n) {
  if (yt(e)) {
    const s = e.tabs.slice();
    return s[t] = { ...s[t], child: n }, { ...e, tabs: s };
  }
  const r = e.children.slice();
  return r[t] = n, { ...e, children: r };
}
function Rr(e, t, n = []) {
  if (Qs(e)) {
    t(e.card, n);
    return;
  }
  ln(e) ? e.children.forEach((r, s) => Rr(r, t, [...n, s])) : yt(e) && e.tabs.forEach((r, s) => Rr(r.child, t, [...n, s]));
}
function Gd(e) {
  let t = 0;
  return Rr(e, () => t++), t;
}
function Md(e, t) {
  let n = e;
  for (const r of t)
    if (ln(n) || yt(n)) n = jo(n, r);
    else return;
  return n;
}
function Ze(e, t, n) {
  if (t.length === 0) return n(e);
  const [r, ...s] = t;
  return Ad(e, r, Ze(jo(e, r), s, n));
}
function Yd(e, t, n, r = cr()) {
  return Ze(e, t, (s) => ({ dir: n === "col" ? "col" : "row", children: [s, { card: r }], weights: [1, 1] }));
}
function Kd(e, t, n, r = cr()) {
  if (n = n === "col" ? "col" : "row", t.length === 0) return { dir: n, children: [e, { card: r }], weights: [1, 1] };
  const s = t.slice(0, -1), i = t[t.length - 1], a = Md(e, s);
  return ln(a) && a.dir === n ? Ze(e, s, (o) => {
    const l = o.children.slice();
    l.splice(i + 1, 0, { card: r });
    const c = ei(o);
    return c.splice(i + 1, 0, c[i]), { ...o, children: l, weights: c };
  }) : Ze(e, t, (o) => ({ dir: n, children: [o, { card: r }], weights: [1, 1] }));
}
function Jd(e, t) {
  if (t.length === 0) return { card: cr() };
  const n = t.slice(0, -1), r = t[t.length - 1];
  return Ze(e, n, (s) => {
    if (!ln(s)) return s;
    const i = s.children.filter((o, l) => l !== r), a = ei(s).filter((o, l) => l !== r);
    return i.length === 1 ? i[0] : { ...s, children: i, weights: a };
  });
}
function Zd(e, t, n) {
  return Ze(e, t, () => ({ card: n }));
}
function Qd(e, t, n) {
  return Ze(e, t, (r) => ln(r) ? { ...r, weights: n.slice() } : r);
}
function eh(e, t) {
  return Ze(e, t, (n) => ({ tabs: [{ name: "Page 1", child: n }, { name: "Page 2", child: { card: cr() } }], active: 0 }));
}
function th(e, t, n, r = { card: cr() }) {
  return Ze(e, t, (s) => yt(s) ? { ...s, tabs: [...s.tabs, { name: n || `Page ${s.tabs.length + 1}`, child: r }], active: s.tabs.length } : s);
}
function nh(e, t, n) {
  return Ze(e, t, (r) => {
    if (!yt(r)) return r;
    const s = r.tabs.filter((i, a) => a !== n);
    return s.length === 1 ? s[0].child : { ...r, tabs: s, active: Math.max(0, Math.min(r.active || 0, s.length - 1)) };
  });
}
function rh(e, t, n, r) {
  return Ze(e, t, (s) => yt(s) ? { ...s, tabs: s.tabs.map((i, a) => a === n ? { ...i, name: r } : i) } : s);
}
function sh(e, t, n) {
  return Ze(e, t, (r) => yt(r) ? { ...r, active: n } : r);
}
function Ui(e, t = "root") {
  return Qs(e) ? e.card.type || e.card.contribution ? [] : [`${t}: leaf has no card.type`] : ln(e) ? e.children.flatMap((n, r) => Ui(n, `${t}.${r}`)) : yt(e) ? e.tabs.flatMap((n, r) => Ui(n.child, `${t}.${n.name || r}`)) : [`${t}: node is not a leaf {card}, split {dir,children}, or tabs {tabs}`];
}
function $d(e) {
  var n, r;
  const t = e.filter((s) => s.plugin === "expose");
  return ((n = t.find((s) => s.name === "expose")) == null ? void 0 : n.name) ?? ((r = t[0]) == null ? void 0 : r.name) ?? "expose";
}
function ih(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Map(t.map((i) => {
    var a;
    return [i.name, (a = i.contributes) == null ? void 0 : a.cards];
  })), s = $d(e);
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
function ah(e, t) {
  const n = /* @__PURE__ */ new Set();
  Rr(e.layout, (s) => n.add(s.contribution));
  const r = Array.isArray(e.contributions) ? e.contributions : t.keys();
  return [...new Set(r)].filter((s) => t.has(s) && !n.has(s)).map((s) => t.get(s));
}
function oh(e, { client: t, dashboard: n, pollStatsMs: r = 200 }) {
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
    const v = zo[h.type], y = s.createElement(v ? `xi-card-${h.type}` : "div");
    return v || (y.textContent = `unknown card: ${h.type}`, y.style.cssText = "color:#f88;padding:8px"), y.binding = h.bind || {}, y.config = h.config || {}, y.style.minWidth = "0", y.style.minHeight = "0", y.style.overflow = "hidden", v && o.push(y), y;
  }
  function f() {
    for (const h of o) {
      if (!("client" in h)) continue;
      const v = h.closest("[hidden]") ? null : t;
      h.client !== v && (h.client = v);
    }
  }
  function d(h) {
    let v = Math.min(h.active || 0, h.tabs.length - 1);
    const y = s.createElement("div");
    y.style.cssText = "display:flex;flex-direction:column;min-width:0;min-height:0;width:100%;height:100%";
    const _ = s.createElement("div");
    _.style.cssText = "display:flex;gap:2px;flex:0 0 auto;align-items:center;padding:2px 2px 0;overflow:auto";
    const k = s.createElement("div");
    k.style.cssText = "flex:1 1 0;min-width:0;min-height:0;position:relative";
    const C = [], E = [], M = () => {
      C.forEach((T, S) => {
        const A = S === v;
        T.style.background = A ? "#1e1e1e" : "#121212", T.style.color = A ? "#ddd" : "#888";
      }), E.forEach((T, S) => {
        T.hidden = S !== v, T.style.display = S === v ? T.dataset.disp || "" : "none";
      });
    };
    return h.tabs.forEach((T, S) => {
      const A = s.createElement("div");
      A.style.cssText = "padding:4px 11px;cursor:pointer;border-radius:6px 6px 0 0;border:1px solid #333;border-bottom:none;font:12px system-ui,sans-serif", A.textContent = T.name || `Page ${S + 1}`, A.onclick = () => {
        v = S, M(), f();
      }, C.push(A), _.appendChild(A);
      const $ = x(T.child);
      $.style.cssText += ";position:absolute;inset:0;min-width:0;min-height:0;border:1px solid #333;border-radius:0 6px 6px 6px;overflow:hidden", $.dataset.disp = $.style.display, E.push($), k.appendChild($);
    }), M(), y.append(_, k), y;
  }
  function x(h) {
    if (Qs(h)) return u(h.card);
    if (yt(h)) return d(h);
    if (!ln(h)) {
      const k = s.createElement("div");
      return k.textContent = "bad layout node", k.style.color = "#f88", k;
    }
    const v = h.dir === "col", y = s.createElement("div");
    y.style.cssText = `display:flex;flex-direction:${v ? "column" : "row"};min-width:0;min-height:0;width:100%;height:100%`;
    const _ = Sd(h);
    return h.children.forEach((k, C) => {
      const E = x(k);
      E.style.flex = `${_[C]} 1 0`, E.style.minWidth = "0", E.style.minHeight = "0", y.appendChild(E);
    }), y;
  }
  function p() {
    o = [], e.replaceChildren(), e.style.cssText += ";display:flex;min-width:0;min-height:0";
    const h = n && n.layout;
    if (!h) return;
    const v = x(h);
    v.style.flex = "1 1 0", v.style.minWidth = "0", v.style.minHeight = "0", e.appendChild(v), f(), c();
  }
  const m = (h) => {
    var v;
    for (const y of o) (v = y.excludeRun) == null || v.call(y, h.detail);
  };
  e.addEventListener("xi-nonlive", m);
  const b = [
    () => e.removeEventListener("xi-nonlive", m),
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
      b.forEach((h) => h()), clearInterval(w), e.replaceChildren();
    }
  };
}
const lh = [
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
  Af as BUSY_CLOSE_CODE,
  zo as CARDS,
  Wi as COLORMAPS,
  Ff as CONTROL_TAGS,
  Oo as RENDERERS,
  yo as STEPS_CHANNEL,
  Dd as SeatModel,
  gf as StepModel,
  xs as TOOLS,
  lh as XI_COMPONENTS,
  Pd as XiClient,
  Kd as addSibling,
  th as addTab,
  ah as appendedCards,
  Gd as countLeaves,
  If as createVsCodeApi,
  go as decodeXEX1,
  Au as describeOverlay,
  Rr as eachLeaf,
  cr as emptyCard,
  $d as exposeSink,
  Md as getNode,
  td as heatmapRGBA,
  Bu as hitTestOverlay,
  ed as imageRGBA,
  Bf as inferDescriptor,
  Fd as installVsCodeShim,
  Qs as isLeaf,
  ln as isSplit,
  yt as isTabs,
  Vr as langOf,
  yi as makeTool,
  oh as mountDashboard,
  Vd as mountLiveView,
  Ud as mountOverlayLayer,
  jd as mountPanel,
  Wd as mountParamPanel,
  qd as mountPluginlets,
  zd as mountSchema,
  $o as normalize,
  Mu as overlayDrawOps,
  lo as overlayFromFrame,
  sd as overlayOps,
  zf as paramsToControls,
  hf as parseStepTrace,
  ld as pickRenderer,
  nd as profilePoints,
  ih as projectCards,
  Mo as readScalars,
  Rd as registerDrawHook,
  Xd as registerTeachPanelDemo,
  Ld as registerTool,
  Pf as registerWidget,
  Jd as removePane,
  nh as removeTab,
  rh as renameTab,
  Hd as renderDescriptor,
  sh as setActive,
  Zd as setCard,
  Qd as setWeights,
  Yd as splitLeaf,
  id as tableRows,
  mf as traceFromFrame,
  Bd as unregisterWidget,
  Ui as validate,
  Sd as weightsOf,
  eh as wrapInTabs,
  rt as xiT
};
