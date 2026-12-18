(() => {
  'use strict';
  const KEY = 'ik:search-filter-list';

  document.querySelectorAll('.ik-search-filter-list').forEach((root) => {
    const input = root.querySelector('.ik-search-filter-list__input');
    const chips = [...root.querySelectorAll('.ik-search-filter-list__chip')];
    const cards = [...root.querySelectorAll('.ik-search-filter-list__card')];
    const count = root.querySelector('.ik-search-filter-list__count');
    const empty = root.querySelector('.ik-search-filter-list__empty');
    const form = root.querySelector('.ik-search-filter-list__controls');
    if (!input || !cards.length) return;

    // Keep the original text so highlights can be redrawn from scratch.
    const plain = cards.map((card) => card.innerHTML);
    const words = cards.map((card) => card.textContent.toLowerCase());
    let kind = 'all';

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && typeof saved.kind === 'string') kind = saved.kind;
      if (saved && typeof saved.q === 'string') input.value = saved.q;
    } catch (err) { /* private mode: carry on without memory */ }

    const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const highlight = (card, i, q) => {
      card.innerHTML = plain[i];
      if (!q) return;
      const re = new RegExp('(' + escapeRe(q) + ')', 'gi');
      card.querySelectorAll('b, i').forEach((el) => {
        el.innerHTML = el.textContent
          .replace(/&/g, '&amp;').replace(/</g, '&lt;')
          .replace(re, '<mark>$1</mark>');
      });
    };

    const apply = () => {
      const q = input.value.trim();
      const ql = q.toLowerCase();
      let shown = 0;
      cards.forEach((card, i) => {
        const okKind = kind === 'all' || card.dataset.ikKind === kind;
        const okText = !ql || words[i].includes(ql);
        const show = okKind && okText;
        card.hidden = !show;
        if (show) { shown += 1; highlight(card, i, q); }
      });
      chips.forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.ikFilter === kind)));
      count.textContent = shown === cards.length
        ? 'Showing all ' + cards.length + ' zines.'
        : 'Showing ' + shown + ' of ' + cards.length + ' zines.';
      empty.hidden = shown !== 0;
      try { localStorage.setItem(KEY, JSON.stringify({ kind, q: input.value })); } catch (err) { /* ignore */ }
    };

    input.addEventListener('input', apply);
    chips.forEach((chip) => chip.addEventListener('click', () => { kind = chip.dataset.ikFilter; apply(); }));
    form.addEventListener('reset', () => {
      kind = 'all';
      window.setTimeout(() => { input.value = ''; apply(); input.focus(); }, 0);
    });
    apply();
  });
})();
