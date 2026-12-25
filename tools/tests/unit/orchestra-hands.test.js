'use strict';
// 指揮者の 手（orchestra/hands.js）：コマ落ちしても 腕の ばねが はねない
// 実行：node tools/tests/unit/orchestra-hands.test.js
const { test, ok, ROOT, run } = require('./_kobo-env.js'), path = require('path');
globalThis.window = globalThis;
const noop = () => {}, g = { addColorStop: noop }, c = new Proxy({}, { get: (t, k) => k in t ? t[k] : /^create/.test(String(k)) ? () => g : noop, set: (t, k, v) => (t[k] = v, true) });
require(path.join(ROOT, 'orchestra/hands.js'));
test('the arms stay near the podium at any frame time (8 ms to 250 ms)', () => {
for (const dt of [1 / 120, 1 / 60, 0.05, 0.1, 0.15, 0.25]) { const H=OrchHands.create();let mx=0,now=0;for(let i=0;i<4/dt;i++){now+=dt;const on=i%3;H.draw(c,{W:800,H:500,px:400,py:470,scale:500,dark:true,tip:on?{x:400+100*Math.sin(now*6),y:260+90*Math.cos(now*6),vx:600*Math.cos(now*6),vy:500}:null,level:.5,cue:null,left:null,now,dt,reduced:false});mx=Math.max(mx,Math.abs(H.L.x-400),Math.abs(H.L.y-470),Math.abs(H.R.a)*100);}ok(mx < 170, 'dt ' + dt.toFixed(3) + ': ' + mx.toFixed(0));}
});
run('orchestra-hands');
