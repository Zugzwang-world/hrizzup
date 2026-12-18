(() => {
  'use strict';

  const KEY = 'ik:hover-sound-blip';
  const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const BASE = 261.63; // middle C

  document.querySelectorAll('.ik-hover-sound-blip').forEach((root) => {
    const sw = root.querySelector('.ik-hover-sound-blip__switch');
    const vol = root.querySelector('.ik-hover-sound-blip__vol');
    const wave = root.querySelector('.ik-hover-sound-blip__wave');
    const lcdNote = root.querySelector('.ik-hover-sound-blip__lcd-note');
    const lcdText = root.querySelector('.ik-hover-sound-blip__lcd-text');
    const pads = [...root.querySelectorAll('.ik-hover-sound-blip__pad')];
    let ctx = null;
    let on = false;
    let lastAt = 0;

    // Remember the visitor's volume and voice, never the on/off switch: sound stays opt-in.
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (typeof saved.vol === 'number') vol.value = String(saved.vol);
      if (typeof saved.wave === 'string') wave.value = saved.wave;
    } catch (err) { /* private mode: fine */ }
    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify({ vol: Number(vol.value), wave: wave.value })); } catch (err) { /* ignore */ }
    };

    const blip = (step) => {
      if (!on || !ctx) return;
      const now = performance.now();
      if (now - lastAt < 70) return; // sweeping across pads should not machine-gun
      lastAt = now;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave.value;
      osc.frequency.setValueAtTime(BASE * 2 ** (step / 12), t);
      osc.frequency.exponentialRampToValueAtTime(BASE * 2 ** (step / 12) * 1.02, t + 0.12);
      const peak = 0.002 + (Number(vol.value) / 100) * 0.22;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(peak, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.18);
    };

    const show = (pad) => {
      const step = parseInt(pad.dataset.ikStep, 10) || 0;
      const name = NAMES[step % 12] + String(4 + Math.floor(step / 12));
      lcdNote.textContent = on ? name : '--';
      lcdText.textContent = on ? `blip: ${pad.querySelector('b').textContent.toLowerCase()}` : 'sound is off';
      blip(step);
    };

    pads.forEach((pad) => {
      pad.addEventListener('pointerenter', () => show(pad));
      pad.addEventListener('focus', () => show(pad));
      pad.addEventListener('click', (ev) => {
        ev.preventDefault();
        pads.forEach((p) => p.removeAttribute('aria-current'));
        pad.setAttribute('aria-current', 'page');
        pad.classList.add('is-lit');
        setTimeout(() => pad.classList.remove('is-lit'), 180);
        show(pad);
      });
    });

    sw.addEventListener('click', () => {
      on = !on;
      sw.setAttribute('aria-pressed', on ? 'true' : 'false');
      sw.lastChild.textContent = on ? 'Sound: on' : 'Sound: off';
      if (on) {
        try {
          if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
          ctx.resume();
          lastAt = 0;
          blip(0);
          lcdNote.textContent = 'C4';
          lcdText.textContent = 'sound is on';
        } catch (err) {
          on = false;
          sw.setAttribute('aria-pressed', 'false');
          sw.lastChild.textContent = 'Sound: off';
          lcdText.textContent = 'no audio here';
        }
      } else {
        lcdNote.textContent = '--';
        lcdText.textContent = 'sound is off';
      }
    });
    vol.addEventListener('input', save);
    wave.addEventListener('change', () => { save(); lastAt = 0; blip(7); });
  });
})();
