(() => {
  'use strict';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-arcade-shadow-text').forEach((root) => {
    const press = root.querySelector('.ik-arcade-shadow-text__press');
    if (!press) return;
    let timer = 0;

    // Pressing start makes the title slam down: the shadow stack collapses, then springs back.
    press.addEventListener('click', () => {
      const on = press.getAttribute('aria-pressed') !== 'true';
      press.setAttribute('aria-pressed', String(on));
      press.textContent = on ? 'Player one ready' : 'Press start';
      window.clearTimeout(timer);
      root.style.setProperty('--ik-depth', on ? '0.25' : '1');
      if (on && !reduce) {
        timer = window.setTimeout(() => {
          root.style.setProperty('--ik-depth', '1.6');
          timer = window.setTimeout(() => root.style.setProperty('--ik-depth', '1'), 300);
        }, 220);
      } else {
        root.style.setProperty('--ik-depth', '1');
      }
    });
  });
})();
