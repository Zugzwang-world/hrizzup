(() => {
  'use strict';
  const P = 'ik-click-grid-region-map';
  const COLS = 'ABCDEF';

  document.querySelectorAll('.' + P).forEach((root) => {
    const cells = [...root.querySelectorAll('.' + P + '__cell')];
    const zoom = root.querySelector('.' + P + '__zoom');
    const page = root.querySelector('.' + P + '__page');
    const ref = page.querySelector('[data-ik-ref]');
    const name = page.querySelector('[data-ik-name]');
    const note = page.querySelector('[data-ik-note]');
    const prev = root.querySelector('.' + P + '__prev');
    const next = root.querySelector('.' + P + '__next');
    if (!cells.length || !zoom) return;
    const cols = Math.max(...cells.map((c) => Number(c.dataset.ikCol))) + 1;
    const rows = Math.max(...cells.map((c) => Number(c.dataset.ikRow))) + 1;
    let index = 0;

    // Corner labels on every square, from its column and row.
    cells.forEach((c) => { c.dataset.ikRef = COLS[Number(c.dataset.ikCol)] + (Number(c.dataset.ikRow) + 1); });

    const select = (i, focus) => {
      index = (i + cells.length) % cells.length;
      cells.forEach((c, n) => c.setAttribute('aria-pressed', n === index ? 'true' : 'false'));
      const c = cells[index];
      const col = Number(c.dataset.ikCol);
      const row = Number(c.dataset.ikRow);
      const w = 600 / cols;
      const h = 400 / rows;
      zoom.setAttribute('viewBox', `${col * w} ${row * h} ${w} ${h}`);
      if (ref) ref.textContent = c.dataset.ikRef;
      if (name) name.textContent = c.dataset.ikTitle || '';
      if (note) note.textContent = c.dataset.ikNote || '';
      if (focus) c.focus();
    };

    cells.forEach((c, n) => {
      c.addEventListener('click', () => select(n));
      c.addEventListener('keydown', (e) => {
        const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key];
        if (!d) return;
        const target = n + d;
        if (target < 0 || target >= cells.length) return;
        if ((e.key === 'ArrowLeft' && n % cols === 0) || (e.key === 'ArrowRight' && n % cols === cols - 1)) return;
        e.preventDefault();
        select(target, true);
      });
    });
    if (prev) prev.addEventListener('click', () => select(index - 1));
    if (next) next.addEventListener('click', () => select(index + 1));

    const start = cells.findIndex((c) => c.dataset.ikRef === 'C2');
    select(start < 0 ? 0 : start);
  });
})();
