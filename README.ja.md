# dacapo

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · 日本語 ·
[한국어](README.ko.md) · [Deutsch](README.de.md)

_Da capo_ ――「はじめから」。

**楽譜を読む。鍵盤を見つける。** 白猫のコーチ、ルビーと一緒に、大譜表の最初の一音から一曲通して弾けるところまで練習できます。MIDIキーボード、パソコンのキー、画面の鍵盤が使えます。dacapoは無料のオープンソースアプリです。練習記録は自分で同期を選ぶまで端末内に保存されます。

**[ルビーと弾いてみる →](https://playdacapo.com/?lang=ja)** インストールもアカウントも不要です。

[![グランドピアノに座るルビーと、楽譜を見ながら弾ける画面の鍵盤](docs/images/ruby-home-ja.webp)](https://playdacapo.com/?lang=ja)

## まずは3音弾いてみよう

初めて開いたホーム画面で「クイズ」を選び、楽譜の音を一つずつ弾いてみてください。パソコンなら **D、G、A** の順です。最後の音が合うと、3音が一緒に鳴ってCメジャーの和音になります。

[鍵盤のレッスン](https://playdacapo.com/?lang=ja#/learn/keyboard)で「ルビーと練習する」を選ぶと、練習問題に進めます。迷ったら「ヒントを見る」で鍵盤に印が付きます。譜読みでは、今弾いた音より高いか低いかをルビーが教えてくれます。練習時間が合計1分になったら、ホームの「Ruby」からデイジーを飾ってあげましょう。なでると喉をゴロゴロ鳴らします。

## できること

- **譜読み**：大譜表に1音ずつ出るレベル別のフラッシュカードに加え、音程、調号、和音、クリックに合わせて打つリズム、初めて見る短曲の初見演奏。解答ごとに時間を計り、遅い音を優先して出題します。
- **曲の練習**：入門からグレード5程度までのパブリックドメイン40曲（うち27曲は検証済みの指使いつき）、または自分のMusicXML。待機モードとリズムモードで弾け、走った箇所の確認、ループ、片手練習、テンポの段階上げ、暗譜モード、復習スケジュールに対応しています。
- **スケールとテクニック**：すべての調のスケールとアルペジオ（ハノンの運指つき）、および原書どおりのハノン練習曲を収録し、時間・強さ・レガートの粒のそろいを1音ずつ測ります。
- **聴音と和声**：音程・和音・旋律・リズムの聴音、コードネームから弾く練習、任意の調のコード進行、伴奏に合わせた即興演奏。
- **計画と記録**：15の入門レッスンと63語の用語集、リアルタイム譜表とフレーズ録音を備えた自由演奏デスク、自分の記録から作る今日の練習メニュー、苦手な音のヒートマップ、ローカル共有カード付きの練習記録、リンクやQRコードで渡せる課題。

[リズム練習のまとめ](docs/images/pieces-rhythm-sheet.webp)、[苦手な音のヒートマップ](docs/images/heatmap-staff.webp)、[全機能ガイド](docs/FEATURES.md)（英語）もご覧ください。

## 原則

- **落ちるバーではなく、本物の楽譜。** 印刷された楽譜を読む力を育てるため、VerovioとVexFlow、Bravuraフォントで浄書しています。
- **まず測り、理由を伝える。** 演奏後のアドバイスは計測値に基づくルールで生成し、理由を添えます（[docs/ADVICE.md](docs/ADVICE.md)）。モデルへ送信することはありません。
- **データはあなたのもの。** ブラウザ内（IndexedDB）に保存され、いつでもファイルに書き出せます。ログインを選んだときだけ自分の端末間で同期します（[docs/SYNC.md](docs/SYNC.md)）。サイトはCookieを使わずに訪問数を数え、練習記録を無断で外に送ることはありません。
- **オフライン対応**：一度開けばネットワークなしでも使えます（[docs/OFFLINE.md](docs/OFFLINE.md)）。CDNからも読み込みません。
- **6言語対応**：English、简体中文、繁體中文、日本語、한국어、Deutsch。それぞれに譜表・鍵盤の用語とフォントを備えています。

## 必要なもの

- **ブラウザ**：Web MIDIに対応したパソコンのChromeまたはEdge。ほかのブラウザでも、パソコンのキーボードや画面の鍵盤で弾けます。
- **MIDIキーボード**：おすすめですが必須ではありません。88鍵より少ないキーボードも「設定 → サウンド → お使いのキーボード」で設定できます。
- **サウンド**：楽器がMIDIで鳴るほか、MIDI出力がないときは内蔵のサンプリング・グランドピアノ（Salamander Grand Piano）で鳴ります。Bluetoothヘッドホンは遅延が変動し補正しにくいため避けてください。

## おすすめのアプリ

iPhoneやiPadで単独のメトロノームアプリを使いたいなら、App Storeの[Keeptime: Metronome](https://apps.apple.com/app/keeptime-metronome/id6832189111)をどうぞ。機械式を模した振り子があり、オフラインで使え、画面をロックしても拍を刻み続けます。

[Keeptimeについて](https://rubycat.co/products/keeptime/)

[![App StoreでKeeptimeをダウンロード](public/badges/app-store-ja.svg)](https://apps.apple.com/app/keeptime-metronome/id6832189111)

## 現在の状況

バージョン 0.3.0。リリース済みの変更は [CHANGELOG.md](CHANGELOG.md) をご覧ください。既知の制限：

- タッチの強さとダンパーペダルの極性は「設定 → サウンド」でMIDIキーボードごとに補正できます。鍵盤を押さえる長さの判定と未補正時の既定値は暫定のしきい値を使っています。
- 日本語・韓国語・繁体字中国語の文言はネイティブスピーカーによる確認を待っています。ドイツ語版のさらなる見直しも歓迎します。
- Appleアプリ（[docs/APPLE.md](docs/APPLE.md)）は同じコードからビルドされており、App Storeにはまだ公開されていません。

不具合の報告を歓迎します。

## 開発

Node.js 22.13以上とpnpm（バージョンは`package.json`の`packageManager`）が必要です。

```sh
pnpm install
pnpm dev
```

正式な説明は英語の[README](README.md)です。貢献の方法は[CONTRIBUTING.md](CONTRIBUTING.md)（英語）、翻訳については[docs/TRANSLATING.md](docs/TRANSLATING.md)をご覧ください。

## 貢献者

dacapoに貢献してくださった皆さまに感謝します（[貢献者一覧](https://github.com/ya-luotao/dacapo/graphs/contributors)）：

- **[Martin Leitner-Ankerl](https://github.com/martinus)**（`martinus`）――ドイツ語版とドイツ語音名、長い楽譜の最後まで描画する修正、MusicXML読み込みの修正、LinuxのMIDI出力処理。
- **[Benedetto Marotta](https://github.com/b-marotta)**（`b-marotta`）――縦幅の狭い横向き画面向け譜読みレイアウトの改善と各言語版READMEのスクリーンショット。
- **[Jacky](https://github.com/newbdez33)**（`newbdez33`）――手動キー音をオフにしてもレッスンの見本演奏が鳴るようにする修正。

## ライセンス

[MIT](LICENSE)。サードパーティのソフトウェア、フォント、楽譜のライセンスは[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)にあります。
