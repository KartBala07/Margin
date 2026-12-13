/* Runs inside your Canvas tab. Gathers courses, grades, assignments, and
   teacher materials, then hands them to the Finals tab over postMessage. */
(function () {
  const script = document.currentScript;
  const site = new URL(script ? script.src : location.href);
  const SITE = site.origin + site.pathname.replace(/js\/[^/]*$/, "");
  const MAX_COURSES = 8;
  const MAX_PAGES = 12;

  if (window.__finalsSyncRunning) return;
  window.__finalsSyncRunning = true;

  const ui = document.createElement("div");
  ui.style.cssText =
    "position:fixed;z-index:2147483647;right:18px;bottom:18px;width:300px;padding:16px 18px;border-radius:14px;" +
    "background:#101114;color:#E8E8EA;font:13px/1.45 -apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;" +
    "box-shadow:0 18px 50px rgba(0,0,0,.45);border:1px solid rgba(232,232,234,.16)";
  ui.innerHTML =
    '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">' +
    '<span style="width:9px;height:9px;border-radius:50%;background:#FF7A2F"></span>' +
    '<b style="font-size:13px;letter-spacing:-.01em">Finals sync</b></div>' +
    '<div id="finals-msg" style="color:rgba(232,232,234,.7)">Reading your Canvas…</div>';
  document.body.appendChild(ui);
  const msg = ui.querySelector("#finals-msg");
  const say = (t) => { msg.textContent = t; };
  const stop = () => { window.__finalsSyncRunning = false; setTimeout(() => ui.remove(), 6000); };

  const strip = (html) => {
    if (!html) return "";
    const d = document.createElement("div");
    d.innerHTML = html;
    d.querySelectorAll("script,style").forEach((n) => n.remove());
    return d.textContent.replace(/\s+/g, " ").trim();
  };

  async function api(path) {
    const url = path + (path.includes("?") ? "&" : "?") + "per_page=100";
    const res = await fetch(url, { credentials: "same-origin", headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(path + " → " + res.status);
    return res.json();
  }

  async function all(path) {
    let url = path + (path.includes("?") ? "&" : "?") + "per_page=100";
    const out = [];
    for (let guard = 0; url && guard < 8; guard++) {
      const res = await fetch(url, { credentials: "same-origin", headers: { Accept: "application/json" } });
      if (!res.ok) break;
      const data = await res.json();
      if (Array.isArray(data)) out.push(...data); else if (data) out.push(data);
      const link = res.headers.get("Link") || "";
      const m = /<([^>]+)>;\s*rel="next"/.exec(link);
      url = m ? m[1] : null;
    }
    return out;
  }

  async function run() {
    const payload = { v: 1, base: location.origin, synced_at: new Date().toISOString(), profile: {}, courses: [], assignments: [], materials: [], announcements: [], quizzes: [] };

    try {
      const p = await api("/api/v1/users/self/profile");
      payload.profile = { name: p.short_name || p.name || "", id: p.id };
    } catch (e) {}

    say("Reading courses and grades…");
    const courses = await all("/api/v1/courses?enrollment_state=active&include[]=total_scores&include[]=teachers&include[]=term");
    const list = courses.filter((c) => c && c.name && !c.access_restricted_by_date).slice(0, MAX_COURSES);

    for (const c of list) {
      const enr = (c.enrollments || [])[0] || {};
      const grades = enr.grades || {};
      const teacher = (c.teachers || [])[0];
      payload.courses.push({
        id: c.id,
        name: c.name,
        course_code: c.course_code,
        teacher: teacher ? teacher.display_name : "",
        term: c.term ? c.term.name : "",
        score: typeof grades.current_score === "number" ? grades.current_score : null,
        letter: grades.current_grade || "",
        assignments: 0,
      });
    }

    let done = 0;
    for (const course of payload.courses) {
      done++;
      say(`Course ${done}/${payload.courses.length}: ${course.name.slice(0, 26)}…`);
      const id = course.id;

      try {
        const assignments = await all(`/api/v1/courses/${id}/assignments?include[]=submission&order_by=due_at`);
        assignments.forEach((a) => {
          if (!a || !a.name) return;
          const sub = a.submission || {};
          payload.assignments.push({
            id: a.id,
            course_id: id,
            name: a.name,
            due_at: a.due_at || null,
            points: typeof a.points_possible === "number" ? a.points_possible : null,
            score: typeof sub.score === "number" ? sub.score : null,
            submitted: sub.submitted_at ? true : sub.workflow_state === "graded" ? true : false,
            type: a.submission_types && a.submission_types[0] ? a.submission_types[0] : "assignment",
            html_url: a.html_url,
            description: strip(a.description).slice(0, 1200),
          });
        });
        course.assignments = assignments.length;
      } catch (e) { console.warn("assignments", id, e); }

      try {
        const quizzes = await all(`/api/v1/courses/${id}/quizzes`);
        quizzes.forEach((q) => {
          payload.quizzes.push({ course_id: id, title: q.title, due_at: q.due_at || null, points: q.points_possible });
          payload.assignments.push({
            id: "quiz-" + q.id, course_id: id, name: q.title + " (quiz)",
            due_at: q.due_at || null, points: q.points_possible || null,
            score: null, submitted: false, type: "quiz", html_url: q.html_url,
          });
        });
      } catch (e) {}

      try {
        const mods = await all(`/api/v1/courses/${id}/modules?include[]=items`);
        mods.forEach((m) => {
          (m.items || []).forEach((it) => {
            if (!it.title) return;
            payload.materials.push({
              id: `mod-${m.id}-${it.id}`, course_id: id, title: it.title, kind: it.type || "module",
              section: m.name, url: it.html_url || "", updated_at: m.updated_at, text: "",
            });
          });
        });
      } catch (e) {}

      try {
        const pages = await all(`/api/v1/courses/${id}/pages?sort=updated_at&order=desc`);
        for (const pg of pages.slice(0, MAX_PAGES)) {
          let body = pg.body || "";
          if (!body && pg.url) {
            try { const full = await api(`/api/v1/courses/${id}/pages/${encodeURIComponent(pg.url)}`); body = full.body || ""; } catch (e) {}
          }
          payload.materials.push({
            id: `page-${id}-${pg.url}`, course_id: id, title: pg.title || "Untitled page", kind: "page",
            section: "Pages", url: pg.html_url || "", updated_at: pg.updated_at, text: strip(body).slice(0, 8000),
          });
        }
      } catch (e) {}

      try {
        const anns = await all(`/api/v1/courses/${id}/discussion_topics?only_announcements=true`);
        anns.slice(0, 8).forEach((a) => {
          payload.announcements.push({
            course_id: id, title: a.title, posted_at: a.posted_at || a.created_at,
            body: strip(a.message).slice(0, 4000),
          });
        });
      } catch (e) {}

      try {
        const courseFull = await api(`/api/v1/courses/${id}?include[]=syllabus`);
        if (courseFull && courseFull.syllabus_body) {
          payload.materials.push({
            id: `syllabus-${id}`, course_id: id, title: "Syllabus", kind: "syllabus",
            section: "Syllabus", url: "", updated_at: courseFull.updated_at,
            text: strip(courseFull.syllabus_body).slice(0, 8000),
          });
        }
      } catch (e) {}

      try {
        const files = await all(`/api/v1/courses/${id}/files?sort=updated_at&order=desc`);
        files.slice(0, 25).forEach((f) => {
          payload.materials.push({
            id: `file-${f.id}`, course_id: id, title: f.display_name || f.filename, kind: "file",
            section: "Files", url: f.html_url || f.url || "", updated_at: f.updated_at, text: "",
          });
        });
      } catch (e) {}

      await new Promise((r) => setTimeout(r, 80));
    }

    say("Handing off to Finals…");
    const win = window.open(SITE + "#/connect?sync=1", "_blank");
    if (!win) throw new Error("Popup blocked. Allow popups for Canvas and try again.");

    let sent = false;
    const target = new URL(SITE).origin;
    const onMsg = (ev) => {
      if (ev.origin !== target) return;
      if (!ev.data || ev.data.type !== "finals-ready") return;
      sent = true;
      win.postMessage({ type: "finals-sync", payload }, target);
      say("Synced. You can close this tab.");
      window.removeEventListener("message", onMsg);
      stop();
    };
    window.addEventListener("message", onMsg);

    let tries = 0;
    const pinger = setInterval(() => {
      if (sent) return clearInterval(pinger);
      tries++;
      try { win.postMessage({ type: "finals-hello" }, target); } catch (e) {}
      if (tries > 60) {
        clearInterval(pinger);
        say("Finals tab didn't answer. Open the site and try again.");
        stop();
      }
    }, 500);

    // fallback: let the user download the payload if the tab handshake fails
    window.__finalsPayload = payload;
  }

  run().catch((err) => {
    console.error(err);
    say("Sync failed: " + err.message);
    stop();
  });
})();
