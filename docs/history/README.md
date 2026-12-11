# 🇰🇷 한국사 만화 — 어린이 한국사 만화 웹앱

아이들이 매일 한 편씩 읽는 세로 스크롤 한국사 만화입니다.
고조선부터 근현대까지 시대 순서로, 하루 12컷씩 이어서 올리는 것을 목표로 만들었어요.

- 주소: https://whykiki7982-cloud.github.io/Recipe/history/
- 홈 화면에 추가하면 앱처럼 열립니다 (PWA).

## 지금 들어 있는 회차

| 회차 | 제목 | 컷 | 파일 |
|---|---|---|---|
| 1화 | 단군왕검과 하늘 아래 첫 나라, 고조선 | 12컷 | `ep01/panel01.webp` ~ `panel12.webp` |
| 2화 | 위만 조선과 철기 시대, 그리고 여러 나라의 성장 | 12컷 | `ep02/panel01.webp` ~ `panel12.webp` |
| 3화 | 고구려·백제·신라, 삼국이 열리다 | 12컷 | `ep03/panel01.webp` ~ `panel12.webp` |
| 4화 | 광개토대왕과 근초고왕, 삼국이 맞붙다 | 12컷 | `ep04/panel01.webp` ~ `panel12.webp` |
| 5화 | 삼국의 치열한 다툼과 신라의 성장 | 14컷 | `ep05/panel01.webp` ~ `panel14.webp` |
| 6화 | 을지문덕과 살수대전 | 14컷 | `ep06/panel01.webp` ~ `panel14.webp` |
| 7화 | 연개소문과 안시성 싸움 | 14컷 | `ep07/panel01.webp` ~ `panel14.webp` |
| 8화 | 신라의 외교와 나당동맹, 황산벌 싸움 | 14컷 | `ep08/panel01.webp` ~ `panel14.webp` |
| 9화 | 나당전쟁과 삼국 통일 | 14컷 | `ep09/panel01.webp` ~ `panel14.webp` |
| 10화 | 발해와 통일 신라의 새 살림 | 14컷 | `ep10/panel01.webp` ~ `panel14.webp` |
| 11화 | 바다를 연 장보고와 흔들리는 신라 | 14컷 | `ep11/panel01.webp` ~ `panel14.webp` |
| 12화 | 후삼국과 고려의 탄생 | 14컷 | `ep12/panel01.webp` ~ `panel14.webp` |

각 회차 맨 아래에 **🎯 오늘의 한국사 퀴즈**(객관식 2문제)가 들어 있습니다.

## 화면 다섯 개

| 탭 | 무엇을 보여 주나요 |
|---|---|
| 📖 만화 | 회차를 한 컷씩 읽는 화면. 말풍선·해설·💡알아두기, 책갈피, 글씨 크게, 회차 목록 |
| 📚 인물 | 지금까지 등장한 인물 카드 — 시대별 필터(전체/고조선/삼국시대/고려/조선/근현대), 카드를 누르면 별칭·시대·대표 유물·이야기·인연이 담긴 상세 카드 |
| 🕸️ 관계도 | 인물 초상화를 노드로 놓은 드라마식 관계도 — 가족(금색)·부부(주황)·건국(갈색 점선)·다툼(빨강 점선), 노드를 누르면 인물 카드 |
| 🗺️ 지도 | 한반도와 만주가 담긴 옛 지도 SVG. 태백산 신단수·아사달·요동·한강·경주·제주 핀을 누르면 **옛 이름 / 지금 위치 / 이곳의 이야기**가 열림 |
| 🏺 유물 | 시대별 대표 유물 카드. 회차가 올라오면 그 시대 유물이 하나씩 **해금**됨. 카드마다 유물 그림·이름·시대·등장 회차·누가/무엇에 썼나·**📍 지금 볼 수 있는 곳** |

모든 화면이 **회차가 진행될수록 자동으로 자랍니다.** `characters-data.js` 의 `appearEp` 값이 지금까지 올라온 회차보다 크면 화면에 나오지 않고, 그 회차가 올라오는 순간 나타나요. (아직 안 나온 시대는 필터에 `🔒` 로 표시되고, 인물 화면에는 "곧 등장" 카드가 붙습니다.)

