// All operations on the definition take place in template pixels.
export const identity = [1, 0, 0, 0, 1, 0];
export function apply([a,b,c,d,e,f], [x,y]) {
  return [a*x+b*y+c, d*x+e*y+f];
}
export function invert(m) {
  if (!Array.isArray(m) || m.length !== 6 || !m.every(Number.isFinite)) return null;
  const [a,b,c,d,e,f] = m, det = a*e-b*d;
  if (!det || !Number.isFinite(det)) return null;
  const inv = [e/det,-b/det,(b*f-e*c)/det,-d/det,a/det,(d*c-a*f)/det];
  return inv.every(Number.isFinite) ? inv : null;
}

// Prefer the named pack entries. roi_measure projects the same validated map
// into the template group of the live frame, alongside its binding metadata.
export function poseFor({follow, target = "frame"}, values, key) {
  if (!follow || values.$fault) return null;
  const prefix = "pose/" + follow + "/";
  let map;
  if (Object.keys(values).some(k => k.startsWith(prefix))) {
    if (values[prefix+"ok"] !== true || values[prefix+"target"] !== target ||
        typeof values[prefix+"ref"] !== "string" || !values[prefix+"ref"] || !Number.isFinite(values[prefix+"score"])) return null;
    map = values[prefix+"to_cur"];
  } else {
    const settings = values["plet/xi.overlay/meta"]?.settings;
    if (settings?.follow !== follow || settings.target !== target) return null;
    const groups = values["plet/xi.overlay/draw"];
    if (!Array.isArray(groups)) return null;
    map = groups.find(g => g?.target === key &&
      g.space?.id === "template" && g.space.parent === key)?.space.to_parent;
  }
  return invert(map) ? map : null;
}

export const fields = {
  rect: ["x","y","w","h"], rrect: ["cx","cy","w","h","a"],
  circle: ["cx","cy","r"], line: ["x0","y0","x1","y1"], point: ["x","y"]
};
export function valid(g) {
  if (g.shape === "poly") {
    const p = g.pts;
    if (p.length < 6 || p.length % 2 || !p.every(Number.isFinite)) return false;
    let area = 0;
    for (let i=0, j=p.length-2; i<p.length; j=i, i+=2)
      area += p[j]*p[i+1]-p[i]*p[j+1];
    return Number.isFinite(area) && area !== 0;
  }
  if (!fields[g.shape]?.every(k => Number.isFinite(g[k]))) return false;
  if (g.shape === "line") return g.x0 !== g.x1 || g.y0 !== g.y1;
  if (g.shape === "circle") return g.r > 0;
  return g.shape === "point" || (g.w > 0 && g.h > 0);
}

const rotate = ([x,y], a) => [x*Math.cos(a)-y*Math.sin(a), x*Math.sin(a)+y*Math.cos(a)];
const add = ([x,y],[u,v]) => [x+u,y+v];
const sub = ([x,y],[u,v]) => [x-u,y-v];
const mid = ([x,y],[u,v]) => [(x+u)/2,(y+v)/2];
const signs = [[-1,-1],[1,-1],[1,1],[-1,1]];

function vertices(g) {
  switch (g.shape) {
    case "point": return [[g.x,g.y]];
    case "line": return [[g.x0,g.y0],[g.x1,g.y1]];
    case "poly": return Array.from({length:g.pts.length/2}, (_,i) => g.pts.slice(2*i,2*i+2));
    case "circle": return Array.from({length:128}, (_,i) =>
      add([g.cx,g.cy],rotate([g.r,0],Math.PI*i/64)));
    default: {
      const center = g.shape === "rect" ? [g.x+g.w/2,g.y+g.h/2] : [g.cx,g.cy];
      return signs.map(([x,y]) => add(center,rotate([x*g.w/2,y*g.h/2],g.a ?? 0)));
    }
  }
}

// The rotation stem stays a fixed screen length at any zoom.
export function layout(g, map, scale) {
  const points = vertices(g).map(p => apply(map,p));
  const center = g.shape === "circle" || g.shape === "rrect"
    ? apply(map,[g.cx,g.cy])
    : points.reduce(add,[0,0]).map(v => v/points.length);
  const handles = { move:center };
  if (g.shape === "circle") handles.radius = points[0];
  else if (g.shape !== "point") points.forEach((p,i) => handles[i] = p);
  let stem;
  if (g.shape === "rrect") {
    const top = mid(points[0],points[1]), direction = sub(top,center);
    handles.rotate = add(top,direction.map(v => v*26/(scale*Math.hypot(...direction))));
    stem = [...top,...handles.rotate];
  }
  return { points, handles, stem };
}

// from/to are current-image positions. Preserve the grab offset at pointerdown.
export function drag(g, id, from, to, map) {
  if (from[0] === to[0] && from[1] === to[1]) return g;
  const inverse = invert(map);
  const delta = sub(apply(inverse,to),apply(inverse,from));
  const next = {...g};
  if (id === "move") {
    if (g.shape === "poly") next.pts = g.pts.map((v,i) => v+delta[i%2]);
    else for (const k of fields[g.shape]) {
      if (k.includes("x")) next[k] += delta[0];
      if (k.includes("y")) next[k] += delta[1];
    }
  } else if (id === "rotate") {
    const angle = p => {
      const [x,y] = sub(apply(inverse,p),[g.cx,g.cy]);
      return Math.atan2(y,x);
    };
    next.a += angle(to)-angle(from);
  } else if (id === "radius") {
    next.r = Math.hypot(g.r+delta[0],delta[1]);
  } else {
    const i = Number(id), pts = vertices(g), p = add(pts[i],delta);
    if (g.shape === "poly") {
      next.pts = [...g.pts];
      next.pts.splice(2*i,2,...p);
    } else if (g.shape === "line") {
      [next["x"+i],next["y"+i]] = p;
    } else {
      const opposite = pts[(i+2)%4];
      const [w,h] = rotate(sub(p,opposite),-(g.a ?? 0));
      next.w = w*signs[i][0];
      next.h = h*signs[i][1];
      const [x,y] = mid(p,opposite);
      if (g.shape === "rect") { next.x = x-next.w/2; next.y = y-next.h/2; }
      else { next.cx = x; next.cy = y; }
    }
  }
  return valid(next) ? next : g;
}
