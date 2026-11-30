/* ============================================================
   RAP SYNC — data.js
   내장 3곡(붐뱁/트랩/사이퍼) 차트 컴파일 + 가사 파서
   ============================================================ */
(function () {
  const RG = (window.RG = window.RG || {});

  /* ---------- 유틸 ---------- */
  RG.util = {
    clamp(v, a, b) { return v < a ? a : v > b ? b : v; },
    lerp(a, b, t) { return a + (b - a) * t; },
    fmtTime(ms) {
      const s = Math.max(0, ms) / 1000;
      const m = Math.floor(s / 60);
      const r = Math.floor(s % 60);
      return m + ':' + String(r).padStart(2, '0');
    },
    fmtTimeMs(ms) {
      const t = Math.max(0, ms);
      const m = Math.floor(t / 60000);
      const s = Math.floor((t % 60000) / 1000);
      const cs = Math.floor((t % 1000) / 10);
      return m + ':' + String(s).padStart(2, '0') + '.' + String(cs).padStart(2, '0');
    },
    esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    },
    hashStr(s) {
      let h = 2166136261;
      for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
      return h >>> 0;
    },
    rng(seed) {
      let a = seed >>> 0;
      return function () {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    },
    /* 한글 음절 단위로 분리 (공백/문장부호는 표시용으로 남김) */
    splitSymbols(text) {
      const out = [];
      let wi = 0, wordStart = true;
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (/\s/.test(ch)) { wordStart = true; continue; }
        if (/[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9]/.test(ch)) {
          out.push({ ch, pos: i, wordStart, wordIndex: wi });
          if (wordStart) { wi++; wordStart = false; }
        }
      }
      return out;
    },
    /* 표시용: 원문 글자를 그대로 두고 음절에만 인덱스 부여 */
    buildLyricWords(text) {
      const words = [];
      let cur = [];
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === ' ') { if (cur.length) { words.push(cur); cur = []; } continue; }
        cur.push(ch);
      }
      if (cur.length) words.push(cur);
      return words;
    },
    syllables(text) {
      return RG.util.splitSymbols(text).map(s => s.ch);
    },
    countSyllables(text) { return RG.util.splitSymbols(text).length; },
    /* 표시용 단어 경계 계산 (공백 기준, 기호는 앞 단어에 붙임) */
    wordIndexOf(text) {
      const out = new Int32Array(String(text || '').length).fill(-1);
      let wi = -1, start = true;
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (/\s/.test(ch)) { start = true; continue; }
        if (/[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9]/.test(ch)) {
          if (start) { wi++; start = false; }
          out[i] = wi;
        }
      }
      return out;
    }
  };

  const U = RG.util;

  /* ---------- 레인 배치 ---------- */
  function makeLanes(n, rng, style) {
    const lanes = [];
    for (let i = 0; i < n; i++) {
      if (i === 0) {
        lanes.push(Math.floor(rng() * 4));
        continue;
      }
      const prev = lanes[i - 1];
      const avoid = i >= 2 ? lanes[i - 2] : -1;
      let cands = [0, 1, 2, 3].filter(l => l !== prev && l !== avoid);
      if (!cands.length) cands = [0, 1, 2, 3].filter(l => l !== prev);
      cands.sort((a, b) => Math.abs(a - prev) - Math.abs(b - prev));
      let lane;
      const r = rng();
      if (style === 'hard') {
        lane = r < 0.34 ? cands[0] : r < 0.62 ? (cands[1] != null ? cands[1] : cands[0]) : cands[Math.floor(rng() * cands.length)];
      } else if (style === 'normal') {
        lane = r < 0.5 ? cands[0] : r < 0.82 ? (cands[1] != null ? cands[1] : cands[0]) : cands[Math.floor(rng() * cands.length)];
      } else {
        lane = r < 0.62 ? cands[0] : r < 0.88 ? (cands[1] != null ? cands[1] : cands[0]) : cands[Math.floor(rng() * cands.length)];
      }
      lanes.push(lane);
    }
    return lanes;
  }

  /* ---------- 내장곡 정의 ---------- */
  const PENTA = [0, 3, 5, 7, 10];
  const DEFS = [
    {
      id: 'boombap-kitchen',
      title: '붐뱁 주방',
      artist: '푸딩 비트',
      emoji: '🍳',
      tagline: '엄마의 아침은 랩이다',
      bpm: 96,
      difficulty: 'easy',
      diffLabel: '쉬움',
      grid: 8,
      swing: 0.11,
      style: 'boombap',
      introBars: 1,
      outroBars: 1,
      cover: 'linear-gradient(135deg,#7dd3fc,#38bdf8 45%,#0ea5e9)',
      glow: 'rgba(56,189,248,.30)',
      lyrics: [
        '여섯 시 알람이 울려',
        '이불 박차고 불을 켜',
        '냄비 위에 물 올려',
        '보글보글 김 모락',
        '냉장고 활짝 열어 봐',
        '남은 채소 다 꺼내 봐',
        '칼로 싹싹 다듬고',
        '팬에 기름 살짝 둘러',
        '지글지글 소리 좋아',
        '간장 한 스푼 설탕 반',
        '비법 양념은 비밀',
        '하교 종소리 울려',
        '가방 던지고 밥 먹자',
        '오늘 반찬 합격',
        '숟가락 들고 하나 둘',
        '그릇까지 싹 비웠지',
        '설거지 가위바위보',
        '오늘은 내가 이겼어',
        '주방은 나의 무대',
        '붐뱁 비트에 맞춰서',
        '냄비 뚜껑 드럼처럼',
        '쿵쿵 치며 노를 저어',
        '엄마의 하루는 랩',
        '오늘도 맛있게 끝'
      ],
      prog: [45, 41, 48, 43]
    },
    {
      id: 'trap-dawn',
      title: '새벽 트랩',
      artist: '미드나잇 엄마',
      emoji: '🌙',
      tagline: '아이들 잠든 뒤, 나의 시간',
      bpm: 124,
      difficulty: 'normal',
      diffLabel: '보통',
      grid: 16,
      swing: 0.02,
      style: 'trap',
      introBars: 1,
      outroBars: 1,
      cover: 'linear-gradient(135deg,#c4b5fd,#a855f7 50%,#7c3aed)',
      glow: 'rgba(168,85,247,.32)',
      lyrics: [
        '아이들 잠든 새벽 두 시',
        '이어폰 끼고 비트를 틀지',
        '볼륨은 조금만 올려',
        '심장이 쿵쿵 거려',
        '거실 불은 다 꺼 두고',
        '핸드폰 불빛 하나만',
        '가사장 위에 펜을 들고',
        '오늘은 꼭 다 채워야지',
        '라임은 자꾸 굴러와',
        '머릿속이 여름 바다',
        '빠른 박자 위로 달려',
        '숨이 차도 멈추지 마',
        '한 소절씩 쌓아 올려',
        '내 목소리로 만든 박자',
        '아이들이 크면 들려줄래',
        '엄마도 이렇게 놀았단다',
        '새벽 트랩은 비밀',
        '아침엔 평범한 엄마',
        '낮엔 반찬 밤엔 랩',
        '두 얼굴이 다 나야',
        '쿵 치적 쿵 치적',
        '박자 놓치면 처음부터',
        '새벽이 짧아 아쉬워',
        '하지만 내일 또 와',
        '그래서 오늘 한 줄 더',
        '끝까지 불러 보자'
      ],
      prog: [45, 45, 41, 43]
    },
    {
      id: 'family-cipher',
      title: '패밀리 사이퍼',
      artist: '김씨네 패밀리',
      emoji: '🔥',
      tagline: '거실이 무대가 되는 밤',
      bpm: 110,
      difficulty: 'hard',
      diffLabel: '어려움',
      grid: 16,
      swing: 0.04,
      style: 'cipher',
      introBars: 1,
      outroBars: 1,
      cover: 'linear-gradient(135deg,#fda4af,#f472b6 48%,#c026d3)',
      glow: 'rgba(244,114,182,.30)',
      lyrics: [
        '아빠 엄마 딸 아들 다 모여',
        '거실 가운데서 랩 배틀 시작',
        '아빠는 낮은 목소리로 쿵쿵',
        '엄마는 박자 정확하게 딱딱',
        '딸은 가사 직접 써 왔어',
        '아들은 행성 얘기만 해',
        '쿵쿵 쿵쿵 비트 위에 올라',
        '가족이 하나가 되는 밤',
        '실수해도 웃으면서 넘어가',
        '박자 놓쳐도 다시 한 번',
        '랩은 실력이 아니야',
        '함께 즐기면 그게 최고',
        '아빠 한 소절 엄마 두 소절',
        '딸아이 애드리브 아들 박수',
        '거실이 무대가 되는 순간',
        '이불 밖은 위험해',
        '오늘 밤은 우리가 주인공',
        '내일도 또 하고 싶어',
        '랩 배틀 끝나고 치킨',
        '우리 가족 최고의 밤',
        '쿵 치적 쿵쿵 치적',
        '가사는 사랑이야',
        '박수 쳐 다 같이',
        '다음엔 더 잘해 보자'
      ],
      prog: [45, 48, 43, 41]
    }
  ];

  /* ---------- 차트 컴파일 ---------- */
  function compile(def) {
    const bpm = def.bpm;
    const beatMs = 60000 / bpm;
    const grid = def.grid || 8;
    const stepBeats = grid === 8 ? 0.5 : 0.25;
    const capacityPerBar = grid; // 4박 기준
    const rng = U.rng(U.hashStr(def.id || def.title || 'song'));
    const swingBeats = (def.swing || 0) * (grid === 8 ? 1 : 0.5);

    let beat = (def.introBars || 0) * 4;
    const lines = [];
    const notes = [];

    (def.lyrics || []).forEach((text, li) => {
      const sylls = U.splitSymbols(text);
      if (!sylls.length) { beat += 4; return; }
      const bars = Math.max(1, Math.ceil(sylls.length / capacityPerBar));
      const lineBeats = bars * 4;
      const startBeat = beat;
      const lanes = makeLanes(sylls.length, rng, def.style || 'normal');
      const lineNotes = [];
      sylls.forEach((s, i) => {
        const b = startBeat + i * stepBeats + (grid === 8 && i % 2 === 1 ? swingBeats : 0);
        const timeMs = Math.round(b * beatMs);
        const n = {
          timeMs,
          lane: lanes[i],
          syllable: s.ch,
          lineIndex: li,
          indexInLine: i,
          wordIndex: s.wordIndex
        };
        lineNotes.push(n);
        notes.push(n);
      });
      lines.push({
        index: li,
        text,
        startMs: Math.round(startBeat * beatMs),
        endMs: Math.round((startBeat + lineBeats) * beatMs),
        sylls,
        notes: lineNotes
      });
      beat = startBeat + lineBeats;
    });

    // 보컬 멜로디(랩 톤) 만들기
    lines.forEach((line, li) => {
      const root = (def.prog && def.prog[li % def.prog.length]) || 45;
      const lr = U.rng(U.hashStr((def.id || '') + ':mel:' + li));
      let deg = 0;
      line.notes.forEach((n, i) => {
        if (i === 0) deg = 0;
        else {
          const r = lr();
          if (r < 0.42) deg = 0;
          else if (r < 0.62) deg = 1;
          else if (r < 0.78) deg = 2;
          else if (r < 0.9) deg = 3;
          else deg = 4;
        }
        const oct = lr() < 0.12 ? 12 : 0;
        n.midi = root + 12 + PENTA[deg] + oct;
        n.durMs = 150;
      });
      for (let i = 0; i < line.notes.length; i++) {
        const cur = line.notes[i];
        const nxt = line.notes[i + 1];
        const gap = nxt ? nxt.timeMs - cur.timeMs : line.endMs - cur.timeMs;
        cur.durMs = U.clamp(Math.round(gap * 0.82), 70, 320);
      }
    });

    notes.sort((a, b) => a.timeMs - b.timeMs);
    const introMs = (def.introBars || 0) * 4 * beatMs;
    const lastTime = notes.length ? notes[notes.length - 1].timeMs : 0;
    const durationMs = Math.round(Math.max(lastTime + 4 * beatMs, (def.introBars || 0) * 4 * beatMs + 8 * beatMs));

    return {
      id: def.id,
      title: def.title,
      artist: def.artist || 'RAP SYNC',
      emoji: def.emoji || '🎤',
      tagline: def.tagline || '',
      bpm,
      difficulty: def.difficulty || 'normal',
      diffLabel: def.diffLabel || '보통',
      grid,
      style: def.style || 'boombap',
      swing: def.swing || 0,
      cover: def.cover || 'linear-gradient(135deg,#38bdf8,#a855f7)',
      glow: def.glow || 'rgba(56,189,248,.3)',
      prog: def.prog || [45, 41, 48, 43],
      introMs: Math.round(introMs),
      durationMs,
      lines,
      notes,
      builtin: true
    };
  }

  /* 외장 음원 곡 준비: 노트 정렬 · 라인 요약 (OTL 등 미리 분석한 차트) */
  function prepareExternal(def) {
    const notes = (def.notes || []).map((n, i) => ({
      timeMs: Math.max(0, Math.round(n.timeMs || 0)),
      lane: U.clamp(n.lane | 0, 0, 3),
      syllable: String(n.syllable == null ? '·' : n.syllable),
      lineIndex: n.lineIndex | 0,
      indexInLine: n.indexInLine != null ? n.indexInLine : i,
      wordIndex: n.wordIndex != null ? n.wordIndex : 0,
      charStart: n.charStart != null ? n.charStart : null,
      charEnd: n.charEnd != null ? n.charEnd : null
    })).sort((a, b) => a.timeMs - b.timeMs);
    const lines = (def.lines || def.lyrics || []).map((l, i) => {
      const text = typeof l === 'string' ? l : (l.text || '');
      return {
        index: i, text,
        startMs: (typeof l === 'object' && l.startMs != null) ? l.startMs : null,
        endMs: (typeof l === 'object' && l.endMs != null) ? l.endMs : null,
        words: (typeof l === 'object' && l.words) ? l.words : null,
        sylls: [], notes: []
      };
    });
    notes.forEach(n => { if (lines[n.lineIndex]) lines[n.lineIndex].notes.push(n); });
    lines.forEach(l => {
      if (!l.notes.length) return;
      if (l.startMs == null) l.startMs = l.notes[0].timeMs;
      if (l.endMs == null) l.endMs = l.notes[l.notes.length - 1].timeMs + 900;
    });
    const last = notes.length ? notes[notes.length - 1].timeMs : 0;
    return {
      id: def.id || 'external',
      title: def.title || '무제',
      artist: def.artist || 'RAP SYNC',
      emoji: def.emoji || '🎤',
      tagline: def.tagline || '',
      bpm: def.bpm || 0,
      difficulty: def.difficulty || 'normal',
      diffLabel: def.diffLabel || '보통',
      grid: 16,
      style: 'external',
      cover: def.cover || 'linear-gradient(135deg,#fb923c,#f43f5e 48%,#a855f7)',
      glow: def.glow || 'rgba(244,63,94,.32)',
      prog: def.prog || [45, 41, 48, 43],
      introMs: 0,
      durationMs: def.durationMs || Math.round(last + 2000),
      offsetMs: def.offsetMs || 0,
      beat: def.beat || null,
      audioUrl: def.audioUrl || null,
      audioUrls: def.audioUrls || null,
      featured: !!def.featured,
      meta: def.meta || null,
      builtin: true,
      lines,
      notes
    };
  }

  const cache = {};
  RG.data = {
    DEFS,
    builtin() {
      const list = DEFS.map(d => cache[d.id] || (cache[d.id] = compile(d)));
      if (window.OTL_SONG) {
        const o = window.OTL_SONG;
        const s = cache[o.id] || (cache[o.id] = prepareExternal(o));
        if (list.every(x => x.id !== s.id)) list.unshift(s);
      }
      if (window.OTL_BEAT_SONG) {
        const b = window.OTL_BEAT_SONG;
        const s2 = cache[b.id] || (cache[b.id] = prepareExternal(b));
        if (list.every(x => x.id !== s2.id)) list.splice(1, 0, s2);
      }
      return list;
    },
    get(id) {
      return this.builtin().find(s => s.id === id) || null;
    },
    compile,
    makeLanes,
    /* 가사 텍스트 → 커스텀 곡 뼈대 */
    parseLyrics(text) {
      const lines = [];
      String(text || '').split(/\r?\n/).forEach(raw => {
        const t = raw.trim();
        if (!t) return;
        const sylls = U.splitSymbols(t);
        if (!sylls.length) return;
        lines.push({ text: t, sylls });
      });
      return lines;
    },
    /* 커스텀 곡: 음절별 시간 배열로 노트 생성 */
    buildCustomNotes(lines, times, style) {
      const notes = [];
      let k = 0;
      const rng = U.rng(1234567);
      lines.forEach((line, li) => {
        const lanes = makeLanes(line.sylls.length, rng, style || 'normal');
        line.sylls.forEach((s, i) => {
          const t = times[k];
          if (t == null) { k++; return; }
          notes.push({
            timeMs: Math.round(t),
            lane: lanes[i],
            syllable: s.ch,
            lineIndex: li,
            indexInLine: i,
            wordIndex: s.wordIndex
          });
          k++;
        });
      });
      notes.sort((a, b) => a.timeMs - b.timeMs);
      return notes;
    },
    /* 노트 배열로 lines 재구성 (JSON 불러오기/플레이용) */
    buildLines(lyricsArr, notes) {
      const lines = (lyricsArr || []).map((text, i) => ({
        index: i, text, sylls: U.splitSymbols(text), notes: [],
        startMs: 0, endMs: 0
      }));
      notes.forEach(n => {
        const li = n.lineIndex;
        if (!lines[li]) {
          lines[li] = { index: li, text: '', sylls: [], notes: [], startMs: 0, endMs: 0 };
        }
        lines[li].notes.push(n);
      });
      lines.forEach(l => {
        l.notes.sort((a, b) => a.timeMs - b.timeMs);
        if (l.notes.length) {
          l.startMs = l.notes[0].timeMs;
          l.endMs = l.notes[l.notes.length - 1].timeMs + 900;
          if (!l.sylls.length) l.sylls = l.notes.map(n => ({ ch: n.syllable, wordIndex: n.wordIndex || 0 }));
        }
      });
      return lines;
    }
  };
})();
