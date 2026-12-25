import {
  EnharmonicPair,
  IntervalPair,
  IntervalTable,
  type IntervalRow,
} from '../intervalFigures.tsx';
import { Plate } from '../kit.tsx';
import { StepExplorer } from '../theoryFigures.tsx';
import type { TermTexts } from './index.ts';

const ROWS: readonly IntervalRow[] = [
  { name: '短2度', short: 'm2', halfSteps: 1, upper: 'Db4' },
  { name: '長2度', short: 'M2', halfSteps: 2, upper: 'D4' },
  { name: '短3度', short: 'm3', halfSteps: 3, upper: 'Eb4' },
  { name: '長3度', short: 'M3', halfSteps: 4, upper: 'E4' },
  { name: '完全4度', short: 'P4', halfSteps: 5, upper: 'F4' },
  { name: '三全音', short: 'TT', halfSteps: 6, upper: 'F#4' },
  { name: '完全5度', short: 'P5', halfSteps: 7, upper: 'G4' },
  { name: '短6度', short: 'm6', halfSteps: 8, upper: 'Ab4' },
  { name: '長6度', short: 'M6', halfSteps: 9, upper: 'A4' },
  { name: '短7度', short: 'm7', halfSteps: 10, upper: 'Bb4' },
  { name: '長7度', short: 'M7', halfSteps: 11, upper: 'B4' },
  { name: '完全8度', short: 'P8', halfSteps: 12, upper: 'C5' },
];

function Pair({ low, high, readout }: { low: string; high: string; readout: string }) {
  return (
    <Plate caption="聴いてみましょう：2つの音を順に鳴らしたあと、同時に鳴らします。鍵盤上の数字は半音の数です。">
      <IntervalPair low={low} high={high} readout={readout} label={`譜表上の${low}と${high}`} />
    </Plate>
  );
}

