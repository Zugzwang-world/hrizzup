(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-blue-screen-error').forEach((root) => {
    const out = root.querySelector('[data-ik-dump]');
    const restart = root.querySelector('[data-ik-restart]');
    if (!out) return;
    const speed = parseInt(root.dataset.ikSpeed, 10) || 90;
    let pct = 0;
    let timer = 0;

    const paint = () => {
      out.textContent = pct >= 100
        ? 'Physical memory dump complete. Contact your webmaster, or just go home.'
        : `Dumping physical memory to disk: ${String(pct).padStart(2, '0')}%`;
    };

    const stop = () => { clearInterval(timer); timer = 0; };
    const run = () => {
      stop();
      pct = 0;
      if (reduce) { pct = 100; paint(); return; }
      paint();
      // Cheap: one tick every ~90ms, gone after 100%.
      timer = setInterval(() => {
        pct = Math.min(100, pct + 1 + Math.floor(Math.random() * 3));
        paint();
        if (pct >= 100) stop();
      }, speed);
    };

    if (restart) restart.addEventListener('click', run);
    // Pause the count when the tab is hidden.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else if (pct < 100 && !reduce) {
        timer = setInterval(() => {
          pct = Math.min(100, pct + 1 + Math.floor(Math.random() * 3));
          paint();
          if (pct >= 100) stop();
        }, speed);
      }
    });
    // "Press Enter" really does go home: the first link.
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.target.closest('button, a')) return;
      const home = root.querySelector('a.ik-blue-screen-error__key');
      if (home) home.click();
    });
    run();
  });
})();
