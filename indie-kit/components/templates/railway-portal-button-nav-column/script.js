(() => {
  'use strict';
  const KEY = 'ik:railway-portal-button-nav-column:count';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SEGS = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };

  document.querySelectorAll('.ik-railway-portal-button-nav-column').forEach((root) => {
    const led = root.querySelector('.ik-railway-portal-button-nav-column__led');
    if (led) {
      const n = Math.max(1, parseInt(led.dataset.ikDigits, 10) || 6);
      let count = parseInt(led.dataset.ikStart, 10) || 0;
      try {
        const saved = parseInt(localStorage.getItem(KEY), 10);
        if (!Number.isNaN(saved)) count = saved;
        count += 1;
        localStorage.setItem(KEY, String(count));
      } catch (err) { count += 1; }
      led.querySelector('.ik-railway-portal-button-nav-column__sr').textContent = 'Visitor number ' + count;
      const holder = led.querySelector('.ik-railway-portal-button-nav-column__digits');
      const text = String(count).padStart(n, '0').slice(-n);
      text.split('').forEach((d) => {
        const cell = document.createElement('span');
        cell.className = 'ik-railway-portal-button-nav-column__digit';
        'abcdefg'.split('').forEach((s) => {
          const seg = document.createElement('span');
          seg.className = 'ik-railway-portal-button-nav-column__seg-' + s + (SEGS[d].includes(s) ? ' on' : '');
          cell.appendChild(seg);
        });
        holder.appendChild(cell);
      });
    }

    const btn = root.querySelector('.ik-railway-portal-button-nav-column__whistle');
    const note = root.querySelector('.ik-railway-portal-button-nav-column__whistle-note');
    let ctx = null;
    if (btn) {
      btn.addEventListener('click', () => {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) { if (note) note.textContent = 'No sound on this browser. Imagine a toot.'; return; }
        if (!ctx) ctx = new Ctor();
        const t = ctx.currentTime;
        const gain = ctx.createGain();
        gain.connect(ctx.destination);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.18, t + 0.08);
        gain.gain.setValueAtTime(0.18, t + 0.7);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
        [196, 247, 294].forEach((f) => {
          const o = ctx.createOscillator();
          o.type = 'sawtooth';
          o.frequency.setValueAtTime(f * 0.96, t);
          o.frequency.linearRampToValueAtTime(f, t + 0.15);
          o.connect(gain);
          o.start(t);
          o.stop(t + 1.25);
        });
        if (note) note.textContent = reduce ? 'Toot toot!' : 'Toot toot! Stand clear of the doors.';
      });
    }
  });
})();
