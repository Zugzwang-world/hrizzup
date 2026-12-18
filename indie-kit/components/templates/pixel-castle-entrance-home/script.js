(() => {
  'use strict';
  const KEY = 'ik:pixel-castle-entrance-home';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  // [label, size, palette, shine]
  const BUTTONS = [
    ['pixel keep', 'a', 0, 1], ['no ads', 'b', 3, 0], ['tea > coffee', 'c', 4, 0], ['\u2665', 'd', 0, 1],
    ['best viewed in a tower', 'e', 5, 0], ['moth fan', 'f', 6, 0], ['felt food club', 'a', 2, 0], ['88x31', 'b', 1, 0],
    ['stay cosy', 'c', 3, 1], ['\u2605', 'd', 2, 0], ['hand coded', 'a', 6, 0], ['cursive club', 'e', 0, 0],
    ['rain on', 'b', 1, 0], ['night bus', 'a', 5, 1], ['\u266B', 'd', 1, 0], ['lamp lit', 'f', 2, 0],
    ['strawberry milk', 'c', 0, 0], ['no robots', 'b', 6, 0], ['stamp it', 'a', 4, 0], ['\u273F', 'd', 5, 1],
    ['small web', 'a', 3, 0], ['castle core', 'c', 1, 1], ['be kind', 'b', 0, 0], ['wip forever', 'a', 2, 0],
    ['\u2661', 'd', 4, 0], ['powered by biscuits', 'e', 2, 1], ['pink is a colour', 'c', 5, 0], ['tiny tabs', 'b', 4, 0],
    ['sparkle', 'f', 3, 1], ['i <3 neocities', 'a', 1, 0], ['\u263E', 'd', 6, 0], ['grab a pen', 'a', 0, 0]
  ];

  document.querySelectorAll('.ik-pixel-castle-entrance-home').forEach((root) => {
    const wall = root.querySelector('.ik-pixel-castle-entrance-home__wall');
    if (wall) {
      BUTTONS.forEach(([label, size, pal, shine]) => {
        const li = document.createElement('li');
        li.className = 'ik-pixel-castle-entrance-home__btn ik-pixel-castle-entrance-home__btn--' + size + ' ik-pixel-castle-entrance-home__btn--p' + pal + (shine ? ' ik-pixel-castle-entrance-home__btn--shine' : '');
        li.textContent = label;
        wall.appendChild(li);
      });
    }

    const calm = root.querySelector('.ik-pixel-castle-entrance-home__calm');
    const apply = (on) => {
      root.dataset.ikCalm = on ? 'on' : 'off';
      if (calm) {
        calm.setAttribute('aria-pressed', String(on));
        calm.textContent = 'calm mode: ' + (on ? 'on' : 'off');
      }
    };
    let saved = reduce.matches;
    try { if (localStorage.getItem(KEY) !== null) saved = localStorage.getItem(KEY) === '1'; } catch (err) { /* private mode */ }
    apply(saved);
    if (calm) {
      calm.addEventListener('click', () => {
        const next = root.dataset.ikCalm !== 'on';
        apply(next);
        try { localStorage.setItem(KEY, next ? '1' : '0'); } catch (err) { /* private mode */ }
      });
    }

    root.querySelectorAll('a[href^="#ik-pixel-castle-entrance-home"]').forEach((link) => {
      link.addEventListener('click', (ev) => {
        const target = root.querySelector(link.getAttribute('href'));
        if (!target) return;
        ev.preventDefault();
        target.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
        target.focus({ preventScroll: true });
      });
    });
  });
})();
