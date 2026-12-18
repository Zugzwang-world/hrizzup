(() => {
  'use strict';

  document.querySelectorAll('.ik-new-badge-sitemap').forEach((root) => {
    const search = root.querySelector('.ik-new-badge-sitemap__search');
    const only = root.querySelector('.ik-new-badge-sitemap__only-box');
    const items = [...root.querySelectorAll('.ik-new-badge-sitemap__item')];
    const none = root.querySelector('.ik-new-badge-sitemap__none');
    if (!search || !only) return;

    const apply = () => {
      const q = search.value.trim().toLowerCase();
      const onlyNew = only.checked;
      let shown = 0;
      items.forEach((li) => {
        const ok = li.textContent.toLowerCase().includes(q) && (!onlyNew || li.hasAttribute('data-ik-new'));
        li.hidden = !ok;
        if (ok) shown += 1;
      });
      if (none) none.hidden = shown !== 0;
    };
    search.addEventListener('input', apply);
    only.addEventListener('change', apply);
  });
})();
