import {
  CircleOfFifths,
  DegreeScale,
  Modulation,
  SharpsAndFlats,
  Transposed,
  type CircleLabels,
} from '../keyFigures.tsx';
import { Plate } from '../kit.tsx';
import { KeySignatures, MajorAndMinor, RelativeMinor, ScaleBuilder } from '../theoryFigures.tsx';
import type { TermTexts } from './index.ts';

const CIRCLE: CircleLabels = {
  major: '{tonic}長調',
  minor: '{tonic}短調',
  signature: (fifths) =>
    fifths === 0 ? '調号なし' : `${fifths > 0 ? 'シャープ' : 'フラット'}${Math.abs(fifths)}つ`,
  circle: '五度圏',
  staff: 'ト音記号の調号',
};

const TEXTS: TermTexts = {
  key: () => (
    <>
      <p>
        多くの旋律は最後に1つの音へ帰ってきます。その音が<strong>主音</strong>
        で、主音から始まる音階とそこに含まれるシャープ・フラットの集まりが「調」です。G長調の曲はF♯を含むG長音階の音を使い、Gで終わると落ち着いた響きになります。
      </p>
      <p>
        調は1つの和音だけでは決まらず、フレーズ全体を通して聴こえてくるものです。使う音のまとまりと、帰る場所になる1つの音が調をつくります。
      </p>
      <Plate caption="調を選んでみましょう：臨時記号で書いた音階と、調号で書いた音階を切り替えられます。">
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
    </>
  ),

  'key-signature': () => (
    <>
      <p>
        シャープ系では、最後のシャープから半音上が長調の主音です（F♯・C♯ならD長調）。フラット系では、後ろから2番目のフラットがそのまま長調の主音になります（B♭・E♭・A♭ならE♭長調）。フラット1つはF長調と覚えます。
      </p>
      <p>
        どの調号も長調の主音から半音3つ下にある短調と共有されます。たとえばシャープ2つはD長調にもB短調にもなります。どちらの調かは音楽の運び、とりわけ最後の和音で判断します。
      </p>
      <Plate caption="調を選ぶと大譜表の両段に調号が表示され、シャープやフラットの順番を確認できます。">
        <KeySignatures staffLabel="大譜表の調号" none="調号なし" />
      </Plate>
    </>
  ),

  'order-of-sharps-and-flats': () => (
    <>
      <p>
        シャープは前の音から完全5度上へ（F・C・G…）、フラットは完全5度下へ（B・E・A…）1つずつ足されていきます。順番を飛ばすことはないため、シャープ3つは必ずF♯・C♯・G♯です。
      </p>
      <p>
        シャープの順番は「ファ・ド・ソ・レ・ラ・ミ・シ」（F C G D A E
        B）、フラットはその逆の「シ・ミ・ラ・レ・ソ・ド・ファ」（B E A D G C
        F）と覚えておくと便利です。
      </p>
      <Plate caption="シャープ7つとフラット7つを順番に並べ、それぞれの音名を下につけています。">
        <SharpsAndFlats
          labels={{ sharps: 'ト音記号のシャープ7つ', flats: 'ト音記号のフラット7つ' }}
        />
      </Plate>
    </>
  ),

  'circle-of-fifths': () => (
    <>
      <p>
        いちばん上のCから時計回りに読むと、Gはシャープ1つ、Dは2つ、Aは3つと増えていきます。反時計回りではFがフラット1つ、B♭が2つ、E♭が3つです。いちばん下で両側が出会い、F♯長調とG♭長調は鍵盤上では同じ音階を別の名前で表したものになります。
      </p>
      <p>
        各長調の内側には同じ調号をもつ平行短調が並びます。隣り合う調どうしは音が1つしか違わないため、音楽は隣の調へもっとも自然に転調できます。
      </p>
      <Plate caption="外側の長調または内側の短調を選ぶと、五線に調号が出て音階が鳴ります。">
        <CircleOfFifths labels={CIRCLE} />
      </Plate>
    </>
  ),

  'relative-keys': () => (
    <>
      <p>
        平行短調は長音階の第6音から始まります（C長調ならA、G長調ならE）。長調の主音から半音3つ下がると平行短調、短調の主音から半音3つ上がると平行長調が見つかります。
      </p>
      <p>
        短調の曲では第7音（A短調ならG♯）に臨時記号をつけて半音高くすることがよくあります。そのシャープが見えたら、平行長調ではなく短調であることのわかりやすい目印です。
      </p>
      <Plate caption="長調を選んで平行短調に切り替えてみましょう：同じ音と同じ調号のまま、始まる音だけが変わります。">
        <RelativeMinor
          staffLabel="調号つきの長音階または平行短調"
          labels={{
            key: '長調',
            majorName: '{tonic}長調',
            minorName: '{tonic}短調',
            readout: {
              major: '{minor}短調は{major}長調の第6音から始まります。',
              minor: '{major}長調と同じ音と調号を使い、{minor}から{minor}まで進みます。',
            },
          }}
        />
      </Plate>
    </>
  ),

  'parallel-keys': () => (
    <>
      <p>
        主音は同じで、使う音が異なります。C短調はC長調の3つの音を半音下げ、E・A・BをE♭・A♭・B♭にします。響きの違いがいちばんはっきり聴こえるのは第3音で、C–Eが長、C–E♭が短です。
      </p>
      <p>
        作曲家は同主調どうしを行き来する表現をよく使います。短調の曲が最後に長三和音で終わったり、同じ旋律を短調に変えて陰影をつけたりします。
      </p>
      <Plate caption="C長調とC短調の『フレール・ジャック』：EがE♭に変わる1音だけで雰囲気が変わります。">
        <MajorAndMinor
          staffLabel="ト音記号の『フレール・ジャック』"
          labels={{ major: 'C長調', minor: 'C短調' }}
        />
      </Plate>
    </>
  ),

  'scale-degrees': () => (
    <>
      <p>
        和声の柱になるのは主に3つの音度です。<strong>主音</strong>（1）は帰る場所。
        <strong>属音</strong>
        （5）は主音へ戻る力を持ち、その上の和音はほとんどの曲の終わりを導きます。
        <strong>下属音</strong>（4）の上の和音は、賛美歌の終わりで「アーメン」と歌う響きです。
      </p>
      <p>
        <strong>導音</strong>
        （7）は主音の半音下にあり、主音へ吸い寄せられるように上行します。短調でもこの半音をつくるために第7音を高めることが一般的です。
      </p>
      <Plate caption="C長音階：各音の下に音度の番号、一覧にそれぞれの名前を示しています。">
        <DegreeScale
          label="ト音記号のC長音階"
          names={['主音', '上主音', '中音', '下属音', '属音', '下中音', '導音']}
        />
      </Plate>
    </>
  ),

  transposition: () => (
    <>
      <p>
        すべての音を同じ音程だけ動かすので、音どうしの隔たりは変わらず、同じ旋律のまま高さだけが変わります。C長調からG長調へ移調すれば、G長調の調号（シャープ1つ）を使います。
      </p>
      <p>
        歌い手の声域に合わせて曲の高さを変えるときによく使われます。dacapoでも、曲のページから半音単位で移調できます。
      </p>
      <Plate caption="3つの調で書く『きらきら星』の出だし：音の高さが変わっても旋律は同じです。">
        <Transposed keyName="{tonic}長調" label="ト音記号の『きらきら星』" />
      </Plate>
    </>
  ),

  modulation: () => (
    <>
      <p>
        C長調の曲の中でFのかわりにF♯がくり返し現れ、やがてGで終止すると、G長調へ転調したことが耳ではっきりわかります。長調は属調へ、短調は平行長調へ転調することがもっとも多いです。
      </p>
      <p>
        なめらかに移る近道は、両方の調に共通する和音を使うことです。A短三和音はC長調ではvi、G長調ではiiにあたり、その次にG長調固有のD7が続くと、Gが新しい主音として定着します。
      </p>
      <Plate caption="C長調からG長調への転調。A短三和音は両方の調に共通し、D7からG長調へ導きます。">
        <Modulation
          label="C長調からG長調へ移る大譜表上の5つの和音"
          numerals={['C: I', 'IV', 'vi = ii', 'G: V7', 'I']}
        />
      </Plate>
    </>
  ),

  'closely-related-keys': () => (
    <>
      <p>
        C長調の近親調は、五度圏で両隣にあるG長調・F長調と、これら3つの平行短調であるA短調・E短調・D短調の計5つです。いずれも元の調と調号の差は最大1つだけです。
      </p>
      <p>A短調の近親調も同じ5つ（E短調・D短調・C長調・G長調・F長調）になります。</p>
      <Plate caption="調を選ぶと、その近親調に色がつきます。">
        <CircleOfFifths labels={CIRCLE} near />
      </Plate>
    </>
  ),
};

export default TEXTS;
