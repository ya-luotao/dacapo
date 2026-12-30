import type { LevelFamily } from '../core/assignmentRecords.ts';
import type { Locale } from '../i18n/index.ts';

// The basics: short lessons for someone who has never read music, each with figures to play with
// and a little exercise. Written in all six languages of the app (docs/LEARN.md).

export const LESSON_LANGUAGES = ['en', 'zh-CN', 'zh-TW', 'ja', 'ko', 'de'] as const;
export type LessonLanguage = (typeof LESSON_LANGUAGES)[number];

/**
 * Which level of a family a lesson leads to: the one its page suggests when the lesson is read,
 * or the first level with what the lesson is about — sharps and flats (Read's notes), dotted
 * notes or ties (Read's rhythm; once that level is mastered, the level suggested), minor keys
 * (the key signatures).
 */
export type LessonLevel = 'suggested' | 'sharps' | 'dotted' | 'minor';

/**
 * Where to practise what a lesson teaches (docs/LEARN.md, "Practise it goes to the thing
 * itself"): a page as it is; a level of a family of Read, Ear or Harmony; a scale, by its
 * exercise key or `next` for the next rung of the ladder; a piece of the library, by its id or
 * `inHand` for the piece in hand (else the next piece). Plain data: it is resolved against how
 * far the reader has got when the lesson is read (`core/lessonLinks.ts`).
 */
export type LessonPractice =
  | { page: 'play' | 'metronome' | 'pieces' }
  | { family: LevelFamily; level: LessonLevel }
  | { scale: string }
  | { piece: string };

export interface LessonInfo {
  slug: string;
  title: Readonly<Record<LessonLanguage, string>>;
  summary: Readonly<Record<LessonLanguage, string>>;
  /** Minutes to read it and do the exercises. */
  minutes: number;
  /** False while a lesson is planned but not written: listed, not opened. */
  ready: boolean;
  /** Where to practise what it teaches: one link or two, the first the main one. */
  practice: readonly LessonPractice[];
}

