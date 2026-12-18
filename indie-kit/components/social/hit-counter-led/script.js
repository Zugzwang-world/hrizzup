(() => {
  'use strict';
  const KEY = 'ik:hit-counter-led';
  const P = 'ik-hit-counter-led';
  const NS = 'http://www.w3.org/2000/svg';
  // Segments a b c d e f g as polygons in a 20 x 34 box.
  const SEGS = [
    '3,2 5,0 15,0 17,2 15,4 5,4',
    '18,3 20,5 20,15 18,16 16,15 16,5',
    '18,18 20,19 20,29 18,31 16,29 16,19',
    '3,32 5,30 15,30 17,32 15,34 5,34',
    '2,18 4,19 4,29 2,31 0,29 0,19',
    '2,3 4,5 4,15 2,16 0,15 0,5',
    '3,17 5,15 15,15 17,17 15,19 5,19'
  ];
  const MAP = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.' + P).forEach((root) => {
    const display = root.querySelector('.' + P + '__display');
    const spoken = root.querySelector('.' + P + '__sr');
    const poke = root.querySelector('.' + P + '__poke');
    if (!display) return;
    const digits = Math.max(1, parseInt(root.dataset.ikDigits, 10) || 6);
    let count = parseInt(root.dataset.ikStart, 10) || 0;

    // The demo counts visits to this browser; a real counter would ask a server.
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved)) count = saved;
    } catch (err) { /* storage off */ }
    count += 1;
    const store = () => { try { localStorage.setItem(KEY, String(count)); } catch (err) { /* storage off */ } };
    store();

    const cells = [];
    for (let i = 0; i < digits; i += 1) {
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '-1 -1 22 36');
      svg.setAttribute('class', P + '__digit');
      const segs = SEGS.map((pts) => {
        const p = document.createElementNS(NS, 'polygon');
        p.setAttribute('points', pts);
        p.setAttribute('class', P + '__seg');
        svg.appendChild(p);
        return p;
      });
      display.appendChild(svg);
      cells.push(segs);
    }

    const paint = (n) => {
      const text = String(n).padStart(digits, '0').slice(-digits);
      if (spoken) spoken.textContent = String(n);
      [...text].forEach((ch, i) => {
        const on = MAP[Number(ch)];
        cells[i].forEach((p, s) => p.classList.toggle(P + '__seg--on', on.indexOf('abcdefg'[s]) !== -1));
      });
    };

    // Power-up: show 8s for a moment, then settle on the real number.
    paint(Number('8'.repeat(digits)));
    const settle = () => paint(count);
    if (calm.matches) settle();
    else setTimeout(settle, 700);

    if (poke) {
      poke.addEventListener('click', () => {
        count += 1;
        store();
        paint(count);
      });
    }
  });
})();
