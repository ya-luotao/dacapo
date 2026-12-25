import { ChoiceQuiz } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import {
  BeatPulse,
  RhythmRows,
  RhythmTap,
  TimeSignatures,
  ValueCard,
  type Beat,
} from '../rhythmFigures.tsx';

const w: Beat = { duration: 'whole' };
const h: Beat = { duration: 'half' };
const q: Beat = { duration: 'quarter' };
const e: Beat = { duration: 'eighth' };
const hd: Beat = { duration: 'half', dotted: true };
const qr: Beat = { duration: 'quarter', rest: true };
const hr: Beat = { duration: 'half', rest: true };

const VALUES: readonly [Beat, string, number][] = [
  [w, '全音符', 4],
  [q, '4分音符', 1],
  [h, '2分音符', 2],
  [e, '8分音符', 0],
  [hd, '付点2分音符', 3],
  [hr, '2分休符', 2],
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        音の高さが「どこを弾くか」なら、リズムは「いつ弾くか」です。ほとんどの音楽の奥には脈拍のような一定の拍が流れていて、リズムはその拍を基準にそれぞれの音をどれくらい伸ばすかで決まります。
      </p>

      <Section id="beat" title="拍">
        <p>
          曲に合わせて足でトントンと刻む、それが<strong>拍</strong>
          です。メロディーが速く動いてもゆっくり動いても、拍は一定の速さを保ちます。その速さを
          <strong>テンポ</strong>
          と呼び、1分あたりの拍数（BPM）で表します。BPM60なら1秒に1拍です。
        </p>
        <Plate caption="拍をスタートして、合わせて好きな鍵盤を弾いてみましょう。早いと線の左、遅いと右に印がつきます。真ん中を狙ってください。">
          <BeatPulse labels={{ tempo: 'テンポ' }} />
        </Plate>
      </Section>

      <Section id="note-values" title="音符の長さ">
        <p>音符の形を見れば、何拍ぶん伸ばすかがわかります。</p>
        <ul>
          <li>
            <strong>全音符</strong>：白抜きのたま、符幹（ぼう）なし。4拍。
          </li>
          <li>
            <strong>2分音符</strong>：白抜きのたま、符幹あり。2拍。
          </li>
          <li>
            <strong>4分音符</strong>：黒塗りのたま、符幹あり。1拍。
          </li>
          <li>
            <strong>8分音符</strong>
            ：黒塗りのたまに符尾（はた）がつくか、隣と連桁（横線）でつながります。半拍で、2つで1拍になります。
          </li>
        </ul>
        <Plate
          wide
          caption="各段は4拍の1小節です。聴いてみましょう。まず1小節のクリックが予備カウントを刻み、その後クリックに合わせてピアノが音符を鳴らします。"
        >
          <RhythmRows
            rows={[
              { title: '全音符：4拍', rhythm: [w] },
              { title: '2分音符：各2拍', rhythm: [h, h] },
              { title: '4分音符：各1拍', rhythm: [q, q, q, q] },
              { title: '8分音符：各半拍', rhythm: [e, e, e, e, e, e, e, e] },
            ]}
          />
        </Plate>
        <Aside title="声に出して数える">
          <p>
            弾きながら声に出して数えましょう。4分音符は「1、2、3、4」。8分音符では拍のあいだに「と」を入れ、「1
            と 2 と 3 と 4 と」と数えます（楽譜の下では「1 &amp; 2
            &amp;」と表記します）。ここにあるすべてのリズムにカウントを表示しています。
          </p>
        </Aside>
      </Section>

      <Section id="rests-and-dots" title="休符と付点">
        <p>
          <strong>休符</strong>
          は音を鳴らさない時間です。音符と同じ長さがそろっています。全休符は線の下にぶら下がり、2分休符は線の上に乗り、4分休符はジグザグ、8分休符は小さな鉤形です。休符のあいだも拍は数え続け、弾かないでおきます。
        </p>
        <p>
          音符の右につく<strong>付点</strong>は、その音符の半分の長さを足します。付点2分音符は
          2＋1＝3拍です。
        </p>
        <Plate
          wide
          caption="休符も音符と同じように数えます。付点2分音符は小節の3拍ぶんを占めます。"
        >
          <RhythmRows
            rows={[
              { title: '4分音符、4分休符、2分音符', rhythm: [q, qr, h] },
              { title: '2分休符、4分音符2つ', rhythm: [hr, q, q] },
              { title: '付点2分音符、4分音符', rhythm: [hd, q] },
            ]}
          />
        </Plate>
      </Section>

      <Section id="time-signature" title="小節と拍子">
        <p>
          音楽は小節線によって<strong>小節</strong>に区切られ、曲頭の<strong>拍子記号</strong>
          がその区切り方を示します。上の数字は1小節の拍数、下の数字は1拍にあたる音符の種類（4は4分音符）です。4/4拍子は1小節4拍、3/4拍子はワルツのような3拍、2/4拍子は行進曲のような2拍です。
        </p>
        <p>どの小節も1拍目がいちばん強く響きます。耳で聴き分けてみてください。</p>
        <Plate caption="同じ4分音符を4つ、3つ、2つずつにまとめた例です。高いクリック音が1拍目です。">
          <TimeSignatures />
        </Plate>
      </Section>

      <Section id="try-it" title="試してみよう">
        <p>まず音符と休符の長さを確かめ、次に拍に合わせてリズムを叩いてみましょう。</p>
        <Plate>
          <ChoiceQuiz
            prompt="何拍ぶんの長さですか？"
            questions={VALUES.map(([beat, label, answer], i) => ({
              id: `${i}`,
              figure: <ValueCard beat={beat} label={label} />,
              options: ['½', '1', '2', '3', '4'],
              answer,
            }))}
          />
        </Plate>
        <Plate wide>
          <RhythmTap
            prompt="カウントしながら、すべての音符のタイミングで好きな鍵盤を弾いてください。"
            rhythms={[
              [q, q, q, q],
              [h, q, q],
              [q, q, h],
              [q, e, e, h],
              [hd, q],
              [q, qr, q, q],
            ]}
            onComplete={complete}
          />
        </Plate>
        <p>
          テンポに合わせて：4回の予備カウントのあと、小節のあいだもクリックが鳴り続けます。「曲」ページのリズムモードでは実際の曲のすべての音をこの仕組みで計測でき、練習中はいつでも「メトロノーム」を使えます。
        </p>
      </Section>
    </>
  );
}
