(() => {
  'use strict';

  document.querySelectorAll('.ik-back-to-top-button').forEach((root) => {
    const btn = root.querySelector('.ik-back-to-top-button__btn');
    const alt = root.querySelector('.ik-back-to-top-button__alt');
    if (!btn) return;
    const threshold = parseInt(root.dataset.ikThreshold, 10) || 160;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // The demo scrolls inside the box; on a real page set data-ik-scope="window" and the script watches the page.
    const useWindow = root.dataset.ikScope === 'window';
    const top = () => (useWindow ? window.scrollY : root.scrollTop);
    const range = () => (useWindow
      ? document.documentElement.scrollHeight - window.innerHeight
      : root.scrollHeight - root.clientHeight);

    let ticking = false;
    const update = () => {
      ticking = false;
      const y = top();
      root.classList.toggle('is-away', y > threshold);
      const pct = range() > 0 ? Math.round((y / range()) * 100) : 0;
      if (alt) alt.textContent = pct + '%';
    };
    const onScroll = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    };
    (useWindow ? window : root).addEventListener('scroll', onScroll, { passive: true });

    btn.addEventListener('click', () => {
      const go = () => {
        const target = useWindow ? window : root;
        target.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        setTimeout(() => btn.classList.remove('is-launching'), 900);
        if (!useWindow) root.focus({ preventScroll: true });
      };
      if (reduce) { go(); return; }
      btn.classList.add('is-launching');
      go();
    });
    // Optional starting scroll offset (handy for demos and screenshots that should show the rocket).
    const start = parseInt(root.dataset.ikStart, 10);
    if (start > 0 && !useWindow) root.scrollTop = start;
    update();
  });
})();
