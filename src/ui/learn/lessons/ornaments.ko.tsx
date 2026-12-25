import { ChoiceQuiz, SequenceExercise, type ChoiceQuestion } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { OrnamentCard, Ornaments, SpreadAndPause } from '../ornamentFigures.tsx';

const RANGE: readonly [number, number] = [60, 83]; // C4–B5

const LABELS = {
  written: '악보 표기',
  played: '실제 연주',
  slowly: '천천히',
  atTempo: '원래 빠르기로',
  acciaccatura: '짧은 앞꾸밈음',
  appoggiatura: '긴 앞꾸밈음',
  mordent: '모르덴트',
  invertedMordent: '역모르덴트',
  turn: '턴',
  trillUpper: '위 음에서 시작',
  trillMain: '본음에서 시작',
};

const STAFF_LABELS = {
  acciaccatura: 'G, 짧은 앞꾸밈음 B가 붙은 A, 그리고 G',
  appoggiatura: 'G, 긴 앞꾸밈음 B가 붙은 A, 그리고 G',
  mordent: '미뉴에트 G장조 5마디: 모르덴트가 붙은 C, 이어서 D, C, B, A',
  invertedMordent: '역모르덴트가 붙은 C, 이어서 D, C, B, A',
  turn: '위에 턴이 붙은 D, 이어서 C와 B',
  trillUpper: '트릴이 붙은 D(끝에 C와 D), 이어서 C',
  trillMain: '트릴이 붙은 D(끝에 C와 D), 이어서 C',
};

const WHICH = '어느 꾸밈음인가요?';
const ORNAMENTS = ['모르덴트', '역모르덴트', '턴', '트릴'];
const GRACES = ['짧은 앞꾸밈음', '긴 앞꾸밈음'];

