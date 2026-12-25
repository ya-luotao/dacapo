import { ChoiceQuiz, SequenceExercise } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { majorScaleRun } from '../notes.ts';
import { KeySignatures, ScaleBuilder, SignatureCard } from '../theoryFigures.tsx';

const RANGE: readonly [number, number] = [53, 83]; // F3–B5
const G_MAJOR = majorScaleRun('G');
const F_MAJOR = majorScaleRun('F');
const KEYS = ['C長調', 'G長調', 'D長調', 'F長調', 'B♭長調'];
const SIGNATURES: readonly [string, number][] = [
  ['G', 1],
  ['F', 3],
  ['D', 2],
  ['Bb', 4],
  ['C', 0],
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        音階（スケール）は、ある音から1オクターブ上の同じ音名までを順に上る音の階段です。長音階はもっとも多くのメロディーの土台になっており、どの音から始めてもすべて同じ仕組みで作られます。
      </p>

      <Section id="pattern" title="全・全・半・全・全・全・半">
        <p>
          Cから次のCまで白鍵だけを弾いてみましょう：C D E F G A B
          C。隣り合う音の幅を測ると、「全・全・半（E–F）・全・全・全・半（B–C）」になっています。この並びこそが長音階です。
        </p>
        <p>
          ほかのどの鍵盤から始めても、同じ並びを守ればその調の長音階ができます。Gから始めるとFの代わりにF♯が必要になり、Fから始めるとBの代わりにB♭が必要になります。
        </p>
        <Plate
          wide
          caption="調を選ぶと、鍵盤に音階が示され、下の行に全音・半音の並びが出ます。「聴く」で音階を再生できます。"
        >
          <ScaleBuilder
            staffLabel="ト音記号の長音階"
            labels={{
              tonic: '調',
              accidentals: '臨時記号で書く',
              signature: '調号で書く',
              steps: '音階の歩幅',
              whole: '全',
              half: '半',
            }}
          />
        </Plate>
        <Aside title="7つの音名を1回ずつ">
          <p>
            長音階では7つのアルファベットをちょうど1回ずつ使います。G長音階でG♭ではなくF♯と書くのは、Gという文字がすでに主音に使われているからです。
          </p>
        </Aside>
      </Section>

      <Section id="key-signature" title="調号">
        <p>
          G長調の曲で毎回すべてのFにシャープを書くのは大変です。そこで各段の始め、音部記号のすぐ右にまとめて1度だけ書きます。これが
          <strong>調号</strong>
          です。ナチュラルの指示がないかぎり、どのオクターブのFもすべてF♯で弾くという意味になります。
        </p>
        <p>
          シャープがつく順番はいつも<strong>F C G D A E B</strong>
          （「ファ・ド・ソ・レ・ラ・ミ・シ」）、フラットはその逆の<strong>B E A D G C F</strong>
          （「シ・ミ・ラ・レ・ソ・ド・ファ」）です。G長調はシャープ1つ、D長調は2つ、F長調はフラット1つ、B♭長調は2つです。
        </p>
        <Plate caption="7つの調の調号を大譜表で見てみましょう。上の音階で「調号で書く」に切り替えると、音符の前の臨時記号が消えます。">
          <KeySignatures staffLabel="大譜表の調号" none="調号なし" />
        </Plate>
        <Aside title="調号から調を見分ける">
          <p>
            シャープの調号では、いちばん右のシャープの半音上が長調の主音です（F♯ならG長調、C♯ならD長調）。フラットの調号では、後ろから2番目のフラットがそのまま主音になります（B♭・E♭ならB♭長調）。フラット1つはF長調と覚えておきましょう。
          </p>
        </Aside>
      </Section>

      <Section id="try-it" title="試してみよう">
        <p>
          鍵盤に表示される指番号に従って、右手で2つの長音階を上って下りてみましょう。上がるときは親指をくぐらせます。G長音階では3の指のあと、F長音階では4の指（B♭）のあとです。
        </p>
        <Plate>
          <SequenceExercise
            range={RANGE}
            keys={G_MAJOR.keys}
            fingers={G_MAJOR.fingers}
            prompt="G長音階、右手で上行と下行。"
          />
        </Plate>
        <Plate>
          <SequenceExercise
            range={RANGE}
            keys={F_MAJOR.keys}
            fingers={F_MAJOR.fingers}
            prompt="F長音階、右手：B♭に気をつけて。"
          />
        </Plate>
        <Plate>
          <ChoiceQuiz
            prompt="この調号はどの長調ですか？"
            questions={SIGNATURES.map(([tonic, answer]) => ({
              id: tonic,
              figure: <SignatureCard tonic={tonic} label="調号" />,
              options: KEYS,
              answer,
            }))}
            onComplete={complete}
          />
        </Plate>
        <p>
          dacapoの「スケール」ページではさらに先へ進めます。すべての長調と短調を1〜4オクターブ、両手で練習でき、粒のそろい具合も計測できます。
        </p>
      </Section>
    </>
  );
}
