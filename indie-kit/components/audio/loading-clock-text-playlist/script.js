(() => {
  'use strict';
  const TRACKS = [
    { title: 'Hollow Bicycle - Wet Paint Waltz', bpm: 96, root: 220, wave: 'triangle', notes: [0, 4, 7, 12, 7, 4, 2, 5, 9, 5, 2, 0], len: 3 },
    { title: 'Hollow Bicycle - Night Bus Number 9', bpm: 116, root: 196, wave: 'square', notes: [0, 0, 7, 7, 9, 9, 7, 5, 5, 4, 4, 2], len: 2 },
    { title: 'Mx. Pocketwatch - Slow Tomatoes', bpm: 72, root: 174.6, wave: 'sine', notes: [0, 3, 7, 10, 12, 10, 7, 3], len: 4 },
    { title: 'Mx. Pocketwatch - Static Lullaby', bpm: 84, root: 261.6, wave: 'sawtooth', notes: [0, 2, 3, 7, 3, 2, 0, -2], len: 3 }
  ];
  const fmt = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-loading-clock-text-playlist').forEach((root) => {
    const status = root.querySelector('.ik-loading-clock-text-playlist__status');
    const nowEl = root.querySelector('.ik-loading-clock-text-playlist__now');
    const totalEl = root.querySelector('.ik-loading-clock-text-playlist__total');
    const playBtn = root.querySelector('[data-ik-act="play"]');
    const vol = root.querySelector('input[type="range"]');
    const items = [...root.querySelectorAll('[data-ik-track]')];
    let ctx = null; let master = null;
    let cur = 0; let playing = false;
    let step = 0; let nextTime = 0; let elapsed = 0; let last = 0;
    let timer = 0;

    const loopLength = (t) => (t.notes.length * 60 / t.bpm) * t.len / 2;
    const setLoading = (on) => { status.dataset.ikLoading = on ? 'true' : 'false'; };
    const show = () => {
      items.forEach((b, i) => b.setAttribute('aria-current', i === cur ? 'true' : 'false'));
      totalEl.textContent = fmt(loopLength(TRACKS[cur]) * 4);
      nowEl.textContent = fmt(elapsed);
    };
    const idle = () => { status.textContent = playing ? 'now playing: ' + TRACKS[cur].title : 'loading'; setLoading(!playing && !ctx); if (ctx && !playing) status.textContent = 'paused: ' + TRACKS[cur].title; };

    const schedule = () => {
      const t = TRACKS[cur];
      const beat = 60 / t.bpm / 2;
      while (nextTime < ctx.currentTime + 0.25) {
        const n = t.notes[step % t.notes.length];
        const o = ctx.createOscillator(); const g = ctx.createGain();
        o.type = t.wave; o.frequency.value = t.root * Math.pow(2, n / 12);
        g.gain.setValueAtTime(0.0001, nextTime);
        g.gain.exponentialRampToValueAtTime(0.35, nextTime + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, nextTime + beat * 0.95);
        o.connect(g); g.connect(master); o.start(nextTime); o.stop(nextTime + beat);
        if (step % 4 === 0) { // soft bass under every fourth note
          const b = ctx.createOscillator(); const bg = ctx.createGain();
          b.type = 'sine'; b.frequency.value = t.root / 2;
          bg.gain.setValueAtTime(0.0001, nextTime);
          bg.gain.exponentialRampToValueAtTime(0.4, nextTime + 0.03);
          bg.gain.exponentialRampToValueAtTime(0.0001, nextTime + beat * 3.6);
          b.connect(bg); bg.connect(master); b.start(nextTime); b.stop(nextTime + beat * 4);
        }
        nextTime += beat; step++;
      }
    };
    const tick = () => {
      const now = performance.now();
      elapsed += (now - last) / 1000; last = now;
      const total = loopLength(TRACKS[cur]) * 4;
      if (elapsed >= total) { change(1); return; }
      nowEl.textContent = fmt(elapsed);
      schedule();
    };
    const start = () => {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { status.textContent = 'audio not supported here'; setLoading(false); return; }
        ctx = new AC(); master = ctx.createGain(); master.gain.value = vol.value / 100; master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      playing = true; step = 0; nextTime = ctx.currentTime + 0.05; last = performance.now();
      clearInterval(timer); timer = setInterval(tick, 100);
      playBtn.setAttribute('aria-pressed', 'true'); playBtn.setAttribute('aria-label', 'Pause'); playBtn.textContent = '||';
      idle();
    };
    const pause = () => {
      playing = false; clearInterval(timer);
      if (ctx) ctx.suspend();
      playBtn.setAttribute('aria-pressed', 'false'); playBtn.setAttribute('aria-label', 'Play'); playBtn.textContent = '>';
      idle();
    };
    const change = (dir, to) => {
      const was = playing;
      cur = to !== undefined ? to : (cur + dir + TRACKS.length) % TRACKS.length;
      elapsed = 0; step = 0;
      if (was && ctx) { ctx.resume(); nextTime = ctx.currentTime + 0.05; last = performance.now(); }
      show();
      if (was) idle(); else if (ctx) idle();
      else { status.textContent = 'loading'; }
    };
    // Resuming after a pause: schedule from the current audio time.
    playBtn.addEventListener('click', () => {
      if (playing) pause(); else { const keep = elapsed; start(); elapsed = keep; }
    });
    root.querySelector('[data-ik-act="prev"]').addEventListener('click', () => change(-1));
    root.querySelector('[data-ik-act="next"]').addEventListener('click', () => change(1));
    items.forEach((b, i) => b.addEventListener('click', () => {
      change(0, i);
      if (!playing) start();
    }));
    vol.addEventListener('input', () => { if (master) master.gain.value = vol.value / 100; });
    document.addEventListener('visibilitychange', () => { if (document.hidden && playing) pause(); });
    setLoading(true);
    show();
    void calm;
  });
})();
