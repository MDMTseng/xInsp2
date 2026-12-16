var El = Object.defineProperty;
var Ms = (e) => {
  throw TypeError(e);
};
var Tl = (e, t, n) => t in e ? El(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var Q = (e, t, n) => Tl(e, typeof t != "symbol" ? t + "" : t, n), fi = (e, t, n) => t.has(e) || Ms("Cannot " + n);
var b = (e, t, n) => (fi(e, t, "read from private field"), n ? n.call(e) : t.get(e)), R = (e, t, n) => t.has(e) ? Ms("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), O = (e, t, n, r) => (fi(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n), P = (e, t, n) => (fi(e, t, "access private method"), n);
var hi = (e, t, n, r) => ({
  set _(i) {
    O(e, t, i, n);
  },
  get _() {
    return b(e, t, r);
  }
});
var wa;
typeof window < "u" && ((wa = window.__svelte ?? (window.__svelte = {})).v ?? (wa.v = /* @__PURE__ */ new Set())).add("5");
const Cl = 1, Sl = 2, Ea = 4, Nl = 8, Al = 16, $l = 1, Ml = 4, Ol = 8, Il = 16, Ll = 1, Rl = 2, Ta = "[", Qi = "[!", Os = "[?", es = "]", Ln = {}, pe = Symbol("uninitialized"), Pl = "http://www.w3.org/1999/xhtml", Ca = !1;
var ts = Array.isArray, Dl = Array.prototype.indexOf, Hr = Array.prototype.includes, si = Array.from, qr = Object.keys, Ur = Object.defineProperty, ln = Object.getOwnPropertyDescriptor, Fl = Object.getOwnPropertyDescriptors, Bl = Object.prototype, jl = Array.prototype, Sa = Object.getPrototypeOf, Is = Object.isExtensible;
const zl = () => {
};
function Wl(e) {
  for (var t = 0; t < e.length; t++)
    e[t]();
}
function Na() {
  var e, t, n = new Promise((r, i) => {
    e = r, t = i;
  });
  return { promise: n, resolve: e, reject: t };
}
const _e = 2, Rn = 4, ai = 8, Aa = 1 << 24, ot = 16, ut = 32, Lt = 64, Ei = 128, Qe = 512, me = 1024, ve = 2048, xt = 4096, $e = 8192, Ue = 16384, mn = 32768, Ti = 1 << 25, Pn = 65536, Vr = 1 << 17, Hl = 1 << 18, bn = 1 << 19, ql = 1 << 20, bt = 1 << 25, hn = 65536, Xr = 1 << 21, kn = 1 << 22, Ut = 1 << 23, cn = Symbol("$state"), $a = Symbol("legacy props"), Ul = Symbol(""), Ar = Symbol("attributes"), Ci = Symbol("class"), Si = Symbol("style"), Gn = Symbol("text"), Ma = Symbol("form reset"), oi = new class extends Error {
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
), ns = 3, vr = 8;
function Vl() {
  throw new Error("https://svelte.dev/e/async_derived_orphan");
}
function Xl(e, t, n) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function Gl(e) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function Yl() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function Kl(e) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function Jl() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function Zl() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function Ql(e) {
  throw new Error("https://svelte.dev/e/props_invalid_value");
}
function ec() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function tc() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function nc() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function rc() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
function ic() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function li(e) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function sc() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function ac() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let G = !1;
function lt(e) {
  G = e;
}
let ie;
function Ve(e) {
  if (e === null)
    throw li(), Ln;
  return ie = e;
}
function gr() {
  return Ve(/* @__PURE__ */ Dt(ie));
}
function j(e) {
  if (G) {
    if (/* @__PURE__ */ Dt(ie) !== null)
      throw li(), Ln;
    ie = e;
  }
}
function oc(e = 1) {
  if (G) {
    for (var t = e, n = ie; t--; )
      n = /** @type {TemplateNode} */
      /* @__PURE__ */ Dt(n);
    ie = n;
  }
}
function Gr(e = !0) {
  for (var t = 0, n = ie; ; ) {
    if (n.nodeType === vr) {
      var r = (
        /** @type {Comment} */
        n.data
      );
      if (r === es) {
        if (t === 0) return n;
        t -= 1;
      } else (r === Ta || r === Qi || // "[1", "[2", etc. for if blocks
      r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
    }
    var i = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ Dt(n)
    );
    e && n.remove(), n = i;
  }
}
function Ia(e) {
  if (!e || e.nodeType !== vr)
    throw li(), Ln;
  return (
    /** @type {Comment} */
    e.data
  );
}
function La(e) {
  return e === this.v;
}
function lc(e, t) {
  return e != e ? t == t : e !== t || e !== null && typeof e == "object" || typeof e == "function";
}
function Ra(e) {
  return !lc(e, this.v);
}
let cc = !1, Me = null;
function Dn(e) {
  Me = e;
}
function ge(e, t = !1, n) {
  Me = {
    p: Me,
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
let Gt = [];
function Da() {
  var e = Gt;
  Gt = [], Wl(e);
}
function It(e) {
  if (Gt.length === 0 && !tr) {
    var t = Gt;
    queueMicrotask(() => {
      t === Gt && Da();
    });
  }
  Gt.push(e);
}
function uc() {
  for (; Gt.length > 0; )
    Da();
}
function Fa(e) {
  var t = q;
  if (t === null)
    return U.f |= Ut, e;
  if ((t.f & mn) === 0 && (t.f & Rn) === 0)
    throw e;
  qt(e, t);
}
function qt(e, t) {
  if (!(t !== null && (t.f & Ue) !== 0)) {
    for (; t !== null; ) {
      if ((t.f & Ei) !== 0) {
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
const dc = -7169;
function le(e, t) {
  e.f = e.f & dc | t;
}
function rs(e) {
  (e.f & Qe) !== 0 || e.deps === null ? le(e, me) : le(e, xt);
}
function Ba(e) {
  if (e !== null)
    for (const t of e)
      (t.f & _e) === 0 || (t.f & hn) === 0 || (t.f ^= hn, Ba(
        /** @type {Derived} */
        t.deps
      ));
}
function ja(e, t, n) {
  (e.f & ve) !== 0 ? t.add(e) : (e.f & xt) !== 0 && n.add(e), Ba(e.deps), le(e, me);
}
let Er = !1;
function fc(e) {
  var t = Er;
  try {
    return Er = !1, [e(), Er];
  } finally {
    Er = t;
  }
}
function hc(e) {
  let t = 0, n = pn(0), r;
  return () => {
    cs() && (D(n), ds(() => (t === 0 && (r = ms(() => e(() => nr(n)))), t += 1, () => {
      It(() => {
        t -= 1, t === 0 && (r == null || r(), r = void 0, nr(n));
      });
    })));
  };
}
var pc = Pn | bn;
function mc(e, t, n, r) {
  new bc(e, t, n, r);
}
var ze, lr, Ye, Zt, Le, Ke, Se, We, Tt, Qt, Bt, En, cr, ur, Ct, ni, se, za, Wa, Ha, Ni, $r, Mr, Ai, $i;
class bc {
  /**
   * @param {TemplateNode} node
   * @param {BoundaryProps} props
   * @param {((anchor: Node) => void)} children
   * @param {((error: unknown) => unknown) | undefined} [transform_error]
   */
  constructor(t, n, r, i) {
    R(this, se);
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
    R(this, ze);
    /** @type {TemplateNode | null} */
    R(this, lr, G ? ie : null);
    /** @type {BoundaryProps} */
    R(this, Ye);
    /** @type {((anchor: Node) => void)} */
    R(this, Zt);
    /** @type {Effect} */
    R(this, Le);
    /** @type {Effect | null} */
    R(this, Ke, null);
    /** @type {Effect | null} */
    R(this, Se, null);
    /** @type {Effect | null} */
    R(this, We, null);
    /** @type {DocumentFragment | null} */
    R(this, Tt, null);
    R(this, Qt, 0);
    R(this, Bt, 0);
    R(this, En, !1);
    /** @type {Set<Effect>} */
    R(this, cr, /* @__PURE__ */ new Set());
    /** @type {Set<Effect>} */
    R(this, ur, /* @__PURE__ */ new Set());
    /**
     * A source containing the number of pending async deriveds/expressions.
     * Only created if `$effect.pending()` is used inside the boundary,
     * otherwise updating the source results in needless `Batch.ensure()`
     * calls followed by no-op flushes
     * @type {Source<number> | null}
     */
    R(this, Ct, null);
    R(this, ni, hc(() => (O(this, Ct, pn(b(this, Qt))), () => {
      O(this, Ct, null);
    })));
    var s;
    O(this, ze, t), O(this, Ye, n), O(this, Zt, (a) => {
      var o = (
        /** @type {Effect} */
        q
      );
      o.b = this, o.f |= Ei, r(a);
    }), this.parent = /** @type {Effect} */
    q.b, this.transform_error = i ?? ((s = this.parent) == null ? void 0 : s.transform_error) ?? ((a) => a), O(this, Le, fs(() => {
      if (G) {
        const a = (
          /** @type {Comment} */
          b(this, lr)
        );
        gr();
        const o = a.data === Qi;
        if (a.data.startsWith(Os)) {
          const c = JSON.parse(a.data.slice(Os.length));
          P(this, se, Wa).call(this, c);
        } else o ? P(this, se, Ha).call(this) : P(this, se, za).call(this);
      } else
        P(this, se, Ni).call(this);
    }, pc)), G && O(this, ze, ie);
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(t) {
    ja(t, b(this, cr), b(this, ur));
  }
  /**
   * Returns `false` if the effect exists inside a boundary whose pending snippet is shown
   * @returns {boolean}
   */
  is_rendered() {
    return !this.is_pending && (!this.parent || this.parent.is_rendered());
  }
  has_pending_snippet() {
    return !!b(this, Ye).pending;
  }
  /**
   * Update the source that powers `$effect.pending()` inside this boundary,
   * and controls when the current `pending` snippet (if any) is removed.
   * Do not call from inside the class
   * @param {1 | -1} d
   * @param {Batch} batch
   */
  update_pending_count(t, n) {
    P(this, se, Ai).call(this, t, n), O(this, Qt, b(this, Qt) + t), !(!b(this, Ct) || b(this, En)) && (O(this, En, !0), It(() => {
      O(this, En, !1), b(this, Ct) && Fn(b(this, Ct), b(this, Qt));
    }));
  }
  get_effect_pending() {
    return b(this, ni).call(this), D(
      /** @type {Source<number>} */
      b(this, Ct)
    );
  }
  /** @param {unknown} error */
  error(t) {
    if (!b(this, Ye).onerror && !b(this, Ye).failed)
      throw t;
    z != null && z.is_fork ? (b(this, Ke) && z.skip_effect(b(this, Ke)), b(this, Se) && z.skip_effect(b(this, Se)), b(this, We) && z.skip_effect(b(this, We)), z.oncommit(() => {
      P(this, se, $i).call(this, t);
    })) : P(this, se, $i).call(this, t);
  }
}
ze = new WeakMap(), lr = new WeakMap(), Ye = new WeakMap(), Zt = new WeakMap(), Le = new WeakMap(), Ke = new WeakMap(), Se = new WeakMap(), We = new WeakMap(), Tt = new WeakMap(), Qt = new WeakMap(), Bt = new WeakMap(), En = new WeakMap(), cr = new WeakMap(), ur = new WeakMap(), Ct = new WeakMap(), ni = new WeakMap(), se = new WeakSet(), za = function() {
  try {
    O(this, Ke, Ze(() => b(this, Zt).call(this, b(this, ze))));
  } catch (t) {
    this.error(t);
  }
}, /**
 * @param {unknown} error The deserialized error from the server's hydration comment
 */
Wa = function(t) {
  const n = b(this, Ye).failed;
  n && O(this, We, Ze(() => {
    n(
      b(this, ze),
      () => t,
      () => () => {
      }
    );
  }));
}, Ha = function() {
  const t = b(this, Ye).pending;
  t && (this.is_pending = !0, O(this, Se, Ze(() => t(b(this, ze)))), It(() => {
    var n = O(this, Tt, document.createDocumentFragment()), r = vt();
    n.append(r), O(this, Ke, P(this, se, Mr).call(this, () => Ze(() => b(this, Zt).call(this, r)))), b(this, Bt) === 0 && (b(this, ze).before(n), O(this, Tt, null), dn(
      /** @type {Effect} */
      b(this, Se),
      () => {
        O(this, Se, null);
      }
    ), P(this, se, $r).call(
      this,
      /** @type {Batch} */
      z
    ));
  }));
}, Ni = function() {
  try {
    if (this.is_pending = this.has_pending_snippet(), O(this, Bt, 0), O(this, Qt, 0), O(this, Ke, Ze(() => {
      b(this, Zt).call(this, b(this, ze));
    })), b(this, Bt) > 0) {
      var t = O(this, Tt, document.createDocumentFragment());
      ps(b(this, Ke), t);
      const n = (
        /** @type {(anchor: Node) => void} */
        b(this, Ye).pending
      );
      O(this, Se, Ze(() => n(b(this, ze))));
    } else
      P(this, se, $r).call(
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
  this.is_pending = !1, t.transfer_effects(b(this, cr), b(this, ur));
}, /**
 * @template T
 * @param {() => T} fn
 */
Mr = function(t) {
  var n = q, r = U, i = Me;
  et(b(this, Le)), Be(b(this, Le)), Dn(b(this, Le).ctx);
  try {
    return Vt.ensure(), t();
  } catch (s) {
    return Fa(s), null;
  } finally {
    et(n), Be(r), Dn(i);
  }
}, /**
 * Updates the pending count associated with the currently visible pending snippet,
 * if any, such that we can replace the snippet with content once work is done
 * @param {1 | -1} d
 * @param {Batch} batch
 */
Ai = function(t, n) {
  var r;
  if (!this.has_pending_snippet()) {
    this.parent && P(r = this.parent, se, Ai).call(r, t, n);
    return;
  }
  O(this, Bt, b(this, Bt) + t), b(this, Bt) === 0 && (P(this, se, $r).call(this, n), b(this, Se) && dn(b(this, Se), () => {
    O(this, Se, null);
  }), b(this, Tt) && (b(this, ze).before(b(this, Tt)), O(this, Tt, null)));
}, /**
 * @param {unknown} error
 */
$i = function(t) {
  b(this, Ke) && (Oe(b(this, Ke)), O(this, Ke, null)), b(this, Se) && (Oe(b(this, Se)), O(this, Se, null)), b(this, We) && (Oe(b(this, We)), O(this, We, null)), G && (Ve(
    /** @type {TemplateNode} */
    b(this, lr)
  ), oc(), Ve(Gr()));
  var n = b(this, Ye).onerror;
  let r = b(this, Ye).failed;
  var i = !1, s = !1;
  const a = () => {
    if (i) {
      ac();
      return;
    }
    i = !0, s && rc(), b(this, We) !== null && dn(b(this, We), () => {
      O(this, We, null);
    }), P(this, se, Mr).call(this, () => {
      P(this, se, Ni).call(this);
    });
  }, o = (l) => {
    try {
      s = !0, n == null || n(l, a), s = !1;
    } catch (c) {
      qt(c, b(this, Le) && b(this, Le).parent);
    }
    r && O(this, We, P(this, se, Mr).call(this, () => {
      try {
        return Ze(() => {
          var c = (
            /** @type {Effect} */
            q
          );
          c.b = this, c.f |= Ei, r(
            b(this, ze),
            () => l,
            () => a
          );
        });
      } catch (c) {
        return qt(
          c,
          /** @type {Effect} */
          b(this, Le).parent
        ), null;
      }
    }));
  };
  It(() => {
    var l;
    try {
      l = this.transform_error(t);
    } catch (c) {
      qt(c, b(this, Le) && b(this, Le).parent);
      return;
    }
    l !== null && typeof l == "object" && typeof /** @type {any} */
    l.then == "function" ? l.then(
      o,
      /** @param {unknown} e */
      (c) => qt(c, b(this, Le) && b(this, Le).parent)
    ) : o(l);
  });
};
function vc(e, t, n, r) {
  const i = ir;
  var s = e.filter((y) => !y.settled), a = t.map(i);
  if (n.length === 0 && s.length === 0) {
    r(a);
    return;
  }
  var o = (
    /** @type {Effect} */
    q
  ), l = gc(), c = s.length === 1 ? s[0].promise : s.length > 1 ? Promise.all(s.map((y) => y.promise)) : null;
  function u(y) {
    if ((o.f & Ue) === 0) {
      l();
      try {
        r([...a, ...y]);
      } catch (p) {
        qt(p, o);
      }
      Yr();
    }
  }
  var d = qa();
  if (n.length === 0) {
    c.then(() => u([])).finally(d);
    return;
  }
  function f() {
    Promise.all(n.map((y) => /* @__PURE__ */ xc(y))).then(u).catch((y) => qt(y, o)).finally(d);
  }
  c ? c.then(() => {
    l(), f(), Yr();
  }) : f();
}
function gc() {
  var e = (
    /** @type {Effect} */
    q
  ), t = U, n = Me, r = (
    /** @type {Batch} */
    z
  );
  return function(s = !0) {
    et(e), Be(t), Dn(n), s && (e.f & Ue) === 0 && (r == null || r.activate(), r == null || r.apply());
  };
}
function Yr(e = !0) {
  et(null), Be(null), Dn(null), e && (z == null || z.deactivate());
}
function qa() {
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
  var t = _e | ve;
  return q !== null && (q.f |= bn), {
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
    parent: q,
    ac: null
  };
}
const Yn = Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function xc(e, t, n) {
  let r = (
    /** @type {Effect | null} */
    q
  );
  r === null && Vl();
  var i = (
    /** @type {Promise<V>} */
    /** @type {unknown} */
    void 0
  ), s = pn(
    /** @type {V} */
    pe
  ), a = !U, o = /* @__PURE__ */ new Set();
  return Oc(() => {
    var y, p;
    var l = (
      /** @type {Effect} */
      q
    ), c = Na();
    i = c.promise;
    try {
      Promise.resolve(e()).then(c.resolve, (v) => {
        v !== oi && c.reject(v);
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
        var d = qa();
      if (
        // boundary can be null if the async derived is inside an $effect.root not connected to the component render tree
        (y = r.b) != null && y.is_rendered()
      )
        (p = u.async_deriveds.get(l)) == null || p.reject(Yn);
      else
        for (const v of o.values())
          v.reject(Yn);
      o.add(c), u.async_deriveds.set(l, c);
    }
    const f = (v, m = void 0) => {
      d == null || d(), o.delete(c), m !== Yn && (u.activate(), m ? (s.f |= Ut, Fn(s, m)) : ((s.f & Ut) !== 0 && (s.f ^= Ut), Fn(s, v)), u.deactivate());
    };
    c.promise.then(f, (v) => f(null, v || "unknown"));
  }), us(() => {
    for (const l of o)
      l.reject(Yn);
  }), new Promise((l) => {
    function c(u) {
      function d() {
        u === i ? l(s) : c(i);
      }
      u.then(d, d);
    }
    c(i);
  });
}
// @__NO_SIDE_EFFECTS__
function Yt(e) {
  const t = /* @__PURE__ */ ir(e);
  return mo(t), t;
}
// @__NO_SIDE_EFFECTS__
function Ua(e) {
  const t = /* @__PURE__ */ ir(e);
  return t.equals = Ra, t;
}
function yc(e) {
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
function is(e) {
  var t, n = q, r = e.parent;
  if (!Rt && r !== null && e.v !== pe && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (r.f & (Ue | $e)) !== 0)
    return ic(), e.v;
  et(r);
  try {
    e.f &= ~hn, yc(e), t = xo(e);
  } finally {
    et(n);
  }
  return t;
}
function Va(e) {
  var t = is(e);
  if (!e.equals(t) && (e.wv = vo(), (!(z != null && z.is_fork) || e.deps === null) && (z !== null ? (z.capture(e, t, !0), er == null || er.capture(e, t, !0)) : e.v = t, e.deps === null))) {
    le(e, me);
    return;
  }
  Rt || (we !== null ? (cs() || z != null && z.is_fork) && we.set(e, t) : rs(e));
}
function wc(e) {
  var t, n;
  if (e.effects !== null)
    for (const r of e.effects)
      (r.teardown || r.ac) && ((t = r.teardown) == null || t.call(r), (n = r.ac) == null || n.abort(oi), r.fn !== null && (r.teardown = zl), r.ac = null, sr(r, 0), hs(r));
}
function Xa(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      t.teardown && t.fn !== null && jn(t);
}
let pi = null, xn = null, z = null, er = null, we = null, Mi = null, tr = !1, mi = !1, _n = null, Or = null;
var Ls = 0;
let _c = 1;
var Tn, jt, en, Cn, Sn, Nn, St, An, Re, dr, Nt, st, ht, $n, tn, te, Oi, Kn, Ii, Ga, Ya, wn, kc, Jn;
const ri = class ri {
  constructor() {
    R(this, te);
    Q(this, "id", _c++);
    /** True as soon as `#process` was called */
    R(this, Tn, !1);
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
    R(this, dr, []);
    /**
     * Deferred effects (which run after async work has completed) that are DIRTY
     * @type {Set<Effect>}
     */
    R(this, Nt, /* @__PURE__ */ new Set());
    /**
     * Deferred effects that are MAYBE_DIRTY
     * @type {Set<Effect>}
     */
    R(this, st, /* @__PURE__ */ new Set());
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
    xn === null ? pi = xn = this : (O(xn, en, this), O(this, jt, xn)), xn = this;
  }
  /**
   * Add an effect to the #skipped_branches map and reset its children
   * @param {Effect} effect
   */
  skip_effect(t) {
    b(this, ht).has(t) || b(this, ht).set(t, { d: [], m: [] }), b(this, $n).delete(t);
  }
  /**
   * Remove an effect from the #skipped_branches map and reschedule
   * any tracked dirty/maybe_dirty child effects
   * @param {Effect} effect
   * @param {(e: Effect) => void} callback
   */
  unskip_effect(t, n = (r) => this.schedule(r)) {
    var r = b(this, ht).get(t);
    if (r) {
      b(this, ht).delete(t);
      for (var i of r.d)
        le(i, ve), n(i);
      for (i of r.m)
        le(i, xt), n(i);
    }
    b(this, $n).add(t);
  }
  /**
   * Associate a change to a given source with the current
   * batch, noting its previous and current values
   * @param {Value} source
   * @param {any} value
   * @param {boolean} [is_derived]
   */
  capture(t, n, r = !1) {
    t.v !== pe && !this.previous.has(t) && this.previous.set(t, t.v), (t.f & Ut) === 0 && (this.current.set(t, [n, r]), we == null || we.set(t, n)), this.is_fork || (t.v = n);
  }
  activate() {
    z = this;
  }
  deactivate() {
    z = null, we = null;
  }
  flush() {
    try {
      mi = !0, z = this, P(this, te, Kn).call(this);
    } finally {
      Ls = 0, Mi = null, _n = null, Or = null, mi = !1, z = null, we = null, un.clear();
    }
  }
  discard() {
    var t;
    for (const n of b(this, Sn)) n(this);
    b(this, Sn).clear();
    for (const n of this.async_deriveds.values())
      n.reject(Yn);
    P(this, te, Jn).call(this), (t = b(this, An)) == null || t.resolve();
  }
  /**
   * @param {Effect} effect
   */
  register_created_effect(t) {
    b(this, dr).push(t);
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  increment(t, n) {
    if (O(this, Nn, b(this, Nn) + 1), t) {
      let r = b(this, St).get(n) ?? 0;
      b(this, St).set(n, r + 1);
    }
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  decrement(t, n) {
    if (O(this, Nn, b(this, Nn) - 1), t) {
      let r = b(this, St).get(n) ?? 0;
      r === 1 ? b(this, St).delete(n) : b(this, St).set(n, r - 1);
    }
    b(this, tn) || (O(this, tn, !0), It(() => {
      O(this, tn, !1), this.linked && this.flush();
    }));
  }
  /**
   * @param {Set<Effect>} dirty_effects
   * @param {Set<Effect>} maybe_dirty_effects
   */
  transfer_effects(t, n) {
    for (const r of t)
      b(this, Nt).add(r);
    for (const r of n)
      b(this, st).add(r);
    t.clear(), n.clear();
  }
  /** @param {(batch: Batch) => void} fn */
  oncommit(t) {
    b(this, Cn).add(t);
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(t) {
    b(this, Sn).add(t);
  }
  settled() {
    return (b(this, An) ?? O(this, An, Na())).promise;
  }
  static ensure() {
    if (z === null) {
      const t = z = new ri();
      !mi && !tr && It(() => {
        b(t, Tn) || t.flush();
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
    var i;
    if (Mi = t, (i = t.b) != null && i.is_pending && (t.f & (Rn | ai | Aa)) !== 0 && (t.f & mn) === 0) {
      t.b.defer_effect(t);
      return;
    }
    for (var n = t; n.parent !== null; ) {
      n = n.parent;
      var r = n.f;
      if (_n !== null && n === q && (U === null || (U.f & _e) === 0))
        return;
      if ((r & (Lt | ut)) !== 0) {
        if ((r & me) === 0)
          return;
        n.f ^= me;
      }
    }
    b(this, Re).push(n);
  }
};
Tn = new WeakMap(), jt = new WeakMap(), en = new WeakMap(), Cn = new WeakMap(), Sn = new WeakMap(), Nn = new WeakMap(), St = new WeakMap(), An = new WeakMap(), Re = new WeakMap(), dr = new WeakMap(), Nt = new WeakMap(), st = new WeakMap(), ht = new WeakMap(), $n = new WeakMap(), tn = new WeakMap(), te = new WeakSet(), Oi = function() {
  if (this.is_fork) return !0;
  for (const r of b(this, St).keys()) {
    for (var t = r, n = !1; t.parent !== null; ) {
      if (b(this, ht).has(t)) {
        n = !0;
        break;
      }
      t = t.parent;
    }
    if (!n)
      return !0;
  }
  return !1;
}, Kn = function() {
  var l, c, u, d;
  O(this, Tn, !0), Ls++ > 1e3 && (P(this, te, Jn).call(this), Ec());
  for (const f of b(this, Nt))
    b(this, st).delete(f), le(f, ve), this.schedule(f);
  for (const f of b(this, st))
    le(f, xt), this.schedule(f);
  const t = b(this, Re);
  O(this, Re, []), this.apply();
  var n = _n = [], r = [], i = Or = [];
  for (const f of t)
    try {
      P(this, te, Ii).call(this, f, n, r);
    } catch (y) {
      throw Za(f), P(this, te, Oi).call(this) || this.discard(), y;
    }
  if (z = null, i.length > 0) {
    var s = ri.ensure();
    for (const f of i)
      s.schedule(f);
  }
  if (_n = null, Or = null, P(this, te, Oi).call(this)) {
    P(this, te, wn).call(this, r), P(this, te, wn).call(this, n);
    for (const [f, y] of b(this, ht))
      Ja(f, y);
    i.length > 0 && /** @type {unknown} */
    P(l = z, te, Kn).call(l);
    return;
  }
  const a = P(this, te, Ga).call(this);
  if (a) {
    P(this, te, wn).call(this, r), P(this, te, wn).call(this, n), P(c = a, te, Ya).call(c, this);
    return;
  }
  b(this, Nt).clear(), b(this, st).clear();
  for (const f of b(this, Cn)) f(this);
  b(this, Cn).clear(), er = this, Rs(r), Rs(n), er = null, (u = b(this, An)) == null || u.resolve();
  var o = (
    /** @type {Batch | null} */
    /** @type {unknown} */
    z
  );
  if (b(this, Nn) === 0 && (b(this, Re).length === 0 || o !== null) && P(this, te, Jn).call(this), b(this, Re).length > 0)
    if (o !== null) {
      const f = o;
      b(f, Re).push(...b(this, Re).filter((y) => !b(f, Re).includes(y)));
    } else
      o = this;
  o !== null && P(d = o, te, Kn).call(d);
}, /**
 * Traverse the effect tree, executing effects or stashing
 * them for later execution as appropriate
 * @param {Effect} root
 * @param {Effect[]} effects
 * @param {Effect[]} render_effects
 */
Ii = function(t, n, r) {
  t.f ^= me;
  for (var i = t.first; i !== null; ) {
    var s = i.f, a = (s & (ut | Lt)) !== 0, o = a && (s & me) !== 0, l = o || (s & $e) !== 0 || b(this, ht).has(i);
    if (!l && i.fn !== null) {
      a ? i.f ^= me : (s & Rn) !== 0 ? n.push(i) : xr(i) && ((s & ot) !== 0 && b(this, st).add(i), jn(i));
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
}, Ga = function() {
  for (var t = b(this, jt); t !== null; ) {
    if (!t.is_fork) {
      for (const [n, [, r]] of this.current)
        if (t.current.has(n) && !r)
          return t;
    }
    t = b(t, jt);
  }
  return null;
}, /**
 * @param {Batch} batch
 */
Ya = function(t) {
  var r;
  for (const [i, s] of t.current)
    !this.previous.has(i) && t.previous.has(i) && this.previous.set(i, t.previous.get(i)), this.current.set(i, s);
  for (const [i, s] of t.async_deriveds) {
    const a = this.async_deriveds.get(i);
    a && s.promise.then(a.resolve).catch(a.reject);
  }
  t.async_deriveds.clear(), this.transfer_effects(b(t, Nt), b(t, st));
  const n = (i) => {
    var s = i.reactions;
    if (s !== null)
      for (const l of s) {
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
          a & (kn | ot) && !this.async_deriveds.has(o) && (b(this, st).delete(o), le(o, ve), this.schedule(o));
        }
      }
  };
  for (const i of this.current.keys())
    n(i);
  this.oncommit(() => t.discard()), P(r = t, te, Jn).call(r), z = this, P(this, te, Kn).call(this);
}, /**
 * @param {Effect[]} effects
 */
wn = function(t) {
  for (var n = 0; n < t.length; n += 1)
    ja(t[n], b(this, Nt), b(this, st));
}, kc = function() {
  var d;
  for (let f = pi; f !== null; f = b(f, en)) {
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
    var i = [...f.current.keys()].filter(
      (y) => !/** @type {[any, boolean]} */
      f.current.get(y)[1]
    );
    if (!(!b(f, Tn) || i.length === 0)) {
      var s = i.filter((y) => !this.current.has(y));
      if (s.length === 0)
        t && f.discard();
      else if (n.length > 0) {
        if (t)
          for (const y of b(this, $n))
            f.unskip_effect(y, (p) => {
              var v;
              (p.f & (ot | kn)) !== 0 ? f.schedule(p) : P(v = f, te, wn).call(v, [p]);
            });
        f.activate();
        var a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map();
        for (var l of n)
          Ka(l, s, a, o);
        o = /* @__PURE__ */ new Map();
        var c = [...f.current].filter(([y, p]) => {
          const v = this.current.get(y);
          return v ? v[0] !== p[0] || v[1] !== p[1] : !0;
        }).map(([y]) => y);
        if (c.length > 0)
          for (const y of b(this, dr))
            (y.f & (Ue | $e | Vr)) === 0 && ss(y, c, o) && ((y.f & (kn | ot)) !== 0 ? (le(y, ve), f.schedule(y)) : b(f, Nt).add(y));
        if (b(f, Re).length > 0 && !b(f, tn)) {
          f.apply();
          for (var u of b(f, Re))
            P(d = f, te, Ii).call(d, u, [], []);
          O(f, Re, []);
        }
        f.deactivate();
      }
    }
  }
}, Jn = function() {
  if (this.linked) {
    var t = b(this, jt), n = b(this, en);
    t === null ? pi = n : O(t, en, n), n === null ? xn = t : O(n, jt, t), this.linked = !1;
  }
};
let Vt = ri;
function I(e) {
  var t = tr;
  tr = !0;
  try {
    for (var n; ; ) {
      if (uc(), z === null)
        return (
          /** @type {T} */
          n
        );
      z.flush();
    }
  } finally {
    tr = t;
  }
}
function Ec() {
  try {
    Jl();
  } catch (e) {
    qt(e, Mi);
  }
}
let rt = null;
function Rs(e) {
  var t = e.length;
  if (t !== 0) {
    for (var n = 0; n < t; ) {
      var r = e[n++];
      if ((r.f & (Ue | $e)) === 0 && xr(r) && (rt = /* @__PURE__ */ new Set(), jn(r), r.deps === null && r.first === null && r.nodes === null && r.teardown === null && r.ac === null && fo(r), (rt == null ? void 0 : rt.size) > 0)) {
        un.clear();
        for (const i of rt) {
          if ((i.f & (Ue | $e)) !== 0) continue;
          const s = [i];
          let a = i.parent;
          for (; a !== null; )
            rt.has(a) && (rt.delete(a), s.push(a)), a = a.parent;
          for (let o = s.length - 1; o >= 0; o--) {
            const l = s[o];
            (l.f & (Ue | $e)) === 0 && jn(l);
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
    for (const i of e.reactions) {
      const s = i.f;
      (s & _e) !== 0 ? Ka(
        /** @type {Derived} */
        i,
        t,
        n,
        r
      ) : (s & (kn | ot)) !== 0 && (s & ve) === 0 && ss(i, t, r) && (le(i, ve), as(
        /** @type {Effect} */
        i
      ));
    }
}
function ss(e, t, n) {
  const r = n.get(e);
  if (r !== void 0) return r;
  if (e.deps !== null)
    for (const i of e.deps) {
      if (Hr.call(t, i))
        return !0;
      if ((i.f & _e) !== 0 && ss(
        /** @type {Derived} */
        i,
        t,
        n
      ))
        return n.set(
          /** @type {Derived} */
          i,
          !0
        ), !0;
    }
  return n.set(e, !1), !1;
}
function as(e) {
  z.schedule(e);
}
function Ja(e, t) {
  if (!((e.f & ut) !== 0 && (e.f & me) !== 0)) {
    (e.f & ve) !== 0 ? t.d.push(e) : (e.f & xt) !== 0 && t.m.push(e), le(e, me);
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
function it(e, t) {
  const n = pn(e);
  return mo(n), n;
}
// @__NO_SIDE_EFFECTS__
function eo(e, t = !1, n = !0) {
  const r = pn(e);
  return t || (r.equals = Ra), r;
}
function qe(e, t, n = !1) {
  U !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!ct || (U.f & Vr) !== 0) && Pa() && (U.f & (_e | ot | kn | Vr)) !== 0 && (gt === null || !gt.has(e)) && nc();
  let r = n ? Mt(t) : t;
  return Fn(e, r, Or);
}
function Fn(e, t, n = null) {
  if (!e.equals(t)) {
    un.set(e, Rt ? t : e.v);
    var r = Vt.ensure();
    if (r.capture(e, t), (e.f & _e) !== 0) {
      const i = (
        /** @type {Derived} */
        e
      );
      (e.f & ve) !== 0 && is(i), we === null && rs(i);
    }
    e.wv = vo(), to(e, ve, n), q !== null && (q.f & me) !== 0 && (q.f & (ut | Lt)) === 0 && (Ge === null ? Rc([e]) : Ge.push(e)), !r.is_fork && Kr.size > 0 && !Qa && Tc();
  }
  return t;
}
function Tc() {
  Qa = !1;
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
function nr(e) {
  qe(e, e.v + 1);
}
function to(e, t, n) {
  var r = e.reactions;
  if (r !== null)
    for (var i = r.length, s = 0; s < i; s++) {
      var a = r[s], o = a.f, l = (o & ve) === 0;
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
        we == null || we.delete(c), (o & hn) === 0 && (o & Qe && (q === null || (q.f & Xr) === 0) && (a.f |= hn), to(c, xt, n));
      } else if (l) {
        var u = (
          /** @type {Effect} */
          a
        );
        (o & ot) !== 0 && rt !== null && rt.add(u), n !== null ? n.push(u) : as(u);
      }
    }
}
function Mt(e) {
  if (typeof e != "object" || e === null || cn in e)
    return e;
  const t = Sa(e);
  if (t !== Bl && t !== jl)
    return e;
  var n = /* @__PURE__ */ new Map(), r = ts(e), i = /* @__PURE__ */ it(0), s = fn, a = (o) => {
    if (fn === s)
      return o();
    var l = U, c = fn;
    Be(null), js(s);
    var u = o();
    return Be(l), js(c), u;
  };
  return r && n.set("length", /* @__PURE__ */ it(
    /** @type {any[]} */
    e.length
  )), new Proxy(
    /** @type {any} */
    e,
    {
      defineProperty(o, l, c) {
        (!("value" in c) || c.configurable === !1 || c.enumerable === !1 || c.writable === !1) && ec();
        var u = n.get(l);
        return u === void 0 ? a(() => {
          var d = /* @__PURE__ */ it(c.value);
          return n.set(l, d), d;
        }) : qe(u, c.value, !0), !0;
      },
      deleteProperty(o, l) {
        var c = n.get(l);
        if (c === void 0) {
          if (l in o) {
            const u = a(() => /* @__PURE__ */ it(pe));
            n.set(l, u), nr(i);
          }
        } else
          qe(c, pe), nr(i);
        return !0;
      },
      get(o, l, c) {
        var y;
        if (l === cn)
          return e;
        var u = n.get(l), d = l in o;
        if (u === void 0 && (!d || (y = ln(o, l)) != null && y.writable) && (u = a(() => {
          var p = Mt(d ? o[l] : pe), v = /* @__PURE__ */ it(p);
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
        if (c !== void 0 || q !== null && (!u || (f = ln(o, l)) != null && f.writable)) {
          c === void 0 && (c = a(() => {
            var y = u ? Mt(o[l]) : pe, p = /* @__PURE__ */ it(y);
            return p;
          }), n.set(l, c));
          var d = D(c);
          if (d === pe)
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
            p !== void 0 ? qe(p, pe) : y in o && (p = a(() => /* @__PURE__ */ it(pe)), n.set(y + "", p));
          }
        if (d === void 0)
          (!f || (g = ln(o, l)) != null && g.writable) && (d = a(() => /* @__PURE__ */ it(void 0)), qe(d, Mt(c)), n.set(l, d));
        else {
          f = d.v !== pe;
          var v = a(() => Mt(c));
          qe(d, v);
        }
        var m = Reflect.getOwnPropertyDescriptor(o, l);
        if (m != null && m.set && m.set.call(u, c), !f) {
          if (r && typeof l == "string") {
            var w = (
              /** @type {Source<number>} */
              n.get("length")
            ), h = Number(l);
            Number.isInteger(h) && h >= w.v && qe(w, h + 1);
          }
          nr(i);
        }
        return !0;
      },
      ownKeys(o) {
        D(i);
        var l = Reflect.ownKeys(o).filter((d) => {
          var f = n.get(d);
          return f === void 0 || f.v !== pe;
        });
        for (var [c, u] of n)
          u.v !== pe && !(c in o) && l.push(c);
        return l;
      },
      setPrototypeOf() {
        tc();
      }
    }
  );
}
function Ps(e) {
  try {
    if (e !== null && typeof e == "object" && cn in e)
      return e[cn];
  } catch {
  }
  return e;
}
function Cc(e, t) {
  return Object.is(Ps(e), Ps(t));
}
var Ds, no, ro, io;
function Li() {
  if (Ds === void 0) {
    Ds = window, no = /Firefox/.test(navigator.userAgent);
    var e = Element.prototype, t = Node.prototype, n = Text.prototype;
    ro = ln(t, "firstChild").get, io = ln(t, "nextSibling").get, Is(e) && (e[Ci] = void 0, e[Ar] = null, e[Si] = void 0, e.__e = void 0), Is(n) && (n[Gn] = void 0);
  }
}
function vt(e = "") {
  return document.createTextNode(e);
}
// @__NO_SIDE_EFFECTS__
function Bn(e) {
  return (
    /** @type {TemplateNode | null} */
    ro.call(e)
  );
}
// @__NO_SIDE_EFFECTS__
function Dt(e) {
  return (
    /** @type {TemplateNode | null} */
    io.call(e)
  );
}
function W(e, t) {
  if (!G)
    return /* @__PURE__ */ Bn(e);
  var n = /* @__PURE__ */ Bn(ie);
  if (n === null)
    n = ie.appendChild(vt());
  else if (t && n.nodeType !== ns) {
    var r = vt();
    return n == null || n.before(r), Ve(r), r;
  }
  return t && oo(
    /** @type {Text} */
    n
  ), Ve(n), n;
}
function J(e, t = 1, n = !1) {
  let r = G ? ie : e;
  for (var i; t--; )
    i = r, r = /** @type {TemplateNode} */
    /* @__PURE__ */ Dt(r);
  if (!G)
    return r;
  if (n) {
    if ((r == null ? void 0 : r.nodeType) !== ns) {
      var s = vt();
      return r === null ? i == null || i.after(s) : r.before(s), Ve(s), s;
    }
    oo(
      /** @type {Text} */
      r
    );
  }
  return Ve(r), r;
}
function so(e) {
  e.textContent = "";
}
function ao() {
  return !1;
}
function os(e, t, n) {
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
  for (; t !== null && t.nodeType === ns; )
    t.remove(), e.nodeValue += /** @type {string} */
    t.nodeValue, t = e.nextSibling;
}
let Fs = !1;
function Sc() {
  Fs || (Fs = !0, document.addEventListener(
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
function ls(e) {
  var t = U, n = q;
  Be(null), et(null);
  try {
    return e();
  } finally {
    Be(t), et(n);
  }
}
function Nc(e) {
  q === null && (U === null && Kl(), Yl()), Rt && Gl();
}
function Ac(e, t) {
  var n = t.last;
  n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
}
function wt(e, t) {
  var n = q;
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
  z == null || z.register_created_effect(r);
  var i = r;
  if ((e & Rn) !== 0)
    _n !== null ? _n.push(r) : Vt.ensure().schedule(r);
  else if (t !== null) {
    try {
      jn(r);
    } catch (a) {
      throw Oe(r), a;
    }
    i.deps === null && i.teardown === null && i.nodes === null && i.first === i.last && // either `null`, or a singular child
    (i.f & bn) === 0 && (i = i.first, (e & ot) !== 0 && (e & Pn) !== 0 && i !== null && (i.f |= Pn));
  }
  if (i !== null && (i.parent = n, n !== null && Ac(i, n), U !== null && (U.f & _e) !== 0 && (e & Lt) === 0)) {
    var s = (
      /** @type {Derived} */
      U
    );
    (s.effects ?? (s.effects = [])).push(i);
  }
  return r;
}
function cs() {
  return U !== null && !ct;
}
function us(e) {
  const t = wt(ai, null);
  return le(t, me), t.teardown = e, t;
}
function ci(e) {
  Nc();
  var t = (
    /** @type {Effect} */
    q.f
  ), n = !U && (t & ut) !== 0 && Me !== null && !Me.i;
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
  return wt(Rn | ql, e);
}
function $c(e) {
  Vt.ensure();
  const t = wt(Lt | bn, e);
  return () => {
    Oe(t);
  };
}
function Mc(e) {
  Vt.ensure();
  const t = wt(Lt | bn, e);
  return (n = {}) => new Promise((r) => {
    n.outro ? dn(t, () => {
      Oe(t), r(void 0);
    }) : (Oe(t), r(void 0));
  });
}
function co(e) {
  return wt(Rn, e);
}
function Oc(e) {
  return wt(kn | bn, e);
}
function ds(e, t = 0) {
  return wt(ai | t, e);
}
function Z(e, t = [], n = [], r = []) {
  vc(r, t, n, (i) => {
    wt(ai, () => {
      e(...i.map(D));
    });
  });
}
function fs(e, t = 0) {
  var n = wt(ot | t, e);
  return n;
}
function Ze(e) {
  return wt(ut | bn, e);
}
function uo(e) {
  var t = e.teardown;
  if (t !== null) {
    const n = Rt, r = U;
    Bs(!0), Be(null);
    try {
      t.call(null);
    } finally {
      Bs(n), Be(r);
    }
  }
}
function hs(e, t = !1) {
  var n = e.first;
  for (e.first = e.last = null; n !== null; ) {
    const i = n.ac;
    i !== null && ls(() => {
      i.abort(oi);
    });
    var r = n.next;
    (n.f & Lt) !== 0 ? n.parent = null : Oe(n, t), n = r;
  }
}
function Ic(e) {
  for (var t = e.first; t !== null; ) {
    var n = t.next;
    (t.f & ut) === 0 && Oe(t), t = n;
  }
}
function Oe(e, t = !0) {
  var n = !1;
  (t || (e.f & Hl) !== 0) && e.nodes !== null && e.nodes.end !== null && (Lc(
    e.nodes.start,
    /** @type {TemplateNode} */
    e.nodes.end
  ), n = !0), e.f |= Ti, hs(e, t && !n), sr(e, 0);
  var r = e.nodes && e.nodes.t;
  if (r !== null)
    for (const s of r)
      s.stop();
  uo(e), e.f ^= Ti, e.f |= Ue;
  var i = e.parent;
  i !== null && i.first !== null && fo(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.fn = e.nodes = e.ac = e.b = null;
}
function Lc(e, t) {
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
  var i = () => {
    n && Oe(e), t && t();
  }, s = r.length;
  if (s > 0) {
    var a = () => --s || i();
    for (var o of r)
      o.out(a);
  } else
    i();
}
function ho(e, t, n) {
  if ((e.f & $e) === 0) {
    e.f ^= $e;
    var r = e.nodes && e.nodes.t;
    if (r !== null)
      for (const o of r)
        (o.is_global || n) && t.push(o);
    for (var i = e.first; i !== null; ) {
      var s = i.next;
      if ((i.f & Lt) === 0) {
        var a = (i.f & Pn) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (i.f & ut) !== 0 && (e.f & ot) !== 0;
        ho(i, t, a ? n : !1);
      }
      i = s;
    }
  }
}
function Jr(e) {
  po(e, !0);
}
function po(e, t) {
  if ((e.f & $e) !== 0) {
    e.f ^= $e, (e.f & me) === 0 && (le(e, ve), Vt.ensure().schedule(e));
    for (var n = e.first; n !== null; ) {
      var r = n.next, i = (n.f & Pn) !== 0 || (n.f & ut) !== 0;
      po(n, i ? t : !1), n = r;
    }
    var s = e.nodes && e.nodes.t;
    if (s !== null)
      for (const a of s)
        (a.is_global || t) && a.in();
  }
}
function ps(e, t) {
  if (e.nodes)
    for (var n = e.nodes.start, r = e.nodes.end; n !== null; ) {
      var i = n === r ? null : /* @__PURE__ */ Dt(n);
      t.append(n), n = i;
    }
}
let Ir = !1, Rt = !1;
function Bs(e) {
  Rt = e;
}
let U = null, ct = !1;
function Be(e) {
  U = e;
}
let q = null;
function et(e) {
  q = e;
}
let gt = null;
function mo(e) {
  U !== null && (gt ?? (gt = /* @__PURE__ */ new Set())).add(e);
}
let De = null, je = 0, Ge = null;
function Rc(e) {
  Ge = e;
}
let bo = 1, Kt = 0, fn = Kt;
function js(e) {
  fn = e;
}
function vo() {
  return ++bo;
}
function xr(e) {
  var t = e.f;
  if ((t & ve) !== 0)
    return !0;
  if (t & _e && (e.f &= ~hn), (t & xt) !== 0) {
    for (var n = (
      /** @type {Value[]} */
      e.deps
    ), r = n.length, i = 0; i < r; i++) {
      var s = n[i];
      if (xr(
        /** @type {Derived} */
        s
      ) && Va(
        /** @type {Derived} */
        s
      ), s.wv > e.wv)
        return !0;
    }
    (t & Qe) !== 0 && // During time traveling we don't want to reset the status so that
    // traversal of the graph in the other batches still happens
    we === null && le(e, me);
  }
  return !1;
}
function go(e, t, n = !0) {
  var r = e.reactions;
  if (r !== null && !(gt !== null && gt.has(e)))
    for (var i = 0; i < r.length; i++) {
      var s = r[i];
      (s.f & _e) !== 0 ? go(
        /** @type {Derived} */
        s,
        t,
        !1
      ) : t === s && (n ? le(s, ve) : (s.f & me) !== 0 && le(s, xt), as(
        /** @type {Effect} */
        s
      ));
    }
}
function xo(e) {
  var v;
  var t = De, n = je, r = Ge, i = U, s = gt, a = Me, o = ct, l = fn, c = e.f;
  De = /** @type {null | Value[]} */
  null, je = 0, Ge = null, U = (c & (ut | Lt)) === 0 ? e : null, gt = null, Dn(e.ctx), ct = !1, fn = ++Kt, e.ac !== null && (ls(() => {
    e.ac.abort(oi);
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
      if (y || sr(e, je), f !== null && je > 0)
        for (f.length = je + De.length, p = 0; p < De.length; p++)
          f[je + p] = De[p];
      else
        e.deps = f = De;
      if (cs() && (e.f & Qe) !== 0)
        for (p = je; p < f.length; p++)
          ((v = f[p]).reactions ?? (v.reactions = [])).push(e);
    } else !y && f !== null && je < f.length && (sr(e, je), f.length = je);
    if (Pa() && Ge !== null && !ct && f !== null && (e.f & (_e | xt | ve)) === 0)
      for (p = 0; p < /** @type {Source[]} */
      Ge.length; p++)
        go(
          Ge[p],
          /** @type {Effect} */
          e
        );
    if (i !== null && i !== e) {
      if (Kt++, i.deps !== null)
        for (let m = 0; m < n; m += 1)
          i.deps[m].rv = Kt;
      if (t !== null)
        for (const m of t)
          m.rv = Kt;
      Ge !== null && (r === null ? r = Ge : r.push(.../** @type {Source[]} */
      Ge));
    }
    return (e.f & Ut) !== 0 && (e.f ^= Ut), d;
  } catch (m) {
    return Fa(m);
  } finally {
    e.f ^= Xr, De = t, je = n, Ge = r, U = i, gt = s, Dn(a), ct = o, fn = l;
  }
}
function Pc(e, t) {
  let n = t.reactions;
  if (n !== null) {
    var r = Dl.call(n, e);
    if (r !== -1) {
      var i = n.length - 1;
      i === 0 ? n = t.reactions = null : (n[r] = n[i], n.pop());
    }
  }
  if (n === null && (t.f & _e) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (De === null || !Hr.call(De, t))) {
    var s = (
      /** @type {Derived} */
      t
    );
    (s.f & Qe) !== 0 && (s.f ^= Qe, s.f &= ~hn), s.v !== pe && rs(s), wc(s), sr(s, 0);
  }
}
function sr(e, t) {
  var n = e.deps;
  if (n !== null)
    for (var r = t; r < n.length; r++)
      Pc(e, n[r]);
}
function jn(e) {
  var t = e.f;
  if ((t & Ue) === 0) {
    le(e, me);
    var n = q, r = Ir;
    q = e, Ir = !0;
    try {
      (t & (ot | Aa)) !== 0 ? Ic(e) : hs(e), uo(e);
      var i = xo(e);
      e.teardown = typeof i == "function" ? i : null, e.wv = bo;
      var s;
      Ca && cc && (e.f & ve) !== 0 && e.deps;
    } finally {
      Ir = r, q = n;
    }
  }
}
function D(e) {
  var t = e.f, n = (t & _e) !== 0;
  if (U !== null && !ct) {
    var r = q !== null && (q.f & Ue) !== 0;
    if (!r && (gt === null || !gt.has(e))) {
      var i = U.deps;
      if ((U.f & Xr) !== 0)
        e.rv < Kt && (e.rv = Kt, De === null && i !== null && i[je] === e ? je++ : De === null ? De = [e] : De.push(e));
      else {
        U.deps ?? (U.deps = []), Hr.call(U.deps, e) || U.deps.push(e);
        var s = e.reactions;
        s === null ? e.reactions = [U] : Hr.call(s, U) || s.push(U);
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
      return ((a.f & me) === 0 && a.reactions !== null || wo(a)) && (o = is(a)), un.set(a, o), o;
    }
    var l = (a.f & Qe) === 0 && !ct && U !== null && (Ir || (U.f & Qe) !== 0), c = (a.f & mn) === 0;
    xr(a) && (l && (a.f |= Qe), Va(a)), l && !c && (Xa(a), yo(a));
  }
  if (we != null && we.has(e))
    return we.get(e);
  if ((e.f & Ut) !== 0)
    throw e.v;
  return e.v;
}
function yo(e) {
  if (e.f |= Qe, e.deps !== null)
    for (const t of e.deps)
      (t.reactions ?? (t.reactions = [])).push(e), (t.f & _e) !== 0 && (t.f & Qe) === 0 && (Xa(
        /** @type {Derived} */
        t
      ), yo(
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
function ms(e) {
  var t = ct;
  try {
    return ct = !0, e();
  } finally {
    ct = t;
  }
}
const Jt = Symbol("events"), _o = /* @__PURE__ */ new Set(), Ri = /* @__PURE__ */ new Set();
function Dc(e, t, n, r = {}) {
  function i(s) {
    if (r.capture || Pi.call(t, s), !s.cancelBubble)
      return ls(() => n == null ? void 0 : n.call(this, s));
  }
  return e.startsWith("pointer") || e.startsWith("touch") || e === "wheel" ? It(() => {
    t.addEventListener(e, i, r);
  }) : t.addEventListener(e, i, r), i;
}
function ui(e, t, n, r, i) {
  var s = { capture: r, passive: i }, a = Dc(e, t, n, s);
  (t === document.body || // @ts-ignore
  t === window || // @ts-ignore
  t === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
  t instanceof HTMLMediaElement) && us(() => {
    t.removeEventListener(e, a, s);
  });
}
function K(e, t, n) {
  (t[Jt] ?? (t[Jt] = {}))[e] = n;
}
function Xe(e) {
  for (var t = 0; t < e.length; t++)
    _o.add(e[t]);
  for (var n of Ri)
    n(e);
}
let zs = null;
function Pi(e) {
  var v, m;
  var t = this, n = (
    /** @type {Node} */
    t.ownerDocument
  ), r = e.type, i = ((v = e.composedPath) == null ? void 0 : v.call(e)) || [], s = (
    /** @type {null | Element} */
    i[0] || e.target
  );
  zs = e;
  var a = 0, o = zs === e && e[Jt];
  if (o) {
    var l = i.indexOf(o);
    if (l !== -1 && (t === document || t === /** @type {any} */
    window)) {
      e[Jt] = t;
      return;
    }
    var c = i.indexOf(t);
    if (c === -1)
      return;
    l <= c && (a = l);
  }
  if (s = /** @type {Element} */
  i[a] || e.target, s !== t) {
    Ur(e, "currentTarget", {
      configurable: !0,
      get() {
        return s || n;
      }
    });
    var u = U, d = q;
    Be(null), et(null);
    try {
      for (var f, y = []; s !== null && s !== t; ) {
        try {
          var p = (m = s[Jt]) == null ? void 0 : m[r];
          p != null && (!/** @type {any} */
          s.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
          // -> the target could not have been disabled because it emits the event in the first place
          e.target === s) && p.call(s, e);
        } catch (w) {
          f ? y.push(w) : f = w;
        }
        if (e.cancelBubble) break;
        a++, s = a < i.length ? (
          /** @type {Element} */
          i[a]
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
var ka;
const bi = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  ((ka = globalThis == null ? void 0 : globalThis.window) == null ? void 0 : ka.trustedTypes) && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (e) => e
  })
);
function Fc(e) {
  return (
    /** @type {string} */
    (bi == null ? void 0 : bi.createHTML(e)) ?? e
  );
}
function Bc(e) {
  var t = os("template");
  return t.innerHTML = Fc(e.replaceAll("<!>", "<!---->")), t.content;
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
  var n = (t & Ll) !== 0, r = (t & Rl) !== 0, i, s = !e.startsWith("<!>");
  return () => {
    if (G)
      return Lr(ie, null), ie;
    i === void 0 && (i = Bc(s ? e : "<!>" + e), n || (i = /** @type {TemplateNode} */
    /* @__PURE__ */ Bn(i)));
    var a = (
      /** @type {TemplateNode} */
      r || no ? document.importNode(i, !0) : i.cloneNode(!0)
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
  if (G) {
    var n = (
      /** @type {Effect & { nodes: EffectNodes }} */
      q
    );
    ((n.f & mn) === 0 || n.nodes.end === null) && (n.nodes.end = ie), gr();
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
function bs(e, t) {
  return ko(e, t);
}
function Wc(e, t) {
  Li(), t.intro = t.intro ?? !1;
  const n = t.target, r = G, i = ie;
  try {
    for (var s = /* @__PURE__ */ Bn(n); s && (s.nodeType !== vr || /** @type {Comment} */
    s.data !== Ta); )
      s = /* @__PURE__ */ Dt(s);
    if (!s)
      throw Ln;
    lt(!0), Ve(
      /** @type {Comment} */
      s
    );
    const a = ko(e, { ...t, anchor: s });
    return lt(!1), /**  @type {Exports} */
    a;
  } catch (a) {
    if (a instanceof Error && a.message.split(`
`).some((o) => o.startsWith("https://svelte.dev/e/")))
      throw a;
    return a !== Ln && console.warn("Failed to hydrate: ", a), t.recover === !1 && Zl(), Li(), so(n), lt(!1), bs(e, t);
  } finally {
    lt(r), Ve(i);
  }
}
const Tr = /* @__PURE__ */ new Map();
function ko(e, { target: t, anchor: n, props: r = {}, events: i, context: s, intro: a = !0, transformError: o }) {
  Li();
  var l = void 0, c = Mc(() => {
    var u = n ?? t.appendChild(vt());
    mc(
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
          Me
        );
        if (s && (p.c = s), i && (r.$$events = i), G && Lr(
          /** @type {TemplateNode} */
          y,
          null
        ), l = e(y, r) || {}, G && (q.nodes.end = ie, ie === null || ie.nodeType !== vr || /** @type {Comment} */
        ie.data !== es))
          throw li(), Ln;
        xe();
      },
      o
    );
    var d = /* @__PURE__ */ new Set(), f = (y) => {
      for (var p = 0; p < y.length; p++) {
        var v = y[p];
        if (!d.has(v)) {
          d.add(v);
          var m = zc(v);
          for (const g of [t, document]) {
            var w = Tr.get(g);
            w === void 0 && (w = /* @__PURE__ */ new Map(), Tr.set(g, w));
            var h = w.get(v);
            h === void 0 ? (g.addEventListener(v, Pi, { passive: m }), w.set(v, 1)) : w.set(v, h + 1);
          }
        }
      }
    };
    return f(si(_o)), Ri.add(f), () => {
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
          --v == 0 ? (w.removeEventListener(y, Pi), p.delete(y), p.size === 0 && Tr.delete(w)) : p.set(y, v);
        }
      Ri.delete(f), u !== n && ((m = u.parentNode) == null || m.removeChild(u));
    };
  });
  return Di.set(l, c), l;
}
let Di = /* @__PURE__ */ new WeakMap();
function Eo(e, t) {
  const n = Di.get(e);
  return n ? (Di.delete(e), n(t)) : Promise.resolve();
}
var at, pt, He, nn, fr, hr, ii;
class Hc {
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
    R(this, He, /* @__PURE__ */ new Map());
    /**
     * Keys of effects that are currently outroing
     * @type {Set<Key>}
     */
    R(this, nn, /* @__PURE__ */ new Set());
    /**
     * Whether to pause (i.e. outro) on change, or destroy immediately.
     * This is necessary for `<svelte:element>`
     */
    R(this, fr, !0);
    /**
     * @param {Batch} batch
     */
    R(this, hr, (t) => {
      if (b(this, at).has(t)) {
        var n = (
          /** @type {Key} */
          b(this, at).get(t)
        ), r = b(this, pt).get(n);
        if (r)
          Jr(r), b(this, nn).delete(n);
        else {
          var i = b(this, He).get(n);
          i && (Jr(i.effect), b(this, pt).set(n, i.effect), b(this, He).delete(n), i.fragment.lastChild.remove(), this.anchor.before(i.fragment), r = i.effect);
        }
        for (const [s, a] of b(this, at)) {
          if (b(this, at).delete(s), s === t)
            break;
          const o = b(this, He).get(a);
          o && (Oe(o.effect), b(this, He).delete(a));
        }
        for (const [s, a] of b(this, pt)) {
          if (s === n || b(this, nn).has(s)) continue;
          const o = () => {
            if (Array.from(b(this, at).values()).includes(s)) {
              var c = document.createDocumentFragment();
              ps(a, c), c.append(vt()), b(this, He).set(s, { effect: a, fragment: c });
            } else
              Oe(a);
            b(this, nn).delete(s), b(this, pt).delete(s);
          };
          b(this, fr) || !r ? (b(this, nn).add(s), dn(a, o, !1)) : o();
        }
      }
    });
    /**
     * @param {Batch} batch
     */
    R(this, ii, (t) => {
      b(this, at).delete(t);
      const n = Array.from(b(this, at).values());
      for (const [r, i] of b(this, He))
        n.includes(r) || (Oe(i.effect), b(this, He).delete(r));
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
    ), i = ao();
    if (n && !b(this, pt).has(t) && !b(this, He).has(t))
      if (i) {
        var s = document.createDocumentFragment(), a = vt();
        s.append(a), b(this, He).set(t, {
          effect: Ze(() => n(a)),
          fragment: s
        });
      } else
        b(this, pt).set(
          t,
          Ze(() => n(this.anchor))
        );
    if (b(this, at).set(r, t), i) {
      for (const [o, l] of b(this, pt))
        o === t ? r.unskip_effect(l) : r.skip_effect(l);
      for (const [o, l] of b(this, He))
        o === t ? r.unskip_effect(l.effect) : r.skip_effect(l.effect);
      r.oncommit(b(this, hr)), r.ondiscard(b(this, ii));
    } else
      G && (this.anchor = ie), b(this, hr).call(this, r);
  }
}
at = new WeakMap(), pt = new WeakMap(), He = new WeakMap(), nn = new WeakMap(), fr = new WeakMap(), hr = new WeakMap(), ii = new WeakMap();
function _t(e, t, n = !1) {
  var r;
  G && (r = ie, gr());
  var i = new Hc(e), s = n ? Pn : 0;
  function a(o, l) {
    if (G) {
      var c = Ia(
        /** @type {TemplateNode} */
        r
      );
      if (o !== parseInt(c.substring(1))) {
        var u = Gr();
        Ve(u), i.anchor = u, lt(!1), i.ensure(o, l), lt(!0);
        return;
      }
    }
    i.ensure(o, l);
  }
  fs(() => {
    var o = !1;
    t((l, c = 0) => {
      o = !0, a(c, l);
    }), o || a(-1, null);
  }, s);
}
function To(e, t) {
  return t;
}
function qc(e, t, n) {
  for (var r = [], i = t.length, s, a = t.length, o = 0; o < i; o++) {
    let d = t[o];
    dn(
      d,
      () => {
        if (s) {
          if (s.pending.delete(d), s.done.add(d), s.pending.size === 0) {
            var f = (
              /** @type {Set<EachOutroGroup>} */
              e.outrogroups
            );
            Fi(e, si(s.done)), f.delete(s), f.size === 0 && (e.outrogroups = null);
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
      so(u), u.append(c), e.items.clear();
    }
    Fi(e, t, !l);
  } else
    s = {
      pending: new Set(t),
      done: /* @__PURE__ */ new Set()
    }, (e.outrogroups ?? (e.outrogroups = /* @__PURE__ */ new Set())).add(s);
}
function Fi(e, t, n = !0) {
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
  for (var i = 0; i < t.length; i++) {
    var s = t[i];
    if (r != null && r.has(s)) {
      s.f |= bt;
      const a = document.createDocumentFragment();
      ps(s, a);
    } else
      Oe(t[i], n);
  }
}
var Ws;
function Co(e, t, n, r, i, s = null) {
  var a = e, o = /* @__PURE__ */ new Map(), l = (t & Ea) !== 0;
  if (l) {
    var c = (
      /** @type {Element} */
      e
    );
    a = G ? Ve(/* @__PURE__ */ Bn(c)) : c.appendChild(vt());
  }
  G && gr();
  var u = null, d = /* @__PURE__ */ Ua(() => {
    var g = n();
    return (
      /** @type {V[]} */
      ts(g) ? g : g == null ? [] : si(g)
    );
  }), f, y = /* @__PURE__ */ new Map(), p = !0;
  function v(g) {
    (h.effect.f & Ue) === 0 && (h.pending.delete(g), h.fallback = u, Uc(h, f, a, t, r), u !== null && (f.length === 0 ? (u.f & bt) === 0 ? Jr(u) : (u.f ^= bt, Zn(u, null, a)) : dn(u, () => {
      u = null;
    })));
  }
  function m(g) {
    h.pending.delete(g);
  }
  var w = fs(() => {
    f = /** @type {V[]} */
    D(d);
    var g = f.length;
    let x = !1;
    if (G) {
      var _ = Ia(a) === Qi;
      _ !== (g === 0) && (a = Gr(), Ve(a), lt(!1), x = !0);
    }
    for (var k = /* @__PURE__ */ new Set(), C = (
      /** @type {Batch} */
      z
    ), E = ao(), $ = 0; $ < g; $ += 1) {
      G && ie.nodeType === vr && /** @type {Comment} */
      ie.data === es && (a = /** @type {Comment} */
      ie, x = !0, lt(!1));
      var T = f[$], S = r(T, $), A = p ? null : o.get(S);
      A ? (A.v && Fn(A.v, T), A.i && Fn(A.i, $), E && C.unskip_effect(A.e)) : (A = Vc(
        o,
        p ? a : Ws ?? (Ws = vt()),
        T,
        S,
        $,
        i,
        t,
        n
      ), p || (A.e.f |= bt), o.set(S, A)), k.add(S);
    }
    if (g === 0 && s && !u && (p ? u = Ze(() => s(a)) : (u = Ze(() => s(Ws ?? (Ws = vt()))), u.f |= bt)), g > k.size && Xl(), G && g > 0 && Ve(Gr()), !p)
      if (y.set(C, k), E) {
        for (const [M, Y] of o)
          k.has(M) || C.skip_effect(Y.e);
        C.oncommit(v), C.ondiscard(m);
      } else
        v(C);
    x && lt(!0), D(d);
  }), h = { effect: w, items: o, pending: y, outrogroups: null, fallback: u };
  p = !1, G && (a = ie);
}
function Hn(e) {
  for (; e !== null && (e.f & ut) === 0; )
    e = e.next;
  return e;
}
function Uc(e, t, n, r, i) {
  var T, S, A, M, Y, F, N, H, ue;
  var s = (r & Nl) !== 0, a = t.length, o = e.items, l = Hn(e.effect.first), c, u = null, d, f = [], y = [], p, v, m, w;
  if (s)
    for (w = 0; w < a; w += 1)
      p = t[w], v = i(p, w), m = /** @type {EachItem} */
      o.get(v).e, (m.f & bt) === 0 && ((S = (T = m.nodes) == null ? void 0 : T.a) == null || S.measure(), (d ?? (d = /* @__PURE__ */ new Set())).add(m));
  for (w = 0; w < a; w += 1) {
    if (p = t[w], v = i(p, w), m = /** @type {EachItem} */
    o.get(v).e, e.outrogroups !== null)
      for (const ye of e.outrogroups)
        ye.pending.delete(m), ye.done.delete(m);
    if ((m.f & $e) !== 0 && (Jr(m), s && ((M = (A = m.nodes) == null ? void 0 : A.a) == null || M.unfix(), (d ?? (d = /* @__PURE__ */ new Set())).delete(m))), (m.f & bt) !== 0)
      if (m.f ^= bt, m === l)
        Zn(m, null, n);
      else {
        var h = u ? u.next : l;
        m === e.effect.last && (e.effect.last = m.prev), m.prev && (m.prev.next = m.next), m.next && (m.next.prev = m.prev), Ft(e, u, m), Ft(e, m, h), Zn(m, h, n), u = m, f = [], y = [], l = Hn(u.next);
        continue;
      }
    if (m !== l) {
      if (c !== void 0 && c.has(m)) {
        if (f.length < y.length) {
          var g = y[0], x;
          u = g.prev;
          var _ = f[0], k = f[f.length - 1];
          for (x = 0; x < f.length; x += 1)
            Zn(f[x], g, n);
          for (x = 0; x < y.length; x += 1)
            c.delete(y[x]);
          Ft(e, _.prev, k.next), Ft(e, u, _), Ft(e, k, g), l = g, u = k, w -= 1, f = [], y = [];
        } else
          c.delete(m), Zn(m, l, n), Ft(e, m.prev, m.next), Ft(e, m, u === null ? e.effect.first : u.next), Ft(e, u, m), u = m;
        continue;
      }
      for (f = [], y = []; l !== null && l !== m; )
        (c ?? (c = /* @__PURE__ */ new Set())).add(l), y.push(l), l = Hn(l.next);
      if (l === null)
        continue;
    }
    (m.f & bt) === 0 && f.push(m), u = m, l = Hn(m.next);
  }
  if (e.outrogroups !== null) {
    for (const ye of e.outrogroups)
      ye.pending.size === 0 && (Fi(e, si(ye.done)), (Y = e.outrogroups) == null || Y.delete(ye));
    e.outrogroups.size === 0 && (e.outrogroups = null);
  }
  if (l !== null || c !== void 0) {
    var C = [];
    if (c !== void 0)
      for (m of c)
        (m.f & $e) === 0 && C.push(m);
    for (; l !== null; )
      (l.f & $e) === 0 && l !== e.fallback && C.push(l), l = Hn(l.next);
    var E = C.length;
    if (E > 0) {
      var $ = (r & Ea) !== 0 && a === 0 ? n : null;
      if (s) {
        for (w = 0; w < E; w += 1)
          (N = (F = C[w].nodes) == null ? void 0 : F.a) == null || N.measure();
        for (w = 0; w < E; w += 1)
          (ue = (H = C[w].nodes) == null ? void 0 : H.a) == null || ue.fix();
      }
      qc(e, C, $);
    }
  }
  s && It(() => {
    var ye, Et;
    if (d !== void 0)
      for (m of d)
        (Et = (ye = m.nodes) == null ? void 0 : ye.a) == null || Et.apply();
  });
}
function Vc(e, t, n, r, i, s, a, o) {
  var l = (a & Cl) !== 0 ? (a & Al) === 0 ? /* @__PURE__ */ eo(n, !1, !1) : pn(n) : null, c = (a & Sl) !== 0 ? pn(i) : null;
  return {
    v: l,
    i: c,
    e: Ze(() => (s(t, l ?? n, c ?? i, o), () => {
      e.delete(r);
    }))
  };
}
function Zn(e, t, n) {
  if (e.nodes)
    for (var r = e.nodes.start, i = e.nodes.end, s = t && (t.f & bt) === 0 ? (
      /** @type {EffectNodes} */
      t.nodes.start
    ) : n; r !== null; ) {
      var a = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ Dt(r)
      );
      if (s.before(r), r === i)
        return;
      r = a;
    }
}
function Ft(e, t, n) {
  t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
function So(e, t, n, r, i) {
  var o;
  G && gr();
  var s = (o = t.$$slots) == null ? void 0 : o[n], a = !1;
  s === !0 && (s = t.children, a = !0), s === void 0 || s(e, a ? () => r : r);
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
      const i = os("style");
      i.id = t.hash, i.textContent = t.code, r.appendChild(i);
    }
  });
}
const Hs = [...` 	
\r\f \v\uFEFF`];
function Xc(e, t, n) {
  var r = e == null ? "" : "" + e;
  if (n) {
    for (var i of Object.keys(n))
      if (n[i])
        r = r ? r + " " + i : i;
      else if (r.length)
        for (var s = i.length, a = 0; (a = r.indexOf(i, a)) >= 0; ) {
          var o = a + s;
          (a === 0 || Hs.includes(r[a - 1])) && (o === r.length || Hs.includes(r[o])) ? r = (a === 0 ? "" : r.substring(0, a)) + r.substring(o + 1) : a = o;
        }
  }
  return r === "" ? null : r;
}
function Gc(e, t) {
  return e == null ? null : String(e);
}
function vs(e, t, n, r, i, s) {
  var a = (
    /** @type {any} */
    e[Ci]
  );
  if (G || a !== n || a === void 0) {
    var o = Xc(n, r, s);
    (!G || o !== e.getAttribute("class")) && (o == null ? e.removeAttribute("class") : e.className = o), e[Ci] = n;
  } else if (s && i !== s)
    for (var l in s) {
      var c = !!s[l];
      (i == null || c !== !!i[l]) && e.classList.toggle(l, c);
    }
  return s;
}
function No(e, t, n, r) {
  var i = (
    /** @type {any} */
    e[Si]
  );
  if (G || i !== t) {
    var s = Gc(t);
    (!G || s !== e.getAttribute("style")) && (s == null ? e.removeAttribute("style") : e.style.cssText = s), e[Si] = t;
  }
  return r;
}
function Ao(e, t, n = !1) {
  if (e.multiple) {
    if (t == null)
      return;
    if (!ts(t))
      return sc();
    for (var r of e.options)
      r.selected = t.includes(qs(r));
    return;
  }
  for (r of e.options) {
    var i = qs(r);
    if (Cc(i, t)) {
      r.selected = !0;
      return;
    }
  }
  (!n || t !== void 0) && (e.selectedIndex = -1);
}
function Yc(e) {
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
  }), us(() => {
    t.disconnect();
  });
}
function qs(e) {
  return "__value" in e ? e.__value : e.value;
}
const Kc = Symbol("is custom element"), Jc = Symbol("is html"), Zc = Oa ? "link" : "LINK", Qc = Oa ? "progress" : "PROGRESS";
function yt(e) {
  if (G) {
    var t = !1, n = () => {
      if (!t) {
        if (t = !0, e.hasAttribute("value")) {
          var r = e.value;
          oe(e, "value", null), e.value = r;
        }
        if (e.hasAttribute("checked")) {
          var i = e.checked;
          oe(e, "checked", null), e.checked = i;
        }
      }
    };
    e[Ma] = n, It(n), Sc();
  }
}
function Pt(e, t) {
  var n = gs(e);
  n.value === (n.value = // treat null and undefined the same for the initial value
  t ?? void 0) || // @ts-expect-error
  // `progress` elements always need their value set when it's `0`
  e.value === t && (t !== 0 || e.nodeName !== Qc) || (e.value = t ?? "");
}
function $o(e, t) {
  var n = gs(e);
  n.checked !== (n.checked = // treat null and undefined the same for the initial value
  t ?? void 0) && (e.checked = t);
}
function eu(e, t) {
  t ? e.hasAttribute("selected") || e.setAttribute("selected", "") : e.removeAttribute("selected");
}
function oe(e, t, n, r) {
  var i = gs(e);
  G && (i[t] = e.getAttribute(t), t === "src" || t === "srcset" || t === "href" && e.nodeName === Zc) || i[t] !== (i[t] = n) && (t === "loading" && (e[Ul] = n), n == null ? e.removeAttribute(t) : typeof n != "string" && Mo(e).includes(t) ? e[t] = n : e.setAttribute(t, n));
}
function de(e, t, n) {
  var r = U, i = q;
  let s = G;
  G && lt(!1), Be(null), et(null);
  try {
    // `style` should use `set_attribute` rather than the setter
    t !== "style" && // Don't compute setters for custom elements while they aren't registered yet,
    // because during their upgrade/instantiation they might add more setters.
    // Instead, fall back to a simple "an object, then set as property" heuristic.
    (Bi.has(e.getAttribute("is") || e.nodeName) || // customElements may not be available in browser extension contexts
    !customElements || customElements.get(e.getAttribute("is") || e.nodeName.toLowerCase()) ? Mo(e).includes(t) : n && typeof n == "object") ? e[t] = n : oe(e, t, n == null ? n : String(n));
  } finally {
    Be(r), et(i), s && lt(!0);
  }
}
function gs(e) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    e[Ar] ?? (e[Ar] = {
      [Kc]: e.nodeName.includes("-"),
      [Jc]: e.namespaceURI === Pl
    })
  );
}
var Bi = /* @__PURE__ */ new Map();
function Mo(e) {
  var t = e.getAttribute("is") || e.nodeName, n = Bi.get(t);
  if (n) return n;
  Bi.set(t, n = []);
  for (var r, i = e, s = Element.prototype; s !== i; ) {
    r = Fl(i);
    for (var a in r)
      r[a].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      a !== "innerHTML" && a !== "textContent" && a !== "innerText" && n.push(a);
    i = Sa(i);
  }
  return n;
}
function vi(e, t) {
  return e === t || (e == null ? void 0 : e[cn]) === t;
}
function xs(e = {}, t, n, r) {
  var i = (
    /** @type {ComponentContext} */
    Me.r
  ), s = (
    /** @type {Effect} */
    q
  );
  return co(() => {
    var a, o;
    return ds(() => {
      a = o, o = [], ms(() => {
        vi(n(...o), e) || (t(e, ...o), a && vi(n(...a), e) && t(null, ...a));
      });
    }), () => {
      let l = s;
      for (; l !== i && l.parent !== null && l.parent.f & Ti; )
        l = l.parent;
      const c = () => {
        o && vi(n(...o), e) && t(null, ...o);
      }, u = l.teardown;
      l.teardown = () => {
        c(), u == null || u();
      };
    };
  }), e;
}
function L(e, t, n, r) {
  var x;
  var i = !0, s = (n & Ol) !== 0, a = (n & Il) !== 0, o = (
    /** @type {V} */
    r
  ), l = !0, c = (
    /** @type {Derived<V> | undefined} */
    void 0
  ), u = () => a && i ? (c ?? (c = /* @__PURE__ */ ir(
    /** @type {() => V} */
    r
  )), D(c)) : (l && (l = !1, o = a ? ms(
    /** @type {() => V} */
    r
  ) : (
    /** @type {V} */
    r
  )), o);
  let d;
  if (s) {
    var f = cn in e || $a in e;
    d = ((x = ln(e, t)) == null ? void 0 : x.set) ?? (f && t in e ? (_) => e[t] = _ : void 0);
  }
  var y, p = !1;
  s ? [y, p] = fc(() => (
    /** @type {V} */
    e[t]
  )) : y = /** @type {V} */
  e[t], y === void 0 && r !== void 0 && (y = u(), d && (Ql(), d(y)));
  var v;
  if (v = () => {
    var _ = (
      /** @type {V} */
      e[t]
    );
    return _ === void 0 ? u() : (l = !0, _);
  }, (n & Ml) === 0)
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
  var w = !1, h = ((n & $l) !== 0 ? ir : Ua)(() => (w = !1, v()));
  s && D(h);
  var g = (
    /** @type {Effect} */
    q
  );
  return (
    /** @type {() => V} */
    (function(_, k) {
      if (arguments.length > 0) {
        const C = k ? D(h) : s ? Mt(_) : _;
        return qe(h, C), w = !0, o !== void 0 && (o = C), _;
      }
      return Rt && w || (g.f & Ue) !== 0 ? h.v : D(h);
    })
  );
}
function tu(e) {
  return new nu(e);
}
var At, Je;
class nu {
  /**
   * @param {ComponentConstructorOptions & {
   *  component: any;
   * }} options
   */
  constructor(t) {
    /** @type {any} */
    R(this, At);
    /** @type {Record<string, any>} */
    R(this, Je);
    var s;
    var n = /* @__PURE__ */ new Map(), r = (a, o) => {
      var l = /* @__PURE__ */ eo(o, !1, !1);
      return n.set(a, l), l;
    };
    const i = new Proxy(
      { ...t.props || {}, $$events: {} },
      {
        get(a, o) {
          return D(n.get(o) ?? r(o, Reflect.get(a, o)));
        },
        has(a, o) {
          return o === $a ? !0 : (D(n.get(o) ?? r(o, Reflect.get(a, o))), Reflect.has(a, o));
        },
        set(a, o, l) {
          return qe(n.get(o) ?? r(o, l), l), Reflect.set(a, o, l);
        }
      }
    );
    O(this, Je, (t.hydrate ? Wc : bs)(t.component, {
      target: t.target,
      anchor: t.anchor,
      props: i,
      context: t.context,
      intro: t.intro ?? !1,
      recover: t.recover,
      transformError: t.transformError
    })), (!((s = t == null ? void 0 : t.props) != null && s.$$host) || t.sync === !1) && I(), O(this, At, i.$$events);
    for (const a of Object.keys(b(this, Je)))
      a === "$set" || a === "$destroy" || a === "$on" || Ur(this, a, {
        get() {
          return b(this, Je)[a];
        },
        /** @param {any} value */
        set(o) {
          b(this, Je)[a] = o;
        },
        enumerable: !0
      });
    b(this, Je).$set = /** @param {Record<string, any>} next */
    (a) => {
      Object.assign(i, a);
    }, b(this, Je).$destroy = () => {
      Eo(b(this, Je));
    };
  }
  /** @param {Record<string, any>} props */
  $set(t) {
    b(this, Je).$set(t);
  }
  /**
   * @param {string} event
   * @param {(...args: any[]) => any} callback
   * @returns {any}
   */
  $on(t, n) {
    b(this, At)[t] = b(this, At)[t] || [];
    const r = (...i) => n.call(this, ...i);
    return b(this, At)[t].push(r), () => {
      b(this, At)[t] = b(this, At)[t].filter(
        /** @param {any} fn */
        (i) => i !== r
      );
    };
  }
  $destroy() {
    b(this, Je).$destroy();
  }
}
At = new WeakMap(), Je = new WeakMap();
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
      const i = this.$$c.$on(t, n);
      this.$$l_u.set(n, i);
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
      const i = this.$$l_u.get(n);
      i && (i(), this.$$l_u.delete(n));
    }
  }
  async connectedCallback() {
    if (this.$$cn = !0, !this.$$c) {
      let t = function(i) {
        return (s) => {
          const a = os("slot");
          i !== "default" && (a.name = i), ee(s, a);
        };
      };
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const n = {}, r = ru(this);
      for (const i of this.$$s)
        i in r && (i === "default" && !this.$$d.children ? (this.$$d.children = t(i), n.default = !0) : n[i] = t(i));
      for (const i of this.attributes) {
        const s = this.$$g_p(i.name);
        s in this.$$d || (this.$$d[s] = Rr(s, i.value, this.$$p_d, "toProp"));
      }
      for (const i in this.$$p_d)
        !(i in this.$$d) && this[i] !== void 0 && (this.$$d[i] = this[i], delete this[i]);
      this.$$c = tu({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: n,
          $$host: this
        }
      }), this.$$me = $c(() => {
        ds(() => {
          var i;
          this.$$r = !0;
          for (const s of qr(this.$$c)) {
            if (!((i = this.$$p_d[s]) != null && i.reflect)) continue;
            this.$$d[s] = this.$$c[s];
            const a = Rr(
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
  attributeChangedCallback(t, n, r) {
    var i;
    this.$$r || (t = this.$$g_p(t), this.$$d[t] = Rr(t, r, this.$$p_d, "toProp"), (i = this.$$c) == null || i.$set({ [t]: this.$$d[t] }));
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
    return qr(this.$$p_d).find(
      (n) => this.$$p_d[n].attribute === t || !this.$$p_d[n].attribute && n.toLowerCase() === t
    ) || t;
  }
});
function Rr(e, t, n, r) {
  var s;
  const i = (s = n[e]) == null ? void 0 : s.type;
  if (t = i === "Boolean" && typeof t != "boolean" ? t != null : t, !r || !n[e])
    return t;
  if (r === "toAttribute")
    switch (i) {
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
    switch (i) {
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
function ru(e) {
  const t = {};
  return e.childNodes.forEach((n) => {
    t[
      /** @type {Element} node */
      n.slot || "default"
    ] = !0;
  }), t;
}
function Ee(e, t, n, r, i, s) {
  let a = class extends Oo {
    constructor() {
      super(e, n, i), this.$$p_d = t;
    }
    static get observedAttributes() {
      return qr(t).map(
        (o) => (t[o].attribute || o).toLowerCase()
      );
    }
  };
  return qr(t).forEach((o) => {
    Ur(a.prototype, o, {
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
    Ur(a.prototype, o, {
      get() {
        var l;
        return (l = this.$$c) == null ? void 0 : l[o];
      }
    });
  }), e.element = /** @type {any} */
  a, a;
}
var iu = /* @__PURE__ */ ne('<span class="lbl"> </span>'), su = /* @__PURE__ */ ne('<label class="xi-slider svelte-1uvr863"><!> <input type="range" class="svelte-1uvr863"/> <span class="val svelte-1uvr863"> </span></label>');
const au = {
  hash: "svelte-1uvr863",
  code: '.xi-slider.svelte-1uvr863 {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}input[type="range"].svelte-1uvr863 {accent-color:var(--xi-accent, #3b82f6);vertical-align:middle;}.val.svelte-1uvr863 {min-width:2.5em;text-align:right;font-variant-numeric:tabular-nums;}'
};
function ou(e, t) {
  ge(t, !0), ke(e, au);
  let n = L(t, "value", 15, 0), r = L(t, "min", 7, 0), i = L(t, "max", 7, 100), s = L(t, "step", 7, 1), a = L(t, "label", 7, ""), o = L(t, "disabled", 7, !1);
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
      return i();
    },
    set max(g = 100) {
      i(g), I();
    },
    get step() {
      return s();
    },
    set step(g = 1) {
      s(g), I();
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
  }, y = su(), p = W(y);
  {
    var v = (g) => {
      var x = iu(), _ = W(x, !0);
      j(x), Z(() => fe(_, a())), ee(g, x);
    };
    _t(p, (g) => {
      a() && g(v);
    });
  }
  var m = J(p, 2);
  yt(m);
  var w = J(m, 2), h = W(w, !0);
  return j(w), j(y), Z(() => {
    oe(m, "min", r()), oe(m, "max", i()), oe(m, "step", s()), Pt(m, n()), m.disabled = o(), fe(h, n());
  }), K("input", m, u), K("change", m, d), ee(e, y), xe(f);
}
Xe(["input", "change"]);
customElements.define("xi-slider", Ee(
  ou,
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
const lu = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "±", "0", "."];
function cu(e) {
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
  const i = e.createElement("div");
  i.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:0.4rem";
  const s = (c, u, d) => {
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
  for (const c of lu) i.appendChild(s(c, "xi-numpad-key", () => Us(c, r)));
  const a = e.createElement("div");
  a.style.cssText = "display:grid;grid-template-columns:repeat(3,1fr);gap:0.4rem;margin-top:0.4rem", a.appendChild(s("⌫", "xi-numpad-back", () => Us("back", r)));
  const o = s("Cancel", "xi-numpad-cancel", () => Zr()), l = s("OK", "xi-numpad-ok", () => uu());
  return l.style.background = "var(--xi-accent,#3b82f6)", l.style.color = "#fff", a.appendChild(o), a.appendChild(l), t.append(n, r, i, a), Ce.appendChild(t), Ce.addEventListener("click", (c) => {
    c.target === Ce && Zr();
  }), e.body.appendChild(Ce), Ce._parts = { cap: n, disp: r }, Ce;
}
function Us(e, t) {
  Ae && (e === "back" ? Ae.buf = Ae.buf.slice(0, -1) : e === "±" ? Ae.buf = Ae.buf.startsWith("-") ? Ae.buf.slice(1) : "-" + Ae.buf : e === "." && Ae.buf.includes(".") || (Ae.buf += e), t.textContent = Ae.buf || "0");
}
function Zr() {
  Ce && (Ce.style.display = "none"), Ae = null;
}
function uu() {
  if (!Ae) return;
  const { buf: e, min: t, max: n, onCommit: r } = Ae;
  let i = Number(e);
  if (e === "" || e === "-" || Number.isNaN(i)) return Zr();
  t != null && i < t && (i = t), n != null && i > n && (i = n), Zr(), r == null || r(i);
}
function Io(e = {}) {
  const t = e.document || globalThis.document;
  if (!t || !t.body) return !1;
  const n = cu(t);
  return Ae = {
    buf: e.value == null || e.value === "" ? "" : String(e.value),
    min: e.min,
    max: e.max,
    onCommit: e.onCommit
  }, n._parts.cap.textContent = e.label || "", n._parts.disp.textContent = Ae.buf || "0", n.style.display = "flex", !0;
}
var du = /* @__PURE__ */ ne('<span class="lbl"> </span>'), fu = /* @__PURE__ */ ne('<label class="xi-number svelte-rftut7"><!> <input type="number" class="svelte-rftut7"/></label>');
const hu = {
  hash: "svelte-rftut7",
  code: ".xi-number.svelte-rftut7 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}input.svelte-rftut7 {width:6em;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);accent-color:var(--xi-accent, #3b82f6);}input.svelte-rftut7:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function pu(e, t) {
  ge(t, !0), ke(e, hu);
  let n = L(t, "value", 15, 0), r = L(t, "min", 7), i = L(t, "max", 7), s = L(t, "step", 7, 1), a = L(t, "label", 7, ""), o = L(t, "disabled", 7, !1), l = L(t, "numpad", 7, !1);
  const c = t.$$host, u = (x) => c.dispatchEvent(new CustomEvent(x, { detail: { value: n() }, bubbles: !0, composed: !0 })), d = (x) => x.target.value === "" ? null : Number(x.target.value);
  function f(x) {
    n(d(x)), u("input");
  }
  function y(x) {
    n(d(x)), u("change");
  }
  function p() {
    o() || l() === !1 || l() === void 0 || Io({
      value: n(),
      min: r(),
      max: i(),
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
      n(x), I();
    },
    get min() {
      return r();
    },
    set min(x) {
      r(x), I();
    },
    get max() {
      return i();
    },
    set max(x) {
      i(x), I();
    },
    get step() {
      return s();
    },
    set step(x = 1) {
      s(x), I();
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
  }, m = fu(), w = W(m);
  {
    var h = (x) => {
      var _ = du(), k = W(_, !0);
      j(_), Z(() => fe(k, a())), ee(x, _);
    };
    _t(w, (x) => {
      a() && x(h);
    });
  }
  var g = J(w, 2);
  return yt(g), j(m), Z(() => {
    oe(g, "min", r()), oe(g, "max", i()), oe(g, "step", s()), Pt(g, n()), g.disabled = o();
  }), K("input", g, f), K("change", g, y), ui("focus", g, p), ee(e, m), xe(v);
}
Xe(["input", "change"]);
customElements.define("xi-number", Ee(
  pu,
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
var mu = /* @__PURE__ */ ne('<span class="lbl"> </span>'), bu = /* @__PURE__ */ ne('<div class="xi-stepper svelte-1lb9b19"><!> <div class="grp svelte-1lb9b19"><button type="button" class="pm svelte-1lb9b19" aria-label="decrement">−</button> <input type="number" class="svelte-1lb9b19"/> <button type="button" class="pm svelte-1lb9b19" aria-label="increment">+</button></div></div>');
const vu = {
  hash: "svelte-1lb9b19",
  code: `.xi-stepper.svelte-1lb9b19 {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.grp.svelte-1lb9b19 {display:inline-flex;align-items:stretch;}.pm.svelte-1lb9b19 {\r
    /* big hit targets: kiosk/touch first */min-width:2.2rem;min-height:2.2rem;font-size:1.1rem;line-height:1;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);cursor:pointer;}.pm.svelte-1lb9b19:first-child {border-radius:var(--xi-radius, 3px) 0 0 var(--xi-radius, 3px);}.pm.svelte-1lb9b19:last-child  {border-radius:0 var(--xi-radius, 3px) var(--xi-radius, 3px) 0;}.pm.svelte-1lb9b19:disabled {opacity:0.5;cursor:default;}input.svelte-1lb9b19 {width:4.5em;text-align:center;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-left:0;border-right:0;accent-color:var(--xi-accent, #3b82f6);-moz-appearance:textfield;}input.svelte-1lb9b19::-webkit-outer-spin-button, input.svelte-1lb9b19::-webkit-inner-spin-button {-webkit-appearance:none;margin:0;   /* our own +/- replace the native spinners */}input.svelte-1lb9b19:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}`
};
function gu(e, t) {
  ge(t, !0), ke(e, vu);
  let n = L(t, "value", 15, 0), r = L(t, "min", 7), i = L(t, "max", 7), s = L(t, "step", 7, 1), a = L(t, "label", 7, ""), o = L(t, "disabled", 7, !1), l = L(t, "numpad", 7, !0);
  const c = t.$$host, u = () => c.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 })), d = (E) => (r() != null && E < r() && (E = r()), i() != null && E > i() && (E = i()), E), f = (E) => {
    const $ = Number(s()) || 1, T = r() != null ? Number(r()) : 0;
    return d(T + Math.round((E - T) / $) * $);
  };
  function y(E) {
    o() || (n(f(Number(n() || 0) + E * (Number(s()) || 1))), u());
  }
  function p(E) {
    const $ = E.target.value === "" ? null : Number(E.target.value);
    n($ == null ? $ : f($)), u();
  }
  function v() {
    o() || !l() || Io({
      value: n(),
      min: r(),
      max: i(),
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
      return i();
    },
    set max(E) {
      i(E), I();
    },
    get step() {
      return s();
    },
    set step(E = 1) {
      s(E), I();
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
  }, w = bu(), h = W(w);
  {
    var g = (E) => {
      var $ = mu(), T = W($, !0);
      j($), Z(() => fe(T, a())), ee(E, $);
    };
    _t(h, (E) => {
      a() && E(g);
    });
  }
  var x = J(h, 2), _ = W(x), k = J(_, 2);
  yt(k);
  var C = J(k, 2);
  return j(x), j(w), Z(() => {
    _.disabled = o(), oe(k, "min", r()), oe(k, "max", i()), oe(k, "step", s()), Pt(k, n()), k.disabled = o(), C.disabled = o();
  }), K("click", _, () => y(-1)), K("change", k, p), ui("focus", k, v), K("click", C, () => y(1)), ee(e, w), xe(m);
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
var xu = /* @__PURE__ */ ne('<div class="head svelte-13cert5"><span class="lbl"> </span><span class="val svelte-13cert5"> </span></div>'), yu = /* @__PURE__ */ ne('<div><!> <div class="track svelte-13cert5"><div class="fill svelte-13cert5"></div> <input class="h lo svelte-13cert5" type="range"/> <input class="h hi svelte-13cert5" type="range"/></div></div>');
const wu = {
  hash: "svelte-13cert5",
  code: `.xi-range.svelte-13cert5 {display:block;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-13cert5 {display:flex;justify-content:space-between;margin-bottom:0.3rem;}.val.svelte-13cert5 {color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}.track.svelte-13cert5 {position:relative;height:1.6rem;}.track.svelte-13cert5::before {content:"";position:absolute;left:0;right:0;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-border, #ccc);}.fill.svelte-13cert5 {position:absolute;top:50%;height:4px;transform:translateY(-50%);border-radius:2px;background:var(--xi-accent, #3b82f6);}\r
  /* Two natives stacked on one track; only the thumbs take pointer events, so\r
     each handle stays independently draggable. */.h.svelte-13cert5 {position:absolute;left:0;right:0;top:0;width:100%;margin:0;height:1.6rem;background:none;pointer-events:none;-webkit-appearance:none;appearance:none;}.h.svelte-13cert5::-webkit-slider-thumb {-webkit-appearance:none;pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;background:var(--xi-accent, #3b82f6);border:2px solid var(--xi-bg, #fff);cursor:pointer;}.h.svelte-13cert5::-moz-range-thumb {pointer-events:auto;width:1.1rem;height:1.1rem;border-radius:50%;border:2px solid var(--xi-bg, #fff);background:var(--xi-accent, #3b82f6);cursor:pointer;}.disabled.svelte-13cert5 {opacity:0.5;}`
};
function _u(e, t) {
  ge(t, !0), ke(e, wu);
  let n = L(t, "low", 15, 0), r = L(t, "high", 15, 100), i = L(t, "min", 7, 0), s = L(t, "max", 7, 100), a = L(t, "step", 7, 1), o = L(t, "label", 7, ""), l = L(t, "disabled", 7, !1);
  const c = t.$$host, u = () => c.dispatchEvent(new CustomEvent("change", {
    detail: {
      low: n(),
      high: r(),
      value: { low: n(), high: r() }
    },
    bubbles: !0,
    composed: !0
  })), d = (E) => Math.min(Math.max(Number(E), Number(i())), Number(s()));
  function f(E) {
    n(Math.min(d(E.target.value), Number(r()))), u();
  }
  function y(E) {
    r(Math.max(d(E.target.value), Number(n()))), u();
  }
  const p = (E) => {
    const $ = Number(s()) - Number(i());
    return $ > 0 ? (Number(E) - Number(i())) / $ * 100 : 0;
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
      return i();
    },
    set min(E = 0) {
      i(E), I();
    },
    get max() {
      return s();
    },
    set max(E = 100) {
      s(E), I();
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
  }, m = yu();
  let w;
  var h = W(m);
  {
    var g = (E) => {
      var $ = xu(), T = W($), S = W(T, !0);
      j(T);
      var A = J(T), M = W(A);
      j(A), j($), Z(() => {
        fe(S, o()), fe(M, `${n() ?? ""} – ${r() ?? ""}`);
      }), ee(E, $);
    };
    _t(h, (E) => {
      o() && E(g);
    });
  }
  var x = J(h, 2), _ = W(x), k = J(_, 2);
  yt(k);
  var C = J(k, 2);
  return yt(C), j(x), j(m), Z(
    (E, $) => {
      w = vs(m, 1, "xi-range svelte-13cert5", null, w, { disabled: l() }), No(_, `left:${E ?? ""}%; right:${$ ?? ""}%`), oe(k, "min", i()), oe(k, "max", s()), oe(k, "step", a()), Pt(k, n()), k.disabled = l(), oe(k, "aria-label", `${o() ?? ""} low`), oe(C, "min", i()), oe(C, "max", s()), oe(C, "step", a()), Pt(C, r()), C.disabled = l(), oe(C, "aria-label", `${o() ?? ""} high`);
    },
    [() => p(n()), () => 100 - p(r())]
  ), K("input", k, f), K("input", C, y), ee(e, m), xe(v);
}
Xe(["input"]);
customElements.define("xi-range", Ee(
  _u,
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
var ku = /* @__PURE__ */ ne('<span class="lbl"> </span>'), Eu = /* @__PURE__ */ ne('<label class="xi-toggle svelte-134vqqw"><input type="checkbox" class="svelte-134vqqw"/> <!></label>');
const Tu = {
  hash: "svelte-134vqqw",
  code: ".xi-toggle.svelte-134vqqw {display:inline-flex;align-items:center;gap:0.4rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);cursor:pointer;}input.svelte-134vqqw {accent-color:var(--xi-accent, #3b82f6);}"
};
function Cu(e, t) {
  ge(t, !0), ke(e, Tu);
  let n = L(t, "value", 15, !1), r = L(t, "label", 7, ""), i = L(t, "disabled", 7, !1);
  const s = t.$$host;
  function a(f) {
    n(f.target.checked), s.dispatchEvent(new CustomEvent("change", { detail: { value: n() }, bubbles: !0, composed: !0 }));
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
      return i();
    },
    set disabled(f = !1) {
      i(f), I();
    }
  }, l = Eu(), c = W(l);
  yt(c);
  var u = J(c, 2);
  {
    var d = (f) => {
      var y = ku(), p = W(y, !0);
      j(y), Z(() => fe(p, r())), ee(f, y);
    };
    _t(u, (f) => {
      r() && f(d);
    });
  }
  return j(l), Z(() => {
    $o(c, n()), c.disabled = i();
  }), K("change", c, a), ee(e, l), xe(o);
}
Xe(["change"]);
customElements.define("xi-toggle", Ee(
  Cu,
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
var Su = /* @__PURE__ */ ne('<span class="lbl"> </span>'), Nu = /* @__PURE__ */ ne('<label class="opt svelte-9xsguj"><input type="radio" class="svelte-9xsguj"/> <span> </span></label>'), Au = /* @__PURE__ */ ne('<div class="xi-radio svelte-9xsguj" role="radiogroup"><!> <!></div>');
const $u = {
  hash: "svelte-9xsguj",
  code: ".xi-radio.svelte-9xsguj {display:inline-flex;align-items:center;gap:0.75rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}.opt.svelte-9xsguj {display:inline-flex;align-items:center;gap:0.25rem;cursor:pointer;}input.svelte-9xsguj {accent-color:var(--xi-accent, #3b82f6);}"
};
function Mu(e, t) {
  ge(t, !0), ke(e, $u);
  let n = L(t, "value", 15, ""), r = L(t, "options", 23, () => []), i = L(t, "label", 7, ""), s = L(t, "disabled", 7, !1), a = L(t, "name", 7, "xi-radio");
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
      return i();
    },
    set label(v = "") {
      i(v), I();
    },
    get disabled() {
      return s();
    },
    set disabled(v = !1) {
      s(v), I();
    },
    get name() {
      return a();
    },
    set name(v = "xi-radio") {
      a(v), I();
    }
  }, d = Au(), f = W(d);
  {
    var y = (v) => {
      var m = Su(), w = W(m, !0);
      j(m), Z(() => fe(w, i())), ee(v, m);
    };
    _t(f, (v) => {
      i() && v(y);
    });
  }
  var p = J(f, 2);
  return Co(p, 17, () => D(l), To, (v, m) => {
    var w = Nu(), h = W(w);
    yt(h);
    var g = J(h, 2), x = W(g, !0);
    j(g), j(w), Z(() => {
      oe(h, "name", a()), Pt(h, D(m).value), $o(h, D(m).value === n()), h.disabled = s(), fe(x, D(m).label);
    }), K("change", h, () => c(D(m).value)), ee(v, w);
  }), j(d), ee(e, d), xe(u);
}
Xe(["change"]);
customElements.define("xi-radio", Ee(
  Mu,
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
var Ou = /* @__PURE__ */ ne('<span class="lbl"> </span>'), Iu = /* @__PURE__ */ ne("<option> </option>"), Lu = /* @__PURE__ */ ne('<label class="xi-dropdown svelte-11hi6qb"><!> <select class="svelte-11hi6qb"></select></label>');
const Ru = {
  hash: "svelte-11hi6qb",
  code: ".xi-dropdown.svelte-11hi6qb {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}select.svelte-11hi6qb {padding:0.15rem 0.3rem;}"
};
function Pu(e, t) {
  ge(t, !0), ke(e, Ru);
  let n = L(t, "value", 15, ""), r = L(t, "options", 23, () => []), i = L(t, "label", 7, ""), s = L(t, "disabled", 7, !1);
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
      return i();
    },
    set label(v = "") {
      i(v), I();
    },
    get disabled() {
      return s();
    },
    set disabled(v = !1) {
      s(v), I();
    }
  }, u = Lu(), d = W(u);
  {
    var f = (v) => {
      var m = Ou(), w = W(m, !0);
      j(m), Z(() => fe(w, i())), ee(v, m);
    };
    _t(d, (v) => {
      i() && v(f);
    });
  }
  var y = J(d, 2);
  Co(y, 21, () => D(o), To, (v, m) => {
    var w = Iu(), h = W(w, !0);
    j(w);
    var g = {};
    Z(() => {
      eu(w, D(m).value === n()), fe(h, D(m).label), g !== (g = D(m).value) && (w.value = (w.__value = D(m).value) ?? "");
    }), ee(v, w);
  }), j(y);
  var p;
  return Yc(y), j(u), Z(() => {
    y.disabled = s(), p !== (p = n()) && (y.value = (y.__value = n()) ?? "", Ao(y, n()));
  }), K("change", y, l), ee(e, u), xe(c);
}
Xe(["change"]);
customElements.define("xi-dropdown", Ee(
  Pu,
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
var Du = /* @__PURE__ */ ne('<input class="xi-text svelte-2ie6yp" type="text"/>');
const Fu = {
  hash: "svelte-2ie6yp",
  code: ".xi-text.svelte-2ie6yp {box-sizing:border-box;width:100%;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.3em 0.5em;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.xi-text.svelte-2ie6yp:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}"
};
function Bu(e, t) {
  ge(t, !0), ke(e, Fu);
  let n = L(t, "value", 15, ""), r = L(t, "placeholder", 7, ""), i = L(t, "disabled", 7, !1);
  const s = t.$$host, a = (d) => s.dispatchEvent(new CustomEvent(d, { detail: { value: n() }, bubbles: !0, composed: !0 }));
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
      return i();
    },
    set disabled(d = !1) {
      i(d), I();
    }
  }, u = Du();
  return yt(u), Z(() => {
    Pt(u, n()), oe(u, "placeholder", r()), u.disabled = i();
  }), K("input", u, o), K("change", u, l), ee(e, u), xe(c);
}
Xe(["input", "change"]);
customElements.define("xi-text", Ee(Bu, { value: { reflect: !0 }, placeholder: {}, disabled: {} }, [], [], { mode: "open" }));
var ju = /* @__PURE__ */ ne('<span class="lbl"> </span>'), zu = /* @__PURE__ */ ne('<label class="xi-file svelte-1k7rr2q"><!> <span class="wrap svelte-1k7rr2q"><input type="text" placeholder="path…" class="svelte-1k7rr2q"/> <button type="button" class="svelte-1k7rr2q">Browse…</button></span></label>');
const Wu = {
  hash: "svelte-1k7rr2q",
  code: ".xi-file.svelte-1k7rr2q {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-1k7rr2q {display:inline-flex;align-items:stretch;gap:0.3rem;min-width:0;}input.svelte-1k7rr2q {flex:1;min-width:0;padding:0.15rem 0.3rem;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}input.svelte-1k7rr2q:focus {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:-1px;}button.svelte-1k7rr2q {min-height:2.2rem;padding:0 0.7rem;cursor:pointer;color:var(--xi-fg, inherit);background:var(--xi-bg, #fff);border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}button.svelte-1k7rr2q:disabled {opacity:0.5;cursor:default;}"
};
function Hu(e, t) {
  ge(t, !0), ke(e, Wu);
  let n = L(t, "value", 15, ""), r = L(t, "label", 7, ""), i = L(t, "disabled", 7, !1), s = L(t, "accept", 7, "");
  const a = t.$$host, o = (w, h) => a.dispatchEvent(new CustomEvent(w, { detail: h, bubbles: !0, composed: !0 }));
  function l(w) {
    n(w.target.value), o("change", { value: n() });
  }
  function c() {
    i() || o("browse", { value: n(), accept: s() });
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
      return i();
    },
    set disabled(w = !1) {
      i(w), I();
    },
    get accept() {
      return s();
    },
    set accept(w = "") {
      s(w), I();
    }
  }, d = zu(), f = W(d);
  {
    var y = (w) => {
      var h = ju(), g = W(h, !0);
      j(h), Z(() => fe(g, r())), ee(w, h);
    };
    _t(f, (w) => {
      r() && w(y);
    });
  }
  var p = J(f, 2), v = W(p);
  yt(v);
  var m = J(v, 2);
  return j(p), j(d), Z(() => {
    Pt(v, n()), v.disabled = i(), m.disabled = i();
  }), K("change", v, l), K("click", m, c), ee(e, d), xe(u);
}
Xe(["change", "click"]);
customElements.define("xi-file", Ee(
  Hu,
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
var qu = /* @__PURE__ */ ne('<span class="lbl"> </span>'), Uu = /* @__PURE__ */ ne('<label class="xi-color svelte-1e63hlr"><!> <span class="wrap svelte-1e63hlr"><input type="color" class="svelte-1e63hlr"/> <code class="hex svelte-1e63hlr"> </code></span></label>');
const Vu = {
  hash: "svelte-1e63hlr",
  code: `.xi-color.svelte-1e63hlr {display:inline-flex;align-items:center;gap:0.5rem;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.wrap.svelte-1e63hlr {display:inline-flex;align-items:center;gap:0.4rem;}input[type="color"].svelte-1e63hlr {\r
    /* a big square swatch — touch-friendly, and reads as a colour, not a field */width:2.2rem;height:2.2rem;padding:0;cursor:pointer;background:none;border:1px solid var(--xi-border, #ccc);border-radius:var(--xi-radius, 3px);}.hex.svelte-1e63hlr {font-variant-numeric:tabular-nums;opacity:0.8;}`
};
function Xu(e, t) {
  ge(t, !0), ke(e, Vu);
  let n = L(t, "value", 15, "#000000"), r = L(t, "label", 7, ""), i = L(t, "disabled", 7, !1);
  const s = t.$$host, a = (w) => s.dispatchEvent(new CustomEvent(w, { detail: { value: n() }, bubbles: !0, composed: !0 }));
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
      return i();
    },
    set disabled(w = !1) {
      i(w), I();
    }
  }, u = Uu(), d = W(u);
  {
    var f = (w) => {
      var h = qu(), g = W(h, !0);
      j(h), Z(() => fe(g, r())), ee(w, h);
    };
    _t(d, (w) => {
      r() && w(f);
    });
  }
  var y = J(d, 2), p = W(y);
  yt(p);
  var v = J(p, 2), m = W(v, !0);
  return j(v), j(y), j(u), Z(() => {
    Pt(p, n()), p.disabled = i(), fe(m, n());
  }), K("input", p, o), K("change", p, l), ee(e, u), xe(c);
}
Xe(["input", "change"]);
customElements.define("xi-color", Ee(
  Xu,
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
function ys(e, t, n) {
  return { x: (t - e.panX) / e.scale, y: (n - e.panY) / e.scale };
}
function Gu(e, t, n) {
  return { x: e.panX + t * e.scale, y: e.panY + n * e.scale };
}
const Yu = 0.05, Ku = 64, Ju = (e) => Math.max(Yu, Math.min(Ku, e));
function ji(e) {
  return !e.imgW || !e.imgH || !e.viewW || !e.viewH || (e.scale = Math.min(e.viewW / e.imgW, e.viewH / e.imgH) * 0.95, e.panX = (e.viewW - e.imgW * e.scale) / 2, e.panY = (e.viewH - e.imgH * e.scale) / 2), e;
}
function Zu(e) {
  return e.scale = 1, e.panX = (e.viewW - e.imgW) / 2, e.panY = (e.viewH - e.imgH) / 2, e;
}
function Po(e, t, n, r) {
  const { x: i, y: s } = ys(e, t, n);
  return e.scale = Ju(e.scale * r), e.panX = t - i * e.scale, e.panY = n - s * e.scale, e;
}
function Qu(e, t, n) {
  return e.panX += t, e.panY += n, e;
}
var ed = /* @__PURE__ */ ne('<canvas class="svelte-189yyp4"></canvas>');
const td = {
  hash: "svelte-189yyp4",
  code: ":host {display:block;width:100%;height:100%;}canvas.svelte-189yyp4 {width:100%;height:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:grab;touch-action:none;image-rendering:pixelated;}canvas.svelte-189yyp4:active {cursor:grabbing;}"
};
function nd(e, t) {
  ge(t, !0), ke(e, td);
  const n = t.$$host;
  let r;
  const i = Ro();
  let s = null, a = null;
  function o() {
    if (!r) return;
    const _ = r.getContext("2d");
    _.imageSmoothingEnabled = !1, _.clearRect(0, 0, r.width, r.height), s && (_.setTransform(i.scale, 0, 0, i.scale, i.panX, i.panY), _.drawImage(s, 0, 0), _.setTransform(1, 0, 0, 1, 0, 0));
  }
  function l() {
    if (!r) return;
    const _ = r.getBoundingClientRect();
    r.width = Math.max(1, Math.round(_.width)), r.height = Math.max(1, Math.round(_.height)), i.viewW = r.width, i.viewH = r.height, o();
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
    const k = !i.imgW;
    s = _, i.imgW = _.naturalWidth || _.width, i.imgH = _.naturalHeight || _.height, a = document.createElement("canvas"), a.width = i.imgW, a.height = i.imgH, a.getContext("2d").drawImage(_, 0, 0), k && ji(i), o();
  }
  function y(_) {
    if (!s) return;
    _.preventDefault();
    const k = r.getBoundingClientRect();
    Po(i, _.clientX - k.left, _.clientY - k.top, _.deltaY < 0 ? 1.15 : 1 / 1.15), o(), c("viewchange", { scale: i.scale });
  }
  let p = null, v = !1;
  function m(_) {
    var k;
    s && (p = { x: _.clientX, y: _.clientY }, v = !1, (k = r.setPointerCapture) == null || k.call(r, _.pointerId));
  }
  function w(_) {
    if (!p) return;
    const k = _.clientX - p.x, C = _.clientY - p.y;
    (k || C) && (v = !0), Qu(i, k, C), p = { x: _.clientX, y: _.clientY }, o();
  }
  function h(_) {
    p && !v && g(_), p = null;
  }
  function g(_) {
    if (!s || !a) return;
    const k = r.getBoundingClientRect(), C = ys(i, _.clientX - k.left, _.clientY - k.top), E = Math.floor(C.x), $ = Math.floor(C.y);
    let T = null;
    if (E >= 0 && $ >= 0 && E < i.imgW && $ < i.imgH) {
      const S = a.getContext("2d").getImageData(E, $, 1, 1).data;
      T = [S[0], S[1], S[2]];
    }
    c("pixelpick", { x: E, y: $, rgb: T });
  }
  ci(() => {
    n.setFrame = d, n.fit = () => {
      ji(i), o(), c("viewchange", { scale: i.scale });
    }, n.oneToOne = () => {
      Zu(i), o(), c("viewchange", { scale: i.scale });
    }, l();
    const _ = new ResizeObserver(l);
    return _.observe(r), () => _.disconnect();
  });
  var x = ed();
  xs(x, (_) => r = _, () => r), ui("wheel", x, y), K("pointerdown", x, m), K("pointermove", x, w), K("pointerup", x, h), ee(e, x), xe();
}
Xe(["pointerdown", "pointermove", "pointerup"]);
customElements.define("xi-image-viewer", Ee(nd, {}, [], [], { mode: "open" }));
function rd() {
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
function id() {
  let e = null, t = null, n = !1;
  const r = () => ({
    x: Math.round(Math.min(e.x, t.x)),
    y: Math.round(Math.min(e.y, t.y)),
    w: Math.round(Math.abs(e.x - t.x)),
    h: Math.round(Math.abs(e.y - t.y))
  });
  return {
    type: "rect",
    onDown(i) {
      e = { ...i }, t = { ...i }, n = !0;
    },
    onMove(i) {
      n && (t = { ...i });
    },
    onUp(i) {
      n && (t = { ...i }, n = !1);
    },
    onDbl() {
    },
    done() {
      return !!(e && t) && (r().w > 0 || r().h > 0);
    },
    result() {
      return e && t ? r() : null;
    },
    draw(i, s) {
      if (!e || !t) return;
      const a = s(e), o = s(t);
      i.strokeStyle = "#f59e0b", i.lineWidth = 1.5, i.strokeRect(Math.min(a.x, o.x), Math.min(a.y, o.y), Math.abs(o.x - a.x), Math.abs(o.y - a.y));
    }
  };
}
function sd() {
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
        n.strokeStyle = "#f59e0b", n.fillStyle = "#f59e0b", n.lineWidth = 1.5, n.beginPath(), e.forEach((i, s) => {
          const a = r({ x: i[0], y: i[1] });
          s ? n.lineTo(a.x, a.y) : n.moveTo(a.x, a.y);
        }), t && n.closePath(), n.stroke();
        for (const i of e) {
          const s = r({ x: i[0], y: i[1] });
          n.beginPath(), n.arc(s.x, s.y, 3, 0, Math.PI * 2), n.fill();
        }
      }
    }
  };
}
const zi = { point: rd, rect: id, polygon: sd };
function $h(e, t) {
  zi[e] = t;
}
function Vs(e) {
  return zi[e] ? zi[e]() : null;
}
var ad = /* @__PURE__ */ ne('<div class="xi-editor svelte-11roqa7"><div class="bar svelte-11roqa7"><span class="lbl"> </span> <span class="spacer svelte-11roqa7"></span> <button class="cancel svelte-11roqa7">Cancel</button> <button class="commit svelte-11roqa7">Commit</button></div> <canvas class="svelte-11roqa7"></canvas></div>');
const od = {
  hash: "svelte-11roqa7",
  code: ":host {display:block;width:100%;height:100%;}.xi-editor.svelte-11roqa7 {display:flex;flex-direction:column;height:100%;}.bar.svelte-11roqa7 {display:flex;align-items:center;gap:0.5rem;padding:0.35rem 0.5rem;font:13px system-ui, sans-serif;background:var(--xi-bar-bg, #1f2937);color:#e5e7eb;}.spacer.svelte-11roqa7 {flex:1;}button.svelte-11roqa7 {padding:0.2rem 0.7rem;border:0;border-radius:4px;cursor:pointer;font:inherit;}.commit.svelte-11roqa7 {background:var(--xi-accent, #6366f1);color:#fff;}.cancel.svelte-11roqa7 {background:#374151;color:#e5e7eb;}canvas.svelte-11roqa7 {flex:1;width:100%;display:block;background:var(--xi-viewer-bg, #111);cursor:crosshair;touch-action:none;image-rendering:pixelated;}"
};
function ld(e, t) {
  ge(t, !0), ke(e, od);
  let n = L(t, "tool", 7, "rect"), r = L(t, "label", 7, "");
  const i = t.$$host;
  let s;
  const a = Ro();
  let o = null, l = Vs(n());
  const c = (N) => Gu(a, N.x, N.y);
  function u() {
    if (!s) return;
    const N = s.getContext("2d");
    N && (N.imageSmoothingEnabled = !1, N.setTransform(1, 0, 0, 1, 0, 0), N.clearRect(0, 0, s.width, s.height), o && (N.setTransform(a.scale, 0, 0, a.scale, a.panX, a.panY), N.drawImage(o, 0, 0), N.setTransform(1, 0, 0, 1, 0, 0)), l && l.draw(N, c));
  }
  function d() {
    if (!s) return;
    const N = s.getBoundingClientRect();
    s.width = Math.max(1, Math.round(N.width)), s.height = Math.max(1, Math.round(N.height)), a.viewW = s.width, a.viewH = s.height, u();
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
    o = N, a.imgW = N.naturalWidth || N.width, a.imgH = N.naturalHeight || N.height, H && ji(a), u();
  }
  function v(N) {
    l = Vs(N) || l, u();
  }
  const m = (N) => {
    const H = s.getBoundingClientRect();
    return ys(a, N.clientX - H.left, N.clientY - H.top);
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
    const H = s.getBoundingClientRect();
    Po(a, N.clientX - H.left, N.clientY - H.top, N.deltaY < 0 ? 1.15 : 1 / 1.15), u();
  }
  function k() {
    !l || !l.done() || i.dispatchEvent(new CustomEvent("commit", {
      detail: { tool: l.type, result: l.result() },
      bubbles: !0,
      composed: !0
    }));
  }
  function C() {
    i.dispatchEvent(new CustomEvent("cancel", { detail: {}, bubbles: !0, composed: !0 }));
  }
  ci(() => {
    i.setFrame = y, i.setTool = v, i.getResult = () => l && l.done() ? l.result() : null, d();
    const N = new ResizeObserver(d);
    return N.observe(s), () => N.disconnect();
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
  }, $ = ad(), T = W($), S = W(T), A = W(S, !0);
  j(S);
  var M = J(S, 4), Y = J(M, 2);
  j(T);
  var F = J(T, 2);
  return xs(F, (N) => s = N, () => s), j($), Z(() => fe(A, r() || n())), K("click", M, C), K("click", Y, k), K("pointerdown", F, w), K("pointermove", F, h), K("pointerup", F, g), K("dblclick", F, x), ui("wheel", F, _), ee(e, $), xe(E);
}
Xe([
  "click",
  "pointerdown",
  "pointermove",
  "pointerup",
  "dblclick"
]);
customElements.define("xi-image-editor", Ee(ld, { tool: {}, label: {} }, [], [], { mode: "open" }));
const qn = Object.freeze({
  prefix: "plet/xi.overlay/",
  version: "plet/xi.overlay/$v",
  meta: "plet/xi.overlay/meta",
  draw: "plet/xi.overlay/draw"
}), Xs = 1, Do = Object.freeze([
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
]), di = Object.freeze({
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
}), cd = Object.freeze({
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
}), gi = { ok: 1, na: 2, ng: 3 }, Gs = Symbol("xi.overlay.options");
function Fo(e) {
  const t = e && typeof e == "object" && e.values && typeof e.values == "object" ? e.values : e;
  if (!t || typeof t != "object" || t[qn.version] !== Xs) return null;
  const n = ft(t[qn.meta]) ? t[qn.meta] : {}, r = Array.isArray(t[qn.draw]) ? t[qn.draw] : [];
  let i = 0;
  const s = [];
  for (const o of r) {
    if (!ft(o) || typeof o.target != "string" || !Array.isArray(o.prims)) {
      i++;
      continue;
    }
    const l = [];
    for (const c of o.prims) {
      if (!ft(c) || typeof c.k != "string") {
        i++;
        continue;
      }
      l.push({
        ...c,
        id: c.id == null ? "" : String(c.id),
        role: String(c.role ?? ""),
        layer: String(c.layer ?? "")
      });
    }
    s.push({ target: o.target, w: Ys(o.w), h: Ys(o.h), space: ft(o.space) ? o.space : null, prims: l });
  }
  const a = Array.isArray(n.layers) ? n.layers.filter((o) => ft(o) && typeof o.id == "string") : [];
  return {
    v: Xs,
    seq: e == null ? void 0 : e.seq,
    meta: {
      ...n,
      layers: a,
      roles: ft(n.roles) ? n.roles : {},
      settings: ft(n.settings) ? n.settings : {}
    },
    groups: s,
    invalid: i
  };
}
function ar(e, t) {
  return e ? t == null ? e.groups[0] || null : e.groups.find((n) => n.target === t) || null : null;
}
function yr(e = {}) {
  return e && e[Gs] ? e : {
    [Gs]: !0,
    layers: { ...e.layers || {} },
    roles: { ...e.roles || {} },
    roleColor: { ...e.roleColor || {} },
    ngOnly: !!e.ngOnly,
    keepContext: !!e.keepContext,
    labels: e.labels === "on" || e.labels === "off" ? e.labels : e.labels === !0 ? "on" : e.labels === !1 ? "off" : "auto",
    labelLimit: Number.isFinite(e.labelLimit) ? e.labelLimit : 60,
    lineScale: Number.isFinite(e.lineScale) && e.lineScale > 0 ? e.lineScale : 1,
    highlight: e.highlight == null ? null : String(e.highlight),
    palette: { ...di, ...e.palette || {} }
  };
}
function Wi(e, t, n) {
  if (Object.hasOwn(n.layers, t)) return !!n.layers[t];
  const r = e.meta.layers.find((i) => i.id === t);
  return !(r && r.debug);
}
function Bo(e, t, n = {}) {
  const r = yr(n), i = ar(e, t);
  if (!i) return [];
  const s = [];
  for (const a of i.prims) {
    if (!Wi(e, a.layer, r) || Object.hasOwn(r.roles, a.role) && !r.roles[a.role]) continue;
    const o = r.ngOnly && a.st !== "ng";
    o && !r.keepContext || s.push({ p: a, faded: o });
  }
  return s;
}
function Qn(e, t = di) {
  return typeof e != "string" || !e ? null : /^#[0-9a-fA-F]{6}$/.test(e) ? e : Object.hasOwn(t, e) ? t[e] : null;
}
function jo(e, t, n) {
  var i, s, a, o;
  const r = n.palette;
  return Qn(n.roleColor[e.role], r) || (e.st === "ok" || e.st === "ng" ? r[e.st] : e.st === "na" ? r.neutral : null) || Qn((i = e.style) == null ? void 0 : i.stroke, r) || Qn((o = (a = (s = t.meta.roles) == null ? void 0 : s[e.role]) == null ? void 0 : a.style) == null ? void 0 : o.stroke, r) || Qn(cd[e.role], r) || r.accent;
}
function ud(e, t, n = {}) {
  const r = yr(n), i = ar(e, t), s = i ? i.prims : [], a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
  for (const p of s) {
    a.set(p.layer, (a.get(p.layer) || 0) + 1), o.set(p.role, (o.get(p.role) || 0) + 1);
    let v = l.get(p.id);
    v || l.set(p.id, v = { id: p.id, st: void 0, v: {}, label: void 0 }), p.st && (gi[p.st] || 0) > (gi[v.st] || 0) && (v.st = p.st), ft(p.v) && Object.assign(v.v, p.v), v.label === void 0 && typeof p.label == "string" && (v.label = p.label);
  }
  const c = e ? e.meta.layers : [], u = c.map((p) => ({
    id: p.id,
    label: String(p.label ?? p.id),
    debug: !!p.debug,
    count: a.get(p.id) || 0,
    visible: e ? Wi(e, p.id, r) : !0
  }));
  for (const [p, v] of a)
    c.some((m) => m.id === p) || u.push({ id: p, label: p, debug: !1, count: v, visible: e ? Wi(e, p, r) : !0 });
  const d = [...o].map(([p, v]) => {
    var m, w;
    return {
      id: p,
      count: v,
      label: String(((w = (m = e == null ? void 0 : e.meta.roles) == null ? void 0 : m[p]) == null ? void 0 : w.label) ?? p),
      color: e ? jo({ role: p }, e, r) : r.palette.accent,
      verdictOnly: s.filter((h) => h.role === p).every((h) => !!gi[h.st]),
      visible: !(Object.hasOwn(r.roles, p) && !r.roles[p])
    };
  }), f = { ok: 0, ng: 0, na: 0 };
  for (const p of l.values()) p.st && f[p.st]++;
  const y = s.filter((p) => !Do.includes(p.k) && !ws.has(p.k)).length;
  return {
    target: i ? i.target : null,
    w: i ? i.w : 0,
    h: i ? i.h : 0,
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
const ws = /* @__PURE__ */ new Map();
function Mh(e, t) {
  if (Do.includes(e)) throw new Error(`overlay: "${e}" is a built-in kind`);
  if (typeof t != "function") throw new Error("overlay: draw hook must be a function");
  ws.set(e, t);
}
function zo(e = {}) {
  const t = Number.isFinite(e.scale) && e.scale > 0 ? e.scale : 1, n = e.offsetX || 0, r = e.offsetY || 0;
  return { s: t, x: (i) => (i + 0.5) * t + n, y: (i) => (i + 0.5) * t + r };
}
function dd(e, t, n = {}, r = {}) {
  var m, w, h, g;
  const i = yr(n), s = zo(r), a = Bo(e, t, i), o = [], l = [], c = Array.isArray(r.reserve) ? r.reserve.slice() : [];
  let u = 0, d = 0;
  const f = a.filter(({ p: x, faded: _ }) => !_ && typeof x.label == "string" && x.label).length, y = i.labels === "on" || i.labels === "auto" && f <= i.labelLimit, p = /* @__PURE__ */ new Map();
  for (const { p: x } of a) {
    let _ = NaN;
    if (x.k === "rect" || x.k === "rrect" ? _ = Math.min(Math.abs(Number(x.w)), Math.abs(Number(x.h))) : x.k === "circle" && (_ = 2 * Number(x.r)), Number.isFinite(_) && _ > 0) {
      const k = _ * s.s, C = p.get(x.id);
      p.set(x.id, C === void 0 ? k : Math.min(C, k));
    }
  }
  const v = (x, _) => {
    const k = Number(x.r) > 0 ? Number(x.r) : _, C = p.get(x.id);
    return C === void 0 ? k : Math.max(2, Math.min(k, C * 0.2));
  };
  for (const { p: x, faded: _ } of a) {
    const k = jo(x, e, i), C = i.highlight !== null && x.id === i.highlight, E = x.st === "ng";
    let $ = (Number((m = x.style) == null ? void 0 : m.width) > 0 ? Number(x.style.width) : 1.5) * i.lineScale;
    E && ($ *= 1.6), C && ($ += 2);
    const T = {
      id: x.id,
      color: k,
      width: $,
      dash: E ? [6, 3] : (w = x.style) != null && w.dash ? Ed(x.style.dash) : null,
      alpha: _ ? 0.35 : Number.isFinite((h = x.style) == null ? void 0 : h.alpha) ? kd(x.style.alpha) : 1,
      fill: Qn((g = x.style) == null ? void 0 : g.fill, i.palette),
      highlight: C
    }, S = o.length;
    let A = null;
    const M = (F) => Number(x[F]), Y = (...F) => F.every(Number.isFinite);
    switch (x.k) {
      case "point": {
        if (!Y(M("x"), M("y"))) break;
        const F = s.x(M("x")), N = s.y(M("y"));
        o.push({ op: "marker", x: F, y: N, mk: x.mk || "dot", r: v(x, 5), ...T }), A = { x: F + 7, y: N - 7, align: "left" };
        break;
      }
      case "points": {
        const F = Qr(x.pts);
        if (!F) break;
        for (let N = 0; N < F.length; N += 2)
          o.push({
            op: "marker",
            x: s.x(F[N]),
            y: s.y(F[N + 1]),
            mk: x.mk || "dot",
            r: Number(x.r) > 0 ? Number(x.r) : 3,
            ...T
          });
        F.length && (A = { x: s.x(F[0]) + 6, y: s.y(F[1]) - 6, align: "left" });
        break;
      }
      case "line": {
        if (!Y(M("x0"), M("y0"), M("x1"), M("y1"))) break;
        const F = s.x(M("x0")), N = s.y(M("y0")), H = s.x(M("x1")), ue = s.y(M("y1"));
        o.push({ op: "line", x0: F, y0: N, x1: H, y1: ue, arrow: !!x.arrow, ...T }), A = { x: (F + H) / 2, y: (N + ue) / 2 - 6, align: "center" };
        break;
      }
      case "polyline": {
        const F = Qr(x.pts);
        if (!F || F.length < 4) break;
        const N = F.map((H, ue) => ue % 2 ? s.y(H) : s.x(H));
        o.push({ op: "path", pts: N, closed: !!x.closed, ...T }), A = { x: N[0], y: N[1] - 6, align: "left" };
        break;
      }
      case "rect": {
        if (!Y(M("x"), M("y"), M("w"), M("h"))) break;
        const F = s.x(M("x")), N = s.y(M("y"));
        o.push({ op: "rect", x: F, y: N, w: M("w") * s.s, h: M("h") * s.s, ...T }), A = { x: F, y: N - 4, align: "left" };
        break;
      }
      case "rrect": {
        if (!Y(M("cx"), M("cy"), M("w"), M("h"), M("a"))) break;
        const F = Math.cos(M("a")), N = Math.sin(M("a")), H = M("w") / 2, ue = M("h") / 2, ye = [];
        for (const [Et, Wn] of [[-H, -ue], [H, -ue], [H, ue], [-H, ue]])
          ye.push(s.x(M("cx") + Et * F - Wn * N), s.y(M("cy") + Et * N + Wn * F));
        o.push({ op: "path", pts: ye, closed: !0, ...T }), A = { x: ye[0], y: ye[1] - 4, align: "left" };
        break;
      }
      case "circle":
      case "arc": {
        if (!Y(M("cx"), M("cy"), M("r"))) break;
        const F = x.k === "arc" && Y(M("a0"), M("a1")), N = s.x(M("cx")), H = s.y(M("cy")), ue = M("r") * s.s;
        o.push({ op: "circle", cx: N, cy: H, r: ue, a0: F ? M("a0") : 0, a1: F ? M("a1") : Math.PI * 2, ...T }), A = { x: N, y: H - ue - 4, align: "center" };
        break;
      }
      case "text": {
        if (!Y(M("x"), M("y")) || typeof x.text != "string") break;
        o.push({
          op: "text",
          x: s.x(M("x")),
          y: s.y(M("y")),
          text: x.text,
          align: x.anchor === "end" ? "right" : x.anchor === "middle" ? "center" : "left",
          ...T
        });
        break;
      }
      default: {
        const F = ws.get(x.k);
        if (F)
          try {
            const N = F(x, { map: (H, ue) => ({ x: s.x(H), y: s.y(ue) }), scale: s.s, ...T, faded: _ });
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
      const F = pd(A, (E ? "✕ " : "") + x.label, r, c, i.labels === "auto" && !C);
      F && l.push({ ...F, color: k, id: x.id, highlight: C });
    }
  }
  return { ops: o.concat(l), drawn: u, skipped: d };
}
const fd = 15;
function hd(e) {
  return Math.ceil(e.length * 6.4) + 10;
}
function pd(e, t, n, r, i) {
  const s = hd(t), a = fd, o = e.align === "center" ? e.x - s / 2 : e.align === "right" ? e.x - s : e.x;
  for (const l of [0, a + 6]) {
    let c = o, u = e.y + l;
    Number.isFinite(n.width) && n.width > 0 && (c = Math.max(0, Math.min(c, n.width - s))), Number.isFinite(n.height) && n.height > 0 ? u = Math.max(a, Math.min(u, n.height)) : u = Math.max(a, u);
    const d = { x: c, y: u - a, w: s, h: a };
    if (!(i && r.some((f) => d.x < f.x + f.w && f.x < d.x + d.w && d.y < f.y + f.h && f.y < d.y + d.h)))
      return r.push(d), { op: "label", x: c, y: u, align: "left", text: t };
  }
  return null;
}
function md(e, t, n = di) {
  for (const r of t) {
    if (e.save(), e.globalAlpha = r.alpha ?? 1, r.op === "label") {
      gd(e, r, n), e.restore();
      continue;
    }
    if (r.op === "text") {
      e.font = "12px system-ui, sans-serif", e.textAlign = r.align || "left", e.textBaseline = "middle", e.lineWidth = 3, e.strokeStyle = n.halo, e.strokeText(r.text, r.x, r.y), e.fillStyle = r.color, e.fillText(r.text, r.x, r.y), e.restore();
      continue;
    }
    e.beginPath(), bd(e, r), r.fill && (e.fillStyle = r.fill, e.globalAlpha = (r.alpha ?? 1) * 0.25, e.fill(), e.globalAlpha = r.alpha ?? 1), e.lineJoin = "round", e.lineCap = "round", e.setLineDash([]), e.strokeStyle = n.halo, e.lineWidth = r.width + 2, e.stroke(), e.setLineDash(r.dash || []), e.strokeStyle = r.color, e.lineWidth = r.width, e.stroke(), r.op === "line" && r.arrow && vd(e, r), e.restore();
  }
}
function bd(e, t) {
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
      const { x: n, y: r, r: i } = t;
      t.mk === "cross" ? (e.moveTo(n - i, r), e.lineTo(n + i, r), e.moveTo(n, r - i), e.lineTo(n, r + i)) : t.mk === "x" ? (e.moveTo(n - i, r - i), e.lineTo(n + i, r + i), e.moveTo(n + i, r - i), e.lineTo(n - i, r + i)) : t.mk === "ring" ? e.arc(n, r, i, 0, Math.PI * 2) : (e.arc(n, r, Math.max(1.5, i / 2), 0, Math.PI * 2), e.fillStyle = t.color, e.fill());
      break;
    }
  }
}
function vd(e, t) {
  const n = Math.atan2(t.y1 - t.y0, t.x1 - t.x0), r = 6 + t.width * 2;
  e.setLineDash([]), e.beginPath(), e.moveTo(t.x1, t.y1), e.lineTo(t.x1 - r * Math.cos(n - 0.45), t.y1 - r * Math.sin(n - 0.45)), e.moveTo(t.x1, t.y1), e.lineTo(t.x1 - r * Math.cos(n + 0.45), t.y1 - r * Math.sin(n + 0.45)), e.stroke();
}
function gd(e, t, n) {
  e.font = `${t.highlight ? "600 " : ""}11px system-ui, sans-serif`, e.textBaseline = "bottom";
  const r = e.measureText(t.text).width, i = 4, s = 15;
  let a = t.align === "center" ? t.x - r / 2 - i : t.align === "right" ? t.x - r - 2 * i : t.x;
  const o = t.y;
  e.fillStyle = n.labelBg, xd(e, a, o - s, r + 2 * i, s, 3), e.fill(), e.fillStyle = t.color, e.fillRect(a, o - s, 2, s), e.fillStyle = n.labelFg, e.textAlign = "left", e.fillText(t.text, a + i, o - 2);
}
function xd(e, t, n, r, i, s) {
  e.beginPath(), e.moveTo(t + s, n), e.arcTo(t + r, n, t + r, n + i, s), e.arcTo(t + r, n + i, t, n + i, s), e.arcTo(t, n + i, t, n, s), e.arcTo(t, n, t + r, n, s), e.closePath();
}
function yd(e, t, n, r, i = {}, s = {}, a = 6) {
  const o = yr(i), l = Number.isFinite(s.scale) && s.scale > 0 ? s.scale : 1, c = a / l, u = Bo(e, t, o);
  for (let d = u.length - 1; d >= 0; d--) {
    const { p: f, faded: y } = u[d];
    if (!y && wd(f, n, r, c))
      return f.id;
  }
  return null;
}
function wd(e, t, n, r) {
  const i = (s) => Number(e[s]);
  switch (e.k) {
    case "point":
      return Math.hypot(t - i("x"), n - i("y")) <= r + (Number(e.r) > 0 ? Number(e.r) : 0);
    case "points": {
      const s = Qr(e.pts) || [];
      for (let a = 0; a < s.length; a += 2) if (Math.hypot(t - s[a], n - s[a + 1]) <= r) return !0;
      return !1;
    }
    case "line":
      return xi(t, n, i("x0"), i("y0"), i("x1"), i("y1")) <= r;
    case "polyline": {
      const s = Qr(e.pts) || [];
      if (e.closed && s.length >= 6 && Td(t, n, s)) return !0;
      const a = s.length;
      for (let o = 0; o + 3 < a; o += 2) if (xi(t, n, s[o], s[o + 1], s[o + 2], s[o + 3]) <= r) return !0;
      return !!(e.closed && a >= 4 && xi(t, n, s[a - 2], s[a - 1], s[0], s[1]) <= r);
    }
    case "rect":
      return t >= i("x") - r && t <= i("x") + i("w") + r && n >= i("y") - r && n <= i("y") + i("h") + r;
    case "rrect": {
      const s = Math.cos(-i("a")), a = Math.sin(-i("a")), o = t - i("cx"), l = n - i("cy"), c = o * s - l * a, u = o * a + l * s;
      return Math.abs(c) <= i("w") / 2 + r && Math.abs(u) <= i("h") / 2 + r;
    }
    case "circle":
      return Math.hypot(t - i("cx"), n - i("cy")) <= i("r") + r;
    case "arc":
      return Math.abs(Math.hypot(t - i("cx"), n - i("cy")) - i("r")) <= r;
    default:
      return !1;
  }
}
function _d(e, t, n) {
  const r = zo(e);
  return { x: (t - (e.offsetX || 0)) / r.s - 0.5, y: (n - (e.offsetY || 0)) / r.s - 0.5 };
}
function ft(e) {
  return !!e && typeof e == "object" && !Array.isArray(e) && !ArrayBuffer.isView(e);
}
function Ys(e) {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}
function kd(e) {
  return e < 0 ? 0 : e > 1 ? 1 : e;
}
function Qr(e) {
  if (!Array.isArray(e) || e.length % 2) return null;
  for (const t of e) if (!Number.isFinite(t)) return null;
  return e;
}
function Ed(e) {
  return Array.isArray(e) ? e.filter(Number.isFinite) : e === "dash" ? [6, 4] : e === "dot" ? [1.5, 3] : null;
}
function xi(e, t, n, r, i, s) {
  const a = i - n, o = s - r, l = a * a + o * o, c = l > 0 ? Math.max(0, Math.min(1, ((e - n) * a + (t - r) * o) / l)) : 0;
  return Math.hypot(e - (n + c * a), t - (r + c * o));
}
function Td(e, t, n) {
  let r = !1;
  for (let i = 0, s = n.length - 2; i < n.length; s = i, i += 2) {
    const a = n[i], o = n[i + 1], l = n[s], c = n[s + 1];
    o > t != c > t && e < (l - a) * (t - o) / (c - o) + a && (r = !r);
  }
  return r;
}
const Cd = {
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
`, Sd = `
  :host { position:absolute; inset:0; display:block; pointer-events:none; }
  :host([interactive]) canvas { pointer-events:auto; cursor:crosshair; }
  canvas { position:absolute; inset:0; width:100%; height:100%; display:block; }
  .legend { position:absolute; left:6px; top:6px; right:6px; pointer-events:none; }
` + Wo;
var Pe, Ne, Mn, pr, zt, $t, mr, rn, ae, qo, Pr, Dr, Hi, Fr, Uo, Vo;
class Ho extends HTMLElement {
  // an attached <xi-overlay-legend> (outside the image)
  constructor() {
    super();
    R(this, ae);
    R(this, Pe, null);
    R(this, Ne, {});
    R(this, Mn, null);
    R(this, pr, null);
    R(this, zt, null);
    R(this, $t, 0);
    R(this, mr, null);
    // legend: null = auto (collapsed below 520 px wide)
    R(this, rn, null);
    const n = this.attachShadow({ mode: "open" }), r = document.createElement("style");
    r.textContent = Sd, this.canvas = document.createElement("canvas"), this.legendEl = document.createElement("div"), this.legendEl.className = "legend", this.legendEl.hidden = !0, this.legendEl.setAttribute("role", "toolbar"), this.legendEl.setAttribute("aria-label", "Overlay"), n.append(r, this.canvas, this.legendEl), this.canvas.addEventListener("click", (i) => P(this, ae, Vo).call(this, i));
  }
  connectedCallback() {
    typeof ResizeObserver < "u" && !b(this, zt) && (O(this, zt, new ResizeObserver(() => this.render())), b(this, zt).observe(this)), this.render();
  }
  disconnectedCallback() {
    var n;
    (n = b(this, zt)) == null || n.disconnect(), O(this, zt, null);
  }
  attributeChangedCallback() {
    this.render();
  }
  set overlay(n) {
    O(this, Pe, n && Array.isArray(n.groups) ? n : Fo(n)), this.render();
  }
  get overlay() {
    return b(this, Pe);
  }
  set frame(n) {
    this.overlay = n;
  }
  set target(n) {
    O(this, pr, n == null ? null : String(n)), this.render();
  }
  get target() {
    var n;
    return b(this, pr) ?? this.getAttribute("target") ?? ((n = ar(b(this, Pe))) == null ? void 0 : n.target) ?? null;
  }
  set options(n) {
    O(this, Ne, { ...n || {} }), this.render();
  }
  get options() {
    return { ...b(this, Ne), layers: { ...b(this, Ne).layers || {} }, roles: { ...b(this, Ne).roles || {} } };
  }
  setOptions(n = {}) {
    const r = { ...b(this, Ne), ...n };
    n.layers && (r.layers = { ...b(this, Ne).layers || {}, ...n.layers }), n.roles && (r.roles = { ...b(this, Ne).roles || {}, ...n.roles }), O(this, Ne, r), this.render();
  }
  set view(n) {
    O(this, Mn, n || null), this.render();
  }
  get view() {
    return P(this, ae, Dr).call(this);
  }
  describe() {
    return ud(b(this, Pe), this.target, P(this, ae, Pr).call(this));
  }
  /** Render the legend into an external <xi-overlay-legend> instead of over the
   *  image, so it can never cover prims or labels. null = back inside. */
  attachLegend(n) {
    O(this, rn, n || null), this.render();
  }
  get externalLegend() {
    return b(this, rn);
  }
  hitTest(n, r) {
    if (!b(this, Pe)) return null;
    const i = this.getBoundingClientRect(), s = P(this, ae, Dr).call(this), a = _d(s, n - i.left, r - i.top);
    return yd(b(this, Pe), this.target, a.x, a.y, P(this, ae, Pr).call(this), s);
  }
  render() {
    if (b(this, $t)) return;
    const n = () => {
      O(this, $t, 0), P(this, ae, Fr).call(this), P(this, ae, Hi).call(this);
    };
    typeof requestAnimationFrame == "function" && this.isConnected ? O(this, $t, requestAnimationFrame(n)) : n();
  }
  /** Synchronous paint (tests / screenshots). Returns { drawn, skipped }. */
  paintNow() {
    return b(this, $t) && (cancelAnimationFrame == null || cancelAnimationFrame(b(this, $t)), O(this, $t, 0)), P(this, ae, Fr).call(this), P(this, ae, Hi).call(this);
  }
}
Pe = new WeakMap(), Ne = new WeakMap(), Mn = new WeakMap(), pr = new WeakMap(), zt = new WeakMap(), $t = new WeakMap(), mr = new WeakMap(), rn = new WeakMap(), ae = new WeakSet(), qo = function() {
  const n = { ...di };
  if (typeof getComputedStyle != "function" || !this.isConnected) return n;
  const r = getComputedStyle(this);
  for (const [i, s] of Object.entries(Cd)) {
    const a = r.getPropertyValue(s).trim();
    a && (n[i] = a);
  }
  return n;
}, Pr = function() {
  return yr({ ...b(this, Ne), palette: { ...P(this, ae, qo).call(this), ...b(this, Ne).palette || {} } });
}, Dr = function() {
  const n = this.clientWidth || 0, r = this.clientHeight || 0;
  if (b(this, Mn)) return { width: n, height: r, ...b(this, Mn) };
  const i = ar(b(this, Pe), this.target);
  return { scale: i && i.w > 0 && n > 0 ? n / i.w : 1, offsetX: 0, offsetY: 0, width: n, height: r };
}, Hi = function() {
  var f;
  const n = this.canvas, r = this.clientWidth, i = this.clientHeight, s = typeof devicePixelRatio == "number" && devicePixelRatio > 0 ? devicePixelRatio : 1, a = Math.max(1, Math.round(r * s)), o = Math.max(1, Math.round(i * s));
  n.width !== a && (n.width = a), n.height !== o && (n.height = o);
  const l = (f = n.getContext) == null ? void 0 : f.call(n, "2d");
  if (!l) return { drawn: 0, skipped: 0 };
  if (l.setTransform(1, 0, 0, 1, 0, 0), l.clearRect(0, 0, n.width, n.height), !b(this, Pe)) return { drawn: 0, skipped: 0 };
  l.setTransform(s, 0, 0, s, 0, 0);
  const c = P(this, ae, Pr).call(this), u = P(this, ae, Dr).call(this);
  if (!b(this, rn) && !this.legendEl.hidden && this.legendEl.getBoundingClientRect) {
    const y = this.getBoundingClientRect(), p = this.legendEl.getBoundingClientRect(), v = [...this.legendEl.children].map((m) => m.getBoundingClientRect());
    p.width > 0 && (u.reserve = v.map((m) => ({ x: m.left - y.left, y: m.top - y.top, w: m.width, h: m.height })));
  }
  const d = dd(b(this, Pe), this.target, c, u);
  return md(l, d.ops, c.palette), this.dataset.drawn = String(d.drawn), this.dataset.skipped = String(d.skipped), { drawn: d.drawn, skipped: d.skipped };
}, Fr = function() {
  const n = b(this, rn);
  n && (this.legendEl.hidden = !0, this.legendEl.replaceChildren());
  const r = n ? n.container : this.legendEl;
  if (r.hidden = !n && !this.hasAttribute("legend") || !b(this, Pe), n && (n.hidden = r.hidden), r.hidden) {
    r.replaceChildren();
    return;
  }
  const i = n || this, s = this.describe(), a = b(this, Ne), o = (d, f, y, p, v) => {
    const m = document.createElement("button");
    if (m.type = "button", m.className = d, m.setAttribute("aria-pressed", String(!!y)), v) {
      const w = document.createElement("i");
      w.style.background = v, m.append(w);
    }
    return m.append(f), m.addEventListener("click", (w) => {
      w.stopPropagation(), p(), P(this, ae, Uo).call(this);
    }), m;
  }, l = b(this, mr) ?? (i.clientWidth === 0 || i.clientWidth >= 520), c = document.createElement("button");
  if (c.type = "button", c.className = "sum", c.setAttribute("aria-expanded", String(l)), c.title = l ? "Hide overlay options" : "Show overlay options", c.append(`${s.objects.length} obj`), s.status.ng) {
    const d = document.createElement("b");
    d.className = "ng", d.textContent = ` · ${s.status.ng} NG`, c.append(d);
  }
  a.ngOnly && !l && c.append(" · NG only"), c.append(l ? " ◂" : " ▸"), c.addEventListener("click", (d) => {
    d.stopPropagation(), O(this, mr, !l), P(this, ae, Fr).call(this);
  });
  const u = [c];
  if (l) {
    for (const f of s.layers)
      u.push(o("vis", `${f.label} ${f.count}`, f.visible, () => this.setOptions({ layers: { [f.id]: !f.visible } })));
    if (s.roles.length > 1)
      for (const f of s.roles)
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
}, Uo = function() {
  this.dispatchEvent(new CustomEvent("overlay-options", { detail: { options: this.options }, bubbles: !0, composed: !0 }));
}, Vo = function(n) {
  var i;
  if (!this.hasAttribute("interactive")) return;
  const r = this.hitTest(n.clientX, n.clientY);
  this.setOptions({ highlight: r !== null && r === b(this, Ne).highlight ? null : r }), this.dispatchEvent(new CustomEvent("overlay-pick", {
    detail: { id: r, seq: (i = b(this, Pe)) == null ? void 0 : i.seq, x: n.clientX, y: n.clientY },
    bubbles: !0,
    composed: !0
  }));
}, Q(Ho, "observedAttributes", ["target", "legend"]);
var Wt;
class Nd extends HTMLElement {
  constructor() {
    super();
    R(this, Wt, null);
    const n = this.attachShadow({ mode: "open" }), r = document.createElement("style");
    r.textContent = ":host{display:block}:host([hidden]){display:none}" + Wo, this.container = document.createElement("div"), this.container.className = "legend", this.container.setAttribute("role", "toolbar"), this.container.setAttribute("aria-label", "Overlay"), n.append(r, this.container);
  }
  set layer(n) {
    var r, i;
    b(this, Wt) !== n && ((r = b(this, Wt)) == null || r.attachLegend(null), O(this, Wt, n || null), (i = b(this, Wt)) == null || i.attachLegend(this));
  }
  get layer() {
    return b(this, Wt);
  }
}
Wt = new WeakMap();
typeof customElements < "u" && !customElements.get("xi-overlay-legend") && customElements.define("xi-overlay-legend", Nd);
typeof customElements < "u" && !customElements.get("xi-overlay-layer") && customElements.define("xi-overlay-layer", Ho);
var Ad = /* @__PURE__ */ ne('<span class="ico svelte-1v6o256" aria-hidden="true"> </span>'), $d = /* @__PURE__ */ ne("<button><!> <!></button>");
const Md = {
  hash: "svelte-1v6o256",
  code: ".xi-button.svelte-1v6o256 {display:inline-flex;align-items:center;gap:0.4em;font:var(--xi-font, 13px system-ui, sans-serif);padding:0.35em 0.9em;border:1px solid transparent;border-radius:var(--xi-radius, 3px);background:var(--xi-btn-bg, #3b82f6);color:var(--xi-btn-fg, #fff);cursor:pointer;}.xi-button.svelte-1v6o256:hover {background:var(--xi-btn-hover-bg, #2f6fe0);}.xi-button.svelte-1v6o256:focus-visible {outline:1px solid var(--xi-accent, #3b82f6);outline-offset:2px;}.xi-button.secondary.svelte-1v6o256 {background:var(--xi-btn-secondary-bg, #444);color:var(--xi-btn-secondary-fg, #fff);}.xi-button.secondary.svelte-1v6o256:hover {background:var(--xi-btn-secondary-hover-bg, #4f4f4f);}.xi-button.svelte-1v6o256:disabled {opacity:0.5;cursor:default;}.ico.svelte-1v6o256 {font-size:0.9em;line-height:1;}"
};
function Od(e, t) {
  ge(t, !0), ke(e, Md);
  let n = L(t, "secondary", 7, !1), r = L(t, "disabled", 7, !1), i = L(t, "icon", 7, "");
  const s = { add: "＋", play: "▶", "debug-stop": "■", stop: "■" }, a = /* @__PURE__ */ Yt(() => i() ? s[i()] ?? "" : "");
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
      return i();
    },
    set icon(y = "") {
      i(y), I();
    }
  }, l = $d();
  let c;
  var u = W(l);
  {
    var d = (y) => {
      var p = Ad(), v = W(p, !0);
      j(p), Z(() => fe(v, D(a))), ee(y, p);
    };
    _t(u, (y) => {
      D(a) && y(d);
    });
  }
  var f = J(u, 2);
  return So(f, t, "default", {}), j(l), Z(() => {
    c = vs(l, 1, "xi-button svelte-1v6o256", null, c, { secondary: n() }), l.disabled = r();
  }), ee(e, l), xe(o);
}
customElements.define("xi-button", Ee(
  Od,
  {
    secondary: { reflect: !0, type: "Boolean" },
    disabled: { reflect: !0, type: "Boolean" },
    icon: {}
  },
  ["default"],
  [],
  { mode: "open" }
));
var Id = /* @__PURE__ */ ne("<span><!></span>");
const Ld = {
  hash: "svelte-e9efnj",
  code: ".xi-badge.svelte-e9efnj {display:inline-flex;align-items:center;font:var(--xi-font, 11px system-ui, sans-serif);font-size:0.85em;line-height:1;padding:0.2em 0.55em;border-radius:var(--xi-radius, 3px);background:var(--xi-badge-bg, #4d4d4d);color:var(--xi-badge-fg, #fff);white-space:nowrap;}.xi-badge.counter.svelte-e9efnj {border-radius:999px;padding:0.2em 0.6em;}"
};
function Rd(e, t) {
  ge(t, !0), ke(e, Ld);
  let n = L(t, "variant", 7, "");
  var r = {
    get variant() {
      return n();
    },
    set variant(o = "") {
      n(o), I();
    }
  }, i = Id();
  let s;
  var a = W(i);
  return So(a, t, "default", {}), j(i), Z(() => s = vs(i, 1, "xi-badge svelte-e9efnj", null, s, { counter: n() === "counter" })), ee(e, i), xe(r);
}
customElements.define("xi-badge", Ee(Rd, { variant: { reflect: !0 } }, ["default"], [], { mode: "open" }));
var Pd = /* @__PURE__ */ ne('<div class="xi-trace svelte-1m1z2sd"><span class="lbl"> </span> <canvas class="svelte-1m1z2sd"></canvas> <span class="val svelte-1m1z2sd"> </span></div>');
const Dd = {
  hash: "svelte-1m1z2sd",
  code: ".xi-trace.svelte-1m1z2sd {display:inline-flex;align-items:center;gap:0.5rem;font:13px system-ui, sans-serif;color:var(--xi-fg, inherit);}canvas.svelte-1m1z2sd {width:120px;height:28px;display:block;}.val.svelte-1m1z2sd {min-width:3em;text-align:right;font-variant-numeric:tabular-nums;}"
};
function Fd(e, t) {
  ge(t, !0), ke(e, Dd);
  let n = L(t, "key", 7, ""), r = L(t, "label", 7, ""), i = L(t, "max", 7, 60);
  const s = t.$$host;
  let a, o = /* @__PURE__ */ it(null), l = /* @__PURE__ */ it(Mt([]));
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
    }), g.strokeStyle = getComputedStyle(s).getPropertyValue("--xi-accent") || "#3b82f6", g.lineWidth = 1.5, g.stroke();
  }
  function u(g) {
    const x = g && g[n()];
    x && (qe(o, x.value, !0), typeof x.value == "number" && Number.isFinite(x.value) && (qe(l, [...D(l), x.value].slice(-i()), !0), c()), s.dispatchEvent(new CustomEvent("sample", { detail: { value: x.value }, bubbles: !0, composed: !0 })));
  }
  ci(() => {
    s.update = u, Object.defineProperty(s, "latest", { get: () => D(o), configurable: !0 }), Object.defineProperty(s, "history", { get: () => D(l).slice(), configurable: !0 }), c();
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
      return i();
    },
    set max(g = 60) {
      i(g), I();
    }
  }, y = Pd(), p = W(y), v = W(p, !0);
  j(p);
  var m = J(p, 2);
  xs(m, (g) => a = g, () => a);
  var w = J(m, 2), h = W(w, !0);
  return j(w), j(y), Z(
    (g) => {
      fe(v, r() || n()), fe(h, g);
    },
    [() => d(D(o))]
  ), ee(e, y), xe(f);
}
customElements.define("xi-trace", Ee(Fd, { key: {}, label: {}, max: { type: "Number" } }, [], [], { mode: "open" }));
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
const Bd = 8;
function jd(e) {
  if (!(e instanceof Uint8Array) || e.length < 8) throw new Error("blob too short");
  if (e[0] !== 88 || e[1] !== 66 || e[2] !== 68 || e[3] !== 49) throw new Error("bad blob magic");
  const t = (e[4] | e[5] << 8 | e[6] << 16 | e[7] << 24) >>> 0;
  if (8 + t > e.length) throw new Error("blob desc_len overrun");
  const n = 8 + t + 63 & -64;
  if (n > e.length) throw new Error("blob payload_off out of range");
  const r = e.subarray(8, 8 + t), i = new Te(r, 0).read();
  if (!i || typeof i != "object") throw new Error("blob descriptor is not a map");
  return { t: i.t, desc: i, descBytes: r, payload: e.subarray(n) };
}
function zd(e) {
  const t = e && e.frame || {}, n = {}, r = [], i = [];
  for (const s in t) {
    const a = t[s];
    if (!Array.isArray(a) || a.length !== 2) continue;
    const o = a[0], l = a[1];
    if (o !== Bd) {
      n[s] = l;
      continue;
    }
    if (l instanceof Uint8Array) {
      let c;
      try {
        c = jd(l);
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
    } else if (l && typeof l == "object" && l.preview && typeof l.preview == "object") {
      const c = l.preview, u = { key: s, w: c.w, h: c.h, c: c.c };
      c.data instanceof Uint8Array && (u.preview = { w: c.w, h: c.h, c: c.c, enc: c.enc, q: c.q, data: c.data }), r.push(u), i.push({ key: s });
    } else
      n[s] = l;
  }
  return { v: 3, channel: e.channel, seq: e.seq, values: n, images: r, blobs: i, frame: t };
}
function Xo(e) {
  if (!e || e.length < 5 || e[0] !== 88 || e[1] !== 69 || e[2] !== 88 || e[3] !== 49) return null;
  let t;
  try {
    t = new Te(e, 4).read();
  } catch (n) {
    return console.warn("XEX1 decode failed", n), null;
  }
  return t && t.v === 3 ? zd(t) : t;
}
const Ks = ["ran", "ok", "ng", "error"], Wd = "<async>", Hd = "<root>", Js = (e, t) => `${e}:${t | 0}`;
function qd(e) {
  const t = e.files || [], n = (e.scopes || []).map(([v, m], w) => ({ i: w, name: v, parent: m < 0 ? null : m })), r = (v) => {
    const m = [];
    for (let w = v; w != null && w >= 0; w = n[w].parent) m.unshift(n[w]);
    return m;
  };
  for (const v of n)
    v.chain = r(v.i), v.tpl = v.chain.map((m) => m.name).join("/");
  const i = (e.sites || []).map(([v, m, w, h], g) => ({
    i: g,
    f: t[v],
    l: m,
    name: w,
    scope: h < 0 ? null : h,
    key: Js(t[v], m),
    dup: 1
  })), s = /* @__PURE__ */ new Map();
  for (const v of i) {
    const m = `${v.scope}|${v.name}`;
    s.has(m) || s.set(m, []), s.get(m).push(v);
  }
  for (const v of s.values())
    v.sort((m, w) => m.f < w.f ? -1 : m.f > w.f ? 1 : m.l - w.l), v.forEach((m, w) => {
      m.dup = w + 1;
    });
  const a = (v) => v.dup > 1 ? `${v.name}#${v.dup}` : v.name;
  for (const v of i) {
    const m = v.scope == null ? [] : n[v.scope].chain;
    v.tpl = [...m.map((w) => w.name), a(v)].join("/");
  }
  const o = (v, m) => v == null ? "" : n[v].chain.map((w, h) => w.name === Wd ? w.name : `${w.name}[${m[h]}]`).join("/") + "/", l = (e.steps || []).map(([v, m, w, h, g, x], _) => {
    const k = i[v], C = o(k.scope, m);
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
      dt: g,
      s: Ks[x] ?? "ran",
      path: C + a(k) + (w > 1 ? `~${w}` : ""),
      prefix: C
    };
  }), c = (e.csites || []).map(([v, m, w, h, g], x) => ({ i: x, f: t[v], l: m, name: w, code: h, unit: g, key: Js(t[v], m) })), u = (e.checks || []).map(([v, m, w, h, g, x], _) => {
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
      lim: g ?? void 0,
      ok: !!x,
      path: `${C ? C.path : Hd}:${k.name}`
    };
  }), d = (e.vals || []).map(([v, m, w]) => {
    var h;
    return { step: v, path: (h = l[v]) == null ? void 0 : h.path, k: m, v: w };
  }), f = (e.shows || []).map(([v, m, w, h, g]) => {
    var x;
    return { step: v, path: (x = l[v]) == null ? void 0 : x.path, k: m, t: w, w: h, h: g };
  }), y = (e.iters || []).map(([v, m, w, h]) => ({
    scope: v,
    tpl: n[v].tpl,
    chain: m,
    label: w ?? null,
    s: Ks[h] ?? "ran",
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
    sites: i,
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
const Go = "xi.steps";
function Ud(e) {
  if (typeof e == "string")
    try {
      const t = JSON.parse(e);
      return t && t.schema === "xi.trace/1" ? Vd(t) : !t || t.v !== 1 || !Array.isArray(t.steps) ? void 0 : t;
    } catch {
      return;
    }
}
function Vd(e) {
  const t = qd(e), n = [...t.steps].sort((i, s) => i.t0 - s.t0 || i.i - s.i).map((i) => {
    const s = { p: i.path, f: i.f, l: i.l, s: i.s === "ng" || i.s === "error" ? "ng" : "ok" };
    return i.s === "error" && (s.x = 1), s;
  }), r = { v: 1, run: t.run, steps: n };
  return t.crashed && (r.x = 1), t.trunc && (r.trunc = 1), r;
}
function Xd(e) {
  return Ud(e && e.trace);
}
const Gd = [88, 69, 88, 49];
function Yd(e, t = Go) {
  let n;
  if (e instanceof Uint8Array) n = e;
  else if (e instanceof ArrayBuffer) n = new Uint8Array(e);
  else if (e && ArrayBuffer.isView(e)) n = new Uint8Array(e.buffer, e.byteOffset, e.byteLength);
  else return;
  if (n.length < 8) return;
  for (let i = 0; i < 4; i++) if (n[i] !== Gd[i]) return;
  if (!Kd(n.subarray(0, 512), t)) return;
  let r;
  try {
    r = Xo(n);
  } catch {
    return;
  }
  if (!(!r || r.channel !== t))
    return Xd(r.values);
}
function Kd(e, t) {
  const n = t.length;
  e: for (let r = 0; r + n <= e.length; r++) {
    for (let i = 0; i < n; i++) if (e[r + i] !== t.charCodeAt(i)) continue e;
    return !0;
  }
  return !1;
}
const Yo = (e) => String(e || "").replace(/\\/g, "/").toLowerCase(), Ko = (e) => {
  const t = String(e || "").replace(/\\/g, "/");
  return t.slice(t.lastIndexOf("/") + 1);
}, Jd = (e, t) => `${Yo(e)}:${t | 0}`;
function qi(e) {
  return e && e.x === 1 ? e.steps.find((t) => t.x === 1) : void 0;
}
class Zd {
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
  _site(t, n, r, i = !1) {
    const s = String(t ?? ""), a = r | 0, o = Jd(n, a);
    let l = this.paths.get(s);
    if (!l) {
      if (!i && !this.learn) return;
      l = { path: s, file: String(n || ""), line: a, fileIdx: this._fileIdx(n), seeded: i, sites: /* @__PURE__ */ new Set([o]) }, this.paths.set(s, l), this.version++;
      return;
    }
    if (!i && l.seeded || l.sites.has(o)) return;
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
    for (const i of t.steps) this._site(i.p, i.f, i.l);
    return this.shown = t, r ? "crash" : "run";
  }
  /** Hide the "last crash" banner until the next crash. */
  dismissCrash() {
    this.crashDismissed = !0;
  }
  /** The step an exception escaped from in the latest crashed run (or undefined). */
  crashStep() {
    return qi(this.crash);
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
    if (r) for (const i of r.steps) {
      const s = String(i.p ?? "");
      i.s === "ng" ? t.set(s, "ng") : t.has(s) || t.set(s, "ok"), r.x === 1 && i.x === 1 && n.add(s);
    }
    return [...this.paths.values()].sort((i, s) => i.fileIdx - s.fileIdx || i.line - s.line).map((i) => ({
      key: i.path,
      path: i.path,
      name: i.path,
      file: i.file,
      base: Ko(i.file),
      line: i.line,
      sites: i.sites.size,
      status: t.get(i.path) || "none",
      threw: n.has(i.path)
    }));
  }
}
const Qd = "zh-TW";
function zn(e) {
  return /^zh\b/i.test(String(e || "").trim()) ? "zh-TW" : "en";
}
const ef = {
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
}, tf = {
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
}, Zs = { "zh-TW": ef, en: tf }, nf = (e) => e === "zh-TW" || e === "en" ? e : zn(e), rf = (e) => e && typeof e == "object" && typeof e.key == "string";
function Fe(e, t, n) {
  const r = nf(e), i = Zs[r][t] ?? Zs[Qd][t];
  return i == null ? t : n ? i.replace(/\{(\w+)\}/g, (s, a) => {
    if (!(a in n)) return s;
    const o = n[a];
    return rf(o) ? Fe(r, o.key, o.args) : String(o ?? "");
  }) : i;
}
const Qs = /* @__PURE__ */ new WeakMap(), Ui = (e) => {
  const t = e && e.ws;
  if (!t) return "";
  let n = Qs.get(t);
  return n || (n = "web-" + Math.random().toString(36).slice(2), Qs.set(t, n)), n;
};
let sf = 0;
const af = () => Math.random().toString(36).slice(2, 10), of = `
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
`, lf = { ok: "✓", ng: "✕", none: "–" };
class cf extends HTMLElement {
  static get observedAttributes() {
    return ["lang"];
  }
  attributeChangedCallback(t, n, r) {
    t === "lang" && n !== r && (this._builtVersion = -1, this._schedule());
  }
  /** The UI language: the `lang` attribute, else navigator.language (zh-* → zh-TW, else en). */
  get locale() {
    return zn(this.getAttribute("lang") || globalThis.navigator && globalThis.navigator.language || "en");
  }
  _t(t, n) {
    return Fe(this.locale, t, n);
  }
  constructor() {
    super(), this._model = new Zd(), this._offs = [], this._client = null, this._owner = "xi-step-map#" + ++sf + "-" + af(), this._subscribedOn = null, this._conn = "none", this._stale = !1, this._note = null, this._builtVersion = -1, this._btns = /* @__PURE__ */ new Map(), this._raf = 0;
    const t = this.attachShadow({ mode: "open" });
    t.innerHTML = `<style>${of}</style><div class="wrap">
      <div class="bar"><span class="run"></span><span class="pill"></span><span class="note"></span></div>
      <div class="crash"></div><div class="body"></div></div>`, this._wrap = t.querySelector(".wrap"), this._runEl = t.querySelector(".run"), this._pill = t.querySelector(".pill"), this._noteEl = t.querySelector(".note"), this._crashEl = t.querySelector(".crash"), this._body = t.querySelector(".body"), this._body.addEventListener("click", (n) => {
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
    return this.getAttribute("channel") || Go;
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
          session: Ui(t)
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
      session: Ui(t)
    })).catch(() => {
    }));
  }
  // ---- data ----------------------------------------------------------------
  /** A raw binary frame; returns true when it was an xi.steps trace. */
  feedFrame(t) {
    const n = Yd(t, this.channel);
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
      f.className = `node ${d.status}` + (d.threw ? " threw" : ""), f.querySelector(".ic").textContent = lf[d.status];
      const y = this._t(`hmi.${d.status}`) + (d.threw ? this._t("hmi.threw") : "");
      f.title = `${d.path} — ${y}
${d.file}:${d.line}`, f.setAttribute("aria-label", `${d.path}: ${y}`);
    }
    const i = n ? n.steps.filter((d) => d.s === "ng" && d.x !== 1).length : 0, s = qi(n), a = (d, f) => this._t(d, f);
    this._runEl.textContent = n ? a("hmi.run", { run: n.run, n: n.steps.length }) + (n.x === 1 ? s ? a("hmi.threwIn", { step: s.p }) : a("hmi.threwBefore") : i ? a("hmi.ngCount", { n: i }) : a("hmi.allOk")) : a("hmi.noRun");
    const o = this._stale ? this._conn === "open" ? ["stale", "staleWaiting"] : ["down", "downStale"] : this._conn === "closed" ? ["down", "down"] : this._conn === "open" ? n ? ["live", "live"] : ["waiting", "waiting"] : n ? ["live", "fed"] : ["waiting", this._client ? "connecting" : "noSource"];
    this._pill.className = `pill ${o[0]}`, this._pill.textContent = a(`hmi.pill.${o[1]}`), this._wrap.classList.toggle("stale", this._stale);
    const l = this._note ? a(this._note.key, this._note.args) : "";
    this._noteEl.textContent = l + (n && n.trunc ? (l ? " · " : "") + a("hmi.trunc") : "");
    const c = t.bannerCrash(), u = qi(c);
    this._crashEl.classList.toggle("on", !!c), this._crashEl.textContent = c ? a("hmi.crash", { run: c.run, where: u ? a("hmi.crashIn", { step: u.p, file: Ko(u.f), line: u.l }) : a("hmi.threwBefore") }) : "";
  }
  _build(t) {
    this._builtVersion = this._model.version, this._btns.clear();
    const n = this.ownerDocument || document;
    if (this._body.replaceChildren(), !t.length) {
      const s = n.createElement("div");
      s.className = "empty", s.innerHTML = this._t("hmi.empty", { channel: ea(this.channel), sink: ea(this.sink) }), this._body.appendChild(s);
      return;
    }
    const r = n.createElement("section"), i = n.createElement("div");
    i.className = "grid";
    for (const s of t) {
      const a = n.createElement("button");
      a.type = "button", a.dataset.key = s.key, a.innerHTML = '<span class="ic"></span><span class="nm"></span><span class="loc"></span>', a.querySelector(".nm").textContent = s.name, a.querySelector(".loc").textContent = `${s.base}:${s.line}`, i.appendChild(a), this._btns.set(s.key, a);
    }
    r.appendChild(i), this._body.appendChild(r);
  }
}
const ea = (e) => String(e).replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
customElements.get("xi-step-map") || customElements.define("xi-step-map", cf);
const uf = 4003, df = /\d+\.\d+\.\d+/, Jo = /single-client-busy|connection-limit/i;
function ta(e, t) {
  const n = e && typeof e.code == "number" ? e.code : null, r = e && e.reason || "";
  return t && t.busy ? { busy: !0, code: n, reason: t.reason || "connection-limit" } : n === uf || Jo.test(r) ? { busy: !0, code: n, reason: r || "connection-limit" } : { busy: !1, code: n, reason: r };
}
class Oh {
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
    const r = Math.max(1, Number(n.attempts) || 1), i = Math.max(0, Number(n.delayMs) || 0), s = n.busy !== !1;
    return (async () => {
      let a;
      for (let o = 1; o <= r; o++)
        try {
          return await this._connectOnce(t);
        } catch (l) {
          if (a = l, !(l && l.beforeOpen && (s || !l.busy)) || o >= r) throw l;
          i > 0 && await new Promise((u) => setTimeout(u, i));
        }
      throw a;
    })();
  }
  // One connection attempt — the original single-shot connect. `connect()` wraps
  // this with the optional retry loop; everything else calls it directly.
  _connectOnce(t = {}) {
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
          busy: u && u.statusCode === 503 && Jo.test(d || "")
        };
        try {
          typeof i.terminate == "function" ? i.terminate() : i.close();
        } catch {
        }
      }), i.onmessage = (c) => this._onMessage(c);
      let o = !1;
      const l = (c) => {
        if (o) return;
        o = !0;
        const u = ta(c, a);
        this._emit("close", u);
        const d = new Error(u.busy ? "single-client-busy: the backend has no free connection slot" : "connection failed before open");
        d.busy = u.busy, d.reason = u.reason, d.code = u.code, d.beforeOpen = !0, r(d);
      };
      i.onerror = () => {
        for (const { reject: c } of this._pending.values()) c(new Error("socket error"));
        this._pending.clear(), s || l(null);
      }, i.onclose = (c) => {
        for (const { reject: u } of this._pending.values()) u(new Error("socket closed"));
        if (this._pending.clear(), !s) {
          l(c);
          return;
        }
        this._emit("close", ta(c, a));
      }, i.onopen = async () => {
        s = !0, this._emit("open", { url: this.url });
        try {
          if (t.checkVersion) {
            const c = await this.cmd("version"), u = c && c.version, d = t.checkVersion === !0 ? df : t.checkVersion;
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
      const i = this._pending.get(r.id);
      i && (this._pending.delete(r.id), r.ok ? i.resolve({ ...r, data: this._parseData(r.data) }) : i.reject(new Error(r.error || "command failed")));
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
    return new Promise((i, s) => {
      this._pending.set(r, { resolve: i, reject: s });
      const a = { type: "cmd", id: r, name: t };
      n !== void 0 && (a.args = n);
      try {
        this.ws.send(JSON.stringify(a));
      } catch (o) {
        this._pending.delete(r), s(o);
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
    const i = { name: t, def: n };
    return r !== void 0 && (i.folder = r), this.cmd("prepare_instance", i);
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
    for (const { reject: i } of n) i(new Error(t));
  }
}
class Ih {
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
function ff(e) {
  return e && typeof e == "object" && !Array.isArray(e) ? { ...e, type: "status" } : { type: "status", value: e };
}
function hf(e) {
  return !!(e && e.type === "exchange" && e.cmd);
}
const na = "__xi_vscode_state__";
function pf(e = {}) {
  const { client: t, instance: n, onSend: r } = e, i = e.win || globalThis;
  if (!t || typeof t.exchange != "function")
    throw new Error("createVsCodeApi: opts.client needs an exchange(instance, cmd) method");
  if (!n) throw new Error("createVsCodeApi: opts.instance (the panel's instance id) is required");
  return {
    // The panel's ONLY outbound channel. Non-exchange messages are ignored (the
    // real host bridge only forwards exchange; other verbs are host details).
    postMessage(s) {
      if (hf(s)) {
        if (r)
          try {
            r(s.cmd);
          } catch {
          }
        Promise.resolve().then(() => t.exchange(n, s.cmd)).then((a) => i.postMessage(ff(a), "*")).catch((a) => i.postMessage({ type: "status", error: String(a && a.message || a) }, "*"));
      }
    },
    getState() {
      try {
        const s = i.sessionStorage && i.sessionStorage.getItem(na);
        return s ? JSON.parse(s) : null;
      } catch {
        return null;
      }
    },
    setState(s) {
      try {
        i.sessionStorage && i.sessionStorage.setItem(na, JSON.stringify(s));
      } catch {
      }
      return s;
    }
  };
}
function Lh(e = {}) {
  const t = e.win || globalThis, n = pf(e), r = t.acquireVsCodeApi;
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
function rr([e, t, n, r, i, s], [a, o]) {
  return [e * a + t * o + n, r * a + i * o + s];
}
function Zo(e) {
  if (!Array.isArray(e) || e.length !== 6 || !e.every(Number.isFinite)) return null;
  const [t, n, r, i, s, a] = e, o = t * s - n * i;
  if (!o || !Number.isFinite(o)) return null;
  const l = [s / o, -n / o, (n * a - s * r) / o, -i / o, t / o, (i * r - t * a) / o];
  return l.every(Number.isFinite) ? l : null;
}
function mf({ follow: e, target: t = "frame" }, n, r) {
  var a, o;
  if (!e || n.$fault) return null;
  const i = "pose/" + e + "/";
  let s;
  if (Object.keys(n).some((l) => l.startsWith(i))) {
    if (n[i + "ok"] !== !0 || n[i + "target"] !== t || typeof n[i + "ref"] != "string" || !n[i + "ref"] || !Number.isFinite(n[i + "score"])) return null;
    s = n[i + "to_cur"];
  } else {
    const l = (a = n["plet/xi.overlay/meta"]) == null ? void 0 : a.settings;
    if ((l == null ? void 0 : l.follow) !== e || l.target !== t) return null;
    const c = n["plet/xi.overlay/draw"];
    if (!Array.isArray(c)) return null;
    s = (o = c.find((u) => {
      var d;
      return (u == null ? void 0 : u.target) === r && ((d = u.space) == null ? void 0 : d.id) === "template" && u.space.parent === r;
    })) == null ? void 0 : o.space.to_parent;
  }
  return Zo(s) ? s : null;
}
const _s = {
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
    for (let i = 0, s = n.length - 2; i < n.length; s = i, i += 2)
      r += n[s] * n[i + 1] - n[i] * n[s + 1];
    return Number.isFinite(r) && r !== 0;
  }
  return (t = _s[e.shape]) != null && t.every((n) => Number.isFinite(e[n])) ? e.shape === "line" ? e.x0 !== e.x1 || e.y0 !== e.y1 : e.shape === "circle" ? e.r > 0 : e.shape === "point" || e.w > 0 && e.h > 0 : !1;
}
const Vi = ([e, t], n) => [e * Math.cos(n) - t * Math.sin(n), e * Math.sin(n) + t * Math.cos(n)], or = ([e, t], [n, r]) => [e + n, t + r], Br = ([e, t], [n, r]) => [e - n, t - r], el = ([e, t], [n, r]) => [(e + n) / 2, (t + r) / 2], Xi = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
function tl(e) {
  switch (e.shape) {
    case "point":
      return [[e.x, e.y]];
    case "line":
      return [[e.x0, e.y0], [e.x1, e.y1]];
    case "poly":
      return Array.from({ length: e.pts.length / 2 }, (t, n) => e.pts.slice(2 * n, 2 * n + 2));
    case "circle":
      return Array.from({ length: 128 }, (t, n) => or([e.cx, e.cy], Vi([e.r, 0], Math.PI * n / 64)));
    default: {
      const t = e.shape === "rect" ? [e.x + e.w / 2, e.y + e.h / 2] : [e.cx, e.cy];
      return Xi.map(([n, r]) => or(t, Vi([n * e.w / 2, r * e.h / 2], e.a ?? 0)));
    }
  }
}
function ia(e, t, n) {
  const r = tl(e).map((o) => rr(t, o)), i = e.shape === "circle" || e.shape === "rrect" ? rr(t, [e.cx, e.cy]) : r.reduce(or, [0, 0]).map((o) => o / r.length), s = { move: i };
  e.shape === "circle" ? s.radius = r[0] : e.shape !== "point" && r.forEach((o, l) => s[l] = o);
  let a;
  if (e.shape === "rrect") {
    const o = el(r[0], r[1]), l = Br(o, i);
    s.rotate = or(o, l.map((c) => c * 26 / (n * Math.hypot(...l)))), a = [...o, ...s.rotate];
  }
  return { points: r, handles: s, stem: a };
}
function sa(e, t, n, r, i) {
  if (n[0] === r[0] && n[1] === r[1]) return e;
  const s = Zo(i), a = Br(rr(s, r), rr(s, n)), o = { ...e };
  if (t === "move")
    if (e.shape === "poly") o.pts = e.pts.map((l, c) => l + a[c % 2]);
    else for (const l of _s[e.shape])
      l.includes("x") && (o[l] += a[0]), l.includes("y") && (o[l] += a[1]);
  else if (t === "rotate") {
    const l = (c) => {
      const [u, d] = Br(rr(s, c), [e.cx, e.cy]);
      return Math.atan2(d, u);
    };
    o.a += l(r) - l(n);
  } else if (t === "radius")
    o.r = Math.hypot(e.r + a[0], a[1]);
  else {
    const l = Number(t), c = tl(e), u = or(c[l], a);
    if (e.shape === "poly")
      o.pts = [...e.pts], o.pts.splice(2 * l, 2, ...u);
    else if (e.shape === "line")
      [o["x" + l], o["y" + l]] = u;
    else {
      const d = c[(l + 2) % 4], [f, y] = Vi(Br(u, d), -(e.a ?? 0));
      o.w = f * Xi[l][0], o.h = y * Xi[l][1];
      const [p, v] = el(u, d);
      e.shape === "rect" ? (o.x = p - o.w / 2, o.y = v - o.h / 2) : (o.cx = p, o.cy = v);
    }
  }
  return Qo(o) ? o : e;
}
function bf(e, { doc: t, client: n, instance: r, state: i, pushDef: s }) {
  var Wn;
  const a = e.bind.split("."), o = () => a.reduce((B, V) => B[V], i), l = t.createElement("section");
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
  let h = o(), g, x, _, k = ra;
  const C = e.follow ?? h.follow, E = e.target ?? h.target ?? "frame";
  u("strong").textContent = e.label || e.bind, u("span").textContent = E + " · " + h.shape;
  const $ = "Not following: no pose", T = "No usable pose for this image: the ROI is drawn and edited in raw image coordinates.";
  p.textContent = C ? $ : "Waiting for image", C && (p.title = T), u(".space").textContent = C ? "Template pixels" : "Image pixels", p.toggleAttribute("data-warning", !!C);
  const S = () => d.getBoundingClientRect().width / g.projection.w, A = (B) => {
    const V = d.getBoundingClientRect();
    return [(B.clientX - V.left) / S() - 0.5, (B.clientY - V.top) / S() - 0.5];
  };
  function M(B) {
    if (Qo(B)) {
      h = B;
      const V = (he, Ie) => Ie === a.length ? h : { ...he, [a[Ie]]: V(he[a[Ie]], Ie + 1) }, re = a[0], X = V(i[re], 1);
      s(re, X).then(async (he) => {
        if (he || i[re] !== X) return;
        v.textContent = "Could not save geometry.";
        const Ie = await n.getInstanceDef(r).catch(() => null);
        Ie && i[re] === X && (i[re] = Ie[re], h = o(), H(h));
      }), v.textContent = "";
    } else v.textContent = "Invalid geometry. Check dimensions and vertices.";
    H(h);
  }
  const Y = h.shape === "poly";
  u(".numbers").classList.toggle("poly", Y);
  let F;
  for (const B of Y ? h.pts.keys() : _s[h.shape]) {
    const V = t.createElement("label"), re = t.createElement("input");
    V.textContent = Y ? "xy"[B % 2] + Math.floor(B / 2) : B === "a" ? "a (rad)" : B, re.type = "number", re.step = "any", re.addEventListener("change", () => {
      const X = { ...h };
      Y ? (X.pts = [...h.pts], X.pts[B] = re.valueAsNumber) : X[B] = re.valueAsNumber, M(X), re.value = String(Y ? h.pts[B] : h[B]);
    }), V.append(re), Y && B % 2 === 0 && (F = t.createElement("div"), F.className = "vertex", u(".numbers").append(F)), (Y ? F : u(".numbers")).append(V), w.set(B, re);
  }
  function N(B) {
    const V = t.createElement("button");
    V.type = "button", V.dataset.handle = B, V.title = B, V.setAttribute("aria-label", "ROI " + B), V.onpointerdown = (X) => {
      _ || X.button !== 0 || (V.setPointerCapture(X.pointerId), _ = { pointer: X.pointerId, start: A(X) });
    };
    const re = (X) => sa(h, B, _.start, A(X), k);
    return V.onpointermove = (X) => {
      (_ == null ? void 0 : _.pointer) === X.pointerId && H(re(X));
    }, V.onpointerup = V.onpointercancel = V.onlostpointercapture = (X) => {
      if ((_ == null ? void 0 : _.pointer) !== X.pointerId) return;
      const he = X.type === "pointerup" ? re(X) : h;
      _ = null, he !== h ? M(he) : H(h), x && ue(x);
    }, V.onkeydown = (X) => {
      const he = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[X.key];
      if (!he || _) return;
      X.preventDefault();
      const Ie = ia(h, k, S()).handles[B];
      M(sa(h, B, Ie, [Ie[0] + he[0], Ie[1] + he[1]], k));
    }, d.append(V), m.set(B, V), V;
  }
  function H(B) {
    for (const [Xt, gn] of w)
      (c.activeElement !== gn || _) && (gn.value = String(Number((Y ? B.pts[Xt] : B[Xt]).toFixed(6))));
    if (!g || !S()) return;
    const { points: V, handles: re, stem: X } = ia(B, k, S()), { w: he, h: Ie } = g.projection, Ns = [], As = (Xt, gn) => Ns.push({
      k: "polyline",
      id: "edit",
      role: "roi",
      layer: "edit",
      pts: Xt,
      closed: gn,
      style: { stroke: "#46e5fc", width: 2 }
    });
    V.length > 1 && As(V.flat(), B.shape !== "line"), X && As(X, !1), y.overlay = { meta: { layers: [{ id: "edit" }] }, groups: [{ target: "img", w: he, h: Ie, prims: Ns }] };
    for (const [Xt, [gn, kl]] of Object.entries(re)) {
      const $s = m.get(Xt) || N(Xt);
      $s.style.left = (gn + 0.5) * 100 / he + "%", $s.style.top = (kl + 0.5) * 100 / Ie + "%";
    }
  }
  function ue(B) {
    if (_) {
      x = B;
      return;
    }
    x = null, g = B;
    const { w: V, h: re, crop: X = { x: 0, y: 0, w: V, h: re } } = B.projection;
    d.hidden = !1, d.style.aspectRatio = V + "/" + re, f.width = B.image.width, f.height = B.image.height, Object.assign(f.style, {
      left: 100 * X.x / V + "%",
      top: 100 * X.y / re + "%",
      width: 100 * X.w / V + "%",
      height: 100 * X.h / re + "%"
    }), f.getContext("2d").drawImage(B.image, 0, 0);
    const he = mf({ follow: C, target: E }, B.values, B.key);
    k = he || ra, p.toggleAttribute("data-warning", !!C && !he), p.textContent = C ? he ? "Following " + C : $ : "Fixed", p.title = C && !he ? T : "", H(h);
  }
  const ye = new ResizeObserver(() => {
    _ || H(h);
  });
  ye.observe(d);
  const Et = (Wn = n.onLiveFrame) == null ? void 0 : Wn.call(n, r, (B) => {
    var re, X;
    const V = (X = (re = B.values["plet/xi.overlay/meta"]) == null ? void 0 : re.settings) == null ? void 0 : X.target;
    (B.key === E || B.key === "img" && (!V || V === E)) && ue(B);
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
}, ks = /* @__PURE__ */ new Map();
function vf(e, t) {
  ks.set(e, t);
}
function Rh(e) {
  ks.delete(e);
}
function gf(e, t, { label: n, min: r, max: i, step: s }, a) {
  const o = e.createElement(t);
  n && o.setAttribute("label", n);
  for (const [l, c] of [["min", r], ["max", i], ["step", s]])
    c != null && o.setAttribute(l, String(c));
  return o.addEventListener("change", (l) => a(l.detail.value, o)), o;
}
async function Gi(e, t) {
  const { client: n, instance: r, widgets: i } = t, s = e.ownerDocument || globalThis.document, a = await n.getInstanceDef(r) || {}, o = a.$schema;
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
      if (h.type === "grid") return v(h, g);
      if (h.type === "section") return m(h, g);
      for (const x of h.children || []) y(x, g);
    }
  }, p = (h, g) => {
    const x = (h.children || []).filter((E) => E.type === "tab"), _ = s.createElement("div");
    _.className = "xi-tabs";
    const k = s.createElement("div");
    k.className = "xi-tabbar";
    const C = [];
    x.forEach((E, $) => {
      const T = s.createElement("button");
      T.className = "xi-tab", T.type = "button", T.textContent = E.title || `Tab ${$ + 1}`;
      const S = s.createElement("div");
      S.className = "xi-tabpanel", S.style.display = $ === 0 ? "" : "none", $ === 0 && T.classList.add("active"), T.addEventListener("click", () => {
        C.forEach((A, M) => {
          A.panel.style.display = M === $ ? "" : "none", A.btn.classList.toggle("active", M === $);
        });
      });
      for (const A of E.children || []) y(A, S);
      k.appendChild(T), _.appendChild(S), C.push({ btn: T, panel: S });
    }), _.insertBefore(k, _.firstChild), g.appendChild(_);
  }, v = (h, g) => {
    const x = s.createElement("div");
    x.className = "xi-grid", x.style.display = "grid", x.style.gridTemplateColumns = `repeat(${h.columns || 12}, 1fr)`;
    for (const _ of h.children || []) y(_, x);
    g.appendChild(x);
  }, m = (h, g) => {
    const x = s.createElement("section");
    if (x.className = "xi-section", h.collapsed && (x.dataset.collapsed = "1"), h.title) {
      const k = s.createElement("h3");
      k.className = "xi-section-title", k.textContent = h.title, x.appendChild(k);
    }
    const _ = s.createElement("div");
    _.className = "xi-section-body";
    for (const k of h.children || []) y(k, _);
    x.appendChild(_), f(x, h), g.appendChild(x);
  }, w = (h, g) => {
    const x = h.widget, _ = i && x in i ? i[x] : ks.get(x) ?? (x === "geom" ? bf : void 0);
    if (typeof _ == "function") {
      const T = _(h, { doc: s, client: n, instance: r, state: l, pushDef: d }), S = T && T.el ? T : { el: T };
      if (!S.el) return;
      f(S.el, h), g.appendChild(S.el), S.update && c.push({ update: S.update }), S.destroy && u.push(S.destroy);
      return;
    }
    const k = typeof _ == "string";
    if (!k && (x === "title" || x === "label")) {
      const T = s.createElement(x === "title" ? "h4" : "p");
      T.className = x === "title" ? "xi-title" : "xi-label", T.textContent = h.label || "", f(T, h), g.appendChild(T);
      return;
    }
    if (!k && x === "divider") {
      const T = s.createElement("hr");
      T.className = "xi-divider", g.appendChild(T);
      return;
    }
    if (!k && x === "readout") {
      const T = s.createElement("div");
      T.className = "xi-readout";
      const S = s.createElement("div");
      S.className = "xi-readout-k", S.textContent = h.label || h.key || "";
      const A = s.createElement("div");
      A.className = "xi-readout-v", A.textContent = String(l[h.key] ?? ""), T.appendChild(S), T.appendChild(A), f(T, h), h.key && c.push({ el: A, key: h.key, readout: !0 }), g.appendChild(T);
      return;
    }
    if (!k && x === "view") {
      const T = s.createElement("div");
      T.className = "xi-view", h.channel && (T.dataset.channel = h.channel), h.label && T.setAttribute("label", h.label), f(T, h), g.appendChild(T);
      return;
    }
    if (!k && x === "button") {
      const T = s.createElement("button");
      T.className = "xi-button", T.type = "button", T.textContent = h.label || h.command || "", T.addEventListener("click", () => {
        n.exchangeInstance && n.exchangeInstance(r, { command: h.command });
      }), f(T, h), g.appendChild(T);
      return;
    }
    if (!k && x === "range") {
      const T = s.createElement("xi-range");
      h.label && T.setAttribute("label", h.label);
      for (const [A, M] of [["min", h.min], ["max", h.max], ["step", h.step]])
        M != null && T.setAttribute(A, String(M));
      h.sem && T.setAttribute("data-sem", h.sem), T.addEventListener("change", (A) => {
        const { low: M, high: Y } = A.detail || {};
        h.key && M != null && (l[h.key] = M), h.key2 && Y != null && (l[h.key2] = Y), d(h.key, l[h.key]);
      });
      const S = s.createElement("div");
      S.className = "xi-control", S.appendChild(T), f(S, h), g.appendChild(S), h.key in l && (T.low = l[h.key]), h.key2 in l && (T.high = l[h.key2]), c.push({ el: T, key: h.key, key2: h.key2, range: !0 });
      return;
    }
    if (!k && !(x in aa)) {
      const T = s.createElement("div");
      T.className = "xi-missing", T.style.cssText = "border:1px dashed #d97706;border-radius:6px;padding:8px 10px;font-size:12px;opacity:.85", T.textContent = `⚠ no component for widget "${x}"` + (h.key ? ` (key: ${h.key})` : "") + ` — wire it with registerWidget("${x}", …)`, f(T, h), g.appendChild(T);
      return;
    }
    const C = k ? _ : aa[x], E = gf(s, C, {
      label: h.label,
      min: h.min,
      max: h.max,
      step: h.step
    }, (T) => d(h.key, T));
    h.sem && E.setAttribute("data-sem", h.sem), C !== `xi-${x}` && E.setAttribute("data-widget", x), x === "numpad" && E.setAttribute("numpad", "");
    const $ = s.createElement("div");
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
const Es = "1.0.0";
function Yi(e) {
  const t = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(String(e ?? "").trim());
  return t && { n: [+t[1], +t[2], +t[3]], pre: t[4] };
}
const nt = (e, t) => e[0] - t[0] || e[1] - t[1] || e[2] - t[2];
function xf(e, t) {
  const n = Yi(e), r = Yi(t);
  if (!n || !r) return (n ? 1 : 0) - (r ? 1 : 0);
  const i = nt(n.n, r.n);
  return i || n.pre === r.pre ? i : !n.pre || !r.pre ? n.pre ? -1 : 1 : n.pre.localeCompare(r.pre, "en", { numeric: !0 });
}
function yf(e, t = Es) {
  var i;
  const n = (i = Yi(t)) == null ? void 0 : i.n, r = String(e ?? "").trim().split(/\s+/);
  return !!n && r.every((s) => {
    const a = /^(\^|~|>=|<=|>|<|=)?(\d+)(?:\.(\d+))?(?:\.(\d+))?$/.exec(s);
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
    hostApi: Es,
    instance: t,
    client: Object.freeze({
      getInstanceDef: async (n) => oa(await e.getInstanceDef(n)),
      setInstanceDef: (n, r) => e.setInstanceDef(n, r),
      exchangeInstance: async (n, r) => oa(await (e.exchangeInstance ? e.exchangeInstance(n, r) : e.exchange(n, r)))
    })
  });
}
function wf(e, t = Es) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    n.has(r.name) || n.set(r.name, { candidates: [], problems: [], warning: "" });
    const i = n.get(r.name), s = r.error || !r.pletApi && "it does not say which host API it needs (pletApi)" || !yf(r.pletApi, t) && `needs host API ${r.pletApi}, this client has ${t}`;
    s ? i.problems.push(ei(`${jr(r)}: ${s}`)) : i.candidates.push(r);
  }
  for (const r of n.values()) {
    const i = r.candidates;
    i.sort((s, a) => xf(a.version, s.version)), i.length > 1 && (r.warning = `More than one package brings the plet "${i[0].name}". Using ${jr(i[0])}; not used: ${i.slice(1).map(jr).join(", ")}.`);
  }
  return n;
}
const ei = (e) => String(e).replace(/[.\s]*$/, "."), jr = (e) => `${e.name}${e.version ? " " + e.version : ""}${e.package ? ` (package ${e.package})` : ""}`;
async function _f(e, t) {
  const { pluginlets: n = [], source: r, onMissing: i, onWarning: s = (m) => console.warn(`[pluginlet] ${m}`) } = t, a = e.ownerDocument || globalThis.document, o = nl(t), l = t.registry || await kf();
  let c = /* @__PURE__ */ new Map(), u = "";
  if (r && n.length)
    try {
      c = wf(await r.list());
    } catch (m) {
      u = `The plets of the packages could not be read: ${Cr(m)}`;
    }
  async function d(m, w) {
    const { candidates: h = [], problems: g = [], warning: x } = c.get(m) ?? {}, _ = [...g];
    x && s(x);
    const k = h.map((E) => ({
      what: jr(E),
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
      s(E), w.prepend(rl(a, E));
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
    return _.length || (i == null || i(m), _.push(`No UI for the plet "${m}" was found.`, u || (r == null ? void 0 : r.note) || "")), C(_.filter(Boolean).join(" ")), { failed: !0 };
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
        } catch (g) {
          s(`${w}.refresh(): ${Cr(g)}`);
        }
    },
    destroy() {
      var m;
      for (const { name: w, panel: h } of p)
        try {
          (m = h.destroy) == null || m.call(h);
        } catch (g) {
          s(`${w}.destroy(): ${Cr(g)}`);
        }
      e.innerHTML = "";
    }
  };
}
const Cr = (e) => ei((e == null ? void 0 : e.message) ?? e);
function rl(e, t) {
  const n = e.createElement("div");
  return n.className = "xi-plet-notice", n.setAttribute("role", "status"), n.textContent = t, n.style.cssText = "margin:0 0 10px;padding:6px 10px;border:1px solid var(--xi-border,#ccc);border-left:4px solid var(--xi-warn,#d97706);font:var(--xi-font,13px system-ui,sans-serif);overflow-wrap:anywhere", n;
}
let Un = null;
async function kf() {
  if (Un) return Un;
  try {
    ({ PLUGINLET_UI: Un } = await Promise.resolve().then(() => Sh));
  } catch {
    Un = {};
  }
  return Un;
}
const Ef = {
  slider: "xi-slider",
  number: "xi-number",
  toggle: "xi-toggle",
  radio: "xi-radio",
  dropdown: "xi-dropdown",
  text: "xi-text"
};
function il(e, t, n) {
  const r = Ef[t.type] || "xi-number", i = e.createElement(r);
  t.label && i.setAttribute("label", t.label);
  for (const s of ["min", "max", "step"]) t[s] != null && i.setAttribute(s, String(t[s]));
  return i.addEventListener("change", (s) => n(s.detail.value, i)), i;
}
function Tf(e, { section: t = "Config", tag: n = "control" } = {}) {
  const r = [];
  for (const [i, s] of Object.entries(e || {})) {
    if (i.startsWith("$")) continue;
    let a = "number";
    if (typeof s == "boolean") a = "toggle";
    else if (typeof s == "string") a = "text";
    else if (typeof s == "number") a = "number";
    else continue;
    r.push({ type: a, key: i, label: i });
  }
  return r.length ? [{ section: t, tag: n, controls: r }] : [];
}
async function la(e, t) {
  const { client: n, instance: r, sectionFilter: i } = t, s = e.ownerDocument || globalThis.document, a = await n.getInstanceDef(r) || {}, o = Object.fromEntries(Object.entries(a).filter(([u]) => !u.startsWith("$"))), l = t.descriptor && t.descriptor.length ? t.descriptor : Tf(a), c = [];
  e.innerHTML = "";
  for (const u of l) {
    if (i && !i(u)) continue;
    const d = s.createElement("section");
    if (d.className = "xi-section", d.dataset.tag = u.tag || "control", u.section) {
      const f = s.createElement("h3");
      f.className = "xi-section-title", f.textContent = u.section, d.appendChild(f);
    }
    for (const f of u.controls || []) {
      const y = il(s, f, async (v) => {
        o[f.key] = v;
        try {
          await n.setInstanceDef(r, { ...o });
        } catch {
        }
        e.dispatchEvent(new CustomEvent("xi-change", { detail: { key: f.key, value: v }, bubbles: !0 }));
      }), p = s.createElement("div");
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
function Cf(e = []) {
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
function Ph(e, t) {
  const { client: n, params: r, section: i = "Parameters", values: s = {} } = t, a = e.ownerDocument || globalThis.document, o = Cf(r), l = { ...s };
  for (const d of o) !(d.key in l) && d.default !== void 0 && (l[d.key] = d.default);
  const c = [];
  e.innerHTML = "";
  const u = a.createElement("section");
  if (u.className = "xi-section", u.dataset.tag = "param", i) {
    const d = a.createElement("h3");
    d.className = "xi-section-title", d.textContent = i, u.appendChild(d);
  }
  for (const d of o) {
    const f = il(a, d, async (p) => {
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
const Sf = `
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
async function Nf(e, t) {
  var y;
  if (!((y = t.pluginlets) != null && y.length)) return await Gi(e, t) || la(e, t);
  const n = e.ownerDocument || globalThis.document, r = e.appendChild(n.createElement("style"));
  r.textContent = Sf, e.classList.add("xi-panel");
  const [i, s, a] = [0, 0, 0].map(() => e.appendChild(n.createElement("div")));
  let o = null;
  const l = (p) => i.replaceChildren(...p ? [rl(n, p)] : []), c = nl(t), u = {
    ...c.client,
    async setInstanceDef(p, v) {
      var m;
      try {
        const w = await c.client.setInstanceDef(p, v);
        return l(""), w;
      } catch (w) {
        throw l(ei(`Not saved: ${(w == null ? void 0 : w.message) ?? w}`)), (m = o == null ? void 0 : o.refresh) == null || m.call(o), w;
      }
    }
  }, d = { ...t, client: u }, f = await _f(s, d);
  if (o = f, !f.mounted.length)
    try {
      o = await Gi(a, d) || await la(a, d), a.firstChild || (a.textContent = "This instance has no settings to show.");
    } catch (p) {
      l(ei(`The settings could not be read: ${(p == null ? void 0 : p.message) ?? p}`));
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
const ca = -(2n ** 63n), ua = 2n ** 63n - 1n, da = 2n ** 64n - 1n, Af = 64, $f = 2146959360, Mf = 0;
class Of {
  constructor(t, n) {
    this.code = t, this.data = n;
  }
}
class sl extends Error {
  constructor(t) {
    super(t), this.name = new.target.name;
  }
}
class al extends sl {
}
class If extends al {
}
class Ot extends sl {
}
class Vn extends Ot {
}
class Lf extends Ot {
}
class fa extends Ot {
}
class ha extends Ot {
}
class Rf extends Ot {
}
new TextEncoder();
function pa(e, t) {
  const n = Number(e >> 32n & 0xffffffffn), r = Number(e & 0xffffffffn);
  t.u32(n), t.u32(r);
}
function ma(e, t) {
  if (t.u8(203), Number.isNaN(e)) {
    t.u32($f), t.u32(Mf);
    return;
  }
  const n = new DataView(new ArrayBuffer(8));
  n.setFloat64(0, e, !1), t.bytes(new Uint8Array(n.buffer));
}
function Pf(e, { maxDepth: t = Af, allowExt: n = [] } = {}) {
  const r = new Ff(e, t, new Set(n)), i = r.readValue(0);
  if (r.off !== r.b.length)
    throw new Lf(`${r.b.length - r.off} trailing byte(s) after the top-level value`);
  return i;
}
const Df = new TextDecoder("utf-8", { fatal: !1 });
class Ff {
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
    for (let i = 0; i < t; i++) r = r << 8n | BigInt(this.b[n + i]);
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
    return Df.decode(this.b.subarray(n, n + t));
  }
  _readBin(t) {
    const n = this._need(t);
    return this.b.slice(n, n + t);
  }
  _readExt(t) {
    const n = Number(this._int(1)), r = this._need(t);
    if (!this.allowExt.has(n)) throw new Rf(`ext type ${n} rejected (not in allowExt)`);
    return new Of(n, this.b.slice(r, r + t));
  }
  _readArray(t, n) {
    if (t > this._remaining())
      throw new Vn(`array claims ${t} element(s) but only ${this._remaining()} byte(s) remain`);
    const r = new Array(t);
    for (let i = 0; i < t; i++) r[i] = this.readValue(n + 1);
    return r;
  }
  _readMap(t, n) {
    if (t > Math.floor(this._remaining() / 2))
      throw new Vn(`map claims ${t} pair(s) but only ${this._remaining()} byte(s) remain`);
    const r = {};
    for (let i = 0; i < t; i++) {
      const s = this.readValue(n + 1);
      if (typeof s != "string") throw new ha(`canonical map keys must be string, got ${typeof s}`);
      r[s] = this.readValue(n + 1);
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
        yi(this._readBin(Number(this._uint(1))), n);
        return;
      case 197:
        yi(this._readBin(Number(this._uint(2))), n);
        return;
      case 198:
        yi(this._readBin(Number(this._uint(4))), n);
        return;
      case 202: {
        const i = this._need(4);
        ma(this.dv.getFloat32(i, !1), n);
        return;
      }
      case 203: {
        const i = this._need(8);
        ma(this.dv.getFloat64(i, !1), n);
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
    for (let i = 0; i < t; i++) this.transcodeValue(n + 1, r);
  }
  _transMap(t, n, r) {
    if (t > Math.floor(this._remaining() / 2))
      throw new Vn(`map claims ${t} pair(s) but only ${this._remaining()} byte(s) remain`);
    r.u8(223), r.u32(t);
    for (let i = 0; i < t; i++) {
      const s = this._u8();
      let a;
      if (s >= 160 && s <= 191) a = this._strBytes(s & 31);
      else if (s === 217) a = this._strBytes(Number(this._uint(1)));
      else if (s === 218) a = this._strBytes(Number(this._uint(2)));
      else if (s === 219) a = this._strBytes(Number(this._uint(4)));
      else throw new ha(`canonical map keys must be string (marker 0x${s.toString(16)})`);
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
    throw new If(`integer ${e} is outside the canonical range [${ca}, ${da}]`);
}
function Xn(e, t) {
  t.u8(219), t.u32(e.length), t.bytes(e);
}
function yi(e, t) {
  t.u8(198), t.u32(e.length), t.bytes(e);
}
const Bf = {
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
  const r = Bf[t];
  if (!r) throw new Error(`readScalars: unsupported dt "${t}"`);
  const i = wr(e);
  if (i.byteLength < n * r.size) throw new Error("readScalars: payload shorter than count*elem_size");
  const s = new Float64Array(n);
  for (let a = 0; a < n; a++) s[a] = r.read(i, a * r.size);
  return s;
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
  const i = r - n, s = new Float64Array(e.length);
  for (let a = 0; a < e.length; a++)
    s[a] = i > 0 ? Math.min(1, Math.max(0, (e[a] - n) / i)) : 0;
  return { min: n, max: r, norm: s };
}
function wi(e, t, n) {
  return e + (t - e) * n;
}
function ba(e, t) {
  const n = Math.min(1, Math.max(0, t)) * (e.length - 1), r = Math.floor(n), i = n - r, s = e[r], a = e[Math.min(e.length - 1, r + 1)];
  return [Math.round(wi(s[0], a[0], i)), Math.round(wi(s[1], a[1], i)), Math.round(wi(s[2], a[2], i))];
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
  viridis: (e) => ba(jf, e),
  jet: (e) => ba(zf, e)
};
function Wf(e, t, n, r) {
  const i = wr(e);
  if (i.byteLength < t * n * r) throw new Error("imageRGBA: payload shorter than w*h*c");
  const s = new Uint8ClampedArray(t * n * 4);
  for (let a = 0; a < t * n; a++) {
    const o = a * r, l = a * 4;
    if (r === 1) {
      const c = i.getUint8(o);
      s[l] = s[l + 1] = s[l + 2] = c, s[l + 3] = 255;
    } else if (r === 2) {
      const c = i.getUint8(o);
      s[l] = s[l + 1] = s[l + 2] = c, s[l + 3] = i.getUint8(o + 1);
    } else
      s[l] = i.getUint8(o), s[l + 1] = i.getUint8(o + 1), s[l + 2] = i.getUint8(o + 2), s[l + 3] = r >= 4 ? i.getUint8(o + 3) : 255;
  }
  return s;
}
function Hf(e, t, n, r, { range: i, colormap: s = "viridis" } = {}) {
  const a = ol(e, r, t * n), { norm: o, min: l, max: c } = ll(a, i), u = va[s] || va.viridis, d = new Uint8ClampedArray(t * n * 4);
  for (let f = 0; f < t * n; f++) {
    const [y, p, v] = u(o[f]), m = f * 4;
    d[m] = y, d[m + 1] = p, d[m + 2] = v, d[m + 3] = 255;
  }
  return { rgba: d, min: l, max: c };
}
function qf(e, { width: t, height: n, range: r, pad: i = 2 } = {}) {
  const s = e.length, { norm: a } = ll(e, r), o = Math.max(1, t - 2 * i), l = Math.max(1, n - 2 * i), c = new Array(s);
  for (let u = 0; u < s; u++) {
    const d = i + (s === 1 ? o / 2 : u / (s - 1) * o), f = i + (1 - a[u]) * l;
    c[u] = [d, f];
  }
  return c;
}
function Uf(e) {
  const t = e.w | 0, n = e.h | 0;
  return e.n ? e.n | 0 : n === 1 ? t : t === 1 ? n : Math.max(t, n);
}
function Vf(e, { w: t = 1, h: n = 1, vw: r = t, vh: i = n } = {}) {
  const s = r / t, a = i / n, o = (c, u) => [c * s, u * a], l = [];
  for (const c of e || []) {
    const u = c.color || "#39f";
    if (c.type === "point") {
      const [d, f] = o(c.x, c.y);
      l.push({ type: "point", x: d, y: f, r: c.r || 3, color: u });
    } else if (c.type === "box") {
      const [d, f] = o(c.x, c.y);
      l.push({ type: "box", x: d, y: f, w: c.w * s, h: c.h * a, color: u });
    } else c.type === "polyline" && l.push({ type: "polyline", points: (c.points || []).map(([d, f]) => o(d, f)), closed: !!c.closed, color: u });
  }
  return l;
}
function Xf(e) {
  const t = e && typeof e == "object" && !Array.isArray(e) ? e : e instanceof Map ? Object.fromEntries(e) : { value: e }, n = (r) => r === null || typeof r != "object" ? String(r) : JSON.stringify(r);
  return Object.entries(t).map(([r, i]) => [r, n(i)]);
}
function Gf(e, t = 16) {
  const n = wr(e), r = Math.min(t, n.byteLength), i = [];
  for (let s = 0; s < r; s++) i.push(n.getUint8(s).toString(16).padStart(2, "0"));
  return i.join(" ") + (n.byteLength > r ? " …" : "");
}
function Yf(e, t) {
  const n = t ? wr(t).byteLength : 0;
  return { type: e && e.t || "unknown", size: n, preview: t ? Gf(t) : "" };
}
function Kf(e = {}) {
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
  const i = (e.ownerDocument || globalThis.document).createElement("canvas");
  return i.width = t, i.height = n, e.innerHTML = "", e.appendChild(i), i;
}
function ga(e, t, n, r) {
  const i = e.getContext && e.getContext("2d");
  if (!i || !i.putImageData) return !1;
  const s = e.ownerDocument || globalThis.document, a = i.createImageData ? i.createImageData(n, r) : new s.defaultView.ImageData(n, r);
  return a.data.set(t), i.putImageData(a, 0, 0), !0;
}
const cl = {
  image(e, { desc: t, payload: n }) {
    const { w: r, h: i, c: s = 1 } = t, a = Wf(n, r, i, s);
    return ga(Sr(e, r, i), a, r, i), { kind: "image", w: r, h: i, c: s };
  },
  heatmap(e, { desc: t, payload: n }) {
    const { w: r, h: i, dt: s = "f32" } = t, { rgba: a, min: o, max: l } = Hf(n, r, i, s, { range: t.range, colormap: t.colormap });
    return ga(Sr(e, r, i), a, r, i), { kind: "heatmap", w: r, h: i, min: o, max: l, colormap: t.colormap || "viridis" };
  },
  profile(e, { desc: t, payload: n }) {
    const r = Uf(t), i = ol(n, t.dt || "f32", r), s = t.width || 240, a = t.height || 80, o = qf(i, { width: s, height: a, range: t.range }), l = Sr(e, s, a), c = l.getContext && l.getContext("2d");
    return c && c.beginPath && (c.strokeStyle = t.color || "#39f", c.beginPath(), o.forEach(([u, d], f) => f ? c.lineTo(u, d) : c.moveTo(u, d)), c.stroke()), { kind: "profile", n: r, points: o };
  },
  overlay(e, { desc: t, refs: n = {} }) {
    const { w: r = 1, h: i = 1 } = t, s = t.width || r, a = t.height || i, o = Vf(t.shapes, { w: r, h: i, vw: s, vh: a }), l = Sr(e, s, a), c = l.getContext && l.getContext("2d");
    if (c && c.beginPath) {
      const u = t.image && n[t.image];
      u && c.drawImage && c.drawImage(u, 0, 0, s, a);
      for (const d of o)
        c.strokeStyle = d.color, c.fillStyle = d.color, c.beginPath(), d.type === "point" ? (c.arc(d.x, d.y, d.r, 0, Math.PI * 2), c.fill()) : d.type === "box" ? c.strokeRect(d.x, d.y, d.w, d.h) : d.type === "polyline" && (d.points.forEach(([f, y], p) => p ? c.lineTo(f, y) : c.moveTo(f, y)), d.closed && c.closePath(), c.stroke());
    }
    return { kind: "overlay", ops: o };
  },
  table(e, { desc: t, payload: n }) {
    let r = t.value;
    if (n)
      try {
        r = Pf(n instanceof Uint8Array ? n : new Uint8Array(wr(n).buffer));
      } catch {
      }
    const i = Xf(r ?? t), s = e.ownerDocument || globalThis.document;
    e.innerHTML = "";
    const a = s.createElement("table");
    a.className = "xi-render-table";
    for (const [o, l] of i) {
      const c = s.createElement("tr"), u = s.createElement("th");
      u.textContent = o;
      const d = s.createElement("td");
      d.textContent = l, c.appendChild(u), c.appendChild(d), a.appendChild(c);
    }
    return e.appendChild(a), { kind: "table", rows: i };
  },
  hex(e, { desc: t, payload: n }) {
    const r = Yf(t, n), i = e.ownerDocument || globalThis.document;
    e.innerHTML = "";
    const s = i.createElement("div");
    s.className = "xi-render-hex";
    const a = i.createElement("div");
    a.className = "xi-hex-type", a.textContent = r.type;
    const o = i.createElement("div");
    o.className = "xi-hex-size", o.textContent = `${r.size} bytes`;
    const l = i.createElement("code");
    return l.className = "xi-hex-preview", l.textContent = r.preview, s.appendChild(a), s.appendChild(o), s.appendChild(l), e.appendChild(s), { kind: "hex", ...r };
  }
};
function Dh(e, t) {
  const n = Kf(t.desc || {});
  return cl[n](e, t);
}
function Fh(e, t) {
  return { note: t, list: async () => e, url: async (n) => n.url };
}
async function ul(e, t) {
  const n = [];
  let r = t.sha256;
  for (let i = 0; i != null; ) {
    const s = await e.cmd("get_asset", { ...t, offset: i, ...r && { sha256: r } });
    if (typeof (s == null ? void 0 : s.bytes) != "string") throw new Error("the backend sent no content");
    n.push(Uint8Array.from(atob(s.bytes), (a) => a.charCodeAt(0))), r = s.sha256, i = s.next_offset;
  }
  return { blob: new Blob(n), sha256: r };
}
function Jf(e, t = [], n = Qf) {
  return {
    async list() {
      const r = /* @__PURE__ */ new Set(), i = t.filter((s) => s.ok === !1 ? !0 : r.has(s.name) ? !1 : r.add(s.name));
      return (await Promise.all(i.map((s) => Promise.all((s.plets ?? []).map((a) => Zf(e, s, a)))))).flat();
    },
    url: (r) => n(r.sha256, async () => (await ul(e, { package: r.package, name: r.file, sha256: r.sha256 })).blob)
  };
}
const _i = (...e) => e.join("/").split(/[\\/]+/).filter((t) => t && t !== ".").join("/");
async function Zf(e, t, n) {
  var s, a;
  const r = _i(n), i = { name: r.split("/").pop(), version: "", package: t.name };
  try {
    if (t.ok === !1) throw new Error(`its package has an error: ${((s = t.errors) == null ? void 0 : s[0]) ?? "not loaded"}`);
    const o = await (await ul(e, { package: t.name, name: _i(r, "pluginlet.json") })).blob.text(), l = JSON.parse(o);
    if (typeof l.name == "string" && l.name && (i.name = l.name), i.version = typeof l.version == "string" ? l.version : "", i.pletApi = l.pletApi, typeof ((a = l.ui) == null ? void 0 : a.artifact) != "string" || !l.ui.artifact) throw new Error("it has no prebuilt UI (ui.artifact in pluginlet.json)");
    i.file = _i(r, l.ui.artifact), i.sha256 = (await e.cmd("get_asset", { package: t.name, name: i.file, length: 0 })).sha256;
  } catch (o) {
    i.error = String((o == null ? void 0 : o.message) ?? o).replace(/^get_asset: /, "");
  }
  return i;
}
const Nr = /* @__PURE__ */ new Map();
function Qf(e, t) {
  if (!Nr.has(e)) {
    const n = t().then((r) => URL.createObjectURL(new Blob([r], { type: "text/javascript" })));
    Nr.set(e, n), n.catch(() => Nr.delete(e));
  }
  return Nr.get(e);
}
function eh(e, t = {}) {
  const { frame: n, overlay: r, target: i, options: s, view: a, legend: o, interactive: l } = t;
  if (!n && !r && !t.image && (t.client || t.instance)) return null;
  const u = (e.ownerDocument || globalThis.document).createElement("xi-overlay-layer");
  return o && u.setAttribute("legend", ""), l && u.setAttribute("interactive", ""), i != null && (u.target = i), s && (u.options = s), a && (u.view = a), e.appendChild(u), (r || n) && (u.overlay = r || n), {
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
function th(e, t) {
  return { type: "viewport", channel: e, x: t.x | 0, y: t.y | 0, w: t.w | 0, h: t.h | 0 };
}
function nh(e, t, n, r = {}) {
  if (!n) return null;
  const i = r.viewportThrottleMs ?? 100, s = document.createElement("canvas");
  s.style.width = "100%", s.style.height = "100%", s.style.display = "block", e.appendChild(s);
  const a = s.getContext("2d");
  let o = 0, l = 0, c = { x: 0, y: 0, w: 0, h: 0 }, u = 0, d = null;
  const f = () => {
    d = null, !(c.w <= 0 || c.h <= 0) && (u = xa(), n.send(th(t, c)));
  }, y = () => {
    if (d !== null) return;
    const C = Math.max(0, i - (xa() - u));
    d = window.setTimeout(f, C);
  };
  let p = 0;
  const v = (C, E) => {
    const $ = ++p, T = new Blob([C], { type: "image/jpeg" }), S = URL.createObjectURL(T), A = new Image();
    A.onload = () => {
      if (URL.revokeObjectURL(S), $ !== p) return;
      const M = (E == null ? void 0 : E.w) ?? (o || A.naturalWidth), Y = (E == null ? void 0 : E.h) ?? (l || A.naturalHeight);
      o !== M || l !== Y ? (o = M, l = Y, c = (E == null ? void 0 : E.crop) ?? { x: 0, y: 0, w: M, h: Y }) : E && d === null && !h && (c = E.crop), s.width = A.naturalWidth, s.height = A.naturalHeight, a.drawImage(A, 0, 0);
    }, A.onerror = () => URL.revokeObjectURL(S), A.src = S;
  }, m = (C, E, $) => {
    if (o === 0) return;
    const T = yn(c.w * $, Math.min(16, o), o), S = yn(c.h * $, Math.min(16, l), l), A = C / s.clientWidth, M = E / s.clientHeight;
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
    const E = (C.clientX - h.x) / s.clientWidth * c.w, $ = (C.clientY - h.y) / s.clientHeight * c.h;
    c = {
      ...c,
      x: yn(c.x - E, 0, o - c.w),
      y: yn(c.y - $, 0, l - c.h)
    }, h = { x: C.clientX, y: C.clientY }, y();
  };
  s.addEventListener("wheel", w, { passive: !1 }), s.addEventListener("mousedown", g), window.addEventListener("mouseup", x), window.addEventListener("mousemove", _);
  const k = n.onFrame(t, v);
  return () => {
    ++p, d !== null && window.clearTimeout(d), s.removeEventListener("wheel", w), s.removeEventListener("mousedown", g), window.removeEventListener("mouseup", x), window.removeEventListener("mousemove", _), k(), e.removeChild(s);
  };
}
function yn(e, t, n) {
  return e < t ? t : e > n ? n : e;
}
function xa() {
  return typeof performance < "u" ? performance.now() : Date.now();
}
var rh = /* @__PURE__ */ ne('<div class="stage svelte-1i8due5"><div class="box svelte-1i8due5"><span class="tag svelte-1i8due5"> </span></div></div>');
const ih = {
  hash: "svelte-1i8due5",
  code: `.stage.svelte-1i8due5 {position:relative;width:100%;aspect-ratio:16 / 9;background:linear-gradient(45deg, var(--xi-border, #2b3444) 1px, transparent 1px) 0 0 / 24px 24px,\r
      var(--xi-bg, #05070c);border:1px solid var(--xi-border, #2b3444);border-radius:6px;overflow:hidden;}.box.svelte-1i8due5 {position:absolute;border:2px solid var(--xi-accent, #3b82f6);background:color-mix(in srgb, var(--xi-accent, #3b82f6) 15%, transparent);border-radius:2px;}.tag.svelte-1i8due5 {position:absolute;right:2px;bottom:2px;font-size:10px;color:var(--xi-accent, #3b82f6);font-variant-numeric:tabular-nums;}`
};
function dl(e, t) {
  ge(t, !0), ke(e, ih);
  let n = L(t, "roi", 7), r = L(t, "img", 23, () => ({ w: 320, h: 180 }));
  const i = (u, d) => Math.max(0, Math.min(100, 100 * u / d));
  var s = {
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
  }, a = rh(), o = W(a), l = W(o), c = W(l);
  return j(l), j(o), j(a), Z(
    (u, d, f, y) => {
      No(o, `left:${u ?? ""}%; top:${d ?? ""}%;
              width:${f ?? ""}%; height:${y ?? ""}%`), fe(c, `${n().w ?? ""}×${n().h ?? ""}`);
    },
    [
      () => i(n().x, r().w),
      () => i(n().y, r().h),
      () => i(n().w, r().w),
      () => i(n().h, r().h)
    ]
  ), ee(e, a), xe(s);
}
Ee(dl, { roi: {}, img: {} }, [], [], { mode: "open" });
var sh = /* @__PURE__ */ ne('<div class="teach svelte-19tk5a0"><div class="head svelte-19tk5a0"><span class="title svelte-19tk5a0">Teach ROI</span> <span class="key svelte-19tk5a0"> </span></div> <!> <div class="fields svelte-19tk5a0"><xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper> <xi-stepper></xi-stepper></div> <button class="apply svelte-19tk5a0">Apply ROI</button></div>', 2);
const ah = {
  hash: "svelte-19tk5a0",
  code: ".teach.svelte-19tk5a0 {display:grid;gap:10px;font:var(--xi-font, 13px system-ui, sans-serif);color:var(--xi-fg, inherit);}.head.svelte-19tk5a0 {display:flex;justify-content:space-between;align-items:baseline;}.title.svelte-19tk5a0 {font-weight:600;}.key.svelte-19tk5a0 {font-size:10px;opacity:0.6;font-family:monospace;}.fields.svelte-19tk5a0 {display:grid;grid-template-columns:repeat(2, 1fr);gap:8px;}.apply.svelte-19tk5a0 {padding:8px;border-radius:7px;cursor:pointer;font-weight:600;color:#fff;background:var(--xi-accent, #3b82f6);border:none;}.apply.svelte-19tk5a0:disabled {opacity:0.35;cursor:default;}"
};
function fl(e, t) {
  var T;
  ge(t, !0), ke(e, ah);
  let n = L(t, "values", 7), r = L(t, "pushDef", 7), i = L(t, "node", 7);
  const s = ((T = i()) == null ? void 0 : T.key) || "roi", a = (S) => {
    const [A, M, Y, F] = String(S ?? "").split(",").map(Number);
    return { x: A || 0, y: M || 0, w: Y || 120, h: F || 80 };
  };
  let o = /* @__PURE__ */ it(Mt(a(n()[s])));
  ci(() => {
    qe(o, a(n()[s]), !0);
  });
  const l = () => `${D(o).x},${D(o).y},${D(o).w},${D(o).h}` !== String(n()[s] ?? ""), c = (S) => (A) => {
    qe(o, { ...D(o), [S]: Number(A.detail.value) || 0 }, !0);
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
      return i();
    },
    set node(S) {
      i(S), I();
    }
  }, d = sh(), f = W(d), y = J(W(f), 2), p = W(y);
  j(y), j(f);
  var v = J(f, 2);
  dl(v, {
    get roi() {
      return D(o);
    }
  });
  var m = J(v, 2), w = W(m);
  de(w, "label", "X"), de(w, "min", "0"), de(w, "max", "320"), de(w, "step", "4"), Z(() => de(w, "value", D(o).x));
  var h = /* @__PURE__ */ Yt(() => c("x")), g = J(w, 2);
  de(g, "label", "Y"), de(g, "min", "0"), de(g, "max", "180"), de(g, "step", "4"), Z(() => de(g, "value", D(o).y));
  var x = /* @__PURE__ */ Yt(() => c("y")), _ = J(g, 2);
  de(_, "label", "W"), de(_, "min", "8"), de(_, "max", "320"), de(_, "step", "4"), Z(() => de(_, "value", D(o).w));
  var k = /* @__PURE__ */ Yt(() => c("w")), C = J(_, 2);
  de(C, "label", "H"), de(C, "min", "8"), de(C, "max", "180"), de(C, "step", "4"), Z(() => de(C, "value", D(o).h));
  var E = /* @__PURE__ */ Yt(() => c("h"));
  j(m);
  var $ = J(m, 2);
  return j(d), Z(
    (S) => {
      fe(p, `def: ${s ?? ""}`), $.disabled = S;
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
  }), K("click", $, () => r()(s, `${D(o).x},${D(o).y},${D(o).w},${D(o).h}`)), ee(e, d), xe(u);
}
Xe(["change", "click"]);
Ee(fl, { values: {}, pushDef: {}, node: {} }, [], [], { mode: "open" });
function Bh() {
  vf("teach_panel", (e, { instance: t, state: n, pushDef: r }) => {
    const i = document.createElement("div"), s = Mt({ values: { ...n }, pushDef: r, node: e, instance: t }), a = bs(fl, { target: i, props: s });
    return {
      el: i,
      update: (o) => {
        s.values = { ...o };
      },
      // refresh → runes take it from here
      destroy: () => Eo(a)
    };
  });
}
const ki = /* @__PURE__ */ new WeakMap();
let oh = 0;
function lh(e, t) {
  var o;
  let n = ki.get(e);
  if (!n) {
    const l = /* @__PURE__ */ new Set(), c = e.onBinary((u) => {
      const d = new Uint8Array(u);
      if (d[0] === 255 && d[1] === 216) {
        const y = [...l].filter((p) => p.binding.liveView === !0 && p instanceof ml);
        if (new Set(y.map((p) => p.binding.channel)).size === 1)
          for (const p of y) p.show({ values: {}, images: [{ key: p.binding.key, jpeg: d }] });
        return;
      }
      const f = Xo(d);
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
    n = { cards: l, off: c }, ki.set(e, n);
  }
  n.cards.add(t);
  const r = (l) => e.exchange(t.binding.sink || "expose", {
    command: l,
    channels: [t.binding.channel],
    owner: t.owner,
    session: Ui(e)
  }), i = () => r("subscribe").catch(() => {
    n.cards.has(t) && t.message("hmi.pill.noSource");
  }), s = e.onOpen(i), a = e.onClose(() => t.message("hmi.pill.staleWaiting"));
  return ((o = e.ws) == null ? void 0 : o.readyState) === 1 && i(), () => {
    var l;
    s(), a(), n.cards.delete(t), n.cards.size || (n.off(), ki.delete(e)), ((l = e.ws) == null ? void 0 : l.readyState) === 1 && r("unsubscribe").catch(() => {
    });
  };
}
function be(e, t) {
  const n = document.createElement(e);
  return t != null && (n.textContent = t), n;
}
class Ts extends HTMLElement {
  constructor() {
    super(...arguments);
    Q(this, "owner", "hmi-" + ++oh);
    // Only channel frames change these cards.
    Q(this, "revision", 0);
  }
  connectedCallback() {
    var n, r, i, s, a;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" }), this.locale = zn(((n = this.config) == null ? void 0 : n.lang) || this.lang || navigator.language);
      const o = be("header", ((r = this.config) == null ? void 0 : r.title) || ((i = this.binding) == null ? void 0 : i.key) || ((s = this.binding) == null ? void 0 : s.channel));
      (a = this.binding) != null && a.instance && o.append(be("small", this.binding.instance)), this.body = be("div"), this.body.className = "body", this.shadowRoot.append(be("style", ch), o, this.body);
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
    this.message("hmi.pill.waiting"), this.client && ((n = this.binding) != null && n.channel) && (this.stop = lh(this.client, this));
  }
  feed() {
  }
  message(n) {
    this.revision++, this.body.replaceChildren(be("span", Fe(this.locale, n)));
  }
  show(n) {
    const r = ++this.revision, { $origin: i, run_id: s } = n.values, a = s ?? (this.binding.seqIsRunId ? n.seq : void 0);
    i !== void 0 && i !== "live" && a != null && this.dispatchEvent(new CustomEvent("xi-nonlive", { bubbles: !0, detail: a })), this.render(n, r).catch(() => {
      r === this.revision && this.message("card.error");
    });
  }
}
const ch = `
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
  const { value: t, unit: n, min: r, max: i } = e && typeof e == "object" ? e : { value: e };
  if (!Number.isFinite(t) && typeof t != "string") return null;
  const s = Number.isFinite(r), a = Number.isFinite(i), o = Number.isFinite(t) && (s || a);
  return {
    text: String(t) + (typeof n == "string" && n ? " " + n : ""),
    limits: o ? s && a ? r + " – " + i : s ? "≥ " + r : "≤ " + i : "",
    state: o ? s && t < r || a && t > i ? "NG" : "OK" : ""
  };
}
function pl(e, t) {
  var r;
  const n = (r = e.report) == null ? void 0 : r.data;
  return t ? n && Object.hasOwn(n, t) ? n[t] : e[t] : n;
}
class uh extends Ts {
  async render({ values: t }) {
    const n = hl(pl(t, this.binding.key || "value"));
    if (!n) return this.message("card.empty");
    const r = be("section");
    r.dataset.state = n.state, r.append(be("strong", n.text)), n.state && r.append(be("b", n.state + " · " + n.limits)), this.body.replaceChildren(r);
  }
}
class dh extends Ts {
  async render({ values: t }) {
    const n = pl(t, this.binding.key);
    if (!n || typeof n != "object" || ArrayBuffer.isView(n)) return this.message("card.empty");
    const r = be("table"), i = r.createTHead().insertRow();
    for (const a of ["measure", "value", "limits", "status"]) i.append(be("th", Fe(this.locale, "card." + a)));
    const s = r.createTBody();
    for (const [a, o] of Object.entries(n)) {
      const l = hl(o);
      if (!l) continue;
      const c = s.insertRow();
      c.append(be("td", (o == null ? void 0 : o.name) ?? a), be("td", l.text), be("td", l.limits || "—"));
      const u = be("td", l.state || "—");
      u.dataset.state = l.state, c.append(u);
    }
    if (!s.rows.length) return this.message("card.empty");
    this.body.replaceChildren(r);
  }
}
function fh({ w: e, h: t, crop: n, scale: r }, i, s) {
  const a = r > 0 ? r : 1, o = (n == null ? void 0 : n.x) ?? 0, l = (n == null ? void 0 : n.y) ?? 0, c = (n == null ? void 0 : n.w) ?? i / a, u = (n == null ? void 0 : n.h) ?? s / a;
  return { x: o, y: l, cw: c, ch: u, w: e || o + c, h: t || l + u };
}
class ml extends Ts {
  async render(t, n) {
    var x, _;
    const { images: r = [], values: i } = t, s = this.binding.key, a = s ? r.find((k) => k.key === s) : r.find((k) => k.key === (i.$key || "img") && k.preview) || r.find((k) => k.key === "image" && k.preview) || r.find((k) => k.key === "frame") || r.find((k) => k.key === (i.$key || "img")) || r[0], o = ((x = a == null ? void 0 : a.preview) == null ? void 0 : x.data) ?? (a == null ? void 0 : a.jpeg) ?? i[s || "frame"], l = be("canvas");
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
    const { x: u, y: d, cw: f, ch: y, w: p, h: v } = fh(i, l.width, l.height), m = be("div");
    m.style.cssText = "position:relative;flex:1;min-height:0;width:100%;container-type:size";
    const w = be("div");
    w.style.cssText = `position:absolute;inset:0;margin:auto;aspect-ratio:${p}/${v};width:min(100cqw,${100 * p / v}cqh);overflow:hidden`, l.style.cssText = `position:absolute;left:${100 * u / p}%;top:${100 * d / v}%;width:${100 * f / p}%;height:${100 * y / v}%;object-fit:fill`, w.append(l), m.append(w);
    const h = this.overlayLayer(t, (a == null ? void 0 : a.key) ?? s ?? "frame");
    h && w.append(h);
    const g = be("div");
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
    const i = Fo(t), s = i && ar(i, n);
    if (!s) return null;
    let a = this.overlayEl;
    return a || (a = this.overlayEl = document.createElement("xi-overlay-layer"), r != null && r.legend && (this.overlayLegend = document.createElement("xi-overlay-legend"), this.overlayLegend.layer = a), r != null && r.interactive && a.setAttribute("interactive", ""), r != null && r.options && (a.options = r.options)), a.target = s.target, a.overlay = i, a;
  }
}
const hh = `
  :host { display:flex; flex-direction:column; height:100%; box-sizing:border-box; overflow:hidden;
    background:var(--xi-bg,#1e1e1e); color:var(--xi-fg,#ddd); border:1px solid var(--xi-border,#444);
    border-radius:6px; font:14px/1.4 system-ui,sans-serif; }
  header { padding:4px 8px; font-size:11px; letter-spacing:.04em; text-transform:uppercase;
    color:var(--xi-muted,#aaa); border-bottom:1px solid var(--xi-border,#444); overflow-wrap:anywhere; }
  main { flex:1; min-height:0; overflow:auto; padding:12px; }
  p { margin:0 0 10px; color:var(--xi-muted,#aaa); } p:empty { display:none; }
  [inert] { opacity:.6; }
`;
var sn, Ht, br, mt, On, an, on, In, ce, zr, Ki, Wr, Ji, Zi, bl;
class ph extends HTMLElement {
  constructor() {
    super(...arguments);
    R(this, ce);
    Q(this, "pletSource", null);
    R(this, sn, null);
    R(this, Ht, !1);
    R(this, br, []);
    R(this, mt, 0);
    R(this, On, 0);
    R(this, an, null);
    R(this, on, "");
    R(this, In, null);
  }
  connectedCallback() {
    var n, r;
    if (!this.shadowRoot) {
      const i = this.attachShadow({ mode: "open" });
      i.innerHTML = `<style>${hh}</style><header></header><main><p role="status"></p><div></div></main>`, i.querySelector("header").textContent = ((n = this.config) == null ? void 0 : n.title) || ((r = this.binding) == null ? void 0 : r.instance) || "", this.status = i.querySelector("p"), this.body = i.querySelector("div");
    }
    P(this, ce, Zi).call(this);
  }
  disconnectedCallback() {
    P(this, ce, Ji).call(this);
  }
  feed() {
  }
  // not fed by run events
  get client() {
    return b(this, sn);
  }
  set client(n) {
    n !== b(this, sn) && (O(this, sn, n), this.isConnected && P(this, ce, Zi).call(this));
  }
  get readOnly() {
    return b(this, Ht);
  }
  set readOnly(n) {
    b(this, Ht) !== !!n && (O(this, Ht, !!n), b(this, an) && P(this, ce, Ki).call(this));
  }
}
sn = new WeakMap(), Ht = new WeakMap(), br = new WeakMap(), mt = new WeakMap(), On = new WeakMap(), an = new WeakMap(), on = new WeakMap(), In = new WeakMap(), ce = new WeakSet(), zr = function(n, r) {
  var i;
  return Fe(zn(((i = this.config) == null ? void 0 : i.lang) || this.getAttribute("lang") || navigator.language), n, r);
}, Ki = function() {
  this.body.inert = b(this, Ht), this.status.textContent = b(this, Ht) ? P(this, ce, zr).call(this, "card.readOnly") : "";
}, Wr = function() {
  var n, r;
  O(this, on, ""), (n = b(this, an)) == null || n.destroy(), O(this, an, null), (r = this.body) == null || r.replaceChildren();
}, Ji = function() {
  var n;
  hi(this, mt)._++, clearTimeout(b(this, On)), (n = b(this, In)) == null || n.call(this), O(this, In, null), P(this, ce, Wr).call(this);
}, Zi = function() {
  P(this, ce, Ji).call(this), this.status.textContent = P(this, ce, zr).call(this, "hmi.pill.connecting");
  const n = b(this, sn), r = b(this, mt);
  n && (O(this, In, n.onInstances((i) => {
    O(this, br, i.instances ?? []), clearTimeout(b(this, On)), O(this, On, setTimeout(() => void P(this, ce, bl).call(this, n), b(this, on) ? 300 : 0));
  })), n.listInstances().catch((i) => {
    r === b(this, mt) && (this.status.textContent = String((i == null ? void 0 : i.message) ?? i));
  }));
}, bl = async function(n) {
  var s, a;
  const r = ++hi(this, mt)._, i = (s = this.binding) == null ? void 0 : s.instance;
  try {
    const { data: o, packages: l } = await n.reply("list_plugins"), c = b(this, br).find((p) => p.name === i), u = ((a = o.find((p) => p.name === (c == null ? void 0 : c.plugin))) == null ? void 0 : a.pluginlets) ?? [], d = this.pletSource ?? Jf(n, l), f = u.length ? (await d.list()).filter((p) => u.includes(p.name)) : [], y = JSON.stringify([c == null ? void 0 : c.plugin, u, f]);
    if (r !== b(this, mt) || y === b(this, on)) return;
    if (P(this, ce, Wr).call(this), c) {
      const p = document.createElement("div");
      this.body.replaceChildren(p);
      const v = await Nf(p, {
        client: n,
        instance: i,
        pluginlets: u,
        source: { note: d.note, list: async () => f, url: (m) => d.url(m) }
      });
      if (r !== b(this, mt)) {
        v.destroy();
        return;
      }
      O(this, an, v), P(this, ce, Ki).call(this);
    } else this.status.textContent = P(this, ce, zr).call(this, "card.noInstance", { name: i ?? "" });
    O(this, on, y);
  } catch (o) {
    if (r !== b(this, mt)) return;
    P(this, ce, Wr).call(this), this.status.textContent = String((o == null ? void 0 : o.message) ?? o);
  }
};
const mh = `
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
  return e.attachShadow({ mode: "open" }), e.shadowRoot.innerHTML = `<style>${mh}</style>
    <div class="hd"></div><div class="body"></div>`, e.shadowRoot.querySelector(".hd").textContent = t || "", e.shadowRoot.querySelector(".body");
}
const bh = (e, t) => e.config && e.config.title || t, vl = (e) => {
  var t, n;
  return zn(((t = e.config) == null ? void 0 : t.lang) || e.getAttribute("lang") || ((n = globalThis.navigator) == null ? void 0 : n.language));
}, gl = (e) => Array.isArray(e == null ? void 0 : e.undelivered) ? e.undelivered : [];
function xl(e) {
  return e == null ? { kind: "none", label: "—", color: "#bbb" } : e <= -99e4 ? { kind: "sys", label: "SYS", color: "#c084fc" } : e > 0 ? { kind: "ok", label: e > 1 ? `OK${e}` : "OK", color: "var(--xi-ok,#3ad17a)" } : e < 0 ? { kind: "ng", label: e < -1 ? `NG${-e}` : "NG", color: "var(--xi-ng,#ff5b5b)" } : { kind: "na", label: "NA", color: "var(--xi-warn,#ffb454)" };
}
class vh extends HTMLElement {
  connectedCallback() {
    this.body = _r(this, bh(this, "Verdict")), this.body.style.cssText = "display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center", this.big = document.createElement("div"), this.big.style.cssText = "font-weight:800;font-size:clamp(20px,7vw,72px);line-height:1", this.sub = document.createElement("div"), this.sub.style.cssText = "font-size:12px;color:var(--xi-muted,#aaa);max-width:96%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap", this.lost = document.createElement("div"), this.lost.className = "undelivered", this.lost.hidden = !0, this.body.append(this.big, this.sub, this.lost);
  }
  feed(t) {
    const n = t.result, r = xl(n ? n.code : null), i = gl(n);
    this.lost.hidden = !i.length, this.lost.textContent = i.length ? Fe(vl(this), "card.undelivered", { names: i.join(", ") }) : "", this.lost.title = this.lost.textContent, this.big.textContent = r.label, this.big.style.color = r.color, this.sub.textContent = n && n.msg ? n.msg : "";
  }
}
class yl extends HTMLElement {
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
class gh extends yl {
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
    const r = this.stamps.length, i = r ? Math.max((t - this.stamps[0].time) / 1e3, 1) : this.windowSec, s = r > 1 ? r / i * 60 : 0;
    this.big.textContent = `${s.toFixed(0)} /min`, this.sub.textContent = `${r} in ${this.windowSec}s` + (this.lastCompute != null ? ` · compute ${((o = (a = this.lastCompute).toFixed) == null ? void 0 : o.call(a, 1)) ?? this.lastCompute} ms` : "");
  }
}
class xh extends yl {
  constructor() {
    super(...arguments);
    Q(this, "recent", /* @__PURE__ */ new Map());
  }
  retract(n) {
    const { kind: r, lost: i } = this.recent.get(n) || {};
    i && this.lost--, ["ok", "ng", "na"].includes(r) && this[r]--, this.recent.delete(n), this.feed({});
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
      const o = xl(r.code), l = gl(r).length > 0;
      l && this.lost++, this.recent.set(r.run_id, { kind: o.kind, lost: l }), this.recent.size > 512 && this.recent.delete(this.recent.keys().next().value), o.kind === "ok" ? this.ok++ : o.kind === "ng" ? this.ng++ : o.kind === "na" && (this.na = (this.na || 0) + 1);
    }
    const i = this.ok + this.ng, s = i ? 100 * this.ok / i : 0;
    this.big.textContent = `${s.toFixed(1)}%`, this.big.style.color = s >= (((a = this.config) == null ? void 0 : a.warn) ?? 95) ? "var(--xi-ok,#3ad17a)" : "var(--xi-warn,#ffb454)", this.sub.textContent = `OK ${this.ok} / NG ${this.ng}` + (this.na ? ` · NA ${this.na}` : ""), this.miss.hidden = !this.lost, this.miss.textContent = this.lost ? Fe(vl(this), "card.undeliveredRuns", { n: this.lost }) : "";
  }
}
class yh extends HTMLElement {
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
      const i = r.max_parallel || 1, s = r.running || 0;
      this.peak[r.name] = Math.max(this.peak[r.name] || 0, s);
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
      if (a.name.textContent = `${r.name}  ${s}/${i}`, a.name.style.color = s >= i ? "var(--xi-ok,#3ad17a)" : s > 0 ? "#9ad" : "#bbb", a.meta.textContent = `q ${r.queue_now ?? 0} · drop ${r.dropped ?? 0} · peak ${this.peak[r.name]}`, a.cells.length !== i) {
        a.bar.replaceChildren(), a.cells = [];
        for (let o = 0; o < i; o++) {
          const l = document.createElement("div");
          l.style.cssText = "flex:1 1 0;border-radius:3px;border:1px solid var(--xi-border,#444);min-width:6px", a.bar.appendChild(l), a.cells.push(l);
        }
      }
      a.cells.forEach((o, l) => {
        o.style.background = l < s ? "var(--xi-ok,#3ad17a)" : "#1a1a1a";
      });
    }
  }
}
class wh extends HTMLElement {
  connectedCallback() {
    var r, i, s;
    if (this.map) return;
    const t = ((r = this.config) == null ? void 0 : r.lang) || this.getAttribute("lang") || "", n = zn(t || globalThis.navigator && navigator.language);
    this.body = _r(this, ((i = this.config) == null ? void 0 : i.title) || Fe(n, "hmi.card")), this.body.style.padding = "0", this.map = document.createElement("xi-step-map"), (s = this.config) != null && s.sink && this.map.setAttribute("sink", this.config.sink), t && this.map.setAttribute("lang", t), this.body.appendChild(this.map), this._client && (this.map.client = this._client);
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
const wl = {
  verdict: vh,
  throughput: gh,
  yield: xh,
  groups: yh,
  steps: wh,
  value: uh,
  image: ml,
  table: dh,
  settings: ph
};
for (const [e, t] of Object.entries(wl)) customElements.define(`xi-card-${e}`, t);
const Cs = (e) => !!(e && e.card), vn = (e) => !!(e && (e.dir === "row" || e.dir === "col") && Array.isArray(e.children) && e.children.length >= 1), kt = (e) => !!(e && Array.isArray(e.tabs) && e.tabs.length >= 1 && e.tabs.every((t) => t && t.child)), kr = () => ({ type: "verdict", bind: {}, config: { title: "(empty)" } });
function Ss(e) {
  const t = e.children.length;
  return (Array.isArray(e.weights) && e.weights.length === t ? e.weights.slice() : Array(t).fill(1)).map((r) => typeof r == "number" && r > 0 ? r : 1);
}
function _h(e) {
  const t = Ss(e), n = t.reduce((r, i) => r + i, 0) || 1;
  return t.map((r) => r / n);
}
function _l(e, t) {
  return kt(e) ? e.tabs[t].child : e.children[t];
}
function kh(e, t, n) {
  if (kt(e)) {
    const i = e.tabs.slice();
    return i[t] = { ...i[t], child: n }, { ...e, tabs: i };
  }
  const r = e.children.slice();
  return r[t] = n, { ...e, children: r };
}
function ti(e, t, n = []) {
  if (Cs(e)) {
    t(e.card, n);
    return;
  }
  vn(e) ? e.children.forEach((r, i) => ti(r, t, [...n, i])) : kt(e) && e.tabs.forEach((r, i) => ti(r.child, t, [...n, i]));
}
function jh(e) {
  let t = 0;
  return ti(e, () => t++), t;
}
function Eh(e, t) {
  let n = e;
  for (const r of t)
    if (vn(n) || kt(n)) n = _l(n, r);
    else return;
  return n;
}
function tt(e, t, n) {
  if (t.length === 0) return n(e);
  const [r, ...i] = t;
  return kh(e, r, tt(_l(e, r), i, n));
}
function zh(e, t, n, r = kr()) {
  return tt(e, t, (i) => ({ dir: n === "col" ? "col" : "row", children: [i, { card: r }], weights: [1, 1] }));
}
function Wh(e, t, n, r = kr()) {
  if (n = n === "col" ? "col" : "row", t.length === 0) return { dir: n, children: [e, { card: r }], weights: [1, 1] };
  const i = t.slice(0, -1), s = t[t.length - 1], a = Eh(e, i);
  return vn(a) && a.dir === n ? tt(e, i, (o) => {
    const l = o.children.slice();
    l.splice(s + 1, 0, { card: r });
    const c = Ss(o);
    return c.splice(s + 1, 0, c[s]), { ...o, children: l, weights: c };
  }) : tt(e, t, (o) => ({ dir: n, children: [o, { card: r }], weights: [1, 1] }));
}
function Hh(e, t) {
  if (t.length === 0) return { card: kr() };
  const n = t.slice(0, -1), r = t[t.length - 1];
  return tt(e, n, (i) => {
    if (!vn(i)) return i;
    const s = i.children.filter((o, l) => l !== r), a = Ss(i).filter((o, l) => l !== r);
    return s.length === 1 ? s[0] : { ...i, children: s, weights: a };
  });
}
function qh(e, t, n) {
  return tt(e, t, () => ({ card: n }));
}
function Uh(e, t, n) {
  return tt(e, t, (r) => vn(r) ? { ...r, weights: n.slice() } : r);
}
function Vh(e, t) {
  return tt(e, t, (n) => ({ tabs: [{ name: "Page 1", child: n }, { name: "Page 2", child: { card: kr() } }], active: 0 }));
}
function Xh(e, t, n, r = { card: kr() }) {
  return tt(e, t, (i) => kt(i) ? { ...i, tabs: [...i.tabs, { name: n || `Page ${i.tabs.length + 1}`, child: r }], active: i.tabs.length } : i);
}
function Gh(e, t, n) {
  return tt(e, t, (r) => {
    if (!kt(r)) return r;
    const i = r.tabs.filter((s, a) => a !== n);
    return i.length === 1 ? i[0].child : { ...r, tabs: i, active: Math.max(0, Math.min(r.active || 0, i.length - 1)) };
  });
}
function Yh(e, t, n, r) {
  return tt(e, t, (i) => kt(i) ? { ...i, tabs: i.tabs.map((s, a) => a === n ? { ...s, name: r } : s) } : i);
}
function Kh(e, t, n) {
  return tt(e, t, (r) => kt(r) ? { ...r, active: n } : r);
}
function ya(e, t = "root") {
  return Cs(e) ? e.card.type || e.card.contribution ? [] : [`${t}: leaf has no card.type`] : vn(e) ? e.children.flatMap((n, r) => ya(n, `${t}.${r}`)) : kt(e) ? e.tabs.flatMap((n, r) => ya(n.child, `${t}.${n.name || r}`)) : [`${t}: node is not a leaf {card}, split {dir,children}, or tabs {tabs}`];
}
function Th(e) {
  var n, r;
  const t = e.filter((i) => i.plugin === "expose");
  return ((n = t.find((i) => i.name === "expose")) == null ? void 0 : n.name) ?? ((r = t[0]) == null ? void 0 : r.name) ?? "expose";
}
function Jh(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Map(t.map((s) => {
    var a;
    return [s.name, (a = s.contributes) == null ? void 0 : a.cards];
  })), i = Th(e);
  for (const { name: s, plugin: a } of e) {
    const o = r.get(a);
    if (Array.isArray(o))
      for (const l of o) {
        const c = l == null ? void 0 : l.source;
        if (!["value", "image", "table"].includes(l == null ? void 0 : l.kind) || typeof l.id != "string" || !l.id || typeof l.title != "string" || !(typeof (c == null ? void 0 : c.channel) == "string" && c.channel || typeof (c == null ? void 0 : c.key) == "string" && c.key)) continue;
        const u = typeof c.channel == "string" && c.channel ? c.channel.replaceAll("{instance}", () => s) : s;
        n.set(s + "/" + l.id, {
          type: l.kind,
          config: { title: l.title },
          bind: { ...c, channel: u, instance: s, sink: c.sink || i }
        });
      }
  }
  return n;
}
function Zh(e, t) {
  const n = /* @__PURE__ */ new Set();
  ti(e.layout, (i) => n.add(i.contribution));
  const r = Array.isArray(e.contributions) ? e.contributions : t.keys();
  return [...new Set(r)].filter((i) => t.has(i) && !n.has(i)).map((i) => t.get(i));
}
function Qh(e, { client: t, dashboard: n, pollStatsMs: r = 200 }) {
  const i = e.ownerDocument || globalThis.document, s = globalThis.requestAnimationFrame || ((h) => setTimeout(h, 16)), a = { run_id: -1, compute_ms: null, status: null, result: null, groups: [] };
  let o = [], l = 0;
  function c() {
    l || (l = s(() => {
      l = 0;
      for (const h of o)
        try {
          h.feed(a);
        } catch {
        }
    }));
  }
  function u(h) {
    const g = wl[h.type], x = i.createElement(g ? `xi-card-${h.type}` : "div");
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
    const x = i.createElement("div");
    x.style.cssText = "display:flex;flex-direction:column;min-width:0;min-height:0;width:100%;height:100%";
    const _ = i.createElement("div");
    _.style.cssText = "display:flex;gap:2px;flex:0 0 auto;align-items:center;padding:2px 2px 0;overflow:auto";
    const k = i.createElement("div");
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
      const A = i.createElement("div");
      A.style.cssText = "padding:4px 11px;cursor:pointer;border-radius:6px 6px 0 0;border:1px solid #333;border-bottom:none;font:12px system-ui,sans-serif", A.textContent = T.name || `Page ${S + 1}`, A.onclick = () => {
        g = S, $(), d();
      }, C.push(A), _.appendChild(A);
      const M = y(T.child);
      M.style.cssText += ";position:absolute;inset:0;min-width:0;min-height:0;border:1px solid #333;border-radius:0 6px 6px 6px;overflow:hidden", M.dataset.disp = M.style.display, E.push(M), k.appendChild(M);
    }), $(), x.append(_, k), x;
  }
  function y(h) {
    if (Cs(h)) return u(h.card);
    if (kt(h)) return f(h);
    if (!vn(h)) {
      const k = i.createElement("div");
      return k.textContent = "bad layout node", k.style.color = "#f88", k;
    }
    const g = h.dir === "col", x = i.createElement("div");
    x.style.cssText = `display:flex;flex-direction:${g ? "column" : "row"};min-width:0;min-height:0;width:100%;height:100%`;
    const _ = _h(h);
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
  const v = (h) => {
    var g;
    for (const x of o) (g = x.excludeRun) == null || g.call(x, h.detail);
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
const ep = [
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
], Ch = {
  controls: Gi,
  "live-view": nh,
  overlay: eh
}, Sh = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  PLUGINLET_UI: Ch
}, Symbol.toStringTag, { value: "Module" }));
export {
  uf as BUSY_CLOSE_CODE,
  wl as CARDS,
  va as COLORMAPS,
  Ef as CONTROL_TAGS,
  Es as PLET_HOST_VERSION,
  cl as RENDERERS,
  Go as STEPS_CHANNEL,
  Ih as SeatModel,
  Zd as StepModel,
  zi as TOOLS,
  ep as XI_COMPONENTS,
  Oh as XiClient,
  Wh as addSibling,
  Xh as addTab,
  Zh as appendedCards,
  Jf as backendPletSource,
  jh as countLeaves,
  pf as createVsCodeApi,
  Xo as decodeXEX1,
  ud as describeOverlay,
  ti as eachLeaf,
  kr as emptyCard,
  Th as exposeSink,
  Eh as getNode,
  Hf as heatmapRGBA,
  yd as hitTestOverlay,
  Wf as imageRGBA,
  Tf as inferDescriptor,
  Lh as installVsCodeShim,
  Cs as isLeaf,
  vn as isSplit,
  kt as isTabs,
  zn as langOf,
  Fh as listPletSource,
  Vs as makeTool,
  Qh as mountDashboard,
  Nf as mountInstancePanel,
  nh as mountLiveView,
  eh as mountOverlayLayer,
  la as mountPanel,
  Ph as mountParamPanel,
  _f as mountPluginlets,
  Gi as mountSchema,
  ll as normalize,
  dd as overlayDrawOps,
  Fo as overlayFromFrame,
  Vf as overlayOps,
  Cf as paramsToControls,
  Xd as parseStepTrace,
  Kf as pickRenderer,
  qf as profilePoints,
  Jh as projectCards,
  ul as readAsset,
  ol as readScalars,
  Mh as registerDrawHook,
  Bh as registerTeachPanelDemo,
  $h as registerTool,
  vf as registerWidget,
  Hh as removePane,
  Gh as removeTab,
  Yh as renameTab,
  Dh as renderDescriptor,
  Kh as setActive,
  qh as setCard,
  Uh as setWeights,
  zh as splitLeaf,
  Xf as tableRows,
  Yd as traceFromFrame,
  Rh as unregisterWidget,
  ya as validate,
  _h as weightsOf,
  Vh as wrapInTabs,
  Fe as xiT
};
