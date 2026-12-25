import { Link } from 'wouter';
import { ChoiceQuiz, type ChoiceQuestion } from '../exercises.tsx';
import { cadenceSound, chordKeys, type Cadence } from '../harmony.ts';
import {
  Cadences,
  ChordBuilder,
  ChordQuiz,
  KeyChords,
  PreludeHarmony,
  Resolution,
  SymbolCard,
  type BuilderLabels,
  type ChordItem,
} from '../harmonyFigures.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';

const QUALITIES = {
  major: '장3화음',
  minor: '단3화음',
  diminished: '감3화음',
  augmented: '증3화음',
  dom7: '딸림7화음',
  maj7: '장7화음',
  min7: '단7화음',
  hdim7: '반감7화음',
};

const BUILDER: BuilderLabels = {
  root: '근음',
  qualities: QUALITIES,
  steps: {
    major: '아래 장3도, 위 단3도',
    minor: '아래 단3도, 위 장3도',
    diminished: '단3도 둘',
    augmented: '장3도 둘',
    dom7: '장3화음 + 단7도',
    maj7: '장3화음 + 장7도',
    min7: '단3화음 + 단7도',
    hdim7: '감3화음 + 단7도',
  },
  inversions: ['기본위치', '제1전위', '제2전위'],
  bass: '베이스: {note}',
};

const CADENCE_NAMES: Record<Cadence, string> = {
  authentic: '정격 종지',
  plagal: '변격 종지',
  half: '반종지',
  deceptive: '거짓 종지',
};

const TRIAD_ITEMS: readonly ChordItem[] = (
  [
    ['F 장3화음', ['F4', 'A4', 'C5'], 'F A C'],
    ['D 단3화음', ['D4', 'F4', 'A4'], 'D F A'],
    ['G 장3화음', ['G4', 'B4', 'D5'], 'G B D'],
    ['E 단3화음', ['E4', 'G4', 'B4'], 'E G B'],
    ['B 감3화음', ['B3', 'D4', 'F4'], 'B D F'],
    ['C 증3화음', ['C4', 'E4', 'G#4'], 'C E G♯'],
  ] as const
).map(([chord, notes, answer]) => {
  const keys = chordKeys(notes);
  return { ask: `${chord}을 쳐 보세요.`, keys, answer, given: keys[0] };
});

const SYMBOL_ITEMS: readonly ChordItem[] = (
  [
    ['Am', ['A3', 'C4', 'E4'], 'A C E'],
    ['G7', ['G3', 'B3', 'D4', 'F4'], 'G B D F'],
    ['F/A', ['A3', 'C4', 'F4'], 'F A C (가장 아래 A)', true],
    ['B°', ['B3', 'D4', 'F4'], 'B D F'],
    ['Cmaj7', ['C4', 'E4', 'G4', 'B4'], 'C E G B'],
    ['E–', ['E4', 'G4', 'B4'], 'E G B'],
    ['Bø7', ['B3', 'D4', 'F4', 'A4'], 'B D F A'],
    ['Gsus4', ['G3', 'C4', 'D4'], 'G C D'],
  ] as const
).map(([symbol, notes, answer, bass]) => ({
  ask: '이 화음을 쳐 보세요.',
  keys: chordKeys(notes),
  answer,
  bass: bass ?? false,
  figure: <SymbolCard symbol={symbol} />,
}));

