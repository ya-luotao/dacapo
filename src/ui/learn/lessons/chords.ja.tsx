import { Link } from 'wouter';
import { ChoiceQuiz, type ChoiceQuestion } from '../exercises.tsx';
import { cadenceSound, chordKeys, type Cadence } from '../harmony.ts';
import {
  Cadences,
  ChordBuilder,
  ChordQuiz,
  KeyChords,
  PreludeHarmony,
  Resolution,
  SymbolCard,
  type BuilderLabels,
  type ChordItem,
} from '../harmonyFigures.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';

const QUALITIES = {
  major: '長三和音',
  minor: '短三和音',
  diminished: '減三和音',
  augmented: '増三和音',
  dom7: '属七の和音',
  maj7: '長七の和音',
  min7: '短七の和音',
  hdim7: '半減七の和音',
};

const BUILDER: BuilderLabels = {
  root: '根音',
  qualities: QUALITIES,
  steps: {
    major: '下に長3度、上に短3度',
    minor: '下に短3度、上に長3度',
    diminished: '短3度を2つ重ねる',
    augmented: '長3度を2つ重ねる',
    dom7: '長三和音＋短7度',
    maj7: '長三和音＋長7度',
    min7: '短三和音＋短7度',
    hdim7: '減三和音＋短7度',
  },
  inversions: ['基本形', '第1転回形', '第2転回形'],
  bass: 'ベースは{note}',
};

const CADENCE_NAMES: Record<Cadence, string> = {
  authentic: '完全終止',
  plagal: '変格終止',
  half: '半終止',
  deceptive: '偽終止',
};

const TRIAD_ITEMS: readonly ChordItem[] = (
  [
    ['Fの長三和音', ['F4', 'A4', 'C5'], 'F A C'],
    ['Dの短三和音', ['D4', 'F4', 'A4'], 'D F A'],
    ['Gの長三和音', ['G4', 'B4', 'D5'], 'G B D'],
    ['Eの短三和音', ['E4', 'G4', 'B4'], 'E G B'],
    ['Bの減三和音', ['B3', 'D4', 'F4'], 'B D F'],
    ['Cの増三和音', ['C4', 'E4', 'G#4'], 'C E G♯'],
  ] as const
).map(([chord, notes, answer]) => {
  const keys = chordKeys(notes);
  return { ask: `${chord}を弾いてください。`, keys, answer, given: keys[0] };
});

const SYMBOL_ITEMS: readonly ChordItem[] = (
  [
    ['Am', ['A3', 'C4', 'E4'], 'A C E'],
    ['G7', ['G3', 'B3', 'D4', 'F4'], 'G B D F'],
    ['F/A', ['A3', 'C4', 'F4'], 'F A C（いちばん下がA）', true],
    ['B°', ['B3', 'D4', 'F4'], 'B D F'],
    ['Cmaj7', ['C4', 'E4', 'G4', 'B4'], 'C E G B'],
    ['E–', ['E4', 'G4', 'B4'], 'E G B'],
    ['Bø7', ['B3', 'D4', 'F4', 'A4'], 'B D F A'],
    ['Gsus4', ['G3', 'C4', 'D4'], 'G C D'],
  ] as const
).map(([symbol, notes, answer, bass]) => ({
  ask: 'この和音を弾いてください。',
  keys: chordKeys(notes),
  answer,
  bass: bass ?? false,
  figure: <SymbolCard symbol={symbol} />,
}));

