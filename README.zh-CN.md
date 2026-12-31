# dacapo

[English](README.md) · 简体中文 · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) ·
[한국어](README.ko.md) · [Deutsch](README.de.md)

_Da capo_——“从头开始”。

**看懂谱，找对键。** 跟着白猫教练 Ruby，从大谱表上的第一个音练到整首曲子。可以接上 MIDI 键盘，也可以用电脑键盘或直接点屏幕上的琴键。dacapo 免费开源，练习记录默认保存在你的设备上。

**[和 Ruby 一起弹 →](https://playdacapo.com/?lang=zh-CN)** 无需安装，无需注册。

[![Ruby 坐在三角钢琴上，下方是五线谱和可以弹奏的琴键](docs/images/ruby-home-zh-CN.webp)](https://playdacapo.com/?lang=zh-CN)

## 先弹三个音

第一次打开首页，点「考考我」，照着谱一个一个弹。用电脑键盘的话，依次按 **D、G、A**。最后一个音弹对后，听听这三个音一起响起来的声音，这就是 C 大三和弦。

打开[认识键盘](https://playdacapo.com/?lang=zh-CN#/learn/keyboard)，点「跟 Ruby 一起练」。找不到琴键时，点「给我提示」，Ruby 会标出位置，等你自己弹。练识谱时，她会提醒你往高音还是低音找，练完还会挑出值得再练的错音。累计练满一分钟，回首页点「Ruby」，就能给她戴上小雏菊。摸摸她，还能听见呼噜声。

## 能做什么

- **识谱**：大谱表上一次一个音，分级练习；还有音程、调号、和弦、跟着拍子打节奏，以及从没见过的短曲视奏。每次作答都计时，下一题优先出你慢的。
- **曲目**：四十首公版曲目，从入门到约五级，也可以导入自己的 MusicXML。乐谱会等你弹对，也可以跟着拍子走，弹完告诉你哪里赶了拍；循环、分手、速度阶梯、背谱模式和复习计划。
- **音阶与技巧**：各调音阶和琶音，标有哈农指法，还有照原书排印的哈农练习，逐音测量时间、力度和连奏的均匀度。
- **练耳与和声**：靠耳朵辨认音程、和弦、旋律和节奏；照和弦记号弹和弦；任意调的和弦进行；跟着伴奏即兴。
- **计划与记录**：十五节入门课与 63 条交互式乐理词典、带实时五线谱与短句录音的自由弹奏台、按你自己的记录排出的当天计划、薄弱音热力图、带本地分享卡的练习记录，以及老师可以用链接或二维码布置的作业。

看看[节奏练习小结](docs/images/pieces-rhythm-sheet.webp)、[薄弱音热力图](docs/images/heatmap-staff.webp)和[完整功能介绍](docs/FEATURES.zh-CN.md)。

## 原则

- **真正的乐谱，不是下落的音块。** 要练的是读印刷的乐谱：用 Verovio 和 VexFlow 以 Bravura 字体刻谱。
- **先测量，再解释。** 每遍弹完的建议由规则根据测量结果给出，并说明理由（[docs/ADVICE.md](docs/ADVICE.md)），不发送给任何模型。
- **数据属于你。** 保存在浏览器里（IndexedDB），随时可以导出成文件；只有登录后才在你自己的设备之间同步（[docs/SYNC.md](docs/SYNC.md)）。网站统计访问量不用 cookie，你的练习记录不会被擅自送出设备。
- **离线可用**：打开过一次后没有网络也能用（[docs/OFFLINE.md](docs/OFFLINE.md)），也不从任何 CDN 加载内容。
- **六种语言**：English、简体中文、繁體中文、日本語、한국어、Deutsch，各有自己的谱表和键盘术语与字体。

## 使用要求

- 电脑上的 Chrome 或 Edge（支持 Web MIDI）。其他浏览器可以用电脑键盘或屏幕上的琴键弹。
- MIDI 键盘推荐但不是必需的。不足 88 键的键盘也能用：在“设置 → 声音 → 你的键盘”里设置。
- 乐器通过 MIDI 发声；乐器没有 MIDI 输出时，由内置的采样三角钢琴（Salamander Grand Piano）发声。避免用蓝牙耳机：延迟变化太大，无法校准。

## 推荐工具

如果想在 iPhone 或 iPad 上用独立节拍器，推荐 App Store 上的 [Keeptime: Metronome](https://apps.apple.com/app/keeptime-metronome/id6832189111)：机械式摆锤外观，可离线使用，锁屏后也能继续打拍子。

[了解 Keeptime](https://rubycat.co/products/keeptime/)

[![在 App Store 下载 Keeptime](public/badges/app-store-zh-CN.svg)](https://apps.apple.com/app/keeptime-metronome/id6832189111)

## 状态

版本 0.3.0。已发布的更新见 [CHANGELOG.md](CHANGELOG.md)。已知的限制：

- 力度与延音踏板极性可在“设置 → 声音”按 MIDI 键盘逐台校准；按键时长阈值及未校准时的默认值仍为暂定阈值。
- 日语、韩语和繁体中文文本还在等母语者审阅，也欢迎继续审校德语版。
- Apple app（[docs/APPLE.md](docs/APPLE.md)）用同一套代码构建，还没有上架 App Store。

欢迎报告问题。

## 开发

需要 Node.js 22.13 以上和 pnpm（版本见 `package.json` 的 `packageManager`）：

```sh
pnpm install
pnpm dev
```

完整说明以英文 [README](README.md) 为准；参与贡献请看 [CONTRIBUTING.md](CONTRIBUTING.md)（英文），翻译相关请看 [docs/TRANSLATING.md](docs/TRANSLATING.md)。

## 贡献者

感谢每一位为 dacapo 做出贡献的人（[完整名单](https://github.com/ya-luotao/dacapo/graphs/contributors)），包括：

- **[Martin Leitner-Ankerl](https://github.com/martinus)**（`martinus`）——德语版与德语音名、长乐谱完整渲染、MusicXML 导入修复以及 Linux MIDI 输出处理。
- **[Benedetto Marotta](https://github.com/b-marotta)**（`b-marotta`）——短横屏移动端的识谱页面布局优化与多语言 README 截图。
- **[Jacky](https://github.com/newbdez33)**（`newbdez33`）——修复关闭手动按键声后课程示范无声的问题。

## 许可证

[MIT](LICENSE)。第三方软件、字体和乐谱的许可见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
