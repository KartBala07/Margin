/* Flashcards */
(function () {
  "use strict";
  const S = window.Store;
  const { esc, pct } = window.App;

  let sess = null;

  const deckName = (deck) => {
    if (deck === "apush") return "AP United States History";
    if (deck === "calc") return "Calculus BC";
    if (deck.startsWith("course:")) {
      const id = deck.split(":")[1];
      if (id === "0") return "Cards from my notes";
      const c = S.courseById(id);
      return c ? c.name : "Course deck";
    }
    return "All cards";
  };

  function decks() {
    const list = [
      { key: "apush", label: "APUSH terms", n: S.cardDeck("apush").length },
      { key: "calc", label: "Calc BC formulas", n: S.cardDeck("calc").length },
    ];
    (S.db.canvas.courses || []).forEach((c) => {
      const n = S.cardDeck("course:" + c.id).length;
      if (n) list.push({ key: "course:" + c.id, label: c.name, n });
    });
    if (S.cardDeck("course:0").length) list.push({ key: "course:0", label: "My notes", n: S.cardDeck("course:0").length });
    return list;
  }

  function build(deck) {
    const all = deck === "all" ? [...S.cardDeck("apush"), ...S.cardDeck("calc")] : S.cardDeck(deck);
    const now = Date.now();
    const due = all.filter((c) => { const st = S.db.cards[c.id]; return !st || st.due <= now; });
    const rest = all.filter((c) => !due.includes(c));
    return { deck, queue: [...S.shuffle(due), ...S.shuffle(rest).slice(0, 12)], i: 0, flipped: false, known: 0, again: 0 };
  }

  function render(p) {
    const deck = p.deck || "apush";
    if (!sess || sess.deck !== deck) sess = build(deck);
    const cards = sess.queue;
    const c = cards[sess.i];
    const list = decks();

    if (!c) {
      return { html: `<div class="flash-wrap">
        <div class="empty"><h3>Deck finished</h3><p>${sess.known} known · ${sess.again} to repeat.</p>
        <div style="margin-top:16px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
          <button class="btn primary" data-act="restart">Go again</button>
          <a class="btn ghost" href="#/notes">Build cards from Canvas</a></div></div></div>`, init: bind };
    }

    const st = S.cardState(c.id);
    return { html: `<div class="flash-wrap">
      <div class="section-head" style="margin-top:0">
        <div><h2>${esc(deckName(deck))}</h2><p>${cards.length} cards in this pass</p></div>
        <span class="tag">${sess.i + 1} / ${cards.length}</span>
      </div>
      <div class="deck-grid">
        ${list.map((d) => `<button class="deck" data-deck="${d.key}" aria-pressed="${d.key === deck}"><b>${esc(d.label)}</b><span>${d.n} cards</span></button>`).join("")}
      </div>
      <div class="card-progress"><span>CARD ${sess.i + 1}</span><span>${st.n ? `seen ${st.n}× · ${pct(st.ok / st.n)}` : "new"}</span></div>
      <div class="flash ${sess.flipped ? "flipped" : ""}" data-act="flip" tabindex="0" role="button" aria-label="Flip card">
        <div class="flash-inner">
          <div class="face"><span class="kicker">${esc(c.section || "Term")}</span><div class="body"><div>${c.front}</div></div><span class="hint">click or press space to flip</span></div>
          <div class="face back"><span class="kicker">Answer</span><div class="body small"><div>${c.back}</div></div><span class="hint">${esc(c.source || "")}</span></div>
        </div>
      </div>
      <div class="flash-actions">
        <button class="btn" data-act="again">Again <kbd>1</kbd></button>
        <button class="btn primary" data-act="know">Got it <kbd>2</kbd></button>
      </div>
    </div>`, init: bind };
  }

  function bind(root) {
    root.onclick = (e) => {
      const deckBtn = e.target.closest("[data-deck]");
      const act = e.target.closest("[data-act]")?.dataset.act;
      if (deckBtn) { sess = build(deckBtn.dataset.deck); window.location.hash = `#/cards?deck=${deckBtn.dataset.deck}`; window.App.render(); return; }
      if (act === "flip") { sess.flipped = !sess.flipped; window.App.render(); }
      if (act === "know") rate(true);
      if (act === "again") rate(false);
      if (act === "restart") { sess = build(sess.deck); window.App.render(); }
    };
    document.onkeydown = (e) => {
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); sess.flipped = !sess.flipped; window.App.render(); }
      if (e.key === "1") rate(false);
      if (e.key === "2") rate(true);
    };
  }

  function rate(known) {
    const c = sess.queue[sess.i];
    if (!c) return;
    S.rateCard(c.id, known);
    if (known) sess.known++; else sess.again++;
    sess.i++;
    sess.flipped = false;
    window.App.render();
  }

  window.Views = window.Views || {};
  window.Views.cards = render;
})();
