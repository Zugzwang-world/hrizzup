(() => {
  'use strict';
  // Invented tunes: p = 16 steps of scale degrees ('.' rest), c = chord root per bar, b = bpm
  const TUNES = [
    { t: 'Teacup Waltz', b: 96, r: 60, s: [0, 2, 4, 5, 7, 9, 11], p: '0.2.4.2.5.4.2.0.', c: [0, 3, 4, 0], w: 'triangle' },
    { t: 'Moth in the Lamp', b: 120, r: 57, s: [0, 2, 3, 5, 7, 8, 10], p: '0.0.4.3.2.3.0...', c: [0, 5, 3, 4], w: 'square' },
    { t: 'Doily Disco', b: 108, r: 62, s: [0, 2, 4, 7, 9], p: '0.1.2.4.2.1.0.3.', c: [0, 2, 1, 3], w: 'sawtooth' }
  ];
  const LENGTH = 24;
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-tiny-transport-strip').forEach((root) => {
    const q = (a) => root.querySelector(`[data-act="${a}"]`);
    const playBtn = q('play');
    const title = root.querySelector('.ik-tiny-transport-strip__title');
    const time = root.querySelector('.ik-tiny-transport-strip__time');
    const AC = window.AudioContext || window.webkitAudioContext;
    let ctx = null, master = null, index = 0, playing = false, step = 0, nextAt = 0, timer = 0, elapsed = 0, last = 0;

    const note = (m, at, dur, type) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type;
      o.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.16, at + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(g); g.connect(master);
      o.start(at); o.stop(at + dur + 0.05);
    };
    const schedule = () => {
      const tune = TUNES[index];
      const len = 60 / tune.b / 2;
      while (nextAt < ctx.currentTime + 0.25) {
        const bar = Math.floor(step / 16) % tune.c.length;
        const ch = tune.p[step % 16];
        if (ch !== '.') {
          const i = Number(ch) + tune.c[bar];
          const m = tune.r + tune.s[i % tune.s.length] + 12 * Math.floor(i / tune.s.length);
          note(m, nextAt, len * 1.8, tune.w);
        }
        if (step % 4 === 0) note(tune.r - 12 + tune.s[tune.c[bar] % tune.s.length], nextAt, len * 3, 'sine');
        step += 1;
        nextAt += len;
      }
    };
    const show = () => {
      title.textContent = playing || elapsed ? TUNES[index].t : 'press play';
      time.textContent = `${fmt(elapsed)} / ${fmt(LENGTH)}`;
    };
    const tick = () => {
      if (!ctx) return;
      schedule();
      const now = ctx.currentTime;
      elapsed += now - last;
      last = now;
      if (elapsed >= LENGTH) elapsed = 0;
      show();
    };
    const start = () => {
      if (!AC) return;
      if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.7; master.connect(ctx.destination); }
      ctx.resume();
      playing = true; step = 0; nextAt = ctx.currentTime + 0.05; last = ctx.currentTime;
      clearInterval(timer);
      timer = setInterval(tick, reduce ? 500 : 120);
      root.classList.add('ik-tiny-transport-strip--playing');
      playBtn.setAttribute('aria-pressed', 'true');
      playBtn.setAttribute('aria-label', 'Pause');
      show();
    };
    const stop = () => {
      playing = false;
      clearInterval(timer);
      if (ctx) ctx.suspend();
      root.classList.remove('ik-tiny-transport-strip--playing');
      playBtn.setAttribute('aria-pressed', 'false');
      playBtn.setAttribute('aria-label', 'Play');
      show();
    };
    const go = (d) => {
      index = (index + d + TUNES.length) % TUNES.length;
      elapsed = 0;
      if (playing) { stop(); start(); } else { show(); }
    };
    playBtn.addEventListener('click', () => (playing ? stop() : start()));
    q('prev').addEventListener('click', () => go(-1));
    q('next').addEventListener('click', () => go(1));
  });
})();
