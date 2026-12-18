(() => {
  'use strict';
  const KEY = 'ik:fog-door-entrance:calm';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-fog-door-entrance').forEach((root) => {
    const door = root.querySelector('.ik-fog-door-entrance__door');
    const splash = root.querySelector('.ik-fog-door-entrance__splash');
    const inside = root.querySelector('.ik-fog-door-entrance__inside');
    const title = root.querySelector('.ik-fog-door-entrance__inside-title');
    const back = root.querySelector('.ik-fog-door-entrance__back');
    const calm = root.querySelector('.ik-fog-door-entrance__calm-box');
    if (!door || !splash || !inside) return;

    const setCalm = (on) => {
      root.classList.toggle('ik-fog-door-entrance--calm', on);
      if (calm) calm.checked = on;
    };
    let saved = null;
    try { saved = localStorage.getItem(KEY); } catch (err) { saved = null; }
    setCalm(saved === null ? reduce : saved === '1');

    if (calm) {
      calm.addEventListener('change', () => {
        setCalm(calm.checked);
        try { localStorage.setItem(KEY, calm.checked ? '1' : '0'); } catch (err) { /* private mode */ }
      });
    }

    const enter = () => {
      root.dataset.ikState = 'open';
      const finish = () => {
        splash.hidden = true;
        inside.hidden = false;
        if (title) title.focus();
      };
      if (reduce) finish(); else window.setTimeout(finish, 1100);
    };
    door.addEventListener('click', enter);

    if (back) {
      back.addEventListener('click', () => {
        inside.hidden = true;
        splash.hidden = false;
        root.dataset.ikState = 'closed';
        door.focus();
      });
    }
  });
})();
