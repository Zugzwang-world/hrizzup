(() => {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-reef-party-two-column').forEach((root, index) => {
    // Wave counter: a starting number plus this visitor's own waves, kept on this device.
    const btn = root.querySelector('.ik-reef-party-two-column__wave-btn');
    const out = root.querySelector('.ik-reef-party-two-column__wave-count');
    const key = 'ik:reef-party-two-column:waves:' + (root.id || index);
    const start = parseInt(root.getAttribute('data-ik-start') || '0', 10) || 0;
    let mine = 0;
    try { mine = parseInt(localStorage.getItem(key) || '0', 10) || 0; } catch (e) { mine = 0; }
    const render = () => { if (out) out.textContent = String(start + mine); };
    render();
    if (btn) {
      btn.addEventListener('click', () => {
        mine += 1;
        try { localStorage.setItem(key, String(mine)); } catch (e) { /* storage unavailable */ }
        render();
        if (!reduce.matches) {
          btn.classList.remove('ik-reef-party-two-column__wave-btn--waving');
          void btn.offsetWidth;
          btn.classList.add('ik-reef-party-two-column__wave-btn--waving');
        }
      });
    }

    // Tide log: older entries fold away behind a toggle.
    const toggle = root.querySelector('.ik-reef-party-two-column__more');
    const older = root.querySelectorAll('.ik-reef-party-two-column__entry--older');
    if (toggle && older.length) {
      const set = (open) => {
        older.forEach((el) => { el.hidden = !open; });
        toggle.setAttribute('aria-expanded', String(open));
        toggle.textContent = open ? 'hide the older tides' : 'show older tides (' + older.length + ')';
      };
      set(false);
      toggle.addEventListener('click', () => set(toggle.getAttribute('aria-expanded') !== 'true'));
    }
  });
})();
