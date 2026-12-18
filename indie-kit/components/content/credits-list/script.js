(() => {
  'use strict';
  document.querySelectorAll('.ik-credits-list').forEach((root) => {
    const btn = root.querySelector('.ik-credits-list__btn');
    const win = root.querySelector('.ik-credits-list__window');
    if (!btn) return;
    const set = (paused) => {
      root.dataset.ikPaused = String(paused);
      btn.setAttribute('aria-pressed', String(paused));
      btn.textContent = paused ? '\u25B6 Play' : '\u275A\u275A Pause';
    };
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    set(reduced);
    btn.addEventListener('click', () => set(root.dataset.ikPaused !== 'true'));
    // Reading is easier when it holds still under the pointer or keyboard focus.
    if (win) {
      let wasPaused = false;
      const hold = () => { wasPaused = root.dataset.ikPaused === 'true'; root.dataset.ikPaused = 'true'; };
      const release = () => { root.dataset.ikPaused = String(wasPaused); };
      win.addEventListener('mouseenter', hold);
      win.addEventListener('mouseleave', release);
      win.addEventListener('focus', hold);
      win.addEventListener('blur', release);
    }
  });
})();
