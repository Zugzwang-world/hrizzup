(() => {
  'use strict';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-about-me-lowercase-greeting').forEach((root) => {
    const btn = root.querySelector('.ik-about-me-lowercase-greeting__poke');
    const greet = root.querySelector('.ik-about-me-lowercase-greeting__greet');
    const pupils = root.querySelectorAll('.ik-about-me-lowercase-greeting__pupil');
    if (!btn || !greet) return;
    const lines = (btn.dataset.ikLines || '').split('|').filter(Boolean);
    let n = 0;

    btn.addEventListener('click', () => {
      if (!lines.length) return;
      n = (n + 1) % lines.length;
      greet.textContent = lines[n];
      if (!reduce) {
        root.classList.remove('ik-about-me-lowercase-greeting--poked');
        void root.offsetWidth;
        root.classList.add('ik-about-me-lowercase-greeting--poked');
      }
    });

    // the frog's eyes follow the pointer a little (decoration only)
    if (!reduce) {
      root.addEventListener('pointermove', (e) => {
        const r = root.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - 0.4) * 6;
        const dy = ((e.clientY - r.top) / r.height - 0.5) * 4;
        pupils.forEach((p) => { p.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)'; });
      });
    }
  });
})();
