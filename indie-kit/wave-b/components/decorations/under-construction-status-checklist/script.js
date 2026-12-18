(() => {
  'use strict';
  const P = 'ik-under-construction-status-checklist__';
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-under-construction-status-checklist').forEach((root) => {
    const items = Array.from(root.querySelectorAll('.' + P + 'item'));
    const done = items.filter((li) => li.getAttribute('data-ik-done') === 'true').length;
    const pct = items.length ? Math.round((done / items.length) * 100) : 0;

    const meter = root.querySelector('.' + P + 'meter');
    const fill = root.querySelector('.' + P + 'fill');
    const num = root.querySelector('.' + P + 'done-num');
    const total = root.querySelector('.' + P + 'total');
    if (num) num.textContent = String(done);
    if (total) total.textContent = String(items.length);
    if (meter) meter.setAttribute('aria-valuenow', String(pct));
    if (fill) {
      if (calm) {
        fill.style.width = pct + '%';
      } else {
        // Let the bar grow in from empty once the page has painted.
        requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = pct + '%'; }));
      }
    }

    const toggle = root.querySelector('.' + P + 'toggle');
    if (toggle) {
      toggle.addEventListener('click', () => {
        const hiding = toggle.getAttribute('aria-pressed') !== 'true';
        toggle.setAttribute('aria-pressed', hiding ? 'true' : 'false');
        toggle.textContent = hiding ? 'show finished pages' : 'hide finished pages';
        items.forEach((li) => {
          li.hidden = hiding && li.getAttribute('data-ik-done') === 'true';
        });
      });
    }
  });
})();
