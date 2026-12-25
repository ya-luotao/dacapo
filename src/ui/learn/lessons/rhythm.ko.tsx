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
  [w, '온음표', 4],
  [q, '4분음표', 1],
  [h, '2분음표', 2],
  [e, '8분음표', 0],
  [hd, '점2분음표', 3],
  [hr, '2분쉼표', 2],
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        음높이가 “어디를 칠지”라면 리듬은 “언제 칠지”예요. 거의 모든 음악 아래에는 맥박처럼 일정한
        박이 흐르고, 리듬은 각 음을 그 박으로 얼마나 길게 유지하는지를 나타내요.
      </p>

      <Section id="beat" title="박">
        <p>
          노래에 맞춰 발을 구를 때 느껴지는 일정한 맥박이 바로 <strong>박</strong>이에요. 그 위의
          음들이 빠르게 움직이든 느리게 움직이든 박은 일정하게 흘러요. 박이 얼마나 빠르게 가는지를{' '}
          <strong>빠르기(템포)</strong>라고 하며 분당 박 수(BPM)로 적어요. 60이면 1초에 한 박이에요.
        </p>
        <Plate caption="박을 시작하고 맞춰서 아무 건반이나 눌러 보세요. 빠르면 선 왼쪽에, 늦으면 오른쪽에 찍혀요. 가운데를 노려 보세요.">
          <BeatPulse labels={{ tempo: '빠르기' }} />
        </Plate>
      </Section>

      <Section id="note-values" title="음표의 길이">
        <p>음표 모양을 보면 몇 박 동안 소리내는지 알 수 있어요.</p>
        <ul>
          <li>
            <strong>온음표</strong>: 속이 비어 있고 기둥이 없어요. 4박이에요.
          </li>
          <li>
            <strong>2분음표</strong>: 속이 비어 있고 기둥이 있어요. 2박이에요.
          </li>
          <li>
            <strong>4분음표</strong>: 속이 채워져 있고 기둥이 있어요. 1박이에요.
          </li>
          <li>
            <strong>8분음표</strong>: 속이 채워져 있고 꼬리가 달리거나 이웃 음과 가로선(꼬리
            묶음)으로 이어져요. 반 박이라 두 개가 모여 1박을 채워요.
          </li>
        </ul>
        <Plate
          wide
          caption="각 줄이 4박짜리 한 마디를 채워요. 들어 보세요. 한 마디의 예비 박 클릭 뒤에, 클릭이 박을 지키는 동안 피아노가 음표를 쳐 줘요."
        >
          <RhythmRows
            rows={[
              { title: '온음표: 4박', rhythm: [w] },
              { title: '2분음표: 각 2박', rhythm: [h, h] },
              { title: '4분음표: 각 1박', rhythm: [q, q, q, q] },
              { title: '8분음표: 각 반 박', rhythm: [e, e, e, e, e, e, e, e] },
            ]}
          />
        </Plate>
        <Aside title="소리 내어 세기">
          <p>
            치면서 입으로 박을 세어 보세요. 4분음표는 “1, 2, 3, 4”, 8분음표는 박 사이에
            “앤(&amp;)”을 넣어 “1 앤 2 앤 3 앤 4 앤”(표기는 1 &amp; 2 &amp;)처럼 세어요. 여기 나오는
            모든 리듬 아래에 세는 법이 적혀 있어요.
          </p>
        </Aside>
      </Section>

      <Section id="rests-and-dots" title="쉼표와 점">
        <p>
          <strong>쉼표</strong>는 소리를 내지 않는 자리로, 음표와 똑같은 길이가 있어요. 온쉼표는 줄
          아래에 매달리고, 2분쉼표는 줄 위에 올라앉으며, 4분쉼표는 지그재그 모양, 8분쉼표는 작은
          갈고리 모양이에요. 쉼표 동안에도 박은 계속 세되 건반만 누르지 않으면 돼요.
        </p>
        <p>
          음표 뒤에 붙는 <strong>점</strong>은 원래 길이의 절반을 더해 줘요. 점2분음표는 2 + 1 =
          3박이에요.
        </p>
        <Plate wide caption="쉼표도 음표와 똑같이 세어요. 점2분음표는 마디의 3박을 차지해요.">
          <RhythmRows
            rows={[
              { title: '4분음표, 4분쉼표, 2분음표', rhythm: [q, qr, h] },
              { title: '2분쉼표, 4분음표 둘', rhythm: [hr, q, q] },
              { title: '점2분음표, 4분음표', rhythm: [hd, q] },
            ]}
          />
        </Plate>
      </Section>

      <Section id="time-signature" title="마디와 박자표">
        <p>
          음악은 세로줄로 <strong>마디</strong>를 나누고, 맨 앞의 <strong>박자표</strong>가 그
          규칙을 알려 줘요. 위 숫자는 한 마디에 몇 박이 들어가는지, 아래 숫자는 어떤 음표가 한 박이
          되는지(4는 4분음표)를 뜻해요. 4/4박자는 한 마디 4박, 3/4박자는 왈츠 같은 3박, 2/4박자는
          행진곡 같은 2박이에요.
        </p>
        <p>모든 마디의 첫 박이 가장 강하게 느껴져요. 귀 기울여 들어 보세요.</p>
        <Plate caption="같은 4분음표를 넷, 셋, 둘씩 묶은 예예요. 더 높은 클릭 소리가 첫 박이에요.">
          <TimeSignatures />
        </Plate>
      </Section>

      <Section id="try-it" title="해 보기">
        <p>먼저 각 음표와 쉼표의 길이를 확인하고, 그다음 박자에 맞춰 리듬을 두드려 보세요.</p>
        <Plate>
          <ChoiceQuiz
            prompt="몇 박 동안 이어지나요?"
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
            prompt="박을 세면서 모든 음표 자리에 맞춰 아무 건반이나 눌러 보세요."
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
          박자에 맞춰: 네 번의 예비 박 클릭 뒤에 마디 동안 클릭이 계속 울려요. 곡 페이지의 리듬
          모드도 실제 곡의 모든 음을 이 방식으로 측정하고, 메트로놈은 연습할 때 언제든 꺼내 쓸 수
          있어요.
        </p>
      </Section>
    </>
  );
}
