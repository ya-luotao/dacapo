import { Link } from 'wouter';
import { ChoiceQuiz, type ChoiceQuestion } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { Excerpt, FormTimeline, PeriodTimeline } from '../styleFigures.tsx';
import type { FormName, Period } from '../styles.ts';

const PERIOD_NAMES: Record<Period, string> = {
  baroque: 'バロック',
  classical: '古典派',
  romantic: 'ロマン派',
  modern: '印象主義以降',
};
const COMPOSER_NAMES = {
  petzold: 'ペツォールト',
  bach: 'J.S.バッハ',
  beethoven: 'ベートーヴェン',
  burgmuller: 'ブルグミュラー',
  chopin: 'ショパン',
  schumann: 'シューマン',
  tchaikovsky: 'チャイコフスキー',
  satie: 'サティ',
};

const PERIOD_OPTIONS = [
  PERIOD_NAMES.baroque,
  PERIOD_NAMES.classical,
  PERIOD_NAMES.romantic,
  PERIOD_NAMES.modern,
];

const FORM_NAMES: Record<FormName, string> = {
  period: '歓喜の歌',
  binary: 'メヌエット ト長調',
  songForm: '古いフランスの歌',
  rondoSection: 'エリーゼのために',
};

const FORM_OPTIONS = ['二部形式', '三部形式', 'ロンド形式', '主題と変奏'];

