import { Link } from 'wouter';
import { ChoiceQuiz, type ChoiceQuestion } from '../exercises.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import { Excerpt, FormTimeline, PeriodTimeline } from '../styleFigures.tsx';
import type { FormName, Period } from '../styles.ts';

const PERIOD_NAMES: Record<Period, string> = {
  baroque: '바로크',
  classical: '고전주의',
  romantic: '낭만주의',
  modern: '인상주의 이후',
};
const COMPOSER_NAMES = {
  petzold: '페촐트',
  bach: 'J. S. 바흐',
  beethoven: '베토벤',
  burgmuller: '부르크뮐러',
  chopin: '쇼팽',
  schumann: '슈만',
  tchaikovsky: '차이콥스키',
  satie: '사티',
};

const PERIOD_OPTIONS = [
  PERIOD_NAMES.baroque,
  PERIOD_NAMES.classical,
  PERIOD_NAMES.romantic,
  PERIOD_NAMES.modern,
];

const FORM_NAMES: Record<FormName, string> = {
  period: '환희의 송가',
  binary: '미뉴에트 G장조',
  songForm: '옛 프랑스 노래',
  rondoSection: '엘리제를 위하여',
};

const FORM_OPTIONS = ['두도막 형식', '세도막 형식', '론도 형식', '주제와 변주'];

