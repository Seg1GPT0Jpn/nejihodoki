// ふじさわ散歩：手帳・お願い・写真・保存（町と 電車は world.js、きまりは walk.js）
(function () {
  'use strict';
  const $ = id => document.getElementById(id), t = (s, p) => KoboI18n.t(s, p), W = window.FujiWalk, H = window.FujiHooks = {}, KEY = 'kusoge.fujisawa.save', PTS = 'kusoge.fujisawa.pts', SEEN = 'kusoge.fujisawa.seen';
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } }, en = () => document.documentElement.lang === 'en', esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  if (KoboI18n.apply) KoboI18n.apply(document);
  let D = W.load((() => { try { return JSON.parse(ls.get(KEY)); } catch (e) { return null; } })()), F = null, hold = true, shooting = false, tab = 'stamp', tS = 0, tN = 0, tG = 0, popT = 0, url = null;
  const old = !!ls.get(KEY), sfx = (n, a) => { try { KoboAudio.sfx(n, a); } catch (e) {} };
  // ---- 英語：world.js の 文を ことばの 表で おきかえる（駅名・名所は もとの データの 英語名）
  let dict = null, rx = null; window.FujiTR = s => { if (!en()) return s; s = String(s); if (dict) return s.replace(rx, a => dict[a]); return (window.FujiEN || {})[s] || s; };
  function words() { if (!en()) return; dict = Object.assign({}, window.FujiEN); for (const p of F.PL) { dict[p.id] = p.en; if (p.st) dict[p.id + '駅'] = p.en + ' Sta.'; } const ks = Object.keys(dict).sort((a, b) => b.length - a.length); rx = new RegExp(ks.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g'); }
  const nm = p => (en() ? p.en : p.id + (p.st ? '駅' : '')), place = id => F.PL.find(p => p.id === id);
  // ---- スタンプの 絵：駅は 丸、名所は 波の ふち。金は 足で 来た しるし
  const LINE = { jr: '#f08300', odn: '#1e64c8', ods: '#1e64c8', sot: '#1c3f7a', izm: '#1c3f7a', blu: '#1a6fd0', eno: '#2f7d4f', mono: '#5a7fb0' };
  const ICON = [[/駅/, '<path d="M-13 9V-2Q0 -16 13 -2V9z M-4 9V1H4V9"/>'], [/キャンドル/, '<path d="M-5 13L-2 -6H2L5 13z M-6 -6H6V-12H-6z M0 -12V-17"/>'], [/鳥居|神社|宮|門/, '<path d="M-14 -9Q0 -5 14 -9 M-11 -3H11 M-8 -7V13 M8 -7V13"/>'], [/寺|観音/, '<path d="M-15 -3Q0 -7 0 -14Q0 -7 15 -3z M-10 -3V12H10V-3 M-3 12V3H3V12"/>'], [/鐘/, '<path d="M-8 8Q-8 -10 0 -12Q8 -10 8 8z M-10 8H10 M0 8V13"/>'], [/浜|海岸|淵|岩屋/, '<path d="M-15 -4q5 -6 10 0t10 0t10 0 M-15 4q5 -6 10 0t10 0t10 0 M-15 12q5 -6 10 0t10 0t10 0"/>'], [/ヨット|漁港/, '<path d="M-1 6V-14L-11 6z M3 6V-9L11 6z M-13 9H13L9 14H-9z"/>'], [/水族館/, '<path d="M-13 0Q-3 -11 8 0Q-3 11 -13 0z M8 0L15 -6V6z M-7 -1h1"/>'], [/公園/, '<path d="M0 13V2 M0 -14A9 9 0 1 0 .1 -14z"/>'], [/踏切/, '<path d="M-10 -12L10 4 M10 -12L-10 4 M0 -4V14"/>'], [/./, '<path d="M-12 13V-6H0V13 M0 13V-13H12V13 M-8 0H-4 M4 -7H8 M4 0H8 M4 6H8"/>']];
  function mark(p, v, size) {
    const c = v ? (p.st ? LINE[p.ln[0]] || '#1f7fb8' : '#c8452f') : '#8b98a3', a = v ? ' ' : ' stroke-dasharray="3 4" opacity=".75"', ic = p.st ? ICON[0][1] : ICON.slice(1).find(q => q[0].test(p.id))[1], n = p.st ? 0 : 1; let ring = '';
    if (n) { let d = ''; for (let i = 0; i <= 96; i++) { const r = 31 + Math.sin(i / 96 * Math.PI * 2 * 14) * 1.8, q = i / 96 * Math.PI * 2; d += (i ? 'L' : 'M') + (Math.cos(q) * r).toFixed(1) + ' ' + (Math.sin(q) * r).toFixed(1); } ring = '<path d="' + d + 'z"' + a + '/>'; } else ring = '<circle r="31"' + a + '/>';
    return '<svg width="' + size + '" height="' + size + '" viewBox="-37 -37 74 74" aria-hidden="true"><g transform="rotate(' + (v ? -7 : 0) + ')" fill="' + (v ? '#fffdf6' : 'none') + '" stroke="' + c + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + ring + (v ? '<circle r="26" stroke-width="1.2"/>' : '') + '<g fill="none" stroke-width="2.4">' + ic + '</g></g>' + (v === 2 ? '<g transform="translate(23 -23)"><circle r="11" fill="#f0b323" stroke="#fff" stroke-width="2"/><path d="M0 -6L1.8 -2 6 -1.7 2.8 1.1 3.8 5.3 0 3 -3.8 5.3 -2.8 1.1 -6 -1.7 -1.8 -2z" fill="#fff"/></g>' : '') + '</svg>';
  }
  function pop(html, sec) { $('toast').style.opacity = 0; $('pop').innerHTML = html; $('pop').classList.add('on'); popT = sec || 2.4; }
  // ---- 保存
  function save() { if (!F) return; D.x = Math.round(F.P.x * 10) / 10; D.z = Math.round(F.P.z * 10) / 10; D.clock = Math.round(F.clock); ls.set(KEY, JSON.stringify(D)); const n = W.points(D); if (n > (+ls.get(PTS) || 0)) { ls.set(PTS, String(n)); KoboGame.emit('best', { score: n, mode: 'normal' }); } }
  function gain(n0) { const a = W.rank(n0), b = W.rank(W.points(D)); if (a !== b) setTimeout(() => { pop('<div style="font-size:40px">🎉</div>' + t('称号「{n}」になりました', { n: t(b[1]) }), 3); sfx('win'); }, 2300); $('bBook').classList.add('new'); save(); }
  // ---- お願い
  const hour = () => F.clock % 86400 / 3600;
  function told(r) { if (!r) return; const n0 = W.points(D); if (r === 'step') { sfx('ok'); pop('<div style="font-size:34px">✔</div>' + t('その調子！ つぎへ進みましょう'), 1.8); save(); } }
  function tell(e) {
    const c = D.cur && W.REQ.find(q => q.id === D.cur.id), n0 = W.points(D), r = W.tell(D, e); if (!r) return null;
    if (r === 'step') told(r); else { sfx('clear'); pop('<div style="font-size:52px">' + c.ic + '</div><div style="font-size:22px">' + t('お願い達成！') + '</div>' + esc(t(c.n)) + (r === 'done' ? '<br>＋' + c.pt : ''), 2.8); KoboGame.report('stage_clear', { stage: +c.id.slice(1), stars: 3 }); gain(n0); }
    want(); return r;
  }
  const HRS = s => (s.tm ? t('（{a}時から{b}時まで）', { a: s.tm[0], b: s.tm[1] > 24 ? t('翌{n}', { n: s.tm[1] - 24 }) : s.tm[1] }) : '');
  function say(s) {
    if (s.k === 'bike') return t('自転車で {n} m 走る', { n: s.m }); if (s.k === 'ride') return s.ty ? t('{n}に乗る', { n: t(s.ty) }) : t('{n}に乗る', { n: t({ eno: '江ノ電', mono: '湘南モノレール', blu: 'ブルーライン', sot: '相鉄線' }[s.ln]) });
    const n = nm(place(s.p)); return (s.k === 'shot' ? t('{n}の写真をとる', { n }) : t('{n}へ行く', { n })) + HRS(s);
  }
  function near(p) { let b = null; for (const a of p.at) { const d = Math.hypot(a[0] - F.P.x, a[1] - F.P.z); if (!b || d < b.d) b = { d, a }; } return b; }
  // 乗る お願いの 行き先：その 路線の いちばん 近い 駅
  function aim() { const s = W.step(D); if (!s) return null; if (s.p) return near(place(s.p)); if (s.k === 'ride' && !F.P.ride) { const l = s.ln ? [s.ln] : ['odn'], stop = s.ty === 'ロマンスカー' ? ['藤沢', '片瀬江ノ島'] : s.ty ? ['藤沢', '湘南台'] : null; let b = null; for (const p of F.PL) if (p.st && (stop ? stop.includes(p.id) : p.ln.some(k => l.includes(k)))) { const q = near(p); if (!b || q.d < b.d) b = Object.assign(q, { p }); } return b; } return null; }
  function want() {
    const s = W.step(D), b = $('want'), g = F && aim(); b.hidden = !F; if (!F) return; const ab = $('areaBox').getBoundingClientRect(); if (ab.height) b.style.top = Math.round(ab.bottom + 6) + 'px'; F.mark(g && !F.P.ride && !shooting ? g.a : null);
    if (!s) { const q = W.open(D)[0]; b.innerHTML = q ? '<i>📮</i>' + t('町のお願いがあります') + '<small>' + t('手帳をひらいて、えらべます') + '</small>' : '<i>🌟</i>' + t('お願いは、ぜんぶかないました'); return; }
    const q = W.REQ.find(a => a.id === D.cur.id); let sub = '';
    if (s.k === 'bike') sub = t('あと {n} m', { n: Math.max(0, Math.ceil(s.m - D.cur.m)) }) + (F.P.bike ? '' : t('　🚲で乗れます'));
    else if (g) { const a = Math.atan2(g.a[0] - F.P.x, g.a[1] - F.P.z) - Math.atan2(-Math.sin(F.cam.yaw), -Math.cos(F.cam.yaw)); sub = '<b style="display:inline-block;transform:rotate(' + Math.round(-a * 57.3) + 'deg)">⬆</b> ' + (g.p ? nm(g.p) + '　' : '') + (g.d > 999 ? (g.d / 1000).toFixed(1) + ' km' : Math.round(g.d) + ' m'); if (s.tm && !W.inTime(s, hour())) sub += '<br>' + t('時間が合うまで待ちます。メニューで進められます'); else if (s.k === 'shot' && g.d < place(s.p).r + 160) sub += '<br>' + t('📷 ここから写真をとれます'); }
    b.innerHTML = '<i>' + q.ic + '</i>' + esc(say(s)) + '<small>' + sub + '</small>';
  }
  // ---- スタンプ
  function look() {
    const P = F.P; if (P.fly || P.ride) return; const at = [];
    for (const p of F.PL) { const q = near(p); if (q.d > p.r) continue; at.push(p.id); const n0 = W.points(D), v = W.stamp(D, p.id); if (v) { sfx(v === 1 ? 'coin' : 'ok'); pop(mark(p, D.s[p.id], 132) + '<div style="font-size:22px">' + esc(nm(p)) + '</div>' + (v === 2 ? t('自分で来たので、金のスタンプに！') : D.s[p.id] === 2 ? t('自分で来た、金のスタンプ') : t('スタンプをおしました'))); gain(n0); break; } }
    if (at.length) tell({ k: 'go', at, h: hour() });
  }
  // ---- 写真
  function cam(on) { if (on && F.P.ride && F.P.view !== 1) { F.P.view = 1; } shooting = on; $('cam').hidden = !on; document.body.classList.toggle('shoot', on); F.shoot(on); if (on) { F.cam.dist0 = F.cam.dist; F.cam.dist = F.P.ride ? F.cam.dist : 1.5; const s = W.step(D); $('cHint').textContent = s && s.k === 'shot' ? say(s) : t('ドラッグで向きを変えて、丸いボタンでとります'); } else if (F.cam.dist0) F.cam.dist = F.cam.dist0; want(); }
  function shoot() {
    const c = F.snap(), x = c.getContext('2d'), k = c.width / 1000, h = c.height, f = Math.max(11, 13 * k); x.font = '500 ' + f + 'px "M PLUS Rounded 1c",sans-serif'; x.textAlign = 'right'; x.lineWidth = f / 4; x.strokeStyle = 'rgba(0,0,0,.5)'; x.fillStyle = '#fff'; const cr = '© OpenStreetMap contributors / 地理院タイル / PLATEAU'; x.strokeText(cr, c.width - f, h - f); x.fillText(cr, c.width - f, h - f); x.textAlign = 'left'; const wh = $('aName').textContent + '　' + F.fmt(F.clock); x.strokeText(wh, f, h - f); x.fillText(wh, f, h - f);
    $('flash').classList.remove('on'); void $('flash').offsetWidth; $('flash').classList.add('on'); sfx('tap'); D.ph++;
    const at = F.PL.filter(p => near(p).d < p.r + 160).map(p => p.id); cam(false); const done = tell({ k: 'shot', at, h: hour() }); save();
    c.toBlob(b => { if (!b) return; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(b); const p = $('pic'), nme = 'fujisawa-' + D.ph + '.jpg'; p.innerHTML = '<img alt="' + t('とった写真') + '"><div class="row" style="display:flex;gap:10px"><a class="btn" id="pSave" style="text-decoration:none;display:flex;align-items:center" download="' + nme + '">' + t('保存') + '</a><button class="btn on" id="pOk" type="button">' + t('とじる') + '</button></div>'; p.querySelector('img').src = $('pSave').href = url; const show = () => { p.hidden = false; hold = true; $('pOk').focus(); }; if (done) setTimeout(show, 2200); else show(); $('pOk').onclick = () => { p.hidden = true; hold = false; F.canvas.focus(); }; }, 'image/jpeg', .9);
  }
  // ---- 手帳
  function book(k) {
    if (k) tab = k; const el = $('book'), n = W.points(D), r = W.rank(n), x = W.next(n), top = el.hidden ? 0 : $('bkIn').scrollTop, got = Object.keys(D.s).length; let h = '';
    if (tab === 'stamp') {
      h = '<p>' + t('近くまで行くと、スタンプがおされます。歩き・自転車・電車で来ると金になります。さわると、地図でその場所を開きます。') + '</p>'; const G = [['藤沢と江の島の名所', p => !p.st], ['小田急江ノ島線の駅', p => p.st && /od/.test(p.ln[0])], ['江ノ電の駅', p => p.st && p.ln[0] === 'eno'], ['湘南モノレールの駅', p => p.st && p.ln[0] === 'mono'], ['JR東海道線の駅', p => p.st && p.ln[0] === 'jr'], ['相鉄線の駅', p => p.st && /sot|izm/.test(p.ln[0])], ['ブルーラインの駅', p => p.st && p.ln[0] === 'blu']];
      for (const g of G) { const L = F.PL.filter(g[1]); h += '<h3>' + t(g[0]) + '　' + L.filter(p => D.s[p.id]).length + ' / ' + L.length + '</h3><div class="stps">' + L.map(p => '<button type="button" class="stp' + (D.s[p.id] ? '' : ' no') + '" data-p="' + F.PL.indexOf(p) + '">' + mark(p, D.s[p.id] || 0, 58) + esc(nm(p)) + '</button>').join('') + '</div>'; }
    } else if (tab === 'req') {
      const O = W.open(D), cur = D.cur && W.REQ.find(q => q.id === D.cur.id), show = O.filter(q => q !== cur).slice(0, 4), row = (q, c) => '<div class="rq ' + (c || '') + '"><b>' + q.ic + '</b><div><strong>' + esc(t(q.n)) + '</strong>　＋' + q.pt + '<br>' + esc(t(q.tx)) + (c === 'cur' ? '<br><b>▶ ' + esc(say(W.step(D))) + '</b>' : '') + '</div><button type="button" class="btn' + (c ? '' : ' on') + '" data-' + (c === 'cur' ? 'q' : 'r') + '="' + q.id + '">' + (c === 'cur' ? t('やめる') : c === 'ok' ? t('もう一度') : t('引き受ける')) + '</button></div>';
      h = '<p>' + t('時間切れや失敗はありません。気が向いたときに、どうぞ。') + '</p>' + (cur ? row(cur, 'cur') : '') + show.map(q => row(q)).join('') + (O.length > show.length + (cur && !D.r[cur.id] ? 1 : 0) ? '<p>' + t('ひとつかなえると、新しいお願いがとどきます。') + '</p>' : '') + (Object.keys(D.r).length ? '<h3>' + t('かなえたお願い') + '　' + Object.keys(D.r).length + ' / ' + W.REQ.length + '</h3>' + W.REQ.filter(q => D.r[q.id] && q !== cur).map(q => row(q, 'ok')).join('') : '');
    } else {
      const km = v => (v / 1000).toFixed(1) + ' km'; h = '<h3>' + t('散歩の記録') + '</h3><p>' + t('歩いた・走った：{a}　自転車：{b}', { a: km(D.dist - D.bk), b: km(D.bk) }) + '<br>' + t('電車に乗った：{a}回　写真：{b}枚　スタンプ：{c} / {d}', { a: D.tr, b: D.ph, c: got, d: F.PL.length }) + '</p><h3>' + t('服の色') + '</h3><div class="wr">' + W.WEAR.map((a, i) => '<button type="button" data-w="' + i + '"' + (n < a[0] ? ' disabled' : '') + ' class="' + (D.fit === i ? 'on' : '') + '"><i style="background:linear-gradient(' + a[3] + ' 45%,' + a[2] + ' 45%)"></i>' + (n < a[0] ? t('{n}点で選べます', { n: a[0] }) : t(a[1])) + '</button>').join('') + '</div><h3>' + t('称号') + '</h3><p>' + W.RANK.map(a => (n >= a[0] ? '● ' : '○ ') + t(a[1]) + '（' + t('{n}点', { n: a[0] }) + '）').join('<br>') + '</p>';
    }
    el.innerHTML = '<div class="pg" role="dialog" aria-modal="true" aria-label="' + t('散歩の手帳') + '"><header><h2>📔 ' + t('散歩の手帳') + '</h2><button class="btn" type="button" data-x="1">' + t('とじる') + '</button></header><div style="padding:0 14px 10px"><div class="lv"><b>' + t('{n}点', { n }) + '</b><div style="flex:1"><div style="font:800 13px var(--font);margin-bottom:4px">' + t(r[1]) + (x ? '<span style="opacity:.65">　→ ' + t(x[1]) + '（' + t('{n}点', { n: x[0] }) + '）</span>' : '') + '</div><div class="m"><i style="width:' + (x ? (n - r[0]) / (x[0] - r[0]) * 100 : 100) + '%"></i></div></div></div></div><div class="tabs">' + [['stamp', 'スタンプ'], ['req', 'お願い'], ['me', '記録と服']].map(a => '<button type="button" class="btn' + (tab === a[0] ? ' on' : '') + '" data-t="' + a[0] + '">' + t(a[1]) + '</button>').join('') + '</div><div id="bkIn">' + h + '</div></div>';
    el.hidden = false; hold = true; $('bkIn').scrollTop = k ? 0 : top; $('bBook').classList.remove('new');
  }
  function shut() { $('book').hidden = true; hold = false; want(); F.canvas.focus(); }
  function dress() { const a = W.WEAR[D.fit] || W.WEAR[0]; F.wear(a[2], a[3]); }
  $('book').addEventListener('click', e => {
    if (e.target === $('book')) return shut(); const b = e.target.closest('button'); if (!b) return; const d = b.dataset; sfx('tap');
    if (d.x) shut(); else if (d.t) book(d.t); else if (d.r) { W.take(D, d.r); save(); shut(); const q = W.REQ.find(a => a.id === d.r); pop('<div style="font-size:44px">' + q.ic + '</div>' + esc(t(q.n)) + '<br><span style="font-size:13px">' + t('光の柱が目印です') + '</span>', 2.4); } else if (d.q) { D.cur = null; save(); book(); } else if (d.w) { D.fit = +d.w; dress(); save(); book(); }
    else if (d.p) { const p = F.PL[+d.p], a = near(p).a; shut(); F.look(a[0], a[1]); F.toggleMap(); }
  });
  // ---- 自転車・ボタン
  function bike() { if (F.P.ride || F.P.fly) return F.toast(F.P.ride ? '電車の中では乗れません' : '地上におりてから乗りましょう', 1.4); const v = F.toggleBike(); $('bBike').classList.toggle('on', v); F.cam.dist = Math.max(F.cam.dist, v ? 6 : 4.6); F.toast(v ? '自転車<small>駅や建物の中では、押して歩きます</small>' : '歩き', 1.4); want(); }
  function photo() { if (!F || hold) return; cam(!shooting); }
  const pm = KoboUI.pauseMenu({ title: t('ひと休み'), home: '../', onOpen: () => { hold = true; save(); }, onResume: () => { hold = false; KoboGame.menuClosed && KoboGame.menuClosed(); F.canvas.focus(); }, onSettings: () => KoboUI.openSettings({ game: 'fujisawa' }), extra: [
    { label: t('時間を進める（昼 → 夕 → 夜）'), onClick: () => { pm.close(); hold = false; F.cycleTime(); } }, { label: t('遊び方'), onClick: () => help() }, { label: t('画質を切りかえる（開き直します）'), onClick: () => F.flipQ() }] });
  function help() { const b = document.createElement('div'); b.innerHTML = '<h3>' + t('操作') + '</h3><ul>' + (F && F.touch ? ['画面の左側をドラッグすると歩きます。右側で向きを変え、2本指で近づいたり離れたりします。'] : ['WASDか矢印で歩き、Shiftで走り、Spaceで跳びます。ドラッグで向き、ホイールで近さが変わります。', 'B 自転車　P 写真　N 手帳　M 地図　F 空を飛ぶ　T 時間　E 乗る・おりる　V 前の景色　X 早送り']).concat(['駅に近づくと、時刻表が出ます。「次の電車まで時間を進める」を押して、ホームで待ちましょう。', '止まっている電車のそばで「乗る」。着いた駅で「降りる」。', '空を飛んでいるあいだは、スタンプはおされません。']).map(s => '<li>' + t(s) + '</li>').join('') + '</ul>'; if (window.KoboHow) KoboHow('fujisawa', b); KoboUI.sheet({ title: t('遊び方'), body: b, actions: [{ label: t('とじる'), variant: 'primary', block: true }] }).open(); }
  $('bBook').onclick = () => { if (F && !hold) { if (shooting) cam(false); book(W.open(D).length && !D.cur && !Object.keys(D.r).length ? 'req' : tab); } }; $('want').onclick = () => { if (F && !hold) book('req'); }; $('bBike').onclick = () => { if (F && !hold) bike(); }; $('bCam').onclick = photo; $('cBack').onclick = () => cam(false); $('cShot').onclick = shoot; $('bMenu').onclick = () => { if (F && !hold) pm.open(); };
  // ---- world.js から
  let front = true; H.scene = () => front; H.hold = () => hold; H.save = save; H.start = () => (old ? D : null);
  H.key = e => { const c = e.code; if (shooting && (c === 'Space' || c === 'Enter')) { shoot(); e.preventDefault(); return true; } if (c === 'KeyB') return bike(), true; if (c === 'KeyP') return photo(), true; if (c === 'KeyN') return book(), true; if (c === 'Escape' && $('mapOv').hidden) { if (shooting) cam(false); else pm.open(); return true; } return false; };
  H.moved = (m, on) => { if (F.P.fly) return; W.walk(D, m, on); if (on && m > 0 && m < 60) tell({ k: 'bike', m }); };
  H.warp = () => { if (F) W.warp(D); }; H.board = r => { D.tr++; D.way = W.FAR; F && F.toggleBike(false); $('bBike').classList.remove('on'); setTimeout(() => tell({ k: 'ride', ln: r.tl[0].l.key === 'ods' ? 'odn' : r.tl[0].l.key === 'izm' ? 'sot' : r.tl[0].l.key, ty: r.type }), 0); };
  H.frame = dt => { if ((tS -= dt) <= 0) { tS = .6; look(); } if ((tG -= dt) <= 0) { tG = .15; want(); } if ((tN += dt) > 20) { tN = 0; save(); } if (popT > 0 && (popT -= dt) <= 0) $('pop').classList.remove('on'); };
  H.fail = () => { $('loading').querySelector('.wave').hidden = true; $('fRow').innerHTML = '<button class="btn" type="button" onclick="location.reload()">' + t('もう一度読みこむ') + '</button><a class="btn" style="text-decoration:none;display:flex;align-items:center" href="../">' + t('ゲーム一覧へ戻る') + '</a>'; };
  const bar = $('loading').querySelector('.wave i'); let ld = 6; const lt = setInterval(() => { if (F) return clearInterval(lt); ld = Math.min(94, ld + (95 - ld) * .05); bar.style.width = ld + '%'; }, 400);
  H.early = () => $('front').classList.add('see'); // とちゅうの けしきが 見える
  H.ready = f => {
    F = f; words(); dress(); if (old) $('bBook').classList.toggle('new', false); $('front').classList.add('see'); $('fRow').innerHTML = '<button class="btn go" id="fGo" type="button">' + t(old ? 'つづきから' : '散歩をはじめる') + '</button><button class="btn" id="fHow" type="button">' + t('遊び方') + '</button><a class="btn" style="text-decoration:none;display:flex;align-items:center" href="../">' + t('ホームへ') + '</a>';
    $('fHow').onclick = help; $('fGo').onclick = () => { front = false; F.shoot(false); $('front').hidden = true; document.body.classList.remove('front'); hold = false; ls.set(SEEN, '1'); KoboGame.emit('play_start', { mode: 'normal' }); if (!old && !Object.keys(D.r).length && !D.cur) W.take(D, 'r1'); save(); want(); F.canvas.focus(); F.toast(old ? 'おかえりなさい' : 'ようこそ、藤沢へ<small>光の柱へ、歩いてみましょう</small>', 3); }; $('fGo').focus();
    KoboGame.register({ id: 'fujisawa', pause() { if (!hold) pm.open(); }, resume() {}, dispose() { save(); }, isIdle: () => hold, save }); addEventListener('pagehide', save); if (KoboGame.watchGL) KoboGame.watchGL(F.canvas, { onRestored: () => location.reload() });
    window.__fuji = { F, W, H, get D() { return D; }, set D(v) { D = v; }, look, tell, book, shut, cam, shoot, bike, aim, save, thumb() { front = false; F.shoot(false); $('front').hidden = true; document.body.classList.remove('front'); for (const e of document.querySelectorAll('.hud,#want,#act,#waitBar,#touchBtns,#pop')) e.style.visibility = 'hidden'; hold = false; F.clock = 10 * 3600; D.cur = null; F.mark(null); F.warp(-560, 3440); if (!F.P.bike) F.toggleBike(true); F.P.face = -2.2; F.cam.yaw = 3.35; F.cam.pitch = .16; F.cam.dist = 3.9; for (const l of F.labels) l.maxD = 0; return true; }, get hold() { return hold; }, set hold(v) { hold = v; } };
  };
  // 3D が 使えない 端末では、町を 読みこまずに 知らせる
  let gl = null; try { const c = document.createElement('canvas'); gl = c.getContext('webgl2') || c.getContext('webgl'); const x = gl && gl.getExtension('WEBGL_lose_context'); x && x.loseContext(); } catch (e) {}
  if (gl) import('./world.js').catch(e => { H.fail(e); $('loading').querySelector('.msg').textContent = t('読み込みに失敗しました'); });
  else { H.fail(); clearInterval(lt); $('loading').querySelector('small').hidden = true; $('loading').querySelector('.msg').textContent = t('この端末では3Dの町を表示できません'); }
})();
