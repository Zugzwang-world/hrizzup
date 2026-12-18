(() => {
  'use strict';
  const KEY = 'ik:avatar-reroll-card';
  const NS = 'http://www.w3.org/2000/svg';

  // Small seeded random generator, so the same number always draws the same face.
  const rng = (seed) => {
    let s = (seed * 2654435761) >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const pick = (r, list) => list[Math.floor(r() * list.length)];

  const BGS = ['#ffd6e7', '#d6f0ff', '#e3ffd6', '#fff1b8', '#e6dcff', '#ffe0cc'];
  const SKINS = ['#ffd9b8', '#f2b98c', '#c98b5e', '#8d5a3b', '#fbe5cf', '#e8c4a4'];
  const HAIRS = ['#2b1b17', '#6b3a1e', '#e0a53a', '#d6465f', '#4d6fd1', '#f5f5f5', '#3fae8c'];

  const el = (name, attrs, parent) => {
    const node = document.createElementNS(NS, name);
    Object.keys(attrs).forEach((k) => node.setAttribute(k, attrs[k]));
    if (parent) parent.appendChild(node);
    return node;
  };

  const draw = (seed) => {
    const r = rng(seed);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('aria-hidden', 'true');
    const bg = pick(r, BGS);
    const skin = pick(r, SKINS);
    const hair = pick(r, HAIRS);
    const hairStyle = Math.floor(r() * 4);
    const eyeStyle = Math.floor(r() * 3);
    const mouthStyle = Math.floor(r() * 3);
    const extra = Math.floor(r() * 4);

    el('rect', { width: 100, height: 100, fill: bg }, svg);
    el('circle', { cx: 20, cy: 18, r: 6, fill: '#ffffff', opacity: 0.6 }, svg);
    // hair behind the head
    if (hairStyle === 1) el('rect', { x: 18, y: 30, width: 64, height: 56, rx: 20, fill: hair }, svg);
    if (hairStyle === 3) { el('circle', { cx: 24, cy: 30, r: 14, fill: hair }, svg); el('circle', { cx: 76, cy: 30, r: 14, fill: hair }, svg); }
    // shoulders and head
    el('path', { d: 'M12 100 Q50 66 88 100Z', fill: pick(r, ['#ff6aa8', '#5b8def', '#ffb23f', '#46b58a']) }, svg);
    el('rect', { x: 43, y: 62, width: 14, height: 14, fill: skin }, svg);
    el('ellipse', { cx: 50, cy: 46, rx: 25, ry: 28, fill: skin }, svg);
    // hair on top
    if (hairStyle === 0) el('path', { d: 'M24 44 Q24 16 50 16 Q76 16 76 44 Q62 30 50 30 Q38 30 24 44Z', fill: hair }, svg);
    if (hairStyle === 1) el('path', { d: 'M24 46 Q22 14 50 14 Q78 14 76 46 Q64 28 50 28 Q36 28 24 46Z', fill: hair }, svg);
    if (hairStyle === 2) { el('path', { d: 'M25 40 Q30 14 50 14 Q70 14 75 40 L66 34 L58 26 L50 34 L42 26 L34 34Z', fill: hair }, svg); }
    if (hairStyle === 3) el('path', { d: 'M25 42 Q28 18 50 18 Q72 18 75 42 Q60 32 50 32 Q40 32 25 42Z', fill: hair }, svg);
    // eyes
    const ink = '#2b1b17';
    if (eyeStyle === 0) { el('circle', { cx: 40, cy: 48, r: 3.4, fill: ink }, svg); el('circle', { cx: 60, cy: 48, r: 3.4, fill: ink }, svg); }
    if (eyeStyle === 1) { el('path', { d: 'M35 49 Q40 43 45 49', fill: 'none', stroke: ink, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, svg); el('path', { d: 'M55 49 Q60 43 65 49', fill: 'none', stroke: ink, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, svg); }
    if (eyeStyle === 2) { el('ellipse', { cx: 40, cy: 48, rx: 4, ry: 5.5, fill: '#fff' }, svg); el('ellipse', { cx: 60, cy: 48, rx: 4, ry: 5.5, fill: '#fff' }, svg); el('circle', { cx: 41, cy: 49, r: 2.6, fill: ink }, svg); el('circle', { cx: 61, cy: 49, r: 2.6, fill: ink }, svg); }
    // cheeks and mouth
    el('circle', { cx: 33, cy: 57, r: 4, fill: '#ff8fb0', opacity: 0.45 }, svg);
    el('circle', { cx: 67, cy: 57, r: 4, fill: '#ff8fb0', opacity: 0.45 }, svg);
    if (mouthStyle === 0) el('path', { d: 'M43 61 Q50 68 57 61', fill: 'none', stroke: ink, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, svg);
    if (mouthStyle === 1) el('ellipse', { cx: 50, cy: 63, rx: 4, ry: 3.4, fill: '#8a2a3b' }, svg);
    if (mouthStyle === 2) el('path', { d: 'M44 63 L50 61 L56 63', fill: 'none', stroke: ink, 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    // extras
    if (extra === 1) { el('circle', { cx: 40, cy: 48, r: 8, fill: 'none', stroke: ink, 'stroke-width': 2 }, svg); el('circle', { cx: 60, cy: 48, r: 8, fill: 'none', stroke: ink, 'stroke-width': 2 }, svg); el('path', { d: 'M48 48 H52', stroke: ink, 'stroke-width': 2 }, svg); }
    if (extra === 2) { el('path', { d: 'M62 18 L72 10 L72 24Z M82 18 L72 10 L72 24Z', fill: '#ff6aa8', stroke: ink, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, svg); }
    if (extra === 3) { el('path', { d: 'M28 20 L38 10 L44 24Z', fill: hair, stroke: ink, 'stroke-width': 1.5 }, svg); el('path', { d: 'M72 20 L62 10 L56 24Z', fill: hair, stroke: ink, 'stroke-width': 1.5 }, svg); }
    return svg;
  };

  document.querySelectorAll('.ik-avatar-reroll-card').forEach((root) => {
    const avatar = root.querySelector('[data-ik-avatar]');
    const seedEl = root.querySelector('[data-ik-seed]');
    const refresh = root.querySelector('[data-ik-refresh]');
    const more = root.querySelector('[data-ik-more]');
    const drawer = root.querySelector('[data-ik-drawer]');
    const grid = root.querySelector('[data-ik-grid]');
    const shuffle = root.querySelector('[data-ik-shuffle]');
    if (!avatar || !refresh || !grid) return;
    const count = parseInt(root.dataset.ikCount, 10) || 12;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const roll = () => 1000 + Math.floor(Math.random() * 9000);

    let current = 1000 + 1 * 77;
    let shelf = [];
    try { const s = parseInt(localStorage.getItem(KEY), 10); if (!Number.isNaN(s)) current = s; } catch (err) { /* ignore */ }

    const show = (seed) => {
      current = seed;
      avatar.replaceChildren(draw(seed));
      seedEl.textContent = String(seed);
      grid.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.seed) === seed)));
      try { localStorage.setItem(KEY, String(seed)); } catch (err) { /* ignore */ }
      if (!reduced) { avatar.classList.remove('is-pop'); void avatar.offsetWidth; avatar.classList.add('is-pop'); }
    };

    const buildShelf = () => {
      shelf = [];
      grid.replaceChildren();
      for (let i = 0; i < count; i += 1) {
        const seed = roll();
        shelf.push(seed);
        const li = document.createElement('li');
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.seed = String(seed);
        b.setAttribute('aria-label', 'Use avatar number ' + seed);
        b.setAttribute('aria-pressed', String(seed === current));
        b.appendChild(draw(seed));
        b.addEventListener('click', () => show(seed));
        li.appendChild(b);
        grid.appendChild(li);
      }
    };

    refresh.addEventListener('click', () => show(roll()));
    more.addEventListener('click', (event) => {
      event.preventDefault();
      const open = drawer.hidden;
      drawer.hidden = !open;
      more.setAttribute('aria-expanded', String(open));
      more.textContent = open ? 'Fewer avatars \u2191' : 'More avatars \u2192';
      if (open && !shelf.length) buildShelf();
    });
    shuffle.addEventListener('click', buildShelf);
    avatar.replaceChildren(draw(current));
    seedEl.textContent = String(current);
  });
})();