const OPTIONS = [
  '정격 종지: V → I',
  '변격 종지: IV → I',
  '반종지: V에서 멈춤',
  '거짓 종지: V → vi',
];
const ORDER: readonly Cadence[] = ['authentic', 'plagal', 'half', 'deceptive'];
const HEARD: readonly ChoiceQuestion[] = (
  [
    ['authentic', 0],
    ['half', 5],
    ['deceptive', 0],
    ['plagal', -3],
    ['half', -2],
    ['authentic', -5],
    ['plagal', 2],
    ['deceptive', -4],
  ] as const
).map(([cadence, shift], i) => ({
  id: `${cadence}-${i}`,
  question: '들어 보세요. 악구가 어떻게 끝나나요?',
  figure: null,
  options: OPTIONS,
  answer: ORDER.indexOf(cadence),
  sound: cadenceSound(cadence, shift),
  gap: 850,
}));

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        세 음을 함께 치면 <strong>화음</strong>이 돼요. 대부분의 음악은 화음 위에 선율이 얹힌
        모습이며, 화음이 음악의 빛깔과 어딘가로 나아가 도착하는 느낌을 만들어 내요. 이 레슨에서는
        화음을 직접 쌓고 이름을 익힌 뒤 실제 곡 속에서 찾아볼게요.
      </p>

      <Section id="triads" title="3화음: 3도로 쌓는 화음">
        <p>
          아무 음이나 고른 뒤 그 3도 위 음과 또 그 3도 위 음을 더하면(C, E, G) 세 음이 3도 간격으로
          쌓인 <strong>3화음</strong>이 돼요. 가장 흔히 쓰는 화음이에요. 오선에서도 한눈에 띄는데,
          연달아 세 줄 위에 놓이거나 세 칸 안에 나란히 놓여요.
        </p>
        <p>
          맨 아래 음이 화음 이름을 결정하는 <strong>근음</strong>이고, 나머지 두 음은 근음에서 위로
          센 <strong>3음</strong>과 <strong>5음</strong>이에요. 어떤 3도를 쌓느냐에 따라 3화음의
          성질이 정해져요.
        </p>
        <ul>
          <li>
            <strong>장3화음</strong>: 장3도(반음 4개) 위에 단3도(반음 3개). 밝고 안정적이에요. C E
            G.
          </li>
          <li>
            <strong>단3화음</strong>: 단3도 위에 장3도. 더 어둡고 차분해요. C E♭ G.
          </li>
          <li>
            <strong>감3화음</strong>: 단3도 둘. 긴장감이 크고 불안정해요. C E♭ G♭.
          </li>
          <li>
            <strong>증3화음</strong>: 장3도 둘. 묘하고 해결되지 않은 느낌이에요. C E G♯.
          </li>
        </ul>
        <Plate
          wide
          caption="근음과 성질을 골라 보세요. 음을 하나씩 적고 쌓아 보여 주며, 펼친 화음과 동시 화음으로 들을 수 있어요."
        >
          <ChordBuilder
            qualities={['major', 'minor', 'diminished', 'augmented']}
            labels={BUILDER}
            staffLabel="높은음자리표의 3화음"
          />
        </Plate>
        <p>
          장3화음과 단3화음은 어디에나 나와요. 감3화음은 종종 나오고, 증3화음은 드물어요. 이름은
          크기 때문이 아니에요. 넷 다 전체 폭은 대략 5도예요.
        </p>
      </Section>

      <Section id="inversions" title="자리바꿈(전위)과 베이스">
        <p>
          화음의 구성음은 어떤 순서로 놓여도 돼요. 근음이 가장 아래에 있으면{' '}
          <strong>기본위치</strong>
          예요. 근음을 한 옥타브 위로 올려 3음이 맨 아래에 오면 <strong>제1전위</strong>(E G C),
          3음마저 위로 올려 5음이 맨 아래에 오면 <strong>제2전위</strong>(G C E)가 돼요.
        </p>
        <p>
          모두 같은 C 장3화음이지만 울림은 조금씩 달라요. 가장 아래 음인{' '}
          <strong>베이스(저음)</strong>가 화음 전체의 색깔을 좌우해요. 기본위치는 묵직하고
          안정적이며, 제1전위는 가볍고 다음으로 이어지는 느낌, 제2전위는 불안정해 보통 빠르게
          지나가요.
        </p>
        <Plate
          wide
          caption="위치를 바꿔 가며 가장 아래 음에 귀 기울여 보세요. 같은 세 음이지만 바닥에 놓인 음이 달라져요."
        >
          <ChordBuilder
            qualities={['major', 'minor']}
            inversions
            labels={BUILDER}
            staffLabel="높은음자리표의 3화음"
          />
        </Plate>
        <Aside title="귀로 구분하기">
          <p>
            <Link href="/ear">청음</Link> 페이지에서 3화음을 듣고 이름을 맞히거나 따라 칠 수 있어요.
            장·단3화음에서 시작해 감·증3화음, 그리고 베이스가 핵심인 전위까지 연습할 수 있어요.
          </p>
        </Aside>
      </Section>

      <Section id="key" title="한 조 안의 화음들">
        <p>
          C 장음계의 모든 음 위에 음계 안의 음만 써서 3화음을 쌓으면 일곱 개의 화음이 나와요. 이
          화음들이 그 조의 화음이며, C장조 곡의 대부분이 이 일곱 화음으로 이루어져요.
        </p>
        <p>
          각 화음은 음계의 몇 번째 음 위에 서 있는지를 <strong>로마 숫자</strong>로 적어 어느
          조에서나 같은 이름으로 불러요. 대문자는 장3화음, 소문자는 단3화음, 작은 동그라미(°)는
          감3화음이에요: I ii iii IV V vi vii°. 다른 조를 골라도 음만 바뀔 뿐 이 배열은 언제나
          같아요.
        </p>
        <Plate
          wide
          caption="장조의 일곱 3화음이에요. 위에 코드 기호, 아래에 로마 숫자가 적혀 있어요. 하나씩 눌러 듣거나 듣기로 차례로 들어 보세요."
        >
          <KeyChords
            labels={{
              key: '조',
              qualities: { major: '장3화음', minor: '단3화음', diminished: '감3화음' },
            }}
            staffLabel="높은음자리표의 한 조 안 일곱 3화음"
          />
        </Plate>
        <p>
          그중 I, IV, V 세 화음이 가장 큰 역할을 해요. 이를 <strong>주요 3화음</strong>이라고 해요.
          I은 돌아오는 집인 <strong>으뜸화음</strong>, V는 집으로 가장 강하게 이끄는{' '}
          <strong>딸림화음</strong>, IV는 집에서 한 걸음 나아가는 <strong>버금딸림화음</strong>
          이에요. 이 세 화음 안에 음계의 모든 음이 들어 있어서 단순한 노래 대부분을 세 화음만으로
          반주할 수 있어요.
        </p>
        <p>
          단조에도 자기 화음들이 있어요. 으뜸화음과 버금딸림화음은 단3화음(i, iv)이지만, V는 단조
          레슨에서 배운 화성 단음계의 7음(이끈음)을 올리기 때문에 장3화음이 돼요.
        </p>
      </Section>

      <Section id="sevenths" title="7화음">
        <p>
          3화음 위에 3도를 하나 더 쌓으면 네 음으로 된 <strong>7화음</strong>이 돼요. 근음에서 맨 위
          음까지가 7도여서 붙은 이름이에요. 가장 자주 만나는 것은 V 위에 쌓은{' '}
          <strong>딸림7화음</strong>으로, C장조에서는 G B D F이며 G7이라고 적어요. 장3화음 위에
          단7도가 올라간 형태예요.
        </p>
        <Plate wide caption="가장 자주 만나는 네 가지 7화음을 원하는 근음 위에 만들어 보세요.">
          <ChordBuilder
            qualities={['dom7', 'maj7', 'min7', 'hdim7']}
            initialRoot="G"
            labels={BUILDER}
            staffLabel="높은음자리표의 7화음"
          />
        </Plate>
        <p>
          왜 V7은 I을 향해 그렇게 강하게 끌릴까요? 두 음을 살펴보세요. B는 C 반음 아래의 이끈음이라
          C로 올라가고 싶어 하고, 7음인 F는 반음 아래 E로 내려가고 싶어 해요. B와 F는 온음 세 개
          거리인 <strong>트라이톤</strong>으로, 조 안에서 가장 불안한 음정이에요. 두 음이 각각 C와
          E로 움직이면 긴장이 풀리며 집으로 돌아와요.
        </p>
        <Plate caption="V → I과 V7 → I을 비교해 들어 보세요. 더해진 F가 E로 내려가며 B가 C로 올라가요.">
          <Resolution
            labels={{ triad: 'V → I', seventh: 'V7 → I' }}
            readouts={{
              triad: 'G B D에서 C E G로: B가 C로 올라가요.',
              seventh: 'G B D F에서 C E C로: B는 C로 올라가고 F는 E로 내려가요.',
            }}
            staffLabel="큰보표의 두 화음: G7 또는 G에서 C로"
          />
        </Plate>
      </Section>

      <Section id="cadences" title="종지">
        <p>
          악구의 끝을 맺는 화음의 진행을 <strong>종지</strong>라고 해요. 음악의 문장부호와 같아서
          다음 네 가지에 거듭 만나게 돼요.
        </p>
        <ul>
          <li>
            <strong>정격 종지</strong>(V 또는 V7 → I): 마침표예요. 대부분의 곡을 끝맺어요.
          </li>
          <li>
            <strong>변격 종지</strong>(IV → I): 더 부드러운 마무리, 찬송가 끝의 “아멘” 같은
            울림이에요.
          </li>
          <li>
            <strong>반종지</strong>(V에서 멈춤): 쉼표나 대답을 기다리는 물음표 같아요.
          </li>
          <li>
            <strong>거짓 종지</strong>(V → vi): 귀는 I을 기대하지만 대신 단3화음이 나와요. 뜻밖의
            전환이라 음악이 계속 이어져요.
          </li>
        </ul>
        <Plate caption="C장조의 짧은 악구를 네 가지 종지로 끝맺어 들어 보세요. 마지막 두 화음이 종지예요.">
          <Cadences
            labels={CADENCE_NAMES}
            readouts={{
              authentic: '마침표: 으뜸화음에 단단히 도착해요.',
              plagal: '아멘 종지: 부드럽게 집으로 돌아와요.',
              half: '쉼표: V에서 멈추어 다음을 기다려요.',
              deceptive:
                'I을 기대했지만 A 단3화음으로: 베이스가 한 음 올라가고 오른손은 I처럼 착지해요.',
            }}
            staffLabel="큰보표의 네 화음"
          />
        </Plate>
        <Aside title="질문과 대답">
          <p>
            많은 선율이 악구 두 개로 짝을 이뤄요. 첫 악구는 반종지(질문)로 끝나고, 둘째 악구는 정격
            종지(대답)로 닫혀요. 「환희의 송가」에서 이 구조를 들어 보세요.
          </p>
        </Aside>
      </Section>

      <Section id="symbols" title="코드 기호">
        <p>
          노래책, 찬송가, 재즈와 대중음악에서는 선율만 적고 화음이 바뀌는 자리 위에{' '}
          <strong>코드 기호</strong>를 적어 두는 경우가 많아요. 이런 악보를{' '}
          <strong>리드 시트</strong>
          라고 하며, 연주자가 코드 기호를 보고 반주를 만들어요. 코드 기호는 근음과 몇 글자로
          이루어져요.
        </p>
        <ul>
          <li>
            <strong>C</strong>: 글자만 있으면 장3화음(C E G).
          </li>
          <li>
            <strong>Am</strong>: m은 단3화음(A C E).
          </li>
          <li>
            <strong>G7</strong>: 7만 붙으면 딸림7화음(G B D F).
          </li>
          <li>
            <strong>Cmaj7</strong>: 장7화음(C E G B).
          </li>
          <li>
            <strong>Dm7</strong>: 단7화음(D F A C).
          </li>
          <li>
            <strong>B°</strong>: 감3화음(B D F), <strong>C+</strong>: 증3화음(C E G♯).
          </li>
          <li>
            <strong>Bm7♭5</strong>: 반감7화음(B D F A).
          </li>
          <li>
            <strong>Csus4</strong>: 3음 대신 4음을 넣은 서스4(C F G), Csus2는 2음을 넣은 서스2(C D
            G).
          </li>
          <li>
            <strong>F/A</strong>: 슬래시 뒤가 베이스 음을 뜻하는 슬래시 코드로, A가 가장 아래에 오는
            F 장3화음(제1전위)이에요.
          </li>
        </ul>
        <p>
          같은 코드도 여러 방식으로 적히므로 이런 표기도 익혀 두세요. maj7은 Δ나 M7(CΔ7), m은 –나
          min(C–), m7♭5는 ø(Bø7), °는 dim, +는 aug로 쓰기도 해요.
        </p>
      </Section>

      <Section id="in-a-piece" title="곡 속에서 화성 찾기">
        <p>
          클래식 악보에는 코드 기호가 적혀 있지 않은 경우가 대부분이지만 화음은 그대로 들어 있어요.
          찾으려면 먼저 가장 아래의 <strong>베이스</strong> 음(대개 근음)을 보세요. 그다음 강박의
          음들을 모아 3도씩 쌓아 보면 돼요. 화음 사이에 끼어 맞지 않는 음은 지나가는 경과음이에요.
        </p>
        <p>
          가장 명쾌한 예가 바흐의 「전주곡 C장조」예요. 모든 마디가 하나의 화음을 똑같은 패턴으로
          펼쳐 놓은 곡이에요. 한 마디 음을 모아 접으면 그대로 화음 하나가 돼요.
        </p>
        <Plate caption="「전주곡 C장조」 첫 네 마디를 화음으로 접은 모습이에요. C, 베이스 C 위의 Dm7, 베이스 B 위의 G7, 다시 C예요. 바흐의 원보대로와 화음으로 번갈아 들어 보세요.">
          <PreludeHarmony
            labels={{ written: '악보대로', chords: '화음으로' }}
            staffLabel="큰보표의 네 화음: 바흐 전주곡 C장조 첫 마디들"
          />
        </Plate>
        <p>
          네 마디는 I, ii7, V7, I — 거의 움직이지 않는 베이스 위에서 집을 나섰다가 돌아오는
          진행이에요. 화음을 알면 곡을 익히고 외우기가 훨씬 쉬워져요.{' '}
          <Link href="/pieces/bach-prelude-in-c">곡</Link> 페이지에서 치기 전에 각 마디의 화음
          이름을 먼저 맞혀 보세요.
        </p>
      </Section>

      <Section id="try-it" title="해 보기">
        <p>
          먼저 근음에서 3화음을 치고, 다음에는 코드 기호를 보고 화음을 쳐 보세요(어느 옥타브든,
          동시든 펼침이든 상관없어요). 마지막으로 귀로 종지를 맞혀 보세요.
        </p>
        <Plate>
          <ChordQuiz items={TRIAD_ITEMS} />
        </Plate>
        <Plate>
          <ChordQuiz items={SYMBOL_ITEMS} />
        </Plate>
        <Plate>
          <ChoiceQuiz prompt="종지 문제예요." questions={HEARD} onComplete={complete} />
        </Plate>
        <p>
          단조를 비롯한 모든 조의 종지를 더 연습하려면 <Link href="/ear">청음</Link> 페이지에서
          종지를 골라 보세요. 네 화음이 울리고 마지막 두 화음이 어떤 종지인지 고르는 연습이에요.
        </p>
        <p>
          <Link href="/ear">청음</Link> 페이지에서는 장·단3화음부터 전위, 그리고 이 레슨의 네 가지
          7화음까지 듣고 이름을 고르거나 따라 칠 수 있어요.
        </p>
        <p>
          <Link href="/harmony">화성</Link> 페이지에서는 코드 기호가 차례로 나와 C·G·F장조 3화음부터
          7화음, 슬래시 코드까지 모든 조에서 직접 쳐 보며 연습할 수 있어요.
        </p>
      </Section>
    </>
  );
}
