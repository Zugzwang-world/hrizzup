(() => {
  'use strict';
  document.querySelectorAll('.ik-stats-table-retro').forEach((root) => {
    const table = root.querySelector('.ik-stats-table-retro__table');
    const status = root.querySelector('.ik-stats-table-retro__status');
    if (!table || !table.tBodies[0]) return;
    const body = table.tBodies[0];
    const heads = [...table.querySelectorAll('thead th')];

    const cellValue = (row, i, type) => {
      const cell = row.cells[i];
      const raw = cell.dataset.ikValue || cell.textContent.trim();
      if (type === 'num') return parseFloat(String(raw).replace(/,/g, '')) || 0;
      return raw.toLowerCase();
    };

    heads.forEach((th, i) => {
      const btn = th.querySelector('button');
      if (!btn) return;
      btn.addEventListener('click', () => {
        const current = th.getAttribute('aria-sort');
        const type = btn.dataset.ikType || 'text';
        // First click: text reads best A-Z, numbers best high-to-low. Then it flips.
        const asc = current === 'none' ? type === 'text' : current === 'descending';
        const rows = [...body.rows];
        rows.sort((a, b) => {
          const x = cellValue(a, i, type);
          const y = cellValue(b, i, type);
          if (x === y) return 0;
          return (x > y ? 1 : -1) * (asc ? 1 : -1);
        });
        rows.forEach((r) => body.appendChild(r));
        heads.forEach((h) => h.setAttribute('aria-sort', 'none'));
        th.setAttribute('aria-sort', asc ? 'ascending' : 'descending');
        if (status) status.textContent = `${btn.textContent.toLowerCase()} (${asc ? 'low to high' : 'high to low'})`;
      });
    });

    // Start sorted by best score, highest first.
    const first = heads[1] && heads[1].querySelector('button');
    if (first) { first.click(); if (status) status.textContent = 'best score'; }
  });
})();
