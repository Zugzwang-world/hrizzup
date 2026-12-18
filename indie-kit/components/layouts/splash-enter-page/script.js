(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-splash-enter-page').forEach((root) => {
    const splash = root.querySelector('.ik-splash-enter-page__splash');
    const inside = root.querySelector('.ik-splash-enter-page__inside');
    const enter = root.querySelector('.ik-splash-enter-page__enter');
    const back = root.querySelector('.ik-splash-enter-page__back');
    if (!splash || !inside || !enter) return;
    let timer = 0;

    const reveal = () => {
      splash.hidden = true;
      inside.hidden = false;
      inside.classList.add('is-arriving');
      root.classList.remove('is-opening');
      const first = inside.querySelector('a');
      if (first) first.focus();
    };

    enter.addEventListener('click', () => {
      window.clearTimeout(timer);
      if (reduce.matches) { reveal(); return; }
      root.classList.add('is-opening');
      timer = window.setTimeout(reveal, 1150);
    });

    if (back) {
      back.addEventListener('click', () => {
        window.clearTimeout(timer);
        inside.hidden = true;
        inside.classList.remove('is-arriving');
        splash.hidden = false;
        enter.focus();
      });
    }
  });
})();
