import type { LevelFamily } from '../core/assignmentRecords.ts';
import type { Locale } from '../i18n/index.ts';

// The basics: short lessons for someone who has never read music, each with figures to play with
// and a little exercise. They are written in English, Simplified Chinese and Traditional Chinese
// (Taiwan's, from the Simplified); the other languages read the English (docs/LEARN.md).

export const LESSON_LANGUAGES = ['en', 'zh-CN', 'zh-TW'] as const;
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
    title: { en: 'Finding your way around the keyboard', 'zh-CN': '认识键盘', 'zh-TW': '認識鍵盤' },
    summary: {
      en: 'Find two black keys together. The white key just to their left is C. Can you find another?',
      'zh-CN': '找到两个一组的黑键，紧挨着它们左边的白键就是 C。还能再找到一个吗？',
      'zh-TW': '找到兩個一組的黑鍵，緊挨著它們左邊的白鍵就是 C。還能再找到一個嗎？',
    },
    minutes: 10,
    ready: true,
    practice: [{ page: 'play' }],
  },
  {
    slug: 'staff',
    title: { en: 'The staff and the clefs', 'zh-CN': '五线谱与谱号', 'zh-TW': '五線譜與譜號' },
    summary: {
      en: 'See how middle C connects the treble and bass staves, then find it on the piano.',
      'zh-CN': '看看中央 C 怎样把高、低音谱表连起来，再到琴上找到它。',
      'zh-TW': '看看中央 C 怎麼把高、低音譜表連起來，再到琴上找到它。',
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
    },
    summary: {
      en: 'Start from a note you know. Does the next note step up, step down or skip a key?',
      'zh-CN': '从一个熟悉的音出发。下一个音是往上走、往下走，还是跳过了一个音？',
      'zh-TW': '從一個熟悉的音出發。下一個音是往上走、往下走，還是跳過了一個音？',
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
    title: { en: 'Rhythm and the beat', 'zh-CN': '节奏与拍子', 'zh-TW': '節奏與拍子' },
    summary: {
      en: 'Tap a steady beat. Count how long to hold each note and when to leave a silence.',
      'zh-CN': '一边打拍子，一边数数每个音要弹几拍，哪里要停几拍。',
      'zh-TW': '一邊打拍子，一邊數數每個音要彈幾拍，哪裡要停幾拍。',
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
    },
    summary: {
      en: 'Play C sharp, then D flat. Why do two different names lead to the same key?',
      'zh-CN': '先弹升 C，再弹降 D。为什么两个名字指的是同一个琴键？',
      'zh-TW': '先彈升 C，再彈降 D。為什麼兩個名字指的是同一個琴鍵？',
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
    },
    summary: {
      en: 'Build a major scale from whole and half steps. Find its sharps or flats in the key signature.',
      'zh-CN': '用全音和半音搭出大调音阶，再从调号里找出哪些音要升降。',
      'zh-TW': '用全音和半音組成大調音階，再從調號裡找出哪些音要升降。',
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
    },
    summary: {
      en: 'Sit comfortably, rest five fingers on five keys and follow the numbers in the score.',
      'zh-CN': '调整好坐姿，五根手指轻放在五个琴键上，跟着谱上的指法数字弹。',
      'zh-TW': '調整好坐姿，五根手指輕放在五個琴鍵上，跟著譜上的指法數字彈。',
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
    },
    summary: {
      en: 'Divide a beat into three equal parts, then try shifting the accent off the beat.',
      'zh-CN': '把一拍均匀分成三份，再试试把重音移到两拍之间。',
      'zh-TW': '把一拍平均分成三份，再試試把重音移到兩拍之間。',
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
    },
    summary: {
      en: 'Play the white keys from C to C, then A to A. Same keys, different home note.',
      'zh-CN': '只弹白键，先从 C 弹到高八度的 C，再从 A 弹到高八度的 A。主音变了，听感呢？',
      'zh-TW': '只彈白鍵，先從 C 彈到高八度的 C，再從 A 彈到高八度的 A。主音變了，聽起來呢？',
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
    },
    summary: {
      en: 'Play a phrase smoothly, then in short, light notes. Bring out the melody over the chords.',
      'zh-CN': '同一句旋律，先连起来弹，再用轻巧的跳音弹。加上和弦后，让旋律依然清晰。',
      'zh-TW': '同一句旋律，先連起來彈，再用輕巧的斷奏彈。加上和弦後，讓旋律依然清晰。',
    },
    minutes: 18,
    ready: true,
    // Its dynamics are judged.
    practice: [{ piece: 'schumann-soldiers-march' }],
  },
  {
    slug: 'pedals',
    title: { en: 'The pedals', 'zh-CN': '踏板', 'zh-TW': '踏板' },
    summary: {
      en: 'Change the sustain pedal just after each new chord. Listen for a clear, connected sound.',
      'zh-CN': '弹下新和弦后，马上松开延音踏板再踩下。听听两个和弦能不能连得清楚又自然。',
      'zh-TW': '彈下新和弦後，馬上放開延音踏板再踩下。聽聽兩個和弦能不能連得清楚又自然。',
    },
    minutes: 15,
    ready: true,
    // Its pedal marks are judged.
    practice: [{ piece: 'beethoven-fur-elise' }, { page: 'play' }],
  },
  {
    slug: 'ornaments',
    title: { en: 'Ornaments', 'zh-CN': '装饰音', 'zh-TW': '裝飾音' },
    summary: {
      en: 'Turn a tiny sign above a note into a trill, a turn or a quick visit to a neighbouring key.',
      'zh-CN': '把音符上方的小记号拆成一串音，慢慢弹出波音、回音和颤音。',
      'zh-TW': '把音符上方的小記號拆成一串音，慢慢彈出漣音、迴音和顫音。',
    },
    minutes: 15,
    ready: true,
    practice: [{ piece: 'petzold-minuet-in-g' }],
  },
  {
    slug: 'chords',
    title: { en: 'Chords and harmony', 'zh-CN': '和弦与和声', 'zh-TW': '和弦與和聲' },
    summary: {
      en: 'Play C, E and G together. Move the bottom note up an octave to hear your first inversion.',
      'zh-CN': '同时弹响 C、E、G。把最低音 C 移高一个八度，听听和弦转位的效果。',
      'zh-TW': '同時彈響 C、E、G。把最低音 C 移高一個八度，聽聽和弦轉位的效果。',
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
    title: { en: 'Practising well', 'zh-CN': '怎样练琴', 'zh-TW': '怎麼練琴' },
    summary: {
      en: 'Isolate two tricky bars. Slow them down, practise one hand at a time, then put them back in the phrase.',
      'zh-CN': '挑出最容易卡住的两小节，放慢速度，左右手分开练，再放回原来的乐句里弹。',
      'zh-TW': '挑出最容易卡住的兩小節，放慢速度，左右手分開練，再放回原來的樂句裡彈。',
    },
    minutes: 15,
    ready: true,
    practice: [{ piece: 'inHand' }],
  },
  {
    slug: 'styles',
    title: { en: 'Styles and forms', 'zh-CN': '风格与曲式', 'zh-TW': '風格與曲式' },
    summary: {
      en: 'Listen for a familiar phrase coming back. What stays the same, and what has changed?',
      'zh-CN': '听听熟悉的乐句什么时候再次出现。哪些地方没变，哪些地方换了个弹法？',
      'zh-TW': '聽聽熟悉的樂句什麼時候再次出現。哪些地方沒變，哪些地方換了個彈法？',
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
    title: { en: 'Inside the piano', 'zh-CN': '钢琴里面是什么样的', 'zh-TW': '鋼琴裡面是什麼樣子' },
    summary: {
      en: 'What happens between your finger and the string: the hammer, the jack that lets it fly, the damper, and why only the speed of your press counts.',
      'zh-CN':
        '从手指到琴弦之间发生了什么：琴槌、让它飞出去的顶杆、制音器，以及为什么只有按键的速度才算数。',
      'zh-TW':
        '從手指到琴弦之間發生了什麼：琴槌、讓它飛出去的頂桿、制音器，以及為什麼只有按鍵的速度才算數。',
    },
    minutes: 8,
    ready: true,
    practice: [{ page: 'play' }],
  },
];

/**
 * The language a lesson is read in: Simplified Chinese for zh-CN, Traditional Chinese for zh-TW,
 * English otherwise.
 */
export function lessonLanguage(locale: Locale): LessonLanguage {
  return locale === 'zh-CN' || locale === 'zh-TW' ? locale : 'en';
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
