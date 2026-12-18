(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const NOTES = [
    'Cover is down.', 'Cover up. Hmm.', 'Pressed. Nothing happened. Suspicious.',
    'Pressed again. Still nothing. Very suspicious.', 'The button seems to enjoy this.', 'Okay, that was one click too many.',
  ];

  document.querySelectorAll('.ik-fidget-switches').forEach((root) => {
    const q = (c) => root.querySelector('.ik-fidget-switches__' + c);
    const countEl = q('count'); const toggles = [...root.querySelectorAll('.ik-fidget-switches__toggle')];
    const guard = q('guard'); const cover = q('cover'); const big = q('big'); const note = q('note');
    const dial = q('dial'); const notchEl = q('notch'); const spinner = q('spinner'); const rpmEl = q('rpm');
    const soundBtn = q('sound');
    const cs = getComputedStyle(root);
    let count = 0; let notch = 0; let sound = false; let ctx = null; let pressed = 0;
    let angle = 0; let vel = 0; let raf = 0; let lastT = 0;
    const initial = toggles.map((t) => t.getAttribute('aria-checked'));

    const bump = () => { count += 1; countEl.textContent = count; };
    const clack = (freq, ms) => {
      if (!sound) return;
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();
        const o = ctx.createOscillator(); const g = ctx.createGain(); const t = ctx.currentTime;
        o.type = 'square'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq / 2, t + ms / 1000);
        g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + ms / 1000 + 0.02);
      } catch (err) { /* sound is optional */ }
    };

    toggles.forEach((t) => t.addEventListener('click', () => {
      const on = t.getAttribute('aria-checked') !== 'true';
      t.setAttribute('aria-checked', String(on)); bump(); clack(on ? 1400 : 900, 70);
    }));

    cover.addEventListener('click', () => {
      const open = !guard.classList.contains('is-open');
      guard.classList.toggle('is-open', open); cover.setAttribute('aria-expanded', String(open));
      cover.textContent = open ? 'Close cover' : 'Lift cover'; big.disabled = !open;
      note.textContent = open ? NOTES[1] : NOTES[0]; bump(); clack(600, 90);
    });
    big.addEventListener('click', () => {
      pressed += 1; note.textContent = NOTES[Math.min(pressed + 1, NOTES.length - 1)]; bump(); clack(300, 140);
    });

    const setDial = () => {
      root.style.setProperty('--ik-dial', (-135 + notch * 24.5) + 'deg'); notchEl.textContent = notch;
    };
    dial.addEventListener('click', () => { notch = (notch + 1) % 12; setDial(); bump(); clack(1000 + notch * 60, 40); });

    // spinner: drag to throw, press to flick, friction brings it to rest
    const rpm = () => Math.round(Math.abs(vel) / 6);
    const frame = (now) => {
      const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
      angle += vel * dt; vel *= Math.pow(parseFloat(cs.getPropertyValue('--ik-spin-friction')) || 0.985, dt * 60);
      if (Math.abs(vel) < 4) vel = 0;
      root.style.setProperty('--ik-spin', angle + 'deg'); rpmEl.textContent = rpm();
      if (vel !== 0 && !document.hidden) raf = requestAnimationFrame(frame); else { raf = 0; rpmEl.textContent = rpm(); }
    };
    const kick = () => { if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); } };
    let center = null; let prevA = 0; let prevT = 0; let dragging = false; let moved = false;
    const ang = (e) => Math.atan2(e.clientY - center.y, e.clientX - center.x);
    spinner.addEventListener('pointerdown', (e) => {
      const r = spinner.getBoundingClientRect(); center = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      prevA = ang(e); prevT = performance.now(); dragging = true; moved = false; vel = 0; spinner.setPointerCapture(e.pointerId);
    });
    spinner.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const a = ang(e); let d = a - prevA; const now = performance.now();
      if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
      const deg = d * 57.3; angle += deg; moved = moved || Math.abs(deg) > 1;
      vel = deg / Math.max(0.008, (now - prevT) / 1000); vel = Math.max(-2400, Math.min(2400, vel));
      prevA = a; prevT = now; root.style.setProperty('--ik-spin', angle + 'deg');
    });
    const release = () => { if (!dragging) return; dragging = false; if (moved) { bump(); clack(500, 60); } kick(); };
    spinner.addEventListener('pointerup', release); spinner.addEventListener('pointercancel', release);
    spinner.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); vel += 900; bump(); clack(500, 60); kick(); }
    });
    spinner.addEventListener('click', (e) => { if (e.detail === 0) return; if (!moved) { vel += 700; bump(); kick(); } });

    soundBtn.addEventListener('click', () => {
      sound = !sound; soundBtn.setAttribute('aria-pressed', String(sound)); soundBtn.textContent = 'Click sounds: ' + (sound ? 'on' : 'off'); clack(1200, 60);
    });
    q('reset').addEventListener('click', () => {
      count = 0; countEl.textContent = 0; notch = 0; setDial(); pressed = 0; vel = 0; angle = 0;
      root.style.setProperty('--ik-spin', '0deg'); rpmEl.textContent = 0;
      toggles.forEach((t, i) => t.setAttribute('aria-checked', initial[i]));
      guard.classList.remove('is-open'); cover.setAttribute('aria-expanded', 'false'); cover.textContent = 'Lift cover'; big.disabled = true; note.textContent = NOTES[0];
    });
    if (reduce.matches) vel = 0;
    setDial();
  });
})();
