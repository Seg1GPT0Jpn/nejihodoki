// ひまつぶし工房：いろいろな ゲームで 使う BGM の 一覧と、画面に 合わせて 流す しくみ（曲の 作り方は tools/bgm/README.md）
//   <script src="../common/tunes.js" data-tune="puzzle"></script>   これだけで、さいしょの 操作の あと ずっと その曲が 流れる（audio.js の あとに 書く）
//   KoboTunes.follow(() => ({ k: 'hop', g: 0.6 }))   いま 流したい曲と 大きさ（0..1）。null なら 静か。0.25秒ごとに 聞く
// 音が 出ない あいだ（さいしょの 操作の 前・ミュート・BGM 0）は、曲の ファイルを 取りに 行かない（common/audio.js の bgm）
(function (root) {
  'use strict';
  const TUNES = {
    hop: { f: 'hop-march.mp3', b: 1, loop: [6.1, 114.1], g: 0.5, ja: 'ピップの ぴょんぴょん こうしん', en: 'Pip\'s Hop Hop March' },
    // pack（tools/bgm/songs.py の 曲）
    cozy: { f: 'cozy.mp3', b: 1, loop: [10.150000, 110.150000], g: 0.42, ja: 'のんびり ひより', en: 'Easy Afternoon' },
    puzzle: { f: 'puzzle.mp3', b: 1, loop: [9.038889, 97.927778], g: 0.36, ja: 'つみきの じかん', en: 'Block Time' },
    think: { f: 'think.mp3', b: 1, loop: [12.781579, 113.834211], g: 0.36, ja: 'しずかな いって', en: 'A Quiet Move' },
    jazz: { f: 'jazz.mp3', b: 1, loop: [8.018852, 86.707377], g: 0.4, ja: 'カードの よる', en: 'Card Night' },
    drive: { f: 'drive.mp3', b: 1, loop: [6.550000, 70.550000], g: 0.42, ja: 'よぞらの はつげき', en: 'Night Sortie' },
    sport: { f: 'sport.mp3', b: 1, loop: [7.007143, 75.578571], g: 0.42, ja: 'きょうは しあい', en: 'Game Day' },
    dream: { f: 'dream.mp3', b: 1, loop: [8.721429, 94.435714], g: 0.42, ja: 'ふわふわ そら', en: 'Puffy Sky' },
    busy: { f: 'busy.mp3', b: 1, loop: [6.303846, 67.842308], g: 0.4, ja: 'どたばた こうば', en: 'Bustling Workshop' },
    mystery: { f: 'mystery.mp3', b: 1, loop: [11.578571, 103.007143], g: 0.4, ja: 'からくりの へや', en: 'The Clockwork Room' },
    planet: { dir: 'galaxy/bgm/', f: 'crystal.mp3', b: 1, loop: [11.578571, 125.864286], g: 0.4, ja: 'すいしょうの こだま', en: 'Crystal Echoes' },
    golf: { dir: 'galaxy/bgm/', f: 'sea.mp3', b: 1, loop: [9.038889, 97.927778], g: 0.4, ja: 'ひなたの みなと', en: 'Sunny Harbor' },
    // /pack
  };
  const here = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '', base = here ? here.replace(/tunes\.js.*$/, 'bgm/') : '../common/bgm/';
  const url = k => (TUNES[k].dir ? base + '../../' + TUNES[k].dir : base) + TUNES[k].f + '?b=' + TUNES[k].b; // dir = ほかの ゲームの 曲を 借りる
  function follow(fn) {
    const b = root.KoboAudio && root.KoboAudio.bgm; if (!b || !b.play) return null; b.use(); let kk = '', gg = -1;
    const tick = () => {
      let w = null; try { w = fn(); } catch (e) {} const k = w && TUNES[w.k] ? w.k : '', g = w && w.g != null ? w.g : 1; if (k === kk && g === gg) return;
      if (!k) b.stop(0.8); else { if (k !== kk) b.play(url(k), { loop: TUNES[k].loop, gain: TUNES[k].g, fade: 0.2 }); b.duck(g, k === kk ? 0.4 : 0.02); } kk = k; gg = g;
    };
    tick(); return setInterval(tick, 250);
  }
  const tag = here && document.currentScript.getAttribute('data-tune'); // さわるまで 読みこまない（見ただけの 人の 通信を 使わない）
  if (tag && TUNES[tag]) { let on = false; const go = () => { if (on) return; on = true; EV.forEach(e => root.removeEventListener(e, go, true)); follow(() => document.body && document.body.classList.contains('thumb') ? null : { k: tag }); }, EV = ['pointerdown', 'keydown', 'touchstart']; EV.forEach(e => root.addEventListener(e, go, { capture: true, passive: true })); if (root.KoboAudio && root.KoboAudio.bgm) root.KoboAudio.bgm.use(); }
  const api = { TUNES, url, follow }; root.KoboTunes = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
