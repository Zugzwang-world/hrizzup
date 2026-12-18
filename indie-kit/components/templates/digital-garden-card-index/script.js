(() => {
  'use strict';
  const P = 'ik-digital-garden-card-index';

  document.querySelectorAll('.' + P).forEach((root) => {
    // update pager
    const pages = [...root.querySelectorAll('[data-ik-page]')];
    const prev = root.querySelector('[data-ik-prev]');
    const next = root.querySelector('[data-ik-next]');
    const count = root.querySelector('[data-ik-count]');
    let page = 0;
    const paint = () => {
      pages.forEach((p, i) => { p.hidden = i !== page; });
      if (prev) prev.disabled = page === 0;
      if (next) next.disabled = page === pages.length - 1;
      if (count) count.textContent = (page + 1) + ' / ' + pages.length;
    };
    if (pages.length) {
      paint();
      if (prev) prev.addEventListener('click', () => { page = Math.max(0, page - 1); paint(); });
      if (next) next.addEventListener('click', () => { page = Math.min(pages.length - 1, page + 1); paint(); });
    }

    // find a room
    const find = root.querySelector('[data-ik-find]');
    const none = root.querySelector('[data-ik-none]');
    const cards = [...root.querySelectorAll('.' + P + '__grid li')];
    if (find) {
      find.addEventListener('input', () => {
        const q = find.value.trim().toLowerCase();
        let shown = 0;
        cards.forEach((li) => {
          const a = li.querySelector('a');
          const hay = (a.textContent + ' ' + (a.dataset.ikTags || '')).toLowerCase();
          const ok = !q || hay.includes(q);
          li.hidden = !ok;
          if (ok) shown += 1;
        });
        if (none) none.hidden = shown > 0;
      });
    }

    // inventory sub-collections
    const tabs = [...root.querySelectorAll('[data-ik-inv]')];
    const panels = [...root.querySelectorAll('[data-ik-panel]')];
    tabs.forEach((tab) => tab.addEventListener('click', (e) => {
      e.preventDefault();
      tabs.forEach((t) => t.setAttribute('aria-selected', t === tab ? 'true' : 'false'));
      panels.forEach((p) => { p.hidden = p.dataset.ikPanel !== tab.dataset.ikInv; });
    }));
  });
})();
