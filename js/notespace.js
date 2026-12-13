/* Notes — personal notes (Notion-style) + study kits + course materials */
(function () {
  "use strict";
  const S = window.Store;
  const { esc } = window.App;

  let busy = false, error = "", preview = false;

  function md(src) {
    let s = esc(src || "");
    s = s.replace(/^### (.*)$/gm, "<h3>$1</h3>")
      .replace(/^## (.*)$/gm, "<h2>$1</h2>")
      .replace(/^# (.*)$/gm, "<h1>$1</h1>")
      .replace(/^&gt; (.*)$/gm, "<blockquote>$1</blockquote>")
      .replace(/```([\s\S]*?)```/g, "<pre><code>$1</code></pre>")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>")
      .replace(/^\s*[-*] (.*)$/gm, "<li>$1</li>");
    s = s.replace(/(<li>[\s\S]*?<\/li>)/g, (m) => `<ul>${m}</ul>`).replace(/<\/ul>\s*<ul>/g, "");
    s = s.split(/\n{2,}/).map((chunk) => {
      if (/^\s*<(h[1-3]|ul|blockquote|pre)/.test(chunk)) return chunk;
      if (!chunk.trim()) return "";
      return `<p>${chunk.replace(/\n/g, "<br>")}</p>`;
    }).join("");
    return s;
  }

  const stamp = (ts) => new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric" });

  function materialsFor(id) { return (S.db.canvas.materials || []).filter((m) => String(m.course_id) === String(id)); }
  function announcementsFor(id) { return (S.db.canvas.announcements || []).filter((a) => String(a.course_id) === String(id)); }

  function render(p) {
    const tab = p.tab || "mine";
    const courses = S.db.canvas.courses || [];
    const kits = S.db.notes || [];
    const mine = (S.db.personal || []).slice().sort((a, b) => b.updated - a.updated);
    const courseId = p.course || (courses[0] && courses[0].id);

    if (tab === "mine") {
      const active = p.note ? mine.find((n) => n.id === p.note) : mine[0];
      return { html: `
        <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap">
          <div><div class="eyebrow">Notes</div><h1 style="margin:10px 0 6px">Think it <em>through.</em></h1>
          <p class="hero-sub" style="margin-top:0">A plain place to write. Markdown-lite, autosaved, and one keystroke from becoming cards.</p></div>
          <button class="btn primary" data-act="new-note">New note</button>
        </div>
        ${tabs(tab)}
        <div class="notes-layout" style="margin-top:12px">
          <div class="note-list">
            ${mine.length ? mine.map((n) => `<button class="note-item" data-note="${n.id}" aria-pressed="${active && n.id === active.id}">
              <b>${esc(n.title || "Untitled")}</b><span>${esc((n.body || "").replace(/[#*>`]/g, "").slice(0, 60) || "Empty")} · ${stamp(n.updated)}</span>
            </button>`).join("") : `<div style="padding:20px" class="mini">No notes yet.</div>`}
          </div>
          ${active ? editor(active) : `<div class="note-editor"><div class="empty" style="border:0;margin:auto"><h3>Start a note</h3><p>Write a summary, a study log, anything.</p></div></div>`}
        </div>`, init: (root) => bindMine(root, active) };
    }

    if (tab === "kits") {
      if (p.note) {
        const k = kits.find((x) => x.id === p.note);
        if (k) return { html: `
          <div class="eyebrow">${esc(k.source || "Study kit")}</div>
          <div style="display:flex;justify-content:space-between;gap:16px;align-items:flex-end;flex-wrap:wrap;margin:10px 0 22px">
            <div><h1 style="font-size:clamp(28px,3.8vw,40px)">${esc(k.title)}</h1>
            <p class="mini" style="margin-top:6px">${new Date(k.created).toLocaleString()} · ${k.cards} cards · ${k.questions} questions${k.offline ? " · offline extraction" : ""}</p></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <a class="btn sm" href="#/cards?deck=course:${k.courseId}">Flashcards</a>
              <a class="btn sm" href="#/practice?subject=course&course=${k.courseId}&mode=mixed">Practice</a>
              <a class="btn sm ghost" href="#/notes?tab=kits">Back</a>
            </div>
          </div>
          <div class="panel" style="margin-bottom:14px"><h3 style="margin-bottom:9px">Summary</h3><p style="font-size:15px;line-height:1.65;color:var(--fog-64)">${esc(k.summary)}</p></div>
          ${k.outline && k.outline.length ? `<div class="panel" style="margin-bottom:14px"><h3 style="margin-bottom:10px">Outline</h3>${k.outline.map((o) => `<div class="outline-row"><b>${esc(o.h)}</b><p>${esc(o.p)}</p></div>`).join("")}</div>` : ""}
          ${k.terms && k.terms.length ? `<div class="panel"><h3 style="margin-bottom:10px">Key terms</h3><div class="term-grid">${k.terms.map((t) => `<div class="term"><b>${esc(t.term)}</b><p>${esc(t.def)}</p></div>`).join("")}</div></div>` : ""}
        `, init: () => { document.onkeydown = null; } };
      }
      return { html: `
        <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap">
          <div><div class="eyebrow">Study kits</div><h1 style="margin:10px 0 6px">From your <em>teacher's</em> material.</h1>
          <p class="hero-sub" style="margin-top:0">Pages, files, modules and announcements become a summary, terms, cards and practice questions.</p></div>
        </div>
        ${tabs(tab)}
        ${courses.length ? `
        <div class="deck-grid" style="margin-top:14px">
          ${courses.map((c) => `<button class="deck" data-course="${c.id}" aria-pressed="${String(c.id) === String(courseId)}"><b>${esc(c.name)}</b><span>${materialsFor(c.id).length} materials</span></button>`).join("")}
        </div>
        <div class="panel">
          <div style="display:flex;justify-content:space-between;gap:16px;align-items:center;flex-wrap:wrap">
            <div><h3>${esc((courses.find((c) => String(c.id) === String(courseId)) || {}).name || "")}</h3>
            <p class="mini" style="margin-top:4px">${materialsFor(courseId).length} materials · ${announcementsFor(courseId).length} announcements · ${AI.ready() ? esc(AI.cfg().model) : "offline extraction"}</p></div>
            <button class="btn primary" id="genKit" ${busy ? "disabled" : ""}>${busy ? "Reading…" : "Build study kit"}</button>
          </div>
          ${error ? `<p style="color:var(--bad);font-size:12px;margin-top:12px">${esc(error)}</p>` : ""}
          ${materialsFor(courseId).length ? `<div class="material-list">${materialsFor(courseId).slice(0, 12).map((m) => `<div class="mat">
            <span class="tag">${esc(m.kind || "file")}</span>
            <div><b>${esc(m.title)}</b><p>${esc((m.text || "").slice(0, 150))}${(m.text || "").length > 150 ? "…" : ""}</p></div>
            ${m.url && m.url !== "#" ? `<a class="btn sm ghost" href="${esc(m.url)}" target="_blank" rel="noopener">Open</a>` : ""}</div>`).join("")}</div>` : `<p class="mini" style="margin-top:12px">No materials for this class yet.</p>`}
        </div>
        <div class="section-head"><h2>Built kits</h2><p>${kits.length}</p></div>
        ${kits.length ? `<div class="note-grid">${kits.map((n) => `<a class="note-card" href="#/notes?tab=kits&note=${n.id}">
          <span class="tag unit" style="align-self:flex-start">${esc(n.source || "kit")}</span><b>${esc(n.title)}</b>
          <p>${esc((n.summary || "").slice(0, 120))}…</p><span class="mini dim">${n.cards} cards · ${n.questions} questions</span></a>`).join("")}</div>` : `<div class="empty"><p>No kits yet.</p></div>`}
        ` : `<div class="empty"><h3>Connect Canvas</h3><p>Kits are built from teacher materials.</p><a class="btn primary" href="#/connect" style="margin-top:12px">Connect</a></div>`}
      `, init: (root) => bindKits(root, courseId) };
    }

    // materials tab
    return { html: `
      <div class="eyebrow">Materials</div><h1 style="margin:10px 0 6px">Everything posted, <em>in one list.</em></h1>
      <p class="hero-sub">Pages, files, modules, syllabus and announcements from Canvas.</p>
      ${tabs(tab)}
      ${courses.length ? courses.map((c) => {
        const mats = materialsFor(c.id);
        if (!mats.length) return "";
        return `<div class="panel" style="margin-bottom:12px"><div style="display:flex;justify-content:space-between"><h3>${esc(c.name)}</h3><span class="mini">${mats.length}</span></div>
        <div class="material-list">${mats.slice(0, 10).map((m) => `<div class="mat"><span class="tag">${esc(m.kind || "file")}</span>
          <div><b>${esc(m.title)}</b><p>${esc((m.text || m.section || "").slice(0, 140))}</p></div>
          ${m.url && m.url !== "#" ? `<a class="btn sm ghost" href="${esc(m.url)}" target="_blank" rel="noopener">Open</a>` : ""}</div>`).join("")}</div></div>`;
      }).join("") : `<div class="empty"><p>Nothing yet.</p></div>`}` };
  }

  function tabs(active) {
    return `<div class="notes-tabs">
      <button data-tab="mine" aria-pressed="${active === "mine"}">My notes</button>
      <button data-tab="kits" aria-pressed="${active === "kits"}">Study kits</button>
      <button data-tab="materials" aria-pressed="${active === "materials"}">Materials</button>
    </div>`;
  }

  function editor(n) {
    return `<div class="note-editor">
      <div class="note-toolbar">
        <div class="seg" style="width:148px"><button data-act="write" aria-pressed="${!preview}">Edit</button><button data-act="preview" aria-pressed="${preview}">Preview</button></div>
        <span class="mini dim" id="noteMeta">${new Date(n.updated).toLocaleString()}</span>
        <span class="sp"></span>
        <button class="btn sm ghost" data-act="make-cards">Make flashcards</button>
        <button class="btn sm ghost" data-act="del-note" style="color:var(--bad)">Delete</button>
      </div>
      <input class="note-title" id="noteTitle" value="${esc(n.title || "")}" placeholder="Untitled" />
      ${preview ? `<div class="note-preview">${md(n.body)}</div>` : `<textarea class="note-body" id="noteBody" placeholder="Start writing… Markdown works: # headings, **bold**, - lists">${esc(n.body || "")}</textarea>`}
    </div>`;
  }

  function bindMine(root, active) {
    root.onclick = (e) => {
      const tab = e.target.closest("[data-tab]")?.dataset.tab;
      if (tab) return window.App.go(`#/notes?tab=${tab}`);
      const note = e.target.closest("[data-note]")?.dataset.note;
      if (note) return window.App.go(`#/notes?tab=mine&note=${note}`);
      const act = e.target.closest("[data-act]")?.dataset.act;
      if (act === "new-note") return window.App.newNoteModal();
      if (!active) return;
      if (act === "write") { preview = false; window.App.render(); }
      if (act === "preview") { preview = true; window.App.render(); }
      if (act === "del-note" && confirm("Delete this note?")) { S.deletePersonal(active.id); window.App.go("#/notes?tab=mine"); }
      if (act === "make-cards") {
        const lines = (active.body || "").split("\n").map((l) => l.replace(/^[-*#\s]+/, "").trim()).filter((l) => l.length > 12);
        if (!lines.length) return window.App.toast("Write a little more first");
        const stamp = Date.now();
        const cards = lines.slice(0, 20).map((l, i) => ({ id: `g-card-pn-${active.id}-${i}`, kind: "card", deck: "course:0", front: l.split(/[:—–-]/)[0].slice(0, 80), back: l, source: active.title, created: stamp }));
        S.db.generated = (S.db.generated || []).concat(cards);
        S.save();
        window.App.toast(`${cards.length} cards added`);
        window.App.go("#/cards?deck=course:0");
      }
    };

    const title = root.querySelector("#noteTitle"), body = root.querySelector("#noteBody");
    const row = root.querySelector(`.note-item[data-note="${active.id}"]`);
    const syncRow = () => {
      if (!row) return;
      row.querySelector("b").textContent = (title ? title.value.trim() : "") || "Untitled";
      const src = body ? body.value : (active.body || "");
      row.querySelector("span").textContent = (src.replace(/[#*>`]/g, "").replace(/\s+/g, " ").trim().slice(0, 60) || "Empty") + " · " + new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" });
    };
    if (body) {
      let t = null;
      body.addEventListener("input", () => {
        syncRow();
        clearTimeout(t);
        t = setTimeout(() => { S.updatePersonal(active.id, { body: body.value }); const m = root.querySelector("#noteMeta"); if (m) m.textContent = "Saved " + new Date().toLocaleTimeString(); }, 500);
      });
    }
    if (title) title.addEventListener("input", () => { syncRow(); S.updatePersonal(active.id, { title: title.value }); });
    document.onkeydown = null;
  }

  function bindKits(root, courseId) {
    root.onclick = async (e) => {
      const tab = e.target.closest("[data-tab]")?.dataset.tab;
      if (tab) return window.App.go(`#/notes?tab=${tab}`);
      const c = e.target.closest("[data-course]")?.dataset.course;
      if (c) return window.App.go(`#/notes?tab=kits&course=${c}`);
      if (e.target.id !== "genKit") return;
      const course = S.courseById(courseId) || (S.db.canvas.courses || [])[0];
      if (!course) return;
      busy = true; error = "";
      e.target.textContent = "Reading your materials…";
      try {
        const data = await AI.kit(course, materialsFor(course.id), announcementsFor(course.id));
        const res = AI.persist(course.id, `${course.name} — study kit`, data, AI.ready() ? "Canvas + AI" : "Canvas (offline)");
        busy = false;
        window.App.go(`#/notes?tab=kits&note=${S.db.notes[0].id}`);
        window.App.toast(`${res.cards} cards · ${res.questions} questions`);
      } catch (err) {
        busy = false; error = err.message || String(err); window.App.render();
      }
    };
    document.onkeydown = null;
  }

  window.Views = window.Views || {};
  window.Views.notes = render;
})();
