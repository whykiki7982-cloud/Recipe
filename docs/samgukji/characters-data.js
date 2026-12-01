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
  updated: "2026-12-02",

  /* ---------- 나라·세력 ---------- */
  factions: [
    { id: "chok",  name: "촉(의용군)", short: "촉",   color: "#3E7C5A", soft: "#E7F2E9", ink: "#2F6B4C", chip: true,  appearEp: 1 },
    { id: "hwang", name: "황건적·군웅", short: "황건", color: "#B08709", soft: "#FCF1C8", ink: "#8A6A05", chip: true,  appearEp: 1 },
    { id: "wi",    name: "위",         short: "위",   color: "#2E5E8C", soft: "#E4ECF6", ink: "#24507A", chip: true,  appearEp: 2, hint: "2화에서 조조가 나타나요" },
    { id: "o",     name: "오",         short: "오",   color: "#A03B3B", soft: "#F8E0E0", ink: "#8A2F2F", chip: true,  appearEp: 2, hint: "2화부터 손권의 오나라가 열려요" },
    { id: "seoryang", name: "서량(동탁)", short: "서량", color: "#4B3B57", soft: "#EAE3F0", ink: "#3A2C46", chip: true, appearEp: 3, hint: "3화부터 동탁과 여포가 나타나요" },
    { id: "han",   name: "후한",       short: "한",   color: "#8A63A8", soft: "#F1E6F7", ink: "#6F4C8C", chip: true,  appearEp: 1 }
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
      layout: { x: 37, y: 63 }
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
      layout: { x: 37, y: 90 }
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
      layout: { x: 62, y: 90 }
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
      layout: { x: 12, y: 8 }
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
      layout: { x: 62, y: 36 }
    },
    {
      id: "hejin",
      name: "하진",
      courtesyName: "수고",
      faction: "han",
      role: "고집 센 대장군",
      tag: "대장군",
      appearEp: 3,
      debut: "제3화 「수도에 부는 검은 바람」",
      portrait: "portraits/hejin.webp",
      weapon: "큰 칼",
      quote: "내가 천하의 대권을 쥐고 있는데, 저들이 나를 어쩌겠나!",
      desc: "황제의 외삼촌으로 대장군이 된 사람. 십상시를 없애려다 오히려 목숨을 잃었어요.",
      story: "어린 황제의 외삼촌으로 나라의 군사를 쥔 대장군이에요. 나라를 어지럽히는 십상시를 없애려 했지만, 조조가 “외지 군사를 부르면 안 됩니다” 하고 만류하는 말을 듣지 않았어요. 결국 궁으로 불려 들어가 십상시에게 죽임을 당했답니다."
    },
    {
      id: "yuanshao",
      name: "원소",
      courtesyName: "본초",
      faction: "hwang",
      role: "명문가의 젊은 장수",
      tag: "본초",
      appearEp: 3,
      debut: "제3화 「수도에 부는 검은 바람」",
      portrait: "portraits/yuanshao.webp",
      weapon: "긴 칼",
      quote: "환관들이 대신을 해쳤다! 의로운 자는 나와 함께하라!",
      desc: "사대 명문가 원씨 집안의 장수. 하진이 죽자 궁으로 쳐들어가 십상시를 토벌했어요.",
      story: "대대로 높은 벼슬을 지낸 원씨 집안의 젊은 장수예요. 하진이 십상시에게 죽자 군사를 이끌고 궁으로 쳐들어가 환관들을 토벌했어요. 훗날에는 동탁에 맞서 군사들을 모으는 지도자가 된답니다.",
      layout: { x: 87, y: 8 }
    },
    {
      id: "dongzhuo",
      name: "동탁",
      courtesyName: "중영",
      faction: "seoryang",
      role: "서량의 욕심 많은 장수",
      tag: "서량",
      appearEp: 3,
      debut: "제3화 「수도에 부는 검은 바람」",
      portrait: "portraits/dongzhuo.webp",
      weapon: "큰 칼과 철갑기병",
      quote: "나를 따르는 자는 살고, 거스르는 자는 죽는다.",
      desc: "서량에서 군사를 키운 거친 장수. 황제를 지키러 왔다가 오히려 황제를 바꾸려 했어요.",
      story: "서량의 거친 장수로, 하진의 부름을 받고 이십만 대군을 이끌고 낙양에 들어왔어요. 황제를 지키는 대신 오히려 황제를 바꾸려 하고, 여포를 양아들로 삼아 권세를 휘둘렀답니다. 백성들은 그를 두려워했어요.",
      layout: { x: 12, y: 36 }
    },
    {
      id: "dingyuan",
      name: "정원",
      courtesyName: "건양",
      faction: "hwang",
      role: "황제를 지킨 장수",
      tag: "건양",
      appearEp: 3,
      debut: "제3화 「수도에 부는 검은 바람」",
      portrait: "portraits/dingyuan.webp",
      weapon: "긴 창",
      quote: "천자는 선제의 아들이요, 아무 잘못도 없으시다!",
      desc: "동탁의 폐위에 맞선 장수. 양아들 여포를 앞세워 동탁의 군대를 크게 이겼어요.",
      story: "형주를 다스리던 장수예요. 동탁이 황제를 폐하려 하자 연회 자리에서 “안 된다!” 하고 맞섰고, 양아들 여포를 앞세워 동탁의 군대를 크게 이겼어요. 하지만 양아들 여포의 배신으로 목숨을 잃었답니다.",
      layout: { x: 12, y: 90 }
    },
    {
      id: "lvbu",
      name: "여포",
      courtesyName: "봉선",
      faction: "seoryang",
      role: "천하무적의 장수",
      tag: "봉선",
      appearEp: 3,
      debut: "제3화 「수도에 부는 검은 바람」",
      portrait: "portraits/lvbu.webp",
      weapon: "방천화극",
      quote: "나를 알아주는 분은 동공뿐이로구나.",
      desc: "방천화극을 휘두르는 천하무적의 장수. 적토마에 마음이 흔들려 양아버지를 배신했어요.",
      story: "방천화극을 휘두르는 천하무적의 장수예요. 정원의 양아들이었지만, 동탁이 준 적토마와 금은보화에 마음이 흔들려 정원을 배신했어요. '인중여포, 마중적토'라는 말이 있을 만큼 무서운 장수였답니다.",
      layout: { x: 12, y: 63 }
    },
    {
      id: "wangyun",
      name: "왕윤",
      courtesyName: "자사",
      faction: "han",
      role: "한나라를 지키려는 사도",
      tag: "사도",
      appearEp: 4,
      debut: "제4화 「황제를 끌어내린 밤」",
      portrait: "portraits/wangyun.webp",
      weapon: "칠성보도(맡긴 검)",
      quote: "이 칼은 나라를 지켜 온 보검이오. 부디 바르게 쓰시오.",
      desc: "촛불 아래에서 나라 걱정에 눈물 짓던 늙은 재상. 조조에게 칠성보도를 맡겼어요.",
      story: "한나라의 높은 벼슬 '사도'를 지낸 늙은 신하예요. 동탁 앞에서는 고개를 숙였지만 속으로는 나라를 되살릴 꿍리를 했지요. 조조에게 칠성보도를 맡기며 동탁을 없앨 뜻을 함께했고, 훗날에는 여포를 움직여 동탁을 없내는 큰 일을 해낸답니다.",
      layout: { x: 62, y: 8 }
    },
    {
      id: "xiandi",
      name: "헌제",
      courtesyName: "유협",
      faction: "han",
      role: "동탁이 세운 아홉 살 황제",
      tag: "헌제",
      appearEp: 4,
      debut: "제4화 「황제를 끌어내린 밤」",
      portrait: "portraits/xiandi.webp",
      weapon: "—",
      quote: "그대는 호가하러 온 자인가, 겁가하러 온 자인가?",
      desc: "3화에서 동탁에게 또박또박 꾸짖은 총명한 진류왕. 동탁의 손에 황제가 되었어요.",
      story: "3화에서 갈대밭을 벗어나 동탁 앞에서도 당당하게 꾸짖었던 총명한 진류왕 유협이에요. 동탁이 소제를 끌어내리고 이 아이를 새 황제로 세웠지요. 그러나 어린 헌제는 동탁의 꼭두각시가 되어 아무 힘도 쓸 수 없었답니다.",
      layout: { x: 37, y: 8 }
    },
    {
      id: "chengong",
      name: "진궁",
      courtesyName: "공대",
      faction: "han",
      role: "의리를 좇은 중모현령",
      tag: "중모현령",
      appearEp: 4,
      debut: "제4화 「황제를 끌어내린 밤」",
      portrait: "portraits/chengong.webp",
      weapon: "긴 칼",
      quote: "그대는… 정말 의리 없는 사람이오.",
      desc: "조조를 잡았다가 그의 뜻을 높이 사 함께 도망친 현령. 하지만 마지막에 곁을 떠났어요.",
      story: "중모현의 젊은 현령이에요. 동탁을 없애려 했다는 조조의 말을 듣고 벼슬을 버려 함께 길을 낱습니다. 하지만 여백사의 집에서 조조가 보인 냉정함을 보고 마음을 돌렸지요. 훗날에는 여포의 참모가 되어 조조와 맞서게 됩니다.",
      layout: { x: 87, y: 36 }
    }
  ],

  /* ---------- 관계 (관계도에 그려져요) ---------- */
  relations: [
    {
      from: "liubei", to: "guanyu",
      label: "의형제", kind: "bond", appearEp: 1,
      say: "복숭아밭에서 형과 아우를 맺었어요. 유비가 형, 관우가 둘째예요.",
      labelAt: { x: 45, y: 77 }
    },
    {
      from: "liubei", to: "zhangfei",
      label: "의형제", kind: "bond", appearEp: 1,
      say: "한뜻으로 맹세한 사이예요. 유비가 형, 장비가 막내예요.",
      labelAt: { x: 54, y: 71 }
    },
    {
      from: "guanyu", to: "zhangfei",
      label: "도원결의", kind: "bond", appearEp: 1,
      say: "성격은 달라도 마음이 통하는 단짝. 늘 나란히 싸워요.",
      labelAt: { x: 49, y: 85 }
    },
    {
      from: "liubei", to: "zhangjue",
      label: "황건적 토벌", kind: "foe", appearEp: 1,
      say: "유비 삼형제가 황건적을 물리쳤어요. 세 영웅의 첫 출정 상대예요.",
      labelAt: { x: 30, y: 31 }
    },
    {
      from: "liubei", to: "caocao",
      label: "함께 싸운 장수", kind: "bond", appearEp: 2,
      say: "같은 때 황건적과 싸운 젊은 영웅이에요. 지금은 한마음으로 나라를 지키지만, 훗날에는 서로를 가장 경계하는 라이벌이 된답니다.",
      labelAt: { x: 53, y: 53 }
    },
    {
      from: "caocao", to: "yuanshao",
      label: "함께 환관 토벌", kind: "bond", appearEp: 3,
      say: "하진이 죽자 원소와 조조가 힘을 합쳐 궁으로 쳐들어가 십상시를 토벌했어요.",
      labelAt: { x: 80, y: 20 }
    },
    {
      from: "dongzhuo", to: "dingyuan",
      label: "폐위 대립", kind: "foe", appearEp: 3,
      say: "동탁이 황제를 바꾸려 하자 정원이 연회 자리에서 맞섰어요. 두 사람은 결국 군사로 부딪쳤답니다.",
      labelAt: { x: 24, y: 55 }
    },
    {
      from: "dongzhuo", to: "lvbu",
      label: "의부자", kind: "kin", appearEp: 3,
      say: "동탁이 적토마와 재물로 여포의 마음을 얻어 새 양아들로 삼았어요.",
      labelAt: { x: 22, y: 42 }
    },
    {
      from: "dingyuan", to: "lvbu",
      label: "양아들", kind: "kin", appearEp: 3,
      say: "여포는 정원의 양아들이었어요. 정원은 여포를 앞세워 동탁과 싸웠지만, 끝내 배신을 당했답니다.",
      labelAt: { x: 22, y: 72 }
    },
    {
      from: "dongzhuo", to: "xiandi",
      label: "옹립한 황제", kind: "kin", appearEp: 4,
      say: "동탁이 소제를 끌어내리고, 아홉 살 진류왕 유협을 새 황제(헌제)로 세웠어요. 어린 황제는 동탁의 꼭두각시가 되었답니다.",
      labelAt: { x: 25, y: 16 }
    },
    {
      from: "dongzhuo", to: "wangyun",
      label: "겉으른 아부", kind: "foe", appearEp: 4,
      say: "왕윤은 동탁 앞에서 고개를 숙이며 살았지만, 속으로는 나라를 되살릴 꾾리를 하고 있었어요.",
      labelAt: { x: 44, y: 24 }
    },
    {
      from: "wangyun", to: "caocao",
      label: "보도를 맡긴 사이", kind: "kin", appearEp: 4,
      say: "왕윤은 조조에게 칠성보도를 맡기며 동탁을 없애 달라고 했어요. 나라를 걱정하는 두 사람의 마음이 통했답니다.",
      labelAt: { x: 54, y: 22 }
    },
    {
      from: "caocao", to: "dongzhuo",
      label: "목숨을 노린 사이", kind: "foe", appearEp: 4,
      say: "조조는 동탁의 신하처럼 굴면서도 칠성보도로 그 목숨을 노렸어요. 거울에 들킨 뒤에는 낙양을 버리고 달아났답니다.",
      labelAt: { x: 40, y: 32 }
    },
    {
      from: "caocao", to: "chengong",
      label: "함께 도망친 사이", kind: "bond", appearEp: 4,
      say: "중모현령 진궁은 조조의 뜻을 높이 사서 벼슬을 버리고 함께 도망쳤어요. 그러나 여백사 집의 일을 보고 곁을 떠났답니다.",
      labelAt: { x: 74, y: 42 }
    }
  ]
};
