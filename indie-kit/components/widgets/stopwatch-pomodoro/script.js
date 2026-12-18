(() => {
  'use strict';
  const KEY = 'ik:stopwatch-pomodoro';
  const CIRC = 2 * Math.PI * 54;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const fmt = (ms, hundredths) => {
    const total = Math.max(0, ms);
    const m = Math.floor(total / 60000);
    const s = Math.floor((total % 60000) / 1000);
    let out = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    if (hundredths) out += '.' + String(Math.floor((total % 1000) / 10)).padStart(2, '0');
    return out;
  };

  document.querySelectorAll('.ik-stopwatch-pomodoro').forEach((root) => {
    const q = (s) => root.querySelector('.ik-stopwatch-pomodoro__' + s);
    const time = q('time'), phaseEl = q('phase'), arc = q('arc'), dots = q('dots'), laps = q('laps');
    const go = root.querySelector('[data-ik-act="toggle"]');
    const second = root.querySelector('[data-ik-act="second"]');
    const reset = root.querySelector('[data-ik-act="reset"]');
    const chk = q('chk');
    const modes = [...root.querySelectorAll('[data-ik-mode]')];
    const mins = (k, d) => (parseFloat(root.dataset[k]) || d) * 60000;
    const FOCUS = mins('ikFocus', 25), BREAK = mins('ikBreak', 5), LONG = mins('ikLong', 15);
    const ROUNDS = parseInt(root.dataset.ikRounds, 10) || 4;

    let mode = 'pomodoro';
    let phase = 'focus';
    let round = 0;
    let running = false;
    let elapsed = 0;       // ms accumulated before the current run
    let startedAt = 0;
    let timer = null;
    let ctx = null;

    try { chk.checked = localStorage.getItem(KEY + ':chime') === '1'; } catch (err) { /* ignore */ }

    const length = () => (phase === 'focus' ? FOCUS : phase === 'break' ? BREAK : LONG);
    const now = () => elapsed + (running ? Date.now() - startedAt : 0);

    const chime = () => {
      if (!chk.checked) return;
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        [660, 880, 1100].forEach((f, i) => {
          const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.18;
          o.type = 'sine';
          o.frequency.value = f;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
          o.connect(g).connect(ctx.destination);
          o.start(t);
          o.stop(t + 0.45);
        });
      } catch (err) { /* no audio: fine */ }
    };

    const drawDots = () => {
      dots.replaceChildren();
      if (mode !== 'pomodoro') return;
      for (let i = 0; i < ROUNDS; i += 1) {
        const d = document.createElement('span');
        d.className = 'ik-stopwatch-pomodoro__dot' + (i < round ? ' ik-stopwatch-pomodoro__dot--on' : '');
        dots.appendChild(d);
      }
      dots.setAttribute('aria-label', round + ' of ' + ROUNDS + ' rounds finished');
    };

    const draw = () => {
      const t = now();
      if (mode === 'stopwatch') {
        time.textContent = fmt(t, true);
        arc.style.strokeDashoffset = String(CIRC * (1 - ((t % 60000) / 60000)));
      } else {
        const left = length() - t;
        time.textContent = fmt(Math.ceil(left / 1000) * 1000);
        arc.style.strokeDashoffset = String(CIRC * (t / length()));
      }
      go.textContent = running ? 'Pause' : (t > 0 ? 'Resume' : 'Start');
      second.textContent = mode === 'stopwatch' ? 'Lap' : 'Skip';
    };

    const stop = () => {
      if (running) { elapsed = now(); running = false; }
      clearInterval(timer);
      timer = null;
    };

    const nextPhase = (auto) => {
      stop();
      if (phase === 'focus') {
        round += 1;
        phase = round >= ROUNDS ? 'long' : 'break';
        if (round >= ROUNDS) round = ROUNDS;
      } else {
        if (phase === 'long') round = 0;
        phase = 'focus';
      }
      elapsed = 0;
      phaseEl.textContent = phase === 'long' ? 'long break' : phase === 'break' ? 'break' : 'focus';
      if (auto) {
        chime();
        if (!reduce) {
          root.classList.add('ik-stopwatch-pomodoro--done');
          setTimeout(() => root.classList.remove('ik-stopwatch-pomodoro--done'), 2100);
        }
      }
      drawDots();
      draw();
    };

    const tick = () => {
      if (mode === 'pomodoro' && now() >= length()) { nextPhase(true); return; }
      draw();
    };

    const start = () => {
      if (running) return;
      running = true;
      startedAt = Date.now();
      timer = setInterval(tick, mode === 'stopwatch' ? 50 : 200);
      draw();
    };

    const fullReset = () => {
      stop();
      elapsed = 0;
      round = 0;
      phase = 'focus';
      laps.replaceChildren();
      phaseEl.textContent = mode === 'stopwatch' ? 'elapsed' : 'focus';
      drawDots();
      draw();
    };

    go.addEventListener('click', () => { if (running) { stop(); draw(); } else start(); });
    reset.addEventListener('click', fullReset);
    second.addEventListener('click', () => {
      if (mode === 'stopwatch') {
        if (now() === 0) return;
        const li = document.createElement('li');
        li.textContent = fmt(now(), true);
        laps.prepend(li);
        laps.setAttribute('aria-label', 'Laps');
      } else {
        nextPhase(false);
      }
    });
    modes.forEach((b) => b.addEventListener('click', () => {
      mode = b.dataset.ikMode;
      modes.forEach((m) => m.setAttribute('aria-pressed', String(m === b)));
      root.querySelector('.ik-stopwatch-pomodoro__hint').hidden = mode === 'stopwatch';
      fullReset();
    }));
    chk.addEventListener('change', () => {
      try { localStorage.setItem(KEY + ':chime', chk.checked ? '1' : '0'); } catch (err) { /* ignore */ }
      if (chk.checked) chime();
    });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) draw(); });
    fullReset();
  });
})();
