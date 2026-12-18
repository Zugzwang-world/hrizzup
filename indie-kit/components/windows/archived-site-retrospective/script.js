(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-archived-site-retrospective').forEach((root) => {
    const pages = [...root.querySelectorAll('.ik-archived-site-retrospective__page')];
    const years = [...root.querySelectorAll('.ik-archived-site-retrospective__year')];
    const url = root.querySelector('.ik-archived-site-retrospective__url');
    const title = root.querySelector('.ik-archived-site-retrospective__pagetitle');
    const state = root.querySelector('.ik-archived-site-retrospective__state');
    const saved = root.querySelector('.ik-archived-site-retrospective__saved');
    const back = root.querySelector('[data-ik-act="back"]');
    const forward = root.querySelector('[data-ik-act="forward"]');
    const viewport = root.querySelector('.ik-archived-site-retrospective__viewport');
    const loadMs = parseInt(root.dataset.ikLoad, 10) || 900;
    let at = 0;
    let timer = 0;

    const show = (i, animate) => {
      at = Math.max(0, Math.min(pages.length - 1, i));
      pages.forEach((p, n) => {
        p.hidden = n !== at;
        p.classList.remove('is-loading');
      });
      years.forEach((y, n) => y.setAttribute('aria-pressed', String(n === at)));
      const page = pages[at];
      if (url) url.value = page.dataset.ikUrl || '';
      if (title) title.textContent = page.dataset.ikTitle || '';
      if (saved) saved.textContent = 'snapshot saved ' + (page.dataset.ikSaved || '');
      if (back) back.disabled = at === 0;
      if (forward) forward.disabled = at === pages.length - 1;
      if (viewport) viewport.scrollTop = 0;
      window.clearTimeout(timer);
      if (animate && !reduce.matches) {
        if (state) state.textContent = 'Loading...';
        root.style.setProperty('--ik-load', loadMs + 'ms');
        // restart the animation
        void page.offsetWidth;
        page.classList.add('is-loading');
        root.classList.add('is-loading');
        timer = window.setTimeout(() => {
          page.classList.remove('is-loading');
          root.classList.remove('is-loading');
          if (state) state.textContent = 'Done.';
        }, loadMs);
      } else {
        root.classList.remove('is-loading');
        if (state) state.textContent = 'Done.';
      }
    };

    years.forEach((y, n) => y.addEventListener('click', () => show(n, true)));
    root.querySelectorAll('[data-ik-act]').forEach((b) => b.addEventListener('click', () => {
      const act = b.dataset.ikAct;
      if (act === 'back') show(at - 1, true);
      else if (act === 'forward') show(at + 1, true);
      else if (act === 'reload') show(at, true);
      else if (act === 'home') show(0, true);
    }));
    root.querySelectorAll('.ik-archived-site-retrospective__page a').forEach((a) => {
      a.addEventListener('click', (e) => e.preventDefault());
    });
    show(0, false);
  });
})();
