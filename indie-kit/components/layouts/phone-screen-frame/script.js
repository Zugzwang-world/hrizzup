(() => {
  'use strict';
  document.querySelectorAll('.ik-phone-screen-frame').forEach((root) => {
    const views = [...root.querySelectorAll('[data-ik-view]')];
    const items = [...root.querySelectorAll('[data-ik-open]')];
    const lcd = root.querySelector('.ik-phone-screen-frame__lcd');
    const light = root.querySelector('.ik-phone-screen-frame__light');
    const toggle = root.querySelector('.ik-phone-screen-frame__toggle');
    let current = 'home';
    let sel = 0;

    const mark = () => items.forEach((btn, i) => {
      btn.classList.toggle('is-sel', i === sel);
      if (i === sel) btn.setAttribute('aria-current', 'true'); else btn.removeAttribute('aria-current');
    });
    const show = (name) => {
      current = name;
      views.forEach((view) => { view.hidden = view.dataset.ikView !== name; });
    };
    const open = (i) => {
      sel = Math.max(0, Math.min(items.length - 1, i));
      mark();
      show(items[sel].dataset.ikOpen);
    };
    const move = (d) => {
      if (current !== 'home') return;
      sel = (sel + d + items.length) % items.length;
      mark();
    };
    const act = (name) => {
      if (name === 'up') move(-1);
      else if (name === 'down') move(1);
      else if (name === 'ok' && current === 'home') open(sel);
      else if (name === 'back') { show('home'); mark(); }
    };

    items.forEach((btn, i) => btn.addEventListener('click', () => open(i)));
    root.querySelectorAll('[data-ik-act]').forEach((btn) => btn.addEventListener('click', () => act(btn.dataset.ikAct)));
    root.querySelectorAll('[data-ik-num]').forEach((btn) => btn.addEventListener('click', () => {
      const n = parseInt(btn.dataset.ikNum, 10) - 1;
      if (n < items.length) open(n);
    }));
    if (toggle && lcd && light) {
      toggle.addEventListener('click', () => {
        const dim = lcd.classList.toggle('is-dim');
        light.textContent = dim ? 'OFF' : 'ON';
      });
    }
    root.addEventListener('keydown', (event) => {
      if (event.target.closest('input, textarea')) return;
      const keys = { ArrowUp: 'up', ArrowDown: 'down', Escape: 'back', Backspace: 'back' };
      if (keys[event.key]) { event.preventDefault(); act(keys[event.key]); }
    });
    mark();
  });
})();
