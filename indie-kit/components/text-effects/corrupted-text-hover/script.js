(() => {
  'use strict';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NOISE = '#%&@$?!*+=<>/\\|~^0123456789\u2591\u2592\u2593\u2588\u2584\u2580';
  const noiseChar = () => NOISE[Math.floor(Math.random() * NOISE.length)];

  document.querySelectorAll('.ik-corrupted-text-hover').forEach((root) => {
    const speed = Math.max(20, parseInt(root.dataset.ikSpeed, 10) || 45);
    const bar = root.querySelector('.ik-corrupted-text-hover__status');

    root.querySelectorAll('[data-ik-corrupt]').forEach((el) => {
      const original = el.textContent;
      let timer = 0;
      let level = 0; // how much of the text is garbled, 0 to 1

      // The visible text is garbled; screen readers keep the real words.
      el.setAttribute('aria-label', original);
      const paint = () => {
        let out = '';
        for (const ch of original) {
          out += ch !== ' ' && Math.random() < level ? noiseChar() : ch;
        }
        el.textContent = out;
      };
      const settle = (goal) => {
        window.clearInterval(timer);
        timer = window.setInterval(() => {
          level += level < goal ? 0.12 : -0.08;
          if (Math.abs(level - goal) < 0.1) level = goal;
          if (level <= 0) {
            level = 0;
            window.clearInterval(timer);
            el.textContent = original;
            el.classList.remove('ik-corrupted-text-hover--bad');
            return;
          }
          paint();
          if (level === goal && goal > 0.5) { /* hold at peak while the pointer stays */ }
        }, speed);
      };
      const hurt = () => {
        if (bar) bar.textContent = `integrity: ${40 + Math.floor(Math.random() * 30)}%`;
        el.classList.add('ik-corrupted-text-hover--bad');
        if (reduce) { level = 0.35; paint(); return; }
        settle(0.55);
      };
      const heal = () => {
        if (reduce) { level = 0; el.textContent = original; el.classList.remove('ik-corrupted-text-hover--bad'); return; }
        settle(0);
      };
      el.addEventListener('pointerenter', hurt);
      el.addEventListener('pointerleave', heal);
      el.addEventListener('focus', hurt);
      el.addEventListener('blur', heal);
    });
  });
})();
