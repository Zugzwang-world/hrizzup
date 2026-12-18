(() => {
  'use strict';

  document.querySelectorAll('.ik-webcomic-reader-page').forEach((root) => {
    const P = 'ik-webcomic-reader-page';
    const comics = [...root.querySelectorAll('.' + P + '__comic')];
    const blurbs = [...root.querySelectorAll('.' + P + '__blurb')];
    const select = root.querySelector('select');
    const count = root.querySelector('.' + P + '__count');
    const list = root.querySelector('.' + P + '__list');
    const form = root.querySelector('.' + P + '__form');
    const total = comics.length;
    let page = Math.min(total, Math.max(1, parseInt(root.dataset.ikPage, 10) || 1));

    const render = () => {
      const key = String(page);
      comics.forEach((el) => { el.hidden = el.dataset.page !== key; });
      blurbs.forEach((el) => { el.hidden = el.dataset.page !== key; });
      let n = 0;
      list.querySelectorAll('li').forEach((li) => {
        const here = li.dataset.page === key;
        li.hidden = !here;
        if (here) n += 1;
      });
      if (count) count.textContent = String(n);
      if (select) select.value = key;
      root.querySelectorAll('[data-go="first"], [data-go="prev"]').forEach((b) => { b.disabled = page === 1; });
      root.querySelectorAll('[data-go="next"], [data-go="last"]').forEach((b) => { b.disabled = page === total; });
      root.dataset.ikPage = key;
    };

    const go = (to) => {
      page = Math.min(total, Math.max(1, to));
      render();
    };

    root.querySelectorAll('[data-go]').forEach((b) => {
      b.addEventListener('click', () => {
        const dir = b.dataset.go;
        if (dir === 'first') go(1);
        else if (dir === 'prev') go(page - 1);
        else if (dir === 'next') go(page + 1);
        else go(total);
      });
    });
    if (select) select.addEventListener('change', () => go(parseInt(select.value, 10)));

    root.addEventListener('keydown', (e) => {
      if (e.target.closest('input, select, textarea')) return;
      if (e.key === 'ArrowLeft') go(page - 1);
      if (e.key === 'ArrowRight') go(page + 1);
    });

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const what = form.elements.what.value.trim();
        if (!what) return;
        const who = form.elements.who.value.trim() || 'anon';
        const li = document.createElement('li');
        li.dataset.page = String(page);
        const b = document.createElement('b');
        b.textContent = who;
        li.append(b, document.createTextNode(what));
        list.append(li);
        form.reset();
        render();
        list.scrollTop = list.scrollHeight;
      });
    }

    render();
  });
})();
