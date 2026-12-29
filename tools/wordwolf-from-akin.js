#!/usr/bin/env node
// あてっこの お題（akin/data・akin/big）から、ワードウルフの ペアを 作る → tools/wordwolf-src/part08-akin.js
//   node tools/wordwolf-from-akin.js && node tools/wordwolf-build-words.js
// 似た ものどうしを 組に する。ヒントは あてっこの「はい」の 質問。検査（WordWolfEngine.validate）に 落ちる 組は 入れない
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), at = p => path.join(ROOT, p);
const A = require(at('akin/engine.js')), W = require(at('wordwolf/engine.js')); for (const f of ['animals', 'foods', 'sports', 'countries', 'jobs', 'things']) require(at('akin/data/' + f + '.js'));
const base = fs.readdirSync(at('tools/wordwolf-src')).filter(f => /^part\d+.*\.js$/.test(f) && !/^part08/.test(f)).map(f => require(at('tools/wordwolf-src/' + f)));
const used = new Set(); base.forEach(p => Object.values(p.pairs || {}).forEach(s => s.split('\n').filter(l => l.includes(' || ')).forEach(l => l.split(' || ').forEach(x => used.add(x.split('|')[0].trim()))))); const usedEn = new Set();
const N0 = base.find(p => p.cats).cats.length, CATS = [['wchar', 'アニメ・ゲームのキャラ', 'Anime & game characters', 'char'], ['wanime', 'まんが・アニメ', 'Manga & anime', 'work'], ['wwork', '映画・ゲーム・本', 'Movies, games & books', 'work'], ['winst', '楽器', 'Instruments', 'inst'], ['wperson', 'れきしの人・有名人', 'People of the past', 'person'], ['wworld', '世界の場所・国', 'Places & countries', 'world']];
const ix = id => { const i = CATS.findIndex(c => c[0] === id); return i >= 0 ? N0 + i : base.find(p => p.cats).cats.findIndex(c => c[0] === id); };
const G = (g, s) => s.trim().split('\n').map((l, i) => `gen.${g}.${i + 1}|${l}`).join('\n');
const gen = [G('char', `お話の中に出てきます。|They appear in a story.
絵や映像で見ることができます。|You can see them in pictures or on screen.
見た目に特徴があります。|They have a look of their own.
性格が話題になります。|People talk about their personality.
まねをする人がいます。|Some people imitate them.
グッズになることがあります。|They can be turned into goods.
好きな人がたくさんいます。|They have many fans.
名前を聞くと顔がうかびます。|The name brings a face to mind.
考えた作者がいます。|Someone created them.
仲間やライバルがいます。|They have friends or rivals.
見せ場があります。|They have their big moments.
実際に会うことはむずかしいです。|It is hard to meet them for real.
せりふや動きが思い出されます。|People remember their lines or moves.`), G('work', `作った人がいます。|Someone made it.
物語や世界があります。|It has a story or a world.
題名があります。|It has a title.
友だちと感想を話せます。|You can talk about it with friends.
ひまなときに楽しめます。|You can enjoy it in your free time.
最後まで見たくなります。|You want to get to the end.
登場する人やものがあります。|There are people or things in it.
好きな場面がある人もいます。|Some people have a favorite scene.
ファンがいます。|It has fans.
くり返し楽しむ人もいます。|Some enjoy it again and again.
気分が変わります。|It can change your mood.
国をこえて知られています。|It is known across borders.
新しい発見があります。|You may discover something new.`), G('inst', `音が出ます。|It makes sound.
練習すると上手になります。|You get better with practice.
曲の中で使われます。|It is used in tunes.
人前で使うことがあります。|It may be used in front of people.
大きさや形に種類があります。|It comes in sizes and shapes.
ていねいにあつかいます。|You handle it with care.
作る職人がいます。|There are makers who craft it.
聞いて楽しむ人がいます。|People enjoy listening to it.
音楽の時間に話題になります。|It may come up in music class.
ほかのものと合わせることもあります。|It can be used together with others.
手や体を使います。|You use your hands or body.
お店で見かけます。|You may see it in a shop.
リズムやメロディーに関わります。|It has to do with rhythm or melody.`), G('person', `本にのっています。|You can read about them in books.
名前がのこっています。|Their name lives on.
今はもういません。|They are no longer alive.
くわしく調べる人がいます。|Some people study them closely.
写真や絵で見ることができます。|You can see them in photos or pictures.
生まれた国や町があります。|They have a home country or town.
仕事や活動で知られています。|They are known for their work.
語りつがれています。|Their story is still told.
テレビで取り上げられることがあります。|They may be featured on TV.
学校で習うこともあります。|You may learn about them at school.
あこがれる人がいます。|Some people look up to them.
その時代に生きていました。|They lived in their own time.
ゆかりの場所があります。|There are places linked to them.`), G('world', `地図で探せます。|You can find it on a map.
旅行で行く人がいます。|Some people travel there.
写真で見ることができます。|You can see it in photos.
名前を聞いたことがある人が多いです。|Many people have heard its name.
そこでしか見られないものがあります。|There are things only seen there.
近くに住む人がいます。|People live nearby.
行き方を調べます。|You look up how to get there.
思い出になります。|It makes memories.
ニュースに出ることがあります。|It can be in the news.
天気や季節で様子が変わります。|It changes with the weather or season.
本やテレビで紹介されます。|Books and TV introduce it.
おみやげがあることも多いです。|There are often souvenirs.
日本から行くこともできます。|You can go there from Japan.`)].join('\n');
const vocab = new Map(), key = {}; let kn = 0;
const strip = s => s.replace(/（[^）]*）/g, '').replace(/ \([^)]*\)/g, '');
function hint(q) { // 質問 → ヒントの文
  const k0 = q.ja; if (k0 in key) return key[k0]; let j = strip(q.ja), e = strip(q.en); const J = j.replace(/？$/, '');
  j = /が入る$/.test(J) ? J.replace(/入る$/, '入ります。') : /に出てくる$/.test(J) ? J.replace(/くる$/, 'きます。') : /に世に出た$/.test(J) ? J.replace(/出た$/, '出ました。') : /生まれた$/.test(J) ? J.replace(/生まれた$/, '生まれました。') : /に(ある|なる)$/.test(J) ? J.replace(/る$/, 'ります。') : /(なかま|作品|の人|キャラクター|女性|[」都市山川湖島城橋類画])$/.test(J) ? J + 'です。' : `「${J}？」には「はい」です。`;
  e = `“${e}” — yes.`; if (j.length > 30 || e.length > 60 || /[ぁ-んァ-ヶ一-龠]/.test(e) || j.includes('|') || e.includes('|') || /酒|ビール|ワイン|たばこ|タバコ|殺|死|銃|爆|麻薬|ギャンブル|パチンコ|戦争|宗教|ディズニー|ポケモン|ドラえもん|ガンダム/.test(j)) return (key[k0] = null); const k = 'ak' + (kn++); vocab.set(k, `${k}|${j}|${e}`); return (key[k0] = k);
}
const SETS = [['big/characters', 'wchar', 420], ['big/anime', 'wanime', 420], ['big/movies', 'wwork', 130], ['big/games', 'wwork', 150], ['big/books', 'wwork', 100], ['big/instruments', 'winst', 130], ['big/people', 'wperson', 420], ['big/world', 'wworld', 170], ['countries', 'wworld', 999], ['animals', 'animals', 999], ['foods', 'food', 999], ['sports', 'sports', 999], ['jobs', 'jobs', 999], ['things', 'home', 999]];
const groups = [];
for (const [src, cat, max] of SETS) {
  const big = src.startsWith('big/'), id = src.replace('big/', ''), th = big ? A.compileTheme({ id, big: JSON.parse(fs.readFileSync(at('akin/big/' + id + '.json'), 'utf8')) }, [], 'ja') : A.compileTheme(A.THEMES.find(d => d.id === id));
  const list = []; for (const it of th.items) { if (list.length >= max) break; if (it.ja.length > 12 || /[A-Za-z0-9|]/.test(it.ja) || used.has(it.ja) || it.en.length < 2 || it.en.length > 28 || usedEn.has(it.en.toLowerCase()) || /[ぁ-んァ-ヶ一-龠|]/.test(it.en)) continue;
    const ks = []; th.attrs.forEach((a, k) => { if (it.v[k] >= 0.99 && !a.name) { const h = hint(a.q); if (h) ks.push(h); } }); if (ks.length < 2) continue; list.push({ ja: it.ja, en: it.en, ks: ks.length > 14 ? ks.slice(0, 7).concat(ks.slice(-7)) : ks }); used.add(it.ja); usedEn.add(it.en.toLowerCase()); }
  const out = []; const left = list.slice(); while (left.length > 1) { const a = left.shift(); let b = -1, bs = 0; left.forEach((x, i) => { if (x.ja.includes(a.ja) || a.ja.includes(x.ja) || x.en.toLowerCase().includes(a.en.toLowerCase()) || a.en.toLowerCase().includes(x.en.toLowerCase())) return; const c = x.ks.filter(k => a.ks.includes(k)).length, d = x.ks.length + a.ks.length - 2 * c, s = c / (c + d) - (d < 1 ? 1 : 0) - i * 0.0004; if (s > bs) { bs = s; b = i; } }); if (b < 0) continue; out.push([a, left.splice(b, 1)[0]]); }
  groups.push([ix(cat), out]);
}
const write = () => { const P = {}; const us = new Set(); for (const [c, ps] of groups) { P[c] = (P[c] || []).concat(ps.map(p => { p.forEach(x => x.ks.forEach(k => us.add(k))); return p.map(x => `${x.ja}|${x.en}|${x.ks.join(' ')}`).join(' || '); })); }
  fs.writeFileSync(at('tools/wordwolf-src/part08-akin.js'), '// tools/wordwolf-from-akin.js が あてっこの お題から 作った ペア（直接は 編集しない）\n\'use strict\';\nmodule.exports = {\n  cats2: ' + JSON.stringify(CATS) + ',\n  gen: `\n' + gen + '`,\n  vocab: `\n' + [...vocab].filter(([k]) => us.has(k)).map(x => x[1]).join('\n') + '`,\n  pairs: {\n' + Object.entries(P).map(([c, l]) => `    ${c}: \`\n${l.map(x => x.replace(/[`\\$]/g, '')).join('\n')}\`,`).join('\n') + '\n  },\n};\n'); return Object.fromEntries(Object.entries(P).map(([c, l]) => [c, l.length])); };
for (let round = 0; round < 6; round++) { // 検査に 落ちた 組を のぞく
  write(); require('child_process').execFileSync('node', [at('tools/wordwolf-build-words.js')], { stdio: 'ignore' }); delete require.cache[at('wordwolf/words.js')]; const D = require(at('wordwolf/words.js')), bad = W.validate(D), names = new Set(); for (const b of bad) { const m = /^#\d+ ([^/]+)\/(.+?)( |$)/.exec(b); if (m) names.add(m[1]); }
  const E2 = new Set(); W.pairsOf(D).forEach(p => { if (p.a.t.length < 2 || p.b.t.length < 2 || p.a.all.length < 15 || p.b.all.length < 15 || (p.a.t.length === p.b.t.length && p.a.t.every(t => p.b.t.includes(t)))) E2.add(p.a.ja); });
  let n = 0; for (const g of groups) { const l = g[1].length; g[1] = g[1].filter(([a]) => !names.has(a.ja) && !E2.has(a.ja)); n += l - g[1].length; } console.log('round', round, 'bad', bad.length, 'dropped', n, bad.slice(0, 3)); if (!n) break;
}
console.log(write());
