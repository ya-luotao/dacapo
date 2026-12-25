import { ChoiceQuiz, type ChoiceQuestion } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import {
  CompoundTime,
  RhythmLine,
  RhythmRows,
  RhythmTap,
  ValueCard,
  type Beat,
} from '../rhythmFigures.tsx';

const h: Beat = { duration: 'half' };
const q: Beat = { duration: 'quarter' };
const e: Beat = { duration: 'eighth' };
const s: Beat = { duration: 'sixteenth' };
const t: Beat = { duration: 'eighth', triplet: true };
const hd: Beat = { duration: 'half', dotted: true };
const qd: Beat = { duration: 'quarter', dotted: true };
const ed: Beat = { duration: 'eighth', dotted: true };
const qT: Beat = { duration: 'quarter', tie: true };
const eT: Beat = { duration: 'eighth', tie: true };
const sr: Beat = { duration: 'sixteenth', rest: true };
const qdr: Beat = { duration: 'quarter', dotted: true, rest: true };

const HOW_LONG = '몇 박 동안 이어지나요?';
const WHICH_COUNT = '색칠된 음표는 어느 세기 자리에서 치나요?';

const QUESTIONS: readonly ChoiceQuestion[] = [
  {
    id: 'dotted-quarter',
    question: HOW_LONG,
    figure: <ValueCard beat={qd} label="점4분음표" />,
    options: ['¾', '1', '1½', '2'],
    answer: 2,
  },
  {
    id: 'sixteenth',
    question: HOW_LONG,
    figure: <ValueCard beat={s} label="16분음표" />,
    options: ['¼', '½', '¾', '1'],
    answer: 0,
  },
  {
    id: 'sixteenth-rest',
    question: HOW_LONG,
    figure: <ValueCard beat={sr} label="16분쉼표" />,
    options: ['¼', '½', '¾', '1'],
    answer: 0,
  },
  {
    id: 'dotted-eighth',
    question: HOW_LONG,
    figure: <ValueCard beat={ed} label="점8분음표" />,
    options: ['¼', '½', '¾', '1'],
    answer: 2,
  },
  {
    id: 'e-s-s',
    question: WHICH_COUNT,
    figure: (
      <RhythmLine
        rhythm={[e, s, s, q]}
        time={[2, 4]}
        counts={false}
        current={2}
        label="8분음표, 16분음표 둘, 4분음표. 두 번째 16분음표가 색칠되어 있음"
      />
    ),
    options: ['1', 'e', '&', 'a'],
    answer: 3,
  },
  {
    id: 'triplet',
    question: WHICH_COUNT,
    figure: (
      <RhythmLine
        rhythm={[t, t, t, q]}
        time={[2, 4]}
        counts={false}
        current={2}
        label="셋잇단음표와 4분음표. 셋잇단음표의 세 번째 음이 색칠되어 있음"
      />
    ),
    options: ['1', 'trip', 'let', '2'],
    answer: 2,
  },
  {
    id: 'syncopation',
    question: WHICH_COUNT,
    figure: (
      <RhythmLine
        rhythm={[e, q, e]}
        time={[2, 4]}
        counts={false}
        current={1}
        label="8분음표, 4분음표, 8분음표. 가운데 4분음표가 색칠되어 있음"
      />
    ),
    options: ['1', '1 &', '2', '2 &'],
    answer: 1,
  },
  {
    id: 'six-eight',
    question: '8분의 6박자 한 마디에는 큰 박이 몇 개 있나요?',
    figure: (
      <RhythmLine
        rhythm={[e, e, e, e, e, e]}
        time={[6, 8]}
        counts={false}
        label="8분의 6박자의 8분음표 여섯 개"
      />
    ),
    options: ['2', '3', '6'],
    answer: 0,
  },
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        첫 번째 리듬 레슨에서는 온박과 반 박을 세어 보았어요. 실제 음악에서는 박을 더 잘게 나누고,
        박을 넘겨 음을 이어 가며, 때로는 박 사이에 무게를 싣기도 해요. 이 레슨에서는 초급 곡의 리듬
        대부분을 읽는 데 필요한 기호들을 익혀요.
      </p>

      <Section id="dotted" title="점음표 다시 보기">
        <p>
          점은 음표 길이의 절반을 더해 줘요. 점2분음표가 2 + 1 = 3박이었던 것처럼,{' '}
          <strong>점4분음표</strong>도 1 + ½ = 1½박이에요.
        </p>
        <p>
          뒤에는 거의 늘 8분음표가 따라와 둘째 박의 나머지를 채워요. “1 (2) &amp; 3”으로 세어요.
          1에서 치고 2를 지나며 계속 누르고 있다가 2의 “앤(&amp;)”에 다음 음을 쳐요. 여기 리듬
          아래에서 괄호 안에 적힌 숫자는 입으로 세되 치지는 않는 자리예요.
        </p>
        <Plate
          wide
          caption="점4분음표가 2박을 지나 계속 울리고, 8분음표가 “&” 자리에 들어와요. 먼저 듣고 따라 세어 보세요."
        >
          <RhythmRows
            bracket
            rows={[
              { title: '점2분음표, 4분음표', rhythm: [hd, q] },
              { title: '점4분음표, 8분음표 두 번', rhythm: [qd, e, qd, e] },
              { title: '점4분음표, 8분음표, 2분음표', rhythm: [qd, e, h] },
            ]}
          />
        </Plate>
        <Aside title="기다리지 말고 길게 유지하기">
          <p>
            흔한 실수는 일찍 손을 떼고 침묵 속에서 기다리는 거예요. 괄호 속 숫자를 세는 동안에도
            건반을 누르고 있어야 8분음표까지 소리가 이어져요.
          </p>
        </Aside>
      </Section>

      <Section id="ties" title="붙임줄">
        <p>
          <strong>붙임줄</strong>은 같은 높이의 두 음표를 호선으로 이어 주는 기호예요. 첫 음을 친 뒤
          두 음을 합친 길이만큼 그대로 유지하고, 둘째 음은 다시 치지 않아요.
        </p>
        <p>
          붙임줄은 점음표로 적을 수 없는 길이도 표현해요. 박을 가로지르거나 세로줄을 넘어가는 음을
          하나로 묶을 수 있어요. 4분음표와 8분음표를 붙임줄로 이으면 점4분음표와 똑같이 들려요.
        </p>
        <Plate
          wide
          caption="붙임줄로 묶인 두 음은 하나의 소리로 울려요. 둘째 줄은 점4분음표와 8분음표와 같고, 마지막 줄은 3/4박자에서 셋째 박을 세로줄 너머로 이어 줘요."
        >
          <RhythmRows
            bracket
            rows={[
              { title: '붙임줄로 이은 4분음표 둘', rhythm: [q, qT, q, q] },
              { title: '4분음표와 8분음표 붙임줄', rhythm: [qT, e, e, h] },
              { title: '세로줄을 넘는 붙임줄', rhythm: [q, q, qT, q, h], time: [3, 4] },
            ]}
          />
        </Plate>
        <Aside title="붙임줄일까, 이음줄일까?">
          <p>
            <strong>이음줄</strong>은 붙임줄과 모양이 같지만 서로 다른 높이의 음들을 묶어 부드럽게
            이어 치라는 뜻이에요. 붙임줄은 오직 같은 높이의 두 음만 이어요.
          </p>
        </Aside>
      </Section>

      <Section id="sixteenths" title="16분음표">
        <p>
          <strong>16분음표</strong>는 꼬리가 두 개, 또는 가로선(꼬리 묶음)이 두 줄이에요. 한 박의
          4분의 1 길이라 네 개가 모여 한 박을 채워요. “1 e &amp; a”(“원-이-앤-아”)로 세어요.
          16분쉼표는 8분쉼표보다 갈고리가 하나 더 많아 두 개예요.
        </p>
        <p>
          16분음표는 8분음표와 한 박을 나눠 쓰는 경우가 많아요. 8분음표와 16분음표 둘은 “1 &amp; a”,
          16분음표 둘과 8분음표는 “1 e &amp;”로 세어요. <strong>점8분음표</strong>는 16분음표 세 개
          길이라, 뒤따르는 16분음표는 다음 박 바로 앞 “a” 자리에 와요.
        </p>
        <Plate
          wide
          caption="각 줄은 2/4박자 한 마디예요. 두 번째 가로선이 16분음표를 나타내고, 짧은 선은 어느 음과 짝인지 가리켜요."
        >
          <RhythmRows
            bracket
            bpm={60}
            rows={[
              { title: '4분음표, 16분음표 넷', rhythm: [q, s, s, s, s], time: [2, 4] },
              { title: '8분음표, 16분음표 둘', rhythm: [e, s, s, e, s, s], time: [2, 4] },
              { title: '16분음표 둘, 8분음표', rhythm: [s, s, e, s, s, e], time: [2, 4] },
              { title: '점8분음표, 16분음표', rhythm: [ed, s, ed, s], time: [2, 4] },
            ]}
          />
        </Plate>
        <Aside title="짧은 음은 분명히 짧게">
          <p>
            점8분음표와 16분음표는 자칫 느슨해져서 둘이 비슷해지기 쉬워요. 점8분음표를 16분음표 세
            개 길이만큼 끝까지 유지하고, 뒤의 16분음표는 다음 박에 바짝 붙여 늦게 치세요.
          </p>
        </Aside>
      </Section>

      <Section id="triplets" title="셋잇단음표">
        <p>
          때로는 한 박을 둘이 아니라 셋으로 나눠요. 위에 숫자 3이 적힌 8분음표 세 개를{' '}
          <strong>셋잇단음표</strong>라고 해요. 두 개 들어갈 시간에 세 음을 고르게 나누어 치므로 각
          음이 한 박의 3분의 1이에요.
        </p>
        <p>
          “1 trip let, 2 trip let”으로 세어요. 차이를 들어 보세요. 일반 8분음표는 행진하듯 걷고,
          셋잇단음표는 구르듯 흘러가요.
        </p>
        <Plate
          wide
          caption="같은 박을 둘로, 셋으로, 그리고 번갈아 나눈 예예요. 위아래 줄의 박 머리가 나란히 맞아요."
        >
          <RhythmRows
            bracket
            spacing={88}
            rows={[
              { title: '8분음표: 한 박에 둘', rhythm: [e, e, e, e], time: [2, 4] },
              { title: '셋잇단음표: 한 박에 셋', rhythm: [t, t, t, t, t, t], time: [2, 4] },
              { title: '둘, 그다음 셋', rhythm: [e, e, t, t, t], time: [2, 4] },
            ]}
          />
        </Plate>
        <Aside title="고른 세 음">
          <p>
            셋잇단음표는 빠른 음 둘과 긴 음 하나가 아니에요. 숫자마다 클릭에 맞춰 “1 trip let”을
            고르게 말하며 세 음으로 한 박을 채우세요.
          </p>
        </Aside>
      </Section>

      <Section id="syncopation" title="당김음">
        <p>
          보통 강한 음은 박의 첫머리에 시작해요. <strong>당김음(싱코페이션)</strong>은 이를 박에서
          빗겨 놓아, 박과 박 사이에 긴 음이 시작되면서 뜻밖의 자리에 악센트가 실리게 해요. 래그타임,
          재즈, 많은 대중음악에 자주 나와요.
        </p>
        <p>
          가장 흔한 리듬꼴은 “8분, 4분, 8분”이에요. 가운데 4분음표가 첫 박의 “&amp;”에서 시작해 둘째
          박을 넘어 이어져요. 박을 넘어가는 붙임줄도 같은 효과를 내요. 어느 쪽이든 박 머리에는 치지
          않지만, 박 자체는 아래에서 변함없이 흘러가요.
        </p>
        <Plate wide caption="괄호 속 숫자는 새로 치지 않는 박 머리예요. 앞의 음이 그대로 이어져요.">
          <RhythmRows
            bracket
            rows={[
              { title: '8분, 4분, 8분', rhythm: [e, q, e, e, q, e] },
              { title: '박을 넘는 붙임줄', rhythm: [e, eT, e, e, q, q] },
              { title: '마디 내내 엇박으로', rhythm: [e, q, q, q, e] },
            ]}
          />
        </Plate>
        <Aside title="소리 내어 세기">
          <p>
            당김음에서야말로 박을 세는 일이 가장 중요해요. 괄호 속 숫자까지 빠짐없이 소리 내어
            세면서 음표가 있는 자리만 치세요.
          </p>
        </Aside>
      </Section>

      <Section id="six-eight" title="8분의 6박자">
        <p>
          <strong>8분의 6박자(6/8)</strong> 한 마디에는 8분음표 여섯 개가 들어가지만, 여섯 박은
          아니에요. 8분음표 세 개씩 묶은 큰 두 박으로 느껴요(“1 2 3 4 5 6”에서 1과 4에 무게). 한
          박이 8분음표 세 개 길이인 점4분음표이고, 이를 보여 주려고 8분음표를 셋씩 묶어 적어요.
        </p>
        <p>
          3/4박자에도 8분음표는 여섯 개 들어가지만 둘씩 세 묶음(두 음씩 세 박)이에요. 음표는 같아도
          박의 흐름이 달라요. 3/4은 왈츠처럼 셋으로 세고, 6/8은 지그나 자장가처럼 둘로 흔들려요.
        </p>
        <Plate caption="한 마디의 8분음표 여섯 개를 두 가지 묶음과 클릭으로 비교해요. 3/4과 6/8을 바꿔 가며 박을 듣고, 8분음표 클릭을 더해 묶음을 확인해 보세요.">
          <CompoundTime labels={{ clicks: '클릭', beats: '박만', eighths: '박과 8분음표' }} />
        </Plate>
        <p>
          4분음표와 8분음표가 6/8박자 특유의 “길고-짧은” 흔들림을 만들어요. 4분음표가 8분 둘,
          8분음표가 셋째 자리를 차지해요. 점4분음표는 큰 한 박 전체를 채워요.
        </p>
        <Plate
          wide
          caption="6/8에서는 8분음표도 큰 박보다 작게 클릭이 울려 여섯을 모두 셀 수 있어요."
        >
          <RhythmRows
            bracket
            rows={[
              { title: '4분음표, 8분음표', rhythm: [q, e, q, e], time: [6, 8] },
              { title: '8분음표 셋, 점4분음표', rhythm: [e, e, e, qd], time: [6, 8] },
              {
                title: '점4분음표와 점4분쉼표',
                rhythm: [qd, qd, e, e, e, qdr],
                time: [6, 8],
              },
            ]}
          />
        </Plate>
      </Section>

      <Section id="try-it" title="해 보기">
        <p>먼저 새 음표들의 길이와 들어가는 자리를 익히고, 그다음 박자에 맞춰 두드려 보세요.</p>
        <Plate>
          <ChoiceQuiz prompt="리듬을 읽어 보세요." questions={QUESTIONS} />
        </Plate>
        <Plate wide>
          <RhythmTap
            bracket
            bpm={60}
            prompt="박을 세면서 모든 음표 자리에 맞춰 아무 건반이나 눌러 보세요."
            rhythms={[
              [qd, e, q, q],
              [q, qT, e, e, q],
              [e, s, s, e, s, s, q, q],
              [ed, s, ed, s, h],
              [t, t, t, q, t, t, t, q],
              [e, q, e, q, q],
              { rhythm: [q, e, q, e], time: [6, 8] },
            ]}
            onComplete={complete}
          />
        </Plate>
        <p>
          곡 페이지의 리듬 모드도 실제 곡의 모든 음을 이렇게 측정해요. 새 리듬이 잘 안 될 때는
          메트로놈을 느리게 맞추고 한 박을 둘, 셋, 넷으로 세분해 들어 보세요. 8분의 6박자도
          지원해요.
        </p>
      </Section>
    </>
  );
}
