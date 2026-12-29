// 「いっぺんにあてっこ」（pure。node でも 動く）：何人もを、少ない 質問で いっぺんに 当てる
//  A（あなたが 当てる）：コンピュータたちが 偉人を 1人ずつ 思いうかべる。1回の 質問に みんなが 同時に 答える。きまった 回数で 全員を 当てる
//  B（コンピュータが 当てる）：何人かが 思いうかべた ものを、同じ 質問で いっぺんに 当てる
(function (root) {
  'use strict';
  const CTRY = { 日本: 'Japan', ギリシャ: 'Greece', エジプト: 'Egypt', イタリア: 'Italy', 中国: 'China', モンゴル: 'Mongolia', フランス: 'France', ドイツ: 'Germany', ポルトガル: 'Portugal', スペイン: 'Spain', イギリス: 'Britain', アメリカ: 'the United States', オーストリア: 'Austria', ポーランド: 'Poland', スウェーデン: 'Sweden', オランダ: 'the Netherlands', インド: 'India', 北マケドニア: 'North Macedonia', 南アフリカ: 'South Africa', ロシア: 'Russia' };
  const FIELD = { 政治: 'politics', 宗教: 'religion', 学問: 'learning', 文学: 'literature', 武士: 'war', 芸術: 'art', '科学・発明': 'science and invention', 医学: 'medicine', 社会のため: 'helping society', 音楽: 'music', 探検: 'exploration' };
  const plain = s => s.replace(/[\s・＝=.'’-]/g, ''), kata = c => c;
  const bc = (y, en) => (en ? (y < 0 ? -y + ' BC' : String(y)) : y < 0 ? '紀元前' + -y + '年' : y + '年');
  // なんでも 聞ける 質問（はい・いいえで なくてよい）
  const OPEN = [
    { id: 'era', ja: 'いつごろの人？', en: 'When did you live?', re: /いつ|何年|なん年|時代|世紀|年代|when|century|era/i, a: (g, en) => (en ? 'I was born around ' + bc(g.y, 1) + '.' : bc(g.y) + 'ごろの生まれ。') },
    { id: 'land', ja: 'どこの国の人？', en: 'Where are you from?', re: /どこ|どの国|何人|なに人|出身|国は|where|country/i, a: (g, en) => (en ? 'From ' + CTRY[g.c] + '.' : g.c + '。') },
    { id: 'field', ja: 'どんな分野の人？', en: 'What field are you known for?', re: /分野|仕事|職業|どんな人|何の人|field|job|work/i, a: (g, en) => (en ? 'Known for ' + FIELD[g.f] + '.' : g.f === '武士' ? (g.c === '日本' ? '武士・武将。' : '戦いで知られる。') : g.f === '社会のため' ? '人や社会のための活動。' : g.f + '。') },
    { id: 'deed', ja: '何をした人？', en: 'What did you do?', re: /何を|なにを|なに(し|や)|何した|功績|有名な|代表作|what did|famous/i, big: 1, a: (g, en) => (en ? 'I ' + g.d.en + '.' : g.d.ja + '。') },
    { id: 'head', ja: '名前のさいしょの文字は？', en: 'What is the first letter of your name?', re: /(最初|さいしょ|はじめ|頭)の?(文?字)|頭文字|first letter|initial/i, a: (g, en) => (en ? '“' + g.en[0] + '”.' : '「' + g.ja[0] + '」。') },
    { id: 'len', ja: '名前は何文字？', en: 'How many letters in your name?', re: /何文字|なん文字|how many letters/i, a: (g, en) => (en ? plain(g.en).length + '.' : plain(g.ja).length + '文字。') },
    { id: 'sex', ja: '男の人？ 女の人？', en: 'Are you a man or a woman?', re: /男|女|性別|\bman\b|woman/i, a: (g, en) => (en ? (g.w ? 'A woman.' : 'A man.') : g.w ? '女性。' : '男性。') },
  ];
  // はい・いいえの 質問（自由な 文は、これに 近い ものを さがす）
  const YN = [['日本の人？', 'Are you from Japan?', g => g.c === '日本'], ['女性？', 'Are you a woman?', g => g.w], ['千年より前の人？', 'Did you live more than 1,000 years ago?', g => g.y < 1000], ['江戸時代の人？', 'Did you live in Edo-period Japan?', g => g.c === '日本' && g.y >= 1580 && g.y < 1840], ['戦国時代の人？', 'Did you live in the Warring States period of Japan?', g => g.c === '日本' && g.y >= 1480 && g.y < 1580], ['平安時代の人？', 'Did you live in Heian-period Japan?', g => g.c === '日本' && g.y >= 760 && g.y < 1160], ['ノーベル賞をとった人？', 'Did you win a Nobel Prize?', g => /ノーベル賞を/.test(g.d.ja) || /アインシュタイン|テレサ|キング|マンデラ/.test(g.ja)], ['王様や女王、皇帝？', 'Were you a king, queen or emperor?', g => /女王|皇帝|王妃|大王|始皇帝|天皇|帝国をつくった/.test(g.ja + g.d.ja)], ['江戸時代より前の人？', 'Were you born before 1600?', g => g.y < 1600], ['明治時代より後に生まれた人？', 'Were you born after 1868?', g => g.y > 1868], ['20世紀に生まれた人？', 'Were you born in the 1900s?', g => g.y > 1900], ['ヨーロッパの人？', 'Are you from Europe?', g => /ギリシャ|イタリア|フランス|ドイツ|ポルトガル|スペイン|イギリス|オーストリア|ポーランド|スウェーデン|オランダ|マケドニア|ロシア/.test(g.c)], ['アメリカの人？', 'Are you from the United States?', g => g.c === 'アメリカ'], ['中国の人？', 'Are you from China?', g => g.c === '中国'], ['武士や武将、軍人？', 'Were you a warrior?', g => g.f === '武士'], ['政治をした人？', 'Were you in politics?', g => g.f === '政治'], ['本や歌（詩・俳句）を書いた人？', 'Were you a writer or poet?', g => g.f === '文学'], ['絵や建物などの芸術の人？', 'Were you an artist?', g => g.f === '芸術'], ['科学者や発明家？', 'Were you a scientist or inventor?', g => g.f === '科学・発明'], ['音楽をつくった人？', 'Were you a composer?', g => g.f === '音楽'], ['お医者さんや医学の人？', 'Were you in medicine?', g => g.f === '医学'], ['探検や冒険をした人？', 'Were you an explorer?', g => g.f === '探検'], ['宗教にかかわる人？', 'Were you a religious figure?', g => g.f === '宗教'], ['幕府を開いた人？', 'Did you found a shogunate?', g => /幕府を開いた/.test(g.d.ja)], ['名前にカタカナが入る？', 'Is your name written in katakana?', g => /[ァ-ヶ]/.test(g.ja)]];
  function newMatch(pool, n, max, rand) { const ix = pool.map((_, i) => i), s = []; while (s.length < n) s.push(ix.splice(Math.floor(rand() * ix.length), 1)[0]); return { n, max, secret: s, log: [], guess: Array(n).fill(-1), over: false, right: 0 }; }
  const left = M => M.max - M.log.length;
  function askOpen(pool, M, id, en) { const o = OPEN.find(x => x.id === id); if (!o || !left(M) || M.over) return null; const r = { q: { ja: o.ja, en: o.en }, a: M.secret.map(i => o.a(pool[i], en)) }; M.log.push(r); return r; }
  function askYN(pool, M, k, en) { if (!YN[k] || !left(M) || M.over) return null; const r = { q: { ja: YN[k][0], en: YN[k][1] }, a: M.secret.map(i => (YN[k][2](pool[i]) ? (en ? 'Yes.' : 'はい。') : en ? 'No.' : 'いいえ。')) }; M.log.push(r); return r; }
  // ネットの AI が 答えた 質問（a = ['y'|'n'|'s'|'u']）
  function askFree(M, text, a, en) { if (!left(M) || M.over) return null; const W = en ? { y: 'Yes.', n: 'No.', s: 'It depends.', u: 'Not sure.' } : { y: 'はい。', n: 'いいえ。', s: '場合による。', u: 'わからない。' }, r = { q: { ja: text, en: text }, a: a.map(c => W[c] || W.u), free: true }; M.log.push(r); return r; }
  // 自由な 文 → { open } | { yn, s } | null。find(質問の リスト, 文) は 近い 順の [{ i, s }]
  function read(text, find) { const f = find(YN.map(q => ({ q: { ja: q[0], en: q[1] } })), text)[0]; if (f && f.s >= 0.86) return { yn: f.i, s: f.s }; const o = OPEN.find(x => x.re.test(text)); if (o && !(f && f.s >= 0.7 && /^(sex|land|era|field)$/.test(o.id) && !/[何どいな誰]|wh|how/i.test(text))) return { open: o.id }; return f && f.s >= 0.7 ? { yn: f.i, s: f.s } : null; }
  function finish(M) { M.over = true; M.right = M.secret.filter((s, i) => M.guess[i] === s).length; return M.right; }
  const same = (a, b) => plain(a).toLowerCase() === plain(b).toLowerCase();

  // ---- B：みんなの 心を いっぺんに。rs = ThemeRound の ならび（同じ テーマ）
  function plan(rs, asked, rand) {
    const S = new Map(); let live = 0;
    rs.forEach(r => { const w = r.w = r.posterior(), b = r.top(w, 1)[0]; if (!b || b.p > 0.93) return; live++; r.ranked(w).slice(0, 200).forEach(x => S.set(x.a, (S.get(x.a) || 0) + x.g)); });
    if (!live) return null; const L = [...S].filter(([a]) => !asked.has(a)).sort((a, b) => b[1] - a[1] || a[0] - b[0]); if (!L.length || L[0][1] < 0.03) return null;
    const P = L.filter(x => x[1] >= L[0][1] * 0.97).slice(0, 3); return P[Math.floor(rand() * P.length) % P.length][0];
  }
  function tell(rs, a, codes) { rs.forEach((r, i) => r.log.push({ t: 'q', a, c: codes[i] || 'u' })); }
  function bestOf(r, not) { return r.top(r.posterior(), 6).filter(x => !not || !not.has(x.i))[0] || null; }
  const API = { OPEN, YN, newMatch, left, askOpen, askYN, askFree, read, finish, same, plan, tell, bestOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; root.AkinMulti = API;
})(typeof self !== 'undefined' ? self : this);
