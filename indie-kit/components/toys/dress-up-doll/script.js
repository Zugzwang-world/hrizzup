(() => {
  'use strict';
  const KEY = 'ik:dress-up-doll';
  const PALETTES = {
    hair: ['#6b3b1f', '#2a2018', '#d9a441', '#c4455a', '#7a5ad6', '#4fb3a6'],
    top: ['#ff7aa8', '#ffd23d', '#5ad1a4', '#7ab8ff', '#b07aff', '#ffffff'],
    bottom: ['#5a8fe0', '#2f3d6b', '#ff9f5a', '#6bbf59', '#d65b9a', '#444444'],
    shoes: ['#8a4fd3', '#ff5c5c', '#222222', '#ffffff', '#ffcf3a', '#3aa6a6'],
    extra: ['#ffcf3a', '#ff7aa8', '#7ab8ff', '#5ad1a4', '#ffffff', '#222222'],
  };
  const DEFAULTS = {
    hair: ['bob', 0], top: ['tee', 0], bottom: ['skirt', 0], shoes: ['sneakers', 0], extra: ['none', 0],
  };
  const NAMES = ['one', 'two', 'three', 'four', 'five', 'six'];

  document.querySelectorAll('.ik-dress-up-doll').forEach((root) => {
    const layers = [...root.querySelectorAll('.ik-dress-up-doll__l[data-slot]')];
    const groups = [...root.querySelectorAll('.ik-dress-up-doll__group')];
    let st = {};
    const reset = () => {
      st = {};
      Object.keys(DEFAULTS).forEach((k) => { st[k] = { opt: DEFAULTS[k][0], color: DEFAULTS[k][1] }; });
    };
    reset();
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && saved.hair) Object.keys(DEFAULTS).forEach((k) => { if (saved[k]) st[k] = saved[k]; });
    } catch (err) { /* ignore */ }

    // build swatches
    groups.forEach((g) => {
      const slot = g.dataset.slot;
      const box = g.querySelector('.ik-dress-up-doll__swatches');
      PALETTES[slot].forEach((hex, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ik-dress-up-doll__swatch';
        b.dataset.color = String(i);
        b.setAttribute('aria-label', `${slot} colour ${NAMES[i]}`);
        b.style.background = hex;
        box.appendChild(b);
      });
    });

    const render = () => {
      layers.forEach((l) => { l.hidden = st[l.dataset.slot].opt !== l.dataset.opt; });
      Object.keys(st).forEach((slot) => root.style.setProperty(`--ik-${slot}-c`, PALETTES[slot][st[slot].color]));
      groups.forEach((g) => {
        const slot = g.dataset.slot;
        g.querySelectorAll('[data-opt]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opt === st[slot].opt)));
        g.querySelectorAll('[data-color]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.color) === st[slot].color)));
      });
      try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (err) { /* ignore */ }
    };

    root.addEventListener('click', (ev) => {
      const b = ev.target.closest('button');
      if (!b) return;
      const g = b.closest('.ik-dress-up-doll__group');
      if (g) {
        const slot = g.dataset.slot;
        if (b.dataset.opt) st[slot].opt = b.dataset.opt;
        if (b.dataset.color) st[slot].color = Number(b.dataset.color);
        render();
      } else if (b.dataset.act === 'reset') { reset(); render(); } else if (b.dataset.act === 'random') {
        groups.forEach((g2) => {
          const slot = g2.dataset.slot;
          const opts = [...g2.querySelectorAll('[data-opt]')];
          st[slot].opt = opts[Math.floor(Math.random() * opts.length)].dataset.opt;
          st[slot].color = Math.floor(Math.random() * PALETTES[slot].length);
        });
        render();
      }
    });
    render();
  });
})();
