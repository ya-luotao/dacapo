import { ChoiceQuiz, KeyQuiz, SequenceExercise, type ChoiceQuestion } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { phraseIn, scaleKeys, scaleUp } from '../notes.ts';
import {
  LeadingNote,
  MajorAndMinor,
  MinorScaleBuilder,
  MinorScaleCard,
  RelativeMinor,
  SignatureCard,
  SnippetCard,
  TellTheKey,
  ThirdAndChord,
  type MinorKind,
} from '../theoryFigures.tsx';

const RANGE: readonly [number, number] = [48, 83]; // C3–B5
const A_HARMONIC = scaleKeys('harmonicMinor', 'A');

const BUILDER = {
  tonic: '調',
  natural: '自然的',
  harmonic: '和声的',
  melodic: '旋律的',
  accidentals: '臨時記号で書く',
  signature: '調号で書く',
  steps: '音階の歩幅',
  up: '上行の歩幅',
  down: '下行の歩幅',
  whole: '全',
  half: '半',
  augmented: '1½',
};

// A major key's signature, and its relative minor's tonic.
const RELATIVES: readonly [string, number][] = [
  ['G', 64], // E
  ['F', 62], // D
  ['D', 59], // B
  ['C', 69], // A
  ['Bb', 67], // G
  ['A', 66], // F♯
  ['Eb', 60], // C
];

const KINDS = ['自然的短音階', '和声的短音階', '旋律的短音階'];
const KIND_INDEX: Record<MinorKind, number> = {
  naturalMinor: 0,
  harmonicMinor: 1,
  melodicMinor: 2,
};
const SEEN = 'ここに書かれているのはどの短音階ですか？';
const HEARD = '聴いてみましょう：どの短音階ですか？';
const WHICH_MINOR: readonly ChoiceQuestion[] = (
  [
    ['harmonicMinor', 'A', true],
    ['naturalMinor', 'E', true],
    ['melodicMinor', 'D', true],
    ['harmonicMinor', 'C', false],
    ['melodicMinor', 'A', false],
    ['naturalMinor', 'G', false],
  ] as const
).map(([kind, tonic, seen]) => ({
  id: `${kind}-${tonic}`,
  question: seen ? SEEN : HEARD,
  figure: seen ? <MinorScaleCard kind={kind} tonic={tonic} label="短音階" /> : null,
  options: KINDS,
  answer: KIND_INDEX[kind],
  sound: scaleUp(kind, tonic),
}));

