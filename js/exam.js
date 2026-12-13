/* Timed exam mode */
(function () {
  "use strict";
  const S = window.Store;
  const { esc, pct, daysLabel } = window.App;

  let ex = null;
  let tick = null;

  const LENGTHS = [10, 20, 30, 40];

  function setup(p) {
    const subject = p.subject || "all";
    const ap = S.overall("apush");
    const bc = S.overall("calc");
    const suggest = S.exams(60)[0];
    return `<div class="eyebrow">Exam mode</div>
      <h1 style="margin:10px 0 12px">Practice under pressure.</h1>
      <p class="hero-sub">No feedback until you submit. Timer, flags, and a breakdown by unit at the end — the same rhythm as the real thing.</p>
      ${suggest ? `<div class="panel" style="margin:26px 0;display:flex;justify-content:space-between;gap:16px;align-items:center;flex-wrap:wrap">
        <div><div class="eyebrow" style="color:var(--fog-55)">Next real test</div>
        <h3 style="margin-top:6px">${esc(suggest.name)} · ${daysLabel(suggest.due_at)}</h3></div>
        <div class="num" style="font-size:26px">${Math.max(0, S.daysUntil(suggest.due_at))}<span style="font-size:13px;color:var(--fog-38)"> days</span></div>
      </div>` : ""}
      <div class="exam-setup">
        <div class="field">
          <label>Subject</label>
          <div class="choices" id="exSubject">
            ${[["all", "Both"], ["apush", "AP U.S. History"], ["calc", "Calculus BC"]].map(([k, l]) => `<button class="choice" data-sub="${k}" aria-pressed="${k === subject}">${l}</button>`).join("")}
          </div>
        </div>
        <div class="field">
          <label>Length</label>
          <div class="choices" id="exLen">
            ${LENGTHS.map((n) => `<button class="choice" data-len="${n}" aria-pressed="${n === 20}">${n} questions</button>`).join("")}
          </div>
        </div>
        <div class="field">
          <label>Timing</label>
          <div class="choices" id="exTimed">
            <button class="choice" data-timed="1" aria-pressed="true">Timed</button>
            <button class="choice" data-timed="0" aria-pressed="false">Untimed</button>
          </div>
        </div>
        <div class="panel" style="margin:26px 0">
          <div class="bar-row" style="grid-template-columns:1fr 52px"><span>APUSH pool</span><b>${ap.total} q</b></div>
          <div class="bar-row" style="grid-template-columns:1fr 52px"><span>Calc BC pool</span><b>${bc.total} q</b></div>
          <div class="bar-row" style="grid-template-columns:1fr 52px"><span>Your accuracy</span><b>${pct(window.App.overallAcc())}</b></div>
        </div>
        <button class="btn primary lg" id="exStart">Start exam</button>
      </div>`;
  }

  function start(subject, n, timed) {
    const qs = S.select({ subject, mode: "mixed", limit: n });
    ex = {
      subject, qs, i: 0, answers: qs.map(() => null), flags: new Set(),
      start: Date.now(), duration: timed ? Math.round(n * 75) : 0,
      submitted: false, timed,
    };
    window.App.render();
  }

  function head() {
    const left = ex.duration ? Math.max(0, ex.duration - Math.floor((Date.now() - ex.start) / 1000)) : 0;
    return `<div class="exam-head">
      <div style="display:flex;align-items:center;gap:14px">
        <span class="tag unit">${window.App.subjectName(ex.subject)}</span>
        ${ex.timed ? `<span class="clock" id="clock">${fmtClock(left)}</span>` : `<span class="mini dim">untimed</span>`}
      </div>
      <div class="dots">${ex.qs.map((_, i) => `<span class="dot-n ${i === ex.i ? "now" : ""} ${ex.answers[i] != null ? "done" : ""} ${ex.flags.has(i) ? "flag" : ""}">${i + 1}</span>`).join("")}</div>
      <button class="btn primary sm" id="exSubmit">Submit</button>
    </div>`;
  }

  const fmtClock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  function runner() {
    const q = ex.qs[ex.i];
    const letters = ["A", "B", "C", "D"];
    const unit = S.unitsFor(q.subject).find((u) => u.key === q.u);
    return `${head()}
      <div class="card-q">
        <div class="q-head" style="margin-bottom:14px">
          <div class="q-tags"><span class="tag unit">${esc(unit ? unit.name : "")}</span></div>
          <span class="mini">Question ${ex.i + 1} of ${ex.qs.length}</span>
        </div>
        <div class="stem">${q.s}</div>
        <div class="options">
          ${q.o.map((opt, idx) => `<button class="opt ${ex.answers[ex.i] === idx ? "selected" : ""}" data-opt="${idx}">
            <span class="key">${letters[idx]}</span><span>${opt}</span></button>`).join("")}
        </div>
        <div class="q-actions">
          <div class="left">
            <button class="btn sm" data-act="prev" ${ex.i === 0 ? "disabled" : ""}>← Back</button>
            <button class="btn sm ghost" data-act="flag">${ex.flags.has(ex.i) ? "Unflag" : "Flag"}</button>
          </div>
          <button class="btn primary" data-act="next">${ex.i + 1 === ex.qs.length ? "Review" : "Next →"}</button>
        </div>
      </div>`;
  }

  function results() {
    let ok = 0;
    const byUnit = {};
    ex.qs.forEach((q, i) => {
      const correct = ex.answers[i] === q.a;
      if (correct) ok++;
      const k = q.u;
      byUnit[k] = byUnit[k] || { n: 0, ok: 0 };
      byUnit[k].n++;
      if (correct) byUnit[k].ok++;
    });
    const score = Math.round((ok / ex.qs.length) * 100);
    const saved = { id: Date.now(), ts: Date.now(), subject: ex.subject, n: ex.qs.length, score, secs: Math.round((Date.now() - ex.start) / 1000) };
    if (!S.db.exams.some((e) => e.id === saved.id)) {
      S.db.exams.push(saved);
      S.save();
    }
    const units = S.unitsFor(ex.subject);
    return `<div class="eyebrow">Results</div>
      <div class="score-hero">
        <div class="score-big">${score}<small>%</small></div>
        <div>
          <div class="muted">${ok} of ${ex.qs.length} correct · ${fmtClock(Math.round((Date.now() - ex.start) / 1000))}</div>
          <div class="muted" style="margin-top:4px">${score >= 85 ? "Strong. Do one more set on your weakest unit." : score >= 70 ? "Passing range — the unit breakdown below is your plan." : "Below where you want to be. Drill the two weakest units, then retake."}</div>
        </div>
      </div>
      <div class="breakdown">
        <div class="panel">
          <h3>By unit</h3>
          ${units.map((u) => {
            const s = byUnit[u.key];
            if (!s) return "";
            const a = Math.round((s.ok / s.n) * 100);
            return `<div class="bar-row" style="grid-template-columns:1fr 86px;margin-bottom:10px">
              <div><div style="font-size:12.5px;margin-bottom:5px">${esc(u.name)}</div><div class="bar"><i style="width:${a}%"></i></div></div>
              <b style="text-align:right">${s.ok}/${s.n}</b></div>`;
          }).join("")}
        </div>
        <div class="panel">
          <h3>What to do next</h3>
          <p class="muted" style="margin-bottom:14px">Every miss is already flagged in your review queue.</p>
          <div style="display:flex;flex-direction:column;gap:8px">
            <button class="btn primary" data-act="review">Review all questions</button>
            <button class="btn" data-act="retake">Retake a fresh set</button>
            <a class="btn ghost" href="#/">Back home</a>
          </div>
        </div>
      </div>
      <div id="reviewList" hidden style="margin-top:22px">
        ${ex.qs.map((q, i) => {
          const correct = ex.answers[i] === q.a;
          return `<div class="panel" style="margin-bottom:10px;${correct ? "" : "border-color:rgba(255,107,107,.35)"}">
            <div class="q-head" style="margin-bottom:8px"><span class="tag unit">${i + 1}</span><span class="mini">${correct ? "correct" : ex.answers[i] == null ? "skipped" : "missed"}</span></div>
            <div style="font-size:15px;margin-bottom:8px">${q.s}</div>
            <div class="mini" style="color:var(--fog-70)">Answer: ${["A", "B", "C", "D"][q.a]}. ${q.o[q.a]}</div>
            <p class="mini" style="margin-top:6px">${q.why || ""}</p>
          </div>`;
        }).join("")}
      </div>`;
  }

  function render(p) {
    if (ex && ex.submitted) return { html: results(), init: bindResults };
    if (!ex) return { html: setup(p), init: bindSetup };
    return { html: `${runner()}`, init: bindRunner };
  }

  function bindSetup(root) {
    const state = { subject: window.App.parseHash().params.subject || "all", n: 20, timed: true };
    const group = (sel, key, cast) => root.querySelectorAll(sel).forEach((b) => b.addEventListener("click", () => {
      root.querySelectorAll(sel).forEach((x) => x.setAttribute("aria-pressed", "false"));
      b.setAttribute("aria-pressed", "true");
      state[key] = cast(b.dataset);
    }));
    group("[data-sub]", "subject", (d) => d.sub);
    group("[data-len]", "n", (d) => parseInt(d.len, 10));
    group("[data-timed]", "timed", (d) => d.timed === "1");
    root.querySelector("#exStart").addEventListener("click", () => start(state.subject, state.n, state.timed));
  }

  function bindRunner(root) {
    root.onclick = (e) => {
      const opt = e.target.closest("[data-opt]");
      const act = e.target.closest("[data-act]")?.dataset.act;
      const dot = e.target.closest(".dot-n");
      if (opt) { ex.answers[ex.i] = parseInt(opt.dataset.opt, 10); window.App.render(); }
      if (dot) { ex.i = parseInt(dot.textContent, 10) - 1; window.App.render(); }
      if (act === "next") { if (ex.i < ex.qs.length - 1) ex.i++; else ex.i = ex.qs.length - 1; window.App.render(); }
      if (act === "prev") { ex.i = Math.max(0, ex.i - 1); window.App.render(); }
      if (act === "flag") { ex.flags.has(ex.i) ? ex.flags.delete(ex.i) : ex.flags.add(ex.i); window.App.render(); }
      if (e.target.id === "exSubmit") submit();
    };
    document.onkeydown = (e) => {
      if (/^[1-4]$/.test(e.key)) {
        const q = ex.qs[ex.i];
        if (parseInt(e.key, 10) <= q.o.length) { ex.answers[ex.i] = parseInt(e.key, 10) - 1; window.App.render(); }
      }
      if (e.key === "ArrowRight") { if (ex.i < ex.qs.length - 1) { ex.i++; window.App.render(); } }
      if (e.key === "ArrowLeft") { if (ex.i > 0) { ex.i--; window.App.render(); } }
    };
    clearInterval(tick);
    if (ex.timed) {
      tick = setInterval(() => {
        const el = document.getElementById("clock");
        if (!el) return clearInterval(tick);
        const left = Math.max(0, ex.duration - Math.floor((Date.now() - ex.start) / 1000));
        el.textContent = fmtClock(left);
        el.classList.toggle("low", left < 120);
        if (left <= 0) { clearInterval(tick); submit(); }
      }, 1000);
    }
  }

  function submit() {
    clearInterval(tick);
    ex.submitted = true;
    const unanswered = ex.answers.filter((a) => a == null).length;
    if (unanswered && !confirm(`${unanswered} question${unanswered === 1 ? "" : "s"} unanswered. Submit anyway?`)) return;
    window.App.render();
  }

  function bindResults(root) {
    root.onclick = (e) => {
      const act = e.target.closest("[data-act]")?.dataset.act;
      if (act === "review") { const r = root.querySelector("#reviewList"); if (r) r.hidden = !r.hidden; }
      if (act === "retake") { ex = null; window.App.go("#/exam"); }
    };
  }

  window.Views = window.Views || {};
  window.Views.exam = render;
  window.Views.__resetExam = () => { ex = null; };
})();
