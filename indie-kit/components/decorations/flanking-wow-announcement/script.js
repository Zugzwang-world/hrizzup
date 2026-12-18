(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-flanking-wow-announcement').forEach((root) => {
    const button = root.querySelector('.ik-flanking-wow-announcement__again');
    if (!button) return;
    let timer = 0;
    button.addEventListener('click', () => {
      if (reduce.matches) return;
      root.classList.remove('ik-flanking-wow-announcement--pop');
      void root.offsetWidth; // restart the one-shot animation
      root.classList.add('ik-flanking-wow-announcement--pop');
      clearTimeout(timer);
      timer = setTimeout(() => root.classList.remove('ik-flanking-wow-announcement--pop'), 900);
    });
  });
})();
