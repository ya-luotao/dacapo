import { isBlack, pitchClass } from '../../../core/note.ts';
import { KeyQuiz } from '../exercises.tsx';
import { BlackGroups, FindKeys, LetterKeys, NameAnyKey } from '../keyboardFigures.tsx';
import { Aside, Picture, Plate, Section } from '../kit.tsx';
import { keyName, useCompleteLesson } from '../lesson.ts';

const THREE_OCTAVES: readonly [number, number] = [48, 83]; // C3–B5

const twoGroup = (midi: number) =>
  isBlack(midi) && pitchClass(midi) <= 3 ? `two${Math.floor(midi / 12)}` : null;
const isC = (midi: number) => (pitchClass(midi) === 0 ? `${midi}` : null);
const isF = (midi: number) => (pitchClass(midi) === 5 ? `${midi}` : null);

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        ピアノの鍵盤は、88個のキーがずらりと並ぶ壁のように見えます。でも実際は違います。12鍵の小さなパターンが、低いほうから高いほうへくり返されているだけです。この並びを一度覚えてしまえば、端から数えなくてもどの鍵盤でもすぐに見つけられます。
      </p>
      <Picture
        src="learn/seated-at-middle-c-ink.webp"
        alt="アップライトピアノの中央に後ろ向きで座り、鍵盤の中央を挟んで両手を置いているピアニストの銅版画風イラスト。"
        caption="鍵盤の中央、中央Cの正面に座ります。椅子はピアノと平行にし、背筋を伸ばして、前腕が鍵盤とほぼ水平になる高さにします。"
      />

      <Section id="twos-and-threes" title="2つ組と3つ組">
        <p>
          まずは黒鍵に注目しましょう。黒鍵は等間隔ではなく、<strong>2つ組</strong>と
          <strong>3つ組</strong>
          が交互に並んでいます。この並びが鍵盤の地図になります。すべての白鍵の名前は、この2つ組・3つ組のどこに位置するかで決まります。
        </p>
        <Plate
          wide
          caption="2つ組（青）と3つ組（琥珀色）の黒鍵。色は並びを見やすくするための印で、どの鍵盤もそのまま音が出ます。"
        >
          <BlackGroups labels={{ two: '2つ組', three: '3つ組', both: '両方' }} />
        </Plate>
        <p>
          では試してみましょう。この鍵盤にある「2つ組」をすべて見つけてください。各組から1鍵弾けば十分です。
        </p>
        <Plate>
          <FindKeys
            range={THREE_OCTAVES}
            groupOf={twoGroup}
            prompt="2つ組の黒鍵を、それぞれの組から1鍵ずつ弾いてください。"
          />
        </Plate>
        <Aside title="指先で確かめる">
          <p>
            本物のピアノなら、鍵盤を見なくても組がわかります。黒鍵の上を指でなぞると、2つと3つのあいだに少し広いすき間があるのを感じられます。
          </p>
        </Aside>
      </Section>

      <Section id="seven-letters" title="7つの音名">
        <p>
          白鍵にはアルファベットの最初の7文字、AからGまでの名前がつきます。Gの次はまたAに戻ります。音楽ではCから数えることが多いので、ここでも
          <strong>C D E F G A B</strong>、そして次のC、という順で覚えます。
        </p>
        <p>目印は2つだけで十分です。</p>
        <ul>
          <li>
            <strong>C</strong>は、2つ組の黒鍵のすぐ左隣にある白鍵です。
          </li>
          <li>
            <strong>F</strong>は、3つ組の黒鍵のすぐ左隣にある白鍵です。
          </li>
        </ul>
        <p>
          Cから順にアルファベットをたどると、2つ組の黒鍵のあいだがD、すぐ右隣がEです。Fからたどると、3つ組の黒鍵のあいだがGとA、すぐ右隣がBになります。
        </p>
        <Plate caption="2つ組の左隣がC、3つ組の左隣がF。残りの5音はアルファベット順に並びます。">
          <LetterKeys labels={{ c: 'C', f: 'F', all: '7音すべて' }} />
        </Plate>
        <Plate>
          <FindKeys
            range={THREE_OCTAVES}
            groupOf={isC}
            prompt="この鍵盤にあるCをすべて弾いてください。"
          />
        </Plate>
        <Plate>
          <FindKeys range={THREE_OCTAVES} groupOf={isF} prompt="次はFをすべて弾いてください。" />
        </Plate>
      </Section>

      <Section id="middle-c" title="中央Cとオクターブ">
        <p>
          あるCから次のCまでを<strong>オクターブ</strong>
          と呼びます。両端のCを数えて白鍵8個分です。上のCを除くと黒鍵を含めた12鍵のひとまとまりになり、そこから同じ並びがもう一度始まります。音名もくり返されるため、どのCかを区別できるように各オクターブに番号をつけます。
        </p>
        <p>
          ピアノの中央にいちばん近いCが<strong>C4</strong>で、<strong>中央C</strong>
          と呼ばれます。C4から上のBまではすべて第4オクターブ（D4、E4、……B4）です。次のCから第5オクターブ（C5）が始まります。下に降りると、中央Cのすぐ左のBがB3です。
        </p>
        <p>
          中央Cは鍵盤のホームポジションです。正面に座るとちょうど両手が出会う位置になり、ふつう右手は中央Cより上を、左手は中央Cより下を受け持ちます。
        </p>
        <Plate
          wide
          caption="88鍵すべてを表示し、すべてのCに名前をつけています。どの鍵盤を弾いても音名が表示され、別のオクターブの同じ音も光ります。"
        >
          <NameAnyKey />
        </Plate>
        <Aside title="鍵盤数が少ないキーボードでは">
          <p>
            フルサイズのピアノはA0からC8まであります。61鍵や49鍵のキーボードでも中央Cは同じC4ですが、少し左寄りに位置します。迷ったら、中央Cだと思う鍵盤を上の図で弾いて音名を確かめてください。
          </p>
        </Aside>
      </Section>

      <Section id="try-it" title="試してみよう：音名から鍵盤を探す">
        <p>
          ここまでをまとめましょう。音名とオクターブ番号が出ます。端から数えず、黒鍵の組とオクターブをたよりに探してみてください。
        </p>
        <Plate>
          <KeyQuiz
            range={THREE_OCTAVES}
            items={[60, 62, 64, 67, 57, 53, 72, 71, 55, 65].map((key) => ({
              key,
              ask: `${keyName(key, 'ja')}を弾いてください`,
            }))}
            onComplete={complete}
          />
        </Plate>
        <p>
          これで鍵盤の全体像がわかりました。1つのパターン、7つの文字、そしてオクターブの番号です。次のレッスンでは五線に進み、5本の線の上の音符がどの鍵盤を指すのかを見ていきます。
        </p>
      </Section>
    </>
  );
}
