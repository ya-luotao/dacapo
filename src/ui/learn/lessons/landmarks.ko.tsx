import { ChoiceQuiz } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { StaffQuiz, type Card } from '../staffFigures.tsx';
import { IntervalCard, IntervalExplorer, LandmarkMap } from '../theoryFigures.tsx';

const LANDMARK_CARDS: readonly Card[] = [
  { pitch: 'G4', clef: 'treble' },
  { pitch: 'F3', clef: 'bass' },
  { pitch: 'C5', clef: 'treble' },
  { pitch: 'C4', clef: 'bass' },
  { pitch: 'C3', clef: 'bass' },
  { pitch: 'C6', clef: 'treble' },
  { pitch: 'C4', clef: 'treble' },
  { pitch: 'C2', clef: 'bass' },
];

const NEIGHBOUR_CARDS: readonly Card[] = [
  { pitch: 'D4', clef: 'treble' },
  { pitch: 'B4', clef: 'treble' },
  { pitch: 'E3', clef: 'bass' },
  { pitch: 'A4', clef: 'treble' },
  { pitch: 'G3', clef: 'bass' },
  { pitch: 'D5', clef: 'treble' },
  { pitch: 'B2', clef: 'bass' },
  { pitch: 'E4', clef: 'treble' },
];

