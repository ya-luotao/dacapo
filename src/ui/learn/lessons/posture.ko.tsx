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
        앉는 자세와 손 모양이 손가락이 할 수 있는 일을 결정해요. 좋은 습관은 나중에 고치는 것보다
        처음에 들이는 편이 훨씬 쉽고, 오래 연습해도 몸이 편안해요.
      </p>

      <Section id="sitting" title="피아노 앞에 앉기">
        <Picture
          src="learn/posture-from-the-side-ink.webp"
          alt="피아노 의자에 앉은 연주자를 옆에서 본 일러스트. 팔뚝은 건반과 수평이고 등은 곧으며 양발은 바닥에 평평하게 닿아 있다."
          caption="옆에서 본 자세: 팔뚝은 건반과 수평, 팔꿈치는 몸보다 살짝 앞, 등은 곧게, 두 발은 바닥에 평평하게 둡니다."
        />
        <ul>
          <li>가운데 C를 마주 보고 의자의 앞쪽 절반에 걸터앉아요.</li>
          <li>
            <strong>높이</strong>: 팔뚝이 건반과 거의 수평이 되게 해요. 너무 낮으면 손목이 건반
            아래로 처지고, 너무 높으면 어깨가 올라가요. 의자 높이를 조절하거나 단단한 방석을 깔아
            보세요.
          </li>
          <li>
            <strong>거리</strong>: 건반에 손을 올렸을 때 팔꿈치가 몸보다 조금 앞에 와야 해요.
            팔꿈치가 옆구리에 닿으면 의자를 조금 뒤로 물려요.
          </li>
          <li>등은 곧게 세우고 엉덩이에서 아주 살짝 앞으로 기울여요. 어깨는 낮추고 힘을 빼요.</li>
          <li>양발을 바닥에 평평하게 두고, 오른발은 페달 가까이에 두세요.</li>
        </ul>
        <Picture
          src="learn/seated-at-middle-c-ink.webp"
          alt="업라이트 피아노 중앙에 앉아 건반 가운데 양옆으로 두 손을 올려둔 연주자의 뒷모습 일러스트."
          caption="뒤에서 본 자세: 건반 중앙에 앉아 가운데 C 양옆에 두 손을 둡니다."
        />
      </Section>

      <Section id="hand-shape" title="손 모양">
        <Picture
          src="learn/curved-hand-ink.webp"
          alt="건반 위의 오른손을 옆에서 본 일러스트. 손가락은 부드럽게 구부러져 있고 손끝이 건반에 닿아 있으며 손목은 손과 수평이다."
          caption="작은 공을 가볍게 쥔 듯이 손가락을 구부리고, 엄지는 끝의 바깥쪽 모서리로 쳐요. 손목은 손과 수평을 유지해요."
        />
        <p>
          팔을 몸 옆으로 자연스럽게 늘어뜨렸다가, 그 모양 그대로 건반 위로 올려 보세요. 손가락이
          자연스럽게 둥글어져요. 평평한 지문 전체가 아니라 손끝으로 치고, 엄지는 바깥쪽 모서리로
          눌러요. 손목은 건반 아래로 처지거나 손등 위로 치켜올리지 않고 수평으로 두세요.
        </p>
        <Aside title="힘 빼기">
          <p>
            손이나 손목, 어깨가 뻣뻣해지면 잠시 멈추고 가볍게 털어 주세요. 긴장하면 치기가 더
            어려워지고, 아픈데도 계속 치면 다칠 수 있어요.
          </p>
        </Aside>
      </Section>

      <Section id="finger-numbers" title="손가락 번호">
        <p>
          피아노 악보에서는 양손 모두 똑같이 번호를 붙여요. 엄지가 <strong>1</strong>, 검지가{' '}
          <strong>2</strong>, 중지가 <strong>3</strong>, 약지가 <strong>4</strong>, 새끼손가락이{' '}
          <strong>5</strong>예요.
        </p>
        <FingerNumbers
          alt="손바닥을 아래로 하고 손가락을 펼친 채 두 엄지가 마주 보게 둔 양손 일러스트."
          left="왼손"
          right="오른손"
          caption="양손 모두 엄지가 1, 새끼손가락이 5예요. 번호가 좌우 대칭을 이뤄요."
        />
        <p>특정 손가락을 쓰도록 권하는 자리에는 음표 위에 번호가 적혀 있어요.</p>
        <Plate caption="C, D, E, F, G 위에 적힌 1–5번 손가락 번호. 오른손의 첫 포지션이에요.">
          <FingeringOnStaff label="손가락 번호가 위에 적힌 다섯 음표" />
        </Plate>
      </Section>

      <Section id="five-fingers" title="다섯 손가락 포지션">
        <p>
          오른손 엄지를 가운데 C에 두고 각 손가락을 흰건반 하나씩 올려놓으세요(1은 C, 2는 D, 3은 E,
          4는 F, 5는 G). 왼손은 한 옥타브 아래에서 거울처럼 마주 보게 두어 새끼손가락을 C3, 엄지를
          G3에 둬요. 이것이 <strong>C 포지션</strong>이고, 처음 배우는 많은 곡이 이 자리를 벗어나지
          않아요.
        </p>
        <Plate caption="각 건반을 누르는 손가락 번호가 표시되어 있어요.">
          <FivePosition labels={{ left: '왼손', right: '오른손', both: '양손' }} />
        </Plate>
      </Section>

      <Section id="try-it" title="해 보기">
        <p>
          건반 하나에 손가락 하나씩, 둥근 손 모양을 유지하며 올라갔다가 내려오세요. 건반뿐 아니라
          표시된 손가락 번호도 함께 확인하세요.
        </p>
        <Plate>
          <SequenceExercise
            range={RANGE}
            keys={[60, 62, 64, 65, 67, 65, 64, 62, 60]}
            fingers={[1, 2, 3, 4, 5, 4, 3, 2, 1]}
            prompt="오른손, 가운데 C에 엄지를 두고 시작하세요."
          />
        </Plate>
        <Plate>
          <SequenceExercise
            range={RANGE}
            keys={[48, 50, 52, 53, 55, 53, 52, 50, 48]}
            fingers={[5, 4, 3, 2, 1, 2, 3, 4, 5]}
            prompt="왼손, C3에 새끼손가락을 두고 시작하세요."
            onComplete={complete}
          />
        </Plate>
        <p>
          이 손 모양을 지키면 앞으로 배울 모든 것이 훨씬 수월해져요. 이제 연주, 악보 읽기, 그리고 첫
          번째 곡에서 직접 써먹어 보세요.
        </p>
      </Section>
    </>
  );
}
