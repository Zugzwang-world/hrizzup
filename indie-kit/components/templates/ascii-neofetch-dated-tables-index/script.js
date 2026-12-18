(() => {
  'use strict';
  const KEY = 'ik:ascii-neofetch-dated-tables-index';
  const load = (name) => {
    try { return localStorage.getItem(KEY + ':' + name); } catch (err) { return null; }
  };
  const save = (name, value) => {
    try { localStorage.setItem(KEY + ':' + name, String(value)); } catch (err) { /* private mode */ }
  };

  document.querySelectorAll('.ik-ascii-neofetch-dated-tables-index').forEach((root) => {
    const input = root.querySelector('.ik-ascii-neofetch-dated-tables-index__filter');
    const sortBtn = root.querySelector('.ik-ascii-neofetch-dated-tables-index__sort');
    const count = root.querySelector('.ik-ascii-neofetch-dated-tables-index__count');
    const tables = [...root.querySelectorAll('.ik-ascii-neofetch-dated-tables-index__table')];
    if (!input || !sortBtn || !tables.length) return;

    // Remember the page's own order so "sort" can be switched off again.
    tables.forEach((t) => {
      [...t.tBodies[0].rows].forEach((row, i) => { row.dataset.ikOrder = String(i); });
    });

    const update = () => {
      const q = input.value.trim().toLowerCase();
      const newest = sortBtn.getAttribute('aria-pressed') === 'true';
      let shown = 0;
      let total = 0;
      tables.forEach((t) => {
        const body = t.tBodies[0];
        const rows = [...body.rows];
        rows.sort((a, b) => {
          if (newest) return b.cells[2].textContent.localeCompare(a.cells[2].textContent);
          return parseInt(a.dataset.ikOrder, 10) - parseInt(b.dataset.ikOrder, 10);
        });
        rows.forEach((row) => {
          const match = !q || row.cells[0].textContent.toLowerCase().includes(q);
          row.hidden = !match;
          total += 1;
          if (match) shown += 1;
          body.appendChild(row);
        });
        // Hide a group heading and its table when nothing in it matches.
        const any = rows.some((r) => !r.hidden);
        t.hidden = !any;
        if (t.previousElementSibling) t.previousElementSibling.hidden = !any;
      });
      if (count) count.textContent = shown + '/' + total + ' pages';
    };

    const saved = load('sort');
    if (saved === '1') sortBtn.setAttribute('aria-pressed', 'true');
    input.addEventListener('input', update);
    root.querySelector('.ik-ascii-neofetch-dated-tables-index__tools').addEventListener('submit', (e) => e.preventDefault());
    sortBtn.addEventListener('click', () => {
      const on = sortBtn.getAttribute('aria-pressed') !== 'true';
      sortBtn.setAttribute('aria-pressed', String(on));
      sortBtn.textContent = on ? 'sort: newest updated' : 'sort: as written';
      save('sort', on ? '1' : '0');
      update();
    });
    sortBtn.textContent = sortBtn.getAttribute('aria-pressed') === 'true' ? 'sort: newest updated' : 'sort: as written';
    update();
  });
})();
