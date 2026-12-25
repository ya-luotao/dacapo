import {
  EnharmonicPair,
  IntervalPair,
  IntervalTable,
  type IntervalRow,
} from '../intervalFigures.tsx';
import { Plate } from '../kit.tsx';
import { StepExplorer } from '../theoryFigures.tsx';
import type { TermTexts } from './index.ts';

const ROWS: readonly IntervalRow[] = [
  { name: '단2도', short: 'm2', halfSteps: 1, upper: 'Db4' },
  { name: '장2도', short: 'M2', halfSteps: 2, upper: 'D4' },
  { name: '단3도', short: 'm3', halfSteps: 3, upper: 'Eb4' },
  { name: '장3도', short: 'M3', halfSteps: 4, upper: 'E4' },
  { name: '완전4도', short: 'P4', halfSteps: 5, upper: 'F4' },
  { name: '트라이톤', short: 'TT', halfSteps: 6, upper: 'F#4' },
  { name: '완전5도', short: 'P5', halfSteps: 7, upper: 'G4' },
  { name: '단6도', short: 'm6', halfSteps: 8, upper: 'Ab4' },
  { name: '장6도', short: 'M6', halfSteps: 9, upper: 'A4' },
  { name: '단7도', short: 'm7', halfSteps: 10, upper: 'Bb4' },
  { name: '장7도', short: 'M7', halfSteps: 11, upper: 'B4' },
  { name: '완전8도', short: 'P8', halfSteps: 12, upper: 'C5' },
];

function Pair({ low, high, readout }: { low: string; high: string; readout: string }) {
  return (
    <Plate caption="들어 보세요. 두 음이 차례대로 울린 뒤 함께 울려요. 건반 위의 숫자는 반음의 개수예요.">
      <IntervalPair low={low} high={high} readout={readout} label={`보표 위의 ${low}와 ${high}`} />
    </Plate>
  );
}

