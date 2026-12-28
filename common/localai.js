// ブラウザの 中の AI（Chrome の Prompt API。パソコンの Chrome 148〜。スマホには まだ ない）を 使う 小さな 部品。
// 端末の 中だけで 動き、文は どこにも 送られない。鍵も お金も 要らない。使えない とき・おそい とき・失敗した ときは null を 返すので、よぶ側は 用意した せりふに もどる。
//   KoboAI.status('ja')            → 'no'（使えない） | 'ready' | 'download'（最初に 大きな ダウンロードが 要る）
//   KoboAI.prepare('ja', p => …)   → 押した その場で よぶ（ダウンロードの 開始には 操作が 要る）。p = 0..1。true / false
//   KoboAI.ask({ lang, system, user, schema, ms }) → 文字 | null
(function (root) {
  'use strict';
  var LM = function () { return root.LanguageModel || null; };
  var state = {}, preparing = {};       // lang → 'ready' など / prepare の Promise
  function opts(lang) { var l = lang === 'en' ? ['en'] : ['ja', 'en']; return { expectedInputs: [{ type: 'text', languages: l }], expectedOutputs: [{ type: 'text', languages: [l[0]] }] }; }
  // 小学生以下・未回答の 人には 出さない（自由に 作られた 文が 出るため）
  function allowed() { var p = root.KoboPlatform, s = p && p.age && p.age.stage ? p.age.stage() : ''; return s === 'j' || s === 'h' || s === 'a' || s === 'n'; }
  function status(lang) {
    var M = LM(); if (!M || !M.availability || !allowed()) return Promise.resolve('no'); if (state[lang] === 'ready') return Promise.resolve('ready');
    return Promise.resolve().then(function () { return M.availability(opts(lang)); }).then(function (a) { return a === 'available' ? 'ready' : a === 'downloadable' || a === 'downloading' ? 'download' : 'no'; }, function () { return 'no'; });
  }
  function prepare(lang, onProgress) {
    var M = LM(); if (!M || !allowed()) return Promise.resolve(false); if (state[lang] === 'ready') return Promise.resolve(true); if (preparing[lang]) return preparing[lang];
    var o = opts(lang); o.monitor = function (m) { m.addEventListener('downloadprogress', function (e) { if (onProgress) onProgress(Math.max(0, Math.min(1, e.loaded || 0))); }); };
    var job; try { job = Promise.resolve(M.create(o)); } catch (e) { job = Promise.reject(e); }
    return (preparing[lang] = job.then(function (s) { state[lang] = 'ready'; if (s && s.destroy) s.destroy(); return true; }, function () { return false; }).then(function (ok) { delete preparing[lang]; return ok; }));
  }
  function ask(q) {
    var M = LM(), lang = q.lang === 'en' ? 'en' : 'ja'; if (!M || state[lang] !== 'ready' || !allowed()) return Promise.resolve(null);
    var ac = new AbortController(), ses = null, timer = 0, done = false;
    var late = new Promise(function (res) { timer = setTimeout(function () { ac.abort(); res(null); }, q.ms || 15000); });
    var o = opts(lang); o.signal = ac.signal; o.initialPrompts = [{ role: 'system', content: q.system }];
    var work = Promise.resolve().then(function () { return M.create(o); }).then(function (s) { ses = s; if (done) return null; return s.prompt(q.user, q.schema ? { signal: ac.signal, responseConstraint: q.schema } : { signal: ac.signal }); }).then(function (t) { return typeof t === 'string' ? t : null; }, function () { return null; });
    return Promise.race([work, late]).then(function (t) { done = true; clearTimeout(timer); if (ses && ses.destroy) try { ses.destroy(); } catch (e) {} else work.then(function () { if (ses && ses.destroy) try { ses.destroy(); } catch (e) {} }); return t; });
  }
  // 「AIと自由に話す」の スイッチ。選んだことは kobo.ai（この端末だけ）。使えない 端末では 何も 出さない
  var KEY = 'kobo.ai';
  function wanted() { try { return root.localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function want(on) { try { if (on) root.localStorage.setItem(KEY, '1'); else root.localStorage.removeItem(KEY); } catch (e) {} }
  function mount(host, lang, text) {
    var L = function (ja, en) { return lang === 'en' ? en : ja; }; if (!host) return;
    status(lang).then(function (st) {
      if (st === 'no' || !host.isConnected) return;
      host.innerHTML = '<label style="display:flex;align-items:center;gap:10px;min-height:48px;font-weight:700;cursor:pointer;text-align:left"><input type="checkbox" id="aiOn" style="width:22px;height:22px;flex:none;accent-color:var(--kb-accent)"><span></span></label><p class="note" id="aiNote" role="status" style="text-align:left"></p>';
      host.querySelector('span').textContent = text; var box = host.querySelector('#aiOn'), note = host.querySelector('#aiNote');
      var base = st === 'download' ? L('この Chrome の中の AI を使います。はじめに大きなダウンロード（数GB）があります。書いた文は、この端末の外に出ません。', 'Uses the AI built into this Chrome. The first time it downloads several GB. What you type stays on this device.') : L('この Chrome の中の AI を使います。書いた文は、この端末の外に出ません。AIはまちがえることもあります。', 'Uses the AI built into this Chrome. What you type stays on this device. The AI can be wrong.');
      box.checked = wanted() && st === 'ready'; note.textContent = base;
      box.addEventListener('change', function () {
        want(box.checked); if (!box.checked) { note.textContent = base; return; }
        note.textContent = L('AIを準備しています…', 'Getting the AI ready...');
        prepare(lang, function (f) { note.textContent = L('ダウンロード中… ', 'Downloading... ') + Math.round(f * 100) + '%' + L('（先に遊びはじめても大丈夫）', ' (you can start playing meanwhile)'); }).then(function (ok) { note.textContent = ok ? L('AIの準備ができました！', 'The AI is ready!') : L('AIを使えませんでした。用意したせりふで遊べます。', 'The AI could not start. You can still play with the built-in lines.'); if (!ok) { box.checked = false; want(false); } });
      });
    });
  }
  root.KoboAI = { mount: mount, wanted: wanted, status: status, prepare: prepare, ask: ask, allowed: allowed, ready: function (lang) { return state[lang] === 'ready'; } };
})(typeof self !== 'undefined' ? self : this);
