(() => {
  'use strict';
  const KEY = 'ik:blog-single-column';

  document.querySelectorAll('.ik-blog-single-column').forEach((root) => {
    // Night / day toggle, remembered.
    const toggle = root.querySelector('[data-ik-toggle]');
    if (toggle) {
      const setTheme = (theme) => {
        root.setAttribute('data-ik-theme', theme);
        toggle.setAttribute('aria-pressed', String(theme === 'night'));
        toggle.textContent = theme === 'night' ? 'day mode' : 'night mode';
      };
      try {
        const saved = localStorage.getItem(KEY);
        if (saved === 'night' || saved === 'day') setTheme(saved);
        else setTheme(root.getAttribute('data-ik-theme') || 'day');
      } catch (err) {
        setTheme(root.getAttribute('data-ik-theme') || 'day');
      }
      toggle.addEventListener('click', () => {
        const next = root.getAttribute('data-ik-theme') === 'night' ? 'day' : 'night';
        setTheme(next);
        try { localStorage.setItem(KEY, next); } catch (err) { /* ignore */ }
      });
    }

    // Topic filter for the post list.
    const buttons = [...root.querySelectorAll('[data-ik-filter]')];
    const items = [...root.querySelectorAll('[data-ik-tags]')];
    const empty = root.querySelector('[data-ik-empty]');
    buttons.forEach((b) => b.addEventListener('click', () => {
      const tag = b.dataset.ikFilter;
      buttons.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      let shown = 0;
      items.forEach((li) => {
        const match = tag === 'all' || li.dataset.ikTags.split(' ').includes(tag);
        li.hidden = !match;
        if (match) shown += 1;
      });
      if (empty) empty.hidden = shown > 0;
    }));
  });
})();
