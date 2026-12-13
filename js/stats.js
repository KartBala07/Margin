/* Progress */
(function () {
  "use strict";
  const S = window.Store;
  const { esc, pct } = window.App;

  function heat() {
    const cells = [];
    for (let i = 27; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const k = S.todayKey(d);
      const h = S.db.history[k];
      const n = h ? h.answered : 0;
      const lvl = n === 0 ? 0 : n < 5 ? 1 : n < 15 ? 2 : n < 30 ? 3 : 4;
      cells.push(`<i data-l="${lvl}" title="${k}: ${n} answered"></i>`);
    }
    return cells.join("");
  }

  function unitTable(subject) {
    const units = S.unitStats(subject).filter((u) => u.seen > 0 || true);
    return `<table class="unit-table">
      <thead><tr><th>Unit</th><th>Seen</th><th style="width:38%">Accuracy</th><th style="text-align:right">%</th></tr></thead>
      <tbody>${units.map((u) => `<tr data-unit="${subject}:${u.key}">
        <td>${esc(u.name)}<div class="mini dim">${esc(u.era)}</div></td>
        <td class="num">${u.seen}/${u.total}</td>
        <td><div class="mini-bar"><i style="width:${Math.round((u.acc || 0) * 100)}%"></i></div></td>
        <td class="acc">${pct(u.acc)}</td>
      </tr>`).join("")}</tbody></table>`;
  }

  function render() {
    const ap = S.overall("apush");
    const bc = S.overall("calc");
    const answered = (S.db.history ? Object.values(S.db.history).reduce((n, h) => n + h.answered, 0) : 0);
    const correct = (S.db.history ? Object.values(S.db.history).reduce((n, h) => n + h.correct, 0) : 0);
    const exams = (S.db.exams || []).slice(-6).reverse();
    const weak = S.topicPerformance().slice(0, 6);
    const misses = Object.entries(S.db.attempts).filter(([, s]) => s.streak === 0 && s.n > 0).length;
    const flagged = Object.keys(S.db.flagged || {}).length;
    const notes = (S.db.notes || []).length;

    return { html: `<div class="eyebrow">Progress</div>
      <h1 style="margin:10px 0 8px">What's actually sticking.</h1>
      <p class="hero-sub">Every answer updates this page. Units below 80% are where the next points are.</p>

      <div class="stat-grid" style="margin-top:30px">
        <div class="big-stat"><b>${answered}</b><span>questions answered</span></div>
        <div class="big-stat"><b>${answered ? Math.round((correct / answered) * 100) : 0}%</b><span>lifetime accuracy</span></div>
        <div class="big-stat"><b>${S.db.streak.count || 0}d</b><span>current streak</span></div>
        <div class="big-stat"><b>${S.dueCount("all")}</b><span>cards due now</span></div>
      </div>

      <div class="panel" style="margin-bottom:22px">
        <div style="display:flex;justify-content:space-between;align-items:baseline"><h3>Last 28 days</h3><span class="mini dim">${answered} answers</span></div>
        <div class="heat" style="margin-top:14px">${heat()}</div>
      </div>

      <div class="breakdown" style="margin-bottom:22px">
        <div class="panel"><h3 style="margin-bottom:6px">AP U.S. History</h3><p class="mini" style="margin-bottom:14px">${ap.seen} of ${ap.total} seen · ${pct(ap.acc)} accuracy</p>${unitTable("apush")}</div>
        <div class="panel"><h3 style="margin-bottom:6px">Calculus BC</h3><p class="mini" style="margin-bottom:14px">${bc.seen} of ${bc.total} seen · ${pct(bc.acc)} accuracy</p>${unitTable("calc")}</div>
      </div>

      <div class="breakdown">
        <div class="panel">
          <h3 style="margin-bottom:12px">Lowest Canvas scores</h3>
          ${weak.length ? weak.map((a) => `<div class="bar-row" style="grid-template-columns:1fr 46px;margin-bottom:10px">
            <div><div style="font-size:13px">${esc(a.name)}</div><div class="mini dim">${esc((S.courseById(a.course_id) || {}).name || "")}</div></div>
            <b style="color:${a.pct < 0.7 ? "var(--bad)" : "var(--fog-70)"}">${Math.round(a.pct * 100)}%</b></div>`).join("") : `<p class="muted">No graded work synced yet.</p>`}
        </div>
        <div class="panel">
          <h3 style="margin-bottom:12px">Queues & history</h3>
          <div class="bar-row" style="grid-template-columns:1fr 52px"><span>Missed questions</span><b><a class="link" href="#/practice?subject=all&mode=missed">${misses}</a></b></div>
          <div class="bar-row" style="grid-template-columns:1fr 52px"><span>Flagged</span><b><a class="link" href="#/practice?subject=all&mode=flagged">${flagged}</a></b></div>
          <div class="bar-row" style="grid-template-columns:1fr 52px"><span>Study kits</span><b>${notes}</b></div>
          <hr class="rule" />
          ${exams.length ? exams.map((e) => `<div class="bar-row" style="grid-template-columns:1fr 52px"><span>${window.App.subjectName(e.subject)} · ${e.n}q</span><b>${e.score}%</b></div>`).join("") : `<p class="muted">No timed sets yet. <a class="link" href="#/exam">Run one</a>.</p>`}
        </div>
      </div>`, init: bind };
  }

  function bind(root) {
    root.onclick = (e) => {
      const row = e.target.closest("[data-unit]");
      if (!row) return;
      const [subject, unit] = row.dataset.unit.split(":");
      window.App.go(`#/practice?subject=${subject}&units=${unit}&mode=smart`);
    };
  }

  window.Views = window.Views || {};
  window.Views.stats = render;
})();
