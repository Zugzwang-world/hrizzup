(() => {
  'use strict';
  const KEY = 'ik:artist-commission-adoptables-text-nav:reserved';
  document.querySelectorAll('.ik-artist-commission-adoptables-text-nav').forEach((root) => {
    const cards = Array.from(root.querySelectorAll('.ik-artist-commission-adoptables-text-nav__card:not(.ik-artist-commission-adoptables-text-nav__card--sold)'));
    const status = root.querySelector('.ik-artist-commission-adoptables-text-nav__reserved');
    let held = [];
    try { held = JSON.parse(localStorage.getItem(KEY)) || []; } catch (err) { held = []; }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(held)); } catch (err) { /* ignore */ } };
    const paint = () => {
      cards.forEach((c) => {
        const btn = c.querySelector('.ik-artist-commission-adoptables-text-nav__reserve');
        const on = held.includes(c.dataset.name);
        btn.setAttribute('aria-pressed', String(on));
        btn.textContent = on ? 'held for you' : 'reserve';
      });
      if (status) status.textContent = held.length ? 'Holding: ' + held.join(', ') : '';
    };
    cards.forEach((c) => {
      c.querySelector('.ik-artist-commission-adoptables-text-nav__reserve').addEventListener('click', () => {
        const n = c.dataset.name;
        held = held.includes(n) ? held.filter((x) => x !== n) : held.concat(n);
        save();
        paint();
      });
    });
    paint();
  });
})();
