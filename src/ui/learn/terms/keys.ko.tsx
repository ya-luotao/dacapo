import {
  CircleOfFifths,
  DegreeScale,
  Modulation,
  SharpsAndFlats,
  Transposed,
  type CircleLabels,
} from '../keyFigures.tsx';
import { Plate } from '../kit.tsx';
import { KeySignatures, MajorAndMinor, RelativeMinor, ScaleBuilder } from '../theoryFigures.tsx';
import type { TermTexts } from './index.ts';

const CIRCLE: CircleLabels = {
  major: '{tonic}장조',
  minor: '{tonic}단조',
  signature: (fifths) =>
    fifths === 0 ? '조표 없음' : `${fifths > 0 ? '올림표' : '내림표'} ${Math.abs(fifths)}개`,
  circle: '5도권',
  staff: '높은음자리표의 조표',
};

const TEXTS: TermTexts = {
  key: () => (
    <>
      <p>
        대부분의 선율은 마지막에 한 음으로 돌아와 쉬어요. 그 음이 <strong>으뜸음</strong>이고, 그
        음에서 시작하는 음계와 올림표·내림표의 묶음이 곧 “조”예요. G장조 곡은 F♯이 들어간 G 장음계의
        음들을 쓰며 G에서 끝날 때 비로소 마무리된 느낌이 들어요.
      </p>
      <p>
        조는 화음 하나가 아니라 악구 전체의 흐름 속에서 들려요. 쓰이는 음의 모음과 돌아갈 중심 음이
        함께 조를 이루어요.
      </p>
      <Plate caption="조를 골라 보세요. 임시표로 적은 음계와 조표로 적은 음계를 비교할 수 있어요.">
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
    </>
  ),

  'key-signature': () => (
    <>
      <p>
        올림표 조표는 마지막 올림표에서 반음 위가 장조의 으뜸음이에요(F♯, C♯이면 D장조). 내림표
        조표는 끝에서 두 번째 내림표가 장조의 으뜸음이에요(B♭, E♭, A♭이면 E♭장조). 내림표 하나는
        F장조라고 외워 두세요.
      </p>
      <p>
        조표 하나는 장조 으뜸음에서 반음 3개 아래의 단조도 함께 나타내요. 올림표 두 개는 D장조일
        수도, B단조일 수도 있어요. 어느 조인지는 음악의 흐름, 특히 마지막 화음을 보면 알 수 있어요.
      </p>
      <Plate caption="조를 고르면 큰보표 양쪽에 조표가 나타나고, 올림표나 내림표가 순서대로 표시돼요.">
        <KeySignatures staffLabel="큰보표의 조표" none="조표 없음" />
      </Plate>
    </>
  ),

  'order-of-sharps-and-flats': () => (
    <>
      <p>
        올림표는 앞의 음에서 완전5도 위로(F, C, G…), 내림표는 완전5도 아래로(B, E, A…) 하나씩
        늘어나요. 순서를 건너뛰는 법이 없으므로 올림표 3개는 언제나 F♯, C♯, G♯이에요.
      </p>
      <p>
        올림표 순서는 “파 도 솔 레 라 미 시”(F C G D A E B), 내림표는 거꾸로 “시 미 라 레 솔 도
        파”(B E A D G C F)로 외우면 편해요.
      </p>
      <Plate caption="올림표 7개와 내림표 7개를 붙는 순서대로 적고, 아래에 음이름을 달았어요.">
        <SharpsAndFlats
          labels={{ sharps: '높은음자리표의 올림표 7개', flats: '높은음자리표의 내림표 7개' }}
        />
      </Plate>
    </>
  ),

  'circle-of-fifths': () => (
    <>
      <p>
        맨 위 C에서 시계 방향으로 읽으면 G는 올림표 1개, D는 2개, A는 3개씩 늘어나요. 반시계
        방향으로 가면 F는 내림표 1개, B♭은 2개, E♭은 3개예요. 맨 아래에서 양쪽이 만나는데, F♯장조와
        G♭장조는 건반에서는 같은 음계를 서로 다른 이름으로 적은 거예요.
      </p>
      <p>
        각 장조 안쪽에는 같은 조표를 쓰는 나란한 단조가 놓여요. 5도권에서 이웃한 두 조는 음이 딱
        하나만 다르므로 음악이 가장 자연스럽게 오갈 수 있어요.
      </p>
      <Plate caption="바깥의 장조나 안쪽의 단조를 골라 보세요. 보표에 조표가 나타나고 음계가 울려요.">
        <CircleOfFifths labels={CIRCLE} />
      </Plate>
    </>
  ),

  'relative-keys': () => (
    <>
      <p>
        나란한 단조는 장음계의 6번째 음에서 시작해요(C장조는 A, G장조는 E). 장조 으뜸음에서 반음 3개
        내려가면 나란한 단조를, 단조 으뜸음에서 반음 3개 올라가면 나란한 장조를 찾을 수 있어요.
      </p>
      <p>
        단조 곡에서는 7번째 음(A단조의 G♯)에 임시표를 붙여 반음 올리는 경우가 많아요. 이 올림표가
        보이면 나란한 장조가 아니라 단조라는 가장 빠른 단서가 돼요.
      </p>
      <Plate caption="장조를 고른 뒤 나란한 단조로 바꿔 보세요. 같은 음과 조표지만 시작하는 음만 달라져요.">
        <RelativeMinor
          staffLabel="조표가 붙은 장음계와 나란한 단조"
          labels={{
            key: '장조',
            majorName: '{tonic}장조',
            minorName: '{tonic}단조',
            readout: {
              major: '{minor}단조는 {major}장조의 6번째 음에서 시작해요.',
              minor: '{major}장조와 같은 음과 조표를 쓰며, {minor}에서 다음 {minor}까지 이어져요.',
            },
          }}
        />
      </Plate>
    </>
  ),

  'parallel-keys': () => (
    <>
      <p>
        으뜸음은 같지만 쓰는 음이 달라요. C단조는 C장조의 음 세 개를 반음 내려 E, A, B 대신 E♭, A♭,
        B♭을 써요. 귀에 가장 뚜렷하게 들리는 차이는 3도로, C–E는 장3도, C–E♭은 단3도예요.
      </p>
      <p>
        작곡가들은 두 조를 자주 넘나들어요. C단조 곡이 마지막에 C장3화음으로 끝나거나, 같은 선율이
        단조로 바뀌어 어두운 색채를 띠기도 해요.
      </p>
      <Plate caption="C장조와 C단조의 「프레르 자크」: E가 E♭으로 바뀐 한 음만으로 분위기가 달라져요.">
        <MajorAndMinor
          staffLabel="높은음자리표의 「프레르 자크」"
          labels={{ major: 'C장조', minor: 'C단조' }}
        />
      </Plate>
    </>
  ),

  'scale-degrees': () => (
    <>
      <p>
        화성의 뼈대는 주로 세 음도가 맡아요. <strong>으뜸음</strong>(1)은 돌아올 집이에요.{' '}
        <strong>딸림음</strong>(5)은 으뜸음으로 돌아가려는 힘이 커서, 그 위의 화음이 거의 모든 곡의
        끝맺음을 이끌어요. <strong>버금딸림음</strong>(4) 위의 화음은 찬송가 끝 “아멘”의 울림을
        만들어요.
      </p>
      <p>
        <strong>이끈음</strong>(7)은 으뜸음 바로 반음 아래에서 으뜸음으로 올라가려 해요. 단조에서도
        이 반음을 만들려고 7음을 올려 쓰는 경우가 많아요.
      </p>
      <Plate caption="C 장음계: 각 음 아래의 숫자가 음도 번호이고, 목록에 이름이 적혀 있어요.">
        <DegreeScale
          label="높은음자리표의 C 장음계"
          names={['으뜸음', '웃으뜸음', '가온음', '버금딸림음', '딸림음', '버금가온음', '이끈음']}
        />
      </Plate>
    </>
  ),

  transposition: () => (
    <>
      <p>
        모든 음이 같은 간격만큼 옮겨지므로 음 사이의 관계가 그대로 남아 같은 선율로 들려요.
        C장조에서 G장조로 조옮김하면 G장조의 조표인 올림표 하나를 써요.
      </p>
      <p>
        가수가 자신의 음역에 맞게 노래 높이를 바꿀 때 흔히 쓰여요. dacapo에서도 곡 페이지에서 반음
        단위로 위아래로 조옮김할 수 있어요.
      </p>
      <Plate caption="세 가지 조로 적은 「반짝반짝 작은 별」 첫 악구: 음 높이는 바뀌어도 선율은 같아요.">
        <Transposed keyName="{tonic}장조" label="높은음자리표의 「반짝반짝 작은 별」" />
      </Plate>
    </>
  ),

  modulation: () => (
    <>
      <p>
        C장조 곡에서 F 대신 F♯이 거듭 나타나고 이어서 G로 종지하면, G장조로 조바꿈했다는 것이 귀로
        분명히 들려요. 장조는 주로 딸림조로, 단조는 나란한 장조로 옮겨 가요.
      </p>
      <p>
        가장 매끄러운 길은 두 조가 함께 갖는 화음을 징검다리로 쓰는 거예요. A단3화음은 C장조에서 vi,
        G장조에서 ii가 되는데, 그 뒤에 G장조에만 있는 D7이 오면 G가 새 으뜸음으로 자리 잡아요.
      </p>
      <Plate caption="C장조에서 G장조로의 조바꿈. A단3화음은 두 조에 모두 속하고, D7이 G장조로 이끌어요.">
        <Modulation
          label="C장조에서 G장조로 옮겨 가는 큰보표 위의 화음 5개"
          numerals={['C: I', 'IV', 'vi = ii', 'G: V7', 'I']}
        />
      </Plate>
    </>
  ),

  'closely-related-keys': () => (
    <>
      <p>
        C장조의 가까운조는 5도권의 양옆 이웃인 G장조·F장조와, 이 세 장조의 나란한 단조인
        A단조·E단조·D단조까지 다섯 조예요. 모두 C장조와 조표가 많아야 하나만 달라요.
      </p>
      <p>A단조의 가까운조도 똑같은 다섯 조(E단조, D단조, C장조, G장조, F장조)예요.</p>
      <Plate caption="조를 고르면 그 조의 가까운조가 색으로 표시돼요.">
        <CircleOfFifths labels={CIRCLE} near />
      </Plate>
    </>
  ),
};

export default TEXTS;
