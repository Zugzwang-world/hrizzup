(() => {
  'use strict';
  document.querySelectorAll('.ik-bestiary-specimen-tag').forEach((root) => {
    const btn = root.querySelector('.ik-bestiary-specimen-tag__spot');
    const out = root.querySelector('.ik-bestiary-specimen-tag__count b');
    if (!btn || !out) return;
    const key = 'ik:bestiary-specimen-tag:' + (root.getAttribute('data-ik-id') || 'entry');
    const base = parseInt(out.textContent, 10) || 0;
    let seen = false;
    try { seen = localStorage.getItem(key) === '1'; } catch (e) { seen = false; }
    const render = () => {
      out.textContent = String(base + (seen ? 1 : 0));
      if (seen) { btn.disabled = true; btn.textContent = 'Sighting logged'; }
    };
    btn.addEventListener('click', () => {
      seen = true;
      try { localStorage.setItem(key, '1'); } catch (e) { /* storage unavailable */ }
      render();
    });
    render();
  });
})();
