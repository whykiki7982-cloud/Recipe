/* ============================================================
   어린이 한국사 만화 — 유물 도감 데이터 (artifacts-data.js)
   ------------------------------------------------------------
   ▶ 새 회차의 유물을 하나 더 넣으려면 artifacts 배열에 객체를 추가하세요.
        id, name, era, period, ep, img(artifacts/xxx.webp),
        madeBy(누가 만들었나요), purpose(무엇에 썼나요),
        story(어린이 눈높이 설명), where(지금 볼 수 있는 곳),
        whereNote(관람 팁 · 선택), tags[]
     1) images CLI 로 유물 그림을 만들어 artifacts/ 폴더에 넣습니다.
        예) images "clean museum object illustration ..." --out .../artifacts/xxx.webp
        (PNG로 나오면 WebP로 바꿔 주세요 — 720×720 정도면 충분해요)
     2) ep 에 '몇 화에서 해금되는지'를 적습니다. 그 회차가 올라오면
        잠겨 있던 카드가 열립니다.
     3) sw.js 캐시 이름을 올리면 끝!
   ▶ 유물 정보는 박물관 안내와 교과서를 기준으로 적었습니다.
     전시 위치는 바뀔 수 있으니 방문 전에 박물관 홈페이지를 확인하세요.
   ============================================================ */

window.HISTORY_ART = {
  updated: "2026-11-30",

  eras: [
    { id: "gojoseon", name: "고조선", color: "#A5703C", soft: "#FBEECB" },
    { id: "three",    name: "삼국시대", color: "#3E7C5A", soft: "#E7F2E9" },
    { id: "goryeo",   name: "고려",    color: "#2E5E8C", soft: "#E4ECF6" },
    { id: "joseon",   name: "조선",    color: "#8A63A8", soft: "#F1E6F7" },
    { id: "modern",   name: "근현대",  color: "#A03B3B", soft: "#F8E0E0" }
  ],

  artifacts: [
    {
      id: "bipah",
      name: "비파형 동검",
      era: "gojoseon",
      eraName: "고조선",
      period: "청동기 시대",
      ep: 1,
      img: "artifacts/bipah-donggeom.webp",
      madeBy: "고조선의 지배자와 제사장",
      purpose: "싸울 때 쓰는 무기이면서, 나라를 이끄는 사람의 힘과 권위를 보여 주는 물건이었어요.",
      story: "칼의 가운데가 비파(둥근 악기)처럼 볼록하게 생겨서 '비파형 동검'이라고 불러요. 고조선과 만주, 한반도 북쪽에서 많이 나오는데, 이 검을 가진 사람은 그 지역을 다스리는 힘 있는 사람이었다고 보아요. 중국이나 일본에서 나오는 검과 생김새가 달라서, 고조선만의 독특한 문화를 보여 주는 대표 유물이랍니다.",
      where: "국립중앙박물관 · 고조선실 (서울 용산)",
      whereNote: "상설전시관 고조선실에서 비파형 동검과 미송리식 토기를 함께 볼 수 있어요. 관람은 무료예요.",
      tags: ["청동기", "무기", "권위"]
    },
    {
      id: "goindol",
      name: "탁자식(북방식) 고인돌",
      era: "gojoseon",
      eraName: "고조선",
      period: "청동기 시대",
      ep: 1,
      img: "artifacts/goindol.webp",
      madeBy: "고조선의 지배자를 위해 마을 사람들이 함께",
      purpose: "힘 있는 지배자를 기리고, 그 사람의 자리를 오래 남기기 위해 큰 돌로 만든 무덤이에요.",
      story: "고인돌은 '고인(받쳐 놓은) 돌'이라는 뜻이에요. 네모난 받침돌 위에 거대한 덮개돌을 올린 탁자 모양을 '탁자식' 또는 '북방식'이라고 불러요. 수 톤씩 되는 돌을 옮기고 올리려면 많은 사람이 힘을 모아야 했지요. 무덤이 크다는 것은 그만큼 나라를 이끄는 힘이 있었다는 뜻이기도 해요.",
      where: "인천 강화 부근리 고인돌 · 전북 고창 · 전남 화순 고인돌 유적",
      whereNote: "고창·화순·강화의 고인돌 유적은 2000년에 유네스코 세계유산으로 등록되었어요. 강화도에서는 탁자식 고인돌을 직접 걸어서 볼 수 있답니다.",
      tags: ["청동기", "무덤", "세계유산"]
    },
    {
      id: "misongni",
      name: "미송리식 토기",
      era: "gojoseon",
      eraName: "고조선",
      period: "청동기 시대",
      ep: 1,
      img: "artifacts/misongni-pot.webp",
      madeBy: "고조선의 토기장이",
      purpose: "곡식이나 물 같은 것을 담아 두려고 흙을 빚어 만든 그릇이에요.",
      story: "목이 좁고 배가 불룩한 항아리 양쪽에 손잡이가 두 개 달린 그릇이에요. 평안북도 의주 미송리에서 처음 발견되어 '미송리식 토기'라고 불러요. 손잡이가 있어서 무겁게 담아도 들고 옮기기 좋았고, 빗살이나 짧은 선을 새긴 무늬도 있어요. 압록강 유역을 비롯한 서북한 지역에서 주로 나온답니다.",
      where: "국립중앙박물관 · 고조선실 (서울 용산)",
      whereNote: "비파형 동검 옆에 함께 전시되어 있어요. 손잡이가 두 개인 모양을 직접 찾아보세요.",
      tags: ["청동기", "그릇", "생활"]
    },
    {
      id: "next-bronze-mirror",
      name: "거친무늬 거울",
      era: "gojoseon",
      eraName: "고조선",
      period: "청동기 시대",
      ep: 2,
      img: "",
      madeBy: "고조선의 제사장",
      purpose: "제사를 지낼 때 쓰던 청동 거울이에요.",
      story: "다음 화에서 만나요!",
      where: "국립중앙박물관 · 고조선실 (서울 용산)",
      whereNote: "",
      tags: ["청동기", "제사"]
    }
  ]
};
