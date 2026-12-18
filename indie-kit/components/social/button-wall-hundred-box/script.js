(() => {
  'use strict';
  const CLS = 'ik-button-wall-hundred-box';

  const PAL = [
    ['#1a1a2e', '#ffe66d', '#e94560'], ['#f2e9d0', '#4a1f1f', '#c0392b'], ['#0b3d2e', '#b8ffcf', '#2ecc71'],
    ['#5b1a4a', '#ffd9f2', '#ff6fb5'], ['#ffe0e9', '#7a1034', '#ff6b9a'], ['#102a5c', '#ffffff', '#4aa3ff'],
    ['#222222', '#7cff6b', '#1f8f2a'], ['#fff3a8', '#2b2b00', '#e0a800'], ['#d8f0ff', '#0b2a4a', '#5aa9e6'],
    ['#3a2a6e', '#f0e0ff', '#a98bff'], ['#8a1c1c', '#fff0d0', '#ff9f43'], ['#004f4f', '#e0ffff', '#1abc9c']
  ];
  const PATS = ['bar', 'stripes', 'checker', 'dots', 'fade', 'split'];
  const ADJ = ['moth', 'jelly', 'static', 'velvet', 'pocket', 'lunar', 'sleepy', 'crumb', 'neon', 'quiet', 'paper', 'salty'];
  const NOUN = ['garden', 'radio', 'attic', 'harbor', 'zine', 'lantern', 'burrow', 'arcade', 'kettle', 'orbit', 'diary', 'depot'];
  const siteName = (i) => {
    const k = (i * 7 + 3) % 144;
    return `${ADJ[k % 12]} ${NOUN[Math.floor(k / 12)]}`;
  };

  document.querySelectorAll(`.${CLS}`).forEach((root) => {
    const grid = root.querySelector(`.${CLS}__grid`);
    const tally = root.querySelector(`.${CLS}__tally`);
    const none = root.querySelector(`.${CLS}__none`);
    const input = root.querySelector('input[type="search"]');
    const total = parseInt(root.dataset.ikCount, 10) || 96;
    const items = [];

    for (let i = 0; i < total; i += 1) {
      const [bg, fg, ac] = PAL[(i * 5 + i % 3) % PAL.length];
      const name = siteName(i);
      const li = document.createElement('li');
      li.className = `${CLS}__item`;
      li.dataset.name = name;
      const a = document.createElement('a');
      a.href = '#';
      a.className = `${CLS}__btn ${CLS}__btn--${PATS[(i * 7 + 1) % PATS.length]}`;
      a.title = name;
      a.setAttribute('aria-label', name);
      a.style.setProperty('--ik-bg', bg);
      a.style.setProperty('--ik-fg', fg);
      a.style.setProperty('--ik-ac', ac);
      const t = document.createElement('span');
      t.textContent = name;
      a.appendChild(t);
      a.addEventListener('click', (e) => e.preventDefault());
      li.appendChild(a);
      grid.appendChild(li);
      items.push(li);
    }

    const run = () => {
      const q = input.value.trim().toLowerCase();
      let shown = 0;
      items.forEach((li) => {
        const ok = !q || li.dataset.name.includes(q);
        li.hidden = !ok;
        if (ok) shown += 1;
      });
      tally.textContent = q ? `${shown} of ${items.length}` : `${items.length} buttons`;
      none.hidden = shown !== 0;
      grid.scrollTop = 0;
    };
    input.addEventListener('input', run);
    run();
  });
})();
