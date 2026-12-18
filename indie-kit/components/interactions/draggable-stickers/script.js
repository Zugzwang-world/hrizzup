(() => {
  'use strict';
  const KEY = 'ik:draggable-stickers';
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  document.querySelectorAll('.ik-draggable-stickers').forEach((root) => {
    const board = root.querySelector('.ik-draggable-stickers__board');
    const stickers = [...root.querySelectorAll('.ik-draggable-stickers__sticker')];
    const resetBtn = root.querySelector('.ik-draggable-stickers__reset');
    const status = root.querySelector('.ik-draggable-stickers__status');
    if (!board || !stickers.length) return;

    const storeKey = `${KEY}:${root.dataset.ikStore || 'main'}`;
    const defaults = {};
    const pos = {};
    let saved = {};
    let zTop = 1;
    let drag = null;

    try {
      saved = JSON.parse(localStorage.getItem(storeKey)) || {};
    } catch (err) { saved = {}; }

    const apply = (s) => {
      const p = pos[s.dataset.ikId];
      s.style.setProperty('--ik-x', `${p[0].toFixed(2)}%`);
      s.style.setProperty('--ik-y', `${p[1].toFixed(2)}%`);
    };

    const save = () => {
      try { localStorage.setItem(storeKey, JSON.stringify(pos)); } catch (err) { /* ignore */ }
    };

    const say = (text) => { if (status) status.textContent = text; };

    stickers.forEach((s, i) => {
      const id = s.dataset.ikId || `s${i}`;
      s.dataset.ikId = id;
      defaults[id] = [Number(s.dataset.ikX) || 50, Number(s.dataset.ikY) || 50];
      const sv = saved[id];
      pos[id] = Array.isArray(sv) && sv.length === 2 && sv.every(Number.isFinite) ? [clamp(sv[0], 4, 96), clamp(sv[1], 4, 96)] : defaults[id].slice();
      s.style.setProperty('--ik-rot', `${Number(s.dataset.ikRot) || 0}deg`);
      apply(s);
      if (!s.hasAttribute('aria-describedby')) s.title = 'Drag me, or use the arrow keys';
    });

    const lift = (s) => {
      zTop += 1;
      s.style.zIndex = String(zTop);
    };

    stickers.forEach((s) => {
      const id = s.dataset.ikId;

      s.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        s.focus({ preventScroll: true });
        const b = board.getBoundingClientRect();
        const cx = b.left + board.clientLeft + (pos[id][0] / 100) * board.clientWidth;
        const cy = b.top + board.clientTop + (pos[id][1] / 100) * board.clientHeight;
        drag = { id, dx: e.clientX - cx, dy: e.clientY - cy };
        s.setPointerCapture(e.pointerId);
        s.classList.add('ik-draggable-stickers__sticker--lifted');
        lift(s);
      });

      s.addEventListener('pointermove', (e) => {
        if (!drag || drag.id !== id) return;
        const b = board.getBoundingClientRect();
        pos[id] = [
          clamp(((e.clientX - drag.dx - b.left - board.clientLeft) / board.clientWidth) * 100, 4, 96),
          clamp(((e.clientY - drag.dy - b.top - board.clientTop) / board.clientHeight) * 100, 4, 96)
        ];
        apply(s);
      });

      const drop = () => {
        if (!drag || drag.id !== id) return;
        drag = null;
        s.classList.remove('ik-draggable-stickers__sticker--lifted');
        save();
      };
      s.addEventListener('pointerup', drop);
      s.addEventListener('pointercancel', drop);

      s.addEventListener('keydown', (e) => {
        const step = e.shiftKey ? 6 : 1.5;
        const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
        const m = moves[e.key];
        if (!m) return;
        e.preventDefault();
        pos[id] = [clamp(pos[id][0] + m[0], 4, 96), clamp(pos[id][1] + m[1], 4, 96)];
        apply(s);
        lift(s);
        save();
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        stickers.forEach((s) => {
          pos[s.dataset.ikId] = defaults[s.dataset.ikId].slice();
          apply(s);
          s.style.zIndex = '';
        });
        try { localStorage.removeItem(storeKey); } catch (err) { /* ignore */ }
        say('Stickers peeled back to where they started');
      });
    }
  });
})();
