(() => {
  'use strict';
  const P = 'ik-photobooth-strip';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.' + P).forEach((root) => {
    const go = root.querySelector('.' + P + '__go');
    const countEl = root.querySelector('.' + P + '__count');
    const strip = root.querySelector('.' + P + '__strip');
    if (!go || !strip) return;

    const frames = [...strip.children];
    const seconds = Math.max(1, parseInt(root.dataset.ikCountdown, 10) || 3);
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));

    const shuffle = (list) => {
      const a = list.slice();
      for (let i = a.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };

    const flash = () => {
      if (reduce.matches) return;
      root.classList.remove(P + '--flash');
      void root.offsetWidth;
      root.classList.add(P + '--flash');
    };

    // One flash per shot, a little over a second apart, so nothing flickers.
    const session = async () => {
      go.disabled = true;
      const order = shuffle(frames);
      order.forEach((f) => strip.appendChild(f));
      frames.forEach((f) => f.classList.add(P + '__frame--wait'));
      for (let shot = 0; shot < order.length; shot += 1) {
        const pace = reduce.matches ? 500 : 1000;
        for (let n = seconds; n >= 1; n -= 1) {
          countEl.textContent = String(n);
          await wait(pace);
        }
        countEl.textContent = '';
        flash();
        order[shot].classList.remove(P + '__frame--wait');
        await wait(reduce.matches ? 200 : 450);
      }
      countEl.textContent = '';
      go.textContent = 'Take another strip';
      go.disabled = false;
      go.focus();
    };

    go.addEventListener('click', () => { session(); });
  });
})();
