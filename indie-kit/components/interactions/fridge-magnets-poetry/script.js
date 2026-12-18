(() => {
  'use strict';

  const KEY = 'ik:fridge-magnets-poetry:v2';
  const SUFFIXES = new Set(['s', 'ed', 'ing', 'ly']);
  // A starter poem already sits in the strip so the board shows what it is for.
  const SEED = [['the', 'kettle', 'hum', 's'], ['like', 'tiny', 'thunder']];
  const STRIP_TOP = 68; // percent of board height where the poem strip begins
  const WORDS = [
    'moon', 'soft', 'toast', 'whisper', 'the', 'a', 'and', 'of', 'my', 'your', 'is', 'are',
    'sleepy', 'river', 'borrow', 'tangle', 'dream', 'kettle', 'quietly', 'never', 'always',
    'gold', 'tiny', 'thunder', 'ing', 's', 'ed', 'ly', 'love', 'forgot', 'bicycle', 'ghost',
    'honey', 'under', 'over', 'with', 'without', 'dance', 'window', 'mango', 'slow', 'hum',
    'we', 'I', 'you', 'like', 'into', 'rain',
  ];

  document.querySelectorAll('.ik-fridge-magnets-poetry').forEach((root) => {
    const board = root.querySelector('.ik-fridge-magnets-poetry__board');
    const poem = root.querySelector('.ik-fridge-magnets-poetry__poem');
    const note = root.querySelector('.ik-fridge-magnets-poetry__note');
    if (!board) return;
    const tiles = [];
    let top = 1;
    let held = null; // keyboard-carried tile

    const place = (t) => {
      t.el.style.left = `${t.x.toFixed(2)}%`;
      t.el.style.top = `${t.y.toFixed(2)}%`;
      t.el.style.transform = `rotate(${t.rot}deg)`;
    };
    const clampPos = (t) => {
      const w = (t.el.offsetWidth / board.clientWidth) * 100;
      const h = (t.el.offsetHeight / board.clientHeight) * 100;
      t.x = Math.max(0, Math.min(100 - w, t.x));
      t.y = Math.max(0, Math.min(100 - h, t.y));
    };
    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify(tiles.map((t) => [t.x, t.y, t.rot]))); } catch (err) { /* ignore */ }
    };

    // Lay every magnet out without overlaps: seed poem in the strip, the rest packed
    // into rows above it, skipping the shopping-list note in the top corner.
    const scatter = (withSeed) => {
      const bw = board.clientWidth;
      const bh = board.clientHeight;
      if (!bw || !bh) return;
      const gap = Math.max(6, bw * 0.012);
      const used = new Set();
      if (withSeed) {
        const seedRows = SEED.length;
        SEED.forEach((line, li) => {
          let cx = bw * 0.06 + li * bw * 0.05;
          const cy = bh * (STRIP_TOP / 100) + ((bh * (1 - STRIP_TOP / 100)) / (seedRows + 1)) * (li + 1) - tiles[0].el.offsetHeight / 2;
          line.forEach((word) => {
            const i = WORDS.findIndex((w, k) => w === word && !used.has(k));
            if (i < 0) return;
            used.add(i);
            const t = tiles[i];
            const tight = SUFFIXES.has(word);
            if (tight) cx -= gap * 0.7;
            t.x = (cx / bw) * 100;
            t.y = (cy / bh) * 100;
            t.rot = Math.round((Math.random() * 4 - 2) * 10) / 10;
            cx += t.el.offsetWidth + gap;
            clampPos(t);
            place(t);
          });
        });
      }
      const nr = note ? note.getBoundingClientRect() : null;
      const br = board.getBoundingClientRect();
      const noteBox = nr && nr.width ? { l: nr.left - br.left - gap, b: nr.bottom - br.top + gap } : null;
      const order = tiles.map((_, i) => i).filter((i) => !used.has(i));
      for (let i = order.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      const rowH = tiles[0].el.offsetHeight + gap * 1.3;
      const limitY = withSeed ? bh * (STRIP_TOP / 100) - rowH * 0.6 : bh - rowH;
      let x = gap;
      let y = gap;
      order.forEach((i) => {
        const t = tiles[i];
        const w = t.el.offsetWidth;
        const right = noteBox && y < noteBox.b ? noteBox.l : bw - gap;
        if (x + w > right) { x = gap + Math.random() * gap; y += rowH; }
        if (y > limitY) y = limitY;
        t.x = ((x + Math.random() * gap * 0.4) / bw) * 100;
        t.y = ((y + Math.random() * gap * 0.3) / bh) * 100;
        t.rot = Math.round((Math.random() * 6 - 3) * 10) / 10;
        x += w + gap;
        clampPos(t);
        place(t);
      });
      save();
    };

    WORDS.forEach((word) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'ik-fridge-magnets-poetry__word';
      el.textContent = word;
      el.setAttribute('aria-pressed', 'false');
      board.appendChild(el);
      tiles.push({ el, x: 0, y: 0, rot: 0 });
    });

    let restored = false;
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (Array.isArray(saved) && saved.length === WORDS.length) {
        saved.forEach((s, i) => { tiles[i].x = +s[0] || 0; tiles[i].y = +s[1] || 0; tiles[i].rot = +s[2] || 0; place(tiles[i]); });
        restored = true;
      }
    } catch (err) { /* ignore */ }
    if (!restored) scatter(true);

    tiles.forEach((t) => {
      const el = t.el;
      let grab = null;
      el.addEventListener('pointerdown', (ev) => {
        el.setPointerCapture(ev.pointerId);
        const r = board.getBoundingClientRect();
        grab = { dx: ev.clientX - (r.left + (t.x / 100) * r.width), dy: ev.clientY - (r.top + (t.y / 100) * r.height) };
        top += 1;
        el.style.zIndex = String(top);
        el.classList.add('is-held');
      });
      el.addEventListener('pointermove', (ev) => {
        if (!grab) return;
        const r = board.getBoundingClientRect();
        t.x = ((ev.clientX - grab.dx - r.left) / r.width) * 100;
        t.y = ((ev.clientY - grab.dy - r.top) / r.height) * 100;
        clampPos(t);
        place(t);
      });
      const drop = () => {
        if (!grab) return;
        grab = null;
        el.classList.remove('is-held');
        save();
      };
      el.addEventListener('pointerup', drop);
      el.addEventListener('pointercancel', drop);

      // Keyboard: Space picks the magnet up, arrows slide it, Space or Escape sets it down.
      el.addEventListener('keydown', (ev) => {
        if (ev.key === ' ' || ev.key === 'Enter') {
          ev.preventDefault();
          if (held === t) { held = null; el.setAttribute('aria-pressed', 'false'); el.classList.remove('is-held'); save(); }
          else {
            held = t;
            top += 1;
            el.style.zIndex = String(top);
            el.setAttribute('aria-pressed', 'true');
            el.classList.add('is-held');
          }
          return;
        }
        if (held !== t) return;
        const step = ev.shiftKey ? 8 : 2.5;
        if (ev.key === 'ArrowLeft') t.x -= step;
        else if (ev.key === 'ArrowRight') t.x += step;
        else if (ev.key === 'ArrowUp') t.y -= step * 1.5;
        else if (ev.key === 'ArrowDown') t.y += step * 1.5;
        else if (ev.key === 'Escape') { held = null; el.setAttribute('aria-pressed', 'false'); el.classList.remove('is-held'); save(); return; }
        else return;
        ev.preventDefault();
        clampPos(t);
        place(t);
      });
      el.addEventListener('blur', () => {
        if (held === t) { held = null; el.setAttribute('aria-pressed', 'false'); el.classList.remove('is-held'); save(); }
      });
    });

    root.querySelector('[data-ik-action="shuffle"]').addEventListener('click', () => {
      scatter(false);
      poem.textContent = 'Fresh pile, empty strip. Begin again.';
    });

    // Read the poem strip like a page: lines top to bottom, words left to right.
    // Suffix magnets (s, ed, ing, ly) join the word before them.
    root.querySelector('[data-ik-action="read"]').addEventListener('click', () => {
      const bh = board.clientHeight || 1;
      const lineGap = ((tiles[0].el.offsetHeight * 0.6) / bh) * 100;
      const inStrip = tiles.filter((t) => t.y + ((t.el.offsetHeight / bh) * 100) / 2 >= STRIP_TOP);
      if (!inStrip.length) {
        poem.textContent = 'The poem strip is empty. Slide a few words down below the dashed line.';
        return;
      }
      const lines = [];
      inStrip.sort((a, b) => a.y - b.y).forEach((t) => {
        const line = lines[lines.length - 1];
        if (line && t.y - line.y < lineGap) line.items.push(t);
        else lines.push({ y: t.y, items: [t] });
      });
      const text = lines.map((l) => l.items.sort((a, b) => a.x - b.x).reduce((acc, t) => {
        const w = t.el.textContent;
        if (!acc) return w;
        return SUFFIXES.has(w) ? acc + w : `${acc} ${w}`;
      }, '')).join(' / ');
      poem.textContent = `\u201c${text}\u201d`;
    });

    window.addEventListener('resize', () => tiles.forEach((t) => { clampPos(t); place(t); }));
  });
})();
