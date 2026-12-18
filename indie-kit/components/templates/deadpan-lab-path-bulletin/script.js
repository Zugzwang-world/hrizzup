(() => {
  'use strict';
  const KEY = 'ik:deadpan-lab-path-bulletin';
  const BASE = 'ik-deadpan-lab-path-bulletin';
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.' + BASE).forEach((root) => {
    // The stamp's "Sections Updated" names take the reader to that section and flag it.
    root.querySelectorAll('[data-ik-jump]').forEach((jump) => {
      jump.addEventListener('click', () => {
        const target = root.querySelector('[data-ik-section="' + jump.dataset.ikJump + '"]');
        if (!target) return;
        root.querySelectorAll('.' + BASE + '__section--revised').forEach((el) => {
          el.classList.remove(BASE + '__section--revised');
        });
        target.classList.add(BASE + '__section--revised');
        target.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'nearest' });
      });
    });

    const route = root.querySelector('.' + BASE + '__route');
    const shelf = root.querySelector('.' + BASE + '__shelf');
    let checks = 0;
    try {
      checks = parseInt(localStorage.getItem(KEY), 10) || 0;
    } catch (err) {
      checks = 0;
    }

    const remark = (n) => {
      if (n === 1) return 'Checks by you: 1.';
      if (n === 2) return 'Checks by you: 2. It was the same shelf.';
      return 'Checks by you: ' + n + '. The shelf has noted your interest.';
    };

    root.querySelectorAll('[data-ik-action]').forEach((button) => {
      button.addEventListener('click', () => {
        if (button.dataset.ikAction === 'retrace' && route) {
          // Draw the day's line again from its first point.
          route.classList.remove(BASE + '__route--tracing');
          if (calm.matches) {
            if (shelf) shelf.textContent = 'The route is shown complete. It was not lifted.';
            return;
          }
          void route.getBoundingClientRect();
          route.classList.add(BASE + '__route--tracing');
        }
        if (button.dataset.ikAction === 'shelf' && shelf) {
          checks += 1;
          try {
            localStorage.setItem(KEY, String(checks));
          } catch (err) {
            // Private browsing: the count simply lasts until the page closes.
          }
          const now = new Date();
          const clock = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
          shelf.textContent = 'Upload shelf (Plates) checked at ' + clock + ' by you. No new sheets. This is the expected result. ' + remark(checks);
        }
      });
    });
  });
})();
