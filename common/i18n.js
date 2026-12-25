// ひまつぶし工房：全ゲーム共通の言語設定
// 使い方：<head> で <script src="../common/i18n.js"></script> を読み込み、
//   KoboI18n.add({ en: { '日本語の文': 'English text', ... } });
//   画面の文字は t('日本語の文')、{n} のような差し込みは t('{n} 日目', { n: 3 })。
//   HTML の要素は data-i18n（中身の文字）/ data-i18n-attr="placeholder,aria-label,title" で自動翻訳。
// 原文（日本語）がそのまま辞書の見出しなので、訳が無い文は日本語のまま出る。
// デバッグモード（オーナーだけ。プロフィールの画面から）：全ゲーム全クリアの、べつの保存場所で遊ぶ。ふつうの記録には さわらない。
// どのページも このファイルを 最初に読むので、ここで localStorage を「あたまに kobodbg:: を つけた べつの名前」へ 向けかえる。
// 年れい・勉強ガード・ことば・見た目・音・画面の向き・ニックネームは 本物のまま（勉強ガードは デバッグモードでも そのまま きく）。
// 同期・ランキング・公開プロフィール・フレンド・まなびのリーグは、KoboDebugMode.on を見て 送らない。
(function (w) {
  'use strict';
  var FLAG = 'kobo.dbg', VER = 'kobo.dbgv', PRE = 'kobodbg::', real = null, on = false;
  var PASS = /^(kobo\.(sg|sg\..*|age|dbg|dbgv|lang|theme|audio|nick|dev|guard\..*|reloaded\..*)|kusoge\.[a-z0-9]+\.(ori|gfx)|__kobo_probe)$/;
  try { real = w.localStorage; on = !!real && real.getItem(FLAG) === '1'; } catch (e) {}
  var S = w.Storage && w.Storage.prototype, get = S && S.getItem, set = S && S.setItem, rem = S && S.removeItem, keyAt = S && S.key;
  var name = function (k) { k = String(k); return PASS.test(k) ? k : PRE + k; };
  function mine() { var out = []; for (var i = 0; i < real.length; i++) { var k = keyAt.call(real, i); if (k && k.indexOf(PRE) === 0) out.push(k.slice(PRE.length)); } return out; }
  if (on) {
    var shim = {
      getItem: function (k) { return get.call(real, name(k)); }, setItem: function (k, v) { set.call(real, name(k), String(v)); }, removeItem: function (k) { rem.call(real, name(k)); },
      key: function (i) { var a = mine(); return i >= 0 && i < a.length ? a[i] : null; }, clear: function () { mine().forEach(function (k) { rem.call(real, PRE + k); }); },
    };
    Object.defineProperty(shim, 'length', { get: function () { return mine().length; } });
    try { Object.defineProperty(w, 'localStorage', { configurable: true, enumerable: true, get: function () { return shim; } }); } catch (e) {}
    if (w.localStorage !== shim) { on = false; try { rem.call(real, FLAG); } catch (e) {} } // 向けかえられない ブラウザでは 使わない（ふつうの記録を まもる）
  }
  var url = (function () { try { return document.currentScript.src.replace(/i18n\.js.*$/, 'clear-saves.json'); } catch (e) { return ''; } })();
  var clearAll = function () { mine().forEach(function (k) { rem.call(real, PRE + k); }); };
  function fill() { // 全クリアの状態を 書きこむ（まえの デバッグ用の記録は 消える）
    return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(function (j) {
      clearAll(); try { Object.keys(j.data).forEach(function (k) { set.call(real, PRE + k, j.data[k]); }); set.call(real, VER, j.v); } catch (e) { clearAll(); rem.call(real, VER); throw e; }
    });
  }
  // だれが使えるか：メールアドレスは 書かず、短い しるし（16 ビット）だけ くらべる。ほかの人が たまたま合っても、その人の端末の中だけの ことなので 困らない
  function mark(s) { var h = 2166136261; s = 'kobo-owner:' + String(s || '').trim().toLowerCase(); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 16) ^ h) & 65535; }
  var OWNER = 40733;
  w.KoboDebugMode = {
    on: on, isOwner: function (mail) { return !!mail && mark(mail) === OWNER; }, mark: mark, PASS: PASS, PRE: PRE,
    enter: function () { // はじめて、または 全クリアの中身が 新しくなったときは 入れなおす。それ以外は まえの つづき
      return fetch(url, { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) { return get.call(real, VER) === String(j.v) && mine().length ? null : fill(); }).then(function () { set.call(real, FLAG, '1'); });
    },
    leave: function () { try { rem.call(real, FLAG); } catch (e) {} }, refill: fill,
  };
  if (!on || typeof document === 'undefined') return;
  var badge = function () { // どの画面でも、小さく「デバッグモード」。おせない（ゲームの じゃまを しない）
    if (document.getElementById('koboDbg') || !document.body) return;
    var b = document.createElement('div'), en = document.documentElement.lang === 'en'; b.id = 'koboDbg'; b.textContent = en ? 'DEBUG MODE' : 'デバッグモード';
    b.style.cssText = 'position:fixed;right:0;top:50%;transform:translateY(-50%);writing-mode:vertical-rl;z-index:2147483000;pointer-events:none;background:#b3261e;color:#fff;font:800 9px/1.3 sans-serif;padding:6px 0;border-radius:5px 0 0 5px;opacity:.75';
    document.body.appendChild(b);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', badge); else badge();
})(typeof window !== 'undefined' ? window : globalThis);

