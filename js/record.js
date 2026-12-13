/* Lecture recorder — live transcript + notes/cards */
(function () {
  "use strict";
  const S = window.Store;
  const { esc } = window.App;

  const recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, mediaRec = null, chunks = [], stream = null;
  let started = 0, timer = null, finalText = "", interim = "";
  let busy = false, err = "";
  let current = null;

  /* ---- tiny IndexedDB store for audio ---- */
  function idb() {
    return new Promise((res, rej) => {
      const req = indexedDB.open("finals-audio", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("clips");
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    });
  }
  async function putClip(id, blob) {
    const db = await idb();
    return new Promise((res, rej) => {
      const tx = db.transaction("clips", "readwrite");
      tx.objectStore("clips").put(blob, id);
      tx.oncomplete = res; tx.onerror = () => rej(tx.error);
    });
  }
  async function getClip(id) {
    const db = await idb();
    return new Promise((res, rej) => {
      const tx = db.transaction("clips", "readonly");
      const r = tx.objectStore("clips").get(id);
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  }

  function fmt(s) { return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }

  function render(p) {
    if (p.view && p.view.startsWith("lecture:")) {
      const lec = (S.db.lectures || []).find((l) => l.id === p.view.slice(8));
      if (lec) return { html: lectureView(lec), init: bindLecture };
    }
    const courses = S.db.canvas.courses || [];
    const lectures = S.db.lectures || [];
    const recording = !!rec;

    return { html: `<div class="eyebrow">Record</div>
      <h1 style="margin:10px 0 8px">Capture the class.</h1>
      <p class="hero-sub">Live transcription while you record. When you stop, turn it into a summary, terms, flashcards and practice questions — or keep the raw transcript.</p>

      ${!recognition ? `<div class="panel" style="margin:24px 0;border-color:var(--tan-line)"><b>Live transcription isn't available in this browser.</b>
        <p class="muted" style="margin-top:6px">Chrome, Edge and Brave support it. You can still record audio and type notes.</p></div>` : ""}

      <div class="rec-grid">
        <div class="panel">
          <div class="rec-top">
            <button class="rec-btn ${recording ? "on" : ""}" id="recBtn" aria-label="${recording ? "Stop" : "Start"} recording">
              <span class="rec-dot"></span>
            </button>
            <div>
              <div class="num" style="font-size:28px" id="recClock">${recording ? fmt(Math.floor((Date.now() - started) / 1000)) : "0:00"}</div>
              <div class="mini" id="recStatus">${recording ? "Recording — speak normally" : "Tap to record"}</div>
            </div>
          </div>
          <div class="field" style="margin-top:20px">
            <label>Course</label>
            <select id="recCourse" class="select">${courses.length ? courses.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("") : `<option value="0">General</option>`}</select>
          </div>
          <div class="field">
            <label>Lecture title</label>
            <input type="text" id="recTitle" class="input" placeholder="e.g. Cold War containment — Period 8" />
          </div>
          <div class="field">
            <label>Transcript</label>
            <textarea id="recText" class="input" rows="9" placeholder="Live transcript appears here. You can edit it before building notes.">${esc(finalText + interim)}</textarea>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn primary" id="recBuild" ${busy ? "disabled" : ""}>${busy ? "Building notes…" : "Build notes & cards"}</button>
            <button class="btn" id="recSave">Save transcript</button>
            ${finalText ? `<button class="btn ghost" id="recClear">Clear</button>` : ""}
          </div>
          ${err ? `<p style="color:var(--bad);font-size:13px;margin-top:12px">${esc(err)}</p>` : ""}
        </div>

        <div class="panel">
          <h3 style="margin-bottom:12px">How to get a good transcript</h3>
          <ul class="plain">
            <li>Put the phone or laptop close to the speaker.</li>
            <li>Use one tab for recording — background noise is the enemy.</li>
            <li>Stop between topics so each recording maps to one lecture.</li>
            <li>Fix names and formulas in the transcript before generating notes.</li>
          </ul>
          <hr class="rule" />
          <h3 style="margin-bottom:10px">Model</h3>
          <p class="mini">${AI.ready() ? `Using <b>${esc(AI.cfg().model)}</b>` : "No AI model configured — notes will use offline extraction. Add one in Settings."}</p>
        </div>
      </div>

      <div class="section-head"><h2>Saved lectures</h2><p>${lectures.length} recorded</p></div>
      ${lectures.length ? `<div class="note-grid">${lectures.map((l) => `<div class="note-card">
        <span class="tag unit">${l.courseName ? esc(l.courseName) : "General"}</span>
        <b>${esc(l.title)}</b>
        <p>${esc((l.transcript || "").slice(0, 140))}…</p>
        <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
          <a class="btn sm" href="#/record?view=lecture:${l.id}">Open</a>
          <button class="btn sm ghost" data-play="${l.id}">Play audio</button>
        </div>
      </div>`).join("")}</div>` : `<div class="empty"><p>No recordings yet.</p></div>`}
      <audio id="player" style="width:100%;margin-top:16px" controls hidden></audio>
    `, init: bind };
  }

  function lectureView(l) {
    return `<div class="eyebrow">Lecture</div>
      <h1 style="margin:10px 0 8px">${esc(l.title)}</h1>
      <p class="mini" style="margin-bottom:22px">${new Date(l.created).toLocaleString()} · ${l.courseName ? esc(l.courseName) : "General"} · ${l.notesId ? "notes generated" : "no notes yet"}</p>
      <div class="breakdown">
        <div class="panel"><h3 style="margin-bottom:12px">Transcript</h3><p style="white-space:pre-wrap;font-size:14.5px;line-height:1.7;color:var(--fog-70)">${esc(l.transcript)}</p></div>
        <div class="panel">
          <h3 style="margin-bottom:12px">Actions</h3>
          <div style="display:flex;flex-direction:column;gap:8px">
            ${l.notesId ? `<a class="btn primary" href="#/notes?note=${l.notesId}">Open generated notes</a>` : `<button class="btn primary" data-make="${l.id}">Generate notes & cards</button>`}
            <button class="btn" data-play="${l.id}">Play audio</button>
            <button class="btn ghost" data-del="${l.id}">Delete lecture</button>
          </div>
          ${l.summary ? `<hr class="rule" /><h3 style="margin-bottom:8px">Summary</h3><p class="mini" style="line-height:1.6">${esc(l.summary)}</p>` : ""}
        </div>
      </div>
      <div style="margin-top:20px"><a class="btn ghost" href="#/record">← All recordings</a></div>`;
  }

  function bindLecture(root) {
    root.onclick = async (e) => {
      const play = e.target.closest("[data-play]")?.dataset.play;
      const del = e.target.closest("[data-del]")?.dataset.del;
      const make = e.target.closest("[data-make]")?.dataset.make;
      if (play) await playClip(play);
      if (del && confirm("Delete this lecture?")) {
        S.db.lectures = S.db.lectures.filter((l) => l.id !== del); S.save(); window.App.go("#/record");
      }
      if (make) await buildFor(make, root);
    };
  }

  async function playClip(id) {
    const blob = await getClip(id);
    const a = document.getElementById("player") || document.createElement("audio");
    if (!blob) return window.App.toast("Audio for that lecture isn't stored on this device.");
    a.src = URL.createObjectURL(blob);
    a.hidden = false;
    a.play();
  }

  function bind(root) {
    const btn = root.querySelector("#recBtn");
    if (btn) btn.onclick = () => (rec ? stopRec() : startRec());

    root.onclick = async (e) => {
      if (e.target.closest("#recSave")) saveTranscript(root);
      if (e.target.closest("#recBuild")) {
        const title = root.querySelector("#recTitle").value.trim() || "Untitled lecture";
        const text = root.querySelector("#recText").value.trim() || finalText;
        if (!text) return window.App.toast("Nothing to build from yet");
        const courseId = root.querySelector("#recCourse").value;
        await buildFrom(title, text, courseId, root);
      }
      if (e.target.closest("#recClear")) { finalText = ""; interim = ""; window.App.render(); }
      const play = e.target.closest("[data-play]")?.dataset.play;
      if (play) await playClip(play);
    };

    clearInterval(timer);
    if (rec) {
      timer = setInterval(() => {
        const el = document.getElementById("recClock");
        if (el) el.textContent = fmt(Math.floor((Date.now() - started) / 1000));
      }, 1000);
    }
    document.onkeydown = null;
  }

  async function startRec() {
    err = "";
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunks = [];
      mediaRec = new MediaRecorder(stream);
      mediaRec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      mediaRec.start(1000);
      current = { id: "lec-" + Date.now(), blob: null };

      finalText = "";
      interim = "";
      if (recognition) {
        rec = new recognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = "en-US";
        rec.onresult = (ev) => {
          interim = "";
          for (let i = ev.resultIndex; i < ev.results.length; i++) {
            const t = ev.results[i][0].transcript;
            if (ev.results[i].isFinal) finalText += t + " ";
            else interim += t;
          }
          const ta = document.getElementById("recText");
          if (ta) { ta.value = (finalText + interim).trim(); }
        };
        rec.onerror = (ev) => {
          if (ev.error === "not-allowed") err = "Microphone permission denied.";
        };
        rec.onend = () => { if (mediaRec && mediaRec.state === "recording") { try { rec.start(); } catch (e) {} } };
        rec.start();
      }
      started = Date.now();
      window.App.render();
    } catch (e) {
      err = "Microphone unavailable: " + e.message;
      window.App.render();
    }
  }

  async function stopRec() {
    if (rec) { try { rec.stop(); } catch (e) {} rec = null; }
    if (mediaRec && mediaRec.state !== "inactive") {
      mediaRec.onstop = async () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        if (current) { current.blob = blob; await putClip(current.id, blob); }
        if (stream) stream.getTracks().forEach((t) => t.stop());
      };
      mediaRec.stop();
    }
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null;
    window.App.render();
  }

  function saveTranscript(root) {
    const title = root.querySelector("#recTitle").value.trim() || "Untitled lecture";
    const text = root.querySelector("#recText").value.trim();
    if (!text) return window.App.toast("Nothing to save yet");
    const courseId = root.querySelector("#recCourse").value;
    const course = S.courseById(courseId);
    S.db.lectures.unshift({
      id: current ? current.id : "lec-" + Date.now(), title, courseId,
      courseName: course ? course.name : "General", created: Date.now(), transcript: text,
    });
    S.save(); window.App.render(); window.App.toast("Transcript saved");
  }

  async function buildFrom(title, text, courseId, root) {
    busy = true; err = "";
    root.querySelector("#recBuild").textContent = AI.ready() ? "Asking the model…" : "Extracting…";
    const course = S.courseById(courseId);
    try {
      const data = await AI.lectureNotes(title, text, course ? course.name : "General");
      const res = AI.persist(courseId, title, data, "Lecture recording");
      const note = S.db.notes[0];
      S.db.lectures.unshift({
        id: (current && current.id) || "lec-" + Date.now(), title, courseId,
        courseName: course ? course.name : "General", created: Date.now(),
        transcript: text, notesId: note.id, summary: data.summary || "",
      });
      S.save();
      busy = false;
      window.App.go(`#/record?view=lecture:${S.db.lectures[0].id}`);
      window.App.toast(`${res.cards} cards · ${res.questions} questions`);
    } catch (e) {
      busy = false; err = e.message || String(e);
      window.App.render();
    }
  }

  async function buildFor(id, root) {
    const l = S.db.lectures.find((x) => x.id === id);
    if (!l) return;
    try {
      const course = S.courseById(l.courseId);
      const data = await AI.lectureNotes(l.title, l.transcript, course ? course.name : "General");
      const note = { id: "note-" + Date.now(), courseId: l.courseId, title: l.title, source: "Lecture", created: Date.now(), summary: data.summary || "", outline: data.outline || [], terms: data.terms || [], cards: (data.cards || []).length, questions: (data.questions || []).length };
      AI.persist(l.courseId, l.title, data, "Lecture");
      l.notesId = S.db.notes[0].id; l.summary = data.summary || "";
      S.save(); window.App.render();
    } catch (e) {
      window.App.toast(e.message);
    }
  }

  window.Views = window.Views || {};
  window.Views.record = render;
})();
