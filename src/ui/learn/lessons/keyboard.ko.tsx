import { isBlack, pitchClass } from '../../../core/note.ts';
import { KeyQuiz } from '../exercises.tsx';
import { BlackGroups, FindKeys, LetterKeys, NameAnyKey } from '../keyboardFigures.tsx';
import { Aside, Picture, Plate, Section } from '../kit.tsx';
import { keyName, useCompleteLesson } from '../lesson.ts';

const THREE_OCTAVES: readonly [number, number] = [48, 83]; // C3–B5

const twoGroup = (midi: number) =>
  isBlack(midi) && pitchClass(midi) <= 3 ? `two${Math.floor(midi / 12)}` : null;
const isC = (midi: number) => (pitchClass(midi) === 0 ? `${midi}` : null);
const isF = (midi: number) => (pitchClass(midi) === 5 ? `${midi}` : null);

export default function Lesson() {
  const complete = useCompleteLesson();
  return (
    <>
      <p>
        피아노 건반은 88개의 건반이 빽빽하게 늘어선 벽처럼 보이지만, 사실은 그렇지 않아요. 12개
        건반으로 이루어진 작은 패턴 하나가 낮은 쪽에서 높은 쪽으로 반복될 뿐이에요. 이 패턴을 한
        번만 익히면 끝에서부터 세지 않고도 어떤 건반이든 바로 찾을 수 있어요.
      </p>
      <Picture
        src="learn/seated-at-middle-c-ink.webp"
        alt="업라이트 피아노 중앙에 앉아 건반 가운데 양옆으로 두 손을 올려둔 연주자의 뒷모습 일러스트."
        caption="건반 한가운데, 가운데 C를 마주 보고 앉으세요. 의자는 피아노와 나란히 두고, 등을 곧게 세운 채 팔뚝이 건반과 수평이 되도록 맞춥니다."
      />

      <Section id="twos-and-threes" title="두 개 묶음과 세 개 묶음">
        <p>
          먼저 검은건반을 보세요. 검은건반은 일정한 간격이 아니라 <strong>두 개 묶음</strong>과{' '}
          <strong>세 개 묶음</strong>이 번갈아 나타나요. 이 배열이 건반의 지도예요. 모든 흰건반의
          이름은 이 묶음의 어느 자리에 놓여 있는지로 정해져요.
        </p>
        <Plate
          wide
          caption="두 개 묶음(파랑)과 세 개 묶음(황박색) 검은건반이에요. 색깔은 배열을 보여 줄 뿐, 모든 건반이 그대로 울려요."
        >
          <BlackGroups labels={{ two: '두 개 묶음', three: '세 개 묶음', both: '둘 다' }} />
        </Plate>
        <p>
          이제 직접 해 보세요. 이 건반에서 검은건반 두 개 묶음을 모두 찾아보세요. 각 묶음에서 건반
          하나씩만 눌러도 돼요.
        </p>
        <Plate>
          <FindKeys
            range={THREE_OCTAVES}
            groupOf={twoGroup}
            prompt="검은건반 두 개 묶음마다 건반을 하나씩 눌러 보세요."
          />
        </Plate>
        <Aside title="손끝으로 느끼기">
          <p>
            실제 피아노에서는 보지 않고도 묶음을 찾을 수 있어요. 검은건반 위를 손가락으로 스치며
            지나가면, 두 개와 세 개 사이에 살짝 더 넓은 빈틈이 만져져요.
          </p>
        </Aside>
      </Section>

      <Section id="seven-letters" title="일곱 글자">
        <p>
          흰건반에는 알파벳 처음 일곱 글자인 A부터 G까지 이름을 붙여요. G 다음에는 다시 A가 와요.
          음악에서는 보통 C부터 세므로 여기서도 <strong>C D E F G A B</strong>, 그리고 다시 C 순서로
          익혀요.
        </p>
        <p>나머지 건반을 모두 찾는 데는 기준점 두 개면 충분해요.</p>
        <ul>
          <li>
            <strong>C</strong>는 검은건반 두 개 묶음 바로 왼쪽의 흰건반이에요.
          </li>
          <li>
            <strong>F</strong>는 검은건반 세 개 묶음 바로 왼쪽의 흰건반이에요.
          </li>
        </ul>
        <p>
          C에서 알파벳 순서대로 올라가면 두 개 묶음 사이가 D, 바로 오른쪽이 E예요. F에서 올라가면 세
          개 묶음 사이가 G와 A, 바로 오른쪽이 B예요.
        </p>
        <Plate caption="두 개 묶음 옆이 C, 세 개 묶음 옆이 F예요. 나머지 다섯 음은 순서대로 이어져요.">
          <LetterKeys labels={{ c: 'C', f: 'F', all: '일곱 음 모두' }} />
        </Plate>
        <Plate>
          <FindKeys
            range={THREE_OCTAVES}
            groupOf={isC}
            prompt="이 건반에서 C를 모두 눌러 보세요."
          />
        </Plate>
        <Plate>
          <FindKeys range={THREE_OCTAVES} groupOf={isF} prompt="이번에는 F를 모두 눌러 보세요." />
        </Plate>
      </Section>

      <Section id="middle-c" title="가운데 C와 옥타브">
        <p>
          한 C에서 다음 C까지를 <strong>옥타브</strong>라고 해요. 양쪽 C를 포함해 흰건반 8개예요.
          위의 C를 빼면 검은건반까지 합쳐 12개 건반의 한 주기가 되고, 거기서 같은 패턴이 다시
          시작돼요. 음이름도 함께 반복되므로 어느 C인지 구분하기 위해 옥타브마다 번호를 붙여요.
        </p>
        <p>
          피아노 중앙에 가장 가까운 C가 <strong>C4</strong>, 즉 <strong>가운데 C</strong>예요.
          여기서 위쪽 B까지는 모두 4옥타브(D4, E4, … B4)예요. 다음 C에서 5옥타브(C5)가 시작돼요.
          아래로 내려가면 가운데 C 바로 아래 B가 B3이에요.
        </p>
        <p>
          가운데 C는 건반의 중심이에요. 이곳을 마주 보고 앉으면 양손이 자연스럽게 만나요. 보통
          오른손은 가운데 C 위쪽을, 왼손은 그 아래쪽을 쳐요.
        </p>
        <Plate
          wide
          caption="88건반 전체에 모든 C가 표시되어 있어요. 아무 건반이나 누르면 음이름과 다른 옥타브의 같은 음 자리가 함께 보여요."
        >
          <NameAnyKey />
        </Plate>
        <Aside title="더 작은 키보드에서는">
          <p>
            풀 사이즈 피아노는 A0부터 C8까지 있어요. 61건반이나 49건반 키보드에서도 가운데 C는
            마찬가지로 C4이지만, 왼쪽 끝에 조금 더 가까워요. 헷갈릴 때는 가운데 C라고 생각되는
            건반을 눌러 위 그림에서 음이름을 확인해 보세요.
          </p>
        </Aside>
      </Section>

      <Section id="try-it" title="해 보기: 음이름으로 건반 찾기">
        <p>
          이제 배운 것을 합쳐 보세요. 음이름과 옥타브 번호가 나와요. 끝에서부터 세지 말고 검은건반
          묶음과 옥타브를 기준으로 찾아보세요.
        </p>
        <Plate>
          <KeyQuiz
            range={THREE_OCTAVES}
            items={[60, 62, 64, 67, 57, 53, 72, 71, 55, 65].map((key) => ({
              key,
              ask: `${keyName(key, 'ko')} 건반을 눌러 보세요`,
            }))}
            onComplete={complete}
          />
        </Plate>
        <p>
          이것이 건반의 전부예요. 패턴 하나, 일곱 글자, 그리고 옥타브 번호예요. 다음에는 오선으로
          넘어가, 다섯 줄 위에 적힌 음표가 이 건반들 가운데 어느 것을 가리키는지 배워 볼게요.
        </p>
      </Section>
    </>
  );
}
