(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-progress-bars-set').forEach((root) => {
    const track = root.querySelector('.ik-progress-bars-set__track');
    const fill = root.querySelector('.ik-progress-bars-set__fill');
    const pct = root.querySelector('.ik-progress-bars-set__pct');
    const again = root.querySelector('.ik-progress-bars-set__again');
    const mode = root.dataset.ikMode || 'steady';
    const speed = parseFloat(root.dataset.ikSpeed) || 8;
    let value = mode === 'drain' ? 100 : 0;
    let timer = 0;
    let step = 0;

    const paint = () => {
      const v = Math.max(0, Math.min(100, value));
      root.style.setProperty('--ik-value', `${v}%`);
      track.setAttribute('aria-valuenow', String(Math.round(v)));
      pct.textContent = mode === 'steps' ? `step ${step} of 5` : `${Math.round(v)}%`;
      if (mode === 'drain') {
        root.classList.toggle('is-low', v <= 50 && v > 20);
        root.classList.toggle('is-critical', v <= 20);
      }
    };

    const stop = () => { clearInterval(timer); timer = 0; };

    const run = () => {
      stop();
      if (mode === 'steps') {
        step = step >= 5 ? 1 : step + 1;
        value = step * 20;
        paint();
        again.textContent = step >= 5 ? 'start over' : 'next step';
        return;
      }
      value = mode === 'drain' ? 100 : 0;
      root.classList.remove('is-stuck');
      paint();
      // Under reduced motion a bar still reports progress, just in big jumps.
      const ms = reduced.matches ? 700 : 120;
      timer = setInterval(() => {
        if (mode === 'drain') {
          value -= speed * (0.4 + Math.random() * 1.2);
          if (value <= 0) { value = 0; stop(); again.textContent = 'boss defeated! again'; }
        } else if (mode === 'liar') {
          // Fast to 99, then crawls and never quite finishes.
          value += value < 90 ? speed * (0.6 + Math.random()) * (reduced.matches ? 3 : 1) : (99 - value) * 0.08;
          if (value >= 98.9) { value = 99; root.classList.add('is-stuck'); stop(); }
        } else {
          value += speed * (0.3 + Math.random() * 1.1) * (reduced.matches ? 3 : 1);
          if (value >= 100) { value = 100; stop(); }
        }
        paint();
      }, ms);
    };

    again.addEventListener('click', run);
    if (mode === 'steps') { step = 2; value = 40; paint(); again.textContent = 'next step'; } else run();
  });
})();
