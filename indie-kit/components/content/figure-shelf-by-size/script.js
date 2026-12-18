(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const PALETTES = [
    ['#2b1d3a', '#e84a8c', '#ffd23f', '#f7f3d9'],
    ['#10243b', '#3fb8af', '#f7f3d9', '#ff6b6b'],
    ['#2d2a1e', '#8cb369', '#f4e285', '#f4a259'],
    ['#1c1c28', '#7b6cf6', '#b8f2e6', '#ffa69e'],
    ['#3b1f1f', '#d9482b', '#f2c14e', '#fff3d6'],
    ['#12312b', '#58c4a0', '#e9ff70', '#fdfdfd']
  ];
  const GLYPHS = [[3, 1, 2, 1, 1], [2, 2, 3, 1], [1, 3, 1, 2, 2], [4, 1, 1, 3], [2, 1, 2, 1, 3]];

  const rng = (seed) => () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Each maker returns a grid: rows of palette indexes (-1 = transparent).
  const blank = (w, h, v) => Array.from({ length: h }, () => new Array(w).fill(v));
  const makers = {
    sprite(w, h, r) {
      const g = blank(w, h, 0);
      const half = Math.ceil(w / 2);
      for (let y = 1; y < h - 1; y += 1) {
        for (let x = 1; x < half; x += 1) {
          const on = r() < 0.55 + (1 - Math.abs(y - h / 2) / h) * 0.2;
          const c = on ? 1 + Math.floor(r() * 3) : 0;
          g[y][x] = c; g[y][w - 1 - x] = c;
        }
      }
      return g;
    },
    banner(w, h, r) {
      const g = blank(w, h, 0);
      const c1 = 1 + Math.floor(r() * 3);
      for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) g[y][x] = (x + y) % 6 < 2 ? 1 : 0;
      for (let x = 0; x < w; x += 1) { g[0][x] = c1; g[h - 1][x] = c1; }
      const rows = h > 5 ? [2, 4] : [1];
      rows.forEach((row) => {
        let x = 2;
        while (x < w - 3 && row < h - 1) {
          const run = GLYPHS[Math.floor(r() * GLYPHS.length)];
          run.forEach((n, i) => {
            if (i % 2 === 0) for (let k = 0; k < n && x + k < w - 2; k += 1) { g[row][x + k] = 3; if (h > 5) g[row + 1][x + k] = 3; }
            x += n;
          });
          x += 2;
        }
      });
      return g;
    },
    hazard(w, h, r) {
      const g = blank(w, h, 0);
      const alt = 1 + Math.floor(r() * 2);
      for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) g[y][x] = Math.floor((x + y * 2) / 3) % 2 ? alt : 0;
      return g;
    },
    stamp(w, h, r) {
      const g = blank(w, h, 3);
      const inner = makers.sprite(w - 8, h - 8, r);
      for (let y = 0; y < h - 8; y += 1) for (let x = 0; x < w - 8; x += 1) g[y + 4][x + 4] = inner[y][x];
      for (let x = 0; x < w; x += 1) if (x % 3 === 1) { g[0][x] = -1; g[h - 1][x] = -1; }
      for (let y = 0; y < h; y += 1) if (y % 3 === 1) { g[y][0] = -1; g[y][w - 1] = -1; }
      return g;
    }
  };

  const draw = (grid, pal) => {
    const h = grid.length;
    const w = grid[0].length;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'ik-figure-shelf-by-size__art');
    grid.forEach((row, y) => {
      let x = 0;
      while (x < w) {
        const c = row[x];
        let n = 1;
        while (x + n < w && row[x + n] === c) n += 1;
        if (c >= 0) {
          const rect = document.createElementNS(NS, 'rect');
          rect.setAttribute('x', x); rect.setAttribute('y', y);
          rect.setAttribute('width', n); rect.setAttribute('height', 1);
          rect.setAttribute('fill', pal[c]);
          svg.appendChild(rect);
        }
        x += n;
      }
    });
    return svg;
  };

  document.querySelectorAll('.ik-figure-shelf-by-size').forEach((root) => {
    const seed = parseInt(root.dataset.ikSeed, 10) || 1;
    const tag = root.querySelector('.ik-figure-shelf-by-size__tag');
    let current = null;

    root.querySelectorAll('.ik-figure-shelf-by-size__run').forEach((run, ri) => {
      const d = run.dataset;
      const w = Number(d.ikW); const h = Number(d.ikH); const px = Number(d.ikPx);
      const kind = d.ikKind; const count = Number(d.ikCount);
      const name = run.previousElementSibling ? run.previousElementSibling.textContent : 'picture';
      for (let i = 0; i < count; i += 1) {
        const r = rng(seed * 977 + ri * 131 + i * 37 + 11);
        const art = draw(makers[kind](w, h, r), PALETTES[Math.floor(r() * PALETTES.length)]);
        art.style.setProperty('--ik-w', w);
        art.style.setProperty('--ik-h', h);
        art.style.setProperty('--ik-px', px);
        const li = document.createElement('li');
        li.className = 'ik-figure-shelf-by-size__item';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ik-figure-shelf-by-size__pick';
        btn.setAttribute('aria-pressed', 'false');
        btn.setAttribute('aria-label', `${name} number ${i + 1}, ${w * px} by ${h * px} pixels`);
        btn.appendChild(art);
        btn.addEventListener('click', () => {
          if (current) current.setAttribute('aria-pressed', 'false');
          current = btn;
          btn.setAttribute('aria-pressed', 'true');
          tag.textContent = `${name} #${i + 1} - ${w * px}x${h * px} px - found in the ${['attic', 'shoebox', 'old hard drive', 'floppy pile'][(ri + i) % 4]}`;
        });
        li.appendChild(btn);
        run.appendChild(li);
      }
    });
  });
})();
