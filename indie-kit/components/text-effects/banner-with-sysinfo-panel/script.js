(() => {
  'use strict';

  const pad = (n) => String(n).padStart(2, '0');

  document.querySelectorAll('.ik-banner-with-sysinfo-panel').forEach((root) => {
    const uptime = root.querySelector('[data-ik-uptime]');
    const time = root.querySelector('[data-ik-time]');
    const screenEl = root.querySelector('[data-ik-screen]');
    const since = new Date(root.dataset.ikSince || '2021-03-14T09:00:00').getTime();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let timer = 0;

    const paint = () => {
      const now = new Date();
      if (uptime) {
        const s = Math.max(0, Math.floor((now.getTime() - since) / 1000));
        const d = Math.floor(s / 86400);
        uptime.textContent = d + 'd ' + pad(Math.floor((s % 86400) / 3600)) + 'h ' + pad(Math.floor((s % 3600) / 60)) + 'm' + (reduce ? '' : ' ' + pad(s % 60) + 's');
      }
      if (time) time.textContent = pad(now.getHours()) + ':' + pad(now.getMinutes()) + (reduce ? '' : ':' + pad(now.getSeconds()));
      if (screenEl) screenEl.textContent = window.innerWidth + 'x' + window.innerHeight + ' px';
    };
    const start = () => { if (!timer) timer = window.setInterval(paint, reduce ? 15000 : 1000); };
    const stop = () => { window.clearInterval(timer); timer = 0; };

    paint();
    start();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else { paint(); start(); }
    });
    window.addEventListener('resize', paint);
  });
})();
