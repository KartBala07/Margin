/* AI helpers — OpenAI-compatible endpoints, with a local fallback that needs no key. */
(function () {
  "use strict";
  const S = window.Store;

  function cfg() {
    const a = (S.db.settings.ai || {});
    return { base: (a.base || "").trim(), key: (a.key || "").trim(), model: (a.model || "").trim() };
  }
  const PRESETS = {
    omlx: { label: "oMLX (local)", base: "http://127.0.0.1:8000/v1", model: "" },
    ollama: { label: "Ollama (local)", base: "http://127.0.0.1:11434/v1", model: "llama3.2" },
    lmstudio: { label: "LM Studio (local)", base: "http://127.0.0.1:1234/v1", model: "" },
    openrouter: { label: "OpenRouter", base: "https://openrouter.ai/api/v1", model: "meta-llama/llama-3.3-70b-instruct:free" },
  };

  async function listModels(override) {
    const c = Object.assign(cfg(), override || {});
    if (!c.base) throw new Error("Add a base URL first.");
    let res;
    try {
      res = await fetch(baseUrl(c.base) + "/models", { headers: c.key ? { Authorization: "Bearer " + c.key } : {} });
    } catch (e) {
      throw new Error("Couldn't reach " + c.base + ". Start your local model server (oMLX, Ollama or LM Studio), then try again.");
    }
    if (!res.ok) throw new Error(`Model list failed (${res.status}) — check the base URL.`);
    const data = await res.json();
    return (data.data || data.models || []).map((m) => m.id || m.name).filter(Boolean);
  }

  const ready = () => {
    const c = cfg();
    return !!(c.base && c.model && (c.key || /localhost|127\.0\.0\.1/.test(c.base)));
  };

  function baseUrl(b) {
    let u = b.replace(/\/+$/, "");
    if (!/\/v\d+$/.test(u) && !/\/api$/.test(u)) u += "/v1";
    return u;
  }

  async function chat(messages, { json = false, temperature = 0.3, maxTokens = 1800 } = {}) {
    const c = cfg();
    if (!ready()) throw new Error("No AI model configured. Add one in Settings, or use the offline generator.");
    let res;
    try {
      res = await fetch(baseUrl(c.base) + "/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(c.key ? { Authorization: "Bearer " + c.key } : {}) },
        body: JSON.stringify({
          model: c.model,
          messages,
          temperature,
          max_tokens: maxTokens,
          ...(json ? { response_format: { type: "json_object" } } : {}),
        }),
      });
    } catch (e) {
      throw new Error("Couldn't reach " + c.base + ". Start the local model server, or open this page from http://127.0.0.1:8788.");
    }
    if (!res.ok) throw new Error(`Model error ${res.status}: ${(await res.text()).slice(0, 160)}`);
    const data = await res.json();
    return data.choices?.[0]?.message?.content || "";
  }

  const STOP = new Set("the a an and or but if then than that this these those of in on at to for from with by as is are was were be been being it its their there they we you your i he she his her them our not no so such can could would should may might will do does did have has had about into over under more most less least very also just only any all each other some what which who whom whose when where why how".split(" "));

  function sentences(text) {
    return (text || "")
      .replace(/\s+/g, " ")
      .split(/(?<=[.!?])\s+(?=[A-Z0-9“"])/)
      .map((s) => s.trim())
      .filter((s) => s.length > 40 && s.length < 400);
  }

  function keyTerms(text, limit = 12) {
    const freq = new Map();
    const words = (text || "").match(/\b[A-Za-z][A-Za-z'’\-]{3,}\b/g) || [];
    words.forEach((w) => {
      const k = w.toLowerCase();
      if (STOP.has(k)) return;
      freq.set(k, (freq.get(k) || 0) + 1);
    });
    const phrases = (text || "").match(/\b([A-Z][a-z]+(?:\s+(?:of|the|and|v\.|War|Act|Plan|Party|Doctrine|Amendment|Court|Rights))?\s+[A-Z][a-z]+)\b/g) || [];
    const pCount = new Map();
    phrases.forEach((p) => pCount.set(p, (pCount.get(p) || 0) + 1));
    const ranked = [...pCount.entries()].filter(([p]) => p.split(" ").length >= 2).sort((a, b) => b[1] - a[1]).slice(0, limit).map(([p]) => p);
    if (ranked.length < limit) {
      [...freq.entries()].sort((a, b) => b[1] - a[1]).forEach(([w]) => {
        if (ranked.length >= limit) return;
        const cap = w[0].toUpperCase() + w.slice(1);
        if (!ranked.some((r) => r.toLowerCase().includes(w))) ranked.push(cap);
      });
    }
    return ranked.slice(0, limit);
  }

  function localKit(course, materials, announcements) {
    const text = [
      ...materials.map((m) => `${m.title}. ${m.text || ""}`),
      ...announcements.map((a) => `${a.title}. ${a.body || ""}`),
    ].join(" ");
    const sents = sentences(text);
    const freq = new Map();
    (text.match(/\b[a-z]{4,}\b/g) || []).forEach((w) => { if (!STOP.has(w)) freq.set(w, (freq.get(w) || 0) + 1); });
    const scored = sents.map((s, i) => {
      const ws = (s.toLowerCase().match(/\b[a-z]{4,}\b/g) || []).filter((w) => !STOP.has(w));
      const score = ws.reduce((sum, w) => sum + Math.log(1 + (freq.get(w) || 0)), 0) / Math.sqrt(ws.length + 3) + (i < 3 ? 0.6 : 0);
      return { s, score, i };
    }).sort((a, b) => b.score - a.score).slice(0, 10).sort((a, b) => a.i - b.i);

    const terms = keyTerms(text, 14).map((t) => {
      const hit = sents.find((s) => s.toLowerCase().includes(t.toLowerCase())) || "";
      return { term: t, def: hit.slice(0, 220) || "Mentioned in your course materials." };
    });

    const cards = terms.map((t) => ({ front: t.term, back: t.def }));
    const outline = [];
    materials.slice(0, 6).forEach((m) => {
      const first = sentences(m.text || "")[0];
      if (first) outline.push({ h: m.title, p: first });
    });

    return {
      summary: scored.slice(0, 4).map((x) => x.s).join(" ") || `Materials for ${course.name}.`,
      outline,
      terms,
      cards,
      questions: [],
      offline: true,
    };
  }

  function parseJson(raw) {
    if (!raw) return null;
    const cleaned = raw.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start === -1 || end === -1) return null;
    try { return JSON.parse(cleaned.slice(start, end + 1)); } catch (e) { return null; }
  }

  function slim(materials, announcements) {
    return {
      materials: materials.slice(0, 18).map((m) => ({ title: m.title, kind: m.kind, text: (m.text || "").slice(0, 2500) })),
      announcements: announcements.slice(0, 8).map((a) => ({ title: a.title, body: (a.body || "").slice(0, 1200) })),
    };
  }

  async function kit(course, materials, announcements) {
    if (!ready()) return localKit(course, materials, announcements);
    const input = slim(materials, announcements);
    const prompt = `You are building a study kit for a high school student in the course "${course.name}".
Use ONLY the teacher materials and announcements below. Be specific and accurate; never invent facts, dates, or formulas that are not supported.

Return strict JSON with this shape:
{
 "summary": "one tight paragraph, 90-140 words, on what this course's exam will cover",
 "outline": [{"h": "section title", "p": "two-sentence explanation"}],
 "terms": [{"term": "name", "def": "one-sentence definition"}],
 "cards": [{"front": "term or prompt", "back": "answer"}],
 "questions": [{"s": "multiple-choice question text", "o": ["A text","B text","C text","D text"], "a": 0, "why": "why the answer is right and the others are wrong"}]
}
Rules: 4-8 outline sections; 10-16 terms; 14-20 cards; 8-12 questions with exactly 4 options and one correct index. Vary difficulty. No markdown inside strings.

MATERIALS: ${JSON.stringify(input.materials)}
ANNOUNCEMENTS: ${JSON.stringify(input.announcements)}`;
    const raw = await chat([
      { role: "system", content: "You write precise, exam-focused study material for high school students. Output valid JSON only." },
      { role: "user", content: prompt },
    ], { json: true, temperature: 0.2, maxTokens: 3200 });
    const data = parseJson(raw);
    if (!data) throw new Error("The model didn't return usable JSON. Try again or use the offline generator.");
    return data;
  }

  async function lectureNotes(title, transcript, courseName) {
    if (!ready()) {
      const kit = localKit({ name: courseName || title }, [{ title, text: transcript }], []);
      return kit;
    }
    const prompt = `Turn this lecture transcript into study material for "${courseName || title}". Use only what the transcript supports.
Return strict JSON: {"summary": "80-120 words", "outline":[{"h":"","p":""}], "terms":[{"term":"","def":""}], "cards":[{"front":"","back":""}], "questions":[{"s":"","o":["","","",""],"a":0,"why":""}]}
10-16 cards, 6-10 questions, 5-8 outline sections. Transcript may contain transcription errors — correct obvious ones, do not invent.
TRANSCRIPT: ${transcript.slice(0, 12000)}`;
    const raw = await chat([{ role: "system", content: "You are a precise note-taker. Output valid JSON only." }, { role: "user", content: prompt }], { json: true, temperature: 0.2, maxTokens: 3000 });
    const data = parseJson(raw);
    if (!data) throw new Error("The model didn't return usable JSON.");
    return data;
  }

  function persist(courseId, title, kitData, source) {
    const stamp = Date.now();
    const deck = "course:" + courseId;
    const cards = (kitData.cards || []).map((c, i) => ({
      id: `g-card-${courseId}-${stamp}-${i}`, kind: "card", deck, front: c.front, back: c.back,
      source: title, created: stamp,
    }));
    const questions = (kitData.questions || []).map((q, i) => ({
      id: `g-q-${courseId}-${stamp}-${i}`, kind: "question", subject: "course", courseId,
      u: "g", s: q.s, o: q.o, a: typeof q.a === "number" ? q.a : 0, why: q.why || "",
      tags: [title.slice(0, 28)], generated: true,
    }));
    (S.db.generated = S.db.generated || []).push(...cards, ...questions);
    S.db.notes.unshift({
      id: "note-" + stamp, courseId, title, source, created: stamp,
      summary: kitData.summary || "", outline: kitData.outline || [], terms: kitData.terms || [],
      cards: cards.length, questions: questions.length, offline: !!kitData.offline,
    });
    S.save();
    return { cards: cards.length, questions: questions.length };
  }

  window.AI = { ready, chat, kit, lectureNotes, persist, localKit, cfg, listModels, PRESETS };
})();