const OPTIONS = ['2도', '3도', '4도', '5도', '옥타브'];
const PAIRS: readonly [string, string, number][] = [
  ['E4', 'F4', 0],
  ['G4', 'B4', 1],
  ['C4', 'G4', 3],
  ['A4', 'B4', 0],
  ['D4', 'F4', 1],
  ['E4', 'A4', 2],
  ['F4', 'C5', 3],
  ['C4', 'C5', 4],
];
const MIDI: Record<string, number> = {
  C4: 60,
  D4: 62,
  E4: 64,
  F4: 65,
  G4: 67,
  A4: 69,
  B4: 71,
  C5: 72,
};

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        매번 오선 맨 아래부터 줄을 세어 읽으면 느리고, 아무리 연습해도 잘 빨라지지 않아요. 악보를 잘
        읽는 사람은 다른 방법을 써요. 보자마자 아는 기준 음 몇 개를 외워 두고, 나머지 음은 가장
        가까운 기준 음에서 한 걸음 옆인지, 건너뛰었는지로 읽어요.
      </p>

      <Section id="landmarks" title="보자마자 아는 기준 음">
        <p>이 일곱 음이 기준 음이에요. 생각하지 않아도 바로 떠오를 때까지 익혀 두세요.</p>
        <ul>
          <li>
            <strong>가운데 C</strong>(C4): 두 오선 사이의 덧줄 위에 있어요.
          </li>
          <li>
            <strong>높은음자리표 G</strong>(G4): 높은음자리표의 소용돌이가 감싸는 둘째 줄이에요.
          </li>
          <li>
            <strong>낮은음자리표 F</strong>(F3): 낮은음자리표 두 점 사이의 넷째 줄이에요.
          </li>
          <li>
            <strong>높은 C</strong>(C5): 높은음자리표 셋째 칸, 그리고 <strong>낮은 C</strong>(C3):
            낮은음자리표 둘째 칸이에요.
          </li>
          <li>
            <strong>아주 높은 C</strong>(C6): 높은음자리표 위 둘째 덧줄, 그리고{' '}
            <strong>아주 낮은 C</strong>(C2): 낮은음자리표 아래 둘째 덧줄이에요.
          </li>
        </ul>
        <Plate
          wide
          caption="일곱 개의 기준 음이에요. 하나를 고르면 소리가 나고 해당 건반이 표시돼요. 다섯 C는 C2부터 C6까지 한 옥타브 간격으로 놓여요."
        >
          <LandmarkMap label="큰보표 위의 기준 음들" />
        </Plate>
        <Aside title="거울 대칭">
          <p>
            높은 C(C5)와 낮은 C(C3)는 가운데 C에서 위아래로 똑같은 거리에 있어요. 가운데 C에서
            바깥쪽으로 칸을 세면 둘 다 자기 오선의 셋째 칸이에요(높은음자리표는 아래에서 셋째 칸,
            낮은음자리표는 위에서 셋째 칸). 짝으로 묶어 외우세요.
          </p>
        </Aside>
      </Section>

      <Section id="intervals" title="순차 진행과 도약">
        <p>
          두 음 사이의 거리를 <strong>음정</strong>이라고 해요. 양끝 음을 모두 포함해 글자 수를
          세어요. C에서 D는 2도, C에서 E는 3도, C에서 G는 5도, C에서 다음 C는 옥타브예요.
        </p>
        <p>오선 위에서는 두 음의 이름을 몰라도 모양만으로 음정을 알아볼 수 있어요.</p>
        <ul>
          <li>
            <strong>2도</strong>는 <strong>순차 진행(한 걸음)</strong>이에요. 줄에서 바로 옆 칸으로,
            또는 칸에서 바로 옆 줄로 옮겨가요. 건반에서는 바로 옆 흰건반이에요.
          </li>
          <li>
            <strong>3도</strong>는 <strong>한 칸 건너뛰기(도약)</strong>예요. 줄에서 다음 줄로, 또는
            칸에서 다음 칸으로 옮겨가요. 흰건반을 하나 건너뛰어요.
          </li>
          <li>
            홀수 음정(3도, 5도)은 줄에서 줄, 칸에서 칸처럼 같은 종류에 머물고, 짝수 음정(2도, 4도,
            옥타브)은 줄과 칸이 바뀌어요.
          </li>
        </ul>
        <Plate caption="음정을 골라 들어 보세요. 다른 예를 누르면 두 음의 높이가 바뀌지만 모양은 그대로예요.">
          <IntervalExplorer
            staffLabel="높은음자리표 오선 위의 두 음"
            labels={{ 2: '2도', 3: '3도', 4: '4도', 5: '5도', 8: '옥타브' }}
            shapes={{
              2: '한 걸음: 줄에서 칸으로',
              3: '건너뛰기: 줄에서 줄, 또는 칸에서 칸',
              4: '세 걸음: 줄에서 칸으로',
              5: '네 걸음: 줄에서 줄, 또는 칸에서 칸',
              8: '같은 음이름, 여덟 음 위',
            }}
          />
        </Plate>
      </Section>

      <Section id="from-a-landmark" title="기준 음에서 읽어 나가기">
        <p>
          이제 두 가지를 합쳐 보세요. 바로 떠오르지 않는 음을 만나면 가장 가까운 기준 음을 찾아
          거리를 세어요. 가운데 C에서 한 걸음 위는 D4, 높은음자리표 G에서 한 칸 건너뛴 위는 B4,
          낮은음자리표 F에서 한 걸음 아래는 E3이에요.
        </p>
        <p>
          처음에는 느리게 느껴져도 한두 주만 지나면 그 사이의 음들도 저절로 기준 음이 되어, 더 이상
          세지 않고 바로 읽게 돼요.
        </p>
      </Section>

      <Section id="try-it" title="해 보기">
        <p>먼저 기준 음 자체를 찾고, 다음에는 음정 모양을 고른 뒤, 기준 음 주변 음을 쳐 보세요.</p>
        <Plate>
          <StaffQuiz cards={LANDMARK_CARDS} ask="보표에 나온 기준 음을 쳐 보세요." />
        </Plate>
        <Plate>
          <ChoiceQuiz
            prompt="어떤 음정인가요?"
            questions={PAIRS.map(([low, high, answer]) => ({
              id: `${low}${high}`,
              figure: <IntervalCard low={low} high={high} label={`${low}와 ${high}`} />,
              options: OPTIONS,
              answer,
              sound: [MIDI[low]!, MIDI[high]!],
            }))}
          />
        </Plate>
        <Plate>
          <StaffQuiz
            cards={NEIGHBOUR_CARDS}
            ask="가장 가까운 기준 음을 찾고 거리를 세어 음을 쳐 보세요."
            onComplete={complete}
          />
        </Plate>
        <p>
          악보 읽기 페이지가 바로 이 방식을 한 음씩 훈련해 줘요. 가운데 C에서 바깥쪽으로 단계가
          넓어지며, 가장 느리게 찾은 음을 계속 다시 내 줘요.
        </p>
      </Section>
    </>
  );
}
