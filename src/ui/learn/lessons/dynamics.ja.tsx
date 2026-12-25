import { Link } from 'wouter';
import { ChoiceQuiz, type ChoiceQuestion } from '../exercises.tsx';
import {
  Accents,
  Articulation,
  Balance,
  CrescendoExercise,
  DynamicLevels,
  Hairpins,
  MarkCard,
  VelocityMeter,
} from '../expressionFigures.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';

const TOUCHES = {
  legato: {
    name: 'レガート',
    text: '次の鍵盤が下がると同時に前の鍵盤を離します。最初のスラーの終わりでひと息つきます。',
  },
  nonLegato: { name: 'ノン・レガート', text: '音の長さをほとんど保ちつつ、わずかに切ります。' },
  staccato: { name: 'スタッカート', text: '短く：長さの半分ほどかそれ以下で離し、残りは無音。' },
  tenuto: { name: 'テヌート', text: '音の長さいっぱいまで、少し重みをかけて保ちます。' },
};

const QUESTIONS: readonly ChoiceQuestion[] = [
  {
    id: 'mp-mf',
    question: 'どちらが強い音ですか？',
    figure: null,
    options: ['mp', 'mf'],
    answer: 1,
  },
  {
    id: 'p-pp',
    question: 'いちばん弱い音はどれですか？',
    figure: null,
    options: ['p', 'pp', 'mp'],
    answer: 1,
  },
  {
    id: 'staccato',
    question: 'この音符の上の点は何を意味しますか？',
    figure: <MarkCard mark="staccato" label="上に点がついた音符" />,
    options: ['短く切って弾く', '少し長めに伸ばす', '強く弾く'],
    answer: 0,
  },
  {
    id: 'dim',
    question: '音符の下のこの記号は何を意味しますか？',
    figure: <MarkCard hairpin="dim" label="閉じる松葉記号の上にある4つの音符" />,
    options: ['だんだん強くする', 'だんだん弱くする', '最初の音だけ強く弾く'],
    answer: 1,
  },
  {
    id: 'accent',
    question: '1つの音符の上についたこの記号は？',
    figure: <MarkCard mark="accent" label="上にアクセントがついた音符" />,
    options: ['まわりの音より強く弾く', 'だんだん弱くする', '長さいっぱいまで保つ'],
    answer: 0,
  },
  {
    id: 'tenuto',
    question: 'この音符の上の短い横線は何を意味しますか？',
    figure: <MarkCard mark="tenuto" label="上に短い横線がついた音符" />,
    options: ['長さいっぱいまで保つ', '短く弾く', '弱く弾く'],
    answer: 0,
  },
  {
    id: 'relative',
    question: 'fはどれくらいの強さですか？',
    figure: null,
    options: ['いつでも厳密に同じ音量', 'その曲、そのピアノにとっての強い音'],
    answer: 1,
  },
  {
    id: 'balance',
    question: '右手が旋律、左手が和音のとき、どちらをはっきり響かせますか？',
    figure: null,
    options: ['旋律', '和音', '両方まったく同じ'],
    answer: 0,
  },
  {
    id: 'slur-end',
    question: 'スラーの終わりではどう弾きますか？',
    figure: null,
    options: [
      '手を少し上げ、フレーズに呼吸を入れる',
      '最後の音を長めに伸ばす',
      '最後の音を強く弾く',
    ],
    answer: 0,
  },
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        同じ音符でも、強く弾くか弱く弾くか、なめらかにつなぐか歯切れよく切るかで表情は大きく変わります。楽譜はその両方を記号で示しており、ただ音を鳴らすことと「音楽を奏でること」の差の多くがここにあります。このレッスンでは記号の意味を聴き分け、MIDIキーボードがあれば自分の演奏がどう響いているかも確かめられます。
      </p>

      <Section id="loud-and-soft" title="強弱">
        <p>
          音楽の強弱記号はイタリア語に由来します。<strong>ピアノ（piano）</strong>は弱く、
          <strong>フォルテ（forte）</strong>
          は強くという意味です。ピアノの正式名称「ピアノフォルテ」は、弱くも強くも弾ける楽器であることを表しています。楽譜では頭文字を太字の斜体で五線の下に書きます。
        </p>
        <ul>
          <li>
            <strong>pp</strong>（ピアニッシモ）：きわめて弱く
          </li>
          <li>
            <strong>p</strong>（ピアノ）：弱く
          </li>
          <li>
            <strong>mp</strong>（メゾ・ピアノ）：やや弱く
          </li>
          <li>
            <strong>mf</strong>（メゾ・フォルテ）：やや強く
          </li>
          <li>
            <strong>f</strong>（フォルテ）：強く
          </li>
          <li>
            <strong>ff</strong>（フォルティッシモ）：きわめて強く
          </li>
        </ul>
        <p>
          一度書かれた強弱記号は、次の記号が出るまで有効です。強さは絶対値ではなく相対的なものなので、子守歌のfは行進曲のfより穏やかになり、楽器や部屋によっても変わります。大切なのは段と段の差をはっきり作ることです。
        </p>
        <Plate caption="強弱記号を選んで「聴く」を押すと、同じフレーズが強弱を変えて鳴ります。もう1つのボタンでは最初の小節をppからffまで6段階で聴き比べられます。">
          <DynamicLevels
            staffLabel="ト音記号の「歓喜の歌」冒頭と強弱記号"
            labels={{
              all: 'ppからffまで',
              levels: {
                pp: { name: 'ピアニッシモ', meaning: 'きわめて弱く' },
                p: { name: 'ピアノ', meaning: '弱く' },
                mp: { name: 'メゾ・ピアノ', meaning: 'やや弱く' },
                mf: { name: 'メゾ・フォルテ', meaning: 'やや強く' },
                f: { name: 'フォルテ', meaning: '強く' },
                ff: { name: 'フォルティッシモ', meaning: 'きわめて強く' },
              },
            }}
          />
        </Plate>
        <p>
          ピアノの音量は鍵盤が下がる速さで決まります。速く押すほどハンマーが強く弦を打ちます（理由は
          <Link href="/learn/inside">ピアノの中はどうなっている？</Link>
          をご覧ください）。MIDIキーボードはこの速さを1から127の数値、<strong>ベロシティ</strong>
          として送ります。
        </p>
        <Plate caption="弱く弾いたり強く弾いたりして数音鳴らしてみてください。1本ごとの棒が打鍵の強さです。">
          <VelocityMeter label="最後に弾いた音" />
        </Plate>
        <Aside title="弱く弾くほうが難しい">
          <p>
            弱く粒をそろえて弾くのは、強く弾くよりずっと難しいものです。指先を鍵盤に触れたまま、ゆっくりと、しかし底まで確実に押し下げましょう。
          </p>
        </Aside>
      </Section>

      <Section id="louder-and-softer" title="だんだん強く、だんだん弱く">
        <p>
          <strong>クレッシェンド</strong>（<em>cresc.</em>）はだんだん強く、
          <strong>ディミヌエンド</strong>（<em>dim.</em>）や<strong>デクレッシェンド</strong>（
          <em>decresc.</em>
          ）はだんだん弱くという意味です。言葉のあとに破線が続き、変化が終わる位置を示します。同じ指示を細長いくさび形の
          <strong>松葉記号</strong>で表すことも多く、開いていけば強く、閉じていけば弱くなります。
        </p>
        <Plate caption="同じ強弱のうねりを2通りの記法で示しています。Gへ向かって強くなり、下りながら弱くなる変化を聴いてみてください。">
          <Hairpins
            staffLabel="Gまで上がって戻る9音と、その下のクレッシェンドとディミヌエンド"
            labels={{ hairpins: '松葉記号', words: '言葉' }}
          />
        </Plate>
        <Aside title="伸びしろを残しておく">
          <p>
            クレッシェンドは、そこから強くなれるだけの余地を残して弱めに始めましょう。最初の2音で強くなりきってしまうと、最後まで盛り上げられなくなります。
          </p>
        </Aside>
      </Section>

      <Section id="accents" title="アクセント">
        <p>
          音符の上または下につく小さな「&gt;」は<strong>アクセント</strong>
          で、その1音だけをまわりより強く弾きます。<strong>sf</strong>や<strong>sfz</strong>
          （スフォルツァンド、「力を込めて」）は、弱く弾いている途中などに現れる突然の強いアクセントです。その次の音からはすぐ元の音量に戻します。
        </p>
        <p>
          アクセントと松葉記号を混同しないようにしましょう。アクセントは小さく1音だけに属し、松葉記号は複数の音の下に長く伸びます。
        </p>
        <Plate caption="弱く弾くフレーズのなかで、アクセントは2音を際立たせ、sfは1音だけ鋭く突き出します。">
          <Accents
            staffLabel="弱く指定されたC長三和音の9音に、アクセントまたはsfがついた譜例"
            labels={{ accents: 'アクセント', sf: 'sf' }}
          />
        </Plate>
      </Section>

      <Section id="balance" title="和音の上に旋律を浮かび上がらせる">
        <p>
          両手で弾くとき、左右の音量が同じになることはめったにありません。片方が旋律を歌い、もう片方が伴奏を支えるため、同じ強弱記号のもとでも旋律を少し強めに弾いて浮かび上がらせます。これを
          <strong>声部のバランス</strong>
          と呼びます。多くの場合、右手のいちばん上の音が旋律で、左手は控えめに弾きます。
        </p>
        <Plate caption="「歓喜の歌」を和音つきで3通りに弾き比べます。意図どおりに聴こえるのは最初だけです。旋律がくっきり立ち、和音が下で支えています。">
          <Balance
            staffLabel="大譜表の「歓喜の歌」：ト音記号の旋律とヘ音記号の和音"
            labels={{ balanced: '旋律を前に', even: '同じ強さ', under: '和音を前に' }}
            readouts={{
              balanced: '旋律が和音より強く、歌うように浮かび上がっています。',
              even: 'すべて同じ音量で、旋律が和音に埋もれてしまいます。',
              under: '和音が旋律より強く、メロディーを追いにくくなっています。',
            }}
          />
        </Plate>
        <Aside title="片手ずつ練習する">
          <p>
            まず旋律だけを弾きます。次に和音だけを半分の音量で弾きます。それからその音量差を保ったまま両手を合わせましょう。
          </p>
        </Aside>
      </Section>

      <Section id="legato" title="つなげて弾く：レガート">
        <p>
          <strong>レガート</strong>
          （イタリア語で「結ばれた」）は、音と音のあいだにすき間を作らずなめらかにつなぐ奏法です。ピアノでは指で行います。歩くときに片足が着くと同時に反対の足が地面を離れるように、次の鍵盤が下がる瞬間に前の鍵盤を離します。
        </p>
        <p>
          高さの異なる複数の音を弧で結ぶ<strong>スラー</strong>
          は、そこをレガートで弾く印です。同時に文章の区切りのようにフレーズをまとめます。スラーの終わりでは手をわずかに持ち上げ、最後の音をほんの少し短くして次のフレーズへ呼吸を入れます。
        </p>
        <p>
          スラーも記号もない音は、音価のほとんどの長さを保ちます。どれくらい密につなぐかは時代や曲によって異なり、バッハでは少し切る
          <strong>ノン・レガート</strong>が多く、時代が下るにつれほぼつながる弾き方が増えます。
        </p>
        <Plate caption="両方を聴き比べてから、ご自身のキーボードで9音を弾いてみてください。下の棒は鍵盤を押さえていた長さで、緑の点はつながり、赤は途切れ、琥珀色は重なり（ミリ秒）を示します。">
          <Articulation
            touches={['legato', 'nonLegato']}
            labels={TOUCHES}
            staffLabel="CからGへ上がって戻る9音。スラー2つあり、またはスラーなし"
          />
        </Plate>
        <Aside title="ペダルは使わずに">
          <p>
            ダンパーペダルを踏むと指の動きに関係なく音が伸びてしまいます。レガートの練習はペダルなしで、指だけで音をつなげる力を育てましょう。
          </p>
        </Aside>
      </Section>

      <Section id="staccato" title="切って弾く：スタッカートとテヌート">
        <p>
          音符の上または下の点は<strong>スタッカート</strong>
          （「切り離して」）です。元の長さの半分以下を目安に短く弾き、鍵盤を軽やかに戻します。残りの時間は無音になりますが、休符が増えるわけではないので次の音は決まった拍どおりに入ります。
        </p>
        <p>
          短い横線は<strong>テヌート</strong>
          （「保って」）で、音の長さいっぱいまで、ときに少し重みを込めて弾きます。スタッカートの反対にあたる奏法です。
        </p>
        <Plate caption="スタッカートでは棒のあいだに広いすき間が空き、テヌートではほとんど空きません。両方弾いて比べてみてください。">
          <Articulation
            touches={['staccato', 'tenuto']}
            labels={TOUCHES}
            staffLabel="CからGへ上がって戻る9音に、点または横線がついた譜例"
          />
        </Plate>
        <Aside title="引き抜かず、軽く弾む">
          <p>
            スタッカートは手首や指先の軽い跳ね返りで弾き、手は鍵盤の近くに保ちます。大きく振り上げる必要はありません。
          </p>
        </Aside>
      </Section>

      <Section id="crescendo" title="試してみよう：クレッシェンド">
        <p>
          好きな鍵盤で5音、前の音より少しずつ強く弾いてみましょう。強弱を感知できるMIDIキーボードが必要です。1音ずつ順に強くなっていくか、最後の音が最初よりはっきり強くなっていれば合格です。
        </p>
        <Plate>
          <CrescendoExercise
            prompt="前の音より少しずつ強く、5音弾いてください。"
            skipTo="test-yourself"
            needsTouch="この練習には強弱を感知するMIDIキーボードが必要です。PCキーボードやクリック、タップは常に同じ音量になります。ここはスキップして、下の問題でレッスンを完了してください。"
            verdicts={{
              rising: 'きれいなクレッシェンドです。1音ごとに強くなっています。',
              overall:
                '全体としてはクレッシェンドになっていますが、途中で少し下がった段があります。1音ずつ少しずつ強める意識で試してみてください。',
              even: '5音ともほぼ同じ強さでした。1音ごとに鍵盤を押し下げる速さを少し上げてみましょう。',
              not: 'まだクレッシェンドになっていません。前の音より弱くなった箇所があります。弱めから始めて徐々に広げてみてください。',
            }}
          />
        </Plate>
      </Section>

      <Section id="test-yourself" title="理解度チェック">
        <Plate>
          <ChoiceQuiz prompt="記号を読みましょう。" questions={QUESTIONS} onComplete={complete} />
        </Plate>
        <p>
          MIDIキーボードがあれば、「スケール」では強さの粒のそろいを測れ、「曲」のリズムモードでは1音ずつのタイミングを測れます。弾きながら自分の耳でも確かめ、強弱とタッチで音楽を仕上げていきましょう。
        </p>
      </Section>
    </>
  );
}
