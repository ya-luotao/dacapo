import { SequenceExercise } from '../exercises.tsx';
import { Aside, Picture, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { FingerNumbers, FingeringOnStaff, FivePosition } from '../theoryFigures.tsx';

const RANGE: readonly [number, number] = [48, 71]; // C3–B4

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        座り方と手の形は、指がどれだけ自由に動くかを決めます。よい習慣はあとから直すより最初に身につけるほうがずっと楽で、長く練習しても疲れにくくなります。
      </p>

      <Section id="sitting" title="ピアノの前での座り方">
        <Picture
          src="learn/posture-from-the-side-ink.webp"
          alt="ピアノ椅子に座ったピアニストを横から見たイラスト。前腕は鍵盤と水平、背筋は伸び、両足が床にしっかり着いている。"
          caption="横から見た姿勢：前腕は鍵盤と水平、肘は体の少し前、背筋を伸ばし、両足裏を床に着けます。"
        />
        <ul>
          <li>中央Cの正面で、椅子の前半分のあたりに座ります。</li>
          <li>
            <strong>高さ</strong>
            ：前腕が鍵盤とほぼ水平になるようにします。低すぎると手首が鍵盤の下に落ち、高すぎると肩が上がります。椅子を調整するか、硬めのクッションで補いましょう。
          </li>
          <li>
            <strong>距離</strong>
            ：鍵盤に手を置いたとき、肘が体の少し前にくる位置です。脇腹に当たるようなら椅子を少し後ろへ下げます。
          </li>
          <li>背筋を伸ばし、腰からほんの少し前へ傾けます。肩は下げて力を抜きます。</li>
          <li>両足は床に平らに着け、右足はペダルの近くに置きます。</li>
        </ul>
        <Picture
          src="learn/seated-at-middle-c-ink.webp"
          alt="アップライトピアノの中央に後ろ向きで座り、鍵盤の中央を挟んで両手を置いているピアニストの銅版画風イラスト。"
          caption="後ろから見た姿勢：鍵盤の中央に座り、中央Cを挟んで両手を置きます。"
        />
      </Section>

      <Section id="hand-shape" title="手の形">
        <Picture
          src="learn/curved-hand-ink.webp"
          alt="鍵盤の上に置いた右手を横から見たイラスト。指はふんわり丸く、指先が鍵盤に触れ、手首は手と同じ高さにある。"
          caption="小さなボールを包むように指を丸め、親指は外側の側面で弾きます。手首は手の甲とほぼ水平に保ちます。"
        />
        <p>
          腕を体の横にだらりと下ろし、その自然な丸みを保ったまま鍵盤の上へ持ち上げてみましょう。指の腹ではなく指先で弾き、親指は外側の角を使います。手首は鍵盤の下に沈めたり上に持ち上げたりせず、水平に保ちます。
        </p>
        <Aside title="力を抜く">
          <p>
            手や手首、肩にこわばりを感じたら、一度手を止めて軽く振りましょう。力んだままでは弾きにくくなり、痛みを我慢して弾き続けるとけがにつながります。
          </p>
        </Aside>
      </Section>

      <Section id="finger-numbers" title="指番号">
        <p>
          ピアノの楽譜では、左右どちらの手も同じ番号で指を表します。親指が<strong>1</strong>
          、人差し指が<strong>2</strong>、中指が<strong>3</strong>、薬指が<strong>4</strong>
          、小指が<strong>5</strong>です。
        </p>
        <FingerNumbers
          alt="手のひらを下に向けて指を広げ、両親指を向かい合わせた両手のイラスト。"
          left="左手"
          right="右手"
          caption="両手とも親指が1、小指が5。番号は左右で鏡合わせになります。"
        />
        <p>特定の指がおすすめされる音符には、楽譜の上にその番号が書かれます。</p>
        <Plate caption="C、D、E、F、Gの上に1〜5の指番号。右手の最初のポジションです。">
          <FingeringOnStaff label="指番号がついた5つの音符" />
        </Plate>
      </Section>

      <Section id="five-fingers" title="5本指のポジション">
        <p>
          右手の親指を中央Cに置き、5本の指を1本ずつ隣の白鍵に並べます（1がC、2がD、3がE、4がF、5がG）。左手は1オクターブ下で鏡合わせにし、小指をC3、親指をG3に置きます。これが
          <strong>Cポジション</strong>で、最初の多くの曲はこの範囲だけで弾けます。
        </p>
        <Plate caption="それぞれの鍵盤を弾く指番号を表示しています。">
          <FivePosition labels={{ left: '左手', right: '右手', both: '両手' }} />
        </Plate>
      </Section>

      <Section id="try-it" title="試してみよう">
        <p>
          1鍵に1本の指で、丸い手の形を保ったまま上がって下りましょう。鍵盤だけでなく、表示される指番号にも目を向けてください。
        </p>
        <Plate>
          <SequenceExercise
            range={RANGE}
            keys={[60, 62, 64, 65, 67, 65, 64, 62, 60]}
            fingers={[1, 2, 3, 4, 5, 4, 3, 2, 1]}
            prompt="右手、中央Cの親指から始めます。"
          />
        </Plate>
        <Plate>
          <SequenceExercise
            range={RANGE}
            keys={[48, 50, 52, 53, 55, 53, 52, 50, 48]}
            fingers={[5, 4, 3, 2, 1, 2, 3, 4, 5]}
            prompt="左手、C3の小指から始めます。"
            onComplete={complete}
          />
        </Plate>
        <p>
          この手の形を保てば、これからの練習がぐっと楽になります。ここからは「演奏」「譜読み」、そして最初の「曲」で活かしていきましょう。
        </p>
      </Section>
    </>
  );
}
