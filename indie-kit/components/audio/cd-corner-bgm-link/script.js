(() => {
  'use strict';
  const NOTES = [0, 4, 7, 11, 14, 11, 7, 4]; // a dreamy major-seventh arpeggio
  const BASS = [48, 53, 55, 50];

  document.querySelectorAll('.ik-cd-corner-bgm-link').forEach((root) => {
    const btn = root.querySelector('.ik-cd-corner-bgm-link__btn');
    const label = root.querySelector('.ik-cd-corner-bgm-link__text b');
    const AC = window.AudioContext || window.webkitAudioContext;
    let ctx = null, master = null, timer = 0, step = 0, nextAt = 0;

    const tone = (midi, at, dur, type, peak) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type;
      o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(peak, at + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(g); g.connect(master);
      o.start(at); o.stop(at + dur + 0.05);
    };
    const schedule = () => {
      while (nextAt < ctx.currentTime + 0.3) {
        const bar = Math.floor(step / 8) % BASS.length;
        const root0 = BASS[bar];
        tone(root0 + 12 + NOTES[step % 8], nextAt, 0.7, 'triangle', 0.14);
        if (step % 8 === 0) tone(root0 - 12, nextAt, 2.2, 'sine', 0.2);
        step += 1;
        nextAt += 0.3;
      }
    };
    const set = (on) => {
      root.classList.toggle('ik-cd-corner-bgm-link--on', on);
      btn.setAttribute('aria-pressed', String(on));
      label.textContent = on ? 'on' : 'off';
    };
    btn.addEventListener('click', () => {
      if (!AC) return;
      const on = !root.classList.contains('ik-cd-corner-bgm-link--on');
      if (on) {
        if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.6; master.connect(ctx.destination); }
        ctx.resume();
        step = 0; nextAt = ctx.currentTime + 0.05;
        timer = setInterval(schedule, 120);
      } else {
        clearInterval(timer);
        if (ctx) ctx.suspend();
      }
      set(on);
    });
  });
})();
