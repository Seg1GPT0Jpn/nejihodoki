// ネットの AI（Cloudflare Workers AI。中継役＝tools/ai-worker/worker.js）。つかう 人が「つかう」を えらんだ ときだけ、打った 文と お題を 送る。名前や 記録は 送らない。
//   KoboNetAI.on() / set(true|false)    … 選んだこと（kobo.netai・この端末だけ）
//   KoboNetAI.ask({ lang, theme, q, items:[{ n, f }] }) → ['y'|'n'|'s'|'u', …] | null（つながらない・混みあい・無料枠ぎれ）
//   KoboNetAI.talk({ lang, word, facts, tone, name, said, q }) → 文 | null
//   KoboNetAI.mount(host, lang)          … スイッチ
(function (root) {
  'use strict';
  var URL_ = 'https://himatsubushi-ai.himatsubushi-kobo.workers.dev', KEY = 'kobo.netai', rest = 0;
  function on() { try { return root.localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function set(v) { try { if (v) root.localStorage.setItem(KEY, '1'); else root.localStorage.removeItem(KEY); } catch (e) {} }
  function post(path, body, ms) {
    if (!on() || !root.fetch || Date.now() < rest || (root.navigator && root.navigator.onLine === false)) return Promise.resolve(null);
    var ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, ms || 9000);
    return root.fetch(URL_ + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: ac.signal, credentials: 'omit', referrerPolicy: 'no-referrer-when-downgrade' }).then(function (r) {
      if (r.status === 429) rest = Date.now() + 60000; return r.ok ? r.json() : null;               // 混みあい・無料枠ぎれ：1分は 端末の 中の しくみだけで 答える
    }).catch(function () { return null; }).then(function (j) { clearTimeout(t); return j; });
  }
  function ask(b) { return post('/ask', b).then(function (j) { return j && Array.isArray(j.a) && j.a.length === b.items.length && j.a.every(function (c) { return /^[ynsu]$/.test(c); }) ? j.a : null; }); }
  function talk(b) { return post('/talk', b, 12000).then(function (j) { return j && typeof j.t === 'string' && j.t ? j.t : null; }); }
  var NOTE = { ja: 'オンにすると、打った文と、そのときのお題だけをネットのAI（Cloudflare）に送って答えてもらいます。保存も学習もされません。名前・住所・電話番号などは書かないでね。AIはまちがえることもあります。', en: 'When on, only the text you type and the current topic are sent to an online AI (Cloudflare). It is not stored or used for training. Never type names, addresses or phone numbers. The AI can be wrong.' };
  function mount(host, lang, done) {
    if (!host) return; var en = lang === 'en'; host.innerHTML = '<label style="display:flex;align-items:center;gap:10px;min-height:48px;font-weight:700;cursor:pointer;text-align:left"><input type="checkbox" id="netOn" style="width:22px;height:22px;flex:none;accent-color:var(--kb-accent)"><span></span></label><p class="note" id="netNote" style="text-align:left;font-size:12px"></p>';
    host.querySelector('span').textContent = en ? 'Ask anything (online AI)' : 'どんな質問でもOKにする（ネットのAI）'; host.querySelector('#netNote').textContent = NOTE[en ? 'en' : 'ja'];
    var box = host.querySelector('#netOn'); box.checked = on(); box.addEventListener('change', function () { set(box.checked); if (done) done(box.checked); });
  }
  root.KoboNetAI = { on: on, set: set, ask: ask, talk: talk, mount: mount, NOTE: NOTE, URL: URL_ };
})(typeof self !== 'undefined' ? self : this);
