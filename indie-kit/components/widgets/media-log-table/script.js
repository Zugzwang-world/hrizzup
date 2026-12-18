(() => {
  'use strict';
  const KEY = 'ik:media-log-table';

  document.querySelectorAll('.ik-media-log-table').forEach((root) => {
    const body = root.querySelector('tbody');
    const sorts = [...root.querySelectorAll('.ik-media-log-table__sort')];
    const types = [...root.querySelectorAll('.ik-media-log-table__type')];
    const avg = root.querySelector('.ik-media-log-table__avg');
    if (!body) return;
    const rows = [...body.rows];
    const cols = sorts.map((s) => s.dataset.ikCol);
    // Column order in the table matches the sort buttons plus the unsortable last one.
    const cellOf = (row, col) => {
      const i = ['title', 'type', 'year', 'rating'].indexOf(col);
      const cell = row.cells[i];
      return cell.dataset.ikV !== undefined ? cell.dataset.ikV : cell.textContent.trim();
    };

    // Turn each rating number into a ten-step bar.
    rows.forEach((row) => {
      const pips = row.querySelector('.ik-media-log-table__pips');
      if (pips) pips.style.setProperty('--ik-pips', row.cells[3].dataset.ikV);
    });

    let sortCol = 'rating';
    let dir = 'descending';
    let type = 'all';
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && cols.includes(saved.col)) sortCol = saved.col;
      if (saved && (saved.dir === 'ascending' || saved.dir === 'descending')) dir = saved.dir;
      if (saved && ['all', 'film', 'game'].includes(saved.type)) type = saved.type;
    } catch (err) { /* ignore */ }

    const render = () => {
      const numeric = root.querySelector('[data-ik-col="' + sortCol + '"]').dataset.ikNum === 'true';
      const sign = dir === 'ascending' ? 1 : -1;
      rows.sort((a, b) => {
        const x = cellOf(a, sortCol);
        const y = cellOf(b, sortCol);
        const c = numeric ? Number(x) - Number(y) : x.localeCompare(y, undefined, { sensitivity: 'base' });
        return c * sign || cellOf(a, 'title').localeCompare(cellOf(b, 'title'));
      });
      rows.forEach((row) => { row.hidden = type !== 'all' && row.dataset.ikType !== type; body.appendChild(row); });
      sorts.forEach((s) => s.parentElement.setAttribute('aria-sort', s.dataset.ikCol === sortCol ? dir : 'none'));
      types.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.ikType === type)));
      const shown = rows.filter((r) => !r.hidden);
      const total = shown.reduce((sum, r) => sum + Number(r.cells[3].dataset.ikV), 0);
      if (avg) avg.textContent = shown.length + ' entries, average ' + (shown.length ? (total / shown.length).toFixed(1) : '0') + '/10';
      try { localStorage.setItem(KEY, JSON.stringify({ col: sortCol, dir, type })); } catch (err) { /* ignore */ }
    };

    sorts.forEach((s) => s.addEventListener('click', () => {
      if (sortCol === s.dataset.ikCol) dir = dir === 'ascending' ? 'descending' : 'ascending';
      else { sortCol = s.dataset.ikCol; dir = s.dataset.ikNum === 'true' ? 'descending' : 'ascending'; }
      render();
    }));
    types.forEach((t) => t.addEventListener('click', () => { type = t.dataset.ikType; render(); }));
    render();
  });
})();
