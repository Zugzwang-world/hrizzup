(() => {
  'use strict';
  const P = 'ik-drag-cards-by-header';
  const KEY = 'ik:drag-cards-by-header';

  document.querySelectorAll('.' + P).forEach((root, rootIndex) => {
    const cards = [...root.querySelectorAll('.' + P + '__card')];
    const reset = root.querySelector('.' + P + '__reset');
    const storeKey = KEY + ':' + rootIndex;
    let z = 10;
    // Positions are kept as fractions of the free space so they survive resizing.
    const pos = new Map();

    const free = (card) => ({
      w: Math.max(0, root.clientWidth - card.offsetWidth),
      h: Math.max(0, root.clientHeight - card.offsetHeight),
    });
    const place = (card) => {
      const f = free(card);
      const p = pos.get(card);
      card.style.setProperty('--ik-x', Math.round(p.fx * f.w) + 'px');
      card.style.setProperty('--ik-y', Math.round(p.fy * f.h) + 'px');
    };
    const setPx = (card, x, y) => {
      const f = free(card);
      const cx = Math.min(f.w, Math.max(0, x));
      const cy = Math.min(f.h, Math.max(0, y));
      pos.set(card, { fx: f.w ? cx / f.w : 0, fy: f.h ? cy / f.h : 0 });
      card.style.setProperty('--ik-x', Math.round(cx) + 'px');
      card.style.setProperty('--ik-y', Math.round(cy) + 'px');
    };
    const current = (card) => {
      const f = free(card);
      const p = pos.get(card);
      return { x: p.fx * f.w, y: p.fy * f.h };
    };
    const save = () => {
      try {
        localStorage.setItem(storeKey, JSON.stringify(cards.map((c) => pos.get(c))));
      } catch (err) { /* private mode: positions simply are not remembered */ }
    };
    const layoutDefault = () => {
      cards.forEach((c) => {
        pos.set(c, { fx: (parseFloat(c.dataset.ikX) || 0) / 100, fy: (parseFloat(c.dataset.ikY) || 0) / 100 });
        place(c);
      });
    };
    const front = (card) => { z += 1; card.style.zIndex = String(z); };

    layoutDefault();
    try {
      const saved = JSON.parse(localStorage.getItem(storeKey) || 'null');
      if (Array.isArray(saved) && saved.length === cards.length) {
        saved.forEach((p, i) => {
          if (p && typeof p.fx === 'number' && typeof p.fy === 'number') { pos.set(cards[i], p); place(cards[i]); }
        });
      }
    } catch (err) { /* ignore a bad saved value */ }

    cards.forEach((card) => {
      const grip = card.querySelector('.' + P + '__grip');
      if (!grip) return;
      let drag = null;

      grip.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        const c = current(card);
        drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: c.x, y: c.y };
        grip.setPointerCapture(e.pointerId);
        card.classList.add(P + '__card--held');
        front(card);
        e.preventDefault();
        grip.focus();
      });
      grip.addEventListener('pointermove', (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        setPx(card, drag.x + e.clientX - drag.sx, drag.y + e.clientY - drag.sy);
      });
      const end = (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        drag = null;
        card.classList.remove(P + '__card--held');
        save();
      };
      grip.addEventListener('pointerup', end);
      grip.addEventListener('pointercancel', end);

      grip.addEventListener('keydown', (e) => {
        const step = e.shiftKey ? 48 : 12;
        const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
        if (!d) return;
        e.preventDefault();
        const c = current(card);
        setPx(card, c.x + d[0], c.y + d[1]);
        front(card);
        save();
      });
    });

    if (reset) {
      reset.addEventListener('click', () => {
        layoutDefault();
        try { localStorage.removeItem(storeKey); } catch (err) { /* nothing to clear */ }
      });
    }
    window.addEventListener('resize', () => cards.forEach(place));
  });
})();
