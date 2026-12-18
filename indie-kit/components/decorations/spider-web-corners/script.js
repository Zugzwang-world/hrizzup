(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-spider-web-corners').forEach((root) => {
    const dangler = root.querySelector('.ik-spider-web-corners__dangler');
    const button = root.querySelector('.ik-spider-web-corners__spider');
    if (!dangler || !button) return;
    const delay = parseInt(root.dataset.ikDelay, 10) || 6000;

    const set = (state) => {
      dangler.dataset.state = state;
      const up = state === 'up';
      button.setAttribute('aria-pressed', String(up));
      button.setAttribute('aria-label', up ? 'Spider: make it drop down' : 'Spider: make it climb up');
    };

    // Starts hanging low; after the delay it climbs up once to show it can, then the visitor takes over.
    set('down');
    const timer = setTimeout(() => { if (!reduce.matches) set('up'); }, delay);

    button.addEventListener('click', () => {
      clearTimeout(timer);
      set(dangler.dataset.state === 'up' ? 'down' : 'up');
    });
  });
})();
