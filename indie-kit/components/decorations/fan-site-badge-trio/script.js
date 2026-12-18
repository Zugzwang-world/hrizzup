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

    const code = root.querySelector('.ik-fan-site-badge-trio__code');
    const codeName = root.querySelector('.ik-fan-site-badge-trio__grabname');
    const copy = root.querySelector('.ik-fan-site-badge-trio__copy');
    const copied = root.querySelector('.ik-fan-site-badge-trio__copied');
    const codes = {
      fan: { name: 'fan club', file: 'fernwick-fan-88x31.gif', alt: 'Fernwick Hollow fan club' },
      rating: { name: 'rating', file: 'fernwick-rated-g-88x31.gif', alt: 'Rated G for Gentle' }
    };
    const pick = (key) => {
      const c = codes[key];
      if (!c || !code) return;
      code.value = '<a href="/fernwick-hollow/"><img src="' + c.file + '" width="88" height="31" alt="' + c.alt + '"></a>';
      if (codeName) codeName.textContent = c.name;
      if (copied) copied.textContent = '';
    };

    root.querySelectorAll('.ik-fan-site-badge-trio__badge--fan').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        pick('fan');
      });
    });

    if (copy && code) {
      copy.addEventListener('click', () => {
        const done = (ok) => {
          if (copied) copied.textContent = ok ? 'copied! save the picture to your own host.' : 'press Ctrl+C to copy.';
        };
        code.focus();
        code.select();
        try {
          navigator.clipboard.writeText(code.value).then(() => done(true), () => done(false));
        } catch (err) {
          done(false);
        }
      });
    }

    if (rating && legend) {
      rating.addEventListener('click', () => {
        const open = rating.getAttribute('aria-expanded') === 'true';
        rating.setAttribute('aria-expanded', String(!open));
        legend.hidden = open;
        pick('rating');
      });
    }
    pick('fan');
    show();
  });
})();
