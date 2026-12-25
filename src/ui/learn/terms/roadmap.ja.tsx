import { Plate } from '../kit.tsx';
import { ROADMAPS } from '../roadmapExamples.ts';
import { Barlines, Ottava, RoadMap } from '../roadmapFigures.tsx';
import type { TermTexts } from './index.ts';

const PLAYED = '演奏順：';
const LISTEN = '再生すると各小節が1音ずつ鳴り、前に戻ったときは同じ音がもう一度聴こえます。';

const TEXTS: TermTexts = {
  barline: () => (
    <>
      <p>
        小節線は拍をひとまとまりに区切ります。4/4拍子なら1小節に4拍が入り、小節線の直後の1拍目がいちばん強い拍です。小節内に書かれた臨時記号は、次の小節線まで有効です。
      </p>
      <p>
        複縦線はセクションの区切りを示し、調号や拍子が変わる場所によく置かれます。細い線と太い線の組み合わせが終止線で曲の終わりを表し、その手前に点を2つ添えると戻る指示、すなわち反復記号になります。
      </p>
      <Plate caption="左から順に4種類の小節線。">
        <Barlines
          label="小節線、複縦線、反復記号、終止線で区切られた4つの小節"
          names={['小節線', '複縦線', '反復', '終止線']}
        />
      </Plate>
    </>
  ),

  'repeat-sign': () => (
    <>
      <p>
        縦線の右に点がある記号が反復の始まり、左に点がある記号が反復の終わりです。終わりの記号まで弾いたら始まりの記号へ戻り、2回目は記号を越えて先へ進みます。
      </p>
      <p>
        始まりの記号がないときは曲の冒頭に戻ります。特別な指示がないかぎり、その区間は合計2回演奏します。
      </p>
      <Plate caption={LISTEN}>
        <RoadMap
          bars={ROADMAPS.repeat}
          label="5小節のうち2〜4小節目が反復記号で挟まれた例"
          orderLabel={PLAYED}
        />
      </Plate>
    </>
  ),

  'first-and-second-endings': () => (
    <>
      <p>
        括弧の前までの小節は1回目も2回目も同じように弾き、終わり方だけを変えます。1番カッコは通常、反復の始まりへ戻る流れをつくり、2番カッコは次の展開や曲の終わりへ進みます。
      </p>
      <p>
        「1.
        2.」と書かれた括弧は1回目と2回目の両方で弾きます。3番カッコ（3.）がある区間は合計3回演奏します。
      </p>
      <Plate caption={LISTEN}>
        <RoadMap
          bars={ROADMAPS.endings}
          label="1〜3小節目を反復し、3小節目が1番カッコ、4小節目が2番カッコの例"
          orderLabel={PLAYED}
        />
      </Plate>
    </>
  ),

  'da-capo': () => (
    <>
      <p>
        capoは「頭」を意味します。D.C.は1小節目へ戻る合図で、単独で書かれていれば最初から最後まで通して弾き直します。dacapoの名前もこの言葉に由来します。
      </p>
      <p>
        戻ったあとは途中の反復を省略し、括弧がある箇所も最後のカッコだけを選ぶのが通例です。メヌエットとトリオでは、トリオの終わりに「Menuet
        D.C.」とあり、反復なしでメヌエットへ戻ります。
      </p>
      <Plate caption={LISTEN}>
        <RoadMap
          bars={ROADMAPS.daCapo}
          label="4小節のうち2小節目の終わりにFine、4小節目の終わりにD.C. al Fineがある例"
          orderLabel={PLAYED}
        />
      </Plate>
    </>
  ),

  'dal-segno': () => (
    <>
      <p>
        セーニョ記号は戻り先となる小節の上に書かれ、くり返さない序奏の直後に置かれることがよくあります。D.S.
        al FineならFineまで、D.S. al Codaなら「To Coda」まで弾いてコーダへ飛びます。
      </p>
      <Plate caption={LISTEN}>
        <RoadMap
          bars={ROADMAPS.dalSegno}
          label="4小節のうち2小節目の上にセーニョ、3小節目の終わりにFine、4小節目の終わりにD.S. al Fineがある例"
          orderLabel={PLAYED}
        />
      </Plate>
    </>
  ),

  fine: () => (
    <>
      <p>
        最初に通るときはFineをそのまま通過します。D.C.やD.S.で戻ってきたあとに初めて有効になり、反復の終わりに置かれていることも多く、戻ったあとは反復せず1回で終わります。
      </p>
      <Plate caption={LISTEN}>
        <RoadMap
          bars={ROADMAPS.fine}
          label="1〜2小節目に反復とFineがあり、3〜4小節目の終わりにD.C. al Fineがある例"
          orderLabel={PLAYED}
        />
      </Plate>
    </>
  ),

  coda: () => (
    <>
      <p>
        codaはイタリア語で「尻尾」の意味です。記号は対で使われ、戻ってきたあと「To
        Coda」と添えられた記号で途中を離れ、終結部の頭にあるもう1つのコーダ記号へ着地します。間にある小節はいくつあっても飛ばします。
      </p>
      <Plate caption={LISTEN}>
        <RoadMap
          bars={ROADMAPS.coda}
          label="6小節のうち2小節目にセーニョ、3小節目の終わりにTo Coda、4小節目の終わりにD.S. al Coda、5小節目からコーダの例"
          orderLabel={PLAYED}
        />
      </Plate>
    </>
  ),

  ottava: () => (
    <>
      <p>
        五線よりずっと高い音は加線が増えて読みにくくなります。8vaの点線の下に1オクターブ低く書いておけば読みやすく、点線が終わる場所か「loco」の表記で元の高さに戻ります。
      </p>
      <p>
        音符の下に書かれる8vb（または8va bassa）は1オクターブ低く弾く指示です。col
        8vaは元の音と1オクターブ上の音をオクターブで同時に弾きます。
      </p>
      <Plate caption="同じ3つの音を、8vaの線の下で記譜した場合と実際の高さで記譜した場合で比べています。">
        <Ottava
          label="8vaの下に書かれたC5・D5・E5と、実際の高さのC6・D6・E6"
          written="記譜"
          played="実音"
        />
      </Plate>
    </>
  ),
};

export default TEXTS;
