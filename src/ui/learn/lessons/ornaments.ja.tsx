import { ChoiceQuiz, SequenceExercise, type ChoiceQuestion } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { OrnamentCard, Ornaments, SpreadAndPause } from '../ornamentFigures.tsx';

const RANGE: readonly [number, number] = [60, 83]; // C4–B5

const LABELS = {
  written: '記譜',
  played: '演奏',
  slowly: 'ゆっくり',
  atTempo: 'テンポどおり',
  acciaccatura: '短前打音',
  appoggiatura: '長前打音',
  mordent: 'モルデント',
  invertedMordent: 'プラルトリラー',
  turn: 'ターン',
  trillUpper: '上の音から',
  trillMain: '本音から',
};

const STAFF_LABELS = {
  acciaccatura: 'G、次に短前打音BのついたA、そしてG',
  appoggiatura: 'G、次に長前打音BのついたA、そしてG',
  mordent: 'メヌエット ト長調の第5小節：モルデントのついたC、続いてD、C、B、A',
  invertedMordent: 'プラルトリラーのついたC、続いてD、C、B、A',
  turn: '上にターンがついたD、続いてC、B',
  trillUpper: 'トリルのついたD（終わりにCとD）、続いてC',
  trillMain: 'トリルのついたD（終わりにCとD）、続いてC',
};

const WHICH = 'これはどの装飾音ですか？';
const ORNAMENTS = ['モルデント', 'プラルトリラー', 'ターン', 'トリル'];
const GRACES = ['短前打音', '長前打音'];

