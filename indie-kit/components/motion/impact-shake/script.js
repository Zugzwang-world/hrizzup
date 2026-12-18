(() => {
  'use strict';
  const CLS = '.ik-impact-shake';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const rumble = document.querySelector('[data-ik-rumble]');

  // A hit is only ever started by the visitor: a press on a hit button or on a hittable thing.
  const hit = (el) => {
    const shake = rumble ? rumble.checked && !reduce.matches : !reduce.matches;
    el.removeAttribute('data-ik-hit');
    void el.offsetWidth;
    el.setAttribute('data-ik-hit', shake ? 'shake' : 'flash');
  };

  document.querySelectorAll(CLS).forEach((el) => {
    el.addEventListener('animationend', (e) => {
      if (e.target === el) el.removeAttribute('data-ik-hit');
    });
  });

  document.querySelectorAll('[data-ik-hit-target]').forEach((button) => {
    button.addEventListener('click', () => {
      const target = document.querySelector(button.dataset.ikHitTarget);
      if (target) hit(target);
    });
  });

  const monster = document.getElementById('monster');
  if (monster) monster.addEventListener('click', () => hit(monster));

  const link = document.getElementById('btn');
  if (link) {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      hit(link);
    });
  }
})();
