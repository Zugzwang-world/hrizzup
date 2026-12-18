(() => {
  'use strict';

  document.querySelectorAll('.ik-tv-channel-home').forEach((root) => {
    const screen = root.querySelector('.ik-tv-channel-home__screen');
    const osd = root.querySelector('.ik-tv-channel-home__osd');
    const knob = root.querySelector('.ik-tv-channel-home__knob');
    const power = root.querySelector('[data-ik-power]');
    const buttons = [...root.querySelectorAll('[data-ik-set]')];
    const chans = [...root.querySelectorAll('[data-ik-ch]')];
    if (!screen || !chans.length) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let at = 1;
    let turns = 0;
    let timer = 0;

    const show = (n) => {
      at = ((n - 1 + chans.length) % chans.length) + 1;
      chans.forEach((c) => { c.hidden = Number(c.dataset.ikCh) !== at; });
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.ikSet) === at)));
      if (osd) osd.textContent = `CH ${String(at).padStart(2, '0')}`;
    };

    const change = (n) => {
      if (n === at && screen.dataset.ikOn === 'true') return;
      if (screen.dataset.ikOn !== 'true') return;
      turns += 1;
      if (knob) knob.style.setProperty('--ik-turn', `${turns * 72}deg`);
      if (!reduce) {
        screen.removeAttribute('data-ik-switching');
        void screen.offsetWidth;
        screen.setAttribute('data-ik-switching', '');
        clearTimeout(timer);
        timer = setTimeout(() => screen.removeAttribute('data-ik-switching'), 450);
      }
      show(n);
    };

    buttons.forEach((b) => b.addEventListener('click', () => change(Number(b.dataset.ikSet))));
    if (knob) knob.addEventListener('click', () => change(at + 1));
    if (power) {
      power.addEventListener('click', () => {
        const on = screen.dataset.ikOn !== 'true';
        screen.dataset.ikOn = String(on);
        power.setAttribute('aria-pressed', String(on));
      });
    }
    root.addEventListener('click', (e) => {
      if (e.target.closest('a[href="#"]')) e.preventDefault();
    });
    show(1);
  });
})();