const QUESTIONS: readonly ChoiceQuestion[] = [
  {
    id: 'mordent',
    question: WHICH,
    figure: <OrnamentCard name="mordent" label="위에 꾸밈음이 붙은 음표" />,
    options: ORNAMENTS,
    answer: 0,
  },
  {
    id: 'turn',
    question: WHICH,
    figure: <OrnamentCard name="turn" label="위에 꾸밈음이 붙은 음표" />,
    options: ORNAMENTS,
    answer: 2,
  },
  {
    id: 'inverted',
    question: WHICH,
    figure: <OrnamentCard name="invertedMordent" label="위에 꾸밈음이 붙은 음표" />,
    options: ORNAMENTS,
    answer: 1,
  },
  {
    id: 'trill',
    question: WHICH,
    figure: <OrnamentCard name="trillUpper" label="위에 꾸밈음이 붙은 음표" />,
    options: ORNAMENTS,
    answer: 3,
  },
  {
    id: 'acciaccatura',
    question: '어느 앞꾸밈음인가요?',
    figure: <OrnamentCard name="acciaccatura" label="본음 앞의 작은 음표" />,
    options: GRACES,
    answer: 0,
  },
  {
    id: 'appoggiatura',
    question: '이것은 어느 것인가요?',
    figure: <OrnamentCard name="appoggiatura" label="본음 앞의 작은 음표" />,
    options: GRACES,
    answer: 1,
  },
  {
    id: 'mordent-notes',
    question: 'G장조에서 이 모르덴트는 어떤 음들을 치나요?',
    figure: <OrnamentCard name="mordent" label="위에 모르덴트가 붙은 C" />,
    options: ['C B C', 'C D C', 'D C B C'],
    answer: 0,
  },
  {
    id: 'baroque-trill',
    question: '바흐 음악에서 트릴은 어느 음에서 시작하나요?',
    figure: null,
    options: ['바로 위 음에서', '적힌 본음에서', '바로 아래 음에서'],
    answer: 0,
  },
  {
    id: 'fermata',
    question: '마지막 음 위의 이 기호는 무슨 뜻인가요?',
    figure: <OrnamentCard name="fermata" label="세 음표 중 마지막 음 위에 페르마타가 있음" />,
    options: ['적힌 것보다 충분히 길게 늘이기', '짧게 끊어 치기', '트릴로 치기'],
    answer: 0,
  },
  {
    id: 'arpeggio',
    question: '화음 앞의 세로 물결선은 무슨 뜻인가요?',
    figure: <OrnamentCard name="arpeggio" label="두 화음 중 첫 화음 앞에 세로 물결선이 있음" />,
    options: ['아래에서 위로 빠르게 펼쳐 치기', '더 세게 치기', '맨 위 음을 트릴하기'],
    answer: 0,
  },
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        바흐와 모차르트 시대의 음악은 음표에 장식을 더해요. 본음 앞에 작게 적은 음표와, 빠른 음
        묶음을 대신 나타내는 기호들이 바로 <strong>꾸밈음</strong>이에요. 하나하나가 일종의
        약기호이므로, 이 레슨에서는 각 기호 아래에 실제로 치는 음들을 풀어 적고 천천히와 원래 빠르기
        두 가지로 들려줘요.
      </p>

      <Section id="grace-notes" title="앞꾸밈음">
        <p>
          <strong>앞꾸밈음</strong>은 본음 앞에 작게 인쇄된 음표예요. 마디의 박자에는 따로 세지 않고
          옆 음에서 시간을 빌려 쳐요.
        </p>
        <ul>
          <li>
            기둥에 빗금이 그어진 것은 <strong>짧은 앞꾸밈음</strong>(아차카투라, “눌러 찌그러뜨린
            음”)이에요. 박 바로 앞에서 최대한 재빠르게 쳐서 본음이 제 박에 나오는 것처럼 들리게
            해요.
          </li>
          <li>
            빗금이 없는 것은 <strong>긴 앞꾸밈음</strong>(아포자투라, “기대는 음”)이에요. 박 머리에
            들어가 본음 길이의 대개 절반을 차지하고, 본음은 늦게, 조금 더 부드럽게 이어져요.
          </li>
        </ul>
        <Plate caption="각 앞꾸밈음의 악보 표기와 아래의 실제 연주예요. 천천히 들은 뒤 원래 빠르기로 비교해 보세요. 짧은 앞꾸밈음은 스치듯 지나가고, 긴 앞꾸밈음은 A의 절반을 차지해요.">
          <Ornaments
            names={['acciaccatura', 'appoggiatura']}
            labels={LABELS}
            staffLabels={STAFF_LABELS}
          />
        </Plate>
      </Section>

      <Section id="mordents" title="모르덴트와 역모르덴트">
        <p>
          <strong>모르덴트</strong>는 박 머리에서 바로 옆 음을 재빠르게 찍고 돌아오는 꾸밈음이에요.
          “본음–옆 음–본음”을 치고 남은 길이를 유지해요. 물결표 가운데 짧은 세로선이 그어진 기호는
          아래 음으로 가고, 세로선이 없는 기호는 위 음으로 가며 <strong>역모르덴트</strong>라고
          불러요.
        </p>
        <p>
          이름은 책마다 헷갈리게 쓰이기도 해요. 어떤 책은 아래·위 모르덴트라 하고, 독일어에서는 두
          번째를 프랄트릴러(Pralltriller)라 부르며, 반대로 쓰는 전통도 있어요. 이름보다
          기호(세로선이 있는지)를 보고 판단하세요. 옆 음은 기호 옆에 작은 임시표가 없는 한 그 조의
          음계상 바로 옆 음이에요.
        </p>
        <Plate caption="기본 곡의 「미뉴에트 G장조」 5마디예요. C에 모르덴트가 붙어 C–B–C로 쳐요. 역모르덴트를 고르면 C–D–C를 들을 수 있어요.">
          <Ornaments
            names={['mordent', 'invertedMordent']}
            labels={LABELS}
            staffLabels={STAFF_LABELS}
          />
        </Plate>
        <Aside title="기본 곡에서 만나기">
          <p>
            「미뉴에트 G장조」에는 3마디와 5마디의 C(그리고 되돌아올 때)에 모르덴트, 끝부분의 B에
            역모르덴트, 8마디 끝 A 앞에 작은 앞꾸밈음이 나와요. 짝을 이루는 「미뉴에트 G단조」에도
            두 가지 모르덴트가 모두 들어 있어요.
          </p>
        </Aside>
      </Section>

      <Section id="turn" title="턴">
        <p>
          옆으로 누운 S자 모양의 <strong>턴</strong>은 본음 주위를 한 바퀴 감아 돌아요. “위
          음–본음–아래 음–본음” 순서예요. 음표 바로 위에 있으면 박 머리에서 바로 시작하고, 두 음표
          사이에 적혀 있으면 첫 음을 끌다가 끝자락에서 턴을 쳐 다음 음으로 자연스럽게 넘겨요.
        </p>
        <Plate caption="D 위의 턴: E–D–C–D로 돈 뒤 C로 이어져요.">
          <Ornaments names={['turn']} labels={LABELS} staffLabels={STAFF_LABELS} />
        </Plate>
      </Section>

      <Section id="trill" title="트릴">
        <p>
          음표 위의 <strong>tr</strong>(뒤에 물결선이 이어지기도 해요)은 <strong>트릴</strong>
          이에요. 음표 길이 동안 본음과 바로 위 음을 빠르고 고르게 번갈아 쳐요.
        </p>
        <p>
          어느 음에서 시작할지는 시대에 따라 달라요. 바흐나 헨델 같은 바로크 음악에서는 박 머리에서
          위 음으로 시작하고, 19세기 이후 음악에서는 보통 적힌 본음에서 시작해요. 끝에 작은 음표 두
          개가 붙어 있으면 아래 음과 본음으로 마무리하며 다음 음으로 이어 줘요.
        </p>
        <Plate caption="같은 트릴을 두 가지로 들어 보세요. 바흐처럼 위 음에서 시작하는 방식과, 후대처럼 본음에서 시작하는 방식이에요. 둘 다 끝맺음 음을 거쳐 C로 가요. 처음에는 한 박에 네 음씩 천천히 쳐 보세요.">
          <Ornaments
            names={['trillUpper', 'trillMain']}
            labels={LABELS}
            staffLabels={STAFF_LABELS}
          />
        </Plate>
        <Aside title="빠르기보다 고름">
          <p>
            빠르지만 들쭉날쭉한 트릴보다, 느리더라도 고른 트릴이 훨씬 듣기 좋아요. 처음에는 음
            개수를 세며 치고, 고름이 유지되는 만큼만 속도를 올리세요.
          </p>
        </Aside>
      </Section>

      <Section id="spread-and-pause" title="펼친 화음과 페르마타">
        <p>
          화음 앞의 세로 물결선은 <strong>아르페지오(펼친 화음)</strong>예요. 아래 음부터 위 음까지
          차례로 재빠르게 훑어 올리며 각 건반을 누르고 있어 맨 위 음이 마지막에 울리게 해요. 음표나
          쉼표 위의 눈 모양 기호는 <strong>페르마타(늘임표)</strong>로, 적힌 길이보다 충분히(대개 두
          배쯤, 자연스럽게 느껴질 만큼) 늘였다가 다음으로 진행해요.
        </p>
        <Plate caption="기호가 있을 때와 없을 때를 들어 보세요. 아래에서 펼쳐 친 화음과 동시에 친 화음, 페르마타로 늘인 끝음과 원래 길이예요.">
          <SpreadAndPause
            labels={{
              arpeggio: '펼친 화음',
              fermata: '페르마타',
              with: '기호 있음',
              without: '기호 없음',
            }}
            staffLabels={{
              arpeggio: '두 개의 C 장3화음, 첫 화음 앞에 세로 물결선이 있음',
              fermata: 'E, F, G와 G 위의 페르마타',
            }}
          />
        </Plate>
      </Section>

      <Section id="try-it" title="해 보기">
        <p>먼저 기호 이름을 맞힌 뒤, 풀어 적은 두 꾸밈음을 천천히 고르게 쳐 보세요.</p>
        <Plate>
          <ChoiceQuiz prompt="꾸밈음 문제예요." questions={QUESTIONS} />
        </Plate>
        <Plate>
          <SequenceExercise
            range={RANGE}
            keys={[72, 71, 72, 74, 72, 71, 69]}
            prompt="미뉴에트의 모르덴트를 풀어 치기: C B C, 이어서 D C B A."
          />
        </Plate>
        <Plate>
          <SequenceExercise
            range={RANGE}
            keys={[76, 74, 72, 74, 72, 71]}
            prompt="D 위의 턴을 풀어 치기: E D C D, 이어서 C와 B."
            onComplete={complete}
          />
        </Plate>
        <p>
          곡 페이지에서는 미뉴에트의 모든 꾸밈음을 악보에 그대로 그리고 각 꾸밈음의 본음을 기다려
          줘요. 꾸밈음의 나머지 음과 앞꾸밈음은 정답도 오답도 아니므로 넣어서 칠 수도, 빼고 칠 수도
          있어요. 연주가 끝나면 표현 패널의 꾸밈음 탭에서 어떤 꾸밈음을 쳤고 일부만 쳤거나
          건너뛰었는지 알려 줘요.
        </p>
      </Section>
    </>
  );
}
