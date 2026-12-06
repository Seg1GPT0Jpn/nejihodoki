// まなびの工房：解き筋のヒント（純粋なロジック。ブラウザでも node でも動く。DOM・通信・時計に触らない）
// ---------------------------------------------------------------------------------
// どの問題にも、1〜3 つの「だんだん詳しくなるヒント」を出す。答えそのものは出さない。
//   1つめ：何を聞かれているか・考え方の入り口   2つめ：大事な手順や公式   3つめ：答えの直前まで（最後の一歩は自分で）
// ヒントのもとは、強い順に次の4つ（hintsFor が決める。src に入る）：
//   'authored'  手で書いたヒント（manabi/content/hints.json。いちばん難しい問題・解説から作れない問題）
//   'gen'       自動でつくった問題（q.meta・q.gen）から、つくったときの数（パラメータ）を使ってプログラムで作る。途中の数は計算し直して作る（tests が別の式で確かめる）
//   'steps'     データの解説（ea＝考え方、es＝手順）を、最後の「答えを言う手順」を落として区切る
//   'expl'      解説 e を文に区切り、答えが出てくる文を落とす
//   'idea'      考え方（ea）か手順の1つめだけがあり、あとは generic で補ったもの
//   'generic'   上のどれも作れないとき：型（選択・数値・短答…）と教科ごとの「問題の読み方」。ボタンは必ず出る
// 使い方：ManabiHints.hintsFor(q, { lang, sub, authored }) → { list:[文字列…], src }
// 文字列には $…$（数式）や改行が入ることがある（画面は rich() で出す）。
// ---------------------------------------------------------------------------------
(function (root) {
  'use strict';
  const E = root.ManabiEngine || (typeof require === 'function' ? require('./engine.js') : null);

  // ---------------------------------------------------------------- 型・教科ごとの「問題の読み方」（generic）
  const GEN_T = {
    mc: ['まず問題文の「何を聞かれているか」に線を引こう。', '選択肢を1つずつ読んで、まちがいだとわかるものから消していこう。', '残った2つがあれば、問題文のことば（数・語・条件）と1つずつ照らし合わせよう。'],
    ms: ['「当てはまるものをすべて」なので、1つずつ「当てはまる？」と確かめよう。', '選択肢を1つずつ、問題文の条件に合うか○×をつけてみよう。', '○をつけたものだけを選ぼう。まよったら、もう一度その選択肢だけ読み返そう。'],
    or: ['何の順番かを確認しよう（時間？ 手順？ 大きさ？）。', 'いちばん最初と最後に来るものを先に決めよう。', '真ん中は、前後のつながりを見て順番に入れよう。'],
    nu: ['何を求める問題か、わかっている数に線を引こう。', '使えそうな公式や関係を、まず式のかたちで書いてみよう。', '数をあてはめて、途中の計算を1行ずつ書こう。単位も確かめよう。'],
    sa: ['何を答える問題か（人名？ 用語？ 理由？）を確認しよう。', '問題文のキーワードから、習ったことばを思い出そう。', '思い出したことばが問われている形（漢字・かな・単位）かを確認して書こう。'],
    de: ['答えに入れるべき要点を、箇条書きで先にメモしよう。', '「何を」「なぜ」「どうなる」の順に、1文ずつ書こう。', '書いたあと、問題文のことばが全部入っているか見直そう。'],
    pr: ['まず、仮定（わかっていること）と結論（示すこと）を分けて書こう。', '結論から逆にたどって、「何がわかればよいか」を探そう。', '使う定理や性質に名前をつけて、1行ずつ根拠を書こう。'],
    wb: ['日本語（または英語）の意味を、まとまりごとに区切ろう。', '最初に来る語（主語・はじめのまとまり）を先に決めよう。', 'のこったタイルを、前後のつながりを見て順番に入れよう。'],
    mp: ['左右の組み合わせのうち、まず自信があるものから結ぼう。', '結んだものは外して、のこりを少なくしていこう。', 'のこりが2つになったら、意味をもう一度比べよう。'],
    tt: ['何をタップするのかを問題文でもう一度確認しよう。', '文を1語ずつ区切って、条件に合うものに印をつけよう。', 'まよったら、前後の語とのつながりを見よう。'],
    hs: ['問題文の名前や特ちょうを、図のどこで探すか決めよう。', '図の目印（海・川・大きな形）から近くを探そう。', 'リストから選ぶ方法もあるよ。'],
    ft: ['表の見出しと、うめるところを確認しよう。', '語の「語幹」は変わらないので、後ろの語尾だけを考えよう。', '活用のならびを、声に出して順に言ってみよう。'],
  };
  const GEN_T_EN = {
    mc: ['First, underline what the question asks.', 'Read each choice and cross out the ones you know are wrong.', 'If two remain, compare each with the numbers, words and conditions in the question.'],
    ms: ['It says "all that apply", so test the choices one by one.', 'Mark each choice true or false against the question.', 'Pick only the ones you marked true. Re-read any you are unsure about.'],
    or: ['Check what the order is about (time? steps? size?).', 'Decide the very first and the very last item first.', 'Fill the middle by looking at how neighbours connect.'],
    nu: ['Find what you are asked for and underline the numbers you are given.', 'Write the formula or relation you might use, as an equation.', 'Plug in the numbers and write each step of the calculation. Check the unit.'],
    sa: ['Check what kind of answer is wanted (a name? a term? a reason?).', 'Pick out keywords in the question and recall what you learned about them.', 'Check the form wanted (kanji, kana, unit), then write it.'],
    de: ['Jot down the key points your answer needs.', 'Write one sentence each for what, why and what follows.', 'Check that all the key words of the question appear in your answer.'],
    pr: ['Separate what is given from what you must show.', 'Work backwards from the goal: what would make it true?', 'Name the theorem or property you use, one line at a time.'],
    wb: ['Split the sentence into meaningful chunks.', 'Decide the first chunk (the subject) first.', 'Place the remaining tiles by how they connect.'],
    mp: ['Start with the pairs you are sure of.', 'Remove the matched ones to narrow what is left.', 'When two remain, compare their meanings once more.'],
    tt: ['Re-read what you are supposed to tap.', 'Split the sentence word by word and mark the ones that fit.', 'If unsure, look at the neighbouring words.'],
    hs: ['Decide which feature of the figure to look for.', 'Use landmarks (sea, rivers, large shapes) to find the area.', 'You can also choose from the list.'],
    ft: ['Check the headings and the cells to fill.', 'The stem stays the same, so think only of the ending.', 'Say the conjugation row out loud in order.'],
  };
  const SUB_T = { // 教科ごとのひとこと（generic の 1 つめの前に足す）
    english: ['英語は、主語と動詞をさがすところから。', 'In English, start by finding the subject and the verb.'],
    math: ['数学は、わかっていること・求めることを式に書き出そう。', 'In math, write what is given and what you want as equations.'],
    japanese: ['国語は、本文（問題文）の根拠になることばに線を引こう。', 'In Japanese, underline the words in the text that support your answer.'],
    science: ['理科は、どの単元の法則・用語かを先に決めよう。', 'In science, decide which law or term it is about first.'],
    social: ['社会は、いつ・どこ・だれの話かを先に決めよう。', 'In social studies, decide the when, where and who first.'],
    information: ['情報は、用語の意味と、手順（順番）を1つずつ整理しよう。', 'In information, sort out the term and the steps one by one.'],
  };
  const SUB_OF = [[/ENG|ENGLISH/i, 'english'], [/MATH/i, 'math'], [/JPN|KOKU|KOBUN/i, 'japanese'], [/SCI|BIO|CHE|PHY|EAR|GEOS/i, 'science'], [/SOC|HIST|GEOG|GEOE|POLE|PUBL|ECOM|CLS|MOD/i, 'social'], [/INFO|IT/i, 'information']];
  function subOfId(id) {
    const s = String(id || '').replace(/^g:/, '');
    if (/^g:/.test(String(id || ''))) { const u = s.split(':')[0]; if (/^M\d/.test(u)) return 'math'; if (/^L\d/.test(u)) return 'english'; if (/^K\d/.test(u)) return 'japanese'; if (/^S\d/.test(u)) return 'science'; if (/^C\d/.test(u)) return 'social'; }
    for (const [re, k] of SUB_OF) if (re.test(s.split(/-Q|-EX/)[0])) return k;
    return '';
  }

  // ---------------------------------------------------------------- 答えが出てくる文を見つける（leak）
  const nfkc = s => String(s == null ? '' : s).normalize('NFKC');
  const strip = s => nfkc(s).replace(/\$/g, '').replace(/\\[a-zA-Z]+|[{}\\^_\s　]/g, '');
  const answerStrings = q => {
    const out = [];
    if (q.t === 'mc' || q.t === 'ms' || q.t === 'or') { const labs = Array.isArray(q.a) ? q.a : [q.a]; for (const l of labs) { const c = (q.c || []).find(x => x[0] === l); if (c) out.push(c[1]); } }
    else if (q.t === 'nu' || q.t === 'sa') { out.push(q.a); if (q.d) out.push(q.d); (q.x || []).forEach(x => out.push(x)); }
    return out.map(strip).filter(Boolean);
  };
  const FINAL_RE = /答え|解は|よって|したがって|ゆえに|当てはまるのは|あてはまるのは|正解は|\banswer\b/;
  // この文（手順・説明）は、答えを言ってしまっているか
  function leaks(q, text) {
    const t = strip(text), raw = nfkc(text);
    if (q.t === 'de' || q.t === 'pr') return FINAL_RE.test(raw) && /答え|正解/.test(raw);
    if (FINAL_RE.test(raw) && /答え|正解は|当てはまるのは|あてはまるのは/.test(raw)) return true;
    const ans = answerStrings(q);
    if (q.t === 'mc' || q.t === 'ms' || q.t === 'or') return q.t !== 'or' && ans.some(a => a.length >= 3 && t.includes(a));
    for (const a of ans) {
      // 式の最後が「＝答え」で終わる文は、1文字の答え（i など）でも答えを言っている
      if (new RegExp('[=＝]' + a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^\\d.=＝]{0,3}$').test(t)) return true;
      if (/^-?[\d.,/π√]+$/.test(a) || /^-?\d/.test(a)) { // 数：式の最後が「＝答え」で終わっているものは、答えを言っている
        const re = new RegExp('[=＝]\\s*' + a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^\\d.]{0,12}$');
        if (re.test(t) || t === a) return true;
      } else if (a.length >= 2 && t.includes(a)) return true;
    }
    return false;
  }
  const sentences = s => String(s || '').split(/(?<=[。！？!?])\s*/).map(x => x.trim()).filter(Boolean);

  // ---------------------------------------------------------------- 自動でつくった問題のヒント（パラメータから計算する）
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const sg = n => (n < 0 ? '(' + n + ')' : String(n));
  const OP = { '+': '＋', '-': '－', '\\times': '×' };
  const fr = (n, d) => '$\\dfrac{' + n + '}{' + d + '}$';
  const nPr = (n, r) => { let x = 1; for (let i = 0; i < r; i++) x *= n - i; return x; };
  const fact = n => (n <= 1 ? 1 : n * fact(n - 1));
  const GENFN = {
    // ---- 数学ラボ
    expr(m, q) {
      if (m.o1 == null) return null; // 古い形（パラメータなし）
      const { a, b, c, o1, o2 } = m, f = (x, o, y) => (o === '+' ? x + y : o === '-' ? x - y : x * y);
      const mulFirst = o2 === '\\times' && o1 !== '\\times';
      const h1 = 'たし算・ひき算より、かけ算を先に計算する。かっこの中の負の数の符号に気をつけよう。';
      if (mulFirst) return [h1, '先に ' + sg(b) + '×' + sg(c) + ' ＝ ' + b * c + ' を計算する。', '式は ' + sg(a) + ' ' + OP[o1] + ' ' + sg(b * c) + ' になる。あとはこれを計算するだけ。'];
      const first = f(a, o1, b);
      return [o1 === '\\times' || o2 === '\\times' ? 'かけ算を先に、あとは左から順に計算する。' : '左から順に計算する。かっこの中の負の数の符号に気をつけよう。', '最初の ' + sg(a) + ' ' + OP[o1] + ' ' + sg(b) + ' ＝ ' + first + ' を計算する。', '式は ' + sg(first) + ' ' + OP[o2] + ' ' + sg(c) + ' になる。あとはこれを計算するだけ。'];
    },
    fracexpr(m) { // M2
      const { n1, d1, n2, d2, op } = m, L = fr(n1, d1) + ' ' + OP[op] + ' ' + fr(n2, d2);
      if (op === '\\times') { const n = n1 * n2, d = d1 * d2, g = gcd(n, d); return ['分数のかけ算は、分子どうし・分母どうしをかける。', '分子は ' + n1 + '×' + n2 + '、分母は ' + d1 + '×' + d2 + ' を計算する。', g > 1 ? '計算したあと、分子と分母を ' + g + ' で約分する。' : '計算したあと、約分できるか確かめる。']; }
      const D = d1 * d2, N1 = n1 * d2, N2 = n2 * d1;
      return ['分母がちがう分数のたし算・ひき算は、先に通分する。', '分母をそろえる：分母は ' + D + ' にできる。' + fr(N1, D) + ' と ' + fr(N2, D) + ' に直す。', '分子どうしを計算して（' + N1 + ' ' + OP[op] + ' ' + N2 + '）、最後に約分できるか確かめる。'];
    },
    subst(m) { const { a, b, c, x } = m; return ['式の $x$ に、与えられた数をそのままあてはめる（代入）。', '$x$ に ' + sg(x) + ' を入れる：' + sg(a) + '×' + sg(x) + '² ＋ ' + sg(b) + '×' + sg(x) + ' ＋ ' + c + '。', '先に ' + sg(x) + '² ＝ ' + x * x + ' を計算してから、かけ算・たし算の順に進めよう。']; },
    lin(m) { const { a, b, c, d } = m; return ['$x$ の項を左、数の項を右に集める（移項）。', '$x$ の項どうし：' + a + 'x ' + (c >= 0 ? '－' : '＋') + ' ' + Math.abs(c) + 'x ＝ ' + (a - c) + 'x。数の項どうし：' + d + ' ' + (b >= 0 ? '－' : '＋') + ' ' + Math.abs(b) + ' ＝ ' + (d - b) + '。', '整理すると ' + (a - c) + 'x ＝ ' + (d - b) + '。両辺を ' + (a - c) + ' でわれば $x$ が出る。']; },
    sys(m) { const { a, b, c, d, p, q, ask } = m; return ['連立方程式は、1つの文字を消して（加減法）1文字の式にする。', '$x$ の係数をそろえる：1つめの式を ' + c + ' 倍、2つめの式を ' + a + ' 倍して、ひく（またはたす）と $x$ が消える。', 'そうして出た $y$ の式を解き、' + (ask === 'x' ? '$y$ を式にもどして $x$ を求める。' : '$y$ がそのまま答えになる。')]; },
    expand() { return ['$(x+a)(x+b)$ は、乗法公式 $x^2+(a+b)x+ab$ に当てはめる。', '$a$ と $b$ の「和」が $x$ の係数、「積」が数の項になる。', '和と積をそれぞれ計算して、選択肢の $x$ の係数と定数項を見比べよう。']; },
    factor(m) { const { a, b } = m; return ['$x^2+px+q$ は「たして $p$、かけて $q$」になる2数を探す。', 'かけて ' + a * b + ' になる2数の組を書き出そう。', 'その中で、たして ' + (a + b) + ' になる組を見つけて、$(x+\\square)(x+\\square)$ に入れる。']; },
    quad(m) { const { b, c, big } = m; return ['二次方程式は、左辺を因数分解して $(x-p)(x-q)=0$ の形にする。', '「たして ' + b + '、かけて ' + c + '」になる2数を探す。', '$(x-p)(x-q)=0$ なら $x=p$ または $x=q$。' + (big ? '大きい方' : '小さい方') + 'を選ぼう。']; },
    root(m) { const { n, a, b } = m; return ['$\\sqrt{' + n + '}$ の中から、2乗の数（4, 9, 16, 25…）を外に出す。', n + ' を「2乗の数×もう一つの数」の積に分けよう：' + n + ' ＝ ' + a * a + ' × ' + b + '。', '$\\sqrt{' + a * a + '}$ は外に出せる。のこりの $\\sqrt{' + b + '}$ と合わせて $a\\sqrt{b}$ の形に書く。']; },
    P(m) { return ['順列：' + m.n + ' 人から ' + m.r + ' 人を選んで、順番を区別してならべる。', m.n + 'P' + m.r + ' ＝ ' + m.n + ' から始めて、1つずつ小さい数を ' + m.r + ' 個かける。', '式は ' + Array.from({ length: m.r }, (_, i) => m.n - i).join('×') + ' になる。あとは計算するだけ。']; },
    C(m) { return ['組合せ：' + m.n + ' 人から ' + m.r + ' 人を選ぶ（順番は区別しない）。', m.n + 'C' + m.r + ' ＝ ' + m.n + 'P' + m.r + ' ÷ ' + m.r + '!。', '分子は ' + Array.from({ length: m.r }, (_, i) => m.n - i).join('×') + '、分母は ' + Array.from({ length: m.r }, (_, i) => m.r - i).join('×') + ' になる。']; },
    circ(m) { return ['円順列：回転して同じになるものは同じとみなす。', '1人の席を固定すると、のこりの ' + (m.n - 1) + ' 人のならべ方になる。', '式は ' + (m.n - 1) + '! ＝ ' + Array.from({ length: m.n - 1 }, (_, i) => m.n - 1 - i).join('×') + ' になる。']; },
    dice(m) { return ['2つのさいころの目の出方は全部で 36 通り。表（6×6）をつくって数えよう。', '目の和が ' + m.s + ' になる（大, 小）の組を、大の目 1〜6 を順に変えて探そう。', '大の目が 1 のとき小の目は ' + (m.s - 1) + '（6 以下ならOK）…のように、順に確かめて数えよう。']; },
    pdice(m) { return ['確率 ＝ 起こる場合の数 ÷ 全部の場合の数。', '2つのさいころの目の出方は 36 通り。和が ' + m.s + ' になる組を数える。', '数えた場合の数を 36 でわって、約分しよう。']; },
    pcards(m) { return ['確率 ＝ 起こる場合の数 ÷ 全部の場合の数。', '全部の場合の数は ' + m.n + '、条件に合うカードの数を数えよう。', '分数にして、最後に約分しよう。']; },
    pballs(m) { const t = m.red + m.white; return ['確率 ＝ 起こる場合の数 ÷ 全部の場合の数。', '全部：' + t + ' 個から2個選ぶ ' + t + 'C2 ＝ ' + t * (t - 1) / 2 + ' 通り。', '2個とも赤：' + m.red + ' 個から2個選ぶ ' + m.red + 'C2 通り。これを ' + t * (t - 1) / 2 + ' でわって約分する。']; },
    ap(m) { return ['等差数列の第 $n$ 項は $a+(n-1)d$。', '$a$ ＝ ' + m.a + '、$d$ ＝ ' + m.d + '、$n$ ＝ ' + m.n + '。', '$(n-1)d$ ＝ ' + (m.n - 1) + '×' + m.d + ' ＝ ' + (m.n - 1) * m.d + ' を計算して、$a$ にたそう。']; },
    aps(m) { return ['等差数列の和は $\\dfrac{n\\{2a+(n-1)d\\}}{2}$。', '$a$ ＝ ' + m.a + '、$d$ ＝ ' + m.d + '、$n$ ＝ ' + m.n + '。', '$2a+(n-1)d$ ＝ ' + (2 * m.a + (m.n - 1) * m.d) + '。これに $n$ をかけて 2 でわる。']; },
    gp(m) { return ['等比数列の第 $n$ 項は $ar^{n-1}$。', '$a$ ＝ ' + m.a + '、$r$ ＝ ' + m.g + '、$n$ ＝ ' + m.n + '。', '$r^{n-1}$ ＝ ' + m.g + ' を ' + (m.n - 1) + ' 回かけた数 ＝ ' + Math.pow(m.g, m.n - 1) + '。これに $a$ をかけよう。']; },
    pyth(m) { return ['直角三角形の辺は三平方の定理 $a^2+b^2=c^2$（$c$ は斜辺）。', '$' + m.a + '^2+' + m.b + '^2$ ＝ ' + m.a * m.a + ' ＋ ' + m.b * m.b + ' ＝ ' + (m.a * m.a + m.b * m.b) + '。', 'これが斜辺の2乗。2乗してこの数になる数が斜辺の長さ。']; },
    circle(m) { return ['円の面積は $\\pi r^2$。', '半径は ' + m.r + ' cm。$r^2$ ＝ ' + m.r + '×' + m.r + ' ＝ ' + m.r * m.r + '。', '答えは $\\pi$ をつけたまま書く（例：○π）。']; },
    cyl(m) { return ['円柱の体積は「底面積×高さ」＝ $\\pi r^2 h$。', '底面積は $\\pi\\times' + m.r + '^2$ ＝ ' + m.r * m.r + '$\\pi$。', '高さ ' + m.h + ' cm をかける。$\\pi$ をつけたまま答えよう。']; },
    sector(m) { return ['おうぎ形の弧の長さは「円周×中心角/360」。', '円周は $2\\pi\\times' + m.r + '$ ＝ ' + 2 * m.r + '$\\pi$。', '中心角の割合は ' + m.ang + '/360。これを円周にかけて約分しよう。']; },
    tri(m) { return ['三角形の面積は「底辺×高さ÷2」。', '底辺 ' + m.b + '、高さ ' + m.h + '。まずかけ算 ' + m.b + '×' + m.h + ' ＝ ' + m.b * m.h + '。', 'それを 2 でわる。わりきれないときは分数にしよう。']; },
    deriv(m) { const { a, b, x } = m; return ['微分：$ax^2+bx+c$ を微分すると $2ax+b$（定数 $c$ は消える）。', '$f\'(x)$ ＝ ' + 2 * m.a + 'x ＋ ' + sg(m.b) + '。', '$x$ ＝ ' + sg(x) + ' を $f\'(x)$ に代入する。']; },
    integ(m) { return ['積分：$x^n$ の不定積分は $\\dfrac{x^{n+1}}{n+1}$。', '$' + (m.cf === 1 ? '' : m.cf) + 'x^{' + m.n + '}$ の原始関数は $' + (m.cf === 1 ? '' : m.cf) + '\\dfrac{x^{' + (m.n + 1) + '}}{' + (m.n + 1) + '}$。', '上端 ' + m.hi + ' を代入した値から、下端 0 を代入した値（0）をひく。']; },
    // ---- 英語ラボ
    irr(m, q) { const form = m.form === 1 ? '過去形' : '過去分詞'; return ['不規則動詞は、原形 − 過去形 − 過去分詞 をセットで覚える。', '「' + m.v + '」の ' + form + ' が聞かれている。', '規則動詞のように -ed をつけてよいか、まず考えよう。ちがうなら、形が変わる（例：go−went−gone のような）パターンを思い出そう。']; },
    word() { return ['単語の意味は、似た形のことば・習った文を思い出そう。', '品詞（名詞・動詞・形容詞）を決めると、選択肢がしぼれる。', 'まよったら、その語を使う短い文を思いうかべよう。']; },
    plural(m, q) {
      const w = m.w, ans = ans0(q), ruleOk = (re, f) => re.test(w) && f(w) === ans;
      let rule;
      if (ruleOk(/(s|x|z|ch|sh)$/, x => x + 'es')) rule = '語尾が s・x・z・ch・sh のときは、es をつける。';
      else if (ruleOk(/[^aeiou]y$/, x => x.slice(0, -1) + 'ies')) rule = '語尾が「子音字＋y」のときは、y を i に変えて es をつける。';
      else if (ruleOk(/fe?$/, x => x.replace(/fe?$/, 'ves'))) rule = '語尾が f・fe のときは、v に変えて es をつけることが多い。';
      else if (ruleOk(/.*/, x => x + 's')) rule = 'ふつうは s をつけるだけ。';
      else rule = 'ふつうの規則では作れない、特別な形（不規則）の複数形。';
      return ['名詞の複数形は、語尾を見て規則をあてはめる。', '「' + w + '」の語尾を見よう。', rule];
    },
    comp(m, q) {
      const w = m.w, ans = ans0(q); let rule;
      if (/^more |^most /.test(ans)) rule = '音節（母音のかたまり）が長い語は、前に more / most をつける。';
      else if (/ier$|iest$/.test(ans)) rule = '語尾が「子音字＋y」のときは、y を i に変えて er / est をつける。';
      else if (new RegExp('^' + w + '(er|est)$').test(ans) || new RegExp('^' + w.slice(0, -1) + '(er|est)$').test(ans) || /(.)\1(er|est)$/.test(ans)) rule = '短い語は、語尾に er（比較級）/ est（最上級）をつける。最後の字を重ねる語もある。';
      else rule = 'ふつうの規則では作れない、特別な形（不規則）の語。';
      return ['比較級・最上級は、語の長さと語尾で形が決まる。', '「' + w + '」を、短い語・長い語・特別な語のどれか考えよう。', rule + '（' + (m.lv === 1 ? '比較級' : '最上級') + 'を答える）'];
    },
    be(m, q) { const a = ans0(q); return ['be動詞は、主語によって形が決まる。', '主語は「' + m.s + '」。人称（私・あなた・それ以外）と、単数か複数かを考えよう。', a === 'am' ? '主語が I のときだけ使う形。' : a === 'are' ? '主語が you か複数のときに使う形。' : a === 'is' ? '主語が I・you 以外の、単数の3人称（he, she, it, 1つのもの）のときに使う形。' : '原形（be）は、命令文や助動詞のあとで使う形。']; },
    sent(m) { const w = m.s.split(' '); return ['日本語の意味を、まとまりごとに区切って英語の語順（主語→動詞→…）に直そう。', '最初の語は「' + w[0] + '」。', '最初の3語は「' + w.slice(0, Math.min(3, w.length - 1)).join(' ') + '」。のこりの語は、つながりを考えて入れよう。']; },
    listen(m) { const w = m.s.split(' '); return ['音声を聞いて、まず主語と動詞を聞き取ろう。', '選択肢をくらべて、音がちがうところ（単語）を探そう。', '文の最初の語は「' + w[0] + '」。']; },
  };
  const ans0 = q => { const c = (q.c || []).find(x => x[0] === q.a); return c ? String(c[1]) : String(q.a); };

  // ---- 理科ラボ・計算ドリル：解説「公式＝式にあてはめた形＝答え」を、最後の「＝答え」を落として区切る（式は電卓で計算し直せる）
  // 単位の換算（S2）：解説「1 m＝100 cm なので、5 m＝500 cm。」と km/h ↔ m/s。式は「元の数 × 係数」か「÷ 係数」まで（答えは言わない）
  function convHints(q) {
    const e = String(q.e || ''), t = String(q.q || '').normalize('NFKC');
    let m = /^([\d.]+) km\/h ÷ 3\.6/.exec(e.normalize('NFKC'));
    if (/km\/h は何 m\/s/.test(t) || (/m\/s は何 km\/h/.test(t))) {
      const x = (/^([\d.]+)/.exec(t) || [])[1], toMs = /km\/h は何 m\/s/.test(t); if (!x) return null;
      return ['km/h と m/s は、1時間（3600秒）と 1 km（1000 m）の関係で換算する。', toMs ? '1 km/h ＝ 1000 m ÷ 3600 秒 ＝ 1/3.6 m/s。km/h から m/s にするときは 3.6 でわる。' : '1 m/s ＝ 3.6 km/h。m/s から km/h にするときは 3.6 をかける。', '式は ' + x + ' ' + (toMs ? '÷' : '×') + ' 3.6 になる。あとはこれを計算するだけ。'];
    }
    m = /^1 (\S+)＝([\d.]+) (\S+) なので/.exec(e);
    const q2 = /^([\d.]+) (\S+) は何 (\S+) ですか/.exec(t);
    if (!m || !q2) return null;
    const mul = q2[2] === m[1];
    return ['単位のかんけいを思い出そう：1 ' + m[1] + ' ＝ ' + m[2] + ' ' + m[3] + '。', q2[2] + ' から ' + q2[3] + ' へ：' + (mul ? '1 ' + m[1] + ' あたり ' + m[2] + ' 倍になるので、' + m[2] + ' をかける。' : '大きい単位に直すので、' + m[2] + ' でわる。'), '式は ' + q2[1] + ' ' + (mul ? '×' : '÷') + ' ' + m[2] + ' になる。あとはこれを計算するだけ。'];
  }
  function drillHints(q) {
    const parts = String(q.e || '').split('＝');
    if (parts.length < 3) return null;
    // 「密度＝質量÷体積＝89÷10＝8.9 g/cm³」→ 名前・公式・数をあてはめた式・答え。名前がない形（「公式＝式＝答え」）もある
    const named = parts.length >= 4, name = named ? parts[0].trim() : '', formula = (named ? parts[1] : parts[0]).trim(), subst = parts.slice(named ? 2 : 1, -1).join('＝').trim();
    return ['何を求める問題か確認して、使う公式を思い出そう。（' + (q.un ? '答えの単位は ' + q.un : '単位に注意') + '）', '公式：' + (named ? name + '＝' : '') + formula + '。', '数をあてはめた式：' + subst + '。あとは計算して、単位をつけよう。'];
  }
  const UNIT_HINT = { // 特別コース（古文・理科・社会ラボ）：単元ごとの考え方（ja / en）
    K1: [['歴史的仮名遣いは、語のどの位置にあるかで読みが変わる。', 'Historical kana depend on the position in the word.'], ['語中・語尾の「は・ひ・ふ・へ・ほ」は「わ・い・う・え・お」。「ゐ・ゑ・を」は「い・え・お」。', 'In the middle or end of a word: は ひ ふ へ ほ → わ い う え お; ゐ ゑ を → い え お.'], ['「ぢ・づ」は「じ・ず」。「au」「eu」などの長音は「おう」「ょう」になる。', 'ぢ づ → じ ず. Long vowels like au / eu become おう / ょう.']],
    K2: [['古語は、現代語と形が同じでも意味がちがうことがある。', 'Old words may look modern but mean something else.'], ['文の前後から、人・気持ち・場面を考えよう。', 'Use the people, feelings and scene around it.'], ['「あはれ」「をかし」「やがて」など、よく出る古語は意味をセットで覚えよう。', 'Learn common words such as あはれ, をかし and やがて with their meanings.']],
    K3: [['活用表は、語幹＋語尾。語尾だけが変わる。', 'In a conjugation table the stem stays; only the ending changes.'], ['未然・連用・終止・連体・已然・命令の順に、声に出して言ってみよう。', 'Say the six forms in order: 未然, 連用, 終止, 連体, 已然, 命令.'], ['同じ活用の仲間（四段・上二段・下二段…）の型を思い出そう。', 'Recall the pattern of the same conjugation class (四段, 上二段, 下二段…).']],
    K4: [['助動詞は「意味」と「接続（前につく形）」がセット。', 'An auxiliary has a meaning and a connection form.'], ['「る・らる」は未然形、「き・けり」は連用形…と接続で絞れる。', 'Connection narrows it down: る・らる follow 未然形, き・けり follow 連用形…'], ['意味が複数ある助動詞は、前後の文から決める。', 'If it has several meanings, decide from the context.']],
    K5: [['係り結び：文中の係助詞が、文末の形を決める。', 'Kakari-musubi: a particle in the sentence decides the ending.'], ['「ぞ・なむ・や・か」→連体形、「こそ」→已然形で結ぶ。', 'ぞ・なむ・や・か → 連体形; こそ → 已然形.'], ['語尾の形を、活用表の連体形・已然形から選ぼう。', 'Pick the ending from the 連体形 / 已然形 in the table.']],
    K6: [['敬語は、「だれの動作か」で種類が決まる。', 'The type of honorific depends on whose action it is.'], ['動作をする人を高める→尊敬語。動作を受ける人を高める→謙譲語。読み手に丁寧→丁寧語。', 'Raise the doer → 尊敬語; raise the receiver → 謙譲語; politeness to the listener → 丁寧語.'], ['「給ふ」「のたまふ」は尊敬、「奉る」「参る」は謙譲のように、語で覚えよう。', 'Learn words: 給ふ・のたまふ are honorific, 奉る・参る humble.']],
    K7: [['古文を文のまとまり（主語・述語）に区切ろう。', 'Split the sentence into chunks (subject, predicate).'], ['助動詞・助詞の意味を、現代語に置きかえて考えよう。', 'Replace auxiliaries and particles with modern equivalents.'], ['タイルを、主語から順にならべてみよう。', 'Place the tiles from the subject onward.']],
    K8: [['文を1語ずつ区切って、品詞を決めよう。', 'Split into words and decide each part of speech.'], ['活用する語は動詞・形容詞・助動詞、活用しない語は名詞・助詞・副詞。', 'Conjugating words are verbs / adjectives / auxiliaries; others are nouns / particles / adverbs.'], ['まよったら、前の語との接続を見よう。', 'If unsure, check how it connects to the previous word.']],
    K9: [['和歌の修辞法は、音と意味の二重性をさがす。', 'Look for double sound/meaning in waka techniques.'], ['枕詞は、決まった語の前につく5音（あしひきの→山）。掛詞は、同音で2つの意味をもつ。', 'A makurakotoba precedes a fixed word; a kakekotoba has two meanings through one sound.'], ['地名や「ふる（降る・古る）」などの同音異義に注目しよう。', 'Watch for place names and homophones like ふる.']],
    K10: [['漢文は、返り点（レ・一二三）にしたがって読む順を決める。', 'In kanbun, kaeriten marks decide the reading order.'], ['レ点は1字下から返る。一二点は、二のあとに一へ返る。', 'レ returns from the next character; 一二 mark the order 二 → 一.'], ['まず返り点のない字を上から読み、返り点のある字は条件にしたがって戻って読もう。', 'Read unmarked characters downward, then go back as the marks say.']],
    S4: [['図のどの部分の名前を聞かれているか確かめよう。', 'Check which part of the figure is asked.'], ['習った図（細胞・回路・プレート）の位置と見くらべよう。', 'Compare with the diagrams you learned.'], ['矢印や色が指す先を、順にたどろう。', 'Follow where arrows and colours point.']],
    S5: [['グラフは、横軸・縦軸の意味と目盛りの大きさを先に確かめる。', 'Check the axes and the scale first.'], ['読みたい点から、軸にまっすぐ線を引こう。', 'Draw straight lines from the point to the axes.'], ['目盛りの1ますがいくつ分か、数えてから読もう。', 'Work out what one grid step stands for before reading.']],
    S6: [['元素記号は、アルファベット1〜2文字（1文字目は大文字）。', 'Element symbols are 1–2 letters, the first capital.'], ['H・C・N・O・Naなど、よく出る20個ほどをまず覚えよう。', 'Learn the common ~20 first: H, C, N, O, Na…'], ['名前の英語（hydrogen→H など）が手がかりになる。', 'The English name often hints at the symbol.']],
    S7: [['実験の手順は、「準備→操作→観察→片づけ」の流れ。', 'Experiments go: prepare → operate → observe → clean up.'], ['安全のための手順（保護めがね・火を消す）は、先か最後に来る。', 'Safety steps come first or last.'], ['なかま分けは、共通するはたらきや性質で考えよう。', 'Group by shared function or property.']],
    C1: [['年表の問題は、まず「時代」の大きな順（古代→中世→近世→近代→現代）を決める。', 'Order by era first: ancient → medieval → early modern → modern → contemporary.'], ['年号（西暦）がわかるものを先に置こう。', 'Place those with known years first.'], ['のこりは、前後の原因と結果から決めよう。', 'Use cause and effect for the rest.']],
    C2: [['できごとは「原因→結果」、人物は「業績」とセットで覚えている語を思い出そう。', 'Recall event–result pairs and person–achievement pairs.'], ['自信のあるペアから結ぼう。', 'Start with pairs you are sure of.'], ['のこりが少なくなったら、意味を比べよう。', 'When few remain, compare meanings.']],
    C3: [['公民の用語は、「だれが」「何をする」制度かで覚える。', 'Civics terms: who does what in the system.'], ['三権（立法・行政・司法）のどれかを考えよう。', 'Think which of the three powers it belongs to.'], ['意味の文のキーワードに注目しよう。', 'Focus on the keywords in the description.']],
    C4: [['日本地図は、地方（北海道・東北・関東・中部・近畿・中国・四国・九州）に分けて探そう。', 'Find prefectures by region.'], ['まわりの海や、有名な県の位置から近くをたどろう。', 'Use seas and well-known prefectures as landmarks.'], ['リストから選ぶこともできるよ。', 'You can also choose from the list.']],
    C5: [['県庁所在地は、県名とちがうところがある（例：愛知県→名古屋）。', 'Some capitals differ from the prefecture name.'], ['地方区分も、地図の位置から考えよう。', 'Use the map position for regions too.'], ['県名＝市名のものから先に覚えよう。', 'Learn the ones where the names match first.']],
    C6: [['世界地図は、大陸（アジア・ヨーロッパ・アフリカ…）から絞ろう。', 'Narrow down by continent.'], ['大きな国・海・赤道を目印にしよう。', 'Use big countries, oceans and the equator as landmarks.'], ['リストから選ぶこともできるよ。', 'You can also choose from the list.']],
    C7: [['資料（表・グラフ）は、題名・単位・軸を先に読もう。', 'Read the title, units and axes first.'], ['聞かれている数・項目に印をつけて、その行だけ見よう。', 'Mark the asked item and look only at its row.'], ['大小くらべは、数をならべて確かめよう。', 'Line up the numbers to compare.']],
  };

  // ---------------------------------------------------------------- 本体
  const clean = list => { const seen = new Set(), out = []; for (const h of list) { const t = String(h || '').trim(); if (t && !seen.has(t)) { seen.add(t); out.push(t); } } return out; };
  function genericList(q, lang) {
    const en = lang === 'en', T = en ? GEN_T_EN : GEN_T, t = T[q.t] || T.mc, sub = subOfId(q.i);
    const lead = SUB_T[sub] ? SUB_T[sub][en ? 1 : 0] : null;
    return clean([lead ? lead + ' ' + t[0] : t[0], t[1], t[2]]);
  }
  function metaHints(q) {
    const m = q.meta; if (!m || !m.k) return null;
    const k = m.k === 'expr' && q.gen === 'M2' ? 'fracexpr' : m.k;
    const f = GENFN[k]; if (!f) return null;
    try { const r = f(m, q); return r ? clean(r) : null; } catch (e) { return null; }
  }
  function fromExplanation(q, lang) {
    const steps = Array.isArray(q.es) ? q.es.map(String).filter(s => s.trim()) : [];
    const usable = []; for (const s of steps) { if (leaks(q, s)) break; usable.push(s); }
    const list = [];
    const ea = q.ea && !(q.t === 'nu' && leaks(q, q.ea)) ? String(q.ea) : '';
    const cut = (arr, n) => arr.slice(0, n).map((s, i) => (arr.length > 1 ? '(' + (i + 1) + ') ' : '') + s).join('\n');
    if (ea || usable.length) {
      list.push(ea || genericList(q, lang)[0]);
      if (usable.length) {
        const m = usable.length;
        if (m === 1) list.push(usable[0]);
        else if (m === 2) { list.push(cut(usable, 1)); list.push(cut(usable, 2)); }
        else { list.push(cut(usable, Math.ceil(m / 2))); list.push(cut(usable, m)); }
      }
      const out = clean(list);
      if (out.length >= 2) return { list: out.slice(0, 3), src: 'steps' };
    }
    // e を文に区切る（答えが出てくる文は落とす）
    const sn = sentences(q.e).filter(s => !leaks(q, s));
    if (sn.length) {
      const head = ea || genericList(q, lang)[0];
      const l2 = clean([head, sn[0], sn.slice(0, 2).join('')]);
      if (l2.length >= 2) return { list: l2.slice(0, 3), src: 'expl' };
    }
    if (ea || usable.length) return { list: clean([ea || usable[0]].concat(genericList(q, lang).slice(1))).slice(0, 3), src: 'idea' };
    return null;
  }
  // 計算し直して作ったヒントでも、「＝答え」で終わる（答えを言ってしまう）ものは落とす
  function noFinal(q, list) {
    if (q.t !== 'nu') return list;
    const ans = answerStrings(q).filter(a => a.length);
    // 行の終わりが「＝答え」（単位・句点だけがあとに続く）なら、答えを言っている。式の途中の「=0」などは数えない
    const said = (line, a) => new RegExp('[=＝]' + a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^\\d.=＝]{0,6}$').test(strip(line));
    return list.filter(h => !String(h).split('\n').some(line => ans.some(a => said(line, a))));
  }
  function hintsFor(q, ctx) {
    ctx = ctx || {}; const lang = ctx.lang === 'en' ? 'en' : 'ja';
    const au = ctx.authored && ctx.authored[q.i];
    if (Array.isArray(au) && au.length) return { list: clean(au).slice(0, 3), src: 'authored' };
    if (q.hn && Array.isArray(q.hn) && q.hn.length) return { list: clean(q.hn).slice(0, 3), src: 'gen' };
    if (q.gen) {
      const mh = metaHints(q);
      { const f = noFinal(q, mh || []); if (f.length >= 2) return { list: f.slice(0, 3), src: 'gen' }; }
      const u = UNIT_HINT[q.gen];
      if (q.gen === 'S2' && q.t === 'nu') { const c = convHints(q); if (c) return { list: noFinal(q, clean(c)).slice(0, 3), src: 'gen' }; }
      if (q.t === 'nu' && /＝/.test(q.e || '') && (q.gen === 'S1' || q.gen === 'S2' || q.gen === 'S3')) { const d = drillHints(q); if (d) return { list: noFinal(q, clean(d)).slice(0, 3), src: 'gen' }; }
      if (u) return { list: u.map(x => x[lang === 'en' ? 1 : 0]), src: 'gen' };
      if (q.t === 'nu' && /＝/.test(q.e || '')) { const d = drillHints(q); if (d) return { list: clean(d).slice(0, 3), src: 'gen' }; }
    }
    if (!q.gen) { const r = fromExplanation(q, lang); if (r) return r; }
    return { list: genericList(q, lang), src: 'generic' };
  }
  const api = { hintsFor, leaks, genericList, subOfId, GENFN, UNIT_HINT, answerStrings };
  if (typeof module === 'object' && module && module.exports) module.exports = api;
  root.ManabiHints = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
