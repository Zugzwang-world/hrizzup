(() => {
  'use strict';
  const KEY = 'ik:sticker-pack';

  const labels = {
    toast: 'Toast', star: 'Star', mushroom: 'Mushroom', tape: 'Tape', cloud: 'Cloud', moon: 'Moon'
  };

  document.querySelectorAll('.ik-sticker-pack').forEach((root, index) => {
    const board = root.querySelector('.ik-sticker-pack__board');
    const status = root.querySelector('.ik-sticker-pack__status');
    const reset = root.querySelector('.ik-sticker-pack__reset');
    const stickers = [...root.querySelectorAll('.ik-sticker-pack__sticker')];
    if (!board || !stickers.length) return;

    const step = parseFloat(root.dataset.ikStep) || 2;
    const storeKey = `${KEY}:${root.id || index}`;
    const home = new Map();
    let top = 30;

    const say = (text) => { if (status) status.textContent = text; };
    const nameOf = (el) => labels[el.dataset.ikName] || el.dataset.ikName || 'Sticker';
    const num = (v) => parseFloat(v) || 0;

    stickers.forEach((el) => {
      home.set(el, [num(el.style.getPropertyValue('--x')), num(el.style.getPropertyValue('--y'))]);
    });

    const place = (el, x, y) => {
      const w = (el.offsetWidth / board.clientWidth) * 100;
      const h = (el.offsetHeight / board.clientHeight) * 100;
      const nx = Math.min(Math.max(x, 0), Math.max(0, 100 - w));
      const ny = Math.min(Math.max(y, 0), Math.max(0, 100 - h));
      el.style.setProperty('--x', `${nx.toFixed(2)}%`);
      el.style.setProperty('--y', `${ny.toFixed(2)}%`);
      return [nx, ny];
    };

    const save = () => {
      try {
        const data = {};
        stickers.forEach((el) => {
          data[el.dataset.ikName] = [num(el.style.getPropertyValue('--x')), num(el.style.getPropertyValue('--y'))];
        });
        localStorage.setItem(storeKey, JSON.stringify(data));
      } catch (err) { /* private mode: positions just reset next visit */ }
    };

    try {
      const saved = JSON.parse(localStorage.getItem(storeKey) || 'null');
      if (saved) {
        stickers.forEach((el) => {
          const p = saved[el.dataset.ikName];
          if (Array.isArray(p)) place(el, num(p[0]), num(p[1]));
        });
      }
    } catch (err) { /* ignore a bad save */ }

    stickers.forEach((el) => {
      let startX = 0, startY = 0, originX = 0, originY = 0, dragging = false, moved = false;

      el.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        dragging = true;
        moved = false;
        startX = e.clientX;
        startY = e.clientY;
        originX = num(el.style.getPropertyValue('--x'));
        originY = num(el.style.getPropertyValue('--y'));
        el.style.zIndex = String(++top);
        el.setPointerCapture(e.pointerId);
      });

      el.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (!moved && Math.hypot(dx, dy) < 5) return;
        if (!moved) {
          moved = true;
          el.classList.add('ik-sticker-pack__sticker--drag');
          el.classList.remove('ik-sticker-pack__sticker--peeled');
        }
        place(el, originX + (dx / board.clientWidth) * 100, originY + (dy / board.clientHeight) * 100);
      });

      const end = () => {
        if (!dragging) return;
        dragging = false;
        el.classList.remove('ik-sticker-pack__sticker--drag');
        if (moved) {
          save();
          say(`${nameOf(el)} stuck down in a new spot.`);
        }
      };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);

      // Click (or Enter / Space) peels the sticker up, again sticks it back.
      el.addEventListener('click', () => {
        if (moved) { moved = false; return; }
        const peeled = el.classList.toggle('ik-sticker-pack__sticker--peeled');
        el.style.zIndex = String(++top);
        say(peeled ? `${nameOf(el)} peeled off! Click again to stick it back.` : `${nameOf(el)} stuck back down. Firmly.`);
      });

      el.addEventListener('keydown', (e) => {
        const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (!dir) return;
        e.preventDefault();
        el.classList.remove('ik-sticker-pack__sticker--peeled');
        place(el, num(el.style.getPropertyValue('--x')) + dir[0] * step, num(el.style.getPropertyValue('--y')) + dir[1] * step);
        save();
        say(`${nameOf(el)} moved.`);
      });
    });

    if (reset) {
      reset.addEventListener('click', () => {
        stickers.forEach((el) => {
          const p = home.get(el);
          el.classList.remove('ik-sticker-pack__sticker--peeled');
          el.style.zIndex = '';
          place(el, p[0], p[1]);
        });
        try { localStorage.removeItem(storeKey); } catch (err) { /* nothing saved */ }
        say('Lid reset. Every sticker back where the shop put it.');
      });
    }
  });
})();
