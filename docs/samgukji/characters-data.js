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
  updated: "2026-12-12",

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
      layout: { x: 37, y: 48.2 }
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
      layout: { x: 37, y: 59.24 }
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
      layout: { x: 62, y: 59.24 }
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
      layout: { x: 12, y: 37.17 }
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
      layout: { x: 62, y: 26.13 }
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
      layout: { x: 87, y: 4.07 }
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
      layout: { x: 12, y: 15.1 }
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
      layout: { x: 12, y: 26.13 }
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
      layout: { x: 37, y: 37.17 }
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
      story: "한나라의 높은 벼슬 '사도'를 지낸 늙은 신하예요. 동탁 앞에서는 고개를 숙였지만 속으로는 나라를 되살릴 궁리를 했지요. 조조에게 칠성보도를 맡기며 동탁을 없앨 뜻을 함께했고, 훗날에는 여포를 움직여 동탁을 없애는 큰일을 해낸답니다.",
      layout: { x: 37, y: 4.07 }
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
      layout: { x: 12, y: 4.07 }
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
      story: "중모현의 젊은 현령이에요. 동탁을 없애려 했다는 조조의 말을 듣고 벼슬을 버려 함께 길을 나섰습니다. 하지만 여백사의 집에서 조조가 보인 냉정함을 보고 마음을 돌렸지요. 훗날에는 여포의 참모가 되어 조조와 맞서게 됩니다.",
      layout: { x: 62, y: 15.1 }
    },
    {
      id: "sunjian",
      name: "손견",
      courtesyName: "문대",
      faction: "o",
      role: "강동의 맹호",
      tag: "강동",
      appearEp: 5,
      debut: "제5화 「반동탁 연합군」",
      portrait: "portraits/sunjian.webp",
      weapon: "고정도(긴 칼)",
      quote: "강동의 맹호가 왔다! 관문을 열어라!",
      desc: "연합군의 선봉에 선 강동의 장수. 훗날 오나라를 세우는 손권의 아버지예요.",
      story: "강동 땅에서 이름을 떨친 용감한 장수로, '강동의 맹호'라고 불렸어요. 반동탁 연합군에서는 맨 앞에 서서 사수관으로 달려가 화웅을 이겼지요. 하지만 군량을 맡은 원술의 시기를 받아 군량이 끊기는 바람에, 충신 조무를 잃고 물러나야 했답니다. 훗날 오나라를 세우는 손권의 아버지이기도 해요.",
      layout: { x: 87, y: 26.13 }
    },
    {
      id: "huaxiong",
      name: "화웅",
      courtesyName: "—",
      faction: "seoryang",
      role: "동탁의 선봉장",
      tag: "선봉장",
      appearEp: 5,
      debut: "제5화 「반동탁 연합군」",
      portrait: "portraits/huaxiong.webp",
      weapon: "큰 칼",
      quote: "연합군은 겁쟁이뿐이냐! 나와 겨룰 자 없나!",
      desc: "사수관을 맡은 크고 힘센 장수. 연합군 장수들을 잇달아 무너뜨렸어요.",
      story: "동탁이 아끼던 선봉장으로, 키가 크고 힘이 장사였어요. 사수관 앞에서 포충·유섭·반봉을 잇달아 무너뜨려 연합군을 두렵게 했지요. 하지만 무명의 궁수였던 관우와 겨루다가, 술이 식기 전에 무너지고 말았답니다.",
      layout: { x: 62, y: 37.17 }
    },
    {
      id: "gongsunzan",
      name: "공손찬",
      courtesyName: "백규",
      faction: "hwang",
      role: "백마를 탄 장군",
      tag: "백마장군",
      appearEp: 5,
      debut: "제5화 「반동탁 연합군」",
      portrait: "portraits/gongsunzan.webp",
      weapon: "긴 창",
      quote: "이분은 나와 같은 스승 밑에서 배운 유현덕이오.",
      desc: "흰 말을 타고 달리는 '백마장군'. 유비와 같은 스승 밑에서 배운 동문이에요.",
      story: "흰 옷과 흰 말로 전장을 달려 '백마장군'이라고 불린 제후예요. 유비와 함께 노식에게 배운 동문으로, 낙양에서 유비 삼형제를 데리고 반동탁 연합군에 나섰지요. 그 덕분에 유비와 관우가 처음으로 큰 전장에 설 수 있었답니다.",
      layout: { x: 12, y: 48.2 }
    },
    {
      id: "liru",
      name: "이유",
      courtesyName: "—",
      faction: "seoryang",
      role: "동탁의 지혜로운 참모",
      tag: "참모",
      appearEp: 6,
      debut: "제6화 「삼영전 여포」",
      portrait: "portraits/liru.webp",
      weapon: "—",
      quote: "상국, 이제는 수도를 옮기셔야 합니다.",
      desc: "동탁의 머리 역할을 한 참모. 낙양을 버리고 장안으로 천도하자고 꾀했어요.",
      story: "동탁 곁에서 꾀를 내는 참모예요. 화웅이 무너지자 여포를 내보내자고 했고, 전세가 불리해지자 낙양을 버리고 장안으로 도읍을 옮기자고 했지요. 동탁이 저지른 일에는 이 참모의 꾀가 늘 함께 있었답니다.",
      layout: { x: 37, y: 15.1 }
    },
    {
      id: "caohong",
      name: "조홍",
      courtesyName: "자렴",
      faction: "wi",
      role: "형을 살린 사촌 동생",
      tag: "조홍",
      appearEp: 7,
      debut: "제7화 「전국옥새와 깨어진 맹세」",
      portrait: "portraits/caohong.webp",
      weapon: "긴 칼",
      quote: "천하에 홍은 없어도 되나, 공은 없어서는 안 됩니다!",
      desc: "조조의 사촌. 형양에서 패한 조조에게 자기 말을 내주고 걸어서 따라갔어요.",
      story: "조조의 사촌 동생이에요. 조조가 동탁을 홀로 쫓다가 형양에서 크게 패했을 때, 조홍은 자기 말을 조조에게 내주고 자기는 걸어서 뒤따랐어요. “천하에 나 조홍은 없어도 되지만, 형님은 없어서는 안 된다”는 이 말은 삼국지에서 가장 유명한 의리 이야기로 남았답니다.",
      layout: { x: 62, y: 48.2 }
    },
    {
      id: "liubiao",
      name: "유표",
      courtesyName: "경승",
      faction: "hwang",
      role: "형주를 다스린 제후",
      tag: "유표",
      appearEp: 7,
      debut: "제7화 「전국옥새와 깨어진 맹세」",
      portrait: "portraits/liubiao.webp",
      weapon: "긴 창과 군사",
      quote: "옥새를 남기고 가시오. 그렇지 않으면 길을 열지 않겠소.",
      desc: "형주를 다스린 조용하고 신중한 제후. 원소의 밀서를 받고 손견의 길을 막았어요.",
      story: "지금의 후베이성 일대인 형주를 다스린 제후예요. 겉으로는 조용하고 신중했지만, 강한 군사를 거느린 인물이었지요. 원소의 밀서를 받고 강동으로 가는 손견을 막아섰다가, 그날로 손견과 원수가 되었답니다. 훗날 손견의 아들 손권과도 오랫동안 형주를 두고 다투게 됩니다.",
      layout: { x: 62, y: 4.07 }
    },
    {
      id: "xurong",
      name: "서영",
      courtesyName: "—",
      faction: "seoryang",
      role: "형양의 매복 장수",
      tag: "서영",
      appearEp: 7,
      debut: "제7화 「전국옥새와 깨어진 맹세」",
      portrait: "portraits/xurong.webp",
      weapon: "활과 긴 칼",
      quote: "걸려들었다! 하나도 놓치지 마라!",
      desc: "동탁이 아끼던 장수. 형양 변수에 숨어 조조의 군사를 크게 무너뜨렸어요.",
      story: "서량에서 온 동탁의 장수예요. 조조가 홀로 동탁을 쫓아 형양의 변수에 이르자, 강을 등지고 진을 친 뒤 사방에서 활을 쏘아 조조의 군사를 가둬 버렸답니다. 이 싸움에서 조조는 화살을 맞고 겨우 목숨만 건져 달아났어요.",
      layout: { x: 87, y: 37.17 }
    },
    {
      id: "diaochan",
      name: "초선",
      courtesyName: "—",
      faction: "han",
      role: "연환계의 주인공",
      tag: "초선",
      appearEp: 8,
      debut: "제8화 「초선과 연환계」",
      portrait: "portraits/diaochan.webp",
      weapon: "—",
      quote: "아버님, 제가 하겠습니다. 나라를 위해 이 목숨을 걸겠어요.",
      desc: "왕윤이 어릴 때부터 딸처럼 기른 가희. 연환계의 중심에 섰어요.",
      story: "왕윤의 집에서 노래와 춤을 배우며 자란 가희예요. 원작에서는 열여섯 살이었다고 전해요. 나라 걱정에 잠 못 이루는 왕윤을 보고 먼저 나서서, 여포와 동탁 사이를 갈라놓는 연환계의 중심이 되었답니다. 겉으로는 약한 소녀처럼 보이지만, 마음속에는 나라를 구하겠다는 큰 결심을 품고 있었어요.",
      layout: { x: 37, y: 26.13 }
    },
    {
      id: "shisunrui",
      name: "사손서",
      courtesyName: "군영",
      faction: "han",
      role: "거짓 조서를 지은 관리",
      tag: "군영",
      appearEp: 9,
      debut: "제9화 「동탁의 최후」",
      portrait: "portraits/shisunrui.webp",
      weapon: "—",
      quote: "거짓 조서는 제가 짓겠습니다. 아무도 눈치채지 못하게요.",
      desc: "왕윤의 오랜 벗. 헌제의 이름으로 동탁을 부르는 조서를 지었어요.",
      story: "조정에서 문서와 예법을 맡아 보던 관리예요. 동탁이 나라를 흔들자 왕윤과 손잡고, 헌제의 이름으로 ‘황위를 물려준다’는 가짜 조서를 지었답니다. 이 조서 한 장이 동탁을 미오성 밖으로 불러냈어요.",
      layout: { x: 87, y: 15.1 }
    },
    {
      id: "lijue",
      name: "이각",
      courtesyName: "치연",
      faction: "seoryang",
      role: "동탁의 남은 장수",
      tag: "치연",
      appearEp: 9,
      debut: "제9화 「동탁의 최후」",
      portrait: "portraits/lijue.webp",
      weapon: "장창",
      quote: "달아나면 잡힐 것이니, 차라리 장안으로 가자!",
      desc: "동탁을 따르던 서량의 장수. 동탁이 죽자 가후의 꾀를 따라 반격을 준비해요.",
      story: "동탁의 부하로 서량에서 함께 싸운 장수예요. 동탁이 죽은 뒤 왕윤에게 사면을 청했지만 거절당하자, 참모 가후의 꾀를 듣고 곽사와 함께 군대를 이끌고 장안으로 향했답니다.",
      layout: { x: 87, y: 48.2 }
    },
    {
      id: "guosi",
      name: "곽사",
      courtesyName: "—",
      faction: "seoryang",
      role: "동탁의 남은 장수",
      tag: "곽사",
      appearEp: 9,
      debut: "제9화 「동탁의 최후」",
      portrait: "portraits/guosi.webp",
      weapon: "검",
      quote: "우리에게 사면은 없단 말인가!",
      desc: "이각과 함께 동탁을 따르던 장수. 장안을 침공하는 큰일을 함께 꾸며요.",
      story: "이각과 함께 동탁의 휘하에서 싸운 장수예요. 동탁이 죽자 목숨이 위태로워졌다고 여기고, 이각과 힘을 합쳐 장안으로 쳐들어갈 결심을 했답니다. 훗날 이각과는 서로 다투는 사이가 되기도 해요.",
      layout: { x: 87, y: 59.24 }
    },
    {
      id: "jiaxu",
      name: "가후",
      courtesyName: "문화",
      faction: "seoryang",
      role: "서량의 지혜로운 참모",
      tag: "가후",
      appearEp: 10,
      debut: "제10화 「이각·곽사의 장안 침공」",
      portrait: "portraits/jiaxu.webp",
      weapon: "—",
      quote: "군사를 버리고 홀로 가면, 정자 하나를 지키는 관리에게도 사로잡히고 맙니다.",
      desc: "동탁의 참모. 이각과 곽사에게 반격의 꾀를 내 장안을 뒤집었어요.",
      story: "동탁을 섬기던 지혜로운 참모예요. 동탁이 죽고 네 장수가 도망치려 하자 “군사를 버리면 누구에게나 잡힌다”며 서량군을 모아 장안을 치라고 했답니다. 훗날에는 장수의 참모를 거쳐 조조를 도와 위나라를 세우는 데 힘을 보태요.",
      layout: { x: 12, y: 59.24 }
    },
    {
      id: "zhangji",
      name: "장제",
      courtesyName: "—",
      faction: "seoryang",
      role: "서량의 장수",
      tag: "장제",
      appearEp: 10,
      debut: "제10화 「이각·곽사의 장안 침공」",
      portrait: "portraits/zhangji.webp",
      weapon: "긴 창",
      quote: "그동안 우리 둘은 장안으로 가겠습니다.",
      desc: "동탁의 장수. 이각의 작전을 따라 장안으로 곧장 쳐들어갔어요.",
      story: "동탁을 따라온 서량의 장수예요. 동탁이 죽은 뒤 사면을 받지 못하자 이각·곽사와 함께 군사를 모았답니다. 장안 침공에서는 번조와 함께 장안으로 곧장 달려가 성을 위협했어요. 훗날 그의 조카 장수가 서량의 큰 세력이 됩니다.",
    },
    {
      id: "fanchou",
      name: "번조",
      courtesyName: "—",
      faction: "seoryang",
      role: "서량의 장수",
      tag: "번조",
      appearEp: 10,
      debut: "제10화 「이각·곽사의 장안 침공」",
      portrait: "portraits/fanchou.webp",
      weapon: "큰 도끼",
      quote: "우리에게도 사면이 있어야 할 것 아니오!",
      desc: "동탁의 장수. 장제와 함께 장안으로 달려가 성을 흔들었어요.",
      story: "동탁을 따르던 서량의 장수예요. 장안을 차지한 뒤에는 이각·곽사와 함께 조정을 나눠 가졌지만, 권력을 두고 이각과 다투다가 목숨을 잃고 말았답니다.",
    },
    {
      id: "machao",
      name: "마초",
      courtesyName: "맹기",
      faction: "hwang",
      role: "열일곱 살 소년 장수",
      tag: "마초",
      appearEp: 11,
      debut: "제11화 「마등과 한수의 의거」",
      portrait: "portraits/machao.webp",
      weapon: "은빛 장창",
      quote: "제가 잡아오겠습니다!",
      desc: "마등의 큰아들. 열일곱 살에 첫 출전해 왕방을 물리치고 이몽을 사로잡았어요.",
      story: "얼굴은 옥처럼 빛나고 눈은 별처럼 빛나는 소년 장수예요. 제11화에서 열일곱 살로 처음 싸움에 나가, 이각이 보낸 왕방을 창으로 물리치고 이몽을 사로잡았지요. 훗날 서량의 큰 장수가 되어 조조와 겨루고, 마침내 유비를 도와 촉한의 오호대장군이 됩니다.",
      layout: { x: 12, y: 70.39 }
    },
    {
      id: "mateng",
      name: "마등",
      courtesyName: "수성",
      faction: "hwang",
      role: "의병을 일으킨 서량태수",
      tag: "마등",
      appearEp: 11,
      debut: "제11화 「마등과 한수의 의거」",
      portrait: "portraits/mateng.webp",
      weapon: "긴 창",
      quote: "동탁을 도와 나라를 어지럽힌 역적들을 가만둘 수 없다!",
      desc: "서량태수. 왕실을 돕겠다며 한수와 함께 십여만 군사를 일으켰어요.",
      story: "서쪽 서량을 다스리던 태수예요. 이각과 곽사가 조정을 휘두른다는 소식에 한수와 함께 의병을 일으켜 장안으로 향했답니다. 군량이 떨어져 물러나야 했지만, 그의 아들 마초는 이때 처음 이름을 떨쳤어요.",
      layout: { x: 37, y: 70.39 }
    },
    {
      id: "hansui",
      name: "한수",
      courtesyName: "문약",
      faction: "hwang",
      role: "병주의 군웅",
      tag: "한수",
      appearEp: 11,
      debut: "제11화 「마등과 한수의 의거」",
      portrait: "portraits/hansui.webp",
      weapon: "긴 창",
      quote: "나도 국가를 위해 이 몸을 바치겠소!",
      desc: "병주자사. 마등과 함께 거병했고, 진창에서 옛 동향 번조를 움직였어요.",
      story: "병주를 다스리던 장수예요. 마등과 힘을 합쳐 장안으로 쳐들어갔지만, 군량이 떨어지고 성안의 내응이 탄로나 물러나야 했답니다. 그를 쫓던 번조와는 동향이라며 마음을 나누었고, 그 한마디가 훗날 번조의 목숨을 앗아갈 씨앗이 되었어요.",
      layout: { x: 62, y: 70.39 }
    },
    {
      id: "taoqian",
      name: "도겸",
      courtesyName: "공조",
      faction: "hwang",
      role: "서주목",
      tag: "도겸",
      appearEp: 12,
      debut: "제12화 「조조의 서주 정벌」",
      portrait: "portraits/taoqian.webp",
      weapon: "없음",
      quote: "저는 정말로 호위를 부탁했을 뿐입니다!",
      desc: "서주를 다스린 어진 관리. 조조와 친해지려다 장개의 배신으로 큰 화를 입었어요.",
      story: "서주목으로서 백성을 아끼고 어질게 다스린 인물이에요. 조조의 아버지 조숭이 지나간다는 말을 듣고 장개를 보내 호위하게 했는데, 그가 재물을 탐내 배신하는 바람에 조조의 원한을 샀답니다. 이 일로 서주는 큰 전쟁에 휘말렸고, 도겸은 훗날 유비에게 서주를 맡기고 세상을 떠납니다.",
      layout: { x: 12, y: 81.45 }
    },
    {
      id: "zhangai",
      name: "장개",
      courtesyName: "",
      faction: "hwang",
      role: "도겸이 보낸 호위 장수",
      tag: "장개",
      appearEp: 12,
      debut: "제12화 「조조의 서주 정벌」",
      portrait: "portraits/zhangai.webp",
      weapon: "칼",
      quote: "재물만 내놓으면 아무도 다치지 않는다!",
      desc: "본래 황건적 출신. 조숭 일가를 호위하다 재물을 탐내 배신했어요.",
      story: "황건적의 무리에서 나와 도겸의 부하가 된 장수예요. 도겸의 명으로 조숭 일가를 호위했지만, 태산 기슭 옛 절에서 재물을 탐내 일가를 습격하고 회남으로 달아났답니다. 이 배신 하나가 서주 백성 전체를 전쟁에 몰아넣었어요.",
      layout: { x: 37, y: 81.45 }
    },
    {
      id: "xunyu",
      name: "순욱",
      courtesyName: "문약",
      faction: "wi",
      role: "조조의 참모",
      tag: "순욱",
      appearEp: 12,
      debut: "제12화 「조조의 서주 정벌」",
      portrait: "portraits/xunyu.webp",
      weapon: "없음",
      quote: "연주는 저희가 지키겠습니다. 주군, 부디 몸조심하십시오.",
      desc: "조조가 가장 믿은 참모. 조조가 서주로 갈 때 연주를 맡아 지켰어요.",
      story: "영천 사람으로, 뛰어난 눈과 지혜를 지닌 참모예요. 조조가 서주로 갈 때 연주를 맡아 지켰고, 훗날 조조가 천하를 잡는 데 가장 큰 힘을 보탰답니다. 조조는 그를 ‘나의 장자방’이라 불렀어요.",
      layout: { x: 87, y: 70.39 }
    },
    {
      id: "gongrong",
      name: "공융",
      courtesyName: "문거",
      faction: "hwang",
      role: "북해 태수",
      tag: "공융",
      appearEp: 13,
      debut: "제13화 「유비의 구원과 여포의 습격」",
      portrait: "portraits/gongrong.webp",
      weapon: "없음",
      quote: "유현덕이라면 의를 저버리지 않을 것이야.",
      desc: "공자의 후손. 북해를 다스린 어진 학자로, 유비를 불러 목숨을 구했어요.",
      story: "공자의 스무 번째 세손으로, 학문과 덕망이 높아 세상이 존경한 어른이에요. 북해 태수로 있을 때 황건적 잔당 관해에게 성이 포위되자 태사자를 보내 평원의 유비에게 구원을 청했답니다. 유비가 달려와 포위를 풀어 주었고, 그 인연으로 훗날 서주를 구하러 유비와 함께 나서게 됩니다. 조조가 아무리 강해도 의를 굽히지 않은 인물이에요.",
      layout: { x: 12, y: 92.5 }
    },
    {
      id: "taishici",
      name: "태사자",
      courtesyName: "자의",
      faction: "hwang",
      role: "북해를 구한 의사",
      tag: "태사자",
      appearEp: 13,
      debut: "제13화 「유비의 구원과 여포의 습격」",
      portrait: "portraits/taishici.webp",
      weapon: "창과 활",
      quote: "늙은 어머니께서 부군의 은혜를 갚으라 하셨습니다.",
      desc: "동래 황현 출신의 활 잘 쏘는 청년. 혼자 포위를 뚫고 북해를 구했어요.",
      story: "동래 황현 사람으로, 활과 창에 뛰어난 청년이에요. 어머니가 성 밖에서 살 때 공융이 곡식과 베를 보내 준 은혜를 갚으려고, 황건적에게 포위된 북해로 홀로 말을 달려 적진을 뚫고 들어갔답니다. 다시 포위를 뚫고 나가 유비를 불러 와 북해를 구했어요. 훗날 오나라 손책의 장수가 되어 큰 활약을 합니다.",
      layout: { x: 37, y: 92.5 }
    },
    {
      id: "zhaoyun",
      name: "조운",
      courtesyName: "자룡",
      faction: "hwang",
      role: "공손찬의 장수",
      tag: "조운",
      appearEp: 13,
      debut: "제13화 「유비의 구원과 여포의 습격」",
      portrait: "portraits/zhaoyun.webp",
      weapon: "은창",
      quote: "유현덕 공을 따르겠습니다.",
      desc: "상산 진정 출신. 백마를 타고 은창을 쓴 젊은 장수로, 유비와 처음 만났어요.",
      story: "상산 진정 사람으로, 흰 갑옷에 은창을 든 젊은 장수예요. 공손찬의 부하로 있다가 유비가 북해·서주를 구하러 갈 때 군사와 함께 따라나섰답니다. 유비와 헤어질 때 두 사람은 손을 잡고 눈물을 흘렸고, 훗날 조운은 유비를 찾아가 오호대장군의 한 사람이 됩니다.",
      layout: { x: 62, y: 92.5 }
    },
    {
      id: "guojia",
      name: "곽가",
      courtesyName: "봉효",
      faction: "wi",
      role: "조조의 젊은 참모",
      tag: "곽가",
      appearEp: 13,
      debut: "제13화 「유비의 구원과 여포의 습격」",
      portrait: "portraits/guojia.webp",
      weapon: "없음",
      quote: "주공께서 마침 유비에게 인정을 파십시오.",
      desc: "조조가 가장 아낀 젊은 참모. 유비에게 답장을 보내고 군사를 물리게 했어요.",
      story: "영천 사람으로, 스물몇 살에 조조의 참모가 된 천재예요. 조조가 유비의 편지에 화를 내자 ‘좋은 말로 답장해 유비의 마음을 늦추고, 그 사이 연주를 되찾으라’고 권했답니다. 조조는 그의 말을 따라 서주에서 군사를 물렸어요. 조조는 훗날 “내 천하를 이루게 한 것은 이 사람이다”라며 곽가를 가장 아꼈습니다.",
      layout: { x: 87, y: 92.5 }
    }
  ],

  /* ---------- 관계 (관계도에 그려져요) ---------- */
  relations: [
    {
      from: "liubei", to: "guanyu",
      label: "의형제", kind: "bond", appearEp: 1,
      labelAt: { x: 37, y: 53.68 },
      say: "복숭아밭에서 형과 아우를 맺었어요. 유비가 형, 관우가 둘째예요."
    },
    {
      from: "liubei", to: "zhangfei",
      label: "의형제", kind: "bond", appearEp: 1,
      labelAt: { x: 53, y: 53.34 },
      say: "한뜻으로 맹세한 사이예요. 유비가 형, 장비가 막내예요."
    },
    {
      from: "guanyu", to: "zhangfei",
      label: "도원결의", kind: "bond", appearEp: 1,
      labelAt: { x: 49.5, y: 55.71 },
      say: "성격은 달라도 마음이 통하는 단짝. 늘 나란히 싸워요."
    },
    {
      from: "liubei", to: "zhangjue",
      label: "황건적 토벌", kind: "foe", appearEp: 1,
      labelAt: { x: 13.5, y: 42.52 },
      say: "유비 삼형제가 황건적을 물리쳤어요. 세 영웅의 첫 출정 상대예요."
    },
    {
      from: "liubei", to: "caocao",
      label: "함께 싸움", kind: "bond", appearEp: 2,
      labelAt: { x: 50.7, y: 32.57 },
      say: "같은 때 황건적과 싸운 젊은 영웅이에요. 지금은 한마음으로 나라를 지키지만, 훗날에는 서로를 가장 경계하는 라이벌이 된답니다."
    },
    {
      from: "caocao", to: "yuanshao",
      label: "환관 토벌", kind: "bond", appearEp: 3,
      labelAt: { x: 79.5, y: 10.7 },
      say: "하진이 죽자 원소와 조조가 힘을 합쳐 궁으로 쳐들어가 십상시를 토벌했어요."
    },
    {
      from: "dongzhuo", to: "dingyuan",
      label: "폐위 대립", kind: "foe", appearEp: 3,
      labelAt: { x: 12, y: 20.58 },
      say: "동탁이 황제를 바꾸려 하자 정원이 연회 자리에서 맞섰어요. 두 사람은 결국 군사로 부딪쳤답니다."
    },
    {
      from: "dongzhuo", to: "lvbu",
      label: "의부자", kind: "kin", appearEp: 3,
      labelAt: { x: 19.5, y: 21.73 },
      say: "동탁이 적토마와 재물로 여포의 마음을 얻어 새 양아들로 삼았어요."
    },
    {
      from: "dingyuan", to: "lvbu",
      label: "양아들", kind: "kin", appearEp: 3,
      labelAt: { x: 24.5, y: 31.61 },
      say: "여포는 정원의 양아들이었어요. 정원은 여포를 앞세워 동탁과 싸웠지만, 끝내 배신을 당했답니다."
    },
    {
      from: "dongzhuo", to: "xiandi",
      label: "옹립한 황제", kind: "kin", appearEp: 4,
      labelAt: { x: 12, y: 9.61 },
      say: "동탁이 소제를 끌어내리고, 아홉 살 진류왕 유협을 새 황제(헌제)로 세웠어요. 어린 황제는 동탁의 꼭두각시가 되었답니다."
    },
    {
      from: "dongzhuo", to: "wangyun",
      label: "겉으론 아부", kind: "foe", appearEp: 4,
      labelAt: { x: 35.5, y: 9.41 },
      say: "왕윤은 동탁 앞에서 고개를 숙이며 살았지만, 속으로는 나라를 되살릴 궁리를 하고 있었어요."
    },
    {
      from: "wangyun", to: "caocao",
      label: "보도", kind: "kin", appearEp: 4,
      labelAt: { x: 54, y: 18.64 },
      say: "왕윤은 조조에게 칠성보도를 맡기며 동탁을 없애 달라고 했어요. 나라를 걱정하는 두 사람의 마음이 통했답니다."
    },
    {
      from: "caocao", to: "dongzhuo",
      label: "목숨을 노림", kind: "foe", appearEp: 4,
      labelAt: { x: 44.5, y: 22.34 },
      say: "조조는 동탁의 신하처럼 굴면서도 칠성보도로 그 목숨을 노렸어요. 거울에 들킨 뒤에는 낙양을 버리고 달아났답니다."
    },
    {
      from: "caocao", to: "chengong",
      label: "함께 도망", kind: "bond", appearEp: 4,
      labelAt: { x: 62, y: 20.58 },
      say: "중모현령 진궁은 조조의 뜻을 높이 사서 벼슬을 버리고 함께 도망쳤어요. 그러나 여백사 집의 일을 보고 곁을 떠났답니다."
    },
    {
      from: "yuanshao", to: "sunjian",
      label: "맹주와 선봉", kind: "bond", appearEp: 5,
      labelAt: { x: 87, y: 9.61 },
      say: "원소가 열여덟 제후의 맹주가 되고, 손견이 선봉을 맡았어요. 겉으로는 힘을 합쳤지만 속마음은 달랐답니다."
    },
    {
      from: "sunjian", to: "huaxiong",
      label: "사수관 맞수", kind: "foe", appearEp: 5,
      labelAt: { x: 74.5, y: 31.61 },
      say: "손견이 사수관으로 달려가 화웅을 이겼고, 화웅은 밤에 손견의 진영을 급습해 앙갚음했어요."
    },
    {
      from: "guanyu", to: "huaxiong",
      label: "온주참화웅", kind: "foe", appearEp: 5,
      labelAt: { x: 54.5, y: 43.8 },
      say: "무명의 궁수 관우가 '술이 식기 전에' 돌아오겠다고 나서서 화웅을 이겼어요. 관우의 이름을 온 세상에 알린 싸움이랍니다."
    },
    {
      from: "liubei", to: "gongsunzan",
      label: "동문", kind: "bond", appearEp: 5,
      labelAt: { x: 24.5, y: 51.72 },
      say: "유비와 공손찬은 노식에게 함께 배운 동문이에요. 공손찬을 따라 유비 삼형제가 연합군에 나섰답니다."
    },
    {
      from: "dongzhuo", to: "huaxiong",
      label: "선봉장", kind: "kin", appearEp: 5,
      labelAt: { x: 50, y: 29.78 },
      say: "동탁은 여포를 곁에 두고, 화웅에게 군사 오만을 주어 사수관을 지키게 했어요."
    },
    {
      from: "caocao", to: "guanyu",
      label: "술 한 잔", kind: "bond", appearEp: 5,
      labelAt: { x: 57.5, y: 31.18 },
      say: "제후들이 관우를 비웃을 때, 조조만은 그의 기운을 알아보고 따뜻한 술을 건넸어요."
    },
    {
      from: "dongzhuo", to: "liru",
      label: "천도의 꾀", kind: "kin", appearEp: 6,
      labelAt: { x: 24.5, y: 11.58 },
      say: "이유는 동탁의 머리 역할을 한 참모예요. 여포를 내보내자고 했고, 낙양을 버리고 장안으로 옮기자고 꾀했답니다."
    },
    {
      from: "lvbu", to: "zhangfei",
      label: "삼성가노", kind: "foe", appearEp: 6,
      labelAt: { x: 50.4, y: 51.65 },
      say: "장비가 「성을 세 번 바꾼 종!」이라며 여포에게 달려들어 오십여 합을 겨뤘어요."
    },
    {
      from: "lvbu", to: "liubei",
      label: "삼영전 여포", kind: "foe", appearEp: 6,
      labelAt: { x: 37, y: 42.65 },
      say: "유비·관우·장비 세 영웅이 힘을 합쳐 여포 한 사람을 에워쌌어요. 여포는 그 틈을 타 달아났답니다."
    },
    {
      from: "caocao", to: "caohong",
      label: "말을 내줌", kind: "kin", appearEp: 7,
      labelAt: { x: 62, y: 41.56 },
      say: "형양에서 패한 조조에게 조홍이 제 말을 내주고 걸어서 따라갔어요. “천하에 홍은 없어도 되나 공은 없어서는 안 됩니다”라는 말은 지금도 유명하답니다."
    },
    {
      from: "sunjian", to: "liubiao",
      label: "옥새와 원한", kind: "foe", appearEp: 7,
      labelAt: { x: 86, y: 19.16 },
      say: "원소의 밀서를 받은 유표가 강동으로 가는 손견의 길을 막았어요. 두 사람은 이날 원수가 되었답니다."
    },
    {
      from: "xurong", to: "caocao",
      label: "형양 매복", kind: "foe", appearEp: 7,
      labelAt: { x: 86, y: 30.4 },
      say: "동탁의 장수 서영이 형양 변수에 숨어 있다가, 홀로 쫓아온 조조의 군사를 크게 무너뜨렸어요."
    },
    {
      from: "yuanshao", to: "liubiao",
      label: "밀서", kind: "kin", appearEp: 7,
      labelAt: { x: 74.5, y: 7.58 },
      say: "원소는 손견이 옥새를 숨겼다며 유표에게 밀서를 보내 길을 막게 했어요. 맹주의 약속은 이렇게 사사로운 꾀로 바뀌었답니다."
    },
    {
      from: "wangyun", to: "diaochan",
      label: "딸처럼 기름", kind: "kin", appearEp: 8,
      labelAt: { x: 37, y: 20.65 },
      say: "왕윤은 어릴 적 거두어 노래와 춤을 가르친 초선을 친딸처럼 아꼈어요. 나라가 위태로워지자, 초선에게 큰일을 부탁했답니다."
    },
    {
      from: "diaochan", to: "lvbu",
      label: "약조", kind: "bond", appearEp: 8,
      labelAt: { x: 37, y: 33.31 },
      say: "왕윤의 집에서 여포와 만나 아내가 되기로 약속했어요. 하지만 동탁이 초선을 데려가면서 그 약속은 깨질 위기에 놓였답니다."
    },
    {
      from: "diaochan", to: "dongzhuo",
      label: "빼앗긴 사람", kind: "foe", appearEp: 8,
      labelAt: { x: 22, y: 19.49 },
      say: "동탁이 초선을 데려가 자기 사람으로 삼았어요. 초선은 겉으로 따르는 척하며, 나라를 구할 때를 기다렸답니다."
    },
    {
      from: "dongzhuo", to: "lvbu",
      label: "봉의정 갈등", kind: "foe", appearEp: 8,
      labelAt: { x: 20, y: 33.51 },
      say: "여포가 봉의정에서 초선을 만난 것을 보고 동탁이 창을 던졌어요. 의부자였던 두 사람은 이날 완전히 갈라졌답니다."
    },
    {
      from: "wangyun", to: "lvbu",
      label: "한나라 맹세", kind: "bond", appearEp: 8,
      labelAt: { x: 45.9, y: 11.51 },
      say: "“장군은 여씨요, 태사는 동씨입니다.” 왕윤의 이 한마디에 여포가 마음을 굳혔어요. 두 사람은 나라를 위해 손을 맞잡았답니다."
    },
    {
      from: "wangyun", to: "shisunrui",
      label: "밀의 동지", kind: "kin", appearEp: 9,
      labelAt: { x: 62, y: 9.54 },
      say: "왕윤과 사손서는 밤새 머리를 맞대고 헌제의 이름으로 된 가짜 조서를 지었어요. 이 조서 하나가 동탁을 성 밖으로 불러냈답니다."
    },
    {
      from: "dongzhuo", to: "lijue",
      label: "동탁의 장수", kind: "kin", appearEp: 9,
      labelAt: { x: 78, y: 44.21 },
      say: "이각은 동탁을 따르던 서량의 장수예요. 동탁이 죽자 왕윤에게 사면을 청했지만 거절당했답니다."
    },
    {
      from: "lijue", to: "guosi",
      label: "함께 반격", kind: "bond", appearEp: 9,
      labelAt: { x: 87, y: 53.75 },
      say: "이각과 곽사는 동탁의 남은 장수들이에요. 가후의 꾀를 듣고 함께 장안으로 쳐들어갈 마음을 먹었답니다."
    },
    {
      from: "lijue", to: "jiaxu",
      label: "반격의 꾀", kind: "bond", appearEp: 10,
      labelAt: { x: 28.5, y: 55.52 },
      say: "가후는 “군사를 버리고 도망가면 사로잡힌다”며 이각에게 서량군을 모아 장안을 치라고 했어요. 이 한마디가 장안을 뒤집었답니다."
    },
    {
      from: "lijue", to: "zhangji",
      label: "함께 일어남", kind: "bond", appearEp: 10,
      labelAt: { x: 87, y: 53.14 },
      say: "장제는 이각·곽사와 함께 사면을 청했다가 거절당하고, 서량군을 모아 장안으로 향했어요."
    },
    {
      from: "lijue", to: "fanchou",
      label: "함께 일어남", kind: "bond", appearEp: 10,
      labelAt: { x: 87, y: 53.14 },
      say: "번조도 이각과 함께 장안 침공에 나섰어요. 훗날 이각과 권력을 다투다가 이각의 손에 목숨을 잃고 맙니다."
    },
    {
      from: "mateng", to: "hansui",
      label: "의병 동지", kind: "bond", appearEp: 11,
      labelAt: { x: 49.5, y: 64.51 },
      say: "마등과 한수는 함께 십여만 군사를 일으켜 장안으로 향했어요. “왕실을 돕고 역적을 벌하자”는 명분이었답니다."
    },
    {
      from: "mateng", to: "machao",
      label: "부자", kind: "kin", appearEp: 11,
      labelAt: { x: 24.5, y: 64.51 },
      say: "마초는 마등의 큰아들이에요. 열일곱 살에 처음 싸움에 나가 왕방을 물리치고, 퇴각하는 아버지의 군사를 뒤에서 지켜 냈답니다."
    },
    {
      from: "machao", to: "lijue",
      label: "장안 격돌", kind: "foe", appearEp: 11,
      labelAt: { x: 25, y: 66.63 },
      say: "마초의 첫 출전 상대는 이각이 보낸 이몽과 왕방이었어요. 이몽은 마초에게 사로잡히고 왕방은 창에 밀려 말에서 떨어졌답니다."
    },
    {
      from: "hansui", to: "fanchou",
      label: "옛 동향", kind: "bond", appearEp: 11,
      say: "한수와 번조는 같은 고향 사람이었어요. 진창에서 한수가 “어찌 이리 무정하오” 하자 번조는 군사를 돌려 그를 놓아주었답니다."
    },
    {
      from: "lijue", to: "fanchou",
      label: "연회의 배신", kind: "foe", appearEp: 11,
      say: "번조가 한수를 놓아준 일을 이별이 고자질했고, 이각은 가후의 꾀대로 연회 자리에서 번조를 잡았어요."
    },
    {
      from: "caocao", to: "taoqian",
      label: "서주의 원한", kind: "foe", appearEp: 12,
      labelAt: { x: 18, y: 74.38 },
      say: "아버지 조숭 일가를 잃은 조조는 도겸이 장개를 보낸 탓이라 여기고 서주로 쳐들어갔어요. 도겸이 아무리 사정을 설명해도 듣지 않았답니다."
    },
    {
      from: "taoqian", to: "zhangai",
      label: "호위의 배신", kind: "foe", appearEp: 12,
      labelAt: { x: 24.5, y: 77.05 },
      say: "도겸은 조조와 친해지려고 장개에게 군사 오백을 주어 조숭 일가를 호위하게 했어요. 그런데 장개는 재물을 탐내 배신하고 말았답니다."
    },
    {
      from: "caocao", to: "xunyu",
      label: "연주를 맡긴 참모", kind: "kin", appearEp: 12,
      labelAt: { x: 82.5, y: 66.13 },
      say: "조조가 서주로 갈 때 순욱과 정욱에게 연주를 맡겼어요. 순욱은 훗날 조조의 가장 믿는 참모가 됩니다."
    },
    {
      from: "gongrong", to: "liubei",
      label: "북해의 의리", kind: "bond", appearEp: 13,
      labelAt: { x: 21.5, y: 75.7 },
      say: "관해에게 포위된 공융이 유비를 불렀고, 유비는 삼천 군사를 이끌고 달려가 북해를 구했어요."
    },
    {
      from: "gongrong", to: "taishici",
      label: "은혜를 갚음", kind: "kin", appearEp: 13,
      labelAt: { x: 24.5, y: 87.5 },
      say: "공융이 태사자의 홀어머니에게 곡식과 베를 보내 준 은혜를, 태사자가 목숨을 걸고 갚았어요."
    },
    {
      from: "taishici", to: "liubei",
      label: "포위를 뚫고", kind: "bond", appearEp: 13,
      labelAt: { x: 43.0, y: 88.6 },
      say: "태사자가 홀로 적진을 뚫고 유비에게 구원을 청했고, 두 사람은 북해성 앞에서 힘을 합쳐 싸웠어요."
    },
    {
      from: "liubei", to: "zhaoyun",
      label: "첫 만남", kind: "bond", appearEp: 13,
      labelAt: { x: 52.5, y: 75.7 },
      say: "유비가 공손찬에게 군사를 빌릴 때 조운이 따라나섰어요. 헤어질 때 두 사람은 손을 잡고 눈물을 흘렸답니다."
    },
    {
      from: "taoqian", to: "liubei",
      label: "서주 양보", kind: "kin", appearEp: 13,
      labelAt: { x: 26.0, y: 62.8 },
      say: "조조가 물러간 뒤 도겸은 유비에게 서주를 맡기려 했어요. 유비는 사양하고 소패에 군사를 머물렀답니다."
    },
    {
      from: "caocao", to: "guojia",
      label: "좋은 말로 답장", kind: "kin", appearEp: 13,
      labelAt: { x: 76.0, y: 63.3 },
      say: "조조가 유비의 편지에 화를 내자 곽가가 ‘좋은 말로 답장해 마음을 늦추라’고 권했어요."
    },
    {
      from: "chengong", to: "lvbu",
      label: "연주를 노림", kind: "bond", appearEp: 13,
      labelAt: { x: 64.1, y: 42.6 },
      say: "진궁이 장막을 찾아가 ‘조조가 서주로 간 지금 연주가 비었다’고 꾀를 냈고, 여포가 복양을 점령했어요."
    }
  ]
};
