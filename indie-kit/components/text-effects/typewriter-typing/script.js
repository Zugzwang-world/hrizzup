(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-typewriter-typing').forEach((root) => {
    const out = root.querySelector('.ik-typewriter-typing__text');
    const btn = root.querySelector('.ik-typewriter-typing__btn');
    const keys = new Map();
    root.querySelectorAll('[data-k]').forEach((k) => keys.set(k.dataset.k, k));
    let lastKey = null;
    const press = (ch) => {
      if (lastKey) lastKey.classList.remove('ik-typewriter-typing__key--down');
      lastKey = keys.get(ch.toLowerCase()) || null;
      if (lastKey) lastKey.classList.add('ik-typewriter-typing__key--down');
    };
    if (!out) return;

    const lines = (root.dataset.ikLines || '').split('|');
    const full = lines.join('\n\n');
    const speed = Math.max(10, parseInt(root.dataset.ikSpeed, 10) || 55);
    let timer = 0;

    const stop = () => {
      window.clearTimeout(timer);
      root.classList.remove('ik-typewriter-typing--typing');
      press('');
    };

    const type = () => {
      stop();
      if (reduced.matches) {
        out.textContent = full;
        return;
      }
      out.textContent = '';
      root.classList.add('ik-typewriter-typing--typing');
      let pos = 0;
      const tick = () => {
        pos += 1;
        out.textContent = full.slice(0, pos);
        press(full[pos - 1]);
        if (pos >= full.length) {
          stop();
          return;
        }
        const ch = full[pos - 1];
        // Pause a little after punctuation and paragraph breaks, like a person thinking.
        const extra = /[.,!?]/.test(ch) ? 260 : ch === '\n' ? 180 : 0;
        const jitter = Math.random() * speed * 0.6;
        timer = window.setTimeout(tick, speed + jitter + extra);
      };
      timer = window.setTimeout(tick, 250);
    };

    if (btn) btn.addEventListener('click', type);
    type();
  });
})();
