(() => {
  'use strict';
  document.querySelectorAll('.ik-pink-stamp-wall-copy-button-column').forEach((root) => {
    const P = '.ik-pink-stamp-wall-copy-button-column__';
    const note = root.querySelector(P + 'copied');
    root.querySelector(P + 'copy').addEventListener('click', () => {
      const ta = root.querySelector('textarea');
      ta.focus(); ta.select();
      let ok = false;
      try { if (navigator.clipboard) { navigator.clipboard.writeText(ta.value); ok = true; } else { ok = document.execCommand('copy'); } } catch (e) { ok = false; }
      note.textContent = ok ? 'copied! ♡' : 'selected - press Ctrl+C ♡';
    });
    // music: short original lullaby, started only on click
    let ctx = null, gain = null, timer = 0, step = 0, on = false;
    const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46];
    const btn = root.querySelector(P + 'play');
    const vol = root.querySelector(P + 'vol');
    const setVol = () => { if (gain) gain.gain.value = vol.value / 100 * 0.3; };
    const beep = () => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
      o.type = 'triangle'; o.frequency.value = notes[step % notes.length] * (step % 16 > 7 ? 0.75 : 1);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      o.connect(g); g.connect(gain); o.start(t); o.stop(t + 0.45); step += 1;
    };
    btn.addEventListener('click', () => {
      on = !on;
      btn.setAttribute('aria-pressed', String(on));
      btn.textContent = on ? '❚❚ pause' : '▶ play';
      if (on) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!ctx) { ctx = new AC(); gain = ctx.createGain(); gain.connect(ctx.destination); }
        ctx.resume(); setVol(); beep(); timer = setInterval(beep, 420);
      } else { clearInterval(timer); }
    });
    vol.addEventListener('input', setVol);
    document.addEventListener('visibilitychange', () => { if (document.hidden && on) btn.click(); });
  });
})();
