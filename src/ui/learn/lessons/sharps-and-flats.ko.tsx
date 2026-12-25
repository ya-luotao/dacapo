import { KeyQuiz } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { StaffQuiz, type Card } from '../staffFigures.tsx';
import { AccidentalExplorer, BarRule, SameKey, StepExplorer } from '../theoryFigures.tsx';

const RANGE: readonly [number, number] = [48, 83];

const STEPS: readonly { key: number; ask: string }[] = [
  { key: 65, ask: 'E4에서 반음 위' },
  { key: 62, ask: 'C4에서 온음 위' },
  { key: 59, ask: 'C4에서 반음 아래' },
  { key: 66, ask: 'E4에서 온음 위' },
  { key: 70, ask: 'A4에서 반음 위' },
  { key: 60, ask: 'D4에서 온음 아래' },
  { key: 64, ask: 'F4에서 반음 아래' },
  { key: 61, ask: 'B3에서 온음 위' },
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
        지금까지 다룬 음은 모두 흰건반이었어요. 검은건반에도 이름이 있고, 그 이름을 이해하려면
        음악에서 가장 작은 거리인 “반음”을 알아야 해요.
      </p>

      <Section id="half-steps" title="반음과 온음">
        <p>
          <strong>반음</strong>은 흰건반이든 검은건반이든 사이에 아무것도 없이 바로 붙어 있는 다음
          건반까지의 거리예요. C에서 C♯은 반음이고, 사이에 검은건반이 없는 E에서 F도 반음이에요.
        </p>
        <p>
          <strong>온음</strong>은 반음 두 개를 합친 거리예요. C에서 D, E에서 F♯이 온음이에요.
        </p>
        <Plate caption="아무 건반이나 치거나 클릭해 보세요. 양옆으로 반음(또는 온음) 떨어진 건반이 표시돼요.">
          <StepExplorer />
        </Plate>
        <Aside title="흰건반 사이의 두 반음">
          <p>
            사이에 검은건반이 없는 이웃 흰건반은 E–F와 B–C 두 곳뿐이에요. 정확히 검은건반 묶음이
            끝나는 자리예요. 그 밖의 모든 이웃 흰건반은 온음 간격이에요.
          </p>
        </Aside>
      </Section>

      <Section id="signs" title="올림표, 내림표, 제자리표">
        <p>
          <strong>올림표</strong>(♯)는 음을 반음 올려요. F♯은 F 바로 오른쪽 건반이에요.{' '}
          <strong>내림표</strong>(♭)는 음을 반음 내려요. B♭은 B 바로 왼쪽 건반이에요.{' '}
          <strong>제자리표</strong>(♮)는 둘 다 취소하고 원래 흰건반으로 되돌려요.
        </p>
        <p>
          오선에서는 기호를 음표 앞, 같은 줄이나 칸에 적어요. 말이나 글로 쓸 때는 뒤에 붙여 “F 샵”,
          F♯처럼 적어요.
        </p>
        <Plate caption="기호를 고른 뒤 줄이나 칸을 탭해 음표를 옮겨 보세요. 음표는 같은 줄에 머물고 건반만 반음 움직여요.">
          <AccidentalExplorer
            staffLabel="올림표, 제자리표, 또는 내림표가 붙은 음표"
            labels={{ flat: '내림표 ♭', natural: '제자리표 ♮', sharp: '올림표 ♯' }}
          />
        </Plate>
      </Section>

      <Section id="two-names" title="한 건반, 두 이름">
        <p>
          모든 검은건반에는 두 가지 이름(딴이름한소리)이 있어요. C와 D 사이의 검은건반은 C를 반음
          올린 <strong>C♯</strong>이기도 하고, D를 반음 내린 <strong>D♭</strong>이기도 해요. 어느
          쪽을 적을지는 음악의 흐름에 따라 달라지지만, 누르는 건반은 같아요.
        </p>
        <Plate caption="C♯과 D♭: 한 건반을 적는 두 가지 방법이에요.">
          <SameKey label="높은음자리표 오선 위의 C♯과 D♭" />
        </Plate>
      </Section>

      <Section id="to-the-barline" title="임시표는 세로줄까지 효력이 이어져요">
        <p>
          악보 중간에 적힌 올림표, 내림표, 제자리표를 <strong>임시표</strong>라고 해요. 같은 마디
          안에서는 다시 적지 않아도 같은 높이의 같은 음에 끝까지 적용돼요. 세로줄을 넘어가면 효력이
          사라져요.
        </p>
        <Plate caption="두 번째 F도 그대로 F♯이에요. 세로줄이 지나면 F는 다시 제자리로 돌아와요.">
          <BarRule label="F♯, F, 그리고 세로줄 뒤의 F" sounds="듣기" />
        </Plate>
      </Section>

      <Section id="try-it" title="해 보기">
        <p>먼저 건반에서 반음과 온음을 찾고, 다음에는 오선의 올림표와 내림표를 읽어 보세요.</p>
        <Plate>
          <KeyQuiz range={RANGE} items={STEPS} />
        </Plate>
        <Plate>
          <StaffQuiz
            cards={CARDS}
            ask="올림표와 내림표까지 확인해 보표의 음을 쳐 보세요."
            onComplete={complete}
          />
        </Plate>
        <p>
          악보 읽기의 레벨 7(올림표와 내림표)에서 이런 음들을 연습할 수 있고, 히트맵에서 어느 음을
          가장 느리게 찾는지 바로 확인할 수 있어요.
        </p>
      </Section>
    </>
  );
}
