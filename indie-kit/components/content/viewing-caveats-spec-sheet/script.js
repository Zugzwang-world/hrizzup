(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.ik-viewing-caveats-spec-sheet').forEach((root) => {
    const q = (n) => root.querySelector('[data-ik-check="' + n + '"]');
    const out = (n) => root.querySelector('[data-ik-out="' + n + '"]');
    const fixed = parseInt(root.dataset.ikFixedW, 10) || 1100;
    const size = q('size');
    const browser = q('browser');
    const fill = root.querySelector('.ik-viewing-caveats-spec-sheet__fill');
    let timer = 0;

    const measure = () => {
      const w = window.innerWidth;
      const ok = w >= fixed;
      size.textContent = w + ' px wide: ' + (ok ? 'fits the fixed layout' : 'smaller than ' + fixed + ' px, expect squeezing');
      size.classList.toggle('is-warn', !ok);
    };
    measure();
    window.addEventListener('resize', measure);

    const modern = !!(window.CSS && CSS.supports && CSS.supports('display', 'grid') && CSS.supports('color', 'var(--x)'));
    browser.textContent = modern ? 'modern grid and variables: supported' : 'missing grid or variables: layout may look odd';
    browser.classList.toggle('is-warn', !modern);

    q('load').addEventListener('click', () => {
      clearInterval(timer);
      const o = out('load');
      if (reduce) { root.style.setProperty('--ik-pct', '100%'); o.textContent = 'loaded (in no time, motion is reduced).'; return; }
      let p = 0;
      o.textContent = 'loading...';
      timer = setInterval(() => {
        p += p < 60 ? 12 : 4;
        if (p >= 100) { p = 100; clearInterval(timer); o.textContent = 'loaded. see? only a moment.'; }
        root.style.setProperty('--ik-pct', p + '%');
      }, 220);
    });

    const dim = q('dim');
    dim.addEventListener('click', () => {
      const on = root.classList.toggle('is-dim');
      dim.setAttribute('aria-pressed', String(on));
      dim.textContent = on ? 'brighten again' : 'dim this sheet';
      out('dim').textContent = on ? 'dimmed. much kinder.' : '';
    });
  });
})();