const TEXTS: TermTexts = {
  interval: () => (
    <>
      <p>
        下の音から上の音まで両端を含めて音名を数えます。C、D、Eは3文字なので、CからEは
        <strong>3度</strong>です。五線上では、3度は線から次の線、または間から次の間へ移ります。
      </p>
      <p>
        度数だけでは実際の鍵盤上の広さは決まりません。CからEもCからE♭も同じ3度ですが、前者は半音4つ、後者は半音3つです。度数の前につく「長」「短」といった言葉で区別します。
      </p>
      <Pair low="C4" high="E4" readout="3度：半音4つ" />
    </>
  ),

  'half-step': () => (
    <>
      <p>
        五線上での半音は、同じ線や間にシャープやフラットがつく形（CからC♯）か、すぐ隣の線・間へ移る形（EからF）で表されます。半音の多くは黒鍵を含みますが、白鍵どうしの半音はE–FとB–Cの2か所だけです。
      </p>
      <Plate caption="どの鍵盤でも弾くかクリックすると、左右に半音離れた鍵盤に印がつきます。">
        <StepExplorer />
      </Plate>
    </>
  ),

  'whole-step': () => (
    <>
      <p>
        全音は間に鍵盤を1つまたぎます。CからDはC♯を、EからF♯はFをまたぎます。そのため白鍵から始まって黒鍵に着地する全音もあります。
      </p>
      <p>長音階は全音の間に半音が2か所入る並びで、「全・全・半・全・全・全・半」と進みます。</p>
      <Pair low="C4" high="D4" readout="半音2つ" />
    </>
  ),

  enharmonic: () => (
    <>
      <p>
        すべての黒鍵には2通りの名前があります。FとGの間の黒鍵はF♯ともG♭とも呼ばれます。白鍵の一部にも別名があり、EはF♭、CはB♯と書くことがあります。
      </p>
      <p>
        どちらの名で書くかは調によって決まります。D長調にはすでにGがあるためF♯と書き、D♭長調にはすでにFがあるためG♭と書きます。
      </p>
      <Plate caption="F♯とG♭：楽譜では2通りの書き方、鍵盤では同じ1つの鍵です。">
        <EnharmonicPair a="F#4" b="Gb4" label="ト音記号のF♯とG♭" />
      </Plate>
    </>
  ),

  'interval-quality': () => (
    <>
      <p>
        2度・3度・6度・7度には2つの基本サイズがあります。広いほうが<strong>長</strong>
        、半音狭いほうが
        <strong>短</strong>です。1度・4度・5度・8度は基本が1種類で、<strong>完全</strong>
        と呼びます。
      </p>
      <p>
        長音程や完全音程を半音広げると<strong>増</strong>、短音程や完全音程を半音狭めると
        <strong>減</strong>になります。CからF♯は増4度、CからG♭は減5度で、どちらも半音6つ分です。
      </p>
      <Plate caption="中央Cから1オクターブまでのすべての音程。">
        <IntervalTable rows={ROWS} head={['音程', '半音数', 'Cからの例']} />
      </Plate>
    </>
  ),

  'minor-second': () => (
    <>
      <p>
        2つの音を同時に鳴らすと強くぶつかり合い、もっとも不協和な響きになります。続けて鳴らせば旋律が動ける最小の歩幅で、導音から主音へ向かうBからCの動きがその代表です。転回すると長7度になります。
      </p>
      <Pair low="E4" high="F4" readout="半音1つ" />
    </>
  ),

  'major-second': () => (
    <>
      <p>
        音階の隣り合う音の多くは長2度です。五線上では線からすぐ隣の間、または間からすぐ隣の線へ進み、鍵盤では半音2つ分離れています。転回すると短7度になります。
      </p>
      <Pair low="C4" high="D4" readout="半音2つ" />
    </>
  ),

  'minor-third': () => (
    <>
      <p>
        半音3つ、音名は3つ分（A–C、E–G、D–F）です。短三和音はいちばん下に短3度を持ち、短調らしい響きを生み出す大きな要因になります。転回すると長6度になります。
      </p>
      <Pair low="A4" high="C5" readout="半音3つ" />
    </>
  ),

  'major-third': () => (
    <>
      <p>
        長三和音の下半分をつくる音程で、C長調ではC–E、G長調ではG–Bにあたります。この上に短3度を重ねると長三和音が完成します。転回すると短6度になります。
      </p>
      <Pair low="C4" high="E4" readout="半音4つ" />
    </>
  ),

  'perfect-fourth': () => (
    <>
      <p>
        音名4つ分（C–F、G–C、D–G）の隔たりです。開けた響きながら、まだ落ち着ききらない印象があります。属音から主音へ上行する『アメイジング・グレイス』のDからGのように、曲の冒頭によく使われます。転回すると完全5度になります。
      </p>
      <Pair low="D4" high="G4" readout="半音5つ" />
    </>
  ),

  tritone: () => (
    <>
      <p>
        名前のとおり全音が3つ分（F–G–A–B）です。1オクターブをちょうど半分に割るため、転回しても三全音のままです。
      </p>
      <p>
        属七の和音にある緊張感の正体がこの音程です。G7ではBとFの間にあり、それぞれCとEへ解決したがります。Fから上のBと書けば増4度、Bから上のFと書けば減5度です。
      </p>
      <Pair low="F4" high="B4" readout="半音6つ" />
    </>
  ),

  'perfect-fifth': () => (
    <>
      <p>
        音名5つ分、線から線または間から間へ進みます（C–G、D–A、F–C）。オクターブに次いで安定した響きで、すべての長三和音と短三和音の根音と第5音の間にあります。ヴァイオリンやチェロの弦も完全5度で調弦されます。
      </p>
      <p>五度圏は、この音程ずつ調をたどっていく並びです。</p>
      <Pair low="C4" high="G4" readout="半音7つ" />
    </>
  ),

  'minor-sixth': () => (
    <>
      <p>
        音名6つ分、半音8つの隔たりです（Eから上のC、Aから上のF）。長3度を転回した音程で、同時に鳴らすと協和しつつも長6度よりやや陰りのある響きになります。
      </p>
      <Pair low="E4" high="C5" readout="半音8つ" />
    </>
  ),

  'major-sixth': () => (
    <>
      <p>
        Cから上のA、Gから上のEなど半音9つ分の音程で、短3度を転回した形です。2つの声部が並行して動くとき、3度と並んでいちばんよく使われます。
      </p>
      <Pair low="C4" high="A4" readout="半音9つ" />
    </>
  ),

  'minor-seventh': () => (
    <>
      <p>
        オクターブより全音1つ狭い音程です。G7（G・B・D・F）ではGとFの間にあり、和音がCへ進もうとする引力を生みます。転回すると長2度になります。
      </p>
      <Pair low="G4" high="F5" readout="半音10個" />
    </>
  ),

  'major-seventh': () => (
    <>
      <p>
        オクターブより半音1つ狭い音程です（CからB、FからE）。2音だけで鳴らすと鋭くぶつかりますが、長七の和音（C・E・G・B）の中では間の音が響きを和らげます。転回すると短2度になります。
      </p>
      <Pair low="C4" high="B4" readout="半音11個" />
    </>
  ),

  octave: () => (
    <>
      <p>
        1オクターブ離れた2つの音はとてもよく溶け合うため、同じ音名を使います。鍵盤上のどのCもCと呼び、オクターブ番号で区別します（中央CはC4）。上の音は下の音のちょうど2倍の速さで振動します。
      </p>
      <p>
        左手でオクターブを重ねると低音に厚みが出ます。音符の上に8vaと書いておけば、1オクターブ高い位置に加線をたくさん書かずに済みます。
      </p>
      <Pair low="C4" high="C5" readout="半音12個" />
    </>
  ),

  'interval-inversion': () => (
    <>
      <p>
        転回の前後の度数を足すと必ず9になります。2度は7度に、3度は6度に、4度は5度になります。種類も対になって入れ替わり、長は短に、短は長に、増は減に変わり、完全は完全のままです。
      </p>
      <p>
        Cから上のE（長3度）を転回するとEから上のC（短6度）になります。半音4つと8つを合わせると、ちょうど1オクターブの12個です。
      </p>
      <Pair low="C4" high="E4" readout="長3度：半音4つ" />
      <Pair low="E4" high="C5" readout="短6度：半音8つ" />
    </>
  ),

  'compound-interval': () => (
    <>
      <p>
        度数から7を引くと、元になっている1オクターブ内の音程がわかります。9度はオクターブと2度（9 −
        7 =
        2）、10度はオクターブと3度、12度はオクターブと5度です。種類もそのまま引き継ぎ、Cから1オクターブ上のDは長9度です。
      </p>
      <p>左手の10度は多くの人にとって手が届きにくいため、分散して弾くことがよくあります。</p>
      <Pair low="C4" high="D5" readout="長9度：半音14個" />
    </>
  ),

  'consonance-and-dissonance': () => (
    <>
      <p>
        協和音程はオクターブ・5度・4度・3度・6度、不協和音程は2度・7度・三全音です。4度は少し特別で、上の声部どうしでは協和しますが、古い音楽では低音との間の4度を不協和として扱いました。
      </p>
      <p>
        不協和音程には動き出そうとする力があり、G7の三全音B–FがC–Eへ進むように、多くの場合、順次進行で協和音程へ解決します。
      </p>
      <Pair low="C4" high="G4" readout="完全5度：協和" />
      <Pair low="B4" high="F5" readout="三全音：不協和" />
    </>
  ),
};

export default TEXTS;
