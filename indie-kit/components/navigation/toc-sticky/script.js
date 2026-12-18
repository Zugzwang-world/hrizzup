(() => {
  'use strict';

  document.querySelectorAll('.ik-toc-sticky').forEach((root) => {
    const body = root.querySelector('.ik-toc-sticky__body');
    const links = [...root.querySelectorAll('.ik-toc-sticky__link')];
    if (!body || !links.length) return;

    const offset = parseInt(root.dataset.ikOffset, 10) || 24;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const targets = links.map((a) => {
      const id = a.getAttribute('href').slice(1);
      return id ? root.querySelector('#' + CSS.escape(id)) : null;
    });
    let current = -1;
    let ticking = false;

    const setCurrent = (i) => {
      if (i === current) return;
      current = i;
      links.forEach((a, n) => {
        if (n === i) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    };

    const update = () => {
      ticking = false;
      const top = body.getBoundingClientRect().top;
      let found = 0;
      targets.forEach((t, n) => {
        if (t && t.getBoundingClientRect().top - top <= offset + 2) found = n;
      });
      // at the very bottom, the last section wins even if it is short
      if (body.scrollTop + body.clientHeight >= body.scrollHeight - 2) found = targets.length - 1;
      setCurrent(found);
      const max = body.scrollHeight - body.clientHeight;
      root.style.setProperty('--ik-progress', max > 0 ? (body.scrollTop / max).toFixed(3) : '0');
    };

    body.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });

    links.forEach((a, n) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const t = targets[n];
        if (!t) return;
        const delta = t.getBoundingClientRect().top - body.getBoundingClientRect().top - offset + 4;
        body.scrollTo({ top: body.scrollTop + delta, behavior: reduce.matches ? 'auto' : 'smooth' });
        setCurrent(n);
      });
    });

    update();
  });
})();
