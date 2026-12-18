(() => {
  'use strict';
  const P = 'ik-vhs-osd-overlay';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const LABELS = { play: '\u25B6 PLAY', pause: '\u275A\u275A PAUSE', stop: '\u25A0 STOP', ff: '\u25B6\u25B6 FF', rew: '\u25C0\u25C0 REW' };
  const SPEED = { play: 1, pause: 0, stop: 0, ff: 12, rew: -12 };

  document.querySelectorAll('.' + P).forEach((root) => {
    const q = (n) => root.querySelector('.' + P + '__' + n);
    const modeEl = q('mode');
    const dateEl = q('date');
    const clockEl = q('clock');
    const counterEl = q('counter');
    const trackBtn = q('btn--track');
    const buttons = [...root.querySelectorAll('[data-mode]')];
    if (!modeEl || !dateEl || !clockEl || !counterEl) return;

    const length = parseInt(root.dataset.ikLength, 10) || 180;
    const start = new Date(root.dataset.ikStart || '1998-07-18T15:42:10').getTime();
    let pos = 0;
    let mode = 'play';
    let last = performance.now();
    let timer = 0;

    const pad = (n) => String(n).padStart(2, '0');

    const draw = () => {
      const t = new Date(start + pos * 1000);
      dateEl.textContent = MONTHS[t.getMonth()] + ' ' + pad(t.getDate()) + ' ' + t.getFullYear();
      let h = t.getHours() % 12;
      if (h === 0) h = 12;
      clockEl.textContent = h + ':' + pad(t.getMinutes()) + ':' + pad(t.getSeconds()) + (t.getHours() < 12 ? ' AM' : ' PM');
      const s = Math.floor(pos);
      counterEl.textContent = Math.floor(s / 3600) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60);
    };

    const setMode = (m) => {
      mode = m;
      modeEl.textContent = LABELS[m];
      root.classList.toggle(P + '--paused', m === 'pause');
      root.classList.toggle(P + '--stopped', m === 'stop');
      root.classList.toggle(P + '--scan', m === 'ff' || m === 'rew');
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
      if (m === 'stop') pos = 0;
      draw();
    };

    const tick = () => {
      const now = performance.now();
      const dt = (now - last) / 1000;
      last = now;
      if (document.hidden || mode === 'stop' || mode === 'pause') return;
      pos += dt * SPEED[mode];
      if (pos < 0) { pos = 0; setMode('play'); return; }
      if (pos > length) { pos = length; setMode('stop'); return; }
      draw();
    };

    buttons.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));

    if (trackBtn) {
      trackBtn.addEventListener('click', () => {
        const on = !root.classList.contains(P + '--tracking');
        root.classList.toggle(P + '--tracking', on);
        trackBtn.setAttribute('aria-pressed', String(on));
      });
    }

    // Reduced motion: the clock still counts, only the sweeping band stops (in CSS).
    timer = setInterval(tick, reduce.matches ? 1000 : 250);
    window.addEventListener('pagehide', () => clearInterval(timer));
    draw();
  });
})();
