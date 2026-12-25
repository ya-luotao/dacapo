import { Plate } from '../kit.tsx';
import { ROADMAPS } from '../roadmapExamples.ts';
import { Barlines, Ottava, RoadMap } from '../roadmapFigures.tsx';
import type { TermTexts } from './index.ts';

const PLAYED = '연주 순서:';
const LISTEN = '재생하면 마디마다 한 음씩 울려서, 앞 마디로 되돌아갈 때 같은 음이 다시 들려요.';

const TEXTS: TermTexts = {
  barline: () => (
    <>
      <p>
        세로줄은 박을 마디 단위로 묶어 줘요. 4/4박자에서는 한 마디에 4박이 들어가고, 세로줄 바로
        뒤의 첫 박이 가장 강해요. 마디 안에 적은 임시표는 다음 세로줄까지만 효력이 있어요.
      </p>
      <p>
        겹세로줄은 단락이 끝나는 자리로, 조표나 박자가 바뀔 때 자주 쓰여요. 가는 줄과 굵은 줄이
        나란히 서면 끝세로줄로 곡의 마침을 뜻하고, 그 앞에 점 두 개가 붙으면 되돌아가는 도돌이표가
        돼요.
      </p>
      <Plate caption="왼쪽부터 차례대로 네 가지 세로줄.">
        <Barlines
          label="세로줄, 겹세로줄, 도돌이표, 끝세로줄로 끝나는 네 마디"
          names={['세로줄', '겹세로줄', '도돌이표', '끝세로줄']}
        />
      </Plate>
    </>
  ),

  'repeat-sign': () => (
    <>
      <p>
        세로줄 오른쪽에 점이 찍힌 기호가 반복의 시작, 왼쪽에 점이 찍힌 기호가 반복의 끝이에요. 끝
        기호까지 연주하면 시작 기호로 돌아가고, 두 번째에는 기호를 지나 계속 이어서 쳐요.
      </p>
      <p>
        시작 기호가 따로 없으면 곡의 맨 처음으로 돌아가요. 악보에 다른 지시가 없는 한 그 구간은 모두
        두 번 연주해요.
      </p>
      <Plate caption={LISTEN}>
        <RoadMap
          bars={ROADMAPS.repeat}
          label="다섯 마디 중 2마디부터 4마디까지 도돌이표로 묶인 예"
          orderLabel={PLAYED}
        />
      </Plate>
    </>
  ),

  'first-and-second-endings': () => (
    <>
      <p>
        괄호 앞의 마디들은 첫 번째와 두 번째 모두 똑같이 치고 끝맺음만 달라져요. 1번 괄호는 대개
        도돌이표 처음으로 되돌아가게 이어지고, 2번 괄호는 다음 부분으로 넘어가거나 곡을 마쳐요.
      </p>
      <p>
        1. 2.라고 적힌 괄호는 첫 번째와 두 번째 모두 연주해요. 3번 괄호(3.)가 있으면 그 구간을 세 번
        연주하는 거예요.
      </p>
      <Plate caption={LISTEN}>
        <RoadMap
          bars={ROADMAPS.endings}
          label="1–3마디를 반복하며 3마디가 1번 괄호, 4마디가 2번 괄호인 예"
          orderLabel={PLAYED}
        />
      </Plate>
    </>
  ),

  'da-capo': () => (
    <>
      <p>
        capo는 “머리”라는 뜻이에요. D.C.는 첫 번째 마디로 돌아가라는 신호이고, 혼자 적혀 있으면
        처음부터 끝까지 다시 연주해요. dacapo의 이름도 여기에서 왔어요.
      </p>
      <p>
        되돌아간 뒤에는 중간 도돌이표를 생략하고, 괄호가 여러 개면 마지막 괄호만 치는 것이 관례예요.
        미뉴에트와 트리오 형식에서는 트리오 끝에 “Menuet D.C.”가 적혀 있고, 미뉴에트를 반복 없이 한
        번 더 쳐요.
      </p>
      <Plate caption={LISTEN}>
        <RoadMap
          bars={ROADMAPS.daCapo}
          label="네 마디 중 2마디 끝에 Fine, 4마디 끝에 D.C. al Fine가 있는 예"
          orderLabel={PLAYED}
        />
      </Plate>
    </>
  ),

  'dal-segno': () => (
    <>
      <p>
        세뇨 기호는 되돌아갈 마디 위에 적으며, 반복하지 않는 서주 바로 뒤에 놓이는 경우가 많아요.
        D.S. al Fine는 Fine까지, D.S. al Coda는 “To Coda”까지 친 뒤 코다로 건너뛰어요.
      </p>
      <Plate caption={LISTEN}>
        <RoadMap
          bars={ROADMAPS.dalSegno}
          label="네 마디 중 2마디 위에 세뇨, 3마디 끝에 Fine, 4마디 끝에 D.S. al Fine가 있는 예"
          orderLabel={PLAYED}
        />
      </Plate>
    </>
  ),

  fine: () => (
    <>
      <p>
        처음 지나갈 때는 Fine에서 멈추지 않고 그냥 넘어가요. D.C.나 D.S.로 되돌아온 뒤에만 효력이
        생기며, 도돌이 구간 끝에 놓여 되돌아온 뒤 반복 없이 끝내는 경우가 많아요.
      </p>
      <Plate caption={LISTEN}>
        <RoadMap
          bars={ROADMAPS.fine}
          label="1–2마디 반복과 2마디 끝의 Fine, 이어지는 3–4마디와 D.C. al Fine의 예"
          orderLabel={PLAYED}
        />
      </Plate>
    </>
  ),

  coda: () => (
    <>
      <p>
        coda는 이탈리아어로 “꼬리”예요. 기호가 짝을 이루어 쓰이는데, 되돌아와 치다가 “To Coda”가
        붙은 기호를 만나면 그 자리를 떠나, 끝맺음 부분 맨 앞의 다른 코다 기호로 바로 옮겨 가요.
        사이에 마디가 몇 개 있든 모두 건너뛰어요.
      </p>
      <Plate caption={LISTEN}>
        <RoadMap
          bars={ROADMAPS.coda}
          label="여섯 마디 중 2마디에 세뇨, 3마디 끝에 To Coda, 4마디 끝에 D.S. al Coda, 5마디부터 코다인 예"
          orderLabel={PLAYED}
        />
      </Plate>
    </>
  ),

  ottava: () => (
    <>
      <p>
        보표 위로 아주 높은 음은 덧줄이 많이 붙어 읽기 어려워요. 8va 점선 아래에 한 옥타브 낮게 적어
        두면 눈에 익은 자리로 읽을 수 있고, 점선이 끝나거나 loco가 나오면 다시 적힌 높이대로 쳐요.
      </p>
      <p>
        음표 아래의 8vb(또는 8va)는 한 옥타브 낮게 치라는 뜻이에요. col 8va는 각 음을 한 옥타브 위
        음과 함께 옥타브로 치라는 지시예요.
      </p>
      <Plate caption="같은 세 음을 8va 점선 아래에 적은 경우와 실제 소리 높이대로 적은 경우로 비교했어요.">
        <Ottava
          label="8va 아래에 적힌 C5, D5, E5와 실제 소리 높이의 C6, D6, E6"
          written="적힌 음"
          played="치는 음"
        />
      </Plate>
    </>
  ),
};

export default TEXTS;
