import { Link } from 'wouter';
import { ChoiceQuiz, type ChoiceQuestion } from '../exercises.tsx';
import {
  Accents,
  Articulation,
  Balance,
  CrescendoExercise,
  DynamicLevels,
  Hairpins,
  MarkCard,
  VelocityMeter,
} from '../expressionFigures.tsx';
import { Aside, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';

const TOUCHES = {
  legato: {
    name: '레가토',
    text: '다음 건반이 내려가는 순간 앞 건반에서 손을 떼어요. 첫 이음줄 끝에서 살짝 숨을 쉬어요.',
  },
  nonLegato: { name: '논 레가토', text: '음 길이의 대부분을 유지하되 서로 살짝 떨어져요.' },
  staccato: { name: '스타카토', text: '짧게: 음 길이의 절반 이하만 누르고 나머지는 비워 둬요.' },
  tenuto: { name: '테누토', text: '음 길이 전체를 약간의 무게를 실어 끝까지 유지해요.' },
};

const QUESTIONS: readonly ChoiceQuestion[] = [
  {
    id: 'mp-mf',
    question: '어느 쪽이 더 센가요?',
    figure: null,
    options: ['mp', 'mf'],
    answer: 1,
  },
  {
    id: 'p-pp',
    question: '가장 여린 것은 어느 것인가요?',
    figure: null,
    options: ['p', 'pp', 'mp'],
    answer: 1,
  },
  {
    id: 'staccato',
    question: '이 음표 위의 점은 어떻게 치라는 뜻인가요?',
    figure: <MarkCard mark="staccato" label="위에 점이 찍힌 음표" />,
    options: ['짧고 끊어서 치기', '조금 더 길게 끌기', '더 세게 치기'],
    answer: 0,
  },
  {
    id: 'dim',
    question: '음표 아래의 이 기호는 무슨 뜻인가요?',
    figure: <MarkCard hairpin="dim" label="닫히는 쐐기 기호 위의 네 음표" />,
    options: ['점점 세게', '점점 여리게', '첫 음만 세게'],
    answer: 1,
  },
  {
    id: 'accent',
    question: '한 음표 위의 이 표시는 무슨 뜻인가요?',
    figure: <MarkCard mark="accent" label="위에 악센트가 붙은 음표" />,
    options: ['이 음을 주변 음보다 세게 치기', '점점 여리게 치기', '음 길이 전체를 끝까지 누르기'],
    answer: 0,
  },
  {
    id: 'tenuto',
    question: '이 음표 위의 짧은 가로선은 무슨 뜻인가요?',
    figure: <MarkCard mark="tenuto" label="위에 짧은 가로선이 있는 음표" />,
    options: ['음 길이 전체를 충분히 유지하기', '짧게 끊어 치기', '여리게 치기'],
    answer: 0,
  },
  {
    id: 'relative',
    question: 'f는 얼마나 센 소리인가요?',
    figure: null,
    options: ['언제나 정확히 같은 음량', '이 곡과 이 피아노에서 센 소리'],
    answer: 1,
  },
  {
    id: 'balance',
    question: '오른손에 선율, 왼손에 화음이 있을 때 어느 쪽이 더 잘 들려야 할까요?',
    figure: null,
    options: ['선율', '화음', '둘 다 똑같이'],
    answer: 0,
  },
  {
    id: 'slur-end',
    question: '이음줄이 끝나는 자리에서는 어떻게 하나요?',
    figure: null,
    options: [
      '손을 살짝 들어 악구가 숨을 쉬게 해요',
      '마지막 음을 더 길게 끌어요',
      '마지막 음을 더 세게 쳐요',
    ],
    answer: 0,
  },
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        똑같은 음표라도 세게 치거나 여리게 칠 수 있고, 매끄럽게 이어 치거나 또렷하게 끊어 칠 수도
        있어요. 악보는 두 가지를 모두 기호로 적으며, 단순히 음표를 누르는 것과 “음악을 연주하는
        것”의 차이는 대부분 여기서 비롯돼요. 이 레슨에서는 기호를 읽고 소리로 들어 보며, MIDI
        키보드가 있다면 내가 어떻게 치고 있는지도 확인할 수 있어요.
      </p>

      <Section id="loud-and-soft" title="셈여림">
        <p>
          음악에서 소리의 크기를 나타내는 말은 이탈리아어에서 왔어요. <strong>피아노(piano)</strong>
          는 여리게, <strong>포르테(forte)</strong>는 세게라는 뜻이에요. 피아노의 원래 이름인
          “피아노포르테” 자체가 여리게도 세게도 칠 수 있는 악기라는 뜻이에요. 악보에는 첫 글자를
          굵은 기울임체로 오선 아래에 적어요.
        </p>
        <ul>
          <li>
            <strong>pp</strong>(피아니시모): 매우 여리게
          </li>
          <li>
            <strong>p</strong>(피아노): 여리게
          </li>
          <li>
            <strong>mp</strong>(메조 피아노): 조금 여리게
          </li>
          <li>
            <strong>mf</strong>(메조 포르테): 조금 세게
          </li>
          <li>
            <strong>f</strong>(포르테): 세게
          </li>
          <li>
            <strong>ff</strong>(포르티시모): 매우 세게
          </li>
        </ul>
        <p>
          한 번 적힌 기호는 다음 기호가 나올 때까지 계속 적용돼요. 셈여림은 절대적인 수치가 아니라
          상대적이에요. 자장가의 f는 행진곡의 f보다 부드럽고, 피아노와 공간에 따라서도 달라져요.
          중요한 것은 단계 사이의 분명한 차이예요.
        </p>
        <Plate caption="기호를 고르고 듣기를 눌러 보세요. 같은 악구가 여리게 또는 세게 울려요. 두 번째 버튼은 첫 마디를 pp부터 ff까지 여섯 단계로 차례로 들려줘요.">
          <DynamicLevels
            staffLabel="높은음자리표의 환희의 송가 첫머리와 셈여림 기호"
            labels={{
              all: 'pp에서 ff까지',
              levels: {
                pp: { name: '피아니시모', meaning: '매우 여리게' },
                p: { name: '피아노', meaning: '여리게' },
                mp: { name: '메조 피아노', meaning: '조금 여리게' },
                mf: { name: '메조 포르테', meaning: '조금 세게' },
                f: { name: '포르테', meaning: '세게' },
                ff: { name: '포르티시모', meaning: '매우 세게' },
              },
            }}
          />
        </Plate>
        <p>
          피아노에서 음량은 건반이 내려가는 속도로 결정돼요. 더 빠르게 누를수록 해머가 현을 더 세게
          쳐요(<Link href="/learn/inside">피아노 안은 어떻게 생겼을까</Link>에서 이유를 볼 수
          있어요). MIDI 키보드는 이 속도를 1부터 127까지의 숫자,{' '}
          <strong>벨로시티(터치 세기)</strong>로 보내요.
        </p>
        <Plate caption="부드럽게도 치고 힘 있게도 치며 몇 음을 눌러 보세요. 막대 하나가 건반을 친 세기예요.">
          <VelocityMeter label="방금 친 음" />
        </Plate>
        <Aside title="여리게 치기가 더 어려워요">
          <p>
            여리고 고르게 치는 것이 세게 치는 것보다 훨씬 어려워요. 손끝을 건반에 대고 천천히,
            하지만 바닥까지 끝까지 눌러 보세요.
          </p>
        </Aside>
      </Section>

      <Section id="louder-and-softer" title="점점 세게, 점점 여리게">
        <p>
          <strong>크레셴도</strong>(<em>cresc.</em>)는 점점 세게, <strong>디미누엔도</strong>(
          <em>dim.</em>) 또는 <strong>데크레셴도</strong>(<em>decresc.</em>)는 점점 여리게라는
          뜻이에요. 글자 뒤에 점선이 이어져 변화가 끝나는 자리를 알려 줘요. 같은 지시를 길고 좁은{' '}
          <strong>쐐기 기호</strong>로 그리는 경우도 많아요. 벌어지면 점점 세게, 오므라들면 점점
          여리게예요.
        </p>
        <Plate caption="같은 셈여림 변화를 두 가지 표기로 보여 줘요. G까지 커졌다가 내려오며 작아지는 흐름을 들어 보세요.">
          <Hairpins
            staffLabel="G까지 올라갔다 내려오는 아홉 음과 아래의 크레셴도·디미누엔도"
            labels={{ hairpins: '쐐기 기호', words: '글자' }}
          />
        </Plate>
        <Aside title="커질 여지를 남겨 두세요">
          <p>
            크레셴도는 앞으로 커질 공간이 남도록 충분히 여리게 시작하세요. 두 음 만에 이미 세져
            버리면 끝까지 키울 힘이 남지 않아요.
          </p>
        </Aside>
      </Section>

      <Section id="accents" title="악센트">
        <p>
          음표 위나 아래의 작은 &gt; 기호는 <strong>악센트</strong>로, 그 한 음만 주변 음보다 세게
          치라는 뜻이에요. <strong>sf</strong> 또는 <strong>sfz</strong>(스포르찬도, “힘을 실어”)는
          주로 여린 대목 한가운데서 갑자기 강하게 터뜨리는 악센트예요. 그 직후에는 곧바로 원래
          셈여림으로 돌아가요.
        </p>
        <p>
          악센트와 쐐기 기호를 헷갈리지 마세요. 악센트는 작고 음표 하나에만 붙으며, 쐐기 기호는 여러
          음 아래로 길게 이어져요.
        </p>
        <Plate caption="여린 선율 속에서 악센트는 두 음을 도드라지게 하고, sf는 한 음을 갑자기 힘 있게 강조해요.">
          <Accents
            staffLabel="여리게 표시된 C 장3화음의 아홉 음에 악센트 또는 sf가 붙은 예"
            labels={{ accents: '악센트', sf: 'sf' }}
          />
        </Plate>
      </Section>

      <Section id="balance" title="화음 위로 선율 살리기">
        <p>
          양손이 함께 칠 때 두 손의 음량이 같은 경우는 드물어요. 한 성부가 선율을 노래하고 다른
          성부가 반주를 받쳐 주므로, 같은 셈여림 기호 아래에서도 선율을 반주 화음보다 조금 더 크게
          쳐야 해요. 이를 <strong>성부 균형</strong>이라고 해요. 대개 오른손 맨 위 음이 선율이고,
          왼손은 더 여리게 쳐요.
        </p>
        <Plate caption="화음 위에 얹힌 환희의 송가를 세 가지 균형으로 들어 보세요. 첫 번째만 의도대로 들려요. 선율이 또렷하고 화음이 아래에서 받쳐 줘요.">
          <Balance
            staffLabel="큰보표의 환희의 송가: 높은음자리표의 선율과 낮은음자리표의 화음"
            labels={{ balanced: '선율이 위로', even: '같은 크기', under: '화음이 위로' }}
            readouts={{
              balanced: '선율이 화음보다 크게 울려 또렷하게 노래해요.',
              even: '모든 음이 같은 크기라 선율이 화음 속에 묻혀 버려요.',
              under: '화음이 선율보다 커서 선율을 따라가기 어려워요.',
            }}
          />
        </Plate>
        <Aside title="한 손씩 따로">
          <p>
            먼저 선율만 쳐 보세요. 다음에는 화음만 절반 음량으로 쳐 보세요. 그 차이를 유지한 채
            양손을 합쳐 보세요.
          </p>
        </Aside>
      </Section>

      <Section id="legato" title="이어 치기: 레가토">
        <p>
          <strong>레가토</strong>(이탈리아어로 “묶인”)는 음과 음 사이에 공백 없이 매끄럽게 이어 치는
          주법이에요. 피아노에서는 손가락이 이 일을 해요. 걸을 때 한 발이 땅에 닿으면서 다른 발이
          떨어지듯, 다음 건반이 내려가는 순간 앞 건반에서 손을 떼어요.
        </p>
        <p>
          서로 다른 높이의 음을 호선으로 묶은 <strong>이음줄</strong>은 그 음들을 레가토로 치라는
          표시이자, 낱말이 모여 문장을 이루듯 악구를 묶어 주는 표시예요. 이음줄 끝에서는 손을 살짝
          들어 마지막 음을 아주 조금 짧게 마무리하고, 다음 악구 전에 숨을 쉬어요.
        </p>
        <p>
          이음줄도 다른 기호도 없는 음은 음 길이의 대부분을 유지해요. 얼마나 바짝 이을지는 음악에
          따라 달라요. 바흐에서는 서로 살짝 떨어지는 <strong>논 레가토</strong>가 많고, 후대
          음악에서는 거의 이어지는 편이에요.
        </p>
        <Plate caption="두 가지를 모두 듣고 내 키보드로 아홉 음을 쳐 보세요. 아래 막대는 건반을 누른 길이이고, 초록 점은 이어짐, 빨강은 끊김, 황박색은 겹침을 밀리초로 보여 줘요.">
          <Articulation
            touches={['legato', 'nonLegato']}
            labels={TOUCHES}
            staffLabel="C에서 G까지 올라갔다 내려오는 아홉 음, 이음줄 둘이 있거나 없음"
          />
        </Plate>
        <Aside title="페달은 떼고">
          <p>
            댐퍼 페달을 밟으면 손가락이 어떻게 움직이든 소리가 이어져요. 페달 없이 연습해야
            손가락만으로 음을 잇는 힘이 생겨요.
          </p>
        </Aside>
      </Section>

      <Section id="staccato" title="끊어 치기: 스타카토와 테누토">
        <p>
          음표 위나 아래의 점은 <strong>스타카토</strong>(“떼어서”)예요. 원래 길이의 절반 이하로
          짧게 치고 건반이 가볍게 올라오게 둬요. 남은 시간은 침묵이지만 쉼표가 추가되는 것은
          아니므로 다음 음은 제 박자에 나와요.
        </p>
        <p>
          짧은 가로선은 <strong>테누토</strong>(“유지하여”)예요. 음 길이 전체를, 때로는 약간의
          무게를 실어 충분히 울려 줘요. 스타카토의 반대예요.
        </p>
        <Plate caption="스타카토는 막대 사이에 넓은 빈틈이 생기고, 테누토는 거의 없어요. 둘 다 직접 쳐 보며 비교해 보세요.">
          <Articulation
            touches={['staccato', 'tenuto']}
            labels={TOUCHES}
            staffLabel="C에서 G까지 올라갔다 내려오는 아홉 음에 점 또는 가로선이 붙은 예"
          />
        </Plate>
        <Aside title="잡아채지 말고 가볍게 튕기기">
          <p>
            스타카토는 손목이나 손끝이 가볍고 재빠르게 튀어 오르듯 치되, 손은 건반 가까이에 두세요.
            멀리 들어 올릴 필요가 없어요.
          </p>
        </Aside>
      </Section>

      <Section id="crescendo" title="해 보기: 크레셴도">
        <p>
          아무 건반이나 다섯 음을 앞 음보다 조금씩 더 세게 쳐 보세요. 터치 감도가 있는 MIDI 키보드가
          필요해요. 매 음이 앞 음보다 점점 세지거나, 마지막 음이 첫 음보다 뚜렷하게 가장 세면
          통과예요.
        </p>
        <Plate>
          <CrescendoExercise
            prompt="앞 음보다 조금씩 세게 다섯 음을 쳐 보세요."
            skipTo="test-yourself"
            needsTouch="이 연습에는 터치 감도가 있는 MIDI 키보드가 필요해요. 컴퓨터 키보드, 클릭, 탭은 항상 같은 음량으로 울려요. 이 단계는 건너뛰고 아래 문제로 레슨을 마치세요."
            verdicts={{
              rising: '훌륭한 크레셴도예요. 모든 음이 앞 음보다 점점 세졌어요.',
              overall:
                '전체적으로는 커졌지만 모든 단계가 올라가지는 않았어요. 한 음씩 조금씩 더 세게 쳐 보세요.',
              even: '다섯 음이 모두 같은 크기로 나왔어요. 건반을 누르는 속도를 한 음씩 조금씩 높여 보세요.',
              not: '아직 크레셴도가 아니에요. 앞 음보다 여려진 음이 있어요. 여리게 시작해 점점 키워 보세요.',
            }}
          />
        </Plate>
      </Section>

      <Section id="test-yourself" title="스스로 확인하기">
        <Plate>
          <ChoiceQuiz prompt="기호를 읽어 보세요." questions={QUESTIONS} onComplete={complete} />
        </Plate>
        <p>
          MIDI 키보드가 있다면 스케일 페이지에서 음량의 고른 정도를 측정할 수 있고, 곡 페이지의 리듬
          모드에서는 곡의 모든 음 타이밍을 재어 줘요. 연주하며 내 소리에 귀 기울여 셈여림과 터치를
          더해 보세요.
        </p>
      </Section>
    </>
  );
}
