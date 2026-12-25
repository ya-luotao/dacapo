import type { TempoName } from '../../../core/tempoNames.ts';
import { Articulation, DynamicLevels, Hairpins } from '../expressionFigures.tsx';
import { Plate } from '../kit.tsx';
import { FermataPhrase, TempoChange, TempoScale, type TempoChangeKind } from '../tempoFigures.tsx';
import type { TermTexts } from './index.ts';

const TOUCHES = {
  legato: {
    name: 'レガート',
    text: '次の鍵盤を押す瞬間に前の鍵盤を離します。最初のスラーの終わりで小さく息継ぎします。',
  },
  nonLegato: {
    name: 'ノン・レガート',
    text: '各音を長さのほとんどまで保ちつつ、音と音の間をわずかに切ります。',
  },
  staccato: {
    name: 'スタッカート',
    text: '短く切ります：元の長さの半分以下で離し、残りは無音にします。',
  },
  tenuto: {
    name: 'テヌート',
    text: '音符の長さを十分に保ち、少し重みを乗せて弾きます。',
  },
};

function Scale({ mark, caption }: { mark: TempoName; caption: string }) {
  return (
    <Plate caption={caption}>
      <TempoScale mark={mark} label="各速度記号とメトロノームにおける1分間の拍数" />
    </Plate>
  );
}

function Change({ kind, caption }: { kind: TempoChangeKind; caption: string }) {
  return (
    <Plate caption={caption}>
      <TempoChange kind={kind} label="時間間隔に比例して並べた拍の図" />
    </Plate>
  );
}

const MARK_CAPTION = '速度記号全体の中での位置。どの用語を押してもその速さで8拍聴けます。';

