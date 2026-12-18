(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-tilt-card-3d').forEach((root) => {
    const card = root.querySelector('.ik-tilt-card-3d__card');
    const scene = root.querySelector('.ik-tilt-card-3d__scene');
    if (!card || !scene) return;
    const max = parseFloat(root.dataset.ikMax) || 16;
    let kx = 0; // -1..1 pointer position across the card
    let ky = 0;
    let pending = 0;

    const apply = () => {
      pending = 0;
      // Pointer on the right edge turns the right side away; top edge tips back.
      const amount = reduced.matches ? 0.35 : 1;
      card.style.setProperty('--ik-rx', `${(-ky * max * amount).toFixed(2)}deg`);
      card.style.setProperty('--ik-ry', `${(kx * max * amount).toFixed(2)}deg`);
      card.style.setProperty('--ik-gx', `${((kx + 1) * 50).toFixed(1)}%`);
      card.style.setProperty('--ik-gy', `${((ky + 1) * 50).toFixed(1)}%`);
      card.style.setProperty('--ik-px', kx.toFixed(3));
      card.style.setProperty('--ik-py', ky.toFixed(3));
    };
    const queue = () => { if (!pending) pending = requestAnimationFrame(apply); };

    const aim = (ev) => {
      const r = card.getBoundingClientRect();
      kx = Math.max(-1, Math.min(1, ((ev.clientX - r.left) / r.width) * 2 - 1));
      ky = Math.max(-1, Math.min(1, ((ev.clientY - r.top) / r.height) * 2 - 1));
      queue();
    };
    const rest = () => {
      card.classList.remove('is-live');
      kx = 0;
      ky = 0;
      queue();
    };

    scene.addEventListener('pointermove', (ev) => {
      card.classList.add('is-live');
      aim(ev);
    });
    scene.addEventListener('pointerleave', rest);
    scene.addEventListener('pointercancel', rest);

    card.addEventListener('keydown', (ev) => {
      const step = 0.35;
      if (ev.key === 'ArrowLeft') kx -= step;
      else if (ev.key === 'ArrowRight') kx += step;
      else if (ev.key === 'ArrowUp') ky -= step;
      else if (ev.key === 'ArrowDown') ky += step;
      else if (ev.key === 'Escape' || ev.key === 'Home') { kx = 0; ky = 0; }
      else return;
      ev.preventDefault();
      kx = Math.max(-1, Math.min(1, kx));
      ky = Math.max(-1, Math.min(1, ky));
      queue();
    });
    card.addEventListener('blur', rest);
  });
})();
