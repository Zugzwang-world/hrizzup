(() => {
  'use strict';
  const KEY = 'ik:neighbours-pipe-rows';
  const TRIED = 'ik-neighbours-pipe-rows__link--tried';

  document.querySelectorAll('.ik-neighbours-pipe-rows').forEach((root) => {
    const links = [...root.querySelectorAll('.ik-neighbours-pipe-rows__row a')];
    const count = root.querySelector('.ik-neighbours-pipe-rows__count');
    const total = root.querySelector('.ik-neighbours-pipe-rows__total');
    const reset = root.querySelector('.ik-neighbours-pipe-rows__reset');
    if (!links.length) return;

    let tried = [];
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (Array.isArray(saved)) tried = saved.filter((n) => Number.isInteger(n) && n >= 0 && n < links.length);
    } catch (err) { tried = []; }

    const paint = () => {
      links.forEach((a, i) => a.classList.toggle(TRIED, tried.includes(i)));
      if (count) count.textContent = String(tried.length);
      if (total) total.textContent = String(links.length);
    };
    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify(tried)); } catch (err) { /* private mode */ }
    };

    links.forEach((a, i) => a.addEventListener('click', (ev) => {
      ev.preventDefault(); // demo links go nowhere; a real page would just follow the link
      if (!tried.includes(i)) tried.push(i);
      save();
      paint();
    }));
    if (reset) reset.addEventListener('click', () => { tried = []; save(); paint(); });
    paint();
  });
})();
