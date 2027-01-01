// もうひとつの首都圏：エンディング。会社の 年表を 1つずつ 空から たどり、さいごに スタッフロール。
//   RailRoll.create(A) → { start(done), step(dt), on, at }。時間は step だけで 進む（テストから 早送り できる）
(function () {
  'use strict';
  const create = A => {
    const { $, t, esc, R, V } = A; let S = null, el = null;
    const fly = (p, d, T) => R.fly(p.x, p.y, d, T), lerp = (a, b, k) => a + (b - a) * Math.min(1, Math.max(0, k));
    const still = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    function at(o) { // 年表の できごとの 場所
      const L = A.mine.filter(m => m.st && m.st.length); let m = L.find(m => Math.abs(m.year - o[0]) < .05); if (m) return A.K.st[m.st[0]];
      const p = A.C.PROJ.find(p => A.co.pj[p.id] && A.co.pj[p.id].d && A.co.pj[p.id].e === o[0]); if (p) return A.projAt(p);
      m = L.find(m => A.co.L[m.id] && A.co.L[m.id].ex && A.co.L[m.id].ex.y === o[0]) || L[0]; return m ? A.K.st[m.st[m.st.length - 1]] : A.st('横浜');
    }
    function build() {
      const co = A.co, r = A.C.review(co, A.W, A.K), yk = A.st('横浜'), q = [], L = A.chron(), n = Math.min(7, L.length);
      q.push({ s: 8, h: t('明治5年、横浜。'), p: t('1本の線路から、はじまりました。'), go: () => fly(yk, 5, 3) });
      for (let i = 0; i < n; i++) { const o = L[n < 2 ? 0 : Math.round(i * (L.length - 1) / (n - 1))]; q.push({ s: 6.5, h: String(Math.floor(o[0])), p: o[1], go: () => fly(at(o), 4.2 + (i % 3) * 1.3, 2.6) }); }
      const b = r.towns[0]; if (b) { const w = A.K.tw[b.i]; q.push({ s: 7, h: A.town(b.i), p: t('史実より、{n}人 大きな町になりました。', { n: A.num(A.pn(b.d)) }), go: () => fly(w, 5.5, 2.6) }); }
      const z = R.trains.find(v => v.c.mine); if (z) q.push({ s: 9, h: t('きょうも、走る。'), p: t('だれかの、いつもの朝を乗せて。'), go: () => { V.go = null; V.ride = z; V.ry = undefined; V.rz = .5; V.yaw = V.yawT = .7; } });
      q.push({ s: 10, h: t('2026年'), p: t('これが、{n}のつくった、もうひとつの首都圏。', { n: co.name }), go: () => { V.ride = null; V.yawT = 0; fly(yk, innerWidth < innerHeight ? 40 : 30, 5); } });
      q.push({ s: 34, roll: 1, go: () => {} }); return q;
    }
    const staff = () => [['', '<b class="tt">' + t('もうひとつの首都圏') + '</b>'], [t('社長'), esc(A.co.name)], [t('企画・制作'), t('ひまつぶし工房')], [t('音楽'), A.credits.map(s => '「' + t(s) + '」').join('<br>') + '<br>' + t('ほか、ぜんぶオリジナルの曲')], [t('楽器の音'), 'VSCO 2 Community Edition<br>Versilian Community Sample Library<br>(Versilian Studios, CC0)'], [t('地図'), t('地形・水系：国土地理院のデータを加工')], ['', t('線路のそばで暮らした、すべての人へ。')], ['', '<b class="tt">' + t('遊んでくれて、ありがとうございました。') + '</b>']];
    function show() {
      const q = S.q[S.i], b = el.querySelector('.cap'); q.go(); b.className = 'cap' + (q.roll ? ' rl' : ''); b.innerHTML = q.roll ? '<div class="stf">' + staff().map(a => '<p>' + (a[0] ? '<small>' + a[0] + '</small>' : '') + a[1] + '</p>').join('') + '</div>' : '<h2>' + esc(q.h) + '</h2><p>' + esc(q.p) + '</p>';
    }
    function end() { if (!S) return; const d = S.done; R.st.always = S.al; R.st.day = .42; V.ride = null; V.yawT = 0; S = null; el.remove(); el = null; document.body.classList.remove('rolling'); removeEventListener('keydown', key, true); d(); }
    const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(); } };
    function start(done) {
      if (S) return; A.open(); S = { q: build(), i: 0, c: 0, all: 0, done, al: R.st.always }; S.len = S.q.reduce((a, q) => a + q.s, 0); R.st.always = true;
      el = document.createElement('div'); el.id = 'roll'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', t('エンディング')); el.innerHTML = '<div class="cap" aria-live="polite"></div><button type="button" id="rX">' + t('とばす') + '</button>'; document.body.appendChild(el); document.body.classList.add('rolling'); el.querySelector('#rX').onclick = () => { A.sfx.tap(); end(); }; addEventListener('keydown', key, true); show();
    }
    function step(dt) {
      if (!S) return; S.c += dt; S.all += dt; const q = S.q[S.i], k = S.c / q.s; R.st.day = lerp(.27, .86, S.all / (S.len - 24)); // 朝やけ → 夜の あかり
      if (!still()) V.yawT += dt * .02; const c = el.querySelector('.cap');
      if (q.roll) { const f = c.firstChild; f.style.transform = 'translateY(' + (still() ? 0 : Math.round(lerp(innerHeight, innerHeight / 2 - f.offsetHeight + f.lastChild.offsetHeight / 2, k / .86))) + 'px)'; } else c.style.opacity = Math.min(1, S.c / .8, (q.s - S.c) / .8).toFixed(2);
      if (S.c >= q.s) { if (++S.i >= S.q.length) return end(); S.c = 0; c.style.opacity = 1; show(); }
    }
    return { start, step, get on() { return !!S; }, get at() { return S ? [S.i, S.q.length, S.len] : null; } };
  };
  window.RailRoll = { create };
})();
