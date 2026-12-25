import { Link } from 'wouter';
import { Aside, Picture, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import {
  ClefExplorer,
  GrandStaffLink,
  LinesAndSpaces,
  StaffQuiz,
  StepsUp,
  type Card,
} from '../staffFigures.tsx';

const CARDS: readonly Card[] = [
  { pitch: 'E4', clef: 'treble' },
  { pitch: 'A3', clef: 'bass' },
  { pitch: 'G4', clef: 'treble' },
  { pitch: 'F3', clef: 'bass' },
  { pitch: 'C4', clef: 'treble' },
  { pitch: 'B3', clef: 'bass' },
  { pitch: 'D4', clef: 'treble' },
  { pitch: 'C4', clef: 'bass' },
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        楽譜に書かれた音符は、どの音についても2つのことを教えてくれます。どれくらい高い音か、そしてどれくらい伸ばすかです。このレッスンでは「高さ」を学びます。鍵盤は左から右へ低音から高音へ並びますが、五線は下から上へ高くなります。
      </p>

      <Section id="lines-and-spaces" title="5本の線と4つの間">
        <p>
          <strong>譜表（五線）</strong>
          は5本の線と、そのあいだの4つの間でできています。どちらも下から数えます。いちばん下の線が第1線、そのすぐ上のすき間が第1間です。
        </p>
        <p>
          音符は<strong>線の上</strong>（線が音符の真ん中を通る）か、<strong>間のなか</strong>
          （2本の線のあいだに収まる）のどちらかに置かれます。
        </p>
        <Plate caption="五線にポインタを合わせるかタップして、それぞれの線と間を確かめてください。">
          <LinesAndSpaces
            staffLabel="5本の線と4つの間からなる五線"
            labels={{ lines: '線', spaces: '間' }}
          />
        </Plate>
      </Section>

      <Section id="steps" title="五線を上ると、鍵盤を右へ進む">
        <p>
          線からすぐ上の間へ、あるいは間からすぐ上の線へ1つ上がると、音名もアルファベット順に1つ進み、鍵盤では白鍵を1つ右へ移ります。線・間・線・間と、C、D、E、F……と順に上っていきます。
        </p>
        <Plate caption="C4からC5まで1音ずつ上がります。「聴く」を押すか、線や間をタップして音を聴いてみてください。">
          <StepsUp label="ト音記号の五線でC4からC5まで1音ずつ上がる8つの音符" />
        </Plate>
      </Section>

      <Section id="treble-clef" title="ト音記号はGの位置を示す">
        <p>
          5本の線だけでは、どの線がどの音なのかわかりません。左端に書かれた
          <strong>音部記号</strong>がそれを決めます。<strong>ト音記号</strong>
          はアルファベットのGから生まれました。渦の中心が第2線を取り囲み、その線の音が中央Cのすぐ上のG、つまり
          <strong>G4</strong>であることを示しています。
        </p>
        <p>
          1本の線の音名がわかれば、残りはアルファベット順に上下へたどるだけです。ト音記号の線は下から
          <strong>E G B D F</strong>、間は下から<strong>F A C E</strong>になります。
        </p>
        <Plate caption="Gの線、すべての線、すべての間を音名つきで表示できます。五線のどこにポインタを合わせても、その音を見て聴けます。">
          <ClefExplorer
            clef="treble"
            staffLabel="ト音記号の譜表"
            labels={{ clef: 'Gの線', lines: '線', spaces: '間' }}
          />
        </Plate>
        <Aside title="覚え方">
          <p>
            線は下からE、G、B、D、Fと1文字おきに並びます。間は下から順に読むとF・A・C・Eで、英語の
            <em>face</em>（顔）になります。
          </p>
        </Aside>
      </Section>

      <Section id="bass-clef" title="ヘ音記号はFの位置を示す">
        <p>
          低い音には<strong>ヘ音記号</strong>
          を使います。これはアルファベットのFから生まれた記号です。2つの点が第4線を上下から挟み、その線が中央Cの下のF、つまり
          <strong>F3</strong>であることを示します。
        </p>
        <p>
          ヘ音記号の線は下から<strong>G B D F A</strong>、間は<strong>A C E G</strong>です。
        </p>
        <Plate caption="ヘ音記号でも同じように、Fの線、すべての線、すべての間を確かめられます。">
          <ClefExplorer
            clef="bass"
            staffLabel="ヘ音記号の譜表"
            labels={{ clef: 'Fの線', lines: '線', spaces: '間' }}
          />
        </Plate>
        <Aside title="気をつけたいこと">
          <p>
            同じ線でも音部記号が変わると別の音になります。いちばん下の線は、ト音記号ではEですがヘ音記号ではGです。楽譜を読むときは、必ず最初に音部記号を見ましょう。
          </p>
        </Aside>
      </Section>

      <Section id="grand-staff" title="中央Cでつながる大譜表">
        <p>
          ピアノの楽譜では、2段の五線を左端の大括弧でつないだ<strong>大譜表</strong>
          を使います。上のト音記号が主に右手、下のヘ音記号が主に左手です。
        </p>
        <Picture
          src="learn/hands-either-side-ink.webp"
          alt="ピアノ鍵盤の中央を挟んで、左手を左側、右手を右側に置き、両親指を近くに寄せた両手のイラスト。"
          caption="右手は中央Cより上、左手は中央Cより下。大譜表の2段は、そのまま両手に対応します。"
        />
        <p>
          中央Cは2段の五線のちょうど真ん中にあります。専用の短い線である<strong>加線</strong>
          が必要で、ト音記号のすぐ下にも、ヘ音記号のすぐ上にも書けます。どちらに書かれていても、弾く鍵盤は同じです。
        </p>
        <p>
          五線の上や下に収まりきらない音は、すべて加線で書き足します。数え方は五線の線と同じです。ト音記号の下第1加線がC4、そのすぐ下の間がB3になります。
        </p>
        <Plate
          wide
          caption="鍵盤を押したままにして、五線のどこに書かれるか見てみましょう。中央C以上はト音記号に、それより下はヘ音記号に出ます。"
        >
          <GrandStaffLink labels={{ play: '弾く', middle: '中央C', staff: '大譜表' }} />
        </Plate>
      </Section>

      <Section id="try-it" title="試してみよう：読んでから弾く">
        <p>
          両方の音部記号から、中央Cのまわりにある8音を出題します。まず音部記号を見て音名を確かめ、正しいオクターブで弾いてください。
        </p>
        <Plate>
          <StaffQuiz cards={CARDS} ask="譜表上の音を弾いてください。" onComplete={complete} />
        </Plate>
        <p>
          このように1音ずつ読み、毎日少しずつ速くしていくのが<Link href="/read">譜読み</Link>
          の練習です。最初のレベルはこのクイズと同じ音を使い、迷った音を覚えて繰り返し出してくれます。
        </p>
      </Section>
    </>
  );
}
