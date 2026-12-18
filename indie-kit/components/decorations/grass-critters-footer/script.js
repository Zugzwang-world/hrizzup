(() => {
  'use strict';

  const P = 'ik-grass-critters-footer';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const frog = root.querySelector(`.${P}__frog`);
    if (!frog) return;

    const every = parseInt(root.dataset.ikHop, 10) || 6000;
    let timer = 0;

    function hop() {
      if (reduce.matches) return;
      frog.classList.remove(`${P}__frog--hop`);
      void frog.offsetWidth; // restart the animation when poked twice quickly
      frog.classList.add(`${P}__frog--hop`);
    }

    frog.addEventListener('animationend', () => frog.classList.remove(`${P}__frog--hop`));
    frog.addEventListener('click', hop);

    function schedule() {
      window.clearInterval(timer);
      if (reduce.matches || document.hidden) return;
      timer = window.setInterval(hop, every);
    }
    document.addEventListener('visibilitychange', schedule);
    schedule();
  });
})();
