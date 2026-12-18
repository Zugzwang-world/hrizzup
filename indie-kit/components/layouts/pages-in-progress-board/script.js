(() => {
  'use strict';
  const KEY = 'ik:pages-in-progress-board';

  document.querySelectorAll('.ik-pages-in-progress-board').forEach((root) => {
    const cards = [...root.querySelectorAll('[data-ik-card]')];
    const cols = [...root.querySelectorAll('[data-ik-col]')];
    const none = root.querySelector('[data-ik-none]');
    let voted = {};
    try { voted = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (err) { voted = {}; }

    cards.forEach((card, i) => {
      card.style.setProperty('--ik-fill', (card.dataset.ikPct || '0') + '%');
      const btn = card.querySelector('[data-ik-vote]');
      if (!btn) return;
      const n = btn.querySelector('[data-ik-n]');
      const base = parseInt(n.textContent, 10) || 0;
      const sync = () => {
        btn.setAttribute('aria-pressed', String(!!voted[i]));
        n.textContent = String(base + (voted[i] ? 1 : 0));
      };
      btn.addEventListener('click', () => {
        voted[i] = !voted[i];
        try { localStorage.setItem(KEY, JSON.stringify(voted)); } catch (err) { /* private mode */ }
        sync();
      });
      sync();
    });

    const find = root.querySelector('[data-ik-find]');
    find.addEventListener('input', () => {
      const term = find.value.trim().toLowerCase();
      let any = false;
      cards.forEach((card) => {
        const hit = !term || card.textContent.toLowerCase().includes(term);
        card.hidden = !hit;
        if (hit) any = true;
      });
      cols.forEach((c) => { c.hidden = !c.querySelector('[data-ik-card]:not([hidden])'); });
      none.hidden = any;
    });
  });
})();
