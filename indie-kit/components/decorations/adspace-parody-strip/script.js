(() => {
  'use strict';
  document.querySelectorAll('.ik-adspace-parody-strip').forEach((root) => {
    const btn = root.querySelector('.ik-adspace-parody-strip__pause');
    const cls = 'ik-adspace-parody-strip--paused';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.classList.add(cls);
      btn.hidden = true;
      return;
    }
    btn.addEventListener('click', () => {
      const p = root.classList.toggle(cls);
      btn.setAttribute('aria-pressed', String(p));
      btn.textContent = p ? 'Play ads' : 'Pause ads';
    });
  });
})();
