import { ChoiceQuiz } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { StaffQuiz, type Card } from '../staffFigures.tsx';
import { IntervalCard, IntervalExplorer, LandmarkMap } from '../theoryFigures.tsx';

const LANDMARK_CARDS: readonly Card[] = [
  { pitch: 'G4', clef: 'treble' },
  { pitch: 'F3', clef: 'bass' },
  { pitch: 'C5', clef: 'treble' },
  { pitch: 'C4', clef: 'bass' },
  { pitch: 'C3', clef: 'bass' },
  { pitch: 'C6', clef: 'treble' },
  { pitch: 'C4', clef: 'treble' },
  { pitch: 'C2', clef: 'bass' },
];

const NEIGHBOUR_CARDS: readonly Card[] = [
  { pitch: 'D4', clef: 'treble' },
  { pitch: 'B4', clef: 'treble' },
  { pitch: 'E3', clef: 'bass' },
  { pitch: 'A4', clef: 'treble' },
  { pitch: 'G3', clef: 'bass' },
  { pitch: 'D5', clef: 'treble' },
  { pitch: 'B2', clef: 'bass' },
  { pitch: 'E4', clef: 'treble' },
];

const OPTIONS = ['2度', '3度', '4度', '5度', 'オクターブ'];
const PAIRS: readonly [string, string, number][] = [
  ['E4', 'F4', 0],
  ['G4', 'B4', 1],
  ['C4', 'G4', 3],
  ['A4', 'B4', 0],
  ['D4', 'F4', 1],
  ['E4', 'A4', 2],
  ['F4', 'C5', 3],
  ['C4', 'C5', 4],
];
const MIDI: Record<string, number> = {
  C4: 60,
  D4: 62,
  E4: 64,
  F4: 65,
  G4: 67,
  A4: 69,
  B4: 71,
  C5: 72,
};

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        毎回いちばん下の線から数えていると時間がかかり、なかなか速くなりません。譜読みが速い人は別の見方をしています。ひと目でわかる目印の音をいくつか覚えておき、ほかの音はいちばん近い目印からどれだけ隣か・跳んでいるかで読み取るのです。
      </p>

      <Section id="landmarks" title="ひと目でわかる目印の音">
        <p>これらが目印の音（ランドマーク）です。考えずにすぐわかるまで覚えましょう。</p>
        <ul>
          <li>
            <strong>中央C</strong>（C4）：2段の五線のあいだにある加線の上。
          </li>
          <li>
            <strong>ト音記号のG</strong>（G4）：ト音記号の渦が囲む第2線。
          </li>
          <li>
            <strong>ヘ音記号のF</strong>（F3）：ヘ音記号の2つの点に挟まれた第4線。
          </li>
          <li>
            <strong>高い方のC</strong>（C5）：ト音記号の第3間、そして<strong>低い方のC</strong>
            （C3）：ヘ音記号の第2間。
          </li>
          <li>
            <strong>さらに高いC</strong>（C6）：ト音記号の上第2加線、そして
            <strong>さらに低いC</strong>（C2）：ヘ音記号の下第2加線。
          </li>
        </ul>
        <Plate
          wide
          caption="7つの目印の音です。選ぶと音が鳴り、対応する鍵盤が光ります。5つのCはC2からC6まで1オクターブおきに並びます。"
        >
          <LandmarkMap label="大譜表上の目印の音" />
        </Plate>
        <Aside title="鏡合わせの配置">
          <p>
            C5とC3は中央Cから上下にまったく同じ距離にあります。中央Cから外へ向かって間を数えると、どちらも自分の五線の3つ目の間です（ト音記号は下から3つ目、ヘ音記号は上から3つ目）。ペアで覚えると忘れにくくなります。
          </p>
        </Aside>
      </Section>

      <Section id="intervals" title="順次進行と跳躍">
        <p>
          2つの音の距離を<strong>音程</strong>
          と呼びます。両端を含めて音名の文字数を数えます。CからDは2度、CからEは3度、CからGは5度、Cから次のCはオクターブです。
        </p>
        <p>五線の上では、音名を言わなくても音程の形だけで見分けられます。</p>
        <ul>
          <li>
            <strong>2度</strong>は<strong>順次進行（隣り合う音）</strong>
            ：線からすぐ隣の間、または間からすぐ隣の線へ動きます。鍵盤では隣の白鍵です。
          </li>
          <li>
            <strong>3度</strong>は<strong>1つ飛ばし（跳躍）</strong>
            ：線から次の線、または間から次の間へ移ります。白鍵を1つ飛ばします。
          </li>
          <li>
            奇数の音程（3度・5度）は「線から線」「間から間」と同じ側に収まり、偶数の音程（2度・4度・オクターブ）は「線から間」「間から線」と切り替わります。
          </li>
        </ul>
        <Plate caption="音程を選んで聴いてみましょう。「別の例」を押すと2音の位置が変わりますが、形は同じままです。">
          <IntervalExplorer
            staffLabel="ト音記号の五線上の2音"
            labels={{ 2: '2度', 3: '3度', 4: '4度', 5: '5度', 8: 'オクターブ' }}
            shapes={{
              2: '隣り合う音：線から間へ',
              3: '1つ飛ばし：線から線、または間から間',
              4: '3つ隣：線から間へ',
              5: '4つ隣：線から線、または間から間',
              8: '同じ音名、8音上',
            }}
          />
        </Plate>
      </Section>

      <Section id="from-a-landmark" title="目印の音から読む">
        <p>
          2つを組み合わせてみましょう。パッとわからない音に出会ったら、いちばん近い目印を見つけて距離を数えます。中央Cの1つ上がD4、ト音記号のGから1つ飛ばして上がB4、ヘ音記号のFの1つ下がE3です。
        </p>
        <p>
          最初はゆっくりに感じますが、1〜2週間もするとあいだの音も自然と目印になっていき、数える必要がなくなります。
        </p>
      </Section>

      <Section id="try-it" title="試してみよう">
        <p>まずは目印の音そのもの、次に音程の形、最後に目印の近くの音を読んでみましょう。</p>
        <Plate>
          <StaffQuiz cards={LANDMARK_CARDS} ask="譜表上の目印の音を弾いてください。" />
        </Plate>
        <Plate>
          <ChoiceQuiz
            prompt="この音程は何ですか？"
            questions={PAIRS.map(([low, high, answer]) => ({
              id: `${low}${high}`,
              figure: <IntervalCard low={low} high={high} label={`${low}と${high}`} />,
              options: OPTIONS,
              answer,
              sound: [MIDI[low]!, MIDI[high]!],
            }))}
          />
        </Plate>
        <Plate>
          <StaffQuiz
            cards={NEIGHBOUR_CARDS}
            ask="いちばん近い目印を見つけ、距離を数えて音を弾いてください。"
            onComplete={complete}
          />
        </Plate>
        <p>
          「譜読み」ページでは、まさにこの読み方を1音ずつ鍛えます。レベルは中央Cから少しずつ外へ広がり、見つけるのに時間がかかった音を重点的に出してくれます。
        </p>
      </Section>
    </>
  );
}
