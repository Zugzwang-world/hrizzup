(() => {
  'use strict';
  const KEY = 'ik:draggable-shape-nav';
  const P = 'ik-draggable-shape-nav';
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const board = root.querySelector(`.${P}__board`);
    const here = root.querySelector(`.${P}__here`);
    const blurb = root.querySelector(`.${P}__blurb`);
    const shapes = [...root.querySelectorAll(`.${P}__shape`)];
    if (!board || !shapes.length) return;

    const home = shapes.map((s) => [Number(s.dataset.x), Number(s.dataset.y)]);
    let pos = home.map((p) => p.slice());
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (Array.isArray(saved) && saved.length === shapes.length) pos = saved;
    } catch (err) { /* ignore */ }

    const place = () => shapes.forEach((s, i) => {
      s.style.setProperty('--ik-px', pos[i][0].toFixed(2));
      s.style.setProperty('--ik-py', pos[i][1].toFixed(2));
    });
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(pos)); } catch (err) { /* ignore */ } };
    const animate = (fn) => {
      shapes.forEach((s) => s.classList.add(`${P}__shape--tidy`));
      fn();
      place();
      save();
      setTimeout(() => shapes.forEach((s) => s.classList.remove(`${P}__shape--tidy`)), 600);
    };

    const go = (s) => {
      shapes.forEach((o) => { if (o === s) o.setAttribute('aria-current', 'page'); else o.removeAttribute('aria-current'); });
      here.textContent = s.dataset.title || s.textContent.trim();
      blurb.textContent = s.dataset.blurb || '';
    };

    shapes.forEach((s, i) => {
      let start = null;
      let moved = false;
      s.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        const r = board.getBoundingClientRect();
        start = { x: e.clientX, y: e.clientY, px: pos[i][0], py: pos[i][1], w: r.width, h: r.height };
        moved = false;
        s.setPointerCapture(e.pointerId);
      });
      s.addEventListener('pointermove', (e) => {
        if (!start) return;
        const dx = e.clientX - start.x;
        const dy = e.clientY - start.y;
        if (!moved && Math.hypot(dx, dy) < 5) return;
        moved = true;
        s.classList.add(`${P}__shape--dragging`);
        pos[i] = [clamp(start.px + (dx / start.w) * 100, 6, 94), clamp(start.py + (dy / start.h) * 100, 8, 92)];
        place();
      });
      const end = () => {
        if (!start) return;
        start = null;
        s.classList.remove(`${P}__shape--dragging`);
        if (moved) save();
      };
      s.addEventListener('pointerup', end);
      s.addEventListener('pointercancel', end);
      s.addEventListener('click', (e) => {
        e.preventDefault();
        if (moved) { moved = false; return; }
        go(s);
      });
      s.addEventListener('dragstart', (e) => e.preventDefault());
      s.addEventListener('keydown', (e) => {
        const step = e.shiftKey ? 8 : 3;
        const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
        if (!d) return;
        e.preventDefault();
        pos[i] = [clamp(pos[i][0] + d[0], 6, 94), clamp(pos[i][1] + d[1], 8, 92)];
        place();
        save();
      });
    });

    root.querySelector(`.${P}__tidy`).addEventListener('click', () => animate(() => {
      pos = shapes.map((_, i) => [14 + (i * 72) / Math.max(1, shapes.length - 1), 90]);
    }));
    root.querySelector(`.${P}__scatter`).addEventListener('click', () => animate(() => {
      pos = shapes.map(() => [10 + Math.random() * 80, 12 + Math.random() * 76]);
    }));
    root.querySelector(`.${P}__reset`).addEventListener('click', () => animate(() => {
      pos = home.map((p) => p.slice());
    }));

    place();
  });
})();
