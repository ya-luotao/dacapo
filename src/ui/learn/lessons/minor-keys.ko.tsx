import { ChoiceQuiz, KeyQuiz, SequenceExercise, type ChoiceQuestion } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { phraseIn, scaleKeys, scaleUp } from '../notes.ts';
import {
  LeadingNote,
  MajorAndMinor,
  MinorScaleBuilder,
  MinorScaleCard,
  RelativeMinor,
  SignatureCard,
  SnippetCard,
  TellTheKey,
  ThirdAndChord,
  type MinorKind,
} from '../theoryFigures.tsx';

const RANGE: readonly [number, number] = [48, 83]; // C3–B5
const A_HARMONIC = scaleKeys('harmonicMinor', 'A');

const BUILDER = {
  tonic: '조',
  natural: '자연',
  harmonic: '화성',
  melodic: '가락',
  accidentals: '임시표로 보기',
  signature: '조표로 보기',
  steps: '음계의 간격',
  up: '상행 간격',
  down: '하행 간격',
  whole: '온',
  half: '반',
  augmented: '1½',
};

// A major key's signature, and its relative minor's tonic.
const RELATIVES: readonly [string, number][] = [
  ['G', 64], // E
  ['F', 62], // D
  ['D', 59], // B
  ['C', 69], // A
  ['Bb', 67], // G
  ['A', 66], // F♯
  ['Eb', 60], // C
];

const KINDS = ['자연 단음계', '화성 단음계', '가락 단음계'];
const KIND_INDEX: Record<MinorKind, number> = {
  naturalMinor: 0,
  harmonicMinor: 1,
  melodicMinor: 2,
};
const SEEN = '여기에 적힌 것은 어느 단음계인가요?';
const HEARD = '들어 보세요. 어느 단음계인가요?';
const WHICH_MINOR: readonly ChoiceQuestion[] = (
  [
    ['harmonicMinor', 'A', true],
    ['naturalMinor', 'E', true],
    ['melodicMinor', 'D', true],
    ['harmonicMinor', 'C', false],
    ['melodicMinor', 'A', false],
    ['naturalMinor', 'G', false],
  ] as const
).map(([kind, tonic, seen]) => ({
  id: `${kind}-${tonic}`,
  question: seen ? SEEN : HEARD,
  figure: seen ? <MinorScaleCard kind={kind} tonic={tonic} label="단음계" /> : null,
  options: KINDS,
  answer: KIND_INDEX[kind],
  sound: scaleUp(kind, tonic),
}));

