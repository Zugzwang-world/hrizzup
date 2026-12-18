(() => {
  'use strict';
  document.querySelectorAll('.ik-links-directory-page').forEach((root) => {
    const box = root.querySelector('.ik-links-directory-page__q');
    const cats = [...root.querySelectorAll('.ik-links-directory-page__cat')];
    const none = root.querySelector('.ik-links-directory-page__none');
    if (!box) return;

    const run = () => {
      const q = box.value.trim().toLowerCase();
      let shown = 0;
      cats.forEach((cat) => {
        let hits = 0;
        cat.querySelectorAll('li').forEach((li) => {
          const ok = !q || li.textContent.toLowerCase().includes(q) || cat.querySelector('h2').textContent.toLowerCase().includes(q);
          li.hidden = !ok;
          if (ok) hits += 1;
        });
        cat.hidden = hits === 0;
        shown += hits;
      });
      if (none) none.hidden = shown !== 0;
    };
    box.addEventListener('input', run);
    const form = box.closest('form');
    if (form) form.addEventListener('submit', (event) => event.preventDefault());
  });
})();