const WHICH_KEY: readonly ChoiceQuestion[] = (
  [
    ['A', 'minor', ['C長調', 'A短調']],
    ['G', 'major', ['G長調', 'E短調']],
    ['D', 'minor', ['F長調', 'D短調']],
    ['D', 'major', ['D長調', 'B短調']],
    ['G', 'minor', ['B♭長調', 'G短調']],
    ['F', 'major', ['F長調', 'D短調']],
  ] as const
).map(([tonic, mode, options]) => ({
  id: `${tonic}-${mode}`,
  figure: <SnippetCard snippetKey={{ tonic, mode }} label="大譜表のフレーズ" />,
  sound: phraseIn({ tonic, mode }).sound,
  options,
  answer: mode === 'major' ? 0 : 1,
}));

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        これまで学んだ音階はすべて長音階でした。その相棒が、より陰影があって切ない響きの短調です。これから弾く曲にも短調のものがたくさんあります。それぞれの短調は長調と使う音を共有しながら独自の主音をもち、音階には3つの形があります。
      </p>

      <Section id="sound" title="短調の響き">
        <p>
          よく知った旋律を長調と短調で1回ずつ聴いてみましょう。変わるのはたった1音、音階の3番目の音です。C長調のEが、C短調では半音下がってE♭になります。たった1つの鍵盤で、明るい曲が暗い表情に変わります。
        </p>
        <Plate caption="まずC長調で聴き、C短調に切り替えてもういちど聴いてみましょう。変わるのはEだけです。">
          <MajorAndMinor
            staffLabel="ト音記号の「フレール・ジャック」"
            labels={{ major: 'C長調', minor: 'C短調' }}
          />
        </Plate>
        <Aside title="マーラーも同じ手法を使いました">
          <p>
            マーラーは交響曲第1番の第3楽章で、「フレール・ジャック」を短調に変えてテンポを落とし、葬送行進曲に仕立てています。
          </p>
        </Aside>
        <p>
          耳が聴き分けているのは、音階の1番目の音である<strong>主音</strong>
          から第3音までの距離です。長調では半音4つの<strong>長3度</strong>
          、短調では半音3つの<strong>短3度</strong>
          になります。主音・第3音・第5音を重ねて和音にしても同じ理由で、C–E–Gは明るく、C–E♭–Gは切なく響きます。
        </p>
        <Plate caption="長調と短調を切り替えて、3度の音程と和音を聴き比べてみましょう。">
          <ThirdAndChord
            staffLabel="ト音記号の3度と和音"
            labels={{
              major: '長調',
              minor: '短調',
              third: '3度',
              chord: '和音',
              readout: {
                major: { name: 'C → E', label: '半音4つ：長3度' },
                minor: { name: 'C → E♭', label: '半音3つ：短3度' },
              },
            }}
          />
        </Plate>
      </Section>

      <Section id="relative" title="平行調（平行短調）">
        <p>
          もういちど白鍵だけを、今度はAからAまで弾いてみましょう：A B C D E F G
          A。C長調とまったく同じ7つの音なのに、Aが主音（帰る場所）になることで短調に聴こえます。このA短調が、C長調の
          <strong>平行調（平行短調）</strong>です。
        </p>
        <p>
          すべての長調に平行短調があります。長音階の第6音から始めるか、主音から短3度下へ数えると見つかります（C→B→A）。2つの調は使う音をすべて共有するため、調号も同じになります。
        </p>
        <Plate
          wide
          caption="長調を選んで音階を聴き、平行短調に切り替えてみましょう。音符も調号も変わらず、出発する主音だけが移ります。"
        >
          <RelativeMinor
            staffLabel="長音階または平行短調の音階と調号"
            labels={{
              key: '長調',
              majorName: '{tonic}長調',
              minorName: '{tonic}短調',
              readout: {
                major: '{minor}短調は{major}長調の第6音から始まります。',
                minor: '{major}長調と同じ音と調号で、{minor}から{minor}まで弾きます。',
              },
            }}
          />
        </Plate>
        <Aside title="半音3つ下へ">
          <p>
            長調から平行短調を見つけるには、主音から半音3つ（音名2文字ぶん）下がります。G長調ならE短調、F長調ならD短調です。逆に短調の主音から半音3つ上がると平行長調になります。
          </p>
        </Aside>
      </Section>

      <Section id="natural" title="自然的短音階">
        <p>
          AからAまで何も変えずに並べた音階が<strong>自然的短音階</strong>
          です。長音階と同じように歩幅を測ると、「全・半・全・全・半・全・全」になります。半音の位置が第2–3音と第5–6音に移るため、短調の響きになります。
        </p>
        <p>
          どの鍵盤から始めてもこの並びを守れば、その調の自然的短音階ができます。Eから始めればF♯、Dから始めればB♭が必要になり、それぞれ平行長調であるG長調・F長調の調号と一致します。
        </p>
        <Plate
          wide
          caption="調と短音階の種類を選んでみましょう。歩幅と鍵盤の並びが表示されます。自然的短音階から上げられた音には色がつき、「調号で書く」では調号に含まれない臨時記号だけが出ます。"
        >
          <MinorScaleBuilder staffLabel="ト音記号の短音階" labels={BUILDER} />
        </Plate>
      </Section>

      <Section id="harmonic" title="和声的短音階">
        <p>
          A自然的短音階を上まで弾いて、最後のGからAを聴いてみてください。全音なので、主音に「着地した」というよりそっと流れ着く印象になります。第7音を半音上げてG♯にすると最後が半音になり、C長調でBがCへ向かうのと同じようにG♯が強くAを求めます。主音の半音下にある第7音を、主音へ導く音という意味で
          <strong>導音</strong>と呼びます。
        </p>
        <p>
          自然的短音階の第7音を半音上げたものが<strong>和声的短音階</strong>
          です。和声（ハーモニー）のために生まれた名前で、A短調の曲の終止では最後の和音の前のE上の和音にG♯が入ることで終止感がはっきりします。多くの短調曲で第7音が上げられるので、楽譜でよく出会います。
        </p>
        <Plate caption="GとG♯を切り替えて、音階の上端とA短調の終止の2つの和音を聴き比べてみてください。">
          <LeadingNote
            staffLabel="A短音階の上端と2つの和音"
            labels={{
              natural: 'G：自然的短音階',
              raised: 'G♯：和声的短音階',
              scale: '音階の上端',
              chords: '終止の2和音',
              readout: {
                natural: { name: 'G → A', label: '全音：ゆるやかに主音へ戻る。' },
                raised: {
                  name: 'G♯ → A',
                  label: '半音：導音。F → G♯は1音半（増2度）になる。',
                },
              },
            }}
          />
        </Plate>
        <p>
          第7音を上げると、その下に広いすき間が生まれます。FからG♯は半音3つ分、
          <strong>1音半</strong>
          です。音階のなかに小さな跳躍として独特の響きが聴こえます。上の音階で「和声的」を選ぶと、全体の並びが「全・半・全・全・半・1½・半」になるのがわかります。
        </p>
      </Section>

      <Section id="melodic" title="旋律的短音階">
        <p>
          1音半の跳躍は歌いにくいため、主音へ向かって上行する旋律では第6音も半音上げることがよくあります（A短調ならF♯とG♯）。上行の
          <strong>旋律的短音階</strong>
          は「全・半・全・全・全・全・半」になり、A長音階とは第3音しか違いません。
        </p>
        <p>
          下行するときは導音で主音へ導く必要がないため、どちらも元に戻してG、Fと下ります。旋律的短音階は下行では自然的短音階と同じ形になり、「スケール」ページでもそのとおりに練習します。
        </p>
        <Plate
          wide
          caption="旋律的短音階は上行で第6・7音を半音上げ、下行では自然的短音階に戻ります。別の調も試してみましょう。D短調では上行でB♭がBに、CがC♯になります。"
        >
          <MinorScaleBuilder
            initial="melodicMinor"
            staffLabel="ト音記号の旋律的短音階の上行と下行"
            labels={BUILDER}
          />
        </Plate>
        <Aside title="3つの短音階、1つの調">
          <p>
            1つの曲は3つのうちどの短音階で書かれているのでしょうか？答えは「すべて」です。調号を共有する同じ1つの調（たとえばA短調）のなかで、旋律の流れに合わせて第6音と第7音が上下し、上げられた音は必ず臨時記号で書かれます。
          </p>
        </Aside>
      </Section>

      <Section id="signatures" title="短調の調号">
        <p>
          短調は平行長調と同じ調号を使います。A短調はC長調と同じく調号なし、E短調はG長調と同じシャープ1つ、D短調はF長調と同じフラット1つです。上げられた第6音・第7音は調号には入らず、出てくるたびに臨時記号で書かれます。
        </p>
        <p>
          したがって1つの調号に2つの調が対応します。どちらの調かを見分けるには、曲の終わり方と上げられた第7音を探します。曲はほとんどの場合、低音にも主音を置いた主音で終わります（Aで終わればA短調、Cで終わればC長調）。また導音となるG♯がくり返し現れるならA短調の強い目印になります。C長調には必要ない音だからです。
        </p>
        <Plate caption="どちらも調号のない2つのフレーズです。切り替えて比べてみましょう。A短調のほうは途中でG♯が現れ、低音ともどもAで終わります。">
          <TellTheKey
            staffLabel="大譜表のフレーズ"
            keys={[
              { tonic: 'C', mode: 'major' },
              { tonic: 'A', mode: 'minor' },
            ]}
            labels={[
              { name: 'C長調', label: '低音ともどもCで終わる。G♯は出てこない。' },
              {
                name: 'A短調',
                label: '上げられた第7音（G♯）のあと、低音ともどもAで終わる。',
              },
            ]}
          />
        </Plate>
        <p>
          C短調はC長調の平行調ではなく、同じ主音をもつ<strong>同主調（同主短調）</strong>
          です。調号は異なり、フラット3つ（B♭・E♭・A♭）になります。このレッスンの冒頭で聴いた曲は、C長調からその同主短調へ移した例でした。
        </p>
      </Section>

      <Section id="try-it" title="試してみよう">
        <p>
          調号から平行短調を見つけ、和声的短音階を弾き、3種類の短音階とフレーズの調を聴き分けてみましょう。
        </p>
        <Plate>
          <KeyQuiz
            range={RANGE}
            anyOctave
            items={RELATIVES.map(([tonic, key]) => ({
              key,
              ask: 'この調号をもつ短調の主音を弾いてください。',
              figure: <SignatureCard tonic={tonic} label="調号" />,
            }))}
          />
        </Plate>
        <p>
          鍵盤に表示される指番号に従って、右手でA和声的短音階を上行・下行してみましょう。上行では3の指のあとで親指をDへくぐらせます。
        </p>
        <Plate>
          <SequenceExercise
            range={RANGE}
            keys={A_HARMONIC.keys}
            fingers={A_HARMONIC.fingers}
            prompt="A和声的短音階、右手で上行・下行：G♯に気をつけて。"
          />
        </Plate>
        <Plate>
          <ChoiceQuiz prompt="どの短音階ですか？" questions={WHICH_MINOR} />
        </Plate>
        <Plate>
          <ChoiceQuiz
            prompt="このフレーズは何調ですか？"
            questions={WHICH_KEY}
            onComplete={complete}
          />
        </Plate>
        <p>
          「スケール」ページではすべての短調の3種類を、1〜4オクターブ・両手で練習できます。和声的・旋律的短音階にはハノンの運指もついています。
        </p>
      </Section>
    </>
  );
}
