# dacapo

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) ·
한국어 · [Deutsch](README.de.md)

_Da capo_ — “처음부터”.

**악보를 읽고, 건반을 찾아요.** 흰 고양이 코치 루비와 함께 큰보표의 첫 음부터 한 곡을 끝까지 치는 것까지 연습해요.
MIDI 키보드, 컴퓨터 키보드, 화면 건반으로 연주할 수 있어요. dacapo는 무료 오픈 소스 앱이에요.
직접 동기화를 선택하기 전까지 연습 기록은 내 기기에만 저장돼요.

**[루비와 연주하기 →](https://playdacapo.com/?lang=ko)** 설치도 회원 가입도 필요 없어요.

[![그랜드 피아노에 앉은 루비와 악보를 보며 연주할 수 있는 화면 건반](docs/images/ruby-home-ko.webp)](https://playdacapo.com/?lang=ko)

## 먼저 세 음을 쳐 보세요

처음 홈 화면을 열면 **퀴즈 풀기**를 선택하고 악보에 나오는 음을 하나씩 쳐 보세요. 컴퓨터에서는 **D, G, A** 순서예요.
마지막 음을 맞히면 세 음이 함께 울리면서 C 메이저 화음이 돼요.

[건반 레슨](https://playdacapo.com/?lang=ko#/learn/keyboard)에서 **루비와 함께 연습하기**를 선택하세요.
막히면 **힌트 보기**를 눌러 보세요. 루비가 건반에 표시를 해 주고 직접 칠 때까지 기다려요.
악보 읽기 연습에서는 방금 친 음보다 높은지 낮은지도 알려 줘요. 연습 시간이 1분 쌓이면 홈에서 **Ruby**를 눌러 데이지를 달아 주세요.
루비를 쓰다듬으면 골골거리는 소리도 들을 수 있어요.

## 할 수 있는 것

- **악보 읽기**: 큰보표에 한 음씩 나오는 단계별 플래시 카드, 그리고 음정, 조표, 화음, 박자에 맞춰 두드리는 리듬, 처음 보는 짧은 곡 초견 연습. 모든 답의 시간을 재고 느린 음이 더 자주 나와요.
- **곡 연습**: 입문부터 약 그레이드 5까지의 퍼블릭 도메인 곡 40곡(그중 27곡은 검수된 운지 포함)과 내 MusicXML 가져오기. 기다리기 모드와 리듬 모드, 빨라진 마디 확인, 구간 반복, 한 손 연습, 빠르기 사다리, 암보 모드, 복습 일정을 지원해요.
- **스케일과 테크닉**: 모든 조의 스케일과 아르페지오(하농 손가락 번호 포함)와 원판 그대로의 하농 연습곡을 한 음씩 시간·음량·레가토의 고른 정도로 측정해요.
- **청음과 화성**: 귀로 구별하는 음정·화음·선율·리듬, 코드 기호 보고 치기, 모든 조의 코드 진행, 반주 위에서 즉흥 연주하기.
- **계획과 기록**: 15개 기초 레슨과 63개 용어 사전, 실시간 악보와 프레이즈 녹음이 되는 자유 연주 데스크, 내 기록으로 만든 오늘 계획, 약한 음 히트맵, 로컬 공유 카드를 지원하는 연습 기록, 링크나 QR 코드로 보내는 과제.

[리듬 연습 요약](docs/images/pieces-rhythm-sheet.webp), [약한 음 히트맵](docs/images/heatmap-staff.webp), [전체 기능 안내](docs/FEATURES.md)(영어)를 살펴보세요.

## 원칙

- **떨어지는 노트가 아니라 진짜 악보.** 인쇄된 악보를 읽는 연습에 집중해요. Verovio, VexFlow와 Bravura 글꼴로 악보를 그려요.
- **먼저 측정하고, 이유를 설명해요.** 연주 뒤 조언은 측정한 값을 바탕으로 규칙에 따라 만들고 이유를 함께 보여 줘요([docs/ADVICE.md](docs/ADVICE.md)). 어떤 모델에도 보내지 않아요.
- **데이터는 내 것이에요.** 브라우저(IndexedDB)에 저장되며 언제든 파일로 내보낼 수 있어요. 직접 로그인할 때만 내 기기끼리 동기화돼요([docs/SYNC.md](docs/SYNC.md)). 사이트는 쿠키 없이 방문 수만 세며 연습 기록을 몰래 밖으로 보내지 않아요.
- **오프라인 지원**: 한 번 열면 네트워크 없이도 쓸 수 있고([docs/OFFLINE.md](docs/OFFLINE.md)), CDN에서 아무것도 불러오지 않아요.
- **여섯 가지 언어**: English, 简体中文, 繁體中文, 日本語, 한국어, Deutsch마다 악보·건반 용어와 글꼴을 갖추고 있어요.

## 필요한 것

- **브라우저**: Web MIDI를 지원하는 컴퓨터의 Chrome 또는 Edge. 다른 브라우저에서도 컴퓨터 키보드나 화면 건반으로 연주할 수 있어요.
- **MIDI 키보드**: 추천하지만 필수는 아니에요. 88건반보다 작은 키보드도 설정 → 소리 → 내 키보드에서 맞출 수 있어요.
- **소리**: MIDI 출력이 있는 악기면 악기로 소리가 나고, 없으면 내장 샘플 그랜드 피아노(Salamander Grand Piano)가 연주해요. 블루투스 이어폰·헤드폰은 지연이 들쑥날쑥해 보정하기 어려우니 피하세요.

## 추천 앱

iPhone이나 iPad에서 별도의 메트로놈 앱을 쓰고 싶다면 App Store의
[Keeptime: Metronome](https://apps.apple.com/app/keeptime-metronome/id6832189111)을 써 보세요.
기계식 메트로놈을 닮은 진자가 있고, 오프라인에서도 작동하며 화면을 잠가도 계속 박자를 짚어요.

[Keeptime 알아보기](https://rubycat.co/products/keeptime/)

[![App Store에서 Keeptime 다운로드](public/badges/app-store-ko.svg)](https://apps.apple.com/app/keeptime-metronome/id6832189111)

## 현재 상태

버전 0.3.0. 배포된 변경 사항은 [CHANGELOG.md](CHANGELOG.md)에서 볼 수 있어요. 알려진 제한 사항:

- 터치 강도와 서스테인 페달 극성은 설정 → 소리에서 MIDI 키보드별로 보정할 수 있어요. 건반을 누르는 시간의 판정과 미보정 시 기본값은 아직 잠정 기준을 사용해요.
- 일본어, 한국어, 번체 중국어 번역은 원어민 검수를 기다리고 있으며, 독일어판의 추가 검수도 환영해요.
- Apple 앱([docs/APPLE.md](docs/APPLE.md))은 같은 코드로 빌드되며 아직 App Store에는 출시되지 않았어요.

버그 제보를 환영해요.

## 개발

Node.js 22.13 이상과 pnpm(버전은 `package.json`의 `packageManager`)이 필요해요.

```sh
pnpm install
pnpm dev
```

기준이 되는 설명은 영어 [README](README.md)예요. 기여 방법은 [CONTRIBUTING.md](CONTRIBUTING.md)(영어), 번역은
[docs/TRANSLATING.md](docs/TRANSLATING.md)를 보세요.

## 기여자

dacapo에 기여해 주신 모든 분들께 감사드립니다([전체 목록](https://github.com/ya-luotao/dacapo/graphs/contributors)):

- **[Martin Leitner-Ankerl](https://github.com/martinus)**(`martinus`) — 독일어판과 독일어 음이름, 긴 악보를 끝까지 그리도록 한 수정, MusicXML 가져오기 수정, Linux MIDI 출력 처리.
- **[Benedetto Marotta](https://github.com/b-marotta)**(`b-marotta`) — 세로가 좁은 가로 화면용 악보 읽기 레이아웃 개선과 다국어 README 스크린샷.
- **[Jacky](https://github.com/newbdez33)**(`newbdez33`) — 수동 건반 소리를 꺼도 레슨 시범 연주가 나오도록 수정.

## 라이선스

[MIT](LICENSE). 서드파티 소프트웨어, 글꼴, 악보의 라이선스는 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)에 있어요.
