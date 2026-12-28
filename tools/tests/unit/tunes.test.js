// 共通の BGM（common/tunes.js）：ファイルが ある・小さい・くり返しが 曲の中・つかうページが 読みこんでいる
'use strict';
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '../../..'), T = require(path.join(root, 'common/tunes.js')); let n = 0;
const ok = (c, m) => { if (!c) { console.error('FAIL ' + m); process.exit(1); } n++; };
for (const k in T.TUNES) { const q = T.TUNES[k], f = path.join(root, q.dir || 'common/bgm', q.f), len = fs.statSync(f).size / (q.dir ? 16000 : 12000), // 128 kbps in galaxy/bgm, 96 kbps in common/bgm
    _ = 0; ok(len < 190, k + ' too big'); ok(q.loop[0] > 0 && q.loop[1] > q.loop[0] + 30 && q.loop[1] < len - 0.5, k + ' loop'); ok(q.ja && q.en, k + ' name'); }
const plays = []; let want = { k: 'hop', g: 1 }, tick = null; globalThis.KoboAudio = { bgm: { use() {}, play(u, o) { plays.push('play ' + u.split('/').pop() + ' ' + !!o.loop); }, stop() { plays.push('stop'); }, duck(g) { plays.push('duck ' + g); } } };
const si = globalThis.setInterval; globalThis.setInterval = f => { tick = f; return 1; }; T.follow(() => want); tick(); want = { k: 'hop', g: 0.5 }; tick(); want = null; tick(); tick(); want = { k: 'nothing' }; tick(); globalThis.setInterval = si;
ok(plays.join(',') === 'play hop-march.mp3?b=1 true,duck 1,duck 0.5,stop', plays.join(','));
const html = fs.readFileSync(path.join(root, 'hop/index.html'), 'utf8'), sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8'); ok(html.indexOf('common/audio.js') < html.indexOf('common/tunes.js') && /KoboTunes\.follow/.test(html), 'hop loads it'); ok(sw.includes("'./common/tunes.js'") && sw.includes("'common/bgm/'"), 'sw knows it');
// ゲームの 1行（data-tune）：ある曲を さし、audio.js の あとに あり、どの ゲームにも 曲が つく（指揮者ゲーム＝自分で 演奏 は のぞく。まなびは 小さめの 曲で、読み上げの あいだ 止まる）
const reg = require(path.join(root, 'common/games.js')), games = (globalThis.KOBO_REGISTRY || reg.KOBO_REGISTRY || reg).games, OWN = ['orchestra', 'galaxy']; ok(games.length >= 45, 'registry');
for (const g of games) { const h = fs.readFileSync(path.join(root, g.path, 'index.html'), 'utf8'), m = h.match(/common\/tunes\.js"(?: data-tune="(\w+)")?/); if (OWN.includes(g.id)) { ok(!m, g.id + ' has its own sound'); continue; } ok(m && h.indexOf('common/audio.js"') < m.index && h.indexOf('common/audio.js"') > 0, g.id + ' loads the tunes after audio.js'); const scene = (h.match(/function sceneTune\(\)[\s\S]*?\n\}/) || [])[0], ks = scene ? [...scene.matchAll(/k: (?:boss \? '(\w+)' : )?'(\w+)'/g)].flatMap(z => z.slice(1).filter(Boolean)) : [m[1] || (h.match(/KoboTunes\.follow\([\s\S]{0,160}?k: '(\w+)'/) || [])[1]]; ok(ks.length, g.id + ' has a tune'); for (const k of ks) ok(T.TUNES[k], g.id + ' tune ' + k); }
console.log('tunes: ' + n + ' passed, 0 failed');
