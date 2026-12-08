/* ============================================================
   어린이 한국사 만화 — 인물 백과 & 관계도 데이터 (characters-data.js)
   ------------------------------------------------------------
   ▶ 새 화에 인물이 나오면 여기만 고치면 됩니다 (5분!)
     1) characters 배열에 인물 객체를 하나 추가
          id, name, alias, era, role, tag, appearEp,
          portrait(portraits/xxx.webp), heritage, quote, desc, story,
          layout:{x,y}  ← 관계도에서 놓일 자리 (가로 %, 세로 %)
     2) relations 배열에 관계를 추가
          from, to, label, kind(kin|bond|nation|rival), appearEp, say, labelAt
     3) sw.js 캐시 이름을 올리면 끝!
   ▶ appearEp 보다 회차가 작으면 화면에 나오지 않아요.
     (연재가 진행되면 자동으로 하나씩 열립니다)
   ▶ graphOnly: true 인 인물은 관계도에만 나오고 백과 카드에는 세지 않아요.
   ============================================================ */

window.HISTORY_CHAR = {
  updated: "2026-12-09",

  /* ---------- 시대 ---------- */
  eras: [
    { id: "gojoseon", name: "고조선",  short: "고조선", color: "#A5703C", soft: "#FBEECB", ink: "#7A4E12", chip: true, appearEp: 1 },
    { id: "three",    name: "삼국시대", short: "삼국",   color: "#3E7C5A", soft: "#E7F2E9", ink: "#2F6B4C", chip: true, appearEp: 2, hint: "2화에서 부여·고구려·삼한, 3화에서 삼국의 건국이 나와요" },
    { id: "goryeo",   name: "고려",    short: "고려",   color: "#2E5E8C", soft: "#E4ECF6", ink: "#24507A", chip: true, appearEp: 9, hint: "고려는 훗날의 이야기예요" },
    { id: "joseon",   name: "조선",    short: "조선",   color: "#8A63A8", soft: "#F1E6F7", ink: "#6F4C8C", chip: true, appearEp: 15, hint: "조선은 훗날의 이야기예요" },
    { id: "modern",   name: "근현대",  short: "근현대", color: "#A03B3B", soft: "#F8E0E0", ink: "#8A2F2F", chip: true, appearEp: 25, hint: "근현대는 훗날의 이야기예요" }
  ],

  /* ---------- 관계 색깔 ---------- */
  kinds: {
    kin:    { name: "가족",  color: "#C79A2E", soft: "#FBF0D2", dash: "" },
    bond:   { name: "부부",  color: "#C2694B", soft: "#FCEAE2", dash: "" },
    nation: { name: "건국",  color: "#A5703C", soft: "#FBEECB", dash: "7 6" },
    rival:  { name: "다툼",  color: "#A03B3B", soft: "#F8E0E0", dash: "4 5" },
    ally:   { name: "동맹",  color: "#2E6E8C", soft: "#E2EFF6", dash: "10 6" }
  },

  /* ---------- 인물 ---------- */
  characters: [
    {
      id: "hwanin",
      name: "환인",
      alias: "하늘 나라의 임금",
      era: "gojoseon",
      role: "하늘 나라를 다스린 임금",
      tag: "하늘 임금",
      appearEp: 1,
      graphOnly: true,
      emoji: "☀️",
      heritage: "—",
      quote: "환웅아, 내려가서 사람들을 널리 이롭게 하여라.",
      desc: "옛이야기에 나오는 하늘 나라의 임금님이에요.",
      story: "『삼국유사』의 건국 이야기에 나오는 하늘 나라의 임금님이에요. 아들 환웅에게 세상을 널리 이롭게 하라고 하늘 아래로 보냈답니다. 신화 속 인물이라 실제로 있었는지는 알 수 없어요.",
      layout: { x: 50, y: 1.1 }
    },
    {
      id: "hwanung",
      name: "환웅",
      alias: "하늘의 아들",
      era: "gojoseon",
      role: "하늘에서 내려온 이",
      tag: "환인의 아들",
      appearEp: 1,
      portrait: "portraits/hwanung.webp",
      heritage: "신단수 · 신시",
      quote: "사람들이 더 나은 세상을 만들도록 돕겠습니다.",
      desc: "환인의 아들. 바람·비·구름을 다스리는 세 신하와 함께 태백산으로 내려왔어요.",
      story: "하늘 나라 임금 환인의 아들로, 풍백·우사·운사를 데리고 태백산(지금의 백두산) 신단수 아래에 내려와 '신시'를 열었어요. 사람들의 일을 살피며 널리 인간을 이롭게 하려 했지요. 곰과 호랑이가 사람이 되도록 시험한 것도 환웅이었답니다.",
      layout: { x: 24, y: 6.4 }
    },
    {
      id: "ungnyeo",
      name: "웅녀",
      alias: "단군의 어머니",
      era: "gojoseon",
      role: "곰에서 태어난 여인",
      tag: "단군의 어머니",
      appearEp: 1,
      portrait: "portraits/ungnyeo.webp",
      heritage: "쑥과 마늘",
      quote: "저에게도 아이를 주세요…",
      desc: "쑥과 마늘만 먹으며 백 날을 견뎌 사람이 되었어요.",
      story: "호랑이와 함께 사람이 되려고 동굴에 들어갔어요. 호랑이는 견디지 못하고 뛰쳐나갔지만 웅녀가 된 곰은 끝까지 견뎌 냈지요. 신단수 아래에서 아이를 갖게 해 달라고 빌었고, 환웅과 함께 단군왕검을 낳았답니다.",
      layout: { x: 76, y: 6.4 }
    },
    {
      id: "dangun",
      name: "단군왕검",
      alias: "왕검",
      era: "gojoseon",
      role: "고조선의 첫 임금",
      tag: "첫 임금",
      appearEp: 1,
      portrait: "portraits/dangun.webp",
      heritage: "비파형 동검",
      quote: "이 땅에 나라를 세우겠다. 이름은 '조선'이라 하자.",
      desc: "아사달에 도읍을 정하고 우리 겨레의 첫 나라 고조선을 세웠어요.",
      story: "옛 기록에는 기원전 2333년에 아사달에 도읍을 정하고 고조선을 세웠다고 전해요. 여덟 조항의 법을 만들어 사람의 목숨을 가장 귀하게 여겼고, 나라를 다스리며 백성을 살폈답니다. '단군'은 임금, '왕검'은 이름을 뜻해요.",
      layout: { x: 50, y: 11.6 }
    },
    {
      id: "junwang",
      name: "준왕",
      alias: "위만에게 왕위를 내준 임금",
      era: "gojoseon",
      role: "고조선의 마지막 임금",
      tag: "고조선의 임금",
      appearEp: 2,
      portrait: "portraits/junwang.webp",
      heritage: "—",
      quote: "나는 남쪽으로 가겠다. 백성들이 다치지 않게 하게.",
      desc: "위만에게 서쪽 땅을 맡겼다가, 도읍까지 내주고 남쪽으로 내려간 임금이에요.",
      story: "『위략』에 따르면 준왕은 망명해 온 위만을 믿고 서쪽 변경을 지키게 했어요. 그러나 위만이 '한나라 군대가 온다'고 속여 도읍으로 들어와 공격하자 싸움에서 이기지 못하고 남쪽으로 내려갔답니다. 준왕이 남쪽 한(韓) 땅에서 왕이 되었다는 이야기도 전해져요.",
      layout: { x: 18, y: 16.9 }
    },
    {
      id: "wiman",
      name: "위만",
      alias: "위만 조선을 연 사람",
      era: "gojoseon",
      role: "고조선의 왕이 된 연나라 사람",
      tag: "위만 조선",
      appearEp: 2,
      portrait: "portraits/wiman.webp",
      heritage: "중계 무역",
      quote: "한나라와 여러 나라 사이의 길목은 우리가 맡겠다.",
      desc: "연나라에서 무리 1,000여 명을 이끌고 와 조선의 왕이 되었어요.",
      story: "옛 연나라 사람인 위만은 나라가 어지러워지자 무리 1,000여 명을 이끌고 동쪽으로 왔어요. 고조선의 서쪽 변경에 머물며 힘을 키운 뒤 왕이 되었지요. 한나라의 '바깥 신하'가 되어 진번·임둔을 복속시키고, 중계 무역으로 나라를 부강하게 만들었답니다.",
      layout: { x: 50, y: 16.9 }
    },
    {
      id: "hanwudi",
      name: "한무제",
      alias: "조선을 공격한 한나라 황제",
      era: "gojoseon",
      role: "한나라의 황제 (기원전 141~87년)",
      tag: "한나라",
      appearEp: 2,
      graphOnly: true,
      portrait: "portraits/hanwudi.webp",
      heritage: "한군현",
      quote: "조선이 우리 길을 막으니, 쳐들어가라.",
      desc: "기원전 109년 조선을 공격한 한나라의 황제예요.",
      story: "중국 한나라의 황제로, 기원전 109년 조선을 공격해 1년 넘는 전쟁 끝에 기원전 108년 위만 조선을 무너뜨렸어요. 그리고 그 땅에 낙랑·임둔·진번·현도 네 개의 군을 두었답니다. 그는 고조선 사람이 아니라, 고조선을 공격한 이웃 나라의 임금이에요.",
      layout: { x: 14, y: 22.0 }
    },
    {
      id: "ugeo",
      name: "우거왕",
      alias: "왕검성에서 끝까지 싸운 임금",
      era: "gojoseon",
      role: "위만 조선의 마지막 왕",
      tag: "마지막 왕",
      appearEp: 2,
      portrait: "portraits/ugeo.webp",
      heritage: "왕검성",
      quote: "우리 땅은 우리가 지킨다. 물러서지 마라!",
      desc: "위만의 손자. 왕검성에서 1년 넘게 한나라 군대에 맞섰어요.",
      story: "위만의 손자로 위만 조선의 마지막 왕이에요. 한나라에 들어가는 길을 막아 갈등이 커졌고, 기원전 109년 한 무제의 공격을 받았어요. 왕검성에서 1년 넘게 버텼지만, 성안 대신들이 등을 돌려 그를 죽이고 항복하면서 나라가 무너졌답니다.",
      layout: { x: 50, y: 22.0 }
    },
    {
      id: "gojoseon",
      name: "고조선",
      alias: "우리 겨레의 첫 나라",
      era: "gojoseon",
      role: "우리 겨레의 첫 나라",
      tag: "첫 나라",
      appearEp: 1,
      graphOnly: true,
      emoji: "🏺",
      heritage: "비파형 동검 · 고인돌",
      quote: "하늘 아래 첫 나라, 고조선.",
      desc: "기원전 108년까지 1000년 넘게 이어진 우리 겨레의 첫 나라예요.",
      story: "만주와 한반도 북쪽에 걸쳐 있던 우리 겨레의 첫 나라예요. 청동기 문화를 바탕으로 비파형 동검과 고인돌을 남겼고, 여덟 조항의 법이 있었어요. 기원전 108년 한나라의 공격으로 무너졌답니다.",
      layout: { x: 86, y: 16.9 }
    },
    {
      id: "jumong",
      name: "주몽",
      alias: "고구려를 세운 임금 (동명성왕)",
      era: "three",
      role: "고구려의 첫 임금 (기원전 37년 건국)",
      tag: "고구려 건국",
      appearEp: 3,
      portrait: "portraits/jumong.webp",
      heritage: "광개토대왕릉비",
      quote: "이 땅에 나라를 세우겠다. 이름은 고구려라 하자!",
      desc: "부여를 떠나 졸본에 고구려를 세웠어요. 훗날 동명성왕이라 불렸답니다.",
      story: "옛이야기에는 하백의 딸 유화가 낳은 알에서 태어났고, 활을 잘 쏘아 '주몽'이라는 이름을 얻었다고 전해요. 부여의 왕자들에게 시기를 받아 오이·마리·협보 세 벗과 부여를 떠나 졸본에 이르러 기원전 37년 고구려를 세웠답니다. 광개토대왕릉비에는 '천제의 아들, 하백의 딸 사이에서 났다'고 새겨져 있어요.",
      layout: { x: 36, y: 27.9 }
    },
    {
      id: "onjo",
      name: "온조",
      alias: "백제를 세운 임금",
      era: "three",
      role: "백제의 첫 임금 (기원전 18년 건국)",
      tag: "백제 건국",
      appearEp: 3,
      portrait: "portraits/onjo.webp",
      heritage: "위례성",
      quote: "이곳 위례성에 도읍을 정하겠다. 백성과 함께 나라를 이루자.",
      desc: "한강 남쪽 위례성에 백제를 세웠어요. 처음 나라 이름은 '십제'였습니다.",
      story: "『삼국사기』에는 주몽의 아들로, 형 비류와 함께 어머니를 모시고 남쪽으로 내려왔다고 전해요. 비류는 미추홀(지금의 인천으로 보는 견해가 많아요)로, 온조는 한강 남쪽 위례성으로 가서 나라를 세웠지요. 열 명의 신하와 함께 세운 나라라 처음에는 '십제'라 했고, 백성이 기뻐하며 따르자 '백제'로 고쳤답니다. 다만 온조의 아버지를 우태라고 적은 기록도 있어요.",
      layout: { x: 10, y: 27.9 }
    },
    {
      id: "hyeokgeose",
      name: "박혁거세",
      alias: "신라를 세운 임금",
      era: "three",
      role: "신라의 첫 임금 (기원전 57년 건국)",
      tag: "신라 건국",
      appearEp: 3,
      portrait: "portraits/hyeokgeose.webp",
      heritage: "나정",
      quote: "여섯 마을이 힘을 모아 좋은 나라를 만들겠습니다.",
      desc: "나정 우물가의 알에서 태어나 여섯 마을의 임금이 되었어요.",
      story: "옛이야기에 따르면 진한 여섯 마을의 촌장들이 임금을 정하려던 날, 나정 우물가에 흰 말이 무릎을 꿇고 있었고 그 자리에 자줏빛 큰 알이 있었어요. 알에서 태어난 아이는 열세 살에 임금이 되어 서라벌을 열었고, 같은 날 알영 우물가에서 태어난 알영이 왕비가 되었답니다. '혁거세'는 '세상을 밝히는 임금'이라는 뜻으로 보는 견해도 있어요.",
      layout: { x: 62, y: 27.9 }
    },
    {
      id: "suro",
      name: "김수로",
      alias: "금관가야를 세운 임금",
      era: "three",
      role: "금관가야(가락국)의 첫 임금",
      tag: "가야 건국",
      appearEp: 3,
      portrait: "portraits/suro.webp",
      heritage: "구지봉",
      quote: "이 땅에 가락국을 세우겠다.",
      desc: "구지봉에 내려온 금빛 알에서 태어나 가락국을 세웠다고 전해져요.",
      story: "『삼국유사』에 실린 「가락국기」에 따르면, 김해의 아홉 어른(구간)이 구지봉에서 노래하고 춤추자 하늘에서 금빛 상자가 내려왔고 그 안의 여섯 알에서 여섯 아이가 태어났어요. 그중 수로가 대가락(가야)의 임금이 되었다고 전해요. 가야는 철이 많아 낙랑과 왜에까지 쇠를 팔았고, 여러 작은 나라가 모인 연맹이었답니다.",
      layout: { x: 87, y: 27.9 }
    },
    {
      id: "geunchogo",
      name: "근초고왕",
      alias: "백제의 전성기를 연 임금",
      era: "three",
      role: "백제의 임금 (재위 346~375년)",
      tag: "백제 전성기",
      appearEp: 4,
      portrait: "portraits/geunchogo.webp",
      heritage: "칠지도",
      quote: "여러 마을의 어른들, 이제 우리는 한 나라로 힘을 모읍시다.",
      desc: "마한을 아우르고 평양성까지 쳐들어가 백제를 크게 키운 임금이에요.",
      story: "4세기 후반 백제를 이끈 임금이에요. 369년 한강 이남의 마한 여러 나라를 아우르고 가야 지역에도 손을 뻗었으며, 바다 건너 요서·산둥 지방과 왜에도 사람을 보내 교류했어요. 371년에는 고구려의 도읍 평양성을 공격해 고국원왕을 전사시켰고, 375년에는 박사 고흥에게 나라의 역사서 『서기』를 짓게 했답니다. 다만 백제가 요서 지방을 실제로 다스렸는지는 학계에서 견해가 갈려요.",
      layout: { x: 10, y: 39.5 }
    },
    {
      id: "sosurim",
      name: "소수림왕",
      alias: "고구려를 다시 세운 임금",
      era: "three",
      role: "고구려의 임금 (재위 371~384년)",
      tag: "고구려 중흥",
      appearEp: 4,
      portrait: "portraits/sosurim.webp",
      heritage: "태학 · 율령",
      quote: "이제 나라를 다스리는 법을 글로 정하겠다.",
      desc: "아버지를 잃은 뒤 율령·태학·불교로 고구려의 틀을 바로 세웠어요.",
      story: "고국원왕의 아들로, 371년 평양성에서 아버지가 전사한 뒤 고구려를 이어받았어요. 372년에 율령을 반포해 나라의 법과 제도를 갖추고, 태학을 세워 귀족의 자제를 가르쳤으며, 중국에서 온 순도가 전한 불교를 나라의 가르침으로 인정했답니다. 이렇게 다진 힘이 훗날 아우 고국양왕의 아들인 광개토대왕 때 큰 나라로 이어졌어요.",
      layout: { x: 36, y: 38.3 }
    },
    {
      id: "gwanggaeto",
      name: "광개토대왕",
      alias: "만주 벌판을 넓힌 대왕",
      era: "three",
      role: "고구려의 임금 (재위 391~412년)",
      tag: "영토 확장",
      appearEp: 4,
      portrait: "portraits/gwanggaeto.webp",
      heritage: "광개토대왕릉비",
      quote: "올해부터는 큰 임금의 세상, 영락이다!",
      desc: "영락 연호를 세우고 고구려를 만주와 한반도에 걸친 큰 나라로 넓혔어요.",
      story: "이름은 담덕, 고국양왕의 아들이에요. 391년 왕이 되어 '영락'이라는 연호를 세우고 392년에는 백제를, 395년에는 거란을 쳤으며, 396년에는 백제의 한성까지 밀고 들어가 아신왕을 굴복시켰어요. 400년에는 왜의 공격을 받은 신라를 도우려 보병과 기병 5만을 보냈고, 404년에는 왜 군을 물리쳤답니다. 이 업적은 아들 장수왕이 414년에 세운 광개토대왕릉비에 자세히 새겨져 있어요.",
      layout: { x: 36, y: 42.9 }
    },
    {
      id: "jangsu",
      name: "장수왕",
      alias: "평양으로 도읍을 옮긴 임금",
      era: "three",
      role: "고구려의 임금 (재위 413~491년)",
      tag: "남하 정책",
      appearEp: 4,
      portrait: "portraits/jangsu.webp",
      heritage: "평양성",
      quote: "남쪽을 향해 나라의 힘을 모으겠다.",
      desc: "414년 광개토대왕릉비를 세우고 427년 평양으로 도읍을 옮겼어요.",
      story: "광개토대왕의 아들로, 78년 동안 고구려를 다스린 오래 산 임금이에요. 414년 아버지의 업적을 기리는 광개토대왕릉비를 세웠고, 427년에는 도읍을 국내성에서 평양성으로 옮겨 남쪽으로 힘을 뻗는 남하 정책을 시작했어요. 475년에는 백제의 한성을 함락시켜 백제가 웅진으로 도읍을 옮기게 했답니다.",
      layout: { x: 36, y: 47.6 }
    },
    {
      id: "goguryeo",
      name: "고구려",
      alias: "압록강 중류에서 일어난 나라",
      era: "three",
      role: "삼국 중 하나",
      tag: "나라",
      appearEp: 3,
      graphOnly: true,
      emoji: "🏔️",
      heritage: "광개토대왕릉비",
      quote: "높은 성의 나라, 고구려.",
      desc: "주몽이 세운 나라로, 태조왕·고국천왕 때 힘을 키웠어요.",
      story: "압록강 중류의 산과 강이 많은 땅에서 일어난 나라예요. 다섯 부족이 힘을 모아 나라를 이루었고, 태조왕 때 옥저를 정복하며 커졌어요. 고국천왕은 진대법을 만들어 백성을 돌보았지요. 훗날 광개토대왕 때 만주와 한반도에 큰 나라를 이루었답니다.",
      layout: { x: 36, y: 33.7 }
    },
    {
      id: "baekje",
      name: "백제",
      alias: "한강 유역에서 일어난 나라",
      era: "three",
      role: "삼국 중 하나",
      tag: "나라",
      appearEp: 3,
      graphOnly: true,
      emoji: "⛵",
      heritage: "나주 신촌리 금동관",
      quote: "한강에서 바다로 뻗은 나라, 백제.",
      desc: "온조가 위례성에 세운 나라로, 고이왕 때 나라의 틀을 갖추었어요.",
      story: "한강 유역에서 일어난 나라예요. 물과 배가 좋아 일찍부터 바다 건너 여러 나라와 교류했지요. 고이왕 때에는 율령을 반포하고 관등과 관복을 정해 나라의 틀을 갖추었습니다. 훗날 근초고왕 때 크게 자라 바다 건너로도 힘을 뻗쳤답니다.",
      layout: { x: 10, y: 33.7 }
    },
    {
      id: "silla",
      name: "신라",
      alias: "경주 분지에서 일어난 나라",
      era: "three",
      role: "삼국 중 하나",
      tag: "나라",
      appearEp: 3,
      graphOnly: true,
      emoji: "🌿",
      heritage: "천마총 금관",
      quote: "서라벌에서 시작한 나라, 신라.",
      desc: "박혁거세가 서라벌에 세운 나라로, 내물왕 때 김씨가 왕위를 이었어요.",
      story: "경주 분지의 여섯 마을이 모여 세운 나라예요. 처음에는 박·석·김 세 성씨가 번갈아 임금이 되었고, 4세기 내물왕 때부터 김씨가 왕위를 이어 갔습니다. 내물왕은 '마립간'이라는 임금 칭호를 썼고, 고구려의 도움으로 왜의 공격을 막아 냈어요.",
      layout: { x: 62, y: 33.7 }
    },
    {
      id: "gaya",
      name: "가야",
      alias: "낙동강 아래에서 일어난 나라들",
      era: "three",
      role: "여러 작은 나라의 연맹",
      tag: "나라",
      appearEp: 3,
      graphOnly: true,
      emoji: "⚒️",
      heritage: "가야의 철",
      quote: "철을 다루는 나라들, 가야.",
      desc: "김수로가 세운 금관가야를 중심으로 여러 작은 나라가 모인 연맹이에요.",
      story: "낙동강 아래쪽 김해를 중심으로 여러 작은 나라가 모여 이룬 연맹이에요. 철이 많이 나고 철을 다루는 솜씨가 뛰어나 낙랑과 왜에까지 쇠를 팔았답니다. 금관가야를 비롯한 여러 가야는 훗날 신라에 하나씩 합쳐졌고, 마지막 대가야가 562년에 신라에 합쳐졌어요.",
      layout: { x: 87, y: 33.7 }
    },
    {
      id: "muryeong",
      name: "무령왕",
      alias: "백제를 다시 일으킨 임금",
      era: "three",
      role: "백제의 임금 (재위 501~523년)",
      tag: "백제 중흥",
      appearEp: 5,
      portrait: "portraits/muryeong.webp",
      heritage: "무령왕 금제 관식",
      quote: "왕족을 각 고을에 보내 백성을 직접 돌보게 하겠다.",
      desc: "22담로에 왕족을 보내고, 양나라에 '다시 강국이 되었다'고 알린 임금이에요.",
      story: "웅진으로 도읍을 옮긴 뒤 흔들리던 백제를 다시 일으킨 임금이에요. 『양서』에는 나라 안의 22개 담로를 왕족이 다스렸다고 전하는데, 대체로 무령왕 때 정비된 것으로 보아요. 고구려와 말갈의 공격을 막아 내고 521년 양나라에 사신을 보내 '여러 번 고구려를 격파하고 다시 강한 나라가 되었다'고 알렸으며, 양나라로부터 영동대장군이라는 칭호를 받았답니다. 523년 62세로 세상을 떠났고, 1971년 공주 송산리에서 무덤(무령왕릉)이 온전한 모습으로 발견되어 백제 문화의 진면목을 보여 주었어요.",
      layout: { x: 10, y: 45.3 }
    },
    {
      id: "seong",
      name: "성왕",
      alias: "사비로 도읍을 옮긴 임금",
      era: "three",
      role: "백제의 임금 (재위 523~554년)",
      tag: "사비 시대",
      appearEp: 5,
      portrait: "portraits/seong.webp",
      heritage: "사비성",
      quote: "이제 이곳 사비에서 나라의 이름을 다시 빛내겠다.",
      desc: "538년 사비로 천도하고 나라 이름을 '남부여'라 했어요. 554년 관산성에서 전사했답니다.",
      story: "무령왕의 아들로, 이름은 명농이에요. 538년 도읍을 웅진에서 사비(지금의 부여)로 옮기고 나라 이름을 '남부여'라 했어요. 16관등과 22부의 관청, 5부 5방의 지방 제도를 정비해 왕권을 강화했고, 불교를 장려하며 양나라와 교류했답니다. 신라와 힘을 모아 551년 한강 유역을 되찾았지만 553년 신라가 한강 하류를 차지하자 554년 관산성에서 싸우다 목숨을 잃었어요.",
      layout: { x: 10, y: 51.1 }
    },
    {
      id: "jijeung",
      name: "지증왕",
      alias: "나라 이름을 '신라'로 정한 임금",
      era: "three",
      role: "신라의 임금 (재위 500~514년)",
      tag: "신라의 틀",
      appearEp: 5,
      portrait: "portraits/jijeung.webp",
      heritage: "—",
      quote: "이제 나라 이름을 '신라', 임금의 칭호를 '왕'이라 하겠다.",
      desc: "503년 국호를 '신라'로, 왕호를 '왕'으로 정하고 512년 우산국을 복속했어요.",
      story: "64세에 왕이 된 뒤 502년 순장을 금지하고 소로 밭을 갈게 했어요. 503년에는 나라 이름을 '신라'로 확정하고 임금의 칭호를 마립간에서 '왕'으로 바꾸었지요. 505년에는 주·군을 정하고 이사부를 첫 군주로 삼았으며, 509년에는 서울에 동시전을 열었어요. 512년에는 이사부를 보내 우산국(지금의 울릉도)을 복속시켰답니다.",
      layout: { x: 62, y: 39.5 }
    },
    {
      id: "beopheung",
      name: "법흥왕",
      alias: "율령과 불교를 받아들인 임금",
      era: "three",
      role: "신라의 임금 (재위 514~540년)",
      tag: "율령·불교",
      appearEp: 5,
      portrait: "portraits/beopheung.webp",
      heritage: "—",
      quote: "나라를 다스리는 법을 정하고, 부처의 가르침을 받아들이겠다.",
      desc: "520년 율령을 반포하고 528년 불교를 공인했어요. 532년 금관가야를 합쳤답니다.",
      story: "지증왕의 아들로, 517년 병부를 두어 군사권을 왕이 직접 맡았어요. 520년 율령을 반포하고 관리의 공복을 정해 나라의 틀을 세웠지요. 527년 이차돈의 죽음을 계기로 이듬해 불교를 공인했고, 532년 김해의 금관가야를 합쳤어요. 536년에는 우리나라 최초의 연호인 '건원'을 세웠답니다.",
      layout: { x: 62, y: 45.3 }
    },
    {
      id: "jinheung",
      name: "진흥왕",
      alias: "한강과 대가야를 차지한 임금",
      era: "three",
      role: "신라의 임금 (재위 540~576년)",
      tag: "영토 확장",
      appearEp: 5,
      portrait: "portraits/jinheung.webp",
      heritage: "북한산 신라 진흥왕 순수비",
      quote: "한강에서 낙동강까지, 이 땅에 우리의 이름을 새기겠다.",
      desc: "553년 한강 유역을 차지하고 562년 대가야를 정복해 순수비를 세웠어요.",
      story: "법흥왕의 조카로 어린 나이에 왕이 되었어요. 551년 백제와 함께 고구려를 쳐서 한강 유역을 되찾은 뒤 553년 한강 하류까지 차지했고, 554년 관산성에서 백제 성왕과 싸워 이겼어요. 562년에는 대가야를 정복해 가야를 모두 아우르게 되었답니다. 화랑도를 나라의 제도로 정비했고, 넓힌 땅을 돌아본 기념으로 북한산·창녕·황초령·마운령에 순수비를 세웠어요.",
      layout: { x: 62, y: 51.1 }
    },
    {
      id: "yeongyang",
      name: "영양왕",
      alias: "수나라의 두 번 침공을 막아 낸 임금",
      era: "three",
      role: "고구려의 임금 (재위 590~618)",
      tag: "고구려 임금",
      appearEp: 6,
      portrait: "portraits/yeongyang.webp",
      heritage: "살수대전",
      quote: "적이 백만이라 합니다. 그대가 아니면 이 나라를 지킬 수 없소.",
      desc: "598년과 612년 수나라의 큰 침공을 막아 냈어요. 을지문덕에게 나라를 지킬 일을 맡겼답니다.",
      story: "고구려의 제26대 임금이에요. 598년 수나라 문제가 30만 군을 보냈을 때도, 612년 양제가 백만이 넘는 군대를 보냈을 때도 나라를 지켜 냈어요. 그는 을지문덕 같은 장수에게 일을 맡기고, 성을 굳게 지키며 적을 지치게 하는 방법으로 큰 나라의 침공을 물리쳤답니다. 수나라는 이 전쟁들로 힘을 잃고 618년에 멸망했어요.",
      layout: { x: 87, y: 42.9 }
    },
    {
      id: "eulji",
      name: "을지문덕",
      alias: "지혜로 큰 군대를 물리친 고구려 장수",
      era: "three",
      role: "고구려의 대신이자 장수",
      tag: "고구려 장수",
      appearEp: 6,
      portrait: "portraits/eulji.webp",
      heritage: "살수(청천강) · 살수대전",
      quote: "싸워 이긴 공이 이미 높으니, 만족을 알고 그치기를 바라노라.",
      desc: "거짓 항복과 유인 작전으로 적을 지치게 한 뒤, 살수에서 후군을 쳐 큰 승리를 거두었어요.",
      story: "『삼국사기』는 그를 '침착하고 용맹스러우며 지략과 술수가 뛰어나고 글을 지을 줄 아는 사람'이라고 적었어요. 612년 압록강을 건너 수나라 군영에 거짓 항복해 적이 굶주리고 지쳤음을 알아냈고, 싸울 때마다 일부러 진 것처럼 물러나 적을 깊이 끌어들였어요. 그리고 살수에서 반쯤 건너는 적의 후군을 쳐 크게 이겼답니다. 다만 어떤 집안 출신인지, 전쟁 뒤에 어떻게 살았는지는 기록에 남아 있지 않아요.",
      layout: { x: 87, y: 48.2 }
    },
    {
      id: "suiyangje",
      name: "수 양제",
      alias: "백만 대군을 이끌고 고구려를 친 황제",
      era: "three",
      role: "수나라의 황제 (재위 604~618)",
      tag: "수나라 황제",
      appearEp: 6,
      portrait: "portraits/suiyangje.webp",
      heritage: "요동성 · 살수대전",
      quote: "이번에는 반드시 고구려를 굴복시키겠다.",
      desc: "612년 큰 군대를 이끌고 고구려를 쳤지만 살수에서 크게 패했어요. 수나라는 618년에 멸망했답니다.",
      story: "수나라의 두 번째 황제예요. 612년 전투병과 수송꾼을 합쳐 113만 명이 넘었다는 큰 군대를 일으켜 고구려를 쳤어요. 그러나 요동성이 버티는 사이 군량이 떨어졌고, 평양성으로 보낸 별동대 30만 5천이 살수에서 거의 다 잃었어요. 그는 613년과 614년에도 다시 고구려를 쳤지만 모두 실패했고, 계속된 전쟁으로 백성들의 마음을 잃어 618년에 나라를 잃었답니다.",
      layout: { x: 87, y: 53.4 }
    },
    {
      id: "yeongaesomun",
      name: "연개소문",
      alias: "642년 정변으로 고구려를 이끈 대막리지",
      era: "three",
      role: "고구려의 대막리지 (642년부터 집권)",
      tag: "고구려 대막리지",
      appearEp: 7,
      portrait: "portraits/yeongaesomun.webp",
      heritage: "천리장성 · 안시성 싸움",
      quote: "당나라는 언젠가 반드시 올 것이다. 그때를 대비해야 한다.",
      desc: "642년 정변으로 영류왕을 죽이고 보장왕을 세운 뒤, 대막리지로서 고구려를 이끌었어요.",
      story: "고구려의 유력한 귀족 가문 출신으로, 아버지와 할아버지도 막리지를 지냈어요. 642년 정변을 일으켜 영류왕과 반대 세력을 제거하고 보장왕을 왕으로 세운 뒤 스스로 대막리지가 되어 나라의 모든 일을 맡았습니다. 천리장성 축조를 감독했고, 645년 당 태종의 침공 때는 성을 굳게 지키며 오래 버티는 방법으로 맞섰어요. 다만 정변과 강한 통치 때문에 그를 반대하는 사람도 많았답니다.",
      layout: { x: 36, y: 58.2 }
    },
    {
      id: "dangtaejong",
      name: "당 태종",
      alias: "645년 고구려를 직접 공격한 당나라 황제",
      era: "three",
      role: "당나라의 황제 (재위 626~649)",
      tag: "당나라 황제",
      appearEp: 7,
      portrait: "portraits/dangtaejong.webp",
      heritage: "안시성 싸움 (645)",
      quote: "이 성을 얻지 못한 것이 두고두고 한이 될 것이다.",
      desc: "직접 군대를 이끌고 고구려를 쳤지만, 안시성 앞에서 88일을 보내고 물러났어요.",
      story: "당나라의 두 번째 큰 황제로 626년에 즉위했어요. 나라 안을 안정시키고 주변 나라를 복속시키며 큰 힘을 키웠습니다. 645년에는 연개소문의 정변을 구실로 직접 군대를 이끌고 고구려를 쳤지만, 안시성에서 88일을 지체하다가 겨울 추위와 군량 부족으로 물러났어요. 철군한 뒤 이 원정을 몹시 후회했다는 기록이 전해진답니다.",
      layout: { x: 87, y: 58.9 }
    },
    {
      id: "ansiseongju",
      name: "안시성주",
      alias: "88일 동안 안시성을 지킨 성주",
      era: "three",
      role: "고구려 안시성의 성주",
      tag: "안시성 성주",
      appearEp: 7,
      portrait: "portraits/ansiseongju.webp",
      heritage: "안시성 (지금의 랴오닝성 하이청 영성자산성)",
      quote: "성이 무너지면 우리 집도, 이 나라도 끝이다. 함께 지키자!",
      desc: "이름은 정사에 전하지 않아요. 성민과 함께 성을 지켜 당 태종의 군대를 물러가게 했어요.",
      story: "645년 당군이 안시성을 포위했을 때 성을 지킨 성주예요. 『삼국사기』는 그를 재능과 용기가 있는 인물로 적었고, 김부식은 '성명이 전하지 않아 애석하다'고 했어요. 성주는 성민과 함께 88일 동안 성을 지키며, 쌓아 올린 토산이 무너진 틈에 되레 토산을 빼앗아 당군을 몰아냈답니다. 훗날 '양만춘'이라는 이름으로 알려졌지만, 그 이름은 16세기 명나라 소설에서 비롯된 것으로 봐요.",
      layout: { x: 62, y: 63.1 }
    },
    {
      id: "chunchu",
      name: "김춘추",
      alias: "딸을 잃고 나당동맹을 이룬 신라의 외교가",
      era: "three",
      role: "신라의 제29대 임금 태종무열왕 (재위 654~661)",
      tag: "신라 임금",
      appearEp: 8,
      portrait: "portraits/chunchu.webp",
      heritage: "나당동맹 (648) · 대야성",
      quote: "대장부가 되어 어찌 백제를 삼키지 못하랴.",
      desc: "642년 대야성에서 딸과 사위를 잃은 뒤, 고구려와 당을 오가며 외교를 펼쳐 648년 나당동맹을 이뤘어요.",
      story: "신라 진지왕의 손자이자 이찬 용춘의 아들로 태어났어요. 642년 백제가 대야성을 함락시켜 딸 고타소랑과 사위 김품석을 잃자, 고구려에 원병을 청했지만 연개소문이 땅을 요구해 실패했어요. 648년에는 아들 김문왕과 함께 당에 가서 군사를 청해 나당동맹을 맺는 데 성공했고, 654년에 왕위에 올라 태종무열왕이 되었습니다. 김유신과 손잡고 나라를 정비해 660년 백제를 무너뜨리는 큰일을 이뤄 냈어요. 신라에서 처음으로 진골 출신으로 왕이 된 사람이기도 합니다.",
      layout: { x: 38, y: 68.1 }
    },
    {
      id: "yusin",
      name: "김유신",
      alias: "황산벌을 넘어 백제를 무너뜨린 신라의 대장군",
      era: "three",
      role: "신라의 장군 (595~673)",
      tag: "신라 장군",
      appearEp: 8,
      portrait: "portraits/yusin.webp",
      heritage: "황산벌 싸움 (660) · 삼국 통일",
      quote: "공이 만약 가서 돌아오지 않는다면, 제 말발굽이 고구려와 백제 두 왕의 뜰을 짓밟을 것입니다.",
      desc: "김춘추와 손가락을 깨물어 맹세한 사이예요. 660년 5만 군을 이끌고 황산벌을 넘어 백제 정벌을 이끌었어요.",
      story: "가야의 왕족 출신으로 신라의 큰 장군이 되었어요. 김춘추와는 친구이자 매부 사이로, 그가 고구려에 억류되었을 때 군사를 모아 구하러 나설 만큼 각별했어요. 642년 이후 대야성을 되찾고 백제의 성들을 빼앗으며 군사적 기반을 넓혔고, 660년에는 5만 군을 이끌고 황산벌에서 계백의 결사대를 꺾고 사비성을 함락시켰습니다. 훗날 나당전쟁에서도 당군을 몰아내는 데 큰 힘을 보탰답니다.",
      layout: { x: 76, y: 68.1 }
    },
    {
      id: "gyebaek",
      name: "계백",
      alias: "황산벌에서 5천 결사대를 이끈 백제 장수",
      era: "three",
      role: "백제의 장군 (관등 달솔)",
      tag: "백제 장군",
      appearEp: 8,
      portrait: "portraits/gyebaek.webp",
      heritage: "황산벌 싸움 (660)",
      quote: "우리는 5천, 적은 5만이다. 그러나 이기면 나라가 산다!",
      desc: "660년 나라가 위태로워지자 결사대 5천을 이끌고 황산벌에서 신라군 5만에 맞서 끝까지 싸웠어요.",
      story: "백제 의자왕 때의 장군으로 관등은 달솔이었어요. 660년 나당연합군이 쳐들어오자 결사대 5천을 모아 황산벌에서 김유신의 5만 군을 막았습니다. 옛날 월나라 왕 구천이 5천으로 오나라 70만을 이겼다는 이야기로 군사들을 독려했고, 사로잡은 어린 화랑 관창을 살려 보낼 만큼 덕도 갖추었어요. 네 차례 접전 끝에 힘이 다해 목숨을 바쳤습니다.",
      layout: { x: 82, y: 74.7 }
    },
    {
      id: "uija",
      name: "의자왕",
      alias: "대야성을 빼앗고 660년 나라를 잃은 백제 임금",
      era: "three",
      role: "백제의 제31대 임금 (재위 641~660)",
      tag: "백제 임금",
      appearEp: 8,
      portrait: "portraits/uija.webp",
      heritage: "대야성 함락 (642) · 사비성 함락 (660)",
      quote: "…이 늙은 몸이 나라를 잃었구나.",
      desc: "642년 신라 대야성을 빼앗는 등 신라를 크게 밀어붙였지만, 660년 나당연합군 앞에서 항복했어요.",
      story: "백제의 마지막 임금이에요. 즉위한 뒤 신라에 대한 공세를 크게 펼쳐 642년 신라 서쪽의 40여 성과 대야성을 빼앗았습니다. 그러나 660년 나당연합군이 사비성으로 쳐들어오자 웅진성으로 피했다가 사비성으로 돌아와 항복했고, 당으로 끌려갔어요. 백제는 31대 678년 만에 망했지만, 남은 사람들은 663년까지 나라를 되찾으려는 부흥운동을 이어 갔답니다.",
      layout: { x: 18, y: 74.3 }
    },
    {
      id: "munmu",
      name: "문무왕",
      alias: "나당전쟁을 이겨 삼국 통일을 이룬 신라 임금",
      era: "three",
      role: "신라의 제30대 임금 (재위 661~681)",
      tag: "신라 임금",
      appearEp: 9,
      portrait: "portraits/munmu.webp",
      heritage: "나당전쟁 (670~676) · 삼국 통일",
      quote: "내가 죽은 뒤 바다의 용이 되어 나라를 지키고자 하니 화장하여 동해에 장사 지내라.",
      desc: "태종무열왕의 아들로, 당의 큰 군대와 7년 동안 싸워 이겨 676년 삼국 통일을 완성했어요.",
      story: "태종무열왕(김춘추)의 아들로, 661년 왕위에 올랐어요. 아버지와 함께 백제를 무너뜨린 뒤에는 당의 지배에 맞서 670년부터 나당전쟁을 이끌었습니다. 672년 석문에서 크게 지고 674년 당에 작위까지 빼앗겼지만, 675년 매소성과 676년 기벌포에서 이기며 당군을 몰아내 676년 삼국 통일을 완성했어요. 681년 세상을 떠나며 동해의 용이 되어 나라를 지키겠다 했고, 그 뜻에 따라 경주 앞바다 대왕암에 수중릉이 만들어졌답니다.",
      layout: { x: 38, y: 84 }
    },
    {
      id: "danggojong",
      name: "당 고종",
      alias: "신라를 치려다 물러난 당나라 황제",
      era: "three",
      role: "당나라의 제3대 황제 (재위 649~683)",
      tag: "당나라 황제",
      appearEp: 9,
      portrait: "portraits/danggojong.webp",
      heritage: "나당전쟁 (670~676)",
      quote: "신라왕의 작위를 거두고 김인문을 신라왕으로 삼는다.",
      desc: "674년 문무왕의 작위를 빼앗고 신라를 침공했지만, 이기지 못하고 676년 한반도에서 물러났어요.",
      story: "당 태종의 아들로 649년 제위에 올랐어요. 아버지 때 맺은 나당동맹으로 백제와 고구려를 무너뜨렸지만, 고구려 옛 땅까지 차지하려 하면서 신라와 부딪혔습니다. 674년에는 문무왕의 관작을 빼앗고 동생 김인문을 신라왕으로 책봉하며 큰 군대를 보냈고, 난 뒤에는 더 이상 나아가지 못하고 676년 한반도에서 철수했답니다.",
      layout: { x: 76, y: 84 }
    },
    {
      id: "anseung",
      name: "안승",
      alias: "금마저에 보덕국을 세운 고구려 왕족",
      era: "three",
      role: "고구려 왕족 · 보덕국의 왕",
      tag: "고구려 유민의 왕",
      appearEp: 9,
      portrait: "portraits/anseung.webp",
      heritage: "보덕국 (금마저, 지금의 익산)",
      quote: "이 은혜를 잊지 않겠습니다.",
      desc: "보장왕의 외손으로, 고구려 부흥군의 왕이 되었다가 신라가 금마저에 세운 보덕국의 왕이 되었어요.",
      story: "고구려 대신 연정토의 아들이자 보장왕의 외손으로 전해져요. 669년 무렵 검모잠이 그를 왕으로 세우고 고구려를 다시 일으키려 했습니다. 신라로 들어온 뒤 670년 고구려왕으로, 674년에는 보덕왕으로 책봉되어 금마저(지금의 익산)에서 고구려 유민을 이끌었어요. 683년 보덕국이 없어지면서 경주로 옮겨 살았답니다.",
      layout: { x: 58, y: 90 }
    },
    {
      id: "geommojam",
      name: "검모잠",
      alias: "고구려 부흥운동을 이끈 장수",
      era: "three",
      role: "고구려의 장수 (관등 대형)",
      tag: "고구려 부흥군",
      appearEp: 9,
      portrait: "portraits/geommojam.webp",
      heritage: "고구려 부흥운동 (669~670)",
      quote: "우리에게는 아직 나라를 되찾을 힘이 있다. 왕을 모셔라!",
      desc: "고구려가 망한 뒤 남은 백성들을 모아 안승을 왕으로 세우고 나라를 되찾으려 했어요.",
      story: "『삼국사기』에 따르면 고구려 수림성 출신으로 관등은 대형이었어요. 669년 무렵 남은 유민을 모아 안승을 왕으로 세우고 한성(지금의 황해도 재령으로 보는 견해가 많음)에 근거지를 두었습니다. 신라에 사람을 보내 도움을 청했지만, 부흥군 안의 힘겨루기 속에 670년 안승과 갈라섰고 그해 목숨을 잃었어요. 그의 부흥운동은 신라가 당과 싸우는 데 큰 힘이 되었답니다.",
      layout: { x: 18, y: 90 }
    },
  ],

  /* ---------- 관계 (관계도에 그려져요) ---------- */
  relations: [
    {
      from: "hwanin", to: "hwanung",
      label: "아버지와 아들", kind: "kin", appearEp: 1,
      say: "하늘 나라 임금 환인이 아들 환웅을 하늘 아래로 보냈어요.",
      labelAt: { x: 37, y: 4.0 }
    },
    {
      from: "hwanung", to: "ungnyeo",
      label: "부부", kind: "bond", appearEp: 1,
      say: "환웅이 잠시 사람의 모습으로 웅녀와 함께 살았어요.",
      labelAt: { x: 50, y: 9.3 }
    },
    {
      from: "hwanung", to: "dangun",
      label: "아버지", kind: "kin", appearEp: 1,
      say: "하늘의 아들 환웅은 단군왕검의 아버지예요.",
      labelAt: { x: 36, y: 10.5 }
    },
    {
      from: "ungnyeo", to: "dangun",
      label: "어머니", kind: "kin", appearEp: 1,
      say: "곰에서 태어난 웅녀는 단군왕검의 어머니예요.",
      labelAt: { x: 64, y: 10.5 }
    },
    {
      from: "dangun", to: "junwang",
      label: "고조선의 임금들", kind: "nation", appearEp: 2,
      say: "단군왕검이 세운 고조선은 여러 임금을 거쳐 준왕 대에 이르렀어요.",
      labelAt: { x: 32, y: 15.7 }
    },
    {
      from: "junwang", to: "wiman",
      label: "왕위를 빼앗김", kind: "rival", appearEp: 2,
      say: "위만이 준왕을 공격해 조선의 왕이 되었어요.",
      labelAt: { x: 34, y: 15.1 }
    },
    {
      from: "wiman", to: "ugeo",
      label: "할아버지와 손자", kind: "kin", appearEp: 2,
      say: "우거왕은 위만의 손자예요.",
      labelAt: { x: 57, y: 19.8 }
    },
    {
      from: "ugeo", to: "hanwudi",
      label: "한나라의 침략", kind: "rival", appearEp: 2,
      say: "한 무제가 기원전 109년 조선을 공격했어요.",
      labelAt: { x: 32, y: 20.3 }
    },
    {
      from: "dangun", to: "gojoseon",
      label: "나라를 세움", kind: "nation", appearEp: 1,
      say: "단군왕검이 아사달에 도읍을 정하고 고조선을 세웠어요.",
      labelAt: { x: 70, y: 15.7 }
    },
    {
      from: "jumong", to: "goguryeo",
      label: "나라를 세움", kind: "nation", appearEp: 3,
      say: "주몽이 졸본에 고구려를 세웠어요(기원전 37년).",
      labelAt: { x: 43, y: 30.7 }
    },
    {
      from: "jumong", to: "onjo",
      label: "아버지와 아들", kind: "kin", appearEp: 3,
      say: "『삼국사기』에는 온조를 주몽의 아들이라고 적었어요. 다른 기록에는 아버지를 우태라고도 해요.",
      labelAt: { x: 23, y: 26.1 }
    },
    {
      from: "onjo", to: "baekje",
      label: "나라를 세움", kind: "nation", appearEp: 3,
      say: "온조가 한강 남쪽 위례성에 백제를 세웠어요(기원전 18년).",
      labelAt: { x: 17, y: 30.7 }
    },
    {
      from: "hyeokgeose", to: "silla",
      label: "나라를 세움", kind: "nation", appearEp: 3,
      say: "박혁거세가 서라벌에 신라를 열었어요(기원전 57년).",
      labelAt: { x: 55, y: 30.7 }
    },
    {
      from: "suro", to: "gaya",
      label: "나라를 세움", kind: "nation", appearEp: 3,
      say: "김수로가 김해에 금관가야를 세웠다고 전해져요.",
      labelAt: { x: 80, y: 30.7 }
    },
    {
      from: "baekje", to: "geunchogo",
      label: "전성기를 연 임금", kind: "nation", appearEp: 4,
      say: "근초고왕 때 백제가 마한을 아우르고 크게 자랐어요.",
      labelAt: { x: 17, y: 36.6 }
    },
    {
      from: "goguryeo", to: "sosurim",
      label: "나라를 다시 세움", kind: "nation", appearEp: 4,
      say: "소수림왕이 율령·태학·불교로 고구려를 다시 일으켰어요.",
      labelAt: { x: 43, y: 36.0 }
    },
    {
      from: "sosurim", to: "gwanggaeto",
      label: "큰아버지와 조카", kind: "kin", appearEp: 4,
      say: "광개토대왕은 소수림왕의 동생 고국양왕의 아들이에요.",
      labelAt: { x: 43, y: 40.7 }
    },
    {
      from: "gwanggaeto", to: "jangsu",
      label: "아버지와 아들", kind: "kin", appearEp: 4,
      say: "장수왕은 광개토대왕의 아들이에요.",
      labelAt: { x: 43, y: 45.3 }
    },
    {
      from: "geunchogo", to: "gwanggaeto",
      label: "백제와 고구려의 다툼", kind: "rival", appearEp: 4,
      say: "371년 백제가 평양성을 쳤고, 396년에는 고구려가 한성을 쳤어요.",
      labelAt: { x: 23, y: 41.3 }
    },
    {
      from: "gwanggaeto", to: "gaya",
      label: "금관가야를 침", kind: "rival", appearEp: 4,
      say: "400년 고구려의 공격으로 금관가야가 큰 타격을 입었어요.",
      labelAt: { x: 80, y: 40.7 }
    },
    {
      from: "geunchogo", to: "muryeong",
      label: "백제의 임금들", kind: "nation", appearEp: 5,
      say: "근초고왕 뒤로 여러 임금을 거쳐 무령왕이 백제를 다시 일으켰어요.",
      labelAt: { x: 17, y: 42.4 }
    },
    {
      from: "muryeong", to: "seong",
      label: "아버지와 아들", kind: "kin", appearEp: 5,
      say: "성왕은 무령왕의 아들이에요.",
      labelAt: { x: 17, y: 48.2 }
    },
    {
      from: "silla", to: "jijeung",
      label: "나라 이름을 새로", kind: "nation", appearEp: 5,
      say: "지증왕이 503년 나라 이름을 '신라'로 정했어요.",
      labelAt: { x: 69, y: 36.6 }
    },
    {
      from: "jijeung", to: "beopheung",
      label: "아버지와 아들", kind: "kin", appearEp: 5,
      say: "법흥왕은 지증왕의 아들이에요.",
      labelAt: { x: 69, y: 42.4 }
    },
    {
      from: "beopheung", to: "jinheung",
      label: "큰아버지와 조카", kind: "kin", appearEp: 5,
      say: "진흥왕은 법흥왕의 조카(동생 입종의 아들)예요.",
      labelAt: { x: 69, y: 48.2 }
    },
    {
      from: "baekje", to: "silla",
      label: "나제 동맹", kind: "ally", appearEp: 5,
      say: "백제와 신라는 433년부터 동맹을 맺고 고구려에 맞섰어요.",
      labelAt: { x: 23, y: 32.5 }
    },
    {
      from: "jangsu", to: "baekje",
      label: "한성 함락 (475)", kind: "rival", appearEp: 5,
      say: "475년 장수왕이 한성을 함락시켜 백제가 웅진으로 옮겼어요.",
      labelAt: { x: 26, y: 38.8 }
    },
    {
      from: "seong", to: "jinheung",
      label: "관산성 전투 (554)", kind: "rival", appearEp: 5,
      say: "553년 한강을 차지한 신라와 554년 관산성에서 싸웠어요.",
      labelAt: { x: 46, y: 52.8 }
    },
    {
      from: "jinheung", to: "gaya",
      label: "대가야 정복 (562)", kind: "rival", appearEp: 5,
      say: "562년 신라가 대가야를 정복해 가야를 모두 아우랐어요.",
      labelAt: { x: 80, y: 40.7 }
    },
    {
      from: "yeongyang", to: "eulji",
      label: "임금·장수", kind: "nation", appearEp: 6,
      say: "영양왕이 을지문덕에게 적을 살피고 나라를 지키라고 맡겼어요.",
      labelAt: { x: 87, y: 45.6 }
    },
    {
      from: "eulji", to: "suiyangje",
      label: "살수대전 (612)", kind: "rival", appearEp: 6,
      say: "612년 을지문덕이 살수에서 수나라 별동대 30만 5천을 무찔렀어요.",
      labelAt: { x: 87, y: 50.8 }
    },
    {
      from: "yeongaesomun", to: "dangtaejong",
      label: "고구려·당 전쟁", kind: "rival", appearEp: 7,
      say: "645년 당 태종이 직접 큰 군대를 이끌고 고구려를 침공했어요.",
      labelAt: { x: 61, y: 56.9 }
    },
    {
      from: "dangtaejong", to: "ansiseongju",
      label: "안시성 싸움", kind: "rival", appearEp: 7,
      say: "88일 동안 성을 지킨 안시성주 앞에서 당군이 결국 물러갔어요.",
      labelAt: { x: 85.5, y: 62.6 }
    },
    {
      from: "yeongaesomun", to: "ansiseongju",
      label: "성을 지킨 성주", kind: "rival", appearEp: 7,
      say: "『삼국사기』에는 안시성주가 막리지의 난에도 성을 지키고 항복하지 않았다고 적혀 있어요.",
      labelAt: { x: 30, y: 62.4 }
    },
    {
      from: "chunchu", to: "yusin",
      label: "혼인으로 맺은 동맹", kind: "ally", appearEp: 8,
      say: "김춘추는 김유신의 누이 문명왕후와 혼인해 정치와 군사의 힘을 한데 모았어요.",
      labelAt: { x: 55, y: 70.7 }
    },
    {
      from: "chunchu", to: "dangtaejong",
      label: "나당동맹 (648)", kind: "ally", appearEp: 8,
      say: "648년 김춘추가 당에 가서 군사를 청해 신라와 당이 손을 잡았어요.",
      labelAt: { x: 52, y: 65.6 }
    },
    {
      from: "yeongaesomun", to: "chunchu",
      label: "원병 청하다 실패", kind: "rival", appearEp: 8,
      say: "642년 김춘추가 고구려에 원병을 청했지만 연개소문이 땅을 요구해 실패했어요.",
      labelAt: { x: 26.5, y: 63.8 }
    },
    {
      from: "uija", to: "gyebaek",
      label: "임금·장수", kind: "nation", appearEp: 8,
      say: "의자왕이 나라의 마지막 싸움을 계백에게 맡겼어요.",
      labelAt: { x: 50, y: 72.9 }
    },
    {
      from: "yusin", to: "gyebaek",
      label: "황산벌 싸움 (660)", kind: "rival", appearEp: 8,
      say: "660년 황산벌에서 김유신의 5만 군과 계백의 5천 결사대가 맞붙었어요.",
      labelAt: { x: 87, y: 71.2 }
    },
    {
      from: "uija", to: "chunchu",
      label: "대야성의 원한", kind: "rival", appearEp: 8,
      say: "642년 대야성이 백제군에 무너지며 김춘추의 딸과 사위가 목숨을 잃었어요.",
      labelAt: { x: 24, y: 71.2 }
    },
    {
      from: "chunchu", to: "munmu",
      label: "아버지와 아들", kind: "kin", appearEp: 9,
      say: "문무왕은 태종무열왕(김춘추)의 아들이에요. 이름은 법민이었어요.",
      labelAt: { x: 36, y: 77.5 }
    },
    {
      from: "munmu", to: "yusin",
      label: "임금·장수", kind: "nation", appearEp: 9,
      say: "문무왕과 김유신은 나당전쟁에서 힘을 모아 당군을 몰아냈어요.",
      labelAt: { x: 57, y: 77.6 }
    },
    {
      from: "dangtaejong", to: "danggojong",
      label: "아버지와 아들", kind: "kin", appearEp: 9,
      say: "당 고종은 당 태종의 아들이에요.",
      labelAt: { x: 84, y: 65.8 }
    },
    {
      from: "munmu", to: "danggojong",
      label: "나당전쟁", kind: "rival", appearEp: 9,
      say: "660년과 668년에 함께 싸운 신라와 당이 670년부터 676년까지 7년 동안 서로 싸웠어요.",
      labelAt: { x: 58, y: 86.4 }
    },
    {
      from: "munmu", to: "anseung",
      label: "보덕국왕 책봉", kind: "nation", appearEp: 9,
      say: "신라는 안승을 고구려왕으로, 훗날 보덕왕으로 책봉하고 금마저에 살게 했어요.",
      labelAt: { x: 46, y: 87.6 }
    },
    {
      from: "geommojam", to: "anseung",
      label: "왕으로 추대", kind: "nation", appearEp: 9,
      say: "검모잠이 안승을 고구려의 왕으로 세우고 부흥운동을 이끌었어요.",
      labelAt: { x: 38, y: 92.3 }
    },
  ]
};
