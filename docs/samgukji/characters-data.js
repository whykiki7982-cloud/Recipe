/* ============================================================
   삼국지 만화 — 인물 백과사전 & 관계도 데이터 (characters-data.js)
   ------------------------------------------------------------
   ▶ 새 화에 인물이 나오면 여기만 고치면 됩니다 (5분!)
     1) characters 배열에 인물 객체를 하나 추가
          id, name, courtesyName(자), faction, role, appearEp,
          portrait(portraits/xxx.webp), weapon, quote, desc, story,
          layout:{x,y}  ← 관계도에서 놓일 자리 (가로 %, 세로 %)
     2) relations 배열에 관계를 추가
          from, to, label, kind(bond|kin|foe), appearEp, say
     3) characters/sw.js 캐시 이름을 올리면 끝!
   ▶ appearEp 보다 회차가 작으면 화면에 나오지 않아요.
     (연재가 진행되면 자동으로 하나씩 열립니다)
   ============================================================ */

window.SAMGUKJI_CHAR = {
  updated: "2026-11-30",

  /* ---------- 나라·세력 ---------- */
  factions: [
    { id: "chok",  name: "촉(의용군)", short: "촉",   color: "#3E7C5A", soft: "#E7F2E9", ink: "#2F6B4C", chip: true,  appearEp: 1 },
    { id: "hwang", name: "황건적·군웅", short: "황건", color: "#B08709", soft: "#FCF1C8", ink: "#8A6A05", chip: true,  appearEp: 1 },
    { id: "wi",    name: "위",         short: "위",   color: "#2E5E8C", soft: "#E4ECF6", ink: "#24507A", chip: true,  appearEp: 2, hint: "2화에서 조조가 나타나요" },
    { id: "o",     name: "오",         short: "오",   color: "#A03B3B", soft: "#F8E0E0", ink: "#8A2F2F", chip: true,  appearEp: 2, hint: "2화부터 손권의 오나라가 열려요" },
    { id: "han",   name: "후한",       short: "한",   color: "#8A63A8", soft: "#F1E6F7", ink: "#6F4C8C", chip: false, appearEp: 1 }
  ],

  /* ---------- 관계 색깔 ---------- */
  kinds: {
    bond: { name: "의형제·동맹", color: "#3E7C5A", soft: "#E7F2E9", dash: "" },
    kin:  { name: "군신·가족",   color: "#C79A2E", soft: "#FBF0D2", dash: "" },
    foe:  { name: "대립",        color: "#C0503C", soft: "#FBE3DE", dash: "7 6" }
  },

  /* ---------- 인물 ---------- */
  characters: [
    {
      id: "liubei",
      name: "유비",
      courtesyName: "현덕",
      faction: "chok",
      role: "따뜻한 마음의 형님",
      tag: "형님",
      appearEp: 1,
      debut: "제1화 「복숭아밭의 맹세」",
      portrait: "portraits/liubei.webp",
      weapon: "쌍고검",
      quote: "백성이 편히 사는 세상… 꼭 만들고 말 거야.",
      desc: "짚신과 돗자리를 짜며 어머니를 모시던 착한 청년. 백성을 구하겠다는 꿈을 품었어요.",
      story: "가난하지만 마음이 곱고 효성스러운 청년이에요. 나라가 어지러워지자 “백성이 편히 사는 세상을 만들겠다”며 의병을 일으켰지요. 힘보다 사람의 마음을 먼저 보는, 세 형제의 든든한 맏형이에요.",
      layout: { x: 50, y: 51 }
    },
    {
      id: "guanyu",
      name: "관우",
      courtesyName: "운장",
      faction: "chok",
      role: "의리의 둘째",
      tag: "둘째",
      appearEp: 1,
      debut: "제1화 「복숭아밭의 맹세」",
      portrait: "portraits/guanyu.webp",
      weapon: "청룡언월도",
      quote: "의로운 일이라면 이 관우, 목숨을 아끼지 않겠소.",
      desc: "붉은 얼굴에 긴 수염이 멋진 장수. 한번 약속하면 끝까지 지키는 의리파예요.",
      story: "붉은 얼굴과 긴 수염, 초록 두건이 트레이드마크인 장수예요. 말수가 적지만 한번 한 약속은 절대 어기지 않아요. 형 유비를 하늘처럼 따르는 의리의 사나이랍니다.",
      layout: { x: 23.5, y: 79 }
    },
    {
      id: "zhangfei",
      name: "장비",
      courtesyName: "익덕",
      faction: "chok",
      role: "힘센 막내",
      tag: "막내",
      appearEp: 1,
      debut: "제1화 「복숭아밭의 맹세」",
      portrait: "portraits/zhangfei.webp",
      weapon: "장팔사모",
      quote: "좋아! 그럼 오늘부터 우리 셋은 한몸이다!",
      desc: "목소리 우렁차고 힘이 센 호탕한 사나이. 화가 빨리 나지만 금방 웃어요.",
      story: "우렁찬 목소리에 힘도 장사예요. 복숭아밭에서 맹세하자고 먼저 나선 것도 장비였어요. 다혈질이라 가끔 앞서가지만, 형들을 위해서라면 물불을 가리지 않는 막내랍니다.",
      layout: { x: 76.5, y: 79 }
    },
    {
      id: "zhangjue",
      name: "장각",
      courtesyName: "—",
      faction: "hwang",
      role: "황건적의 우두머리",
      tag: "황건 우두머리",
      appearEp: 1,
      debut: "제1화 「복숭아밭의 맹세」",
      portrait: "portraits/zhangjue.webp",
      weapon: "부적과 지팡이",
      quote: "노란 두건을 쓰면 굶지 않는다! 나를 따르라!",
      desc: "굶주린 백성들에게 노란 두건을 나눠 주며 무리를 모은 도술사예요.",
      story: "가뭄과 세금에 지친 백성들에게 “하늘은 죽고 땅은 살아난다”고 외치며 노란 두건을 나눠 주었어요. 처음엔 백성을 돕는 것처럼 보였지만, 점점 나라를 흔드는 큰 난이 되었답니다.",
      layout: { x: 50, y: 15.5 }
    },
    {
      id: "caocao",
      name: "조조",
      courtesyName: "맹덕",
      faction: "wi",
      role: "야심찬 젊은 영웅",
      tag: "맹덕",
      appearEp: 2,
      debut: "제2화 「유비의 첫 승리와 유현덕의 의리」",
      portrait: "portraits/caocao.webp",
      weapon: "의천검",
      quote: "난세에 영웅이 나기 마련이지!",
      desc: "황건적을 무찌르며 이름을 떨친 젊은 장수. 머리가 아주 좋고 야심이 커요.",
      story: "유비와 같은 때에 황건적을 무찌르며 이름을 알린 젊은 장수예요. 파란 옷과 의천검을 좋아하고, 세상을 보는 눈이 남다르지요. “난세에 영웅이 나기 마련이지!”라고 말하던 그는 훗날 위나라의 기초를 세우는 큰 인물이 된답니다.",
      layout: { x: 80, y: 20 }
    }
  ],

  /* ---------- 관계 (관계도에 그려져요) ---------- */
  relations: [
    {
      from: "liubei", to: "guanyu",
      label: "의형제", kind: "bond", appearEp: 1,
      say: "복숭아밭에서 형과 아우를 맺었어요. 유비가 형, 관우가 둘째예요.",
      labelAt: { x: 36.8, y: 64.4 }
    },
    {
      from: "liubei", to: "zhangfei",
      label: "의형제", kind: "bond", appearEp: 1,
      say: "한뜻으로 맹세한 사이예요. 유비가 형, 장비가 막내예요.",
      labelAt: { x: 63.2, y: 64.4 }
    },
    {
      from: "guanyu", to: "zhangfei",
      label: "도원결의", kind: "bond", appearEp: 1,
      say: "성격은 달라도 마음이 통하는 단짝. 늘 나란히 싸워요.",
      labelAt: { x: 50, y: 78.9 }
    },
    {
      from: "liubei", to: "zhangjue",
      label: "황건적 토벌", kind: "foe", appearEp: 1,
      say: "유비 삼형제가 황건적을 물리쳤어요. 세 영웅의 첫 출정 상대예요.",
      labelAt: { x: 50, y: 33.3 }
    },
    {
      from: "liubei", to: "caocao",
      label: "함께 싸운 장수", kind: "bond", appearEp: 2,
      say: "같은 때 황건적과 싸운 젊은 영웅이에요. 지금은 한마음으로 나라를 지키지만, 훗날에는 서로를 가장 경계하는 라이벌이 된답니다.",
      labelAt: { x: 62, y: 38 }
    }
  ]
};