const HEARD = '聴いてみましょう：どの時代の音楽に聴こえますか？';
const QUESTIONS: readonly ChoiceQuestion[] = [
  ...(
    [
      ['bach-musette-in-d', '1', '8', 100, 0],
      ['chopin-prelude-in-c-minor', '1', '4', 42, 2],
      ['beethoven-ode-to-joy', '1', '8', 108, 1],
      ['satie-gymnopedie-1', '5', '13', 72, 3],
      ['petzold-minuet-in-g-minor', '1', '8', 120, 0],
      ['tchaikovsky-morning-prayer', '1', '8', 62, 2],
    ] as const
  ).map(([piece, from, to, bpm, answer]) => ({
    id: piece,
    question: HEARD,
    figure: <Excerpt key={piece} piece={piece} from={from} to={to} bpm={bpm} />,
    options: PERIOD_OPTIONS,
    answer,
  })),
  {
    id: 'ternary',
    question: '主題、対照的な中間部、そして主題が戻ってくる構成はどの形式ですか？',
    figure: null,
    options: FORM_OPTIONS,
    answer: 1,
  },
  {
    id: 'binary',
    question: '2つの部分からなり各々をくり返し、後半は別の調から始まって主調へ戻る形式は？',
    figure: null,
    options: FORM_OPTIONS,
    answer: 0,
  },
  {
    id: 'rondo',
    question: 'A B A C A：新しい部分のあいだに最初の主題が何度も戻ってくる形式は？',
    figure: null,
    options: FORM_OPTIONS,
    answer: 2,
  },
  {
    id: 'variations',
    question: '1つの主題が、形を変えながら何度もくり返される形式は？',
    figure: null,
    options: FORM_OPTIONS,
    answer: 3,
  },
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        バッハの同時代のメヌエットとショパンの前奏曲は、1世紀の隔たりがあり、異なる楽器のために書かれており、求められる弾き方も違います。曲がいつ書かれたかを知ると弾き方の多くが見えてきますし、曲がどう組み立てられているかを知ると覚えるのも暗譜するのも楽になります。このレッスンでは曲集に収録された作品を例に見ていきます。
      </p>

      <Section id="periods" title="時代区分">
        <p>
          音楽史はふつういくつかの時代に分けて語られ、それぞれに固有の響きがあります。年代はおおよその目安で、様式は少しずつ移り変わり、作曲家が一斉に変化したわけではありません。ピアノ学習者が最初に出会うのは次の4つの時代です。
        </p>
        <Plate
          wide
          caption="時代区分と曲集に登場する作曲家の生没年。時代を選ぶと、その時代の作曲家が際立ちます。"
        >
          <PeriodTimeline
            labels={PERIOD_NAMES}
            composers={COMPOSER_NAMES}
            label="1600年から1950年までの音楽の時代区分"
          />
        </Plate>
      </Section>

      <Section id="baroque" title="バロック（おおよそ1600〜1750年）">
        <p>
          バッハやヘンデルの音楽で、ピアノよりもチェンバロやクラヴィコードのために書かれた作品が中心です。書法には
          <strong>対位法</strong>
          が多く見られます。旋律と伴奏和音ではなく、2本以上の独立した声部がそれぞれの旋律を歌いながら同時に進みます。「メヌエット
          ト長調」でも左手は単なる伴奏ではなく独自の旋律をもっています。チェンバロは打鍵で徐々に強弱をつけられないため、フレーズごとに強弱を段差のように切り替える
          <strong>テラス式強弱</strong>が使われます。
        </p>
        <ul>
          <li>粒のそろったタッチと安定したテンポで、各声部をくっきり聴かせる。</li>
          <li>速い音符はやや切り気味（ノン・レガート）にし、スラーの2音をつなぐ。</li>
          <li>ペダルはほとんど使わず、指でレガートを作る。</li>
          <li>装飾音は拍の頭から、トリルは上の音から始める。</li>
          <li>強弱はフレーズ単位のまとまりで対比させる。</li>
        </ul>
        <Plate caption="「メヌエット ト長調」の最初の8小節：2つの声部がそれぞれ独立して進みます。">
          <Excerpt
            piece="petzold-minuet-in-g"
            from="1"
            to="8"
            bpm={120}
            source="ペツォールト「メヌエット ト長調」第1〜8小節"
          />
        </Plate>
        <p>
          曲集にある作品：J.S.バッハ「前奏曲 ハ長調」「ミュゼット ニ長調」、ペツォールト「メヌエット
          ト長調」「メヌエット ト短調」。
        </p>
      </Section>

      <Section id="classical" title="古典派（おおよそ1750〜1820年）">
        <p>
          ハイドン、モーツァルト、若きベートーヴェンの音楽です。チェンバロに代わってピアノが主役となり、打鍵による強弱やその細やかな移ろいが表現できるようになりました。音楽は明快で均衡の取れたフレーズの旋律と伴奏で成り立ち、問いと答えのように対になることがよくあります。定番の伴奏形に、和音を「低・高・中・高」（C・G・E・G）と分散する
          <strong>アルベルティ・バス</strong>があります。
        </p>
        <ul>
          <li>旋律を浮かび上がらせ、伴奏は軽く均一に支える。</li>
          <li>フレーズの形を整え、終わりでしっかり呼吸する。</li>
          <li>スラーやスタッカートを楽譜どおり歯切れよく弾き分ける。</li>
          <li>ペダルは控えめに、響きをつなぐ・彩るために使い、濁らせない。</li>
        </ul>
        <Plate caption="「エリーゼのために」冒頭：左手の分散和音に乗る旋律が、均衡の取れた2つのフレーズを作ります。">
          <Excerpt
            piece="beethoven-fur-elise"
            from="0"
            to="8"
            bpm={66}
            source="ベートーヴェン「エリーゼのために」第1〜8小節"
          />
        </Plate>
        <p>
          曲集にある作品：ベートーヴェン「エリーゼのために」「歓喜の歌」。なお「歓喜の歌」はベートーヴェン晩年の1824年に交響曲第9番のために書かれ、すでに次の時代への扉を開いていました。
        </p>
      </Section>

      <Section id="romantic" title="ロマン派（おおよそ1820〜1900年）">
        <p>
          シューベルト、シューマン、ショパン、リスト、ブラームス、チャイコフスキーの音楽で、より大きく豊かな響きのピアノのために書かれました。感情表現が中心となり、
          <strong>歌う旋律</strong>
          、色彩豊かで意表を突く和声、ささやきから全力までの広い強弱幅が特徴です。情景や気分を題名にした短い小品も多く生まれました。
        </p>
        <ul>
          <li>声楽のように旋律を豊かに歌い上げる。</li>
          <li>
            <strong>ルバート</strong>
            （「奪われた時間」）：フレーズの頂点でテンポをわずかに緩め、あとで取り戻します。左手は右手より安定して拍を保ちます。
          </li>
          <li>ダンパーペダルをほぼ全編で使い、和声に合わせて踏みかえる。</li>
          <li>ppからffまでの広い強弱と、長いクレッシェンドを活かす。</li>
        </ul>
        <Plate caption="チャイコフスキー「古いフランスの歌」冒頭：保たれたGの上で切ない旋律が歌われます。">
          <Excerpt
            piece="tchaikovsky-old-french-song"
            from="0"
            to="8"
            bpm={70}
            source="チャイコフスキー「古いフランスの歌」第1〜8小節"
          />
        </Plate>
        <p>
          曲集にある作品：シューマン「兵士の行進」、ブルグミュラー「アラベスク」「素直な心」、チャイコフスキー「古いフランスの歌」「朝の祈り」、ショパン「前奏曲
          ハ短調」。
        </p>
      </Section>

      <Section id="impressionism" title="印象主義以降（1890年ごろから）">
        <p>
          ドビュッシー、ラヴェル、サティの音楽です。同時代の印象派の画家のように、情景の空気感や色彩を描き出します。和音は次の和音へ進むためだけでなく、それ自体の響きの美しさで選ばれます。「ジムノペディ第1番」はGとDの2つの長七の和音のあいだを静かに揺れ動き、どちらも解決を急ぎません。サティが1888年、ドビュッシーの代表的なピアノ曲より数年早く書き、のちにドビュッシー自身が管弦楽に編曲しました。
        </p>
        <ul>
          <li>柔らかく均一に、急がずに。速さよりも響きの質が大切。</li>
          <li>ペダルを色彩として使い、和音を霧のように溶け合わせながら丁寧に踏みかえる。</li>
          <li>静かな強弱のなかで、和音の各音が同時にそろうよう重みを整える。</li>
        </ul>
        <Plate caption="「ジムノペディ第1番」の最初の13小節：揺れる和音に続き、旋律が現れます。">
          <Excerpt
            piece="satie-gymnopedie-1"
            from="1"
            to="13"
            bpm={72}
            source="サティ「ジムノペディ第1番」第1〜13小節"
          />
        </Plate>
      </Section>

      <Section id="phrases" title="フレーズと楽節">
        <p>
          音楽は文章のような<strong>フレーズ</strong>
          （たいてい4小節）でできています。問いと答えのように対になる2つのフレーズを合わせて
          <strong>楽節（ピリオド）</strong>
          と呼びます。問いのフレーズはV（半終止）などで開いたまま終わり、答えのフレーズは同じ出だしから始まって主和音Iへ落ち着きます。
        </p>
        <p>
          フレーズが見えると演奏も練習もしやすくなります。1つひとつに形をつけ、境目で息継ぎをし、フレーズ単位で覚えましょう。物語が文からできているように、次の曲式はフレーズから組み上がります。
        </p>
      </Section>

      <Section id="forms" title="曲式（形式）">
        <p>
          曲の<strong>形式</strong>
          とは、セクションがどの順番で現れ、どれが戻ってきてどれが新しいかという設計図です。セクションにはアルファベットを使い、最初をA、次の新しい部分をB、Aを少し変えたものをA′と書きます。よく出会うのは次の4つです。
        </p>
        <ul>
          <li>
            <strong>二部形式</strong>
            （A
            B、ふつう前半・後半それぞれを反復）：前半で主調から離れるか一息つき、後半でさらに広がってから主調へ戻ります。バロック舞曲の多くが二部形式で、2つのメヌエットもそうです（「メヌエット
            ト短調」の前半はB♭長調で終わります）。
          </li>
          <li>
            <strong>三部形式</strong>
            （A B
            A）：主題、対照的な中間部、そして主題の再現。チャイコフスキー「古いフランスの歌」は小さな三部形式（a
            a b a）で、「ミュゼット
            ニ長調」も慣例どおり最後に前半をもう一度弾くと三部形式になります。
          </li>
          <li>
            <strong>ロンド形式</strong>
            （A B A C
            A）：新しい部分（エピソード）を挟みながら主題がくり返し戻ってきます。「エリーゼのために」が代表例で、有名な主題が2つの対照的な中間部のあいだに戻ります。曲集に収録されているのはその最初のAセクションで、それ自体が小さなa
            b aになっています。
          </li>
          <li>
            <strong>主題と変奏（変奏曲）</strong>
            ：1つの主題を提示したあと、リズムや和声、表情を変えながら何度もくり返します。「歓喜の歌」はベートーヴェン交響曲第9番フィナーレの変奏主題です。
          </li>
        </ul>
        <Plate
          wide
          caption="曲集の4曲を反復も含めた実際の演奏順で並べています（長さは小節数に比例）。曲を選び、セクションをクリックして聴いてみてください。"
        >
          <FormTimeline
            forms={['period', 'binary', 'songForm', 'rondoSection']}
            labels={FORM_NAMES}
            readouts={{
              period:
                '楽節とその発展：最初のフレーズがDで問いかけ、2つ目がCで答えます。続いて新しいフレーズ、そして再び答えへ。',
              binary:
                '二部形式：16小節ずつの前後半をそれぞれ反復。後半はD長調を経て主調へ戻ります。',
              songForm: '三部形式（a a b a）：主題を2回、新しい中間部、そして主題が戻ります。',
              rondoSection:
                'ロンドのAセクション：主題、短い中間部、再び主題。前半・後半とも反復します。',
            }}
          />
        </Plate>
        <p>
          曲名には形式ではなく役割を表すものもあります。<strong>前奏曲（プレリュード）</strong>
          はもともと別の曲の前に弾く曲で、バッハのものはフーガの前に置かれますが、ショパンのものは1つの着想を結晶させた独立した小品です。
          <strong>練習曲（エチュード）</strong>
          はブルグミュラーの滑らかなパッセージのように特定の技術を磨く曲、
          <strong>性格的小品（キャラクターピース）</strong>
          はシューマン「兵士の行進」のように情景や気分の題名をもつ小品です。
        </p>
        <Aside title="2文でわかるソナタ形式">
          <p>
            ソナタや交響曲の第1楽章の多くでは、2つの主題（2つ目は別の調）を提示したあと、展開部でさまざまな調へ旅をします。その後、2つの主題が戻ってきますが、今度はどちらも主調で奏でられます。
          </p>
        </Aside>
      </Section>

      <Section id="try-it" title="試してみよう">
        <p>いくつかの抜粋を聴いて時代を当て、そのあと曲式の名前を確かめましょう。</p>
        <Plate>
          <ChoiceQuiz prompt="時代様式と曲式。" questions={QUESTIONS} onComplete={complete} />
        </Plate>
        <p>
          <Link href="/pieces">曲</Link>
          ページではすべての収録曲に時代と形式を明記しています。練習を始める前に、どのセクションがどこから始まるか印をつけておきましょう。
        </p>
      </Section>
    </>
  );
}
