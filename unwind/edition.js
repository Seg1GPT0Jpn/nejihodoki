// ほどきや の「版」の せってい。build.sh が itch.io 用に 書きかえる。
//   mode: 'test' … 開発用（ストアは テスト購入。お金は かからない）
//         'demo' … itch.io のブラウザ体験版（B1 まで。購入ボタンで itchUrl を ひらく）
//         'full' … itch.io の 有料ダウンロード版（すべて アンロック）
//   itchUrl: itch.io の ゲームページ（例 https://yourname.itch.io/hodokiya）
//   price: 体験版の 画面に 出す 値段の 表示
window.UNWIND_EDITION = { mode: 'test', itchUrl: '', price: '¥480' };
