(() => {
  'use strict';
  const KEY = 'ik:cursor-trail-shapes';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const MAX_SHAPES = 40;
  const PATHS = {
    hearts: 'M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.6A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z',
    stars: 'M12 2l2.9 6.6 7.1.7-5.3 4.8 1.5 7-6.2-3.7-6.2 3.7 1.5-7L2 9.3l7.1-.7z'
  };

  const makeShape = (kind, color) => {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', PATHS[kind]);
    path.setAttribute('fill', color);
    path.setAttribute('stroke', '#ffffff');
    path.setAttribute('stroke-width', '2');
    path.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(path);
    return svg;
  };

  document.querySelectorAll('.ik-cursor-trail-shapes').forEach((root) => {
    const layer = root.querySelector('.ik-cursor-trail-shapes__layer');
    const choices = [...root.querySelectorAll('[data-ik-pick]')];
    if (!layer) return;

    const colors = (root.dataset.ikColors || '#ff6fa5,#ffb3d1').split(',').map((c) => c.trim()).filter(Boolean);
    const baseGap = Math.max(8, Number(root.dataset.ikGap) || 20);
    let mode = root.dataset.ikShape || 'hearts';
    let lastX = -9999;
    let lastY = -9999;
    let flip = 0;

    try {
      const saved = localStorage.getItem(KEY);
      if (saved && choices.some((b) => b.dataset.ikPick === saved)) mode = saved;
    } catch (err) { /* ignore */ }

    const syncChoices = () => {
      choices.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikPick === mode)));
    };

    const drop = (x, y, big) => {
      if (mode === 'off') return;
      while (layer.childElementCount >= MAX_SHAPES) layer.firstElementChild.remove();
      let kind = mode;
      if (mode === 'mixed') { flip += 1; kind = flip % 2 ? 'hearts' : 'stars'; }
      const color = colors[Math.floor(Math.random() * colors.length)];
      const el = document.createElement('span');
      el.className = 'ik-cursor-trail-shapes__shape';
      const size = (big ? 22 : 15) + Math.random() * 12;
      el.style.setProperty('--x', `${x.toFixed(1)}px`);
      el.style.setProperty('--y', `${y.toFixed(1)}px`);
      el.style.setProperty('--s', `${size.toFixed(1)}px`);
      el.style.setProperty('--dx', `${((Math.random() - 0.5) * 60).toFixed(1)}px`);
      el.style.setProperty('--r', `${((Math.random() - 0.5) * 50).toFixed(0)}deg`);
      el.appendChild(makeShape(kind, color));
      const remove = () => el.remove();
      el.addEventListener('animationend', remove);
      setTimeout(remove, 2200);
      layer.appendChild(el);
    };

    const local = (e) => {
      const r = root.getBoundingClientRect();
      return [e.clientX - r.left - root.clientLeft, e.clientY - r.top - root.clientTop];
    };

    root.addEventListener('pointermove', (e) => {
      const [x, y] = local(e);
      const gap = reduced.matches ? baseGap * 2.5 : baseGap;
      if (Math.hypot(x - lastX, y - lastY) < gap) return;
      lastX = x;
      lastY = y;
      drop(x, y, false);
    });

    root.addEventListener('pointerdown', (e) => {
      const [x, y] = local(e);
      for (let i = 0; i < (reduced.matches ? 1 : 4); i += 1) {
        drop(x + (Math.random() - 0.5) * 30, y + (Math.random() - 0.5) * 30, true);
      }
    });

    choices.forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.ikPick;
        layer.textContent = '';
        try { localStorage.setItem(KEY, mode); } catch (err) { /* ignore */ }
        syncChoices();
        // show the new shape straight away, which also helps keyboard users
        const r = root.getBoundingClientRect();
        const t = btn.getBoundingClientRect();
        drop(t.left - r.left + t.width / 2, t.top - r.top, true);
      });
    });
    syncChoices();
  });
})();
