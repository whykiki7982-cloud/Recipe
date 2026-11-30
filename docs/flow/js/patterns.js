/* ============================================================
   랩 박자 훈련소 — patterns.js
   랩 쪼개기 20종 커리큘럼 (기초 Lv1 · 중급 Lv2 · 실전 Lv3)
   p  : 패턴 시작 기준 박 위치 (0 = 1박, 4 = 다음 마디 1박)
   acc: 악센트 세기 (0~1) — 0.8 이상이면 '강' 타격(클랩 겹침)
   o  : 밀고 당기는 오프셋(ms) — 레이백 같은 사람 느낌용
   subs: 박마다 화면 칸 수 (2=8분, 3=3연음, 4=16분, 5=5연음)
   ============================================================ */
(function () {
  const FLOW = (window.FLOW = window.FLOW || {});
  const n = (p, acc, o) => ({ p: p, acc: acc == null ? 0.75 : acc, o: o || 0 });

  function sixteenths(bars, accFn) {
    const out = [];
    for (let i = 0; i < bars * 16; i++) {
      const p = i / 4;
      out.push(n(p, accFn ? accFn(i, p) : (i % 4 === 0 ? 0.95 : 0.45)));
    }
    return out;
  }

  const P = [];
  const add = o => P.push(o);

  /* ---------------- Lv1 · 기초 ---------------- */
  add({
    id: 'p01', no: 1, lv: 1, ko: '정박 4분음표', en: 'Quarter', bars: 1,
    subs: [4, 4, 4, 4],
    tip: '1·2·3·4 네 번만. 발을 구르듯 크게.',
    notes: [n(0, 1), n(1, 0.72), n(2, 0.9), n(3, 0.72)]
  });

  add({
    id: 'p02', no: 2, lv: 1, ko: '8분음표 스트레이트', en: '8th Straight', bars: 1,
    subs: [2, 2, 2, 2],
    tip: '한 박에 두 번, 칸 사이를 똑같이 나눠요.',
    notes: [
      n(0, 1), n(0.5, 0.6), n(1, 0.9), n(1.5, 0.6),
      n(2, 0.9), n(2.5, 0.6), n(3, 0.9), n(3.5, 0.6)
    ]
  });

  add({
    id: 'p03', no: 3, lv: 1, ko: '8분 엇박 (업비트)', en: '8th Offbeat', bars: 1,
    subs: [2, 2, 2, 2],
    tip: '정박은 비우고 모두 「&」에만. 어깨로 &를 느껴요.',
    notes: [n(0.5, 0.88), n(1.5, 0.88), n(2.5, 0.88), n(3.5, 0.88)]
  });

  add({
    id: 'p04', no: 4, lv: 1, ko: '16분음표 기본', en: '16th Basic', bars: 1,
    subs: [4, 4, 4, 4],
    tip: '1-e-&-a를 또박또박. 손목을 가볍게.',
    notes: sixteenths(1)
  });

  add({
    id: 'p05', no: 5, lv: 1, ko: '16분 강약 악센트', en: '16th Accent', bars: 1,
    subs: [4, 4, 4, 4],
    tip: '16칸 중 4칸만 세게: 1 · 2의& · 3의e · 4의a.',
    notes: sixteenths(1, (i) => ([0, 5, 10, 15].indexOf(i) >= 0 ? 1 : 0.34))
  });

  add({
    id: 'p06', no: 6, lv: 1, ko: '8분 싱코페이션', en: '8th Syncopation', bars: 1,
    subs: [2, 2, 2, 2],
    tip: '2박·4박 스네어 반박 앞을 먼저 찍고 들어가 보세요.',
    notes: [
      n(0, 1), n(0.5, 0.55), n(1.5, 0.95), n(2, 0.82), n(2.5, 0.55), n(3.5, 0.95)
    ]
  });

  /* ---------------- Lv2 · 중급 ---------------- */
  add({
    id: 'p07', no: 7, lv: 2, ko: '16분 싱코페이션 A', en: '16th Sync Push', bars: 1,
    subs: [4, 4, 4, 4],
    tip: '정박 1 뒤로 각 박의 마지막 칸(a)만. 앞으로 미는 느낌.',
    notes: [n(0, 1), n(0.75, 0.9), n(1.75, 0.86), n(2.75, 0.86), n(3.75, 0.9)]
  });

  add({
    id: 'p08', no: 8, lv: 2, ko: '16분 싱코페이션 B (바운스)', en: '16th Bounce', bars: 1,
    subs: [4, 4, 4, 4],
    tip: '1-e-(쉼)-a로 굴리는 붐뱁 바운스.',
    notes: [
      n(0, 1), n(0.25, 0.45), n(0.75, 0.62),
      n(1, 0.9), n(1.5, 0.6),
      n(2, 0.9), n(2.25, 0.45), n(2.75, 0.62),
      n(3, 0.88), n(3.5, 0.7)
    ]
  });

  add({
    id: 'p09', no: 9, lv: 2, ko: '3연음 트립릿 기본', en: 'Triplet 8th', bars: 1,
    subs: [3, 3, 3, 3],
    tip: '한 박을 셋으로: 다-다-다. 힙합의 기본 그루브.',
    notes: (function () {
      const out = [];
      for (let b = 0; b < 4; b++) {
        out.push(n(b, 1));
        out.push(n(b + 1 / 3, 0.55));
        out.push(n(b + 2 / 3, 0.66));
      }
      return out;
    })()
  });

  add({
    id: 'p10', no: 10, lv: 2, ko: '3연음 스킵 (바운스)', en: 'Triplet Skip', bars: 1,
    subs: [3, 3, 3, 3],
    tip: '셋 중 가운데를 빼고 1-3만. 스윙처럼 튀는 바운스.',
    notes: [
      n(0, 1), n(2 / 3, 0.8), n(1, 0.9), n(1 + 2 / 3, 0.8),
      n(2, 0.9), n(2 + 2 / 3, 0.8), n(3, 0.9), n(3 + 2 / 3, 0.85)
    ]
  });

  add({
    id: 'p11', no: 11, lv: 2, ko: '16분 → 3연음 전환', en: '16th → Triplet', bars: 1,
    subs: [4, 4, 3, 3],
    tip: '앞 두 박은 16분, 뒤 두 박은 3연음으로 갈아타요.',
    notes: [
      n(0, 1), n(0.25, 0.45), n(0.5, 0.55), n(0.75, 0.45),
      n(1, 0.95), n(1.25, 0.45), n(1.5, 0.55), n(1.75, 0.45),
      n(2, 0.95), n(2 + 1 / 3, 0.55), n(2 + 2 / 3, 0.66),
      n(3, 0.95), n(3 + 1 / 3, 0.55), n(3 + 2 / 3, 0.66)
    ]
  });

  add({
    id: 'p12', no: 12, lv: 2, ko: '셔플 · 스윙 8분 (66%)', en: 'Swing 8th', bars: 1,
    subs: [3, 3, 3, 3],
    groove: 'swing',
    tip: '두 번째 8분을 살짝 늦게. 66% 스윙 그루브.',
    notes: [
      n(0, 1), n(2 / 3, 0.6), n(1, 0.9), n(1 + 2 / 3, 0.6),
      n(2, 0.9), n(2 + 2 / 3, 0.6), n(3, 0.9), n(3 + 2 / 3, 0.65)
    ]
  });

  add({
    id: 'p13', no: 13, lv: 2, ko: '3-3-2 트레실로', en: 'Tresillo 3+3+2', bars: 1,
    subs: [4, 4, 4, 4],
    tip: '3칸+3칸+2칸. 랩에서 제일 많이 쓰는 굴러가는 리듬.',
    notes: [
      n(0, 1), n(0.75, 0.8), n(1.5, 0.95),
      n(2, 0.95), n(2.75, 0.8), n(3.5, 0.95)
    ]
  });

  /* ---------------- Lv3 · 실전 ---------------- */
  add({
    id: 'p14', no: 14, lv: 3, ko: '3:4 폴리리듬', en: 'Polyrhythm 3 over 4', bars: 2,
    subs: [3, 3, 3, 3, 3, 3, 3, 3],
    tip: '4박 위에 3개씩. 마디를 넘어 계속 겹쳐요.',
    notes: [
      n(0, 1, 0), n(4 / 3, 0.85, 0), n(8 / 3, 0.85, 0),
      n(4, 1, 0), n(16 / 3, 0.85, 0), n(20 / 3, 0.85, 0)
    ]
  });

  add({
    id: 'p15', no: 15, lv: 3, ko: '5연음 퀸튜플렛', en: 'Quintuplet', bars: 1,
    subs: [5, 5, 5, 5],
    tip: '한 박에 다섯 번. 아주 촘촘하게 굴려요.',
    notes: (function () {
      const out = [];
      for (let b = 0; b < 4; b++) {
        for (let k = 0; k < 5; k++) {
          out.push(n(b + k / 5, k === 0 ? 1 : (k === 2 ? 0.7 : 0.42)));
        }
      }
      return out;
    })()
  });

  add({
    id: 'p16', no: 16, lv: 3, ko: '점8분 스태거', en: 'Dotted 8th', bars: 1,
    subs: [4, 4, 4, 4],
    tip: '0.75박씩 밀려나는 간격. 칸이 한 칸씩 어긋나요.',
    notes: [
      n(0, 1), n(0.75, 0.7), n(1.5, 0.9), n(2.25, 0.7), n(3, 0.9), n(3.75, 0.72)
    ]
  });

  add({
    id: 'p17', no: 17, lv: 3, ko: '더블타임 스위치', en: 'Double Time Switch', bars: 2,
    subs: [2, 2, 2, 2, 4, 4, 4, 4],
    tip: '1마디는 8분, 2마디는 16분으로 급가속.',
    notes: (function () {
      const out = [];
      for (let i = 0; i < 8; i++) out.push(n(i * 0.5, i % 2 === 0 ? 0.95 : 0.55));
      for (let i = 0; i < 16; i++) out.push(n(4 + i / 4, i % 4 === 0 ? 0.95 : 0.45));
      return out;
    })()
  });

  add({
    id: 'p18', no: 18, lv: 3, ko: '하프타임 레이백', en: 'Half Time Layback', bars: 1,
    subs: [4, 4, 4, 4],
    groove: 'halftime',
    tip: '1박·3박만, 살짝 뒤로 눕혀서. 서두르지 마세요.',
    notes: [n(0, 1, 0), n(2, 0.95, 45), n(3.5, 0.5, 60)]
  });

  add({
    id: 'p19', no: 19, lv: 3, ko: '스탑 앤 고 (브레이크)', en: 'Stop & Go', bars: 1,
    subs: [2, 2, 4, 4],
    tip: '3박을 비우고 4박에서 몰아치기. 쉼표가 포인트!',
    notes: [
      n(0, 1), n(0.5, 0.62), n(1, 0.9), n(1.5, 0.62),
      n(3, 1), n(3.25, 0.72), n(3.5, 0.8), n(3.75, 0.86)
    ]
  });

  add({
    id: 'p20', no: 20, lv: 3, ko: '실전 콤보 (2마디)', en: 'Pro Flow Combo', bars: 2,
    subs: [2, 4, 2, 4, 3, 2, 4, 2],
    tip: '8분+16분+3연음+3-3-2를 2마디로. 실전 플로우.',
    notes: [
      n(0, 1), n(0.5, 0.6), n(1, 0.9), n(1.5, 0.6), n(1.75, 0.7),
      n(2.5, 0.85), n(3, 0.9), n(3.25, 0.6), n(3.5, 0.7), n(3.75, 0.8),
      n(4, 1), n(4 + 1 / 3, 0.6), n(4 + 2 / 3, 0.7),
      n(5.5, 0.8), n(6, 0.95), n(6.75, 0.75), n(7.5, 0.85)
    ]
  });

  /* ---------------- 파생 정보 ---------------- */
  const LV_LABEL = { 1: 'Lv1 기초', 2: 'Lv2 중급', 3: 'Lv3 실전' };
  const LV_NAME = { 1: '기초', 2: '중급', 3: '실전' };

  P.forEach(p => {
    p.notes.sort((a, b) => a.p - b.p);
    p.durBeats = p.bars * 4;
    p.lvLabel = LV_LABEL[p.lv];
    p.lvName = LV_NAME[p.lv];
    p.count = p.notes.length;
  });

  FLOW.patterns = P;
  FLOW.lvLabel = LV_LABEL;
  FLOW.byId = function (id) { return P.filter(p => p.id === id)[0] || null; };
  FLOW.next = function (id) {
    const i = P.map(p => p.id).indexOf(id);
    return i >= 0 && i + 1 < P.length ? P[i + 1] : null;
  };
})();
