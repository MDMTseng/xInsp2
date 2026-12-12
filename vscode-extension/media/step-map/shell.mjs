//
// shell.mjs — the step map webview's HTML shell (P2b). Used by
// src/stepMapPanel.ts (real panel) and test/step_map_shots.mjs (screenshots),
// so both render the same document. CSP: nonce'd script only; inline style
// attributes are allowed for node positions. Owner: P2b.
//
/** The webview shell. CSP: nonce'd script only; inline style attributes for positions. */
/** @param {{cspSource: string, nonce: string, cssUri: string, jsUri: string}} o */
export function renderStepMapHtml(o) {
    const csp = [`default-src 'none'`, `img-src ${o.cspSource} data:`, `style-src ${o.cspSource} 'unsafe-inline'`,
        `font-src ${o.cspSource}`, `script-src 'nonce-${o.nonce}'`].join('; ');
    return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Step Map</title>
<link rel="stylesheet" href="${o.cssUri}">
</head>
<body>
<div id="app">
  <header id="bar" aria-label="步驟地圖工具列"></header>
  <div id="banner" role="status"></div>
  <div id="mapbox">
    <section id="mapwrap" aria-label="程式地圖" tabindex="-1">
      <div id="sizer"><div id="map">
        <div id="frames"></div>
        <svg id="route" aria-hidden="true"></svg>
        <div id="notes"></div>
        <div id="nodes"></div>
      </div></div>
    </section>
    <div id="empty"></div>
    <div id="mapctl" role="toolbar" aria-label="縮放">
      <button data-z="out" title="縮小（-）" aria-label="縮小">−</button>
      <button data-z="one" class="zl" title="100%">100%</button>
      <button data-z="in" title="放大（+）" aria-label="放大">+</button>
      <button data-z="fit" title="符合視窗（0）">適合</button>
    </div>
  </div>
  <section id="replay" aria-label="執行重播" hidden>
    <div class="ctl">
      <b>重播</b>
      <button id="play" title="播放 / 暫停（空白鍵）">▶</button>
      <button data-nav="prev" title="上一步（←）" aria-label="上一步">‹</button>
      <button data-nav="next" title="下一步（→）" aria-label="下一步">›</button>
      <span class="sep"></span>
      <button data-nav="iterPrev" title="上一輪的開頭（Ctrl+←）">⇤ 輪</button>
      <button data-nav="iterNext" title="下一輪的開頭（Ctrl+→）">輪 ⇥</button>
      <button data-nav="samePrev" title="同一步驟的上一輪（Shift+←）">◁ 同步驟</button>
      <button data-nav="sameNext" title="同一步驟的下一輪（Shift+→）">同步驟 ▷</button>
      <button data-nav="ngPrev" title="上一個 NG（Shift+N）">◁ NG</button>
      <button data-nav="ngNext" title="下一個 NG（N）">NG ▷</button>
      <span id="pos"></span>
      <span id="tzoom" class="muted"></span>
      <button id="wmode" title="時間條寬度：依耗時或等寬">寬度：時間</button>
      <button id="exit" title="結束重播（Esc）">結束重播</button>
    </div>
    <div id="track" tabindex="0" role="slider" aria-label="重播位置"></div>
  </section>
  <div id="split" role="separator" aria-orientation="horizontal" aria-label="調整細節區高度" title="拖動調整細節區高度"></div>
  <section id="details" aria-label="步驟細節"></section>
</div>
<div id="live" class="sr" aria-live="polite"></div>
<dialog id="dlg"><div class="dh"><b id="dlgT"></b><span style="flex:1"></span><button id="dlgX">關閉</button></div><pre id="dlgP"></pre></dialog>
<script nonce="${o.nonce}" src="${o.jsUri}"></script>
</body>
</html>`;
}

