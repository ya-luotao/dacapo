# Translating dacapo

dacapo is available in English (`en`), Simplified Chinese (`zh-CN`), Traditional Chinese as used
in Taiwan (`zh-TW`), Japanese (`ja`), Korean (`ko`) and German (`de`). This page is for anyone who proofreads a
translation, fixes a string or adds a language.

The goal is the UI a native-speaking piano learner would expect: natural, idiomatic and
consistent, never a word-for-word rendering of the English. If a sentence reads like a
translation, rewrite it.

## Where the strings are

- `src/i18n/en.ts` is the source of truth. Its keys define `MessageKey` and the `Dictionary` type.
- `src/i18n/zh-CN.ts`, `zh-TW.ts`, `ja.ts`, `ko.ts` and `de.ts` are typed as `Dictionary`: a missing or an
  extra key is a compile error. Keep the keys in the same order as `en.ts`; a test checks it.
- No dictionary is part of the main bundle. Each is loaded on demand, one chunk each (see
  `LOADERS` in `src/i18n/locale.ts`), English like the others: a reader of another language
  downloads their own and no second one. The first page waits for the dictionary in effect, so
  no language is ever shown in another first. English is still what a language falls back to
  when its dictionary cannot be loaded, which is why the offline worker stores it with the app
  ([OFFLINE.md](OFFLINE.md), "What is stored").
- The built page asks for the reader's dictionary beside the app's script, not after it: a few
  lines in its head (`src/i18n/dictionaryPreload.ts`, written in by `vite.config.ts`) decide the
  language as the app will (the choice kept, else `?lang=`, else the browser's language) and
  name that dictionary as a `modulepreload`.
- Elsewhere `en.ts` is imported for its types only (`import type`), which loads nothing; a test
  (`src/ui/assignments/startup.test.ts`) fails when a module of the app imports the dictionary
  itself. The pages a search engine reads ([SITE.md](SITE.md)) are drawn at build time with every
  dictionary at hand, and are not part of this.
- Components read strings with `useT()`; nothing user-facing is hard-coded.
- The lessons and the glossary are the two long-form texts outside the main dictionaries: each is
  written whole in all six languages (`en`, `zh-CN`, `zh-TW`, `ja`, `ko`, `de`) under
  `src/ui/learn/lessons/`, `src/ui/learn/terms/`, `src/learn/lessons.ts` and `src/learn/terms.ts`
  (see [LEARN.md](LEARN.md), "Languages", and [GLOSSARY.md](GLOSSARY.md)). The zh-TW, ja and ko
  lessons and glossaries await native review — especially the grand piano action part names in
  _Inside the piano_.

`pnpm test` checks every dictionary: same keys in the same order, the same placeholders for every
key, no empty strings, every built-in piece named in every language, 「」 quotes in ja and zh-TW,
no Simplified-only characters in zh-TW, and „ “ quotes and German key names in de. It checks the lessons and glossary too: every lesson
and term has its text, title and summary in all six languages, the figures' words have the same
keys and placeholders in each, section ids and internal links match across languages, zh-TW and ja
texts use 「」 quotes, and zh-TW has no Simplified-only characters.

## Rules for every language

- **Placeholders stay exactly as they are.** `{names}` stays `{names}`: never rename, drop or
  translate one. Move it wherever the sentence needs it.
- **Some strings are pieces of others.** A bar span goes into `pieces.rhythm.faster`, `{stats}` into `read.summary.progress`, `{level}` is a level name, `{time}` is already a formatted
  duration with its unit. Search `src/ui` for the key to see how it is used, then read the whole
  sentence.
- **Note names are letters by default, and do re mi for the reader who asks** (Settings → Note
  names, see [PERSONAL.md](PERSONAL.md)): C4, F♯3, B♭ in scientific pitch notation, C4 = middle C
  (see [MVP.md](MVP.md)), or Do4, Fa♯3, Si♭ with fixed do. So a string never spells a note or a
  key of the keyboard itself. The name comes in a placeholder the app fills (`{name}`, `{notes}`,
  `{low}`), or, where the note is part of the sentence, as a **note placeholder**: `{C4}`, `{C}`,
  `{Fs3}`, `{Bb}` (the letter, `s` for a sharp or `b` for a flat, the octave if there is one).
  `Treble: {C4} to {C5}` reads "Treble: C4 to C5" or "Treble: Do4 to Do5"; `middle {C}` reads
  "middle C" or "middle Do". The letter between the braces is the note, in every language: never
  translate it. The app writes the syllables itself: Do Re Mi Fa Sol La Si in English and both
  Chinese, ド レ ミ ファ ソ ラ シ in Japanese, 도 레 미 파 솔 라 시 in Korean, the sign and the
  octave after them. The letters are a language's own too: German reads `{B}` as H, `{Bb}` as B and
  `{Fs3}` as Fis3 (see German, below). No ハニホ, no 다라마, no movable do, no numbered notation.
- **What is a name of its own keeps its letters**, written in the string as before: keys and
  scales (C major, A harmonic minor), chords and their symbols (Am, G7, F/A), roman numerals, a
  built-in piece's title and description, and the computer keys (A, W, S: the keys of a
  typewriter). Keys in the titles of built-in pieces follow each language's convention for titles
  (see below).
- **A note's name may end in a consonant** (솔) where a letter never did: a particle after a
  placeholder that carries a note is written both ways, as the dictionary already does
  (`{bass}을(를)`, `{notes}(이)에요`).
- **"Letter names" is "note names" once they are do re mi**: Read's hint has its words twice,
  `read.hint`, `read.hint.label` and `theory.hint.label` for letters and the three
  `settings.noteNames.hint*` for do re mi. A language whose word covers both (音名, 음이름)
  writes it in both.
- **Keep product and format names**: dacapo (always lower case), MIDI, MusicXML, MuseScore, USB,
  Chrome, Edge, Web Audio, JSON, BWV, D.C., D.S., Fine, Coda.
- **Controls stay short.** Segmented options, buttons, table headers and the navigation must fit
  on a 375 px phone and keep the practice screens on one 1280 × 800 screen.
- **Plurals**: keys ending in `.one` and `.other` exist because English needs them. Languages
  without plurals still fill both (`1日` / `{n}日`).
- **Lists and sentences**: `app.listSeparator` joins short lists (`, ` or `、`). Whether two
  sentences are joined with a space is set per language in `SENTENCE_GAP` in `locale.ts`.
  `settings.import.prefs.goal` goes on from the list `settings.import.prefs` ends with, so it
  begins with the separator that list uses in your language (`, daily goal {n} min`).