## 📌 사실 고증 원칙 (꼭 지켜 주세요)

이 앱은 아이들이 역사를 처음 만나는 곳이라, **꾸미거나 과장하지 않고 사실에 맞게** 씁니다.

1. **신화·전설은 '옛이야기'라고 밝힙니다.** 환인·환웅·웅녀 이야기는 『삼국유사』에 전해지는 **건국 신화**예요. 실제 있었던 일처럼 쓰지 않고, "옛이야기에는 ~라고 전해요"처럼 씁니다. 만화 위쪽 파란 상자(신화 안내)와 각 컷의 💡 표시가 이 역할을 해요.
2. **유물·기록으로 확인되는 것은 따로 구분합니다.** 고조선이 실제로 있었다는 것은 비파형 동검·고인돌·미송리식 토기 같은 유물로 확인돼요. 문장에서 "기록에는", "유물로는" 같은 말로 구분해 주세요.
3. **확실하지 않은 것은 확실하지 않다고 씁니다.** 예) 아사달의 위치 — "지금의 평양 근처로 보는 견해가 많아요 (요동 지역으로 보는 견해도 있어요)". 예) 건국 연도 — "옛 기록에는 기원전 2333년이라고 적혀 있어요".
4. **중국풍·일본풍 요소를 넣지 않습니다.** 복식(상투, 흰 저고리, 도포, 치마), 건축(초가·목책·기와), 유물은 한국 사료에 맞게.
5. 유물의 **전시 장소는 바뀔 수 있어요.** 방문 전 박물관 홈페이지를 확인하라는 안내(`whereNote`)를 함께 적습니다.

## 새 회차 올리는 방법 (약 20분)

### 1) 그림 준비 — `ep02/` 폴더

`ep02/` 폴더를 만들고 컷 그림을 `panel01.webp`, `panel02.webp` … 순서로 12장 넣습니다.
(1024×1536 세로, WebP 품질 82 정도면 한 장에 250~400KB예요.)

이미지는 `images` 명령으로 만들 수 있어요:

```bash
images "Chibi Korean children's comic panel, hand-painted oil-pastel and gouache texture on warm cream paper, big heads and tiny bodies, huge sparkly eyes, warm glowing light, ancient Korean Three Kingdoms period, Korean traditional clothing and wooden architecture only, no Chinese or Japanese elements, vertical composition, no text, no letters, no speech bubbles. Scene: ..." \
  --out family-talk-deploy/docs/history/ep02/panel01.webp
```

> ⚠️ `images` 결과가 PNG로 저장될 때가 있어요. 확장자만 `.webp` 로 바꾸면 브라우저가 못 읽습니다. 아래처럼 진짜 WebP로 바꿔 주세요.
> ```bash
> python3 -c "from PIL import Image; im=Image.open('panel01.webp').convert('RGB'); im.save('panel01.webp','WEBP',quality=82,method=6)"
> ```

### 2) 이야기 쓰기 — `episodes-data.js`

`episodes` 배열 맨 끝에 회차 객체를 하나 복사해 붙이고 `no`, `volume`, `arc`, `title`, `subtitle`, `date`, `minutes`, `panels`, `people`, `quiz`, `next` 를 채웁니다.

- `panels[].narration` : 컷 아래에 들어가는 해설 (두세 문장)
- `panels[].bubbles[]` : 말풍선 — `{ who: "고구려 소수림왕", text: "대사" }` (`side: "right"` 를 주면 오른쪽 정렬)
- `panels[].note` : 있으면 💡 알아두기 상자가 붙습니다 (고증 보충에 꼭 활용하세요)
- `people` : 오늘의 인물 돋보기 3명 (`characters-data.js` 의 `name` 과 똑같이 쓰면 초상화가 자동으로 붙어요)
- `next` : 다음 화 예고
- 말풍선 이름표 색은 `cast` 에 `"이름": { color, soft, tag }` 를 추가하면 정해집니다.

### 3) 🎯 퀴즈 2문제 넣기

회차 객체 안, `people` 과 `next` 사이에 `quiz` 배열을 더합니다.

