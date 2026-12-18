(() => {
  'use strict';
  const P = 'ik-polaroid-stack';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Fixed little rotations so the pile looks hand-dropped but never changes between visits.
  const TILTS = [-3, 5, -7, 8, -2, 6, -5];

  document.querySelectorAll('.' + P).forEach((root) => {
    const pile = root.querySelector('.' + P + '__pile');
    const fan = root.querySelector('.' + P + '__fan');
    if (!pile) return;
    let order = [...pile.children];
    let spread = false;

    const layout = () => {
      const n = order.length;
      order.forEach((card, i) => {
        const mid = i - (n - 1) / 2;
        card.style.zIndex = String(n - i);
        card.classList.remove(P + '__card--flick');
        if (spread) {
          card.style.setProperty('--ik-x', mid * 20 + '%');
          card.style.setProperty('--ik-r', mid * 7 + 'deg');
          card.style.setProperty('--ik-lift', Math.abs(mid) * 8 + 'px');
        } else {
          card.style.setProperty('--ik-x', i === 0 ? '0px' : (i % 2 ? 1 : -1) * i * 5 + 'px');
          card.style.setProperty('--ik-r', TILTS[i % TILTS.length] * (i === 0 ? 0.5 : 1) + 'deg');
          card.style.setProperty('--ik-lift', i * -4 + 'px');
        }
        const btn = card.querySelector('button');
        btn.tabIndex = spread || i === 0 ? 0 : -1;
      });
    };

    const tuck = (card) => {
      if (!spread && card !== order[0]) return;
      order = order.filter((c) => c !== card).concat(card);
      if (reduce.matches) { layout(); return; }
      card.classList.add(P + '__card--flick');
      card.style.setProperty('--ik-x', '58%');
      card.style.setProperty('--ik-r', '14deg');
      setTimeout(layout, 260);
    };

    order.forEach((card) => card.querySelector('button').addEventListener('click', () => tuck(card)));

    if (fan) {
      fan.addEventListener('click', () => {
        spread = !spread;
        fan.setAttribute('aria-pressed', String(spread));
        fan.textContent = spread ? 'stack them up' : 'spread them out';
        layout();
      });
    }
    layout();
  });
})();