const HEARD = '들어 보세요. 어느 시대 음악처럼 들리나요?';
const QUESTIONS: readonly ChoiceQuestion[] = [
  ...(
    [
      ['bach-musette-in-d', '1', '8', 100, 0],
      ['chopin-prelude-in-c-minor', '1', '4', 42, 2],
      ['beethoven-ode-to-joy', '1', '8', 108, 1],
      ['satie-gymnopedie-1', '5', '13', 72, 3],
      ['petzold-minuet-in-g-minor', '1', '8', 120, 0],
      ['tchaikovsky-morning-prayer', '1', '8', 62, 2],
    ] as const
  ).map(([piece, from, to, bpm, answer]) => ({
    id: piece,
    question: HEARD,
    figure: <Excerpt key={piece} piece={piece} from={from} to={to} bpm={bpm} />,
    options: PERIOD_OPTIONS,
    answer,
  })),
  {
    id: 'ternary',
    question: '선율, 대조되는 중간 부분, 그리고 처음 선율이 다시 돌아오는 형식은 무엇인가요?',
    figure: null,
    options: FORM_OPTIONS,
    answer: 1,
  },
  {
    id: 'binary',
    question:
      '두 부분으로 나뉘어 각각 반복하고, 둘째 부분은 다른 조에서 시작해 원래 조로 돌아오는 형식은?',
    figure: null,
    options: FORM_OPTIONS,
    answer: 0,
  },
  {
    id: 'rondo',
    question: 'A B A C A: 새로운 부분들 사이로 첫 선율이 거듭 돌아오는 형식은?',
    figure: null,
    options: FORM_OPTIONS,
    answer: 2,
  },
  {
    id: 'variations',
    question: '한 선율이 매번 다르게 바뀌며 여러 차례 반복되는 형식은?',
    figure: null,
    options: FORM_OPTIONS,
    answer: 3,
  },
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        바흐 동시대의 미뉴에트와 쇼팽의 전주곡은 백 년 간격으로, 서로 다른 악기를 위해 쓰였으며
        요구하는 연주법도 달라요. 곡이 언제 쓰였는지 알면 어떻게 쳐야 할지 많은 힌트를 얻고, 어떻게
        짜여 있는지 알면 익히기와 암보가 훨씬 쉬워져요. 이 레슨에서는 기본 곡의 작품들을 예로
        살펴볼게요.
      </p>

      <Section id="periods" title="시대 구분">
        <p>
          음악사는 보통 시대별로 나누어 설명하며, 각 시대마다 고유한 소리가 있어요. 연대는 대략적인
          기준으로, 양식은 천천히 변했고 모든 작곡가가 한날한시에 바뀐 것은 아니에요. 피아노
          학습자가 가장 먼저 만나는 것은 다음 네 시대예요.
        </p>
        <Plate
          wide
          caption="시대 구분과 기본 곡 작곡가들의 생몰 연도예요. 시대를 고르면 해당 시대 작곡가들이 강조돼요."
        >
          <PeriodTimeline
            labels={PERIOD_NAMES}
            composers={COMPOSER_NAMES}
            label="1600년부터 1950년까지의 음악 시대"
          />
        </Plate>
      </Section>

      <Section id="baroque" title="바로크 (약 1600–1750년)">
        <p>
          바흐와 헨델의 음악으로, 피아노보다는 하프시코드와 클라비코드를 위해 쓰인 곡이 많아요.
          짜임새는 종종 <strong>대위법</strong>이에요. 반주 위의 한 선율이 아니라 둘 이상의 선율이
          각자 노래하며 동시에 흘러가요. 「미뉴에트 G장조」에서도 왼손은 단순한 반주가 아니라
          자기만의 선율을 가져요. 하프시코드는 점점 세지거나 여려질 수 없어서 한 악구는 여리게, 다음
          악구는 세게 계단처럼 바꾸는 <strong>계단식 셈여림</strong>을 써요.
        </p>
        <ul>
          <li>고른 터치와 흔들림 없는 빠르기로 각 선율을 또렷하게.</li>
          <li>빠른 음들은 살짝 떨어뜨리고(논 레가토), 이음줄로 묶인 두 음은 이어서.</li>
          <li>페달은 거의 쓰지 않고 손가락으로 레가토를 만들어요.</li>
          <li>꾸밈음은 박 머리에서, 트릴은 위 음에서 시작해요.</li>
          <li>셈여림은 악구 단위로 블록처럼 대비시켜요.</li>
        </ul>
        <Plate caption="「미뉴에트 G장조」 첫 여덟 마디: 두 성부가 각자 독립적으로 움직여요.">
          <Excerpt
            piece="petzold-minuet-in-g"
            from="1"
            to="8"
            bpm={120}
            source="페촐트, 미뉴에트 G장조, 1–8마디"
          />
        </Plate>
        <p>
          기본 곡에서: 바흐의 「전주곡 C장조」와 「뮈제트 D장조」, 페촐트의 「미뉴에트 G장조」와
          「미뉴에트 G단조」.
        </p>
      </Section>

      <Section id="classical" title="고전주의 (약 1750–1820년)">
        <p>
          하이든, 모차르트, 젊은 베토벤의 음악이에요. 피아노가 하프시코드를 대신하면서 터치로
          셈여림과 그 사이의 모든 뉘앙스를 표현할 수 있게 되었어요. 음악은 또렷하고 균형 잡힌 악구의
          선율과 반주로 이루어지며, 질문과 대답처럼 짝을 이루는 경우가 많아요. 대표적인 반주 형태가
          화음을 “낮음–높음–중간–높음”(C–G–E–G)으로 펼치는 <strong>알베르티 베이스</strong>예요.
        </p>
        <ul>
          <li>선율을 위에 세우고, 반주는 가볍고 고르게 받쳐 줘요.</li>
          <li>악구 모양을 분명히 만들고 끝마다 가볍게 숨을 쉬어요.</li>
          <li>이음줄과 스타카토 등 아티큘레이션을 악보대로 산뜻하게.</li>
          <li>페달은 아껴서, 잇거나 색깔을 더할 때만 쓰고 흐려지지 않게.</li>
        </ul>
        <Plate caption="「엘리제를 위하여」 첫머리: 왼손 펼친 화음 위의 선율이 균형 잡힌 두 악구를 이뤄요.">
          <Excerpt
            piece="beethoven-fur-elise"
            from="0"
            to="8"
            bpm={66}
            source="베토벤, 엘리제를 위하여, 1–8마디"
          />
        </Plate>
        <p>
          기본 곡에서: 베토벤의 「엘리제를 위하여」와 「환희의 송가」. 베토벤이 1824년 말년에 교향곡
          9번을 위해 쓴 「환희의 송가」는 이미 다음 시대로 발을 내딛고 있었어요.
        </p>
      </Section>

      <Section id="romantic" title="낭만주의 (약 1820–1900년)">
        <p>
          슈베르트, 슈만, 쇼팽, 리스트, 브람스, 차이콥스키의 음악으로, 더 크고 풍성한 피아노를 위해
          쓰였어요. 감정이 중심이 되어 <strong>노래하는 선율</strong>, 다채롭고 뜻밖의 화성,
          속삭임부터 전력을 다한 울림까지 넓은 대비가 나타나요. 분위기나 장면을 제목으로 붙인 짧은
          곡도 많아요.
        </p>
        <ul>
          <li>성악가가 노래하듯 선율을 풍성하게 살려요.</li>
          <li>
            <strong>루바토</strong>(“빼앗긴 시간”): 악구 정점에서 빠르기를 살짝 늦추었다가 뒤에서
            되찾아요. 왼손은 오른손보다 더 일정하게 맥박을 지켜요.
          </li>
          <li>댐퍼 페달을 거의 내내 쓰며 화성이 바뀔 때마다 바꿔 줘요.</li>
          <li>pp에서 ff까지의 넓은 셈여림과 긴 크레셴도를 살려요.</li>
        </ul>
        <Plate caption="차이콥스키 「옛 프랑스 노래」 첫머리: 지속되는 G 위에서 애잔한 선율이 흘러요.">
          <Excerpt
            piece="tchaikovsky-old-french-song"
            from="0"
            to="8"
            bpm={70}
            source="차이콥스키, 옛 프랑스 노래, 1–8마디"
          />
        </Plate>
        <p>
          기본 곡에서: 슈만의 「병사의 행진」, 부르크뮐러의 「아라베스크」와 「순수 (La Candeur)」,
          차이콥스키의 「옛 프랑스 노래」와 「아침 기도」, 쇼팽의 「전주곡 C단조」.
        </p>
      </Section>

      <Section id="impressionism" title="인상주의 이후 (약 1890년부터)">
        <p>
          드뷔시, 라벨, 사티의 음악이에요. 같은 시대 화가들처럼 분위기와 빛깔을 그려 내요. 화음은
          어디론가 해결되기 위해서가 아니라 그 자체의 울림 때문에 선택돼요. 「짐노페디 제1번」은 G와
          D 두 장7화음 사이를 잔잔히 흔들릴 뿐 해결을 서두르지 않아요. 사티가 드뷔시의 대표 피아노
          작품보다 몇 년 앞선 1888년에 썼고, 훗날 드뷔시가 직접 관현악으로 편곡했어요.
        </p>
        <ul>
          <li>부드럽고 고르게, 서두르지 않고. 빠르기보다 소리의 결이 중요해요.</li>
          <li>페달을 색채로 써서 화음을 안개처럼 어우르되 조심스럽게 바꿔 줘요.</li>
          <li>고요한 셈여림 속에서 화음의 모든 음이 동시에 고르게 울리도록 무게를 맞춰요.</li>
        </ul>
        <Plate caption="「짐노페디 제1번」 첫 13마디: 흔들리는 화음에 이어 선율이 나타나요.">
          <Excerpt
            piece="satie-gymnopedie-1"
            from="1"
            to="13"
            bpm={72}
            source="사티, 짐노페디 제1번, 1–13마디"
          />
        </Plate>
      </Section>

      <Section id="phrases" title="악구와 악절">
        <p>
          음악은 문장 같은 <strong>악구</strong>(보통 네 마디)로 이루어져요. 질문과 대답처럼 짝을
          이루는 두 악구가 모여 하나의 <strong>악절(피리어드)</strong>을 만들어요. 질문 악구는 대개
          V(반종지)에서 열린 채 끝나고, 대답 악구는 같은 시작으로 출발해 으뜸화음 I에서 마무리돼요.
        </p>
        <p>
          악구를 파악하면 연주와 연습이 훨씬 수월해져요. 악구마다 모양을 만들고, 악구 사이에서 숨을
          쉬며, 악구 단위로 익히세요. 이야기가 문장으로 짜이듯 아래 형식들은 악구로 짜여요.
        </p>
      </Section>

      <Section id="forms" title="형식">
        <p>
          곡의 <strong>형식</strong>은 단락들이 어떤 순서로 이어지는지, 무엇이 되돌아오고 무엇이
          새로 나오는지를 보여 줘요. 단락은 알파벳으로 적는데, 첫 단락이 A, 다음 새 단락이 B, A를
          조금 바꾼 것이 A′예요. 가장 자주 만나는 형식은 다음 네 가지예요.
        </p>
        <ul>
          <li>
            <strong>두도막 형식</strong>(A B, 보통 앞뒤 각 부분을 반복): 앞부분은 원래 조를
            벗어나거나 멈추고, 뒷부분은 더 멀리 갔다가 원래 조로 돌아와요. 바로크 춤곡 대부분이
            두도막 형식이고 두 미뉴에트도 그래요(「미뉴에트 G단조」의 앞부분은 B♭장조로 끝나요).
          </li>
          <li>
            <strong>세도막 형식</strong>(A B A): 주제, 대조되는 중간 부분, 그리고 주제의 재현이에요.
            차이콥스키의 「옛 프랑스 노래」는 작은 세도막 형식(a a b a)이고, 「뮈제트 D장조」도
            관례대로 끝에 앞부분을 다시 치면 세도막 형식이 돼요.
          </li>
          <li>
            <strong>론도 형식</strong>(A B A C A): 새로운 에피소드들 사이로 주제가 거듭 돌아와요.
            「엘리제를 위하여」가 대표적이며, 유명한 주제가 대조되는 두 에피소드 사이로 돌아와요.
            기본 곡에는 그 첫 A 단락이 실려 있는데, 이 단락 자체도 작은 a b a 구조예요.
          </li>
          <li>
            <strong>주제와 변주(변주곡)</strong>: 한 주제를 들려준 뒤 리듬, 화성, 분위기를 바꾸어
            가며 여러 번 반복해요. 「환희의 송가」는 베토벤 교향곡 9번 피날레 변주곡의 주제예요.
          </li>
        </ul>
        <Plate
          wide
          caption="기본 곡 네 작품을 도돌이표까지 포함한 실제 연주 순서대로 펼쳐 놓았어요(길이는 마디 수에 비례). 곡을 고르고 단락을 눌러 들어 보세요."
        >
          <FormTimeline
            forms={['period', 'binary', 'songForm', 'rondoSection']}
            labels={FORM_NAMES}
            readouts={{
              period:
                '악절과 그 확장: 첫 악구가 D로 묻고 둘째 악구가 C로 답해요. 이어서 새 악구, 그리고 다시 대답으로 마무리돼요.',
              binary:
                '두도막 형식: 16마디씩 두 부분을 각각 반복해요. 둘째 부분은 D장조로 갔다가 원래 조로 돌아와요.',
              songForm: '세도막 형식(a a b a): 주제를 두 번, 새로운 중간 부분, 그리고 다시 주제.',
              rondoSection: '론도의 A 단락: 주제, 짧은 중간 부분, 다시 주제로 앞뒤 모두 반복해요.',
            }}
          />
        </Plate>
        <p>
          어떤 제목은 구조보다 용도를 말해 줘요. <strong>전주곡(프렐류드)</strong>은 원래 다른 곡
          앞에 치는 곡이었는데, 바흐의 것은 푸가 앞에 놓이고 쇼팽의 것은 하나의 악상을 담은 독립된
          소품이에요. <strong>연습곡(에튀드)</strong>은 부르크뮐러의 고른 빠른 패시지처럼 한 가지
          기교를 연마하는 곡이고, <strong>성격 소품</strong>은 슈만의 「병사의 행진」처럼 제목과
          분위기를 지닌 짧은 곡이에요.
        </p>
        <Aside title="두 문장으로 보는 소나타 형식">
          <p>
            소나타와 교향곡의 많은 1악장은 두 주제(둘째 주제는 다른 조)를 제시한 뒤, 발전부에서 여러
            조를 거쳐 전개해요. 그다음 두 주제가 다시 돌아오는데, 이번에는 둘 다 원래 조로 울려요.
          </p>
        </Aside>
      </Section>

      <Section id="try-it" title="해 보기">
        <p>몇 가지 발췌를 듣고 시대를 맞힌 뒤, 형식 이름을 확인해 보세요.</p>
        <Plate>
          <ChoiceQuiz prompt="양식과 형식." questions={QUESTIONS} onComplete={complete} />
        </Plate>
        <p>
          <Link href="/pieces">곡</Link> 페이지의 모든 기본 곡에는 시대와 형식이 적혀 있어요. 연습을
          시작하기 전에 단락을 찾고 각 단락이 어디서 시작하는지 표시해 두세요.
        </p>
      </Section>
    </>
  );
}
