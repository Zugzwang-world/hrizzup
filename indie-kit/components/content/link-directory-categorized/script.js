(() => {
  'use strict';
  document.querySelectorAll('.ik-link-directory-categorized').forEach((root) => {
    const input = root.querySelector('.ik-link-directory-categorized__input');
    const empty = root.querySelector('.ik-link-directory-categorized__empty');
    const cats = [...root.querySelectorAll('.ik-link-directory-categorized__cat')];
    if (!input) return;
    const form = input.closest('form');
    if (form) form.addEventListener('submit', (e) => e.preventDefault());

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      let shown = 0;
      cats.forEach((cat) => {
        let any = false;
        cat.querySelectorAll('li').forEach((li) => {
          const hit = !q || li.textContent.toLowerCase().includes(q);
          li.hidden = !hit;
          if (hit) any = true;
        });
        cat.hidden = !any;
        if (any) shown += 1;
      });
      if (empty) empty.hidden = shown !== 0;
    });
  });
})();
