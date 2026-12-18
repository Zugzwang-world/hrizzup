(() => {
  'use strict';
  const KEY = 'ik:id-card-passport';
  const PORTS = ['PORT MARROW', 'SALTWICK', 'LANTERN PASS', 'HOLLOWMERE', 'CAIRN BAY', 'THISTLE GATE', 'NORTH WELLING'];
  const COLOURS = ['#1f4aa8', '#a5382c', '#2c6b3f', '#6a2a8a', '#8a5a12'];
  const SHAPES = ['', '--round', '--oval'];
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  document.querySelectorAll('.ik-id-card-passport').forEach((root) => {
    const field = root.querySelector('.ik-id-card-passport__field');
    const count = root.querySelector('.ik-id-card-passport__visas span');
    if (!field) return;
    let stamps = [
      { port: 'PORT MARROW', date: '02 MAY 2025', kind: 'ENTRY', colour: '#1f4aa8', shape: '', x: 6, y: 8, r: -6 },
      { port: 'SALTWICK', date: '19 JUL 2025', kind: 'EXIT', colour: '#a5382c', shape: '--round', x: 52, y: 22, r: 9 },
      { port: 'LANTERN PASS', date: '30 AUG 2025', kind: 'TRANSIT', colour: '#2c6b3f', shape: '--oval', x: 14, y: 56, r: 4 },
    ];

    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(saved)) stamps = saved.slice(0, 12);
    } catch (err) { stamps = []; }

    const paint = () => {
      field.textContent = '';
      stamps.forEach((s) => {
        const el = document.createElement('div');
        el.className = 'ik-id-card-passport__stamp' + (s.shape ? ` ik-id-card-passport__stamp${s.shape}` : '');
        el.style.setProperty('--ik-stamp', s.colour);
        el.style.setProperty('--ik-sx', String(s.x));
        el.style.setProperty('--ik-sy', String(s.y));
        el.style.setProperty('--ik-sr', String(s.r));
        const b = document.createElement('b');
        b.textContent = s.port;
        const d = document.createElement('small');
        d.textContent = s.date;
        const k = document.createElement('small');
        k.textContent = s.kind;
        el.append(b, d, k);
        field.appendChild(el);
      });
      if (count) count.textContent = `\u00b7 ${stamps.length}`;
    };

    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify(stamps)); } catch (err) { /* not saved */ }
    };

    root.addEventListener('click', (e) => {
      const btn = e.target.closest('.ik-id-card-passport__btn');
      if (!btn) return;
      if (btn.dataset.act === 'clear') stamps = [];
      if (btn.dataset.act === 'stamp') {
        if (stamps.length >= 8) stamps.shift();
        const d = new Date();
        d.setDate(d.getDate() - Math.floor(Math.random() * 60));
        stamps.push({
          port: pick(PORTS),
          date: `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`,
          kind: pick(['ENTRY', 'EXIT', 'ENTRY', 'TRANSIT']),
          colour: pick(COLOURS),
          shape: pick(SHAPES),
          x: Math.round(Math.random() * 45),
          y: Math.round(Math.random() * 72),
          r: Math.round(Math.random() * 40 - 20),
        });
      }
      paint();
      save();
    });
    paint();
  });
})();
