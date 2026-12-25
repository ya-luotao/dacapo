import type { TempoName } from '../../../core/tempoNames.ts';
import { Articulation, DynamicLevels, Hairpins } from '../expressionFigures.tsx';
import { Plate } from '../kit.tsx';
import { FermataPhrase, TempoChange, TempoScale, type TempoChangeKind } from '../tempoFigures.tsx';
import type { TermTexts } from './index.ts';

const TOUCHES = {
  legato: {
    name: '레가토',
    text: '다음 건반을 누르는 순간 앞 건반을 떼고, 첫 이음줄이 끝나는 자리에서 살짝 숨을 쉬어요.',
  },
  nonLegato: {
    name: '논 레가토',
    text: '각 음을 거의 제 길이만큼 누르되 음과 음 사이를 아주 살짝 띄워요.',
  },
  staccato: {
    name: '스타카토',
    text: '짧게 끊어요. 원래 길이의 절반 이하만 누르고 나머지는 쉬어요.',
  },
  tenuto: {
    name: '테누토',
    text: '음의 길이를 끝까지 충분히 채우고 살짝 무게를 실어요.',
  },
};

function Scale({ mark, caption }: { mark: TempoName; caption: string }) {
  return (
    <Plate caption={caption}>
      <TempoScale mark={mark} label="여러 빠르기말과 메트로놈에서의 분당 박수" />
    </Plate>
  );
}

function Change({ kind, caption }: { kind: TempoChangeKind; caption: string }) {
  return (
    <Plate caption={caption}>
      <TempoChange kind={kind} label="시간 간격에 비례해 한 줄에 놓인 박들" />
    </Plate>
  );
}

const MARK_CAPTION = '빠르기말 전체에서의 위치예요. 어느 항목이든 누르면 그 속도로 8박을 들려줘요.';

