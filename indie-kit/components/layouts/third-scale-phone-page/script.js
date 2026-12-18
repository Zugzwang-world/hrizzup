(() => {
  'use strict';

  document.querySelectorAll('.ik-third-scale-phone-page').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const range = q('[data-ik-range]');
    const out = q('[data-ik-out]');
    const code = q('[data-ik-code]');
    const wide = q('[data-ik-width]');
    const screen = q('[data-ik-screen]');
    const page = q('[data-ik-page]');
    const buttons = [...root.querySelectorAll('[data-ik-set]')];

    const apply = (v) => {
      const s = Math.min(1, Math.max(0.33, v));
      root.style.setProperty('--ik-scale', String(s));
      range.value = String(s);
      out.textContent = s.toFixed(2);
      code.textContent = '<meta name="viewport"\n  content="width=device-width,\n  initial-scale=' + s.toFixed(2) + '">';
      wide.textContent = String(Math.round(screen.clientWidth / s));
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(Math.abs(Number(b.dataset.ikSet) - s) < 0.005)));
      // Let the page lay itself out at its new width, then keep it pinned to the top.
      page.scrollTop = 0;
    };
    buttons.forEach((b) => b.addEventListener('click', () => apply(Number(b.dataset.ikSet))));
    range.addEventListener('input', () => apply(Number(range.value)));
    window.addEventListener('resize', () => apply(Number(range.value)));
    apply(parseFloat(root.dataset.ikScale) || 0.33);
  });
})();
