(() => {
  'use strict';

  document.querySelectorAll('.ik-definition-tooltip').forEach((root) => {
    const defs = [...root.querySelectorAll('.ik-definition-tooltip__def')];
    const count = root.querySelector('.ik-definition-tooltip__count');
    const seen = new Set();

    // Keep the tooltip inside the window: slide it sideways, or flip it below the word.
    const place = (def) => {
      const tip = def.querySelector('.ik-definition-tooltip__tip');
      if (!tip) return;
      def.dataset.ikSide = 'top';
      tip.style.setProperty('--ik-shift', '0px');
      const r = tip.getBoundingClientRect();
      const box = root.getBoundingClientRect();
      const lo = Math.max(box.left, 0) + 6;
      const hi = Math.min(box.right, window.innerWidth) - 6;
      let shift = 0;
      if (r.left < lo) shift = lo - r.left;
      else if (r.right > hi) shift = hi - r.right;
      if (r.top < 8) def.dataset.ikSide = 'bottom';
      tip.style.setProperty('--ik-shift', shift + 'px');
      seen.add(def);
      if (count) count.textContent = seen.size + ' of ' + defs.length + ' notes read';
    };

    const closeAll = (except) => {
      defs.forEach((d) => {
        if (d !== except) d.removeAttribute('data-ik-open');
      });
    };

    defs.forEach((def) => {
      const term = def.querySelector('.ik-definition-tooltip__term');
      if (!term) return;
      def.addEventListener('mouseenter', () => place(def));
      term.addEventListener('focus', () => place(def));
      // a tap or click pins the note open; another tap closes it
      term.addEventListener('click', () => {
        if (def.hasAttribute('data-ik-open')) {
          def.removeAttribute('data-ik-open');
        } else {
          closeAll(def);
          place(def);
          def.setAttribute('data-ik-open', '');
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAll(null);
        if (root.contains(document.activeElement)) document.activeElement.blur();
      }
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest || !e.target.closest('.ik-definition-tooltip__def')) closeAll(null);
    });
  });
})();
