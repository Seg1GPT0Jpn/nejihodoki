// 「ぎゃくあてっこ」：コンピュータが 決めた ものを、プレイヤーが 質問して 当てる（pure。node でも 動く）。
// 答えは テーマの データから。質問は カードを 選ぶか、文を 打って 近い カードを さがす。AI が 使える 端末では、カードに ない 質問も できる。
(function (root) {
  'use strict';
  const MAX_Q = 20;
  const code = v => (v == null ? 'u' : v >= 0.99 ? 'y' : v <= 0.01 ? 'n' : 'p');
  function newRound(th, rand, avoid) { let ix = Math.floor(rand() * th.items.length); if (ix === avoid) ix = (ix + 1) % th.items.length; return { ix, log: [], count: 0, over: false, won: false }; }
  const left = R => MAX_Q - R.count;
  // これまでの 答えと くいちがわない もの
  function alive(th, R) { return th.items.filter(it => R.log.every(l => l.t === 'q' ? (code(it.v[l.a]) === l.c || code(it.v[l.a]) === 'p' || l.c === 'p') : l.t === 'g' ? it !== th.items[l.i] : true)); }
  // カード：まだ 聞いていない 質問の 中から、しぼりこみに 役立つものを まぜて n 枚
  function cards(th, R, rand, n) {
    const asked = new Set(R.log.filter(l => l.t === 'q').map(l => l.a)), live = alive(th, R), list = [];
    th.attrs.forEach((a, i) => { if (asked.has(i)) return; let y = 0; live.forEach(it => { y += it.v[i] || 0; }); const f = live.length ? y / live.length : 0; list.push({ i, s: Math.min(f, 1 - f) + rand() * 0.12 }); });
    list.sort((a, b) => b.s - a.s); const pool = list.slice(0, (n || 6) + 5); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    return pool.slice(0, n || 6).map(x => x.i);
  }
  const norm = s => String(s).toLowerCase().replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/（[^）]*）|\([^)]*\)/g, '').replace(/[\s?？。、.,!！]/g, '').replace(/(です|ます)か$|ですか|ますか/g, '').replace(/^それは|^isit|^doesit|^it/g, '').replace(/がある$|がいる$|はある$/, '');
  const grams = s => { const o = new Set(); if (s.length < 2) { if (s) o.add(s); return o; } for (let i = 0; i < s.length - 1; i++) o.add(s.slice(i, i + 2)); for (const c of s) if (/[一-龯]/.test(c)) { o.add(c); o.add(c + c); } return o; };
  // 打った 文に 近い 質問（{ i, s } 近い順）
  function find(th, text, lang, n) {
    const q = grams(norm(text)); if (!q.size) return []; const out = [];
    th.attrs.forEach((a, i) => { const g = grams(norm(a.q[lang])); let c = 0; q.forEach(x => { if (g.has(x)) c++; }); const s = c / q.size * 0.7 + (g.size ? c / g.size : 0) * 0.3; if (s >= 0.3) out.push({ i, s }); });
    return out.sort((a, b) => b.s - a.s).slice(0, n || 4);
  }
  function ask(th, R, a) { if (R.over || R.log.some(l => l.t === 'q' && l.a === a)) return null; const c = code(th.items[R.ix].v[a]); R.log.push({ t: 'q', a, c }); R.count++; if (R.count >= MAX_Q) R.last = true; return c; }
  function free(R, text, c) { if (R.over) return null; R.log.push({ t: 'f', text, c }); R.count++; if (R.count >= MAX_Q) R.last = true; return c; }
  // 予想。はずれは 1問ぶん。20問を 使いきった あとは 最後の 1回
  function guess(R, i) { if (R.over) return false; const ok = i === R.ix; if (ok) { R.over = R.won = true; return true; } R.log.push({ t: 'g', i }); if (R.last) { R.over = true; return false; } R.count++; if (R.count >= MAX_Q) R.last = true; return false; }
  const SCHEMA = { type: 'object', properties: { answer: { type: 'string', enum: ['yes', 'no', 'depends', 'unknown'] } }, required: ['answer'], additionalProperties: false };
  function promptFor(th, R, text, lang) {
    const it = th.items[R.ix], yes = th.attrs.filter((a, i) => it.v[i] >= 0.99).map(a => a.q[lang]).join(' '), no = th.attrs.filter((a, i) => it.v[i] <= 0.01).slice(0, 14).map(a => a.q[lang]).join(' ');
    return { schema: SCHEMA, system: lang === 'en'
      ? 'You answer questions in a game of twenty questions. The secret thing (theme: ' + th.en + ') is "' + it.en + '". True of it: ' + yes + ' Not true of it: ' + no + ' Answer the question about the secret thing truthfully with common knowledge: "yes", "no", "depends" (sometimes, or it varies), or "unknown" (not a yes/no question, or you are not sure). Output only the JSON.'
      : 'あなたは「二十の扉」ゲームの 答える役です。ひみつの もの（テーマ：' + th.ja + '）は「' + it.ja + '」（' + it.en + '）。当てはまること：' + yes + ' 当てはまらないこと：' + no + ' ひみつの ものについての 質問に、ふつうの 知識で 正直に 答えてください。"yes"=はい、"no"=いいえ、"depends"=場合による、"unknown"=はい・いいえで 答えられない、または わからない。JSON だけを 出力します。', user: text };
  }
  function parse(out) { try { const a = JSON.parse(out).answer; return { yes: 'y', no: 'n', depends: 'p', unknown: 'u' }[a] || null; } catch (e) { return null; } }
  function record(save, R) { const st = save.stats; st.fp = (st.fp || 0) + 1; if (R.won) { st.fw = (st.fw || 0) + 1; if (R.count <= 10) st.fq = (st.fq || 0) + 1; } return save; }
  const API = { MAX_Q, code, newRound, left, alive, cards, find, ask, free, guess, promptFor, parse, record };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; root.AkinFlip = API;
})(typeof self !== 'undefined' ? self : this);
