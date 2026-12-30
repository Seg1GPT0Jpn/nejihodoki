// もうひとつの首都圏：駅の 名前。時代に 合わない 名前（センター北・たまプラーザ など）を つけない／同じ 名前を 2つ つけない。window.RailNames
(function (root) {
  'use strict';
  // 昔から ある 地名と 言えない もの。ほんとうに その 駅が 開業した 年からは 使って よい
  const NEW = /センター|[ァ-ヴー]{2,}|[ぁ-ん]{2,}|台$|[がヶケ]丘|ヶ原団地|団地|都市|中央|公園|大学|学園|学校|高校|大前|工大|学芸|前$|駅|口$|空港|市場|市役所|区役所|県庁|都庁|会館|競技|体育|運動|総合|国際|流通|産業|貨物|埠頭|ふ頭|操車|車庫|動物|植物|遊園|霊園|緑地|美術|科学|文化|技術|研究|病院|医療|工業|工場|製鉄|石油|発電|競馬|競輪|球場|展示|海岸公園|臨海|湾岸|海浜|緑園|林間|湘南|地下鉄|都電|都立|丁目|・|国大|市大|.市$|田園|多摩湖|多摩境|相模湖|相模大野|高島平|平和島|昭和|昭島|整備|天空|日の出|^青海|安善|扇|^大川$|^浅野$|^白石$|海芝浦|鶴見小野|鈴木町|川崎新町|小島新田|国立|開成|緑町|国道|彫刻|大通り|八景島|幸浦|福浦|鳥浜|舞浜|花小金井|清澄|白金高輪|溜池|南長崎|若松河田|桜街道|甲州街道|片瀬山|常盤平|潮見|立飛|花月|学習院|塩浜|法典|山麓|山頂|新座|馬喰横山|富士見町|上野御徒町|[A-Za-zＡ-Ｚ]/;
  const OKN = /^(新宿|新橋|新川|新町|新丸子|東京|東山|西谷|西村|南町|北山|北野|北沢|溝ノ口|川口|登戸口|井の頭|四ツ谷|中野|中山|中田|中原|中川)$/, SIDE = /^(新|東|西|南|北|中)(?=..)|(東|西|南|北)$/;
  const strip = n => n.replace(/^(武蔵|京急|京王|京成|小田急|相鉄)(?=..)/, '').replace(/^本厚木$/, '厚木').replace(/^上溝$/, '溝').replace(/溝ノ口/, '溝口').replace(/〈.*〉|（.*）|\(.*\)/, '');
  const old = n => { const s = strip(n); return OKN.test(s) || !NEW.test(s) && !SIDE.test(s) ? s : ''; };
  // その 年に 使える 名前（ほんとうの 駅が あれば そのまま）。だめなら ''
  const at = (s, year) => (s.d <= year ? s.n : old(s.n));
  // q の 近くの 名前を えらぶ。taken(名前)＝もう 使って いるか、town＝町の 昔の 名前、show(駅の 番号, 名前)＝画面の 言葉に する
  function pick(st, q, year, taken, town, o) {
    o = o || {}; const show = o.show || ((i, n) => n), side = o.side || ((d, n) => '東南西北'[d] + n), L = st.map(s => [Math.hypot(s.x - q.x, s.y - q.y), s]).filter(a => a[0] < 3.2).sort((a, b) => a[0] - b[0]);
    for (const [d, s] of L) { const n = at(s, year); if (d < 1.8 && n) { const t = show(s.i, n); if (t && !taken(t)) return t; } }
    if (town && !taken(town)) return town;
    const base = L.map(([, s]) => [s, at(s, year)]).filter(a => a[1]).map(([s, n]) => [show(s.i, n), s]).concat(town ? [[town, q.c || q]] : []);
    for (const [n, s] of base) { if (!n) continue; const dx = q.x - s.x, dy = q.y - s.y, d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3, t = side(d, n); if (!taken(t)) return t; }
    const b = town || (base[0] || [''])[0] || o.none || '停車場'; for (let i = 2; ; i++) { const t = (o.num || ((n, i) => n + '第' + i))(b, i); if (!taken(t)) return t; }
  }
  const api = { old, at, pick };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RailNames = api;
})(typeof self !== 'undefined' ? self : globalThis);
