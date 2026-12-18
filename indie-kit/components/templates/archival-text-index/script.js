(() => {
  'use strict';
  const P = 'ik-archival-text-index';
  const SVG = 'http://www.w3.org/2000/svg';
  const INKS = ['#2b2b2b', '#8a2f2f', '#2f5d8a', '#4f6b3a', '#a0702a', '#5a3f7a'];
  const PAPER = ['#f2ecd9', '#e6eef0', '#efe4e4', '#e8efe0'];

  // tiny seeded random generator so each drawing is stable between visits
  const rng = (seed) => {
    let s = (seed * 2654435761) >>> 0;
    return () => {
      s = (Math.imul(s ^ (s >>> 15), 2246822507) + 374761393) >>> 0;
      return (s >>> 0) / 4294967296;
    };
  };

  const el = (name, attrs) => {
    const node = document.createElementNS(SVG, name);
    Object.keys(attrs).forEach((k) => node.setAttribute(k, attrs[k]));
    return node;
  };

  const draw = (seed) => {
    const r = rng(seed);
    const ink = INKS[Math.floor(r() * INKS.length)];
    const ink2 = INKS[Math.floor(r() * INKS.length)];
    const svg = el('svg', { viewBox: '0 0 60 60', 'aria-hidden': 'true' });
    svg.appendChild(el('rect', { width: 60, height: 60, fill: PAPER[seed % PAPER.length] }));
    const motif = seed % 6;
    if (motif === 0) {
      for (let i = 0; i < 6; i += 1) svg.appendChild(el('circle', { cx: 10 + r() * 40, cy: 10 + r() * 40, r: 4 + r() * 12, fill: 'none', stroke: i % 2 ? ink : ink2, 'stroke-width': 1.4 }));
    } else if (motif === 1) {
      for (let i = 0; i < 11; i += 1) svg.appendChild(el('rect', { x: 4 + i * 5, y: 60 - (10 + r() * 44), width: 3, height: 60, fill: i % 3 ? ink : ink2 }));
    } else if (motif === 2) {
      for (let y = 0; y < 5; y += 1) for (let x = 0; x < 5; x += 1) if (r() > 0.4) svg.appendChild(el('rect', { x: 5 + x * 10, y: 5 + y * 10, width: 8, height: 8, fill: r() > 0.5 ? ink : ink2 }));
    } else if (motif === 3) {
      for (let i = 0; i < 5; i += 1) {
        const y = 10 + i * 10;
        const a = 3 + r() * 6;
        svg.appendChild(el('path', { d: `M2 ${y}q9 ${-a} 14 0t14 0t14 0t14 0`, fill: 'none', stroke: i % 2 ? ink : ink2, 'stroke-width': 1.5 }));
      }
    } else if (motif === 4) {
      for (let i = 0; i < 5; i += 1) {
        const x = r() * 44;
        const y = r() * 44;
        const s = 8 + r() * 18;
        svg.appendChild(el('polygon', { points: `${x},${y + s} ${x + s / 2},${y} ${x + s},${y + s}`, fill: i % 2 ? ink : 'none', stroke: ink2, 'stroke-width': 1.3 }));
      }
    } else {
      let d = `M${5 + r() * 10} ${5 + r() * 10}`;
      for (let i = 0; i < 9; i += 1) d += `L${4 + r() * 52} ${4 + r() * 52}`;
      svg.appendChild(el('path', { d, fill: 'none', stroke: ink, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }));
      svg.appendChild(el('circle', { cx: 10 + r() * 40, cy: 10 + r() * 40, r: 5, fill: ink2 }));
    }
    return svg;
  };

  document.querySelectorAll(`.${P}`).forEach((root) => {
    root.querySelectorAll('[data-ik-seed]').forEach((box) => {
      box.appendChild(draw(parseInt(box.dataset.ikSeed, 10) || 1));
    });

    // the archive: wear the page as it looked in an earlier year
    const banner = root.querySelector('[data-ik-banner]');
    const picks = [...root.querySelectorAll('[data-ik-pick]')];
    const apply = (year) => {
      root.classList.remove(`${P}--v2025`, `${P}--v2024`);
      if (year !== '2026') root.classList.add(`${P}--v${year}`);
      root.dataset.ikVersion = year;
      picks.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikPick === year)));
      if (banner) {
        banner.hidden = year === '2026';
        banner.textContent = `You are reading index-${year}, restored from the archive. Some links lead to the present.`;
      }
    };
    picks.forEach((b) => b.addEventListener('click', () => apply(b.dataset.ikPick)));
    apply(root.dataset.ikVersion || '2026');
  });
})();
