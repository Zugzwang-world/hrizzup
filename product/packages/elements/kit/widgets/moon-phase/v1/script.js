(() => {
  'use strict';
  const SYNODIC = 29.530588853;
  const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14); // a known new moon
  const DAY = 86400000;
  const NS = 'http://www.w3.org/2000/svg';
  const NAMES = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'];
  const JOKES = [
    'Good night for hiding.', 'A fingernail of light.', 'Half a moon, all the vibes.', 'Getting plump.',
    'Howl-ready.', 'Past its prime, still shiny.', 'Half a moon again.', 'Last sliver. Sleep in.'
  ];
  let uid = 0;

  const phaseOf = (date) => {
    const age = (((date.getTime() - NEW_MOON) / DAY) % SYNODIC + SYNODIC) % SYNODIC;
    return { age, p: age / SYNODIC };
  };
  const fmt = (d) => d.toLocaleDateString([], { month: 'short', day: 'numeric' });

  document.querySelectorAll('.ik-moon-phase').forEach((root) => {
    const svg = root.querySelector('.ik-moon-phase__svg');
    const lit = root.querySelector('.ik-moon-phase__lit');
    const nameEl = root.querySelector('.ik-moon-phase__name');
    const facts = root.querySelector('.ik-moon-phase__facts');
    const input = root.querySelector('.ik-moon-phase__date');
    const reset = root.querySelector('.ik-moon-phase__reset');
    if (!svg || !lit) return;
    const south = root.dataset.ikHemisphere === 'south';

    // Craters: same spots on the dim copy and on the lit copy (clipped to the lit shape).
    const spots = [[48, 46, 7], [72, 54, 5], [58, 76, 8], [78, 78, 4], [42, 68, 4], [66, 36, 3.5], [84, 62, 3]];
    uid += 1;
    const clipId = `ik-moon-phase-clip-${uid}`;
    const defs = document.createElementNS(NS, 'clipPath');
    defs.setAttribute('id', clipId);
    const clipPath = document.createElementNS(NS, 'path');
    defs.appendChild(clipPath);
    svg.insertBefore(defs, svg.firstChild);
    root.querySelectorAll('.ik-moon-phase__craters').forEach((g) => {
      spots.forEach(([x, y, r]) => {
        const c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', r);
        g.appendChild(c);
      });
    });
    root.querySelector('.ik-moon-phase__craters--lit').setAttribute('clip-path', `url(#${clipId})`);

    const shape = (p) => {
      const R = 44;
      const k = Math.cos(p * 2 * Math.PI);
      const rx = (R * Math.abs(k)).toFixed(2);
      let waxing = p < 0.5;
      if (south) waxing = !waxing;
      const cx = 60;
      const top = `${cx} ${60 - R}`;
      const bot = `${cx} ${60 + R}`;
      const crescent = k > 0;
      let d;
      if (waxing) d = `M${top} A${R} ${R} 0 0 1 ${bot} A${rx} ${R} 0 0 ${crescent ? 0 : 1} ${top}Z`;
      else d = `M${top} A${R} ${R} 0 0 0 ${bot} A${rx} ${R} 0 0 ${crescent ? 1 : 0} ${top}Z`;
      return d;
    };

    const show = (date) => {
      const { age, p } = phaseOf(date);
      const d = shape(p);
      lit.setAttribute('d', d);
      clipPath.setAttribute('d', d);
      const pct = Math.round(((1 - Math.cos(p * 2 * Math.PI)) / 2) * 100);
      const idx = Math.floor(((p + 1 / 16) % 1) * 8);
      nameEl.textContent = NAMES[idx];
      const toFull = (((0.5 - p) % 1) + 1) % 1 * SYNODIC;
      const toNew = (((1 - p) % 1)) * SYNODIC;
      facts.textContent = `${pct}% lit \u00b7 ${age.toFixed(1)} days old \u00b7 next full ${fmt(new Date(date.getTime() + toFull * DAY))} \u00b7 next new ${fmt(new Date(date.getTime() + toNew * DAY))}. ${JOKES[idx]}`;
      svg.setAttribute('aria-label', `Moon: ${NAMES[idx]}, ${pct} percent lit`);
    };

    const today = () => {
      const n = new Date();
      if (input) input.value = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
      show(n);
    };
    if (input) {
      input.addEventListener('change', () => {
        const parts = input.value.split('-').map(Number);
        if (parts.length === 3 && !parts.some(Number.isNaN)) show(new Date(parts[0], parts[1] - 1, parts[2], 21, 0));
      });
    }
    if (reset) reset.addEventListener('click', today);
    today();
  });
})();
