/* Grades & GPA */
(function () {
  "use strict";
  const S = window.Store;
  const { esc, pct } = window.App;

  const TYPE_LABEL = { ap: "AP", honors: "Honors", regular: "Regular" };
  const STATUS = (d) => (d == null ? ["—", "var(--fog-32)"] : d >= 0 ? ["on track", "var(--good)"] : d >= -4 ? ["at risk", "#e8c268"] : ["in danger", "var(--bad)"]);

  function render(p) {
    const courses = S.db.canvas.courses || [];
    if (!courses.length) {
      return { html: `<div class="empty"><h3>No courses yet</h3><p>Connect Canvas to see grades, GPA and what you need on each final.</p><a class="btn primary" href="#/connect" style="margin-top:12px">Connect Canvas</a></div>` };
    }
    const gpa = S.gpaSummary();
    const active = p.course ? courses.find((c) => String(c.id) === String(p.course)) : courses[0];
    const rows = courses.map((c) => {
      const delta = typeof c.score === "number" ? c.score - S.targetFor(c) : null;
      const [status, color] = STATUS(delta);
      return `<tr data-course="${c.id}" style="${active && String(active.id) === String(c.id) ? "background:rgba(255,122,47,.05)" : ""}">
        <td><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b>${esc(c.name)}</b>
          <select class="select ctype" data-id="${c.id}" style="width:auto;padding:3px 6px;font-size:10px">
            ${["ap", "honors", "regular"].map((t) => `<option value="${t}" ${S.courseType(c) === t ? "selected" : ""}>${TYPE_LABEL[t]}</option>`).join("")}
          </select></div>
          <div class="mini dim">${esc(c.teacher || "")}</div></td>
        <td><span class="tag">${esc(c.letter || S.letterFor(c.score))}</span></td>
        <td class="num">${typeof c.score === "number" ? c.score.toFixed(1) + "%" : "—"}</td>
        <td><input class="input ctarget" data-id="${c.id}" type="number" min="0" max="100" value="${S.targetFor(c)}" style="width:62px;padding:4px 6px;font-size:11px" /> <span class="mini dim">%</span></td>
        <td class="num" style="color:${color}">${delta == null ? "—" : (delta >= 0 ? "+" : "") + delta.toFixed(1)}</td>
        <td><span class="mini" style="color:${color}">${status}</span></td>
      </tr>`;
    }).join("");

    return { html: `<div class="eyebrow">Grades</div>
      <h1 style="margin:10px 0 8px">Know exactly <em>where you stand.</em></h1>
      <p class="hero-sub">Your Canvas grades, a real GPA estimate, and the score each final actually requires. Targets are yours — set them once.</p>

      <div class="gpa-hero">
        <div class="gpa-main panel">
          <div class="gpa-ring" style="--pct:${Math.min(100, ((gpa.weighted || 0) / (S.db.settings.gpa.scale || 4)) * 100)}">
            <div><b>${gpa.weighted != null ? gpa.weighted.toFixed(2) : "—"}</b><span>weighted</span></div>
          </div>
          <div style="flex:1;min-width:180px">
            <div class="mini dim">GPA TARGET</div>
            <div style="display:flex;align-items:center;gap:8px;margin:4px 0 10px">
              <input class="input" id="gpaTarget" type="number" step="0.1" min="0" max="5" value="${(S.db.settings.gpa.target || 4).toFixed(1)}" style="width:78px;padding:6px 8px" />
              <span class="mini">on a ${S.db.settings.gpa.scale} scale · ${gpa.onTrack} of ${gpa.courses.length} classes on target</span>
            </div>
            <div class="mini">Unweighted <b>${gpa.unweighted != null ? gpa.unweighted.toFixed(2) : "—"}</b> · AP +${S.db.settings.gpa.apBonus} · Honors +${S.db.settings.gpa.honorsBonus}</div>
            <p class="mini dim" style="margin-top:10px">${gpa.weighted == null ? "Add grades in Canvas to compute this." : gpa.weighted >= (gpa.target || 4) ? "You're at or above target. Hold the line on the lowest classes." : `${(gpa.target - gpa.weighted).toFixed(2)} points to go. The plan below shows where they come from.`}</p>
          </div>
        </div>
        <div class="panel">
          <div class="mini dim">WHAT EACH CLASS NEEDS</div>
          ${courses.map((c) => {
            const need = typeof c.score === "number" ? S.neededOnFinal(c.score, S.targetFor(c), 20) : null;
            return `<div class="soon-row"><div><div style="font-size:12px">${esc(c.name)}</div><div class="mini dim">target ${S.targetFor(c)}%</div></div>
              <span class="d" style="color:${need != null && need > 100 ? "var(--bad)" : "inherit"}" title="${need != null && need > 100 ? "Not reachable with a 20% final" : ""}">${need == null ? "—" : need > 100 ? Math.ceil(need) + "% — reachable?" : need <= 0 ? "secured" : Math.ceil(need) + "% on final"}</span></div>`;
          }).join("")}
          <p class="mini dim" style="margin-top:10px">Assumes each final is 20% of the grade — change the weight in the calculator below.</p>
        </div>
      </div>

      <div class="section-head"><h2>Classes</h2><p>set type and target per class</p></div>
      <div class="panel" style="padding:8px 20px;overflow-x:auto">
        <table class="unit-table" style="min-width:620px">
          <thead><tr><th>Class</th><th>Letter</th><th>Current</th><th>Target</th><th>Delta</th><th>Status</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>

      ${active ? coursePanel(active) : ""}

      <div class="section-head"><h2>Curve calculator</h2><p>what a curve does to one score</p></div>
      <div class="panel">
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px" class="curve-grid">
          <div><label class="mini dim">Raw points</label><input class="input" id="cvRaw" type="number" value="42" /></div>
          <div><label class="mini dim">Out of</label><input class="input" id="cvPossible" type="number" value="50" /></div>
          <div><label class="mini dim">Curve points added</label><input class="input" id="cvAdded" type="number" value="3" /></div>
          <div><label class="mini dim">Target %</label><input class="input" id="cvTarget" type="number" value="90" /></div>
        </div>
        <p class="mini" id="curveOut" style="margin-top:12px"></p>
      </div>`, init: (root) => bind(root, active) };
  }

  function coursePanel(c) {
    const stats = S.categoryStats(c.id);
    const weights = S.db.settings.weights;
    const proj = S.projectedGrade(c.id, weights);
    const ts = S.assignmentType;
    const labels = { assignment: "Assignments", quiz: "Quizzes", exam: "Tests & exams", project: "Projects" };
    return `<div class="section-head"><h2>${esc(c.name)}</h2><p>projected from your graded work</p></div>
      <div class="breakdown">
        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:baseline">
            <h3>Categories</h3>
            <span class="tag unit">projected ${proj ? Math.round(proj.pct) + "% from categories" : "—"}</span>
          </div>
          <div style="margin-top:14px">
            ${Object.keys(labels).map((k) => {
              const s = stats[k];
              const pctv = s.max ? Math.round((s.pts / s.max) * 100) : null;
              return `<div class="cat-row">
                <span>${labels[k]}</span>
                <div class="bar"><i style="width:${pctv || 0}%"></i></div>
                <b>${pctv == null ? "—" : pctv + "%"}</b>
                <input class="input cat-weight" data-k="${k}" type="number" min="0" max="100" value="${weights[k] || 0}" title="Weight %" style="width:52px;padding:3px 5px;font-size:10.5px" />
              </div>`;
            }).join("")}
          </div>
          <p class="mini dim" style="margin-top:10px">Weights only affect this projection, not Canvas. Set them to match your syllabus.</p>
        </div>
        <div class="panel">
          <h3 style="margin-bottom:10px">What do I need on the final?</h3>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <div><label class="mini dim">Current grade %</label><input class="input" id="finCurrent" type="number" value="${typeof c.score === "number" ? c.score.toFixed(1) : 90}" /></div>
            <div><label class="mini dim">Final weight %</label><input class="input" id="finWeight" type="number" value="20" /></div>
            <div><label class="mini dim">Target grade %</label><input class="input" id="finTarget" type="number" value="${S.targetFor(c)}" /></div>
            <div><label class="mini dim">Points possible</label><input class="input" id="finPoints" type="number" value="100" /></div>
          </div>
          <div class="final-out" id="finalOut"></div>
          <p class="mini dim">Straight points, no curve. If the number is above 100, the target isn't reachable from the final alone.</p>
        </div>
      </div>`;
  }

  function bind(root, active) {
    const calc = () => {
      const get = (id) => root.querySelector("#" + id);
      if (!get("finCurrent")) return;
      const cur = Number(get("finCurrent").value), w = Number(get("finWeight").value), tgt = Number(get("finTarget").value), pts = Number(get("finPoints").value) || 100;
      const need = S.neededOnFinal(cur, tgt, w);
      const out = get("finalOut");
      if (need == null || isNaN(need)) { out.textContent = ""; return; }
      const ptsNeeded = (need / 100) * pts;
      out.innerHTML = `<div class="num" style="font-size:30px;color:${need > 100 ? "var(--bad)" : need <= 0 ? "var(--good)" : "var(--tan)"}">${need > 100 ? ">100" : Math.max(0, Math.ceil(need))}<small style="font-size:14px">%</small></div>
        <div class="mini dim">${need > 100 ? "Not reachable from the final alone." : need <= 0 ? "Already secure — any score keeps the target." : `About ${Math.ceil(ptsNeeded)} of ${pts} points on the final.`}</div>`;
    };

    const curve = () => {
      const r = Number(root.querySelector("#cvRaw").value) || 0;
      const p = Number(root.querySelector("#cvPossible").value) || 0;
      const a = Number(root.querySelector("#cvAdded").value) || 0;
      const t = Number(root.querySelector("#cvTarget").value) || 0;
      const out = root.querySelector("#curveOut");
      if (!p) { out.textContent = "Points possible must be above zero."; return; }
      const raw = (r / p) * 100, curved = ((r + a) / p) * 100;
      const needed = Math.max(0, ((t / 100) * p - r));
      out.innerHTML = `Raw <b>${raw.toFixed(1)}%</b> · with curve <b>${curved.toFixed(1)}%</b> · for ${t}% you need <b>${needed.toFixed(1)}</b> more points (${Math.min(p, r + needed).toFixed(1)}/${p}).`;
    };

    root.addEventListener("change", (e) => {
      const ctype = e.target.closest(".ctype");
      if (ctype) { S.db.settings.courseTypes[ctype.dataset.id] = ctype.value; S.save(); window.App.render(); return; }
      const ct = e.target.closest(".ctarget");
      if (ct) { S.db.settings.courseTargets[ct.dataset.id] = Number(ct.value); S.save(); window.App.render(); return; }
      const cw = e.target.closest(".cat-weight");
      if (cw) { S.db.settings.weights[cw.dataset.k] = Number(cw.value); S.save(); window.App.render(); return; }
      if (e.target.id === "gpaTarget") { S.db.settings.gpa.target = Number(e.target.value); S.save(); window.App.render(); }
    });

    root.addEventListener("input", (e) => {
      if (["finCurrent", "finWeight", "finTarget", "finPoints"].includes(e.target.id)) calc();
      if (["cvRaw", "cvPossible", "cvAdded", "cvTarget"].includes(e.target.id)) curve();
    });

    root.querySelectorAll("tbody tr[data-course]").forEach((tr) => {
      tr.addEventListener("click", (e) => {
        if (e.target.closest("input,select")) return;
        window.App.go(`#/grades?course=${tr.dataset.course}`);
      });
    });

    calc(); curve();
  }

  window.Views = window.Views || {};
  window.Views.grades = render;
})();
