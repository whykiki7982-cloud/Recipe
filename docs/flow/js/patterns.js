/* ============================================================
   랩 박자 훈련소 v2 — patterns.js
   커리큘럼 22종(Lv1·Lv2·Lv3) + 중간 테스트 5단계 + 한/영 추천 가사
   p  : 패턴 시작 기준 박 위치 (0 = 1박)
   acc: 악센트 세기 (0.8 이상 = 강)
   o  : 밀고 당기는 오프셋(ms)
   subs: 박마다 칸 수 (2=8분, 3=3연음, 4=16분, 5=5연음)
   ============================================================ */
(function () {
  const FLOW = (window.FLOW = window.FLOW || {});
  const n = (p, acc, o) => ({ p: p, acc: acc == null ? 0.75 : acc, o: o || 0 });

  function sixteenths(bars, accFn) {
    const out = [];
    for (let i = 0; i < bars * 16; i++) {
      const p = i / 4;
      out.push(n(p, accFn ? accFn(i, p) : (i % 4 === 0 ? 0.95 : 0.42)));
    }
    return out;
  }

  const P = [];
  const add = o => P.push(o);

  /* ---------------- Lv1 · 기초 ---------------- */
  add({
    id: 'p01', no: 1, lv: 1, ko: '정박 4분음표', en: 'Quarter', bars: 1,
    subs: [4, 4, 4, 4],
    tip: '1·2·3·4 네 번만, 크게',
    lyric: { ko: '하 나 둘 셋', en: 'one two three four' },
    notes: [n(0, 1), n(1, 0.72), n(2, 0.9), n(3, 0.72)]
  });

  add({
    id: 'p02', no: 2, lv: 1, ko: '8분음표', en: '8th Notes', bars: 1,
    subs: [2, 2, 2, 2],
    tip: '한 박에 두 번, 똑같이 나눠서',
    lyric: { ko: '박 자 에 맞 춰 서 가 자', en: 'one and a two and a three four' },
    notes: [
      n(0, 1), n(0.5, 0.58), n(1, 0.9), n(1.5, 0.58),
      n(2, 0.9), n(2.5, 0.58), n(3, 0.9), n(3.5, 0.58)
    ]
  });

  add({
    id: 'p03', no: 3, lv: 1, ko: '8분 엇박', en: 'Off-beat 8th', bars: 1,
    subs: [2, 2, 2, 2],
    tip: '정박은 비우고 「&」에만',
    lyric: { ko: '엇 박 을 타', en: 'and off and off' },
    notes: [n(0.5, 0.88), n(1.5, 0.88), n(2.5, 0.88), n(3.5, 0.88)]
  });

  add({
    id: 'p04', no: 4, lv: 1, ko: '16분음표', en: '16th Notes', bars: 1,
    subs: [4, 4, 4, 4],
    tip: '1-e-&-a 또박또박',
    lyric: { ko: '빠 르 게 달 려 가 멈 추 지 말 고 끝 까 지 가 자', en: 'run it fast and ne-ver stop the flow to-night on the beat go now' },
    notes: sixteenths(1)
  });

  add({
    id: 'p05', no: 5, lv: 1, ko: '16분 강약', en: '16th Accent', bars: 1,
    subs: [4, 4, 4, 4],
    tip: '네 칸 중 한 칸만 세게',
    lyric: { ko: '강 하 게 약 하 게 강 하 게 약 하 게 두 번 두 번', en: 'loud and soft and loud and soft on the beat yeah now do it twice go' },
    notes: sixteenths(1, i => ([0, 5, 10, 15].indexOf(i) >= 0 ? 1 : 0.32))
  });

  add({
    id: 'p06', no: 6, lv: 1, ko: '8분 싱코페이션', en: '8th Syncopation', bars: 1,
    subs: [2, 2, 2, 2],
    tip: '2·4박 앞을 먼저 찍고 들어가기',
    lyric: { ko: '박 자 를 밀 어 서', en: 'push the beat a-head now' },
    notes: [n(0, 1), n(0.5, 0.55), n(1.5, 0.95), n(2, 0.82), n(2.5, 0.55), n(3.5, 0.95)]
  });

  /* ---------------- Lv2 · 중급 ---------------- */
  add({
    id: 'p07', no: 7, lv: 2, ko: '16분 싱코페이션', en: '16th Push', bars: 1,
    subs: [4, 4, 4, 4],
    tip: '각 박의 마지막 칸(a)만',
    lyric: { ko: '밀 어 서 가 자', en: 'push it for-ward now' },
    notes: [n(0, 1), n(0.75, 0.9), n(1.75, 0.86), n(2.75, 0.86), n(3.75, 0.9)]
  });

  add({
    id: 'p08', no: 8, lv: 2, ko: '16분 바운스', en: '16th Bounce', bars: 1,
    subs: [4, 4, 4, 4],
    tip: '1-e-(쉼)-a로 굴리기',
    lyric: { ko: '붐 뱁 바 운 스 를 타 고 가 자', en: 'bounce with the kick and the snare on the top' },
    notes: [
      n(0, 1), n(0.25, 0.45), n(0.75, 0.62),
      n(1, 0.9), n(1.5, 0.6),
      n(2, 0.9), n(2.25, 0.45), n(2.75, 0.62),
      n(3, 0.88), n(3.5, 0.7)
    ]
  });

  add({
    id: 'p09', no: 9, lv: 2, ko: '3연음 기본', en: 'Triplet 8th', bars: 1,
    subs: [3, 3, 3, 3],
    tip: '한 박을 셋으로 다-다-다',
    lyric: { ko: '리 듬 을 셋 으 로 나 눠 서 천 천 히', en: 'split it in three and roll it out slow and tight now' },
    notes: (function () {
      const out = [];
      for (let b = 0; b < 4; b++) {
        out.push(n(b, 1), n(b + 1 / 3, 0.55), n(b + 2 / 3, 0.66));
      }
      return out;
    })()
  });

  add({
    id: 'p10', no: 10, lv: 2, ko: '3연음 스킵', en: 'Triplet Skip', bars: 1,
    subs: [3, 3, 3, 3],
    tip: '셋 중 가운데를 빼고 1-3',
    lyric: { ko: '스 킵 하 면 서 가 자 요', en: 'skip it and bounce on the beat now' },
    notes: [
      n(0, 1), n(2 / 3, 0.8), n(1, 0.9), n(1 + 2 / 3, 0.8),
      n(2, 0.9), n(2 + 2 / 3, 0.8), n(3, 0.9), n(3 + 2 / 3, 0.85)
    ]
  });

  add({
    id: 'p11', no: 11, lv: 2, ko: '16분 → 3연음', en: '16th to Triplet', bars: 1,
    subs: [4, 4, 3, 3],
    tip: '앞 두 박 16분, 뒤 두 박 3연음',
    lyric: { ko: '앞 은 십 육 분 뒤 는 셋 잇 단 으 로 가 자', en: 'six-teen notes then trip-let rolls all the way through the bar now' },
    notes: [
      n(0, 1), n(0.25, 0.45), n(0.5, 0.55), n(0.75, 0.45),
      n(1, 0.95), n(1.25, 0.45), n(1.5, 0.55), n(1.75, 0.45),
      n(2, 0.95), n(2 + 1 / 3, 0.55), n(2 + 2 / 3, 0.66),
      n(3, 0.95), n(3 + 1 / 3, 0.55), n(3 + 2 / 3, 0.66)
    ]
  });

  add({
    id: 'p12', no: 12, lv: 2, ko: '스윙 8분', en: 'Swing 8th', bars: 1,
    subs: [3, 3, 3, 3],
    tip: '두 번째 8분을 살짝 늦게',
    lyric: { ko: '스 윙 을 타 고 가 자 요', en: 'swing it and ride on the beat now' },
    notes: [
      n(0, 1), n(2 / 3, 0.6), n(1, 0.9), n(1 + 2 / 3, 0.6),
      n(2, 0.9), n(2 + 2 / 3, 0.6), n(3, 0.9), n(3 + 2 / 3, 0.65)
    ]
  });

  add({
    id: 'p13', no: 13, lv: 2, ko: '3-3-2 트레실로', en: 'Tresillo 3+3+2', bars: 1,
    subs: [4, 4, 4, 4],
    tip: '3칸+3칸+2칸, 랩에서 제일 많이 쓰는 리듬',
    lyric: { ko: '세 칸 세 칸 두 칸', en: 'three three two and then one' },
    notes: [n(0, 1), n(0.75, 0.8), n(1.5, 0.95), n(2, 0.95), n(2.75, 0.8), n(3.5, 0.95)]
  });

  /* ---------------- Lv3 · 실전 ---------------- */
  add({
    id: 'p14', no: 14, lv: 3, ko: '3:4 폴리리듬', en: 'Polyrhythm 3 over 4', bars: 2,
    subs: [3, 3, 3, 3, 3, 3, 3, 3],
    tip: '4박 위에 3개씩, 마디를 넘어 겹치기',
    lyric: { ko: '셋 이 네 박 위 로', en: 'three o-ver four on top' },
    notes: [
      n(0, 1), n(4 / 3, 0.85), n(8 / 3, 0.85),
      n(4, 1), n(16 / 3, 0.85), n(20 / 3, 0.85)
    ]
  });

  add({
    id: 'p15', no: 15, lv: 3, ko: '5연음', en: 'Quintuplet', bars: 1,
    subs: [5, 5, 5, 5],
    tip: '한 박에 다섯 번, 아주 촘촘하게',
    lyric: { ko: '다 섯 씩 나 눠 서 굴 려 가 자 지 금 부 터 끝 까 지 가 자 요', en: 'roll it in five and keep it tight from the ve-ry first bar to the end right now go' },
    notes: (function () {
      const out = [];
      for (let b = 0; b < 4; b++) {
        for (let k = 0; k < 5; k++) out.push(n(b + k / 5, k === 0 ? 1 : (k === 2 ? 0.7 : 0.42)));
      }
      return out;
    })()
  });

  add({
    id: 'p16', no: 16, lv: 3, ko: '점8분 스태거', en: 'Dotted 8th', bars: 1,
    subs: [4, 4, 4, 4],
    tip: '0.75박씩 밀려나는 간격',
    lyric: { ko: '점 음 표 로 밀 어', en: 'dot-ted eighths push it now' },
    notes: [n(0, 1), n(0.75, 0.7), n(1.5, 0.9), n(2.25, 0.7), n(3, 0.9), n(3.75, 0.72)]
  });

  add({
    id: 'p17', no: 17, lv: 3, ko: '더블타임 스위치', en: 'Double Time', bars: 2,
    subs: [2, 2, 2, 2, 4, 4, 4, 4],
    tip: '1마디 8분 → 2마디 16분 급가속',
    lyric: { ko: '처 음 은 느 리 게 다 음 은 두 배 로 달 려 가 자 멈 추 지 말 고 끝 까 지', en: 'start it slow then go dou-ble time keep it run-ning fast all the way to the ve-ry end now go yeah' },
    notes: (function () {
      const out = [];
      for (let i = 0; i < 8; i++) out.push(n(i * 0.5, i % 2 === 0 ? 0.95 : 0.55));
      for (let i = 0; i < 16; i++) out.push(n(4 + i / 4, i % 4 === 0 ? 0.95 : 0.45));
      return out;
    })()
  });

  add({
    id: 'p18', no: 18, lv: 3, ko: '하프타임 레이백', en: 'Half Time', bars: 1,
    subs: [4, 4, 4, 4],
    tip: '1·3박만, 살짝 뒤로 눕혀서',
    lyric: { ko: '천 천 히', en: 'slow it down' },
    notes: [n(0, 1, 0), n(2, 0.95, 45), n(3.5, 0.5, 60)]
  });

  add({
    id: 'p19', no: 19, lv: 3, ko: '스탑 앤 고', en: 'Stop & Go', bars: 1,
    subs: [2, 2, 4, 4],
    tip: '3박 비우고 4박에 몰아치기',
    lyric: { ko: '멈 추 고 다 시 몰 아 쳐', en: 'stop then rush it all a-gain now' },
    notes: [
      n(0, 1), n(0.5, 0.62), n(1, 0.9), n(1.5, 0.62),
      n(3, 1), n(3.25, 0.72), n(3.5, 0.8), n(3.75, 0.86)
    ]
  });

  add({
    id: 'p20', no: 20, lv: 3, ko: '실전 콤보 (2마디)', en: 'Pro Combo', bars: 2,
    subs: [2, 4, 2, 4, 3, 2, 4, 2],
    tip: '8분·16분·3연음·3-3-2를 2마디로',
    lyric: { ko: '붐 뱁 위 에 서 리 듬 을 타 고 셋 잇 단 으 로 넘 어', en: 'ride the boom bap and then roll in-to trip-lets all through the bar now go' },
    notes: [
      n(0, 1), n(0.5, 0.6), n(1, 0.9), n(1.5, 0.6), n(1.75, 0.7),
      n(2.5, 0.85), n(3, 0.9), n(3.25, 0.6), n(3.5, 0.7), n(3.75, 0.8),
      n(4, 1), n(4 + 1 / 3, 0.6), n(4 + 2 / 3, 0.7),
      n(5.5, 0.8), n(6, 0.95), n(6.75, 0.75), n(7.5, 0.85)
    ]
  });

  add({
    id: 'p21', no: 21, lv: 2, ko: '8분 → 16분 빌드', en: 'Build Up', bars: 1,
    subs: [2, 4, 4, 2],
    tip: '8분으로 시작해 16분으로 조여들기',
    lyric: { ko: '여 덟 분 에 서 십 육 분 으 로', en: 'eighths to six-teenths build it up let it go' },
    notes: [
      n(0, 1), n(0.5, 0.6),
      n(1, 0.9), n(1.25, 0.5), n(1.5, 0.62), n(1.75, 0.5),
      n(2.5, 0.85), n(3, 0.9), n(3.25, 0.5), n(3.5, 0.62)
    ]
  });

  add({
    id: 'p22', no: 22, lv: 3, ko: '트랩 햇 롤', en: 'Trap Hat Roll', bars: 1,
    subs: [2, 2, 3, 3],
    tip: '후반 두 박을 3연음으로 굴리기',
    lyric: { ko: '트 랩 처 럼 달 려 가 자 요 요', en: 'trap it out and ride the hats all night now' },
    notes: [
      n(0, 1), n(0.5, 0.62), n(1, 0.9), n(1.5, 0.62),
      n(2, 0.95), n(2 + 1 / 3, 0.5), n(2 + 2 / 3, 0.6),
      n(3, 0.95), n(3 + 1 / 3, 0.5), n(3 + 2 / 3, 0.6)
    ]
  });

  /* ---------------- 파생 정보 ---------------- */
  const LV_LABEL = { 1: 'Lv1 기초', 2: 'Lv2 중급', 3: 'Lv3 실전' };
  const LV_NAME = { 1: '기초', 2: '중급', 3: '실전' };
  const tok = s => String(s || '').split(/[\s\-]+/).filter(Boolean);

  P.forEach(p => {
    p.notes.sort((a, b) => a.p - b.p);
    p.durBeats = p.bars * 4;
    p.lvLabel = LV_LABEL[p.lv];
    p.lvName = LV_NAME[p.lv];
    p.count = p.notes.length;
    p.byBar = [];
    for (let b = 0; b < p.bars; b++) p.byBar[b] = [];
    p.notes.forEach((nt, i) => {
      const b = Math.floor(nt.p / 4 + 1e-9);
      (p.byBar[b] || p.byBar[p.bars - 1]).push({ note: nt, i: i, pInBar: nt.p - b * 4 });
    });
    /* 표기에 쓸 음표 길이: 같은 마디의 다음 음표까지 */
    p.byBar.forEach(items => {
      items.forEach((it, k) => {
        it.dur = k + 1 < items.length ? items[k + 1].pInBar - it.pInBar : Math.max(0.2, 4 - it.pInBar);
      });
    });
    p.lyric = {
      ko: tok(p.lyric && p.lyric.ko),
      en: tok(p.lyric && p.lyric.en)
    };
    ['ko', 'en'].forEach(lang => {
      const arr = p.lyric[lang];
      p.lyricByBar = p.lyricByBar || { ko: [], en: [] };
      let k = 0;
      for (let b = 0; b < p.bars; b++) {
        const cnt = p.byBar[b].length;
        p.lyricByBar[lang][b] = arr.slice(k, k + cnt);
        k += cnt;
      }
    });
  });

  /* ---------------- 중간 테스트 (콤보 챌린지) ---------------- */
  const byId = id => P.filter(p => p.id === id)[0];
  const T = [
    {
      id: 't1', no: 1, ko: '기초 콤보', en: 'Basics Combo',
      ids: ['p01', 'p02', 'p03', 'p04'],
      tip: '정박 → 8분 → 엇박 → 16분'
    },
    {
      id: 't2', no: 2, ko: '받아치기 콤보', en: 'Accent Combo',
      ids: ['p02', 'p05', 'p06', 'p03'],
      tip: '강약과 싱코페이션 섞기'
    },
    {
      id: 't3', no: 3, ko: '중급 싱코 콤보', en: 'Syncopation Combo',
      ids: ['p07', 'p08', 'p13', 'p06'],
      tip: '밀어치기와 3-3-2'
    },
    {
      id: 't4', no: 4, ko: '트립릿 콤보', en: 'Triplet Combo',
      ids: ['p09', 'p10', 'p11', 'p12'],
      tip: '3연음과 스윙'
    },
    {
      id: 't5', no: 5, ko: '실전 콤보', en: 'Pro Combo',
      ids: ['p13', 'p16', 'p20'],
      tip: '실전 리듬을 4마디로'
    }
  ];

  T.forEach(t => {
    t.slots = [];
    t.ids.forEach(id => {
      const p = byId(id);
      for (let b = 0; b < p.bars; b++) t.slots.push({ pat: p, idx: b });
    });
    t.bars = t.slots.length;
    t.count = t.slots.reduce((s, sl) => s + sl.pat.byBar[sl.idx].length, 0);
    /* 이 테스트가 속한 레벨 = 구성 패턴 중 가장 높은 레벨 */
    t.lv = t.ids.reduce((m, id) => Math.max(m, byId(id).lv), 1);
  });

  FLOW.patterns = P;
  FLOW.tests = T;
  FLOW.items = P.concat(T);
  FLOW.lvLabel = LV_LABEL;
  FLOW.byId = function (id) {
    for (let i = 0; i < P.length; i++) if (P[i].id === id) return P[i];
    for (let i = 0; i < T.length; i++) if (T[i].id === id) return T[i];
    return null;
  };
  FLOW.next = function (id) {
    for (let i = 0; i < P.length; i++) {
      if (P[i].id === id && i + 1 < P.length) return P[i + 1];
    }
    return null;
  };
})();