const WHICH_KEY: readonly ChoiceQuestion[] = (
  [
    ['A', 'minor', ['C장조', 'A단조']],
    ['G', 'major', ['G장조', 'E단조']],
    ['D', 'minor', ['F장조', 'D단조']],
    ['D', 'major', ['D장조', 'B단조']],
    ['G', 'minor', ['B♭장조', 'G단조']],
    ['F', 'major', ['F장조', 'D단조']],
  ] as const
).map(([tonic, mode, options]) => ({
  id: `${tonic}-${mode}`,
  figure: <SnippetCard snippetKey={{ tonic, mode }} label="큰보표 위의 악구" />,
  sound: phraseIn({ tonic, mode }).sound,
  options,
  answer: mode === 'major' ? 0 : 1,
}));

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        지금까지 배운 음계는 모두 장음계였어요. 그 짝이 되는 단조는 더 어둡고 애틋한 빛깔을 띠며,
        앞으로 연주할 많은 곡이 단조로 쓰여 있어요. 각 단조는 한 장조와 음을 공유하면서도 자기만의
        으뜸음을 갖고, 음계에는 세 가지 형태가 있어요.
      </p>

      <Section id="sound" title="단조의 소리">
        <p>
          익숙한 선율을 장조로 한 번, 단조로 한 번 들어 보세요. 바뀌는 것은 단 한 음, 음계의 세 번째
          음이에요. C장조의 E가 C단조에서는 반음 낮아져 E♭이 돼요. 건반 하나만으로 밝던 곡이 어둡게
          바뀌어요.
        </p>
        <Plate caption="먼저 C장조로 듣고, C단조로 바꿔 다시 들어 보세요. E 한 음만 달라져요.">
          <MajorAndMinor
            staffLabel="높은음자리표의 프레르 자크"
            labels={{ major: 'C장조', minor: 'C단조' }}
          />
        </Plate>
        <Aside title="말러도 이렇게 썼어요">
          <p>
            말러는 교향곡 1번 3악장에서 「프레르 자크」를 단조로 바꾸고 느리게 연주해 장송
            행진곡으로 만들었어요.
          </p>
        </Aside>
        <p>
          귀가 느끼는 차이는 음계의 첫 음인 <strong>으뜸음</strong>에서 셋째 음까지의 거리예요.
          장조에서는 반음 4개인 <strong>장3도</strong>, 단조에서는 반음 3개인 <strong>단3도</strong>
          예요. 으뜸음, 셋째 음, 다섯째 음을 쌓아 화음을 만들어도 같은 이유로 C–E–G는 밝고, C–E♭–G는
          쓸쓸하게 들려요.
        </p>
        <Plate caption="장조와 단조를 바꿔 가며 3도 음정과 화음을 들어 보세요.">
          <ThirdAndChord
            staffLabel="높은음자리표의 3도와 화음"
            labels={{
              major: '장조',
              minor: '단조',
              third: '3도',
              chord: '화음',
              readout: {
                major: { name: 'C → E', label: '반음 4개: 장3도' },
                minor: { name: 'C → E♭', label: '반음 3개: 단3도' },
              },
            }}
          />
        </Plate>
      </Section>

      <Section id="relative" title="나란한조">
        <p>
          흰건반만 다시 치되 이번에는 A부터 A까지 쳐 보세요: A B C D E F G A. C장조와 똑같은 일곱
          음인데도 A가 중심(집)이 되면서 단조처럼 들려요. 바로 A단조, C장조의{' '}
          <strong>나란한조(나란한 단조)</strong>예요.
        </p>
        <p>
          모든 장조에는 나란한 단조가 있어요. 장음계의 6번째 음에서 시작하거나, 으뜸음에서 단3도
          아래로 세면 찾을 수 있어요(C, B, A). 두 조는 쓰는 음이 모두 같으므로 조표도 같아요.
        </p>
        <Plate
          wide
          caption="장조를 골라 음계를 듣고, 나란한 단조로 바꿔 보세요. 음과 조표는 그대로이고 시작 음만 옮겨가요."
        >
          <RelativeMinor
            staffLabel="장음계 또는 나란한 단음계와 조표"
            labels={{
              key: '장조',
              majorName: '{tonic}장조',
              minorName: '{tonic}단조',
              readout: {
                major: '{minor}단조는 {major}장조의 6번째 음에서 시작해요.',
                minor: '{major}장조와 같은 음과 조표로 {minor}부터 {minor}까지 쳐요.',
              },
            }}
          />
        </Plate>
        <Aside title="반음 세 개 아래로">
          <p>
            장조에서 나란한 단조를 찾으려면 으뜸음에서 반음 세 개(글자 둘) 아래로 내려가요. G장조는
            E단조, F장조는 D단조예요. 반대로 단조 으뜸음에서 반음 세 개 올라가면 나란한 장조가
            나와요.
          </p>
        </Aside>
      </Section>

      <Section id="natural" title="자연 단음계">
        <p>
          A부터 A까지 아무것도 바꾸지 않은 음계가 <strong>자연 단음계</strong>예요. 장음계처럼
          간격을 재어 보면 온, 반, 온, 온, 반, 온, 온이에요. 반음 자리가 2–3음 사이와 5–6음 사이로
          옮겨 가면서 단조의 느낌이 생겨요.
        </p>
        <p>
          어느 건반에서 시작하든 이 배열을 따르면 그 조의 자연 단음계가 돼요. E에서는 F♯이, D에서는
          B♭이 필요한데, 각각 나란한 장조인 G장조와 F장조의 조표와 같아요.
        </p>
        <Plate
          wide
          caption="조와 단음계 종류를 골라 보세요. 간격과 건반 배열이 나타나요. 자연 단음계에서 올려진 음은 색으로 표시되고, “조표로 보기”에서는 조표에 없는 임시표만 적혀요."
        >
          <MinorScaleBuilder staffLabel="높은음자리표의 단음계" labels={BUILDER} />
        </Plate>
      </Section>

      <Section id="harmonic" title="화성 단음계">
        <p>
          A 자연 단음계를 끝까지 올라가며 마지막 G에서 A를 들어 보세요. 온음이라 집에 “도착”하기보다
          슬며시 흘러가는 느낌이 나요. 7번째 음을 반음 올려 G♯으로 바꾸면 마지막이 반음이 되어,
          C장조에서 B가 C로 이끌리듯 G♯이 A로 강하게 이끌려요. 으뜸음 반음 아래의 7번째 음을
          으뜸음으로 이끈다는 뜻에서 <strong>이끈음</strong>이라고 해요.
        </p>
        <p>
          자연 단음계에서 7번째 음을 반음 올린 것이 <strong>화성 단음계</strong>예요. 화성에서
          비롯된 이름인데, A단조 곡이 끝날 때 마지막 화음 직전의 E 위 화음에 G♯이 들어가야 마무리
          느낌이 또렷해져요. 대부분의 단조 곡에서 7번째 음을 이렇게 올리므로 악보에서 자주 만나게
          돼요.
        </p>
        <Plate caption="G와 G♯을 바꿔 가며 음계 윗부분과 A단조 곡을 끝맺는 두 화음을 들어 보세요.">
          <LeadingNote
            staffLabel="A 단음계 윗부분과 두 화음"
            labels={{
              natural: 'G: 자연 단음계',
              raised: 'G♯: 화성 단음계',
              scale: '음계 윗부분',
              chords: '두 화음',
              readout: {
                natural: { name: 'G → A', label: '온음: 으뜸음으로 부드럽게 흘러가요.' },
                raised: {
                  name: 'G♯ → A',
                  label: '반음: 이끈음이에요. F → G♯은 온음 반(증2도)이 돼요.',
                },
              },
            }}
          />
        </Plate>
        <p>
          7번째 음을 올리면 그 아래에 넓은 틈이 생겨요. F에서 G♯은 반음 세 개, 즉{' '}
          <strong>온음 반</strong>이에요. 음계 속에서 작은 도약처럼 독특한 색깔로 들려요. 위
          음계에서 “화성”을 고르면 전체 배열이 “온, 반, 온, 온, 반, 1½, 반”이 되는 것을 볼 수
          있어요.
        </p>
      </Section>

      <Section id="melodic" title="가락 단음계">
        <p>
          온음 반 도약은 노래하기 까다로워서, 으뜸음을 향해 올라가는 선율에서는 6번째 음도 함께 반음
          올리는 경우가 많아요(A단조에서는 F♯과 G♯). 올라갈 때의 <strong>가락 단음계</strong>는 온,
          반, 온, 온, 온, 온, 반으로, A 장음계와 3번째 음 하나만 달라요.
        </p>
        <p>
          내려올 때는 이끈음이 필요 없으므로 두 음 모두 제자리(G, F)로 돌아와요. 가락 단음계는
          내려올 때 자연 단음계 그대로이며, 스케일 페이지에서도 그렇게 연주해요.
        </p>
        <Plate
          wide
          caption="가락 단음계는 올라갈 때 6·7음을 반음 올리고 내려올 때 자연 단음계로 돌아와요. 다른 조도 시험해 보세요. D단조는 올라갈 때 B♭이 B로, C가 C♯으로 바뀌어요."
        >
          <MinorScaleBuilder
            initial="melodicMinor"
            staffLabel="높은음자리표의 가락 단음계 상행과 하행"
            labels={BUILDER}
          />
        </Plate>
        <Aside title="세 가지 단음계, 하나의 조">
          <p>
            한 곡은 셋 중 어느 단음계로 쓰인 걸까요? 셋 다예요. 같은 조표를 쓰는 하나의 조(예:
            A단조) 안에서 선율의 필요에 따라 6·7음이 올라가거나 내려가며, 올려진 음은 언제나
            임시표로 적어요.
          </p>
        </Aside>
      </Section>

      <Section id="signatures" title="단조의 조표">
        <p>
          단조는 나란한 장조의 조표를 그대로 써요. A단조는 C장조처럼 조표가 없고, E단조는 G장조처럼
          올림표 하나, D단조는 F장조처럼 내림표 하나예요. 올려진 6음과 7음은 조표에 넣지 않고 나올
          때마다 임시표로 적어요.
        </p>
        <p>
          그래서 조표 하나가 두 조에 해당해요. 어느 조인지 알아보려면 곡의 끝과 올려진 7음을 보세요.
          곡은 거의 언제나 저음까지 으뜸음으로 끝나요(A로 끝나면 A단조, C로 끝나면 C장조). 또
          이끈음인 G♯이 거듭 나타나면 A단조라는 분명한 신호예요. C장조에서는 필요 없는 음이거든요.
        </p>
        <Plate caption="둘 다 조표가 없는 두 악구예요. 번갈아 들어 보세요. A단조 악구는 중간에 G♯이 나오고 저음과 함께 A로 끝나요.">
          <TellTheKey
            staffLabel="큰보표 위의 악구"
            keys={[
              { tonic: 'C', mode: 'major' },
              { tonic: 'A', mode: 'minor' },
            ]}
            labels={[
              { name: 'C장조', label: '저음과 함께 C로 끝나요. G♯이 없어요.' },
              {
                name: 'A단조',
                label: '올려진 7음(G♯) 뒤에 저음과 함께 A로 끝나요.',
              },
            ]}
          />
        </Plate>
        <p>
          C단조는 C장조의 나란한조가 아니라, 같은 으뜸음을 쓰는{' '}
          <strong>같은으뜸음조(같은으뜸음 단조)</strong>예요. 조표가 달라서 내림표 세 개(B♭, E♭,
          A♭)가 붙어요. 이 레슨 맨 위에서 들은 선율이 바로 C장조에서 같은으뜸음 단조로 바꾼
          예였어요.
        </p>
      </Section>

      <Section id="try-it" title="해 보기">
        <p>
          조표에서 나란한 단조를 찾고, 화성 단음계를 연주한 뒤, 세 단음계와 악구의 조를 구별해
          보세요.
        </p>
        <Plate>
          <KeyQuiz
            range={RANGE}
            anyOctave
            items={RELATIVES.map(([tonic, key]) => ({
              key,
              ask: '이 조표를 쓰는 단조의 으뜸음을 쳐 보세요.',
              figure: <SignatureCard tonic={tonic} label="조표" />,
            }))}
          />
        </Plate>
        <p>
          건반에 표시된 손가락 번호를 따라 오른손으로 A 화성 단음계를 올라갔다가 내려와 보세요.
          올라갈 때는 3번 손가락 뒤에서 엄지가 D로 지나가요.
        </p>
        <Plate>
          <SequenceExercise
            range={RANGE}
            keys={A_HARMONIC.keys}
            fingers={A_HARMONIC.fingers}
            prompt="A 화성 단음계, 오른손으로 상행과 하행: G♯에 주의하세요."
          />
        </Plate>
        <Plate>
          <ChoiceQuiz prompt="어느 단음계인가요?" questions={WHICH_MINOR} />
        </Plate>
        <Plate>
          <ChoiceQuiz
            prompt="이 악구는 무슨 조인가요?"
            questions={WHICH_KEY}
            onComplete={complete}
          />
        </Plate>
        <p>
          스케일 페이지에서는 모든 단조의 세 형태를 1–4옥타브, 양손으로 연습할 수 있고, 화성·가락
          단음계에는 하농 손가락 번호도 들어 있어요.
        </p>
      </Section>
    </>
  );
}
