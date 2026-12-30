// ずつきサッカー（headkick）の中身。画面も通信も使わない（node でもブラウザでも動く：window.HeadkickEngine）。
// 状態 ＝ 種（seed）と、毎フレームの2人ぶんの入力だけで決まる（固定刻み 60Hz）。create → step(st, [入力0, 入力1]) → clone / hash。
//   ・ぶつかり方は足し算・かけ算・√ だけ（sin / cos / pow / random / Date は使わない＝どの端末でも同じ結果。オンラインの前提）
//   ・出てくる数字は ぜんぶ config.js に集めてある
// 入力（16ビット）：L=1 R=2 J(ジャンプ)=4 K1(ひくいキック)=8 K2(たかいキック)=16、ビット8〜10＝「ひっさつ」の番号（0=なし、1〜6=スロット）
(function (root) {
  'use strict';
  const C = (typeof module !== 'undefined' && module.exports) ? require('./config.js') : root.HeadkickConfig;
  const DT = 1 / 60;
  const B = { L: 1, R: 2, J: 4, K1: 8, K2: 16, SUP: 8 };    // SUP＝ひっさつのビットの位置（>>8 & 7）
  const W = C.W, G = C.GROUND, BL = C.BALL, GL = C.GOAL, PL = C.PL, KK = C.KICK;

  // ---------------------------------------------------------------- ひっさつ 18（使うのは試合で1回ずつ。効果はどのキャラでも同じ）
  // fr＝つづくフレーム（0＝その場で終わる）。tg＝だれにきくか（self 自分／foe あいて／ball ボール／goal ゴール）
  const SUPERS = [
    { id: 'frost', ja: 'こおりのいき', en: 'Frost Breath', fr: 120, tg: 'foe', ic: '❄', ja2: 'あいてを2秒こおらせて うごけなくする', en2: 'Freezes the opponent for 2 seconds' },
    { id: 'keeper', ja: 'かげキーパー', en: 'Shadow Keeper', fr: 360, tg: 'goal', ic: '🧤', ja2: '自分のゴールの前に もうひとりのキーパーが立つ', en2: 'A second keeper guards your goal' },
    { id: 'decoy', ja: 'にせボール', en: 'Decoy Balls', fr: 300, tg: 'ball', ic: '⚽', ja2: 'にせのボールが2つ出て あいてをまどわす', en2: 'Two fake balls confuse the opponent' },
    { id: 'giant', ja: 'ジャイアント', en: 'Giant', fr: 360, tg: 'self', ic: '⬆', ja2: '自分が大きくなる（頭も足もリーチも）', en2: 'You grow: bigger head, feet and reach' },
    { id: 'bomb', ja: 'ばくだんボール', en: 'Bomb Ball', fr: 300, tg: 'ball', ic: '💣', ja2: 'ボールがばくだんに。あいてがさわると爆発してふっとばす', en2: 'The ball is a bomb: it blasts the opponent who touches it' },
    { id: 'wide', ja: 'ひろがるゴール', en: 'Wide Goal', fr: 420, tg: 'goal', ic: '🥅', ja2: 'あいてのゴールが高く大きくなる', en2: 'The opponent’s goal grows taller' },
    { id: 'mini', ja: 'ちびちびビーム', en: 'Shrink Ray', fr: 360, tg: 'foe', ic: '🔻', ja2: 'あいてが小さくなる（頭も足もリーチも）', en2: 'Shrinks the opponent' },
    { id: 'rocket', ja: 'ロケットシューズ', en: 'Rocket Shoes', fr: 300, tg: 'self', ic: '🚀', ja2: '走るのがとても速くなる', en2: 'Much faster running' },
    { id: 'moon', ja: 'つきのジャンプ', en: 'Moon Jump', fr: 360, tg: 'self', ic: '🌙', ja2: '高く ふわっと とべる', en2: 'Higher, floatier jumps' },
    { id: 'power', ja: 'ばくれつシュート', en: 'Blast Shot', fr: 360, tg: 'self', ic: '🔥', ja2: 'キックの力が大きく上がる', en2: 'Much stronger kicks' },
    { id: 'wall', ja: 'まもりのかべ', en: 'Guard Wall', fr: 300, tg: 'goal', ic: '🧱', ja2: '自分のゴールの前に かべが立つ', en2: 'A wall rises in front of your goal' },
    { id: 'mud', ja: 'どろぬま', en: 'Mud Trap', fr: 300, tg: 'foe', ic: '🟤', ja2: 'あいての足が半分の速さになる', en2: 'The opponent moves at half speed' },
    { id: 'magnet', ja: 'じしゃくボール', en: 'Magnet Ball', fr: 240, tg: 'ball', ic: '🧲', ja2: '近くのボールが 自分の足もとにすいよせられる', en2: 'The ball is pulled toward your feet' },
    { id: 'gale', ja: 'おいかぜ', en: 'Tailwind', fr: 240, tg: 'ball', ic: '💨', ja2: 'ボールが あいてのゴールへふかれる', en2: 'Wind pushes the ball toward the opponent’s goal' },
    { id: 'feather', ja: 'はねボール', en: 'Feather Ball', fr: 300, tg: 'ball', ic: '🪶', ja2: 'ボールがふわふわ軽くなる', en2: 'The ball becomes light and floaty' },
    { id: 'reverse', ja: 'さかさまコントロール', en: 'Topsy-Turvy', fr: 240, tg: 'foe', ic: '🔄', ja2: 'あいての左右の操作が逆になる', en2: 'Flips the opponent’s left and right' },
    { id: 'warp', ja: 'ワープ', en: 'Warp', fr: 0, tg: 'self', ic: '✨', ja2: 'ボールのすぐそばへ しゅんかんいどう', en2: 'Teleports you next to the ball' },
    { id: 'legs', ja: 'のびのびあし', en: 'Long Legs', fr: 360, tg: 'self', ic: '🦵', ja2: 'キックの足がうんと長くなる', en2: 'Your kicking reach grows a lot' },
  ];
  const SUP_IDX = {}; SUPERS.forEach((s, i) => { SUP_IDX[s.id] = i; });

  // ---------------------------------------------------------------- 乱数（種つき。状態に入れる）
  function rnd(st) { // 0 <= x < 1
    let t = (st.rs = (st.rs + 0x6D2B79F5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const statMul = (key, v) => { const r = C.STAT[key]; return lerp(r[0], r[1], clamp((v - 1) / 99, 0, 1)); };
  const charById = id => { for (const c of C.CHARS) if (c.id === id) return c; return C.CHARS[0]; };

  // ---------------------------------------------------------------- 作る
  // o: { seed, secs, fighters:[{ ch, st:[はやさ,ジャンプ,シュート,おおきさ]（なければキャラの値）, sup:[ひっさつの id（0〜6こ）], lv:[レベル]（なければ0） }, …2人], supers: true|false（ひっさつを使えるか）, golden: false, name:[…] }
  function newPlayer(seat, f) {
    const ch = charById(f.ch), s = f.st || ch.st;
    const sup = (f.sup || []).map(id => SUP_IDX[id]).filter(i => i != null).slice(0, C.SUP.slotsMax);
    return {
      seat, x: seat === 0 ? 300 : W - 300, h: 0, vx: 0, vy: 0,
      kk: 0, kt: 0, kcd: 0, fz: 0, gz: 0, big: 0, mini: 0, fast: 0, slow: 0, jmp: 0, pow: 0, rev: 0, leg: 0, flash: 0,
      spd: statMul('spd', s[0]), jmx: statMul('jmp', s[1]), sht: statMul('sht', s[2]), siz: statMul('siz', s[3]),
      sl: sup, lv: sup.map((_, i) => (f.lv && f.lv[i]) | 0), ms: 0, cd: 0, pin: 0, lt: -999, hit: 0,
    };
  }
  function create(o) {
    const secs = o.secs || C.MATCH_SECS;
    const st = {
      f: 0, rs: (o.seed | 0) || 1, sc: [0, 0], t: secs * 60, ph: 0, pt: C.START_FRAMES, lg: -1, sup: o.supers === false ? 0 : 1, golden: o.golden ? 1 : 0, secs,
      p: [newPlayer(0, o.fighters[0]), newPlayer(1, o.fighters[1])],
      b: { x: W / 2, y: G - 250, vx: 0, vy: 0, lt: -1, rot: 0, w: 0 },
      dec: [], mag: [0, -1], bomb: [0, -1], gale: [0, -1], fea: 0, wide: [0, 0], wall: [0, 0], kp: [0, 0], kx: [0, 0],
      over: 0, win: -1, why: '', res: null, cap: secs * 60 + C.CAP_EXTRA, st: [0, 0, 0, 0],   // st＝（0,1: シュート回数）（2,3: ひっさつ回数）
    };
    return st;
  }
  // 配列と数字だけの入れ子を、まるごとコピー（速い）
  function clone(o) {
    if (o === null || typeof o !== 'object') return o;
    if (Array.isArray(o)) { const n = new Array(o.length); for (let i = 0; i < o.length; i++) { const v = o[i]; n[i] = (v !== null && typeof v === 'object') ? clone(v) : v; } return n; }
    const n = {}; for (const k in o) { const v = o[k]; n[k] = (v !== null && typeof v === 'object') ? clone(v) : v; } return n;
  }
  // 状態の指紋（2つの32ビット）。数字のビットそのままを混ぜる
  const F64 = new Float64Array(1), I32 = new Int32Array(F64.buffer);
  function hash(st) {
    let a = 0x811c9dc5 | 0, b = 0x1b873593 | 0;
    const mix = v => {
      F64[0] = v; const x = I32[0], y = I32[1];
      a = Math.imul(a ^ x, 16777619); a = Math.imul(a ^ y, 16777619);
      b = Math.imul((b ^ y) + 0x9e3779b9 | 0, 0x85ebca6b); b ^= b >>> 13; b = Math.imul(b ^ x, 0xc2b2ae35); b ^= b >>> 16;
    };
    const walk = o => {
      if (typeof o === 'number') mix(o);
      else if (typeof o === 'boolean') mix(o ? 1 : 0);
      else if (typeof o === 'string') { for (let i = 0; i < o.length; i++) mix(o.charCodeAt(i)); }
      else if (Array.isArray(o)) { mix(o.length); for (let i = 0; i < o.length; i++) walk(o[i]); }
      else if (o && typeof o === 'object') { for (const k in o) walk(o[k]); }
    };
    walk(st);
    return [a >>> 0, b >>> 0];
  }

  // ---------------------------------------------------------------- かたち
  const sizeOf = p => p.siz * (p.big > 0 ? 1.65 : 1) * (p.mini > 0 ? 0.6 : 1);
  const legOf = p => (p.leg > 0 ? 1.7 : 1);
  const dirOf = p => (p.seat === 0 ? 1 : -1);
  const barY = (st, side) => GL.BAR_Y - (st.wide[side] > 0 ? GL.WIDE_UP : 0);      // side＝そのゴールをまもる席
  // 頭・からだの円
  function head(p) { const s = sizeOf(p); return { x: p.x, y: G - (PL.HEAD_Y * s + p.h), r: PL.HEAD_R * s }; }
  function torso(p) { const s = sizeOf(p); return { x: p.x, y: G - (PL.TORSO_Y * s + p.h), r: PL.TORSO_R * s }; }
  // 足（いまの位置・半径・当たりの時間か）
  function foot(p) {
    const s = sizeOf(p), d = dirOf(p), lg = legOf(p);
    let fx, fy, hot = false;
    if (!p.kk) { fx = 16; fy = 20; }
    else if (p.kk === 1) {
      const k = KK.LOW, t = p.kt;
      if (t < k.wind) { fx = lerp(8, -16, t / k.wind); fy = 20; }
      else if (t <= k.hit1) { fx = lerp(-16, 58, (t - k.wind) / (k.hit1 - k.wind + 1)); fy = 22; hot = t >= k.hit0; }
      else { fx = lerp(58, 16, (t - k.hit1) / (k.total - k.hit1)); fy = 22; }
    } else {
      const k = KK.HIGH, t = p.kt;
      if (t < k.wind) { fx = lerp(8, -12, t / k.wind); fy = 18; }
      else if (t <= k.hit1) { const a = (t - k.wind) / (k.hit1 - k.wind + 1); fx = lerp(12, 56, a); fy = lerp(14, 104, a); hot = t >= k.hit0; }
      else { fx = lerp(56, 16, (t - k.hit1) / (k.total - k.hit1)); fy = lerp(104, 20, (t - k.hit1) / (k.total - k.hit1)); }
    }
    const reach = KK.REACH * lg;
    return { x: p.x + d * fx * s * reach, y: G - (p.h + fy * s), r: PL.FOOT_R * s * (1 + (lg - 1) * 0.5), hot };
  }

  // ---------------------------------------------------------------- ひっさつを使う
  function useSuper(st, p, slot, ev) {
    if (!st.sup || slot < 1 || slot > p.sl.length) return;
    const k = slot - 1;
    if ((p.ms >> k) & 1 || p.cd > 0 || p.fz > 0 || st.ph !== 1) return;
    const sp = SUPERS[p.sl[k]], q = st.p[1 - p.seat], me = p.seat;
    const fr = sp.fr * (1 + C.SUP.LV_DUR * (p.lv[k] | 0)) | 0;
    p.ms |= 1 << k; p.cd = C.SUP.GCD; st.st[2 + me]++;
    switch (sp.id) {
      case 'frost': q.fz = fr; q.vx = 0; break;
      case 'keeper': st.kp[me] = fr; st.kx[me] = me === 0 ? GL.DEPTH + 60 : W - GL.DEPTH - 60; break;
      case 'decoy': for (let i = 0; i < 2; i++) { if (st.dec.length >= 6) st.dec.shift(); st.dec.push({ x: st.b.x + (i ? 24 : -24), y: Math.min(st.b.y, G - 60), vx: st.b.vx * (i ? 0.7 : 1.2) + (rnd(st) - 0.5) * 420, vy: st.b.vy - 120 - rnd(st) * 260, t: fr, lt: -1 }); } break;
      case 'giant': p.big = fr; break;
      case 'bomb': st.bomb = [fr, me]; break;
      case 'wide': st.wide[1 - me] = fr; break;
      case 'mini': q.mini = fr; break;
      case 'rocket': p.fast = fr; break;
      case 'moon': p.jmp = fr; break;
      case 'power': p.pow = fr; break;
      case 'wall': st.wall[me] = fr; break;
      case 'mud': q.slow = fr; break;
      case 'magnet': st.mag = [fr, me]; break;
      case 'gale': st.gale = [fr, me]; break;
      case 'feather': st.fea = fr; break;
      case 'reverse': q.rev = fr; break;
      case 'warp': { const d = dirOf(p); p.x = clamp(st.b.x - d * 46, PL.MINX, W - PL.MINX); p.h = clamp(G - st.b.y - 70, 0, 160); p.vy = 0; p.vx = 0; break; }
      case 'legs': p.leg = fr; break;
    }
    p.flash = 24;
    ev.push({ t: 'sup', i: me, d: p.sl[k] });
  }

  // ---------------------------------------------------------------- ボールとの当たり
  // 面との「すべりまさつ」：ボールのまわり（w）と面のすべり速さのちがいを、まさつの力積でへらす（ボールは中までつまった球：慣性 0.4）。
  // nx,ny＝面の外向きの向き（ボールがわ）、jn＝そのときの面の向きの力積（まさつの上限は mu×jn）、(avx,avy)＝面の速さ
  function spinFric(bl, nx, ny, jn, mu, avx, avy) {
    const R = BL.R, tx = -ny, ty = nx;
    const vt = (bl.vx - avx) * tx + (bl.vy - avy) * ty - R * bl.w;
    let jt = -vt / (1 + 1 / BL.INERT);
    const lim = mu * jn; if (jt > lim) jt = lim; else if (jt < -lim) jt = -lim;
    bl.vx += jt * tx; bl.vy += jt * ty; bl.w -= jt / (BL.INERT * R);
  }
  // 円（cx,cy,cr）にぶつかる。(avx,avy)＝円の速さ（ぜんぶ力積に入る＝動いている頭の運動量がそのままボールにうつる）。戻り値：ぶつかったか
  function reflectCircle(bl, cx, cy, cr, rest, avx, avy, boost, br, mu) {
    const dx = bl.x - cx, dy = bl.y - cy, rr = cr + br, d2 = dx * dx + dy * dy;
    if (d2 >= rr * rr) return false;
    let d = Math.sqrt(d2), nx, ny;
    if (d < 1e-6) { nx = 0; ny = -1; d = 0; } else { nx = dx / d; ny = dy / d; }
    bl.x = cx + nx * rr; bl.y = cy + ny * rr;
    const rvx = bl.vx - avx, rvy = bl.vy - avy, vn = rvx * nx + rvy * ny;
    let jn = 0;
    if (vn < 0) {
      jn = -(1 + rest) * vn;
      bl.vx += jn * nx + (boost ? boost * nx : 0); bl.vy += jn * ny + (boost ? boost * ny : 0);
    } else if (boost) { bl.vx += boost * nx * 0.5; bl.vy += boost * ny * 0.5; }
    if (jn > 0) spinFric(bl, nx, ny, jn, mu == null ? BL.MU : mu, avx, avy);
    return true;
  }
  function boxHit(bl, x0, y0, x1, y1, rest, br) {
    const cx = clamp(bl.x, x0, x1), cy = clamp(bl.y, y0, y1);
    let dx = bl.x - cx, dy = bl.y - cy, d2 = dx * dx + dy * dy;
    if (d2 >= br * br) return false;
    let nx, ny, d;
    if (d2 < 1e-9) { // 箱の中にもぐった：いちばん近い面からでる
      const l = bl.x - x0, r = x1 - bl.x, t = bl.y - y0, b = y1 - bl.y, m = Math.min(l, r, t, b);
      if (m === t) { nx = 0; ny = -1; bl.y = y0 - br; } else if (m === b) { nx = 0; ny = 1; bl.y = y1 + br; } else if (m === l) { nx = -1; ny = 0; bl.x = x0 - br; } else { nx = 1; ny = 0; bl.x = x1 + br; }
    } else {
      d = Math.sqrt(d2); nx = dx / d; ny = dy / d; bl.x = cx + nx * br; bl.y = cy + ny * br;
    }
    const vn = bl.vx * nx + bl.vy * ny;
    if (vn < 0) { const jn = -(1 + rest) * vn; bl.vx += jn * nx; bl.vy += jn * ny; spinFric(bl, nx, ny, jn, BL.MUW, 0, 0); }
    return true;
  }
  // 人にはさまれても、地面・かべの外へはおしだされない
  function keepIn(bl) { const br = BL.R; if (bl.y > G - br) { bl.y = G - br; if (bl.vy > 0) bl.vy = 0; } if (bl.x < br) { bl.x = br; if (bl.vx < 0) bl.vx = 0; } else if (bl.x > W - br) { bl.x = W - br; if (bl.vx > 0) bl.vx = 0; } }
  function limitSpeed(bl) { const s2 = bl.vx * bl.vx + bl.vy * bl.vy, m = BL.MAXV; if (s2 > m * m) { const k = m / Math.sqrt(s2); bl.vx *= k; bl.vy *= k; } }

  // ボール1つぶんの物理（ほんもの・にせもの共通）。dt＝小分けの時間。real＝ほんもの
  function ballPhys(st, bl, dt, real, ev) {
    const br = BL.R;
    let g = BL.GRAV; if (st.fea > 0) g *= 0.42;
    bl.vy += g * dt;
    if (real) {
      if (st.gale[0] > 0) bl.vx += (st.gale[1] === 0 ? 1 : -1) * 780 * dt;
      if (st.mag[0] > 0) {
        const p = st.p[st.mag[1]], d = dirOf(p), tx = p.x + d * 38, ty = G - 56 - p.h, dx = tx - bl.x, dy = ty - bl.y, dd = Math.sqrt(dx * dx + dy * dy);
        if (dd < 340 && dd > 1) { const a = 2600 * dt * (1 - dd / 520); bl.vx += dx / dd * a; bl.vy += dy / dd * a; bl.vx *= 1 - 2.2 * dt; bl.vy *= 1 - 0.6 * dt; }
      }
    }
    if (bl.w) { const sp0 = bl.vx * bl.vx + bl.vy * bl.vy, mx = -BL.MAG * bl.w * bl.vy, my = BL.MAG * bl.w * bl.vx; bl.vx += mx * dt; bl.vy += my * dt; const sp1 = bl.vx * bl.vx + bl.vy * bl.vy; if (sp1 > 0) { const k = Math.sqrt(sp0 / sp1); bl.vx *= k; bl.vy *= k; } bl.w *= 1 - BL.WDRAG * dt; if (bl.w > BL.WMAX) bl.w = BL.WMAX; else if (bl.w < -BL.WMAX) bl.w = -BL.WMAX; }   // 回っているボールはすこし曲がる（トップスピンはおちる）
    const dr = 1 - BL.DRAG * dt; bl.vx *= dr; bl.vy *= dr;
    limitSpeed(bl);
    bl.x += bl.vx * dt; bl.y += bl.vy * dt;
    bl.rot = (bl.rot || 0) + bl.vx * dt * 0.02;
    // 地面
    const gy = G - br;
    if (bl.y > gy) {
      bl.y = gy;
      const inNet = bl.x < GL.DEPTH || bl.x > W - GL.DEPTH;
      let jn = g * dt;     // ころがっているだけのときも、体重ぶんの力でまさつする
      if (bl.vy > 0) {
        if (bl.vy > 160 && real) ev.push({ t: 'bounce', i: 0, d: Math.min(9, (bl.vy / 160) | 0) });
        jn = (1 + BL.REST_GROUND) * bl.vy;
        bl.vy = -bl.vy * BL.REST_GROUND; if (-bl.vy < BL.STOP_VY) bl.vy = 0;
      }
      spinFric(bl, 0, -1, jn, inNet ? BL.MU * 3 : BL.MU, 0, 0);
      const rf = 1 - (BL.ROLL * (inNet ? 3 : 1)) * dt; bl.vx *= rf; bl.w *= rf;
    }
    if (bl.y < BL.CEIL) { bl.y = BL.CEIL; if (bl.vy < 0) bl.vy = -bl.vy * 0.5; }
    // かべ（左右のいちばんはし。ゴールの中はやわらかい「あみ」）
    const inY = (bl.y > barY(st, 0) && bl.x < GL.DEPTH + br) || (bl.y > barY(st, 1) && bl.x > W - GL.DEPTH - br);
    if (bl.x < br) { bl.x = br; if (bl.vx < 0) { const e = inY ? BL.REST_NET : BL.REST_WALL, jn = (1 + e) * -bl.vx; bl.vx = -bl.vx * e; spinFric(bl, 1, 0, jn, BL.MUW, 0, 0); } }
    if (bl.x > W - br) { bl.x = W - br; if (bl.vx > 0) { const e = inY ? BL.REST_NET : BL.REST_WALL, jn = (1 + e) * bl.vx; bl.vx = -bl.vx * e; spinFric(bl, -1, 0, jn, BL.MUW, 0, 0); } }
    // クロスバー
    for (let s = 0; s < 2; s++) {
      const by = barY(st, s), x0 = s === 0 ? 0 : W - GL.DEPTH, x1 = s === 0 ? GL.DEPTH : W;
      if (boxHit(bl, x0, by - GL.BAR_T, x1, by + GL.BAR_T, BL.REST_BAR, br) && real) ev.push({ t: 'bar', i: s, d: 0 });
    }
    // かげキーパー・かべ
    for (let s = 0; s < 2; s++) {
      if (st.kp[s] > 0) { const kr = 46; if (reflectCircle(bl, st.kx[s], G - kr, kr, 0.85, 0, 0, 0, br) && real) ev.push({ t: 'kp', i: s, d: 0 }); }
      if (st.wall[s] > 0) { const wx = s === 0 ? GL.DEPTH + 170 : W - GL.DEPTH - 170; if (boxHit(bl, wx - 9, G - 150, wx + 9, G, 0.6, br) && real) ev.push({ t: 'wall', i: s, d: 0 }); }
    }
  }
  // ボールとプレイヤー（頭・からだ・足）。ほんもの／にせもので共通。戻り値：さわった席のしるし
  function ballHits(st, bl, real, ev) {
    const br = BL.R;
    for (let k = 0; k < 2; k++) {
      const p = st.p[k], s = sizeOf(p);
      // 足
      const ft = foot(p);
      if (p.kk && ft.hot && p.hit <= 0) {
        const dx = bl.x - ft.x, dy = bl.y - ft.y, rr = ft.r + br;
        if (dx * dx + dy * dy < rr * rr) {
          const kd = p.kk === 1 ? KK.LOW : KK.HIGH, d = dirOf(p);
          const dd = Math.sqrt(dx * dx + dy * dy) || 1;
          let ux = kd.dir[0] * d, uy = kd.dir[1] + clamp((bl.y - ft.y) / rr, -1, 1) * KK.AIM;
          const m = Math.sqrt(ux * ux + uy * uy); ux /= m; uy /= m;
          const pw = kd.power * p.sht * (p.pow > 0 ? 1.7 : 1) * (0.92 + 0.08 * s);
          bl.vx = ux * pw + p.vx * KK.CARRY; bl.vy = uy * pw - p.vy * KK.CARRY * 0.5;
          bl.w = bl.w * 0.3 + d * clamp((bl.y - ft.y) / rr, -1, 1) * pw / BL.R * KK.SPIN;   // 足がボールの上にあたればトップスピン、下ならバックスピン
          // めりこみをおしだす
          bl.x = ft.x + (dx / dd) * rr; bl.y = ft.y + (dy / dd) * rr;
          if (bl.y > G - br) bl.y = G - br;
          p.hit = KK.BALL_CD; bl.lt = k; p.lt = st.f;
          if (real) { ev.push({ t: 'kick', i: k, d: p.kk }); st.st[k]++; touch(st, k, ev); }
        }
      }
      // 頭
      const h = head(p), hvx = p.vx, hvy = -p.vy;
      if (reflectCircle(bl, h.x, h.y, h.r, PL.HEAD_REST, hvx * PL.HEAD_PUSH, hvy * PL.HEAD_PUSH, PL.HEAD_BOOST, br, BL.MU)) {
        limitSpeed(bl); bl.lt = k; p.lt = st.f;
        if (real) { ev.push({ t: 'head', i: k, d: Math.min(9, (Math.sqrt(bl.vx * bl.vx + bl.vy * bl.vy) / 160) | 0) }); touch(st, k, ev); }
      }
      // からだ
      const t = torso(p);
      if (reflectCircle(bl, t.x, t.y, t.r, PL.TORSO_REST, hvx * PL.HEAD_PUSH, hvy * PL.HEAD_PUSH, 0, br, BL.MU)) { limitSpeed(bl); bl.lt = k; p.lt = st.f; if (real) touch(st, k, ev); }
    }
  }
  // ほんもののボールにさわった：ばくだんの爆発など
  function touch(st, k, ev) {
    if (st.bomb[0] > 0 && st.bomb[1] !== k) {
      const q = st.p[k], d = k === 0 ? -1 : 1, b = st.b;
      q.fz = 84; q.vx = d * 520; q.vy = 700; q.flash = 30;
      b.vx = -d * 380; b.vy = -620; st.bomb = [0, -1];
      ev.push({ t: 'boom', i: k, d: 0 });
    }
  }

  // ---------------------------------------------------------------- 1フレーム
  function resetKick(st) {
    const sd = [300, W - 300];
    for (const p of st.p) { p.x = sd[p.seat]; p.h = 0; p.vx = 0; p.vy = 0; p.kk = 0; p.kt = 0; p.hit = 0; p.gz = p.fz = p.big = p.mini = p.fast = p.slow = p.jmp = p.pow = p.rev = p.leg = 0; }
    st.b = { x: W / 2, y: G - 250, vx: 0, vy: 0, lt: -1, rot: 0, w: 0 };
    st.dec = []; st.mag = [0, -1]; st.bomb = [0, -1]; st.gale = [0, -1]; st.fea = 0; st.wide = [0, 0]; st.wall = [0, 0]; st.kp = [0, 0];
  }
  function movePlayer(st, p, inp, live) {
    const dt = DT, d = dirOf(p);
    const frozen = p.fz > 0 || !live;
    let ax = 0;
    if (!frozen) { const l = inp & B.L, r = inp & B.R; ax = (r ? 1 : 0) - (l ? 1 : 0); if (p.rev > 0) ax = -ax; }
    const sp = PL.SPEED * p.spd * (p.fast > 0 ? 1.55 : 1) * (p.slow > 0 ? 0.5 : 1);
    const air = p.h > 0;
    const acc = (air ? PL.AIRACC : PL.ACC) * dt;
    const target = ax * sp, dv = target - p.vx;
    p.vx += clamp(dv, -acc, acc);
    if (frozen && p.fz > 0) p.vx *= 0.9;
    // ジャンプ
    if (!frozen && (inp & B.J) && !air) { p.vy = PL.JUMP * p.jmx * (p.jmp > 0 ? 1.34 : 1); }
    const g = PL.GRAV * (p.jmp > 0 ? 0.62 : 1);
    if (air || p.vy > 0) { p.vy -= g * dt; p.h += p.vy * dt; if (p.h <= 0) { p.h = 0; if (p.vy < 0) p.vy = 0; } }
    p.x += p.vx * dt;
    if (p.x < PL.MINX) { p.x = PL.MINX; p.vx = Math.max(0, p.vx); }
    if (p.x > W - PL.MINX) { p.x = W - PL.MINX; p.vx = Math.min(0, p.vx); }
    // キック
    if (p.kk) { p.kt++; const k = p.kk === 1 ? KK.LOW : KK.HIGH; if (p.kt >= k.total) { p.kk = 0; p.kt = 0; p.kcd = 2; } }
    else if (p.kcd > 0) p.kcd--;
    if (!frozen && !p.kk && p.kcd <= 0) {
      if (inp & B.K2) { p.kk = 2; p.kt = 0; } else if (inp & B.K1) { p.kk = 1; p.kt = 0; }
    }
    if (p.hit > 0) p.hit--;
    void d;
  }
  function tickTimers(st) {
    for (const p of st.p) {
      if (p.fz > 0) p.fz--; if (p.big > 0) p.big--; if (p.mini > 0) p.mini--; if (p.fast > 0) p.fast--; if (p.slow > 0) p.slow--;
      if (p.jmp > 0) p.jmp--; if (p.pow > 0) p.pow--; if (p.rev > 0) p.rev--; if (p.leg > 0) p.leg--; if (p.cd > 0) p.cd--; if (p.flash > 0) p.flash--;
    }
    if (st.mag[0] > 0) st.mag[0]--; if (st.bomb[0] > 0) st.bomb[0]--; if (st.gale[0] > 0) st.gale[0]--; if (st.fea > 0) st.fea--;
    for (let s = 0; s < 2; s++) { if (st.wide[s] > 0) st.wide[s]--; if (st.wall[s] > 0) st.wall[s]--; if (st.kp[s] > 0) st.kp[s]--; }
  }
  // ゴール前に いすわると こおる（どろじあいを ふせぐ）
  const ownDist = p => (p.seat === 0 ? p.x : W - p.x);
  function camp(st, ev) {
    for (let k = 0; k < 2; k++) {
      const p = st.p[k];
      if (p.fz > 0) { p.gz = 0; continue; }
      if (ownDist(p) < C.CAMP.X) { if (++p.gz >= C.CAMP.F) { p.gz = 0; p.fz = C.CAMP.FZ; p.vx = 0; ev.push({ t: 'camp', i: k, d: 0 }); } } else if (p.gz > 0) p.gz = Math.max(0, p.gz - 2);
    }
  }
  function finish(st, why, ev) {
    st.over = 1; st.why = why;
    st.win = st.sc[0] > st.sc[1] ? 0 : st.sc[1] > st.sc[0] ? 1 : -1;   // 同点はひきわけ（延長なし）
    st.res = { sc: [st.sc[0], st.sc[1]], st: st.st.slice(), f: st.f };
    ev.push({ t: 'end', i: st.win, d: why === 'time' ? 0 : 1 });
  }
  function step(st, ins) {
    const ev = [];
    if (st.over) return ev;
    st.f++;
    const ph = st.ph, live = ph !== 2;
    // 入力
    const px0 = [st.p[0].x, st.p[1].x], ph0 = [st.p[0].h, st.p[1].h];
    for (let k = 0; k < 2; k++) {
      const p = st.p[k], inp = ins[k] | 0;
      movePlayer(st, p, inp, live);
      const slot = (inp >> B.SUP) & 7;
      if (slot && slot !== p.pin && live) useSuper(st, p, slot, ev);
      p.pin = slot;
    }
    // プレイヤーどうしの押しあい（左右）
    {
      const a = st.p[0], c = st.p[1], ha = head(a), hc = head(c), dx = c.x - a.x, need = (ha.r + hc.r) * PL.SEP, dy = Math.abs(ha.y - hc.y);
      if (dx < need && dy < (ha.r + hc.r) * 0.95) {
        const ov = (need - dx) / 2; a.x -= ov; c.x += ov;
        const m = (a.vx + c.vx) / 2; a.vx = m - 40; c.vx = m + 40;
        a.x = clamp(a.x, PL.MINX, W - PL.MINX); c.x = clamp(c.x, PL.MINX, W - PL.MINX);
      }
    }
    // ボール：速さに合わせて小分けにして（1回に動くのは 8px まで＋人もその間を動く）、すりぬけを防ぐ
    const b = st.b;
    if (ph === 0) { b.vx = 0; b.vy = 0; b.y = G - 250; b.x = W / 2; b.w = 0; }
    else {
      let sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
      for (const d of st.dec) { const q = Math.sqrt(d.vx * d.vx + d.vy * d.vy); if (q > sp) sp = q; }
      const pm = Math.max(Math.abs(st.p[0].vx) + Math.abs(st.p[0].vy), Math.abs(st.p[1].vx) + Math.abs(st.p[1].vy));
      const N = clamp(Math.ceil((sp + pm + 200) * DT / 8), 2, 8), dt = DT / N;
      const fx = [st.p[0].x, st.p[1].x], fh = [st.p[0].h, st.p[1].h];
      for (let i = 1; i <= N; i++) {
        const f = i / N;
        for (let k = 0; k < 2; k++) { st.p[k].x = px0[k] + (fx[k] - px0[k]) * f; st.p[k].h = ph0[k] + (fh[k] - ph0[k]) * f; }
        ballPhys(st, b, dt, true, ev);
        if (ph === 1) { ballHits(st, b, true, ev); keepIn(b); }
        for (const d of st.dec) { ballPhys(st, d, dt, false, ev); ballHits(st, d, false, ev); keepIn(d); }
      }
      for (let k = 0; k < 2; k++) { st.p[k].x = fx[k]; st.p[k].h = fh[k]; }
      // にせボールの寿命
      for (let i = st.dec.length - 1; i >= 0; i--) if (--st.dec[i].t <= 0) st.dec.splice(i, 1);
    }
    // かげキーパーは ボールのよこをおいかける
    for (let s = 0; s < 2; s++) if (st.kp[s] > 0) { const lo = s === 0 ? GL.DEPTH + 40 : W - GL.DEPTH - 150, hi = lo + 110, tx = clamp(b.x, lo, hi), dx = tx - st.kx[s]; st.kx[s] += clamp(dx, -240 * DT, 240 * DT); }
    // ゴール
    if (ph === 1) {
      if (b.x < GL.DEPTH - BL.R && b.y > barY(st, 0)) goal(st, 1, ev);
      else if (b.x > W - GL.DEPTH + BL.R && b.y > barY(st, 1)) goal(st, 0, ev);
    }
    // 時間・フェーズ
    if (st.ph === 1) {
      tickTimers(st); camp(st, ev);
      if (--st.t <= 0) { st.t = 0; finish(st, 'time', ev); }
    } else if (st.ph === 2) {
      // ゴールのあとの数えなおし（ひっさつのタイマーはとめる）
      if (--st.pt <= 0) { resetKick(st); st.ph = 0; st.pt = C.KICKOFF_FRAMES; ev.push({ t: 'ready', i: 0, d: 0 }); }
    } else {
      for (const p of st.p) { if (p.cd > 0) p.cd--; if (p.flash > 0) p.flash--; }
      if (--st.pt <= 0) { st.ph = 1; ev.push({ t: 'whistle', i: 0, d: 0 }); }
    }
    if (!st.over && st.f >= st.cap) finish(st, 'cap', ev);
    return ev;
  }
  function goal(st, scorer, ev) {
    st.sc[scorer]++; st.lg = scorer; st.ph = 2; st.pt = C.GOAL_FRAMES;
    ev.push({ t: 'goal', i: scorer, d: st.sc[scorer] });
    if (st.golden) finish(st, 'golden', ev);
  }

  // ---------------------------------------------------------------- CPU・見た目が使う道具
  // ボールが、いまの動きのまま地面（ボールの中心が G-R）に着くところ（x）と、着くまでのフレーム。かべのはね返りは数回まで追う
  function landing(st, bl) {
    let x = bl.x, y = bl.y, vx = bl.vx, vy = bl.vy; const g = st.fea > 0 ? BL.GRAV * 0.42 : BL.GRAV, dt = DT * 2, gy = G - BL.R;
    for (let i = 0; i < 90; i++) {
      vy += g * dt; x += vx * dt; y += vy * dt;
      if (x < BL.R) { x = BL.R; vx = -vx * BL.REST_WALL; } if (x > W - BL.R) { x = W - BL.R; vx = -vx * BL.REST_WALL; }
      if (y >= gy && vy > 0) return { x, f: (i + 1) * 2, vy };
    }
    return { x, f: 180, vy: 0 };
  }
  // ボールが「高さ y」を通るときの x（上から下へ）。なければ null
  function crossAt(st, bl, yy) {
    let x = bl.x, y = bl.y, vx = bl.vx, vy = bl.vy; const g = st.fea > 0 ? BL.GRAV * 0.42 : BL.GRAV, dt = DT * 2;
    for (let i = 0; i < 90; i++) { const py = y; vy += g * dt; x += vx * dt; y += vy * dt; if (x < BL.R) { x = BL.R; vx = -vx * BL.REST_WALL; } if (x > W - BL.R) { x = W - BL.R; vx = -vx * BL.REST_WALL; } if (vy > 0 && py < yy && y >= yy) return { x, f: (i + 1) * 2 }; if (y > G) break; }
    return null;
  }
  const slotsFor = st => st.p.map(p => p.sl.length);

  const api = {
    C, DT, B, W, H: C.H, GROUND: G, SUPERS, SUP_IDX, NETV: C.NETV,
    create, clone, hash, step, rnd, head, torso, foot, sizeOf, dirOf, barY, landing, crossAt, charById, statMul, slotsFor, resetKick,
    STAGES: C.STAGES, CHARS: C.CHARS,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HeadkickEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
