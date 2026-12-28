// おもちゃ大乱闘（brawl）：アイテム・とっておき（切り札）・しかけ・チーム・体力制・ひとり用の特別な遊び（ホームラン／まとあて／おおぜい組手）。
// engine.js から呼ばれる。決まった結果の一部なので、乱数は E.rnd(st) だけ・状態はふつうの {} と数だけ（オンラインの巻きもどしでもそのまま使える）。
// これらを使わない試合では、状態に何も足さない。
(function (root) {
  'use strict';
  // どんなアイテムか。w＝出やすさ、touch＝さわるだけで効く
  const ITEMS = {
    cake: { w: 8, touch: 1, name: { ja: 'デコレーションケーキ', en: 'Party Cake' }, desc: { ja: 'ダメージを50回復', en: 'Heals 50%' } },
    candy: { w: 14, touch: 1, name: { ja: 'ドロップ', en: 'Candy Drop' }, desc: { ja: 'ダメージを15回復', en: 'Heals 15%' } },
    boots: { w: 8, touch: 1, name: { ja: 'ばねぐつ', en: 'Spring Boots' }, desc: { ja: '10秒はやく走れて高くとべる', en: 'Run faster for 10 s' } },
    koma: { w: 5, touch: 1, name: { ja: 'にじいろゴマ', en: 'Rainbow Top' }, desc: { ja: '8秒むてき', en: 'Invincible for 8 s' } },
    cracker: { w: 7, touch: 1, name: { ja: 'でかでかせんべい', en: 'Giant Cracker' }, desc: { ja: '10秒大きく強くなる', en: 'Grow big and strong for 10 s' } },
    bat: { w: 6, name: { ja: 'おおふりバット', en: 'Grand Slam Bat' }, desc: { ja: '強い攻撃で大きくふると、とんでもなく飛ぶ', en: 'Its smash swing launches like nothing else' } },
    ruler: { w: 10, name: { ja: 'ひかるものさし', en: 'Glow Ruler' }, desc: { ja: 'リーチの長い剣', en: 'A long glowing sword' } },
    pistol: { w: 9, name: { ja: 'ほしでっぽう', en: 'Star Popper' }, desc: { ja: '星を12発うてる', en: 'Fires 12 stars' } },
    bomb: { w: 11, name: { ja: 'くろだま', en: 'Black Ball Bomb' }, desc: { ja: '投げるとばくはつ。ほうっておくと歩きだす', en: 'Throw it to explode. Left alone, it walks' } },
    spike: { w: 8, name: { ja: 'びっくりいた', en: 'Snap Trap' }, desc: { ja: '置いてふむとはじける', en: 'Set it down, wait for a foot' } },
    capsule: { w: 10, name: { ja: 'くすだま', en: 'Party Ball' }, desc: { ja: 'こわすとアイテムが出る', en: 'Break it for more items' } },
    helper: { w: 7, name: { ja: 'おたすけカプセル', en: 'Helper Capsule' }, desc: { ja: 'おもちゃのなかまが来てくれる', en: 'Calls a helper toy' } },
  };
  const ITEM_IDS = Object.keys(ITEMS), WSUM = ITEM_IDS.reduce((a, k) => a + ITEMS[k].w, 0);
  const HELPERS = ['train', 'rain', 'snow', 'roll'];
  const FREQ = [0, 900, 540, 270];
  // とっておき：6つの型と、おもちゃ50人それぞれの名前
  const FINAL = {
    robo: ['quake', 'フルゼンマイ・インパクト', 'Full-Wind Impact'], duck: ['rush', '騎士の誓い・百羽突き', 'Oath of a Hundred Beaks'], tin: ['beam', 'マーチング大砲', 'Marching Cannon'], bear: ['giant', 'もふもふ大へんしん', 'Mega Cuddle'],
    top: ['vortex', '天下一まわり', 'World-Class Whirl'], jack: ['quake', 'びっくり大とびだし', 'The Biggest Surprise'], ninja: ['rush', '千羽づるの術', 'Thousand Cranes'], wiz: ['rain', '星ふりの書', 'Book of Falling Stars'],
    cat: ['rush', 'ねこパンチ百れんぱつ', 'Hundred Paw Punch'], tank: ['beam', '超長砲身・全弾発射', 'All Barrels'], giraffe: ['giant', '摩天楼モード', 'Skyscraper Mode'], ball: ['quake', '大気圏バウンド', 'Orbit Bounce'],
    crab: ['rush', 'はさみ千両', 'Thousand Snips'], snail: ['vortex', 'ねむりのオルゴール', 'Lullaby Spiral'], kaiju: ['beam', 'ソフビ熱線', 'Vinyl Heat Ray'], samurai: ['rush', '居合・ひといき', 'One-Breath Draw'],
    balloon: ['vortex', 'ふくらみすぎ注意報', 'Overinflation Alert'], penguin: ['quake', '大だいこ・氷山くずし', 'Iceberg Drum'], rocketon: ['rush', '水平発射！', 'Sideways Launch'], pumper: ['beam', '全開放水', 'Full Pressure'],
    scoopjack: ['quake', '地下までひと掘り', 'Dig to the Basement'], sonar: ['rain', 'ギョライのあめ', 'Torpedo Rain'], dozer: ['rush', 'まっすぐ工事中', 'Straight-Line Works'], paper: ['rain', 'かみひこうき大編隊', 'Paper Squadron'],
    patrol: ['rush', '緊急出動・とおせんぼ', 'Emergency Run'], reed: ['beam', 'フルブレス・ソロ', 'Full-Breath Solo'], riff: ['beam', '最大音量', 'Volume Eleven'], drum: ['quake', 'どらむロール・ラスト', 'Final Drum Roll'],
    belle: ['vortex', '月の回転舞台', 'Moonlit Turntable'], keys: ['rain', '八十八けんの行進曲', 'March of 88 Keys'], stapler: ['rush', 'とじたら終わり', 'Bound for Good'], sushi: ['rain', '特上もりあわせ', 'Deluxe Platter'],
    void: ['vortex', 'なんでもすいこみ', 'Swallow Everything'], comet: ['rain', '流星群ちゃくりく', 'Meteor Shower'], mirror: ['beam', '日なたの一点', 'Focused Sunbeam'], sand: ['vortex', 'ときのすなあらし', 'Sands of Time'],
    shroom: ['giant', 'おおきのこ化', 'Mega Mushroom'], camp: ['quake', '大かがり火', 'Grand Bonfire'], snow: ['giant', '大雪だるま', 'Giant Snowman'], kite: ['rain', 'たこあげ大会', 'Kite Festival'],
    door: ['vortex', 'どこにも出ないドア', 'Door to Nowhere'], pinball: ['rush', 'マルチボール', 'Multiball'], bomb: ['quake', '大玉ひとつ', 'The Big One'], ghost: ['vortex', '百物語のおわり', 'Last Ghost Story'],
    thunder: ['rain', 'かみなりさまの宴', 'Feast of Thunder'], cham: ['rush', '七色かくれんぼ', 'Seven-Color Ambush'], magnet: ['vortex', 'N極もS極も', 'Both Poles'], stamp: ['quake', '特大「たいへんよくできました」', 'Giant "Well Done"'],
    plaster: ['giant', 'ぐるぐるまき巨人', 'Bandage Titan'], prism: ['beam', '虹のいっせん', 'Rainbow Line'],
    pip: ['rain', '星くずの大シャワー', 'Great Stardust Shower'], usapip: ['rush', '千のぬい目', 'A Thousand Stitches'], pafu: ['giant', 'もくもく入道雲', 'Towering Thundercloud'], takt: ['quake', 'フォルテッシッシモ', 'Fortissississimo'],
    dott: ['beam', '総いん いっせい発射', 'Whole Wave, Fire'], unana: ['vortex', 'かばやき大うず', 'Sizzling Whirlpool'], kinta: ['rain', '大漁びより', 'A Fine Day for a Haul'], gatan: ['rush', '終点まで とまりません', 'Non-Stop Express'],
    tomori: ['beam', '灯台の ひとすじ', 'Lighthouse Beam'], ponpo: ['giant', '大きな大きな 気球', 'The Grand Balloon'], yomu: ['rain', '一万ページの あらし', 'Ten Thousand Pages'], katatsu: ['rush', '全歯車、かみあわせ', 'All Gears Engaged'],
    hika: ['vortex', 'うまれたての 銀河', 'A Newborn Galaxy'], hoshiou: ['quake', 'よるの とばり', 'Curtain of Night'], torch: ['quake', 'むかしばなしの 大花火', 'Old Tales, Big Fireworks'],
  };
  const TYPES = ['rush', 'beam', 'rain', 'giant', 'quake', 'vortex'];
  // まとあて：ステージと、10個のまとの場所（mv＝[よこ幅, たて幅, 周期]）
  const COURSES = [
    { stage: 'bench', t: [[-270, -60], [270, -60], [-175, -165], [175, -165], [0, -285], [-420, -150], [420, -150], [0, -60], [-90, -380, [120, 0, 260]], [300, -330]] },
    { stage: 'box', t: [[-290, -130], [290, -130], [0, -20], [-150, -40], [150, -40], [0, -250], [-440, -60], [440, -60], [0, -390, [190, 0, 300]], [-200, -280]] },
    { stage: 'track', t: [[-400, -60], [400, -60], [0, -270], [-220, -230], [220, -230], [-540, -120], [540, -120], [0, -120, [330, 0, 420]], [-330, -360], [330, -360]] },
    { stage: 'shelf', t: [[0, -60], [-300, -180], [300, -180], [0, -320, [0, 60, 240]], [-470, -60], [470, -60], [-160, -400], [160, -400], [0, 210], [-240, 90]] },
    { stage: 'clock', t: [[0, -60], [-330, -40], [330, -40], [0, -420], [-230, -300, [0, 90, 280]], [230, -300, [0, 90, 280]], [-480, -210], [480, -210], [270, 130], [0, -240, [150, 0, 200]]] },
  ];

  function install(E, I) {
    const { B, CH, MOVES, rnd, rd, clamp, V } = E, { ev, launch, hitFighter, hyp, physics, onLand, stageOf, thinAt, finish, JM } = I;
    const F = st => st.fighters, live = f => f.s !== 'dead' && f.s !== 'out' && f.s !== 'rez';
    const foe = (st, a, b) => a !== b && !(st.tm && st.tm[a] === st.tm[b]);
    const ksOf = f => f.ks || (f.ks = {});
    const mul = st => (st.fsg ? 0.8 : 1);

    function init(st, o) {
      const it = clamp(o.items | 0, 0, 3), fs = o.fs === 'orb' ? 1 : o.fs === 'gauge' ? 2 : 0;
      if (it) { st.io = 1; st.ifr = it; }
      if (it || fs || o.sp === 'hr') { st.io = 1; st.it = []; st.iid = 1; st.inx = it ? 240 : -1; }
      if (fs === 1) st.onx = 900 + Math.floor(rnd(st) * 500);
      if (fs === 2) st.fsg = 1;
      if (o.hazard === 0) st.nohz = 1;
      if (o.hp && st.mode === 'stock') st.hp = clamp(o.hp | 0, 50, 300);
      if (o.teams) st.tm = st.fighters.map((f, i) => (o.teams[i] | 0));
      if (o.sp === 'mob') { st.mob = { k: o.mob || '100', n: 0 }; for (const f of st.fighters) if (f.i) { f.mob = 1; f.stk = 9; } st.fighters[0].stk = 1; }
      if (o.sp === 'hr') { st.hr = { t: 600, ph: 0, d: 0, w: 0 }; add(st, 'bat', -70, -20); const b = st.fighters[1]; if (b) { b.x = 40; b.face = -1; } st.fighters[0].x = -150; }
      if (o.sp === 'tg') { const c = COURSES[o.course | 0] || COURSES[0]; st.tg = c.t.map(q => ({ x: q[0], y: q[1], m: q[2] || null, on: 1 })); }
      st.sp = o.sp && (st.mob || st.hr || st.tg) ? o.sp : undefined; if (!st.sp) delete st.sp;
    }
    function add(st, k, x, y) { const q = { id: st.iid++, k, x, y, vx: 0, vy: 0, t: 0, h: -1, o: -1, th: 0, gr: 0, a: k === 'pistol' ? 12 : 0 }; st.it.push(q); return q; }
    function drop(st) { // アイテムがふってくる：足場の上から
      let r = Math.floor(rnd(st) * WSUM), k = ITEM_IDS[0]; for (const id of ITEM_IDS) { r -= ITEMS[id].w; if (r < 0) { k = id; break; } }
      const S = stageOf(st), all = S.solids.map(s => [s.x1, s.x2, s.y1]).concat(st.th.map(t => [t.x1, t.x2, t.y])), p = all[Math.floor(rnd(st) * all.length)];
      const x = rd(clamp(p[0] + 20 + rnd(st) * Math.max(1, p[1] - p[0] - 40), S.blast.l + 120, S.blast.r - 120));
      const q = add(st, k, x, p[2] - 230); q.fl = 1; ev(st, { t: 'itspawn', k, x, y: q.y });
    }
    const held = (st, f) => (f.hi ? st.it.find(q => q.id === f.hi) || null : null);
    function letGo(st, f) { const q = held(st, f); if (q) { q.h = -1; q.vx = 0; q.vy = -2; q.t = 0; } f.hi = 0; }
    const kill = (st, q) => { q.dead = 1; if (q.h >= 0) { const f = st.fighters[q.h]; if (f) f.hi = 0; } };

    // 当てる：src は当てた子（-1 なら、だれのものでもない）
    function zap(st, D, p, face, x, y, src) {
      if (D.inv > 0 || !live(D) || D.s === 'bound') return false;
      if (src >= 0 && st.fighters[src]) { hitFighter(st, { A: st.fighters[src], D, p, m: null, x, y, kind: 'item', face, pj: { k: '' } }); return true; }
      const l = D.last, lf = D.lastF, dl = D.dealt; const none = { i: D.i, hold: 0, recent: [], s: 'free', x, dealt: 0, cmb: 0, maxCmb: 0, vx: 0, pct: 0 };
      hitFighter(st, { A: none, D, p, m: null, x, y, kind: 'item', face, pj: { k: '' } }); D.last = l; D.lastF = lf; D.dealt = dl; return true;
    }
    function boom(st, x, y, r, src, dmg) {
      ev(st, { t: 'boom', x, y, r });
      for (const D of F(st)) if (live(D) && I.hurtDist(D, CH[D.ch], x, y) <= r) zap(st, D, { dmg: dmg || 18, bkb: 48, kbg: 60, ang: 62 }, D.x >= x ? 1 : -1, x, y, src !== D.i ? src : -1);
      for (const q of st.it || []) if (!q.dead && q.k === 'bomb' && q.h < 0 && q.t > 4 && hyp(q.x - x, q.y - y) < r) q.fz = 6;
    }
    function use(st, f, q) { // さわるだけのもの
      const C = CH[f.ch]; kill(st, q); f.hi = f.hi === q.id ? 0 : f.hi;
      if (q.k === 'cake') f.pct = Math.max(0, rd(f.pct - 50)); else if (q.k === 'candy') f.pct = Math.max(0, rd(f.pct - 15));
      else if (q.k === 'boots') f.bt = 600; else if (q.k === 'koma') f.inv = Math.max(f.inv, 480), f.star = 480;
      else if (q.k === 'cracker') { f.gi = 600; ksOf(f).big = 3; ksOf(f).bigT = 0; }
      ev(st, { t: 'ituse', i: f.i, k: q.k, x: f.x, y: f.y - C.h / 2 });
    }
    const NEAR = 46;
    function nearItem(st, f) { let b = null, bd = NEAR; for (const q of st.it) if (q.h < 0 && !q.dead && !q.th && q.k !== 'orb' && !(q.k === 'spike' && q.set) && !ITEMS[q.k].touch) { const d = Math.abs(q.x - f.x) + Math.abs(q.y - f.y + 8) * 0.6; if (d < bd) { bd = d; b = q; } } return b; }

    // こうげきボタンがおされたとき（tryAttack のはじめ）。true なら、ここで使った
    function act(st, f, C, inp, ax, ay, grounded) {
      if (f.fr && f.bs > 0 && !ax && !ay) { f.bs = 0; startFinal(st, f); return true; }
      const go = (key) => { f.ba = 0; f.bm = 0; f.bc = 0; I.startMove(st, f, key, ax, ay); return true; };
      let q = held(st, f);
      if (!q) {
        if (f.ba > 0 && !f.fkt && (q = nearItem(st, f))) { q.h = f.i; q.o = f.i; q.gr = 0; q.fl = 0; f.hi = q.id; f.ba = 0; ev(st, { t: 'itget', i: f.i, k: q.k, x: f.x, y: f.y - C.h }); if (q.k === 'helper') { kill(st, q); help(st, f); } return true; }
        return false;
      }
      if (!(f.ba > 0 || f.bm > 0 || f.bc > 0)) return false;
      const strong = f.bm > 0 || f.bc > 0 || (f.ba > 0 && f.fkt > 0);
      if (f.bc > 0) { const d = (f.bcd & B.CR ? 1 : 0) - (f.bcd & B.CL ? 1 : 0); if (d) { f.face = d; ax = d; } } else if (ax) f.face = ax;
      if (q.k === 'bat') return go(strong && grounded ? 'itbatS' : 'itbat');
      if (q.k === 'ruler') return go(strong && grounded ? 'itrulerS' : 'itruler');
      if (q.k === 'pistol') return go(q.a > 0 ? 'itgun' : 'itthrow');
      return go('itthrow');
    }
    function grabKey(st, f, C, ax, ay) { if (!held(st, f)) return false; I.startMove(st, f, 'itthrow', ax, ay); return true; } // つかみボタン＝なげる
    function fired(st, f) { const q = held(st, f); if (q) q.a--; }
    E.defineKind('itthrow', { tick(st, f, C, m, fr) {
      if (fr !== m.s || !st.it) return; const q = held(st, f); if (!q) return;
      const dx = f.mdx || (f.mdy ? 0 : f.face), dy = f.mdy; q.h = -1; f.hi = 0; q.o = f.i; q.t = 0; q.th = 1; q.x = f.x + f.face * 14; q.y = f.y - C.h * 0.6;
      q.vx = rd(dx * 10.5 + f.vx * 0.4); q.vy = rd(dy < 0 ? -12 : dy > 0 && f.gr < 0 ? 10 : dy > 0 ? -1 : -3.2); if (q.k === 'spike' && (dy > 0 || !f.mdx)) { q.vx = f.face * 2; q.vy = -2; }
      ev(st, { t: 'itthrow', i: f.i, x: q.x, y: q.y });
    } });
    // なかまのおもちゃ
    function help(st, f) {
      const k = HELPERS[Math.floor(rnd(st) * HELPERS.length)], S = stageOf(st), bl = S.blast, C = CH[f.ch];
      ev(st, { t: 'helper', i: f.i, k, x: f.x, y: f.y - C.h });
      if (k === 'train') st.pr.push(pj(f, 'htrain', { x: f.face > 0 ? bl.l + 60 : bl.r - 60, y: f.y - 34, vx: f.face * 11, r: 40, life: 170, dmg: 15, bkb: 50, kbg: 58, ang: 48, pierce: 1, rh: 60, stay: 1 }));
      else if (k === 'roll') st.pr.push(pj(f, 'hroll', { x: f.x - f.face * 30, y: f.y - 30, vx: f.face * 5.5, g: 0.5, r: 30, life: 260, dmg: 11, bkb: 42, kbg: 50, ang: 60, pierce: 1, rh: 40, bnc: 1, bn: 9 }));
      else st.hp2 = { k, t: 300, o: f.i };
    }
    const pj = (f, k, o) => Object.assign({ o: f.i, k, x: f.x, y: f.y, vx: 0, vy: 0, g: 0, r: 10, life: 100, dmg: 5, bkb: 20, kbg: 20, ang: 45, bn: 0, t: 0, face: f.face, bf: 1, hbk: 'item' }, o);

    // ---------------------------------------------------------------- とっておき
    const typeOf = f => (FINAL[f.ch] || FINAL.robo)[0];
    function startFinal(st, f) {
      f.fr = 0; f.fm = 0; f.s = 'final'; f.sf = 0; f.ft = typeOf(f); f.fv = []; f.mv = ''; f.vx = 0; f.vy = 0; f.help = false; f.ffl = false; f.inv = Math.max(f.inv, 4); f.chg = 0; if (f.hi) letGo(st, f);
      st.cut = { i: f.i, t: 52 }; ev(st, { t: 'final', i: f.i, k: f.ft, x: f.x, y: f.y - CH[f.ch].h / 2 });
    }
    function endFinal(st, f) { f.s = f.gr >= 0 ? 'lag' : 'free'; f.lag = 14; f.sf = 0; f.ft = ''; f.fv = []; f.inv = Math.max(f.inv, 24); f.jumps = JM(f); for (const D of F(st)) if (D.s === 'bound' && D.by === f.i) { D.s = 'free'; D.by = -1; D.sf = 0; } }
    const bind = (st, f, D) => { if (D.grabbing >= 0) { const g = st.fighters[D.grabbing]; if (g && g.s === 'held') { g.s = 'free'; g.by = -1; } D.grabbing = -1; } D.s = 'bound'; D.by = f.i; D.mv = ''; D.lv = null; D.hold = 0; D.hs = 0; D.vx = D.vy = 0; D.sf = 0; };
    const hurtPct = (st, f, D, d) => { D.pct = rd(D.pct + d); f.dealt = rd(f.dealt + d); D.taken = rd(D.taken + d); D.last = f.i; D.lastF = st.f; D.lk = 'final'; ev(st, { t: 'hit', i: f.i, d: D.i, x: D.x, y: D.y - CH[D.ch].h / 2, dmg: d, p: 3, pct: D.pct, how: 'final' }); };
    const blow = (st, f, D, p) => { if (D.s === 'bound') { D.s = 'free'; D.by = -1; } if (D.s === 'shield') D.shd = Math.min(D.shd, 1), D.s = 'free'; if (D.s === 'atk') D.s = 'free'; D.inv = 0; if (D.gr >= 0 && D.s === 'free') D.gr = -1; zap(st, D, Object.assign({}, p, { dmg: p.dmg * mul(st) }), D.x >= f.x ? 1 : -1, D.x, D.y - CH[D.ch].h / 2, f.i); D.lk = 'final'; };
    function finalState(st, f, C, inp, ax, ay) {
      const S = stageOf(st), bl = S.blast, t = f.sf, foes = F(st).filter(D => foe(st, f.i, D.i) && live(D)); f.inv = Math.max(f.inv, 3);
      const cy = f.y - C.h / 2;
      switch (f.ft) {
        case 'rush': {
          if (!f.fv.length || t < 26) {
            if (t < 44) { f.vx = 0; f.x = rd(clamp(f.x + f.face * 13, bl.l + 90, bl.r - 90)); f.vy = 0; f.gr = -1; if (ay) f.y += ay * 2.5;
              for (const D of foes) if (f.fv.indexOf(D.i) < 0 && !(D.inv > 0) && Math.abs(D.x - f.x) < 60 + CH[D.ch].w / 2 && Math.abs(D.y - CH[D.ch].h / 2 - cy) < 70) { bind(st, f, D); f.fv.push(D.i); if (t >= 26) f.sf = 26; }
              for (const i of f.fv) { const D = st.fighters[i]; D.x = f.x + f.face * 46; D.y = f.y; }
            } else endFinal(st, f);
          } else {
            const u = t - 26; for (const i of f.fv) { const D = st.fighters[i]; if (D.s === 'bound' && u % 7 === 0 && u <= 63) hurtPct(st, f, D, rd(2.6 * mul(st))); }
            if (u === 72) { for (const i of f.fv) if (st.fighters[i].s === 'bound') blow(st, f, st.fighters[i], { dmg: 12, bkb: 72, kbg: 72, ang: 40 }); ev(st, { t: 'boom', x: f.x + f.face * 46, y: cy, r: 90 }); }
            if (u >= 84) endFinal(st, f);
          } break;
        }
        case 'beam': {
          f.vx = 0; f.vy = 0; if (ay) f.y = rd(clamp(f.y + ay * 1.1, bl.t + 160, bl.b - 160)); if (t < 14) break;
          if (t <= 98 && (t - 14) % 7 === 0) { const last = t >= 98; for (const D of foes) { const dx = (D.x - f.x) * f.face; if (dx > 0 && Math.abs(D.y - CH[D.ch].h / 2 - cy) < 66 + CH[D.ch].h / 2) { if (last) blow(st, f, D, { dmg: 11, bkb: 66, kbg: 74, ang: 34 }); else { hurtPct(st, f, D, rd(2.2 * mul(st))); if (D.s !== 'bound' && !(D.inv > 0)) { D.s = 'hurt'; D.hs = Math.max(D.hs, 9); D.mv = ''; D.vx = f.face * 2.4; D.vy = D.gr >= 0 ? 0 : -0.8; D.by = -1; } } } } }
          if (t >= 112) endFinal(st, f); break;
        }
        case 'rain': {
          f.vx = 0; f.vy = 0;
          if (t % 6 === 0 && t < 132) { const near = foes.length && rnd(st) < 0.45 ? foes[Math.floor(rnd(st) * foes.length)].x + (rnd(st) - 0.5) * 120 : bl.l * 0.55 + rnd(st) * (bl.r - bl.l) * 0.55; st.pr.push(pj(f, 'fsrain', { x: rd(near), y: bl.t + 30, vx: rd((rnd(st) - 0.5) * 3), vy: 11, g: 0.05, r: 34, life: 130, dmg: 9.5 * mul(st), bkb: 40, kbg: 62, ang: 70, hbk: 'final' })); }
          if (t >= 150) endFinal(st, f); break;
        }
        case 'giant': { f.vx = 0; if (t >= 22) { f.gi = 540; ksOf(f).big = 4; ksOf(f).bigT = 0; f.gs = 1; endFinal(st, f); } break; }
        case 'quake': {
          if (t === 1 && E.floorBelow(st, f.x, f.y) == null) { const s = S.solids[0]; f.x = clamp(f.x, s.x1 + 30, s.x2 - 30); f.y = Math.min(f.y, s.y1 - 20); f.gr = -1; }
          if (f.fq) { if (t - f.fq > 30) { f.fq = 0; endFinal(st, f); } break; }
          if (t < 26) { f.gr = -1; f.y -= 9 * (1 - t / 30); f.x = clamp(f.x + ax * 5, bl.l + 100, bl.r - 100); f.vy = 0; }
          else {
            f.vx = 0; f.vy = 21; const py = f.y; f.y += 21; let hit = null; for (const p of E._tops(st)) if (f.x >= p.x1 && f.x <= p.x2 && p.s && py <= p.y + 1 && f.y >= p.y) hit = p.y;
            if (hit != null) { f.y = hit; f.gr = E.supportAt(st, f); f.vy = 0; f.fq = t; ev(st, { t: 'boom', x: f.x, y: f.y, r: 260, q: 1 }); for (const D of foes) if (Math.abs(D.x - f.x) < 340 && D.y > f.y - 230 && D.y < f.y + 200) { const k = 1 - Math.abs(D.x - f.x) / 700; blow(st, f, D, { dmg: rd(30 * k), bkb: 66, kbg: 70, ang: 72 }); } }
            else if (f.y > bl.b - 100) { const s = S.solids[0]; f.x = (s.x1 + s.x2) / 2; f.y = s.y1 - 200; endFinal(st, f); }
          } break;
        }
        case 'vortex': {
          f.vx = 0; f.vy = 0;
          if (t < 84) { for (const D of foes) { const d = hyp(D.x - f.x, D.y - f.y); if (d < 470 && !(D.inv > 0 && D.s !== 'bound')) { if (D.s !== 'bound') { D.x = rd(D.x + (f.x - D.x) * 0.045); D.y = rd(D.y + (f.y - 6 - D.y) * 0.06); if (D.gr >= 0 && D.y < f.y) D.gr = -1; if (d < 90) bind(st, f, D); } else { const a = V((t * 9 + D.i * 90) % 360); D.x = rd(f.x + a[0] * 58); D.y = rd(cy + a[1] * 34 + CH[D.ch].h / 2); } if (t % 8 === 0) hurtPct(st, f, D, rd(1.6 * mul(st))); } } }
          else if (t === 84) { ev(st, { t: 'boom', x: f.x, y: cy, r: 170, q: 1 }); for (const D of foes) if (hyp(D.x - f.x, D.y - f.y) < 230 || (D.s === 'bound' && D.by === f.i)) blow(st, f, D, { dmg: 17, bkb: 68, kbg: 72, ang: 56 }); }
          else if (t > 98) endFinal(st, f); break;
        }
        default: endFinal(st, f);
      }
      f.x = rd(f.x); f.y = rd(f.y);
    }
    // engine の updateFighter が知らない状態
    function state(st, f, C, inp, ax, ay) {
      if (f.s === 'final') finalState(st, f, C, inp, ax, ay);
      else if (f.s === 'bound') { f.vx = f.vy = 0; const g = st.fighters[f.by]; if (!g || g.s !== 'final') { f.s = 'free'; f.by = -1; f.sf = 0; } }
      else if (f.s === 'fly') { f.x = rd(f.x + f.vx); f.vy = rd(f.vy + 0.3); f.y = rd(f.y + f.vy); if (f.y >= 0) { f.y = 0; ev(st, { t: 'bounce', i: f.i, x: f.x, y: 0, p: f.vy }); f.vy = rd(-f.vy * 0.42); f.vx = rd(f.vx * 0.62); if (f.vy > -1.6) { f.vy = 0; f.vx = 0; f.gr = 0; f.s = 'free'; f.sf = 0; } } }
    }
    const clock = st => st.f - (st.fz | 0);

    // ---------------------------------------------------------------- 毎フレーム（みんなが動いたあと、当たりの前）
    function step(st) {
      const S = stageOf(st), A = F(st), t = clock(st);
      for (const f of A) {
        if (f.gi > 0) { f.gi--; f.arm = f.arm || 1; if (f.ks) { f.ks.big = Math.max(f.ks.big | 0, f.gi > 30 ? (f.gs ? 4 : 3) : 1); f.ks.bigT = 0; } else if (live(f)) f.ks = { big: 3, bigT: 0 }; if (!f.gi) { if (f.ks) f.ks.big = 0; f.gs = 0; } if (!live(f)) { f.gi = 0; f.gs = 0; } }
        if (f.star > 0) { f.star--; if (!live(f)) f.star = 0; else for (const D of A) if (foe(st, f.i, D.i) && live(D) && f.star % 6 === 0 && Math.abs(D.x - f.x) < 34 && Math.abs(D.y - f.y) < 50) zap(st, D, { dmg: 5, bkb: 30, kbg: 40, ang: 50 }, D.x >= f.x ? 1 : -1, D.x, D.y - 24, f.i); }
        if (f.bt > 0) { f.bt--; f.sp = 1.45; if (!f.bt || !live(f)) { f.bt = 0; delete f.sp; } }
        if (st.fsg && live(f) && !f.fr && f.s !== 'final') { const g = (f.dealt - (f.fd || 0)) * 0.55 + (f.taken - (f.fk || 0)) * 0.42; f.fd = f.dealt; f.fk = f.taken; f.fm = rd(Math.min(100, (f.fm || 0) + g)); if (f.fm >= 100) { f.fr = 1; ev(st, { t: 'fready', i: f.i, x: f.x, y: f.y - CH[f.ch].h }); } }
        if (f.hi && (!live(f) || f.s === 'hurt' && f.sf === 1 && f.hs > 24)) letGo(st, f);
      }
      if (!st.nohz && S.hz) hazards(st, S, t);
      if (st.it) items(st, S);
      if (st.hp2) helperTick(st, S);
      if (st.hr) homerun(st);
      if (st.tg) targets(st, t);
    }
    function hazards(st, S, t) {
      for (const h of S.hz) {
        if (h.k === 'wind') { const p = t % h.per; if (p < h.on) { const w = Math.min(1, p / 40, (h.on - p) / 40); for (const f of F(st)) if (live(f) && f.x > h.x1 && f.x < h.x2 && f.y > h.y1 && f.y < h.y2 && f.s !== 'ledge' && f.s !== 'final' && f.s !== 'bound' && !f.hold) { const k = f.gr >= 0 ? 0.35 : 1; f.x = rd(f.x + h.ax * w * k); if (f.gr < 0) f.vy = rd(f.vy + h.ay * w); } } }
        else if (h.k === 'lift') { const p = t % h.per; if (p < h.on) for (const f of F(st)) if (live(f) && f.gr < 0 && Math.abs(f.x - h.x) < h.r && f.y > h.y1 && f.y < h.y2 && f.s !== 'ledge' && f.s !== 'final' && f.vy > -5.5) f.vy = rd(f.vy - 0.8); }
        else if (h.k === 'bump') { for (const f of F(st)) { if (!live(f) || f.s === 'final' || f.s === 'bound' || (f.bpT || 0) > st.f) continue; if (I.hurtDist(f, CH[f.ch], h.x, h.y) < h.r) { f.bpT = st.f + 40; zap(st, f, { dmg: 4, bkb: h.p || 44, kbg: 12, ang: f.y - CH[f.ch].h / 2 < h.y ? 62 : 300 }, f.x >= h.x ? 1 : -1, h.x, h.y, -1); ev(st, { t: 'bump', x: h.x, y: h.y, r: h.r }); } } }
        else if (h.k === 'hot') { const p = t % h.per; if (p > h.warn && p < h.warn + h.on) for (const f of F(st)) if (live(f) && f.x > h.x1 && f.x < h.x2 && Math.abs(f.y - h.y) < 14 && (f.bpT || 0) <= st.f) { f.bpT = st.f + 45; zap(st, f, { dmg: 9, bkb: 48, kbg: 26, ang: 86 }, f.face, f.x, f.y, -1); } }
      }
    }
    function items(st, S) {
      if (st.inx >= 0 && --st.inx <= 0) { st.inx = Math.floor(FREQ[st.ifr] * (0.7 + rnd(st) * 0.6)); if (st.it.length < 7) drop(st); }
      if (st.onx !== undefined && !st.it.some(q => q.k === 'orb') && !F(st).some(f => f.fr || f.s === 'final') && --st.onx <= 0) { st.onx = 1500 + Math.floor(rnd(st) * 900); const q = add(st, 'orb', rnd(st) < 0.5 ? S.blast.l + 120 : S.blast.r - 120, -220); q.vx = q.x < 0 ? 2 : -2; q.hp = 15; q.cd = [0, 0, 0, 0]; ev(st, { t: 'orbin', x: q.x, y: q.y }); }
      const bl = S.blast;
      for (const q of st.it) {
        if (q.dead) continue; q.t++;
        if (q.k === 'orb') { orb(st, q, bl); continue; }
        if (q.h >= 0) { const f = st.fighters[q.h]; if (!f || f.hi !== q.id || !live(f)) { q.h = -1; q.t = 0; } else { q.x = rd(f.x + f.face * 14); q.y = rd(f.y - CH[f.ch].h * 0.5); if (q.k === 'pistol' && q.a <= 0 && q.t % 60 === 59) kill(st, q); continue; } }
        if (q.fz) { if (--q.fz <= 0) { kill(st, q); boom(st, q.x, q.y, 105, q.o); continue; } }
        if (!q.gr) {
          const py = q.y; q.vy = rd(Math.min(q.fl ? 3 : 12, q.vy + (q.fl ? 0.12 : 0.42))); q.x = rd(q.x + q.vx); q.y = rd(q.y + q.vy);
          for (const p of E._tops(st)) if (q.x >= p.x1 && q.x <= p.x2 && q.vy >= 0 && py <= p.y + 0.8 && q.y >= p.y) { q.y = p.y; const hard = q.th && q.vy > 0; q.vy = 0; q.vx = rd(q.vx * 0.4); q.gr = 1; q.fl = 0; if (hard && q.k === 'bomb') q.fz = 1; else if (hard && q.k === 'capsule') { crack(st, q); } else if (q.k === 'spike' && q.th) { q.set = 1; q.sa = st.f + 50; } q.th = 0; break; }
          if (q.th) for (const D of F(st)) if (!q.dead && live(D) && foe(st, q.o, D.i) && !(D.inv > 0) && I.hurtDist(D, CH[D.ch], q.x, q.y) < 16) {
            if (q.k === 'bomb') { kill(st, q); boom(st, q.x, q.y, 105, q.o); } else if (q.k === 'capsule') crack(st, q); else { zap(st, D, { dmg: q.k === 'bat' ? 14 : 7, bkb: 26, kbg: 40, ang: 45 }, q.vx >= 0 ? 1 : -1, q.x, q.y, q.o); q.vx = rd(-q.vx * 0.3); q.vy = -3; q.th = 0; } }
        } else {
          const p = E._tops(st).find(u => q.x >= u.x1 && q.x <= u.x2 && Math.abs(u.y - q.y) < 7); if (p) { q.y = p.y; const th = st.th.find(u => u.y === p.y && q.x >= u.x1 && q.x <= u.x2); if (th) q.x = rd(q.x + th.vx); } else { q.gr = 0; }
          q.vx = Math.abs(q.vx) < 0.1 ? 0 : rd(q.vx * 0.85); q.x = rd(q.x + q.vx);
          if (q.k === 'bomb' && q.t > 420) { const d = (q.id % 2 ? 1 : -1); q.x = rd(q.x + d * 1.1); q.walk = d; if (q.t > 640) q.fz = q.fz || 1; }
        }
        if (q.dead) continue;
        if (q.x < bl.l || q.x > bl.r || q.y > bl.b || (q.t > 900 && !q.th && q.gr && !q.set) || (q.set && q.t > 2400)) { kill(st, q); continue; }
        // さわる・ふむ
        for (const f of F(st)) { if (q.dead || !live(f) || f.s === 'final' || f.s === 'bound') continue; const C = CH[f.ch], near = Math.abs(f.x - q.x) < C.w / 2 + 14 && q.y > f.y - C.h - 4 && q.y < f.y + 12;
          if (ITEMS[q.k].touch) { if (near && f.s !== 'hurt') use(st, f, q); }
          else if (q.set && st.f > q.sa && near && !(f.inv > 0) && (st.f > q.sa + 60 || f.i !== q.o)) { kill(st, q); boom(st, q.x, q.y - 6, 60, q.o === f.i ? -1 : q.o, 16); }
          else if (q.walk && near && !(f.inv > 0)) q.fz = 1;
        }
      }
      // 技が当たる：くすだま・爆弾・オーブ
      for (const f of F(st)) { if (f.s !== 'atk' || f.hold > 0) continue; const b = E.boxesOf(st, f); if (!b || b.m.kind === 'grab' || b.m.kind === 'cmdgrab') continue; for (const q of st.it) if (!q.dead && q.h < 0 && (q.k === 'orb' || q.k === 'capsule' || q.k === 'bomb')) for (const x of b.boxes) if (hyp(x.x - q.x, x.y - (q.y - 10)) < x.r + 18) { strike(st, q, f, b.p.dmg || 4); break; } }
      for (const p of st.pr) if (!p.dead && !p.nohit) for (const q of st.it) if (!q.dead && q.h < 0 && (q.k === 'orb' || q.k === 'capsule' || q.k === 'bomb') && st.fighters[p.o] && hyp(p.x - q.x, p.y - q.y + 10) < p.r + 18) strike(st, q, st.fighters[p.o], p.dmg);
      if (st.it.some(q => q.dead)) st.it = st.it.filter(q => !q.dead);
    }
    function crack(st, q) { if (q.dead) return; kill(st, q); ev(st, { t: 'crack', x: q.x, y: q.y }); if (rnd(st) < 0.12) { boom(st, q.x, q.y, 95, q.o); return; } const n = 1 + Math.floor(rnd(st) * 3); for (let i = 0; i < n; i++) { let k = ITEM_IDS[Math.floor(rnd(st) * ITEM_IDS.length)]; if (k === 'capsule') k = 'candy'; const u = add(st, k, q.x, q.y - 20); u.vx = rd((i - (n - 1) / 2) * 3); u.vy = -6; } }
    function strike(st, q, f, dmg) {
      if (q.k === 'bomb') { if (q.t > 4 && !q.fz) { q.vx = f.face * 8; q.vy = -5; q.gr = 0; q.th = 1; q.o = f.i; q.t = 0; } return; }
      if (q.k === 'capsule') { q.o = f.i; crack(st, q); return; }
      if (q.cd[f.i % 4] > st.f) return; q.cd[f.i % 4] = st.f + 14; q.hp -= dmg; q.vx = rd(f.face * 4.5); q.vy = -3; ev(st, { t: 'orbhit', x: q.x, y: q.y, i: f.i });
      if (q.hp <= 0) { q.dead = 1; f.fr = 1; ev(st, { t: 'orbget', i: f.i, x: q.x, y: q.y }); }
    }
    function orb(st, q, bl) {
      const p = clock(st) / 260 + q.id * 0.37; q.vx = rd(clamp(q.vx + (q.x > bl.r - 200 ? -0.12 : q.x < bl.l + 200 ? 0.12 : 0.05 * E.sinT(p * 1.7)), -4.5, 4.5) * 0.995); q.vy = rd(q.vy * 0.92 + ((-105 + 70 * E.sinT(p)) - q.y) * 0.004);
      q.x = rd(q.x + q.vx); q.y = rd(q.y + q.vy); if (q.t > 1500) { q.dead = 1; ev(st, { t: 'orbgone', x: q.x, y: q.y }); }
    }
    function helperTick(st, S) {
      const h = st.hp2, f = st.fighters[h.o], bl = S.blast; h.t--;
      if (h.k === 'rain') { if (h.t % 16 === 0) st.pr.push(pj(f, 'hpencil', { x: rd(bl.l * 0.5 + rnd(st) * (bl.r - bl.l) * 0.5), y: bl.t + 40, vy: 10, r: 18, life: 130, dmg: 7, bkb: 30, kbg: 45, ang: 72 })); }
      else if (h.t % 30 === 0) for (const D of F(st)) if (foe(st, h.o, D.i) && live(D) && !(D.inv > 0) && D.s !== 'bound') { ksOf(D).slow = 34; D.pct = rd(D.pct + 1.2); D.taken = rd(D.taken + 1.2); }
      if (h.t <= 0) delete st.hp2;
    }
    // ---------------------------------------------------------------- 特別な遊び
    function homerun(st) {
      const h = st.hr, b = st.fighters[1], a = st.fighters[0]; if (!b) return;
      if (h.ph === 0) {
        if (h.t > 0) h.t--; a.x = clamp(a.x, -300, 236);
        if (b.s === 'hurt' && !b.lv && !b.hold && b.vx > 8 && hyp(b.vx, b.vy) > 13) { b.s = 'fly'; b.gr = -1; b.vx = rd(b.vx); b.vy = rd(Math.min(b.vy, -3)); h.ph = 1; ev(st, { t: 'hrfly', x: b.x, y: b.y }); }
        else { if (b.x > 236) { b.x = 236; b.vx = -Math.abs(b.vx) * 0.4; } if (b.x < -290) { b.x = -290; b.vx = Math.abs(b.vx) * 0.4; } if (h.t <= 0 && b.s !== 'hurt' && !b.lv && ++h.w > 70 && a.s !== 'atk') { h.ph = 2; h.w = 0; } }
      } else if (h.ph === 1) { h.d = rd(Math.max(0, (b.x - 260) / 20)); if (b.s === 'free') { h.ph = 2; h.w = 0; } }
      else if (++h.w > 50 && !st.over) finish(st, 0, 'hr');
    }
    const tgAt = (st, q) => { if (!q.m) return [q.x, q.y]; const p = clock(st) / q.m[2]; return [q.x + q.m[0] * E.sinT(p), q.y + q.m[1] * E.sinT(p)]; };
    function targets(st) {
      const f = st.fighters[0], b = f.s === 'atk' && !(f.hold > 0) ? E.boxesOf(st, f) : null; let left = 0;
      for (const q of st.tg) { if (!q.on) continue; const [x, y] = tgAt(st, q); let hit = false; if (b && b.m.kind !== 'grab' && b.m.kind !== 'cmdgrab') for (const u of b.boxes) if (hyp(u.x - x, u.y - y) < u.r + 20) hit = true; for (const p of st.pr) if (!p.dead && hyp(p.x - x, p.y - y) < p.r + 20) hit = true; if (hit) { q.on = 0; ev(st, { t: 'tg', x: rd(x), y: rd(y) }); } else left++; }
      if (!left && !st.over) finish(st, 0, 'tg'); else if (st.f > 60 * 180 && !st.over) finish(st, -1, 'tgx');
    }
    // KO のあと（mob・tg は残機のかぞえかたがちがう）。true なら、ここで決めた
    function ko(st, f) {
      if (st.mob && f.mob) { st.mob.n++; f.s = 'dead'; f.respT = 20; return true; }
      if (st.tg) { f.s = 'dead'; f.respT = 40; return true; }
      return false;
    }
    function mobRespawn(st, f) {
      const S = stageOf(st), s = S.solids[Math.floor(rnd(st) * S.solids.length)]; f.ch = E.CHAR_IDS[Math.floor(rnd(st) * E.CHAR_IDS.length)];
      f.x = rd(s.x1 + 20 + rnd(st) * (s.x2 - s.x1 - 40)); f.y = s.y1 - 300; f.vx = 0; f.vy = 0; f.gr = -1; f.s = 'free'; f.sf = 0; f.pct = 0; f.inv = 20; f.ks = null; f.jumps = JM(f); f.hold = 0; f.hs = 0; f.lv = null; f.help = false; f.shd = 100; f.mv = ''; ev(st, { t: 'respawn', i: f.i, x: f.x, y: f.y });
    }
    // 終わり：true なら engine のふつうの判定はしない
    function end(st) {
      if (st.mob) { const m = st.mob, f = st.fighters[0]; if (f.s === 'out') finish(st, m.k === 'x' ? 0 : -1, 'mobout'); else if (m.k === '100' && m.n >= 100) finish(st, 0, 'mob'); else if (m.k === '3' && st.f >= 10800) finish(st, 0, 'mob'); return true; }
      if (st.hr || st.tg) return true;
      if (st.tm && !(st.mode === 'time' && !st.sudden)) { const left = F(st).filter(f => f.s !== 'out'), ts = new Set(left.map(f => st.tm[f.i])); if (ts.size <= 1) { finish(st, left.length ? left[0].i : 0, 'ko'); st.wt = left.length ? st.tm[left[0].i] : 0; } else if (st.f >= st.cap) { finish(st, left[0].i, 'cap'); st.wt = st.tm[left[0].i]; } return true; }
      return false;
    }
    // ---------------------------------------------------------------- CPU：アイテムととっておき（-1＝ふだんの考え）
    function ai(st, f, a, lvl, T) {
      if (f.s !== 'free' || !st.it && !f.fr) return -1;
      const dx = T.x - f.x, adx = Math.abs(dx), ady = Math.abs(T.y - f.y), to = dx > 0 ? B.R : B.L;
      if (f.fr && live(T) && !(T.inv > 0)) {
        const k = typeOf(f), ok = k === 'rush' ? adx < 420 && ady < 60 : k === 'beam' ? adx < 700 && ady < 60 : k === 'vortex' ? adx < 300 && ady < 240 : k === 'quake' ? adx < 240 && T.gr >= 0 && f.gr >= 0 : f.gr >= 0;
        if (ok && rnd(st) < 0.03 * lvl) { if ((k === 'rush' || k === 'beam') && f.face !== (dx > 0 ? 1 : -1)) return to; return st.f % 2 ? B.S : 0; }
      }
      if (!st.it) return -1;
      const q = held(st, f), C = CH[f.ch];
      if (q) {
        if (f.gr < 0) return -1;
        if (q.k === 'bat' || q.k === 'ruler') { const key = q.k === 'bat' ? 'itbat' : 'itruler', r = 74; if (adx < r && ady < 50 && T.s !== 'shield') { if (f.face !== (dx > 0 ? 1 : -1)) return to; const big = T.pct > 50 && rnd(st) < 0.35; return st.f % 3 === 0 ? (big ? B.M : B.A) | to : to; } return -1; }
        if (q.k === 'pistol') { if (ady < 50 && adx > 60 && adx < 480 && rnd(st) < 0.12 * lvl) { if (f.face !== (dx > 0 ? 1 : -1)) return to; return st.f % 3 === 0 ? B.A : 0; } return -1; }
        if (adx > 70 && adx < 330 && ady < 110 && rnd(st) < 0.08 * lvl) return st.f % 2 ? B.A | to : to;
        return -1;
      }
      if (f.gr < 0 || adx < 70 || lvl < 2 && rnd(st) < 0.5) return -1;
      let b = null, bd = lvl === 3 ? 340 : 240; for (const u of st.it) { if (u.dead || u.h >= 0 || u.th || u.set || u.walk || u.fz) continue; const d = Math.abs(u.x - f.x) + Math.abs(u.y - f.y) * 1.6 - (u.k === 'orb' ? 260 : 0); if (d < bd) { bd = d; b = u; } }
      if (!b) return -1; const bx = b.x - f.x, by = b.y - f.y;
      if (b.k === 'orb') { if (Math.abs(bx) > 40) return bx > 0 ? B.R | B.F : B.L | B.F; return by < -90 ? (st.f % 8 === 0 ? B.J : 0) : (st.f % 9 === 0 ? B.A | (by < -30 ? B.U : 0) : 0); }
      if (Math.abs(by) > 60) return -1;
      if (Math.abs(bx) > 24) return bx > 0 ? B.R : B.L;
      return ITEMS[b.k].touch ? (bx > 0 ? B.R : B.L) : st.f % 3 === 0 ? B.A : 0;
    }
    return { init, act, grabKey, fired, state, step, ko, end, ai, mobRespawn, startFinal, foe, held, letGo, tgAt, clock, typeOf, add, crack, boom };
  }
  const api = { ITEMS, ITEM_IDS, FINAL, TYPES, COURSES, HELPERS, install };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BrawlItems = api;
})(typeof window !== 'undefined' ? window : globalThis);
