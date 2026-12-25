import { Link } from 'wouter';
import { ChoiceQuiz, type ChoiceQuestion } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { LegatoPedalling, PedalExercise, PedalledChords } from '../pedalFigures.tsx';

const USES = {
  none: '페달 없음',
  held: '계속 밟기',
  changed: '페달 바꾸기',
  signs: 'Ped.와 ✱',
  line: '선 표기',
};

const QUESTIONS: readonly ChoiceQuestion[] = [
  {
    id: 'dampers',
    question: '모든 댐퍼를 현에서 들어 올리는 페달은 어느 것인가요?',
    figure: null,
    options: ['왼쪽', '가운데', '오른쪽'],
    answer: 2,
  },
  {
    id: 'una-corda',
    question: '악보의 “una corda”는 어느 페달을 밟으라는 뜻인가요?',
    figure: null,
    options: ['왼쪽 페달', '오른쪽 페달', '한 손가락만 쓰기'],
    answer: 0,
  },
  {
    id: 'star',
    question: '오선 아래에서 Ped. 뒤에 나오는 ✱는 무슨 뜻인가요?',
    figure: null,
    options: ['페달을 떼기', '페달을 밟기', '음을 더 세게 치기'],
    answer: 0,
  },
  {
    id: 'notch',
    question: '페달 선의 뾰족하게 올라간 홈은 무슨 뜻인가요?',
    figure: null,
    options: ['뗐다가 곧바로 다시 밟기(페달 바꾸기)', '페달을 떼고 그대로 두기', '반만 밟기'],
    answer: 0,
  },
  {
    id: 'when-up',
    question: '레가토 페달링에서 페달은 언제 올리나요?',
    figure: null,
    options: ['새 화음을 친 직후', '새 화음을 치기 직전', '세로줄 자리에서'],
    answer: 0,
  },
  {
    id: 'early',
    question: '새 화음을 치기 전에 페달을 올려 버리면 어떻게 들릴까요?',
    figure: null,
    options: ['소리에 끊김이 생겨요', '두 화음이 겹쳐 흐려져요', '별 차이가 없어요'],
    answer: 0,
  },
  {
    id: 'late',
    question: '새 화음을 치고 한참 뒤에 페달을 올리면 어떻게 들릴까요?',
    figure: null,
    options: ['두 화음이 겹쳐 흐려져요', '소리에 끊김이 생겨요', '화음이 더 여려져요'],
    answer: 0,
  },
  {
    id: 'harmony',
    question: '페달은 보통 언제 바꾸나요?',
    figure: null,
    options: ['화성이 바뀔 때', '매 박마다', '곡이 끝날 때만'],
    answer: 0,
  },
  {
    id: 'heel',
    question: '페달을 밟을 때 발뒤꿈치는 어디에 두나요?',
    figure: null,
    options: ['바닥에 대고 있어요', '페달 위에 올려요', '공중에 띄워요'],
    answer: 0,
  },
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        그랜드 피아노에는 세 개의 페달이 있고, 오른쪽 페달은 쇼팽 시대 이후 쓰인 거의 모든 곡에서
        쓰여요. 잘 쓰면 손으로 잇지 못하는 음들을 연결하고 피아노에 풍부한 울림을 주지만, 아무렇게나
        밟으면 모든 소리가 뒤엉켜 버려요. 이 레슨에서는 각 페달이 하는 일과 오른쪽 페달을 깨끗하게
        바꾸는 법을 배워요.
      </p>

      <Section id="three-pedals" title="세 개의 페달">
        <ul>
          <li>
            <strong>오른쪽: 댐퍼 페달</strong>(서스테인 페달).{' '}
            <Link href="/learn/inside">피아노 안은 어떻게 생겼을까</Link>에서 보았듯이 모든 댐퍼를
            현에서 한꺼번에 들어 올려요. 건반에서 손을 떼어도 소리가 이어지고 다른 현들도 함께
            공명해요. 보통 “페달”이라고 하면 이 오른쪽 페달을 뜻해요.
          </li>
          <li>
            <strong>왼쪽: 소프트 페달</strong>, 또는 <em>우나 코르다(una corda)</em>(“현 한 줄”).
            그랜드 피아노에서는 액션 전체를 옆으로 살짝 밀어 해머가 더 적은 현을 치게 해요. 소리가
            작아지고 음색이 부드러워져요. <em>트레 코르데(tre corde)</em>(“현 세 줄”)가 나오면 발을
            떼어요. 업라이트 피아노에서는 해머를 현에 가까이 옮겨 음량만 줄여 줘요.
          </li>
          <li>
            <strong>가운데: 소스테누토 페달</strong>(대부분의 그랜드 피아노). 밟는 순간 이미 들려
            있는 댐퍼만 붙잡아 둬요. 저음을 치고 가운데 페달을 밟으면 그 음만 계속 울리고 뒤에 치는
            음들은 깔끔하게 남아요. 많은 업라이트 피아노에서는 대신 약음(머플러) 페달로, 해머와 현
            사이에 펠트를 내려 아주 작은 소리로 연습할 수 있게 해 줘요.
          </li>
        </ul>
        <p>
          대부분의 디지털 피아노에는 댐퍼 페달이 있고 세 개가 모두 달린 모델도 있어요. MIDI 키보드의
          댐퍼 페달 신호도 건반과 마찬가지로 이 앱에 그대로 전달돼요.
        </p>
        <Aside title="볼륨 다이얼이 아니에요">
          <p>
            소프트 페달은 음량보다 음색을 바꾸는 역할이 더 커요. 여리게 치는 일은 여전히 손가락의
            몫이에요.
          </p>
        </Aside>
      </Section>

      <Section id="pressing" title="밟는 방법">
        <ul>
          <li>오른발을 쓰고, 발뒤꿈치는 페달 앞쪽 바닥에 단단히 붙여 두세요.</li>
          <li>
            발볼로 발목만 움직여 밟고, 페달이 올라올 때도 발을 페달에 붙여 두어 탁탁 소리가 나지
            않게 해요.
          </li>
          <li>끝까지 밟고 끝까지 올리세요. 어중간하게 밟으면 어느 쪽 역할도 제대로 못 해요.</li>
          <li>왼발은 바닥에 평평하게 두거나 소프트 페달이 필요할 때만 가까이 둬요.</li>
        </ul>
      </Section>

      <Section id="marks" title="페달 기호">
        <p>
          댐퍼 페달은 낮은음자리표 아래에 적어요. 오래된 악보는 밟는 자리에 <em>Ped.</em>, 떼는
          자리에 별표(✱)를 적고, 요즘 악보는 선으로 그려서 시작 지점에서 밟고 뾰족한 홈마다 뗐다가
          곧바로 다시 밟아 바꿔요. 악보에 아무 표시가 없어도 페달을 쓰는 경우가 많으며, 그때는 귀로
          들으며 선생님과 함께 정해요.
        </p>
        <Plate caption="같은 페달링을 두 가지 기호로 적었어요. 첫 화음에서 밟고, 새 화음마다 바꾸며, 끝에서 떼어요.">
          <PedalledChords
            uses={['changed']}
            marks={['signs', 'line']}
            labels={USES}
            staffLabel="큰보표의 네 화음(C, F, G, C)과 그 아래의 페달 기호"
          />
        </Plate>
      </Section>

      <Section id="legato-pedalling" title="페달 바꾸기: 레가토 페달링">
        <p>
          한 화음을 다음 화음으로 끊김도 흐려짐도 없이 이으려면, 이전 화음을 놓아주고 새 화음만
          깨끗이 붙잡아야 해요. 요령은 새 화음과 동시에가 아니라 <strong>친 직후</strong>에 페달을
          바꾸는 거예요. 새 화음을 친 뒤 손가락으로 건반을 누른 채 페달을 재빨리 올렸다가 곧바로
          다시 밟으세요. 그러면 댐퍼가 잠깐 내려와 이전 화음을 지우고, 손가락이 아직 누르고 있는 새
          화음만 페달이 이어받아요.
        </p>
        <p>
          발은 손과 동시에 움직이지 않고 언제나 한 박자 살짝 뒤따라요. 이를{' '}
          <strong>레가토 페달링(당김 페달링)</strong>이라고 해요. 새 화음보다 먼저 페달을 올리면
          소리가 끊기는 <strong>끊김</strong>이 생기고, 너무 늦게 올리면 이전 화음이 겹쳐{' '}
          <strong>흐려짐</strong>이 생겨요.
        </p>
        <Plate
          wide
          caption="네 화음에서 제때 바꾸기, 너무 일찍, 너무 늦게를 비교해 보세요. 위가 건반, 가운데가 페달, 아래가 들리는 소리예요. 내 키보드와 페달로 화음을 치면 그대로 따라 그려져요."
        >
          <LegatoPedalling
            labels={{ clean: '제때 바꾸기', early: '너무 일찍', late: '너무 늦게', watch: '보기' }}
            readouts={{
              clean:
                '각 화음 직후에 올렸다가 곧바로 다시 밟아요. 모든 화음이 깔끔하게 다음으로 이어져요.',
              early: '화음 전에 먼저 올려요. 소리가 멈추고 잠깐 비었다가 새 화음이 시작돼요.',
              late: '화음 뒤에 한참 늦게 올려요. 이전 화음이 새 화음 아래서 계속 울려 흐려져요.',
            }}
            live="지금 치고 있는 건반과 페달."
          />
        </Plate>
        <Aside title="말하면서 연습하기">
          <p>
            “치고, 떼고-밟고.” 화음이 먼저, 발이 나중이에요. 발이 저절로 손을 따라올 때까지 화음
            하나씩 천천히 연습해 보세요.
          </p>
        </Aside>
      </Section>

      <Section id="when" title="언제 바꾸나요">
        <p>
          화성이 바뀔 때마다, 보통 왼손 저음의 새 화음이 나올 때 페달을 바꿔요. 같은 화성 안에서
          밟고 있으면 음들이 풍성하게 어우러지지만, 다음 화성까지 계속 밟고 있으면 두 화음이 뒤섞여
          흐려져요.
        </p>
        <Plate caption="같은 네 화음을 페달 없이, 계속 밟고, 화음마다 바꿔서 들어 보세요. 이어지면서도 또렷한 것은 마지막뿐이에요.">
          <PedalledChords
            uses={['none', 'held', 'changed']}
            marks={['line']}
            labels={USES}
            readouts={{
              none: '다음 화음으로 옮기려 손을 떼야 해서 화음 사이가 끊겨요.',
              held: '모든 화음이 다음 화음까지 계속 울려 소리가 흐려져요.',
              changed: '각 화음을 페달로 잡고 다음 화음에서 갈아 주어 이어지면서도 깔끔해요.',
            }}
            staffLabel="큰보표의 네 화음(C, F, G, C)과 그 아래의 페달 기호"
          />
        </Plate>
        <p>
          숙련된 연주자는 댐퍼가 현을 살짝 스칠 만큼만 페달을 일부 올리는{' '}
          <strong>하프 페달링</strong>도 써요. 소리를 완전히 끊지 않고 탁함만 덜어 내는 기법이에요.
        </p>
        <p>소리가 탁해질 만한 자리에서는 페달을 떼거나 아주 적게 쓰세요.</p>
        <ul>
          <li>바흐와 그 시대 음악 대부분(손가락으로 음을 이어 줘요).</li>
          <li>빠른 음계와 패시지(음들이 겹쳐 뭉개져요).</li>
          <li>스타카토 음표(페달이 짧은 소리를 다시 길게 만들어 버려요).</li>
        </ul>
        <p>헷갈릴 때는 귀로 판단하세요. 소리가 탁하면 더 자주 바꾸거나 덜 깊이 밟으면 돼요.</p>
      </Section>

      <Section id="try-it" title="해 보기: 네 개의 화음">
        <p>
          오른손으로 네 화음을 치고 매 화음 뒤에 페달을 바꿔 보세요. 첫 화음 뒤에 페달을 밟고,
          그다음 화음부터는 “치고, 떼고, 밟고”예요. 새 화음 뒤 0.25초 안에 페달을 올리고 다시 0.4초
          안에 밟으면 깔끔한 페달 바꾸기로 인정돼요. MIDI 키보드에 연결된 댐퍼 페달이 필요해요.
        </p>
        <Plate>
          <PedalExercise
            prompt="C, F, G, C: 각 화음을 친 뒤 페달을 바꿔 보세요."
            skipTo="test-yourself"
            needsPedal="이 연습에는 MIDI 키보드의 댐퍼 페달이 필요해요. 이 단계는 건너뛰고 아래 문제로 레슨을 마치세요."
            summary="{total}회 중 {clean}회 깔끔하게 바꾸었어요."
            verdicts={{
              pending: '바꾸기 {n}: …',
              clean: '바꾸기 {n}: 깔끔해요(화음 뒤 {up}ms에 떼고 {down}ms 뒤에 다시 밟음).',
              early: '바꾸기 {n}: 화음보다 {ms}ms 일찍 떼어 소리가 끊겼어요.',
              late: '바꾸기 {n}: 화음 뒤 {ms}ms나 지나서 떼어 소리가 흐려졌어요.',
              held: '바꾸기 {n}: 다음 화음 전에 떼지 않아 두 화음이 겹쳤어요.',
              slow: '바꾸기 {n}: {ms}ms 뒤에야 다시 밟아 화음을 놓쳤어요.',
              none: '바꾸기 {n}: 페달이 밟혀 있지 않았어요.',
            }}
          />
        </Plate>
      </Section>

      <Section id="test-yourself" title="스스로 확인하기">
        <Plate>
          <ChoiceQuiz prompt="페달 문제예요." questions={QUESTIONS} onComplete={complete} />
        </Plate>
        <p>
          연주 페이지에서는 페달이 붙잡고 있는 건반에 불이 켜져 있어 어떤 음이 계속 울리는지 눈으로
          확인할 수 있어요. 아무 곡의 화음이나 치면서 페달 바꾸기를 연습해 보세요.
        </p>
      </Section>
    </>
  );
}
