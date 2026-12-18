(() => {
  'use strict';
  const B = 'ik-tipover-room-fall';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.' + B).forEach((root) => {
    const objs = [...root.querySelectorAll('.' + B + '__obj')];
    const go = root.querySelector('.' + B + '__go');
    const msg = root.querySelector('.' + B + '__msg');
    let timers = [];
    let busy = false;

    const say = (t) => { if (msg) msg.textContent = t; };
    const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };
    const downCount = () => objs.filter((o) => o.classList.contains(B + '__obj--down')).length;

    const refresh = () => {
      const n = downCount();
      root.classList.toggle(B + '--oops', n === objs.length);
      if (go) go.textContent = n === 0 ? 'Step inside' : 'Stand it all back up';
      if (n === 0) say('Mind the doorstep...');
      else if (n === objs.length) say('Oops. Everything fell over. Tap one to pick it up.');
      else say(n + ' of ' + objs.length + ' fallen.');
    };

    const setDown = (o, down) => {
      o.classList.toggle(B + '__obj--down', down);
      o.setAttribute('aria-pressed', String(down));
    };

    const fallAll = () => {
      if (busy) return;
      busy = true;
      const finish = () => {
        objs.forEach((o) => setDown(o, true));
        refresh();
        busy = false;
      };
      if (reduced) { finish(); return; }
      root.classList.add(B + '--tipping');
      say('Uh oh. The floor feels... tilted.');
      later(() => {
        root.classList.remove(B + '--tipping');
        finish();
      }, 560);
    };

    const raiseAll = () => {
      timers.forEach(clearTimeout);
      timers = [];
      busy = false;
      root.classList.remove(B + '--tipping');
      objs.forEach((o) => setDown(o, false));
      refresh();
    };

    objs.forEach((o) => {
      o.addEventListener('click', () => {
        setDown(o, !o.classList.contains(B + '__obj--down'));
        refresh();
      });
    });

    if (go) {
      go.addEventListener('click', () => {
        if (downCount() === 0) fallAll(); else raiseAll();
      });
    }

    if (root.dataset.ikStart === 'down') {
      root.classList.add(B + '--instant');
      objs.forEach((o) => setDown(o, true));
      refresh();
      void root.offsetWidth;
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove(B + '--instant')));
    } else if (root.dataset.ikAuto === '1') {
      later(fallAll, reduced ? 0 : 700);
    }
  });
})();
