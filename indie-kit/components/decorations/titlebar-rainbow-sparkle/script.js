(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const LINES = [
    'psst: the little box on the left closes the window.',
    'closed! the diary is safe on the desktop now.',
    'welcome back. the sparkle missed you.',
  ];

  document.querySelectorAll('.ik-titlebar-rainbow-sparkle').forEach((root) => {
    const win = root.querySelector('[data-ik-window]');
    const close = root.querySelector('[data-ik-close]');
    const open = root.querySelector('[data-ik-open]');
    const hint = root.querySelector('[data-ik-hint]');
    if (!win || !close || !open) return;

    const say = (n) => { if (hint) hint.textContent = LINES[n]; };

    const shut = () => {
      win.setAttribute('data-ik-state', 'closed');
      win.setAttribute('aria-hidden', 'true');
      const done = () => { open.hidden = false; open.focus(); };
      if (reduce.matches) done(); else setTimeout(done, 360);
      say(1);
    };
    const reopen = () => {
      open.hidden = true;
      win.removeAttribute('data-ik-state');
      win.removeAttribute('aria-hidden');
      close.focus();
      say(2);
    };

    close.addEventListener('click', shut);
    open.addEventListener('click', reopen);
  });
})();
