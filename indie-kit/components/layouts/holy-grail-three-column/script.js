(() => {
  'use strict';
  document.querySelectorAll('.ik-holy-grail-three-column').forEach((root) => {
    const clock = root.querySelector('[data-ik-clock]');
    if (!clock) return;
    const pad = (n) => String(n).padStart(2, '0');
    // Reduced motion: no ticking seconds, just the minute.
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = () => {
      const d = new Date();
      clock.textContent = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}${calm ? '' : `:${pad(d.getUTCSeconds())}`}`;
    };
    tick();
    // Cheap once-a-second update; paused while the tab is hidden.
    let timer = setInterval(tick, calm ? 20000 : 1000);
    document.addEventListener('visibilitychange', () => {
      clearInterval(timer);
      if (!document.hidden) { tick(); timer = setInterval(tick, calm ? 20000 : 1000); }
    });
  });
})();
