(() => {
  'use strict';

  document.querySelectorAll('.ik-fan-site-badge-trio').forEach((root) => {
    const members = (root.dataset.ikMembers || 'Friendly Site').split('|');
    const visit = root.querySelector('.ik-fan-site-badge-trio__visit');
    const rating = root.querySelector('.ik-fan-site-badge-trio__badge--rating');
    const legend = root.querySelector('.ik-fan-site-badge-trio__legend');
    let at = 0;

    const show = () => {
      if (visit) visit.textContent = 'visiting: ' + members[at] + ' (' + (at + 1) + ' of ' + members.length + ')';
    };

    root.querySelectorAll('.ik-fan-site-badge-trio__arrow').forEach((arrow) => {
      arrow.addEventListener('click', (e) => {
        e.preventDefault();
        const dir = parseInt(arrow.dataset.ikDir, 10) || 1;
        at = (at + dir + members.length) % members.length;
        show();
      });
    });

    root.querySelectorAll('.ik-fan-site-badge-trio__badge--fan').forEach((a) => {
      a.addEventListener('click', (e) => e.preventDefault());
    });

    if (rating && legend) {
      rating.addEventListener('click', () => {
        const open = rating.getAttribute('aria-expanded') === 'true';
        rating.setAttribute('aria-expanded', String(!open));
        legend.hidden = open;
      });
    }
    show();
  });
})();
