(() => {
  'use strict';
  const KEY = 'ik:zine-cutout-page';

  document.querySelectorAll('.ik-zine-cutout-page').forEach((root) => {
    const board = root.querySelector('.ik-zine-cutout-page__board');
    const pieces = [...root.querySelectorAll('.ik-zine-cutout-page__piece')];
    const shuffle = root.querySelector('.ik-zine-cutout-page__shuffle');
    const reset = root.querySelector('.ik-zine-cutout-page__reset');
    const state = pieces.map(() => ({ x: 0, y: 0, r: null }));
    const baseR = pieces.map((p) => getComputedStyle(p).getPropertyValue('--ik-r').trim() || '0deg');
    const LIMIT = 140;

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (Array.isArray(saved) && saved.length === pieces.length) saved.forEach((s, i) => { if (s && typeof s.x === 'number' && typeof s.y === 'number') { state[i].x = s.x; state[i].y = s.y; } });
    } catch (err) { /* ignore */ }

    const put = (i) => {
      const s = state[i];
      pieces[i].style.setProperty('--ik-x', `${s.x}px`);
      pieces[i].style.setProperty('--ik-y', `${s.y}px`);
      pieces[i].style.setProperty('--ik-r', s.r === null ? baseR[i] : `${s.r}deg`);
    };
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state.map(({ x, y }) => ({ x, y })))); } catch (err) { /* ignore */ } };
    const clamp = (v) => Math.max(-LIMIT, Math.min(LIMIT, v));

    pieces.forEach((p, i) => {
      put(i);
      let start = null;
      p.addEventListener('pointerdown', (e) => {
        start = { px: e.clientX, py: e.clientY, x: state[i].x, y: state[i].y };
        p.classList.add('is-dragging');
        p.setPointerCapture(e.pointerId);
      });
      p.addEventListener('pointermove', (e) => {
        if (!start) return;
        state[i].x = clamp(start.x + e.clientX - start.px);
        state[i].y = clamp(start.y + e.clientY - start.py);
        put(i);
      });
      const end = () => { if (!start) return; start = null; p.classList.remove('is-dragging'); save(); };
      p.addEventListener('pointerup', end);
      p.addEventListener('pointercancel', end);
      p.addEventListener('keydown', (e) => {
        const step = e.shiftKey ? 24 : 8;
        const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
        if (!d) return;
        e.preventDefault();
        state[i].x = clamp(state[i].x + d[0]);
        state[i].y = clamp(state[i].y + d[1]);
        put(i);
        save();
      });
    });

    shuffle.addEventListener('click', () => {
      pieces.forEach((_, i) => {
        state[i].x = Math.round((Math.random() - 0.5) * 120);
        state[i].y = Math.round((Math.random() - 0.5) * 60);
        state[i].r = Math.round((Math.random() - 0.5) * 16);
        put(i);
      });
      save();
    });
    reset.addEventListener('click', () => {
      pieces.forEach((_, i) => { state[i] = { x: 0, y: 0, r: null }; put(i); });
      save();
    });
    void board;
  });
})();