(function () {
  'use strict';
  const KEY = 'kobo.lang';
  const LANGS = [{ id: 'ja', name: '日本語' }, { id: 'en', name: 'English' }];
  const dict = { ja: {}, en: {} };
  let lang = 'ja';
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && LANGS.some(l => l.id === saved)) lang = saved;
    else if (!saved && !/^ja\b/i.test(navigator.language || 'ja')) lang = 'en';
  } catch (e) {}
  document.documentElement.lang = lang;

  function fill(s, vars) { return vars ? String(s).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : s; }
  function t(ja, vars) {
    if (lang === 'ja') return fill(ja, vars);
    const v = dict[lang][ja];
    return fill(v == null ? ja : v, vars);
  }
  function add(more) { for (const [l, d] of Object.entries(more || {})) { dict[l] = dict[l] || {}; Object.assign(dict[l], d); } }
  function apply(root) {
    root = root || document;
    if (lang === 'ja') return;
    root.querySelectorAll('[data-i18n]').forEach(el => {
      if (!el.dataset.i18nJa) el.dataset.i18nJa = el.dataset.i18n || el.textContent.trim();
      el.textContent = t(el.dataset.i18nJa);
    });
    root.querySelectorAll('[data-i18n-html]').forEach(el => {
      if (!el.dataset.i18nJa) el.dataset.i18nJa = el.innerHTML.trim();
      const v = dict[lang][el.dataset.i18nJa]; if (v != null) el.innerHTML = v;
    });
    root.querySelectorAll('[data-i18n-attr]').forEach(el => {
      for (const a of el.dataset.i18nAttr.split(',')) { const k = 'i18nJa' + a.replace(/\W/g, ''); if (!el.dataset[k]) el.dataset[k] = el.getAttribute(a) || ''; el.setAttribute(a, t(el.dataset[k])); }
    });
    if (document.title && dict[lang][document.title]) document.title = dict[lang][document.title];
  }
  function set(l) { try { localStorage.setItem(KEY, l); } catch (e) {} location.reload(); }
  // a small language switcher (select element) for menus
  function picker(el) {
    if (!el) return;
    const sel = document.createElement('select');
    sel.setAttribute('aria-label', 'Language / 言語');
    for (const l of LANGS) { const o = document.createElement('option'); o.value = l.id; o.textContent = l.name; if (l.id === lang) o.selected = true; sel.appendChild(o); }
    sel.onchange = () => set(sel.value);
    el.appendChild(sel);
    return sel;
  }
  // ---- fit one-screen games to the area that is really visible ----
  // Some browsers (in-app browsers such as LINE, some Android/iOS toolbars) report a height that
  // includes their bottom toolbar, so CSS 100% / 100dvh can put bottom buttons behind it.
  // Measure the visible height and pin the page to it. Scrolling pages (hub, ranking) are left alone.
  // Which pages are one-screen games comes from the registry (common/games.js, loaded right after this file):
  // a page whose path contains '/<game path>' of any registered game. If the registry is not loaded yet, wait for
  // games.js to set window.KOBO_REGISTRY (still inside <head>, so the page is pinned before it is drawn).
  function isGamePage(reg) {
    const list = reg && Array.isArray(reg.games) ? reg.games : [];
    return list.some(g => g && typeof g.path === 'string' && g.path && location.pathname.indexOf('/' + g.path) >= 0);
  }
  (function whenRegistry(run) {
    if (window.KOBO_REGISTRY) { run(window.KOBO_REGISTRY); return; }
    try {
      Object.defineProperty(window, 'KOBO_REGISTRY', { configurable: true, enumerable: true, get() { return undefined; },
        set(v) { delete window.KOBO_REGISTRY; window.KOBO_REGISTRY = v; run(v); } });
    } catch (e) {}
  })(reg => { if (isGamePage(reg)) fitViewport(); });
  function fitViewport() {
    const root = document.documentElement;
    const st = document.createElement('style');
    st.textContent = 'html,body{height:var(--kobo-h,100%)!important;min-height:0!important;max-height:var(--kobo-h,100%)!important;overflow:hidden!important}' +
      'body{top:0!important;bottom:auto!important}' +
      // inner one-screen containers that size themselves to the viewport (100vh/100dvh) follow too
      'body>#app,body>#game,body>#wrap,body>#root{height:var(--kobo-h,100%)!important;max-height:var(--kobo-h,100%)!important}';
    (document.head || root).appendChild(st);
    let last = 0;
    function measure() {
      const vv = window.visualViewport;
      // the smaller of the reported heights is what the user can actually see
      let h = Math.min(window.innerHeight || 1e9, vv ? vv.height * (vv.scale || 1) : 1e9, root.clientHeight || 1e9);
      if (!isFinite(h) || h < 200) h = window.innerHeight || 600;
      h = Math.round(h);
      if (h !== last) {
        last = h; root.style.setProperty('--kobo-h', h + 'px');
        // let canvases and 3D views re-layout
        requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
      }
      if (window.scrollY) window.scrollTo(0, 0);
    }
    measure();
    window.addEventListener('resize', () => setTimeout(measure, 0));
    window.addEventListener('orientationchange', () => setTimeout(measure, 300));
    if (window.visualViewport) visualViewport.addEventListener('resize', measure);
    document.addEventListener('DOMContentLoaded', measure);
    window.addEventListener('load', () => { measure(); setTimeout(measure, 500); setTimeout(measure, 1500); });
  }

  window.KoboI18n = { get lang() { return lang; }, langs: LANGS, t, add, apply, set, picker };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => apply()); else apply();
})();
