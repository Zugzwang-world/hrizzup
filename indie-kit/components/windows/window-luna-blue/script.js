(() => {
  'use strict';

  document.querySelectorAll('.ik-window-luna-blue').forEach((root) => {
    const frame = root.querySelector('.ik-window-luna-blue__frame');
    const restore = root.querySelector('.ik-window-luna-blue__restore');
    const details = root.querySelector('.ik-window-luna-blue__details');
    const titlebar = root.querySelector('.ik-window-luna-blue__titlebar');
    const files = [...root.querySelectorAll('.ik-window-luna-blue__file')];
    if (!frame || !restore) return;

    files.forEach((f) => f.setAttribute('aria-pressed', 'false'));

    root.addEventListener('click', (ev) => {
      const file = ev.target.closest('.ik-window-luna-blue__file');
      if (file && root.contains(file)) {
        files.forEach((f) => f.setAttribute('aria-pressed', String(f === file)));
        if (details) details.textContent = file.dataset.ikInfo || file.textContent;
        return;
      }
      const btn = ev.target.closest('[data-ik-act]');
      if (!btn || !root.contains(btn)) return;
      const act = btn.dataset.ikAct;
      if (act === 'min') {
        root.classList.toggle('ik-window-luna-blue--rolled');
      } else if (act === 'max') {
        root.classList.remove('ik-window-luna-blue--rolled');
        root.classList.toggle('ik-window-luna-blue--max');
      } else if (act === 'close') {
        frame.hidden = true;
        restore.hidden = false;
        restore.focus();
      } else if (act === 'restore') {
        frame.hidden = false;
        restore.hidden = true;
        frame.focus();
      }
    });

    if (titlebar) {
      titlebar.addEventListener('dblclick', (ev) => {
        if (ev.target.closest('button')) return;
        root.classList.remove('ik-window-luna-blue--rolled');
        root.classList.toggle('ik-window-luna-blue--max');
      });
      titlebar.addEventListener('pointerdown', () => frame.focus());
    }
  });
})();
