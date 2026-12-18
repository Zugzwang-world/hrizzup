(() => {
  'use strict';
  const B = 'ik-pastel-pixel-candy-column';
  const NS = 'http://www.w3.org/2000/svg';
  const KEY = 'ik:' + B + ':pad';

  // Our own pixel sprites: a = ink, b = candy, c = butter, m = mint, w = paper, r = accent.
  const SPRITES = {
    cupcake: [
      '.....rr.....',
      '....rwwr....',
      '...aaaaaa...',
      '..abbbbbba..',
      '.abbmbbcbba.',
      '.abcbbbbmba.',
      'abbbbmbbbbba',
      'aaaaaaaaaaaa',
      '.acwcwcwcwa.',
      '.acwcwcwcwa.',
      '..acwcwcwa..',
      '..aaaaaaaa..'
    ],
    avatar: [
      '....aaaa....',
      '...arrrra...',
      '..aaarraaa..',
      '.arrrrrrrra.',
      'arrrrrrrrrra',
      'arwwwwwwwwra',
      'arwawwwwawra',
      'awbwwwwwwbwa',
      '.awwwaawwwa.',
      '..aawwwwaa..',
      '.ammaaaamma.',
      'ammmmmmmmmma'
    ],
    gumdrop: [
      '....aaaa....',
      '..aammmmaa..',
      '.amwwmmmmma.',
      '.amwmmmmmma.',
      'ammmammammma',
      'ammmmmmmmmma',
      'ambbmaambbma',
      '.ammmmmmmma.',
      '..aaaaaaaa..'
    ]
  };

  const drawSprite = (el) => {
    const rows = SPRITES[el.getAttribute('data-ik-sprite')];
    if (!rows || el.querySelector('svg')) return;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + rows[0].length + ' ' + rows.length);
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    rows.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (!'abcmwr'.includes(ch)) return;
        const r = document.createElementNS(NS, 'rect');
        r.setAttribute('x', x);
        r.setAttribute('y', y);
        r.setAttribute('width', 1);
        r.setAttribute('height', 1);
        r.setAttribute('class', B + '__px--' + ch);
        svg.appendChild(r);
      });
    });
    el.appendChild(svg);
  };

  const load = () => {
    try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  };
  const save = (cells) => {
    try { localStorage.setItem(KEY, JSON.stringify(cells)); } catch (e) { /* storage blocked: the pad still works */ }
  };

  document.querySelectorAll('.' + B).forEach((root) => {
    root.querySelectorAll('[data-ik-sprite]').forEach(drawSprite);

    // Doodle pad
    const pad = root.querySelector('.' + B + '__pad');
    const size = Math.min(16, Math.max(4, parseInt(root.getAttribute('data-ik-pad-size'), 10) || 8));
    const padBox = root.querySelector('.' + B + '__doodle');
    const padStatus = padBox ? padBox.querySelector('.' + B + '__status') : null;
    if (pad) {
      pad.style.gridTemplateColumns = 'repeat(' + size + ', 1fr)';
      const stored = load();
      const state = Array.isArray(stored) && stored.length === size * size ? stored : new Array(size * size).fill('');
      const cells = [];
      let focusIndex = 0;
      let painting = false;
      const colour = () => {
        const picked = padBox.querySelector('input[type="radio"]:checked');
        return picked ? picked.value : 'a';
      };
      const names = { a: 'ink', b: 'candy', m: 'mint', c: 'butter', '': 'empty' };
      const paint = (i, c) => {
        state[i] = c;
        if (c) cells[i].setAttribute('data-c', c); else cells[i].removeAttribute('data-c');
        cells[i].setAttribute('aria-label', 'row ' + (Math.floor(i / size) + 1) + ', column ' + (i % size + 1) + ', ' + names[c]);
      };
      for (let i = 0; i < size * size; i += 1) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = B + '__cell';
        cell.tabIndex = i === 0 ? 0 : -1;
        cells.push(cell);
        pad.appendChild(cell);
        paint(i, state[i] || '');
        cell.addEventListener('click', () => { paint(i, colour()); save(state); });
        cell.addEventListener('pointerdown', () => { painting = true; });
        cell.addEventListener('pointerenter', () => { if (painting) { paint(i, colour()); } });
      }
      const stop = () => { if (painting) { painting = false; save(state); } };
      root.addEventListener('pointerup', stop);
      root.addEventListener('pointerleave', stop);
      pad.addEventListener('keydown', (e) => {
        const moves = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: size, ArrowUp: -size };
        if (!(e.key in moves)) return;
        const next = focusIndex + moves[e.key];
        if (next < 0 || next >= cells.length) return;
        if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && Math.floor(next / size) !== Math.floor(focusIndex / size)) return;
        e.preventDefault();
        cells[focusIndex].tabIndex = -1;
        focusIndex = next;
        cells[focusIndex].tabIndex = 0;
        cells[focusIndex].focus();
      });
      pad.addEventListener('focusin', (e) => {
        const i = cells.indexOf(e.target);
        if (i >= 0) { cells[focusIndex].tabIndex = -1; focusIndex = i; cells[i].tabIndex = 0; }
      });
      const clear = padBox.querySelector('[data-ik-action="clear"]');
      if (clear) {
        clear.addEventListener('click', () => {
          cells.forEach((c, i) => paint(i, ''));
          save(state);
          if (padStatus) padStatus.textContent = 'fresh page!';
        });
      }
    }

    // Adopt: copy the code
    const adopt = root.querySelector('.' + B + '__adopt');
    const copyBtn = adopt ? adopt.querySelector('[data-ik-action="copy"]') : null;
    if (copyBtn) {
      const code = adopt.querySelector('code');
      const status = adopt.querySelector('.' + B + '__status');
      const say = (t) => { if (status) status.textContent = t; };
      const selectCode = () => {
        const range = document.createRange();
        range.selectNodeContents(code);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        say('selected: press Ctrl+C to copy');
      };
      copyBtn.addEventListener('click', () => {
        const text = code.textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => say('copied! be gentle with it'), selectCode);
        } else {
          selectCode();
        }
      });
    }
  });
})();
