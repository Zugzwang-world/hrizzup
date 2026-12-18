(() => {
  'use strict';

  const roots = [...document.querySelectorAll('.ik-sparkle-overlay')];
  const rand = (min, max) => min + Math.random() * (max - min);

  const place = (star, colors) => {
    star.style.setProperty('--ik-x', rand(-6, 106).toFixed(1) + '%');
    star.style.setProperty('--ik-y', rand(-6, 106).toFixed(1) + '%');
    star.style.setProperty('--ik-s', Math.round(rand(9, 22)) + 'px');
    star.style.setProperty('--ik-c', colors[Math.floor(Math.random() * colors.length)]);
  };

  const build = (root, count) => {
    let layer = root.querySelector('.ik-sparkle-overlay__stars');
    if (layer) layer.remove();
    layer = document.createElement('span');
    layer.className = 'ik-sparkle-overlay__stars';
    layer.setAttribute('aria-hidden', 'true');
    const colors = (root.dataset.ikColors || '#fff3a8').split(',').map((c) => c.trim()).filter(Boolean);
    for (let i = 0; i < count; i += 1) {
      const star = document.createElement('span');
      star.className = 'ik-sparkle-overlay__star';
      place(star, colors);
      star.style.setProperty('--ik-d', rand(1.2, 2.6).toFixed(2) + 's');
      star.style.setProperty('--ik-delay', (-rand(0, 2.6)).toFixed(2) + 's');
      // Each time a star winks out it comes back somewhere new.
      star.addEventListener('animationiteration', () => place(star, colors));
      layer.appendChild(star);
    }
    root.appendChild(layer);
  };

  roots.forEach((root) => build(root, Math.max(0, parseInt(root.dataset.ikCount, 10) || 8)));

  // Demo only: the wish button answers, and its own sparkler bursts for a moment.
  let factor = 1;
  const replies = [
    'Wish received. Processing time: one to three moons.',
    'Noted. The stars have put it on the fridge.',
    'Wish filed under "very reasonable, actually".',
    'Another one? The shrine admires your ambition.'
  ];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.ik-demo__wish').forEach((button) => {
    const root = button.closest('.ik-sparkle-overlay');
    const reply = button.closest('figure') && button.closest('figure').querySelector('.ik-demo__reply');
    let n = 0;
    let timer = 0;
    button.addEventListener('click', () => {
      if (reply) reply.textContent = replies[n % replies.length];
      n += 1;
      if (!root || reduced.matches) return;
      const base = Math.max(0, parseInt(root.dataset.ikCount, 10) || 8);
      build(root, Math.round(base * factor) * 3 || 12);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        build(root, Math.round(base * factor));
      }, 1600);
    });
  });

  // The demo slider scales every sparkler relative to its own base amount.
  const bases = roots.map((r) => Math.max(0, parseInt(r.dataset.ikCount, 10) || 8));
  document.querySelectorAll('.ik-sparkle-overlay__density').forEach((input) => {
    input.addEventListener('input', () => {
      factor = Number(input.value) / 12;
      roots.forEach((root, i) => build(root, Math.round(bases[i] * factor)));
    });
  });
})();
