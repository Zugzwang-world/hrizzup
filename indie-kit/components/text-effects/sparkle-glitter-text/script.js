(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-sparkle-glitter-text').forEach((root) => {
    const all = [...root.querySelectorAll('.ik-sparkle-glitter-text__words')];
    const words = all[0];
    const btn = root.querySelector('.ik-sparkle-glitter-text__btn');
    if (!words) return;

    const rate = Math.max(120, parseInt(root.dataset.ikRate, 10) || 260);
    const max = Math.max(1, parseInt(root.dataset.ikMax, 10) || 14);
    let timer = 0;
    let visible = true;
    let live = 0;

    const spawn = () => {
      if (live >= max) return;
      const star = document.createElement('span');
      star.className = 'ik-sparkle-glitter-text__star';
      star.setAttribute('aria-hidden', 'true');
      star.style.left = (Math.random() * 100).toFixed(1) + '%';
      star.style.top = (10 + Math.random() * 80).toFixed(1) + '%';
      star.style.setProperty('--ik-s', (8 + Math.random() * 14).toFixed(0) + 'px');
      all[Math.floor(Math.random() * all.length)].appendChild(star);
      live += 1;
      const done = () => {
        star.remove();
        live -= 1;
      };
      if (reduced.matches) {
        window.setTimeout(done, 1500);
      } else {
        star.addEventListener('animationend', done);
      }
    };

    const start = () => {
      if (timer || reduced.matches || !visible || document.hidden) return;
      timer = window.setInterval(spawn, rate);
    };
    const stop = () => {
      window.clearInterval(timer);
      timer = 0;
    };

    if (reduced.matches) {
      // A few still stars so the idea reads without motion.
      for (let n = 0; n < 5; n += 1) spawn();
    } else {
      start();
    }

    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible) start();
        else stop();
      }).observe(root);
    }

    if (btn) {
      btn.addEventListener('click', () => {
        const burst = reduced.matches ? 3 : Math.min(12, max);
        for (let n = 0; n < burst; n += 1) window.setTimeout(spawn, n * 60);
      });
    }
  });
})();
