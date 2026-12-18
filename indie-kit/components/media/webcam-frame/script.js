(() => {
  'use strict';
  const P = 'ik-webcam-frame';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = (n) => String(n).padStart(2, '0');
  const stampOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const stamp = root.querySelector(`.${P}__stamp`);
    const state = root.querySelector(`.${P}__state`);
    const next = root.querySelector(`.${P}__next`);
    const title = root.querySelector(`.${P}__title`);
    const badge = root.querySelector(`.${P}__badge`);
    const tank = root.querySelector(`.${P}__scene--tank`);
    const porch = root.querySelector(`.${P}__scene--porch`);
    const refreshBtn = root.querySelector('[data-act="refresh"]');
    const switchBtn = root.querySelector('[data-act="switch"]');
    if (!stamp || !state || !next) return;

    const every = Math.max(3, parseInt(root.dataset.ikRefresh, 10) || 10);
    let left = every;
    let frameTime = new Date();
    let busyTimer = null;

    const paintStamp = () => { stamp.textContent = stampOf(frameTime); };
    const refresh = () => {
      root.classList.add(`${P}--busy`);
      state.textContent = 'UPDATING';
      clearTimeout(busyTimer);
      busyTimer = setTimeout(() => {
        frameTime = new Date();
        paintStamp();
        root.classList.remove(`${P}--busy`);
        state.textContent = 'ONLINE';
      }, reduce ? 0 : 900);
      left = every;
    };
    const tick = () => {
      left -= 1;
      if (left <= 0) refresh();
      next.textContent = `next frame in ${Math.max(left, 0)}s`;
    };

    paintStamp();
    next.textContent = `next frame in ${left}s`;
    let timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', () => {
      clearInterval(timer);
      if (!document.hidden) timer = setInterval(tick, 1000);
    });

    if (refreshBtn) refreshBtn.addEventListener('click', () => { refresh(); next.textContent = `next frame in ${left}s`; });
    if (switchBtn && tank && porch) {
      switchBtn.addEventListener('click', () => {
        const toPorch = tank.hidden === false;
        tank.hidden = toPorch;
        porch.hidden = !toPorch;
        switchBtn.setAttribute('aria-pressed', String(toPorch));
        if (title) title.textContent = toPorch ? "WEBCAM 1 - front porch (night)" : "WEBCAM 2 - Gus's fish tank";
        if (badge) badge.textContent = toPorch ? 'CAM 1' : 'CAM 2';
        refresh();
      });
    }
  });
})();
