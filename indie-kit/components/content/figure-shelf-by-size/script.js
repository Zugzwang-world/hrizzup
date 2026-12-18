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
  // A tiny pixel font for the blinkies and bumperstickers: five rows per glyph, read row by row
  // (3 wide, except M and W, which need 5).
  const FONT = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110',
    E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101',
    I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
    M: '1000111011101011000110001', N: '110101101101101', O: '010101101101010', P: '110101110100100',
    Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
    U: '101101101101111', V: '101101101101010', W: '1000110001101011101101010', X: '101101010101101',
    Y: '101101010010010', Z: '111001010100111', 0: '111101101101111', 1: '010110010010111',
    2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110',
    6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110',
    '!': '010010010000010', '?': '110001010000010', '.': '000000000000010', '-': '000000111000000',
    '+': '000010111010000', '*': '000101010101000', ' ': '000000000000000'
  };

  const rng = (seed) => () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Each maker returns a grid: rows of palette indexes (-1 = transparent).
  const blank = (w, h, v) => Array.from({ length: h }, () => new Array(w).fill(v));
  const inside = (g, x, y) => y >= 0 && y < g.length && x >= 0 && x < g[0].length;

  // A mirrored blob creature: random cells weighted to the middle, smoothed twice so it
  // reads as a body, then shaded (light top edge, dark bottom edge) and given eyes.
  const creature = (w, h, r) => {
    let m = blank(w, h, 0);
    const half = Math.ceil(w / 2);
    for (let y = 1; y < h - 1; y += 1) {
      for (let x = 1; x < half; x += 1) {
        const dx = (x - (w - 1) / 2) / (w / 2);
        const dy = (y - (h - 1) / 2) / (h / 2);
        const on = r() < 1.05 - (dx * dx + dy * dy) * 0.95 ? 1 : 0;
        m[y][x] = on; m[y][w - 1 - x] = on;
      }
    }
    for (let pass = 0; pass < 2; pass += 1) {
      const next = blank(w, h, 0);
      for (let y = 1; y < h - 1; y += 1) {
        for (let x = 1; x < w - 1; x += 1) {
          let n = 0;
          for (let j = -1; j <= 1; j += 1) for (let i = -1; i <= 1; i += 1) n += m[y + j][x + i];
          next[y][x] = n >= 5 ? 1 : 0;
        }
      }
      m = next;
    }
    const g = blank(w, h, 0);
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        if (!m[y][x]) continue;
        const up = inside(m, x, y - 1) && m[y - 1][x];
        const down = inside(m, x, y + 1) && m[y + 1][x];
        g[y][x] = !up ? 3 : (!down ? 2 : 1);
      }
    }
    if (h >= 7) {
      const ey = Math.round(h * 0.42);
      const ex = Math.max(1, Math.round(w / 2) - 2 - Math.floor(r() * Math.max(1, w / 8)));
      [ex, w - 1 - ex].forEach((x) => { if (m[ey][x]) { g[ey][x] = 0; if (h >= 16 && m[ey][x + (x < w / 2 ? 1 : -1)]) g[ey][x + (x < w / 2 ? 1 : -1)] = 0; } });
    }
    return g;
  };

  const makers = {
    sprite: (w, h, r) => creature(w, h, r),
    banner(w, h, r, word) {
      const g = blank(w, h, 0);
      const stripe = 1 + Math.floor(r() * 2);
      for (let y = 1; y < h - 1; y += 1) for (let x = 0; x < w; x += 1) g[y][x] = (x + y) % 5 < 2 ? stripe : 0;
      for (let x = 0; x < w; x += 1) { g[0][x] = 3 - stripe; g[h - 1][x] = 3 - stripe; }
      const text = (word || 'HELLO').toUpperCase().split('').filter((c) => FONT[c]);
      const widths = text.map((c) => FONT[c].length / 5);
      const tw = widths.reduce((a, b) => a + b + 1, -1);
      const tx = Math.max(1, Math.floor((w - tw) / 2));
      const ty = Math.floor((h - 5) / 2);
      for (let y = ty - 1; y <= ty + 5; y += 1) for (let x = tx - 2; x <= tx + tw + 1; x += 1) if (y > 0 && y < h - 1 && inside(g, x, y)) g[y][x] = 0;
      let cx = tx;
      text.forEach((c, i) => {
        const bits = FONT[c];
        const cw = widths[i];
        for (let k = 0; k < bits.length; k += 1) {
          const x = cx + (k % cw);
          const y = ty + Math.floor(k / cw);
          if (bits[k] === '1' && inside(g, x, y)) g[y][x] = 3;
        }
        cx += cw + 1;
      });
      return g;
    },
    hazard(w, h, r) {
      const g = blank(w, h, 0);
      const alt = 1 + Math.floor(r() * 2);
      const style = Math.floor(r() * 3);
      for (let y = 0; y < h; y += 1) {
        for (let x = 0; x < w; x += 1) {
          let on;
          if (style === 0) on = Math.floor((x + y * 2) / 3) % 2;
          else if (style === 1) on = y === Math.abs((x % 6) - 3);
          else on = (x % 4 === 1 && y % 2 === 1) || (x % 4 === 3 && y % 2 === 0);
          g[y][x] = on ? alt : 0;
        }
      }
      return g;
    },
    stamp(w, h, r) {
      const g = blank(w, h, 3);
      const inner = creature(w - 8, h - 8, r);
      for (let y = 0; y < h - 8; y += 1) for (let x = 0; x < w - 8; x += 1) g[y + 4][x + 4] = inner[y][x];
      for (let x = 0; x < w; x += 1) if (x % 3 === 1) { g[0][x] = -1; g[h - 1][x] = -1; }
      for (let y = 0; y < h; y += 1) if (y % 3 === 1) { g[y][0] = -1; g[y][w - 1] = -1; }
      return g;
    },
    // A little landscape: night or dusk sky, stars, a moon, two rows of hills, a lit window.
    scene(w, h, r) {
      const g = blank(w, h, 0);
      const horizon = Math.floor(h * 0.55);
      for (let i = 0; i < w * 0.25; i += 1) {
        const sx = Math.floor(r() * w); const sy = Math.floor(r() * horizon);
        g[sy][sx] = 3;
      }
      const mx = 4 + Math.floor(r() * (w - 8)); const my = 3 + Math.floor(r() * 3); const mr = 2 + Math.floor(r() * 2);
      for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) if ((x - mx) ** 2 + (y - my) ** 2 <= mr * mr + 1) g[y][x] = 3;
      const p1 = r() * 6; const p2 = r() * 6;
      for (let x = 0; x < w; x += 1) {
        const back = Math.round(horizon - 2 + Math.sin(x / 4 + p1) * 2.5);
        const front = Math.round(horizon + 3 + Math.sin(x / 6 + p2) * 2);
        for (let y = Math.max(0, back); y < h; y += 1) g[y][x] = 2;
        for (let y = Math.max(0, front); y < h; y += 1) g[y][x] = 1;
      }
      const hx = 3 + Math.floor(r() * (w - 10)); const hy = h - 7;
      for (let y = hy; y < hy + 5; y += 1) for (let x = hx; x < hx + 5; x += 1) g[y][x] = 0;
      for (let k = 0; k < 3; k += 1) for (let x = hx + k - 1; x <= hx + 5 - k; x += 1) if (inside(g, x, hy - 1 - k)) g[hy - 1 - k][x] = 2;
      g[hy + 1][hx + 1] = 3; g[hy + 1][hx + 3] = 3;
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
      const words = (d.ikWords || '').split('|').filter(Boolean);
      const name = run.previousElementSibling ? run.previousElementSibling.textContent : 'picture';
      for (let i = 0; i < count; i += 1) {
        const r = rng(seed * 977 + ri * 131 + i * 37 + 11);
        const word = words.length ? words[i % words.length] : '';
        const make = makers[kind] || makers.sprite;
        const art = draw(make(w, h, r, word), PALETTES[Math.floor(r() * PALETTES.length)]);
        art.style.setProperty('--ik-w', w);
        art.style.setProperty('--ik-h', h);
        art.style.setProperty('--ik-px', px);
        const li = document.createElement('li');
        li.className = 'ik-figure-shelf-by-size__item';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ik-figure-shelf-by-size__pick';
        btn.setAttribute('aria-pressed', 'false');
        btn.setAttribute('aria-label', `${name} number ${i + 1}${word ? `, says ${word}` : ''}, ${w * px} by ${h * px} pixels`);
        btn.appendChild(art);
        btn.addEventListener('click', () => {
          if (current) current.setAttribute('aria-pressed', 'false');
          current = btn;
          btn.setAttribute('aria-pressed', 'true');
          tag.textContent = `${name} #${i + 1}${word ? ` "${word}"` : ''} - ${w * px}x${h * px} px - found in the ${['attic', 'shoebox', 'old hard drive', 'floppy pile'][(ri + i) % 4]}`;
        });
        li.appendChild(btn);
        run.appendChild(li);
      }
    });
  });
})();
