(() => {
  'use strict';
  const KEY = 'ik:stopped-by-greeting';
  const NS = 'http://www.w3.org/2000/svg';

  const el = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach((k) => n.setAttribute(k, attrs[k]));
    if (parent) parent.appendChild(n);
    return n;
  };
  const clear = (svg) => { while (svg.firstChild) svg.removeChild(svg.firstChild); };

  // ----- icons, all drawn from simple shapes on a 40 x 40 board -----
  const drawSun = (svg, glow) => {
    const g = el('g', { class: 'ik-stopped-by-greeting__bob' }, svg);
    for (let i = 0; i < 8; i += 1) el('rect', { x: 19, y: 2, width: 2, height: 6, fill: '#f0a830', transform: 'rotate(' + i * 45 + ' 20 20)' }, g);
    el('circle', { cx: 20, cy: 20, r: 9, fill: glow || '#f7c948', stroke: '#b9701a', 'stroke-width': 2 }, g);
  };
  const drawMoonCrescent = (svg) => {
    const g = el('g', { class: 'ik-stopped-by-greeting__bob' }, svg);
    el('path', { d: 'M26 6a14 14 0 1 0 8 22A12 12 0 0 1 26 6z', fill: '#f4efc8', stroke: '#8c8450', 'stroke-width': 1.5 }, g);
    el('circle', { cx: 12, cy: 10, r: 1.4, fill: '#fff' }, g);
    el('circle', { cx: 32, cy: 33, r: 1.2, fill: '#fff' }, g);
  };
  const drawDawn = (svg) => {
    el('path', { d: 'M4 28h32', stroke: '#3b2a1a', 'stroke-width': 2 }, svg);
    const g = el('g', { class: 'ik-stopped-by-greeting__bob' }, svg);
    el('path', { d: 'M10 28a10 10 0 0 1 20 0z', fill: '#f0a830', stroke: '#b9701a', 'stroke-width': 2 }, g);
    [-50, -20, 20, 50].forEach((a) => el('rect', { x: 19, y: 6, width: 2, height: 5, fill: '#f0a830', transform: 'rotate(' + a + ' 20 28)' }, g));
  };
  const cloud = (svg, fill, dx, dy) => {
    const g = el('g', { transform: 'translate(' + (dx || 0) + ' ' + (dy || 0) + ')' }, svg);
    el('path', { d: 'M10 28a6 6 0 0 1 1-12 8 8 0 0 1 15-2 7 7 0 0 1 3 14z', fill: fill || '#fff', stroke: '#5a6a80', 'stroke-width': 1.6 }, g);
    return g;
  };
  const SKIES = [
    { name: 'clear', draw: (svg, night) => (night ? drawMoonCrescent(svg) : drawSun(svg)) },
    { name: 'cloudy', draw: (svg) => { cloud(svg, '#e8eef5', 0, 0); } },
    { name: 'rainy', draw: (svg) => {
      cloud(svg, '#cdd7e4', 0, -4);
      [[13, 28], [20, 32], [27, 28]].forEach((p) => el('path', { d: 'M' + p[0] + ' ' + p[1] + 'l-2 5', stroke: '#2f6fb0', 'stroke-width': 2, 'stroke-linecap': 'round' }, svg));
    } },
    { name: 'snowy', draw: (svg) => {
      cloud(svg, '#eef3f9', 0, -4);
      [[12, 30], [20, 34], [28, 30]].forEach((p) => el('circle', { cx: p[0], cy: p[1], r: 2, fill: '#fff', stroke: '#5a6a80', 'stroke-width': 1 }, svg));
    } },
    { name: 'windy', draw: (svg) => {
      el('path', { d: 'M4 14h20a4 4 0 1 0-4-4M4 22h28a4 4 0 1 1-4 4M4 30h14', fill: 'none', stroke: '#5a6a80', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, svg);
    } },
  ];

  // ----- moon phase (simple synodic count from a known new moon) -----
  const moonInfo = (date) => {
    const synodic = 29.530588853;
    const ref = Date.UTC(2000, 0, 6, 18, 14);
    const age = (((date.getTime() - ref) / 86400000) % synodic + synodic) % synodic;
    const frac = (1 - Math.cos((age / synodic) * 2 * Math.PI)) / 2;
    const names = ['new moon', 'waxing crescent', 'first quarter', 'waxing gibbous', 'full moon', 'waning gibbous', 'last quarter', 'waning crescent'];
    return { age, frac, name: names[Math.floor(((age / synodic) * 8 + 0.5)) % 8], waxing: age < synodic / 2 };
  };
  const drawMoonPhase = (svg, info) => {
    el('circle', { cx: 20, cy: 20, r: 14, fill: '#2b3560', stroke: '#8c8450', 'stroke-width': 1.5 }, svg);
    const r = 14;
    const k = Math.cos((info.age / 29.530588853) * 2 * Math.PI);
    const rx = Math.abs(k) * r;
    // lit side: right while waxing, left while waning
    const dir = info.waxing ? 1 : 0;
    const d = 'M20 6a14 14 0 0 ' + dir + ' 0 28' + (k > 0 ? 'A' + rx.toFixed(2) + ' 14 0 0 ' + (1 - dir) + ' 20 6z' : 'A' + rx.toFixed(2) + ' 14 0 0 ' + dir + ' 20 6z');
    el('path', { d, fill: '#f4efc8' }, svg);
  };

  document.querySelectorAll('.ik-stopped-by-greeting').forEach((root) => {
    const out = (k) => root.querySelector('[data-ik-out="' + k + '"]');
    const svgOf = (k) => root.querySelector('[data-ik-icon="' + k + '"] svg');
    const now = new Date();
    const hour = now.getHours();

    const parts = [
      [5, 'early morning', 'a sleepy', 'early morning'],
      [9, 'morning', 'a fine', 'morning'],
      [12, 'afternoon', 'a lazy', 'afternoon'],
      [17, 'evening', 'a golden', 'evening'],
      [21, 'night', 'a quiet', 'night'],
    ];
    let part = parts[parts.length - 1];
    parts.forEach((p) => { if (hour >= p[0]) part = p; });
    if (hour < 5) part = parts[4];
    const night = hour >= 20 || hour < 6;
    root.dataset.ikNight = String(night);

    // Place: the time zone name is the only honest clue a page has, no network needed.
    let place = 'somewhere lovely';
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      const city = tz.includes('/') && !tz.startsWith('Etc/') ? tz.split('/').pop().replace(/_/g, ' ') : '';
      if (city) place = 'near ' + city;
    } catch (err) { /* keep default */ }
    const placeEl = out('place');
    if (placeEl) placeEl.textContent = place;

    const day = now.toLocaleDateString(undefined, { weekday: 'long' });
    const whenEl = out('when');
    if (whenEl) whenEl.textContent = 'on ' + part[2] + ' ' + day + ' ' + part[3];
    const dayEl = out('daypart');
    if (dayEl) dayEl.textContent = part[1];
    const clockEl = out('clock');
    if (clockEl) clockEl.textContent = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

    const dayIcon = svgOf('day');
    if (dayIcon) {
      if (hour >= 5 && hour < 8) drawDawn(dayIcon);
      else if (night) drawMoonCrescent(dayIcon);
      else drawSun(dayIcon, hour >= 17 ? '#ff9a52' : '#f7c948');
    }

    // Weather cannot be known without a network, so the visitor sets the sky.
    let sky = 0;
    try { sky = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { sky = 0; }
    const weatherBtn = root.querySelector('[data-ik-icon="weather"]');
    const skySvg = weatherBtn && weatherBtn.querySelector('svg');
    const paintSky = () => {
      if (!skySvg) return;
      clear(skySvg);
      SKIES[sky].draw(skySvg, night);
      const label = out('sky');
      if (label) label.textContent = SKIES[sky].name;
      const notes = {
        clear: 'Kettle is on. Stay as long as you like.',
        cloudy: 'Grey sky, warm page. Perfect browsing weather.',
        rainy: 'Rain on the window means one more cup of tea.',
        snowy: 'Snowed in? Good. Read the whole site.',
        windy: 'Hold onto your hat (and your bookmarks).',
      };
      const note = out('note');
      if (note) note.textContent = notes[SKIES[sky].name];
    };
    if (weatherBtn) {
      weatherBtn.addEventListener('click', () => {
        sky = (sky + 1) % SKIES.length;
        try { localStorage.setItem(KEY, String(sky)); } catch (err) { /* ignore */ }
        paintSky();
      });
    }
    paintSky();

    const info = moonInfo(now);
    const moonSvg = svgOf('moon');
    if (moonSvg) drawMoonPhase(moonSvg, info);
    const moonName = out('moonname');
    if (moonName) moonName.textContent = info.name;
    const moonPct = out('moonpct');
    if (moonPct) moonPct.textContent = Math.round(info.frac * 100) + '% lit';

    // Motion is CSS only and is switched off by the reduced-motion rule.
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.dataset.ikCalm = 'true';
    }
  });
})();
