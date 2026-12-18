(() => {
  'use strict';
  const KEY = 'ik:review-type-icon-filter-bar';

  document.querySelectorAll('.ik-review-type-icon-filter-bar').forEach((root) => {
    const btns = Array.from(root.querySelectorAll('.ik-review-type-icon-filter-bar__btn'));
    const items = Array.from(root.querySelectorAll('.ik-review-type-icon-filter-bar__item'));
    const count = root.querySelector('.ik-review-type-icon-filter-bar__count');

    const apply = (type) => {
      let shown = 0;
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.type === type)));
      items.forEach((it) => {
        const show = type === 'all' || it.dataset.type === type;
        it.hidden = !show;
        if (show) shown++;
      });
      count.textContent = shown + (shown === 1 ? ' review' : ' reviews');
      try { localStorage.setItem(KEY, type); } catch (e) { /* ignore */ }
    };

    btns.forEach((b) => b.addEventListener('click', () => apply(b.dataset.type)));

    let start = 'all';
    try {
      const saved = localStorage.getItem(KEY);
      if (saved && btns.some((b) => b.dataset.type === saved)) start = saved;
    } catch (e) { /* ignore */ }
    apply(start);
  });
})();