const TEXTS: TermTexts = {
  tempo: () => (
    <>
      <p>
        イタリア語の速度記号は速さだけでなく曲の性格も伝えます。allegroの本来の意味は「速く」の前に「快活に」です。メトロノーム記号が数値を定め、速度記号が表情を与えます。
      </p>
      <p>
        言葉だけが書かれた曲もたくさんあります。その場合の速さは弾き手が判断し、曲中でいちばん細かい音をきれいに弾ける速さが上限になります。
      </p>
      <Scale mark="andante" caption={MARK_CAPTION} />
    </>
  ),

  'metronome-mark': () => (
    <>
      <p>
        記号に書かれた音符が1拍の単位です。6/8拍子なら「♩. =
        60」のように付点4分音符を数え、ゆったりした2/2拍子では2分音符を基準にします。
      </p>
      <p>
        M.M.は1815年にメトロノームの特許を取得した製作家メルツェルの名（Maelzel's
        Metronome）に由来します。ベートーヴェンは楽譜にメトロノーム記号を書き込んだ最初期の作曲家です。
      </p>
      <Scale
        mark="allegro"
        caption="♩ = 120はちょうどAllegroの始まりです。どの用語を押しても速さを聴けます。"
      />
    </>
  ),

  grave: () => (
    <>
      <p>
        イタリア語で「重々しく、荘厳に」。もっとも遅い速度記号で、速い楽章の前に置かれる重厚な序奏によく見られます。ベートーヴェンの『悲愴ソナタ』の冒頭が代表的です。
      </p>
      <Scale mark="grave" caption={MARK_CAPTION} />
    </>
  ),

  largo: () => (
    <>
      <p>
        イタリア語で「幅広く」。遅いテンポの中にも間延びしない豊かで広がりのある響きを求めます。ドヴォルザークの交響曲第9番『新世界より』の緩徐楽章がLargoです。
      </p>
      <Scale mark="largo" caption={MARK_CAPTION} />
    </>
  ),

  larghetto: () => (
    <>
      <p>
        largoの縮小形で「少し幅広く」。依然としてゆっくりですが、ラルゴより軽やかで前へ進む動きがあります。モーツァルトの『クラリネット五重奏曲』の緩徐楽章がLarghettoです。
      </p>
      <Scale mark="larghetto" caption={MARK_CAPTION} />
    </>
  ),

  adagio: () => (
    <>
      <p>
        「くつろいで」を意味するad
        agioに由来します。Adagioの指示をもつ緩徐楽章が非常に多いため、緩徐楽章そのものを「アダージョ」と呼ぶこともあります。ベートーヴェンの『月光ソナタ』第1楽章はAdagio
        sostenutoです。
      </p>
      <Scale mark="adagio" caption={MARK_CAPTION} />
    </>
  ),

  andante: () => (
    <>
      <p>
        「歩く」を意味するandareに由来し、急がず、それでいて立ち止まらずに進む歩みの速さです。ハイドンの交響曲第94番『驚愕』第2楽章がAndanteです。
      </p>
      <p>
        andantinoはふつうandanteより少し速めにとられますが、時代や作曲家によって解釈が分かれることもあります。
      </p>
      <Scale mark="andante" caption={MARK_CAPTION} />
    </>
  ),

  moderato: () => (
    <>
      <p>
        速すぎず遅すぎない中庸のテンポです。allegro moderato（ほどよいアレグロ）やandante
        moderato（落ち着いたアンダンテ）のように、ほかの速度記号を修飾してもよく使われます。
      </p>
      <Scale mark="moderato" caption={MARK_CAPTION} />
    </>
  ),

  allegro: () => (
    <>
      <p>
        イタリア語で「陽気に、快活に」を意味し、音楽では速いテンポの代表になりました。ソナタの第1楽章や終楽章の多くがAllegroです。allegrettoは「やや快活に」で、より軽やかで少し控えめな速さです。
      </p>
      <Scale mark="allegro" caption={MARK_CAPTION} />
    </>
  ),

  presto: () => (
    <>
      <p>
        イタリア語で「素早く、機敏に」。アレグロよりさらに速く、ベートーヴェンの『月光ソナタ』終楽章はPresto
        agitatoと書かれています。
      </p>
      <Scale mark="presto" caption={MARK_CAPTION} />
    </>
  ),

  prestissimo: () => (
    <>
      <p>
        prestoの最上級で、音を粒立てて弾けるかぎり最大限の速さを意味します。使われるのはまれで、曲末の短い締めくくりなどに限られます。
      </p>
      <Scale mark="prestissimo" caption={MARK_CAPTION} />
    </>
  ),

  ritardando: () => (
    <>
      <p>
        ritardandoもrallentandoも少しずつ遅くする指示で、多くの演奏家は同じ意味として扱います。これに対しritenuto（riten.）は、その場ですぐにテンポを落とす指示です。
      </p>
      <Change
        kind="rit"
        caption="安定した4拍のあとでrit.：拍と拍の間隔が少しずつ広がっていきます。"
      />
    </>
  ),

  accelerando: () => (
    <>
      <p>
        急に飛び上がるのではなく、1拍ずつ均等に速度を上げていきます。stringendo（「引き締める」の意）も加速の指示ですが、緊張感の高まりを伴うときに使われます。
      </p>
      <Change
        kind="accel"
        caption="安定した4拍のあとでaccel.：拍と拍の間隔が少しずつ詰まっていきます。"
      />
    </>
  ),

  'a-tempo': () => (
    <>
      <p>
        直前のrit.やaccel.、ルバートを解除し、それまで保っていた速さへ戻します。別のテンポの区間を経たあとで曲の冒頭の速さに戻すときはTempo
        primo（Tempo I）を使います。
      </p>
      <Change
        kind="atempo"
        caption="一定の拍からrit.で減速し、a tempoでただちに最初の速さへ戻ります。"
      />
    </>
  ),

  rubato: () => (
    <>
      <p>
        イタリア語で「盗まれた」という意味です。ある音を少し長めに歌ったぶん、前後の音から時間を借りて全体としてつじつまを合わせます。上の旋律が伸縮しても、左手は比較的安定した拍を刻むことが多いです。
      </p>
      <p>
        とりわけロマン派の音楽、なかでもショパンの作品に欠かせません。やりすぎると拍の輪郭が失われます。
      </p>
    </>
  ),

  fermata: () => (
    <>
      <p>
        どれだけ伸ばすかは演奏者に委ねられ、記譜の約2倍ほど保つのが目安です。休符の上にあれば静寂を長く保ち、曲の最後の和音にあれば響きが消えゆくまで待ちます。
      </p>
      <Plate caption="Gで立ち止まるフレーズを、フェルマータありとなしで聴き比べてみましょう。">
        <FermataPhrase
          label="C、B、A、フェルマータつきのG、そしてC"
          labels={{ held: 'フェルマータあり', plain: 'なし' }}
        />
      </Plate>
    </>
  ),

  'dynamic-marks': () => (
    <>
      <p>
        文字はすべてイタリア語に由来します。pはpiano（弱く）、fはforte（強く）、mはmezzo（半分・やや）です。弱いほうから順にpp、p、mp、mf、f、ffとなります。
      </p>
      <p>
        強弱は絶対値ではなく相対的なものです。子守歌のfと行進曲のfは異なり、楽器や部屋の響きによっても加減が変わります。
      </p>
      <Plate caption="強弱を選んで、同じフレーズの音量変化を聴いてみましょう。">
        <DynamicLevels
          staffLabel="強弱記号をつけたト音記号上の『歓喜の歌』冒頭"
          labels={{
            all: 'ppからffまで',
            levels: {
              pp: { name: 'pianissimo', meaning: 'きわめて弱く' },
              p: { name: 'piano', meaning: '弱く' },
              mp: { name: 'mezzo-piano', meaning: 'やや弱く' },
              mf: { name: 'mezzo-forte', meaning: 'やや強く' },
              f: { name: 'forte', meaning: '強く' },
              ff: { name: 'fortissimo', meaning: 'きわめて強く' },
            },
          }}
        />
      </Plate>
    </>
  ),

  crescendo: () => (
    <>
      <p>
        イタリア語で「成長する・増す」。手前の強弱から始まり、次の強弱記号へ向かって音量を高めます。到達点が書かれていないときは演奏者が決め、伸びしろを残せるよう控えめな音量から始めます。
      </p>
      <Plate caption="同じ音量のふくらみを、松葉記号と文字の両方で表しています。">
        <Hairpins
          staffLabel="Gまで上がって戻る9つの音と、その下のクレッシェンドおよびディミヌエンド記号"
          labels={{ hairpins: '松葉記号', words: '文字' }}
        />
      </Plate>
    </>
  ),

  diminuendo: () => (
    <>
      <p>
        イタリア語で「減少する」。decrescendoも同じ意味です。数小節にわたる長いディミヌエンドは、フレーズや曲全体の締めくくりによく使われます。
      </p>
      <Plate caption="同じ音量のふくらみを、松葉記号と文字の両方で表しています。">
        <Hairpins
          staffLabel="Gまで上がって戻る9つの音と、その下のクレッシェンドおよびディミヌエンド記号"
          labels={{ hairpins: '松葉記号', words: '文字' }}
        />
      </Plate>
    </>
  ),

  legato: () => (
    <>
      <p>
        イタリア語で「結ばれた」。次の鍵盤が下がると同時に前の鍵盤を上げることで、音と音の切れ目をなくします。スラーが終わるところで手首を軽く上げて小さな息継ぎをします。
      </p>
      <Plate caption="同じ旋律をレガートとノン・レガートで。自分で弾くと、音のつながり方がタイムラインに表示されます。">
        <Articulation
          touches={['legato', 'nonLegato']}
          labels={TOUCHES}
          staffLabel="CからGまで上がって戻る9つの音、スラーありとなし"
        />
      </Plate>
    </>
  ),

  staccato: () => (
    <>
      <p>
        イタリア語で「切り離された」。点は音の長さを短くするだけで拍の進み方は変えません。空白をはさんだあと、次の音は拍どおりに入ります。くさび形のスタッカーティッシモ（staccatissimo）はさらに短く切ります。
      </p>
      <Plate caption="同じ旋律をスタッカートとテヌートで。自分で弾くと、各音を保った長さがタイムラインに表示されます。">
        <Articulation
          touches={['staccato', 'tenuto']}
          labels={TOUCHES}
          staffLabel="CからGまで上がって戻る9つの音、点または短い横線つき"
        />
      </Plate>
    </>
  ),

  dolce: () => (
    <p>
      イタリア語で「甘く」。音量だけでなく音色に関わる指示で、角のない柔らかなタッチで優しく響かせます。旋律の冒頭でpと並べて書かれることがよくあります。
    </p>
  ),

  cantabile: () => (
    <p>
      イタリア語で「歌うように」。伴奏の上で旋律を歌わせます。音をつなげ、歌手の息遣いのようにフレーズを形づくり、伴奏側の手は控えめに弾きます。ショパンは弟子たちに名歌手の歌を聴くよう勧めました。
    </p>
  ),

  espressivo: () => (
    <p>
      フレーズがもともと持つ表情をさらに引き出す指示です。強弱のうねりを深め、音楽が傾く箇所にわずかな間を与えます。特定の1フレーズやソロ旋律、主題の再現部によく書かれます。
    </p>
  ),

  modifiers: () => (
    <>
      <p>
        修飾する言葉の前後に添え、組み合わせて使うこともできます（poco più mosso：もう少し速く）。
      </p>
      <Plate>
        <table className="term-table">
          <thead>
            <tr>
              <th scope="col">語</th>
              <th scope="col">意味</th>
              <th scope="col">用例</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">molto</th>
              <td>非常に、大いに</td>
              <td>molto rit.：大きく遅くする</td>
            </tr>
            <tr>
              <th scope="row">poco</th>
              <td>少し</td>
              <td>poco cresc.：少し強くする</td>
            </tr>
            <tr>
              <th scope="row">poco a poco</th>
              <td>少しずつ</td>
              <td>poco a poco accel.：徐々に速くする</td>
            </tr>
            <tr>
              <th scope="row">più</th>
              <td>より多く、さらに</td>
              <td>più mosso：より動きをもって、速く</td>
            </tr>
            <tr>
              <th scope="row">meno</th>
              <td>より少なく</td>
              <td>meno mosso：動きを控えて、遅く</td>
            </tr>
            <tr>
              <th scope="row">sempre</th>
              <td>常に、ずっと</td>
              <td>sempre legato：一貫してレガートで</td>
            </tr>
            <tr>
              <th scope="row">subito</th>
              <td>急に、ただちに</td>
              <td>subito p：急に弱く</td>
            </tr>
            <tr>
              <th scope="row">non troppo</th>
              <td>過度にならないように</td>
              <td>allegro ma non troppo：速く、ただし速すぎずに</td>
            </tr>
          </tbody>
        </table>
      </Plate>
    </>
  ),
};

export default TEXTS;
