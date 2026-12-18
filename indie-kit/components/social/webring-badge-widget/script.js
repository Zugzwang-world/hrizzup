(() => {
  'use strict';
  const P = 'ik-webring-badge-widget';

  document.querySelectorAll('.' + P).forEach((root) => {
    const sites = (root.dataset.ikSites || '').split('|').map((s) => s.trim()).filter(Boolean);
    const orbit = root.querySelector('.' + P + '__orbit');
    const label = root.querySelector('.' + P + '__site');
    if (sites.length < 2 || !orbit || !label) return;
    let here = Math.min(sites.length - 1, Math.max(0, parseInt(root.dataset.ikStart, 10) || 0));

    // One dot per member, placed round a circle (in percent, so the badge scales).
    const dots = sites.map((_, i) => {
      const a = (i / sites.length) * Math.PI * 2 - Math.PI / 2;
      const d = document.createElement('span');
      d.className = P + '__dot';
      d.style.left = (50 + Math.cos(a) * 43.6).toFixed(1) + '%';
      d.style.top = (50 + Math.sin(a) * 43.6).toFixed(1) + '%';
      orbit.insertBefore(d, orbit.firstChild);
      return d;
    });

    const show = () => {
      dots.forEach((d, i) => d.classList.toggle(P + '__dot--here', i === here));
      label.textContent = sites[here];
    };
    show();

    root.querySelectorAll('[data-ik-go]').forEach((a) => {
      a.addEventListener('click', (ev) => {
        ev.preventDefault(); // demo: hop in place instead of leaving
        const dir = a.dataset.ikGo;
        if (dir === 'prev') here = (here - 1 + sites.length) % sites.length;
        else if (dir === 'next') here = (here + 1) % sites.length;
        else {
          let n = here;
          while (n === here) n = Math.floor(Math.random() * sites.length);
          here = n;
        }
        show();
      });
    });
  });
})();
