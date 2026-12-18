(() => {
  'use strict';
  const KEY = 'ik:floating-toolbar';

  document.querySelectorAll('.ik-floating-toolbar').forEach((root, n) => {
    const fold = root.querySelector('.ik-floating-toolbar__fold');
    const flip = root.querySelector('.ik-floating-toolbar__flip');
    const list = root.querySelector('.ik-floating-toolbar__list');
    const storeKey = KEY + ':' + n;
    let state = { side: root.dataset.ikSide === 'right' ? 'right' : 'left', folded: false };

    try {
      const saved = JSON.parse(localStorage.getItem(storeKey));
      if (saved && (saved.side === 'left' || saved.side === 'right')) state = { side: saved.side, folded: !!saved.folded };
    } catch (err) { /* private mode */ }

    const apply = () => {
      root.dataset.ikSide = state.side;
      root.classList.toggle('is-folded', state.folded);
      if (fold) {
        fold.setAttribute('aria-expanded', state.folded ? 'false' : 'true');
        fold.setAttribute('aria-label', state.folded ? 'Unfold toolbar' : 'Fold toolbar');
      }
      // folded links must not stay in the tab order
      if (list) list.querySelectorAll('a').forEach((a) => { a.tabIndex = state.folded ? -1 : 0; });
      if (list) list.setAttribute('aria-hidden', state.folded ? 'true' : 'false');
      try { localStorage.setItem(storeKey, JSON.stringify(state)); } catch (err) { /* ignore */ }
    };

    if (fold) fold.addEventListener('click', () => { state.folded = !state.folded; apply(); });
    if (flip) flip.addEventListener('click', () => { state.side = state.side === 'left' ? 'right' : 'left'; apply(); });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !state.folded) { state.folded = true; apply(); if (fold) fold.focus(); }
    });
    // Demo links go nowhere; "Top of page" really scrolls.
    root.querySelectorAll('a[href="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        if (a.getAttribute('aria-label') === 'Top of page') window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      });
    });
    apply();
  });
})();
