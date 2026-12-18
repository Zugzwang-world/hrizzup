(() => {
  'use strict';

  document.querySelectorAll('.ik-chatbox-outbound-radio-link').forEach((root) => {
    const q = (c) => root.querySelector(`.ik-chatbox-outbound-radio-link__${c}`);
    const knob = q('knob');
    const ptt = q('ptt');
    const chan = q('chan');
    const who = q('who');
    const needle = q('needle');
    const soundBtn = q('sound');
    if (!knob || !ptt || !chan || !who || !needle || !soundBtn) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const crowd = [0, 2, 5, 1, 8, 3, 4, 0]; // pretend listeners per channel
    let channel = 6; // index, shows as CH 07
    let sound = false;
    let ctx = null;

    const beep = (freq, dur) => {
      if (!sound) return;
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + dur + 0.02);
      } catch (err) { /* audio not available */ }
    };

    const needleTo = (n) => { needle.style.transform = `rotate(${-30 + Math.min(n, 8) * 7.5}deg)`; };
    const show = () => {
      const n = crowd[channel];
      chan.textContent = `CH ${String(channel + 1).padStart(2, '0')}`;
      who.textContent = n === 0 ? 'quiet band' : `${n} on air`;
      knob.setAttribute('aria-label', `Change channel, now ${channel + 1}`);
      knob.firstElementChild.style.transform = '';
      knob.style.transform = `rotate(${(channel - 6) * 40}deg)`;
      needleTo(n);
    };

    knob.addEventListener('click', () => {
      channel = (channel + 1) % crowd.length;
      show();
      beep(520 + channel * 60, 0.08);
    });
    const down = () => { ptt.classList.add('is-down'); beep(880, 0.25); needleTo(8); };
    const up = () => { ptt.classList.remove('is-down'); needleTo(crowd[channel]); };
    ptt.addEventListener('pointerdown', down);
    ptt.addEventListener('pointerup', up);
    ptt.addEventListener('pointerleave', up);
    ptt.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') down(); });
    ptt.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') up(); });
    soundBtn.addEventListener('click', () => {
      sound = !sound;
      soundBtn.setAttribute('aria-pressed', String(sound));
      soundBtn.textContent = `sound: ${sound ? 'on' : 'off'}`;
      beep(660, 0.1);
    });

    show();
    // A slow idle wobble so the needle feels alive; skipped for reduced motion.
    if (!reduce) {
      setInterval(() => {
        if (document.hidden || ptt.classList.contains('is-down')) return;
        needleTo(crowd[channel] + (Math.random() * 1.4 - 0.7));
      }, 1800);
    }
  });
})();