const QUESTIONS: readonly ChoiceQuestion[] = [
  {
    id: 'mordent',
    question: WHICH,
    figure: <OrnamentCard name="mordent" label="上に装飾音がついた音符" />,
    options: ORNAMENTS,
    answer: 0,
  },
  {
    id: 'turn',
    question: WHICH,
    figure: <OrnamentCard name="turn" label="上に装飾音がついた音符" />,
    options: ORNAMENTS,
    answer: 2,
  },
  {
    id: 'inverted',
    question: WHICH,
    figure: <OrnamentCard name="invertedMordent" label="上に装飾音がついた音符" />,
    options: ORNAMENTS,
    answer: 1,
  },
  {
    id: 'trill',
    question: WHICH,
    figure: <OrnamentCard name="trillUpper" label="上に装飾音がついた音符" />,
    options: ORNAMENTS,
    answer: 3,
  },
  {
    id: 'acciaccatura',
    question: 'これはどちらの前打音ですか？',
    figure: <OrnamentCard name="acciaccatura" label="本音の前に書かれた小さな音符" />,
    options: GRACES,
    answer: 0,
  },
  {
    id: 'appoggiatura',
    question: 'ではこちらは？',
    figure: <OrnamentCard name="appoggiatura" label="本音の前に書かれた小さな音符" />,
    options: GRACES,
    answer: 1,
  },
  {
    id: 'mordent-notes',
    question: 'ト長調で、このモルデントはどの音を弾きますか？',
    figure: <OrnamentCard name="mordent" label="上にモルデントがついたC" />,
    options: ['C B C', 'C D C', 'D C B C'],
    answer: 0,
  },
  {
    id: 'baroque-trill',
    question: 'バッハの音楽では、トリルはどの音から始めますか？',
    figure: null,
    options: ['上の隣の音から', '書かれた本音から', '下の隣の音から'],
    answer: 0,
  },
  {
    id: 'fermata',
    question: '最後の音の上にあるこの記号は何を意味しますか？',
    figure: <OrnamentCard name="fermata" label="3つの音符、最後の音の上にフェルマータ" />,
    options: ['書かれた長さより十分に伸ばす', '短く切る', 'トリルをつける'],
    answer: 0,
  },
  {
    id: 'arpeggio',
    question: '和音の前についた縦の波線は？',
    figure: <OrnamentCard name="arpeggio" label="2つの和音、最初の和音の前に波線がついている" />,
    options: ['下から上へ素早く分散して弾く', '強く弾く', 'いちばん上の音をトリルする'],
    answer: 0,
  },
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        バッハやモーツァルトの時代の音楽では、音符に細やかな飾りが添えられます。本音の前に書かれる小さな音符や、素早い音のまとまりを1文字で示す記号が
        <strong>装飾音</strong>
        です。どれも一種の略記なので、このレッスンではそれぞれの記号の下に実際の音を書き出し、ゆっくりとテンポどおりの両方で聴けるようにしています。
      </p>

      <Section id="grace-notes" title="前打音">
        <p>
          <strong>前打音</strong>
          は、本音の前に小さく書かれた音符です。小節の拍数には数えず、隣の本音から時間を借りて弾きます。
        </p>
        <ul>
          <li>
            符幹に斜線が入ったものは<strong>短前打音</strong>
            （アッチャッカトゥーラ、「押しつぶす」）です。拍の直前にできるだけ素早く弾き、本音が拍どおりに入ったように聴かせます。
          </li>
          <li>
            斜線のないものは<strong>長前打音</strong>
            （アッポッジャトゥーラ、「寄りかかる」）です。拍の頭で弾き、本音の長さの半分ほどを借りて本音を少し遅らせ、本音はやわらかく収めます。
          </li>
        </ul>
        <Plate caption="それぞれの前打音の記譜と、その下に実際の演奏を示しています。ゆっくり聴いてからテンポどおりで比べてみてください。短前打音は一瞬のはじき、長前打音はAの半分を占めます。">
          <Ornaments
            names={['acciaccatura', 'appoggiatura']}
            labels={LABELS}
            staffLabels={STAFF_LABELS}
          />
        </Plate>
      </Section>

      <Section id="mordents" title="モルデントとプラルトリラー">
        <p>
          <strong>モルデント</strong>
          は拍の頭で隣の音へ素早く行って戻る装飾音です。「本音→隣の音→本音」と弾き、残りの長さを保ちます。波線に短い縦線が貫いている記号は下の隣の音へ進みます。縦線のない波線は上の隣の音へ進み、
          <strong>プラルトリラー</strong>（逆モルデント）と呼ばれます。
        </p>
        <p>
          呼び方は時代や国によって紛らわしく、下モルデント・上モルデントと呼ぶ教本や、両者の名前が逆になっている資料もあります。名前より記号の形（縦線の有無）で判断しましょう。隣の音は臨時記号が添えられていないかぎり、その調の音階の隣を使います。
        </p>
        <Plate caption="「曲」に収録されている「メヌエット ト長調」の第5小節：Cにモルデントがつき、C・B・Cと弾きます。「プラルトリラー」に切り替えるとC・D・Cになります。">
          <Ornaments
            names={['mordent', 'invertedMordent']}
            labels={LABELS}
            staffLabels={STAFF_LABELS}
          />
        </Plate>
        <Aside title="「曲」の中で出会う場所">
          <p>
            「メヌエット
            ト長調」では第3小節と第5小節のC（および再現箇所）にモルデント、終盤のBにプラルトリラー、第8小節末のAの前に小さな前打音が出てきます。対になる「メヌエット
            ト短調」にも両方のモルデントが登場します。
          </p>
        </Aside>
      </Section>

      <Section id="turn" title="ターン">
        <p>
          横倒しのS字に似た<strong>ターン</strong>
          は、本音のまわりをくるりと回ります。「上の音→本音→下の音→本音」の順です。音符の真上に書かれていれば拍の頭からすぐ始めます。2つの音符のあいだに書かれていれば、最初の音を伸ばした終わりぎわにターンを入れて次の音へつなぎます。
        </p>
        <Plate caption="Dの上についたターン：E・D・C・Dと回ってからCへ進みます。">
          <Ornaments names={['turn']} labels={LABELS} staffLabels={STAFF_LABELS} />
        </Plate>
      </Section>

      <Section id="trill" title="トリル">
        <p>
          音符の上の<strong>tr</strong>（後ろに波線が続くことも多い）は<strong>トリル</strong>
          です。その音符の長さのあいだ、本音とすぐ上の音を素早く均等に往復します。
        </p>
        <p>
          どちらの音から始めるかは時代によって変わります。バッハやヘンデルなどバロック音楽では拍の頭を上の音から始め、19世紀以降の音楽ではふつう書かれた本音から始めます。最後に小さな音符が2つ書かれていれば、下の音と本音による終結（ターン）で次の音へ自然につなぎます。
        </p>
        <Plate caption="同じトリルを2通りで聴き比べます。バッハ流の上の音から始める弾き方と、後代の本音から始める弾き方です。どちらも終結音を経てCに入ります。最初は1拍4音でゆっくり練習しましょう。">
          <Ornaments
            names={['trillUpper', 'trillMain']}
            labels={LABELS}
            staffLabels={STAFF_LABELS}
          />
        </Plate>
        <Aside title="速さより均等さ">
          <p>
            速くてもガタついたトリルより、ゆっくりでも粒のそろったトリルのほうがずっと美しく響きます。最初は音の数を数えながら弾き、均等さを保てる範囲だけで速くしていきましょう。
          </p>
        </Aside>
      </Section>

      <Section id="spread-and-pause" title="アルペジオ記号とフェルマータ">
        <p>
          和音の前に縦の波線がついていれば<strong>アルペジオ（分散和音）</strong>
          の指示です。下から上へ素早く順に弾き、それぞれの鍵盤を保ったままいちばん上の音が最後に鳴るようにします。音符や休符の上につく目のような形の記号が
          <strong>フェルマータ</strong>
          で、書かれた長さより十分に（目安としておおよそ2倍ほど、自然に感じる長さまで）伸ばしてから先へ進みます。
        </p>
        <Plate caption="記号あり・なしを聴き比べてみてください。下から分散して弾く和音と同時弾き、フェルマータで伸ばした終わりと楽譜どおりの長さです。">
          <SpreadAndPause
            labels={{
              arpeggio: 'アルペジオ',
              fermata: 'フェルマータ',
              with: '記号あり',
              without: '記号なし',
            }}
            staffLabels={{
              arpeggio: '2つのC長三和音、最初の和音の前に波線がついている',
              fermata: 'E、F、Gと進み、Gの上にフェルマータがある',
            }}
          />
        </Plate>
      </Section>

      <Section id="try-it" title="試してみよう">
        <p>
          まず記号の名前を確認し、そのあと実際の音に書き出した2つの装飾音をゆっくり均等に弾いてみましょう。
        </p>
        <Plate>
          <ChoiceQuiz prompt="装飾音の問題です。" questions={QUESTIONS} />
        </Plate>
        <Plate>
          <SequenceExercise
            range={RANGE}
            keys={[72, 71, 72, 74, 72, 71, 69]}
            prompt="メヌエットのモルデントを音に展開：C B C、続いて D C B A。"
          />
        </Plate>
        <Plate>
          <SequenceExercise
            range={RANGE}
            keys={[76, 74, 72, 74, 72, 71]}
            prompt="Dのターンを音に展開：E D C D、続いて C、B。"
            onComplete={complete}
          />
        </Plate>
        <p>
          「曲」ページではメヌエットの装飾音をすべて譜面に表示し、それぞれの本音を待ちます。装飾音のほかの音や前打音は正解にも不正解にもならないため、入れて弾くことも省いて弾くこともできます。演奏後には表現パネルの「装飾音」タブで、どれを弾けたか・一部だったか・省いたかを確認できます。
        </p>
      </Section>
    </>
  );
}
