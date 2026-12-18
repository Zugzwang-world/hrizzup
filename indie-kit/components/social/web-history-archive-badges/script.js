(() => {
  'use strict';
  const CLS = 'ik-web-history-archive-badges';

  document.querySelectorAll(`.${CLS}`).forEach((root) => {
    const q = (s) => root.querySelector(`.${CLS}__${s}`);
    const filters = [...root.querySelectorAll(`.${CLS}__filter`)];
    const items = [...root.querySelectorAll(`.${CLS}__item`)];
    const badges = [...root.querySelectorAll(`.${CLS}__badge`)];
    const addr = q('addr');
    const ptitle = q('ptitle');
    const pnote = q('pnote');
    const pmeta = q('pmeta');

    filters.forEach((btn) => {
      btn.addEventListener('click', () => {
        const want = btn.dataset.ikFilter;
        filters.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        items.forEach((li) => { li.hidden = want !== 'all' && li.dataset.ikEra !== want; });
      });
    });

    const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    badges.forEach((a) => {
      a.addEventListener('click', (ev) => {
        ev.preventDefault();
        badges.forEach((b) => b.removeAttribute('aria-current'));
        a.setAttribute('aria-current', 'true');
        const d = a.dataset;
        addr.textContent = `archive://${d.ikYear}/${slug(d.ikHost)}/~mina/`;
        ptitle.textContent = d.ikTitle;
        pnote.textContent = d.ikNote;
        pmeta.textContent = `Saved from ${d.ikHost}, live since ${d.ikYear}. ${d.ikSnaps} kept.`;
        root.classList.add(`${CLS}--picked`);
      });
    });
  });
})();
