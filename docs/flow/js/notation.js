/* ============================================================
   랩 박자 훈련소 v2 — notation.js
   실제 악보(SVG): 4분·8분·16분·쉼표·점음표·3연음 표기 + 가사 1:1 배치
   ============================================================ */
(function () {
  const FLOW = (window.FLOW = window.FLOW || {});
  const NS = 'http://www.w3.org/2000/svg';
  const W = 360, H = 84;
  const STAFF = [20, 26, 32, 38, 44];
  const MID = 32;            /* 음표가 놓이는 줄 */
  const X0 = 46, XEND = 350; /* 음표 영역 */
  const STEM = 23;

  function el(name, attrs) {
    const e = document.createElementNS(NS, name);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  const xOf = beat => X0 + (beat / 4) * (XEND - X0);

  /* 음표 길이 → 표기 종류 */
  function kindOf(dur) {
    if (dur >= 1.35) return 'hd';      /* 점2분/2분 */
    if (dur >= 0.95) return 'q';
    if (dur >= 0.62) return 'qd';      /* 점8분 */
    if (dur >= 0.42) return 'e8';
    if (dur >= 0.19) return 's16';
    return 's32';
  }

  function renderBar(bar, opts) {
    const o = opts || {};
    const pat = bar.pat, bi = bar.idx;
    const list = (pat.byBar[bi] || []);
    const svg = el('svg', {
      viewBox: '0 0 ' + W + ' ' + H,
      class: 'staff-svg' + (o.small ? ' small' : ''),
      role: 'img',
      'aria-label': pat.ko + ' ' + (bi + 1) + '마디 악보'
    });
    if (o.color) svg.style.setProperty('--pc', o.color);

    /* 오선 */
    const gStaff = el('g', { class: 'st-lines' });
    STAFF.forEach(y => gStaff.appendChild(el('line', { x1: 36, y1: y, x2: 352, y2: y })));
    svg.appendChild(gStaff);

    /* 타악기 클레프 + 박자표 */
    svg.appendChild(el('rect', { x: 9, y: 24, width: 2.2, height: 16, rx: 1, class: 'clef' }));
    svg.appendChild(el('rect', { x: 14.4, y: 24, width: 2.2, height: 16, rx: 1, class: 'clef' }));
    const ts = el('text', { x: 23, y: 31, class: 'ts' }); ts.textContent = '4';
    const tb = el('text', { x: 23, y: 42, class: 'ts' }); tb.textContent = '4';
    svg.appendChild(ts); svg.appendChild(tb);

    /* 박 눈금(옅게) */
    for (let b = 1; b < 4; b++) {
      svg.appendChild(el('line', { x1: xOf(b), y1: 20, x2: xOf(b), y2: 44, class: 'beat-tick' }));
    }

    /* 쉼표: 박이 통째로 비었거나 박 앞이 비면 */
    const rests = [];
    for (let b = 0; b < 4; b++) {
      const inBeat = list.filter(x => x.pInBar >= b - 1e-6 && x.pInBar < b + 1 - 1e-6);
      if (!inBeat.length) rests.push({ b: b, kind: 'q' });
      else if (inBeat[0].pInBar - b > 0.15 && inBeat[0].pInBar - b >= 0.4) rests.push({ b: b, kind: 'e' });
    }
    rests.forEach(r => {
      const x = xOf(r.b) + (r.kind === 'q' ? 6 : 4);
      if (r.kind === 'q') {
        svg.appendChild(el('path', {
          d: 'M' + (x - 1) + ',19.5 l5,3.6 -3.6,2.6 4.4,3.4 -3.6,2.8 4,3.2',
          class: 'rest'
        }));
      } else {
        svg.appendChild(el('circle', { cx: x + 1.6, cy: 30.5, r: 1.9, class: 'rest-fill' }));
        svg.appendChild(el('path', { d: 'M' + (x + 3) + ',19.5 q5.4,3.4 1.4,7 q-1.6,1.4 -0.4,3', class: 'rest' }));
      }
    });

    /* 음표들 */
    const noteEls = [];
    const groups = [];   /* 박 단위 묶음 (빔) */
    for (let b = 0; b < 4; b++) {
      const items = list.filter(x => x.pInBar >= b - 1e-6 && x.pInBar < b + 1 - 1e-6);
      if (items.length) groups.push({ b: b, items: items });
    }

    groups.forEach(gr => {
      const triple = (pat.subs[bi * 4 + gr.b] === 3) && gr.items.length >= 2;
      const gaps = [];
      for (let i = 1; i < gr.items.length; i++) gaps.push(gr.items[i].pInBar - gr.items[i - 1].pInBar);
      const minGap = gaps.length ? Math.min.apply(null, gaps) : 1;
      const beamed = gr.items.length >= 2 && minGap < 0.6;
      const beams = beamed ? (minGap < 0.4 ? 2 : 1) : 0;

      gr.items.forEach((item, k) => {
        const nt = item.note;
        const dur = item.dur != null ? item.dur : 1;
        const kind = triple ? 'e8' : kindOf(dur);
        const x = xOf(item.pInBar);
        const g = el('g', { class: 'nt g-' + (o.grades ? (o.grades[item.i] || 'none') : 'none') });

        /* 머리 */
        const head = el('ellipse', {
          cx: x, cy: MID, rx: 4.5, ry: 3.3,
          transform: 'rotate(-20 ' + x + ' ' + MID + ')',
          class: 'nh' + (nt.acc >= 0.9 ? ' acc' : '')
        });
        g.appendChild(head);

        /* 기둥 */
        const stem = el('line', { x1: x + 3.9, y1: MID - 1, x2: x + 3.9, y2: MID - STEM, class: 'stem' });
        g.appendChild(stem);

        /* 점음표 */
        if (kind === 'qd' || kind === 'hd') {
          g.appendChild(el('circle', { cx: x + 8.2, cy: MID, r: 1.5, class: 'dot' }));
        }

        /* 깃(단독 8분·16분) */
        if (!beamed && (kind === 'e8' || kind === 's16' || kind === 's32')) {
          const fy = MID - STEM;
          g.appendChild(el('path', { d: 'M' + (x + 3.9) + ',' + fy + ' q7,5 1.6,12.5', class: 'flag' }));
          if (kind === 's16' || kind === 's32') {
            g.appendChild(el('path', { d: 'M' + (x + 3.9) + ',' + (fy + 5) + ' q7,5 1.6,12.5', class: 'flag' }));
          }
        }

        svg.appendChild(g);
        noteEls[item.i] = { g: g, head: head };
      });

      /* 빔 */
      if (beamed) {
        const first = gr.items[0], last = gr.items[gr.items.length - 1];
        const xa = xOf(first.pInBar) + 3.9, xb = xOf(last.pInBar) + 3.9;
        for (let k = 0; k < beams; k++) {
          svg.appendChild(el('rect', {
            x: xa, y: MID - STEM + k * 4.4, width: Math.max(2, xb - xa), height: 2.7,
            rx: 1, class: 'beam'
          }));
        }
        if (triple) {
          const t3 = el('text', { x: (xa + xb) / 2, y: MID - STEM - 3, class: 'tri' });
          t3.textContent = '3';
          svg.appendChild(t3);
        }
      }
    });

    /* 가사 / 박 번호 */
    const lyric = o.lyric ? (pat.lyricByBar[o.lyric] || [])[bi] || [] : null;
    if (lyric && lyric.length) {
      let k = 0;
      list.forEach(item => {
        const syl = lyric[k++];
        if (!syl) return;
        const t = el('text', { x: xOf(item.pInBar), y: 66, class: 'lyr' });
        t.textContent = syl;
        svg.appendChild(t);
      });
    } else if (o.showBeats) {
      for (let b = 0; b < 4; b++) {
        const t = el('text', { x: xOf(b) + 18, y: 60, class: 'beatnum' });
        t.textContent = String(b + 1);
        svg.appendChild(t);
      }
    }

    /* 마디 번호 */
    if (o.barLabel) {
      const lb = el('text', { x: 2, y: 11, class: 'barlbl' });
      lb.textContent = o.barLabel;
      svg.appendChild(lb);
    }

    return {
      svg: svg,
      noteEls: noteEls,
      setActive: function (idx) {
        if (this._active === idx) return;
        if (this._active != null && this.noteEls[this._active]) {
          this.noteEls[this._active].g.classList.remove('on');
        }
        this._active = idx;
        if (idx != null && this.noteEls[idx]) this.noteEls[idx].g.classList.add('on');
      }
    };
  }

  /* ---------- 홈 카드용 미니 리듬 줄 ---------- */
  function mini(pat) {
    const w = 300, h = 16;
    const svg = el('svg', { viewBox: '0 0 ' + w + ' ' + h, class: 'mini-svg', 'aria-hidden': 'true' });
    svg.appendChild(el('line', { x1: 0, y1: h / 2, x2: w, y2: h / 2, class: 'mini-line' }));
    for (let b = 1; b < 4; b++) {
      svg.appendChild(el('line', { x1: (b / 4) * w, y1: 3, x2: (b / 4) * w, y2: h - 3, class: 'mini-beat' }));
    }
    pat.notes.forEach(nt => {
      svg.appendChild(el('circle', {
        cx: 3 + (nt.p / 4) * (w - 6),
        cy: h / 2,
        r: nt.acc >= 0.9 ? 3.1 : 2.1,
        class: 'mini-nt' + (nt.acc >= 0.9 ? ' acc' : '')
      }));
    });
    return svg;
  }

  /* ---------- 테스트 카드용 마디 줄 ---------- */
  const BARC = ['#7b5cd6', '#2e8f88', '#c0577f', '#8a8b2e', '#b06a38', '#5a6b8c'];
  function barsMini(slots) {
    const w = 300, h = 22, barW = w / slots.length;
    const svg = el('svg', { viewBox: '0 0 ' + w + ' ' + h, class: 'mini-svg bars', 'aria-hidden': 'true' });
    slots.forEach((sl, si) => {
      const x = si * barW;
      const col = BARC[((sl.pat.no || 1) - 1) % BARC.length];
      if (si) svg.appendChild(el('line', { x1: x, y1: 4, x2: x, y2: h - 4, class: 'mini-bar' }));
      const notes = sl.pat.byBar[sl.idx] || [];
      notes.forEach(it => {
        const c = el('circle', {
          cx: x + 2 + (it.pInBar / 4) * (barW - 4),
          cy: h / 2,
          r: it.note.acc >= 0.9 ? 2.9 : 1.9,
          class: 'mini-nt' + (it.note.acc >= 0.9 ? ' acc' : '')
        });
        c.style.fill = col;
        c.style.opacity = it.note.acc >= 0.9 ? '.95' : '.5';
        svg.appendChild(c);
      });
      const t = el('text', { x: x + 3, y: h - 1, class: 'mini-lb' });
      t.textContent = String(si + 1);
      svg.appendChild(t);
    });
    return svg;
  }

  FLOW.notation = { renderBar: renderBar, mini: mini, barsMini: barsMini, xOf: xOf };
})();
