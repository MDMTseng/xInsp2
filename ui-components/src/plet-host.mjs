// plet-host.mjs — the client side of xi.plet-host/1 (docs/reference/plet-host.md):
// the version this client implements, the `ctx` a plet's mount(el, ctx) gets, and
// which of the plets that packages brought is used. No DOM, no transport.

export const PLET_HOST_VERSION = "1.0.0";

// "1.2.3-rc.1" → { n: [1, 2, 3], pre: "rc.1" }; null when it is not a version.
function parseVersion(text) {
  const m = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(String(text ?? "").trim());
  return m && { n: [+m[1], +m[2], +m[3]], pre: m[4] };
}
const cmp = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];

/** Order two versions (a release comes after its pre-releases; an invalid one first). */
export function compareVersions(a, b) {
  const x = parseVersion(a), y = parseVersion(b);
  if (!x || !y) return (x ? 1 : 0) - (y ? 1 : 0);
  const d = cmp(x.n, y.n);
  if (d || x.pre === y.pre) return d;
  if (!x.pre || !y.pre) return x.pre ? -1 : 1;
  return x.pre.localeCompare(y.pre, "en", { numeric: true });
}

/**
 * Is `version` in `range`? A range is one or more terms, all of which must hold:
 * `^1.2`, `~1.2`, `>=1.1`, `<2`, `1.2` (= any 1.2.x). Anything malformed is not.
 */
export function satisfies(range, version = PLET_HOST_VERSION) {
  const v = parseVersion(version)?.n;
  const terms = String(range ?? "").trim().split(/\s+/);
  return !!v && terms.every((term) => {
    const m = /^(\^|~|>=|<=|>|<|=)?(\d+)(?:\.(\d+))?(?:\.(\d+))?$/.exec(term);
    if (!m) return false;
    const [major, minor, patch] = [m[2], m[3], m[4]].map((x) => (x === undefined ? undefined : +x));
    const floor = [major, minor ?? 0, patch ?? 0];
    const nextMinor = minor === undefined ? [major + 1, 0, 0] : [major, minor + 1, 0];
    const next = patch === undefined ? nextMinor : [major, minor, patch + 1];   // first version after the term
    switch (m[1]) {
      case ">=": return cmp(v, floor) >= 0;
      case ">": return cmp(v, next) >= 0;
      case "<": return cmp(v, floor) < 0;
      case "<=": return cmp(v, next) < 0;
      case "~": return cmp(v, floor) >= 0 && cmp(v, nextMinor) < 0;
      case "^": return cmp(v, floor) >= 0 && cmp(v, major ? [major + 1, 0, 0] : nextMinor) < 0;
      default: return cmp(v, floor) >= 0 && cmp(v, next) < 0;
    }
  });
}

const body = (r) => {       // an exchange reply may arrive as JSON text
  if (typeof r !== "string") return r;
  try { return JSON.parse(r); } catch { return r; }
};

/** The `ctx` of xi.plet-host/1. `client` is an XiClient or anything with the same calls. */
export function createPletContext({ client, instance }) {
  return Object.freeze({
    hostApi: PLET_HOST_VERSION,
    instance,
    client: Object.freeze({
      getInstanceDef: async (name) => body(await client.getInstanceDef(name)),
      setInstanceDef: (name, def) => client.setInstanceDef(name, def),
      exchangeInstance: async (name, cmd) =>
        body(await (client.exchangeInstance ? client.exchangeInstance(name, cmd) : client.exchange(name, cmd))),
    }),
  });
}

/**
 * Sort what packages brought by plet name.
 * entries: [{ name, version, pletApi, package, error? }] (see plet-source.mjs).
 * Returns Map name → { candidates, problems, warning }: `candidates` is what this host
 * can load, highest version first; `problems` says why the others are not; `warning`
 * is set when there is a choice.
 */
export function resolvePlets(entries, hostVersion = PLET_HOST_VERSION) {
  const plets = new Map();
  for (const e of entries) {
    if (!plets.has(e.name)) plets.set(e.name, { candidates: [], problems: [], warning: "" });
    const p = plets.get(e.name);
    const why = e.error
      || (!e.pletApi && "it does not say which host API it needs (pletApi)")
      || (!satisfies(e.pletApi, hostVersion) && `needs host API ${e.pletApi}, this client has ${hostVersion}`);
    if (why) p.problems.push(sentence(`${label(e)}: ${why}`));
    else p.candidates.push(e);
  }
  for (const p of plets.values()) {
    const c = p.candidates;
    c.sort((a, b) => compareVersions(b.version, a.version));   // stable: equal versions keep package order
    if (c.length > 1)
      p.warning = `More than one package brings the plet "${c[0].name}". Using ${label(c[0])}; not used: ${c.slice(1).map(label).join(", ")}.`;
  }
  return plets;
}

export const sentence = (text) => String(text).replace(/[.\s]*$/, ".");
export const label = (e) => `${e.name}${e.version ? " " + e.version : ""}${e.package ? ` (package ${e.package})` : ""}`;
