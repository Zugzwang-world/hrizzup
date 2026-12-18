(() => {
  'use strict';
  document.querySelectorAll('.ik-wip-and-unfinished-ledger').forEach((root) => {
    const list = root.querySelector('[data-ik-list]');
    const btn = root.querySelector('[data-ik-sortbtn]');
    if (!list || !btn) return;
    const original = [...list.children];
    btn.addEventListener('click', () => {
      const on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(on));
      btn.textContent = on ? 'back to my messy order' : 'sort by how close to done';
      const items = on
        ? [...original].sort((a, b) => Number(b.dataset.ikPct) - Number(a.dataset.ikPct))
        : original;
      items.forEach((li) => list.appendChild(li));
    });
  });
})();
