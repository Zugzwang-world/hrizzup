(() => {
  'use strict';
  const KEY = 'ik:sitemap-tree-collapsible';

  document.querySelectorAll('.ik-sitemap-tree-collapsible').forEach((root, n) => {
    const folders = [...root.querySelectorAll('.ik-sitemap-tree-collapsible__node--folder')];
    const status = root.querySelector('.ik-sitemap-tree-collapsible__status');
    const storeKey = KEY + ':' + n;

    const set = (folder, open) => {
      const btn = folder.querySelector(':scope > .ik-sitemap-tree-collapsible__toggle');
      const kids = folder.querySelector(':scope > .ik-sitemap-tree-collapsible__children');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      kids.hidden = !open;
    };
    const remember = () => {
      try {
        localStorage.setItem(storeKey, JSON.stringify(folders.map((f) => f.querySelector(':scope > button').getAttribute('aria-expanded') === 'true')));
      } catch (err) { /* private mode */ }
    };
    const count = () => {
      if (!status) return;
      const all = root.querySelectorAll('.ik-sitemap-tree-collapsible__leaf').length;
      const shown = [...root.querySelectorAll('.ik-sitemap-tree-collapsible__leaf')].filter((a) => !a.closest('[hidden]')).length;
      status.textContent = shown + ' of ' + all + ' pages showing';
    };

    try {
      const saved = JSON.parse(localStorage.getItem(storeKey));
      if (Array.isArray(saved) && saved.length === folders.length) folders.forEach((f, i) => set(f, !!saved[i]));
    } catch (err) { /* ignore */ }

    folders.forEach((f) => {
      f.querySelector(':scope > button').addEventListener('click', () => {
        const open = f.querySelector(':scope > button').getAttribute('aria-expanded') !== 'true';
        set(f, open);
        remember();
        count();
      });
    });

    root.querySelectorAll('[data-act]').forEach((b) => {
      b.addEventListener('click', () => {
        const open = b.dataset.act === 'expand';
        folders.forEach((f) => set(f, open));
        remember();
        count();
      });
    });

    // Up and Down walk through whatever is visible
    root.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const items = [...root.querySelectorAll('nav button, nav a')].filter((x) => !x.closest('[hidden]'));
      const i = items.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      const next = items[i + (e.key === 'ArrowDown' ? 1 : -1)];
      if (next) next.focus();
    });
    count();
  });
})();
