(() => {
  'use strict';
  const MAX = 16; // degrees of tilt
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-trading-card-holo').forEach((root) => {
    const card = root.querySelector('.ik-trading-card-holo__card');
    if (!card) return;
    let mx = 30;
    let my = 24;
    let raf = 0;

    const apply = () => {
      raf = 0;
      const ry = reduced ? 0 : ((mx - 50) / 50) * MAX;
      const rx = reduced ? 0 : -((my - 50) / 50) * MAX;
      card.style.setProperty('--ik-mx', mx.toFixed(1));
      card.style.setProperty('--ik-my', my.toFixed(1));
      card.style.setProperty('--ik-rx', `${rx.toFixed(2)}deg`);
      card.style.setProperty('--ik-ry', `${ry.toFixed(2)}deg`);
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(apply); };
    const clamp = (v) => Math.min(100, Math.max(0, v));

    const fromPointer = (e) => {
      const r = card.getBoundingClientRect();
      mx = clamp(((e.clientX - r.left) / r.width) * 100);
      my = clamp(((e.clientY - r.top) / r.height) * 100);
      queue();
    };
    card.addEventListener('pointerenter', () => card.classList.add('ik-trading-card-holo__card--active'));
    card.addEventListener('pointermove', fromPointer);
    card.addEventListener('pointerdown', fromPointer);
    card.addEventListener('pointerleave', () => {
      card.classList.remove('ik-trading-card-holo__card--active');
      mx = 30; my = 24; queue();
    });

    card.addEventListener('keydown', (e) => {
      const step = 12;
      if (e.key === 'ArrowLeft') mx = clamp(mx - step);
      else if (e.key === 'ArrowRight') mx = clamp(mx + step);
      else if (e.key === 'ArrowUp') my = clamp(my - step);
      else if (e.key === 'ArrowDown') my = clamp(my + step);
      else if (e.key === 'Home' || e.key === 'Escape') { mx = 30; my = 24; }
      else return;
      e.preventDefault();
      queue();
    });

    root.querySelectorAll('.ik-trading-card-holo__foil').forEach((btn) => {
      btn.addEventListener('click', () => {
        root.dataset.foil = btn.dataset.foil;
        root.querySelectorAll('.ik-trading-card-holo__foil').forEach((b) => {
          b.setAttribute('aria-pressed', String(b === btn));
        });
      });
    });
    apply();
  });
})();
