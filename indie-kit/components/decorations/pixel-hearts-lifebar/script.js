(() => {
  'use strict';

  const P = 'ik-pixel-hearts-lifebar';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const bar = root.querySelector(`.${P}__hearts`);
    const status = root.querySelector(`.${P}__status`);
    if (!bar) return;

    const max = Math.max(1, parseInt(root.dataset.ikMax, 10) || 5);
    const start = Math.min(max * 2, Math.max(0, parseInt(root.dataset.ikValue, 10) || max * 2));
    let value = start; // counted in half hearts

    const slots = [];
    for (let i = 0; i < max; i += 1) {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = `${P}__slot`;
      const heart = document.createElement('span');
      heart.className = `${P}__heart`;
      slot.appendChild(heart);
      // Pressing a heart sets the life bar to that heart: first press whole, second press half.
      slot.addEventListener('click', () => {
        const whole = (i + 1) * 2;
        set(value === whole ? whole - 1 : whole, 'Pip is feeling ' + (value === whole ? 'wobbly' : 'tip-top') + '.');
      });
      bar.appendChild(slot);
      slots.push([slot, heart]);
    }

    function words() {
      const full = Math.floor(value / 2);
      const half = value % 2 === 1;
      return `${full}${half ? ' and a half' : ''} hearts out of ${max}`;
    }

    function draw(bumpIndex) {
      slots.forEach(([slot, heart], i) => {
        const left = value - i * 2;
        const kind = left >= 2 ? 'full' : left === 1 ? 'half' : 'empty';
        heart.className = `${P}__heart ${P}__heart--${kind}`;
        slot.setAttribute('aria-label', `Set life to heart ${i + 1}`);
        if (i === bumpIndex && !reduce.matches) {
          void heart.offsetWidth;
          heart.classList.add(`${P}__heart--bump`);
        }
      });
      bar.setAttribute('aria-label', words());
      root.classList.toggle(`${P}--danger`, value > 0 && value <= 2);
    }

    function set(next, message) {
      const clamped = Math.max(0, Math.min(max * 2, next));
      const bump = Math.max(0, Math.ceil(Math.max(clamped, value) / 2) - 1);
      value = clamped;
      draw(bump);
      if (status) {
        status.textContent = value === 0 ? 'GAME OVER. Press Reset to continue? (Y/Y)' : message || '';
      }
    }

    root.querySelectorAll('[data-ik-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.ikAct;
        if (act === 'hurt') set(value - 1, value <= 2 ? 'Last heart! Eat something!' : 'Ouch! A spiky snail got Pip.');
        else if (act === 'heal') set(value + 2, value >= max * 2 - 1 ? 'Pip is stuffed with cake.' : 'Mmm, cake. +1 heart.');
        else set(start, 'Pip is feeling brave.');
      });
    });

    draw(-1);
  });
})();
