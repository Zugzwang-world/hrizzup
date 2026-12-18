(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-start-menu-sitemap-sysinfo').forEach((root) => {
    const start = root.querySelector('.ik-start-menu-sitemap-sysinfo__start');
    const panel = root.querySelector('.ik-start-menu-sitemap-sysinfo__panel');
    const close = root.querySelector('.ik-start-menu-sitemap-sysinfo__close');
    const clock = root.querySelector('[data-ik-clock]');
    const uptime = root.querySelector('[data-ik-uptime]');
    if (!start || !panel) return;
    const born = Date.now();

    const setOpen = (open, refocus) => {
      root.dataset.ikOpen = open ? 'true' : 'false';
      start.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && uptime) tick();
      if (!open && refocus) start.focus();
    };
    const pad = (n) => String(n).padStart(2, '0');
    const tick = () => {
      const now = new Date();
      if (clock) clock.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
      if (uptime) {
        const mins = Math.floor((Date.now() - born) / 60000);
        uptime.textContent = mins < 1 ? 'just booted' : `${mins} min`;
      }
    };

    start.addEventListener('click', () => setOpen(root.dataset.ikOpen !== 'true'));
    if (close) close.addEventListener('click', () => setOpen(false, true));
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && root.dataset.ikOpen === 'true') setOpen(false, true);
    });
    document.addEventListener('pointerdown', (e) => {
      if (root.dataset.ikOpen === 'true' && !panel.contains(e.target) && !start.contains(e.target)) setOpen(false);
    });

    tick();
    // Once every 20 seconds is plenty for a minutes clock; skipped when the tab is hidden.
    setInterval(() => { if (!document.hidden) tick(); }, reduce.matches ? 60000 : 20000);
  });
})();
