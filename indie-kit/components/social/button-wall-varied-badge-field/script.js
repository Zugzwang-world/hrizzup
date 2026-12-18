(() => {
  'use strict';
  const CLS = 'ik-button-wall-varied-badge-field';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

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

  // Badge shapes in pixels: width, height, font size, whether the name fits.
  const SHAPES = [
    [88, 31, 10], [88, 31, 10], [88, 31, 10], [88, 31, 10], [80, 15, 8], [80, 15, 8], [150, 20, 9],
    [31, 31, 7], [100, 100, 13], [120, 60, 12], [88, 31, 10], [60, 60, 10], [120, 40, 11]
  ];
  const ICONS = ['\u2605', '\u2665', '\u263E', '\u273F', '\u266A', '\u2740', '\u2736'];

  document.querySelectorAll(`.${CLS}`).forEach((root) => {
    const field = root.querySelector(`.${CLS}__field`);
    const count = root.querySelector(`.${CLS}__count`);
    const total = parseInt(root.dataset.ikCount, 10) || 60;
    const badges = [];

    for (let i = 0; i < total; i += 1) {
      const [w, h, fs] = SHAPES[(i * 5 + 2) % SHAPES.length];
      const [bg, fg, ac] = PAL[(i * 7 + 2) % PAL.length];
      const a = document.createElement('a');
      a.href = '#';
      a.className = `${CLS}__badge ${CLS}__badge--${PATS[(i * 5) % PATS.length]}`;
      a.style.setProperty('--ik-w', `${w}px`);
      a.style.setProperty('--ik-h', `${h}px`);
      a.style.setProperty('--ik-fs', `${fs}px`);
      a.style.setProperty('--ik-bg', bg);
      a.style.setProperty('--ik-fg', fg);
      a.style.setProperty('--ik-ac', ac);
      a.style.setProperty('--ik-tilt', `${((i * 13) % 7) - 3}deg`);
      const name = siteName(i);
      a.setAttribute('aria-label', name);
      a.title = name;
      const s = document.createElement('span');
      s.textContent = h < 20 ? name.split(' ')[0] : (w === h ? ICONS[i % ICONS.length] + '\n' + name.split(' ')[0] : name);
      a.appendChild(s);
      a.addEventListener('click', (e) => e.preventDefault());
      badges.push(a);
    }

    const draw = () => {
      field.textContent = '';
      badges.forEach((b) => field.appendChild(b));
      count.textContent = `${badges.length} badges in the pile`;
    };
    draw();

    root.querySelector(`.${CLS}__shuffle`).addEventListener('click', () => {
      for (let i = badges.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [badges[i], badges[j]] = [badges[j], badges[i]];
      }
      draw();
      if (!reduce.matches) {
        field.classList.remove(`${CLS}__field--shaken`);
        void field.offsetWidth;
        field.classList.add(`${CLS}__field--shaken`);
      }
    });
  });
})();
