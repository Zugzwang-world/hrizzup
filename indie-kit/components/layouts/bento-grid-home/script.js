(() => {
  'use strict';
  const KEY = 'ik:bento-grid-home';

  document.querySelectorAll('.ik-bento-grid-home').forEach((root) => {
    const time = root.querySelector('[data-ik-time]');
    const button = root.querySelector('[data-ik-poke]');
    const out = root.querySelector('[data-ik-pokes]');

    if (time) {
      const pad = (n) => String(n).padStart(2, '0');
      const tick = () => {
        const d = new Date();
        time.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
      };
      tick();
      let timer = setInterval(tick, 15000);
      document.addEventListener('visibilitychange', () => {
        clearInterval(timer);
        if (!document.hidden) { tick(); timer = setInterval(tick, 15000); }
      });
    }

    if (button && out) {
      let count = 0;
      try { count = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { count = 0; }
      out.textContent = String(count);
      button.addEventListener('click', () => {
        count += 1;
        out.textContent = String(count);
        try { localStorage.setItem(KEY, String(count)); } catch (err) { /* ignore */ }
      });
    }
  });
})();
