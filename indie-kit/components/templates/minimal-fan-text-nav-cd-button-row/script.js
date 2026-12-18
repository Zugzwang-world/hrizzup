(() => {
  'use strict';

  // original lullaby: semitones above C4, null = rest
  const TUNE = [0, 4, 7, 4, 9, 7, 4, null, 2, 5, 9, 5, 7, 4, 2, null, 0, 7, 12, 9, 7, 4, 0, null];
  const BEAT = 0.42;

  document.querySelectorAll('.ik-minimal-fan-text-nav-cd-button-row').forEach((root) => {
    const cd = root.querySelector('[data-ik-cd]');
    const status = root.querySelector('[data-ik-status]');
    if (!cd) return;
    let ctx = null;
    let master = null;
    let timer = null;
    let step = 0;
    let next = 0;

    const note = (semi, when, len) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 261.63 * Math.pow(2, semi / 12);
      env.gain.setValueAtTime(0.0001, when);
      env.gain.exponentialRampToValueAtTime(0.5, when + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, when + len);
      osc.connect(env);
      env.connect(master);
      osc.start(when);
      osc.stop(when + len + 0.05);
    };
    const tick = () => {
      while (next < ctx.currentTime + 0.3) {
        const n = TUNE[step % TUNE.length];
        if (n !== null) {
          note(n, next, BEAT * 2.2);
          if (step % 4 === 0) note(n - 12, next, BEAT * 3);
        }
        next += BEAT;
        step += 1;
      }
    };
    const start = () => {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { status.textContent = '(this browser has no web audio, sorry)'; return; }
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.18;
        master.connect(ctx.destination);
      }
      ctx.resume();
      next = ctx.currentTime + 0.1;
      timer = setInterval(tick, 100);
      cd.setAttribute('aria-pressed', 'true');
      cd.setAttribute('aria-label', 'Stop the song');
      status.textContent = '(playing: "lullaby for a fruit tree")';
    };
    const stop = () => {
      clearInterval(timer);
      timer = null;
      if (ctx) ctx.suspend();
      cd.setAttribute('aria-pressed', 'false');
      cd.setAttribute('aria-label', 'Play the song');
      status.textContent = '(stopped. thank you for listening!)';
    };
    cd.addEventListener('click', () => { if (timer) stop(); else start(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && timer) stop(); });
  });
})();