```js
quiz: [
  {
    q: "곰과 호랑이가 동굴에서 먹은 것은 무엇인가요?",
    options: ["쑥과 마늘", "밥과 나물", "사과와 배", "물과 꿀"],  // 보기 4개
    answer: 0,                                                  // ★ 0부터 시작: 첫 번째 보기가 정답
    explain: "환웅이 준 쑥 한 다발과 마늘 스무 개를 먹으며 백 날을 견뎌야 했어요."
  },
  { q: "...", options: ["보기1", "보기2", "보기3", "보기4"], answer: 1, explain: "..." }
]
```

- `q` 는 그 화를 읽었으면 풀 수 있는 문제로, `explain` 은 정답을 고르면 바로 뜨는 한 줄 해설입니다.
- 틀리면 「다시 골라 보세요」 안내가 뜨고 다른 보기를 다시 고를 수 있어요. 2문제를 다 맞히면 **「🎉 오늘의 한국사 박사!」** 배지가 나타나고, 푼 상태는 기기(`localStorage` `history:v1` 의 `quiz`)에 저장됩니다.
- `quiz` 가 없는 회차는 퀴즈 칸이 나오지 않아요.

### 4) 인물 추가 — `characters-data.js`

`characters` 배열에 인물 객체를 하나 추가합니다.

```js
{
  id: "soosurim",                 // 영문 소문자 (관계도·링크에 쓰여요)
  name: "소수림왕",               // 화면에 보이는 이름
  alias: "불교를 받아들인 임금",   // 이름 아래 작은 글씨
  era: "three",                   // eras 의 id (gojoseon/three/goryeo/joseon/modern)
  role: "고구려의 임금",
  tag: "임금",
  appearEp: 2,                    // ★ 이 회차가 올라오면 자동으로 열립니다
  portrait: "portraits/soosurim.webp",
  heritage: "광개토대왕릉비",      // 대표 유물 (카드의 '대표 유물' 칸)
  quote: "…",
  desc: "카드에 보이는 한 줄 설명",
  story: "상세 카드의 이야기 (4~6문장)",
  layout: { x: 50, y: 30 }        // 관계도에서 놓일 자리 (가로 %, 세로 %)
},
```

관계도에는 `relations` 에 줄을 추가합니다.

```js
{ from: "soosurim", to: "gwanggaeto", label: "할아버지와 손자", kind: "kin",
  appearEp: 2, say: "관계 설명 한 줄", labelAt: { x: 50, y: 45 } }
```

- `kind` 는 `kin`(가족·금색) / `bond`(부부·주황) / `nation`(건국·갈색 점선) 중 하나.
- `graphOnly: true` 를 주면 **관계도에만** 나오고 인물 카드 숫자에는 들어가지 않아요 (환인·고조선처럼 사람이 아닌 노드에 사용).
- 초상화 규격: 512×512 정사각, 얼굴이 가운데 오게. `portraits/` 폴더에 넣으세요.

### 5) 지도에 장소 추가 — `map-data.js`

```js
{
  id: "guknaeseong",
  name: "국내성",
  now: "지금의 중국 지린성 지안 (압록강 북쪽)",
  kind: "capital",              // myth | capital | land | later
  x: 60, y: 30,                 // 지도 그림 안에서의 위치 (가로 %, 세로 %)
  story: "고구려가 두 번째로 도읍을 정한 곳이에요 …"
}
```

- 핀의 위치는 `x`,`y` 퍼센트로 정해집니다. 지도 그림 자체(SVG)는 `index.html` 의 `<svg id="mapSvg">` 안에 있어요.
- 새 시대의 지도가 필요하면 SVG의 `path`(육지)·산맥·강을 그 시대에 맞게 고쳐 주세요.

### 6) 유물 추가 — `artifacts-data.js`

```js
{
  id: "gwanggaeto-stele",
  name: "광개토대왕릉비",
  era: "three", eraName: "삼국시대",
  period: "삼국시대",
  ep: 2,                         // ★ 이 회차가 올라오면 카드가 열립니다
  img: "artifacts/gwanggaeto-stele.webp",
  madeBy: "고구려 사람들 (아들 장수왕 때 세웠어요)",
  purpose: "광개토대왕의 업적을 기리고 후손에게 알리기 위해 세운 비석이에요.",
  story: "어린이 눈높이 설명 3~5문장",
  where: "국립중앙박물관 · 고구려실 (서울 용산)",   // ★ 실제 전시관/박물관
  whereNote: "관람 팁 (선택)",
  tags: ["삼국시대", "비석"]
}
```

