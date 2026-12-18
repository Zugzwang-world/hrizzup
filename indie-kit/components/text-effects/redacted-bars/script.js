(() => {
  'use strict';

  document.querySelectorAll('.ik-redacted-bars').forEach((root) => {
    const bars = [...root.querySelectorAll('.ik-redacted-bars__bar')];
    const levels = [...root.querySelectorAll('.ik-redacted-bars__level')];

    // Hidden text is kept out of the reading order; the button says what it is instead.
    const setBar = (bar, open) => {
      bar.setAttribute('aria-expanded', String(open));
      const txt = bar.querySelector('.ik-redacted-bars__txt');
      if (open) {
        bar.removeAttribute('aria-label');
        if (txt) txt.removeAttribute('aria-hidden');
      } else {
        bar.setAttribute('aria-label', 'Redacted, press to reveal');
        if (txt) txt.setAttribute('aria-hidden', 'true');
      }
    };

    const sync = () => {
      root.classList.toggle(
        'ik-redacted-bars--all',
        bars.every((b) => b.getAttribute('aria-expanded') === 'true')
      );
    };

    const setClearance = (n) => {
      levels.forEach((btn) => btn.setAttribute('aria-pressed', String(parseInt(btn.dataset.ikClearance, 10) === n)));
      bars.forEach((bar) => setBar(bar, (parseInt(bar.dataset.ikLevel, 10) || 1) <= n));
      sync();
    };

    bars.forEach((bar) => {
      bar.addEventListener('click', () => {
        setBar(bar, bar.getAttribute('aria-expanded') !== 'true');
        // a manual click means the dial no longer describes the page
        levels.forEach((btn) => btn.setAttribute('aria-pressed', 'false'));
        sync();
      });
    });
    levels.forEach((btn) => {
      btn.addEventListener('click', () => setClearance(parseInt(btn.dataset.ikClearance, 10) || 0));
    });

    setClearance(parseInt(root.dataset.ikClearance, 10) || 0);
  });
})();
