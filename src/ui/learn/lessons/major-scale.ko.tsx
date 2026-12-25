import { ChoiceQuiz, SequenceExercise } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { majorScaleRun } from '../notes.ts';
import { KeySignatures, ScaleBuilder, SignatureCard } from '../theoryFigures.tsx';

const RANGE: readonly [number, number] = [53, 83]; // F3–B5
const G_MAJOR = majorScaleRun('G');
const F_MAJOR = majorScaleRun('F');
const KEYS = ['C장조', 'G장조', 'D장조', 'F장조', 'B♭장조'];
const SIGNATURES: readonly [string, number][] = [
  ['G', 1],
  ['F', 3],
  ['D', 2],
  ['Bb', 4],
  ['C', 0],
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        음계(스케일)는 한 음에서 한 옥타브 위의 같은 음이름까지 차례로 올라가는 음의 사다리예요.
        대부분의 선율이 장음계를 바탕으로 만들어지며, 어떤 음에서 시작하든 모든 장음계는 똑같은
        규칙으로 이루어져요.
      </p>

      <Section id="pattern" title="온, 온, 반, 온, 온, 온, 반">
        <p>
          C부터 다음 C까지 흰건반만 차례로 쳐 보세요: C D E F G A B C. 이웃한 두 음 사이의 간격을
          재어 보면 온, 온, 반(E–F), 온, 온, 온, 반(B–C)이에요. 바로 이 배열이 장음계예요.
        </p>
        <p>
          다른 어떤 건반에서 시작하든 이 배열을 그대로 따르면 그 조의 장음계가 돼요. G에서 시작하면
          F 대신 F♯이 필요하고, F에서 시작하면 B 대신 B♭이 필요해요.
        </p>
        <Plate
          wide
          caption="조를 고르면 건반에 음계가 표시되고 아래에 간격이 나타나요. 듣기를 눌러 소리를 들어 보세요."
        >
          <ScaleBuilder
            staffLabel="높은음자리표의 장음계"
            labels={{
              tonic: '조',
              accidentals: '임시표로 보기',
              signature: '조표로 보기',
              steps: '음계의 간격',
              whole: '온',
              half: '반',
            }}
          />
        </Plate>
        <Aside title="일곱 글자를 한 번씩">
          <p>
            장음계는 일곱 알파벳을 정확히 한 번씩만 써요. G장조에 G♭이 아니라 F♯이 들어가는 이유도
            G라는 글자를 으뜸음이 이미 쓰고 있기 때문이에요.
          </p>
        </Aside>
      </Section>

      <Section id="key-signature" title="조표">
        <p>
          G장조 곡에서 모든 F 앞에 매번 올림표를 적는 대신, 각 줄 맨 앞 음자리표 바로 뒤에 한 번만
          모아 적어요. 이것이 <strong>조표</strong>예요. 제자리표가 없는 한 모든 옥타브의 F를 F♯으로
          치라는 뜻이에요.
        </p>
        <p>
          올림표는 늘 <strong>F C G D A E B</strong>(“파 도 솔 레 라 미 시”) 순서로 붙고, 내림표는
          그 반대인 <strong>B E A D G C F</strong>(“시 미 라 레 솔 도 파”) 순서로 붙어요. G장조는
          올림표 하나, D장조는 둘, F장조는 내림표 하나, B♭장조는 둘이에요.
        </p>
        <Plate caption="일곱 조의 조표를 큰보표에서 살펴보세요. 위 음계에서 “조표로 보기”로 바꾸면 음표 앞의 임시표가 사라져요.">
          <KeySignatures staffLabel="큰보표의 조표" none="조표 없음" />
        </Plate>
        <Aside title="조표로 조 알아보기">
          <p>
            올림표 조표는 마지막 올림표에서 반음 위가 장조의 으뜸음이에요(F♯이면 G장조, C♯이면
            D장조). 내림표 조표는 끝에서 두 번째 내림표가 그대로 으뜸음이에요(B♭, E♭이면 B♭장조).
            내림표 하나는 F장조라고 외워 두세요.
          </p>
        </Aside>
      </Section>

      <Section id="try-it" title="해 보기">
        <p>
          건반에 표시된 손가락 번호를 따라 오른손으로 두 장음계를 올라갔다가 내려와 보세요. 올라갈
          때는 엄지가 손바닥 아래로 지나가요. G장조는 3번 손가락 뒤에서, F장조는 4번 손가락(B♭)
          뒤에서 넘겨요.
        </p>
        <Plate>
          <SequenceExercise
            range={RANGE}
            keys={G_MAJOR.keys}
            fingers={G_MAJOR.fingers}
            prompt="G 장음계, 오른손으로 상행과 하행."
          />
        </Plate>
        <Plate>
          <SequenceExercise
            range={RANGE}
            keys={F_MAJOR.keys}
            fingers={F_MAJOR.fingers}
            prompt="F 장음계, 오른손: B♭에 주의하세요."
          />
        </Plate>
        <Plate>
          <ChoiceQuiz
            prompt="이 조표는 어느 장조인가요?"
            questions={SIGNATURES.map(([tonic, answer]) => ({
              id: tonic,
              figure: <SignatureCard tonic={tonic} label="조표" />,
              options: KEYS,
              answer,
            }))}
            onComplete={complete}
          />
        </Plate>
        <p>
          dacapo의 스케일 페이지에서는 한 걸음 더 나아갈 수 있어요. 모든 장조와 단조를 1–4옥타브,
          양손으로 연습하면서 음이 얼마나 고르게 울리는지 측정해 줘요.
        </p>
      </Section>
    </>
  );
}
