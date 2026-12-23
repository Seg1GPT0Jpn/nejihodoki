// ぐるぐる星わたり：g1 みどりのポコ星ぐんの 場所。window.GalaxyPlacesMeadow
// ---------------------------------------------------------------------------------
// 1つの 地図に 場所が ならんでいて、ミッションごとに ちがう 用事で たずねる。設計は docs/galaxy-stage-plan.md。
//   a くいの 星 / b いもむしの 枝 / d スカーフの 池 / f からっぽの 星 / h 大きな 木 / w かざみ星 / c ひまわりの おか / g わたげの はら / e ころがる 月 / q おねむの 月 / p くいの けいこ場 / z ボスの 花
// 体（bodies）の id は 'g1' + 場所の 文字 + 's0' + 名前（画面の「とうちゃく」は この まとまりごとに 1回）。しかけは gimmicks.js。
(function (root) {
  'use strict';
  function make({ Builder, T, dir, WORLDS }) {
    const { sinD, cosD, r3 } = WORLDS.help, D = Math.PI / 180, add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = a => mul(a, 1 / Math.sqrt(dot(a, a)));
    const rotN = (la, lo) => [(90 - la) * D, lo * D, 0]; // ローカルの 上（+Y）を、緯度・経度の むきへ
    // 向き n から t の ほうへ、球の 上を u だけ すすんだ 向き（半径 R）
    const off = (n, t, u, R) => { const k = dot(n, t), e = nrm(add(t, mul(n, -k))), a = u / R; return add(mul(n, cosD(a)), mul(e, sinD(a))); };

    function build() {
      const b = Builder('g1', T('みどりのポコ星ぐん', 'Meadow Orbit'), 'grass', { n1: [0.32, 0.62, 1.0], n2: [1.0, 0.88, 0.62], band: [0.2, 0.9, 0.4], sun: [0.6, 0.5, -0.5], sunc: [1, 0.95, 0.8], stars: 0.12 }), B = b.B;
      b.d.deco = [{ dir: [-0.5, 0.3, -0.8], r: 40, col: [0.55, 0.8, 0.45], ring: 0 }, { dir: [0.7, 0.4, -0.5], r: 18, col: [0.95, 0.75, 0.4], ring: 1 }, { dir: [0.2, -0.3, 0.9], r: 26, col: [0.5, 0.65, 0.95] }];
      let mid = '', pre = ''; // いま 組んでいる ミッション
      // 同じ 体は 1つだけ つくり、つかう ミッションを たす
      const body = (id, k, p, o) => { id = 'g1' + id; if (B[id]) { if (B[id].m.indexOf(mid) < 0) B[id].m.push(mid); return id; } b.body(id, k, r3(p), {}, Object.assign({ m: [mid] }, o)); return id; };
      const ent = (k, bid, l, o) => { const e = Object.assign({ m: [mid] }, o || {}); if (e.id) e.id = pre + e.id; return b.ent(k, bid && 'g1' + bid, r3(l), e); };
      const on = (bid, n, h) => mul(nrm(n), B['g1' + bid].r + (B['g1' + bid].th || 0) + (h == null ? 1 : h)), ll = (bid, la, lo, h) => on(bid, dir(la, lo), h), wp = (bid, n, h) => add(B['g1' + bid].p, on(bid, n, h));
      const coins = (bid, pts) => pts.forEach(q => ent('coin', bid, ll(bid, q[0], q[1], q[2] == null ? 1 : q[2]))), trail = (bid, a, z, n, h) => { for (let i = 0; i < n; i++) { const k = n < 2 ? 0 : i / (n - 1); ent('coin', bid, ll(bid, a[0] + (z[0] - a[0]) * k, a[1] + (z[1] - a[1]) * k, h == null ? 1 : h)); } };
      // てき：もぐら（出たり ひっこんだり）・たねのさや（ためて 走る）・ぱっくん草（うごかない。口を あけている ときだけ あぶない）
      const LOOK = { mole: { look: 'mole', w: 0.35, pulse: { T: 4.4, d: 0.5, o: 0 } }, pod: { look: 'pod', w: 0.55, dash: { T: 3.6, d: 0.32 } }, snap: { look: 'snap', w: 0, pulse: { T: 3.4, d: 0.5, o: 0 } } };
      const foe = (bid, kind, l0, o) => ent('walker', bid, l0, Object.assign({ l0: r3(l0), ax: [0, 1, 0], ph: 0 }, LOOK[kind], o || {}));

      const zones = {}, down = (id, p, h) => { if (zones[id]) { if (zones[id].indexOf(mid) < 0) zones[id].push(mid); return; } zones[id] = [mid]; b.zone({ s: 'box', c: r3(p), h, m: 'dir', dir: [0, -1, 0], ms: zones[id] }); }; // とび石の あたりは、ふつうに「した」が した

      // ================== a：くいの 星（まるい 星は、つきぬける） ==================
      function placeA(st) {
        body('as0p', 's', [0, 0, 0], { r: 9, surf: 'grass' }); const R = 9, rt = [];
        const po = dir(-18, 180), sn = dir(-18, 213), md = dir(18, 33), pd = dir(58, 232);
        body('as0po', 'y', mul(po, R + 0.8), { r: 1.0, hh: 1.0, rr: 0.25, surf: 'bark', g: 0, rot: rotN(-18, 180), gw: { v: 'a1', d: mul(po, 3.4), T: 0.6, hide: 1 } });
        body('as0st', 'y', mul(sn, R + 0.8), { r: 2.3, hh: 2.6, rr: 0.35, surf: 'bark', gr: 5, rot: rotN(-18, 213) });
        body('as0md', 'y', mul(md, R + 0.2), { r: 2.1, hh: 0.8, rr: 0.4, surf: 'moss', gr: 4, rot: rotN(18, 33), gw: { v: 'a2', d: mul(md, 1.6), T: 1.2, hide: 1 } });
        body('as0pd', 'y', mul(pd, R + 1.3), { r: 1.2, hh: 2.0, rr: 0.25, surf: 'bark', g: 0, rot: rotN(58, 232), gw: { v: 'a3', d: mul(pd, 5), T: 0.8, hide: 1 } });
        const pegs = () => { ent('peg', 'as0p', ll('as0p', 18, 0, 0.5), { id: 'pg1', fl: 'a1' }); ent('peg', 'as0st', [0, 3.1, 0], { id: 'pg2', fl: 'a2', q: { b: 'g1as0p', l: r3(mul(md, 8)) } }); ent('peg', 'as0p', on('as0p', mul(pd, -1), 0.5), { id: 'pg3', fl: 'a3' }); };
        const lane = o => { ent('launch', 'as0md', [0, 1.8, 0], Object.assign({ id: 'aL' }, o)); return pre + 'aL'; };
        const entry = { b: 'g1as0p', l: r3(ll('as0p', 52, 4, 0.5)) };
        if (st === 'peg') { // m1：くいを 打つと、まうらへ 出る。出た くいは ふみ台、つぎの くいは あなたの 足もとの 花だんを もちあげる
          pegs(); trail('as0p', [42, 2], [26, 0], 3); trail('as0p', [0, 24], [-18, 150], 6); coins('as0st', []); foe('as0p', 'mole', ll('as0p', 0, 90, 0.6), { w: 0 }); foe('as0p', 'mole', ll('as0p', 0, 250, 0.6), { w: 0.25, ph: 1 });
          ent('crystal', 'as0pd', [0, 4.15, 0], { id: 'acr', req: 'a3' }); ent('heart', 'as0p', ll('as0p', -70, 20, 1), {});
          rt.push({ peg: pre + 'pg1' }, { to: 'apo', j: 3.4, tol: 1.0, land: 1, once: 1 }, { to: pre + 'pg2', at: 1, j: 8, land: 1, tol: 1.6, once: 1, miss: 'g1as0p' }, { peg: pre + 'pg2' }, { peg: pre + 'pg3' });
          pts.apo = { b: 'g1as0po', l: [0, 1.5, 0] }; return { entry, rt, end: lane({ req: 'a3' }) }; // 花だんは 2ほんめ、はっしゃ星が 目を さますのは 3ぼんめ
        }
        if (st === 'fly') { // m2：ちょうちょは スピンが こわい。おどかさずに 3びき つれてくる
          [['bf1', 'as0p', ll('as0p', 20, 75, 1.2)], ['bf2', 'as0st', [0, 3.8, 0]], ['bf3', 'as0p', ll('as0p', -45, 330, 3.2)], ['bf4', 'as0p', ll('as0p', 78, 200, 1.2)], ['bf5', 'as0p', ll('as0p', -72, 120, 1.2)]].forEach(q => ent('bfly', q[1], q[2], { id: q[0], grp: 'A' })); ent('bloom', 'as0md', [0, 1.5, 0], { id: 'blm', grp: 'A', gn: 5, fl: 'a4' });
          foe('as0p', 'snap', ll('as0p', -5, 110, 0.6)); foe('as0p', 'mole', ll('as0p', -40, 280, 0.6), { w: 0.2 }); foe('as0p', 'snap', ll('as0p', -12, 350, 0.6), { ph: 1 }); trail('as0p', [35, 30], [22, 66], 4); trail('as0p', [-30, 235], [-42, 310], 4); ent('heart', 'as0p', ll('as0p', 70, 180, 1), {});
          pts.apo = { b: 'g1as0po', l: [0, 1.5, 0] }; rt.push({ to: pre + 'bf1', got: 1, tol: 1.8 }, { to: 'apo', j: 3.4, tol: 1.0, land: 1, once: 1 }, { to: pre + 'bf2', got: 1, j: 8, tol: 1.6, once: 1, miss: 'g1as0p' }, { to: pre + 'bf3', got: 1, j: 3.6, tol: 1.6 }, { to: pre + 'bf5', got: 1, tol: 1.8 }, { to: pre + 'bf4', got: 1, tol: 1.8 }, { to: pre + 'blm', until: 'a4', j: 3.6, tol: 1.0, grp: 'A', gn: 5, back: 6 });
          return { entry: { b: 'g1as0p', l: r3(ll('as0p', 52, 60, 0.5)) }, rt, end: lane({ req: 'a4' }) };
        }
        if (st === 'comet') { // m4：かけらは くいの まうらへ とびだす
          pegs(); [['o1', po, 4.2, 'a1'], ['o2', dir(18, 45), 1.4, 'a2'], ['o3', pd, 1.0, 'a3']].forEach(q => ent('orb', 'as0p', on('as0p', q[1], q[2]), { id: q[0], req: q[3] })); foe('as0p', 'mole', ll('as0p', 0, 90, 0.6), { w: 0 });
          B.g1as0pd.m = B.g1as0pd.m.filter(q => q !== mid); pts.apo = { b: 'g1as0po', l: [0, 1.5, 0] };
          rt.push({ peg: pre + 'pg1' }, { to: 'apo', j: 3.4, tol: 0.8, land: 1, once: 1, stay: 12 }, { to: pre + 'o1', j: 9, tol: 1, miss: 'g1as0p' }, { to: 'apo', j: 3.4, tol: 1.0, land: 1, once: 1 }, { to: pre + 'pg2', at: 1, j: 8, land: 1, tol: 1.6, once: 1, miss: 'g1as0p' }, { peg: pre + 'pg2' }, { peg: pre + 'pg3' }, pre + 'o3', pre + 'o2');
          return { entry, rt, end: lane({ req: 'a2' }) };
        }
        if (st === 'vine') { // m5：くいに いばらが まきついている。スピンで ほどいてから ドスン。ほどくと 近くの もぐらが よってくる
          const q = [dir(18, 0), dir(-30, 100), dir(5, 240), dir(-60, 330)]; q.forEach((n, i) => ent('peg', 'as0p', on('as0p', n, 0.5), { id: 'vp' + i, fl: 'v' + i, wrap: ['a1'] })); ent('all', 'as0p', [0, 10, 0], { of: q.map((n, i) => 'v' + i), fl: 'a8' });
          foe('as0p', 'mole', ll('as0p', -5, 90, 0.6), { w: 0.4 }); foe('as0p', 'pod', ll('as0p', 0, 290, 0.6), { w: 0.5 }); foe('as0p', 'snap', ll('as0p', -45, 60, 0.6)); trail('as0p', [10, 20], [-25, 90], 5); trail('as0p', [0, 250], [-50, 320], 5); ent('heart', 'as0p', ll('as0p', 75, 200, 1), {});
          q.forEach((n, i) => rt.push({ peg: pre + 'vp' + i })); return { entry, rt, end: lane({ req: 'a8' }) };
        }
        // hunt：もぐら塚が 5つ。だれも 見ていない ときだけ、1つが くすくす ゆれる
        [[30, 40, 0], [5, 120, 0], [-20, 65, 0], [-35, 160, 0], [-8, 290, 1], [-62, 110, 2], [44, 180, 3]].forEach((q, i) => ent('mound', 'as0p', ll('as0p', q[0], q[1], 0.4), Object.assign({ id: 'mo' + i }, q[2] ? { fl: ['', 'a5', 'a6', 'a7'][q[2]] } : {}, q[2] > 1 ? { req: ['a5', 'a6'][q[2] - 2] } : {}))); // 1つめは からっぽ：くすくす わらって、べつの 塚へ にげる
        ent('lumi', 'as0p', ll('as0p', 44, 180, 1.3), { id: 'lu1', n2: 0, req: 'a7' }); foe('as0p', 'mole', ll('as0p', -40, 100, 0.6), { w: 0.3 }); trail('as0p', [40, 10], [-5, 330], 6);
        rt.push({ peg: pre + 'mo4' }, { peg: pre + 'mo5' }, { peg: pre + 'mo6' }, pre + 'lu1'); return { entry, rt, end: lane({ req: 'lumi0' }) };
      }

      // ================== b：いもむしの 枝（たべると のびる、いきた 橋） ==================
      function placeB(st) {
        const c = [78, 6, 8], rt = []; body('bs0p', 'p', c, { r: 4, hl: 9, rot: [0, 0, 90 * D], surf: 'bark' }); // ローカル +x＝世界の 上、+y＝世界の −x
        body('bs0lf', 'y', [71.4, 15.4, 8], { r: 2.3, hh: 0.3, rr: 0.15, surf: 'moss', g: 0 }); body('bs0q', 's', [114, 7.5, 8], { r: 4, surf: 'grass' });
        const entry = { b: 'g1bs0p', l: [4.5, 9, 0] }, end = b.at('g1bs0q', [0.7, 0.7, 0], 0.9);
        if (st === 'worm') { // m1：3つの 果物。うらがわ・高い 葉っぱ・さやが かくした 1つ
          const y0 = 9.5, X0 = 89.4, W = 19.6; body('bs0h', 's', [X0 + W, 9, 8], { r: 1.9, surf: 'moss', gr: 3, gw: { v: 'fdB', d: [W, -0.5, 0], T: 3.2 } });
          for (let i = 0; i < 6; i++) { const k = i / 6, x = X0 + 0.4 + W * k, y = y0 - 0.5 * k + 1.3 * sinD(k * Math.PI) - 0.4; body('bs0w' + i, 'p', [x, y, 8], { r: 1.45, hl: 1.5, rot: [0, 0, 90 * D], surf: i % 2 ? 'grass' : 'moss', gr: 3, gw: { v: 'fdB', d: [x - X0 + 0.6, y - y0 + 0.4, 0], T: 3.2 } }); }
          ent('nut', 'bs0p', [-4.8, 3, 0], { id: 'f1', fr: 1, one: 1 }); ent('nut', 'bs0lf', [0, 1.1, 0], { id: 'f2', fr: 2, one: 1 }); ent('nut', 'bs0p', [4.9, -3.5, 0], { id: 'f3', fr: 3, one: 1, req: 'sw11' }); ent('nut', 'bs0p', [0, -11, -4.0], { id: 'f4', fr: 1, one: 1 });
          foe('bs0p', 'pod', [4.6, -3.5, 0], { kg: 11, gn: 1, w: 0.8, held: 1, id: 'thf' }); foe('bs0p', 'snap', [-4.6, -3, 0]); ent('pad', 'bs0p', [4.15, 1.2, 0], { id: 'pad', power: 19 });
          ent('bask', 'bs0h', [0, 2.5, 0], { id: 'wm', grp: 12, gn: 4, gv: 'fdB', look: 'worm' }); for (let i = 0; i < 5; i++) ent('coin', 'bs0p', [4.9 * cosD(i * 0.7), 5 - i * 0.6, 4.9 * sinD(i * 0.7)]); for (let i = 0; i < 4; i++) ent('coin', 'bs0q', b.at('g1bs0q', [-0.6 + i * 0.35, 1, 0.2], 1)); ent('heart', 'bs0p', [-4.9, -6, 0], {});
          const C = () => ({ carry: pre + 'wm', nuts: [pre + 'f1', pre + 'f2', pre + 'f3', pre + 'f4'], max: 3000 });
          rt.push({ carry: pre + 'wm', nuts: [pre + 'f1'], max: 3000 }, { carry: pre + 'wm', nuts: [pre + 'f4'], max: 3000 }, { smack: pre + 'thf' }, { carry: pre + 'wm', nuts: [pre + 'f3'], max: 3000 }, { to: pre + 'pad', at: 1, tol: 1.6 }, { to: 'blf', tol: 1.3, land: 1 }, C(), { to: 'bq', tol: 2.2 }); pts.blf = { b: 'g1bs0lf', l: [0, 0.9, 0] }; pts.bq = { b: 'g1bs0q', l: r3(b.at('g1bs0q', [-0.5, 0.85, 0], 0.5)) };
          ent('launch', 'bs0q', end, { id: 'bL' }); return { entry, rt, end: pre + 'bL' };
        }
        // hunt：ルミと おにごっこ。枝を ぐるっと まわって にげる
        ent('thief', 'bs0p', [4.7, -2, 0], { id: 'tg', fl: 'b7', skin: 'lumi', v: 6.2, fls: [null, null, 'b6'], stops: [{ b: 'g1bs0p', l: [4.7, -2, 0] }, { b: 'g1bs0p', l: [-4.7, 5, 0] }, { b: 'g1bs0p', l: [0, -8, 4.7] }, { b: 'g1ws0d3', l: [0, 2.9, 0] }] }); ent('lumi', 'bs0p', [4.7, -2, 0], { id: 'lu2', n2: 1, req: 'b7', at: pre + 'tg' }); // 3かいめに つかまると、かざみ星の 小月へ にげていく
        foe('bs0p', 'pod', [4.6, 6, 0], { w: -0.6 }); foe('bs0p', 'snap', [0, -7, 4.6]); for (let i = 0; i < 6; i++) ent('coin', 'bs0p', [4.9 * cosD(i), 7 - i * 2.4, 4.9 * sinD(i)]);
        ent('launch', 'bs0p', [4.9, -9, 0], { id: 'bL', req: 'b6' }); rt.push({ catch: pre + 'tg', n: 3 }); return { entry, rt, end: pre + 'bL' };
      }

      // ================== d：スカーフの 池（水を ふくませて、めに かける） ==================
      function placeD(st) {
        const c = [152, 0, 20], R = 10, rt = [], pn = dir(56, -75), rn = dir(34, 75), at = (n, h) => add(c, mul(n, R + h)); body('ds0p', 's', c, { r: R, surf: 'grass' });
        const rr = rotN(34, 75); body('ds0rk', 'y', at(rn, 1.9), { r: 3.4, hh: 3, rr: 0.5, surf: 'stone', gr: 6, rot: rr });
        const s1 = off(rn, pn, 5.4, R), tu = nrm(add(pn, mul(rn, -dot(pn, rn)))), tw = [rn[1] * tu[2] - rn[2] * tu[1], rn[2] * tu[0] - rn[0] * tu[2], rn[0] * tu[1] - rn[1] * tu[0]], t1 = off(rn, add(mul(tu, 0.4), mul(tw, 0.92)), 5.2, R), lat = q => Math.asin(q[1]) / D, lon = q => Math.atan2(q[0], q[2]) / D, rq = q => [Math.round((90 - lat(q)) * 100) / 100 * D, Math.round(lon(q) * 100) / 100 * D, 0];
        body('ds0l1', 'y', at(s1, 1.7), { r: 1.9, hh: 0.22, rr: 0.12, surf: 'moss', g: 0, rot: rq(s1), gw: { v: 'd1', d: mul(s1, 3), T: 0.9, hide: 1 } }); body('ds0l2', 'y', at(t1, 3.4), { r: 1.9, hh: 0.22, rr: 0.12, surf: 'moss', g: 0, rot: rq(t1), gw: { v: 'd1', d: mul(t1, 5), T: 1.5, hide: 1 } });
        const entry = { b: 'g1ds0p', l: r3(ll('ds0p', 20, -80, 0.5)) };
        if (st === 'water') { // m1：根もとの めで ふみ台 → ぬれたまま 岩の 上へ → まめの つるが 月まで のびる
          body('ds0b', 'p', add(at(rn, 12.4), mul(tu, -1.7)), { r: 1.1, hl: 6.7, surf: 'grass', gr: 3.5, rot: rr, gw: { v: 'd2', d: mul(rn, 17.5), T: 2.4, hide: 1 } }); body('ds0m', 's', at(rn, 24.6), { r: 3.2, surf: 'moss' });
          ent('power', 'ds0p', on('ds0p', pn, 0.7), { id: 'pond', type: 'wet', re: 0.8, rad: 2.6 }); ent('sprout', 'ds0p', on('ds0p', off(rn, pn, 5.0, R), 0.4), { id: 'sp1', fl: 'd1' }); ent('sprout', 'ds0rk', [-1.0, 3.4, 0], { id: 'sp2', fl: 'd2' });
          foe('ds0p', 'mole', ll('ds0p', 62, 20, 0.6), { w: 0 }); foe('ds0p', 'pod', ll('ds0p', 10, 0, 0.6), { w: 0.4 }); foe('ds0p', 'snap', on('ds0p', off(rn, pn, 8, R), 0.6));
          ent('sprout', 'ds0p', ll('ds0p', -55, 10, 0.4), { id: 'sp3', fl: 'd3' }); body('ds0f', 'y', at(dir(-55, 25), 2.4), { r: 1.5, hh: 0.2, rr: 0.1, surf: 'moss', g: 0, rot: rotN(-55, 25), gw: { v: 'd3', d: mul(dir(-55, 25), 3.2), T: 1, hide: 1 } }); ent('crystal', 'ds0f', [0, 1.3, 0], { id: 'dcr', req: 'd3' }); // 寄り道：うらがわの め
          for (let i = 0; i < 5; i++) ent('coin', null, add(at(rn, 8.4 + i * 2.6), mul(tw, 2)), { req: 'd2' }); trail('ds0p', [30, -60], [50, -72], 3); coins('ds0p', [[60, 0], [58, 30], [-50, -20], [-55, -5]]);
          const me = mul(rn, -1); pts.dl1 = { b: 'g1ds0l1', l: [0, 0.7, 0] }; pts.dl2 = { b: 'g1ds0l2', l: [0, 0.7, 0] }; pts.drk = { b: 'g1ds0rk', l: [-2.4, 3.5, 0] }; pts.dst = { b: 'g1ds0b', l: [0, -3, 0] }; pts.dup = { b: 'g1ds0m', l: r3(on('ds0m', off(me, [0, 1, 0], 1.5, 3.2), 0.5)) };
          const up = [{ to: 'dl1', j: 3.4, tol: 1.0, land: 1, once: 1, calm: 1, run: 4.6, runb: 'g1ds0p' }, { to: 'dl2', j: 6, tol: 1.0, land: 1, once: 1, calm: 1, miss: 'g1ds0p' }, { to: 'drk', j: 5, tol: 1.4, land: 1, once: 1, calm: 1, miss: 'g1ds0p', back: 2 }];
          rt.push({ soak: pre + 'pond' }, { water: pre + 'sp1' }, { flag: 'd1', v: 1 }, { soak: pre + 'pond' }, ...up, { water: pre + 'sp2' }, { flag: 'd2', v: 1 }, { to: 'dst', j: 6, tol: 1.9 }, { to: 'dup', tol: 1.6, j: 2.6 });
          ent('launch', 'ds0m', on('ds0m', off(rn, [0, 1, 0], 3, 3.2), 0.9), { id: 'dL' }); return { entry, rt, end: pre + 'dL' };
        }
        if (st === 'dew') { // m2：つるの てっぺんの 池から、水を こぼさずに 小さな 島へ。めが ひらくと つぎの 葉になる
          body('ds0b', 'p', add(at(rn, 12.4), mul(tu, -1.7)), { r: 1.1, hl: 6.7, surf: 'grass', gr: 3.5, rot: rr, gw: { v: 'd2', d: mul(rn, 17.5), T: 2.4, hide: 1 } }); body('ds0m', 's', at(rn, 24.6), { r: 3.2, surf: 'moss' }); const mc = at(rn, 24.6), Q = (x, y, z) => add(mc, [x, y, z]);
          down('dew', Q(17.5, 3, 7), [12.2, 9, 14]); const is = (id, x, y, z, r) => body('ds0' + id, 'y', Q(x, y, z), { r, hh: 0.6, rr: 0.3, surf: 'grass', gr: 6 }), lf = (id, x, y, z, v) => body('ds0' + id, 'y', Q(x, y, z), { r: 1.9, hh: 0.22, rr: 0.12, surf: 'moss', g: 0, gr: 4, gw: { v, d: [0, 3.5, 0], T: 0.9, hide: 1 } });
          is('n1', 8.4, 0.6, 0, 2.6); lf('n2', 13.6, 1.8, 0, 'n1'); lf('n3', 18.2, 3.0, 1.6, 'n1'); is('n4', 23.6, 3.4, 2, 3.0); lf('n5', 26.4, 4.6, 7.0, 'n2'); lf('n6', 25.0, 6.0, 11.6, 'n2'); is('n7', 21.6, 6.4, 16.4, 3.2);
          ent('power', 'ds0m', on('ds0m', dir(60, 90), 0.7), { id: 'dp', type: 'wet', re: 0.8, rad: 1.8 }); ent('power', 'ds0n4', [-1.4, 1.5, -1.4], { id: 'dq', type: 'wet', re: 0.8, rad: 1.4 }); ent('sprout', 'ds0n1', [1.5, 0.9, 0], { id: 'dn1', fl: 'n1' }); ent('sprout', 'ds0n4', [1.6, 0.9, 1.6], { id: 'dn2', fl: 'n2' });
          foe('ds0n4', 'pod', [0, 1.2, 0], { flat: 1, w: 0.8 }); ent('coin', 'ds0n3', [0, 1.2, 0]); ent('coin', 'ds0n6', [0, 1.2, 0]); for (let i = 0; i < 6; i++) ent('coin', null, add(at(rn, 8.4 + i * 2), mul(tw, 2))); is('n9', 9.4, 9.0, 18.6, 2.8); lf('n8', 15.4, 7.8, 17.6, 'n3'); ent('power', 'ds0n7', [1.6, 1.4, 1.6], { id: 'dr', type: 'wet', re: 0.8, rad: 1.4 }); ent('sprout', 'ds0n7', [-2.0, 0.9, 1.0], { id: 'dn3', fl: 'n3' }); foe('ds0n7', 'snap', [0.2, 1.2, 0.2], { flat: 1 }); ent('launch', 'ds0n9', [-0.6, 1.5, 0.4], { id: 'dL' });
          const top = id => ({ b: 'g1ds0' + id, l: [0, 1.0, 0] }), J = (id, o) => { pts[id] = top(id); return Object.assign({ to: id, j: 6, tol: 1.2, land: 1, once: 1, calm: 1 }, o); }; pts.dst = { b: 'g1ds0b', l: [0, -3, 0] }; pts.dup = { b: 'g1ds0m', l: r3(on('ds0m', off(mul(rn, -1), [0, 1, 0], 1.5, 3.2), 0.5)) }; pts.drk = { b: 'g1ds0rk', l: [-1.6, 3.5, 0] };
          rt.push({ to: 'dst', j: 6, tol: 1.9 }, { to: 'dup', tol: 1.6, j: 2.6 }, { soak: pre + 'dp' }, J('n1', { j: 7 }), { water: pre + 'dn1' }, { flag: 'n1', v: 1 }, J('n2'), J('n3'), J('n4'), { soak: pre + 'dq' }, { water: pre + 'dn2' }, { flag: 'n2', v: 1 }, J('n5'), J('n6'), J('n7'), { soak: pre + 'dr' }, { water: pre + 'dn3' }, { flag: 'n3', v: 1 }, J('n8'), J('n9'));
          return { entry: { b: 'g1ds0rk', l: [-1.6, 3.5, 0] }, rt, end: pre + 'dL' };
        }
        // m5：池は かれている。雨ぐもを つれていって、3つの めに 雨を ふらせる
        ent('cloud', 'ds0p', ll('ds0p', 60, -90, 4.5), { id: 'cl' }); const sp = [dir(10, -10), dir(-35, 80), dir(-20, 200)]; sp.forEach((q, i) => ent('sprout', 'ds0p', on('ds0p', q, 0.4), { id: 'sc' + i, fl: 'd' + (5 + i) })); ent('all', 'ds0p', [0, 11, 0], { of: ['d5', 'd6', 'd7'], fl: 'd8' });
        const ln = dir(20, 165); body('ds0fl', 'y', at(ln, 0.3), { r: 2.4, hh: 0.8, rr: 0.4, surf: 'moss', gr: 4, rot: rotN(20, 165), gw: { v: 'd8', d: mul(ln, 1.6), T: 1.2, hide: 1 } }); foe('ds0p', 'pod', ll('ds0p', -10, 40, 0.6), { w: 0.6 }); foe('ds0p', 'snap', ll('ds0p', -30, 140, 0.6)); foe('ds0p', 'pod', ll('ds0p', 5, 230, 0.6), { w: -0.5 }); coins('ds0p', [[20, -40], [-15, 40], [-30, 120], [-25, 170], [0, 185]]); ent('heart', 'ds0p', ll('ds0p', -70, 0, 1), {});
        sp.forEach((q, i) => rt.push({ water: pre + 'sc' + i, rain: 1, calm: 1 })); rt.push({ flag: 'd8', v: 1 }); ent('launch', 'ds0fl', [0, 1.8, 0], { id: 'dL', req: 'd8' }); return { entry, rt, end: pre + 'dL', jEnd: 3.6 };
      }

      // ================== f：からっぽの 星（そとと 中と しん。立つ 所で「した」が かわる） ==================
      function placeF(st) {
        const c = [224, 10, 0], a = 17.5 * D, hr = rotN(48, -90), rt = []; body('fs0p', 'h', c, { r: 13, th: 1.1, sa: sinD(a), ca: cosD(a), rot: hr, surf: 'stone', gr: 8 }); body('fs0c', 's', c, { r: 7.1, surf: 'moss', gr: 9 });
        const hn = dir(48, -90), out = (la, lo, h) => mul(dir(la, lo), 14.1 + h), inn = (la, lo, h) => mul(dir(la, lo), 11.9 - h), entry = { b: 'g1fs0p', l: r3(out(38, 20, 0.5)) }; // ローカルは 口が 上
        pts.frim = { b: 'g1fs0p', l: r3(mul(dir(70, 20), 14.6)) }; pts.fin = { b: 'g1fs0p', l: r3(inn(62, 200, 0.5)) };
        ent('coin', 'fs0p', out(62, 20, 1)); for (let i = 0; i < 6; i++) ent('coin', 'fs0p', inn(40 - i * 14, 200, 1)); foe('fs0p', 'mole', inn(-20, 60, 0.6), { w: 0.25 });
        const L = (o) => ent('launch', 'fs0c', on('fs0c', hn, 0.9), Object.assign({ id: 'fL' }, o));
        if (st === 'thief') { // m1：もぐらが はっしゃ星を もって にげる。そと → 中の かべ → まんなかの しん
          ent('thief', 'fs0p', out(-5, 60, 0.7), { id: 'th', fl: 'f1', skin: 'mole', stops: [{ b: 'g1fs0p', l: r3(out(-5, 60, 0.7)) }, { b: 'g1fs0p', l: r3(inn(0, 150, 0.7)) }, { b: 'g1fs0p', l: r3(inn(-35, 330, 0.7)) }, { b: 'g1fs0c', l: r3(ll('fs0c', -30, 60, 0.7)) }] });
          ent('crystal', 'fs0p', inn(-88, 0, 1), { id: 'fcr' }); foe('fs0c', 'snap', ll('fs0c', 10, 150, 0.6)); L({ req: 'f1' });
          rt.push({ catch: pre + 'th', n: 1 }, { to: 'frim', tol: 1.6 }, { to: 'fin', tol: 2.4 }, { catch: pre + 'th', n: 3 }, { core: 'g1fs0c' }, { catch: pre + 'th' }); return { entry, rt, end: pre + 'fL' };
        }
        // m3：月の あかりを 4つ。そと 1つ・中の かべ 2つ・しん 1つ
        [['fs0p', out(-20, 60, 0.9)], ['fs0p', inn(20, 110, 0.9)], ['fs0p', inn(-50, 260, 0.9)], ['fs0p', inn(-10, 20, 0.9)], ['fs0c', ll('fs0c', -40, 40, 0.9)], ['fs0c', ll('fs0c', 20, 200, 0.9)]].forEach((q, i) => ent('lantern', q[0], q[1], { id: 'la' + i, grp: 'f' })); foe('fs0p', 'snap', inn(-15, 180, 0.6)); foe('fs0c', 'mole', ll('fs0c', -10, 100, 0.6), { w: 0.3 }); foe('fs0p', 'pod', out(10, 50, 0.6), { ax: r3(dir(80, 0)), w: 0.4 });
        L({ req: 'lanternsf' }); rt.push(pre + 'la0', { to: 'frim', tol: 1.6 }, { to: 'fin', tol: 2.4 }, pre + 'la1', pre + 'la2', pre + 'la3', { core: 'g1fs0c' }, pre + 'la4', pre + 'la5'); return { entry, rt, end: pre + 'fL' };
      }

      // ================== h：大きな 木（みきは かべでは なく、じめん） ==================
      function placeH(st) {
        const x = 294, z = 10, rt = []; body('hs0p', 's', [x, -8, z], { r: 7.5, surf: 'grass' }); body('hs0t', 'p', [x, 11, z], { r: 3, hl: 12, surf: 'bark', gr: 5 }); body('hs0k', 's', [x, 30, z], { r: 5.6, surf: 'moss' });
        const tr = (y, lo, h) => [(3 + h) * sinD(lo * D), y - 11, (3 + h) * cosD(lo * D)], petal = (i, v) => { const n = dir(8, i * 120 + 30); body('hs0b' + i, 'y', add([x, 30, z], mul(n, 6.4)), { r: 2.0, hh: 0.2, rr: 0.1, surf: ['moss', 'grass', 'moss'][i], g: 0, rot: rotN(8, i * 120 + 30), gw: { v, d: mul(n, 4), T: 1.2, hide: 1 } }); }; [0, 1, 2].forEach(i => petal(i, 'h' + (i + 1)));
        const entry = { b: 'g1hs0p', l: r3(ll('hs0p', 8, -90, 0.5)) }; pts.htr = { b: 'g1hs0t', l: r3(tr(3.6, -90, 0.5)) };
        if (st === 'bloom') { // m1 の しめくくり：3つの つぼみを、きょう おぼえた 3つの やりかたで
          ent('peg', 'hs0t', tr(8, -90, 0.5), { id: 'hp', fl: 'h1', q: { b: 'g1hs0t', l: r3(tr(8, 90, 0.4)) } }); ent('nut', 'hs0t', tr(8, 90, 1.0), { id: 'hf', fr: 2, one: 1, req: 'h1' }); ent('bask', 'hs0t', tr(17, 20, 0.6), { id: 'hn', grp: 13, gn: 2, look: 'nest' });
          ent('power', 'hs0p', ll('hs0p', 10, 0, 0.7), { id: 'hw', type: 'wet', re: 0.8, rad: 2.2 }); ent('sprout', 'hs0t', tr(16, 200, 0.4), { id: 'hs', fl: 'h3' }); ent('all', 'hs0k', [0, 7, 0], { of: ['sw13'], fl: 'h2' }); ent('all', 'hs0k', [0, 7, 0], { of: ['h1', 'h2', 'h3'], fl: 'sw15' });
          foe('hs0t', 'snap', tr(12, 0, 0.6)); foe('hs0t', 'pod', tr(19, 270, 0.6), { w: 0.6, kg: 16, gn: 1, id: 'hth', held: 3 }); ent('nut', 'hs0t', tr(19, 270, 1.0), { id: 'hf2', fr: 3, one: 1, req: 'sw16' }); foe('hs0t', 'mole', tr(5, 180, 0.6), { w: 0 }); for (let i = 0; i < 8; i++) ent('coin', 'hs0t', tr(3 + i * 2, -90 + i * 40, 1)); ent('heart', 'hs0t', tr(20, 270, 1), {});
          body('hs0bd', 's', [x, 36.9, z], { r: 1.7, surf: 'candy', g: 0, un: 15 }); ent('shard', 'hs0k', on('hs0k', [0.38, 1, 0], 1.2), { id: 's', req: 'sw15' });
          pts.hgd = { b: 'g1hs0p', l: r3(ll('hs0p', 22, 0, 0.5)) }; pts.htz = { b: 'g1hs0t', l: r3(tr(3.6, 0, 0.5)) };
          rt.push({ to: 'htr', j: 5, tol: 1.4, land: 1 }, { peg: pre + 'hp' }, { carry: pre + 'hn', nuts: [pre + 'hf'], max: 2400 }, { smack: pre + 'hth' }, { carry: pre + 'hn', nuts: [pre + 'hf2'], max: 2400 }, { to: 'htz', tol: 1.6 }, { soak: pre + 'hw' }, { to: 'htz', j: 6, tol: 1.4, land: 1, calm: 1 }, { water: pre + 'hs' }, { flag: 'sw15' }, { to: 'hnk', tol: 1.8, j: 5, land: 1, once: 1 }, { to: 'htop', tol: 2.4, j: 7 }); pts.htop = { b: 'g1hs0k', l: [3.4, 5.2, 0] }; pts.hnk = { b: 'g1hs0k', l: r3(on('hs0k', dir(-22, 200), 0.5)) };
          return { entry, rt, last: pre + 's' };
        }
        // m2 の しめくくり：まゆを おこす。みきの ちょうちょを 3びき つれて のぼり、ひまわりの 光を あてる
        [[4, 60], [12, 200], [19, 320], [15, 80]].forEach((q, i) => ent('bfly', 'hs0t', tr(q[0], q[1], i === 1 ? 2.6 : 1.2), { id: 'hb' + i, grp: 'H' })); ent('bloom', 'hs0k', on('hs0k', dir(30, 90), 0.5), { id: 'hbl', grp: 'H', gn: 4, fl: 'h5' });
        ent('sunf', 'hs0k', on('hs0k', [0, 1, 0], 0.3), { id: 'hsf', buds: [pre + 'hco', pre + 'hcp'], reach: 2.0, req: 'h5' }); ent('bud', 'hs0k', on('hs0k', dir(12, 200), 0.6), { id: 'hco', fl: 'h6', shy: 4, req: 'h5', look: 'cocoon' }); ent('bud', 'hs0k', on('hs0k', dir(-14, 330), 0.6), { id: 'hcp', fl: 'h7', shy: 4, req: 'h6', look: 'cocoon' }); ent('shard', 'hs0k', on('hs0k', dir(12, 200), 1.3), { id: 's', req: 'h7' });
        foe('hs0t', 'snap', tr(8, 120, 0.6)); foe('hs0t', 'snap', tr(15, 260, 0.6), { ph: 1 }); foe('hs0t', 'mole', tr(17, 60, 0.6), { w: 0.2 }); for (let i = 0; i < 8; i++) ent('coin', 'hs0t', tr(3 + i * 2.2, 60 + i * 35, 1)); ent('heart', 'hs0t', tr(21, 90, 1), {});
        pts.hst = { b: 'g1hs0k', l: r3(on('hs0k', dir(-28, 200), 0.5)) }; pts.hsu = { b: 'g1hs0k', l: r3(on('hs0k', dir(-44, 120), 0.5)) }; pts.hsv = { b: 'g1hs0k', l: r3(on('hs0k', dir(40, 325), 0.5)) }; pts.h20 = { b: 'g1hs0t', l: r3(tr(4, 60, 0.5)) };
        rt.push({ to: 'h20', j: 5, tol: 1.8, calm: 1, land: 1 }, { to: pre + 'hb0', got: 1, tol: 1.6 }, { to: pre + 'hb1', got: 1, j: 2.4, tol: 1.4 }, { to: pre + 'hb3', got: 1, tol: 1.6 }, { to: pre + 'hb2', got: 1, tol: 1.6 }, { to: pre + 'hbl', until: 'h5', tol: 1.0, j: 9, grp: 'H', gn: 4, back: 4 }, { to: 'hst', until: 'h6', tol: 0.6, max: 1500 }, { to: 'hsv', until: 'h7', tol: 0.6, max: 1500 }); return { entry, rt, last: pre + 's' };
      }

      // ================== w：かざみ星（いつ とぶかで、行き先が かわる） ==================
      function placeW(st) {
        const rt = []; body('ws0p', 's', [62, 34, -58], { r: 4.2, surf: 'grass' }); body('ws0d1', 's', [78, 48, -50], { r: 2.2, surf: 'moss' }); body('ws0q', 's', [86, 30, -72], { r: 4, surf: 'grass' }); body('ws0d2', 's', [98, 48, -66], { r: 2.2, surf: 'moss' }); body('ws0d3', 's', [84, 22, -96], { r: 2.2, surf: 'moss' }); body('ws0r', 's', [112, 32, -88], { r: 4.4, surf: 'grass' }); if (st === 'hop') { body('ws0d4', 's', [126, 52, -78], { r: 2.2, surf: 'moss' }); body('ws0d5', 's', [122, 16, -100], { r: 2.2, surf: 'moss' }); body('ws0s', 's', [140, 36, -72], { r: 4, surf: 'grass' }); }
        const land = (to, from) => ({ b: 'g1ws0' + to, l: r3(b.at('g1ws0' + to, b.to('g1ws0' + to, 'g1ws0' + from), 2.4)) }), L = (id, from, tos, cyc) => ent('launch', 'ws0' + from, b.at('g1ws0' + from, [0, 1, 0], 0.9), Object.assign({ id, mode: 'star', T: 1.4, arc: 6, to: land(tos[0], from) }, tos.length > 1 ? { tos: tos.map(q => land(q, from)), cyc } : {}));
        L('w1', 'p', ['d1', 'q'], 1.9); L('w2', 'd1', ['p']); L('w3', 'q', ['d2', 'r', 'd3'], 1.6); L('w4', 'd2', ['q']); L('w5', 'd3', ['q']); if (st === 'hunt') b.d.ents[b.d.ents.length - 1].req = 'lumi1'; ['d1', 'd2'].forEach(q => { for (let i = 0; i < 5; i++) ent('coin', 'ws0' + q, b.at('g1ws0' + q, dir(-20, i * 72), 1)); }); ent('crystal', 'ws0d3', b.at('g1ws0d3', [0, -1, 0], 1), { id: 'wcr' });
        foe('ws0q', 'mole', b.at('g1ws0q', dir(10, 200), 0.6), { w: 0 }); foe('ws0r', 'pod', b.at('g1ws0r', dir(-10, 90), 0.6), { w: 0.5 }); for (let i = 0; i < 4; i++) ent('coin', 'ws0r', b.at('g1ws0r', dir(30, i * 90), 1));
        if (st === 'hop') { L('w6', 'r', ['d4', 's', 'd5'], 1.2); L('w7', 'd4', ['r']); L('w8', 'd5', ['r']); for (let i = 0; i < 5; i++) ent('coin', 'ws0d5', b.at('g1ws0d5', dir(-20, i * 72), 1)); foe('ws0s', 'snap', b.at('g1ws0s', dir(0, 180), 0.6)); rt.push({ aim: pre + 'w1', n: 1 }, { aim: pre + 'w3', n: 1 }, { aim: pre + 'w6', n: 1 }); } else { rt.push({ aim: pre + 'w1', n: 1 }, { aim: pre + 'w3', n: 2 }, { catch: pre + 'tg' }, pre + 'lu2', { to: pre + 'w5', launch: 1 }, { aim: pre + 'w3', n: 1 }); } const we = st === 'hop' ? 's' : 'r'; ent('launch', 'ws0' + we, b.at('g1ws0' + we, [0.7, -0.4, -0.4], 0.9), Object.assign({ id: 'wL' }, st === 'hop' ? {} : { req: 'lumi1' })); return { entry: { b: 'g1ws0p', l: r3(b.at('g1ws0p', dir(10, -60), 0.5)) }, rt, end: pre + 'wL' };
      }

      // ================== c：ひまわりの おか（ひまわりは、あなたを 見ている） ==================
      function placeC(st) {
        const c = [168, 30, -96], rt = []; body('cs0p', 's', c, { r: 9, surf: 'grass' }); const ln = dir(-62, 90); body('cs0m', 'y', add(c, mul(ln, 9.2)), { r: 2.2, hh: 0.8, rr: 0.4, surf: 'moss', gr: 4, rot: rotN(-62, 90), gw: { v: 'c9', d: mul(ln, 1.6), T: 1.2, hide: 1 } });
        const entry = { b: 'g1cs0p', l: r3(ll('cs0p', 56, -90, 0.5)) }, sun = o => ent('sunf', 'cs0p', on('cs0p', [0, 1, 0], 0.3), Object.assign({ id: 'csf' }, o)); ent('heart', 'cs0p', ll('cs0p', -80, -90, 1), {});
        if (st === 'light') { // m2：光を あてると さく つぼみ。はずかしがりは、そばに 人が いると さかない
          ent('bud', 'cs0p', ll('cs0p', 38, -10, 0.5), { id: 'cb0', fl: 'c1' }); ent('bud', 'cs0p', ll('cs0p', 22, 110, 0.5), { id: 'cb1', fl: 'c2', shy: 4 }); ent('bud', 'cs0p', ll('cs0p', 5, 230, 0.5), { id: 'cb2', fl: 'c3', shy: 4 }); sun({ buds: ['cb0', 'cb1', 'cb2'].map(q => pre + q), reach: 1.8 }); ent('sunf', 'cs0p', on('cs0p', [0, -1, 0], 0.3), { id: 'csg', buds: [pre + 'cb3', pre + 'cb4'], reach: 1.8 }); ent('bud', 'cs0p', ll('cs0p', -42, 20, 0.5), { id: 'cb3', fl: 'c4', shy: 4 }); ent('bud', 'cs0p', ll('cs0p', -40, 170, 0.5), { id: 'cb4', fl: 'c5', shy: 4 }); ent('all', 'cs0p', [0, 10, 0], { of: ['c1', 'c2', 'c3', 'c4', 'c5'], fl: 'c9' }); // うらがわにも もう 1本：さかさまの ひまわり
          foe('cs0p', 'pod', ll('cs0p', -12, 60, 0.6), { w: 0.5 }); foe('cs0p', 'snap', ll('cs0p', -25, 250, 0.6)); coins('cs0p', [[10, -60], [15, -30], [-10, 110], [-16, 130], [-30, 200], [-30, 225]]);
          pts.c1 = { b: 'g1cs0p', l: r3(ll('cs0p', 20, -10, 0.5)) }; pts.c2 = { b: 'g1cs0p', l: r3(ll('cs0p', -10, 110, 0.5)) }; pts.c4 = { b: 'g1cs0p', l: r3(ll('cs0p', -8, 20, 0.5)) }; pts.c5 = { b: 'g1cs0p', l: r3(ll('cs0p', -6, 170, 0.5)) }; pts.c3 = { b: 'g1cs0p', l: r3(ll('cs0p', -27, 230, 0.5)) };
          rt.push({ to: 'c1', until: 'c1', tol: 0.6 }, { to: 'c2', until: 'c2', tol: 0.6 }, { to: 'c3', until: 'c3', tol: 0.6 }, { to: 'c5', until: 'c5', tol: 0.6 }, { to: 'c4', until: 'c4', tol: 0.6 }, { flag: 'c9', v: 1 }); ent('launch', 'cs0m', [0, 1.8, 0], { id: 'cL', req: 'c9' }); return { entry, rt, end: pre + 'cL', jEnd: 3.6 };
        }
        // hunt：だれも 近くに いないと、ひまわりは「かくれている だれか」を 見つめている
        const hb = [[0, 20], [-14, 80], [6, 140], [-10, 200], [2, 260], [-16, 320]]; hb.forEach((q, i) => ent('hbud', 'cs0p', ll('cs0p', q[0], q[1], 0.5), Object.assign({ id: 'hb' + i }, i === 3 ? { fl: 'c7', req: 'c6' } : i === 0 ? { fl: 'c5' } : i === 4 ? { fl: 'c6', req: 'c4' } : i === 2 ? { fl: 'c4', req: 'c5' } : {}))); ent('lumi', 'cs0p', ll('cs0p', -10, 200, 1.4), { id: 'lu3', n2: 2, req: 'c7' }); sun({ look: [pre + 'hb0', pre + 'hb2', pre + 'hb4', pre + 'hb3', pre + 'lu3'], far: 7.5 }); /* みつかると べつの 花へ うつる：ひまわりも むきなおる */ foe('cs0p', 'pod', ll('cs0p', -30, 100, 0.6), { w: 0.5 }); foe('cs0p', 'mole', ll('cs0p', -35, 250, 0.6), { w: 0.2 }); trail('cs0p', [20, -60], [-20, 180], 6);
        rt.push({ burst: pre + 'hb0' }, { burst: pre + 'hb2' }, { burst: pre + 'hb4' }, { burst: pre + 'hb3' }, pre + 'lu3'); return { entry, rt };
      }

      // ================== g：わたげの はら（スピンで ふくと、足場が うかぶ） ==================
      function placeG(st) {
        const c = [226, 24, -120], rt = [], rv = st === 'boss', P = (x, y, z) => add(c, [x, y, z]); body('gs0p', 'y', c, { r: 8.5, hh: 1.2, rr: 0.5, surf: 'grass' }); down('fluff', P(18, 24, 5), [32, 27, 22]);
        const puff = (id, x, y, z, d, T) => body('gs0' + id, 'y', P(x, y, z), { r: 2.2, hh: 0.35, rr: 0.3, surf: 'snow', gr: 3, gw: { v: id, d, T } }), isl = (id, x, y, z, r) => body('gs0' + id, 'y', P(x, y, z), { r, hh: 0.7, rr: 0.35, surf: 'grass', gr: 6 });
        puff('g1', 4.5, 9.2, 0, [0, 7.4, 0], 3); isl('i1', 9.6, 9, 0, 2.8); puff('g2', 13.5, 15.4, 9, [0, 5.6, 9], 3.4); isl('i2', 16, 15.6, 13.4, 2.8); puff('g3', 20.8, 16.4, 13.4, [0, -8.5, 0], 2.6); isl('i3', 25.8, 24.4, 13.4, 3.4);
        ent('dand', 'gs0p', [1.6, 2.0, 0], { id: 'gd1', v: 'g1', hold: 10 }); ent('dand', 'gs0i1', [1.2, 1.5, 1.6], { id: 'gd2', v: 'g2', hold: 11 }); ent('dand', 'gs0i2', [0.4, 1.5, -1.6], { id: 'gd3', v: 'g3', hold: 5.4 });
        foe('gs0p', 'snap', [-3, 1.8, 3], { flat: 1 }); foe('gs0p', 'pod', [5.5, 1.8, 0], { flat: 1, w: 0.4 }); const far = st !== 'hunt'; if (far) { puff('g4', 32.2, 33.6, 13.4, [0, 8.4, 0], 3); puff('g5', 37.6, 41.8, 12, [0, 7.6, 0], 2.8); isl('i4', 43.4, 41.4, 11.4, 3.2); ent('dand', 'gs0i3', [1.6, 1.5, -1.6], { id: 'gd4', v: 'g4', hold: 15 }); ent('dand', 'gs0g4', [0.7, 1.1, -0.7], { id: 'gd5', v: 'g5', hold: 10 }); ent('coin', 'gs0g5', [0, 1.4, 0]); } if (rv) { foe('gs0i1', 'snap', [-1.4, 1.3, -1.2], { flat: 1 }); foe('gs0i3', 'pod', [2.2, 1.3, 0], { flat: 1, w: 0.7 }); }
        ent('coin', 'gs0g1', [0, 1.4, 0]); ent('coin', 'gs0g2', [0, 1.4, 0]); ent('coin', 'gs0g3', [0, 1.4, 0]); for (let i = 0; i < 6; i++) ent('coin', 'gs0p', [5.8 * cosD(0.9 + i * 0.88), 2.2, 5.8 * sinD(0.9 + i * 0.88)]); body('gs0x', 'y', P(-6.6, 5.2, -6.6), { r: 1.7, hh: 0.3, rr: 0.15, surf: 'moss', gr: 4 }); ent('crystal', 'gs0x', [0, 1.4, 0], { id: 'gcr' }); // 寄り道：3だんジャンプで とどく 葉
        const ride = (d, p, to) => rt.push({ blow: pre + d, v: p, down: p === 'g3' ? 1 : 0 }, { to: 'r' + p, j: 6, tol: 1.1, land: 1, once: 1, win: 0 }, { ride2: p, on: 'g1gs0' + p, k: p === 'g3' ? 0.04 : 0.95 }, { to: to, j: 7, tol: 1.6, land: 1, once: 1 }); ['g1', 'g2', 'g3'].forEach(q => { pts['r' + q] = { b: 'g1gs0' + q, l: [0, 0.8, 0] }; }); ['i1', 'i2', 'i3'].forEach(q => { pts[q] = { b: 'g1gs0' + q, l: [0, 1.2, 0] }; }); ride('gd1', 'g1', 'i1'); ride('gd2', 'g2', 'i2'); ride('gd3', 'g3', 'i3'); if (far) { ['g4', 'g5'].forEach(q => { pts['r' + q] = { b: 'g1gs0' + q, l: [0, 0.8, 0] }; }); pts.i4 = { b: 'g1gs0i4', l: [0, 1.2, 0] }; rt.push({ blow: pre + 'gd4', v: 'g4' }, { to: 'rg4', j: 6, tol: 1.1, land: 1, once: 1, win: 0 }, { ride2: 'g4', on: 'g1gs0g4', k: 0.95 }, { blow: pre + 'gd5', v: 'g5' }, { to: 'rg5', j: 6, tol: 1.1, land: 1, once: 1, win: 0 }, { ride2: 'g5', on: 'g1gs0g5', k: 0.95 }, { to: 'i4', j: 7, tol: 1.6, land: 1, once: 1 }); } // わたげの 上の わたげ
        ent('launch', far ? 'gs0i4' : 'gs0i3', [1.2, 1.6, 0], { id: 'gL' }); return { entry: { b: 'g1gs0p', l: [-5.5, 1.7, 0] }, rt, end: pre + 'gL' };
      }

      // ================== e：ころがる 月（上で 走ると、まえへ すすむ） ==================
      const bur = (id, p, o) => ent('drift', null, p, Object.assign({ id, look: 'bur', ax: [0, 0, 1], amp: 0.01, T: 3 }, o || {}));
      function placeE(st) {
        const rt = [], fast = st === 'comet', rough = st === 'bramble'; body('es0a', 'y', [0, -20, 92], { r: 4.6, hh: 1, rr: 0.4, surf: 'grass' }); body('es0i', 'y', [44.4, -20, 92], { r: 4.2, hh: 1, rr: 0.4, surf: 'grass' }); body('es0j', 'y', [44.4, -9.3, 137], { r: 4.4, hh: 1, rr: 0.4, surf: 'grass' });
        body('es0b1', 's', [8, -21.3, 92], { r: 2.5, surf: 'moonr', gr: 5, roll: { v: 'e1', d: [29, 0, 0], home: 'g1es0a' } }); body('es0b2', 's', [44.4, -20.6, 100], { r: 2.5, surf: 'moonr', gr: 5, roll: { v: 'e2', d: [0, 10.4, 29.4], home: 'g1es0i' } });
        if (fast) { [[13.4, -17.4, 92], [36, -17.4, 92], [44.4, -15.2, 104.4], [44.4, -7.2, 128.4]].forEach((q, i) => ent('orb', null, q, { id: 'eo' + i })); } else { for (let i = 0; i < 7; i++) ent('coin', null, [11 + i * 4, -17.6, 92]); if (rough) [0.3, 0.55, 0.8].forEach((k, i) => bur('ec' + i, [8 + 29 * k, -17.7, 92], { amp: 2.4, ph: i * 1.5 })); [0.25, 0.5, 0.75].forEach((k, i) => { bur('eb' + i, [44.4, -17.7 + 10.4 * k, 100 + 29.4 * k], { amp: rough || i === 1 ? 2.2 : 0.01, ax: rough ? [1, 0, 0] : [0, 0, 1], ph: i }); ent('coin', null, [44.4, -15 + 10.4 * k, 100 + 29.4 * k]); }); }
        ent('crystal', 'es0i', [0, -2, 0], { id: 'ecr' }); // 寄り道：島の うら
        rt.push({ roll: 'e1', on: 'g1es0b1', d: [1, 0, 0] }, { to: 'ei', j: 6.5, tol: 2, land: 1, once: 1 }, { roll: 'e2', on: 'g1es0b2', d: [0, 0, 1] }, { to: 'ej', j: 6.5, tol: 2, land: 1, once: 1 }); pts.ei = { b: 'g1es0i', l: [0, 1.5, 0] }; pts.ej = { b: 'g1es0j', l: [0, 1.5, 0] }; pts.ea = { b: 'g1es0a', l: [2, 1.5, 0] };
        const entry = { b: 'g1es0a', l: [-2.6, 1.5, 0] }; if (fast) { ent('shard', 'es0j', [0, 2.2, 0], { id: 's', req: 'orbs' }); return { entry, rt, last: pre + 's' }; }
        ent('launch', 'es0j', [1.4, 1.9, 1.4], { id: 'eL' }); return { entry, rt, end: pre + 'eL' };
      }

      // ================== q：おねむの 月（起こさないように、そうっと） ==================
      function placeQ() {
        const c = [150, 4, 108], rt = []; body('qs0p', 's', c, { r: 8, surf: 'moonr' }); const ln = dir(-30, 90); body('qs0m', 'y', add(c, mul(ln, 8.2)), { r: 2.2, hh: 0.8, rr: 0.4, surf: 'snow', gr: 4, rot: rotN(-30, 90), gw: { v: 'q9', d: mul(ln, 1.6), T: 1.2, hide: 1 } });
        ent('sleeper', 'qs0p', ll('qs0p', 90, 0, 0.6), { id: 'slp', r: 9.5, fl: 'q9' }); [[-25, 330], [-70, 200], [-48, 60], [-12, 150], [36, 220], [54, 60]].forEach((q, i) => ent('lull', 'qs0p', ll('qs0p', q[0], q[1], 0.9), { id: 'lb' + i, grp: 'Q', gn: 6, fl: 'q9' })); foe('qs0p', 'mole', ll('qs0p', -30, 20, 0.6), { w: 0 }); foe('qs0p', 'pod', ll('qs0p', -45, 200, 0.6), { w: 0.4 }); trail('qs0p', [-20, -80], [-25, -45], 3); coins('qs0p', [[-40, 60], [-35, 100], [20, 75]]);
        rt.push({ to: pre + 'lb0', calm: 1 }, { to: pre + 'lb1', calm: 1 }, { to: pre + 'lb2', calm: 1 }, { to: pre + 'lb3', calm: 1 }, { to: pre + 'lb4', mag: 0.5, calm: 1 }, { to: pre + 'lb5', mag: 0.5, calm: 1 }, { flag: 'q9', v: 1 }); ent('launch', 'qs0m', [0, 1.8, 0], { id: 'qL', req: 'q9' }); return { entry: { b: 'g1qs0p', l: r3(ll('qs0p', -10, -90, 0.5)) }, rt, end: pre + 'qL', jEnd: 3.6 };
      }

      // ================== k：つりあいの はら（おもしを のせると、むこうの 大岩が もちあがる） ==================
      function placeK(st) {
        const hunt = st === 'hunt', c = [92, -12, 128], rt = [], P = (x, y, z) => add(c, [x, y, z]); body('ks0p', 'y', c, { r: 10, hh: 1.2, rr: 0.5, surf: 'grass' }); body('ks0r', 'y', P(6, 3.6 + 6.5, 0), { r: 2.8, hh: 2.2, rr: 0.6, surf: 'stone', g: 0, gw: { v: 'k1', d: [0, 5.0, 0], T: 2.4 } }); body('ks0t', 'y', P(-5, 1.3, 0), { r: 1.7, hh: 0.3, rr: 0.15, surf: 'bark', g: 0, gw: { v: 'k1', d: [0, -0.9, 0], T: 2.4 } });
        body('ks0h', 'y', P(0, 2.4, -6.4), { r: 1.9, hh: 1.4, rr: 0.4, surf: 'stone', g: 0, gr: 5 }); body('ks0m', 's', P(0, 6.2, 9.5), { r: 2.4, gr: 1.8, surf: 'moonr' });
        ent('bask', 'ks0t', [0, 0.9, 0], { id: 'kd', grp: 17, gn: 4, gv: 'k1', look: 'dish' }); (hunt ? [['ks0p', [-4.5, 2.0, 5.5]], ['ks0p', [5, -2.0, 3]], ['ks0m', [0, 3.4, 0]], ['ks0p', [7.4, -2.0, -3.6]]] : [['ks0h', [0, 2.4, 0]], ['ks0p', [0, -2.2, 0]], ['ks0m', [0, 3.4, 0]], ['ks0p', [7.4, 2.0, 3.6]]]).forEach((q, i) => ent('nut', q[0], q[1], Object.assign({ id: 'ks' + i, fr: 4, one: 1, look: 'stone' }, hunt ? { req: 'kh' + i } : {})));
        if (hunt) [['ks0p', [-4.5, 1.7, 5.5], 0], ['ks0p', [5, -1.7, 3], 1], ['ks0m', [0, 2.9, 0], 2], ['ks0p', [7.4, -1.7, -3.6], 3], ['ks0p', [4.5, 1.7, 6]], ['ks0p', [-3, -1.7, -4]], ['ks0h', [0, 1.9, 0]]].forEach((q, i) => ent('mound', q[0], q[1], Object.assign({ id: 'km' + i }, q[2] == null ? {} : { fl: 'kh' + q[2] }))); /* hunt：おもしは もぐら塚の 中 */ foe('ks0p', 'pod', [2, 1.8, 4], { flat: 1, w: 0.6 }); foe('ks0p', 'snap', [-3, 1.8, 6], { flat: 1 }); for (let i = 0; i < 6; i++) ent('coin', 'ks0p', [9 * cosD(0.95 + i * 0.88), 2.2, 9 * sinD(0.95 + i * 0.88)]); coins('ks0m', [[0, 0], [0, 120], [0, 240]]);
        pts.kh = { b: 'g1ks0h', l: [0, 1.9, 0] }; pts.km = { b: 'g1ks0m', l: r3(b.at('g1ks0m', [0, 0.95, -0.3], 0.5)) }; pts.ku = { b: 'g1ks0p', l: [0, -1.7, 0] }; const C = i => ({ carry: pre + 'kd', nuts: [pre + 'ks' + i], max: 3000, up: 1 });
        if (hunt) rt.push({ peg: pre + 'km0' }, C(0), { peg: pre + 'km1' }, C(1), { peg: pre + 'km3' }, C(3), { to: 'km', j: 9, tol: 1.6, land: 1, once: 1, run: 9, runb: 'g1ks0p' }, { peg: pre + 'km2' }, C(2), { flag: 'k1v' }); else rt.push({ to: 'kh', j: 4.6, tol: 1.2, land: 1 }, C(0), C(1), C(3), { to: 'km', j: 9, tol: 1.6, land: 1, once: 1, run: 9, runb: 'g1ks0p' }, C(2), { flag: 'k1v' }); ent('all', 'ks0p', [0, 12, 0], { of: ['sw17'], fl: 'k1v' }); ent('launch', 'ks0p', [6, 2.2, 0], { id: 'kL', req: 'sw17' }); return { entry: { b: 'g1ks0p', l: [-7, 1.7, -4] }, rt, end: pre + 'kL' };
      }

      // ================== m：まんげつの 港（m3 の しめくくり） ==================
      function placeM() {
        const rt = [], o = [230, 34, 60], P = (x, y, z) => add(o, [x, y, z]); body('ms0a', 'y', P(0, 0, 0), { r: 4.6, hh: 1, rr: 0.4, surf: 'grass' }); body('ms0b', 's', P(9, -1.6, 0), { r: 3.2, surf: 'moonr', gr: 5, roll: { v: 'm1', d: [66, 12, 0], home: 'g1ms0a', stops: [{ k: 0.3, fl: 'm2' }, { k: 0.64, fl: 'lanternsm' }], fl: 'm3' } }); body('ms0q', 's', P(29.2, 3.4, 9.4), { r: 3.6, surf: 'moss' }); body('ms0u', 's', P(51.5, 5, -9.6), { r: 3.6, surf: 'moss' }); body('ms0d', 'y', P(84, 12.4, 0), { r: 4.6, hh: 1, rr: 0.4, surf: 'moonr' });
        // とじた 門（くいを 打つと、しずむ）
        [-2.6, 0, 2.6].forEach((z, i) => { body('ms0g' + i, 'y', P(33.6, 4.6 - 7, z), { r: 0.7, hh: 3, rr: 0.3, surf: 'bark', g: 0, gw: { v: 'm2', d: [0, -7, 0], T: 1 } }); body('ms0k' + i, 'y', P(56.4, 8.4 - 7, z), { r: 0.7, hh: 3, rr: 0.3, surf: 'moonr', g: 0, gw: { v: 'lanternsm', d: [0, -7, 0], T: 1 } }); }); [[0.3, -0.2, -1], [1, 0.3, 0.2], [-1, -0.5, 0.1]].forEach((q, i) => ent('lantern', 'ms0u', b.at('g1ms0u', q, 0.9), { id: 'ml' + i, grp: 'm' })); // 2つめの 門は あかりで ひらく
        ent('peg', 'ms0q', b.at('g1ms0q', [0.2, -0.2, 1], 0.5), { id: 'mp', fl: 'm2' });
        [0.12, 0.22, 0.42, 0.53, 0.76, 0.88].forEach((k, i) => bur('mb' + i, P(9 + 66 * k, 2.5 + 12 * k, 0), i > 1 ? { amp: 3, T: 2.6 + i * 0.3, ph: i } : {})); for (let i = 0; i < 9; i++) ent('coin', null, P(12 + i * 7, 4.4 + i * 1.27, 0)); foe('ms0q', 'mole', b.at('g1ms0q', dir(20, 100), 0.6), { w: 0 }); ent('heart', 'ms0q', b.at('g1ms0q', [0, -1, 0], 1), {});
        pts.mq = { b: 'g1ms0q', l: r3(b.at('g1ms0q', [-0.2, 0.75, -0.6], 0.5)) }; pts.mu = { b: 'g1ms0u', l: r3(b.at('g1ms0u', [-0.1, 0.75, 0.6], 0.5)) }; pts.md = { b: 'g1ms0d', l: [-1, 1.5, 0] }; rt.push({ roll: 'm1', on: 'g1ms0b', d: [1, 0, 0], k: 0.295 }, { to: 'mq', j: 9, tol: 2.4, land: 1 }, { peg: pre + 'mp' }, { flag: 'm2', v: 1 }, { to: 'mq', tol: 1.6 }, { roll: 'm1', on: 'g1ms0b', d: [1, 0, 0], k: 0.635 }, { to: 'mu', j: 9, tol: 2.4, land: 1 }, pre + 'ml0', pre + 'ml1', pre + 'ml2', { to: 'mu', tol: 1.6 }, { roll: 'm1', on: 'g1ms0b', d: [1, 0, 0] }, { to: 'md', j: 7, tol: 2.4, land: 1, once: 1 });
        ent('shard', 'ms0d', [0.6, 2.2, 0], { id: 's', req: 'm3' }); return { entry: { b: 'g1ms0a', l: [-2.6, 1.5, 0] }, rt, last: pre + 's' };
      }

      // ================== p：くいの けいこ場（とげの だんごは、まうらから つつく） ==================
      function placeP() {
        const c = [286, 20, -96], rt = []; body('ps0p', 's', c, { r: 6, surf: 'moss' }); [[0, 0], [0, 120], [0, 240]].forEach((q, i) => ent('peg', 'ps0p', ll('ps0p', q[0], q[1], 0.5), { id: 'pp' + i, fl: 'p' + i, back: 1.4, wrap: ['sw14'] }));
        [[0, 3.14, 0.5], [0, 0.9, -0.42]].forEach((q, i) => ent('walker', 'ps0p', ll('ps0p', 0, 0, 0.8), { id: 'dg' + i, l0: r3(ll('ps0p', 0, 0, 0.8)), ax: [0, 1, 0], w: q[2], ph: q[1], look: 'pod', arm: 'peg', kg: 14, gn: 2, thorn: 1 })); [[0.4, 1.1, 0.62], [-0.4, 2.6, -0.55], [0, 5.0, 0.45]].forEach((q, i) => ent('walker', 'ps0p', ll('ps0p', 0, 0, 0.8), { id: 'dh' + i, l0: r3(ll('ps0p', 0, 0, 0.8)), ax: r3(nrm([q[0] * 0.4, 1, 0])), w: q[2], ph: q[1], look: 'pod', arm: 'peg', kg: 18, gn: 3, thorn: 1, req: 'sw14' })); /* 2かいめ：くいに つるが まきつく。スピンで ほどいてから */ coins('ps0p', [[40, 0], [40, 90], [40, 180], [40, 270], [-40, 45], [-40, 135], [-40, 225], [-40, 315]]);
        rt.push({ stab: [pre + 'dg0', pre + 'dg1'], pegs: [0, 1, 2].map(i => pre + 'pp' + i), fl: 'sw14' }, { stab: [0, 1, 2].map(i => pre + 'dh' + i), pegs: [0, 1, 2].map(i => pre + 'pp' + i), fl: 'sw18' }); ent('launch', 'ps0p', ll('ps0p', 80, 0, 0.9), { id: 'pL', req: 'sw18' }); return { entry: { b: 'g1ps0p', l: r3(ll('ps0p', 70, -90, 0.5)) }, rt, end: pre + 'pL' };
      }

      // ================== z：トゲトゲ花の 星 ==================
      function placeZ() {
        const c = [350, 30, -60], rt = []; body('zs0p', 's', c, { r: 11.5, surf: 'moss' }); const pg = [[62, 0], [-62, 180], [5, 60], [-5, 150], [5, 240], [-5, 330]]; pg.forEach((q, i) => ent('peg', 'zs0p', ll('zs0p', q[0], q[1], 0.5), { id: 'zp' + i, fl: 'z' + i, back: 5, boss: 0.8, wrap: ['ph2', 'ph3'] }));
        for (let i = 0; i < 6; i++) ent('spike', 'zs0p', ll('zs0p', 34 * (i % 2 ? 1 : -1), i * 60 + 20, 0.5), { look: 'snap', pulse: { T: 5, d: 0.35, o: i / 6 } });
        ent('boss', 'zs0p', on('zs0p', [0, 1, 0], 0), { id: 'boss', rad: 1.7, hp: 3, spd: 0.07, rs: 11, stun: 6, look: 'plant', peg: 1, cam: 1, layers: [1, 2, 2], dblAt: 1 }); ent('heart', 'zs0p', ll('zs0p', -80, 0, 1), {}); ent('heart', 'zs0p', ll('zs0p', 30, 120, 1), {});
        rt.push({ boss: 1, max: 12000, pegs: pg.map((q, i) => pre + 'zp' + i) }); ent('shard', 'zs0p', on('zs0p', [0.2, 1, 0.1], 1), { id: 's', req: 'boss' }); return { entry: { b: 'g1zs0p', l: r3(on('zs0p', [-0.6, -0.5, 0.6], 0.5)) }, rt, last: pre + 's' };
      }

      // ---------- 場所を 道に つなぐ：しごとが おわると 出る はっしゃ星 → つぎの 場所 ----------
      let pts = {};
      function trip(id, stops, meta, secret) {
        mid = id; pre = id; pts = {}; const made = stops.map(f => f()), route = [], legs = []; let xr = null;
        made.forEach((q, i) => {
          if (i) { b.ent('cp', q.entry.b, q.entry.l.map(v => v * 0.999), { m: [id], id: id + 'cp' + i }); route.push({ wait: 30 }); } legs.push({ i: route.length, st: q.entry }); route.push(...q.rt); if (secret && secret.after === i) xr = route.slice();
          if (i < made.length - 1) { const e = b.d.ents.find(x => x.id === q.end), nx = made[i + 1].entry; Object.assign(e, { mode: 'star', T: 2.6, arc: 14, lane: 1, to: { b: nx.b, l: nx.l.slice(), lift: 1.5 } }); route.push(Object.assign({ to: q.end, launch: 1 }, q.jEnd ? { j: q.jEnd } : {})); }
          else if (q.last) route.push(q.last);
        });
        const hunt = meta.kind === 'hunt', st = made[0].entry; b.mission(Object.assign({ id, rev: 3, redo: 1, soft: 1, start: { b: st.b, l: st.l, fw: [0, 0, 1] }, shard: hunt ? undefined : id + 's', lumi: hunt ? 3 : undefined, pts, route, legs, long: hunt || meta.kind === 'comet' ? 0 : 1, par: 150 }, meta));
        if (secret) { const srt = [], T0 = secret.id, o = secret.o; WORLDS.secret({ b, T: T0, k: 1, num: 901, mid: id, M: [id], ent: (k, bi, l, e) => b.ent(k, bi, l, Object.assign({ m: [id] }, e || {})), pts, rt: srt, pl: secret.pl, PP: (x, y, z) => [o[0] + x, o[1] + y, o[2] + z] }, secret); (b.d.extra = b.d.extra || []).push({ id: secret.id, as: id, redo: 1, rev: 2, kind: 'secret', name: secret.name, desc: secret.desc, hint: secret.hint, start: { b: st.b, l: st.l, fw: [0, 0, 1] }, shard: secret.id + 's', pts, route: xr.concat([{ wait: 30 }], srt), par: 140, long: 0, mech: ['secret'], goal: 'secret' }); }
      }

      trip('g1m1', [() => placeA('peg'), () => placeB('worm'), () => placeD('water'), () => placeF('thief'), () => placeH('bloom')], { mech: ['peg', 'feed', 'water', 'thief', 'treetop'], goal: 'grow', name: T('はじめの たび', 'The First Journey'), desc: T('ねむっている 庭を おこす たび。くいを 打つと うらへ ぬけ、いもむしは 橋になり、水を かけると つるが のびる', 'Wake the sleeping garden: a peg pokes out on the far side, a hungry worm becomes a bridge, and water makes a vine grow.'), par: 190 });
      trip('g1m2', [() => placeA('fly'), () => placeW('hop'), () => placeC('light'), () => placeD('dew'), () => placeG('ride'), () => placeH('cocoon')], { flags: ['a1', 'a2', 'a3', 'd1', 'd2', 'h1', 'h2', 'h3'], mech: ['butterfly', 'windvane', 'sunflower', 'dew', 'dandelion', 'treetop'], goal: 'light', name: T('ふわふわ ほしわたり', 'Launch Star Hop'), desc: T('ちょうちょは スピンが にがて。おどかさないように 花へ つれていって、いっしょに 空を わたろう', 'Butterflies hate spinning. Lead them gently to the flowers and cross the sky together.'), par: 190 },
        { id: 'g1x1', after: 2, pl: 'g1cs0p', o: [168, 24, -96], dz: -76, trig: 'gold', at: [-62, 200], sec: { k: 'logs', n: 5 }, name: T('いたずらっこの まるた橋', 'The Pranksters\' Log Bridge'), desc: T('金いろの いたずらっこ 3びきが、なにかを かくしている', 'Three golden pranksters are hiding something.'), hint: T('ひまわりの おかで、金いろの てきを 3びき おいかけて', 'Chase down three golden foes on the sunflower hill') });
      trip('g1m3', [() => placeE('roll'), () => placeK('lift'), placeQ, () => placeF('lamps'), placeM], { mech: ['moonroll', 'balance', 'hush', 'hollow', 'moondock'], goal: 'moon', name: T('ちいさなお月さま ぴょんぴょん', 'Tiny Moon Hops'), desc: T('ちいさな月は、上で 走ると ころがる。ねむっている 子は 起こさないで、月を 港まで はこぼう', 'Run on a tiny moon and it rolls. Tiptoe past the sleeping one, and bring the moon home to harbour.'), par: 190 });
      trip('g1m4', [() => placeA('comet'), () => placeE('comet')], { kind: 'comet', timer: 90, mech: ['peg', 'moonroll'], goal: 'comet', name: T('みどりの すいせい', 'Meadow Comet'), desc: T('くいの まうらから とびだす かけらを あつめ、月を ころがして ゴールへ。はやいほど ランクが アップ（じかんぎれは ありません）', 'Pound pegs so the pieces pop out on the far side, then roll the moons to the goal. Faster means a better rank (no time limit).'), par: 90 });
      trip('g1hunt', [() => placeA('hunt'), () => placeB('hunt'), () => placeW('hunt'), () => placeK('hunt'), () => placeG('hunt'), () => placeC('hunt')], { kind: 'hunt', flags: ['a1', 'a2', 'a3'], mech: ['mound', 'tag', 'windvane', 'balance', 'dandelion', 'sungaze'], goal: 'hunt', name: T('かくれルミを さがせ', 'Hidden Lumi Hunt'), desc: T('くすくす ゆれる もぐら塚、枝の おにごっこ、ひまわりの 見つめる 先。3ひきの ルミを みつけよう', 'A giggling molehill, a game of tag, and whatever that sunflower is staring at. Find all 3 hidden Lumi.'), par: 150 });
      trip('g1m5', [() => placeD('rain'), () => placeE('bramble'), () => placeG('boss'), () => placeA('vine'), placeP, placeZ], { rev: 3, kind: 'boss', flags: ['d1', 'a1', 'a2'], mech: ['raincloud', 'moonroll', 'dandelion', 'vine', 'pegfoe', 'flowerboss'], goal: 'boss', name: T('ボス トゲトゲ花', 'Boss: Thorn Blossom'), desc: T('かたい トゲの 花には、まえから 行っても きかない。花の まうらの くいを ドスン！ 3かい おこしてあげよう', 'Its thorns stop everything in front. Pound the peg on the far side of its planet, then wake it with 3 hits.'), par: 210 });
      return b.d;
    }
    return build;
  }
  const api = { make }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GalaxyPlacesMeadow = api;
})(typeof window !== 'undefined' ? window : globalThis);