유물 그림은 **깔끔한 박물관 도록 느낌**으로 만드세요 (7~8단계 참고):

```bash
images "Clean museum object illustration for a children's history card: a tall Korean stone stele …, plain warm cream paper background, soft light, hand-painted gouache rendering, no text, no letters, no people, square composition, object centered" \
  --out family-talk-deploy/docs/history/artifacts/gwanggaeto-stele.webp
```

> 📍 `where` 에는 **지금 실제로 볼 수 있는 곳**을 적어 주세요. (예: `국립중앙박물관 고조선실(서울 용산)`, `강화 부근리 고인돌`, `경주 국립경주박물관`) 전시 위치는 바뀔 수 있으니 `whereNote` 에 "방문 전 홈페이지 확인" 안내를 함께 넣는 것이 좋아요.

### 7) 캐시 갱신 — `sw.js`

- 첫 줄 `var CACHE = 'history-2026-11-30-1';` 의 날짜·번호를 새 값으로 바꿉니다. (예: `history-2026-12-02-2`)
- `CORE` 에 새 인물 초상화·유물 그림을, 아래쪽에 새 회차 그림 목록(`EP2`)을 추가합니다.

```js
var EP2 = [];
for (var i = 1; i <= 12; i++) {
  EP2.push('./ep02/panel' + (i < 10 ? '0' + i : i) + '.webp');
}
var ASSETS = CORE.concat(EP1).concat(EP2);
```

### 8) 올리기

```bash
git add docs/history && git commit -m "한국사 만화 2화: 여러 나라가 꽃피운 고대" && git push
```

몇 분 뒤 GitHub Pages가 새로 빌드되면 바로 볼 수 있어요.
> 앱을 열면 **가장 최근 화**가 먼저 열리고, ☰ 회차 목록에서 지난 화로 돌아갈 수 있어요.

## 폴더 구조

```
docs/history/
├── index.html            화면 5개(만화·인물·관계도·지도·유물) + 지도 SVG
├── episodes-data.js      회차(컷·말풍선·퀴즈·다음 화 예고)
├── characters-data.js    인물·시대·관계도
├── map-data.js           지도 핀(옛 이름·지금 위치·이야기)
├── artifacts-data.js     유물 도감(그림·시대·해금 회차·전시 장소)
├── cover.webp            표지 (1536×1024)
├── icon-180/192/512.png  앱 아이콘 (+ icon-512-maskable.png)
├── ep01/panel01~12.webp  1화 컷 그림 (1024×1536)
├── ep02/panel01~12.webp  2화 컷 그림 (1024×1536)
├── ep03/panel01~12.webp  3화 컷 그림 (1024×1536) · cover.webp 3화 표지
├── ep04/panel01~12.webp  4화 컷 그림 (1024×1536) · cover.webp 4화 표지
├── ep05/panel01~14.webp  5화 컷 그림 (1024×1536) · cover.webp 5화 표지
├── ep06/panel01~14.webp  6화 컷 그림 (1024×1536) · cover.webp 6화 표지
├── ep07/panel01~14.webp  7화 컷 그림 (1024×1536) · cover.webp 7화 표지
├── ep08/panel01~14.webp  8화 컷 그림 (1024×1536) · cover.webp 8화 표지
├── ep09/panel01~14.webp  9화 컷 그림 (1024×1536) · cover.webp 9화 표지
├── ep10/panel01~14.webp  10화 컷 그림 (1024×1536) · cover.webp 10화 표지
├── ep11/panel01~14.webp  11화 컷 그림 (1024×1536) · cover.webp 11화 표지
├── ep12/panel01~14.webp  12화 컷 그림 (1024×1536) · cover.webp 12화 표지
├── portraits/            인물 초상화 (512×512)
├── artifacts/            유물 그림 (720×720)
├── manifest.json         PWA 설정
└── sw.js                 오프라인 캐시
```
