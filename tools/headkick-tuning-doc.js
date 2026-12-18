#!/usr/bin/env node
// ずつきサッカーの「調整ノート」を作る：headkick/config.js の数字（物理・キック・ステータス・ひっさつ・META のぜんぶ）を 1つずつ表にして docs/headkick-tuning.md に書く。
//   node tools/headkick-tuning-doc.js          書きなおす
//   node tools/headkick-tuning-doc.js --check  いまの config.js と docs/headkick-tuning.md が合っているか（unit テストが使う）
// 説明は config.js の行のおわりの「// …」と「// ---- …」の見出しから取る。数字をかえたら、このスクリプトで書きなおす（テストが、古いままだと知らせる）。
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const CFG_FILE = path.join(ROOT, 'headkick/config.js'), DOC = path.join(ROOT, 'docs/headkick-tuning.md');
const C = require(CFG_FILE);

function comments() {
  const src = fs.readFileSync(CFG_FILE, 'utf8').split('\n'), note = {}, head = {}; let section = '';
  for (const line of src) {
    const h = /^\s*\/\/ ----\s*(.*)$/.exec(line); if (h) { section = h[1].trim(); continue; }
    const m = /^(.*?)\/\/\s*(.*)$/.exec(line); if (!m || !m[1].trim()) continue;
    const keys = [...m[1].matchAll(/([A-Za-z_][A-Za-z0-9_]*):/g)].map(x => x[1]); for (const k of keys) { if (!(k in note)) note[k] = m[2].trim(); }
    void head;
  }
  return { note, section };
}
function leaves(o, p, out) {
  if (Array.isArray(o)) { if (o.every(v => typeof v === 'number')) out.push([p, JSON.stringify(o)]); else if (o.every(v => v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every(x => typeof x !== 'object'))) o.forEach((v, i) => leaves(v, p + '[' + (v.id || i) + ']', out)); else o.forEach((v, i) => leaves(v, p + '[' + i + ']', out)); return; }
  if (o && typeof o === 'object') { for (const k of Object.keys(o)) leaves(o[k], p ? p + '.' + k : k, out); return; }
  if (typeof o === 'number' || typeof o === 'boolean') out.push([p, String(o)]);
}
function build() {
  const { note } = comments();
  const groups = { '試合・ボール・ゴール（物理）': ['MATCH_SECS', 'MATCH_OPTIONS', 'KICKOFF_FRAMES', 'GOAL_FRAMES', 'START_FRAMES', 'CAP_EXTRA', 'W', 'H', 'GROUND', 'NETV', 'BALL', 'GOAL'], 'プレイヤー・キック・ステータス・ひっさつ（物理）': ['PL', 'KICK', 'STAT', 'SUP'], 'M3：リーグ・育成・ごほうび（META）': ['META'] };
  const lines = ['# ずつきサッカー 調整ノート', '', '`headkick/config.js` の数字を ぜんぶ一覧にしたもの（`node tools/headkick-tuning-doc.js` で作りなおす。古くなると unit テストが知らせる）。', '', '- 物理（ボール・キック・プレイヤー）をかえたら、オンラインが合わなくなるので **`NETV` を1つ上げ**、`HK_GOLDEN_PRINT=1 node tools/tests/unit/headkick-engine.test.js` で正解の指紋を作りなおす。',
    '- `META`（育成・ごほうび）は オンライン対戦に関係ない。かえたら `node tools/tests/unit/headkick-balance.test.js`（序盤のバランス）と `headkick-meta.test.js` を流す。`HK_SIM=1` を付けると ボットの数字（初昇格までの試合数・パック/日・コイン/日 など）が出る。', '- 感じをかえるときの目安：ボールが軽い → `BALL.GRAV` を下げる／はずみ → `BALL.REST_*`／キックの強さ → `KICK.*.power` と `STAT.sht`／ジャンプ → `PL.JUMP` `PL.GRAV`／走る → `PL.SPEED` `PL.ACC`／ゴールの高さ → `GOAL.BAR_Y`。', ''];
  for (const [title, keys] of Object.entries(groups)) {
    lines.push('## ' + title, '', '| 場所 | 値 | 説明 |', '|---|---|---|');
    for (const k of keys) { const out = []; leaves(C[k], k, out); for (const [p, v] of out) { const last = p.replace(/\[[^\]]*\]/g, '').split('.').pop(); lines.push('| `' + p + '` | `' + v.replace(/\|/g, '\\|') + '` | ' + (note[last] || '').replace(/\|/g, '\\|') + ' |'); } }
    lines.push('');
  }
  return lines.join('\n');
}
if (require.main === module) {
  const text = build();
  if (process.argv.includes('--check')) { const cur = fs.existsSync(DOC) ? fs.readFileSync(DOC, 'utf8') : ''; if (cur !== text) { console.error('docs/headkick-tuning.md is out of date: run  node tools/headkick-tuning-doc.js'); process.exit(1); } console.log('tuning doc is up to date'); }
  else { fs.writeFileSync(DOC, text); console.log('wrote ' + path.relative(ROOT, DOC) + ' (' + text.split('\n').length + ' lines)'); }
}
module.exports = { build, DOC, CFG_FILE };
