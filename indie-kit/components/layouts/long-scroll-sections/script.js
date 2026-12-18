(() => {
  'use strict';

  document.querySelectorAll('.ik-long-scroll-sections').forEach((root) => {
    const links = [...root.querySelectorAll('.ik-long-scroll-sections__tabs a')];
    const sections = [...root.querySelectorAll('[data-ik-section]')];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!links.length || !sections.length) return;

    const mark = (id) => {
      links.forEach((a) => {
        if (a.getAttribute('href') === `#${id}`) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };

    // Smooth jump without changing the address bar, so the demo can be embedded anywhere.
    root.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#ik-"]');
      if (!a) return;
      const target = root.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      mark(target.id);
    });

    // Which section is under the reading line?
    const spy = () => {
      const line = window.innerHeight * 0.35;
      let current = sections[0];
      sections.forEach((s) => { if (s.getBoundingClientRect().top <= line) current = s; });
      mark(current.id);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      root.style.setProperty('--ik-progress', max > 0 ? String(Math.min(1, window.scrollY / max)) : '0');
    };
    let queued = false;
    window.addEventListener('scroll', () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; spy(); });
    }, { passive: true });
    window.addEventListener('resize', spy);
    spy();
  });
})();
