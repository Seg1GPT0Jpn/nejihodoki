// 端末の 中で 動く AI（ネットに つながらなくても 使える）。はい／いいえの 質問に 答える だけ。使う 人が「ダウンロード」を 押した ときだけ とってくる。
//   しくみ：wllama 4.1.0（MIT）＋ LFM2.5-1.2B-JP Q4_K_M（Liquid AI・LFM Open License v1.0）。本体は 公式の 配布元から 端末へ 直接。このサイトには 置いていない
//   KoboDevAI.on()                      … 使うと えらんで、ダウンロードも すんでいる
//   KoboDevAI.warm()                    … 読みこみを はじめる（あそびはじめる ときに よぶ）→ true / false
//   KoboDevAI.ask({ lang, q, items:[{ n, f }] }) → ['y'|'n'|'u', …] | null（使えない・おそい とき）
//   KoboDevAI.mount(host, lang)         … ダウンロード・消す の 欄
(function (root) {
  'use strict';
  var KEY = 'kobo.devai', TRY = 'kobo.devai.try', MB = 731, SIZE = 730895296, SET = { n_ctx: 512, n_batch: 256, n_parallel: 1, warmup: false };
  var LIB = 'https://cdn.jsdelivr.net/npm/@wllama/wllama@4.1.0/esm/', MODEL = 'https://huggingface.co/LiquidAI/LFM2.5-1.2B-JP-GGUF/resolve/170ae1cecf0e74b0b25bd704047160fba9f613c6/LFM2.5-1.2B-JP-Q4_K_M.gguf';
  // 境目：はいの 強さ − いいえの 強さ（log）。CUT より 上が「はい」。UNSURE より 近い ときは「わからない」（100問で 測った 値：81問に 答えて 93%が 正しい。この AI は「いいえ」に よりやすい）
  var CUT = -2.15, UNSURE = 1;
  var get = function (k) { try { return root.localStorage.getItem(k); } catch (e) { return null; } }, put = function (k, v) { try { if (v == null) root.localStorage.removeItem(k); else root.localStorage.setItem(k, v); } catch (e) {} };
  var GONE = new Error('gone'), eng = null, job = null, chain = Promise.resolve(), make = null, state = '', pct = 0, watch = null;
  // 読みこみの とちゅうで ページごと 落ちた（メモリ不足）：しるしが のこっている。つぎからは 自動で 使わない
  var crashed = get(TRY) === '1'; if (crashed) { put(TRY, null); put(KEY, 'x'); }
  if (root.addEventListener) root.addEventListener('pagehide', function () { put(TRY, null); });
  function on() { return get(KEY) === '1'; }
  function able() { return !!(root.WebAssembly && root.navigator && root.navigator.storage && root.navigator.storage.getDirectory); }
  function build() {
    if (make) return Promise.resolve(make());
    return import(LIB + 'index.min.js').then(function (m) { var w = new m.Wllama({ default: LIB + 'wasm/wllama.wasm' }, { suppressNativeLog: true, allowOffline: true }); return w; });
  }
  function tell(s, p) { state = s; pct = p || 0; if (watch) watch(); }
  function load(first) {
    if (eng) return Promise.resolve(true); if (job) return job; var w = null; tell(first ? 'down' : 'load', 0);
    job = build().then(function (x) {
      w = x;
      // 2回めからは 端末に ある ものだけを 使う（配布元に つながらない）。ブラウザに 消されていたら、かってに 731MB を とりなおさず、ボタンに もどす
      if (!first) return w.cacheManager.getNameFromURL(MODEL).then(function (n) { return w.cacheManager.open(n); }).then(function (b) { if (!b || b.size !== SIZE) throw GONE; put(TRY, '1'); return w.loadModel([b], SET); });
      return w.loadModelFromUrl(MODEL, Object.assign({ useCache: true }, SET, { progressCallback: function (e) { var p = e.total ? e.loaded / e.total : 0; if (p >= 1) put(TRY, '1'); tell(p < 1 ? 'down' : 'load', p); } }));
    }).then(function () { return raw(w, 'りんご', 'くだもの', 'ja', ''); }).then(function (d) { if (d == null) throw new Error('no answer'); put(TRY, null); eng = w; put(KEY, '1'); tell('ready'); return true; })
      .catch(function (e) { put(TRY, null); if (w && w.exit) Promise.resolve().then(function () { return w.exit(); }).catch(function () {}); if (e === GONE) { put(KEY, null); tell(''); } else tell('bad'); root.__devaiErr = String(e && e.message || e); return false; }).then(function (ok) { job = null; return ok; });
    return job;
  }
  function warm() { return on() && able() ? load(false) : Promise.resolve(false); }
  function prompt(n, q, lang, f) {
    q = String(q).replace(/<\|[^>]*\|>/g, '').replace(/[？?。\s]+$/, '').slice(0, 60);
    var b = lang === 'en' ? 'Answer the question about "' + n + '" with only はい (yes) or いいえ (no).\n' + (f ? 'Known facts: ' + f + '\n' : '') + 'Question: "' + n + '": ' + q + '?'
      : '「' + n + '」について、次の質問に「はい」か「いいえ」だけで答えてください。\n' + (f ? '分かっていること：' + f + '\n' : '') + '質問：「' + n + '」は、' + q + '？';
    return '<|im_start|>user\n' + b + '<|im_end|>\n<|im_start|>assistant\n';
  }
  function raw(w, n, q, lang, f) {
    return w.createCompletion({ prompt: prompt(n, q, lang, f), max_tokens: 1, temperature: 0, logprobs: 20 }).then(function (r) {
      var lp = r.choices[0].logprobs, t = lp && lp.content && lp.content[0] && lp.content[0].top_logprobs || [], y = -20, no = -20;
      t.forEach(function (e) { var s = e.token.trim(), v = e.logprob; if (s === 'はい' || s === 'は') y = Math.max(y, v); else if (s === 'いいえ' || s === 'い' || s === 'いい') no = Math.max(no, v); });
      return y === -20 && no === -20 ? null : y - no;
    });
  }
  function code(d) { return d == null || Math.abs(d - CUT) < UNSURE ? 'u' : d > CUT ? 'y' : 'n'; }
  function ask(b) {
    if (!on() || b.lang === 'en') return Promise.resolve(null);
    var t = 0, late = new Promise(function (res) { t = setTimeout(function () { res(null); }, b.ms || 10000 + 10000 * b.items.length); });
    var work = chain.then(function () { return warm(); }).then(function (ok) { if (!ok) return null; var out = [], i = 0; return (function next() { if (i >= b.items.length) return out; var it = b.items[i++]; return raw(eng, it.n, b.q, b.lang, it.f).then(function (d) { out.push(code(d)); return next(); }); })(); }).catch(function () { return null; });
    chain = work.then(function () {}); return Promise.race([work, late]).then(function (r) { clearTimeout(t); return r; });
  }
  function drop() { var w = eng; eng = null; put(KEY, null); tell(''); return Promise.resolve(w || build()).then(function (x) { return Promise.resolve(w ? x.exit() : 0).catch(function () {}).then(function () { return x.cacheManager.clear(); }); }).catch(function () {}); }
  function mount(host, lang) {
    if (!host || !able() || lang === 'en') return; // 日本語むけの AI。英語は まちがいが 多く、出さない
    var L = function (ja, en) { return lang === 'en' ? en : ja; };
    host.innerHTML = '<div style="border-top:1px solid var(--kb-line);margin-top:8px;padding-top:8px;text-align:left"><b></b><p class="note" id="devNote" role="status" style="text-align:left;font-size:12px"></p><button type="button" class="kb-btn ghost" id="devBtn" style="width:100%"></button></div>';
    host.querySelector('b').textContent = L('スマホ・PCの中で動くAI（ためし中）', 'AI that runs on this device (trial)'); var note = host.querySelector('#devNote'), btn = host.querySelector('#devBtn');
    var draw = watch = function () {
      if (!host.isConnected) { if (watch === draw) watch = null; return; } var P = Math.floor(pct * 100) + '%'; btn.disabled = state === 'down' || state === 'load';
      if (state === 'down') note.textContent = L('ダウンロード中… ' + P + '（この画面を開いたままにしてね。遊びはじめても大丈夫）', 'Downloading... ' + P + ' (keep this page open; you can start playing)');
      else if (state === 'load') note.textContent = L('AIを準備しています…', 'Getting the AI ready...');
      else if (state === 'bad') note.textContent = L('この端末では動きませんでした。いままでどおりの遊び方はできます。', 'It did not work on this device. You can still play as before.');
      else if (on()) note.textContent = L('使えます。打った文はこの端末の外へ出ません。まちがえることもあります。', 'Ready. What you type stays on this device. It can be wrong.');
      else note.textContent = (get(KEY) === 'x' ? L('前に読みこんだとき、ページが止まったのでオフにしました。', 'It was turned off because the page stopped while loading it. ') : '') + L('ネットなしで、どんな「はい・いいえ」の質問にも答えます。はじめに約' + MB + 'MBをダウンロードします（Wi-Fiがおすすめ。古いスマホでは動かないことがあります）。配布元（Hugging Face・jsDelivr）につなぎますが、打った文は送りません。', 'Answers any yes/no question without a connection. It first downloads about ' + MB + ' MB (use Wi-Fi; older phones may not manage it) from Hugging Face and jsDelivr. What you type is not sent.');
      btn.textContent = on() ? L('AIを端末から消す', 'Remove the AI from this device') : L('ダウンロードして使う（約' + MB + 'MB）', 'Download and use (about ' + MB + ' MB)');
    }; draw();
    btn.addEventListener('click', function () { if (on()) { drop(); return; } if (state === 'bad') state = ''; if (root.navigator.storage.persist) root.navigator.storage.persist().catch(function () {}); load(true); });
  }
  root.KoboDevAI = { on: on, warm: warm, ask: ask, mount: mount, drop: drop, prompt: prompt, code: code, KEY: KEY, raw: function (n, q, l, f) { return raw(eng, n, q, l, f); }, load: load, _engine: function (f) { make = f; } };
})(typeof self !== 'undefined' ? self : this);
