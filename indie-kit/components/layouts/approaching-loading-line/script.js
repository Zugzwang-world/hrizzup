(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-approaching-loading-line').forEach((root) => {
    const text = root.querySelector('.ik-approaching-loading-line__text');
    const dots = root.querySelector('.ik-approaching-loading-line__dots');
    const small = root.querySelector('.ik-approaching-loading-line__small');
    const again = root.querySelector('.ik-approaching-loading-line__again');
    const count = root.querySelector('.ik-approaching-loading-line__count');
    const total = root.querySelector('.ik-approaching-loading-line__total');
    const pebbles = root.querySelector('.ik-approaching-loading-line__pebbles');
    if (!text || !dots || !again) return;

    const steps = Math.max(2, parseInt(root.dataset.ikSteps, 10) || 14);
    const tick = Math.max(300, parseInt(root.dataset.ikTick, 10) || 520);
    const hint = small ? small.textContent : '';
    let timer = null;
    let kicked = 0;
    if (total) total.textContent = String(steps);

    const setProgress = (n) => {
      root.style.setProperty('--ik-progress', String(n / steps));
      if (count) count.textContent = String(n);
      if (pebbles) pebbles.textContent = String(kicked);
    };

    const run = () => {
      clearInterval(timer);
      root.classList.remove('ik-approaching-loading-line--arrived');
      again.hidden = true;
      text.textContent = 'approaching';
      if (small) small.textContent = hint;
      let n = 0;
      kicked = 0;
      setProgress(0);
      // With reduced motion, show the dots and the walk in coarse jumps.
      const every = reduce.matches ? tick * 2 : tick;
      timer = setInterval(() => {
        n += 1;
        // Roughly every third step a pebble gets kicked; it is a long road.
        if (n % 3 === 1) kicked += 1;
        setProgress(n);
        dots.textContent = '.'.repeat((n % 3) + 1);
        if (n >= steps) {
          clearInterval(timer);
          root.classList.add('ik-approaching-loading-line--arrived');
          text.textContent = 'arrived';
          dots.textContent = '!';
          if (small) small.textContent = 'here is where the game would start.';
          again.hidden = false;
        }
      }, every);
    };

    again.addEventListener('click', () => { run(); });
    run();
  });
})();
