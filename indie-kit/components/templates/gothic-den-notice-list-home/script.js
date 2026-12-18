(() => {
  'use strict';
  const SLUG = 'gothic-den-notice-list-home';
  const RING = ['The Bone Orchard', 'Lanternfish', 'Ravenpost Den', 'Hex & Honey', 'Mothlight Zine'];

  document.querySelectorAll('.ik-' + SLUG).forEach((root) => {
    let i = 0;
    const name = root.querySelector('[data-ring-name]');
    root.querySelectorAll('[data-ring]').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      const k = a.dataset.ring;
      if (k === 'next') i = (i + 1) % RING.length;
      else if (k === 'prev') i = (i + RING.length - 1) % RING.length;
      else i = (i + 1 + Math.floor(Math.random() * (RING.length - 1))) % RING.length;
      name.textContent = RING[i];
    }));

    const calm = root.querySelector('[data-calm]');
    const msg = root.querySelector('[data-calm-msg]');
    try { if (localStorage.getItem('ik:' + SLUG) === '1') root.classList.add('ik-' + SLUG + '--calm'); } catch (e) { /* storage blocked */ }
    const sync = () => {
      const on = root.classList.contains('ik-' + SLUG + '--calm');
      calm.setAttribute('aria-pressed', String(on));
      msg.textContent = on ? '(calm is on, the candle is still)' : '(dims the glow and stills the candle)';
    };
    sync();
    calm.addEventListener('click', () => {
      const on = root.classList.toggle('ik-' + SLUG + '--calm');
      try { localStorage.setItem('ik:' + SLUG, on ? '1' : '0'); } catch (e) { /* storage blocked */ }
      sync();
    });
  });
})();
