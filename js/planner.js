/* Planner — week view, tasks, Canvas deadlines */
(function () {
  "use strict";
  const S = window.Store;
  const { esc, daysLabel, fmtTime, pct } = window.App;

  const key = (d) => S.todayKey(d);
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const startOfWeek = (d) => addDays(d, -d.getDay());

  function dueOn(dateKey) {
    return (S.db.canvas.assignments || []).filter((a) => a.due_at && key(new Date(a.due_at)) === dateKey);
  }

  function render(p) {
    const today = new Date();
    const selected = p.date ? new Date(p.date + "T12:00:00") : today;
    const selKey = key(selected);
    const weekStart = startOfWeek(selected);
    const week = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

    const tasks = (S.db.tasks || []).filter((t) => t.date === selKey);
    const canvasDue = dueOn(selKey).sort((a, b) => new Date(a.due_at) - new Date(b.due_at));
    const overdue = (S.db.canvas.assignments || []).filter((a) => a.due_at && new Date(a.due_at) < today && a.submitted === false).length;
    const weekAssignments = (S.db.canvas.assignments || []).filter((a) => a.due_at && new Date(a.due_at) >= weekStart && new Date(a.due_at) < addDays(weekStart, 7));
    const tests = S.exams(60);

    return { html: `<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap">
      <div><div class="eyebrow">Planner</div><h1 style="margin:10px 0 6px">The week, <em>in view.</em></h1>
      <p class="hero-sub" style="margin-top:0">Canvas deadlines and your own tasks, side by side. Click a day to focus it.</p></div>
      <div style="display:flex;gap:8px">
        <button class="btn sm" data-nav-week="-7">← Previous</button>
        <button class="btn sm" data-nav-week="0">This week</button>
        <button class="btn sm" data-nav-week="7">Next →</button>
      </div>
    </div>

    <div class="week" style="margin-top:26px">
      ${week.map((d) => {
        const k = key(d);
        const n = dueOn(k).length + (S.db.tasks || []).filter((t) => t.date === k && !t.done).length;
        return `<button class="day ${k === key(today) ? "today" : ""}" data-date="${k}" aria-pressed="${k === selKey}">
          <span>${d.toLocaleDateString(undefined, { weekday: "short" })}</span><b>${d.getDate()}</b><i style="${n ? "" : "opacity:0"}"></i>
        </button>`;
      }).join("")}
    </div>

    <div class="plan-wrap">
      <div class="panel">
        <div style="display:flex;justify-content:space-between;align-items:baseline">
          <h3>${selected.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</h3>
          <span class="mini">${tasks.filter((t) => !t.done).length + canvasDue.length} open</span>
        </div>
        <div class="quick-add">
          <input id="taskInput" placeholder="Add a task for this day…" autocomplete="off" />
          <button class="btn primary sm" id="taskAdd">Add</button>
        </div>

        ${canvasDue.length ? `<div style="margin-top:14px"><div class="mini dim" style="margin-bottom:4px">FROM CANVAS</div>
          ${canvasDue.map((a) => `<div class="task">
            <span style="width:17px;height:17px;border-radius:5px;border:1px dashed var(--line-2)"></span>
            <div><div class="t-title">${esc(a.name)}</div><div class="t-meta"><span>${esc((S.courseById(a.course_id) || {}).name || "")}</span><span>${fmtTime(a.due_at)}</span>${S.isTest(a) ? '<span class="tag unit">test</span>' : ""}${a.points != null ? `<span>${a.points} pts</span>` : ""}</div></div>
            <span class="mini">${a.submitted ? "done" : ""}</span>
          </div>`).join("")}</div>` : ""}

        <div style="margin-top:18px">
          <div class="mini dim" style="margin-bottom:4px">MY TASKS</div>
          ${tasks.length ? tasks.sort((a, b) => a.done - b.done).map((t) => `<div class="task ${t.done ? "done" : ""}">
            <button class="check" data-toggle="${t.id}" aria-label="Toggle task">✓</button>
            <div><div class="t-title">${esc(t.title)}</div><div class="t-meta">${t.courseId ? esc((S.courseById(t.courseId) || {}).name || "") : "Personal"}</div></div>
            <button class="t-del" data-del="${t.id}" aria-label="Delete">✕</button>
          </div>`).join("") : `<p class="mini" style="padding:12px 0">No tasks yet for this day.</p>`}
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:14px">
        <div class="panel">
          <h3 style="margin-bottom:10px">This week</h3>
          <div class="bar-row" style="grid-template-columns:1fr 32px"><span>Canvas assignments</span><b>${weekAssignments.length}</b></div>
          <div class="bar-row" style="grid-template-columns:1fr 32px"><span>Tests & quizzes</span><b>${weekAssignments.filter(S.isTest).length}</b></div>
          <div class="bar-row" style="grid-template-columns:1fr 32px"><span>Overdue</span><b style="color:${overdue ? "var(--bad)" : "inherit"}">${overdue}</b></div>
          <div class="bar-row" style="grid-template-columns:1fr 32px"><span>My open tasks</span><b>${(S.db.tasks || []).filter((t) => !t.done).length}</b></div>
        </div>
        <div class="panel">
          <h3 style="margin-bottom:10px">Tests ahead</h3>
          ${tests.length ? tests.slice(0, 5).map((t) => `<div class="soon-row"><div><div style="font-size:12px">${esc(t.name)}</div><div class="mini dim">${esc((S.courseById(t.course_id) || {}).name || "")}</div></div><span class="d">${daysLabel(t.due_at)}</span></div>`).join("") : `<p class="mini">No tests on the calendar.</p>`}
        </div>
        <div class="panel">
          <h3 style="margin-bottom:8px">Study balance</h3>
          ${["apush", "calc"].map((sub) => {
            const st = S.overall(sub);
            return `<div class="bar-row" style="grid-template-columns:1fr 40px"><span>${window.App.subjectName(sub)}</span><b>${pct(st.acc)}</b></div>`;
          }).join("")}
          <a class="btn sm" style="margin-top:12px;width:100%" href="#/practice?subject=all&mode=smart">Open practice</a>
        </div>
      </div>
    </div>`, init: (root) => bind(root, selected, selKey) };
  }

  function bind(root, selected, selKey) {
    const add = () => {
      const input = root.querySelector("#taskInput");
      const title = input.value.trim();
      if (!title) return;
      S.addTask({ title, date: selKey });
      input.value = "";
      window.App.refreshChrome();
      window.App.render();
    };
    root.onclick = (e) => {
      const nav = e.target.closest("[data-nav-week]")?.dataset.navWeek;
      if (nav !== undefined && nav !== null && nav !== "") {
        const d = nav === "0" ? new Date() : new Date(selected.getTime() + parseInt(nav, 10) * 86400000);
        window.App.go(`#/plan?date=${key(d)}`);
        return;
      }
      const day = e.target.closest("[data-date]")?.dataset.date;
      if (day) return window.App.go(`#/plan?date=${day}`);
      if (e.target.closest("#taskAdd")) return add();
      const tgl = e.target.closest("[data-toggle]")?.dataset.toggle;
      if (tgl) { S.toggleTask(tgl); window.App.refreshChrome(); window.App.render(); return; }
      const del = e.target.closest("[data-del]")?.dataset.del;
      if (del) { S.deleteTask(del); window.App.render(); }
    };
    const input = root.querySelector("#taskInput");
    if (input) input.addEventListener("keydown", (e) => { if (e.key === "Enter") add(); });
    document.onkeydown = null;
  }

  window.Views = window.Views || {};
  window.Views.plan = render;
})();
