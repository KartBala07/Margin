/* ============================================================
   Margin — shell, routing, Today, Canvas connect, settings
   ============================================================ */
(function () {
  "use strict";
  const S = window.Store;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const esc = (s = "") =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const fmtDay = (iso) => new Date(iso).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
  const fmtTime = (iso) => new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  const daysLabel = (iso) => {
    const n = S.daysUntil(iso);
    if (n === 0) return "today";
    if (n === 1) return "tomorrow";
    if (n < 0) return `${-n}d ago`;
    return `in ${n}d`;
  };
  const pct = (x) => (x == null ? "—" : Math.round(x * 100) + "%");
  const seenAll = () => Object.keys(S.db.attempts || {}).length;
  const timeAgo = (ts) => {
    if (!ts) return "never";
    const m = Math.round((Date.now() - ts) / 60000);
    if (m < 2) return "just now";
    if (m < 60) return m + "m ago";
    const h = Math.round(m / 60);
    return h < 24 ? h + "h ago" : Math.round(h / 24) + "d ago";
  };
  const overallAcc = () => {
    let n = 0, ok = 0;
    Object.values(S.db.attempts).forEach((s) => { n += s.n; ok += s.ok; });
    return n ? ok / n : null;
  };
  const gradeLetter = (score, letter) => {
    if (letter) return letter;
    if (score == null) return "—";
    if (score >= 93) return "A";
    if (score >= 90) return "A−";
    if (score >= 87) return "B+";
    if (score >= 83) return "B";
    if (score >= 80) return "B−";
    if (score >= 77) return "C+";
    if (score >= 70) return "C";
    return "D";
  };
  const mapCourse = (c) => {
    const t = `${c.name} ${c.course_code || ""}`.toLowerCase();
    if (/calc|calculus/.test(t)) return "calc";
    if (/u\.?\s?s\.?\s?history|apush|us history|united states history/.test(t)) return "apush";
    if (/history/.test(t) && /ap/.test(t)) return "apush";
    return "";
  };
  const subjectName = (s) => (s === "apush" ? "AP U.S. History" : s === "calc" ? "Calculus BC" : s === "all" ? "Both subjects" : "Course");

  /* ---------------- chrome ---------------- */
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove("show"), 2400);
  }

  function modal(html, onMount) {
    $("#modalBody").innerHTML = html;
    $("#modal").hidden = false;
    if (onMount) onMount($("#modalBody"));
  }
  function closeModal() { $("#modal").hidden = true; }

  function go(hash) {
    closeSide();
    if (location.hash === hash) render();
    else location.hash = hash;
  }

  function openSide() { $("#side").classList.add("open"); $("#scrim").classList.add("on"); }
  function closeSide() { $("#side").classList.remove("open"); $("#scrim").classList.remove("on"); }

  const pageNames = { home: "Today", plan: "Planner", notes: "Notes", practice: "Practice", exam: "Exam", cards: "Flashcards", record: "Lectures", stats: "Progress", connect: "Canvas", grades: "Grades", projects: "Projects" };

  function refreshChrome() {
    const { path } = parseHash();
    const n = S.db.streak.count || 0;
    const streak = $("#streakChip");
    streak.textContent = `${n}d`;
    streak.title = n ? "Consecutive days studied" : "Answer one question to start a streak";

    const bc = $("#bankCount");
    if (bc) bc.textContent = (window.APUSH_Q || []).length + (window.CALC_Q || []).length;
    const cc = $("#cardCount");
    if (cc) cc.textContent = (window.CARDS || []).length + (S.db.generated || []).filter((g) => g.kind === "card").length;

    $$(".side-nav a").forEach((a) => {
      const on = a.dataset.nav === path || (path === "home" && a.dataset.nav === "home");
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    $("#crumb").innerHTML = `<b>${pageNames[path] || "Margin"}</b>`;

    const name = S.db.profile.name || "You";
    $("#profileName").textContent = name;
    $("#profileSub").textContent = S.db.canvas.demo ? "sample data" : S.hasCanvas() ? "Canvas synced" : "Settings";
    $("#avatar").textContent = (name[0] || "M").toUpperCase();

    const connected = S.hasCanvas();
    $("#canvasLabel").textContent = connected ? (S.db.canvas.demo ? "Sample Canvas" : "Canvas connected") : "Canvas not connected";
    $("#canvasDot").classList.toggle("off", !connected);
    $("#canvasChip").style.color = connected ? "var(--fog-64)" : "";

    const tasks = (S.db.tasks || []).filter((t) => t.date === S.todayKey() && !t.done).length;
    $("#planCount").textContent = tasks ? String(tasks) : "";
  }

  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, "");
    const [path, qs] = raw.split("?");
    return { path: path || "home", params: Object.fromEntries(new URLSearchParams(qs || "")) };
  }

  /* ---------------- command palette ---------------- */
  const paletteActions = [
    { k: "Go", label: "Today", hash: "#/" },
    { k: "Go", label: "Planner", hash: "#/plan" },
    { k: "Go", label: "Grades & GPA", hash: "#/grades" },
    { k: "Go", label: "Projects", hash: "#/projects" },
    { k: "Go", label: "Notes", hash: "#/notes" },
    { k: "Go", label: "Practice", hash: "#/practice?subject=all&mode=smart" },
    { k: "Go", label: "Exam", hash: "#/exam" },
    { k: "Go", label: "Flashcards", hash: "#/cards?deck=apush" },
    { k: "Go", label: "Lectures", hash: "#/record" },
    { k: "Go", label: "Progress", hash: "#/stats" },
    { k: "Go", label: "Canvas connection", hash: "#/connect" },
    { k: "New", label: "Task", act: "new-task" },
    { k: "New", label: "Note", act: "new-note" },
    { k: "New", label: "Project", hash: "#/projects" },
    { k: "Study", label: "Smart practice — both subjects", hash: "#/practice?subject=all&mode=smart" },
    { k: "Study", label: "Drill weakest unit", act: "weak" },
    { k: "Study", label: "Timed exam", hash: "#/exam" },
    { k: "Study", label: "Review missed questions", hash: "#/practice?subject=all&mode=missed" },
    { k: "Build", label: "Study kit from Canvas materials", hash: "#/notes?tab=kits" },
    { k: "Record", label: "Record a lecture", hash: "#/record" },
  ];

  function paletteItems(q) {
    const query = q.trim().toLowerCase();
    const pages = paletteActions.map((a) => ({ ...a, group: a.k }));
    const notes = (S.db.notes || []).map((n) => ({ k: "Note", label: n.title, group: "Note", hash: `#/notes?note=${n.id}` }));
    const myNotes = (S.db.personal || []).map((n) => ({ k: "Note", label: n.title || "Untitled", group: "My note", hash: `#/notes?tab=mine&note=${n.id}` }));
    const tasks = (S.db.tasks || []).filter((t) => !t.done).map((t) => ({ k: "Task", label: t.title, group: "Task", hash: `#/plan?date=${t.date}` }));
    const courses = (S.db.canvas.courses || []).map((c) => ({ k: "Class", label: c.name, group: "Class", hash: `#/notes?course=${c.id}` }));
    const qs = (window.APUSH_Q || []).concat(window.CALC_Q || []).filter((x) => x.s.replace(/<[^>]+>/g, "").toLowerCase().includes(query)).slice(0, 5)
      .map((x) => ({ k: "Question", label: x.s.replace(/<[^>]+>/g, "").slice(0, 90), group: "Question", hash: `#/practice?subject=${x.subject || (x.u[0] === "c" ? "calc" : "apush")}&units=${x.u}&mode=mixed` }));
    const all = [...pages, ...myNotes, ...notes, ...tasks, ...courses];
    if (!query) return all.slice(0, 12);
    return [...all.filter((i) => (i.label + " " + i.group).toLowerCase().includes(query)), ...qs].slice(0, 14);
  }

  let palIdx = 0, palResults = [];

  function drawPalette(q) {
    palResults = paletteItems(q);
    palIdx = 0;
    const list = $("#paletteList");
    list.innerHTML = palResults.length
      ? palResults.map((r, i) => `<button class="pal-item ${i === 0 ? "sel" : ""}" data-i="${i}"><span class="k">${esc(r.k)}</span><span>${esc(r.label)}</span></button>`).join("")
      : `<div class="pal-empty">No matches. Try “planner”, “task”, or a topic.</div>`;
  }

  function openPalette() {
    $("#palette").hidden = false;
    const input = $("#paletteInput");
    input.value = "";
    drawPalette("");
    setTimeout(() => input.focus(), 20);
  }
  function closePalette() { $("#palette").hidden = true; }

  function runPalItem(item) {
    closePalette();
    if (!item) return;
    if (item.hash) return go(item.hash);
    if (item.act === "new-task") return newTaskModal();
    if (item.act === "new-note") return newNoteModal();
    if (item.act === "weak") {
      const subj = (S.weakCourses()[0] && mapCourse(S.weakCourses()[0])) || "all";
      const u = S.unitStats(subj).filter((x) => x.n).sort((a, b) => (a.acc ?? 1) - (b.acc ?? 1))[0];
      go(`#/practice?subject=${subj}${u ? "&units=" + u.key : ""}&mode=weak`);
    }
  }

  /* ---------------- new task / note ---------------- */
  function newTaskModal(prefill = "") {
    modal(`<div data-title="New task"></div>
      <label>Task</label>
      <input type="text" id="ntTitle" value="${esc(prefill)}" placeholder="e.g. Finish Taylor series problem set" />
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <div><label>Date</label><input type="date" id="ntDate" value="${S.todayKey()}" /></div>
        <div><label>Class</label><select id="ntCourse" class="select">${(S.db.canvas.courses || []).map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("") || `<option value="">None</option>`}</select></div>
      </div>
      <div class="row"><button class="btn" data-close>Cancel</button><button class="btn primary" id="ntSave">Add task</button></div>`, (body) => {
      body.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeModal));
      $("#ntTitle", body).focus();
      $("#ntSave", body).addEventListener("click", () => {
        const title = $("#ntTitle", body).value.trim();
        if (!title) return;
        S.addTask({ title, date: $("#ntDate", body).value || S.todayKey(), courseId: $("#ntCourse", body).value || "" });
        closeModal(); refreshChrome(); go(`#/plan?date=${$("#ntDate", body).value || S.todayKey()}`); toast("Task added");
      });
    });
  }

  function newNoteModal() {
    const id = S.addPersonal({ title: "Untitled", body: "" });
    go(`#/notes?tab=mine&note=${id}`);
  }

  /* ---------------- suggestions ---------------- */
  function studySuggestions() {
    const out = [];
    S.topicPerformance().slice(0, 2).forEach((a) => {
      const c = S.courseById(a.course_id);
      out.push({
        kind: "revisit",
        title: a.name,
        body: `${Math.round(a.pct * 100)}% in ${c ? c.name : "a class"} — below your 80% line.`,
        action: { label: "Practice this", hash: `#/practice?subject=${c ? mapCourse(c) : "all"}&mode=smart` },
      });
    });
    const ex = S.exams(45)[0];
    if (ex) {
      const c = S.courseById(ex.course_id);
      out.push({
        kind: "exam",
        title: ex.name,
        body: `${c ? c.name : "Class"} · ${daysLabel(ex.due_at)} · ${ex.points != null ? ex.points + " pts" : "test"}`,
        action: { label: "Run a timed set", hash: `#/exam?subject=${c ? mapCourse(c) : "all"}` },
      });
    }
    const weak = S.weakCourses().find((c) => mapCourse(c));
    if (weak) {
      const subj = mapCourse(weak);
      const u = S.unitStats(subj).filter((x) => x.n > 0).sort((a, b) => (a.acc ?? 1) - (b.acc ?? 1))[0];
      if (u && u.acc != null) out.push({ kind: "unit", title: u.name, body: `${Math.round(u.acc * 100)}% accuracy in ${subjectName(subj)} · ${u.n} answers.`, action: { label: "Drill the unit", hash: `#/practice?subject=${subj}&units=${u.key}&mode=smart` } });
    }
    return out.slice(0, 3);
  }

  /* ---------------- today ---------------- */
  function homeView() {
    const canvas = S.hasCanvas();
    const today = S.db.history[S.todayKey()] || { answered: 0, correct: 0 };
    const due = S.dueCount("all");
    const name = S.db.profile.name ? S.db.profile.name.split(" ")[0] : "";
    const hour = new Date().getHours();
    const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    const ex = canvas ? S.exams(60) : [];
    const nextExam = ex[0];
    const up = canvas ? S.upcoming(14) : [];
    const tasks = (S.db.tasks || []).filter((t) => !t.done && t.date <= S.todayKey()).sort((a, b) => a.date.localeCompare(b.date));
    const sug = canvas ? studySuggestions() : [];

    if (!canvas) {
      return `<section class="hero">
        <div>
          <div class="eyebrow">Margin · your workspace</div>
          <h1>School, without<br><em>the scatter.</em></h1>
          <p class="hero-sub">One quiet place for your classes, deadlines, notes, lectures, and practice. Connect Canvas and it starts from your real work — grades, materials, and what's due next.</p>
          <div class="hero-cta">
            <a class="btn primary lg" href="#/connect">Connect Canvas</a>
            <button class="btn lg" data-act="demo">Explore with sample data</button>
          </div>
        </div>
        <div class="hero-stats">
          <div class="stat"><b>${(window.APUSH_Q || []).length + (window.CALC_Q || []).length}</b><span>practice questions</span></div>
          <div class="stat"><b>${(window.CARDS || []).length}</b><span>flashcards</span></div>
          <div class="stat accent"><b>${today.answered}</b><span>answered today</span></div>
          <div class="stat"><b>${S.db.streak.count || 0}d</b><span>streak</span></div>
        </div>
      </section>
      <div class="section-head"><h2>Start now</h2><p>no Canvas required</p></div>
      <div class="subject-grid">${subjectCard("apush", S.overall("apush"))}${subjectCard("calc", S.overall("calc"))}</div>
      <div class="section-head"><h2>A workspace, not a quiz app</h2><p>what connects when you do</p></div>
      <div class="quick-grid">
        <div class="quick"><span class="q-icon">Plan</span><b>Deadlines that land</b><span>Canvas assignments and your own tasks in one week view.</span></div>
        <div class="quick"><span class="q-icon">Notes</span><b>Write like Notion</b><span>Freeform notes, plus study kits built from teacher pages and files.</span></div>
        <div class="quick"><span class="q-icon">Lectures</span><b>Record and distill</b><span>Live transcript in class, then notes and cards after.</span></div>
        <div class="quick"><span class="q-icon">Study</span><b>Practice what's weak</b><span>249 questions that resurface by accuracy and grades.</span></div>
      </div>`;
    }

    const courses = S.db.canvas.courses || [];

    return `<section class="hero" style="margin-bottom:34px">
      <div>
        <div class="eyebrow">${new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}${nextExam ? ` · ${Math.max(0, S.daysUntil(nextExam.due_at))} days to ${esc(nextExam.name)}` : ""}</div>
        <h1>${greet}${name ? `, <em>${esc(name)}</em>` : ""}.</h1>
        <p class="hero-sub">${up.length} things due in the next two weeks${tasks.length ? `, ${tasks.length} task${tasks.length === 1 ? "" : "s"} for today` : ""}. ${due} questions are queued for review.</p>
        <div class="hero-cta">
          <a class="btn primary lg" href="#/practice?subject=all&mode=smart">Start smart practice</a>
          <a class="btn lg" href="#/plan">Open the planner</a>
        </div>
      </div>
      <div class="hero-stats">
        <div class="stat"><b>${today.answered}</b><span>answered today</span></div>
        <div class="stat"><b>${pct(overallAcc())}</b><span>accuracy${overallAcc() == null ? " (no answers yet)" : ""}</span></div>
        <div class="stat accent"><b>${due}</b><span>questions due</span></div>
        <div class="stat"><b>${seenAll()}</b><span>question${seenAll() === 1 ? "" : "s"} seen</span></div>
      </div>
    </section>

    ${sug.length ? `<div class="section-head" style="margin-top:0"><h2>Focus</h2><p>based on grades and answers</p></div>
    <div class="focus-grid">
      ${sug.map((s) => `<div class="focus">
        <span class="tag">${s.kind}</span>
        <b>${esc(s.title)}</b>
        <p>${esc(s.body)}</p>
        <a class="btn sm" href="${s.action.hash}">${esc(s.action.label)}</a>
      </div>`).join("")}
    </div>` : ""}

    <div class="section-head"><h2>Heading toward you</h2><p>next two weeks</p></div>
    <div style="display:grid;grid-template-columns:1.5fr .8fr;gap:16px;align-items:start" class="today-split">
      <div class="panel timeline" style="padding:6px 20px">
        ${up.length ? up.slice(0, 6).map((a) => {
          const c = S.courseById(a.course_id);
          return `<div class="tl-row">
            <div class="tl-date"><b>${new Date(a.due_at).getDate()}</b><span>${new Date(a.due_at).toLocaleDateString(undefined, { month: "short" })}</span></div>
            <div class="tl-main">
              <div class="tl-title">${esc(a.name)}${S.isTest(a) ? ' <span class="tag unit">test</span>' : ""}</div>
              <div class="tl-meta">${esc(c ? c.name : "")} · ${fmtTime(a.due_at)} · ${daysLabel(a.due_at)}</div>
            </div>
            <div class="tl-pts">${a.points != null ? a.points + " pts" : ""}</div>
          </div>`;
        }).join("") : `<p class="muted" style="padding:20px 0">Nothing due in the next two weeks.</p>`}
        ${up.length > 6 ? `<a class="mini link" style="display:block;padding:10px 0 6px" href="#/plan">+ ${up.length - 6} more in the planner</a>` : ""}
      </div>
      <div class="panel">
        <div style="display:flex;justify-content:space-between;align-items:baseline"><h3>Today</h3><a class="mini link" href="#/plan">Plan</a></div>
        ${nextExam ? `<div class="mini dim" style="margin-top:12px;letter-spacing:.1em">NEXT TEST</div>
        <div class="soon-row" style="margin-top:2px"><div><div style="font-size:12.5px">${esc(nextExam.name)}</div><div class="mini dim">${esc((S.courseById(nextExam.course_id) || {}).name || "")}</div></div><span class="d">${daysLabel(nextExam.due_at)}</span></div>` : ""}
        <div class="mini dim" style="margin-top:12px;letter-spacing:.1em">YOUR TASKS</div>
        ${tasks.length ? tasks.slice(0, 4).map((t) => `<div class="task ${t.done ? "done" : ""}" data-task="${t.id}">
          <button class="check" data-toggle="${t.id}" aria-label="Toggle">✓</button>
          <div><div class="t-title">${esc(t.title)}</div><div class="t-meta">${t.courseId ? esc((S.courseById(t.courseId) || {}).name || "") : "Personal"}</div></div>
          <span></span>
        </div>`).join("") : `<p class="mini" style="margin:10px 0 12px">Nothing on today's list.</p>`}
        <button class="btn sm" style="margin-top:12px;width:100%" data-cmd="new">+ Add a task</button>
      </div>
    </div>

    <div class="section-head"><h2>Classes</h2><p>${S.db.canvas.demo ? "sample data · " : ""}synced ${timeAgo(S.db.canvas.syncedAt)}</p></div>
    <div class="course-grid">${courses.map(courseCard).join("")}</div>

    <div class="section-head"><h2>Keep momentum</h2><p>short sessions count</p></div>
    <div class="quick-grid">
      <a class="quick" href="#/notes"><span class="q-icon">Notes</span><b>Build a study kit</b><span>Summaries, terms, cards and questions from your materials.</span></a>
      <a class="quick" href="#/record"><span class="q-icon">Record</span><b>Capture a lecture</b><span>Live transcript, then notes and cards.</span></a>
      <a class="quick" href="#/cards?deck=calc"><span class="q-icon">Cards</span><b>Review formulas</b><span>${(window.CARDS || []).filter((c) => c.deck === "calc").length} Calc BC cards, spaced.</span></a>
      <a class="quick" href="#/stats"><span class="q-icon">Progress</span><b>See the gaps</b><span>Unit accuracy, streaks, and lowest scores.</span></a>
    </div>`;
  }

  function subjectCard(subject, stats) {
    const units = S.unitStats(subject).slice(0, 4);
    const due = S.dueCount(subject);
    return `<div class="subject ${subject === "calc" ? "calc" : ""}">
      <div class="subject-top">
        <div><h2>${subjectName(subject)}</h2><div class="meta">${stats.total} questions · ${stats.seen} seen · ${due} due</div></div>
        <div class="ring" style="--pct:${Math.round((stats.acc || 0) * 100)}"><b>${pct(stats.acc)}</b></div>
      </div>
      <div class="bars">
        ${units.map((u) => `<div class="bar-row"><span>${esc(u.name)}</span><div class="bar"><i style="width:${Math.round((u.acc || 0) * 100)}%"></i></div><b>${pct(u.acc)}</b></div>`).join("")}
      </div>
      <div class="subject-actions">
        <a class="btn primary sm" href="#/practice?subject=${subject}&mode=smart">Practice</a>
        <a class="btn sm" href="#/exam?subject=${subject}">Timed</a>
        <a class="btn ghost sm" href="#/cards?deck=${subject}">Cards</a>
      </div>
    </div>`;
  }

  function courseCard(c) {
    const subj = mapCourse(c);
    const tests = (S.db.canvas.assignments || []).filter((a) => a.course_id === c.id && S.isTest(a) && a.due_at && new Date(a.due_at) > Date.now()).sort((a, b) => new Date(a.due_at) - new Date(b.due_at));
    const next = tests[0];
    const g = S.gradeOf(c);
    return `<div class="course ${subj === "calc" ? "calc" : ""}">
      <div class="course-top">
        <div><div class="course-name">${esc(c.name)}</div><div class="course-meta">${esc(c.teacher || "")}${c.teacher && c.term ? " · " : ""}${esc(c.term || "")}</div></div>
        <div class="grade"><b>${g != null ? Math.round(g) : "—"}</b><span>${esc(gradeLetter(g, c.letter))}</span></div>
      </div>
      <div class="bar grade-bar" title="Current Canvas grade"><i style="width:${g != null ? Math.max(2, g) : 0}%;${g != null && g < 80 ? "background:var(--bad)" : ""}"></i></div>
      <div class="course-foot">
        <span>${next ? `${esc(next.name)} · ${daysLabel(next.due_at)}` : "No tests scheduled"}</span>
        ${subj ? `<a class="btn sm" href="#/practice?subject=${subj}&mode=smart">Study</a>` : `<a class="btn sm" href="#/notes?course=${c.id}">Notes</a>`}
      </div>
    </div>`;
  }

  /* ---------------- connect ---------------- */
  function connectView(p = {}) {
    const base = location.origin + location.pathname.replace(/index\.html$/, "");
    const bookmarklet = `javascript:(function(){var s=document.createElement('script');s.src='${base}js/canvas-sync.js?t='+Date.now();document.body.appendChild(s)})()`;
    const auth = Object.assign({ base: "", token: "", proxy: "" }, S.db.settings.canvasAuth || {});
    const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    const hosted = !local;
    const proxyDefault = auth.proxy || (local ? location.origin : "");
    const c = S.db.canvas;
    const tab = p.tab === "bookmark" ? "bookmark" : "token";

    const status = c.courses && c.courses.length
      ? `<div class="status-ok"><span class="dot-live ${c.demo ? "off" : ""}" style="${c.demo ? "background:var(--fog-32);box-shadow:none" : ""}"></span>${c.demo ? "Sample data — not your Canvas" : "Connected"}</div>
         <p class="muted" style="margin:10px 0 14px">${c.courses.length} classes · ${(c.assignments || []).length} assignments · ${(c.materials || []).length} materials${c.demo ? "" : " · " + timeAgo(c.syncedAt)}</p>
         <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn sm" href="#/">Open Today</a><button class="btn sm ghost" data-act="clear-canvas">${c.demo ? "Remove sample data" : "Disconnect"}</button></div>`
      : `<p class="muted">Nothing synced yet.</p><button class="btn primary sm" style="margin-top:12px" data-act="demo">Load sample data</button>`;

    return `<div class="eyebrow">Connect</div>
    <h1 style="margin:10px 0 10px">Bring Canvas <em>in.</em></h1>
    <p class="hero-sub" style="margin-bottom:26px">Paste a Canvas access token and Margin pulls your classes, grades, assignments and teacher materials. It stays on this device.</p>

    <div class="notes-tabs" style="max-width:420px">
      <button data-conn="token" aria-pressed="${tab === "token"}">Access token</button>
      <button data-conn="bookmark" aria-pressed="${tab === "bookmark"}">Sync from a tab</button>
    </div>

    ${tab === "token" ? `
    <div class="connect-grid">
      <div class="panel">
        <h3 style="margin-bottom:6px">Access token</h3>
        <p class="mini" style="margin-bottom:14px">Canvas → Account → Settings → <b>New Access Token</b>. Name it “Margin” and set an expiry for the end of finals week.</p>
        <label>Canvas URL</label>
        <input type="text" class="input" id="cvBase" placeholder="djusd.instructure.com" value="${esc(auth.base || "")}" spellcheck="false" />
        <label>Access token</label>
        <div style="display:flex;gap:6px">
          <input type="password" class="input" id="cvToken" placeholder="12345~abc…" value="${esc(auth.token || "")}" spellcheck="false" autocomplete="off" />
          <button class="btn" data-act="show-token" title="Show or hide">👁</button>
        </div>
        <details style="margin-top:14px">
          <summary class="mini" style="cursor:pointer;color:var(--fog-48)">Advanced · bridge URL</summary>
          <p class="mini" style="margin:8px 0 6px">Canvas blocks browser-to-API calls. On this Mac you can run the included bridge (it also serves the site), or point this at your own Cloudflare Worker.</p>
          <input type="text" class="input" id="cvProxy" placeholder="http://127.0.0.1:8788" value="${esc(proxyDefault || "")}" spellcheck="false" />
          <p class="mini dim" id="bridgeHint" style="margin-top:6px">Leave blank to talk to Canvas directly.</p>
        </details>
        <div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap">
          ${hosted && !proxyDefault
            ? `<button class="btn primary" data-act="open-local">Open local app</button><button class="btn" id="cvConnect">Connect via bridge</button>`
            : `<button class="btn primary" id="cvConnect">Connect Canvas</button>`}
          <button class="btn ghost" id="cvTest">Test token</button>
        </div>
        <div id="cvStatus" class="mini" style="margin-top:12px"></div>
        ${hosted ? `<div class="panel" style="margin-top:16px;padding:14px;border-color:var(--tan-line);background:var(--tan-soft)">
          <b style="font-size:12.5px">Canvas blocks direct API calls from hosted pages.</b>
          <p class="mini" style="margin:5px 0 10px">Run the bridge on this Mac and the token connects locally. Otherwise paste your own bridge URL under Advanced.</p>
          <button class="btn sm ghost" data-act="copy-cmd">Copy bridge command</button>
        </div>` : ""}
        <p class="mini" style="margin-top:14px">Stored in this browser's localStorage and sent only to Canvas (or your bridge). Revoke the token in Canvas any time.</p>
      </div>

      <div style="display:flex;flex-direction:column;gap:14px">
        <div class="panel">
          <h3 style="margin-bottom:12px">Status</h3>
          ${status}
        </div>
        <div class="panel">
          <h3 style="margin-bottom:10px">What it reads</h3>
          <ul class="plain"><li>Classes, teachers, current grades</li><li>Assignments, quizzes, scores, due dates</li><li>Pages, files, modules, syllabus, announcements</li></ul>
          <p class="mini" style="margin-top:10px">Read-only. It never posts, submits, or changes anything.</p>
        </div>
        ${local && !proxyDefault ? `<div class="panel"><h3 style="margin-bottom:8px">Bridge is ready</h3><p class="mini">You're on localhost, so the token connects directly through this server.</p></div>` : ""}
      </div>
    </div>` : `
    <div class="connect-grid">
      <div class="panel">
        <h3 style="margin-bottom:16px">Three steps</h3>
        <ol class="steps">
          <li><b>Drag this to your bookmarks bar.</b>
            <div style="margin:11px 0"><a class="bookmarklet" id="syncBookmarklet" href="${esc(bookmarklet)}" onclick="return false">Sync Canvas →</a></div>
            <span class="dim">No bar? ⌘⇧B in Chrome or Brave.</span></li>
          <li><b>Open Canvas, signed in.</b><span class="dim">Any course page works.</span></li>
          <li><b>Click the bookmark.</b><span class="dim">A small panel reads your courses, then this tab fills in.</span></li>
        </ol>
        <div style="display:flex;gap:8px;margin-top:20px;flex-wrap:wrap">
          <button class="btn" data-act="copy-bookmarklet">Copy link instead</button>
          <button class="btn ghost" data-act="paste-json">Paste export JSON</button>
        </div>
      </div>
      <div class="panel">
        <h3 style="margin-bottom:12px">Status</h3>
        ${status}
        <hr class="rule" />
        <p class="mini">The bookmark runs inside your Canvas tab, so no token or bridge is needed. It reads only what you can already see.</p>
      </div>
    </div>`}

    <div class="section-head"><h2>Works without Canvas</h2><p>built-in decks</p></div>
    <div class="subject-grid">${subjectCard("apush", S.overall("apush"))}${subjectCard("calc", S.overall("calc"))}</div>`;
  }

  function bindConnect(root, params = {}) {
    const setStatus = (msg, kind) => {
      const el = root.querySelector("#cvStatus");
      if (!el) return;
      el.textContent = msg;
      el.style.color = kind === "bad" ? "var(--bad)" : kind === "good" ? "var(--good)" : "var(--fog-48)";
    };
    const readAuth = () => {
      const baseEl = root.querySelector("#cvBase");
      const tokEl = root.querySelector("#cvToken");
      const proxEl = root.querySelector("#cvProxy");
      if (!baseEl) return null;
      let base = "";
      try { base = window.CanvasClient.normalizeBase(baseEl.value); }
      catch (e) { setStatus(e.message, "bad"); baseEl.focus(); return null; }
      baseEl.value = base;
      const auth = { base, token: tokEl.value.trim(), proxy: (proxEl ? proxEl.value.trim() : "").replace(/\/$/, "") };
      if (!auth.token) { setStatus("Paste an access token first.", "bad"); tokEl.focus(); return null; }
      S.db.settings.canvasAuth = auth; S.save();
      return auth;
    };

    const connect = async () => {
      const auth = readAuth();
      if (!auth) return;
      const btn = root.querySelector("#cvConnect");
      btn.disabled = true; btn.textContent = "Testing token…";
      try {
        const me = await window.CanvasClient.test(auth);
        btn.textContent = "Reading Canvas…";
        const payload = await window.CanvasClient.sync(auth, (msg) => { btn.textContent = msg; });
        if (me.name && !S.db.profile.name) S.db.profile.name = me.name;
        S.applyPayload(payload);
        toast(`Synced ${payload.courses.length} classes`);
        go("#/");
      } catch (err) {
        btn.disabled = false; btn.textContent = "Connect Canvas";
        if (err.code === "CORS" || err.message === "NETWORK") {
          setStatus("Canvas blocked the direct browser request (CORS). Open the local app from the panel above, add a bridge URL under Advanced, or use “Sync from a tab”.", "bad");
        } else {
          setStatus(err.message, "bad");
        }
      }
    };

    root.onclick = async (e) => {
      const conn = e.target.closest("[data-conn]")?.dataset.conn;
      if (conn) { go(`#/connect?tab=${conn}`); return; }
      const act = e.target.closest("[data-act]")?.dataset.act;
      if (act === "open-local") { window.location.href = "http://127.0.0.1:8788/#/connect"; return; }
      if (act === "copy-cmd") { navigator.clipboard?.writeText("cd " + "~/FinalsPrep && node bridge.mjs").then(() => toast("Command copied")); return; }
      if (act === "show-token") {
        const t = root.querySelector("#cvToken");
        if (t) t.type = t.type === "password" ? "text" : "password";
        return;
      }
      if (e.target.id === "cvConnect") return connect();
      if (e.target.id === "cvTest") {
        const auth = readAuth();
        if (!auth) return;
        setStatus("Testing…");
        try {
          const me = await window.CanvasClient.test(auth);
          setStatus(`Token works — ${me.name || "Canvas user"}`, "good");
        } catch (err) {
          setStatus(err.code === "CORS" ? "Canvas blocked the browser request (CORS). Use the bridge URL or tab sync." : err.message, "bad");
        }
        return;
      }
      if (act === "copy-bookmarklet") {
        const bm = root.querySelector("#syncBookmarklet");
        if (bm) navigator.clipboard?.writeText(bm.getAttribute("href")).then(() => toast("Link copied"));
      }
      if (act === "demo") { S.loadDemo(); toast("Sample data loaded"); go("#/"); }
      if (act === "clear-canvas") { S.clearCanvas(); refreshChrome(); render(); toast("Canvas data cleared"); }
      if (act === "paste-json") {
        modal(`<div data-title="Import Canvas export"></div><p class="mini" style="margin-bottom:10px">Paste the payload from your sync if the tab handoff failed.</p>
          <textarea id="jsonBox" rows="8" style="width:100%;background:var(--ink);border:1px solid var(--line-2);border-radius:9px;color:var(--fog);padding:12px;font-family:var(--mono);font-size:11px"></textarea>
          <div class="row"><button class="btn" data-close>Cancel</button><button class="btn primary" id="jsonGo">Import</button></div>`, (body) => {
          body.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeModal));
          $("#jsonGo", body).addEventListener("click", () => {
            try { const d = JSON.parse($("#jsonBox", body).value); S.applyPayload(d.payload || d); closeModal(); refreshChrome(); render(); toast("Imported"); }
            catch (err) { toast("Couldn't parse that JSON"); }
          });
        });
      }
    };

    const bm = root.querySelector("#syncBookmarklet");
    if (bm) bm.addEventListener("click", (e) => { e.preventDefault(); toast("Drag it to your bookmarks bar, then click it on Canvas"); });

    document.onkeydown = null;
  }

  /* ---------------- settings ---------------- */
  function openSettings() {
    const s = S.db.settings;
    const presets = (window.AI && AI.PRESETS) || {};
    modal(`<div data-title="Settings"></div>
      <label>Your name</label>
      <input type="text" id="setName" value="${esc(S.db.profile.name || "")}" placeholder="For the greeting" />
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <div><label>APUSH final</label><input type="date" id="setApush" value="${esc(s.examDates.apush || "")}" /></div>
        <div><label>Calc BC final</label><input type="date" id="setCalc" value="${esc(s.examDates.calc || "")}" /></div>
      </div>
      <label>Daily question goal</label><input type="text" id="setGoal" value="${esc(s.dailyGoal || 20)}" />

      <hr class="rule" />
      <h3 style="font-size:14px;margin-bottom:4px">GPA</h3>
      <p class="mini" style="margin-bottom:8px">Used on the Grades page. Targets per course type decide “on track”.</p>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px">
        <div><label>Scale max</label><input type="text" id="setScale" value="${esc(s.gpa.scale)}" /></div>
        <div><label>AP bonus</label><input type="text" id="setApBonus" value="${esc(s.gpa.apBonus)}" /></div>
        <div><label>Honors bonus</label><input type="text" id="setHonBonus" value="${esc(s.gpa.honorsBonus)}" /></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px">
        <div><label>GPA target</label><input type="text" id="setGpaTarget" value="${esc(s.gpa.target)}" /></div>
        <div><label>Regular %</label><input type="text" id="setTReg" value="${esc(s.gpa.targets.regular)}" /></div>
        <div><label>Honors %</label><input type="text" id="setTHon" value="${esc(s.gpa.targets.honors)}" /></div>
        <div><label>AP %</label><input type="text" id="setTAp" value="${esc(s.gpa.targets.ap)}" /></div>
      </div>

      <hr class="rule" />
      <h3 style="font-size:14px;margin-bottom:4px">AI model <span class="dim">(free local models work)</span></h3>
      <p class="mini" style="margin-bottom:8px">Any OpenAI-compatible endpoint. Local models run on this Mac and cost nothing; cloud keys are optional.</p>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">
        ${Object.entries(presets).map(([k, v]) => `<button class="choice" data-preset="${k}">${esc(v.label)}</button>`).join("")}
      </div>
      <label>Base URL</label><input type="text" id="setAiBase" value="${esc(s.ai.base || "")}" placeholder="http://127.0.0.1:8000/v1" />
      <div style="display:grid;grid-template-columns:1.4fr .6fr;gap:8px">
        <div><label>Model</label><input type="text" id="setAiModel" value="${esc(s.ai.model || "")}" placeholder="qwen3-8b" /></div>
        <div><label>&nbsp;</label><button class="btn" id="aiFind" style="width:100%">Find models</button></div>
      </div>
      <label>API key <span class="dim">(blank for local)</span></label><input type="text" id="setAiKey" value="${esc(s.ai.key || "")}" placeholder="sk-…" autocomplete="off" />
      <div class="mini" id="aiStatus" style="margin-top:8px;min-height:18px"></div>
      ${location.protocol === "https:" ? `<p class="mini dim" style="margin-top:6px">Local model URLs only work in the local app (http://127.0.0.1:8788) — hosted pages can't reach your machine.</p>` : ""}

      <hr class="rule" />
      <div class="row" style="justify-content:space-between"><button class="btn ghost" id="setReset">Reset progress</button>
        <div style="display:flex;gap:8px"><button class="btn" data-close>Cancel</button><button class="btn primary" id="setSave">Save</button></div></div>`, (body) => {
      body.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeModal));
      body.querySelectorAll("[data-preset]").forEach((b) => b.addEventListener("click", () => {
        const preset = AI.PRESETS[b.dataset.preset];
        if (!preset) return;
        body.querySelector("#setAiBase").value = preset.base;
        if (preset.model) body.querySelector("#setAiModel").value = preset.model;
        body.querySelector("#setAiKey").value = "";
        body.querySelectorAll("[data-preset]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      }));
      const find = body.querySelector("#aiFind");
      find.addEventListener("click", async () => {
        const st = body.querySelector("#aiStatus");
        st.textContent = "Asking the server…";
        try {
          const models = await AI.listModels({ base: body.querySelector("#setAiBase").value.trim(), key: body.querySelector("#setAiKey").value.trim() });
          if (!models.length) throw new Error("No models listed. Load one in oMLX/Ollama first.");
          st.innerHTML = `<div style="display:flex;gap:6px;flex-wrap:wrap">${models.slice(0, 12).map((m) => `<button class="choice" data-model="${esc(m)}">${esc(m)}</button>`).join("")}</div>`;
          st.querySelectorAll("[data-model]").forEach((b) => b.addEventListener("click", () => { body.querySelector("#setAiModel").value = b.dataset.model; st.textContent = "Selected " + b.dataset.model; }));
        } catch (e) {
          st.style.color = "var(--bad)";
          st.textContent = e.message;
        }
      });
      $("#setSave", body).addEventListener("click", () => {
        S.db.profile.name = $("#setName", body).value.trim();
        s.examDates.apush = $("#setApush", body).value;
        s.examDates.calc = $("#setCalc", body).value;
        s.dailyGoal = Math.max(5, parseInt($("#setGoal", body).value, 10) || 20);
        s.gpa.scale = Number($("#setScale", body).value) || 4;
        s.gpa.apBonus = Number($("#setApBonus", body).value) || 0;
        s.gpa.honorsBonus = Number($("#setHonBonus", body).value) || 0;
        s.gpa.target = Number($("#setGpaTarget", body).value) || 4;
        s.gpa.targets.regular = Number($("#setTReg", body).value) || 90;
        s.gpa.targets.honors = Number($("#setTHon", body).value) || 88;
        s.gpa.targets.ap = Number($("#setTAp", body).value) || 83;
        s.ai.base = $("#setAiBase", body).value.trim();
        s.ai.model = $("#setAiModel", body).value.trim();
        s.ai.key = $("#setAiKey", body).value.trim();
        S.save(); closeModal(); refreshChrome(); render(); toast("Saved");
      });
      $("#setReset", body).addEventListener("click", () => {
        if (confirm("Clear all practice history, cards, notes and lectures? Canvas stays connected.")) { S.resetProgress(); closeModal(); render(); toast("Progress reset"); }
      });
    });
  }

  /* ---------------- router ---------------- */
  function render() {
    const { path, params } = parseHash();
    const view = window.Views && window.Views[path];
    let html, init;
    if (view) ({ html, init } = view(params));
    else if (path === "connect") { html = connectView(params); init = (m) => bindConnect(m, params); }
    else if (path === "home") { html = homeView(); init = bindHome; }
    else html = `<div class="empty"><h3>Not found</h3><p>That page doesn't exist. <a class="link" href="#/">Go to Today</a>.</p></div>`;

    const main = $("#main");
    main.innerHTML = html;
    refreshChrome();
    if (init) init(main);
    window.scrollTo({ top: 0, behavior: "instant" });

    if (path === "connect" && params.sync === "1") {
      const ping = () => { try { window.opener && window.opener.postMessage({ type: "finals-ready" }, "*"); } catch (e) {} };
      ping();
      clearInterval(window.__pingTimer);
      window.__pingTimer = setInterval(ping, 600);
      setTimeout(() => clearInterval(window.__pingTimer), 30000);
    }
  }

  function bindHome(root) {
    root.onclick = (e) => {
      if (e.target.closest('[data-act="demo"]')) { S.loadDemo(); toast("Sample data loaded"); go("#/"); }
      const t = e.target.closest("[data-toggle]")?.dataset.toggle;
      if (t) { S.toggleTask(t); render(); }
      if (e.target.closest('[data-cmd="new"]')) newTaskModal();
    };
  }

  /* ---------------- boot ---------------- */
  function boot() {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    S.load();
    if (!S.hasCanvas()) S.loadDemo();
    $("#settingsBtn").addEventListener("click", openSettings);
    $("#modalClose").addEventListener("click", closeModal);
    $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });
    $("#menuBtn").addEventListener("click", openSide);
    $("#sideClose").addEventListener("click", closeSide);
    $("#scrim").addEventListener("click", () => { closeSide(); closePalette(); });

    document.addEventListener("click", (e) => {
      if (e.target.closest('[data-cmd="search"]') || e.target.closest('[data-cmd="new"]')) {
        if (e.target.closest('[data-cmd="search"]')) openPalette();
        else newTaskModal();
      }
    });

    $("#paletteInput").addEventListener("input", (e) => drawPalette(e.target.value));
    $("#palette").addEventListener("click", (e) => {
      if (e.target.id === "palette") return closePalette();
      const item = e.target.closest(".pal-item");
      if (item) runPalItem(palResults[parseInt(item.dataset.i, 10)]);
    });

    document.addEventListener("keydown", (e) => {
      const meta = e.metaKey || e.ctrlKey;
      if (meta && e.key.toLowerCase() === "k") { e.preventDefault(); $("#palette").hidden ? openPalette() : closePalette(); return; }
      if (meta && e.key === ",") { e.preventDefault(); openSettings(); return; }
      if (e.key === "Escape") { closePalette(); closeSide(); if (!$("#modal").hidden) closeModal(); }
      if ($("#palette").hidden) {
        if (!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) && !meta) {
          if (e.key.toLowerCase() === "n") { e.preventDefault(); newTaskModal(); }
        }
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        palIdx = Math.max(0, Math.min(palResults.length - 1, palIdx + (e.key === "ArrowDown" ? 1 : -1)));
        $$("#paletteList .pal-item").forEach((el, i) => el.classList.toggle("sel", i === palIdx));
        $$("#paletteList .pal-item")[palIdx]?.scrollIntoView({ block: "nearest" });
      }
      if (e.key === "Enter") { e.preventDefault(); runPalItem(palResults[palIdx]); }
    });

    window.addEventListener("hashchange", render);

    window.addEventListener("message", (ev) => {
      if (!ev.data || ev.data.type !== "finals-sync") return;
      try { S.applyPayload(ev.data.payload); clearInterval(window.__pingTimer); toast("Canvas synced"); go("#/"); }
      catch (err) { console.error(err); toast(err.message || "Sync failed"); }
    });

    render();
  }

  window.App = { esc, fmtDay, fmtTime, daysLabel, gradeLetter, mapCourse, subjectName, toast, modal, closeModal, go, render, refreshChrome, pct, timeAgo, overallAcc, openSettings, parseHash, newTaskModal, newNoteModal, openPalette, openSide, closeSide, seenAll };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
