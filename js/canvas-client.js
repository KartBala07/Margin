/* Canvas API client — token auth, with optional bridge for CORS-blocked browsers. */
(function () {
  "use strict";
  const PER = 100;

  function normalizeBase(input) {
    let b = (input || "").trim();
    if (!b) throw new Error("Canvas URL is required.");
    b = b.replace(/\/+$/, "").replace(/\/login.*$/, "");
    if (!/^https?:\/\//i.test(b)) b = "https://" + b;
    try {
      const u = new URL(b);
      if (!u.hostname.includes(".")) u.hostname += ".instructure.com";
      return u.origin;
    } catch (e) {
      throw new Error("That doesn't look like a Canvas URL.");
    }
  }

  function proxied(proxy, path) {
    const u = new URL(proxy);
    if (u.pathname === "/" || u.pathname === "") u.pathname = "/api/canvas";
    u.searchParams.set("p", path);
    return u.toString();
  }

  async function request(path, { base, token, proxy }, { parse = true } = {}) {
    if (!token) throw new Error("Canvas access token is required.");
    const headers = { Accept: "application/json" };
    let url;
    if (proxy) {
      const withPer = path + (path.includes("?") ? "&" : "?") + "per_page=" + PER;
      url = proxied(proxy, withPer);
      headers["X-Canvas-Token"] = token;
      headers["X-Canvas-Base"] = base;
    } else {
      url = base + path + (path.includes("?") ? "&" : "?") + "per_page=" + PER;
      headers.Authorization = "Bearer " + token;
    }
    let res;
    try {
      res = await fetch(url, { headers });
    } catch (e) {
      const err = new Error("NETWORK");
      err.code = "CORS";
      throw err;
    }
    if (res.status === 401) throw new Error("401 — Canvas rejected that token. Generate a new one in Account → Settings.");
    if (res.status === 403) throw new Error("403 — That token can't read this course.");
    if (!res.ok) {
      const txt = (await res.text()).slice(0, 160);
      throw new Error(`Canvas error ${res.status}${txt ? " — " + txt : ""}`);
    }
    if (!parse) return res;
    const text = await res.text();
    try { return text ? JSON.parse(text) : null; } catch (e) { return text; }
  }

  async function all(path, auth) {
    let out = [];
    let next = path;
    for (let guard = 0; next && guard < 8; guard++) {
      const res = await request(next, auth, { parse: false });
      const data = await res.json();
      if (Array.isArray(data)) out = out.concat(data);
      else if (data) out.push(data);
      const link = res.headers.get("Link") || "";
      const m = /<([^>]+)>;\s*rel="next"/.exec(link);
      next = m ? m[1] : null;
    }
    return out;
  }

  const strip = (html) => {
    if (!html) return "";
    const d = document.createElement("div");
    d.innerHTML = html;
    d.querySelectorAll("script,style").forEach((n) => n.remove());
    return d.textContent.replace(/\s+/g, " ").trim();
  };

  async function test(auth) {
    const p = await request("/api/v1/users/self/profile", auth);
    return { name: p.short_name || p.name || "", id: p.id };
  }

  async function sync(auth, onProgress = () => {}) {
    const payload = { v: 1, base: auth.base, synced_at: new Date().toISOString(), profile: {}, courses: [], assignments: [], materials: [], announcements: [], quizzes: [] };

    const profile = await test(auth);
    payload.profile = profile;
    onProgress("Reading classes and grades…");

    const courses = await all("/api/v1/courses?enrollment_state=active&include[]=total_scores&include[]=teachers&include[]=term", auth);
    const list = courses.filter((c) => c && c.name && !c.access_restricted_by_date).slice(0, 8);

    list.forEach((c) => {
      const enr = (c.enrollments || [])[0] || {};
      const g = enr.grades || {};
      const t = (c.teachers || [])[0];
      payload.courses.push({
        id: c.id, name: c.name, course_code: c.course_code,
        teacher: t ? t.display_name : "", term: c.term ? c.term.name : "",
        score: typeof g.current_score === "number" ? g.current_score : null,
        letter: g.current_grade || "", assignments: 0,
      });
    });

    let done = 0;
    for (const course of payload.courses) {
      done++;
      onProgress(`(${done}/${payload.courses.length}) ${course.name}`);
      const id = course.id;

      try {
        const assignments = await all(`/api/v1/courses/${id}/assignments?include[]=submission&order_by=due_at`, auth);
        assignments.forEach((a) => {
          if (!a || !a.name) return;
          const sub = a.submission || {};
          payload.assignments.push({
            id: a.id, course_id: id, name: a.name, due_at: a.due_at || null,
            points: typeof a.points_possible === "number" ? a.points_possible : null,
            score: typeof sub.score === "number" ? sub.score : null,
            submitted: !!(sub.submitted_at || sub.workflow_state === "graded" || sub.workflow_state === "submitted"),
            type: (a.submission_types && a.submission_types[0]) || "assignment",
            html_url: a.html_url, description: strip(a.description).slice(0, 1200),
          });
        });
        course.assignments = assignments.length;
      } catch (e) { console.warn("assignments", id, e.message); }

      try {
        const quizzes = await all(`/api/v1/courses/${id}/quizzes`, auth);
        quizzes.forEach((q) => {
          payload.quizzes.push({ course_id: id, title: q.title, due_at: q.due_at || null, points: q.points_possible });
          payload.assignments.push({ id: "quiz-" + q.id, course_id: id, name: q.title + " (quiz)", due_at: q.due_at || null, points: q.points_possible || null, score: null, submitted: false, type: "quiz", html_url: q.html_url });
        });
      } catch (e) {}

      try {
        const mods = await all(`/api/v1/courses/${id}/modules?include[]=items`, auth);
        mods.forEach((m) => (m.items || []).forEach((it) => {
          if (it.title) payload.materials.push({ id: `mod-${m.id}-${it.id}`, course_id: id, title: it.title, kind: it.type || "module", section: m.name, url: it.html_url || "", updated_at: m.updated_at, text: "" });
        }));
      } catch (e) {}

      try {
        const pages = await all(`/api/v1/courses/${id}/pages?sort=updated_at&order=desc`, auth);
        for (const pg of pages.slice(0, 12)) {
          let body = pg.body || "";
          if (!body && pg.url) {
            try { const full = await request(`/api/v1/courses/${id}/pages/${encodeURIComponent(pg.url)}`, auth); body = full.body || ""; } catch (e) {}
          }
          payload.materials.push({ id: `page-${id}-${pg.url}`, course_id: id, title: pg.title || "Untitled page", kind: "page", section: "Pages", url: pg.html_url || "", updated_at: pg.updated_at, text: strip(body).slice(0, 8000) });
        }
      } catch (e) {}

      try {
        const anns = await all(`/api/v1/courses/${id}/discussion_topics?only_announcements=true`, auth);
        anns.slice(0, 8).forEach((a) => payload.announcements.push({ course_id: id, title: a.title, posted_at: a.posted_at || a.created_at, body: strip(a.message).slice(0, 4000) }));
      } catch (e) {}

      try {
        const full = await request(`/api/v1/courses/${id}?include[]=syllabus`, auth);
        if (full && full.syllabus_body) payload.materials.push({ id: `syllabus-${id}`, course_id: id, title: "Syllabus", kind: "syllabus", section: "Syllabus", url: "", updated_at: full.updated_at, text: strip(full.syllabus_body).slice(0, 8000) });
      } catch (e) {}

      try {
        const files = await all(`/api/v1/courses/${id}/files?sort=updated_at&order=desc`, auth);
        files.slice(0, 25).forEach((f) => payload.materials.push({ id: `file-${f.id}`, course_id: id, title: f.display_name || f.filename, kind: "file", section: "Files", url: f.html_url || f.url || "", updated_at: f.updated_at, text: "" }));
      } catch (e) {}
    }

    return payload;
  }

  window.CanvasClient = { normalizeBase, test, sync, request };
})();
