(() => {
  'use strict';

  const P = 'ik-glitter-shimmer-box';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const NAMES = ['', 'a dusting', 'medium', 'EXTREME'];
  const COLOURS = ['#ffffff', '#ffd1ff', '#9fe8ff', '#fff3a8'];

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const sparks = root.querySelector(`.${P}__sparks`);
    const more = root.querySelector(`.${P}__more`);
    const levelText = root.querySelector(`.${P}__level`);
    if (!sparks) return;

    let level = Math.min(3, Math.max(1, parseInt(root.dataset.ikLevel, 10) || 2));
    let timer = 0;

    function sparkle() {
      if (sparks.childElementCount > 14) return;
      const s = document.createElement('span');
      s.className = `${P}__spark`;
      s.style.setProperty('--ik-x', `${Math.random() * 100}%`);
      s.style.setProperty('--ik-y', `${Math.random() * 100}%`);
      s.style.setProperty('--ik-s', `${8 + Math.random() * 14}px`);
      s.style.setProperty('--ik-c', COLOURS[Math.floor(Math.random() * COLOURS.length)]);
      s.addEventListener('animationend', () => s.remove(), { once: true });
      sparks.appendChild(s);
    }

    function start() {
      window.clearInterval(timer);
      if (reduce.matches || document.hidden) return;
      // one new sparkle every 700 / 420 / 240 ms depending on the level
      timer = window.setInterval(sparkle, [0, 700, 420, 240][level]);
    }

    function setLevel(next) {
      level = next;
      root.dataset.ikLevel = String(level);
      if (levelText) levelText.textContent = NAMES[level];
      start();
    }

    if (more) {
      more.addEventListener('click', () => {
        setLevel(level === 3 ? 1 : level + 1);
        if (!reduce.matches) for (let i = 0; i < level * 2; i += 1) sparkle();
      });
    }

    document.addEventListener('visibilitychange', start);
    setLevel(level);
  });
})();
