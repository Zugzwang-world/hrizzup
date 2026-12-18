(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';

  const el = (name, attrs) => {
    const node = document.createElementNS(NS, name);
    Object.keys(attrs).forEach((k) => node.setAttribute(k, attrs[k]));
    return node;
  };

  // spec: "body,eyes,legs,hue,extra"  (body 0-4, eyes 1-5, legs 0-8, hue 0-360, extra 0-5)
  const critter = (spec) => {
    const [body, eyes, legs, hue, extra] = spec.split(',').map(Number);
    const fill = 'hsl(' + hue + ',48%,58%)';
    const dark = 'hsl(' + hue + ',50%,24%)';
    const svg = el('svg', { viewBox: '0 0 64 64', 'aria-hidden': 'true', focusable: 'false' });
    svg.appendChild(el('rect', { width: 64, height: 64, fill: 'hsl(' + ((hue + 160) % 360) + ',38%,82%)' }));
    svg.appendChild(el('rect', { y: 52, width: 64, height: 12, fill: 'hsl(' + ((hue + 160) % 360) + ',30%,62%)' }));
    const g = el('g', { stroke: dark, 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    for (let i = 0; i < legs; i += 1) {
      const x = 14 + ((i + 0.5) * 36) / legs;
      g.appendChild(el('path', { d: 'M' + x + ' 42 q' + (i % 2 ? 4 : -4) + ' 8 ' + (i % 2 ? 1 : -1) + ' 12', fill: 'none' }));
    }
    if (extra === 1) g.appendChild(el('path', { d: 'M24 18 q-4 -8 -9 -9 M40 18 q4 -8 9 -9', fill: 'none' }));
    if (extra === 2) { g.appendChild(el('path', { d: 'M22 20 l-4 -10 l8 6z', fill: dark })); g.appendChild(el('path', { d: 'M42 20 l4 -10 l-8 6z', fill: dark })); }
    if (extra === 3) g.appendChild(el('path', { d: 'M20 18 l4 -8 l4 6 l4 -9 l4 9 l4 -6 l4 8z', fill: dark }));
    if (extra === 4) g.appendChild(el('path', { d: 'M50 40 q12 0 8 -12 q-4 -6 -8 0', fill: 'none' }));
    const shapes = [
      () => el('ellipse', { cx: 32, cy: 32, rx: 20, ry: 16, fill }),
      () => el('rect', { x: 20, y: 14, width: 24, height: 32, rx: 12, fill }),
      () => el('path', { d: 'M32 12 L52 44 H12z', fill }),
      () => el('path', { d: 'M32 14 l5 4 l7 -1 l2 7 l6 4 l-3 7 l1 7 l-8 2 l-5 5 l-5 -5 l-8 -2 l1 -7 l-3 -7 l6 -4 l2 -7 l7 1z', fill }),
      () => el('rect', { x: 8, y: 24, width: 48, height: 22, rx: 10, fill })
    ];
    g.appendChild(shapes[body % shapes.length]());
    if (extra === 5) [[24, 36, 3], [38, 40, 2.4], [32, 28, 2]].forEach(([x, y, r]) => g.appendChild(el('circle', { cx: x, cy: y, r, fill: dark, stroke: 'none' })));
    const ey = body === 4 ? 31 : body === 2 ? 36 : 28;
    for (let i = 0; i < eyes; i += 1) {
      const x = 32 + (i - (eyes - 1) / 2) * (eyes > 3 ? 7 : 9);
      g.appendChild(el('circle', { cx: x, cy: ey + (i % 2) * 3 - 1, r: 3.2, fill: '#fff' }));
      g.appendChild(el('circle', { cx: x + 0.8, cy: ey + (i % 2) * 3 - 1, r: 1.3, fill: '#111', stroke: 'none' }));
    }
    svg.appendChild(g);
    return svg;
  };

  document.querySelectorAll('.ik-creature-bestiary-feed-home').forEach((root) => {
    root.querySelectorAll('[data-art]').forEach((slot) => {
      slot.appendChild(critter(slot.dataset.art));
    });
    // Jump bar: keep the page's own scroll but move focus to the beast.
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    root.querySelectorAll('.ik-creature-bestiary-feed-home__letters a').forEach((a) => {
      a.addEventListener('click', (ev) => {
        const target = root.querySelector(a.getAttribute('href'));
        if (!target) return;
        ev.preventDefault();
        target.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'center' });
        const link = target.querySelector('a');
        if (link) link.focus({ preventScroll: true });
        try { history.replaceState(null, '', a.getAttribute('href')); } catch (err) { /* sandboxed */ }
      });
    });
  });
})();
