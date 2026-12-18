(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-elevator-floor-nav').forEach((root) => {
    const btns = [...root.querySelectorAll('.ik-elevator-floor-nav__btn')];
    const digit = root.querySelector('.ik-elevator-floor-nav__digit');
    const arrow = root.querySelector('.ik-elevator-floor-nav__arrow');
    const roomNum = root.querySelector('.ik-elevator-floor-nav__room-num');
    const roomTitle = root.querySelector('.ik-elevator-floor-nav__room-title');
    const roomText = root.querySelector('.ik-elevator-floor-nav__room-text');
    if (!btns.length || !digit) return;

    const rooms = {
      5: ['Roof Garden', 'Tomatoes in old kettles and a lawn chair with one wobbly leg. The pigeons have opinions about my playlist.'],
      4: ['Photo Lab', 'Red light, wet floors, trays of chemicals that smell like pennies. Prints hang from a string, dripping politely.'],
      3: ['Records & Tapes', 'A hallway of shelves. Cassettes are filed by mood, not by name. Please do not rewind anyone\'s feelings.'],
      2: ['Writing Desk', 'A typewriter with a missing E, a lamp, and 14 half-finished stories. Pull up the squeaky chair.'],
      1: ['Lobby', 'Potted fern, a bell on the desk, and a sign that says BACK IN 5 MINUTES since 1998. Welcome home.']
    };
    let current = parseInt(root.dataset.ikStart, 10) || 3;
    let timer = null;

    const show = (n) => {
      const r = rooms[n];
      digit.textContent = String(n);
      if (arrow) arrow.innerHTML = '&nbsp;';
      if (r) {
        roomNum.textContent = String(n);
        roomTitle.textContent = r[0];
        roomText.textContent = r[1];
      }
      btns.forEach((b) => {
        b.classList.remove('ik-elevator-floor-nav__btn--lit');
        if (parseInt(b.dataset.floor, 10) === n) b.setAttribute('aria-current', 'page');
        else b.removeAttribute('aria-current');
      });
    };

    const go = (n, btn) => {
      if (n === current) return;
      if (timer) { clearInterval(timer); timer = null; }
      const dir = n > current ? 1 : -1;
      if (reduce.matches) { current = n; show(n); return; }
      root.classList.add('ik-elevator-floor-nav--riding');
      btns.forEach((b) => b.removeAttribute('aria-current'));
      btn.classList.add('ik-elevator-floor-nav__btn--lit');
      if (arrow) arrow.textContent = dir > 0 ? '\u25B2' : '\u25BC';
      timer = setInterval(() => {
        current += dir;
        digit.textContent = String(current);
        if (current === n) {
          clearInterval(timer);
          timer = null;
          setTimeout(() => {
            show(n);
            root.classList.remove('ik-elevator-floor-nav--riding');
          }, 350);
        }
      }, 700);
    };

    btns.forEach((b) => {
      b.addEventListener('click', (e) => {
        e.preventDefault();
        go(parseInt(b.dataset.floor, 10), b);
      });
    });
    show(current);
  });
})();
