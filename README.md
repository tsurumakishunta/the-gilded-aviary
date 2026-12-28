# 鳥籠の古城 ｜ The Gilded Aviary

**[ブラウザで飛んでみる](https://tsurumakishunta.github.io/the-gilded-aviary/)**　·　[オフライン用のHTMLを保存](https://github.com/tsurumakishunta/the-gilded-aviary/raw/refs/heads/main/docs/index.html)

[![白い鳥の翼の先に、青い尖塔の古城と湖を渡る石橋が見える](docs/preview.jpg)](https://tsurumakishunta.github.io/the-gilded-aviary/)

白い鳥になって、湖上の城と森を巡る小さな3D作品です。城の西には滝と風車の村、東には七連の石橋があります。森を越えて上昇すると、真鍮の格子の向こうに本や燭台が見えてきます。

## 開き方

Chrome や Edge などの WebGL 2 対応ブラウザで[作品を開きます](https://tsurumakishunta.github.io/the-gilded-aviary/)。まずは右下の「自動飛行」を押すと、城の周りを旋回し、石橋の下をくぐる景色を楽しめます。

オフラインで遊ぶ場合は `docs/index.html` を保存して開いてください。このファイルだけで動作します。

## 飛び方

| 操作 | 動き |
| --- | --- |
| W / S または ↑ / ↓ | 前進・後退 |
| A / D または ← / → | 左右に旋回 |
| Space / Shift | 上昇・下降 |
| ドラッグ | 上下左右に進む向きを変更 |
| ダブルクリック | 視点を水平に戻す |
| V | 鳥の目と後方カメラを切り替え |
| T | 自動飛行の開始・終了 |
| R | 出発地点に戻る |
| H | 操作表示を隠す・戻す |
| F | 全画面を切り替え |
| M | 風音と鳥の声を切り替え |
| ? | 操作方法を表示 |

キーを離すと少し滑空してからその場に留まります。自動飛行は湖の上から始まり、約2分40秒で一周します。途中で飛行操作をすると、その場で自由飛行に切り替わります。飛行範囲は鳥籠の内側です。

タッチ画面では左下のスティックで前後移動と旋回、右下の矢印で上昇と下降ができます。景色の部分を指でなぞると視点が動きます。

## 制作ファイル

`src/` に描画、地形、建築、鳥、飛行操作のソースがあります。Node.js と npm の環境で `npm ci` を実行し、`npm run build` で手元の `index.html` と GitHub Pages 用の `docs/index.html` を生成できます。`npm test` で飛行経路と翼の周期を検証し、インストール済みの Chrome を使ってオフラインで操作を確認します。

描画には Three.js、和文の表示にはしっぽり明朝を使用しています。ライセンス文は HTML 末尾に収録しています。
