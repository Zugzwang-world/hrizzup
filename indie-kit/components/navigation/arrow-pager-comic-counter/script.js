(() => {
  'use strict';
  const KEY = 'ik:arrow-pager-comic-counter';

  document.querySelectorAll('.ik-arrow-pager-comic-counter').forEach((root) => {
    const pages = [...root.querySelectorAll('[data-ik-page]')];
    const buttons = [...root.querySelectorAll('[data-ik-dir]')];
    const now = root.querySelector('[data-ik-now]');
    const total = root.querySelector('[data-ik-total]');
    if (!pages.length) return;

    let index = Math.min(pages.length, Math.max(1, parseInt(root.dataset.ikStart, 10) || 1)) - 1;
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (saved >= 1 && saved <= pages.length) index = saved - 1;
    } catch (err) { /* private mode: ignore */ }
    if (total) total.textContent = String(pages.length);

    const show = (next) => {
      index = Math.min(pages.length - 1, Math.max(0, next));
      pages.forEach((p, i) => { p.hidden = i !== index; });
      if (now) now.textContent = String(index + 1);
      buttons.forEach((b) => {
        const dir = Number(b.dataset.ikDir);
        b.disabled = (dir < 0 && index === 0) || (dir > 0 && index === pages.length - 1);
      });
      try { localStorage.setItem(KEY, String(index + 1)); } catch (err) { /* ignore */ }
    };

    buttons.forEach((b) => b.addEventListener('click', () => show(index + Number(b.dataset.ikDir))));
    document.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowLeft') show(index - 1);
      else if (e.key === 'ArrowRight') show(index + 1);
    });
    show(index);
  });
})();
