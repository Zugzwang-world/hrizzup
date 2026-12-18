(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const pad = (n) => String(n).padStart(2, '0');

  document.querySelectorAll('.ik-masthead-date-clock').forEach((root) => {
    const dateEl = root.querySelector('[data-ik-date]');
    const clockEl = root.querySelector('[data-ik-clock]');
    const zoneEl = root.querySelector('[data-ik-zone]');
    const doyEl = root.querySelector('[data-ik-doy]');
    const greetEl = root.querySelector('[data-ik-greeting]');
    const hour12 = root.dataset.ikHour12 === 'true';
    // Reduced motion: still tick, but only once a minute, and hide the seconds.
    const showSeconds = !reduce.matches;

    let zone = 'local time';
    try {
      const name = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (name) zone = name.replace(/_/g, ' ');
    } catch (err) { /* keep the plain label */ }
    if (zoneEl) zoneEl.textContent = zone;

    const tick = () => {
      const now = new Date();
      let h = now.getHours();
      let suffix = '';
      if (hour12) { suffix = h >= 12 ? ' pm' : ' am'; h = h % 12 || 12; }
      const time = `${pad(h)}:${pad(now.getMinutes())}${showSeconds ? `:${pad(now.getSeconds())}` : ''}${suffix}`;
      if (clockEl) {
        clockEl.textContent = time;
        clockEl.setAttribute('datetime', now.toTimeString().slice(0, 8));
      }
      if (dateEl) {
        dateEl.textContent = now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      }
      if (doyEl) {
        const start = new Date(now.getFullYear(), 0, 0);
        const day = Math.floor((now - start) / 86400000);
        const leap = new Date(now.getFullYear(), 1, 29).getMonth() === 1;
        doyEl.textContent = `day ${day} of ${leap ? 366 : 365}`;
      }
      if (greetEl) {
        const hr = now.getHours();
        greetEl.textContent = hr < 5 ? 'hush, night owl' : hr < 12 ? 'good morning, reader' : hr < 18 ? 'good afternoon, reader' : 'good evening, reader';
      }
    };

    tick();
    const timer = window.setInterval(tick, showSeconds ? 1000 : 15000);
    // Stop ticking while the tab is hidden.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { window.clearInterval(root._ikTimer); }
    });
    root._ikTimer = timer;
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) { tick(); window.clearInterval(root._ikTimer); root._ikTimer = window.setInterval(tick, showSeconds ? 1000 : 15000); }
    });
  });
})();
