(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const RAD = Math.PI / 180;
  const LAND = [
    '-168,66 -140,70 -95,72 -80,70 -62,60 -55,48 -70,42 -76,35 -81,25 -90,29 -97,26 -105,22 -95,16 -85,12 -80,8 -88,14 -105,20 -117,32 -124,40 -125,49 -140,60',
    '-80,8 -60,10 -50,0 -35,-6 -40,-22 -55,-35 -68,-52 -75,-45 -72,-20 -81,-5',
    '-10,36 -9,43 -2,48 -5,50 5,54 10,58 20,70 40,68 70,73 110,76 140,72 180,68 170,60 140,52 135,35 122,30 120,22 108,10 100,5 90,22 78,8 70,20 58,24 50,30 35,32 28,40 10,44',
    '-17,21 -10,35 10,37 32,31 43,12 51,11 40,-5 40,-15 33,-27 20,-35 12,-18 9,4 -8,5 -17,14',
    '114,-22 122,-17 136,-12 142,-11 153,-26 146,-39 135,-35 115,-34',
    '-55,60 -45,60 -20,70 -25,82 -60,80 -70,76'
  ];
  const mk = (tag, attrs) => {
    const el = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach((k) => el.setAttribute(k, attrs[k]));
    return el;
  };
  const pad = (n) => String(n).padStart(2, '0');
  // A small deterministic generator so every visitor sees the same "day".
  const seeded = (seed) => () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-live-data-dashboard').forEach((root) => {
    const f = (n) => root.querySelector('[data-field="' + n + '"]');
    const tick = Math.max(250, parseInt(root.dataset.ikTick, 10) || 1000);

    // Map
    const land = f('land');
    LAND.forEach((p) => {
      const pts = p.split(' ').map((pair) => {
        const [lo, la] = pair.split(',').map(Number);
        return (lo + 180) + ',' + (90 - la);
      });
      land.appendChild(mk('polygon', { points: pts.join(' '), class: 'ik-live-data-dashboard__land' }));
    });
    const grid = f('grid');
    for (let x = 0; x <= 360; x += 30) grid.appendChild(mk('line', { x1: x, x2: x, y1: 0, y2: 180, class: 'ik-live-data-dashboard__gridline' }));
    for (let y = 0; y <= 180; y += 30) grid.appendChild(mk('line', { x1: 0, x2: 360, y1: y, y2: y, class: 'ik-live-data-dashboard__gridline' }));

    const PERIOD = 5580;
    const incl = 51.6 * RAD;
    const issAt = (sec) => {
      const u = (2 * Math.PI * (sec % PERIOD)) / PERIOD;
      const lat = Math.asin(Math.sin(incl) * Math.sin(u)) / RAD;
      let lon = Math.atan2(Math.cos(incl) * Math.sin(u), Math.cos(u)) / RAD - (sec * 360) / 86164 + 40;
      lon = ((((lon + 180) % 360) + 360) % 360) - 180;
      return { lat, lon };
    };

    // Sun
    const spots = f('spots');
    const sunSpots = [];
    const dayNo = Math.floor(Date.now() / 86400000);
    const rnd = seeded(dayNo * 7919 + 13);
    const spotCount = 4 + Math.floor(rnd() * 6);
    for (let i = 0; i < spotCount; i++) {
      const a = rnd() * 2 * Math.PI;
      const r = Math.sqrt(rnd()) * 30;
      const el = mk('ellipse', { rx: 1.5 + rnd() * 2.5, ry: 1.5 + rnd() * 2.5, class: 'ik-live-data-dashboard__spot' });
      spots.appendChild(el);
      sunSpots.push({ el, lon: a, y: Math.sin(rnd() * 2 - 1) * r * 0.9, r });
    }
    const wind0 = 380 + Math.floor(rnd() * 120);

    // Radar
    const canvas = root.querySelector('.ik-live-data-dashboard__radar');
    const ctx = canvas.getContext('2d');
    const cells = [];
    const rr = seeded(4242);
    for (let i = 0; i < 7; i++) cells.push({ x: rr() * 240, y: rr() * 130, r: 14 + rr() * 22, vx: 0.6 + rr() * 0.8, vy: -0.1 + rr() * 0.2, p: rr() * 6 });
    const css = () => getComputedStyle(root);
    const drawRadar = (t) => {
      const cs = css();
      ctx.fillStyle = cs.getPropertyValue('--ik-panel').trim() || '#0b1a14';
      ctx.fillRect(0, 0, 240, 130);
      ctx.strokeStyle = cs.getPropertyValue('--ik-grid').trim() || '#1d4d36';
      ctx.lineWidth = 1;
      for (let x = 0; x < 240; x += 30) { ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, 130); ctx.stroke(); }
      for (let y = 0; y < 130; y += 30) { ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(240, y + 0.5); ctx.stroke(); }
      const rings = ['rgba(90,215,255,0.35)', 'rgba(92,255,154,0.5)', 'rgba(255,205,74,0.6)', 'rgba(255,90,90,0.7)'];
      cells.forEach((c) => {
        const px = ((c.x + t * c.vx * 0.5) % 300) - 30;
        const py = c.y + Math.sin(t * 0.05 + c.p) * 4;
        for (let k = 0; k < 4; k++) {
          ctx.fillStyle = rings[k];
          ctx.beginPath();
          ctx.ellipse(px, py, c.r * (1 - k * 0.23), c.r * 0.6 * (1 - k * 0.23), 0, 0, 2 * Math.PI);
          ctx.fill();
        }
      });
      // coast line + sweep
      ctx.strokeStyle = 'rgba(244,244,230,0.5)';
      ctx.beginPath(); ctx.moveTo(0, 105); ctx.bezierCurveTo(60, 90, 100, 120, 150, 100); ctx.bezierCurveTo(190, 85, 220, 110, 240, 100); ctx.stroke();
      const ang = (t * 0.12) % (2 * Math.PI);
      ctx.strokeStyle = 'rgba(92,255,154,0.7)';
      ctx.beginPath(); ctx.moveTo(120, 65); ctx.lineTo(120 + Math.cos(ang) * 150, 65 + Math.sin(ang) * 150); ctx.stroke();
    };

    // Moon
    const moonAge = (((Date.now() / 86400000 - 10957.7597) % 29.530588) + 29.530588) % 29.530588;
    const frac = (1 - Math.cos((2 * Math.PI * moonAge) / 29.530588)) / 2;
    const names = ['new moon', 'waxing crescent', 'first quarter', 'waxing gibbous', 'full moon', 'waning gibbous', 'last quarter', 'waning crescent'];
    const moonName = names[Math.round(moonAge / 29.530588 * 8) % 8];
    const waxing = moonAge < 14.765;
    const k = Math.cos((2 * Math.PI * moonAge) / 29.530588); // 1 new .. -1 full
    // Shade path: the dark part of the disc, built from the terminator ellipse.
    const rx = Math.abs(k) * 40;
    const outer = waxing ? 0 : 1;
    const inner = waxing ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0);
    const d = 'M0,-40 A40,40 0 0,' + outer + ' 0,40 A' + rx.toFixed(2) + ',40 0 0,' + inner + ' 0,-40 Z';
    f('shade').setAttribute('d', d);
    f('moonread').textContent = moonName + ' / ' + Math.round(frac * 100) + '% lit / day ' + moonAge.toFixed(1);

    // Reservoirs
    const tanks = f('tanks');
    const ts = [['Hollow Lake', 0.71, 0.0004], ['Crow Reach', 0.44, -0.0005], ['Old Quarry', 0.92, 0.0002]].map((t) => {
      const li = document.createElement('li');
      li.className = 'ik-live-data-dashboard__tank';
      const name = document.createElement('span');
      name.textContent = t[0];
      const bar = document.createElement('span');
      bar.className = 'ik-live-data-dashboard__bar-track';
      const fill = document.createElement('span');
      fill.className = 'ik-live-data-dashboard__bar-fill';
      bar.appendChild(fill);
      const pct = document.createElement('span');
      pct.className = 'ik-live-data-dashboard__pct';
      li.append(name, bar, pct);
      tanks.appendChild(li);
      return { fill, pct, base: t[1], rate: t[2], bar };
    });

    const trail = f('trail');
    const dot = f('dot');
    const ring = f('ring');
    const wrapper = { t: 0 };

    const update = () => {
      const now = new Date();
      f('clock').textContent = pad(now.getUTCHours()) + ':' + pad(now.getUTCMinutes()) + ':' + pad(now.getUTCSeconds()) + ' UTC';
      const sec = now.getTime() / 1000;
      // station + trail
      const cur = issAt(sec);
      dot.setAttribute('cx', cur.lon + 180); dot.setAttribute('cy', 90 - cur.lat);
      ring.setAttribute('cx', cur.lon + 180); ring.setAttribute('cy', 90 - cur.lat);
      trail.textContent = '';
      let seg = [];
      let prev = null;
      const flush = () => {
        if (seg.length > 1) trail.appendChild(mk('polyline', { points: seg.join(' '), class: 'ik-live-data-dashboard__trail' }));
        seg = [];
      };
      for (let s = -2400; s <= 0; s += 60) {
        const p = issAt(sec + s);
        if (prev && Math.abs(p.lon - prev.lon) > 180) flush();
        seg.push((p.lon + 180).toFixed(1) + ',' + (90 - p.lat).toFixed(1));
        prev = p;
      }
      flush();
      f('issread').textContent = 'lat ' + cur.lat.toFixed(2) + ' / lon ' + cur.lon.toFixed(2) + ' / 7.66 km/s';

      // sun
      sunSpots.forEach((s) => {
        const a = s.lon + sec / 2400;
        const x = Math.sin(a) * Math.sqrt(Math.max(0, 40 * 40 - s.y * s.y)) * 0.85;
        const vis = Math.cos(a) > 0.05;
        s.el.setAttribute('cx', x.toFixed(2)); s.el.setAttribute('cy', s.y.toFixed(2));
        s.el.style.opacity = vis ? '1' : '0';
      });
      const wind = wind0 + Math.round(Math.sin(sec / 40) * 14 + Math.sin(sec / 7) * 4);
      const vis = sunSpots.filter((s) => Math.cos(s.lon + sec / 2400) > 0.05).length;
      f('solarread').textContent = 'spots ' + vis + ' / wind ' + wind + ' km/s / flare class ' + (spotCount > 7 ? 'M1' : 'B4');

      // radar text
      const raining = cells.filter((c) => { const px = ((c.x + sec * c.vx * 0.25) % 300) - 30; return Math.abs(px - 120) < c.r; }).length;
      f('radarread').textContent = raining ? 'showers over the sweep: ' + raining : 'sweep clear, showers drifting east';

      // tanks
      ts.forEach((t) => {
        const lvl = Math.min(0.99, Math.max(0.05, t.base + Math.sin(sec / 900 + t.base * 9) * 0.015 + t.rate * ((sec / 60) % 300)));
        t.fill.style.width = (lvl * 100).toFixed(1) + '%';
        t.pct.textContent = (lvl * 100).toFixed(1) + '%';
        t.bar.setAttribute('data-low', lvl < 0.5 ? 'yes' : 'no');
      });
      wrapper.t = sec;
    };

    let timer = 0;
    let frame = 0;
    const loop = () => {
      update();
      drawRadar(Date.now() / 100);
    };
    const start = () => {
      if (timer) return;
      loop();
      timer = setInterval(() => { if (reduced.matches) { frame = (frame + 1) % 5; if (frame) return; } loop(); }, tick);
    };
    const stop = () => { clearInterval(timer); timer = 0; };
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
    start();
  });
})();
