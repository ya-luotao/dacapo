import { KeyQuiz } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { StaffQuiz, type Card } from '../staffFigures.tsx';
import { AccidentalExplorer, BarRule, SameKey, StepExplorer } from '../theoryFigures.tsx';

const RANGE: readonly [number, number] = [48, 83];

const STEPS: readonly { key: number; ask: string }[] = [
  { key: 65, ask: 'E4の半音上' },
  { key: 62, ask: 'C4の全音上' },
  { key: 59, ask: 'C4の半音下' },
  { key: 66, ask: 'E4の全音上' },
  { key: 70, ask: 'A4の半音上' },
  { key: 60, ask: 'D4の全音下' },
  { key: 64, ask: 'F4の半音下' },
  { key: 61, ask: 'B3の全音上' },
];

const CARDS: readonly Card[] = [
  { pitch: 'F#4', clef: 'treble' },
  { pitch: 'Bb3', clef: 'bass' },
  { pitch: 'C#4', clef: 'treble' },
  { pitch: 'Eb4', clef: 'treble' },
  { pitch: 'G#3', clef: 'bass' },
  { pitch: 'Bb4', clef: 'treble' },
  { pitch: 'F#3', clef: 'bass' },
  { pitch: 'Ab4', clef: 'treble' },
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        ここまで出てきた音はすべて白鍵でした。黒鍵にもそれぞれ名前があり、その名前を理解するには音楽でもっとも小さな距離である「半音」を知る必要があります。
      </p>

      <Section id="half-steps" title="半音と全音">
        <p>
          <strong>半音</strong>
          は、白鍵か黒鍵かを問わず、あいだに何もないすぐ隣の鍵盤までの距離です。CからC♯は半音で、あいだに黒鍵がないEからFも半音です。
        </p>
        <p>
          <strong>全音</strong>は半音2つ分の距離です。CからD、EからF♯などが全音です。
        </p>
        <Plate caption="好きな鍵盤を弾くかクリックすると、左右に半音（または全音）離れた鍵盤に印がつきます。">
          <StepExplorer />
        </Plate>
        <Aside title="白鍵どうしの2つの半音">
          <p>
            あいだに黒鍵がない白鍵の隣り合わせは、E–FとB–Cの2か所だけです。ちょうど黒鍵の組が途切れる場所にあたります。それ以外の隣り合う白鍵はすべて全音離れています。
          </p>
        </Aside>
      </Section>

      <Section id="signs" title="シャープ、フラット、ナチュラル">
        <p>
          <strong>シャープ</strong>（♯）は音を半音上げます。F♯はFのすぐ右隣の鍵盤です。
          <strong>フラット</strong>（♭）は音を半音下げます。B♭はBのすぐ左隣の鍵盤です。
          <strong>ナチュラル</strong>（♮）はどちらも取り消し、元の白鍵に戻します。
        </p>
        <p>
          五線上では、記号は音符の左側、同じ線または間に書きます。読み方や表記では後ろに置いて「F♯（エフ・シャープ）」のように書きます。
        </p>
        <Plate caption="記号を選んでから、線や間をタップして音符を動かしてみましょう。音符は同じ線や間に留まり、鍵盤だけが半音動きます。">
          <AccidentalExplorer
            staffLabel="シャープ、ナチュラル、またはフラットがついた音符"
            labels={{ flat: 'フラット ♭', natural: 'ナチュラル ♮', sharp: 'シャープ ♯' }}
          />
        </Plate>
      </Section>

      <Section id="two-names" title="1つの鍵盤、2つの名前">
        <p>
          どの黒鍵にも2つの名前（異名同音）があります。CとDのあいだの黒鍵は、Cを半音上げた
          <strong>C♯</strong>でもあり、Dを半音下げた<strong>D♭</strong>
          でもあります。どちらで書くかは曲の調や流れによりますが、弾く鍵盤は同じです。
        </p>
        <Plate caption="C♯とD♭：1つの鍵盤を表す2通りの書き方です。">
          <SameKey label="ト音記号の五線上のC♯とD♭" />
        </Plate>
      </Section>

      <Section id="to-the-barline" title="臨時記号はその小節線まで有効">
        <p>
          曲の途中で書かれたシャープ、フラット、ナチュラルを<strong>臨時記号</strong>
          と呼びます。その小節の最後まで、同じ高さの同じ音には記号を書き直さなくても効き続けます。小節線を越えると効力はなくなります。
        </p>
        <Plate caption="2つ目のFもそのままF♯として弾きます。小節線のあとのFは元の白鍵に戻ります。">
          <BarRule label="F♯、F、そして小節線のあとのF" sounds="聴く" />
        </Plate>
      </Section>

      <Section id="try-it" title="試してみよう">
        <p>まず鍵盤上で半音・全音を探し、次に五線上のシャープとフラットを読んでみましょう。</p>
        <Plate>
          <KeyQuiz range={RANGE} items={STEPS} />
        </Plate>
        <Plate>
          <StaffQuiz
            cards={CARDS}
            ask="シャープやフラットを含めて、譜表の音を弾いてください。"
            onComplete={complete}
          />
        </Plate>
        <p>
          「譜読み」のレベル7（シャープとフラット）ではこうした音が出題され、ヒートマップで苦手な音を確認できます。
        </p>
      </Section>
    </>
  );
}
