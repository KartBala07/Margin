# Margin

A personal workspace for school: Canvas-aware planning, notes, lecture capture, flashcards, and practice — in one dark, quiet interface.

Live: https://kartbala07.github.io/Margin/

## What it does

- **Today** — courses, grades, what's due, and three things worth doing next.
- **Planner** — Canvas deadlines and your own tasks in a week view.
- **Notes** — Notion-style writing (Markdown-lite, autosaved) plus study kits generated from teacher pages, files, modules and announcements.
- **Lectures** — live transcription while recording; turn the transcript into notes and cards.
- **Practice / Exam** — 249 built-in APUSH and Calc BC questions, spaced repetition, timed sets, unit breakdowns.
- **Flashcards** — 78 built-in cards plus your own.
- **Progress** — accuracy by unit, 28-day activity, lowest Canvas scores.

## Connecting Canvas

No password and no API token to paste. Canvas doesn't allow browser apps to read its API cross-origin, so the sync runs inside your own Canvas tab:

1. Open **Canvas** in Settings (`#/connect`).
2. Drag the **Sync Canvas →** button to your bookmarks bar.
3. On any Canvas page, click the bookmark. A panel appears while it reads your courses and materials, then Margin fills in.

The sync reads, but never writes: courses and grades, assignments and quizzes, pages, files, modules, syllabus, announcements. Everything is stored in your browser's localStorage; nothing is uploaded to a server.

## AI features (optional)

Study kits, lecture notes and generated questions work offline with extractive summarization. For real summaries and question generation, add any OpenAI-compatible endpoint in **Settings** (OpenRouter, OpenAI, or a local oMLX / Ollama server). The key stays in localStorage.

## Run locally

```bash
python3 -m http.server 8893
# http://127.0.0.1:8893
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
