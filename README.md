# Margin

A personal workspace for school: Canvas-aware planning, notes, lecture capture, flashcards, and practice — in one dark, quiet interface.

Live: https://kartbala07.github.io/Margin/

Design pass guided by [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky (CC BY 4.0).

## What it does

- **Today** — courses, grades, what's due, and three things worth doing next.
- **Planner** — Canvas deadlines and your own tasks in a week view.
- **Grades & GPA** — weighted/unweighted GPA, per-class targets, category weights, projected grade, “what do I need on the final”, curve calculator.
- **Projects** — essays, labs and portfolios from Canvas plus your own tracked builds.
- **Notes** — Notion-style writing (Markdown-lite, autosaved) plus study kits generated from teacher pages, files, modules and announcements.
- **Lectures** — live transcription while recording; turn the transcript into notes and cards.
- **Practice / Exam** — 249 built-in APUSH and Calc BC questions, spaced repetition, timed sets, unit breakdowns.
- **Flashcards** — 78 built-in cards plus your own.
- **Progress** — accuracy by unit, 28-day activity, lowest Canvas scores.

## Connecting Canvas

Two ways, same data.

### 1. Access token (fastest)

In Margin → **Canvas** → **Access token**:

1. Canvas → **Account → Settings → New Access Token** (name it “Margin”).
2. Paste your Canvas URL (`djusd.instructure.com`) and the token.
3. Connect.

The token is stored only in this browser's localStorage and is sent only to Canvas (or your bridge). Canvas sends no CORS headers, so a **hosted** page can't call its API directly — use the local app, a Worker bridge, or tab sync.

Two ways around that:

- **Local bridge (recommended on your Mac):** run `node bridge.mjs` (or double-click **Start Margin Bridge.command**). It serves this site at `http://127.0.0.1:8788` and proxies `/api/canvas`. The hosted page detects the bridge automatically and fills in `http://127.0.0.1:8788`.
- **Hosted bridge:** deploy `proxy/worker.js` to a free Cloudflare Worker (or any proxy implementing the same contract) and paste its URL under **Advanced · bridge URL**.

### 2. Sync from a Canvas tab

No token or bridge: drag the **Sync Canvas →** bookmarklet to your bookmarks bar and click it while on Canvas. The sync runs inside your own Canvas tab and posts the data to this page.

## AI features (optional)

Study kits, lecture notes and generated questions work offline with extractive summarization. For real generation, add any OpenAI-compatible endpoint in **Settings** — presets for local oMLX (`127.0.0.1:8000/v1`), Ollama (`11434`) and LM Studio (`1234`), plus OpenRouter. Local models cost nothing and never leave your Mac; the key (if any) stays in localStorage. Local URLs only work from the local app, not a hosted https page.

## Run locally

```bash
node bridge.mjs          # site + Canvas proxy → http://127.0.0.1:8788
python3 -m http.server 8893   # static only, no token proxying
```

No build step. Everything is plain HTML/CSS/JS.

## Privacy

| Data | Where |
| --- | --- |
| Canvas courses, grades, materials | localStorage, this browser |
| Practice history, notes, tasks | localStorage, this browser |
| Lecture audio | IndexedDB, this browser |
| AI key | localStorage, this browser |
| Anything sent to a server | only your save/export requests |
