import { ChoiceQuiz, type ChoiceQuestion } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import {
  CompoundTime,
  RhythmLine,
  RhythmRows,
  RhythmTap,
  ValueCard,
  type Beat,
} from '../rhythmFigures.tsx';

const h: Beat = { duration: 'half' };
const q: Beat = { duration: 'quarter' };
const e: Beat = { duration: 'eighth' };
const s: Beat = { duration: 'sixteenth' };
const t: Beat = { duration: 'eighth', triplet: true };
const hd: Beat = { duration: 'half', dotted: true };
const qd: Beat = { duration: 'quarter', dotted: true };
const ed: Beat = { duration: 'eighth', dotted: true };
const qT: Beat = { duration: 'quarter', tie: true };
const eT: Beat = { duration: 'eighth', tie: true };
const sr: Beat = { duration: 'sixteenth', rest: true };
const qdr: Beat = { duration: 'quarter', dotted: true, rest: true };

const HOW_LONG = '何拍ぶんの長さですか？';
const WHICH_COUNT = '色のついた音符はどのカウントで弾きますか？';

const QUESTIONS: readonly ChoiceQuestion[] = [
  {
    id: 'dotted-quarter',
    question: HOW_LONG,
    figure: <ValueCard beat={qd} label="付点4分音符" />,
    options: ['¾', '1', '1½', '2'],
    answer: 2,
  },
  {
    id: 'sixteenth',
    question: HOW_LONG,
    figure: <ValueCard beat={s} label="16分音符" />,
    options: ['¼', '½', '¾', '1'],
    answer: 0,
  },
  {
    id: 'sixteenth-rest',
    question: HOW_LONG,
    figure: <ValueCard beat={sr} label="16分休符" />,
    options: ['¼', '½', '¾', '1'],
    answer: 0,
  },
  {
    id: 'dotted-eighth',
    question: HOW_LONG,
    figure: <ValueCard beat={ed} label="付点8分音符" />,
    options: ['¼', '½', '¾', '1'],
    answer: 2,
  },
  {
    id: 'e-s-s',
    question: WHICH_COUNT,
    figure: (
      <RhythmLine
        rhythm={[e, s, s, q]}
        time={[2, 4]}
        counts={false}
        current={2}
        label="8分音符、16分音符2つ、4分音符。2つ目の16分音符に色がついている"
      />
    ),
    options: ['1', 'e', '&', 'a'],
    answer: 3,
  },
  {
    id: 'triplet',
    question: WHICH_COUNT,
    figure: (
      <RhythmLine
        rhythm={[t, t, t, q]}
        time={[2, 4]}
        counts={false}
        current={2}
        label="3連符と4分音符。3連符の3つ目に色がついている"
      />
    ),
    options: ['1', 'trip', 'let', '2'],
    answer: 2,
  },
  {
    id: 'syncopation',
    question: WHICH_COUNT,
    figure: (
      <RhythmLine
        rhythm={[e, q, e]}
        time={[2, 4]}
        counts={false}
        current={1}
        label="8分音符、4分音符、8分音符。4分音符に色がついている"
      />
    ),
    options: ['1', '1 &', '2', '2 &'],
    answer: 1,
  },
  {
    id: 'six-eight',
    question: '8分の6拍子の1小節には、大きな拍がいくつありますか？',
    figure: (
      <RhythmLine
        rhythm={[e, e, e, e, e, e]}
        time={[6, 8]}
        counts={false}
        label="8分の6拍子の8分音符6つ"
      />
    ),
    options: ['2', '3', '6'],
    answer: 0,
  },
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        最初のリズムのレッスンでは、1拍とその半分を数えました。実際の曲では拍をもっと細かく割ったり、拍をまたいで音を伸ばしたり、あえて拍の裏に重心を置いたりします。このレッスンでは、初級曲のほとんどのリズムを読むために必要な記号をそろえます。
      </p>

      <Section id="dotted" title="もういちど付点音符">
        <p>
          付点は音符の長さを1.5倍にします。付点2分音符が 2＋1＝3拍だったのと同じように、
          <strong>付点4分音符</strong>は 1＋½＝1½拍になります。
        </p>
        <p>
          たいていは直後に8分音符が続いて2拍目の残りを埋めます。数え方は「1 (2) &amp;
          3」。1で弾き、2のあいだ伸ばし続け、2の「と（&amp;）」で次の音を弾きます。ここのリズムの下でカッコに入っているカウントは、声には出しても鍵盤は弾かない場所です。
        </p>
        <Plate
          wide
          caption="付点4分音符が2拍目をまたいで伸び、8分音符が「&」で入ります。まず聴いてから、一緒にカウントしてみましょう。"
        >
          <RhythmRows
            bracket
            rows={[
              { title: '付点2分音符、4分音符', rhythm: [hd, q] },
              { title: '付点4分音符、8分音符を2回', rhythm: [qd, e, qd, e] },
              { title: '付点4分音符、8分音符、2分音符', rhythm: [qd, e, h] },
            ]}
          />
        </Plate>
        <Aside title="待つのではなく、伸ばす">
          <p>
            よくあるつまずきは、早めに指を離して無音で待ってしまうことです。カッコのカウントのあいだも鍵盤を押さえたままにし、8分音符まで音をつなげましょう。
          </p>
        </Aside>
      </Section>

      <Section id="ties" title="タイ">
        <p>
          <strong>タイ</strong>
          は、同じ高さの2つの音符を弧でつなぐ記号です。最初の音を弾いたら2つ分の長さだけ伸ばし続け、2つ目の音は弾き直しません。
        </p>
        <p>
          タイには付点だけでは表せない働きがあります。拍をまたいだり小節線を越えたりして、1つの音符では書けない長さを表せるのです。4分音符と8分音符をタイでつなぐと、付点4分音符とまったく同じ響きになります。
        </p>
        <Plate
          wide
          caption="タイでつながれた2音は1つの音として響きます。2段目は付点4分音符＋8分音符と同じ響きで、最後は3/4拍子で3拍目を小節線の向こうへ伸ばしています。"
        >
          <RhythmRows
            bracket
            rows={[
              { title: 'タイでつないだ4分音符2つ', rhythm: [q, qT, q, q] },
              { title: '4分音符と8分音符のタイ', rhythm: [qT, e, e, h] },
              { title: '小節線を越えるタイ', rhythm: [q, q, qT, q, h], time: [3, 4] },
            ]}
          />
        </Plate>
        <Aside title="タイとスラーの違い">
          <p>
            <strong>スラー</strong>
            はタイと同じ弧に見えますが、異なる高さの音符をつなぎ、なめらかにつなげて弾くよう指示します。タイがつなぐのは必ず同じ高さの音どうしだけです。
          </p>
        </Aside>
      </Section>

      <Section id="sixteenths" title="16分音符">
        <p>
          <strong>16分音符</strong>
          には2本の符尾（はた）または2本の連桁がつきます。長さは1拍の4分の1で、4つで1拍を満たします。カウントは「1
          e &amp;
          a」（ワン・イー・アンド・ア）と数えます。16分休符は鉤が2つ、8分休符より1つ増えます。
        </p>
        <p>
          16分音符は8分音符と1拍を分け合うことがよくあります。8分音符＋16分音符2つは「1 &amp;
          a」、16分音符2つ＋8分音符は「1 e &amp;」です。<strong>付点8分音符</strong>
          は16分音符3つ分の長さなので、後ろに続く16分音符は次の拍の直前「a」に入ります。
        </p>
        <Plate
          wide
          caption="各段は2/4拍子の1小節です。2本目の横線が16分音符の目印で、短い横線はどの音符と組になるかを示します。"
        >
          <RhythmRows
            bracket
            bpm={60}
            rows={[
              { title: '4分音符、16分音符4つ', rhythm: [q, s, s, s, s], time: [2, 4] },
              { title: '8分音符、16分音符2つ', rhythm: [e, s, s, e, s, s], time: [2, 4] },
              { title: '16分音符2つ、8分音符', rhythm: [s, s, e, s, s, e], time: [2, 4] },
              { title: '付点8分音符、16分音符', rhythm: [ed, s, ed, s], time: [2, 4] },
            ]}
          />
        </Plate>
        <Aside title="短い音はきちんと短く">
          <p>
            付点8分音符と16分音符は、うっかりすると長さが近くなって緩みがちです。付点8分音符を16分音符3つ分しっかり保ち、最後の16分音符は次の拍にぎりぎり引き寄せて弾きます。
          </p>
        </Aside>
      </Section>

      <Section id="triplets" title="3連符">
        <p>
          拍を2等分ではなく3等分することもあります。上に数字の3がついた3つの8分音符が
          <strong>3連符</strong>
          です。2つ分の時間に3つの音を等間隔に収めるため、1音は1拍の3分の1になります。
        </p>
        <p>
          カウントは「1 trip let、2 trip
          let」と数えます。違いを聴き比べてみてください。ふつうの8分音符は行進のように進み、3連符は転がるような揺れが出ます。
        </p>
        <Plate
          wide
          caption="同じ拍を2等分、3等分、そして交互に並べた例です。縦の位置で拍頭がそろっています。"
        >
          <RhythmRows
            bracket
            spacing={88}
            rows={[
              { title: '8分音符：1拍に2音', rhythm: [e, e, e, e], time: [2, 4] },
              { title: '3連符：1拍に3音', rhythm: [t, t, t, t, t, t], time: [2, 4] },
              { title: '2等分、次に3等分', rhythm: [e, e, t, t, t], time: [2, 4] },
            ]}
          />
        </Plate>
        <Aside title="3音を均等に">
          <p>
            3連符は「短い音2つと長い音1つ」ではありません。数字のところでクリックに合わせ、「1 trip
            let」を均等に言いながら3音で1拍を満たしましょう。
          </p>
        </Aside>
      </Section>

      <Section id="syncopation" title="シンコペーション">
        <p>
          ふつう強い音は拍の頭から始まります。<strong>シンコペーション</strong>
          はそれを拍からずらし、拍のあいだに長い音を始めることで思いがけない位置にアクセントを生みます。ラグタイムやジャズ、ポピュラー音楽によく出てきます。
        </p>
        <p>
          もっとも定番の形は「8分・4分・8分」です。真ん中の4分音符が1拍目の裏（&amp;）から始まり、2拍目をまたいで伸びます。拍をまたぐタイも同じ効果を生みます。どちらも拍頭では音を出さず、それでも奥では拍が一定に流れ続けます。
        </p>
        <Plate
          wide
          caption="カッコに入ったカウントは音を出さない拍頭です。前の音がそのまま伸び続けます。"
        >
          <RhythmRows
            bracket
            rows={[
              { title: '8分、4分、8分', rhythm: [e, q, e, e, q, e] },
              { title: '拍をまたぐタイ', rhythm: [e, eT, e, e, q, q] },
              { title: '1小節ずっと裏拍から', rhythm: [e, q, q, q, e] },
            ]}
          />
        </Plate>
        <Aside title="声に出して数える">
          <p>
            シンコペーションこそカウントがいちばん役立ちます。カッコの拍も含めてすべて声に出し、音符のある場所だけを弾きましょう。
          </p>
        </Aside>
      </Section>

      <Section id="six-eight" title="8分の6拍子">
        <p>
          <strong>8分の6拍子（6/8）</strong>
          の1小節には8分音符が6つ入りますが、6拍子ではありません。3つの8分音符を1まとまりとして大きな2拍で感じます（「1
          2 3 4 5
          6」の1と4に重み）。1拍は8分音符3つ分の付点4分音符で、8分音符は3つずつ連桁でまとめられます。
        </p>
        <p>
          3/4拍子にも8分音符は6つ入りますが、こちらは2つずつ3組（2音ずつの3拍）です。音符の数は同じでも拍の感じ方が違います。3/4はワルツのように3つで揺れ、6/8はジグや子守歌のように2つで揺れます。
        </p>
        <Plate caption="同じ8分音符6つを2通りのまとまりとクリックで比べます。3/4と6/8を切り替えて拍を聴き、「拍と8分音符」にするとまとまり方がはっきりわかります。">
          <CompoundTime
            labels={{ clicks: 'クリック音', beats: '拍だけ', eighths: '拍と8分音符' }}
          />
        </Plate>
        <p>
          4分音符と8分音符の組み合わせは、6/8らしい「長・短」の揺れを作ります。4分音符が8分2つ分、後ろの8分音符が3つ目です。付点4分音符は大きな1拍をまるごと埋めます。
        </p>
        <Plate
          wide
          caption="6/8では8分音符も拍より小さな音で鳴るので、6つすべてを数えながら聴けます。"
        >
          <RhythmRows
            bracket
            rows={[
              { title: '4分音符、8分音符', rhythm: [q, e, q, e], time: [6, 8] },
              { title: '8分音符3つ、付点4分音符', rhythm: [e, e, e, qd], time: [6, 8] },
              {
                title: '付点4分音符と付点4分休符',
                rhythm: [qd, qd, e, e, e, qdr],
                time: [6, 8],
              },
            ]}
          />
        </Plate>
      </Section>

      <Section id="try-it" title="試してみよう">
        <p>まず新しい音符の長さと入る位置を確かめ、次にテンポに合わせて叩いてみましょう。</p>
        <Plate>
          <ChoiceQuiz prompt="リズムを読みましょう。" questions={QUESTIONS} />
        </Plate>
        <Plate wide>
          <RhythmTap
            bracket
            bpm={60}
            prompt="カウントしながら、すべての音符のタイミングで好きな鍵盤を弾いてください。"
            rhythms={[
              [qd, e, q, q],
              [q, qT, e, e, q],
              [e, s, s, e, s, s, q, q],
              [ed, s, ed, s, h],
              [t, t, t, q, t, t, t, q],
              [e, q, e, q, q],
              { rhythm: [q, e, q, e], time: [6, 8] },
            ]}
            onComplete={complete}
          />
        </Plate>
        <p>
          「曲」ページのリズムモードでは実際の曲のすべての音をこうして測れます。新しいリズムがうまく取れないときは、「メトロノーム」を遅めにして1拍を2・3・4分割で鳴らしてみてください。8分の6拍子にも対応しています。
        </p>
      </Section>
    </>
  );
}
