(() => {
  'use strict';
  const P = 'ik-webring-nav-bar';
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.' + P).forEach((root) => {
    const sites = (root.dataset.ikSites || '').split('|').map((s) => s.trim()).filter(Boolean);
    const siteEl = root.querySelector('.' + P + '__site');
    const posEl = root.querySelector('.' + P + '__pos');
    const status = root.querySelector('.' + P + '__status');
    if (sites.length < 2 || !siteEl) return;
    let here = Math.min(sites.length - 1, Math.max(0, parseInt(root.dataset.ikStart, 10) || 0));

    // The track: one stop per member, the current one lit.
    const track = root.querySelector('.' + P + '__track');
    const stops = track ? sites.map((name) => {
      const li = document.createElement('li');
      li.className = P + '__stop';
      li.textContent = name;
      track.appendChild(li);
      return li;
    }) : [];
    const mark = () => stops.forEach((li, i) => {
      li.classList.toggle(P + '__stop--here', i === here);
      if (i === here) li.setAttribute('aria-current', 'true'); else li.removeAttribute('aria-current');
    });
    mark();

    const show = (msg) => {
      siteEl.textContent = sites[here];
      if (posEl) posEl.textContent = '(' + (here + 1) + ' of ' + sites.length + ')';
      if (status) status.textContent = msg;
      mark();
      if (!calm.matches) {
        root.classList.remove(P + '--hop');
        void root.offsetWidth; // restart the hop
        root.classList.add(P + '--hop');
      }
    };

    root.querySelectorAll('[data-ik-go]').forEach((a) => {
      a.addEventListener('click', (ev) => {
        // A real ring would follow the link; the demo just hops in place.
        ev.preventDefault();
        const dir = a.dataset.ikGo;
        let msg;
        if (dir === 'prev') {
          here = (here - 1 + sites.length) % sites.length;
          msg = 'hopped back to ' + sites[here];
        } else if (dir === 'next') {
          here = (here + 1) % sites.length;
          msg = 'hopped forward to ' + sites[here];
        } else {
          let n = here;
          while (n === here) n = Math.floor(Math.random() * sites.length);
          here = n;
          msg = 'the ring spun and chose ' + sites[here];
        }
        show(msg);
      });
    });
  });
})();
