(() => {
  'use strict';
  const KEY = 'ik:map-grid-hotspot-archive';
  document.querySelectorAll('.ik-map-grid-hotspot-archive').forEach((root) => {
    const P = 'ik-map-grid-hotspot-archive';
    const q = (s) => root.querySelector('.' + P + s);

    // Map squares: pick one, show its sheet.
    const cells = [...root.querySelectorAll('button.' + P + '__cell')];
    const title = q('__sheet-title');
    const body = q('__sheet-body');
    const open = q('__sheet-open');
    const pick = (cell) => {
      cells.forEach((c) => c.setAttribute('aria-pressed', String(c === cell)));
      const d = cell.dataset;
      title.textContent = `Sheet ${d.sheet}: ${d.name}`;
      body.innerHTML = '';
      const b = (n, t) => { const s = document.createElement('b'); s.textContent = n; body.append(s, ` ${t}`); };
      b(d.rail, 'railway maps, '); b(d.mine, 'mine plans, '); b(d.air, 'airfields.');
      open.hidden = false;
    };
    cells.forEach((cell) => cell.addEventListener('click', () => pick(cell)));
    // Show one sheet at rest so the panel never starts empty.
    const first = cells.find((c) => c.getAttribute('aria-pressed') === 'true') || cells[0];
    if (first) pick(first);

    // Search and kind filter.
    const input = q('__query');
    const rows = [...root.querySelectorAll('.' + P + '__pages li')];
    const none = q('__none');
    const kinds = [...root.querySelectorAll('.' + P + '__kind')];
    let kind = '';
    const apply = () => {
      const t = input.value.trim().toLowerCase();
      let shown = 0;
      rows.forEach((li) => {
        const ok = (!kind || li.dataset.kind === kind) && (!t || li.textContent.toLowerCase().includes(t));
        li.hidden = !ok;
        if (ok) shown += 1;
      });
      none.hidden = shown > 0;
    };
    input.addEventListener('input', apply);
    kinds.forEach((k) => k.addEventListener('click', () => {
      kind = k.dataset.kind;
      kinds.forEach((o) => o.setAttribute('aria-pressed', String(o === k)));
      apply();
    }));

    // Site age and a view count that only counts this browser.
    const since = parseInt(root.dataset.ikSince, 10) || 2004;
    const years = q('__years');
    if (years) years.textContent = String(Math.max(0, new Date().getFullYear() - since));
    const views = q('__views');
    if (views) {
      let n = 1;
      try { n = (parseInt(localStorage.getItem(KEY), 10) || 0) + 1; localStorage.setItem(KEY, String(n)); } catch (e) { /* private mode */ }
      views.textContent = String(n);
    }
  });
})();
