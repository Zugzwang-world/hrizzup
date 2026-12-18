(() => {
  'use strict';
  const BASE = 'ik-minimal-void-draggable-shapes';
  const KEY = 'ik:minimal-void-draggable-shapes';

  document.querySelectorAll('.' + BASE).forEach((root, index) => {
    const field = root.querySelector('.' + BASE + '__shapes');
    const shapes = [...root.querySelectorAll('.' + BASE + '__shape')];
    const where = root.querySelector('.' + BASE + '__where');
    const tidy = root.querySelector('.' + BASE + '__tidy');
    const copy = root.querySelector('.' + BASE + '__copy');
    const code = root.querySelector('.' + BASE + '__code');
    if (!field || !shapes.length) return;

    const store = KEY + ':' + index;
    const held = BASE + '__shape--held';
    const pos = new Map();
    const homes = new Map();
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(store) || '{}') || {}; } catch (err) { saved = {}; }

    const clamp = (n) => Math.min(100, Math.max(0, n));
    const place = (el, x, y) => {
      const p = { x: clamp(x), y: clamp(y) };
      pos.set(el, p);
      el.style.setProperty('--ik-x', p.x.toFixed(2));
      el.style.setProperty('--ik-y', p.y.toFixed(2));
    };
    const save = () => {
      const out = {};
      shapes.forEach((el) => { const p = pos.get(el); out[el.dataset.ikKey] = [p.x, p.y]; });
      try { localStorage.setItem(store, JSON.stringify(out)); } catch (err) { /* private mode: positions last for this visit only */ }
    };
    const arrive = (el) => {
      shapes.forEach((s) => s.removeAttribute('aria-current'));
      if (el) el.setAttribute('aria-current', 'page');
      if (where) where.textContent = el ? (el.dataset.ikTo || el.textContent.trim()) : (where.dataset.ikEmpty || '');
    };

    shapes.forEach((el) => {
      const home = [Number(el.dataset.ikX) || 0, Number(el.dataset.ikY) || 0];
      homes.set(el, home);
      const start = Array.isArray(saved[el.dataset.ikKey]) ? saved[el.dataset.ikKey] : home;
      place(el, Number(start[0]) || 0, Number(start[1]) || 0);

      let drag = null;
      let moved = false;
      let droppedAt = -1000;

      el.addEventListener('pointerdown', (e) => {
        if (e.button) return;
        const p = pos.get(el);
        drag = { px: e.clientX, py: e.clientY, x: p.x, y: p.y };
        moved = false;
        try { el.setPointerCapture(e.pointerId); } catch (err) { /* no capture: dragging still works inside the shape */ }
      });
      el.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const dx = e.clientX - drag.px;
        const dy = e.clientY - drag.py;
        if (!moved && Math.hypot(dx, dy) < 5) return;
        moved = true;
        el.classList.add(held);
        const roomX = field.clientWidth - el.offsetWidth;
        const roomY = field.clientHeight - el.offsetHeight;
        place(el, drag.x + (roomX > 0 ? (dx / roomX) * 100 : 0), drag.y + (roomY > 0 ? (dy / roomY) * 100 : 0));
      });
      const drop = () => {
        if (!drag) return;
        drag = null;
        el.classList.remove(held);
        if (moved) { droppedAt = performance.now(); save(); }
      };
      el.addEventListener('pointerup', drop);
      el.addEventListener('pointercancel', drop);
      el.addEventListener('dragstart', (e) => e.preventDefault());

      // A press travels; the click that ends a drag does not.
      el.addEventListener('click', (e) => {
        e.preventDefault();
        if (performance.now() - droppedAt < 400) return;
        arrive(el);
      });
      el.addEventListener('keydown', (e) => {
        const step = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key];
        if (!step) return;
        e.preventDefault();
        const p = pos.get(el);
        place(el, p.x + step[0], p.y + step[1]);
        save();
      });
    });

    root.classList.add(BASE + '--live');

    if (tidy) {
      tidy.addEventListener('click', () => {
        shapes.forEach((el) => { const h = homes.get(el); place(el, h[0], h[1]); });
        try { localStorage.removeItem(store); } catch (err) { /* nothing was stored */ }
        arrive(null);
      });
    }

    if (copy && code) {
      copy.addEventListener('click', () => {
        code.focus();
        code.select();
        const ok = () => { copy.textContent = copy.dataset.ikDone || 'copied.'; };
        const no = () => { copy.textContent = copy.dataset.ikFail || 'selected.'; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code.value).then(ok, no);
        else no();
      });
    }
  });
})();
