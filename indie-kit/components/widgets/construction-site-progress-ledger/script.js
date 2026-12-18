(() => {
  'use strict';

  document.querySelectorAll('.ik-construction-site-progress-ledger').forEach((root) => {
    const list = root.querySelector('.ik-construction-site-progress-ledger__list');
    const items = [...root.querySelectorAll('.ik-construction-site-progress-ledger__item')];
    const original = items.slice();
    const chips = [...root.querySelectorAll('[data-ik-filter]')];
    const sortBtn = root.querySelector('[data-ik-sort]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let filter = 'all';
    let sorted = false;

    const pct = (li) => Math.max(0, Math.min(100, parseInt(li.dataset.ikPercent, 10) || 0));
    const state = (n) => (n >= 100 ? 'done' : n >= 70 ? 'nearly' : 'building');

    items.forEach((li) => {
      const n = pct(li);
      li.dataset.ikState = state(n);
      const label = li.querySelector('.ik-construction-site-progress-ledger__pct');
      const bar = li.querySelector('.ik-construction-site-progress-ledger__bar');
      const name = li.querySelector('.ik-construction-site-progress-ledger__name').textContent;
      label.textContent = `${n}%`;
      bar.setAttribute('aria-label', `${name} is ${n} percent built`);
    });

    // Paint empty bars first so the fill has somewhere to grow from.
    const grow = () => items.forEach((li) => {
      li.querySelector('.ik-construction-site-progress-ledger__fill').style.width = `${pct(li)}%`;
    });
    if (reduce) grow(); else requestAnimationFrame(() => requestAnimationFrame(grow));

    const render = () => {
      const order = sorted ? items.slice().sort((a, b) => pct(b) - pct(a)) : original;
      order.forEach((li) => list.appendChild(li));
      items.forEach((li) => {
        const s = li.dataset.ikState;
        li.hidden = !(filter === 'all' || (filter === 'building' && s === 'building') || (filter === 'nearly' && (s === 'nearly' || s === 'done')));
      });
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.ikFilter === filter)));
      sortBtn.setAttribute('aria-pressed', String(sorted));
      sortBtn.textContent = sorted ? 'Sort: back to site order' : 'Sort: most finished first';
    };

    chips.forEach((c) => c.addEventListener('click', () => { filter = c.dataset.ikFilter; render(); }));
    sortBtn.addEventListener('click', () => { sorted = !sorted; render(); });
    render();
  });
})();
