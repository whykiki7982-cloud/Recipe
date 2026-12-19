"use strict";
/* =========================================================
   정나영 — 정말 나만을 위한 영어
   data.js: SENT(84) · STEPS(4) · DIAG(3) · JUDGE(3) · LEX(36) · ONO(8) · CUE(10)
   ========================================================= */
var LSK = "ny-v1";
var DAY_SIZE = 6;
var S = {
  theme: "dark", rate: 1, wake: true, cont: false,
  day: 1, cur: 0, practice: 0,
  done: {}, prog: {}, soft: {}, judge: [],
  streak: { d: "", n: 0 }, deckG: "all", lexTab: "lex"
};

function load() {
  try {
    var raw = localStorage.getItem(LSK);
    if (!raw) return;
    var o = JSON.parse(raw);
    for (var k in o) if (o[k] !== undefined && o[k] !== null) S[k] = o[k];
  } catch (e) {}
  if (!S.done) S.done = {};
  if (!S.prog) S.prog = {};
  if (!S.judge) S.judge = [];
}
function save() {
  try {
    localStorage.setItem(LSK, JSON.stringify({
      theme: S.theme, rate: S.rate, wake: S.wake, cont: S.cont, day: S.day, cur: S.cur,
      done: S.done, prog: S.prog, soft: S.soft, judge: S.judge, streak: S.streak,
      deckG: S.deckG, lexTab: S.lexTab
    }));
  } catch (e) {}
}
function esc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function fmt(t) {
  return esc(t).replace(/`([^`]+)`/g, "<code>$1</code>");
}
function byId(id) { for (var i = 0; i < SENT.length; i++) if (SENT[i].id === id) return SENT[i]; return null; }
function idxOf(id) { for (var i = 0; i < SENT.length; i++) if (SENT[i].id === id) return i; return -1; }
function todayIds() {
  var st = (S.day - 1) * DAY_SIZE, out = [];
  for (var i = st; i < st + DAY_SIZE && i < SENT.length; i++) out.push(SENT[i].id);
  return out;
}
function doneIn(ids) { var n = 0; for (var i = 0; i < ids.length; i++) if (S.done[ids[i]]) n++; return n; }
function tagOf(s) { return TAGS[s.t] || { label: s.t, g: "ops" }; }
function tagHTML(s) {
  var t = tagOf(s);
  return '<span class="tag ' + t.g + '">' + esc(t.label) + "</span>";
}
function nuHTML(s) {
  if (!s.nu) return "";
  return '<span class="nu ' + s.nu + '">' + (s.nu === "succ" ? "성공 신호" : "실패 신호") + "</span>";
}
function mark(id, ok) {
  var p = S.prog[id] || { ok: 0, bad: 0, seen: 0 };
  p.seen = (p.seen || 0) + 1;
  if (ok) { p.ok = (p.ok || 0) + 1; p.bad = 0; S.done[id] = 1; }
  else { p.bad = (p.bad || 0) + 1; p.ok = p.ok || 0; delete S.done[id]; }
  S.prog[id] = p; save();
}

/* ---------------- toast ---------------- */
var toastT = null;
function toast(msg) {
  var el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg; el.classList.add("on");
  clearTimeout(toastT);
  toastT = setTimeout(function () { el.classList.remove("on"); }, 2200);
}

/* ---------------- theme ---------------- */
function paintTheme() {
  document.documentElement.setAttribute("data-theme", S.theme);
  var m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute("content", S.theme === "dark" ? "#0A0C10" : "#F4EDE1");
  var b = document.getElementById("btnTheme");
  if (b) b.classList.toggle("on", S.theme === "ivory");
}

/* ---------------- TTS ---------------- */
var VOICES = [];
function loadVoices() { try { VOICES = window.speechSynthesis ? window.speechSynthesis.getVoices() : []; } catch (e) { VOICES = []; } }
if (window.speechSynthesis) { loadVoices(); window.speechSynthesis.onvoiceschanged = loadVoices; }
function pickVoice() {
  if (!VOICES.length) loadVoices();
  var pref = ["Google US English", "Samantha", "Microsoft Aria Online (Natural) - English (United States)",
    "Microsoft Zira", "Karen", "Alex"];
  for (var p = 0; p < pref.length; p++)
    for (var i = 0; i < VOICES.length; i++)
      if (VOICES[i].name && VOICES[i].name.indexOf(pref[p]) === 0) return VOICES[i];
  for (var j = 0; j < VOICES.length; j++) if ((VOICES[j].lang || "").toLowerCase().indexOf("en-us") === 0) return VOICES[j];
  for (var k = 0; k < VOICES.length; k++) if ((VOICES[k].lang || "").toLowerCase().indexOf("en") === 0) return VOICES[k];
  return null;
}
function speak(text, rate) {
  if (!window.speechSynthesis) { toast("이 브라우저에서는 음성 재생을 지원하지 않아요"); return; }
  try { window.speechSynthesis.cancel(); } catch (e) {}
  var u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US"; u.rate = rate || S.rate || 1; u.pitch = 1;
  var v = pickVoice(); if (v) u.voice = v;
  try { window.speechSynthesis.speak(u); } catch (e) { toast("음성을 재생하지 못했어요"); }
}

/* ---------------- wake lock ---------------- */
var WK = { lock: null, on: false, supported: (typeof navigator !== "undefined" && "wakeLock" in navigator) };
function paintWake() {
  var d = document.getElementById("wdot"), b = document.getElementById("btnWake");
  if (d) d.classList.toggle("on", !!WK.on);
  if (b) b.classList.toggle("on", !!S.wake);
}
function wakeOn() {
  if (!WK.supported) return;
  var p; try { p = navigator.wakeLock.request("screen"); } catch (e) { return; }
  if (!p || !p.then) return;
  p.then(function (l) {
    WK.lock = l; WK.on = true; paintWake();
    try { l.addEventListener("release", function () { WK.on = false; paintWake(); }); } catch (e) {}
  }).catch(function () { WK.on = false; paintWake(); });
}
function wakeOff() { try { if (WK.lock && WK.lock.release) WK.lock.release(); } catch (e) {} WK.lock = null; WK.on = false; paintWake(); }
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "visible" && S.wake) wakeOn();
});

/* ---------------- recording ---------------- */
var REC = { stream: null, mr: null, chunks: [], active: false, kind: null, sent: null, startedAt: 0, items: [], tick: null };
function pickMime() {
  var c = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
  try { for (var i = 0; i < c.length; i++) if (window.MediaRecorder && MediaRecorder.isTypeSupported(c[i])) return c[i]; } catch (e) {}
  return "";
}
function ensureStream() {
  return new Promise(function (res, rej) {
    if (REC.stream && REC.stream.active) return res(REC.stream);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return rej(new Error("unsupported"));
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false } })
      .then(function (s) { REC.stream = s; res(s); }).catch(rej);
  });
}
function startRec(kind, id, autoPlay) {
  return ensureStream().then(function () {
    var mime = pickMime(), mr;
    try { mr = mime ? new MediaRecorder(REC.stream, { mimeType: mime }) : new MediaRecorder(REC.stream); }
    catch (e) { try { mr = new MediaRecorder(REC.stream); } catch (e2) { toast("이 브라우저에서는 녹음이 안 돼요"); return; } }
    REC.mr = mr; REC.chunks = []; REC.kind = kind; REC.sent = id || null;
    REC.startedAt = Date.now(); REC.autoplay = autoPlay !== false;
    mr.ondataavailable = function (e) { if (e.data && e.data.size) REC.chunks.push(e.data); };
    mr.onstop = function () { finishRec(); };
    try { mr.start(); } catch (e) { toast("녹음을 시작하지 못했어요"); return; }
    REC.active = true;
    clearInterval(REC.tick);
    REC.tick = setInterval(paintRec, 500);
    paintRec();
  }).catch(function (err) {
    var n = (err && err.name) || "";
    if (n === "NotAllowedError" || n === "SecurityError") toast("마이크 권한이 필요해요. 주소창 자물쇠에서 허용해 주세요.");
    else if (n === "NotFoundError") toast("이 기기에서 마이크를 찾지 못했어요.");
    else toast("마이크를 쓸 수 없어요. 잠시 뒤 다시 해 주세요.");
  });
}
function stopRec() {
  if (REC.mr && REC.mr.state !== "inactive") { try { REC.mr.stop(); } catch (e) { REC.active = false; paintRec(); } }
  else { REC.active = false; paintRec(); }
}
function finishRec() {
  clearInterval(REC.tick);
  var type = (REC.mr && REC.mr.mimeType) || "audio/webm";
  var blob = new Blob(REC.chunks, { type: type });
  var ext = type.indexOf("mp4") >= 0 ? "m4a" : (type.indexOf("ogg") >= 0 ? "ogg" : "webm");
  var item = {
    id: "r" + Date.now(), url: URL.createObjectURL(blob), blob: blob, ext: ext, ts: Date.now(),
    kind: REC.kind || "memo", sent: REC.sent, dur: Math.max(1, Math.round((Date.now() - (REC.startedAt || Date.now())) / 1000))
  };
  REC.active = false;
  try { if (REC.stream) REC.stream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (e) {}
  REC.stream = null;
  if (blob.size > 0) {
    REC.items.unshift(item);
    while (REC.items.length > 30) { var g = REC.items.pop(); try { URL.revokeObjectURL(g.url); } catch (e) {} }
    idbPut(item);
    paintRec(); renderCurrent();
    if (item.autoplay !== false && REC.autoplay) playItem(item.id);
    toast("녹음 저장 · " + item.dur + "초");
  } else { paintRec(); toast("녹음된 소리가 없어요"); }
}
var AUD = new Audio(); AUD.preload = "none";
var CUR_AUD = null;
function fmtSec(x) { x = Math.max(0, Math.round(x || 0)); var m = Math.floor(x / 60), s = x % 60; return m + ":" + (s < 10 ? "0" : "") + s; }
function fmtTime(ts) {
  var d = new Date(ts);
  function p(n) { return (n < 10 ? "0" : "") + n; }
  return (d.getMonth() + 1) + "/" + d.getDate() + " " + p(d.getHours()) + ":" + p(d.getMinutes());
}
function findItem(id) { for (var i = 0; i < REC.items.length; i++) if (REC.items[i].id === id) return REC.items[i]; return null; }
function playItem(id) {
  var it = findItem(id); if (!it) return;
  try {
    if (CUR_AUD === id && !AUD.paused) { AUD.pause(); return; }
    CUR_AUD = id; AUD.src = it.url; AUD.currentTime = 0;
    var pr = AUD.play(); if (pr && pr.catch) pr.catch(function () {});
  } catch (e) {}
  paintAudio();
}
function paintAudio() {
  var rows = document.querySelectorAll("[data-aid]");
  for (var i = 0; i < rows.length; i++) {
    var el = rows[i], id = el.getAttribute("data-aid");
    var bar = el.querySelector(".pbar i"), pb = el.querySelector(".pbtn"), tm = el.querySelector(".ptime");
    if (!bar || !pb) continue;
    var it = findItem(id);
    if (CUR_AUD === id) {
      var d = (AUD.duration && isFinite(AUD.duration)) ? AUD.duration : 0;
      bar.style.width = (d ? Math.min(100, (AUD.currentTime / d) * 100) : 0) + "%";
      var playing = !AUD.paused && !AUD.ended;
      pb.textContent = playing ? "❚❚" : "▶";
      pb.classList.toggle("on", playing);
      if (tm) tm.textContent = d ? fmtSec(AUD.currentTime) + " / " + fmtSec(d) : fmtSec(it ? it.dur : 0);
    } else {
      bar.style.width = "0%"; pb.textContent = "▶"; pb.classList.remove("on");
      if (tm) tm.textContent = fmtSec(it ? it.dur : 0);
    }
  }
}
AUD.addEventListener("timeupdate", paintAudio);
AUD.addEventListener("play", paintAudio);
AUD.addEventListener("pause", paintAudio);
AUD.addEventListener("ended", paintAudio);
AUD.addEventListener("loadedmetadata", paintAudio);
function lastRec() { return REC.items.length ? REC.items[0] : null; }
function paintRec() {
  var big = document.getElementById("micBig");
  if (big) big.classList.toggle("rec", !!REC.active);
  var dt = document.getElementById("dockT"), ds = document.getElementById("dockS");
  if (dt) dt.textContent = REC.active ? "녹음 중 · " + fmtSec((Date.now() - REC.startedAt) / 1000) : "눌러서 바로 녹음";
  if (ds) ds.textContent = REC.active ? "다시 누르면 멈추고 바로 재생" : "문장을 말하고 바로 들어보세요";
  var hold = document.getElementById("holdBtn");
  if (hold) hold.classList.toggle("on", !!REC.active);
  var hl = document.getElementById("holdLabel");
  if (hl) hl.textContent = REC.active ? "녹음 중 · " + fmtSec((Date.now() - REC.startedAt) / 1000) : (S.cont ? "눌러서 녹음 시작" : "누르는 동안 녹음");
  paintLast();
}
function paintLast() {
  var box = document.getElementById("lastRec"); if (!box) return;
  var it = lastRec();
  if (!it) { box.innerHTML = '<span class="lb">아직 녹음이 없어요</span>'; return; }
  var s = it.sent ? byId(it.sent) : null;
  box.innerHTML = '<span class="lb">방금 녹음 · ' + it.dur + '초</span>' +
    '<span class="pbtn" data-act="playrec" data-id="' + it.id + '">▶</span>' +
    '<span class="pbar"><i></i></span>' +
    '<span class="ptime">' + fmtSec(it.dur) + "</span>";
  box.setAttribute("data-aid", it.id);
  if (s) box.innerHTML += '<span class="pbtn" data-act="playtts" data-id="' + s.id + '" title="원어민 음성">EN</span>';
  paintAudio();
}
/* IndexedDB */
var DB = null;
function dbOpen() {
  if (DB) return DB;
  DB = new Promise(function (res) {
    try {
      if (!("indexedDB" in window)) return res(null);
      var r = indexedDB.open("ny-v1", 1);
      r.onupgradeneeded = function () { try { r.result.createObjectStore("recs", { keyPath: "id" }); } catch (e) {} };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { res(null); };
    } catch (e) { res(null); }
  });
  return DB;
}
function idbPut(item) {
  dbOpen().then(function (d) {
    if (!d || !item.blob) return;
    try {
      d.transaction("recs", "readwrite").objectStore("recs").put({
        id: item.id, blob: item.blob, ext: item.ext, ts: item.ts, kind: item.kind, sent: item.sent, dur: item.dur
      });
    } catch (e) {}
  });
}
function idbAll() {
  dbOpen().then(function (d) {
    if (!d) return;
    try {
      var rq = d.transaction("recs", "readonly").objectStore("recs").getAll();
      rq.onsuccess = function () {
        var rows = (rq.result || []).sort(function (a, b) { return b.ts - a.ts; }).slice(0, 30);
        rows.forEach(function (r) {
          if (!r || !r.blob) return;
          for (var i = 0; i < REC.items.length; i++) if (REC.items[i].id === r.id) return;
          REC.items.push({ id: r.id, url: URL.createObjectURL(r.blob), blob: r.blob, ext: r.ext, ts: r.ts, kind: r.kind, sent: r.sent, dur: r.dur });
        });
        REC.items.sort(function (a, b) { return b.ts - a.ts; });
        renderCurrent(); paintRec();
      };
    } catch (e) {}
  });
}
function idbDel(id) { dbOpen().then(function (d) { if (!d) return; try { d.transaction("recs", "readwrite").objectStore("recs").delete(id); } catch (e) {} }); }
function download(item) {
  try {
    var a = document.createElement("a");
    var s = item.sent ? byId(item.sent) : null;
    var name = "jeongnayeong-" + (s ? "s" + s.id : "memo") + "-" + fmtTime(item.ts).replace(/[\/\s:]/g, "") + "." + item.ext;
    a.href = item.url; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { try { document.body.removeChild(a); } catch (e) {} }, 400);
    toast("저장했어요 · " + name);
  } catch (e) { toast("저장하지 못했어요"); }
}

/* ---------------- quiz ---------------- */
var QI = null;
function rng(seed) { var s = (seed >>> 0) || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function shuffle(a, seed) {
  var r = rng(seed || 7), b = a.slice();
  for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = b[i]; b[i] = b[j]; b[j] = t; }
  return b;
}
function distractors(s) {
  var pool = [];
  for (var i = 0; i < SENT.length; i++) {
    if (SENT[i].id === s.id) continue;
    var k = SENT[i].key; if (!k) continue;
    if (s.en.toLowerCase().indexOf(k.toLowerCase()) >= 0) continue;
    if (pool.indexOf(k) < 0) pool.push(k);
  }
  pool = shuffle(pool, s.id * 13 + 5);
  return pool.slice(0, 3);
}
function typeFor(s) { return ["say", "blank", "arrange"][s.id % 3]; }
function initQuiz(s, type) {
  var q = { id: s.id, type: type, revealed: false, graded: null };
  if (type === "blank") {
    q.options = shuffle([s.key].concat(distractors(s)), s.id * 31);
    q.chosen = null; q.answer = s.key;
    q.initial = s.en.replace(/^[^A-Za-z]+/, "").toLowerCase().indexOf(s.key.toLowerCase()) === 0;
  } else {
    q.tokens = shuffle(s.en.split(" "), s.id * 17 + 3);
    q.answer = s.en.split(" "); q.picked = []; q.checked = false;
  }
  QI = q;
}
function ensureQuiz(s) { if (!QI || QI.id !== s.id) initQuiz(s, typeFor(s)); }
function keyRe(s) { return new RegExp("(" + s.key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "i"); }
function masked(s) {
  return esc(s.en).replace(keyRe(s), '<span class="blank" aria-label="빈칸"></span>');
}
function hlKey(s) {
  if (!s.key) return esc(s.en);
  return esc(s.en).replace(keyRe(s), '<span class="kw">$1</span>');
}
function optLabel(q, w) { return q.initial ? w.charAt(0).toUpperCase() + w.slice(1) : w.toLowerCase(); }
function arranged(q) { return q.picked.map(function (i) { return q.tokens[i]; }).join(" "); }
function holdHTML() {
  return '<button class="hold' + (REC.active ? " on" : "") + '" id="holdBtn" data-hold="1"><span class="d"></span><span id="holdLabel">' + (S.cont ? "눌러서 녹음 시작" : "누르는 동안 녹음") + "</span></button>"
    + '<div class="lastrec" id="lastRec" data-aid=""></div>';
}
function quizResultHTML(s, q) {
  if (q.type === "blank") {
    if (q.chosen === null) return '<div class="qres banner">정답은 <b>' + esc(q.answer) + "</b></div>";
    var ok = q.options[q.chosen].toLowerCase() === q.answer.toLowerCase();
    return ok ? '<div class="qres banner ok">정확해요.</div>'
      : '<div class="qres banner no">아쉬워요. 정답은 <b>' + esc(q.answer) + "</b></div>";
  }
  if (q.type === "arrange") {
    if (!q.checked) return '<div class="qres banner">정답이에요. 위 문장을 다시 들어 보세요.</div>';
    var good = arranged(q) === q.answer.join(" ");
    return good ? '<div class="qres banner ok">완벽해요!</div>'
      : '<div class="qres banner no">아쉬워요. 위 문장을 다시 확인해 보세요.</div>';
  }
  return "";
}
/* 문제 카드: 아직 정답을 보지 않았으면 한국어와 문제만, 정답을 본 뒤에는 영어·발음·녹음을 보여 줍니다. */
function studyCardHTML(s) {
  ensureQuiz(s);
  var q = QI, rev = !!q.revealed;
  var h = '<div class="scard' + (rev ? " revealed" : " asking") + '">';
  h += '<div class="top"><div class="badges">' + tagHTML(s) + nuHTML(s) + '</div><div class="sid">#' + s.id + "</div></div>";

  if (!rev) {
    if (q.type === "say") {
      h += '<div class="qtype">한국어 → 영어로 말하기</div>'
        + '<div class="qmain">' + esc(s.ko) + "</div>"
        + '<div class="qsub">소리 내어 영어로 말해 보세요. 마이크는 누르는 동안만 녹음됩니다.</div>';
      h += holdHTML();
    } else if (q.type === "blank") {
      h += '<div class="qtype">빈칸에 들어갈 말</div>'
        + '<div class="qmain en">' + masked(s) + "</div>"
        + '<div class="qsub">' + esc(s.ko) + "</div>"
        + '<div class="qopts">';
      q.options.forEach(function (w, i) {
        h += '<button class="qopt" data-act="opt" data-i="' + i + '">' + esc(optLabel(q, w)) + "</button>";
      });
      h += "</div>";
    } else {
      h += '<div class="qtype">단어를 순서대로</div>'
        + '<div class="qmain">' + esc(s.ko) + "</div>"
        + '<div class="qline">';
      q.picked.forEach(function (ti, pos) { h += '<button class="qtok" data-act="unpick" data-p="' + pos + '">' + esc(q.tokens[ti]) + "</button>"; });
      if (!q.picked.length) h += '<span class="qline-ph">아래 단어를 순서대로 눌러 보세요</span>';
      h += '</div><div class="qline bank">';
      q.tokens.forEach(function (tok, i) {
        h += '<button class="qtok' + (q.picked.indexOf(i) >= 0 ? " used" : "") + '" data-act="pick" data-i="' + i + '">' + esc(tok) + "</button>";
      });
      h += "</div>";
    }
  } else {
    var res = quizResultHTML(s, q);
    if (res) h += res;
    h += '<div class="en">' + hlKey(s) + "</div>"
      + '<div class="ko">' + esc(s.ko) + "</div>";
    if (s.alt) h += '<div class="alt">= ' + esc(s.alt) + "</div>";
    h += '<div class="audio">'
      + '<button class="mini" data-act="say" data-r="1">1.0x 듣기</button>'
      + '<button class="mini" data-act="say" data-r="0.8">0.8x</button>'
      + '<button class="mini" data-act="say" data-r="0.6">0.6x</button>'
      + '<button class="mini" data-act="dok1" data-id="' + s.id + '">익힘 표시</button>'
      + "</div>"
      + '<div class="tip"><b>발음 · 어감</b>' + fmt(s.tip) + "</div>"
      + holdHTML();
    if (q.type === "say") {
      h += '<div class="grade">'
        + '<button class="btn sm' + (q.graded === 1 ? " btn-pri" : " btn-ghost") + '" data-act="grade" data-ok="1" data-id="' + s.id + '">말했어요</button>'
        + '<button class="btn sm' + (q.graded === 0 ? " btn-pri" : " btn-ghost") + '" data-act="grade" data-ok="0" data-id="' + s.id + '">아직</button>'
        + "</div>";
      if (q.graded === 1) h += '<div class="qres ok">익힘에 담았어요.</div>';
      else if (q.graded === 0) h += '<div class="qres no">복습에 담아 둘게요. 다음에 또 나와요.</div>';
    }
  }
  h += "</div>";
  return h;
}

/* ---------------- views ---------------- */
var VIEWS = ["home", "study", "deck", "diag", "lex", "recs"];
var curView = "home";
var root = {
  home: document.getElementById("v-home"), study: document.getElementById("v-study"),
  deck: document.getElementById("v-deck"), diag: document.getElementById("v-diag"),
  lex: document.getElementById("v-lex"), recs: document.getElementById("v-recs")
};
function go(v) {
  if (VIEWS.indexOf(v) < 0) v = "home";
  curView = v;
  VIEWS.forEach(function (k) { if (root[k]) root[k].classList.toggle("on", k === v); });
  var tabs = document.querySelectorAll(".tab");
  for (var i = 0; i < tabs.length; i++) tabs[i].classList.toggle("on", tabs[i].getAttribute("data-tab") === v);
  renderCurrent();
  var el = root[v]; if (el) el.scrollTop = 0;
}
function renderCurrent() {
  if (curView === "home") renderHome();
  else if (curView === "study") renderStudy();
  else if (curView === "deck") renderDeck();
  else if (curView === "diag") renderDiag();
  else if (curView === "lex") renderLex();
  else if (curView === "recs") renderRecs();
  paintRec();
}

/* ---------------- home ---------------- */
function ringHTML(done, total) {
  var R = 28, C = 2 * Math.PI * R, pct = total ? done / total : 0;
  return '<div class="ring"><svg viewBox="0 0 64 64">'
    + '<circle class="tr" cx="32" cy="32" r="' + R + '"/>'
    + '<circle class="fg" cx="32" cy="32" r="' + R + '" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - pct)).toFixed(1) + '"/>'
    + "</svg><b>" + done + "/" + total + "</b></div>";
}
function dateLine() {
  var d = new Date(), w = ["일", "월", "화", "수", "목", "금", "토"][d.getDay()];
  return (d.getMonth() + 1) + "월 " + d.getDate() + "일 " + w + "요일";
}
function renderHome() {
  var el = root.home; if (!el) return;
  var ids = todayIds(), dn = doneIn(ids), total = ids.length;
  var streak = (S.streak && S.streak.n) || 0;
  var lr = lastRec();
  var h = "";
  h += '<div class="hello"><div class="eyebrow">' + esc(dateLine()) + "</div>"
    + "<h1>오늘도, 나만을 위한<br>10분</h1>"
    + '<div class="hello-row"><span class="streak"><b>' + streak + "일</b> 연속</span>"
    + '<span class="tag ' + (dn === total ? "voice" : "ops") + '">' + (dn === total ? "오늘 코스 완료" : "Day " + S.day + " · " + dn + "/" + total + " 익힘") + "</span></div></div>";

  h += '<div class="card today">' + ringHTML(dn, total) + '<div class="today-mid">'
    + '<div class="k">오늘의 코스</div>'
    + '<div class="t">' + (dn === total ? "오늘 6문장 완료" : "문장 " + (dn + 1) + "부터 이어서") + "</div>"
    + '<div class="s">' + (dn === total ? "내일 또 6문장이 열려요" : "듣고 · 따라 말하고 · 확인까지") + "</div></div>"
    + '<button class="btn btn-pri sm" data-act="go-study">' + (dn === total ? "복습" : "시작") + "</button></div>";

  var rv = [];
  for (var rid in S.prog) { var rp = S.prog[rid]; if (rp && rp.bad > 0 && !S.done[rid]) rv.push(parseInt(rid, 10)); }
  rv = rv.slice(0, 3);
  if (rv.length) {
    h += '<div class="sec-h"><h2>다시 볼 문장</h2><span class="link">' + rv.length + "개</span></div>";
    rv.forEach(function (id) {
      var rs2 = byId(id); if (!rs2) return;
      h += '<div class="row" data-act="dopen" data-id="' + rs2.id + '"><div class="no">' + rs2.id + "</div>"
        + '<div class="bd"><div class="en">' + esc(rs2.en) + '</div><div class="ko">단어를 다시 확인해 보세요</div></div>'
        + '<div class="ck">!</div></div>';
    });
  }
  if (lr) {
    h += '<div class="sec-h"><h2>최근 녹음</h2><span class="link" data-act="go-recs">전체</span></div>';
    h += recRowHTML(lr);
  }
  h += '<div class="sec-h"><h2>발성 4단계</h2><button class="link" data-act="go-diag">진단</button></div>';
  h += '<div class="rail">';
  STEPS.forEach(function (st) {
    h += '<button class="step" data-act="step" data-n="' + st.n + '"><div class="n">' + st.n + "</div>"
      + '<div class="nm">' + esc(st.name) + '</div><div class="en">' + esc(st.cue) + "</div></button>";
  });
  h += "</div>";

  h += '<div class="sec-h"><h2>바로 가기</h2><span class="link" data-act="jump" data-v="deck">문장 84</span></div>';
  h += '<div class="qgrid">'
    + '<button class="qcard" data-act="jump" data-v="diag"><span class="q1">진단</span><span class="q2">코맹맹이 · 중심음 · 병목</span></button>'
    + '<button class="qcard" data-act="jump" data-v="lex"><span class="q1">비유 사전</span><span class="q2">통 · 불닭소스 · 커튼</span></button>'
    + '<button class="qcard" data-act="jump" data-v="deck"><span class="q1">문장 84</span><span class="q2">상황별 · 검색 · 진도</span></button>'
    + '<button class="qcard" data-act="go-recs"><span class="q1">녹음 보관함</span><span class="q2">' + REC.items.length + "개 · 저장·삭제</span></button>"
    + "</div>";


  h += '<div class="home-spacer"></div>';
  h += '<div class="dock"><div class="dock-in">'
    + '<button class="micbig" id="micBig" data-act="bigrec" aria-label="녹음">'
    + '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/></svg></button>'
    + '<div class="dock-mid"><div class="dock-t" id="dockT">눌러서 바로 녹음</div>'
    + '<div class="dock-s" id="dockS">문장을 말하고 바로 들어보세요</div></div>'
    + '<div class="dock-r"><button class="mini' + (S.cont ? " on" : "") + '" data-act="cont">연속 ' + (S.cont ? "ON" : "OFF") + "</button>"
    + '<button class="mini" data-act="bigtts">원어민</button></div>'
    + "</div></div>";
  el.innerHTML = h;
  paintRec();
}
function recRowHTML(it) {
  var s = it.sent ? byId(it.sent) : null;
  var label = s ? "#" + s.id + " · " + s.en.slice(0, 26) : (it.kind === "big" ? "자유 녹음" : "녹음");
  return '<div class="recrow" data-aid="' + it.id + '"><div class="rh"><div class="rt">' + esc(label) + "</div>"
    + '<div class="rs">' + fmtTime(it.ts) + " · " + it.dur + "초</div></div>"
    + '<span class="pbtn" data-act="playrec" data-id="' + it.id + '">▶</span>'
    + '<div class="pbar"><i></i></div><span class="ptime">' + fmtSec(it.dur) + "</span>"
    + '<button class="mini" data-act="dl" data-id="' + it.id + '">저장</button></div>';
}

/* ---------------- study ---------------- */
function renderStudy() {
  var el = root.study; if (!el) return;
  var practice = S.practice ? byId(S.practice) : null;
  var ids = practice ? [practice.id] : todayIds();
  if (!ids.length) { el.innerHTML = '<div class="empty">문장이 없어요.</div>'; return; }
  if (S.cur >= ids.length) S.cur = ids.length - 1;
  if (S.cur < 0) S.cur = 0;
  var s = byId(ids[S.cur]);
  ensureQuiz(s);
  var q = QI;
  var dn = doneIn(ids);
  var tids = todayIds();
  var h = "";

  h += '<div class="daybar"><div class="l">' + (practice ? "문장 연습" : "Day " + S.day + " · 오늘 " + ids.length + "문장") + "</div>"
    + '<div class="r">' + (practice ? "#" + s.id : dn + " / " + ids.length + " 익힘") + "</div></div>";
  h += '<div class="dots">';
  tids.forEach(function (id, i) {
    var cls = "dot";
    if (S.done[id]) cls += " on";
    else if (practice ? id === s.id : i === S.cur) cls += " cur";
    h += '<span class="' + cls + '"></span>';
  });
  h += "</div>";

  h += studyCardHTML(s);

  var mid = q.revealed ? "듣기" : "정답 보기";
  var primary = (q.type === "arrange" && !q.revealed) ? "확인" : (S.cur === ids.length - 1 ? "복습" : "다음 ›");
  h += '<div class="study-foot">'
    + '<button class="btn btn-ghost" data-act="prev">‹ 이전</button>'
    + '<button class="btn" data-act="reveal">' + mid + "</button>"
    + '<button class="btn btn-pri" data-act="next">' + primary + "</button>"
    + "</div>";
  if (practice) h += '<div class="hint"><button class="link" data-act="exitp">오늘 코스로 돌아가기</button></div>';
  else if (dn === ids.length) h += '<div class="hint">오늘 6문장을 모두 익혔어요. <button class="link" data-act="nextday">Day ' + (S.day + 1) + " 열기</button></div>";
  h += '<div class="hint">문장마다 말하기 · 빈칸 · 배열 퀴즈가 돌아가며 나옵니다. 정답을 보기 전에는 영어 문장이 가려져 있어요. 틀린 문장은 복습으로 다시 옵니다.</div>';

  el.innerHTML = h;
  paintLast();
  paintRec();
}

function scrollStudyTop() { if (root.study) root.study.scrollTop = 0; }

function renderStudyAt() {
  var el = root.study, y = el ? el.scrollTop : 0;
  renderStudy();
  if (root.study) root.study.scrollTop = y;
}

/* ---------------- deck ---------------- */
function renderDeck() {
  var el = root.deck; if (!el) return;
  var h = '<div class="chips">';
  var chips = [{ id: "all", label: "전체 " + SENT.length }].concat(GROUPS.map(function (g) {
    var n = SENT.filter(function (s) { return tagOf(s).g === g.id; }).length;
    return { id: g.id, label: g.label + " " + n };
  }));
  chips.forEach(function (c) {
    h += '<button class="chip' + (S.deckG === c.id ? " on" : "") + '" data-act="deckg" data-g="' + c.id + '">' + esc(c.label) + "</button>";
  });
  h += "</div>";
  h += '<div class="search"><input id="deckQ" type="search" placeholder="영어 · 한국어로 검색" autocomplete="off"></div>';
  h += '<div class="deckmeta" id="deckMeta"></div><div id="deckList"></div>';
  el.innerHTML = h;
  var q = document.getElementById("deckQ");
  q.addEventListener("input", function () { deckList(this.value); });
  deckList("");
}
function deckList(query) {
  var box = document.getElementById("deckList"); if (!box) return;
  var q = (query || "").trim().toLowerCase();
  var rows = SENT.filter(function (s) {
    if (S.deckG !== "all" && tagOf(s).g !== S.deckG) return false;
    if (!q) return true;
    return s.en.toLowerCase().indexOf(q) >= 0 || s.ko.indexOf(q) >= 0;
  });
  var meta = document.getElementById("deckMeta");
  if (meta) meta.textContent = rows.length + "문장 · 익힘 " + doneIn(rows.map(function (s) { return s.id; })) + " · 탭하면 자세히";
  var h = "";
  rows.forEach(function (s) {
    h += '<div class="row" data-act="dopen" data-id="' + s.id + '"><div class="no">' + s.id + "</div>"
      + '<div class="bd"><div class="en">' + esc(s.en) + "</div>"
      + '<div class="ko">' + esc(s.ko) + " " + tagHTML(s) + "</div></div>"
      + '<div class="ck' + (S.done[s.id] ? " on" : "") + '">✓</div></div>';
  });
  if (!rows.length) h = '<div class="empty">찾는 문장이 없어요.</div>';
  box.innerHTML = h;
}

/* ---------------- diag ---------------- */
function renderDiag() {
  var el = root.diag; if (!el) return;
  var h = '<div class="eyebrow" style="margin:8px 2px 4px">진단</div>'
    + '<h1 style="font-size:20px;margin:0 2px 4px">어디가 막혔는지 먼저</h1>'
    + '<div class="hint" style="margin:2px 2px 12px">증상 → 원인 → 처방. 셋 중 하나만 골라도 오늘 연습이 달라집니다.</div>';

  DIAG.forEach(function (d) {
    h += '<div class="dcard"><div class="dh"><div><div class="dn">' + esc(d.name) + '</div><div class="de">' + esc(d.en) + "</div></div>"
      + '<button class="mini" data-act="diagplay" data-d="' + d.id + '">처방 문장</button></div>'
      + '<div class="dl"><b>증상</b> ' + esc(d.sign) + "</div>"
      + '<div class="dl"><b>원인</b> ' + esc(d.why) + "</div>"
      + '<div class="dl"><b>처방</b> ' + esc(d.fix) + "</div>"
      + '<div class="dl">' + d.sent.map(function (id) { return '<button class="mini" style="margin:6px 4px 0 0" data-act="open" data-id="' + id + '">#' + id + "</button>"; }).join("") + "</div>"
      + "</div>";
  });

  /* order quiz */
  var ord = getOrd();
  h += '<div class="dcard"><div class="dh"><div><div class="dn">4단계 순서</div><div class="de">in this order</div></div>'
    + '<button class="mini" data-act="ordreset">다시</button></div>'
    + '<div class="dl">연구개 → 혀 → 턱 → 배. 보기 네 개를 순서대로 눌러 보세요.</div><div class="ord" id="ordBox">';
  ord.view.forEach(function (n) {
    var pos = ord.picked.indexOf(n);
    var cls = "ordbtn" + (pos >= 0 ? " picked" : "");
    if (ord.checked) cls += (STEPS[n - 1].n === pos + 1 ? " right" : " wrong");
    h += '<button class="' + cls + '" data-act="ord" data-n="' + n + '"><span class="pos">' + (pos >= 0 ? pos + 1 : "·") + "</span>"
      + '<span><b style="font-weight:600">' + esc(STEPS[n - 1].name) + "</b> <span style=\"color:var(--dim);font-size:10.5px\">" + esc(STEPS[n - 1].cue) + "</span></span></button>";
  });
  h += "</div>";
  if (ord.checked) {
    var ok = ord.picked.join(",") === "1,2,3,4";
    h += '<div class="qres ' + (ok ? "ok" : "no") + '">' + (ok ? "정확해요 — 이 순서로 한 몸짓." : "정답은 연구개 → 혀 → 턱 → 배.") + "</div>";
  }
  h += '<div class="hint">' + esc(STEP_NOTE) + "</div></div>";

  /* missing step */
  var om = getOmit();
  h += '<div class="dcard"><div class="dh"><div><div class="dn">뭐가 하나 빠졌어요?</div><div class="de">what is missing</div></div>'
    + '<button class="mini" data-act="omitnew">새 문제</button></div>'
    + '<div class="dl" style="font-family:var(--serif);font-size:13px;color:var(--txt)">'
    + om.q.map(function (n) { return esc(STEPS[n - 1].name); }).join(" → ") + " → <b>?</b></div><div class=\"ord\">";
  STEPS.forEach(function (st) {
    var cls = "ordbtn";
    if (om.picked) cls += (st.n === om.answer ? " right" : (st.n === om.picked ? " wrong" : ""));
    h += '<button class="' + cls + '" data-act="omitpick" data-n="' + st.n + '"><span class="pos">' + st.n + "</span><span>" + esc(st.name) + " <span style=\"color:var(--dim);font-size:10.5px\">" + esc(st.cue) + "</span></span></button>";
  });
  h += "</div>";
  if (om.picked) h += '<div class="qres ' + (om.picked === om.answer ? "ok" : "no") + '">' + (om.picked === om.answer ? "맞아요." : "빠진 건 <b>" + esc(STEPS[om.answer - 1].name) + "</b>") + "</div>";
  h += "</div>";

  /* judge */
  h += '<div class="sec-h"><h2>판정 3종</h2><span class="link">소리 비유로만</span></div>';
  JUDGE.forEach(function (j) {
    h += '<div class="judge"><div><div class="jn">' + esc(j.name) + ' <span class="nu ' + (j.type === "succ" ? "succ" : "fail") + '">' + (j.type === "succ" ? "성공" : "실패") + "</span></div>"
      + '<div class="je">' + esc(j.en) + "</div>"
      + '<div class="dl" style="font-size:10.5px">' + esc(j.desc) + "</div></div>"
      + '<button class="mini jplay" data-act="open" data-id="' + j.sent + '">#' + j.sent + "</button></div>";
  });

  /* self check */
  h += '<div class="card"><div class="sec-h" style="margin:0 0 8px"><h2>오늘 내 소리는</h2></div>'
    + '<div class="selftest">'
    + '<button data-act="judge" data-j="bell"' + (curJudge() === "bell" ? ' class="on"' : "") + '>옛날 전화기 벨<span class="sm">링이 들렸다</span></button>'
    + '<button data-act="judge" data-j="squeak"' + (curJudge() === "squeak" ? ' class="on"' : "") + '>삑삑이 고무닭<span class="sm">삑삑 도와줬다</span></button>'
    + '<button data-act="judge" data-j="crow"' + (curJudge() === "crow" ? ' class="on"' : "") + '>까마귀<span class="sm">선명함만 쫓았다</span></button>'
    + '<button data-act="judge" data-j="speaking"' + (curJudge() === "speaking" ? ' class="on"' : "") + ">육성<span class=\"sm\">말하듯 불렀다</span></button>"
    + "</div>";
  if (S.judge.length) {
    h += '<div class="jhist"><b>최근 기록</b> ' + S.judge.slice(-6).map(function (j) {
      var nm = j.j === "bell" ? "벨" : j.j === "squeak" ? "삑삑" : j.j === "crow" ? "까마귀" : "육성";
      return nm + " <span style=\"color:var(--dim)\">" + j.d.slice(5) + "</span>";
    }).join(" · ") + "</div>";
  }
  h += '<div class="hint">비유는 수치가 아니라 그가 직접 쓰는 기준입니다. 같은 "삑삑"이 칭찬일 때와 지적일 때가 있으니 문장의 성공/실패 표시를 보세요.</div></div>';
  el.innerHTML = h;
}
var ORD = null;
function getOrd() {
  if (!ORD) ORD = { view: shuffle([1, 2, 3, 4], 11), picked: [], checked: false };
  return ORD;
}
var OMIT = null;
function newOmit() {
  var a = 1 + Math.floor(Math.random() * 4);
  var q = [1, 2, 3, 4].filter(function (n) { return n !== a; });
  OMIT = { answer: a, q: q, picked: 0 };
}
function getOmit() { if (!OMIT) newOmit(); return OMIT; }
function curJudge() {
  var t = todayKey();
  for (var i = S.judge.length - 1; i >= 0; i--) if (S.judge[i].d === t) return S.judge[i].j;
  return "";
}
function todayKey() {
  var d = new Date();
  function p(n) { return (n < 10 ? "0" : "") + n; }
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
}

/* ---------------- lex ---------------- */
function renderLex() {
  var el = root.lex; if (!el) return;
  var h = '<div class="seg">'
    + '<button class="' + (S.lexTab === "lex" ? "on" : "") + '" data-act="lextab" data-t="lex">비유·개념</button>'
    + '<button class="' + (S.lexTab === "ono" ? "on" : "") + '" data-act="lextab" data-t="ono">의성어</button>'
    + '<button class="' + (S.lexTab === "cue" ? "on" : "") + '" data-act="lextab" data-t="cue">추임새</button>'
    + "</div>";
  if (S.lexTab === "lex") {
    LEX.forEach(function (l) {
      h += '<div class="lcard"><div class="lk">' + esc(l.k) + '</div><div class="le">' + esc(l.en) + "</div>"
        + '<div class="lb">' + esc(l.b) + "</div>"
        + '<div class="lq">' + esc(l.q) + "</div></div>";
    });
  } else if (S.lexTab === "ono") {
    h += '<div class="hint" style="margin-bottom:8px">그가 소리를 말로 잡는 어휘. 영어로 옮길 때는 소리보다 감각을 살립니다.</div>';
    ONO.forEach(function (o) {
      h += '<div class="lcard ono"><div class="ok">' + esc(o.k) + '</div><div class="oe">' + esc(o.en) + "</div>"
        + '<div class="ow">' + esc(o.when) + "</div>"
        + '<div class="os">' + esc(o.say) + "</div>"
        + '<div class="on2">' + esc(o.note) + "</div>"
        + '<button class="mini" style="margin-top:8px" data-act="saytext" data-s="' + esc(o.say.replace(/[?]/g, "?")) + '">듣기</button></div>';
    });
  } else {
    h += '<div class="hint" style="margin-bottom:8px">이미 쓰는 영어와 결이 맞는 짧은 말. 수업 중에 그대로 씁니다.</div>';
    CUE.forEach(function (c) {
      h += '<div class="lcard" style="padding:11px 13px"><div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline">'
        + '<div class="le" style="font-size:14px;color:var(--txt)">' + esc(c.en) + "</div>"
        + '<div style="font-size:11px;color:var(--mut)">' + esc(c.ko) + "</div></div>"
        + '<div class="lb" style="margin-top:4px">' + esc(c.note) + "</div>"
        + '<button class="mini" style="margin-top:7px" data-act="saytext" data-s="' + esc(c.en) + '">듣기</button></div>';
    });
  }
  el.innerHTML = h;
}

/* ---------------- recordings ---------------- */
function renderRecs() {
  var el = root.recs; if (!el) return;
  var h = '<div class="eyebrow" style="margin:8px 2px 4px">보관함</div><h1 style="font-size:20px;margin:0 2px 8px">녹음</h1>'
    + '<div class="hint" style="margin:0 2px 12px">최대 30개까지 이 기기에 보관됩니다. 남길 테이크는 저장하세요.</div>';
  if (!REC.items.length) h += '<div class="empty">아직 녹음이 없어요.<br>홈에서 큰 마이크를 눌러 보세요.</div>';
  REC.items.forEach(function (it) {
    var s = it.sent ? byId(it.sent) : null;
    h += '<div class="recrow" data-aid="' + it.id + '"><div class="rh"><div class="rt">' + (s ? "#" + s.id + " " + esc(s.en.slice(0, 30)) : "자유 녹음") + "</div>"
      + '<div class="rs">' + fmtTime(it.ts) + " · " + it.dur + "초</div></div>"
      + '<span class="pbtn" data-act="playrec" data-id="' + it.id + '">▶</span>'
      + '<span class="pbar"><i></i></span><span class="ptime">' + fmtSec(it.dur) + "</span>"
      + '<button class="mini" data-act="dl" data-id="' + it.id + '">저장</button>'
      + '<button class="mini" data-act="del" data-id="' + it.id + '">삭제</button></div>';
  });
  el.innerHTML = h;
  paintAudio();
}

/* ---------------- sheet ---------------- */
function openSheet(html) {
  var sh = document.getElementById("sheet"), si = document.getElementById("sheetIn");
  if (!sh || !si) return;
  si.innerHTML = html;
  sh.classList.add("on"); sh.setAttribute("aria-hidden", "false");
}
function closeSheet() {
  var sh = document.getElementById("sheet");
  if (!sh) return;
  sh.classList.remove("on"); sh.setAttribute("aria-hidden", "true");
}
function stepSheet(n) {
  var st = STEPS[n - 1]; if (!st) return;
  var h = '<button class="close" data-act="sheetclose">✕</button>'
    + '<div class="eyebrow">4단계 · ' + st.n + "</div><h3>" + esc(st.name) + "</h3>"
    + '<div class="sh-sub">' + esc(st.en) + " · " + esc(st.cue) + "</div>"
    + '<div class="tip" style="border-top:1px solid var(--line);padding-top:11px"><b>감각</b>' + esc(st.feel) + "</div>"
    + '<div class="tip" style="border-top:0;padding-top:6px"><b>그의 말</b>' + esc(st.say) + "</div>"
    + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px">'
    + st.sent.map(function (id) { return '<button class="mini" data-act="open" data-id="' + id + '">#' + id + "</button>"; }).join("")
    + "</div>"
    + '<button class="btn btn-pri" style="width:100%;margin-top:14px" data-act="saytext" data-s="' + esc(st.cue) + '">' + esc(st.cue) + " 듣기</button>";
  openSheet(h);
}
function sentenceSheet(id) {
  var s = byId(id); if (!s) return;
  var h = '<button class="close" data-act="sheetclose">✕</button>'
    + '<div style="margin-bottom:8px">' + tagHTML(s) + " " + nuHTML(s) + "</div>"
    + '<div class="qen" style="font-size:19px">' + esc(s.en) + "</div>"
    + '<div class="qko" style="margin-top:7px">' + esc(s.ko) + "</div>"
    + (s.alt ? '<div class="alt">= ' + esc(s.alt) + "</div>" : "")
    + '<div class="tip" style="margin-top:11px"><b>발음 · 어감</b>' + fmt(s.tip) + "</div>"
    + '<div style="display:flex;gap:6px;margin-top:12px">'
    + '<button class="mini" data-act="say" data-r="1" data-id="' + s.id + '">1.0x</button>'
    + '<button class="mini" data-act="say" data-r="0.8" data-id="' + s.id + '">0.8x</button>'
    + '<button class="mini" data-act="practice" data-id="' + s.id + '">이 문장 연습</button>'
    + '<button class="mini" data-act="dok1" data-id="' + s.id + '">익힘 표시</button>'
    + "</div>";
  openSheet(h);
}
function settingsSheet() {
  var h = '<button class="close" data-act="sheetclose">✕</button><h3>설정</h3>'
    + '<div class="sh-sub">정나영 · 정말 나만을 위한 영어</div>'
    + '<div class="sh-row"><span>테마</span><button class="mini" data-act="theme">' + (S.theme === "dark" ? "다크" : "아이보리") + "</button></div>"
    + '<div class="sh-row"><span>원어민 음성 속도</span><div style="display:flex;gap:5px">'
    + [0.8, 1, 1.2].map(function (r) { return '<button class="mini' + (S.rate === r ? " on" : "") + '" data-act="rate" data-r="' + r + '">' + r + "x</button>"; }).join("")
    + "</div></div>"
    + '<div class="sh-row"><span>화면 꺼짐 방지</span><button class="mini' + (S.wake ? " on" : "") + '" data-act="wake">' + (S.wake ? "ON" : "OFF") + "</button></div>"
    + '<div class="sh-row"><span>연속 녹음</span><button class="mini' + (S.cont ? " on" : "") + '" data-act="cont">' + (S.cont ? "ON" : "OFF") + "</button></div>"
    + '<div class="sh-row"><span>진도</span><span class="v">' + Object.keys(S.done).length + " / " + SENT.length + "문장 익힘</span></div>"
    + '<div class="sh-row"><span>진도 초기화</span><button class="mini" data-act="reset">초기화</button></div>'
    + '<div class="note">녹음은 이 기기 브라우저에만 저장됩니다. 원어민 음성은 기기에 설치된 영어 음성을 씁니다(안드로이드 크롬: Google US English). ' +
    (WK.supported ? "" : "이 브라우저는 화면 꺼짐 방지를 지원하지 않습니다.") + "</div>";
  openSheet(h);
}

/* ---------------- actions ---------------- */
document.addEventListener("click", function (ev) {
  var t = ev.target.closest ? ev.target.closest("[data-act]") : null;
  if (!t) return;
  var act = t.getAttribute("data-act");
  var id = parseInt(t.getAttribute("data-id") || "0", 10);
  var s = id ? byId(id) : null;

  if (act === "jump") { go(t.getAttribute("data-v")); return; }
  if (act === "go-study") {
    S.practice = 0;
    var tids = todayIds(), first = 0;
    for (var ti = 0; ti < tids.length; ti++) if (!S.done[tids[ti]]) { first = ti; break; }
    S.cur = first; QI = null; save(); go("study"); return;
  }
  if (act === "go-recs") { go("recs"); return; }
  if (act === "go-diag") { go("diag"); return; }
  if (act === "step") { stepSheet(parseInt(t.getAttribute("data-n"), 10)); return; }
  if (act === "sheetclose") { closeSheet(); return; }
  if (act === "dopen") { sentenceSheet(id); return; }
  if (act === "open") { closeSheet(); S.practice = id; go("study"); return; }
  if (act === "practice") { closeSheet(); S.practice = id; go("study"); return; }
  if (act === "exitp") { S.practice = 0; go("study"); return; }
  if (act === "say" || act === "playtts") {
    var text = t.getAttribute("data-s");
    if (!text && s) text = s.en;
    if (!text && curStudy()) text = curStudy().en;
    var r = parseFloat(t.getAttribute("data-r") || "0") || S.rate;
    if (text) speak(text, r);
    return;
  }
  if (act === "saytext") { speak(t.getAttribute("data-s"), 1); return; }
  if (act === "bigtts") {
    var sc = curStudy() || byId(todayIds()[0]);
    if (sc) speak(sc.en, S.rate);
    else speak("Hello. Let's get started.", S.rate);
    return;
  }
  if (act === "bigrec") {
    if (REC.active) stopRec(); else startRec("big", (curStudy() || {}).id || null, true);
    return;
  }
  if (act === "cont") { S.cont = !S.cont; save(); renderCurrent(); if (curView !== "home") settingsSheetRefresh(); toast("연속 녹음 " + (S.cont ? "ON" : "OFF")); return; }
  if (act === "playrec") { playItem(t.getAttribute("data-id")); return; }
  if (act === "dl") { var it = findItem(t.getAttribute("data-id")); if (it) download(it); return; }
  if (act === "del") {
    var di = t.getAttribute("data-id"), dit = findItem(di);
    if (!dit) return;
    try { URL.revokeObjectURL(dit.url); } catch (e) {}
    REC.items = REC.items.filter(function (x) { return x.id !== di; });
    idbDel(di); renderCurrent(); toast("삭제했어요");
    return;
  }
  if (act === "dok1") {
    if (s) { mark(s.id, true); toast("익힘 표시 · #" + s.id); closeSheet(); renderCurrent(); }
    return;
  }
  if (act === "opt") {
    var qs = s || curStudy();
    if (!QI || !qs || QI.revealed) return;
    QI.chosen = parseInt(t.getAttribute("data-i"), 10);
    QI.revealed = true;
    var ok = QI.options[QI.chosen].toLowerCase() === QI.answer.toLowerCase();
    QI.graded = ok ? 1 : 0;
    mark(qs.id, ok); renderStudyAt();
    return;
  }
  if (act === "pick") {
    if (!QI || QI.revealed || !(s || curStudy())) return;
    var pi = parseInt(t.getAttribute("data-i"), 10);
    if (QI.picked.indexOf(pi) < 0) QI.picked.push(pi);
    renderStudyAt();
    return;
  }
  if (act === "unpick") {
    if (!QI || QI.revealed) return;
    QI.picked.splice(parseInt(t.getAttribute("data-p"), 10), 1);
    renderStudyAt();
    return;
  }
  if (act === "grade") {
    var gs = s || curStudy();
    if (gs) {
      var gok = t.getAttribute("data-ok") === "1";
      mark(gs.id, gok);
      if (QI) QI.graded = gok ? 1 : 0;
      renderStudyAt();
    }
    return;
  }
  if (act === "reveal") {
    if (!QI) return;
    if (!QI.revealed) { QI.revealed = true; renderStudyAt(); return; }
    var rs = s || curStudy(); if (rs) speak(rs.en, S.rate);
    return;
  }
  if (act === "prev") { if (S.cur > 0) { S.cur--; QI = null; save(); scrollStudyTop(); renderStudy(); } return; }
  if (act === "next") {
    var ids = S.practice ? [S.practice] : todayIds();
    var ns = s || curStudy();
    if (QI && QI.type === "arrange" && !QI.revealed && ns) {
      if (!QI.picked.length) { toast("단어를 먼저 골라 주세요"); return; }
      QI.checked = true; QI.revealed = true;
      var good = arranged(QI) === QI.answer.join(" ");
      QI.graded = good ? 1 : 0;
      mark(ns.id, good); renderStudyAt(); return;
    }
    if (S.practice) { S.practice = 0; QI = null; save(); go("study"); return; }
    if (S.cur < ids.length - 1) { S.cur++; QI = null; save(); renderStudy(); scrollStudyTop(); return; }
    /* 마지막 문장 → 복습: 아직 안 익힌 문장부터, 다 익혔으면 처음부터 다시 */
    if (doneIn(ids) === ids.length) {
      S.cur = 0; QI = null; save(); renderStudy(); scrollStudyTop();
      toast("6문장 완료! 처음부터 다시 복습해요");
    } else {
      var firstTodo = 0;
      for (var k = 0; k < ids.length; k++) if (!S.done[ids[k]]) { firstTodo = k; break; }
      S.cur = firstTodo; QI = null; save(); renderStudy(); scrollStudyTop();
      toast("아직 안 익힌 문장으로 왔어요");
    }
    return;
  }
  if (act === "nextday") {
    if (doneIn(todayIds()) < todayIds().length) { toast("오늘 문장을 먼저 익혀 주세요"); return; }
    S.day = Math.min(14, S.day + 1); S.cur = 0; QI = null; save(); go("home"); toast("Day " + S.day + " 열었어요");
    return;
  }
  if (act === "deckg") { S.deckG = t.getAttribute("data-g"); save(); renderDeck(); return; }
  if (act === "lextab") { S.lexTab = t.getAttribute("data-t"); save(); renderLex(); return; }
  if (act === "ord") {
    var n = parseInt(t.getAttribute("data-n"), 10);
    var o = getOrd();
    if (o.checked) return;
    var at = o.picked.indexOf(n);
    if (at >= 0) o.picked.splice(at, 1); else if (o.picked.length < 4) o.picked.push(n);
    if (o.picked.length === 4) o.checked = true;
    renderDiag(); return;
  }
  if (act === "ordreset") { ORD = null; renderDiag(); return; }
  if (act === "omitnew") { newOmit(); renderDiag(); return; }
  if (act === "omitpick") { var om = getOmit(); if (!om.picked) { om.picked = parseInt(t.getAttribute("data-n"), 10); renderDiag(); } return; }
  if (act === "diagplay") {
    var d = null;
    DIAG.forEach(function (x) { if (x.id === t.getAttribute("data-d")) d = x; });
    if (d) { S.practice = d.sent[0]; go("study"); }
    return;
  }
  if (act === "judge") {
    var j = t.getAttribute("data-j");
    S.judge.push({ j: j, d: todayKey() });
    if (S.judge.length > 60) S.judge = S.judge.slice(-60);
    save(); renderDiag(); toast("오늘의 소리 기록");
    return;
  }
  if (act === "theme") { S.theme = S.theme === "dark" ? "ivory" : "dark"; save(); paintTheme(); settingsSheet(); return; }
  if (act === "rate") { S.rate = parseFloat(t.getAttribute("data-r")); save(); settingsSheet(); return; }
  if (act === "wake") { S.wake = !S.wake; save(); if (S.wake) wakeOn(); else wakeOff(); settingsSheet(); return; }
  if (act === "reset") {
    if (!confirm("진도·익힘 표시를 모두 지웁니다. 녹음은 그대로 남습니다.")) return;
    S.done = {}; S.prog = {}; S.day = 1; S.cur = 0; S.judge = []; save(); closeSheet(); renderCurrent(); toast("진도 초기화");
    return;
  }
});
function settingsSheetRefresh() { if (document.getElementById("sheet").classList.contains("on")) settingsSheet(); }
function curStudy() {
  var ids = S.practice ? [S.practice] : todayIds();
  if (!ids.length) return null;
  return byId(ids[Math.min(S.cur, ids.length - 1)]);
}

/* hold-to-talk */
document.addEventListener("pointerdown", function (ev) {
  var t = ev.target.closest ? ev.target.closest("[data-hold]") : null;
  if (!t) return;
  ev.preventDefault();
  try { t.setPointerCapture(ev.pointerId); } catch (e) {}
  if (S.cont && REC.active) { stopRec(); return; }
  if (!REC.active) startRec("practice", (curStudy() || {}).id || null, true);
});
document.addEventListener("pointerup", function (ev) {
  var t = ev.target.closest ? ev.target.closest("[data-hold]") : null;
  if (!t) return;
  if (!S.cont && REC.active) stopRec();
});
document.addEventListener("pointercancel", function (ev) {
  var t = ev.target.closest ? ev.target.closest("[data-hold]") : null;
  if (!t) return;
  if (REC.active) stopRec();
});
document.getElementById("sheet").addEventListener("click", function (ev) {
  if (ev.target === this) closeSheet();
});

/* header buttons */
document.getElementById("btnTheme").addEventListener("click", function () { S.theme = S.theme === "dark" ? "ivory" : "dark"; save(); paintTheme(); });
document.getElementById("btnSet").addEventListener("click", settingsSheet);
document.getElementById("btnWake").addEventListener("click", function () {
  S.wake = !S.wake; save(); if (S.wake) wakeOn(); else wakeOff();
  toast("화면 꺼짐 방지 " + (S.wake ? "ON" : "OFF"));
});
document.querySelectorAll(".tab").forEach(function (b) {
  b.addEventListener("click", function () { go(b.getAttribute("data-tab")); });
});

/* ---------------- boot ---------------- */
function bootStreak() {
  var t = todayKey();
  var y = new Date(Date.now() - 86400000);
  function p(n) { return (n < 10 ? "0" : "") + n; }
  var yk = y.getFullYear() + "-" + p(y.getMonth() + 1) + "-" + p(y.getDate());
  if (!S.streak) S.streak = { d: "", n: 0 };
  if (S.streak.d === t) return;
  S.streak.n = (S.streak.d === yk ? (S.streak.n || 0) + 1 : 1);
  S.streak.d = t; save();
}
load();
paintTheme();
bootStreak();
go("home");
idbAll();
if (S.wake) wakeOn();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("./sw.js").catch(function () {});
  });
}
document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") renderCurrent(); });