const TEXTS: TermTexts = {
  interval: () => (
    <>
      <p>
        아래 음부터 위 음까지 양끝을 모두 포함해 음이름을 세어요. C, D, E는 글자 3개이므로 C에서
        E까지는 <strong>3도</strong>예요. 오선보에서 3도는 줄에서 다음 줄로, 또는 칸에서 다음 칸으로
        올라가요.
      </p>
      <p>
        도수만으로는 건반 위의 실제 거리를 다 알 수 없어요. C–E와 C–E♭은 둘 다 3도지만, 앞은 반음
        4개, 뒤는 반음 3개예요. 도수 앞에 붙는 “장”과 “단” 같은 성질이 이 차이를 구분해 줘요.
      </p>
      <Pair low="C4" high="E4" readout="3도: 반음 4개" />
    </>
  ),

  'half-step': () => (
    <>
      <p>
        오선보에서 반음은 같은 줄이나 칸에 올림표·내림표를 붙이거나(C에서 C♯), 바로 옆 줄과 칸으로
        옮겨(E에서 F) 적어요. 반음은 대부분 검은건반과 맞닿아 있지만, 흰건반끼리 반음인 곳은 E–F와
        B–C 두 군데뿐이에요.
      </p>
      <Plate caption="아무 건반이나 치거나 클릭해 보세요. 양옆으로 반음 떨어진 건반이 표시돼요.">
        <StepExplorer />
      </Plate>
    </>
  ),

  'whole-step': () => (
    <>
      <p>
        온음은 사이에 건반을 하나 건너뛰어요. C에서 D는 C♯을, E에서 F♯은 F를 건너뛰어요. 그래서
        흰건반에서 시작해 검은건반으로 끝나는 온음도 있어요.
      </p>
      <p>장음계는 온음 사이에 반음 두 개가 끼어 있는 “온–온–반–온–온–온–반” 배열로 이루어져요.</p>
      <Pair low="C4" high="D4" readout="반음 2개" />
    </>
  ),

  enharmonic: () => (
    <>
      <p>
        검은건반은 모두 이름이 두 개예요. F와 G 사이의 건반은 F♯이라고도 하고 G♭이라고도 해요.
        흰건반 가운데에도 다른 이름이 있는 음이 있어서, E는 F♭으로, C는 B♯으로 적을 수 있어요.
      </p>
      <p>
        어느 이름으로 적을지는 조에 따라 달라져요. D장조에는 이미 G가 있으니 F♯으로 적고, D♭장조에는
        이미 F가 있으니 G♭으로 적어요.
      </p>
      <Plate caption="F♯과 G♭: 악보에서는 두 이름, 건반에서는 같은 한 자리예요.">
        <EnharmonicPair a="F#4" b="Gb4" label="높은음자리표의 F♯과 G♭" />
      </Plate>
    </>
  ),

  'interval-quality': () => (
    <>
      <p>
        2도, 3도, 6도, 7도는 기본 크기가 두 가지예요. 넓은 쪽이 <strong>장</strong>, 반음 좁은 쪽이{' '}
        <strong>단</strong>이에요. 1도, 4도, 5도, 8도는 기본 크기가 하나라서 <strong>완전</strong>
        이라고 불러요.
      </p>
      <p>
        장음정이나 완전음정을 반음 넓히면 <strong>증</strong>, 단음정이나 완전음정을 반음 좁히면{' '}
        <strong>감</strong>이 돼요. C에서 F♯은 증4도, C에서 G♭은 감5도이지만 둘 다 반음 6개예요.
      </p>
      <Plate caption="가운데 C에서 옥타브까지의 모든 음정.">
        <IntervalTable rows={ROWS} head={['음정', '반음 수', 'C에서 시작']} />
      </Plate>
    </>
  ),

  'minor-second': () => (
    <>
      <p>
        두 음을 동시에 누르면 날카롭게 부딪혀 가장 강한 안어울림 소리가 나요. 차례로 이어 치면
        선율이 움직일 수 있는 가장 작은 걸음이 되는데, 이끈음 B가 으뜸음 C로 올라가는 움직임이
        대표적이에요. 자리바꿈하면 장7도가 돼요.
      </p>
      <Pair low="E4" high="F4" readout="반음 1개" />
    </>
  ),

  'major-second': () => (
    <>
      <p>
        음계에서 이웃한 두 음은 대부분 장2도예요. 오선보에서는 줄에서 바로 옆 칸으로, 또는 칸에서
        바로 옆 줄로 움직이며 건반 위에서는 반음 2개 떨어져 있어요. 자리바꿈하면 단7도가 돼요.
      </p>
      <Pair low="C4" high="D4" readout="반음 2개" />
    </>
  ),

  'minor-third': () => (
    <>
      <p>
        반음 3개, 음이름 3개 간격이에요(A–C, E–G, D–F). 단3화음의 맨 아래가 바로 단3도이고, 단조
        특유의 어두운 빛깔이 주로 여기서 나와요. 자리바꿈하면 장6도가 돼요.
      </p>
      <Pair low="A4" high="C5" readout="반음 3개" />
    </>
  ),

  'major-third': () => (
    <>
      <p>
        장3화음의 아래쪽을 이루는 음정이에요. C장조에서는 C–E, G장조에서는 G–B예요. 이 위에 단3도를
        쌓으면 장3화음이 완성돼요. 자리바꿈하면 단6도가 돼요.
      </p>
      <Pair low="C4" high="E4" readout="반음 4개" />
    </>
  ),

  'perfect-fourth': () => (
    <>
      <p>
        음이름 4개 간격이에요(C–F, G–C, D–G). 탁 트였지만 아직 끝맺지 않은 듯한 울림이 있어요.
        딸림음에서 으뜸음으로 올라가는 「어메이징 그레이스」의 D–G처럼 많은 노래가 이 음정으로
        시작해요. 자리바꿈하면 완전5도가 돼요.
      </p>
      <Pair low="D4" high="G4" readout="반음 5개" />
    </>
  ),

  tritone: () => (
    <>
      <p>
        이름 그대로 온음 3개(F–G–A–B)로 이루어져 있어요. 옥타브를 정확히 절반으로 나누기 때문에
        자리바꿈해도 여전히 트라이톤이에요.
      </p>
      <p>
        딸림7화음 속 긴장감이 바로 여기서 나와요. G7에서는 B와 F 사이에 놓여 각각 C와 E로 해결되려
        해요. F에서 위쪽 B로 적으면 증4도, B에서 위쪽 F로 적으면 감5도예요.
      </p>
      <Pair low="F4" high="B4" readout="반음 6개" />
    </>
  ),

  'perfect-fifth': () => (
    <>
      <p>
        음이름 5개 간격으로, 줄에서 줄 또는 칸에서 칸으로 건너뛰어요(C–G, D–A, F–C). 옥타브 다음으로
        가장 안정된 음정이며, 모든 장3화음과 단3화음의 근음과 5음 사이에 들어 있어요. 바이올린과
        첼로의 현도 완전5도로 조율해요.
      </p>
      <p>5도권은 바로 이 음정 간격으로 조를 한 칸씩 밟아 나가는 배열이에요.</p>
      <Pair low="C4" high="G4" readout="반음 7개" />
    </>
  ),

  'minor-sixth': () => (
    <>
      <p>
        음이름 6개, 반음 8개 간격이에요(E에서 위쪽 C, A에서 위쪽 F). 장3도를 자리바꿈한 음정으로,
        함께 울리면 어울림음정이면서도 장6도보다 조금 더 가라앉은 느낌이 나요.
      </p>
      <Pair low="E4" high="C5" readout="반음 8개" />
    </>
  ),

  'major-sixth': () => (
    <>
      <p>
        C에서 위쪽 A, G에서 위쪽 E처럼 반음 9개 간격이에요. 단3도를 자리바꿈한 음정이며, 두 성부가
        나란히 움직일 때 3도와 함께 가장 자주 쓰여요.
      </p>
      <Pair low="C4" high="A4" readout="반음 9개" />
    </>
  ),

  'minor-seventh': () => (
    <>
      <p>
        옥타브보다 온음 하나 좁은 간격이에요. G7(G, B, D, F)에서는 G와 F 사이에 놓여 화음이 C로
        향하도록 끌어당겨요. 자리바꿈하면 장2도가 돼요.
      </p>
      <Pair low="G4" high="F5" readout="반음 10개" />
    </>
  ),

  'major-seventh': () => (
    <>
      <p>
        옥타브보다 반음 하나 좁아요(C–B, F–E). 두 음만 따로 누르면 날카롭게 부딪히지만, 장7화음(C E
        G B) 안에서는 가운데 음들이 울림을 부드럽게 감싸 줘요. 자리바꿈하면 단2도가 돼요.
      </p>
      <Pair low="C4" high="B4" readout="반음 11개" />
    </>
  ),

  octave: () => (
    <>
      <p>
        한 옥타브 떨어진 두 음은 울림이 아주 닮아 같은 이름을 써요. 건반 위의 모든 C는 C라고 부르고
        옥타브 번호로 구분해요(가운데 C는 C4). 위 음은 아래 음보다 진동수가 정확히 두 배예요.
      </p>
      <p>
        왼손으로 옥타브를 짚으면 저음이 훨씬 풍성해져요. 음표 위에 8va를 적어 두면 덧줄을 많이
        그리지 않고도 한 옥타브 높은 음을 나타낼 수 있어요.
      </p>
      <Pair low="C4" high="C5" readout="반음 12개" />
    </>
  ),

  'interval-inversion': () => (
    <>
      <p>
        자리바꿈 전후의 도수를 더하면 언제나 9가 돼요. 2도는 7도, 3도는 6도, 4도는 5도가 돼요.
        성질도 짝을 이루어 뒤집혀서 장은 단으로, 단은 장으로, 증은 감으로 바뀌고 완전은 그대로
        남아요.
      </p>
      <p>
        C에서 위쪽 E(장3도)를 자리바꿈하면 E에서 위쪽 C(단6도)가 돼요. 반음 4개와 8개를 합치면
        정확히 한 옥타브인 12개예요.
      </p>
      <Pair low="C4" high="E4" readout="장3도: 반음 4개" />
      <Pair low="E4" high="C5" readout="단6도: 반음 8개" />
    </>
  ),

  'compound-interval': () => (
    <>
      <p>
        도수에서 7을 빼면 안에 숨어 있는 홑음정을 알 수 있어요. 9도는 옥타브와 2도(9 − 7 = 2),
        10도는 옥타브와 3도, 12도는 옥타브와 5도예요. 성질도 그대로 따라가므로 C에서 한 옥타브 위
        D는 장9도예요.
      </p>
      <p>왼손의 10도는 대부분 한 번에 짚기 어려워 펼쳐서 치는 경우가 많아요.</p>
      <Pair low="C4" high="D5" readout="장9도: 반음 14개" />
    </>
  ),

  'consonance-and-dissonance': () => (
    <>
      <p>
        어울림음정은 옥타브, 5도, 4도, 3도, 6도이고, 안어울림음정은 2도, 7도, 트라이톤이에요. 4도는
        조금 특별해서 위 성부끼리는 어울림으로 들리지만, 옛 음악에서는 저음과의 4도를 안어울림으로
        다루었어요.
      </p>
      <p>
        안어울림음정은 다음 음으로 움직이려는 힘이 있어요. G7의 트라이톤 B–F가 C–E로 옮겨 가듯, 대개
        순차 진행으로 어울림음정에 해결돼요.
      </p>
      <Pair low="C4" high="G4" readout="완전5도: 어울림" />
      <Pair low="B4" high="F5" readout="트라이톤: 안어울림" />
    </>
  ),
};

export default TEXTS;
