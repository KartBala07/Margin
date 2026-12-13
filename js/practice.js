/* Practice view */
(function () {
  "use strict";
  const S = window.Store;
  const { esc, pct } = window.App;

  let session = null;

  function buildKey(p) {
    return [p.subject || "all", p.units || "", p.mode || "smart", p.course || "", p.count || "20"].join("|");
  }

  function build(p) {
    const subject = p.subject || "all";
    const units = p.units ? p.units.split(",").filter(Boolean) : [];
    const mode = p.mode || "smart";
    const limit = Math.min(60, Math.max(5, parseInt(p.count, 10) || 20));
    const qs = S.select({ subject, units, mode, limit, courseId: p.course || "" });
    return {
      key: buildKey(p), subject, units, mode,
      course: p.course || "",
      qs, i: 0, picked: null, answered: false,
      correct: 0, answeredCount: 0, start: Date.now(), flagged: new Set(),
      finished: false,
    };
  }

  function rail(p, s) {
    const subject = s.subject;
    const isCourse = subject === "course";
    const units = isCourse ? [] : S.unitStats(subject);
    const course = isCourse ? S.courseById(s.course) : null;
    const acc = S.overall(subject === "course" ? "all" : subject);
    const base = (u, mode) => `#/practice?subject=${subject}${isCourse ? "&course=" + s.course : ""}${u ? "&units=" + u : ""}&mode=${mode}`;

    const modes = [
      ["smart", "Smart review", "due first, weak topics sooner"],
      ["mixed", "Mixed", "random from the pool"],
      ["missed", "Missed", "questions you got wrong last"],
      ["flagged", "Flagged", "marked with F"],
    ];
    if (!isCourse) modes.splice(2, 0, ["weak", "Weak spots", "below 75% accuracy"]);

    return `<aside class="rail">
      <div>
        <h3>Subject</h3>
        <div class="seg">
          <button data-nav-subject="all" aria-pressed="${subject === "all"}">Both</button>
          <button data-nav-subject="apush" aria-pressed="${subject === "apush"}">APUSH</button>
          <button data-nav-subject="calc" aria-pressed="${subject === "calc"}">Calc BC</button>
        </div>
      </div>
      ${isCourse ? `<div><h3>Course</h3><div class="mini"><b>${esc(course ? course.name : "Course")}</b><br>Questions generated from this course's materials.</div></div>` : `
      <div>
        <h3>Units</h3>
        <div class="rank">
          ${units.map((u) => {
            const on = s.units.includes(u.key);
            const next = on ? s.units.filter((k) => k !== u.key) : [...s.units, u.key];
            return `<a href="#/practice?subject=${subject}${next.length ? "&units=" + next.join(",") : ""}&mode=${s.mode}"
              aria-pressed="${on}" style="text-decoration:none">
              <span>${esc(u.name)}</span><em>${pct(u.acc)}</em></a>`;
          }).join("")}
        </div>
      </div>`}
      <div>
        <h3>Mode</h3>
        <div class="rank">
          ${modes.map(([k, label, hint]) => `<a href="${base(s.units.join(","), k)}" aria-pressed="${s.mode === k}" title="${hint}" style="text-decoration:none"><span>${label}</span><em>${k === "smart" ? S.dueCount(subject === "course" ? "all" : subject) : ""}</em></a>`).join("")}
        </div>
      </div>
      <div class="mini">
        <b>${acc.total}</b> questions in this pool<br>
        <b>${acc.seen}</b> seen · <b>${pct(acc.acc)}</b> accuracy
        <div style="margin-top:10px">Keyboard: <kbd>1</kbd>–<kbd>4</kbd> answer, <kbd>↵</kbd> next, <kbd>F</kbd> flag.</div>
      </div>
    </aside>`;
  }

  function questionCard(s) {
    const q = s.qs[s.i];
    if (!q) return "";
    const subject = q.subject || s.subject;
    const unit = S.unitsFor(subject).find((u) => u.key === q.u);
    const sstate = S.stateOf(q.id);
    const flagged = S.db.flagged[q.id];
    const letters = ["A", "B", "C", "D"];

    if (q.kind === "free") {
      return `<div class="card-q"><p class="muted">Free response</p></div>`;
    }

    return `<div class="q-head">
      <div class="q-tags">
        <span class="tag unit">${esc(unit ? unit.name : subject.toUpperCase())}</span>
        ${(q.tags || []).slice(0, 2).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}
      </div>
      <div class="q-tags">
        <span>${s.i + 1} / ${s.qs.length}</span>
        <button class="icon-btn" data-act="flag" title="Flag question (F)" aria-pressed="${!!flagged}" style="${flagged ? "color:var(--tan)" : ""}">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="${flagged ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.7"><path d="M5 3v18M5 4h11l-1.5 4L16 12H5"/></svg>
        </button>
      </div>
    </div>
    <div class="progress"><i style="width:${((s.i) / s.qs.length) * 100}%"></i></div>
    <div class="card-q">
      <div class="stem">${q.s}</div>
      <div class="options">
        ${q.o.map((opt, idx) => {
          let cls = "opt";
          if (s.answered) {
            if (idx === q.a) cls += " correct";
            else if (idx === s.picked) cls += " wrong";
          }
          const mark = s.answered && idx === q.a ? "✓" : s.answered && idx === s.picked ? "✗" : letters[idx];
          const note = s.answered && idx === q.a ? ' <span class="mini" style="color:var(--good)">correct</span>' : s.answered && idx === s.picked ? ' <span class="mini" style="color:var(--bad)">your answer</span>' : "";
          return `<button class="${cls}" data-opt="${idx}" ${s.answered ? "disabled" : ""}>
            <span class="key">${mark}</span><span>${opt}${note}</span></button>`;
        }).join("")}
      </div>
      ${s.answered ? `<div class="explain">
        <div class="explain-head ${s.picked === q.a ? "" : "bad"}"><span class="dot"></span>${s.picked === q.a ? "Correct" : "Not quite — answer is " + letters[q.a]}</div>
        <p>${q.why || ""}</p>
        <div class="q-actions">
          <div class="left">${sstate.n ? `<span class="mini dim">Seen ${sstate.n}× · ${pct(sstate.ok / sstate.n)} accuracy</span>` : ""}</div>
          <button class="btn primary" data-act="next">${s.i + 1 === s.qs.length ? "Finish" : "Next question"} <kbd style="background:rgba(0,0,0,.15);border-color:rgba(0,0,0,.2);color:#181007">↵</kbd></button>
        </div>
      </div>` : `<div class="q-actions">
        <div class="left"><button class="btn ghost sm" data-act="end">End session</button></div>
        <span class="mini dim">${q.generated ? "generated from your Canvas materials" : "built-in deck"}</span>
      </div>`}
    </div>`;
  }

  function summary(s) {
    const acc = s.answeredCount ? s.correct / s.answeredCount : 0;
    const mins = Math.max(1, Math.round((Date.now() - s.start) / 60000));
    return `<div class="panel" style="max-width:640px;margin:0 auto">
      <div class="eyebrow">Session complete</div>
      <div class="score-hero" style="margin:14px 0 20px">
        <div class="score-big">${Math.round(acc * 100)}<small>%</small></div>
        <div class="muted">${s.correct} of ${s.answeredCount} correct · ${mins} min</div>
      </div>
      <div class="bar" style="height:6px;margin-bottom:22px"><i style="width:${acc * 100}%"></i></div>
      <p class="muted" style="margin-bottom:20px">${acc >= 0.85 ? "That's exam-ready for this set. Push into a timed run." : acc >= 0.65 ? "Solid base. The missed ones below are the fastest points available." : "These topics are still shaky — run this set again tomorrow, then a mixed one."}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn primary" data-act="again">Practice again</button>
        <button class="btn" data-act="missed">Missed only</button>
        <a class="btn ghost" href="#/">Home</a>
      </div>
    </div>`;
  }

  function render(p) {
    const key = buildKey(p);
    if (!session || session.key !== key) session = build(p);
    const s = session;
    const q = s.qs[s.i];
    const body = s.finished ? summary(s) : (q ? questionCard(s) : `<div class="empty"><h3>No questions here yet</h3><p>Try another unit or subject.</p><a class="btn" href="#/practice?subject=all&mode=smart">Reset filters</a></div>`);
    return { html: `<div class="practice">${rail(p, s)}<div class="work">${body}</div></div>`, init: (root) => bind(root, p) };
  }

  function bind(root, p) {
    const s = session;

    root.querySelectorAll("[data-nav-subject]").forEach((b) => {
      b.addEventListener("click", () => {
        const sub = b.dataset.navSubject;
        window.App.go(`#/practice?subject=${sub}&mode=smart`);
      });
    });

    root.onclick = (e) => {
      const opt = e.target.closest("[data-opt]");
      const act = e.target.closest("[data-act]")?.dataset.act;

      if (opt && !s.answered && !s.finished) {
        const idx = parseInt(opt.dataset.opt, 10);
        const q = s.qs[s.i];
        s.picked = idx;
        s.answered = true;
        s.answeredCount++;
        const ok = idx === q.a;
        if (ok) s.correct++;
        S.rate(q.id, ok, q.subject || s.subject);
        window.App.refreshChrome();
        window.App.render();
        return;
      }

      if (act === "next") { next(); }
      if (act === "flag") {
        const q = s.qs[s.i];
        if (S.db.flagged[q.id]) delete S.db.flagged[q.id]; else S.db.flagged[q.id] = true;
        S.save(); window.App.render();
      }
      if (act === "end") { s.finished = true; window.App.render(); }
      if (act === "again") { session = build(p); window.App.render(); }
      if (act === "missed") {
        window.App.go(`#/practice?subject=${p.subject || "all"}&mode=missed`);
      }
    };

    document.onkeydown = (e) => {
      if (s.finished) return;
      if (/^[1-4]$/.test(e.key) && !s.answered) {
        const q = s.qs[s.i];
        if (q && q.o && parseInt(e.key, 10) <= q.o.length) {
          const btn = root.querySelector(`[data-opt="${parseInt(e.key, 10) - 1}"]`);
          if (btn) btn.click();
        }
      } else if (e.key === "Enter" && s.answered) {
        e.preventDefault(); next();
      } else if (e.key.toLowerCase() === "f") {
        const q = s.qs[s.i];
        if (!q) return;
        if (S.db.flagged[q.id]) delete S.db.flagged[q.id]; else S.db.flagged[q.id] = true;
        S.save(); window.App.render();
      }
    };
  }

  function next() {
    const s = session;
    if (!s) return;
    if (s.i + 1 >= s.qs.length) { s.finished = true; }
    else { s.i++; s.picked = null; s.answered = false; }
    window.App.render();
  }

  window.Views = window.Views || {};
  window.Views.practice = render;
})();
