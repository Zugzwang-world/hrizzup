(() => {
  'use strict';

  document.querySelectorAll('.ik-fold-away-text-sections').forEach((root) => {
    const hideLabel = root.dataset.ikHideLabel || 'click once to hide text';
    const showLabel = root.dataset.ikShowLabel || 'click once to unfold text';
    const toggles = [...root.querySelectorAll('.ik-fold-away-text-sections__toggle')];
    const all = root.querySelector('.ik-fold-away-text-sections__all');

    const set = (btn, open) => {
      const body = root.querySelector(`#${btn.getAttribute('aria-controls')}`);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? hideLabel : showLabel;
      if (open) body.removeAttribute('data-folded');
      else body.setAttribute('data-folded', '');
      // keep folded text out of the tab order and the reading order
      body.firstElementChild.inert = !open;
    };

    const refreshAll = () => {
      if (!all) return;
      const anyOpen = toggles.some((b) => b.getAttribute('aria-expanded') === 'true');
      all.textContent = anyOpen ? 'fold everything away' : 'unfold everything';
    };

    toggles.forEach((btn) => {
      btn.addEventListener('click', () => {
        set(btn, btn.getAttribute('aria-expanded') !== 'true');
        refreshAll();
      });
    });

    if (all) {
      all.addEventListener('click', () => {
        const anyOpen = toggles.some((b) => b.getAttribute('aria-expanded') === 'true');
        toggles.forEach((b) => set(b, !anyOpen));
        refreshAll();
      });
    }
  });
})();
