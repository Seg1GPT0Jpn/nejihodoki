// 季節ごとの 計算（道のり・人口・乗客）を 画面と べつの 所で する
importScripts('engine.js'); let K = null;
onmessage = e => { const m = e.data; if (m.D) { K = RailEngine.load(m.D); return; } const w = m.w; RailEngine.step(K, w, m.dy); postMessage({ id: m.id, w }); };
