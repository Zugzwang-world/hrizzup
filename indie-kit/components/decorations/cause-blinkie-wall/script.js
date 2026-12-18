(() => {
  'use strict';
  const P = 'ik-cause-blinkie-wall';

  document.querySelectorAll('.' + P).forEach((root) => {
    const $ = (s) => root.querySelector('.' + P + '__' + s);
    const caption = $('caption');
    const blinkies = [...root.querySelectorAll('.' + P + '__b')];
    const sizes = [...root.querySelectorAll('[data-scale]')];
    const freeze = $('freeze');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let userScale = Number(root.dataset.ikScale) || 2;

    // The grid shrinks the blinkies on small screens in CSS; the buttons set the wanted size on wide ones.
    const applyScale = () => {
      const w = window.innerWidth;
      const cap = w <= 480 ? 1 : w <= 700 ? 1.5 : 3;
      const s = Math.min(userScale, cap);
      root.style.setProperty('--ik-scale', String(s));
      sizes.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.scale) === userScale)));
    };
    sizes.forEach((b) => b.addEventListener('click', () => { userScale = Number(b.dataset.scale); applyScale(); }));
    window.addEventListener('resize', applyScale);

    blinkies.forEach((b) => b.addEventListener('click', () => {
      blinkies.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      caption.textContent = `${b.textContent.replace(/\s*\*\s*/g, ' · ').trim()} - ${b.dataset.note}`;
    }));

    const setFrozen = (on) => {
      root.classList.toggle('is-frozen', on);
      freeze.setAttribute('aria-pressed', String(on));
      freeze.textContent = on ? 'start the blinking' : 'stop the blinking';
    };
    freeze.addEventListener('click', () => setFrozen(!root.classList.contains('is-frozen')));
    setFrozen(reduce);
    applyScale();
  });
})();