const OPTIONS = ['完全終止：V → I', '変格終止：IV → I', '半終止：Vで止まる', '偽終止：V → vi'];
const ORDER: readonly Cadence[] = ['authentic', 'plagal', 'half', 'deceptive'];
const HEARD: readonly ChoiceQuestion[] = (
  [
    ['authentic', 0],
    ['half', 5],
    ['deceptive', 0],
    ['plagal', -3],
    ['half', -2],
    ['authentic', -5],
    ['plagal', 2],
    ['deceptive', -4],
  ] as const
).map(([cadence, shift], i) => ({
  id: `${cadence}-${i}`,
  question: '聴いてみましょう：フレーズはどう終わりますか？',
  figure: null,
  options: OPTIONS,
  answer: ORDER.indexOf(cadence),
  sound: cadenceSound(cadence, shift),
  gap: 850,
}));

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        3つの音を同時に弾くと<strong>和音</strong>
        になります。ほとんどの音楽は和音の上に乗る旋律でできており、和音が曲に色彩や「どこかへ向かって着地する」動きを与えます。このレッスンでは和音を組み立て、名前を知り、実際の曲の中から見つけ出します。
      </p>

      <Section id="triads" title="三和音：3度を重ねる和音">
        <p>
          任意の音を取り、その3度上の音、さらにその3度上の音を重ねます（C、E、G）。3度を2つ重ねた3音の和音が
          <strong>三和音</strong>
          で、もっとも基本的な和音です。五線上でもひと目でわかり、連続する3本の線か、連続する3つの間に並びます。
        </p>
        <p>
          いちばん下の音が<strong>根音</strong>で和音の名前を決め、上の2音は根音から数えて
          <strong>第3音</strong>、<strong>第5音</strong>
          と呼びます。どの3度を重ねるかで三和音の性質が決まります。
        </p>
        <ul>
          <li>
            <strong>長三和音</strong>：長3度（半音4つ）の上に短3度（半音3つ）。明るく安定。C E G。
          </li>
          <li>
            <strong>短三和音</strong>：短3度の上に長3度。暗く落ち着いた響き。C E♭ G。
          </li>
          <li>
            <strong>減三和音</strong>：短3度を2つ。緊張感があり不安定。C E♭ G♭。
          </li>
          <li>
            <strong>増三和音</strong>：長3度を2つ。不思議で落ち着かない響き。C E G♯。
          </li>
        </ul>
        <Plate
          wide
          caption="根音と種類を選んでみてください。1音ずつ並べてから重ねて表示し、分散和音と同時弾きの両方で聴けます。"
        >
          <ChordBuilder
            qualities={['major', 'minor', 'diminished', 'augmented']}
            labels={BUILDER}
            staffLabel="ト音記号の三和音"
          />
        </Plate>
        <p>
          長三和音と短三和音はどこにでも登場します。減三和音はときどき現れ、増三和音はまれです。名前は広さの違いではなく響きの性質を表しており、どれも幅はおよそ5度です。
        </p>
      </Section>

      <Section id="inversions" title="転回形とベース">
        <p>
          和音の構成音はどの順番に並んでも構いません。根音がいちばん下にある形が
          <strong>基本形</strong>です。根音を1オクターブ上へ移すと第3音がいちばん下になり、
          <strong>第1転回形</strong>（E G C）になります。さらに第3音も上へ移すと第5音が下にきて
          <strong>第2転回形</strong>（G C E）になります。
        </p>
        <p>
          どれも同じC長三和音ですが、響きは少し違います。いちばん下の音である
          <strong>ベース（低音）</strong>
          が和音全体の印象を左右します。基本形はどっしり安定し、第1転回形は軽やかで次へ進む流れを生み、第2転回形は不安定でたいてい素早く通過します。
        </p>
        <Plate
          wide
          caption="形を切り替えていちばん下の音を聴き比べてみましょう。同じ3音でも底にある音が変わります。"
        >
          <ChordBuilder
            qualities={['major', 'minor']}
            inversions
            labels={BUILDER}
            staffLabel="ト音記号の三和音"
          />
        </Plate>
        <Aside title="耳で聴き分ける">
          <p>
            <Link href="/ear">聴音</Link>
            ページでは三和音を聴いて名前を答えたり弾き返したりできます。長・短三和音から始まり、減・増三和音、そしてベース音が鍵になる転回形まで練習できます。
          </p>
        </Aside>
      </Section>

      <Section id="key" title="調のなかの和音">
        <p>
          C長音階の各音の上に、音階内の音だけを使って三和音を作ると7つの和音ができます。これらはその調に固有の和音で、C長調の多くの曲はこれらの和音でできています。
        </p>
        <p>
          それぞれの和音は音階の第何音の上にあるかを<strong>ローマ数字</strong>
          で表すため、どの調でも同じ呼び方が使えます。大文字は長三和音、小文字は短三和音、小さな丸（°）は減三和音です：I
          ii iii IV V vi vii°。別の調を選んでも音が変わるだけで、この並びは変わりません。
        </p>
        <Plate
          wide
          caption="長調の7つの三和音です。上にコードネーム、下にローマ数字を示しています。1つ選んで聴くことも、「聴く」で順番に鳴らすこともできます。"
        >
          <KeyChords
            labels={{
              key: '調',
              qualities: { major: '長三和音', minor: '短三和音', diminished: '減三和音' },
            }}
            staffLabel="ト音記号の調の7つの三和音"
          />
        </Plate>
        <p>
          なかでも主役になるのはI・IV・Vの3つ、<strong>主要三和音</strong>です。Iは
          <strong>主和音（トニック）</strong>で帰る場所、Vは<strong>属和音（ドミナント）</strong>
          で主和音へもっとも強く引き戻す和音、IVは<strong>下属和音（サブドミナント）</strong>
          で主和音から一歩外へ踏み出す和音です。この3つで音階の全7音を含むため、多くの素朴な旋律はこの3和音だけで伴奏できます。
        </p>
        <p>
          短調にも同じように調の和音があります。主和音と下属和音は短三和音（i・iv）ですが、Vは長三和音になります。短調のレッスンで見た和声的短音階の第7音（導音）が半音上げられるためです。
        </p>
      </Section>

      <Section id="sevenths" title="七の和音">
        <p>
          三和音の上にもう1つ3度を重ねると4音の<strong>七の和音</strong>
          になります。根音からいちばん上の音までが7度あるのが名前の由来です。もっともよく出会うのはVの上にできる
          <strong>属七の和音</strong>で、C長調ではG B D
          F、記号ではG7と書きます。長三和音に短7度を重ねた形です。
        </p>
        <Plate wide caption="よく出会う4種類の七の和音を、好きな根音で作ってみましょう。">
          <ChordBuilder
            qualities={['dom7', 'maj7', 'min7', 'hdim7']}
            initialRoot="G"
            labels={BUILDER}
            staffLabel="ト音記号の七の和音"
          />
        </Plate>
        <p>
          なぜV7はこれほど強くIへ向かいたがるのでしょうか？2つの音に注目してみてください。BはCの半音下の導音なので上へ進みたがり、第7音のFは半音下のEへ降りたがります。BとFは全音3つ分、調のなかでもっとも落ち着かない音程である
          <strong>三全音</strong>
          を作っています。この2音がCとEへ進むと緊張が一気にほどけ、主和音に落ち着きます。
        </p>
        <Plate caption="V → IとV7 → Iを聴き比べてみましょう。足されたFがEへ降り、BがCへ上がります。">
          <Resolution
            labels={{ triad: 'V → I', seventh: 'V7 → I' }}
            readouts={{
              triad: 'G B D から C E G へ：BがCへ上がります。',
              seventh: 'G B D F から C E C へ：BがCへ上がり、FがEへ降ります。',
            }}
            staffLabel="大譜表の2つの和音：G7またはGからCへ"
          />
        </Plate>
      </Section>

      <Section id="cadences" title="終止形">
        <p>
          フレーズの終わりを形づくる和音の並びを<strong>終止形</strong>
          と呼びます。音楽の句読点のような役割をもち、次の4つに繰り返し出会います。
        </p>
        <ul>
          <li>
            <strong>完全終止</strong>（VまたはV7 →
            I）：句点「。」。ほとんどの曲の終わりに使われます。
          </li>
          <li>
            <strong>変格終止</strong>（IV → I）：より穏やかな終止。賛美歌の「アーメン」の響き。
          </li>
          <li>
            <strong>半終止</strong>（Vで止まる）：読点「、」、あるいは答えを待つ問いかけ。
          </li>
          <li>
            <strong>偽終止</strong>
            （V → vi）：耳がIを期待するところへ短三和音が現れる意外な展開。音楽はまだ続きます。
          </li>
        </ul>
        <Plate caption="C長調の短いフレーズを4通りの終止で聴き比べます。最後の2和音が終止形です。">
          <Cadences
            labels={CADENCE_NAMES}
            readouts={{
              authentic: '句点「。」：主和音にしっかり着地します。',
              plagal: 'アーメン終止：穏やかに主和音へ戻ります。',
              half: '読点「、」：Vで立ち止まって次を待ちます。',
              deceptive:
                'Iを予感させつつA短三和音へ：ベースが1歩上がり、右手はIと同じ形に着地します。',
            }}
            staffLabel="大譜表の4つの和音"
          />
        </Plate>
        <Aside title="問いと答え">
          <p>
            多くの旋律はフレーズが対になっています。1つ目が半終止（問い）で終わり、2つ目が完全終止（答え）で閉じます。「歓喜の歌」でもこの形を聴き取ってみましょう。
          </p>
        </Aside>
      </Section>

      <Section id="symbols" title="コードネーム">
        <p>
          歌集や賛美歌集、ジャズやポピュラー音楽では、旋律だけを記して和音が変わる位置の上に
          <strong>コードネーム</strong>を添えることがよくあります。こうした楽譜を
          <strong>リードシート</strong>
          と呼び、ピアニストはコードネームから伴奏を組み立てます。コードネームは根音といくつかの文字でできています。
        </p>
        <ul>
          <li>
            <strong>C</strong>：文字だけなら長三和音（C E G）。
          </li>
          <li>
            <strong>Am</strong>：mは短三和音（A C E）。
          </li>
          <li>
            <strong>G7</strong>：7だけなら属七の和音（G B D F）。
          </li>
          <li>
            <strong>Cmaj7</strong>：長七の和音（C E G B）。
          </li>
          <li>
            <strong>Dm7</strong>：短七の和音（D F A C）。
          </li>
          <li>
            <strong>B°</strong>：減三和音（B D F）、<strong>C+</strong>：増三和音（C E G♯）。
          </li>
          <li>
            <strong>Bm7♭5</strong>：半減七の和音（B D F A）。
          </li>
          <li>
            <strong>Csus4</strong>：第3音の代わりに4度を入れる掛留4度（C F
            G）。Csus2は2度を入れる掛留2度（C D G）。
          </li>
          <li>
            <strong>F/A</strong>
            ：スラッシュの後ろがベース音を示す分数コード。Aがいちばん下のF長三和音（第1転回形）。
          </li>
        </ul>
        <p>
          同じコードに別表記もあります。maj7はΔやM7（CΔ7）、mは–やmin（C–）、m7♭5はø（Bø7）、°はdim、+はaugと書かれることもあります。
        </p>
      </Section>

      <Section id="in-a-piece" title="曲のなかから和声を見つける">
        <p>
          クラシックの楽譜にコードネームが書かれていることはめったにありませんが、和声はそこに隠れています。見つけるにはまずいちばん下の
          <strong>ベース音</strong>
          （たいてい根音）を見ます。次に強拍の音を集めて3度ずつ積み上げてみてください。和音に収まらない間の音は経過音です。
        </p>
        <p>
          もっともわかりやすい例がバッハの「前奏曲
          ハ長調」です。1小節ごとに1つの和音が同じ分散形で弾かれます。1小節の音をまとめて重ねると、そのまま1つの和音になります。
        </p>
        <Plate caption="「前奏曲 ハ長調」の最初の4小節を和音にたたんだ例：C、ベースCのDm7、ベースBのG7、再びC。バッハの原譜どおりと、和音で聴き比べてみてください。">
          <PreludeHarmony
            labels={{ written: '楽譜どおり', chords: '和音で聴く' }}
            staffLabel="大譜表の4つの和音：バッハ「前奏曲 ハ長調」冒頭"
          />
        </Plate>
        <p>
          この4小節はI・ii7・V7・I――ほとんど動かないベースの上で主和音から離れて戻る進行です。和音がわかると曲の習得も暗譜もぐっと楽になります。
          <Link href="/pieces/bach-prelude-in-c">曲</Link>
          ページで弾く前に、各小節の和音の名前を言い当ててみてください。
        </p>
      </Section>

      <Section id="try-it" title="試してみよう">
        <p>
          まず根音から三和音を、次にコードネームから和音を弾いてみましょう（オクターブは自由、同時でも分散でも構いません）。最後に耳で終止形を聴き分けます。
        </p>
        <Plate>
          <ChordQuiz items={TRIAD_ITEMS} />
        </Plate>
        <Plate>
          <ChordQuiz items={SYMBOL_ITEMS} />
        </Plate>
        <Plate>
          <ChoiceQuiz prompt="終止形の問題です。" questions={HEARD} onComplete={complete} />
        </Plate>
        <p>
          短調やほかの調の終止形も練習したいときは、<Link href="/ear">聴音</Link>
          ページの「終止形」を選んでみてください。4つの和音が鳴り、最後の2和音がどの終止形かを答えます。
        </p>
        <p>
          <Link href="/ear">聴音</Link>
          ページでは長・短三和音から転回形、このレッスンで学んだ4種の七の和音まで、聴いて答えたり弾き返したりできます。
        </p>
        <p>
          <Link href="/harmony">和声</Link>
          ページではコードネームが次々と表示され、C・G・F長調の三和音から七の和音、分数コードまで、すべての調で弾く練習ができます。
        </p>
      </Section>
    </>
  );
}
