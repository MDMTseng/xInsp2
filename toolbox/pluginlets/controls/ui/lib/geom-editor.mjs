import { drag, fields, identity, layout, poseFor, valid } from "./geometry.mjs";

// A controls widget. The host supplies a decoded live frame and registers
// xi-overlay-layer. No dependency on a particular transport or viewer.
export function geomEditor(node, {doc, client, instance, state, pushDef}) {
  const path = node.bind.split(".");
  const read = () => path.reduce((v,k) => v[k], state);
  const el = doc.createElement("section");
  el.className = "xi-geom";
  const root = el.attachShadow({mode:"open"});
  root.innerHTML = `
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
  const find = selector => root.querySelector(selector);
  const stage = find(".stage"), canvas = find("canvas"), layer = find("xi-overlay-layer");
  const badge = find("output"), message = find("[role=alert]");
  const handles = new Map(), inputs = new Map();
  let g = read(), frame, pending, gesture, map = identity;
  const follow = node.follow ?? g.follow, target = node.target ?? g.target ?? "frame";
  find("strong").textContent = node.label || node.bind;
  find("span").textContent = target + " · " + g.shape;
  const NO_POSE = "Not following: no pose";
  const NO_POSE_TIP = "No usable pose for this image: the ROI is drawn and edited in raw image coordinates.";
  badge.textContent = follow ? NO_POSE : "Waiting for image";
  if (follow) badge.title = NO_POSE_TIP;
  find(".space").textContent = follow ? "Template pixels" : "Image pixels";
  badge.toggleAttribute("data-warning",!!follow);
  const scale = () => stage.getBoundingClientRect().width / frame.projection.w;
  const position = e => {
    const box = stage.getBoundingClientRect();
    return [(e.clientX-box.left)/scale()-.5,(e.clientY-box.top)/scale()-.5];
  };

  function commit(next) {
    if (valid(next)) {
      g = next;
      const patch = (obj,i) => i === path.length ? g :
        {...obj, [path[i]]:patch(obj[path[i]],i+1)};
      const key = path[0];
      const submitted = patch(state[key],1);
      pushDef(key,submitted).then(async ok => {
        if (ok || state[key] !== submitted) return;
        message.textContent = "Could not save geometry.";
        const saved = await client.getInstanceDef(instance).catch(() => null);
        if (saved && state[key] === submitted) {
          state[key] = saved[key];
          g = read();
          render(g);
        }
      });
      message.textContent = "";
    } else message.textContent = "Invalid geometry. Check dimensions and vertices.";
    render(g);
  }

  const poly = g.shape === "poly";
  find(".numbers").classList.toggle("poly",poly);
  let vertex;
  for (const k of poly ? g.pts.keys() : fields[g.shape]) {
    const label = doc.createElement("label"), input = doc.createElement("input");
    label.textContent = poly ? "xy"[k%2]+Math.floor(k/2) : k === "a" ? "a (rad)" : k;
    input.type = "number";
    input.step = "any";
    input.addEventListener("change", () => {
      const next = {...g};
      if (poly) { next.pts = [...g.pts]; next.pts[k] = input.valueAsNumber; }
      else next[k] = input.valueAsNumber;
      commit(next);
      input.value = String(poly ? g.pts[k] : g[k]);
    });
    label.append(input);
    if (poly && k%2 === 0) {
      vertex = doc.createElement("div");
      vertex.className = "vertex";
      find(".numbers").append(vertex);
    }
    (poly ? vertex : find(".numbers")).append(label);
    inputs.set(k,input);
  }

  function handle(id) {
    const button = doc.createElement("button");
    button.type = "button";
    button.dataset.handle = id;
    button.title = id;
    button.setAttribute("aria-label", "ROI " + id);
    button.onpointerdown = e => {
      if (gesture || e.button !== 0) return;
      button.setPointerCapture(e.pointerId);
      gesture = { pointer:e.pointerId, start:position(e) };
    };
    const preview = e => drag(g,id,gesture.start,position(e),map);
    button.onpointermove = e => {
      if (gesture?.pointer === e.pointerId) render(preview(e));
    };
    button.onpointerup = button.onpointercancel = button.onlostpointercapture = e => {
      if (gesture?.pointer !== e.pointerId) return;
      const next = e.type === "pointerup" ? preview(e) : g;
      gesture = null;
      if (next !== g) commit(next);
      else render(g);
      if (pending) show(pending);
    };
    button.onkeydown = e => {
      const delta = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
      if (!delta || gesture) return;
      e.preventDefault();
      const p = layout(g,map,scale()).handles[id];
      commit(drag(g,id,p,[p[0]+delta[0],p[1]+delta[1]],map));
    };
    stage.append(button);
    handles.set(id,button);
    return button;
  }

  function render(value) {
    // Image refreshes must leave an in-progress numeric edit alone.
    for (const [k,input] of inputs) {
      if (root.activeElement !== input || gesture)
        input.value = String(Number((poly ? value.pts[k] : value[k]).toFixed(6)));
    }
    if (!frame || !scale()) return;
    const {points,handles:positions,stem} = layout(value,map,scale());
    const {w,h} = frame.projection;
    const prims = [];
    const line = (pts,closed) => prims.push({k:"polyline",id:"edit",role:"roi",layer:"edit",
      pts,closed,style:{stroke:"#46e5fc",width:2}});
    if (points.length > 1) line(points.flat(),value.shape !== "line");
    if (stem) line(stem,false);
    layer.overlay = {meta:{layers:[{id:"edit"}]},groups:[{target:"img",w,h,prims}]};
    for (const [id,[x,y]] of Object.entries(positions)) {
      const b = handles.get(id) || handle(id);
      b.style.left = (x+.5)*100/w+"%";
      b.style.top = (y+.5)*100/h+"%";
    }
  }

  // Freeze pixels and transform together throughout a drag. Adopt only the
  // newest pending frame after release (including a frame with no pose).
  function show(f) {
    if (gesture) { pending = f; return; }
    pending = null;
    frame = f;
    const {w,h,crop = {x:0,y:0,w,h}} = f.projection;
    stage.hidden = false;
    stage.style.aspectRatio = w+"/"+h;
    canvas.width = f.image.width;
    canvas.height = f.image.height;
    Object.assign(canvas.style,{left:100*crop.x/w+"%",top:100*crop.y/h+"%",
      width:100*crop.w/w+"%",height:100*crop.h/h+"%"});
    canvas.getContext("2d").drawImage(f.image,0,0);
    const pose = poseFor({follow,target},f.values,f.key);
    map = pose || identity;
    badge.toggleAttribute("data-warning",!!follow && !pose);
    badge.textContent = !follow ? "Fixed" : pose ? "Following " + follow : NO_POSE;
    badge.title = follow && !pose ? NO_POSE_TIP : "";
    render(g);
  }
  const resize = new ResizeObserver(() => { if (!gesture) render(g); });
  resize.observe(stage);
  const off = client.onLiveFrame?.(instance, f => {
    const source = f.values["plet/xi.overlay/meta"]?.settings?.target;
    if (f.key === target || (f.key === "img" && (!source || source === target))) show(f);
  });
  render(g);
  return { el, update() { if (!gesture) { g = read(); render(g); } },
    destroy() { off?.(); resize.disconnect(); } };
}
