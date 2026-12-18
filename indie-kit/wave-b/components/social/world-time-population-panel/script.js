(() => {
  'use strict';

  const P = 'ik-world-time-population-panel';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pad = (n) => String(n).padStart(2, '0');

  document.querySelectorAll('.' + P).forEach((root) => {
    const offset = parseFloat(root.dataset.ikOffset || '0') || 0;
    const time = root.querySelector('[data-ik-time]');
    const count = root.querySelector('[data-ik-count]');
    const hour = root.querySelector('.' + P + '__hand--hour');
    const min = root.querySelector('.' + P + '__hand--min');
    const sec = root.querySelector('.' + P + '__hand--sec');
    let population = parseInt(root.dataset.ikPopulation || '0', 10) || 0;
    let ticks = 0;
    let timer = 0;

    const turn = (el, deg) => {
      if (el) el.setAttribute('transform', 'rotate(' + deg.toFixed(2) + ' 100 100)');
    };

    const tick = () => {
      const t = new Date(Date.now() + offset * 3600000);
      const h = t.getUTCHours();
      const m = t.getUTCMinutes();
      const s = t.getUTCSeconds();
      turn(hour, (h % 12) * 30 + m * 0.5);
      turn(min, m * 6 + s * 0.1);
      // With reduced motion the second hand is hidden and left still.
      if (!reduce.matches) turn(sec, s * 6);
      if (time) time.textContent = (h % 12 || 12) + ':' + pad(m) + ':' + pad(s) + (h < 12 ? ' am' : ' pm');
      ticks += 1;
      if (count && ticks % 7 === 0 && Math.random() < 0.5) {
        population += 1;
        count.textContent = population.toLocaleString('en-GB');
      }
    };

    const start = () => {
      if (timer) return;
      tick();
      timer = window.setInterval(tick, 1000);
    };

    const stop = () => {
      window.clearInterval(timer);
      timer = 0;
    };

    if (count) count.textContent = population.toLocaleString('en-GB');
    start();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else start();
    });
  });
})();
