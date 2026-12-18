(() => {
  'use strict';
  const pad = (n) => String(n).padStart(2, '0');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-clock-flip').forEach((root) => {
    const deck = root.querySelector('.ik-clock-flip__deck');
    const sr = root.querySelector('.ik-clock-flip__sr');
    if (!deck) return;
    const withSeconds = root.dataset.ikSeconds !== 'false';

    const make = (cls) => {
      const el = document.createElement('span');
      el.className = cls;
      el.appendChild(document.createElement('b'));
      return el;
    };
    const cards = [];
    const addGroup = (extra) => {
      const g = document.createElement('span');
      g.className = `ik-clock-flip__group${extra ? ` ik-clock-flip__group--${extra}` : ''}`;
      for (let i = 0; i < 2; i += 1) {
        const card = document.createElement('span');
        card.className = 'ik-clock-flip__card';
        const parts = {
          top: make('ik-clock-flip__half ik-clock-flip__half--top'),
          bottom: make('ik-clock-flip__half ik-clock-flip__half--bottom'),
          ftop: make('ik-clock-flip__flap ik-clock-flip__flap--top'),
          fbottom: make('ik-clock-flip__flap ik-clock-flip__flap--bottom')
        };
        Object.values(parts).forEach((p) => card.appendChild(p));
        g.appendChild(card);
        cards.push({ card, parts, value: '', timer: 0 });
      }
      deck.appendChild(g);
    };
    addGroup(); addGroup(); if (withSeconds) addGroup('sec');

    const set = (c, v) => {
      const txt = (el, t) => { el.firstChild.textContent = t; };
      if (c.value === v) return;
      const old = c.value;
      c.value = v;
      clearTimeout(c.timer);
      c.card.classList.remove('ik-clock-flip__card--flipping');
      if (old === '' || reduce.matches) {
        ['top', 'bottom', 'ftop', 'fbottom'].forEach((k) => txt(c.parts[k], v));
        return;
      }
      txt(c.parts.top, v);
      txt(c.parts.bottom, old);
      txt(c.parts.ftop, old);
      txt(c.parts.fbottom, v);
      void c.card.offsetWidth; // restart the animation
      c.card.classList.add('ik-clock-flip__card--flipping');
      c.timer = setTimeout(() => {
        txt(c.parts.bottom, v);
        txt(c.parts.ftop, v);
        c.card.classList.remove('ik-clock-flip__card--flipping');
      }, 560);
    };

    const tick = () => {
      const d = new Date();
      const text = pad(d.getHours()) + pad(d.getMinutes()) + (withSeconds ? pad(d.getSeconds()) : '');
      [...text].forEach((ch, i) => set(cards[i], ch));
      if (sr) sr.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };
    tick();
    let timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', () => {
      clearInterval(timer);
      if (!document.hidden) { tick(); timer = setInterval(tick, 1000); }
    });
  });
})();
