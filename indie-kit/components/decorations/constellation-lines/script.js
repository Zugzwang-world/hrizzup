(() => {
  'use strict';
  const SVGNS = 'http://www.w3.org/2000/svg';

  document.querySelectorAll('.ik-constellation-lines').forEach((root) => {
    const groups = [...root.querySelectorAll('.ik-constellation-lines__group')];
    const chips = [...root.querySelectorAll('[data-ik-for]')];
    const lore = root.querySelector('.ik-constellation-lines__lore');
    const dust = root.querySelector('.ik-constellation-lines__dust');
    const find = (k) => groups.find((g) => g.dataset.ikKey === k);

    // Faint background stars: a small seeded scatter so every load looks the same.
    const count = parseInt(root.dataset.ikSkyStars, 10) || 0;
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; dust && i < count; i += 1) {
      const c = document.createElementNS(SVGNS, 'circle');
      c.setAttribute('cx', String(Math.round(rnd() * 900)));
      c.setAttribute('cy', String(Math.round(rnd() * 400)));
      c.setAttribute('r', (0.6 + rnd() * 1.2).toFixed(1));
      c.style.setProperty('--ik-d', (rnd() * 4).toFixed(2) + 's');
      dust.appendChild(c);
    }

    groups.forEach((g) => {
      g.querySelectorAll('.ik-constellation-lines__line').forEach((l, i) => l.style.setProperty('--ik-i', String(i)));
    });

    const sync = (g) => {
      const chip = chips.find((c) => c.dataset.ikFor === g.dataset.ikKey);
      if (chip) chip.setAttribute('aria-pressed', String(g.classList.contains('is-drawn')));
    };
    const toggle = (g, on) => {
      const next = typeof on === 'boolean' ? on : !g.classList.contains('is-drawn');
      g.classList.toggle('is-drawn', next);
      sync(g);
      if (lore && typeof on !== 'boolean') {
        const name = g.querySelector('.ik-constellation-lines__name').textContent;
        lore.textContent = next ? name + ': ' + g.dataset.ikLore : name + ' faded back into the dark.';
      }
    };

    groups.forEach((g) => {
      g.addEventListener('click', () => toggle(g));
      g.addEventListener('pointerenter', () => g.classList.add('is-peek'));
      g.addEventListener('pointerleave', () => g.classList.remove('is-peek'));
    });
    chips.forEach((chip) => {
      const g = find(chip.dataset.ikFor);
      if (!g) return;
      chip.addEventListener('click', () => toggle(g));
      chip.addEventListener('pointerenter', () => g.classList.add('is-peek'));
      chip.addEventListener('pointerleave', () => g.classList.remove('is-peek'));
      chip.addEventListener('focus', () => g.classList.add('is-peek'));
      chip.addEventListener('blur', () => g.classList.remove('is-peek'));
    });
    root.querySelectorAll('[data-ik-all]').forEach((b) => {
      b.addEventListener('click', () => {
        const on = b.dataset.ikAll === 'on';
        groups.forEach((g) => toggle(g, on));
        if (lore) lore.textContent = on ? 'The whole sky is joined up. Pim is very proud.' : 'All rubbed out. The sky is a blank page again.';
      });
    });

    // Start with one drawn so the demo shows the idea straight away.
    // The last constellation is left for the visitor to draw.
    root.classList.add('is-booting');
    groups.slice(0, -1).forEach((g) => toggle(g, true));
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('is-booting')));
  });
})();