export const LESSONS: readonly LessonInfo[] = [
  {
    slug: 'keyboard',
    title: {
      en: 'Finding your way around the keyboard',
      'zh-CN': '认识键盘',
      'zh-TW': '認識鍵盤',
      ja: '鍵盤の並びを覚える',
      ko: '건반 익히기',
      de: 'Orientierung auf der Klaviatur',
    },
    summary: {
      en: 'Find two black keys together. The white key just to their left is C. Can you find another?',
      'zh-CN': '找到两个一组的黑键，紧挨着它们左边的白键就是 C。还能再找到一个吗？',
      'zh-TW': '找到兩個一組的黑鍵，緊挨著它們左邊的白鍵就是 C。還能再找到一個嗎？',
      ja: '黒鍵2つ組のすぐ左隣の白鍵がCです。別の場所のCも見つけられますか？',
      ko: '검은건반 두 개 묶음 바로 왼쪽 흰건반이 C예요. 다른 자리의 C도 찾을 수 있나요?',
      de: 'Such eine Zweiergruppe schwarzer Tasten. Die weiße Taste gleich links davon ist ein C. Findest du noch eins?',
    },
    minutes: 10,
    ready: true,
    practice: [{ page: 'play' }],
  },
  {
    slug: 'staff',
    title: {
      en: 'The staff and the clefs',
      'zh-CN': '五线谱与谱号',
      'zh-TW': '五線譜與譜號',
      ja: '五線と音部記号',
      ko: '오선과 음자리표',
      de: 'Notensystem und Notenschlüssel',
    },
    summary: {
      en: 'See how middle C connects the treble and bass staves, then find it on the piano.',
      'zh-CN': '看看中央 C 怎样把高、低音谱表连起来，再到琴上找到它。',
      'zh-TW': '看看中央 C 怎麼把高、低音譜表連起來，再到琴上找到它。',
      ja: '中央Cがト音記号とヘ音記号の譜表をどうつなぐのかを見て、鍵盤で見つけてみましょう。',
      ko: '가운데 C가 높은음자리표와 낮은음자리표를 어떻게 이어 주는지 보고 건반에서 찾아보세요.',
      de: 'Sieh dir an, wie das mittlere C Violin- und Basssystem verbindet, und such es dann auf dem Klavier.',
    },
    minutes: 15,
    ready: true,
    practice: [{ family: 'notes', level: 'suggested' }],
  },
  {
    slug: 'landmarks',
    title: {
      en: 'Landmark notes and intervals',
      'zh-CN': '地标音与音程读谱',
      'zh-TW': '地標音與音程讀譜',
      ja: '目印の音と音程で読む',
      ko: '기준 음과 음정으로 읽기',
      de: 'Orientierungsnoten und Intervalle',
    },
    summary: {
      en: 'Start from a note you know. Does the next note step up, step down or skip a key?',
      'zh-CN': '从一个熟悉的音出发。下一个音是往上走、往下走，还是跳过了一个音？',
      'zh-TW': '從一個熟悉的音出發。下一個音是往上走、往下走，還是跳過了一個音？',
      ja: 'よく知る音から出発しましょう。次の音は1つ上か、1つ下か、それとも1音跳んでいますか？',
      ko: '이미 아는 음에서 출발하세요. 다음 음은 한 걸음 위인가요, 아래인가요, 아니면 건너뛰었나요?',
      de: 'Geh von einer Note aus, die du kennst. Liegt die nächste einen Schritt höher, einen Schritt tiefer oder überspringt sie eine Taste?',
    },
    minutes: 12,
    ready: true,
    practice: [
      { family: 'notes', level: 'suggested' },
      { family: 'readInterval', level: 'suggested' },
    ],
  },
  {
    slug: 'rhythm',
    title: {
      en: 'Rhythm and the beat',
      'zh-CN': '节奏与拍子',
      'zh-TW': '節奏與拍子',
      ja: 'リズムと拍',
      ko: '리듬과 박',
      de: 'Rhythmus und Grundschlag',
    },
    summary: {
      en: 'Tap a steady beat. Count how long to hold each note and when to leave a silence.',
      'zh-CN': '一边打拍子，一边数数每个音要弹几拍，哪里要停几拍。',
      'zh-TW': '一邊打拍子，一邊數數每個音要彈幾拍，哪裡要停幾拍。',
      ja: '一定の拍を刻みながら、音符を何拍伸ばし、どこで休むかを数えてみましょう。',
      ko: '일정한 박을 세며 각 음을 얼마나 길게 유지하고 언제 쉴지 익혀 보세요.',
      de: 'Tippe einen gleichmäßigen Schlag. Zähle mit, wie lange du jede Note hältst und wann Stille ist.',
    },
    minutes: 15,
    ready: true,
    practice: [{ family: 'rhythm', level: 'suggested' }, { page: 'metronome' }],
  },
  {
    slug: 'sharps-and-flats',
    title: {
      en: 'Sharps, flats, whole and half steps',
      'zh-CN': '升降号、全音与半音',
      'zh-TW': '升降記號、全音與半音',
      ja: 'シャープ・フラットと全音・半音',
      ko: '올림표·내림표와 온음·반음',
      de: 'Kreuze, Bes, Ganz- und Halbtöne',
    },
    summary: {
      en: 'Play C sharp, then D flat. Why do two different names lead to the same key?',
      'zh-CN': '先弹升 C，再弹降 D。为什么两个名字指的是同一个琴键？',
      'zh-TW': '先彈升 C，再彈降 D。為什麼兩個名字指的是同一個琴鍵？',
      ja: 'C♯、次にD♭を弾いてみてください。なぜ2つの名前が同じ1つの鍵盤を指すのでしょう？',
      ko: 'C♯을 치고 D♭을 쳐 보세요. 왜 서로 다른 두 이름이 같은 건반을 가리킬까요?',
      de: 'Spiele Cis, dann Des. Warum führen zwei verschiedene Namen zur selben Taste?',
    },
    minutes: 12,
    ready: true,
    practice: [{ family: 'notes', level: 'sharps' }],
  },
  {
    slug: 'major-scale',
    title: {
      en: 'The major scale and key signatures',
      'zh-CN': '大调音阶与调号',
      'zh-TW': '大調音階與調號',
      ja: '長音階と調号',
      ko: '장음계와 조표',
      de: 'Die Durtonleiter und ihre Vorzeichen',
    },
    summary: {
      en: 'Build a major scale from whole and half steps. Find its sharps or flats in the key signature.',
      'zh-CN': '用全音和半音搭出大调音阶，再从调号里找出哪些音要升降。',
      'zh-TW': '用全音和半音組成大調音階，再從調號裡找出哪些音要升降。',
      ja: '全音と半音から長音階を組み立て、調号からどの音にシャープやフラットがつくか読み取ります。',
      ko: '온음과 반음으로 장음계를 만들고, 조표에서 어떤 음에 올림표나 내림표가 붙는지 찾아보세요.',
      de: 'Bau eine Durtonleiter aus Ganz- und Halbtönen. Ihre Kreuze oder Bes findest du in den Vorzeichen am Zeilenanfang.',
    },
    minutes: 15,
    ready: true,
    practice: [{ scale: 'next' }, { family: 'keySignature', level: 'suggested' }],
  },
  {
    slug: 'posture',
    title: {
      en: 'Posture, hand shape and fingering',
      'zh-CN': '坐姿、手型与指法',
      'zh-TW': '坐姿、手型與指法',
      ja: '座り方・手の形・指番号',
      ko: '자세, 손 모양, 손가락 번호',
      de: 'Haltung, Handform und Fingersatz',
    },
    summary: {
      en: 'Sit comfortably, rest five fingers on five keys and follow the numbers in the score.',
      'zh-CN': '调整好坐姿，五根手指轻放在五个琴键上，跟着谱上的指法数字弹。',
      'zh-TW': '調整好坐姿，五根手指輕放在五個琴鍵上，跟著譜上的指法數字彈。',
      ja: '楽な姿勢で座り、5本の指を5つの鍵盤に並べて、楽譜の指番号どおりに弾いてみましょう。',
      ko: '편안하게 앉아 다섯 손가락을 다섯 건반에 올리고 악보의 손가락 번호를 따라 쳐 보세요.',
      de: 'Setz dich bequem hin, leg fünf Finger auf fünf Tasten und folge den Zahlen in den Noten.',
    },
    minutes: 10,
    ready: true,
    practice: [{ scale: 'majorFiveFinger:C:1:right' }, { page: 'play' }],
  },
  {
    slug: 'rhythm-2',
    title: {
      en: 'Dots, ties, triplets and syncopation',
      'zh-CN': '附点、延音线、三连音与切分音',
      'zh-TW': '附點、連結線、三連音與切分音',
      ja: '付点・タイ・3連符・シンコペーション',
      ko: '점음표, 붙임줄, 셋잇단음표, 당김음',
      de: 'Punktierungen, Haltebögen, Triolen und Synkopen',
    },
    summary: {
      en: 'Divide a beat into three equal parts, then try shifting the accent off the beat.',
      'zh-CN': '把一拍均匀分成三份，再试试把重音移到两拍之间。',
      'zh-TW': '把一拍平均分成三份，再試試把重音移到兩拍之間。',
      ja: '1拍を均等に3つに分けたり、アクセントを拍の裏へずらしたりして弾いてみましょう。',
      ko: '한 박을 고르게 셋으로 나누어 보고, 강세를 박 사이로 옮기는 리듬도 쳐 보세요.',
      de: 'Teile einen Schlag in drei gleiche Teile. Dann versuch, die Betonung zwischen die Schläge zu verschieben.',
    },
    minutes: 20,
    ready: true,
    practice: [{ family: 'rhythm', level: 'dotted' }],
  },
  {
    slug: 'minor-keys',
    title: {
      en: 'Minor scales and minor keys',
      'zh-CN': '小调音阶与小调',
      'zh-TW': '小調音階與小調',
      ja: '短音階と短調',
      ko: '단음계와 단조',
      de: 'Molltonleitern und Molltonarten',
    },
    summary: {
      en: 'Play the white keys from C to C, then A to A. Same keys, different home note.',
      'zh-CN': '只弹白键，先从 C 弹到高八度的 C，再从 A 弹到高八度的 A。主音变了，听感呢？',
      'zh-TW': '只彈白鍵，先從 C 彈到高八度的 C，再從 A 彈到高八度的 A。主音變了，聽起來呢？',
      ja: '白鍵だけでCからC、次にAからAまで弾いてみてください。同じ鍵盤でも主音が変わると響きはどう変わりますか？',
      ko: '흰건반만 C에서 C까지, 다음에는 A에서 A까지 쳐 보세요. 같은 건반인데 중심 음이 바뀌면 어떻게 들릴까요?',
      de: 'Spiele die weißen Tasten von C bis C, dann von A bis A. Dieselben Tasten, ein anderer Grundton.',
    },
    minutes: 18,
    ready: true,
    practice: [{ scale: 'harmonicMinor:A:1:right' }, { family: 'keySignature', level: 'minor' }],
  },
  {
    slug: 'dynamics',
    title: {
      en: 'Loud and soft, joined and detached',
      'zh-CN': '强弱与奏法',
      'zh-TW': '強弱與奏法',
      ja: '強弱とアーティキュレーション',
      ko: '셈여림과 아티큘레이션',
      de: 'Laut und leise, gebunden und getrennt',
    },
    summary: {
      en: 'Play a phrase smoothly, then in short, light notes. Bring out the melody over the chords.',
      'zh-CN': '同一句旋律，先连起来弹，再用轻巧的跳音弹。加上和弦后，让旋律依然清晰。',
      'zh-TW': '同一句旋律，先連起來彈，再用輕巧的斷奏彈。加上和弦後，讓旋律依然清晰。',
      ja: '同じフレーズをなめらかに、次に軽やかなスタッカートで弾き、和音の上に旋律を浮かび上がらせます。',
      ko: '한 악구를 매끄럽게 이어 치고 가볍게 끊어 쳐 보세요. 화음 위로 선율을 또렷하게 살려 봐요.',
      de: 'Spiele eine Phrase schön gebunden, dann mit kurzen, leichten Tönen. Lass die Melodie über den Akkorden hervortreten.',
    },
    minutes: 18,
    ready: true,
    // Its dynamics are judged.
    practice: [{ piece: 'schumann-soldiers-march' }],
  },
  {
    slug: 'pedals',
    title: {
      en: 'The pedals',
      'zh-CN': '踏板',
      'zh-TW': '踏板',
      ja: 'ペダル',
      ko: '페달',
      de: 'Die Pedale',
    },
    summary: {
      en: 'Change the sustain pedal just after each new chord. Listen for a clear, connected sound.',
      'zh-CN': '弹下新和弦后，马上松开延音踏板再踩下。听听两个和弦能不能连得清楚又自然。',
      'zh-TW': '彈下新和弦後，馬上放開延音踏板再踩下。聽聽兩個和弦能不能連得清楚又自然。',
      ja: '新しい和音を弾いた直後にダンパーペダルを踏みかえ、途切れも濁りもないつながりを聴き分けましょう。',
      ko: '새 화음을 친 직후에 댐퍼 페달을 바꿔 밟아 보세요. 끊기지도 흐려지지도 않는 깨끗한 연결을 들어 봐요.',
      de: 'Wechsle das Haltepedal immer kurz nach dem neuen Akkord. Achte auf einen klaren, gebundenen Klang.',
    },
    minutes: 15,
    ready: true,
    // Its pedal marks are judged.
    practice: [{ piece: 'beethoven-fur-elise' }, { page: 'play' }],
  },
  {
    slug: 'ornaments',
    title: {
      en: 'Ornaments',
      'zh-CN': '装饰音',
      'zh-TW': '裝飾音',
      ja: '装飾音',
      ko: '꾸밈음',
      de: 'Verzierungen',
    },
    summary: {
      en: 'Turn a tiny sign above a note into a trill, a turn or a quick visit to a neighbouring key.',
      'zh-CN': '把音符上方的小记号拆成一串音，慢慢弹出波音、回音和颤音。',
      'zh-TW': '把音符上方的小記號拆成一串音，慢慢彈出漣音、迴音和顫音。',
      ja: '音符の上の小さな記号を展開し、モルデント、ターン、トリルをゆっくり均等に弾いてみましょう。',
      ko: '음표 위의 작은 기호를 풀어 모르덴트, 턴, 트릴을 천천히 고르게 연주해 보세요.',
      de: 'Mach aus einem winzigen Zeichen über einer Note einen Triller, einen Doppelschlag oder einen schnellen Abstecher zur Nachbartaste.',
    },
    minutes: 15,
    ready: true,
    practice: [{ piece: 'petzold-minuet-in-g' }],
  },
  {
    slug: 'chords',
    title: {
      en: 'Chords and harmony',
      'zh-CN': '和弦与和声',
      'zh-TW': '和弦與和聲',
      ja: '和音と和声',
      ko: '화음과 화성',
      de: 'Akkorde und Harmonie',
    },
    summary: {
      en: 'Play C, E and G together. Move the bottom note up an octave to hear your first inversion.',
      'zh-CN': '同时弹响 C、E、G。把最低音 C 移高一个八度，听听和弦转位的效果。',
      'zh-TW': '同時彈響 C、E、G。把最低音 C 移高一個八度，聽聽和弦轉位的效果。',
      ja: 'C・E・Gを同時に弾き、いちばん下のCを1オクターブ上げて第1転回形の響きを聴いてみましょう。',
      ko: 'C, E, G를 함께 치고 맨 아래 음을 한 옥타브 올려 제1전위의 울림을 들어 보세요.',
      de: 'Spiele C, E und G zusammen. Leg den untersten Ton eine Oktave höher und hör dir deine erste Umkehrung an.',
    },
    minutes: 20,
    ready: true,
    practice: [
      { family: 'chordSymbol', level: 'suggested' },
      { family: 'chord', level: 'suggested' },
    ],
  },
  {
    slug: 'practising',
    title: {
      en: 'Practising well',
      'zh-CN': '怎样练琴',
      'zh-TW': '怎麼練琴',
      ja: '上手な練習法',
      ko: '효과적으로 연습하기',
      de: 'Richtig üben',
    },
    summary: {
      en: 'Isolate two tricky bars. Slow them down, practise one hand at a time, then put them back in the phrase.',
      'zh-CN': '挑出最容易卡住的两小节，放慢速度，左右手分开练，再放回原来的乐句里弹。',
      'zh-TW': '挑出最容易卡住的兩小節，放慢速度，左右手分開練，再放回原來的樂句裡彈。',
      ja: 'つまずく2小節だけを取り出し、ゆっくり片手ずつ練習してからフレーズ全体へ戻します。',
      ko: '자꾸 막히는 두 마디만 떼어 천천히 한 손씩 익힌 뒤 원래 악구로 되돌려 이어 보세요.',
      de: 'Nimm dir zwei knifflige Takte heraus. Spiele sie langsam, jede Hand für sich, und setz sie dann wieder in die Phrase ein.',
    },
    minutes: 15,
    ready: true,
    practice: [{ piece: 'inHand' }],
  },
  {
    slug: 'styles',
    title: {
      en: 'Styles and forms',
      'zh-CN': '风格与曲式',
      'zh-TW': '風格與曲式',
      ja: '時代様式と曲式',
      ko: '시대 양식과 형식',
      de: 'Stile und Formen',
    },
    summary: {
      en: 'Listen for a familiar phrase coming back. What stays the same, and what has changed?',
      'zh-CN': '听听熟悉的乐句什么时候再次出现。哪些地方没变，哪些地方换了个弹法？',
      'zh-TW': '聽聽熟悉的樂句什麼時候再次出現。哪些地方沒變，哪些地方換了個彈法？',
      ja: '馴染みのあるフレーズがいつ戻ってくるか聴き分けましょう。何が変わらず、どこが変わっていますか？',
      ko: '익숙한 악구가 언제 다시 돌아오는지 들어 보세요. 무엇이 그대로이고 무엇이 달라졌나요?',
      de: 'Achte darauf, wann eine vertraute Phrase wiederkommt. Was bleibt gleich, und was hat sich verändert?',
    },
    minutes: 18,
    ready: true,
    practice: [{ page: 'pieces' }],
  },
];

