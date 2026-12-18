(() => {
  'use strict';

  document.querySelectorAll('.ik-rotating-header-lines').forEach((root) => {
    const list = root.querySelector('.ik-rotating-header-lines__lines');
    const lines = root.querySelectorAll('.ik-rotating-header-lines__line');
    const count = root.querySelector('[data-ik-count]');
    const toggle = root.querySelector('[data-ik-toggle]');
    const n = lines.length;
    if (!list || n < 2) return;

    const interval = Math.max(1200, parseInt(root.dataset.ikInterval, 10) || 3500);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let i = 0;
    let timer = 0;
    let paused = reduced.matches;
    let hovering = false;

    const show = (k) => {
      i = (k + n) % n;
      list.style.transform = 'translateY(' + (-100 * i / n) + '%)';
      lines.forEach((li, j) => { li.setAttribute('aria-hidden', j === i ? 'false' : 'true'); });
      if (count) count.textContent = (i + 1) + ' / ' + n;
    };
    const stop = () => { window.clearInterval(timer); timer = 0; };
    const run = () => {
      stop();
      if (!paused && !hovering && !document.hidden) timer = window.setInterval(() => show(i + 1), interval);
    };
    const setPaused = (p) => {
      paused = p;
      if (toggle) { toggle.textContent = p ? 'play' : 'pause'; toggle.setAttribute('aria-pressed', String(p)); }
      run();
    };

    show(0);
    setPaused(paused);
    root.querySelector('[data-ik-next]').addEventListener('click', () => { show(i + 1); run(); });
    root.querySelector('[data-ik-prev]').addEventListener('click', () => { show(i - 1); run(); });
    if (toggle) toggle.addEventListener('click', () => setPaused(!paused));
    root.addEventListener('pointerenter', () => { hovering = true; run(); });
    root.addEventListener('pointerleave', () => { hovering = false; run(); });
    document.addEventListener('visibilitychange', run);
  });
})();
