(() => {
  'use strict';
  const KEY = 'ik:world-map-menu';

  document.querySelectorAll('.ik-world-map-menu').forEach((root) => {
    const map = root.querySelector('.ik-world-map-menu__map');
    const hero = root.querySelector('.ik-world-map-menu__hero');
    const spots = [...root.querySelectorAll('.ik-world-map-menu__spot')];
    const title = root.querySelector('.ik-world-map-menu__title');
    const text = root.querySelector('.ik-world-map-menu__text');
    if (!map || !hero || !spots.length) return;

    const nameOf = (s) => s.querySelector('.ik-world-map-menu__name').textContent;
    let current = spots.find((s) => s.getAttribute('aria-current') === 'page') || spots[0];

    const describe = (s, prefix) => {
      title.textContent = (prefix || '') + nameOf(s);
      text.textContent = s.dataset.ikText || '';
    };

    const moveHero = (s) => {
      const m = map.getBoundingClientRect();
      const r = s.querySelector('.ik-world-map-menu__icon').getBoundingClientRect();
      const x = ((r.left + r.width / 2 - m.left) / m.width) * 100;
      const y = ((r.top + r.height - m.top) / m.height) * 100;
      root.style.setProperty('--ik-x', x.toFixed(2) + '%');
      root.style.setProperty('--ik-y', y.toFixed(2) + '%');
    };

    const travel = (s) => {
      current = s;
      spots.forEach((o) => {
        if (o === s) o.setAttribute('aria-current', 'page');
        else o.removeAttribute('aria-current');
      });
      moveHero(s);
      describe(s, 'Arrived: ');
      try { localStorage.setItem(KEY, nameOf(s)); } catch (err) { /* ignore */ }
    };

    spots.forEach((s) => {
      s.addEventListener('click', (e) => { e.preventDefault(); travel(s); });
      s.addEventListener('mouseenter', () => describe(s, ''));
      s.addEventListener('focus', () => describe(s, ''));
      s.addEventListener('mouseleave', () => describe(current, ''));
      s.addEventListener('blur', () => describe(current, ''));
    });

    try {
      const saved = localStorage.getItem(KEY);
      const hit = spots.find((s) => nameOf(s) === saved);
      if (hit) current = hit;
    } catch (err) { /* ignore */ }

    spots.forEach((o) => {
      if (o === current) o.setAttribute('aria-current', 'page');
      else o.removeAttribute('aria-current');
    });
    moveHero(current);
    describe(current, '');
    window.addEventListener('resize', () => moveHero(current));
  });
})();
