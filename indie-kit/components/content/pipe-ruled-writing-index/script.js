(() => {
  'use strict';
  document.querySelectorAll('.ik-pipe-ruled-writing-index').forEach((root) => {
    const input = root.querySelector('[data-ik-find]');
    const none = root.querySelector('[data-ik-none]');
    if (!input) return;
    const groups = [...root.querySelectorAll('.ik-pipe-ruled-writing-index__group')];
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      let total = 0;
      groups.forEach((g) => {
        let shown = 0;
        g.querySelectorAll('tbody tr').forEach((row) => {
          const hit = !q || row.textContent.toLowerCase().includes(q);
          row.hidden = !hit;
          if (hit) shown += 1;
        });
        g.hidden = shown === 0;
        total += shown;
      });
      if (none) none.hidden = total !== 0;
    });
  });
})();
