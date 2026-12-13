/* ============================================================
   Finals — state, scheduling, and study engine
   ============================================================ */
(function (global) {
  "use strict";

  const KEY = "finals.v1";
  const DAY = 86400000;

  const todayKey = (d = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  const blank = () => ({
    v: 1,
    profile: { name: "" },
    settings: {
      ai: { base: "", key: "", model: "" },
      canvasAuth: { base: "", token: "", proxy: "" },
      examDates: { apush: "", calc: "" },
      dailyGoal: 20,
      gpa: { scale: 4.0, apBonus: 1.0, honorsBonus: 0.5, target: 4.0, targets: { regular: 93, honors: 88, ap: 83 } },
      courseTypes: {},
      courseTargets: {},
      weights: { assignment: 40, quiz: 20, exam: 30, project: 10 },
    },
    canvas: { syncedAt: 0, base: "", demo: false, courses: [], assignments: [], materials: [], announcements: [], quizzes: [] },
    attempts: {},
    cards: {},
    flagged: {},
    notes: [],
    projects: [],
    tasks: [],
    personal: [],
    lectures: [],
    exams: [],
    generated: [],
    history: {},
    streak: { count: 0, last: "" },
  });

  let db = blank();
  let saveTimer = null;

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        db = Object.assign(blank(), parsed);
        db.settings = Object.assign(blank().settings, parsed.settings || {});
        db.settings.ai = Object.assign(blank().settings.ai, (parsed.settings || {}).ai || {});
        db.settings.canvasAuth = Object.assign(blank().settings.canvasAuth, (parsed.settings || {}).canvasAuth || {});
        db.canvas = Object.assign(blank().canvas, parsed.canvas || {});
      }
    } catch (e) {
      console.warn("Could not load saved progress", e);
    }
    return db;
  }

  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify(db));
      } catch (e) {
        console.warn("Save failed (storage full?)", e);
      }
    }, 120);
  }

  function resetProgress() {
    db.attempts = {};
    db.cards = {};
    db.flagged = {};
    db.notes = [];
    db.lectures = [];
    db.exams = [];
    db.generated = [];
    db.history = {};
    db.streak = { count: 0, last: "" };
    save();
  }

  /* ---------------- banks ---------------- */
  const apushUnits = () => (global.APUSH_UNITS || []).map((u) => ({ ...u, subject: "apush" }));
  const calcUnits = () => (global.CALC_UNITS || []).map((u) => ({ ...u, subject: "calc" }));

  function bank(subject) {
    if (subject === "apush") return (global.APUSH_Q || []).map((q) => ({ ...q, subject: "apush" }));
    if (subject === "calc") return (global.CALC_Q || []).map((q) => ({ ...q, subject: "calc" }));
    return [
      ...(global.APUSH_Q || []).map((q) => ({ ...q, subject: "apush" })),
      ...(global.CALC_Q || []).map((q) => ({ ...q, subject: "calc" })),
    ];
  }

  const unitsFor = (subject) => (subject === "apush" ? apushUnits() : subject === "calc" ? calcUnits() : [...apushUnits(), ...calcUnits()]);

  const allQuestions = () => {
    const gen = (db.generated || []).map((q) => ({ ...q, generated: true }));
    return [...bank("all"), ...gen];
  };

  const byId = (id) => allQuestions().find((q) => q.id === id);

  /* ---------------- scheduling ---------------- */
  function stateOf(id) {
    return db.attempts[id] || (db.attempts[id] = { n: 0, ok: 0, ease: 2.5, interval: 0, due: 0, last: 0, streak: 0 });
  }

  function rate(id, correct, subject) {
    const s = stateOf(id);
    s.n += 1;
    s.last = Date.now();
    if (correct) {
      s.ok += 1;
      s.streak += 1;
      s.ease = Math.min(3.1, s.ease + 0.06);
      s.interval = s.interval < 1 ? 1 : s.interval < 3 ? 3 : Math.round(s.interval * s.ease);
    } else {
      s.streak = 0;
      s.ease = Math.max(1.3, s.ease - 0.22);
      s.interval = 0;
    }
    s.due = Date.now() + s.interval * DAY;
    logAnswer(correct, subject);
    save();
  }

  function logAnswer(correct, subject) {
    const k = todayKey();
    const h = db.history[k] || (db.history[k] = { answered: 0, correct: 0, bySubject: {} });
    h.answered += 1;
    if (correct) h.correct += 1;
    if (subject) {
      h.bySubject[subject] = h.bySubject[subject] || { answered: 0, correct: 0 };
      h.bySubject[subject].answered += 1;
      if (correct) h.bySubject[subject].correct += 1;
    }
    const y = new Date(Date.now() - DAY);
    const yesterday = todayKey(y);
    if (db.streak.last !== k) {
      db.streak.count = db.streak.last === yesterday ? db.streak.count + 1 : 1;
      db.streak.last = k;
    }
  }

  function dueCount(subject) {
    const now = Date.now();
    return bank(subject).filter((q) => {
      const s = db.attempts[q.id];
      return !s || s.due <= now || s.streak === 0;
    }).length;
  }

  function accuracyOf(id) {
    const s = db.attempts[id];
    if (!s || !s.n) return null;
    return s.ok / s.n;
  }

  function unitStats(subject) {
    return unitsFor(subject).map((u) => {
      const qs = bank(subject).filter((q) => q.u === u.key);
      let n = 0, ok = 0;
      qs.forEach((q) => {
        const s = db.attempts[q.id];
        if (s) { n += s.n; ok += s.ok; }
      });
      const seen = qs.filter((q) => db.attempts[q.id]).length;
      return { ...u, total: qs.length, seen, n, ok, acc: n ? ok / n : null, mastery: qs.length ? (ok + (qs.length - seen) * 0) / (n + (qs.length - seen) * 2) : 0 };
    });
  }

  function overall(subject) {
    const qs = bank(subject);
    let n = 0, ok = 0, seen = 0;
    qs.forEach((q) => {
      const s = db.attempts[q.id];
      if (s) { n += s.n; ok += s.ok; seen += 1; }
    });
    return { total: qs.length, seen, n, ok, acc: n ? ok / n : null, mastery: qs.length ? Math.min(1, (seen / qs.length) * (n ? ok / n : 0)) : 0 };
  }

  /* ---------------- selection ---------------- */
  function shuffle(a) {
    const out = a.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function select({ subject = "all", units = [], mode = "smart", limit = 20, courseId = "" } = {}) {
    let pool = subject === "course" ? allQuestions().filter((q) => q.courseId === courseId) : bank(subject);
    if (units.length) pool = pool.filter((q) => units.includes(q.u));
    if (db.flagged && mode === "flagged") pool = pool.filter((q) => db.flagged[q.id]);
    if (mode === "missed") pool = pool.filter((q) => { const s = db.attempts[q.id]; return s && s.streak === 0; });
    if (mode === "due") {
      const now = Date.now();
      pool = pool.filter((q) => { const s = db.attempts[q.id]; return !s || s.due <= now; });
    }
    if (mode === "weak") {
      const stats = unitsFor(subject).filter((u) => !units.length || units.includes(u.key));
      const acc = {};
      stats.forEach((u) => { acc[u.key] = u.acc; });
      pool = pool.filter((q) => {
        const s = db.attempts[q.id];
        return s && s.n > 0 && s.ok / s.n < 0.75;
      });
    }
    if (!pool.length) pool = bank(subject === "course" ? "all" : subject);
    if (mode === "smart" || mode === "due") {
      const now = Date.now();
      pool = shuffle(pool).sort((a, b) => {
        const sa = db.attempts[a.id], sb = db.attempts[b.id];
        const da = sa ? (sa.due <= now ? 0 : 2) + (sa.streak === 0 ? 0 : 1) : 0;
        const db_ = sb ? (sb.due <= now ? 0 : 2) + (sb.streak === 0 ? 0 : 1) : 0;
        return da - db_;
      });
    } else {
      pool = shuffle(pool);
    }
    return pool.slice(0, limit);
  }

  /* ---------------- cards ---------------- */
  function cardDeck(deck) {
    const built = (global.CARDS || []).filter((c) => c.deck === deck);
    const mine = (db.generated || []).filter((c) => c.kind === "card" && c.deck === deck);
    return [...built, ...mine];
  }

  function cardState(id) {
    return db.cards[id] || (db.cards[id] = { n: 0, ok: 0, due: 0, last: 0 });
  }

  function rateCard(id, known) {
    const s = cardState(id);
    s.n += 1;
    s.last = Date.now();
    if (known) {
      s.ok += 1;
      s.interval = s.interval ? Math.min(30, Math.round(s.interval * 2.2)) : 1;
    } else {
      s.interval = 0;
    }
    s.due = Date.now() + s.interval * DAY;
    save();
  }

  /* ---------------- canvas model ---------------- */
  function courseById(id) {
    return (db.canvas.courses || []).find((c) => String(c.id) === String(id));
  }

  function upcoming(days = 21) {
    const now = Date.now();
    const end = now + days * DAY;
    return (db.canvas.assignments || [])
      .filter((a) => a.due_at && new Date(a.due_at).getTime() >= now - DAY && new Date(a.due_at).getTime() <= end)
      .sort((a, b) => new Date(a.due_at) - new Date(b.due_at));
  }

  function pastDue() {
    const now = Date.now();
    return (db.canvas.assignments || [])
      .filter((a) => a.due_at && new Date(a.due_at).getTime() < now && a.submitted === false)
      .sort((a, b) => new Date(b.due_at) - new Date(a.due_at));
  }

  function isTest(a) {
    return /final|exam|test|quiz|midterm|unit\s*\d/i.test(`${a.name} ${a.type || ""}`);
  }

  function exams(days = 60) {
    const now = Date.now();
    return (db.canvas.assignments || [])
      .filter((a) => a.due_at && isTest(a) && new Date(a.due_at) > now && new Date(a.due_at) < now + days * DAY)
      .sort((a, b) => new Date(a.due_at) - new Date(b.due_at));
  }

  function gradeOf(course) {
    return typeof course.score === "number" ? course.score : null;
  }

  function weakCourses() {
    return (db.canvas.courses || [])
      .filter((c) => gradeOf(c) !== null)
      .sort((a, b) => gradeOf(a) - gradeOf(b));
  }

  function topicPerformance() {
    // graded assignments grouped by course, lowest scores first
    const rows = [];
    (db.canvas.assignments || []).forEach((a) => {
      if (typeof a.score === "number" && typeof a.points === "number" && a.points > 0) {
        const pct = a.score / a.points;
        if (pct < 0.8) rows.push({ ...a, pct, course: courseById(a.course_id) });
      }
    });
    return rows.sort((a, b) => a.pct - b.pct);
  }

  function hasCanvas() {
    return !!(db.canvas && db.canvas.courses && db.canvas.courses.length);
  }

  function daysUntil(iso) {
    return Math.ceil((new Date(iso).getTime() - Date.now()) / DAY);
  }

  function applyPayload(payload) {
    if (!payload || !Array.isArray(payload.courses)) throw new Error("That doesn't look like a Canvas sync payload.");
    db.canvas = {
      syncedAt: Date.now(),
      base: payload.base || "",
      demo: !!payload.demo,
      courses: payload.courses || [],
      assignments: payload.assignments || [],
      materials: payload.materials || [],
      announcements: payload.announcements || [],
      quizzes: payload.quizzes || [],
    };
    if (payload.profile && payload.profile.name && !db.profile.name) db.profile.name = payload.profile.name;
    save();
  }

  function loadDemo() {
    if (global.DEMO_CANVAS) applyPayload({ ...global.DEMO_CANVAS, demo: true });
  }

  /* ---------------- grades & gpa ---------------- */
  const GPA_POINTS = { "A+": 4.0, "A": 4.0, "A-": 3.7, "A−": 3.7, "B+": 3.3, "B": 3.0, "B-": 2.7, "B−": 2.7, "C+": 2.3, "C": 2.0, "C-": 1.7, "C−": 1.7, "D+": 1.3, "D": 1.0, "D-": 0.7, "D−": 0.7, "F": 0 };

  function letterFor(score) {
    if (score == null || isNaN(score)) return "—";
    if (score >= 93) return "A";
    if (score >= 90) return "A−";
    if (score >= 87) return "B+";
    if (score >= 83) return "B";
    if (score >= 80) return "B−";
    if (score >= 77) return "C+";
    if (score >= 73) return "C";
    if (score >= 70) return "C−";
    if (score >= 67) return "D+";
    if (score >= 63) return "D";
    if (score >= 60) return "D−";
    return "F";
  }

  function courseType(c) {
    const override = (db.settings.courseTypes || {})[c.id];
    if (override) return override;
    const hay = `${c.name || ""} ${c.course_code || ""}`.toLowerCase();
    if (/(^|\s)ap(\s|$)|ap[- ]?(calc|ush|ushistory|history|bio|chem|phys|lang|lit|gov|econ|stat|cs|world|euro)/.test(hay) || hay.includes("apush")) return "ap";
    if (/honors|honour/.test(hay)) return "honors";
    return "regular";
  }

  function targetFor(c) {
    const own = (db.settings.courseTargets || {})[c.id];
    if (typeof own === "number") return own;
    const t = (db.settings.gpa.targets || {});
    return t[courseType(c)] ?? 90;
  }

  function gpaSummary() {
    const courses = (db.canvas.courses || []).filter((c) => typeof c.score === "number");
    if (!courses.length) return { courses: [], unweighted: null, weighted: null, target: db.settings.gpa.target ?? 4, onTrack: 0 };
    let u = 0, w = 0;
    courses.forEach((c) => {
      const letter = c.letter && GPA_POINTS[c.letter] != null ? c.letter : letterFor(c.score);
      const pts = GPA_POINTS[letter] ?? 0;
      const type = courseType(c);
      const bonus = type === "ap" ? db.settings.gpa.apBonus : type === "honors" ? db.settings.gpa.honorsBonus : 0;
      u += pts;
      w += Math.min(5, pts + bonus);
    });
    return {
      courses,
      unweighted: u / courses.length,
      weighted: w / courses.length,
      target: db.settings.gpa.target ?? 4,
      onTrack: courses.filter((c) => c.score >= targetFor(c)).length,
    };
  }

  const PROJECT_RE = /(project|essay|paper|lab report|portfolio)/i;
  function assignmentType(a) {
    const name = a.name || "";
    if (a.type === "quiz" || /\bquiz(zes|z)?\b/i.test(name)) return "quiz";
    if (/(final|midterm|exam|test|unit test|assessment)/i.test(name)) return "exam";
    if (PROJECT_RE.test(name)) return "project";
    return "assignment";
  }

  function categoryStats(courseId) {
    const rows = { assignment: { pts: 0, max: 0, n: 0 }, quiz: { pts: 0, max: 0, n: 0 }, exam: { pts: 0, max: 0, n: 0 }, project: { pts: 0, max: 0, n: 0 } };
    (db.canvas.assignments || []).forEach((a) => {
      if (String(a.course_id) !== String(courseId)) return;
      if (typeof a.score !== "number" || typeof a.points !== "number" || !a.points) return;
      const t = assignmentType(a);
      rows[t].pts += a.score;
      rows[t].max += a.points;
      rows[t].n += 1;
    });
    return rows;
  }

  function projectedGrade(courseId, weights) {
    const stats = categoryStats(courseId);
    const w = weights || db.settings.weights || {};
    let sum = 0, used = 0;
    Object.keys(stats).forEach((k) => {
      const s = stats[k];
      if (!s.max) return;
      const weight = Number(w[k] ?? 0);
      if (!weight) return;
      sum += (s.pts / s.max) * weight;
      used += weight;
    });
    if (!used) return null;
    return { pct: (sum / used) * 100, weightsUsed: used, stats };
  }

  function neededOnFinal(currentScore, target, finalWeightPct) {
    const fw = Math.max(0, Math.min(100, finalWeightPct)) / 100;
    if (!fw) return null;
    return (target - currentScore * (1 - fw)) / fw;
  }

  function addProject({ title, courseId, due, status }) {
    const id = "prj-" + Date.now() + Math.floor(Math.random() * 99);
    (db.projects = db.projects || []).unshift({ id, title, courseId: courseId || "", due: due || "", status: status || "planning", notes: "", created: Date.now() });
    save();
    return id;
  }
  function updateProject(id, patch) {
    const p = (db.projects || []).find((x) => x.id === id);
    if (p) { Object.assign(p, patch); save(); }
  }
  function deleteProject(id) { db.projects = (db.projects || []).filter((p) => p.id !== id); save(); }

  /* ---------------- planner & notes ---------------- */
  function addTask({ title, date, courseId }) {
    const id = "task-" + Date.now() + Math.floor(Math.random() * 99);
    (db.tasks = db.tasks || []).push({ id, title, date: date || todayKey(), courseId: courseId || "", done: false, created: Date.now() });
    save();
    return id;
  }
  function toggleTask(id) {
    const t = (db.tasks || []).find((x) => x.id === id);
    if (t) { t.done = !t.done; save(); }
  }
  function deleteTask(id) {
    db.tasks = (db.tasks || []).filter((t) => t.id !== id);
    save();
  }
  function addPersonal({ title, body, courseId }) {
    const id = "pn-" + Date.now() + Math.floor(Math.random() * 99);
    (db.personal = db.personal || []).unshift({ id, title: title || "Untitled", body: body || "", courseId: courseId || "", created: Date.now(), updated: Date.now(), pinned: false });
    save();
    return id;
  }
  function updatePersonal(id, patch) {
    const n = (db.personal || []).find((x) => x.id === id);
    if (n) { Object.assign(n, patch, { updated: Date.now() }); save(); }
  }
  function deletePersonal(id) {
    db.personal = (db.personal || []).filter((n) => n.id !== id);
    save();
  }
  function clearCanvas() {
    db.canvas = { syncedAt: 0, base: "", demo: false, courses: [], assignments: [], materials: [], announcements: [], quizzes: [] };
    save();
  }

  global.Store = {
    KEY, DAY, todayKey,
    get db() { return db; },
    load, save, resetProgress,
    bank, unitsFor, allQuestions, byId, stateOf, rate, accuracyOf, dueCount,
    unitStats, overall, select, shuffle,
    cardDeck, cardState, rateCard, rateCard,
    courseById, upcoming, pastDue, exams, isTest, gradeOf, weakCourses, topicPerformance,
    hasCanvas, daysUntil, applyPayload, loadDemo, units: { apushUnits, calcUnits },
    addTask, toggleTask, deleteTask, addPersonal, updatePersonal, deletePersonal, clearCanvas,
    letterFor, courseType, targetFor, gpaSummary, categoryStats, projectedGrade, neededOnFinal, assignmentType,
    addProject, updateProject, deleteProject,
  };
})(window);
