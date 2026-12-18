(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-deadpan-quote-anthology').forEach((root) => {
    const items = [...root.querySelectorAll('.ik-deadpan-quote-anthology__list li')];
    const text = root.querySelector('.ik-deadpan-quote-anthology__pick-text');
    const by = root.querySelector('.ik-deadpan-quote-anthology__pick-by');
    const again = root.querySelector('.ik-deadpan-quote-anthology__again');
    let current = -1;

    const show = (i) => {
      const item = items[i];
      if (!item || !text || !by) return;
      items.forEach((li) => li.classList.remove('ik-deadpan-quote-anthology__is-picked'));
      item.classList.add('ik-deadpan-quote-anthology__is-picked');
      text.textContent = item.querySelector('p').textContent;
      by.textContent = item.querySelector('footer').textContent;
      current = i;
    };

    if (items.length) show(Math.floor(Math.random() * items.length));
    if (again) {
      again.addEventListener('click', () => {
        if (items.length < 2) return;
        let next = current;
        while (next === current) next = Math.floor(Math.random() * items.length);
        show(next);
        if (!reduce.matches) {
          const li = items[next];
          li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      });
    }

    const updated = root.querySelector('.ik-deadpan-quote-anthology__updated');
    const log = root.querySelector('.ik-deadpan-quote-anthology__log');
    if (updated && log) {
      updated.addEventListener('click', () => {
        const open = log.hidden;
        log.hidden = !open;
        updated.setAttribute('aria-expanded', String(open));
      });
    }
  });
})();
