(() => {
  'use strict';
  const CLS = 'ik-button-wall-neighbour-cabinet';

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

  const NOTES = [
    'posts a new drawing every full moon',
    'has a guestbook with 400 signatures and one very rude one',
    'tiny site, enormous heart',
    'maintained by a person and a very old laptop',
    'the music page is worth the wait',
    'last updated: recently, probably',
    'strong opinions about fonts',
    'a shrine to a single, perfect biscuit'
  ];

  document.querySelectorAll(`.${CLS}`).forEach((root) => {
    const wall = root.querySelector(`.${CLS}__wall`);
    const plaque = root.querySelector(`.${CLS}__plaque`);
    const total = parseInt(root.dataset.ikCount, 10) || 30;
    const links = [];
    const say = (i) => { plaque.textContent = `${siteName(i)}: ${NOTES[i % NOTES.length]}`; };

    for (let i = 0; i < total; i += 1) {
      const [bg, fg, ac] = PAL[(i * 5 + 1) % PAL.length];
      const li = document.createElement('li');
      li.className = `${CLS}__slot`;
      const a = document.createElement('a');
      a.href = '#';
      a.className = `${CLS}__btn ${CLS}__btn--${PATS[(i * 7) % PATS.length]}`;
      a.setAttribute('aria-label', siteName(i));
      a.style.setProperty('--ik-bg', bg);
      a.style.setProperty('--ik-fg', fg);
      a.style.setProperty('--ik-ac', ac);
      const t = document.createElement('span');
      t.textContent = siteName(i);
      a.appendChild(t);
      a.addEventListener('mouseenter', () => say(i));
      a.addEventListener('focus', () => say(i));
      a.addEventListener('click', (e) => e.preventDefault());
      li.appendChild(a);
      wall.appendChild(li);
      links.push(a);
    }

    root.querySelector(`.${CLS}__wander`).addEventListener('click', () => {
      links.forEach((l) => l.classList.remove(`${CLS}__btn--lit`));
      const i = Math.floor(Math.random() * links.length);
      links[i].classList.add(`${CLS}__btn--lit`);
      links[i].focus();
    });
  });
})();
