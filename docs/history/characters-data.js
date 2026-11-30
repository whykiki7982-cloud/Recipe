/* ============================================================
   어린이 한국사 만화 — 인물 백과 & 관계도 데이터 (characters-data.js)
   ------------------------------------------------------------
   ▶ 새 화에 인물이 나오면 여기만 고치면 됩니다 (5분!)
     1) characters 배열에 인물 객체를 하나 추가
          id, name, alias, era, role, tag, appearEp,
          portrait(portraits/xxx.webp), heritage, quote, desc, story,
          layout:{x,y}  ← 관계도에서 놓일 자리 (가로 %, 세로 %)
     2) relations 배열에 관계를 추가
          from, to, label, kind(kin|bond|nation), appearEp, say, labelAt
     3) sw.js 캐시 이름을 올리면 끝!
   ▶ appearEp 보다 회차가 작으면 화면에 나오지 않아요.
     (연재가 진행되면 자동으로 하나씩 열립니다)
   ▶ graphOnly: true 인 인물은 관계도에만 나오고 백과 카드에는 세지 않아요.
   ============================================================ */

window.HISTORY_CHAR = {
  updated: "2026-11-30",

  /* ---------- 시대 ---------- */
  eras: [
    { id: "gojoseon", name: "고조선",  short: "고조선", color: "#A5703C", soft: "#FBEECB", ink: "#7A4E12", chip: true, appearEp: 1 },
    { id: "three",    name: "삼국시대", short: "삼국",   color: "#3E7C5A", soft: "#E7F2E9", ink: "#2F6B4C", chip: true, appearEp: 2, hint: "2화에서 부여·고구려·삼한이 나와요" },
    { id: "goryeo",   name: "고려",    short: "고려",   color: "#2E5E8C", soft: "#E4ECF6", ink: "#24507A", chip: true, appearEp: 9, hint: "고려는 훗날의 이야기예요" },
    { id: "joseon",   name: "조선",    short: "조선",   color: "#8A63A8", soft: "#F1E6F7", ink: "#6F4C8C", chip: true, appearEp: 15, hint: "조선은 훗날의 이야기예요" },
    { id: "modern",   name: "근현대",  short: "근현대", color: "#A03B3B", soft: "#F8E0E0", ink: "#8A2F2F", chip: true, appearEp: 25, hint: "근현대는 훗날의 이야기예요" }
  ],

  /* ---------- 관계 색깔 ---------- */
  kinds: {
    kin:    { name: "가족",  color: "#C79A2E", soft: "#FBF0D2", dash: "" },
    bond:   { name: "부부",  color: "#C2694B", soft: "#FCEAE2", dash: "" },
    nation: { name: "건국",  color: "#A5703C", soft: "#FBEECB", dash: "7 6" }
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
      layout: { x: 50, y: 10 }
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
      layout: { x: 28, y: 37 }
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
      layout: { x: 72, y: 37 }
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
      layout: { x: 50, y: 58 }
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
      layout: { x: 50, y: 89 }
    }
  ],

  /* ---------- 관계 (관계도에 그려져요) ---------- */
  relations: [
    {
      from: "hwanin", to: "hwanung",
      label: "아버지와 아들", kind: "kin", appearEp: 1,
      say: "하늘 나라 임금 환인이 아들 환웅을 하늘 아래로 보냈어요.",
      labelAt: { x: 31, y: 22 }
    },
    {
      from: "hwanung", to: "ungnyeo",
      label: "부부", kind: "bond", appearEp: 1,
      say: "환웅이 잠시 사람의 모습으로 웅녀와 함께 살았어요.",
      labelAt: { x: 50, y: 37 }
    },
    {
      from: "hwanung", to: "dangun",
      label: "아버지", kind: "kin", appearEp: 1,
      say: "하늘의 아들 환웅은 단군왕검의 아버지예요.",
      labelAt: { x: 40, y: 49 }
    },
    {
      from: "ungnyeo", to: "dangun",
      label: "어머니", kind: "kin", appearEp: 1,
      say: "곰에서 태어난 웅녀는 단군왕검의 어머니예요.",
      labelAt: { x: 60, y: 49 }
    },
    {
      from: "dangun", to: "gojoseon",
      label: "나라를 세움", kind: "nation", appearEp: 1,
      say: "단군왕검이 아사달에 도읍을 정하고 고조선을 세웠어요.",
      labelAt: { x: 50, y: 75 }
    }
  ]
};
