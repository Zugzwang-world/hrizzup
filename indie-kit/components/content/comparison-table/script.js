(() => {
  'use strict';
  const KEY = 'ik:comparison-table';

  document.querySelectorAll('.ik-comparison-table').forEach((root) => {
    const picks = [...root.querySelectorAll('.ik-comparison-table__pick')];
    const rows = [...root.querySelectorAll('tbody tr')];
    const table = root.querySelector('table');
    const diff = root.querySelector('.ik-comparison-table__diff');
    const note = root.querySelector('.ik-comparison-table__note');
    let chosen = 0;

    try { chosen = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { chosen = 0; }

    const paint = () => {
      table.querySelectorAll('.is-picked').forEach((c) => c.classList.remove('is-picked'));
      picks.forEach((p) => p.setAttribute('aria-pressed', String(Number(p.dataset.col) === chosen)));
      if (chosen) {
        table.querySelectorAll('tr').forEach((tr) => {
          const cell = tr.children[chosen];
          if (cell) cell.classList.add('is-picked');
        });
        const name = picks[chosen - 1].textContent.trim();
        note.textContent = `Your pick: ${name}.`;
      } else {
        note.textContent = 'No favourite picked yet.';
      }
    };

    const filter = () => {
      rows.forEach((tr) => {
        const vals = [...tr.querySelectorAll('td')].map((td) => td.textContent.trim());
        const same = new Set(vals).size === 1;
        tr.classList.toggle('is-same', diff.checked && same);
      });
    };

    picks.forEach((p) => {
      p.addEventListener('click', () => {
        const col = Number(p.dataset.col);
        chosen = chosen === col ? 0 : col;
        try { localStorage.setItem(KEY, String(chosen)); } catch (err) { /* ignore */ }
        paint();
      });
    });
    diff.addEventListener('change', filter);
    paint();
    filter();
  });
})();
