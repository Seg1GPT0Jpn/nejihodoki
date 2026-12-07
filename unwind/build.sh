#!/usr/bin/env bash
# itch.io 用の 2つの zip を つくる。
#   使い方:  ./build.sh https://yourname.itch.io/hodokiya '¥480'
#   できるもの:
#     dist/hodokiya-demo-web.zip … 「This file will be played in the browser」にする 体験版（B1 まで）
#     dist/hodokiya-full.zip     … 有料ダウンロード用の 完全版（index.html を ひらけば 遊べる）
set -euo pipefail
cd "$(dirname "$0")"
URL="${1:-}"; PRICE="${2:-¥480}"
[ -n "$URL" ] || echo "注意: itch.io の URL が 未指定です（購入ボタンが URL 未設定の 表示に なります）" >&2
rm -rf dist && mkdir -p dist/demo dist/full

edition() { # $1=mode $2=dir
  node -e 'const [m,u,p,f]=process.argv.slice(1);require("fs").writeFileSync(f,"window.UNWIND_EDITION = "+JSON.stringify({mode:m,itchUrl:u,price:p})+";\n")' "$1" "$URL" "$PRICE" "$2/edition.js"
}

# 完全版
cp index.html game.js music.js data.js bgm.html dist/full/
edition full dist/full
cat > dist/full/はじめに.txt <<'TXT'
ほどきや ─ UNWIND ─ 完全版

遊びかた：このフォルダの index.html を ブラウザ（Chrome / Edge / Firefox / Safari）で ひらいてください。
インストールも ネットも いりません。セーブは ブラウザに 保存されます。
bgm.html は サウンドトラックの デモです。

ご購入 ありがとうございました！
TXT

# 体験版：B2・B3・後半の敵・NPC・エンディングの データを ぬく
cp index.html game.js music.js dist/demo/
node -e 'const fs=require("fs");const s=fs.readFileSync("data.js","utf8");const o=s.replace(/^[ \t]*\/\*@FULL-ONLY\*\/[\s\S]*?\/\*@FULL-END\*\/[ \t]*\n/gm,"");if(/@FULL/.test(o))throw new Error("markers left");fs.writeFileSync(process.argv[1],o)' dist/demo/data.js
edition demo dist/demo

(cd dist/full && zip -qr ../hodokiya-full.zip .)
(cd dist/demo && zip -qr ../hodokiya-demo-web.zip .)
ls -l dist/*.zip
