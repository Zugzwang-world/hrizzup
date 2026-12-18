(() => {
  'use strict';

  document.querySelectorAll('.ik-window-draggable').forEach((root) => {
    const desk = root.querySelector('.ik-window-draggable__desk');
    const wins = [...root.querySelectorAll('.ik-window-draggable__win')];
    const tidy = root.querySelector('.ik-window-draggable__tidy');
    if (!desk || !wins.length) return;
    const step = parseInt(root.dataset.ikStep, 10) || 12;
    let top = 1;

    const clamp = (win, x, y) => {
      const maxX = Math.max(0, desk.clientWidth - win.offsetWidth);
      const maxY = Math.max(0, desk.clientHeight - win.offsetHeight);
      return [Math.min(Math.max(0, x), maxX), Math.min(Math.max(0, y), maxY)];
    };
    const place = (win, x, y) => {
      const [cx, cy] = clamp(win, x, y);
      win.style.left = `${cx}px`;
      win.style.top = `${cy}px`;
    };
    const raise = (win) => {
      wins.forEach((w) => w.classList.toggle('ik-window-draggable__win--active', w === win));
      top += 1;
      win.style.zIndex = String(top);
    };
    const home = () => {
      wins.forEach((win, i) => {
        const px = (parseFloat(win.dataset.ikX) || 0) / 100;
        const py = (parseFloat(win.dataset.ikY) || 0) / 100;
        place(win, px * desk.clientWidth, py * desk.clientHeight);
        win.style.zIndex = String(i + 1);
      });
      top = wins.length;
    };

    home();
    raise(wins[wins.length - 1]);

    wins.forEach((win) => {
      const handle = win.querySelector('.ik-window-draggable__title');
      if (!handle) return;
      win.addEventListener('pointerdown', () => raise(win));
      win.addEventListener('focusin', () => raise(win));

      handle.addEventListener('pointerdown', (ev) => {
        if (ev.button !== undefined && ev.button !== 0) return;
        const startX = ev.clientX;
        const startY = ev.clientY;
        const baseX = win.offsetLeft;
        const baseY = win.offsetTop;
        handle.setPointerCapture(ev.pointerId);
        win.classList.add('ik-window-draggable__win--dragging');
        const move = (e) => place(win, baseX + e.clientX - startX, baseY + e.clientY - startY);
        const up = () => {
          win.classList.remove('ik-window-draggable__win--dragging');
          handle.removeEventListener('pointermove', move);
          handle.removeEventListener('pointerup', up);
          handle.removeEventListener('pointercancel', up);
        };
        handle.addEventListener('pointermove', move);
        handle.addEventListener('pointerup', up);
        handle.addEventListener('pointercancel', up);
      });

      handle.addEventListener('keydown', (ev) => {
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
        if (!d) return;
        ev.preventDefault();
        place(win, win.offsetLeft + d[0] * step, win.offsetTop + d[1] * step);
      });
    });

    if (tidy) tidy.addEventListener('click', home);
    window.addEventListener('resize', () => wins.forEach((w) => place(w, w.offsetLeft, w.offsetTop)));
  });
})();
