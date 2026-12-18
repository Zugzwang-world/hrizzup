(() => {
  'use strict';
  const B = 'ik-critter-row-drag';
  const KEY = 'ik:critter-row-drag';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.' + B).forEach((root, rootIndex) => {
    const items = [...root.querySelectorAll('.' + B + '__critter')];
    const reset = root.querySelector('.' + B + '__reset');
    const step = parseInt(root.dataset.ikStep, 10) || 12;
    const store = KEY + ':' + rootIndex;
    const pos = items.map(() => ({ x: 0, y: 0 }));
    let top = 1;

    const apply = (i) => {
      items[i].style.setProperty('--ik-x', pos[i].x + 'px');
      items[i].style.setProperty('--ik-y', pos[i].y + 'px');
    };
    const save = () => {
      try { localStorage.setItem(store, JSON.stringify(pos)); } catch (err) { /* ignore */ }
    };
    const clamp = (i, x, y) => {
      const it = items[i].parentElement;
      const el = items[i];
      const rr = root.getBoundingClientRect();
      const base = it.getBoundingClientRect();
      const natLeft = base.left - rr.left + (el.offsetLeft || 0);
      const natTop = base.top - rr.top + (el.offsetTop || 0);
      const minX = -natLeft;
      const maxX = rr.width - natLeft - el.offsetWidth;
      const minY = -natTop;
      const maxY = rr.height - natTop - el.offsetHeight;
      return [Math.min(Math.max(x, minX), Math.max(minX, maxX)), Math.min(Math.max(y, minY), Math.max(minY, maxY))];
    };
    const tamed = () => root.classList.add(B + '--tamed');
    const raise = (i) => { top += 1; items[i].style.setProperty('--ik-z', String(top)); };

    try {
      const saved = JSON.parse(localStorage.getItem(store) || 'null');
      if (Array.isArray(saved) && saved.length === items.length) {
        saved.forEach((p, i) => {
          if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) pos[i] = { x: p.x, y: p.y };
        });
        if (saved.some((p) => p && (p.x || p.y))) tamed();
      }
    } catch (err) { /* ignore */ }
    items.forEach((_, i) => apply(i));

    items.forEach((el, i) => {
      let start = null;

      el.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        start = { px: e.clientX, py: e.clientY, x: pos[i].x, y: pos[i].y, moved: false, lastX: e.clientX };
        el.setPointerCapture(e.pointerId);
        el.classList.add(B + '__critter--held');
        raise(i);
      });
      el.addEventListener('pointermove', (e) => {
        if (!start) return;
        const dx = e.clientX - start.px;
        const dy = e.clientY - start.py;
        if (!start.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
        start.moved = true;
        const [x, y] = clamp(i, start.x + dx, start.y + dy);
        pos[i] = { x, y };
        apply(i);
        if (!reduced) {
          const tilt = Math.max(-16, Math.min(16, (e.clientX - start.lastX) * 1.6));
          el.style.setProperty('--ik-tilt', tilt + 'deg');
        }
        start.lastX = e.clientX;
      });
      const end = () => {
        if (!start) return;
        const moved = start.moved;
        start = null;
        el.classList.remove(B + '__critter--held');
        el.style.setProperty('--ik-tilt', '0deg');
        if (moved) { tamed(); save(); }
      };
      el.addEventListener('pointerup', (e) => {
        const wasTap = start && !start.moved;
        end();
        if (wasTap && !reduced) {
          el.classList.remove(B + '__critter--hop');
          void el.offsetWidth;
          el.classList.add(B + '__critter--hop');
        }
      });
      el.addEventListener('pointercancel', end);
      el.addEventListener('keydown', (e) => {
        const k = e.key;
        const s = e.shiftKey ? step * 4 : step;
        let dx = 0;
        let dy = 0;
        if (k === 'ArrowLeft') dx = -s;
        else if (k === 'ArrowRight') dx = s;
        else if (k === 'ArrowUp') dy = -s;
        else if (k === 'ArrowDown') dy = s;
        else if (k === 'Home' || k === 'Escape') {
          pos[i] = { x: 0, y: 0 };
          apply(i);
          save();
          return;
        } else return;
        e.preventDefault();
        raise(i);
        const [x, y] = clamp(i, pos[i].x + dx, pos[i].y + dy);
        pos[i] = { x, y };
        apply(i);
        tamed();
        save();
      });
      el.addEventListener('dragstart', (e) => e.preventDefault());
    });

    if (reset) {
      reset.addEventListener('click', () => {
        items.forEach((_, i) => { pos[i] = { x: 0, y: 0 }; apply(i); });
        root.classList.remove(B + '--tamed');
        save();
      });
    }
  });
})();
