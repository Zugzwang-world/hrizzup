(() => {
  'use strict';
  const KEY = 'ik:feature-warning-panel';
  const NAMES = ['read the fine print', 'found the shy badge', 'pressed the big button'];

  document.querySelectorAll('.ik-feature-warning-panel').forEach((root) => {
    const hint = root.querySelector('.ik-feature-warning-panel__hint');
    const toast = root.querySelector('.ik-feature-warning-panel__toast');
    const count = root.querySelector('.ik-feature-warning-panel__count');
    const enter = root.querySelector('.ik-feature-warning-panel__enter');
    const secret = root.querySelector('.ik-feature-warning-panel__secret');
    const found = new Set();

    try {
      JSON.parse(localStorage.getItem(KEY) || '[]').forEach((n) => { if (n >= 0 && n < 3) found.add(n); });
    } catch (err) { /* private mode: start fresh */ }

    const show = () => { count.textContent = String(found.size); };
    const award = (n) => {
      if (found.has(n)) { toast.textContent = `already have: ${NAMES[n]}`; return; }
      found.add(n);
      show();
      toast.textContent = `achievement unlocked: ${NAMES[n]}`;
      try { localStorage.setItem(KEY, JSON.stringify([...found])); } catch (err) { /* ignore */ }
    };
    show();

    root.querySelectorAll('[data-ik-feature]').forEach((box) => {
      const apply = () => {
        const f = box.dataset.ikFeature;
        if (f === 'aberration' || f === 'gifs') root.classList.toggle(`ik-feature-warning-panel--${f}`, box.checked);
        if (f === 'achievements') hint.hidden = !box.checked;
        if (f === 'achievements' && box.checked) award(0);
      };
      box.addEventListener('change', apply);
      if (box.dataset.ikFeature === 'achievements') hint.hidden = !box.checked;
    });
    secret.addEventListener('click', () => award(1));
    enter.addEventListener('click', () => {
      award(2);
      enter.textContent = 'welcome in! (this is a demo)';
    });
  });
})();
