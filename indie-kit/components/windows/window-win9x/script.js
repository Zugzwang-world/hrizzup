(() => {
  'use strict';
  const KEY = 'ik:window-win9x';

  document.querySelectorAll('.ik-window-win9x').forEach((root) => {
    const frame = root.querySelector('.ik-window-win9x__frame');
    const restore = root.querySelector('.ik-window-win9x__restore');
    const text = root.querySelector('.ik-window-win9x__text');
    const count = root.querySelector('.ik-window-win9x__count');
    const msg = root.querySelector('.ik-window-win9x__msg');
    const titlebar = root.querySelector('.ik-window-win9x__titlebar');
    if (!frame || !restore) return;

    const toggle = (name) => root.classList.toggle(`ik-window-win9x--${name}`);
    const updateCount = () => { if (count && text) count.textContent = `${text.value.length} chars`; };

    if (text) {
      try {
        const saved = localStorage.getItem(KEY);
        if (saved !== null) text.value = saved;
      } catch (err) { /* private mode: carry on */ }
      text.addEventListener('input', () => {
        updateCount();
        try { localStorage.setItem(KEY, text.value); } catch (err) { /* ignore */ }
      });
    }
    updateCount();

    root.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-ik-act]');
      if (!btn || !root.contains(btn)) return;
      const act = btn.dataset.ikAct;
      if (act === 'min') {
        toggle('rolled');
      } else if (act === 'max') {
        root.classList.remove('ik-window-win9x--rolled');
        toggle('max');
      } else if (act === 'close') {
        frame.hidden = true;
        restore.hidden = false;
        restore.focus();
      } else if (act === 'restore') {
        frame.hidden = false;
        restore.hidden = true;
        frame.focus();
      } else if (act === 'menu' && msg) {
        msg.textContent = btn.dataset.ikMsg || 'Ready';
      }
    });

    if (titlebar) {
      titlebar.addEventListener('dblclick', (ev) => {
        if (ev.target.closest('button')) return;
        root.classList.remove('ik-window-win9x--rolled');
        toggle('max');
      });
      titlebar.addEventListener('pointerdown', () => { if (!frame.contains(document.activeElement)) frame.focus(); });
    }
  });
})();
