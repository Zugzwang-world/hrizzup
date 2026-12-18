(() => {
  'use strict';
  const KEY = 'ik:heart-digit-emotes';
  const SVG = 'http://www.w3.org/2000/svg';
  const HEART = 'M30 52 C6 34 2 22 2 15 C2 7 8 2 16 2 C22 2 27 5 30 11 C33 5 38 2 44 2 C52 2 58 7 58 15 C58 22 54 34 30 52 Z';
  const FACES = [['#ffd966', ''], ['#ffb3c7', 'o'], ['#a9e4d0', ''], ['#c9b6f5', 'flat'], ['#ffc48a', 'o'], ['#9fd3f5', '']];

  document.querySelectorAll('.ik-heart-digit-emotes').forEach((root) => {
    const P = 'ik-heart-digit-emotes__';
    const digits = Math.max(1, parseInt(root.dataset.ikDigits, 10) || 4);
    const max = Math.pow(10, digits) - 1;
    let count = parseInt(root.dataset.ikCount, 10) || 0;
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved)) count = saved;
    } catch (err) { /* private mode */ }

    const hearts = root.querySelector('[data-ik-hearts]');
    const sr = root.querySelector('[data-ik-sr]');
    const shelf = root.querySelector('[data-ik-shelf]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let shown = '';

    const make = () => {
      const svg = document.createElementNS(SVG, 'svg');
      svg.setAttribute('class', P + 'heart');
      svg.setAttribute('viewBox', '0 0 60 56');
      const body = document.createElementNS(SVG, 'path');
      body.setAttribute('class', P + 'body');
      body.setAttribute('d', HEART);
      const shine = document.createElementNS(SVG, 'ellipse');
      shine.setAttribute('class', P + 'shine');
      shine.setAttribute('cx', '16'); shine.setAttribute('cy', '14'); shine.setAttribute('rx', '6'); shine.setAttribute('ry', '4');
      shine.setAttribute('transform', 'rotate(-30 16 14)');
      const t = document.createElementNS(SVG, 'text');
      t.setAttribute('class', P + 'digit');
      t.setAttribute('x', '30'); t.setAttribute('y', '34');
      svg.append(body, shine, t);
      hearts.appendChild(svg);
      return svg;
    };
    for (let i = 0; i < digits; i += 1) make();

    const drawShelf = () => {
      shelf.textContent = '';
      for (let i = 0; i < 8; i += 1) {
        const f = FACES[(count + i) % FACES.length];
        const li = document.createElement('li');
        li.className = P + 'emote' + (f[1] ? ' ' + P + 'emote--' + f[1] : '');
        li.style.setProperty('--ik-bg', f[0]);
        const m = document.createElement('span');
        m.className = P + 'mouth';
        li.appendChild(m);
        shelf.appendChild(li);
      }
    };

    const render = () => {
      const text = String(count).padStart(digits, '0');
      sr.textContent = String(count);
      [...hearts.children].forEach((svg, i) => {
        const t = svg.querySelector('text');
        if (shown[i] !== text[i]) {
          t.textContent = text[i];
          if (!reduce.matches && shown) {
            svg.classList.remove(P + 'heart--pop');
            void svg.getBoundingClientRect();
            svg.classList.add(P + 'heart--pop');
          }
        }
      });
      shown = text;
      drawShelf();
      try { localStorage.setItem(KEY, String(count)); } catch (err) { /* private mode */ }
    };

    root.querySelectorAll('[data-ik-add]').forEach((b) => b.addEventListener('click', () => {
      count = Math.min(max, Math.max(0, count + Number(b.dataset.ikAdd)));
      render();
    }));
    render();
  });
})();
