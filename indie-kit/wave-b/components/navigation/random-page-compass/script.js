(() => {
  'use strict';
  const SVG = 'http://www.w3.org/2000/svg';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-random-page-compass').forEach((root) => {
    const items = Array.from(root.querySelectorAll('.ik-random-page-compass__pages li'));
    const ticks = root.querySelector('.ik-random-page-compass__ticks');
    const needle = root.querySelector('.ik-random-page-compass__needle');
    const button = root.querySelector('.ik-random-page-compass__spin');
    const result = root.querySelector('.ik-random-page-compass__result');
    if (!items.length || !needle || !button || !result) return;

    const turns = Math.max(0, parseInt(root.getAttribute('data-ik-turns'), 10) || 3);
    const step = 360 / items.length;

    /* One numbered tick per page around the dial */
    if (ticks) {
      items.forEach((_, i) => {
        const a = ((i + 0.5) * step - 90) * Math.PI / 180;
        const line = document.createElementNS(SVG, 'line');
        line.setAttribute('x1', String(50 + Math.cos(a) * 38));
        line.setAttribute('y1', String(50 + Math.sin(a) * 38));
        line.setAttribute('x2', String(50 + Math.cos(a) * 44));
        line.setAttribute('y2', String(50 + Math.sin(a) * 44));
        line.setAttribute('stroke', 'currentColor');
        line.setAttribute('stroke-width', '2');
        ticks.appendChild(line);
        const label = document.createElementNS(SVG, 'text');
        label.setAttribute('x', String(50 + Math.cos(a) * 31));
        label.setAttribute('y', String(50 + Math.sin(a) * 31 + 3));
        label.setAttribute('text-anchor', 'middle');
        label.setAttribute('font-size', '8');
        label.setAttribute('font-weight', 'bold');
        label.setAttribute('fill', 'currentColor');
        label.textContent = String(i + 1);
        ticks.appendChild(label);
      });
    }

    let angle = 0;
    let last = -1;
    let timer = 0;

    const land = (pick) => {
      items.forEach((li, i) => li.classList.toggle('is-picked', i === pick));
      const link = items[pick].querySelector('a');
      result.textContent = 'The needle says: ';
      if (link) {
        const go = document.createElement('a');
        go.href = link.getAttribute('href') || '#';
        go.textContent = link.textContent + ' \u2192';
        result.appendChild(go);
      }
      button.disabled = false;
    };

    button.addEventListener('click', () => {
      let pick = Math.floor(Math.random() * items.length);
      if (items.length > 1 && pick === last) pick = (pick + 1) % items.length;
      last = pick;
      const current = ((angle % 360) + 360) % 360;
      let delta = (pick + 0.5) * step - current;
      if (delta < 0) delta += 360;
      angle += turns * 360 + delta;
      needle.style.setProperty('--ik-angle', angle + 'deg');
      window.clearTimeout(timer);
      if (reduce.matches) {
        land(pick);
        return;
      }
      button.disabled = true;
      result.textContent = 'Spinning\u2026';
      const raw = getComputedStyle(root).getPropertyValue('--ik-spin-time').trim();
      const ms = raw.endsWith('ms') ? parseFloat(raw) : parseFloat(raw) * 1000;
      timer = window.setTimeout(() => land(pick), ms > 0 ? ms : 1800);
    });
  });
})();
