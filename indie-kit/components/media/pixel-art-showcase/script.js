(() => {
  'use strict';
  const P = 'ik-pixel-art-showcase';

  // Each sprite is 16 rows of 8 characters: the left half, mirrored to make 16 columns.
  const SPRITES = {
    mushroom: {
      colours: { k: '#2a1a33', R: '#d6334f', W: '#fff4e0', C: '#f2d9a6', e: '#5a3a6b' },
      rows: ['........', '....kkkk', '...kRRRR', '..kRWWRR', '.kRRWWRR', '.kRRRRRW', 'kRRRRWWR', 'kRRRRRRR',
        'kkkkkkkk', '...kCCCC', '....kCeC', '....kCCC', '....kCCC', '...kkCCC', '....kkkk', '........'],
    },
    robot: {
      colours: { k: '#1b2233', Y: '#ffd23f', G: '#8fa3bf', L: '#7dff8a', m: '#44506b', B: '#2f8fa8' },
      rows: ['........', '.......k', '.......Y', '..kkkkkk', '..kGGGGG', '..kGLLGG', '..kGLLGG', '..kGGGGG',
        '..kGmmmm', '..kkkkkk', '...kBBBB', '.kkkBYYB', '.kGkBBBB', '...kBBBB', '..kkkkkk', '........'],
    },
    cat: {
      colours: { k: '#2b1b12', o: '#f09a3e', p: '#ff9db8', g: '#6fd36f', b: '#17120e', r: '#d6334f', Y: '#ffd23f' },
      rows: ['........', '.kk.....', '.kppoooo', '.koooooo', 'kooooooo', 'kooggooo', 'koobbooo', 'kooooopp',
        'koooooob', '.koooooo', '..krrrrr', '...kkkYY', '......kk', '........', '........', '........'],
    },
    ghost: {
      colours: { k: '#26233d', W: '#f4f2ff', S: '#bdb8e6', b: '#26233d', p: '#ff9dc4' },
      rows: ['........', '....kkkk', '...kWWWW', '..kWWWWW', '..kWWWWW', '..kWbbWW', '..kWbbWW', '..kWWWWW',
        '..kWpWWW', '..kWWWWb', '..kSWWWW', '..kSWWWW', '..kSWWWW', '..kWkWWk', '..kk.kk.', '........'],
    },
  };

  const hueShift = (hex, deg) => {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) / 255;
    let g = ((n >> 8) & 255) / 255;
    let b = (n & 255) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    const l = (max + min) / 2;
    const d = max - min;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    if (d) {
      if (max === r) h = ((g - b) / d) % 6;
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
    }
    h = (h * 60 + deg + 360) % 360;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    [r, g, b] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h / 60) % 6];
    const to = (v) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
    return `#${to(r)}${to(g)}${to(b)}`;
  };

  const full = (rows) => rows.map((r) => r + [...r].reverse().join(''));

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const canvas = root.querySelector(`.${P}__canvas`);
    const list = root.querySelector(`.${P}__swatches`);
    const nameEl = root.querySelector(`.${P}__name`);
    const tabs = [...root.querySelectorAll(`.${P}__tab`)];
    if (!canvas || !list) return;
    const ctx = canvas.getContext('2d');
    let key = 'mushroom';
    let shift = 0;
    let only = null;
    let px = Math.max(6, parseInt(root.dataset.ikScale, 10) || 16);

    const colourOf = (ch) => {
      const hex = SPRITES[key].colours[ch];
      return ch === 'k' ? hex : hueShift(hex, shift);
    };
    const draw = (cv, dim) => {
      const c = cv.getContext('2d');
      c.clearRect(0, 0, 16, 16);
      full(SPRITES[key].rows).forEach((row, y) => {
        [...row].forEach((ch, x) => {
          if (ch === '.') return;
          c.globalAlpha = dim && only && only !== ch ? 0.12 : 1;
          c.fillStyle = colourOf(ch);
          c.fillRect(x, y, 1, 1);
        });
      });
      c.globalAlpha = 1;
    };
    const drawThumbs = () => {
      const saved = key;
      tabs.forEach((tab) => {
        key = tab.dataset.ikSprite;
        draw(tab.querySelector('canvas'), false);
      });
      key = saved;
    };
    const swatches = () => {
      const counts = {};
      full(SPRITES[key].rows).forEach((row) => [...row].forEach((ch) => { if (ch !== '.') counts[ch] = (counts[ch] || 0) + 1; }));
      list.textContent = '';
      Object.keys(SPRITES[key].colours).forEach((ch) => {
        const li = document.createElement('li');
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `${P}__sw`;
        b.setAttribute('aria-pressed', String(only === ch));
        const chip = document.createElement('span');
        chip.className = `${P}__chip`;
        chip.style.setProperty('--ik-c', colourOf(ch));
        const hex = document.createElement('span');
        hex.textContent = colourOf(ch).toUpperCase();
        const n = document.createElement('span');
        n.className = `${P}__count`;
        n.textContent = `${counts[ch] || 0}px`;
        b.append(chip, hex, n);
        b.addEventListener('click', () => { only = only === ch ? null : ch; render(); });
        li.appendChild(b);
        list.appendChild(li);
      });
    };
    const render = () => {
      draw(canvas, true);
      drawThumbs();
      swatches();
      root.style.setProperty('--ik-px', `${px}px`);
      canvas.setAttribute('aria-label', `${key} sprite, 16 by 16 pixels, ${Object.keys(SPRITES[key].colours).length} colours`);
      if (nameEl) nameEl.textContent = `${key}.spr  ${px * 16}px`;
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        key = tab.dataset.ikSprite;
        only = null;
        tabs.forEach((t) => { t.classList.toggle('is-on', t === tab); t.setAttribute('aria-pressed', String(t === tab)); });
        render();
      });
    });
    root.querySelectorAll('[data-ik-zoom]').forEach((b) => {
      b.addEventListener('click', () => { px = Math.min(24, Math.max(6, px + Number(b.dataset.ikZoom) * 4)); render(); });
    });
    root.querySelectorAll('[data-ik-tool]').forEach((b) => {
      b.addEventListener('click', () => {
        const tool = b.dataset.ikTool;
        if (tool === 'grid') {
          const on = !canvas.classList.contains('is-grid');
          canvas.classList.toggle('is-grid', on);
          b.setAttribute('aria-pressed', String(on));
        } else if (tool === 'hue') { shift = (shift + 60) % 360; render(); }
        else { shift = 0; only = null; render(); }
      });
    });
    render();
  });
})();
