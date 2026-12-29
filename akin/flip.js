// 「ぎゃくあてっこ」：コンピュータが 決めた ものを、プレイヤーが 質問して 当てる（pure。node でも 動く）。
// 答えは テーマの データから。質問は カードを 選ぶか、文を 打って 近い カードを さがす。AI が 使える 端末では、カードに ない 質問も できる。
(function (root) {
  'use strict';
  const MAX_Q = 20;
  const code = v => (v == null ? 'u' : v >= 0.99 ? 'y' : v <= 0.01 ? 'n' : 'p');
  function newRound(th, rand, avoid) { const N = th.big ? Math.min(th.flipTop || 250, th.items.length) : th.items.length; let ix = Math.floor(rand() * N); if (ix === avoid) ix = (ix + 1) % N; return { ix, log: [], count: 0, over: false, won: false }; }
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
  // ---- 自由な 質問を 読む：字の 近さ ＋ 意味の 近さ（common/kotoba.js）。K が まだ なければ 字だけ
  const HINTS = [[/日本人/, '日本の人'], [/武将|戦国/, '戦国時代の人'], [/音楽家|作曲/, '音楽 作曲した'], [/飼え|飼う/, 'ペットとして飼われる'], [/飲(む|み|め)|のみもの/, '飲み物'], [/哺乳|ほにゅう/, '哺乳類'], [/肉食|ほかの動物を食べ/, '肉食'], [/草食|植物を食べ/, '草食'], [/(四|4)本足|足[はが]?(四|4)/, '足が4本 四本足'], [/危険|あぶな|危な|襲|おそわ|おそう|こわい|怖/, '危険 毒 牙'], [/着(る|られ|れ)|身につけ|服/, '服 着る'], [/書(く|き|け)|かいたり/, '文字を書く'], [/病院|病気やけが/, '病院 医者'], [/お菓子|おやつ|スイーツ|デザート/, 'おやつ'], [/ごはんもの|米|ご飯/, '米'], [/甘|あま(い|く)/, '甘い'], [/辛|から(い|く)|ぴり/, '辛い'], [/しょっぱ|塩/, '塩'], [/(食べ|たべ)(られ|れ)/, '食べられる'], [/でか|おっき|巨大/, '大きい'], [/ちっちゃ|ちいさ|ちび/, '小さい'], [/はや(い|く)/, '速い'], [/ひんやり|ひえひえ/, '冷たい'], [/あつあつ|ほかほか/, '温かい'], [/ねこ|にゃん/, '猫'], [/とぶ|とべ/, '空を飛ぶ']];
  const vecs = new WeakMap(), NEG = /(ではない|じゃない|でない|しない|くない|ません)(です|の|もの|人)?か?[？?。!！\s]*$/;
  // 「飛びますか」→「飛ぶ」「飛べる」：動詞の 形を 言いかえて、いちばん 近い ものを とる
  const IROW = 'きぎしちにびみりい', UROW = 'くぐすつぬぶむるう', EROW = 'けげせてねべめれえ';
  function forms(text) { const m = /([一-龠々])([きぎしちにびみりい])(ますか?|ません(か)?|ましたか?)/.exec(text); if (!m) return [text]; const i = IROW.indexOf(m[2]), put = c => text.replace(m[0], m[1] + c); return [text, put(UROW[i]), put(EROW[i] + 'る')]; }
  function near(attrs, text, lang, K, n) {
    const V = lang === 'en' ? [text] : forms(String(text)); if (V.length === 1) return near1(attrs, text, lang, K, n);
    const m = new Map(); V.forEach(t => near1(attrs, t, lang, K, 12).forEach(x => { if (!(m.get(x.i) >= x.s)) m.set(x.i, x.s); })); return [...m].map(([i, s]) => ({ i, s })).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, n || 4);
  }
  function near1(attrs, text, lang, K, n) {
    const more = x => { let y = x; HINTS.forEach(([re, w]) => { if (re.test(x)) y += ' ' + w; }); return y; }, t = more(String(text)); const G = find({ attrs }, text, lang, 40), out = new Map(G.map(x => [x.i, x.s]));
    if (lang !== 'en' && K && K.ready()) {
      let V = vecs.get(attrs); if (!V) vecs.set(attrs, (V = attrs.map(a => { if (a.name) return null; const x = more(a.q.ja), v = K.vec(x.replace(/（[^）]*）/g, '')); return v && { v, k: [...new Set(K.tokens(x))].map(i => K.vec([i])) }; }))); const v = K.vec(t), T = [...new Set(K.tokens(String(text)))].map(i => K.vec([i])), T2 = [...new Set(K.tokens(t))].map(i => K.vec([i]));
      if (v) V.forEach((x, i) => { if (!x) return; const g = out.get(i) || 0, s = K.sim(v, x.v), best = q => x.k.reduce((m, k) => Math.max(m, K.sim(q, k)), 0), cov = T.length ? T.reduce((m, q) => Math.min(m, best(q)), 1) : 0.5, top = T2.reduce((m, q) => Math.max(m, best(q)), 0), all = Math.max(cov, T2.length > T.length && top > 0.97 ? 0.8 : 0); // 聞いた ことばが ぜんぶ 相手に あるか
        const m = Math.max(g, 0.82 * (s + (top > 0.97 ? 0.08 : -0.06)) + 0.18 * Math.min(1, g * 1.4)) * (0.55 + 0.45 * Math.min(1, all * 1.25)); const lim = T.length && T.some(q => best(q) < 0.88) && !(T2.length > T.length && T2.slice(T.length).some(q => best(q) > 0.97)) ? 0.67 : 1; if (m >= 0.36) out.set(i, Math.min(lim, m)); else out.delete(i); }); // 同じ ことばが 相手に ない ときは 決めつけない
    }
    return [...out].map(([i, s]) => ({ i, s })).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, n || 4);
  }
  const plainName = s => s.replace(/[\s・･\-‐–—=＝!！?？、。,.:：'’"“”「」『』()（）]/g, ''), hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
  // 名前に ついての 質問は 計算で 答える（字数・さいしょ／さいごの 字・入っている 字・字の 種類）
  function nameAsk(it, text, lang) {
    const t = String(text).normalize('NFKC'), N = plainName(lang === 'en' ? it.en : it.ja), H = hira(N).toLowerCase(); let m;
    if (lang !== 'en') {
      if ((m = /(\d+)\s*文字(以上|以下|より(長|多)|より(短|少))?/.exec(t))) { const n = +m[1]; return (!m[2] ? N.length === n : m[2] === '以上' ? N.length >= n : m[2] === '以下' ? N.length <= n : /長|多/.test(m[2]) ? N.length > n : N.length < n) ? 'y' : 'n'; }
      if ((m = /(最初|さいしょ|はじめ|始め|頭|一文字目|1文字目|最後|さいご|終わり|おわり)の?(文字|字)?[はが]?\s*[「『"]?([ぁ-んァ-ヶー一-龠])[」』"]?(です|から|で始|で終|$|\?|？)/.exec(t))) { const c = hira(m[3]); return (/最後|さいご|終|おわ/.test(m[1]) ? H[H.length - 1] === c : H[0] === c) ? 'y' : 'n'; }
      if ((m = /[「『"]([^」』"]{1,3})[」』"]\s*(の?(文字|字))?[がはを]?\s*(名前に)?(入|つ|付|ふく|含|ある)/.exec(t)) && /名前|字|入|含|ふく/.test(t)) return H.includes(hira(m[1])) ? 'y' : 'n';
      if (/漢字/.test(t)) return /[一-龠]/.test(N) ? 'y' : 'n'; if (/カタカナ|かたかな/.test(t)) return (/だけ|のみ/.test(t) ? /^[ァ-ヶー]+$/ : /[ァ-ヶ]/).test(N) ? 'y' : 'n'; if (/ひらがな|平仮名/.test(t)) return (/だけ|のみ/.test(t) ? /^[ぁ-んー]+$/ : /[ぁ-ん]/).test(N) ? 'y' : 'n';
    } else { if ((m = /(\d+)\s*letters?/i.exec(t))) return (/more|over|least/i.test(t) ? N.length >= +m[1] : /less|fewer|most/i.test(t) ? N.length <= +m[1] : N.length === +m[1]) ? 'y' : 'n'; if ((m = /(start|begin|end)s?\s+with\s+["“']?([a-z])\b/i.exec(t))) return (/end/i.test(m[1]) ? H[H.length - 1] : H[0]) === m[2].toLowerCase() ? 'y' : 'n'; if ((m = /(contain|include|have)s?\s+(a|an|the letter)?\s*["“']([a-z])["”']/i.exec(t))) return H.includes(m[3].toLowerCase()) ? 'y' : 'n'; }
    return null;
  }
  // 文を 読む → { c: 'y'… , via: 'name' } | { a: 質問の 番号, not } | { near: [番号…] }（よく わからない：近い ものを 出す。質問の 数は へらさない） | { item: 番号 }（名前そのもの → 予想）
  function understand(th, R, text, lang, K) {
    const it = th.items[R.ix], nm = nameAsk(it, text, lang); if (nm) return { c: nm, via: 'name' };
    const p = hira(plainName(String(text).replace(/^(それ|答え|こたえ)は|(です|でしょう)?か?[？?。]*$/g, ''))).toLowerCase(), hit = th.items.findIndex(x => hira(plainName(x.ja)).toLowerCase() === p || x.en.toLowerCase() === p); if (p && hit >= 0) return { item: hit };
    const neg = lang !== 'en' && NEG.test(text), L = near(th.attrs, neg ? String(text).replace(NEG, '') : text, lang, K, 4), b = L[0]; if (b && (b.s >= 0.78 || (b.s >= 0.68 && b.s - (L[1] ? L[1].s : 0) > 0.12))) return { a: b.i, not: neg, s: b.s };
    return { near: L.filter(x => x.s >= 0.42).map(x => x.i) };
  }
  const API = { near, nameAsk, understand, MAX_Q, code, newRound, left, alive, cards, find, ask, free, guess, promptFor, parse, record };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; root.AkinFlip = API;
})(typeof self !== 'undefined' ? self : this);