/**
 * Pages beside the lessons: read like one (the same page, contents and languages) but not
 * numbered, nor in the lessons' order.
 */
export const EXTRAS: readonly LessonInfo[] = [
  {
    slug: 'inside',
    title: {
      en: 'Inside the piano',
      'zh-CN': '钢琴里面是什么样的',
      'zh-TW': '鋼琴裡面是什麼樣子',
      ja: 'ピアノの中はどうなっている？',
      ko: '피아노 안은 어떻게 생겼을까',
      de: 'Das Innenleben des Klaviers',
    },
    summary: {
      en: 'What happens between your finger and the string: the hammer, the jack that lets it fly, the damper, and why only the speed of your press counts.',
      'zh-CN':
        '从手指到琴弦之间发生了什么：琴槌、让它飞出去的顶杆、制音器，以及为什么只有按键的速度才算数。',
      'zh-TW':
        '從手指到琴弦之間發生了什麼：琴槌、讓它飛出去的頂桿、制音器，以及為什麼只有按鍵的速度才算數。',
      ja: '指先から弦までのあいだで何が起きているか――ハンマー、それを解き放つジャック、ダンパー、そして鍵盤を押す速さだけが音量を決める理由。',
      ko: '손가락과 현 사이에서 벌어지는 일: 해머, 해머를 놓아주는 잭, 댐퍼, 그리고 건반을 누르는 속도만이 음량을 결정하는 이유.',
      de: 'Was zwischen deinem Finger und der Saite passiert: der Hammer, die Stoßzunge, die ihn fliegen lässt, der Dämpfer, und warum allein zählt, wie schnell du die Taste drückst.',
    },
    minutes: 8,
    ready: true,
    practice: [{ page: 'play' }],
  },
];

/** The language a lesson is read in: every language the app supports has its own lessons. */
export function lessonLanguage(locale: Locale): LessonLanguage {
  return locale;
}

export function lessonBySlug(slug: string): LessonInfo | undefined {
  return LESSONS.find((lesson) => lesson.slug === slug) ?? EXTRAS.find((e) => e.slug === slug);
}

export function isExtra(slug: string): boolean {
  return EXTRAS.some((e) => e.slug === slug);
}

/** The next and the previous lesson that can be opened. */
export function neighbours(slug: string): { previous?: LessonInfo; next?: LessonInfo } {
  const ready = LESSONS.filter((lesson) => lesson.ready);
  const at = ready.findIndex((lesson) => lesson.slug === slug);
  if (at < 0) return {};
  return { previous: ready[at - 1], next: ready[at + 1] };
}
