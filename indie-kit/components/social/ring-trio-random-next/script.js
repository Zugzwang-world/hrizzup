(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-ring-trio-random-next').forEach((root) => {
    const sites = (root.dataset.ikSites || '').split('|').map((s) => s.trim()).filter(Boolean);
    const link = root.querySelector('.ik-ring-trio-random-next__site');
    const count = root.querySelector('.ik-ring-trio-random-next__count');
    if (!sites.length || !link) return;

    let i = 0;
    const show = () => {
      link.textContent = sites[i];
      if (count) count.textContent = `${i + 1} / ${sites.length}`;
      if (!reduce.matches) {
        root.classList.remove('is-flash');
        void root.offsetWidth;
        root.classList.add('is-flash');
      }
    };
    root.querySelectorAll('[data-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.act;
        if (act === 'prev') i = (i - 1 + sites.length) % sites.length;
        else if (act === 'next') i = (i + 1) % sites.length;
        else if (sites.length > 1) {
          let j = i;
          while (j === i) j = Math.floor(Math.random() * sites.length);
          i = j;
        }
        show();
      });
    });
  });
})();
