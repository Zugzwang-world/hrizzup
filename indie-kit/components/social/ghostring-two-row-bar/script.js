(() => {
  'use strict';

  document.querySelectorAll('.ik-ghostring-two-row-bar').forEach((root) => {
    const list = [...root.querySelectorAll('.ik-ghostring-two-row-bar__members li')].map((li) => li.textContent);
    const site = root.querySelector('.ik-ghostring-two-row-bar__site');
    if (!list.length || !site) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let at = -1; // -1 means the ring's own home page
    let blinkTimer = 0;

    const show = () => {
      site.textContent = at < 0 ? 'the Haunted Hedge (home)' : list[at] + ' (' + (at + 1) + ' of ' + list.length + ')';
      if (!reduce.matches) {
        root.classList.add('ik-ghostring-two-row-bar--blink');
        clearTimeout(blinkTimer);
        blinkTimer = setTimeout(() => root.classList.remove('ik-ghostring-two-row-bar--blink'), 700);
      }
    };

    root.querySelectorAll('[data-ik-go]').forEach((a) => {
      a.addEventListener('click', (ev) => {
        ev.preventDefault();
        const go = a.dataset.ikGo;
        if (go === 'next') at = (at + 1) % list.length;
        else if (go === 'prev') at = at <= 0 ? list.length - 1 : at - 1;
        else if (go === 'home') at = -1;
        else {
          let pick = at;
          while (list.length > 1 && pick === at) pick = Math.floor(Math.random() * list.length);
          at = pick;
        }
        show();
      });
    });
  });
})();
