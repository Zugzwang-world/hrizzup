(() => {
  'use strict';
  const SEL = '.ik-page-transition-set';
  const busy = new WeakSet();

  // The animation plays by itself whenever a hidden page is shown.
  // This demo script only swaps pages, keeping the old one underneath until the new one has arrived.
  const turn = (win) => {
    if (busy.has(win)) return;
    const pages = [...win.querySelectorAll(SEL)];
    if (pages.length < 2) return;
    const index = Math.max(0, pages.findIndex((p) => !p.hidden));
    const current = pages[index];
    const next = pages[(index + 1) % pages.length];
    busy.add(win);
    next.setAttribute('data-ik-entering', '');
    next.hidden = false;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      current.hidden = true;
      next.removeAttribute('data-ik-entering');
      busy.delete(win);
    };
    next.addEventListener('animationend', (e) => { if (e.target === next) finish(); });
    setTimeout(finish, 2500);
  };

  document.querySelectorAll('[data-ik-pages]').forEach((win) => {
    const card = win.parentElement;
    const button = card && card.querySelector('[data-ik-turn]');
    if (button) button.addEventListener('click', () => turn(win));
    win.addEventListener('click', (e) => {
      if (e.target.closest('a[href="#"]')) e.preventDefault();
    });
  });

  const all = document.querySelector('[data-ik-turn-all]');
  if (all) {
    all.addEventListener('click', () => {
      document.querySelectorAll('[data-ik-pages]').forEach(turn);
    });
  }
})();
