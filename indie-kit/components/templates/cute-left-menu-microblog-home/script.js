(() => {
  'use strict';
  const P = 'ik-cute-left-menu-microblog-home';
  const KEY = 'ik:cute-left-menu-microblog-home';
  const SIZE = 25;
  const HEARTS = 5;

  document.querySelectorAll('.' + P).forEach((root) => {
    const q = (s) => root.querySelector(s);

    // Visitor counter: this browser's own visits stand in for a server count.
    const led = q('[data-led]');
    let hits = 2406;
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved)) hits = saved;
      hits += 1;
      localStorage.setItem(KEY, String(hits));
    } catch (err) { hits += 1; }
    led.textContent = String(hits).padStart(5, '0');
    led.parentNode.setAttribute('aria-label', 'Visitor counter: ' + hits);

    // Click-the-square grid: five hidden hearts among twenty-five squares.
    const holder = q('[data-squares]');
    const msg = q('[data-gridmsg]');
    let hidden = [];
    let found = 0;
    let opened = 0;

    const build = () => {
      holder.textContent = '';
      found = 0; opened = 0;
      const picks = new Set();
      while (picks.size < HEARTS) picks.add(Math.floor(Math.random() * SIZE));
      hidden = Array.from({ length: SIZE }, (_, i) => picks.has(i));
      hidden.forEach((isHeart, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Square ' + (i + 1));
        b.addEventListener('click', () => {
          if (b.dataset.state) return;
          opened += 1;
          if (isHeart) { found += 1; b.dataset.state = 'heart'; b.textContent = '\u2665'; b.setAttribute('aria-label', 'Square ' + (i + 1) + ': a heart'); }
          else { b.dataset.state = 'empty'; b.textContent = '\u00B7'; b.setAttribute('aria-label', 'Square ' + (i + 1) + ': empty'); }
          msg.textContent = found === HEARTS
            ? 'you found all ' + HEARTS + ' hearts in ' + opened + ' clicks!'
            : found + ' of ' + HEARTS + ' hearts found';
        });
        holder.appendChild(b);
      });
      msg.textContent = 'find the ' + HEARTS + ' hidden hearts';
    };
    q('[data-gridreset]').addEventListener('click', build);
    build();

    // Link-back code.
    const copy = q('[data-copy]');
    const code = q('[data-code]');
    copy.addEventListener('click', () => {
      code.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      copy.textContent = ok ? 'copied!' : 'ctrl+c';
      setTimeout(() => { copy.textContent = 'copy'; }, 1600);
    });
  });
})();
