/* Projects — essays, labs, portfolios, long builds */
(function () {
  "use strict";
  const S = window.Store;
  const { esc, daysLabel } = window.App;

  const COLUMNS = [
    ["planning", "Planning"],
    ["active", "In progress"],
    ["done", "Done"],
  ];

  function canvasProjects() {
    return (S.db.canvas.assignments || [])
      .filter((a) => S.assignmentType(a) === "project")
      .sort((a, b) => new Date(a.due_at || 0) - new Date(b.due_at || 0));
  }

  function render() {
    const mine = S.db.projects || [];
    const cp = canvasProjects();

    return { html: `<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap">
      <div><div class="eyebrow">Projects</div><h1 style="margin:10px 0 6px">Projects</h1>
      <p class="hero-sub" style="margin-top:0">Essays, labs and portfolios from Canvas, plus your own builds. Track them from planning to done.</p></div>
      <button class="btn primary" data-act="new-project">New project</button>
    </div>

    <div class="section-head"><h2>From Canvas</h2><p>${cp.length} project-type assignments</p></div>
    ${cp.length ? `<div class="panel" style="padding:8px 20px">${cp.slice(0, 12).map((a) => {
      const c = S.courseById(a.course_id);
      const tracked = (S.db.projects || []).some((p) => p.sourceId === String(a.id));
      return `<div class="soon-row">
        <div><div style="font-size:13px">${esc(a.name)}</div><div class="mini dim">${esc(c ? c.name : "")}${a.due_at ? " · " + daysLabel(a.due_at) : ""}${a.points != null ? " · " + a.points + " pts" : ""}</div></div>
        <div style="display:flex;align-items:center;gap:10px">
          <span class="d">${a.score != null ? "graded " + Math.round((a.score / (a.points || 100)) * 100) + "%" : a.submitted ? "submitted" : "open"}</span>
          ${tracked ? `<span class="mini dim">tracked</span>` : `<button class="btn sm ghost" data-track="${a.id}">Track</button>`}
        </div>
      </div>`;
    }).join("")}</div>` : `<div class="empty"><p>No project-type assignments in Canvas yet.</p></div>`}

    <div class="section-head"><h2>My projects</h2><p>${mine.length} tracked</p></div>
    <div class="project-board">
      ${COLUMNS.map(([key, label]) => `<div class="col">
        <div class="col-head"><span>${label}</span><b>${mine.filter((p) => p.status === key).length}</b></div>
        ${mine.filter((p) => p.status === key).map((p) => card(p)).join("") || `<div class="col-empty">No ${label.toLowerCase()} projects yet</div>`}
      </div>`).join("")}
    </div>`, init: bind };
  }

  function card(p) {
    const c = p.courseId ? S.courseById(p.courseId) : null;
    const next = p.status === "planning" ? "active" : p.status === "active" ? "done" : "planning";
    const label = p.status === "planning" ? "Start" : p.status === "active" ? "Finish" : "Reopen";
    return `<div class="proj-card ${p.status === "done" ? "done" : ""}">
      <div class="mini dim">${esc(c ? c.name : "Personal")}${p.due ? " · " + esc(p.due) : ""}</div>
      <b>${esc(p.title)}</b>
      ${p.notes ? `<p>${esc(p.notes)}</p>` : ""}
      <div class="proj-actions">
        <button data-move="${p.id}" data-to="${next}">${label}</button>
        <button data-del="${p.id}" aria-label="Delete">✕</button>
      </div>
    </div>`;
  }

  function bind(root) {
    root.onclick = (e) => {
      const act = e.target.closest("[data-act]")?.dataset.act;
      if (act === "new-project") return newProjectModal();
      const tr = e.target.closest("[data-track]")?.dataset.track;
      if (tr) {
        const a = (S.db.canvas.assignments || []).find((x) => String(x.id) === String(tr));
        if (a) {
          const id = S.addProject({ title: a.name, courseId: a.course_id, due: a.due_at ? a.due_at.slice(0, 10) : "", status: "planning" });
          S.updateProject(id, { sourceId: String(a.id) });
          window.App.toast("Added to projects");
          window.App.render();
        }
        return;
      }
      const mv = e.target.closest("[data-move]");
      if (mv) { S.updateProject(mv.dataset.move, { status: mv.dataset.to }); window.App.render(); return; }
      const del = e.target.closest("[data-del]")?.dataset.del;
      if (del) { S.deleteProject(del); window.App.render(); }
    };
    document.onkeydown = null;
  }

  function newProjectModal() {
    const courses = S.db.canvas.courses || [];
    window.App.modal(`<div data-title="New project"></div>
      <label>Project</label>
      <input type="text" id="pjTitle" placeholder="e.g. Cold War DBQ essay" />
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <div><label>Class</label><select id="pjCourse" class="select">${courses.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("") || `<option value="">Personal</option>`}</select></div>
        <div><label>Due</label><input type="date" id="pjDue" /></div>
      </div>
      <label>Notes / steps</label>
      <textarea id="pjNotes" class="input" rows="3" placeholder="Outline, sources, what done looks like"></textarea>
      <div class="row"><button class="btn" data-close>Cancel</button><button class="btn primary" id="pjSave">Add project</button></div>`, (body) => {
      body.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", window.App.closeModal));
      body.querySelector("#pjTitle").focus();
      body.querySelector("#pjSave").addEventListener("click", () => {
        const title = body.querySelector("#pjTitle").value.trim();
        if (!title) return;
        S.addProject({ title, courseId: body.querySelector("#pjCourse").value, due: body.querySelector("#pjDue").value, status: "planning" });
        const p = S.db.projects[0];
        S.updateProject(p.id, { notes: body.querySelector("#pjNotes").value.trim() });
        window.App.closeModal();
        window.App.render();
        window.App.toast("Project added");
      });
    });
  }

  window.Views = window.Views || {};
  window.Views.projects = render;
})();
