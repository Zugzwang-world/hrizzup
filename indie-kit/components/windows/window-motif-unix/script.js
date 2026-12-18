(() => {
  'use strict';

  document.querySelectorAll('.ik-window-motif-unix').forEach((root) => {
    const wins = [...root.querySelectorAll('.ik-window-motif-unix__win')];
    const dock = root.querySelector('.ik-window-motif-unix__dock');
    let z = wins.length + 1;

    const focusWin = (w) => {
      wins.forEach((o) => o.classList.toggle('ik-window-motif-unix__win--active', o === w));
      w.style.zIndex = String(z += 1);
    };

    wins.forEach((w) => {
      const bar = w.querySelector('.ik-window-motif-unix__bar');
      const title = w.querySelector('.ik-window-motif-unix__title');
      let saved = null;

      w.addEventListener('pointerdown', () => focusWin(w));
      w.addEventListener('focusin', () => focusWin(w));

      w.querySelectorAll('[data-ik-act]').forEach((b) => {
        b.addEventListener('click', () => {
          const act = b.dataset.ikAct;
          if (act === 'shade') {
            w.classList.toggle('ik-window-motif-unix__win--shaded');
          } else if (act === 'zoom') {
            const on = w.classList.toggle('ik-window-motif-unix__win--zoomed');
            if (on) { saved = [w.style.left, w.style.top]; w.style.left = ''; w.style.top = ''; }
            else if (saved) { [w.style.left, w.style.top] = saved; }
          } else if (act === 'iconify' && dock) {
            w.hidden = true;
            const icon = document.createElement('button');
            icon.type = 'button';
            icon.className = 'ik-window-motif-unix__icon';
            icon.innerHTML = '<span></span><span></span>';
            icon.lastChild.textContent = title ? title.textContent : 'window';
            icon.setAttribute('aria-label', `Restore ${icon.lastChild.textContent}`);
            icon.addEventListener('click', () => {
              w.hidden = false;
              icon.remove();
              focusWin(w);
              const again = w.querySelector('[data-ik-act="iconify"]');
              if (again) again.focus();
            });
            dock.appendChild(icon);
            icon.focus();
          }
        });
      });

      // Drag by the title bar, kept inside the desktop.
      if (bar) {
        bar.addEventListener('pointerdown', (e) => {
          if (e.target.closest('button') || w.classList.contains('ik-window-motif-unix__win--zoomed')) return;
          const rr = root.getBoundingClientRect();
          const wr = w.getBoundingClientRect();
          const dx = e.clientX - wr.left;
          const dy = e.clientY - wr.top;
          bar.setPointerCapture(e.pointerId);
          const move = (m) => {
            const x = Math.max(0, Math.min(m.clientX - rr.left - dx, rr.width - wr.width));
            const y = Math.max(0, Math.min(m.clientY - rr.top - dy, rr.height - 40));
            w.style.left = `${x}px`;
            w.style.top = `${y}px`;
            w.style.right = 'auto';
          };
          const up = () => { bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); };
          bar.addEventListener('pointermove', move);
          bar.addEventListener('pointerup', up);
        });
      }
    });

    // File list: click or arrow keys select, the preview follows.
    const list = root.querySelector('.ik-window-motif-unix__list');
    const note = root.querySelector('.ik-window-motif-unix__note');
    if (list) {
      const items = [...list.children];
      const pick = (i) => {
        const n = Math.max(0, Math.min(i, items.length - 1));
        items.forEach((li, k) => { li.setAttribute('aria-selected', String(k === n)); li.tabIndex = k === n ? 0 : -1; });
        if (note) note.textContent = items[n].dataset.ikNote || '';
        items[n].focus();
      };
      items.forEach((li, i) => li.addEventListener('click', () => pick(i)));
      list.addEventListener('keydown', (e) => {
        const i = items.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') { e.preventDefault(); pick(i + 1); }
        if (e.key === 'ArrowUp') { e.preventDefault(); pick(i - 1); }
      });
    }
    if (wins[0]) wins[0].classList.add('ik-window-motif-unix__win--active');
  });
})();
