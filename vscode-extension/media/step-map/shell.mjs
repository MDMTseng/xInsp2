//
// shell.mjs — the step map webview's HTML shell (P2b). Used by
// src/stepMapPanel.ts (real panel) and test/step_map_shots.mjs (screenshots),
// so both render the same document. CSP: nonce'd script only; inline style
// attributes are allowed for node positions. Owner: P2b.
//
import { t } from '../../../ui-components/src/step-i18n.mjs';

/**
 * Every translatable shell string carries its key (D14): `data-i18n` (text),
 * `data-i18n-title`, `data-i18n-aria` (aria-label). The page is rendered in
 * `o.lang`; panel.mjs `applyShellLang()` re-applies the keys on a `lang` message.
 */
const ATTR = { text: 'data-i18n', title: 'data-i18n-title', aria: 'data-i18n-aria' };
export const SHELL_I18N_ATTRS = ATTR;

/** The webview shell. CSP: nonce'd script only; inline style attributes for positions. */
/** @param {{cspSource: string, nonce: string, cssUri: string, jsUri: string, lang?: string}} o */
export function renderStepMapHtml(o) {
    const lang = o.lang || 'zh-TW';
    const T = (k) => t(lang, k).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    // i18n attributes: x = text key, ti = title key, ar = aria-label key
    const I = ({ x, ti, ar }) => [x && `${ATTR.text}="${x}"`, ti && `${ATTR.title}="${ti}" title="${T(ti)}"`, ar && `${ATTR.aria}="${ar}" aria-label="${T(ar)}"`].filter(Boolean).join(' ');
    const csp = [`default-src 'none'`, `img-src ${o.cspSource} data:`, `style-src ${o.cspSource} 'unsafe-inline'`,
        `font-src ${o.cspSource}`, `script-src 'nonce-${o.nonce}'`].join('; ');
    return `<!DOCTYPE html>
<html lang="${lang === 'en' ? 'en' : 'zh-Hant'}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${T('panel.title')}</title>
<link rel="stylesheet" href="${o.cssUri}">
</head>
<body data-lang="${lang}">
<div id="app">
  <header id="bar" ${I({ ar: 'shell.bar' })}></header>
  <div id="banner" role="status"></div>
  <div id="mapbox">
    <section id="mapwrap" ${I({ ar: 'shell.map' })} tabindex="-1">
      <div id="sizer"><div id="map">
        <div id="frames"></div>
        <svg id="route" aria-hidden="true"></svg>
        <div id="notes"></div>
        <div id="nodes"></div>
      </div></div>
    </section>
    <div id="empty"></div>
    <div id="mapctl" role="toolbar" ${I({ ar: 'shell.zoom' })}>
      <button data-z="out" ${I({ ti: 'shell.zoomOutTip', ar: 'shell.zoomOut' })}>−</button>
      <button data-z="one" class="zl" title="100%">100%</button>
      <button data-z="in" ${I({ ti: 'shell.zoomInTip', ar: 'shell.zoomIn' })}>+</button>
      <button data-z="fit" ${I({ x: 'shell.fit', ti: 'shell.fitTip' })}>${T('shell.fit')}</button>
    </div>
  </div>
  <section id="replay" ${I({ ar: 'shell.replay' })} hidden>
    <div class="ctl">
      <b ${I({ x: 'shell.replayLabel' })}>${T('shell.replayLabel')}</b>
      <button id="play" ${I({ ti: 'shell.play' })}>▶</button>
      <button data-nav="prev" ${I({ ti: 'shell.prevTip', ar: 'shell.prev' })}>‹</button>
      <button data-nav="next" ${I({ ti: 'shell.nextTip', ar: 'shell.next' })}>›</button>
      <span class="sep"></span>
      <button data-nav="iterPrev" ${I({ x: 'shell.iterPrev', ti: 'shell.iterPrevTip' })}>${T('shell.iterPrev')}</button>
      <button data-nav="iterNext" ${I({ x: 'shell.iterNext', ti: 'shell.iterNextTip' })}>${T('shell.iterNext')}</button>
      <button data-nav="samePrev" ${I({ x: 'shell.samePrev', ti: 'shell.samePrevTip' })}>${T('shell.samePrev')}</button>
      <button data-nav="sameNext" ${I({ x: 'shell.sameNext', ti: 'shell.sameNextTip' })}>${T('shell.sameNext')}</button>
      <button data-nav="ngPrev" ${I({ ti: 'shell.ngPrevTip' })}>◁ NG</button>
      <button data-nav="ngNext" ${I({ ti: 'shell.ngNextTip' })}>NG ▷</button>
      <span id="pos"></span>
      <span id="tzoom" class="muted"></span>
      <button id="wmode" ${I({ ti: 'shell.wmodeTip' })}>${T('replay.wTime')}</button>
      <button id="exit" ${I({ x: 'shell.exit', ti: 'shell.exitTip' })}>${T('shell.exit')}</button>
    </div>
    <div id="track" tabindex="0" role="slider" ${I({ ar: 'shell.track' })}></div>
  </section>
  <div id="split" role="separator" aria-orientation="horizontal" ${I({ ti: 'shell.splitTip', ar: 'shell.split' })}></div>
  <section id="details" ${I({ ar: 'shell.details' })}></section>
</div>
<div id="live" class="sr" aria-live="polite"></div>
<dialog id="dlg"><div class="dh"><b id="dlgT"></b><span style="flex:1"></span><button id="dlgX" ${I({ x: 'shell.close' })}>${T('shell.close')}</button></div><pre id="dlgP"></pre></dialog>
<script nonce="${o.nonce}" src="${o.jsUri}"></script>
</body>
</html>`;
}
