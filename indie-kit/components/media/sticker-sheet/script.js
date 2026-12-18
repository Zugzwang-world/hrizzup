(() => {
  'use strict';
  const P = 'ik-sticker-sheet';
  const KEY = 'ik:sticker-sheet';

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const slots = [...root.querySelectorAll(`.${P}__slot`)];
    const lid = root.querySelector(`.${P}__lid`);
    const reset = root.querySelector(`.${P}__reset`);
    if (!slots.length || !lid) return;
    const placed = new Map(); // slot index -> button on the lid
    const clamp = (v) => Math.min(94, Math.max(6, v));

    const refresh = () => root.classList.toggle(`${P}--has`, placed.size > 0);
    const save = () => {
      try {
        const out = [...placed.entries()].map(([i, el]) => [i, parseFloat(el.style.getPropertyValue('--ik-x')), parseFloat(el.style.getPropertyValue('--ik-y')), parseFloat(el.style.getPropertyValue('--ik-rot'))]);
        localStorage.setItem(KEY, JSON.stringify(out));
      } catch (err) { /* private mode: fine */ }
    };
    const unstick = (i) => {
      const el = placed.get(i);
      if (!el) return;
      el.remove();
      placed.delete(i);
      slots[i].classList.remove('is-peeled');
      slots[i].disabled = false;
      refresh();
      save();
      slots[i].focus();
    };
    const move = (el, x, y) => {
      el.style.setProperty('--ik-x', `${clamp(x)}%`);
      el.style.setProperty('--ik-y', `${clamp(y)}%`);
    };
    const stick = (i, x, y, rot) => {
      if (placed.has(i)) return;
      const svg = slots[i].querySelector('svg').cloneNode(true);
      svg.setAttribute('class', '');
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `${P}__stuck`;
      el.setAttribute('aria-label', `${slots[i].getAttribute('aria-label').replace('Peel sticker: ', '')} sticker on lid. Arrow keys move it, Delete peels it off.`);
      el.appendChild(svg);
      move(el, x, y);
      el.style.setProperty('--ik-rot', `${rot}deg`);
      lid.appendChild(el);
      placed.set(i, el);
      slots[i].classList.add('is-peeled');
      slots[i].disabled = true;
      refresh();

      let start = null;
      el.addEventListener('pointerdown', (e) => {
        el.setPointerCapture(e.pointerId);
        el.classList.add('is-drag');
        const r = lid.getBoundingClientRect();
        start = { r, dx: e.clientX - (parseFloat(el.style.getPropertyValue('--ik-x')) / 100) * r.width, dy: e.clientY - (parseFloat(el.style.getPropertyValue('--ik-y')) / 100) * r.height };
      });
      el.addEventListener('pointermove', (e) => {
        if (!start) return;
        move(el, ((e.clientX - start.dx) / start.r.width) * 100, ((e.clientY - start.dy) / start.r.height) * 100);
      });
      const drop = () => { if (start) { start = null; el.classList.remove('is-drag'); save(); } };
      el.addEventListener('pointerup', drop);
      el.addEventListener('pointercancel', drop);
      el.addEventListener('keydown', (e) => {
        const x = parseFloat(el.style.getPropertyValue('--ik-x'));
        const y = parseFloat(el.style.getPropertyValue('--ik-y'));
        const step = e.shiftKey ? 8 : 3;
        if (e.key === 'ArrowLeft') move(el, x - step, y);
        else if (e.key === 'ArrowRight') move(el, x + step, y);
        else if (e.key === 'ArrowUp') move(el, x, y - step);
        else if (e.key === 'ArrowDown') move(el, x, y + step);
        else if (e.key === 'Delete' || e.key === 'Backspace') unstick(i);
        else return;
        e.preventDefault();
        save();
      });
    };

    slots.forEach((slot, i) => {
      slot.addEventListener('click', () => {
        const n = placed.size;
        stick(i, 22 + ((n * 23) % 56) + Math.random() * 6, 24 + ((n * 31) % 50) + Math.random() * 6, Math.round(Math.random() * 40 - 20));
        save();
      });
    });
    if (reset) {
      reset.addEventListener('click', () => { [...placed.keys()].forEach((i) => { placed.get(i).remove(); placed.delete(i); slots[i].classList.remove('is-peeled'); slots[i].disabled = false; }); refresh(); save(); });
    }
    try {
      const old = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (Array.isArray(old)) old.forEach(([i, x, y, rot]) => { if (slots[i]) stick(i, x, y, rot); });
    } catch (err) { /* ignore */ }
    let fresh = true;
    try { fresh = localStorage.getItem(KEY) === null; } catch (err) { fresh = true; }
    if (!placed.size && fresh) {
      [[0, 30, 34, -12], [2, 62, 28, 9], [4, 44, 64, 14], [5, 74, 66, -8]].forEach(([i, x, y, r]) => stick(i, x, y, r));
    }
    refresh();
  });
})();