const TEXTS: TermTexts = {
  tempo: () => (
    <>
      <p>
        이탈리아어 빠르기말은 속도뿐 아니라 곡의 분위기도 알려 줘요. allegro는 원래 “빠르게”보다
        먼저 “경쾌하게”라는 뜻이에요. 메트로놈 기호가 정확한 수치를 정해 준다면, 빠르기말은 성격을
        담아내요.
      </p>
      <p>
        빠르기말만 적힌 곡도 많아요. 이럴 때는 연주자가 알맞은 속도를 정하며, 곡에서 가장 빠른
        음들을 또렷하게 칠 수 있는 빠르기가 기준이 돼요.
      </p>
      <Scale mark="andante" caption={MARK_CAPTION} />
    </>
  ),

  'metronome-mark': () => (
    <>
      <p>
        기호 앞의 음표가 한 박의 기준이에요. 6/8박자에서는 ♩. = 60처럼 점4분음표를 세고, 느린
        2/2박자에서는 2분음표 = 60처럼 2분음표를 한 박으로 세어요.
      </p>
      <p>
        M.M.은 1815년 메트로놈 특허를 낸 제작자 멜첼(Maelzel’s Metronome)의 머리글자예요. 베토벤은
        악보에 메트로놈 기호를 적어 넣은 가장 이른 작곡가 가운데 한 사람이에요.
      </p>
      <Scale
        mark="allegro"
        caption="♩ = 120은 Allegro가 시작되는 자리예요. 아무 항목이나 눌러 속도를 들어 보세요."
      />
    </>
  ),

  grave: () => (
    <>
      <p>
        이탈리아어로 “무겁고 장중하게”예요. 가장 느린 빠르기말로, 빠른 악장 앞에 놓이는 묵직한
        서주에 자주 쓰여요. 베토벤의 「비창 소나타」 첫머리가 대표적이에요.
      </p>
      <Scale mark="grave" caption={MARK_CAPTION} />
    </>
  ),

  largo: () => (
    <>
      <p>
        이탈리아어로 “폭넓게”예요. 느리지만 처지지 않고 풍성하고 넓게 펼쳐지는 울림을 요구해요.
        드보르자크의 교향곡 제9번 「신세계로부터」의 느린 악장이 Largo예요.
      </p>
      <Scale mark="largo" caption={MARK_CAPTION} />
    </>
  ),

  larghetto: () => (
    <>
      <p>
        largo의 축소형으로 “조금 폭넓게”라는 뜻이에요. 여전히 느리지만 라르고보다 가볍고 앞으로
        흐르는 기운이 있어요. 모차르트의 「클라리넷 5중주」 느린 악장이 Larghetto예요.
      </p>
      <Scale mark="larghetto" caption={MARK_CAPTION} />
    </>
  ),

  adagio: () => (
    <>
      <p>
        “여유 있게”라는 뜻의 ad agio에서 왔어요. Adagio가 적힌 느린 악장이 워낙 많아 느린 악장
        자체를 “아다지오”라고 부르기도 해요. 베토벤의 「월광 소나타」 1악장이 Adagio sostenuto예요.
      </p>
      <Scale mark="adagio" caption={MARK_CAPTION} />
    </>
  ),

  andante: () => (
    <>
      <p>
        “걷다”라는 뜻의 andare에서 왔어요. 서두르지도, 멈추지도 않고 걸어가는 빠르기예요. 하이든의
        「놀람 교향곡」 2악장이 Andante예요.
      </p>
      <p>
        andantino는 보통 andante보다 조금 빠르게 연주하지만, 시대나 작곡가에 따라 뜻이 엇갈리기도
        해요.
      </p>
      <Scale mark="andante" caption={MARK_CAPTION} />
    </>
  ),

  moderato: () => (
    <>
      <p>
        너무 빠르지도 느리지도 않은 보통 빠르기예요. allegro moderato(적당히 빠르게)나 andante
        moderato(차분한 안단테)처럼 다른 말을 꾸며 주는 데도 자주 쓰여요.
      </p>
      <Scale mark="moderato" caption={MARK_CAPTION} />
    </>
  ),

  allegro: () => (
    <>
      <p>
        이탈리아어로 “쾌활하고 밝게”라는 뜻에서 비롯되어 빠른 빠르기의 대표말이 되었어요. 소나타의
        첫 악장과 마지막 악장 대부분이 Allegro예요. allegretto는 “조금 빠르게”로, 더 가볍고 한결
        여유 있어요.
      </p>
      <Scale mark="allegro" caption={MARK_CAPTION} />
    </>
  ),

  presto: () => (
    <>
      <p>
        이탈리아어로 “재빠르고 민첩하게”예요. 알레그로보다 훨씬 빨라서, 베토벤의 「월광 소나타」
        마지막 악장에 Presto agitato라고 적혀 있어요.
      </p>
      <Scale mark="presto" caption={MARK_CAPTION} />
    </>
  ),

  prestissimo: () => (
    <>
      <p>
        presto의 최상급으로, 음이 뭉개지지 않는 선에서 가능한 한 가장 빠르게 치라는 뜻이에요. 드물게
        나오며 대개 곡의 짧은 마무리 구간에 쓰여요.
      </p>
      <Scale mark="prestissimo" caption={MARK_CAPTION} />
    </>
  ),

  ritardando: () => (
    <>
      <p>
        ritardando와 rallentando는 둘 다 조금씩 느리게 하는 지시로, 대부분 같은 뜻으로 연주해요.
        반면 ritenuto(riten.)는 그 자리에서 곧바로 속도를 늦추라는 뜻이에요.
      </p>
      <Change kind="rit" caption="고른 4박 뒤에 rit.: 박과 박 사이의 간격이 한 박씩 넓어져요." />
    </>
  ),

  accelerando: () => (
    <>
      <p>
        갑자기 빨라지지 않고 한 박씩 고르게 속도를 높여요. stringendo(“조여 가듯”)도 빨라지라는
        지시인데, 주로 긴장감이 고조될 때 쓰여요.
      </p>
      <Change
        kind="accel"
        caption="고른 4박 뒤에 accel.: 박과 박 사이의 간격이 한 박씩 좁아져요."
      />
    </>
  ),

  'a-tempo': () => (
    <>
      <p>
        앞선 rit., accel., 루바토를 풀고 직전에 유지하던 빠르기로 돌아가요. 다른 속도의 단락을 거친
        뒤 곡 맨 처음 빠르기로 돌아갈 때는 Tempo primo(Tempo I)를 써요.
      </p>
      <Change
        kind="atempo"
        caption="일정한 박에서 rit.으로 늦춘 뒤, a tempo에서 곧바로 원래 속도로 돌아가요."
      />
    </>
  ),

  rubato: () => (
    <>
      <p>
        이탈리아어로 “훔친”이라는 뜻이에요. 한 음을 조금 더 길게 머무른 만큼 주변 음에서 시간을
        빌려와 악구가 자연스럽게 늘어나고 다시 제자리를 찾아요. 위 선율이 흔들려도 왼손은 대개
        차분하게 박을 지켜요.
      </p>
      <p>
        낭만주의 음악, 그중에서도 쇼팽의 작품에 특히 자주 쓰여요. 지나치게 쓰면 박의 중심이
        흐려져요.
      </p>
    </>
  ),

  fermata: () => (
    <>
      <p>
        얼마나 길게 늘일지는 연주자가 정하며, 흔히 원래 길이의 두 배쯤 머물러요. 쉼표 위에 있으면
        침묵을 길게 두고, 곡의 마지막 화음 위에 있으면 울림이 잦아들 때까지 기다려요.
      </p>
      <Plate caption="G에서 멈추는 악구를 페르마타가 있을 때와 없을 때로 나누어 들어 보세요.">
        <FermataPhrase
          label="C, B, A에 이어 페르마타가 붙은 G와 마지막 C"
          labels={{ held: '페르마타 적용', plain: '적용 안 함' }}
        />
      </Plate>
    </>
  ),

  'dynamic-marks': () => (
    <>
      <p>
        글자들은 모두 이탈리아어예요. p는 piano(여리게), f는 forte(세게), m은 mezzo(절반·조금)를
        뜻해요. 여린 쪽부터 차례대로 pp, p, mp, mf, f, ff예요.
      </p>
      <p>
        셈여림은 상대적이에요. 자장가의 f와 행진곡의 f는 다르고, 피아노와 공간의 울림에 따라서도
        달라져요.
      </p>
      <Plate caption="셈여림을 골라 같은 악구가 어떻게 달라지는지 들어 보세요.">
        <DynamicLevels
          staffLabel="셈여림표가 적힌 높은음자리표 위의 「환희의 송가」 첫머리"
          labels={{
            all: 'pp에서 ff까지',
            levels: {
              pp: { name: 'pianissimo', meaning: '매우 여리게' },
              p: { name: 'piano', meaning: '여리게' },
              mp: { name: 'mezzo-piano', meaning: '조금 여리게' },
              mf: { name: 'mezzo-forte', meaning: '조금 세게' },
              f: { name: 'forte', meaning: '세게' },
              ff: { name: 'fortissimo', meaning: '매우 세게' },
            },
          }}
        />
      </Plate>
    </>
  ),

  crescendo: () => (
    <>
      <p>
        이탈리아어로 “자라나다”예요. 앞의 셈여림에서 출발해 뒤에 나오는 셈여림까지 음량을 키우며,
        뒤에 기호가 없으면 어디까지 키울지 연주자가 정해요. 커질 여유가 남도록 충분히 여리게
        시작하세요.
      </p>
      <Plate caption="같은 음량 변화를 쐐기 기호와 글자로 나란히 보여 줘요.">
        <Hairpins
          staffLabel="G까지 올라갔다 내려오는 아홉 음과 아래의 크레셴도·디미누엔도 기호"
          labels={{ hairpins: '쐐기 기호', words: '글자' }}
        />
      </Plate>
    </>
  ),

  diminuendo: () => (
    <>
      <p>
        이탈리아어로 “줄어들다”이며, decrescendo도 같은 뜻이에요. 여러 마디에 걸친 긴 디미누엔도는
        악구나 곡 전체를 마무리할 때 자주 쓰여요.
      </p>
      <Plate caption="같은 음량 변화를 쐐기 기호와 글자로 나란히 보여 줘요.">
        <Hairpins
          staffLabel="G까지 올라갔다 내려오는 아홉 음과 아래의 크레셴도·디미누엔도 기호"
          labels={{ hairpins: '쐐기 기호', words: '글자' }}
        />
      </Plate>
    </>
  ),

  legato: () => (
    <>
      <p>
        이탈리아어로 “묶인”이라는 뜻이에요. 다음 건반이 내려가는 순간 앞 건반을 떼어 소리가 끊어지지
        않게 이어 줘요. 이음줄이 끝나는 자리에서는 손목을 가볍게 들어 숨을 한 번 쉬어요.
      </p>
      <Plate caption="같은 선율을 레가토와 논 레가토로 비교해요. 직접 쳐 보면 음이 어떻게 이어졌는지 타임라인에 표시돼요.">
        <Articulation
          touches={['legato', 'nonLegato']}
          labels={TOUCHES}
          staffLabel="C에서 G까지 올라갔다 돌아오는 아홉 음, 이음줄이 있을 때와 없을 때"
        />
      </Plate>
    </>
  ),

  staccato: () => (
    <>
      <p>
        이탈리아어로 “떨어진”이라는 뜻이에요. 점은 소리 길이만 줄일 뿐 박은 그대로 유지하므로, 짧은
        빈틈 뒤에 다음 음이 제때 들어와요. 쐐기 모양의 스타카티시모(staccatissimo)는 훨씬 더 짧게
        끊어요.
      </p>
      <Plate caption="같은 선율을 스타카토와 테누토로 비교해요. 직접 쳐 보면 각 음을 얼마나 눌렀는지 타임라인에 표시돼요.">
        <Articulation
          touches={['staccato', 'tenuto']}
          labels={TOUCHES}
          staffLabel="C에서 G까지 올라갔다 돌아오는 아홉 음, 점이나 짧은 가로선이 붙은 모습"
        />
      </Plate>
    </>
  ),

  dolce: () => (
    <p>
      이탈리아어로 “달콤하게”예요. 음량뿐 아니라 음색을 가리키는 말로, 모서리가 없는 부드러운 터치로
      따뜻하게 울려요. 선율 첫머리에서 p와 함께 적히는 경우가 많아요.
    </p>
  ),

  cantabile: () => (
    <p>
      이탈리아어로 “노래할 수 있게”예요. 반주 위로 선율이 노래하듯 떠 있게 치라는 뜻이에요. 음을
      매끄럽게 잇고 가수가 숨 쉬듯 악구를 다듬으며, 반주 손은 한결 가볍게 눌러요. 쇼팽은 제자들에게
      위대한 성악가들의 노래를 들으라고 권했어요.
    </p>
  ),

  espressivo: () => (
    <p>
      악구가 본래 지닌 표정을 한층 더 살려 주라는 뜻이에요. 셈여림의 굴곡을 넓히고 음악이 기우는
      자리에는 시간을 살짝 더 주어요. 특정 악구나 독주 선율, 주제가 다시 돌아올 때 자주 쓰여요.
    </p>
  ),

  modifiers: () => (
    <>
      <p>꾸미는 말 앞뒤에 붙이며, 여러 개를 겹쳐 쓸 수도 있어요(poco più mosso: 조금 더 빠르게).</p>
      <Plate>
        <table className="term-table">
          <thead>
            <tr>
              <th scope="col">말</th>
              <th scope="col">뜻</th>
              <th scope="col">보기</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">molto</th>
              <td>매우, 크게</td>
              <td>molto rit.: 크게 점점 느리게</td>
            </tr>
            <tr>
              <th scope="row">poco</th>
              <td>조금</td>
              <td>poco cresc.: 조금씩 점점 세게</td>
            </tr>
            <tr>
              <th scope="row">poco a poco</th>
              <td>조금씩 차차</td>
              <td>poco a poco accel.: 차차 점점 빠르게</td>
            </tr>
            <tr>
              <th scope="row">più</th>
              <td>더</td>
              <td>più mosso: 더 움직임을 주어 빠르게</td>
            </tr>
            <tr>
              <th scope="row">meno</th>
              <td>덜</td>
              <td>meno mosso: 움직임을 줄여 느리게</td>
            </tr>
            <tr>
              <th scope="row">sempre</th>
              <td>항상, 계속</td>
              <td>sempre legato: 처음부터 끝까지 레가토로</td>
            </tr>
            <tr>
              <th scope="row">subito</th>
              <td>갑자기</td>
              <td>subito p: 갑자기 여리게</td>
            </tr>
            <tr>
              <th scope="row">non troppo</th>
              <td>지나치지 않게</td>
              <td>allegro ma non troppo: 빠르지만 지나치게 빠르지 않게</td>
            </tr>
          </tbody>
        </table>
      </Plate>
    </>
  ),
};

export default TEXTS;
