import { Link } from 'wouter';
import { Aside, Picture, Plate, Section } from '../kit.tsx';
import { useCompleteLesson } from '../lesson.ts';
import {
  ClefExplorer,
  GrandStaffLink,
  LinesAndSpaces,
  StaffQuiz,
  StepsUp,
  type Card,
} from '../staffFigures.tsx';

const CARDS: readonly Card[] = [
  { pitch: 'E4', clef: 'treble' },
  { pitch: 'A3', clef: 'bass' },
  { pitch: 'G4', clef: 'treble' },
  { pitch: 'F3', clef: 'bass' },
  { pitch: 'C4', clef: 'treble' },
  { pitch: 'B3', clef: 'bass' },
  { pitch: 'D4', clef: 'treble' },
  { pitch: 'C4', clef: 'bass' },
];

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        악보의 음표는 모든 음에 대해 두 가지를 알려 줘요. 얼마나 높은지, 그리고 얼마나 길게
        소리내는지예요. 이 레슨에서는 “얼마나 높은지”를 다뤄요. 건반이 왼쪽에서 오른쪽으로
        낮은음에서 높은음으로 이어진다면, 오선은 아래에서 위로 올라가요.
      </p>

      <Section id="lines-and-spaces" title="다섯 줄, 네 칸">
        <p>
          <strong>보표(오선)</strong>는 다섯 개의 줄과 그 사이의 네 개의 칸으로 이루어져 있어요. 둘
          다 아래에서부터 세어요. 맨 아래 줄이 첫째 줄(제1선), 그 바로 위 빈자리가 첫째
          칸(제1칸)이에요.
        </p>
        <p>
          음표는 줄이 음표 한가운데를 지나가는 <strong>줄 위</strong>에 놓이거나, 두 줄 사이의{' '}
          <strong>칸 안</strong>에 놓여요.
        </p>
        <Plate caption="오선에 마우스를 올리거나 탭해서 각 줄과 칸의 위치를 확인해 보세요.">
          <LinesAndSpaces
            staffLabel="다섯 줄과 네 칸으로 된 오선"
            labels={{ lines: '줄', spaces: '칸' }}
          />
        </Plate>
      </Section>

      <Section id="steps" title="오선을 올라가면 건반은 오른쪽으로">
        <p>
          줄에서 바로 위 칸으로, 또는 칸에서 바로 위 줄로 한 단계 올라가면 알파벳도 한 글자 올라가고
          건반에서는 흰건반 하나만큼 오른쪽으로 옮겨가요. 줄, 칸, 줄, 칸: C, D, E, F 순서로 계속
          이어져요.
        </p>
        <Plate caption="C4에서 C5까지 한 걸음씩 올라가요. 듣기를 누르거나 줄과 칸을 탭해 소리를 들어 보세요.">
          <StepsUp label="높은음자리표 오선에서 C4부터 C5까지 한 음씩 올라가는 여덟 음표" />
        </Plate>
      </Section>

      <Section id="treble-clef" title="높은음자리표는 G를 가리켜요">
        <p>
          오선만으로는 각 줄이 어떤 음인지 알 수 없어요. 맨 앞에 적힌 <strong>음자리표</strong>가
          기준을 정해 줘요. <strong>높은음자리표</strong>는 알파벳 G에서 비롯되었어요. 소용돌이가
          둘째 줄을 감싸며, 그 줄의 음이 가운데 C 바로 위의 G, 즉 <strong>G4</strong>임을 알려 줘요.
        </p>
        <p>
          한 줄의 이름이 정해지면 나머지는 알파벳 순서대로 위아래로 따라가면 돼요. 높은음자리표의
          줄은 아래에서부터 <strong>E G B D F</strong>, 칸은 아래에서부터 <strong>F A C E</strong>
          예요.
        </p>
        <Plate caption="G 줄, 모든 줄, 모든 칸을 음이름으로 살펴보세요. 오선 어디에든 마우스를 올리면 그 자리의 음을 보고 들을 수 있어요.">
          <ClefExplorer
            clef="treble"
            staffLabel="높은음자리표 보표"
            labels={{ clef: 'G 줄', lines: '줄', spaces: '칸' }}
          />
        </Plate>
        <Aside title="기억하는 법">
          <p>
            줄은 아래에서 위로 E, G, B, D, F로 한 글자씩 건너뛰며 올라가요. 칸은 아래에서 위로
            읽으면 F–A–C–E, 영어 단어 <em>face</em>(얼굴)가 돼요.
          </p>
        </Aside>
      </Section>

      <Section id="bass-clef" title="낮은음자리표는 F를 가리켜요">
        <p>
          낮은 음은 <strong>낮은음자리표</strong>로 적어요. 이 기호는 알파벳 F에서 나왔어요. 두 점이
          넷째 줄 위아래를 감싸며, 그 줄이 가운데 C 아래의 F, 즉 <strong>F3</strong>임을 알려 줘요.
        </p>
        <p>
          낮은음자리표의 줄은 아래에서부터 <strong>G B D F A</strong>, 칸은 <strong>A C E G</strong>
          예요.
        </p>
        <Plate caption="낮은음자리표도 같아요. F 줄과 모든 줄, 모든 칸을 확인해 보세요.">
          <ClefExplorer
            clef="bass"
            staffLabel="낮은음자리표 보표"
            labels={{ clef: 'F 줄', lines: '줄', spaces: '칸' }}
          />
        </Plate>
        <Aside title="주의할 점">
          <p>
            같은 줄이라도 음자리표가 다르면 다른 음이에요. 맨 아래 줄은 높은음자리표에서는 E이지만
            낮은음자리표에서는 G예요. 악보를 볼 때는 언제나 음자리표부터 확인하세요.
          </p>
        </Aside>
      </Section>

      <Section id="grand-staff" title="가운데 C에서 이어지는 큰보표">
        <p>
          피아노 악보는 두 오선을 왼쪽의 중괄호로 묶어 함께 쓰는데, 이를 <strong>큰보표</strong>
          라고 해요. 위쪽 높은음자리표는 주로 오른손이, 아래쪽 낮은음자리표는 주로 왼손이 쳐요.
        </p>
        <Picture
          src="learn/hands-either-side-ink.webp"
          alt="피아노 건반 중앙을 기준으로 왼손은 왼쪽에, 오른손은 오른쪽에 두고 두 엄지를 가까이 모은 양손 일러스트."
          caption="오른손은 가운데 C 위쪽, 왼손은 가운데 C 아래쪽. 큰보표의 두 오선이 곧 두 손이에요."
        />
        <p>
          가운데 C는 두 오선의 정확히 한가운데에 자리해요. 자기만의 짧은 줄인 <strong>덧줄</strong>
          이 필요하며, 높은음자리표 바로 아래에 적을 수도, 낮은음자리표 바로 위에 적을 수도 있어요.
          어디에 적혀 있든 같은 건반이에요.
        </p>
        <p>
          오선 위아래를 벗어나는 음은 모두 덧줄로 늘려 적고, 오선의 줄과 똑같이 세어요. 높은음자리표
          아래 첫째 덧줄은 C4, 그 바로 아래 칸은 B3이에요.
        </p>
        <Plate
          wide
          caption="건반을 누르고 있으면 악보의 어느 자리에 적히는지 보여요. 가운데 C 이상은 높은음자리표에, 그 아래는 낮은음자리표에 나와요."
        >
          <GrandStaffLink labels={{ play: '연주', middle: '가운데 C', staff: '큰보표' }} />
        </Plate>
      </Section>

      <Section id="try-it" title="해 보기: 읽고 치기">
        <p>
          두 음자리표에서 가운데 C 주변의 여덟 음이 나와요. 음자리표를 먼저 확인하고, 음이름을 읽은
          뒤 맞는 옥타브로 쳐 보세요.
        </p>
        <Plate>
          <StaffQuiz cards={CARDS} ask="보표에 나온 음을 쳐 보세요." onComplete={complete} />
        </Plate>
        <p>
          이렇게 한 음씩 읽으며 매일 조금씩 빨라지도록 훈련하는 곳이{' '}
          <Link href="/read">악보 읽기</Link>예요. 첫 단계들이 바로 이 퀴즈의 음들로 이루어져 있고,
          느리게 찾은 음을 기억해 두었다가 더 자주 내 줘요.
        </p>
      </Section>
    </>
  );
}
