(() => {
  'use strict';
  const KEY = 'ik:news-post-dated-bars';

  document.querySelectorAll('.ik-news-post-dated-bars').forEach((root) => {
    const list = root.querySelector('[data-ik-role="list"]');
    const more = root.querySelector('[data-ik-role="more"]');
    const sortBtns = [...root.querySelectorAll('[data-ik-order]')];
    if (!list) return;
    const posts = [...list.children];
    const initial = Math.max(1, parseInt(root.dataset.ikShown, 10) || 3);
    let order = 'new';
    let shown = initial;
    try { if (localStorage.getItem(KEY) === 'old') order = 'old'; } catch (err) { /* ignore */ }

    const render = () => {
      const sorted = posts.slice().sort((a, b) => {
        const d = a.dataset.ikDate < b.dataset.ikDate ? -1 : 1;
        return order === 'new' ? -d : d;
      });
      sorted.forEach((p, i) => { p.hidden = i >= shown; list.appendChild(p); });
      sortBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikOrder === order)));
      if (more) {
        const left = posts.length - shown;
        more.hidden = left <= 0;
        more.textContent = `Show older news (${left} more)`;
      }
    };
    sortBtns.forEach((b) => b.addEventListener('click', () => {
      order = b.dataset.ikOrder;
      try { localStorage.setItem(KEY, order); } catch (err) { /* ignore */ }
      render();
    }));
    if (more) more.addEventListener('click', () => {
      const first = posts.length - (posts.length - shown);
      shown = posts.length;
      render();
      const target = list.children[first];
      if (target) target.querySelector('.ik-news-post-dated-bars__head')?.setAttribute('tabindex', '-1');
      target?.querySelector('.ik-news-post-dated-bars__head')?.focus({ preventScroll: false });
    });
    render();
  });
})();
