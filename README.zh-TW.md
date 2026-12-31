# dacapo

[English](README.md) · [简体中文](README.zh-CN.md) · 繁體中文 · [日本語](README.ja.md) ·
[한국어](README.ko.md) · [Deutsch](README.de.md)

_Da capo_——「從頭開始」。

**看譜，找鍵。** 跟著白貓教練 Ruby，從大譜表上的第一個音練到整首曲子。可以接上 MIDI 鍵盤，也可以用電腦鍵盤或直接點螢幕上的琴鍵。dacapo 免費且開放原始碼，練習紀錄預設儲存在你的裝置上。

**[和 Ruby 一起彈 →](https://playdacapo.com/?lang=zh-TW)** 不用安裝，也不用註冊。

[![Ruby 坐在平台鋼琴上，下方是五線譜和可以彈奏的琴鍵](docs/images/ruby-home-zh-TW.webp)](https://playdacapo.com/?lang=zh-TW)

## 先彈三個音

第一次打開首頁，點「考考我」，照著譜一個音一個音彈。用電腦鍵盤的話，依序按 **D、G、A**。最後一個音彈對後，你會聽見這三個音一起響起，合成 C 大三和弦。

打開[認識鍵盤](https://playdacapo.com/?lang=zh-TW#/learn/keyboard)，點「和 Ruby 一起練」。找不到琴鍵時，點「給我提示」，Ruby 會標出位置，等你自己彈。練識譜時，她會提醒你往高音還是低音找，練完還會挑出值得再練的錯音。累計練滿一分鐘，回首頁點「Ruby」，就能幫她戴上小雛菊。摸摸她，還能聽見呼嚕聲。

## 能做什麼

- **識譜**：大譜表上一次一個音，分級練習；還有音程、調號、和弦、跟著拍子打節奏，以及從沒見過的短曲視奏。每次作答都計時，下一題優先出你慢的。
- **樂曲**：四十首公版樂曲（其中二十七首附經核對的指法），從入門到約五級，也可以匯入自己的 MusicXML。樂譜會等你彈對，也可以跟著拍子走，彈完告訴你哪裡搶了拍；循環、分手、速度階梯、背譜模式和複習計畫。
- **音階與技巧**：各調音階和琶音，標有哈農指法，還有照原書排印的哈農練習，逐音測量時間、力度和圓滑奏的均勻度。
- **練耳與和聲**：靠耳朵辨認音程、和弦、旋律和節奏；照和弦記號彈和弦；任意調的和弦進行；跟著伴奏即興。
- **計畫與紀錄**：十五堂入門課與 63 條互動式樂理詞典、附即時五線譜與短句錄音的自由彈奏台、依你自己的紀錄排出的當天計畫、弱點熱度圖、附本地分享卡的練習紀錄，以及老師可以用連結或 QR Code 出的作業。

看看[節奏練習小結](docs/images/pieces-rhythm-sheet.webp)、[弱點熱度圖](docs/images/heatmap-staff.webp)和[完整功能介紹](docs/FEATURES.md)（英文；[簡體中文版](docs/FEATURES.zh-CN.md)）。

## 原則

- **真正的樂譜，不是下落的音塊。** 要練的是讀印刷的樂譜：用 Verovio 和 VexFlow 以 Bravura 字型刻譜。
- **先測量，再解釋。** 每遍彈完的建議由規則根據測量結果給出，並說明理由（[docs/ADVICE.md](docs/ADVICE.md)），不傳送給任何模型。
- **資料屬於你。** 儲存在瀏覽器裡（IndexedDB），隨時可以匯出成檔案；只有登入後才在你的各個裝置之間同步（[docs/SYNC.md](docs/SYNC.md)）。網站統計造訪量不用 cookie，你的練習紀錄不會被擅自送出裝置。
- **離線可用**：開啟過一次後沒有網路也能用（[docs/OFFLINE.md](docs/OFFLINE.md)），也不從任何 CDN 載入內容。
- **六種語言**：English、简体中文、繁體中文、日本語、한국어、Deutsch，各有自己的譜表和鍵盤術語與字型。

## 使用需求

- 電腦上的 Chrome 或 Edge（支援 Web MIDI）。其他瀏覽器可以用電腦鍵盤或螢幕上的琴鍵彈。
- MIDI 鍵盤建議但不是必需的。不足 88 鍵的鍵盤也能用：在「設定 → 聲音 → 你的鍵盤」裡設定。
- 樂器透過 MIDI 發聲；樂器沒有 MIDI 輸出時，由內建的取樣平台鋼琴（Salamander Grand Piano）發聲。避免用藍牙耳機：延遲變化太大，無法校正。

## 推薦工具

如果想在 iPhone 或 iPad 上用獨立節拍器，推薦 App Store 上的 [Keeptime: Metronome](https://apps.apple.com/app/keeptime-metronome/id6832189111)：機械式擺錘外觀，可離線使用，鎖定螢幕後也能繼續打拍子。

[瞭解 Keeptime](https://rubycat.co/products/keeptime/)

[![在 App Store 下載 Keeptime](public/badges/app-store-zh-TW.svg)](https://apps.apple.com/app/keeptime-metronome/id6832189111)

## 狀態

版本 0.3.0。已發布的更新見 [CHANGELOG.md](CHANGELOG.md)。已知限制：

- 力度與延音踏板極性可在「設定 → 聲音」依 MIDI 鍵盤逐台校正；按鍵時長閾值及未校正時的預設值仍為暫定閾值。
- 日語、韓語和繁體中文文本還在等母語者審閱，也歡迎繼續審校德語版。
- Apple app（[docs/APPLE.md](docs/APPLE.md)）用同一套程式碼建置，還沒有上架 App Store。

歡迎回報問題。

## 開發

需要 Node.js 22.13 以上和 pnpm（版本見 `package.json` 的 `packageManager`）：

```sh
pnpm install
pnpm dev
```

完整說明以英文 [README](README.md) 為準；參與貢獻請看 [CONTRIBUTING.md](CONTRIBUTING.md)（英文），翻譯相關請看 [docs/TRANSLATING.md](docs/TRANSLATING.md)。

## 貢獻者

感謝每一位為 dacapo 做出貢獻的人（[完整名單](https://github.com/ya-luotao/dacapo/graphs/contributors)），包括：

- **[Martin Leitner-Ankerl](https://github.com/martinus)**（`martinus`）——德語版與德語音名、長樂譜完整排版、MusicXML 匯入修復以及 Linux MIDI 輸出處理。
- **[Benedetto Marotta](https://github.com/b-marotta)**（`b-marotta`）——矮橫向螢幕行動裝置的識譜版面最佳化與多語系 README 截圖。
- **[Jacky](https://github.com/newbdez33)**（`newbdez33`）——修復關閉手動按鍵聲後課程示範無聲的問題。

## 授權

[MIT](LICENSE)。第三方軟體、字型和樂譜的授權見 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
