(() => {
  'use strict';
  document.querySelectorAll('.ik-changelog-year-scroll-ledger').forEach((root) => {
    const tabs = Array.from(root.querySelectorAll('.ik-changelog-year-scroll-ledger__year'));
    const entries = Array.from(root.querySelectorAll('.ik-changelog-year-scroll-ledger__entry'));
    const num = root.querySelector('.ik-changelog-year-scroll-ledger__num');
    const show = (year) => {
      let n = 0;
      entries.forEach((li) => {
        const on = year === 'all' || li.dataset.ikYear === year;
        li.hidden = !on;
        if (on) n += 1;
      });
      tabs.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.ikYear === year)));
      if (num) num.textContent = String(n);
      root.classList.toggle('ik-changelog-year-scroll-ledger--all', year === 'all');
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(t.dataset.ikYear));
      t.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        next.focus();
        show(next.dataset.ikYear);
      });
    });
    show(root.dataset.ikYear || 'all');
  });
})();