- **A week's lines** (`progress.week.*`, PERSONAL.md): the lines that count something
  (`….lessons.one`, `….levels.other`, …) name a row on Progress and are also the last item of
  the home page's line (`progress.week.home`: "Last week: 5 days, 1 h 40 min, 2 levels
  mastered"), so they are short, begin as your language begins a list item, and end without a
  full stop. `progress.week.item` joins a name and what is said of it ("Ode to Joy: clean at
  70%"); `….item.hands` adds the hand.
- **Bar labels are whole templates.** A bar is never "a number inside another string's bar word":
  `pieces.bar.label` is the bar with its word (`bar {bar}`, `{bar}小節目`, `第 {bar} 小節`), and
  `pieces.bar.label.ending`, `.nth` and `.nthEnding` add the volta (`{ending}`, e.g. `1` or `1, 2`)
  and the position in the piece (`{n}`, when a printed number repeats) in your language's order —
  `1番カッコの12小節目`, `第 12 小節（1 房）`. Strings that take `{bar}` from one of them
  (`pieces.done.bar`, `pieces.done.loopBar`, `pieces.status.barRepeat`) must not add a bar word.
  `pieces.bar.number.*` are the same without the word, for pickers and table cells under a "Bar"
  header. `pieces.bar.span` is a plain range (`bars 8–12`); `pieces.bar.span.labels` joins two
  full labels when an end has a volta. English labels are lower case (`bar 12`); the app capitalises
  the first letter where a label starts a line. `src/ui/pieces/format.test.ts` shows the composed
  results in every language.
- **Interval and chord names** (`ear.interval.*`, `ear.chord.*`) are the theory terms your
  language's teaching uses: 大三度, 長3度, 장3도, major 3rd. English writes them in lower case in
  running text; the app capitalises the first letter on a button or a title. In zh, ja and ko the
  `.short` chord names (the answer buttons) may equal the full ones. The tritone (`TT`) is one item
  whether written as an augmented 4th or a diminished 5th, so name it as a tritone.
- **Echo** (`ear.echo.*`, `ear.level.EC*`) is the family of melodies played back. Its tab names
  what is practised, as `Intervals` and `Chords` do: 旋律 (zh, ja), 선율 (ko), not a word for
  singing back (模唱). A melodic interval with its direction (`ear.echo.up`, `ear.echo.down`) is
  said as your teaching says it: 上行纯四度, 上行完全4度, 상행 완전4도, perfect 4th up.
- **Tunes** (`ear.tune.*`, `ear.family.tune`) are the songs of the library's lead sheets, played
  back by ear. The tab names what is practised, a plain word for a song: 歌曲 (zh), 歌 (ja), 노래
  (ko). A tune is not a level and is never "mastered": it is learnt (学会, 習得, 익히다), and it
  is named by its title in the library (`library.<id>.title`), which is translated there. A
  phrase is the word your teaching uses for a line of a melody (乐句, フレーズ, 악구), counted
  as your language counts lines (第 3 句, フレーズ3, 악구 3). "In its key" is the key the lead
  sheet is written in (原调, 原調で, 원래 조로); "In another key" is said as a learner would say
  it, not as a term for transposition (换个调, 別の調で, 다른 조로).
- **Theory cards on Read** (`read.what.*`, `theory.*`): an interval is named from two parts,
  `theory.quality.*` (diminished … augmented) and `theory.number.*` (2nd … octave), joined by
  `theory.interval`. Write the parts so the whole reads as your teaching says it — 增二度, 纯八度,
  増2度, 完全8度, 증2도, 완전8도, augmented 2nd, perfect octave — and so each part stands alone on a
  button (减 / 二度, 減 / 2度, 감 / 2도). A chord is `theory.chordName`: the root as written, then
  the chord (`ear.chord.*`): F♯ 小三和弦, F♯の短三和音, F♯ 단3화음. `theory.inversion.*` are the
  positions shortened for a button; the full ones are `ear.inversion.*`.
- **Chord symbols on Harmony** (`harmony.*`) stay exactly as written in every language: `Dm7`,
  `C/E`, `B♭`, `F♯m7♭5` are never translated, re-spelled or given other letters (not ハ for C,
  not 다 for C). Only the words around them are. A chord in words is `theory.chordName` with the
  Ear page's chord (`ear.chord.*`) or Harmony's own (`harmony.chord.*`, the sus, 6th, added 9th
  and diminished 7th chords), and `harmony.chord.over` adds a slash chord's bass. Roman
  numerals (`I–IV–V–I`, `ii7–V7–Imaj7`, `i–iv–V–i`) stay as written too, upper case major and
  lower case minor, in every language; the progressions' names (`harmony.progression.*`) and the
  left hand's patterns (`harmony.pattern.*`) are translated, as your teaching names them. The
  cadences on the Ear page (`ear.cadence.*`) take your teaching's names; the two chords under
  each name (`V–I`, `IV–I`, `…–V`, `V–vi`) are not strings and stay as they are.
- **Numbers, dates and lists of devices** are formatted by `Intl` in the active locale; do not
  write them into strings.

## Adding a language

1. Copy `src/i18n/en.ts` to `src/i18n/<locale>.ts`, export it as `export const xx: Dictionary`, and
   translate every value.
2. In `src/i18n/locale.ts`: add the locale to `LOCALES`, its endonym (the name in its own
   language) to `LOCALE_NAMES`, its entry in `SENTENCE_GAP`, its loader in `LOADERS`, and the tags
   that should pick it in `detectLocale`. Give the same tags to the built page's script in
   `src/i18n/dictionaryPreload.ts`, which decides the language as `detectLocale` does to ask for
   its dictionary early; `dictionaryPreload.test.ts` fails while the two disagree.
3. In `src/i18n/i18n.test.ts`: add the dictionary to `DICTIONARIES`, the loader to `failing()`,
   the endonym to the names test, and the detection cases.
4. In `src/ui/styles/tokens.css`: if the language needs its own system fallback fonts, add a
   `:root:lang(xx)` block setting `--font-sans` (Latin variable fonts Fraunces, DM Sans and
   `dacapo Accidentals` are bundled locally in `src/ui/fonts/`; nothing is downloaded from a CDN,
   and CJK scripts rely on system fonts). Scripts without Latin case and letter-spacing
   conventions (Chinese, Japanese, Korean) also join the `:is(:lang(zh), :lang(ja), :lang(ko))`
   typography rules in `src/ui/styles/base.css`.
5. Check the Read session, Pieces practice, Progress and Settings at 1280 × 800 and at 375 px in
   both themes.
6. The site's pages ([SITE.md](SITE.md)) follow `LOCALES`: the language gets a home page and the
   pieces' pages under its code in lower case (`/xx/`). Add its dictionary to `src/site/words.ts`
   and its Open Graph name to `src/site/document.ts` (both are compile errors until then), its
   home page to the alternates in `index.html`, its static HTML cache rule to `public/_headers`,
   its App Store badge to `public/badges/app-store-<locale>.svg`, its folder to the files
   `apple/scripts/embed-web.sh` leaves out, and its code to the names nobody can take
   (`RESERVED_USERNAMES` in `src/core/profile.ts`, and the service's list) when it is three
   characters or more; `src/site/pages.test.ts` fails until these are done. Its strings include
   the `site.*` block, which only the pages show.
7. List the language in `README.md`, and add a section with its tone and glossary below.

## Simplified Chinese (`zh-CN`)

Address the learner as 你. Full-width punctuation, “ ” quotes, 《》 for works; a space between
Chinese and Latin letters, digits and placeholders (`第 {n} 张`, `MIDI 键盘`); `、` for lists.

| English                                                        | zh-CN                                           |
| -------------------------------------------------------------- | ----------------------------------------------- |
| Read / flashcards                                              | 识谱 / 识谱卡片                                 |
| grand staff / treble staff / bass staff                        | 大谱表 / 高音谱表 / 低音谱表                    |
| ledger lines / sharps and flats                                | 加线 / 升号和降号                               |
| bar / right, left, both hands                                  | 小节 / 右手、左手、双手                         |
| sustain pedal / metronome / count-in                           | 延音踏板 / 节拍器 / 预备拍                      |
| tap tempo / subdivide / tempo trainer                          | 敲击测速 / 细分 / 速度训练                      |
| accented / muted beat / time signature                         | 重音 / 静音 / 拍号                              |
| wait mode / rhythm mode / weak bars                            | 等待 / 节奏 / 薄弱小节                          |
| loop / repeat / run                                            | 循环 / 反复 / 遍                                |
| latency calibration                                            | 延迟校准                                        |
| built-in piano / sound out through                             | 内置钢琴 / 声音输出到                           |
| export / import                                                | 导出 / 导入                                     |
| Scales (the page) / key (tonic)                                | 音阶 / 主音                                     |
| major / natural, harmonic, melodic minor                       | 大调 / 自然、和声、旋律小调                     |
| chromatic / fingering / thumb under                            | 半音阶 / 指法 / 拇指穿过                        |
| arpeggio / contrary motion / focus loop                        | 琶音 / 反向（双手反向）/ 循环练                 |
| free tempo / with the click                                    | 自由 / 跟节拍器                                 |
| timing spread / hesitation / loudness                          | 时间波动 / 迟疑 / 力度                          |
| Ear (the page) / question / Hear again                         | 练耳 / 题 / 再听一遍                            |
| interval / chord / triad / seventh chord                       | 音程 / 和弦 / 三和弦 / 七和弦                   |
| minor, major, perfect 2nd … 12th                               | 小、大、纯（小二度、大三度、纯五度）            |
| tritone / octave / compound interval                           | 三全音 / 纯八度 / 复音程                        |
| up / down / together (an interval)                             | 上行 / 下行 / 和声（同时）                      |
| major, minor, diminished, augmented triad                      | 大三和弦、小三和弦、减三和弦、增三和弦          |
| dominant, major, minor, half-diminished 7th                    | 属七和弦、大七和弦、小七和弦、半减七和弦        |
| root position / 1st, 2nd inversion / root                      | 原位 / 第一转位、第二转位 / 根音                |
| broken / block (a chord)                                       | 分解 / 柱式                                     |
| Echo (the family) / melody / note 3                            | 旋律 / 一段旋律 / 第 3 个音                     |
| step / leap / tonic chord                                      | 级进 / 跳进 / 主和弦                            |
| chromatic (neighbour, passing) notes                           | 变化音（辅助音、经过音）                        |
| played as (a wrong key)                                        | 弹成了                                          |
| What to read: notes, intervals (Read)                          | 识谱内容：音符、音程                            |
| key signature / tonic / relative minor                         | 调号 / 主音 / 关系小调                          |
| diminished, minor, perfect, major, aug.                        | 减、小、纯、大、增（增二度、减五度）            |
| quality / number (of an interval)                              | 性质 / 度数（二度……八度）                       |
| natural notes / double sharp, flat                             | 自然音 / 重升、重降                             |
| natural sign / root pos., 1st inv.                             | 还原号 / 原位、第一转位                         |
| Ear training and theory (Progress)                             | 练耳与乐理卡片                                  |
| what you answer instead / Other                                | 你答成了什么 / 其他                             |
| expression / dynamics / balance                                | 表现 / 力度 / 声部平衡                          |
| crescendo / diminuendo / accent / sf                           | 渐强 / 渐弱 / 重音 / 突强                       |
| melody / accompaniment / your runs                             | 旋律 / 伴奏 / 弹奏记录                          |
| articulation / legato / non legato                             | 奏法 / 连奏 / 非连奏                            |
| staccato / staccatissimo / tenuto / slur                       | 跳音 / 短跳音 / 保持音 / 圆滑线                 |
| pedal change / gap / blur (the pedal)                          | 换踏板 / 断开 / 混浊                            |
| half pedal / una corda / sostenuto pedal                       | 半踏板 / 弱音踏板 / 持音踏板                    |
| ornament / trill / mordent / inv. mordent                      | 装饰音 / 颤音 / 下波音 / 上波音                 |
| turn / acciaccatura / appoggiatura                             | 回音 / 短倚音 / 长倚音                          |
| Rhythm (Read) / cell / In time (group)                         | 节奏 / 节奏型 / 跟着拍子                        |
| tie / triplet / syncopation / 6/8                              | 延音线 / 三连音 / 切分音 / 6/8 拍               |
| count (1 trip let) / Show the counts                           | 数拍（1 连 音）/ 显示数拍                       |
| tap / pad / extra tap / click                                  | 按 / 按板 / 多按 / 节拍声                       |
| Rhythm (Ear) / Tap it back / Choose it                         | 节奏 / 打出来 / 选出来                          |
| rhythm dictation / bar                                         | 节奏听写 / 小节                                 |
| early, late, missed / rush, drag                               | 早了、晚了、漏了 / 抢拍、拖拍                   |
| Sight-reading / fragment / look first                          | 视奏 / 片段（量词：段）/ 先看                   |
| Read ahead (off, on, hard) / Wait (mode)                       | 往前看（关、开、难）/ 等待                      |
| position (C position) / position shift                         | 位置（C 位置）/ 换把位                          |
| right and in time / wrong / extra                              | 弹对且在拍子上 / 弹错 / 多按                    |
| Harmony (the page) / Chords (its practice)                     | 和声 / 和弦                                     |
| chord symbol / slash chord / in the bass                       | 和弦记号 / 斜线和弦 / 在最低（低音）            |
| lead sheet / round / verse, chorus, refrain                    | 旋律谱（带和弦记号）/ 轮唱曲 / 主歌、副歌、副歌 |
| left hand: as written / from the chord symbols                 | 按谱面 / 由和弦记号生成                         |
| transposing / key / written key                                | 移调 / 调 / 原调                                |
| sus2, sus4 / 6, m6 / add9 / diminished 7th                     | 挂二、挂四 / 大六、小六 / 加九 / 减七           |
| Show the notes (the chord's)                                   | 显示和弦音                                      |
| Progressions / roman numeral / Left hand                       | 和弦进行 / 罗马数字级数 / 左手（伴奏型）        |
| Block chords / Root and fifth / Waltz                          | 柱式和弦 / 根音加五音 / 圆舞曲                  |
| Alberti bass / Arpeggio up / Stride                            | 阿尔贝蒂低音 / 上行琶音 / 跨步低音              |
| 12-bar blues / the fifties progression                         | 十二小节布鲁斯 / 五十年代进行                   |
| Cadences / authentic, plagal                                   | 终止式 / 正格终止、变格终止                     |
| half, deceptive (cadence)                                      | 半终止、阻碍终止                                |
| Improvise / backing / Your turn                                | 即兴 / 伴奏 / 轮到你                            |
| chord tone / scale tone / outside                              | 和弦内音 / 音阶音 / 音阶外                      |
| blues scale / major, minor pentatonic / Dorian                 | 布鲁斯音阶 / 大调、小调五声音阶 / 多利亚调式    |
| call and response / feel: straight, swing                      | 呼应 / 律动：平均八分、摇摆八分                 |
| blues shuffle / modal vamp / take (played back)                | 布鲁斯 Shuffle / 调式循环 / 录音（回放）        |
| technique / five-finger pattern / Hanon No. 3                  | 技巧练习 / 五指练习 / 哈农第 3 首               |
| block chords / broken chords (the exercises)                   | 柱式和弦 / 分解和弦                             |
| chord spread / top note (its balance)                          | 和弦错开 / 最高音                               |
| group (of a pattern) / note 4 of each group                    | 组 / 每组的第 4 个音                            |
| repeated notes / trill / double notes, thirds                  | 同音反复 / 颤音 / 双音、三度双音                |
| octaves / scale in octaves / diminished, dominant 7th arpeggio | 八度 / 八度音阶 / 减七、属七和弦琶音            |
| rate (of a trill) / key up (between repeats)                   | 频率 / 抬键时间                                 |
| play back (a run) / compare / as written                       | 回放 / 对照 / 按谱                              |
| review (a piece) / due for review / take out of review         | 复习 / 待复习 / 移出复习                        |
| memory (mode) / prompt / peek / start anywhere                 | 背谱 / 提示 / 偷看 / 随便从哪里开始             |
| assignment / teacher / task / checklist / due                  | 作业 / 老师 / 任务 / 清单 / 截止                |
| set by me / for me / run (of a task) / session (of a level)    | 我布置的 / 我要做的 / 遍 / 组                   |
| report / keep (a report)                                       | 报告 / 保留                                     |
| Tunes (the family) / tune / phrase 3 / the whole tune          | 歌曲 / 歌曲 / 第 3 句（乐句） / 整首歌          |
| in its key / in another key / learnt (a tune)                  | 原调 / 换个调 / 学会                            |
| today's plan / warm up / hard spots / something new            | 今天的计划 / 热身 / 难点 / 新内容               |
| play through / in hand (a piece) / Where you are               | 完整弹一遍 / 正在练 / 练到哪儿了                |
| Start (the page) / starting point / It is heard                | 开始 / 你的起点 / 听到了                        |
| note names (the setting) / Do Re Mi / middle Do                | 音名 / Do Re Mi / 中央 Do（`中央 {C}`）         |

## Traditional Chinese, Taiwan (`zh-TW`)

Written from the English, not converted from zh-CN: Taiwan vocabulary and Taiwan piano-teaching
terms throughout. Address the learner as 你, as zh-CN does.

The lessons (`src/ui/learn/lessons/<slug>.zh-TW.tsx`, their titles and summaries in
`src/learn/lessons.ts` and the figures' words in `src/ui/learn/lessonWords.zh-TW.ts`; see
[LEARN.md](LEARN.md), "Languages") are the exception: they are written from the Simplified Chinese
lessons, which are themselves written and not translated, in the terms of the dictionary and of
the table below, and by the same rules as the strings. They call a page, a level or a button what
the dictionary calls it; the last rows of the table are the terms only the lessons use. Fixing a
lesson's wording is welcome like any string's: change only the text, and keep the figures, their
props and the order as they are in the zh-CN file.

- Punctuation: full-width ，。：；（）！？; quotes 「」 (nested 『』), never “ ”; `、` for lists;
  《》 for a book or collection and 〈〉 for a piece inside one; `‧` between parts of a foreign name
  (安娜‧瑪德蓮娜‧巴哈).
- Ellipsis: `⋯` at the end of a button or loading state (匯入檔案⋯), `⋯⋯` in running text.
- A space between Chinese and Latin letters, digits and placeholders, as in zh-CN.
- 紀錄 for the noun (練習紀錄), 記錄 for the verb.
- Counters: 張 cards, 首 pieces, 遍 runs, 輪 laps of a loop and rounds within a run, 次 answers,
  個 notes, 筆 records.
- Enharmonic spellings are 同音異名; the Schumann collection is 《青少年曲集》.

| English                                                        | zh-TW                                      | zh-CN, where different          |
| -------------------------------------------------------------- | ------------------------------------------ | ------------------------------- |
| Read / flashcards                                              | 識譜 / 音符閃卡                            | 识谱 / 识谱卡片                 |
| level / mastered                                               | 等級 / 已熟練                              | 级别 / 已掌握                   |
| grand staff / treble staff / bass staff                        | 大譜表 / 高音譜表 / 低音譜表               |                                 |
| treble clef / bass clef                                        | 高音譜號 / 低音譜號                        |                                 |
| ledger lines / sharps and flats                                | 加線 / 升降記號                            |                                 |
| bar / both hands                                               | 小節 / 雙手                                |                                 |
| sustain pedal / metronome / count-in                           | 延音踏板 / 節拍器 / 預備拍                 |                                 |
| tap tempo / subdivide / tempo trainer                          | 點按測速 / 細分 / 速度訓練                 | 敲击测速 / 细分 / 速度训练      |
| speed up / silent bars / time signature                        | 漸快 / 靜音小節 / 拍號                     | 逐渐加快 / 静音小节 / 拍号      |
| repeat / volta                                                 | 反覆 / {n} 房                              | 反复                            |
| tie / mordent                                                  | 連結線 / 漣音                              | 连音线 / 波音                   |
| weak bars / calibrate                                          | 弱點小節 / 校正                            | 薄弱小节 / 校准                 |
| cursor / speakers                                              | 游標 / 喇叭                                | 光标 / 音箱                     |
| piece / library                                                | 樂曲 / 曲庫                                | 曲目 / 曲库                     |
| export / import / file / data                                  | 匯出 / 匯入 / 檔案 / 資料                  | 导出 / 导入 / 文件 / 数据       |
| settings / tab / private window                                | 設定 / 分頁 / 無痕視窗                     | 设置 / 标签页 / 无痕窗口        |
| save / reload / font                                           | 儲存 / 重新整理 / 字型                     | 保存 / 刷新 / 字体              |
| built-in piano / grand piano                                   | 內建鋼琴 / 平台鋼琴                        | 内置钢琴 / 三角钢琴             |
| Scales (the page) / key (tonic)                                | 音階 / 主音                                | 音阶 / 主音                     |
| major / harmonic, melodic minor                                | 大調 / 和聲小調、旋律小調                  | 大调 / 和声小调、旋律小调       |
| chromatic / fingering / hesitation                             | 半音階 / 指法 / 遲疑                       | 半音阶 / 指法 / 迟疑            |
| arpeggio / contrary motion / focus loop                        | 琶音 / 反向（雙手反向）/ 循環練            | 双手反向、循环练                |
| free tempo / with the click                                    | 自由 / 跟節拍器                            | 跟节拍器                        |
| Ear (the page) / question / Hear again                         | 練耳 / 題 / 再聽一次                       | 练耳 / 题 / 再听一遍            |
| interval / chord / triad / seventh chord                       | 音程 / 和弦 / 三和弦 / 七和弦              |                                 |
| minor, major, perfect 2nd … 12th                               | 小、大、純（小二度、大三度、純五度）       | 纯五度                          |
| tritone / octave / compound interval                           | 三全音 / 純八度 / 複音程                   | 纯八度 / 复音程                 |
| up / down / together (an interval)                             | 上行 / 下行 / 和聲（同時）                 | 和声（同时）                    |
| diminished triad / dominant 7th                                | 減三和弦 / 屬七和弦                        | 减三和弦 / 属七和弦             |
| half-diminished 7th                                            | 半減七和弦                                 | 半减七和弦                      |
| root position / 1st, 2nd inversion / root                      | 原位 / 第一轉位、第二轉位 / 根音           | 第一转位、第二转位              |
| broken / block (a chord)                                       | 分解 / 柱式                                |                                 |
| Echo (the family) / melody / note 3                            | 旋律 / 一段旋律 / 第 3 個音                | 第 3 个音                       |
| step / leap / tonic chord                                      | 級進 / 跳進 / 主和弦                       | 级进 / 跳进                     |
| chromatic (neighbour, passing) notes                           | 變化音                                     | 变化音                          |
| played as (a wrong key)                                        | 彈成了                                     | 弹成了                          |
| What to read: notes, intervals (Read)                          | 識譜內容：音符、音程                       | 识谱内容                        |
| key signature / relative minor                                 | 調號 / 關係小調                            | 调号 / 关系小调                 |
| diminished, perfect, augmented                                 | 減、純、增（增二度、減五度）               | 减、纯、增                      |
| quality / number (of an interval)                              | 性質 / 度數                                | 性质 / 度数                     |
| natural notes / double sharp, flat                             | 自然音 / 重升、重降記號                    | 重升、重降                      |
| natural sign / 1st inversion                                   | 還原記號 / 第一轉位                        | 还原号 / 第一转位               |
| Ear training and theory (Progress)                             | 練耳與樂理閃卡                             | 练耳与乐理卡片                  |
| what you answer instead / row, column                          | 你答成了什麼 / 列、欄                      | 你答成了什么 / 行、列           |
| expression / dynamics / balance                                | 表情 / 力度 / 聲部平衡                     | 表现 / 力度 / 声部平衡          |
| crescendo / diminuendo / accent                                | 漸強 / 漸弱 / 重音                         | 渐强 / 渐弱                     |
| melody / accompaniment / your runs                             | 旋律 / 伴奏 / 彈奏紀錄                     | 弹奏记录                        |
| articulation / legato / slur                                   | 奏法 / 連奏 / 圓滑線                       | 奏法 / 连奏 / 圆滑线            |
| staccato / staccatissimo / tenuto                              | 斷奏 / 短斷奏 / 持音                       | 跳音 / 短跳音 / 保持音          |
| pedal change / gap / blur (the pedal)                          | 換踏板 / 斷開 / 混濁                       | 换踏板 / 断开 / 混浊            |
| half pedal / una corda / sostenuto pedal                       | 半踏板 / 弱音踏板 / 持音踏板               |                                 |
| ornament / trill / mordent / inv. mordent                      | 裝飾音 / 顫音 / 下漣音 / 上漣音            | 装饰音 / 颤音 / 下波音 / 上波音 |
| turn / acciaccatura / appoggiatura                             | 迴音 / 短倚音 / 長倚音                     | 回音 / 长倚音                   |
| Rhythm (Read) / cell / In time (group)                         | 節奏 / 節奏型 / 跟著拍子                   |                                 |
| triplet / count (1 trip let)                                   | 三連音 / 數拍（1 連 音）                   | 数拍（1 连 音）                 |
| tap / pad / extra tap / click                                  | 按 / 按板 / 多按 / 節拍聲                  |                                 |
| Rhythm (Ear) / Tap it back / Choose it                         | 節奏 / 打出來 / 選出來                     | 打出来 / 选出来                 |
| rhythm dictation / bar                                         | 節奏聽寫 / 小節                            | 节奏听写                        |
| early, late, missed / rush, drag                               | 早了、晚了、漏了 / 搶拍、拖拍              | 抢拍、拖拍                      |
| Sight-reading / fragment / look first                          | 視奏 / 片段（量詞：段）/ 先看              |                                 |
| Read ahead (off, on, hard) / Wait (mode)                       | 往前看（關、開、難）/ 等待                 |                                 |
| position / position shift / tie                                | 位置 / 換把位 / 連結線                     | 延音线                          |
| right and in time / wrong / extra                              | 彈對且在拍子上 / 彈錯 / 多按               |                                 |
| Harmony (the page) / Chords                                    | 和聲 / 和弦                                | 和声                            |
| chord symbol / slash chord                                     | 和弦記號 / 斜線和弦                        | 和弦记号 / 斜线和弦             |
| lead sheet / round / verse, chorus                             | 旋律譜（帶和弦記號）/ 輪唱曲 / 主歌、副歌  | 旋律谱 / 轮唱曲 / 主歌、副歌    |
| left hand: as written / from the chord symbols                 | 照譜面 / 由和弦記號產生                    | 按谱面 / 由和弦记号生成         |
| transposing / key / written key                                | 移調 / 調 / 原調                           | 移调 / 调 / 原调                |
| sus2, sus4 / diminished 7th                                    | 掛二、掛四 / 減七                          | 挂二、挂四 / 减七               |
| Show the notes (the chord's)                                   | 顯示和弦音                                 | 显示和弦音                      |
| Progressions / roman numeral / Left hand                       | 和弦進行 / 羅馬數字級數 / 左手（伴奏型）   | 和弦进行 / 罗马数字级数         |
| Block chords / Root and fifth / Waltz                          | 柱式和弦 / 根音加五音 / 圓舞曲             | 圆舞曲                          |
| Alberti bass / Arpeggio up / Stride                            | 阿爾貝蒂低音 / 上行琶音 / 跨步低音         | 阿尔贝蒂低音                    |
| 12-bar blues                                                   | 十二小節藍調                               | 十二小节布鲁斯                  |
| Cadences / authentic, plagal                                   | 終止式 / 正格終止、變格終止                | 终止式                          |
| half, deceptive (cadence)                                      | 半終止、阻礙終止                           | 阻碍终止                        |
| Improvise / backing / Your turn                                | 即興 / 伴奏 / 輪到你                       | 即兴 / 轮到你                   |
| chord tone / scale tone / outside                              | 和弦內音 / 音階音 / 音階外                 | 和弦内音                        |
| blues scale / major, minor pentatonic / Dorian                 | 藍調音階 / 大調、小調五聲音階 / 多利亞調式 | 布鲁斯音阶                      |
| call and response / feel: straight, swing                      | 呼應 / 律動：平均八分、搖擺八分            | 呼应                            |
| blues shuffle / modal vamp / take (played back)                | 藍調 Shuffle / 調式循環 / 錄音（回放）     | 布鲁斯 Shuffle                  |
| technique / five-finger pattern / Hanon No. 3                  | 技巧練習 / 五指練習 / 哈農第 3 首          | 技巧练习 / 五指练习             |
| block chords / broken chords (the exercises)                   | 柱式和弦 / 分解和弦                        |                                 |
| chord spread / top note (its balance)                          | 和弦錯開 / 最高音                          | 和弦错开                        |
| group (of a pattern) / note 4 of each group                    | 組 / 每組的第 4 個音                       | 每组的第 4 个音                 |
| repeated notes / trill / double notes, thirds                  | 同音反覆 / 顫音 / 雙音、三度雙音           | 同音反复 / 颤音 / 三度双音      |
| octaves / scale in octaves / diminished, dominant 7th arpeggio | 八度 / 八度音階 / 減七、屬七和弦琶音       | 八度音阶                        |
| rate (of a trill) / key up (between repeats)                   | 頻率 / 抬鍵時間                            | 频率 / 抬键时间                 |
| play back (a run) / compare / as written                       | 重播 / 對照 / 照譜                         | 回放 / 对照 / 按谱              |
| review (a piece) / due for review / take out of review         | 複習 / 待複習 / 移出複習                   | 复习 / 待复习 / 移出复习        |
| memory (mode) / prompt / peek / start anywhere                 | 背譜 / 提示 / 偷看 / 隨意從某處開始        | 背谱 / 随便从哪里开始           |
| assignment / teacher / task / checklist / due                  | 作業 / 老師 / 項目 / 清單 / 截止           | 作业 / 老师 / 任务 / 清单       |
| set by me / for me / run (of a task) / session (of a level)    | 我出的 / 我要做的 / 遍 / 輪                | 我布置的 / 组                   |
| report / keep (a report)                                       | 報告 / 保留                                | 报告                            |
| Tunes (the family) / tune / phrase 3 / the whole tune          | 歌曲 / 歌曲 / 第 3 句（樂句） / 整首歌     | 乐句                            |
| in its key / in another key / learnt (a tune)                  | 原調 / 換個調 / 學會                       | 原调 / 换个调 / 学会            |
| today's plan / warm up / hard spots / something new            | 今天的計畫 / 暖身 / 難點 / 新內容          | 今天的计划 / 热身 / 难点        |
| play through / in hand (a piece) / Where you are               | 完整彈一遍 / 正在練 / 練到哪裡了           | 练到哪儿了                      |
| Start (the page) / starting point / It is heard                | 開始 / 你的起點 / 聽到了                   | 你的起点 / 听到了               |
| note names (the setting) / Do Re Mi / middle Do                | 音名 / Do Re Mi / 中央 Do（`中央 {C}`）    |                                 |
| lesson / landmark note / line, space (of the staff)            | 課 / 地標音 / 線、間                       | 课 / 地标音 / 线、间            |
| brace / stem / flag / beam                                     | 大括號 / 符桿 / 符尾 / 符槓                | 花括号 / 符干 / 符杠            |
| accidental (in a bar) / half step / whole step                 | 臨時記號 / 半音 / 全音                     | 临时记号                        |
| counting aloud: 1 & 2 & / 1 e & a                              | 1 and 2 and / 1 伊 and 啊                  | 1 嗒 2 嗒 / 一、伊、嗒、啊      |
| upright piano / digital piano / piano bench                    | 直立式鋼琴 / 數位鋼琴 / 琴椅               | 立式钢琴 / 电钢琴 / 琴凳        |
| action / hammer / damper / soundboard / bridge                 | 擊弦機 / 琴槌 / 制音器 / 響板 / 琴橋       | 击弦机 / 音板 / 琴马            |
| capstan / wippen / jack / let-off (button)                     | 頂柱 / 聯動器 / 頂桿 / 脫擊（鈕）          | 顶柱 / 转击器 / 顶杆 / 脱击     |
| repetition lever / backcheck / double escapement               | 複奏槓桿 / 托槌器 / 雙重擒縱機構           | 复奏杠杆 / 双重擒纵机构         |
| pp, ff (in words) / sforzando / velocity                       | 甚弱、甚強 / 突強 / 力度值                 | 很弱、很强 / 突强               |
| legato pedalling / practice pedal (an upright's)               | 切分踏板（連音踏板）/ 靜音踏板             | 连音踏板 / 弱音练习踏板         |
| principal note (of an ornament) / fermata                      | 本音 / 延長記號                            | 本音、主音 / 延长记号           |
| spread chord / grace note / runs                               | 琶音 / 倚音 / 快速音群                     | 跑动                            |
| parallel minor / leading note                                  | 平行小調（同主音小調）/ 導音               | 同主音小调 / 导音               |
| primary triads / dominant, subdominant chord                   | 正三和弦 / 屬和弦、下屬和弦                | 属和弦、下属和弦                |
| suspended chord / deceptive cadence, also                      | 掛留和弦 / 假終止                          | 挂留和弦 / 伪终止               |
| Baroque / Classical / Romantic / Impressionism                 | 巴洛克 / 古典樂派 / 浪漫樂派 / 印象樂派    | 古典主义 / 浪漫主义 / 印象主义  |
| binary, ternary, rondo form / variations                       | 二段式、三段式、輪旋曲式 / 變奏曲          | 二部、三部、回旋曲式            |
| sonata form / development / episode (of a rondo)               | 奏鳴曲式 / 發展部 / 插入段                 | 展开部 / 插部                   |
| polyphony / texture / terraced dynamics / rubato               | 複音 / 織度 / 階梯式力度 / 彈性速度        | 复调 / 织体                     |
| phrase / period (two phrases) / character piece                | 樂句 / 樂段 / 性格小品                     |                                 |
| harpsichord / clavichord / ragtime                             | 大鍵琴 / 古鋼琴 / 散拍音樂                 | 羽管键琴 / 拉格泰姆             |
| Handel / Haydn / Mozart / Mahler                               | 韓德爾 / 海頓 / 莫札特 / 馬勒              | 亨德尔 / 莫扎特                 |
| Brahms / Debussy / Ravel / Érard                               | 布拉姆斯 / 德布西 / 拉威爾 / 艾拉爾        | 勃拉姆斯 / 德彪西 / 埃拉尔      |
| amen / hymn / the app (said in a lesson)                       | 阿們 / 聖詩 / dacapo、App                  | 阿门 / 赞美诗 / 这个应用        |

Keys in titles: `G 大調`, `C 大調`. Composers as Taiwan writes them: 貝多芬, 巴哈 (not 巴赫), 舒曼,
布爾格彌勒.

## Japanese (`ja`)

Plain and friendly: です・ます for explanations, 〜してください for requests, bare nouns or short
verb phrases for labels and buttons (設定, 開始, もう一度, 補正する), no 。 after a label.

- No space between Japanese and Latin letters, digits or placeholders: `{n}枚`, `MIDIキーボード`,
  `{ms}ミリ秒`.
- Full-width punctuation: 、。：（）？; 「」 for UI names and quoted titles (「演奏」ページ), 『』
  for books and collections; `、` for lists; ranges with `〜` (`{from}〜{to}小節`).
- Counters: 枚 cards, 曲 pieces, 回 runs and wrong notes, 件 records, 小節 bars (`{bar}小節目`).

| English                                                        | ja                                                                       |
| -------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Read (the feature and its page)                                | 譜読み (not 読譜)                                                        |
| grand staff / staff                                            | 大譜表 / 譜表                                                            |
| treble staff / bass staff                                      | ト音記号 / ヘ音記号 (`C4（ト音記号）`)                                   |
| ledger lines / sharps and flats                                | 加線 / シャープとフラット                                                |
| bar / right, left, both hands                                  | 小節 / 右手・左手・両手                                                  |
| sustain pedal / metronome / count-in                           | ダンパーペダル / メトロノーム / 予備カウント                             |
| tap tempo / subdivide / tempo trainer                          | タップ / 細分 / テンポトレーナー                                         |
| time signature / accent / mute                                 | 拍子 / アクセント / ミュート                                             |
| flashcards / level / mastered                                  | フラッシュカード / レベル / 習得済み                                     |
| grade                                                          | グレード{n} (not 級, which counts down in Japan)                         |
| wrong note / missed note / extra note                          | ミスタッチ / 弾き逃し / 余分な音                                         |
| wait mode / rhythm mode                                        | 待機モード / リズムモード                                                |
| loop / repeat / volta                                          | ループ / くり返し / {n}番カッコ                                          |
| weak bars / hesitation / steady                                | 苦手な小節 / 迷い / 安定                                                 |
| latency calibration / demo                                     | 遅延の補正 / お手本                                                      |
| built-in piano                                                 | 内蔵ピアノ                                                               |
| import / export                                                | インポート / エクスポート                                                |
| Scales (the page) / key (tonic)                                | スケール / 主音                                                          |
| major / harmonic, melodic minor                                | 長音階 / 和声的短音階・旋律的短音階                                      |
| chromatic / fingering / evenness                               | 半音階 / 運指（指番号） / 粒のそろい                                     |
| arpeggio / contrary motion / focus loop                        | アルペジオ / 反行 / 部分ループ                                           |
| free tempo / with the click                                    | 自由 / クリックに合わせて                                                |
| Ear (the page) / question / Hear again                         | 聴音 / 問 / もう一度聴く                                                 |
| interval / chord / triad / seventh chord                       | 音程 / 和音 / 三和音 / 七の和音                                          |
| minor, major, perfect 2nd … 12th                               | 短・長・完全（短2度、長3度、完全5度）                                    |
| tritone / octave / compound interval                           | 三全音 / 完全8度 / 複音程                                                |
| up / down / together (an interval)                             | 上行 / 下行 / 和声的（同時）                                             |
| major, minor, diminished, augmented triad                      | 長三和音・短三和音・減三和音・増三和音                                   |
| dominant, major, minor, half-diminished 7th                    | 属七の和音・長七の和音・短七の和音・半減七の和音                         |
| root position / 1st, 2nd inversion / root                      | 基本形 / 第1転回形・第2転回形 / 根音                                     |
| broken / block (a chord)                                       | 分散 / 同時                                                              |
| Echo (the family) / melody / note 3                            | 旋律 / 旋律 / 3音目                                                      |
| step / leap / tonic chord                                      | 順次進行 / 跳躍 / 主和音                                                 |
| chromatic (neighbour, passing) notes                           | 半音階的な音                                                             |
| played as (a wrong key)                                        | 〜と弾きました                                                           |
| What to read: notes, intervals (Read)                          | 読むもの：音符・音程                                                     |
| key signature / relative minor                                 | 調号 / 平行調                                                            |
| diminished, minor, perfect, major, aug.                        | 減・短・完全・長・増（増2度、減5度）                                     |
| quality / number (of an interval)                              | 種類 / 度数（2度〜8度）                                                  |
| natural notes / double sharp, flat                             | 幹音 / ダブルシャープ・ダブルフラット                                    |
| natural sign / 1st inversion (button)                          | ナチュラル / 第1転回                                                     |
| Ear training and theory (Progress)                             | 聴音と楽典カード                                                         |
| what you answer instead / Other                                | 代わりに何と答えたか / その他                                            |
| expression / dynamics / balance                                | 表現 / 強弱 / 声部のバランス                                             |
| crescendo / diminuendo / accent (the sign)                     | クレッシェンド / ディミヌエンド / アクセント                             |
| melody / accompaniment / your runs                             | 旋律 / 伴奏 / これまでの演奏                                             |
| articulation / legato / slur                                   | アーティキュレーション / レガート / スラー                               |
| staccato / staccatissimo / tenuto                              | スタッカート / スタッカーティッシモ / テヌート                           |
| pedal change / gap / blur (the pedal)                          | 踏みかえ / 途切れ / 濁り                                                 |
| una corda / sostenuto pedal                                    | ウナ・コルダ / ソステヌート・ペダル                                      |
| ornament / trill / mordent / inv. mordent                      | 装飾音 / トリル / モルデント / プラルトリラー                            |
| turn / acciaccatura / appoggiatura                             | ターン / 短前打音 / 長前打音                                             |
| Rhythm (Read) / cell / In time (group)                         | リズム / リズム型 / テンポに合わせて                                     |
| tie / triplet / syncopation / 6/8                              | タイ / 3連符 / シンコペーション / 8分の6拍子                             |
| count (1 trip let) / Show the counts                           | カウント（1 trip let のまま）/ カウントを表示                            |
| tap / pad / extra tap / click                                  | タップ / パッド / 余分なタップ / クリック音                              |
| Rhythm (Ear) / Tap it back / Choose it                         | リズム / タップして答える / 選んで答える                                 |
| rhythm dictation / bar                                         | リズムの聴音 / 小節                                                      |
| early, late, missed / rush, drag                               | 早い、遅い、抜けた / 走る、もたる                                        |
| Sight-reading / fragment / look first                          | 初見（初見演奏）/ 曲（〜曲目）/ 下見                                     |
| Read ahead (off, on, hard) / Wait (mode)                       | 先読み（オフ、オン、ハード）/ 待つ                                       |
| position (C position) / position shift                         | ポジション（Cポジション）/ ポジション移動                                |
| right and in time / wrong / extra                              | 正しく拍どおり / 間違い / 余分                                           |
| Harmony (the page) / Chords (its practice)                     | 和声 / コード                                                            |
| chord symbol / slash chord / lowest (bass)                     | コードネーム / 分数コード / いちばん下（ベース）                         |
| lead sheet / round / verse, chorus, refrain                    | リードシート / 輪唱 / ヴァース、コーラス、リフレイン                     |
| left hand: as written / from the chord symbols                 | 楽譜どおり / コードネームから                                            |
| transposing / key / written key                                | 移調 / 調 / 原調                                                         |
| sus2, sus4 / 6, add9 / diminished 7th                          | 掛留2度、掛留4度 / 付加六、付加九 / 減七の和音                           |
| Show the notes (the chord's)                                   | 構成音を表示                                                             |
| Progressions / roman numeral / Left hand                       | コード進行 / ローマ数字 / 左手（伴奏形）                                 |
| Block chords / Root and fifth / Waltz                          | ブロックコード / 根音と5度 / ワルツ                                      |
| Alberti bass / Arpeggio up / Stride                            | アルベルティ・バス / 上行アルペジオ / ストライド                         |
| 12-bar blues                                                   | 12小節のブルース                                                         |
| Cadences / authentic, plagal                                   | 終止形 / 完全終止、変格終止                                              |
| half, deceptive (cadence)                                      | 半終止、偽終止                                                           |
| Improvise / backing / Your turn                                | 即興演奏 / 伴奏 / あなたの番                                             |
| chord tone / scale tone / outside                              | コードトーン / スケール音 / スケール外                                   |
| blues scale / major, minor pentatonic / Dorian                 | ブルース・スケール / メジャー・マイナー・ペンタトニック / ドリアン       |
| call and response / feel: straight, swing                      | コール・アンド・レスポンス / フィール：ストレート、スウィング            |
| blues shuffle / modal vamp / take (played back)                | ブルース・シャッフル / モーダル・ヴァンプ / テイク                       |
| technique / five-finger pattern / Hanon No. 3                  | テクニック / 5指の練習 / ハノン第3番                                     |
| block chords / broken chords (the exercises)                   | 和音 / 分散和音                                                          |
| chord spread / top note (its balance)                          | 和音のずれ / いちばん上の音                                              |
| group (of a pattern) / note 4 of each group                    | グループ / 各グループの4音目                                             |
| repeated notes / trill / double notes, thirds                  | 同音連打 / トリル / 重音、3度の重音                                      |
| octaves / scale in octaves / diminished, dominant 7th arpeggio | オクターブ / オクターブの音階 / 減七・属七の和音のアルペジオ             |
| rate (of a trill) / key up (between repeats)                   | 速さ / 鍵盤が上がっている時間                                            |
| play back (a run) / compare / as written                       | 演奏を再生 / 聴き比べ / 楽譜どおり                                       |
| review (a piece) / due for review / take out of review         | 復習 / 復習の時期 / 復習から外す                                         |
| memory (mode) / prompt / peek / start anywhere                 | 暗譜 / ヒント / のぞく / 途中から始める                                  |
| assignment / teacher / task / checklist / due                  | 課題 / 先生 / 項目 / チェックリスト / 期限                               |
| set by me / for me / run (of a task) / session (of a level)    | 出した課題 / 取り組む課題 / 回 / 回                                      |
| report / keep (a report)                                       | レポート / 保存                                                          |
| Tunes (the family) / tune / phrase 3 / the whole tune          | 歌 / 歌 / フレーズ3 / 曲全体                                             |
| in its key / in another key / learnt (a tune)                  | 原調で / 別の調で / 習得                                                 |
| today's plan / warm up / hard spots / something new            | 今日の練習メニュー / ウォームアップ / 難しい箇所 / 新しいこと            |
| play through / in hand (a piece) / Where you are               | 通して弾く / 練習中 / 現在地                                             |
| Start (the page) / starting point / It is heard                | はじめに / スタート地点 / 届いています                                   |
| note names (the setting) / Do Re Mi / middle Do                | 音名 / ド レ ミ ファ ソ ラ シ / 中央ド（`中央{C}`）                      |
| enharmonic / interval inversion / consonance, dissonance       | 異名同音 / 音程の転回 / 協和音程・不協和音程                             |
| circle of fifths / parallel key / closely related keys         | 五度圏 / 同主調 / 近親調                                                 |
| scale degrees / modulation                                     | 音度（主音・上主音・中音・下属音・属音・下中音・導音）/ 転調             |
| barline, double, final / repeat sign / hairpin / fermata       | 小節線・複縦線・終止線 / 反復記号 / 松葉記号 / フェルマータ              |
| landmark note / brace / stem / flag / beam                     | 目印の音（ランドマーク）/ 大括弧 / 符幹（ぼう）/ 符尾（はた）/ 連桁      |
| action / capstan / wippen / jack / let-off button              | アクション / キャプスタン / ウィッペン / ジャック / レットオフボタン     |
| repetition lever / backcheck / damper / soundboard / bridge    | レペティションレバー / バックチェック / ダンパー / 響板 / 駒（ブリッジ） |
| Baroque / Classical / Romantic / Impressionism and after       | バロック / 古典派 / ロマン派 / 印象主義以降                              |
| binary, ternary, rondo form / theme and variations / sonata    | 二部形式・三部形式・ロンド形式 / 主題と変奏 / ソナタ形式                 |

Keys in titles follow Japanese editions: ハ長調, ト長調. Middle C is 中央C (中央ド with do re mi). Scale names on the Scales
page keep the letters (`D長音階`, `G♯和声的短音階`), not ニ長音階.

## Korean (`ko`)

Polite 해요체 in every sentence (~해요, ~하세요, ~할 수 있어요); labels, buttons and table headers
are nouns or short forms (설정, 시작, 다시 하기, 끔/켬). Korean runs long: keep controls short.

- Standard word spacing; counters attach to the number (`{n}장`, `{n}곡`, `{n}회`, `{n}ms`).
- No particle that depends on 받침 right after a placeholder (`{title}을(를)`): rephrase instead.
- Latin punctuation; quotes “ ”; 「 」 for books and collections; `, ` for lists; ranges with `–`.
- Bars as `마디 {n}` in labels, `{m}마디 중 {n}마디` in counts.

| English                                                        | ko                                                                   |
| -------------------------------------------------------------- | -------------------------------------------------------------------- |
| Read (the feature and its page)                                | 악보 읽기                                                            |
| grand staff / staff                                            | 큰보표 / 보표 (오선보 for the heatmap view)                          |
| treble staff / bass staff                                      | 높은음자리표 / 낮은음자리표                                          |
| ledger lines / sharps and flats                                | 덧줄 / 올림표와 내림표                                               |
| bar / right, left, both hands                                  | 마디 / 오른손·왼손·양손                                              |
| sustain pedal / metronome / count-in                           | 댐퍼 페달 / 메트로놈 / 예비 박                                       |
| tap tempo / subdivide / tempo trainer                          | 두드리기 (not 탭, which reads as “tab”) / 세분 / 빠르기 트레이너     |
| time signature / accent / mute                                 | 박자 / 강세 (not 셈여림) / 음소거                                    |
| flashcards / level / mastered                                  | 플래시 카드 / 레벨 / 마스터 완료                                     |
| middle C, middle Do                                            | 가운데 C, 가운데 도 (`가운데 {C}`)                                   |
| wait mode / rhythm mode                                        | 기다리기 모드 / 리듬 모드                                            |
| loop / repeats / volta                                         | 구간 반복 / 도돌이표 / {n}번 괄호                                    |
| run / step                                                     | 연주 ({n}회) / 스텝                                                  |
| weak bars / hesitation / timing                                | 약한 마디 / 망설임 / 타이밍                                          |
| latency calibration / demo                                     | 지연 보정 / 들어 보기                                                |
| built-in piano                                                 | 내장 피아노                                                          |
| import / export                                                | 가져오기 / 내보내기                                                  |
| session list / answers (records)                               | 연습 내역 / 응답 (연습 기록 is the whole log)                        |
| library (built-in pieces)                                      | 기본 곡                                                              |
| Scales (the page) / key (tonic)                                | 스케일 / 으뜸음                                                      |
| major / harmonic, melodic minor                                | 장음계 / 화성 단음계, 가락 단음계                                    |
| chromatic / fingering / loudness                               | 반음계 / 손가락 번호 / 음량                                          |
| arpeggio / contrary motion / focus loop                        | 아르페지오 / 반진행 / 부분 반복                                      |
| free tempo / with the click                                    | 자유 / 클릭에 맞춰                                                   |
| Ear (the page) / question / Hear again                         | 청음 / 문제 / 다시 듣기                                              |
| interval / chord / triad / seventh chord                       | 음정 / 화음 / 3화음 / 7화음                                          |
| minor, major, perfect 2nd … 12th                               | 단, 장, 완전 (단2도, 장3도, 완전5도)                                 |
| tritone / octave / compound interval                           | 트라이톤 (not 증4도: the item is either spelling) / 완전8도 / 겹음정 |
| up / down / together (an interval)                             | 상행 / 하행 / 화성 (동시)                                            |
| major, minor, diminished, augmented triad                      | 장3화음, 단3화음, 감3화음, 증3화음                                   |
| dominant, major, minor, half-diminished 7th                    | 딸림7화음, 장7화음, 단7화음, 반감7화음                               |
| root position / 1st, 2nd inversion / root                      | 기본위치 / 제1전위, 제2전위 / 근음                                   |
| broken / block (a chord)                                       | 펼친 / 동시                                                          |
| Echo (the family) / melody / note 3                            | 선율 / 선율 / 3번째 음                                               |
| step / leap / tonic chord                                      | 순차 진행 / 도약 / 으뜸화음                                          |
| chromatic (neighbour, passing) notes                           | 반음계적인 음                                                        |
| played as (a wrong key)                                        | 친 음은 …                                                            |
| What to read: notes, intervals (Read)                          | 읽을 것: 음표, 음정                                                  |
| key signature / relative minor                                 | 조표 / 나란한조                                                      |
| diminished, minor, perfect, major, aug.                        | 감, 단, 완전, 장, 증 (증2도, 감5도)                                  |
| quality / number (of an interval)                              | 성질 / 도수 (2도–8도)                                                |
| natural notes / double sharp, flat                             | 변화표 없는 음 / 겹올림표, 겹내림표                                  |
| natural sign / 1st inversion (button)                          | 제자리표 / 제1전위                                                   |
| Ear training and theory (Progress)                             | 청음과 이론 카드                                                     |
| what you answer instead / Other                                | 정답 대신 고른 답 / 기타                                             |
| expression / dynamics / balance                                | 표현 / 셈여림 / 성부 균형                                            |
| crescendo / diminuendo / accent (the sign)                     | 크레셴도 / 디미누엔도 / 악센트 (the sign; 강세 stays the beat's)     |
| melody / accompaniment / your runs                             | 선율 / 반주 / 지난 연주                                              |
| articulation / legato / slur                                   | 아티큘레이션 / 레가토 / 이음줄                                       |
| staccato / staccatissimo / tenuto                              | 스타카토 / 스타카티시모 / 테누토                                     |
| pedal change / gap / blur (the pedal)                          | 페달 바꾸기 / 끊김 / 흐려짐                                          |
| una corda / sostenuto pedal                                    | 우나 코르다 / 소스테누토 페달                                        |
| ornament / trill / mordent / inv. mordent                      | 꾸밈음 / 트릴 / 모르덴트 / 역모르덴트                                |
| turn / acciaccatura / appoggiatura                             | 턴 / 짧은 앞꾸밈음 / 긴 앞꾸밈음                                     |
| Rhythm (Read) / cell / In time (group)                         | 리듬 / 리듬꼴 / 박자에 맞춰                                          |
| tie / triplet / syncopation / 6/8                              | 붙임줄 / 셋잇단음표 / 당김음 / 8분의 6박자                           |
| count (1 trip let) / Show the counts                           | 세기 (1 trip let 그대로) / 세는 법 보이기                            |
| tap / pad / extra tap / click                                  | 두드리기 / 패드 / 더 누름 / 클릭                                     |
| Rhythm (Ear) / Tap it back / Choose it                         | 리듬 / 두드려서 답하기 / 골라서 답하기                               |
| rhythm dictation / bar                                         | 리듬 받아쓰기 / 마디                                                 |
| early, late, missed / rush, drag                               | 빠름, 늦음, 놓침 / 앞질러 가다, 처지다                               |
| Sight-reading / fragment / look first                          | 초견 / 곡 / 미리 보기                                                |
| Read ahead (off, on, hard) / Wait (mode)                       | 앞서 읽기 (끔, 켬, 어렵게) / 기다리기                                |
| position (C position) / position shift                         | 포지션 (C 포지션) / 포지션 이동                                      |
| right and in time / wrong / extra                              | 맞게, 박에 맞춰 / 틀림 / 더 누름                                     |
| Harmony (the page) / Chords (its practice)                     | 화성 / 코드                                                          |
| chord symbol / slash chord / lowest (bass)                     | 코드 기호 / 슬래시 코드 / 가장 아래(베이스)                          |
| lead sheet / round / verse, chorus, refrain                    | 리드 시트 / 돌림노래 / 절, 후렴, 후렴                                |
| left hand: as written / from the chord symbols                 | 악보대로 / 코드 기호에서                                             |
| transposing / key / written key                                | 조옮김 / 조 / 원래 조                                                |
| sus2, sus4 / 6, add9 / diminished 7th                          | 서스2, 서스4 / 부가6, 부가9 / 감7화음                                |
| Show the notes (the chord's)                                   | 구성음 보기                                                          |
| Progressions / roman numeral / Left hand                       | 코드 진행 / 로마 숫자 / 왼손(반주 형태)                              |
| Block chords / Root and fifth / Waltz                          | 블록 코드 / 근음과 5음 / 왈츠                                        |
| Alberti bass / Arpeggio up / Stride                            | 알베르티 베이스 / 상행 아르페지오 / 스트라이드                       |
| 12-bar blues                                                   | 12마디 블루스                                                        |
| Cadences / authentic, plagal                                   | 종지 / 정격 종지, 변격 종지                                          |
| half, deceptive (cadence)                                      | 반종지, 거짓 종지                                                    |
| Improvise / backing / Your turn                                | 즉흥 연주 / 반주 / 내 차례                                           |
| chord tone / scale tone / outside                              | 코드 톤 / 스케일 음 / 스케일 밖                                      |
| blues scale / major, minor pentatonic / Dorian                 | 블루스 스케일 / 메이저·마이너 펜타토닉 / 도리안                      |
| call and response / feel: straight, swing                      | 콜 앤드 리스폰스 / 필: 스트레이트, 스윙                              |
| blues shuffle / modal vamp / take (played back)                | 블루스 셔플 / 모달 뱀프 / 테이크                                     |
| technique / five-finger pattern / Hanon No. 3                  | 테크닉 / 5손가락 연습 / 하농 3번                                     |
| block chords / broken chords (the exercises)                   | 동시 화음 / 펼친 화음                                                |
| chord spread / top note (its balance)                          | 화음 어긋남 / 맨 위 음                                               |
| group (of a pattern) / note 4 of each group                    | 묶음 / 각 묶음의 4번째 음                                            |
| repeated notes / trill / double notes, thirds                  | 동음 반복 / 트릴 / 겹음, 3도 겹음                                    |
| octaves / scale in octaves / diminished, dominant 7th arpeggio | 옥타브 / 옥타브 음계 / 감7·딸림7화음 아르페지오                      |
| rate (of a trill) / key up (between repeats)                   | 빠르기 / 건반이 올라온 시간                                          |
| play back (a run) / compare / as written                       | 다시 듣기 / 비교 / 악보대로                                          |
| review (a piece) / due for review / take out of review         | 복습 / 복습할 곡 / 복습에서 빼기                                     |
| memory (mode) / prompt / peek / start anywhere                 | 암보 / 도움 / 살짝 보기 / 아무 데서나 시작                           |
| assignment / teacher / task / checklist / due                  | 과제 / 선생님 / 항목 / 체크리스트 / 마감                             |
| set by me / for me / run (of a task) / session (of a level)    | 내가 낸 과제 / 내가 할 과제 / 회 / 번                                |
| report / keep (a report)                                       | 보고서 / 보관                                                        |
| Tunes (the family) / tune / phrase 3 / the whole tune          | 노래 / 노래 / 악구 3 / 곡 전체                                       |
| in its key / in another key / learnt (a tune)                  | 원래 조로 / 다른 조로 / 익히기                                       |
| today's plan / warm up / hard spots / something new            | 오늘 계획 / 워밍업 / 어려운 부분 / 새로운 것                         |
| play through / in hand (a piece) / Where you are               | 끝까지 치기 / 연습 중 / 현재 위치                                    |
| Start (the page) / starting point / It is heard                | 시작 / 나의 시작점 / 잘 들려요                                       |
| note names (the setting) / Do Re Mi                            | 음이름 / 도 레 미 파 솔 라 시                                        |
| enharmonic / interval inversion / consonance, dissonance       | 딴이름한소리 / 음정의 자리바꿈 / 어울림음정·안어울림음정             |
| circle of fifths / parallel key / closely related keys         | 5도권 / 같은으뜸음조 / 가까운조                                      |
| scale degrees / modulation                                     | 음도(으뜸음·버금딸림음·딸림음·이끈음) / 조바꿈                       |
| barline, double, final / hairpin / fermata                     | 세로줄·겹세로줄·끝세로줄 / 쐐기 기호 / 페르마타(늘임표)              |
| landmark note / brace / stem / flag / beam                     | 기준 음 / 중괄호 / 기둥 / 꼬리 / 꼬리 묶음                           |
| action / capstan / wippen / jack / let-off button              | 액션 / 캡스턴 / 위펜 / 잭 / 렛오프 버튼                              |
| repetition lever / backcheck / damper / soundboard / bridge    | 레피티션 레버 / 백체크 / 댐퍼 / 향판 / 브리지                        |
| Baroque / Classical / Romantic / Impressionism and after       | 바로크 / 고전주의 / 낭만주의 / 인상주의 이후                         |
| binary, ternary, rondo form / theme and variations / sonata    | 두도막·세도막·론도 형식 / 주제와 변주 / 소나타 형식                  |

Keys in titles use letters: G장조, C장조, matching the letter names in the app. Composer names
follow the National Institute of Korean Language: 루트비히 판 베토벤, 요한 제바스티안 바흐.

## German (`de`)

Address the learner as du, in lower case (`du`, `dein`), friendly and direct: short main clauses, the
verb where German puts it, no officialese and no exclamation marks the English does not have. Labels
and buttons are nouns or infinitives (`Einstellungen`, `Weiter`, `Noch einmal hören`), never
`Klicke hier`. German runs a third longer than English: keep controls short, and prefer the short
word to the exact compound.

- Quotes „ “, inside them ‚ ‘; a dash is an en dash with spaces ( – ), ranges are an en dash without
  (`Takte 8–12`); `, ` for lists, no comma before `und`. A space before a unit and before `%`
  (`{n} ms`, `{n} %`). Decimal commas and dates come from `Intl`.
- No gendered address where a neutral word does (`Lehrkraft`, `alle, die üben`).
- Compounds with a product or an abbreviation take a hyphen: MIDI-Keyboard, MusicXML-Datei.

**German note names.** B natural is **H** and B flat is **B**. A sharp adds `-is`, a flat `-es`:
Cis, Dis, Eis, Fis, Gis, Ais, His; Ces, Des, Es, Fes, Ges, As, B. Double: Fisis, Heses, Eses, Asas.
The octave stays the number of scientific pitch notation: H3, B3, Fis4, middle C is C4 (not c′).
`core/noteNames.ts` writes them (the lessons' figures too, through `useLessonNames`), so a note placeholder needs nothing: `{B}` reads H, `{Bb}` reads B.
With do re mi chosen, notes are Do Re Mi Fa Sol La Si, as in English.

`src/i18n/german.test.ts` holds the rules a pattern can check, in the dictionary, the lessons and the
glossary: no English note, key or chord names, no string left in English, the words of the table
below that are easily mixed up. It also fails when a component takes the name of a note or a chord
from the English functions in `core/`. When proofreading settles on a word, add it to its list.

**Keys** are written with a hyphen, major with a capital and minor with a small letter: C-Dur, B-Dur,
H-Dur, Es-Dur, a-Moll, h-Moll, b-Moll, fis-Moll. The app hands `{tonic}` over already in the right
case, so a template is `{tonic}-Dur` or `{tonic}-Moll`.

**Chord symbols** keep their signs, as German lead sheets print them: C, Am, F♯m7, E♭7, G/H, Hm7.
Only the letter B changes: B natural is written **H**, and B flat keeps its sign, **B♭**. So a symbol
never shows a bare B, which readers of the two systems would take for two different chords.
Roman numerals stay as they are.

**Intervals** in shorthand go by the German qualities: k3, g3, r5, ü4, v5 for m3, M3, P5, A4, d5
(`intervalShorthand` in `core/noteNames.ts`), and the same letters, v k r g ü, are the keys that
answer Read's intervals. In its chords, H answers B natural and B answers B flat.

**Computer keys** are named as a German keyboard prints them. The keys are physical, so the English
Y is Z and the English Z is Y (`Y und X wechseln die Oktave`).

| English                                                       | de                                                                                              |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Learn / Play / Read / Ear / Harmony (navigation)              | Lernen / Spielen / Lesen / Gehör / Harmonie                                                     |
| Scales / Pieces / Metronome / Progress / Today                | Tonleitern / Stücke / Metronom / Fortschritt / Heute                                            |
| Assignments / Settings / Practice / Records                   | Aufgaben / Einstellungen / Üben / Aufzeichnungen                                                |
| to practise / practice time / session                         | üben / Übungszeit / Übung (one sitting: Übungseinheit)                                          |
| free play                                                     | Freies Spiel                                                                                    |
| note (written) / note (heard) / key (of the piano)            | Note / Ton / Taste                                                                              |
| piano keyboard / computer keyboard / MIDI keyboard            | Klaviatur / Computertastatur / MIDI-Keyboard                                                    |
| grand staff / staff / treble, bass staff                      | Klaviersystem / Notensystem / Violinsystem, Basssystem                                          |
| treble clef / bass clef                                       | Violinschlüssel / Bassschlüssel                                                                 |
| line / space / ledger line                                    | Linie / Zwischenraum / Hilfslinie                                                               |
| sharp / flat / natural sign (the signs)                       | Kreuz / Be / Auflösungszeichen                                                                  |
| sharps and flats / accidental                                 | Kreuze und Bes / Vorzeichen                                                                     |
| double sharp / double flat                                    | Doppelkreuz / Doppel-Be                                                                         |
| key signature / time signature                                | Vorzeichen (der Tonart) / Taktart                                                               |
| half step / whole step                                        | Halbton (Halbtonschritt) / Ganzton (Ganztonschritt)                                             |
| bar / beat / upbeat / barline                                 | Takt / Schlag (Zählzeit when counted) / Auftakt / Taktstrich                                    |
| right, left, both hands / hands apart, together               | rechte, linke Hand, beide Hände / Hände einzeln, zusammen                                       |
| whole, half, quarter, eighth, sixteenth note / rest           | Ganze, Halbe, Viertel, Achtel, Sechzehntel / Pause                                              |
| dotted / tie / slur / triplet / syncopation                   | punktiert / Haltebogen / Bindebogen / Triole / Synkope                                          |
| pedal: sustain / una corda / sostenuto                        | Haltepedal / Una-corda-Pedal / Sostenuto-Pedal                                                  |
| pedal change / gap / blur                                     | Pedalwechsel / Lücke / Verwischen (verwischt)                                                   |
| metronome / click / count-in                                  | Metronom / Klick / Einzähler (einzählen)                                                        |
| tap tempo / subdivide / tempo trainer                         | Tempo tippen / Unterteilung / Tempotrainer                                                      |
| accented / muted beat                                         | betont / stumm                                                                                  |
| flashcard / level / mastered                                  | Karte / Stufe / gemeistert                                                                      |
| wait mode / rhythm mode / in time                             | Warten / Rhythmus / im Takt                                                                     |
| loop / repeat (sign) / first, second ending                   | Schleife / Wiederholung(szeichen) / Klammer 1, Klammer 2                                        |
| run (of a piece) / step                                       | Durchgang / Schritt                                                                             |
| weak bars / hard spots / hesitation / timing                  | schwache Takte / schwierige Stellen / Zögern / Timing                                           |
| early / late / missed / rush / drag                           | zu früh / zu spät / ausgelassen / eilen / schleppen                                             |
| wrong key / extra / played as                                 | falsche Taste / zusätzlich / gespielt als                                                       |
| latency calibration                                           | Latenz kalibrieren (Latenzkalibrierung)                                                         |
| demo (hear the piece)                                         | Vorspielen                                                                                      |
| built-in piano / sound out through                            | eingebautes Klavier / Tonausgabe über                                                           |
| import / export                                               | importieren (Import) / exportieren (Export)                                                     |
| library (built-in pieces) / score / sheet music               | Bibliothek / Noten (Partitur never) / Noten                                                     |
| key (of a piece) / tonic / root of a chord                    | Tonart / Grundton / Grundton                                                                    |
| major / natural, harmonic, melodic minor                      | Dur / natürliches, harmonisches, melodisches Moll                                               |
| D major / A natural minor / A harmonic minor (a scale)        | D-Dur / a-Moll natürlich / a-Moll harmonisch                                                    |
| chromatic scale / arpeggio / broken chord                     | chromatische Tonleiter / Arpeggio / gebrochener Akkord                                          |
| fingering / thumb under / finger over                         | Fingersatz / Daumenuntersatz / Übersatz                                                         |
| contrary, parallel motion                                     | Gegenbewegung / Parallelbewegung                                                                |
| evenness / timing spread / loudness                           | Gleichmäßigkeit / zeitliche Streuung / Lautstärke                                               |
| focus loop / free tempo / with the click                      | Übeschleife / frei / mit Klick                                                                  |
| Ear training / question / Hear again                          | Gehörbildung / Frage / Noch einmal hören                                                        |
| interval: 2nd … octave, 9th … 12th                            | Sekunde, Terz, Quarte, Quinte, Sexte, Septime, Oktave, None, Dezime, Undezime, Duodezime        |
| minor, major, perfect, diminished, augmented (interval)       | kleine, große, reine, verminderte, übermäßige (all feminine, buttons too)                       |
| tritone / compound interval / inversion of an interval        | Tritonus / zusammengesetztes Intervall / Umkehrung (Komplementärintervall)                      |
| step / skip, leap                                             | Schritt / Sprung                                                                                |
| up / down / together (an interval)                            | aufwärts / abwärts / zusammen                                                                   |
| chord / triad / seventh chord                                 | Akkord / Dreiklang / Septakkord                                                                 |
| major, minor, diminished, augmented triad                     | Durdreiklang, Molldreiklang, verminderter, übermäßiger Dreiklang                                |
| dominant, major, minor, half-diminished, diminished 7th       | Dominantseptakkord, Major-Septakkord, Mollseptakkord, halbverminderter, verminderter Septakkord |
| C major triad on a root (`theory.chordName`)                  | `{chord} auf {root}`: Durdreiklang auf Fis                                                      |
| root position / 1st, 2nd, 3rd inversion                       | Grundstellung / 1., 2., 3. Umkehrung                                                            |
| block / broken (a chord)                                      | gleichzeitig / gebrochen                                                                        |
| tonic, subdominant, dominant / leading note                   | Tonika, Subdominante, Dominante / Leitton                                                       |
| scale degree / relative / parallel key                        | Stufe / Paralleltonart / gleichnamige Tonart (Variante)                                         |
| circle of fifths / enharmonic / transpose / modulation        | Quintenzirkel / enharmonisch / transponieren / Modulation                                       |
| cadence: authentic, plagal, half, deceptive                   | Kadenz: authentischer Schluss, plagaler Schluss, Halbschluss, Trugschluss                       |
| Echo (the family) / melody                                    | Melodien / Melodie                                                                              |
| Tunes (the family) / tune / phrase 3 / the whole tune         | Lieder / Lied / Phrase 3 / das ganze Lied                                                       |
| in its key / in another key / learnt (a tune)                 | in der Originaltonart / in einer anderen Tonart / gelernt                                       |
| rhythm dictation / cell / tap / pad                           | Rhythmusdiktat / Rhythmusmuster / tippen / Feld                                                 |
| counting: 1 & 2 & / 1 e & a / 1 trip let                      | 1 & 2 & / 1 e & e / 1 o le (from Tri-o-le)                                                      |
| Sight-reading / look first / read ahead                       | Blattspiel (vom Blatt spielen) / erst ansehen / vorauslesen                                     |
| C position / position shift                                   | C-Lage / Lagenwechsel                                                                           |
| chord symbol / slash chord / lead sheet                       | Akkordsymbol / Slash-Akkord / Leadsheet                                                         |
| progression / roman numeral / left hand pattern               | Akkordfolge / römische Ziffer / Begleitmuster                                                   |
| sus2, sus4 / 6, add9                                          | Sus2-Akkord, Sus4-Akkord / Sextakkord never: `Akkord mit Sexte`, Add9-Akkord                    |
| block chords / root and fifth / waltz / Alberti bass / stride | Blockakkorde / Grundton und Quinte / Walzer / Alberti-Bass / Stride                             |
| 12-bar blues / backing / Your turn / take                     | 12-taktiger Blues / Begleitung / Du bist dran / Aufnahme                                        |
| chord tone / scale tone / outside                             | Akkordton / Skalenton / außerhalb                                                               |
| blues scale / major, minor pentatonic / Dorian                | Bluestonleiter / Dur-, Mollpentatonik / Dorisch                                                 |
| call and response / feel: straight, swing                     | Ruf und Antwort / Feeling: gerade, Swing                                                        |
| technique / five-finger pattern / Hanon No. 3                 | Technik / Fünftonübung / Hanon Nr. 3                                                            |
| repeated notes / trill / double notes, thirds                 | Tonrepetitionen / Triller / Doppelgriffe, Terzen                                                |
| expression / dynamics / balance / touch                       | Ausdruck / Dynamik / Balance / Anschlag                                                         |
| crescendo, diminuendo / hairpin / accent (the sign)           | Crescendo, Diminuendo / Gabel / Akzent                                                          |
| articulation / legato / staccato / tenuto                     | Artikulation / Legato / Staccato / Tenuto                                                       |
| melody / accompaniment                                        | Melodie / Begleitung                                                                            |
| ornament / trill / mordent / inverted mordent (upper)         | Verzierung / Triller / Mordent / Pralltriller                                                   |
| turn / acciaccatura / appoggiatura / grace note               | Doppelschlag / kurzer Vorschlag / langer Vorschlag / Vorschlagsnote                             |
| play back (a run) / compare / as written                      | wieder anhören / vergleichen / wie notiert                                                      |
| review (a piece) / due for review                             | auffrischen / zum Auffrischen fällig (Wiederholung is the repeat's)                             |
| memory (mode) / prompt / peek / start anywhere                | auswendig / Hilfe / spicken / irgendwo anfangen                                                 |
| assignment / teacher / task / checklist / due                 | Aufgabe / Lehrkraft / Teilaufgabe / Checkliste / fällig                                         |
| report / keep (a report)                                      | Bericht / behalten                                                                              |
| today's plan / warm up / something new / play through         | Plan für heute / Aufwärmen / Etwas Neues / Durchspielen                                         |
| in a row (days, answers)                                      | in Folge                                                                                        |
| Start (the page) / starting point / It is heard               | Los geht’s / Startpunkt / Man hört dich                                                         |
| note names (the setting) / Letters / Do Re Mi                 | Notennamen / Buchstaben / Do Re Mi                                                              |
| landmark note / brace / stem / flag / beam                    | Orientierungsnote / Akkolade / Hals / Fähnchen / Balken                                         |
| fermata / D.C., D.S. / segno / coda                           | Fermate / D.C., D.S. / Segno / Coda                                                             |
| fragment (to sight-read)                                      | Übungsstück                                                                                     |
| scale degrees: 1, 4, 5, 7 / the others                        | Tonika, Subdominante, Dominante, Leitton / 2., 3., 6. Stufe                                     |
| tuning pin / hitch pin / knuckle / toe of the jack            | Stimmwirbel / Anhangstift / Hammerrolle / Auslösearm                                            |
| practice pedal of an upright                                  | Moderator                                                                                       |
| grand piano / upright / hammer / string                       | Flügel / Klavier / Hammer / Saite                                                               |
| action / key / capstan / wippen / jack                        | Mechanik / Taste / Pilote / Hebeglied / Stoßzunge                                               |
| repetition lever / let-off button / backcheck                 | Repetierschenkel / Auslösepuppe / Fänger                                                        |
| damper / soundboard / bridge / escapement                     | Dämpfer / Resonanzboden / Steg / Auslösung                                                      |
| Baroque / Classical / Romantic / Impressionism and after      | Barock / Klassik / Romantik / Impressionismus und danach                                        |
| binary, ternary, rondo form / theme and variations / sonata   | zweiteilige, dreiteilige Form, Rondo / Thema mit Variationen / Sonatenform                      |
| lesson / glossary / term                                      | Lektion / Glossar / Begriff                                                                     |
| hint (with, without the hint)                                 | Hilfe (mit, ohne Hilfe)                                                                         |
| streak / grade {n}                                            | Serie / Stufe {n}                                                                               |
| loudness as a number (velocity)                               | Anschlagstärke                                                                                  |
| W / H (scale steps)                                           | 1 / ½, since G and H are notes                                                                  |
| account / sync / sign in / browser tab                        | Konto / Synchronisierung (synchronisieren) / anmelden / Tab                                     |

Titles of the built-in pieces use the name German players know them by, which for the German
composers is the original: „Aller Anfang ist schwer“, „Hans ohne Sorgen“, „Ode an die Freude“. A key in
a title is written as in the text: Menuett G-Dur, Prélude c-Moll. Opus numbers: `op. 68 Nr. 1`.

## Tempo marks

The Italian tempo marks on the Metronome page (Grave … Prestissimo) stay in Italian in every
language, as printed in scores; `tempo.<name>` is the gloss next to them. Where a language has a
settled name for the mark, the gloss starts with it (zh: 行板, 快板 …), then says how fast it is.

## Built-in pieces

Each piece's title, composer and one-sentence note are in every dictionary
(`library.<id>.title`, `.composer`, `.note`), under the name learners know it by:

| Piece                                 | zh-CN                           | zh-TW                        | ja                                         | ko                               | de                                   |
| ------------------------------------- | ------------------------------- | ---------------------------- | ------------------------------------------ | -------------------------------- | ------------------------------------ |
| Every Beginning Is Hard               | 万事开头难                      | 萬事起頭難                   | はじめは何でもむずかしい                   | 모든 시작은 어렵다               | Aller Anfang ist schwer              |
| Ode to Joy                            | 欢乐颂                          | 快樂頌                       | 歓喜の歌                                   | 환희의 송가                      | Ode an die Freude                    |
| Five-Finger Exercise, Op. 599 No. 11  | 五指练习，作品 599 第 11 首     | 五指練習，作品 599 之 11     | 5指の練習（Op.599-11）                     | 다섯 손가락 연습, Op. 599 No. 11 | Fünftonübung, op. 599 Nr. 11         |
| The Lively Boy                        | 活泼的男孩                      | 活潑的男孩                   | 元気な少年                                 | 명랑한 소년                      | Der muntere Knabe                    |
| Child’s Song, Op. 101 No. 24          | 儿歌，作品 101 第 24 首         | 兒歌，作品 101 之 24         | 子供の歌（バイエル Op.101-24）             | 어린이의 노래, Op. 101 No. 24    | Kinderlied, op. 101 Nr. 24           |
| Carefree Hans                         | 无忧无虑的汉斯                  | 無憂無慮的漢斯               | 気楽なハンス                               | 걱정 없는 한스                   | Hans ohne Sorgen                     |
| I Am So Weak and Ill                  | 我如此虚弱多病                  | 我如此虛弱多病               | わたしは弱り、病んでいる                   | 나는 이토록 지치고 아프네        | Ich bin so matt und krank            |
| To Be Sung at the Cradle              | 摇篮边的歌                      | 搖籃邊的歌                   | ゆりかごのそばで歌う                       | 요람 곁에서 부르는 노래          | Bey der Wiege zu singen              |
| Evening Song, Op. 101 No. 58          | 晚歌，作品 101 第 58 首         | 晚歌，作品 101 之 58         | 夕べの歌（バイエル Op.101-58）             | 저녁 노래, Op. 101 No. 58        | Abendlied, op. 101 Nr. 58            |
| Allegretto in C major, Op. 101 No. 66 | C 大调小快板，作品 101 第 66 首 | C 大調小快板，作品 101 之 66 | アレグレット ハ長調（バイエル Op.101-66）  | 알레그레토 C장조, Op. 101 No. 66 | Allegretto C-Dur, op. 101 Nr. 66     |
| Melody, Op. 68 No. 1                  | 旋律，作品 68 第 1 首           | 旋律，作品 68 之 1           | メロディー（Op.68-1）                      | 멜로디, Op. 68 No. 1             | Melodie, op. 68 Nr. 1                |
| Minuet in G major                     | G 大调小步舞曲                  | G 大調小步舞曲               | メヌエット ト長調                          | 미뉴에트 G장조                   | Menuett G-Dur                        |
| Arabesque, Op. 100 No. 2              | 阿拉伯风格曲                    | 阿拉貝斯克                   | アラベスク                                 | 아라베스크                       | Arabeske, op. 100 Nr. 2              |
| Soldiers' March, Op. 68 No. 2         | 士兵进行曲                      | 士兵進行曲                   | 兵士の行進                                 | 병사의 행진                      | Soldatenmarsch, op. 68 Nr. 2         |
| Für Elise                             | 致爱丽丝                        | 給愛麗絲                     | エリーゼのために                           | 엘리제를 위하여                  | Für Elise (A-Teil)                   |
| Prelude in C major, BWV 846           | C 大调前奏曲                    | C 大調前奏曲                 | 前奏曲 ハ長調                              | 전주곡 C장조                     | Präludium C-Dur, BWV 846             |
| Minuet in G minor                     | G 小调小步舞曲                  | G 小調小步舞曲               | メヌエット ト短調                          | 미뉴에트 G단조                   | Menuett g-Moll                       |
| Musette in D major                    | D 大调风笛舞曲                  | D 大調風笛舞曲               | ミュゼット ニ長調                          | 뮈제트 D장조                     | Musette D-Dur                        |
| La Candeur, Op. 100 No. 1             | 纯洁                            | 純潔                         | 素直な心                                   | 순수 (La Candeur)                | La Candeur, op. 100 Nr. 1            |
| Old French Song, Op. 39 No. 16        | 古老的法国歌曲                  | 古老的法國歌曲               | 古いフランスの歌                           | 옛 프랑스 노래                   | Altfranzösisches Lied, op. 39 Nr. 16 |
| Morning Prayer, Op. 39 No. 1          | 晨祷                            | 晨禱                         | 朝の祈り                                   | 아침 기도                        | Morgengebet, op. 39 Nr. 1            |
| Prelude in C minor, Op. 28 No. 20     | C 小调前奏曲                    | C 小調前奏曲                 | 前奏曲 ハ短調                              | 전주곡 C단조                     | Prélude c-Moll, op. 28 Nr. 20        |
| Gymnopédie No. 1                      | 裸体歌舞第 1 号                 | 裸體歌舞第 1 號              | ジムノペディ第1番                          | 짐노페디 제1번                   | Gymnopédie Nr. 1                     |
| Twinkle, Twinkle, Little Star         | 小星星                          | 小星星                       | きらきら星                                 | 반짝반짝 작은 별                 | Morgen kommt der Weihnachtsmann      |
| Frère Jacques                         | 两只老虎（雅克兄弟）            | 兩隻老虎（雅克兄弟）         | フレール・ジャック                         | 프레르 자크                      | Bruder Jakob                         |
| Row, Row, Row Your Boat               | 划船曲                          | 划船曲                       | こげこげボート                             | 노를 저어라                      | Row, Row, Row Your Boat              |
| Amazing Grace                         | 奇异恩典                        | 奇異恩典                     | アメイジング・グレイス                     | 어메이징 그레이스                | Amazing Grace                        |
| Jingle Bells                          | 铃儿响叮当                      | 鈴兒響叮噹                   | ジングル・ベル                             | 징글벨                           | Jingle Bells                         |
| Oh! Susanna                           | 噢！苏珊娜                      | 噢！蘇珊娜                   | おお、スザンナ                             | 오! 수재너                       | Oh! Susanna                          |
| Auld Lang Syne                        | 友谊地久天长                    | 友誼萬歲                     | オールド・ラング・サイン（蛍の光）         | 올드 랭 사인                     | Auld Lang Syne                       |
| Swing Low, Sweet Chariot              | 轻摇，可爱的马车                | 輕搖，可愛的馬車             | スウィング・ロウ、スウィート・チャリオット | 스윙 로, 스위트 채리엇           | Swing Low, Sweet Chariot             |

The source and licence lines of a built-in piece stay in English: they are provenance, not UI.

## Reporting a problem

Open a [translation issue](https://github.com/ya-luotao/dacapo/issues/new?template=translation.yml)
with the key (or a screenshot), what the UI says and what it should say. Pull requests that fix a
string are welcome; say in the description whether you are a native speaker.
