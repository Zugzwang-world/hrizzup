(() => {
  'use strict';

  document.querySelectorAll('.ik-silent-ogg-link').forEach((root) => {
    const link = root.querySelector('[data-ik-play]');
    if (!link) return;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ctx = null;
    let master = null;
    let nodes = [];
    let on = false;
    const label = link.textContent;

    // Rain: a long buffer of noise, band-passed, with a slow low drone under it.
    const noiseBuffer = () => {
      const len = ctx.sampleRate * 4;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i += 1) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.06 * white) / 1.06; // gentle low-pass: brown-ish
        data[i] = last * 6;
      }
      return buf;
    };

    const start = () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume();
      master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.5, ctx.currentTime + (reduced ? 0.05 : 2));
      master.connect(ctx.destination);

      const rain = ctx.createBufferSource();
      rain.buffer = noiseBuffer();
      rain.loop = true;
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 1800;
      band.Q.value = 0.5;
      const rainGain = ctx.createGain();
      rainGain.gain.value = 0.6;
      rain.connect(band).connect(rainGain).connect(master);
      rain.start();

      const drone = ctx.createOscillator();
      drone.type = 'sine';
      drone.frequency.value = 55;
      const droneGain = ctx.createGain();
      droneGain.gain.value = 0.12;
      const wobble = ctx.createOscillator();
      wobble.frequency.value = 0.08;
      const wobbleGain = ctx.createGain();
      wobbleGain.gain.value = 0.06;
      wobble.connect(wobbleGain).connect(droneGain.gain);
      drone.connect(droneGain).connect(master);
      drone.start();
      wobble.start();
      nodes = [rain, drone, wobble];
    };

    const stop = () => {
      if (!master) return;
      const m = master;
      const n = nodes;
      m.gain.cancelScheduledValues(ctx.currentTime);
      m.gain.setValueAtTime(Math.max(m.gain.value, 0.0001), ctx.currentTime);
      m.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
      window.setTimeout(() => { n.forEach((x) => { try { x.stop(); } catch (err) { /* already stopped */ } }); m.disconnect(); }, 500);
      master = null;
      nodes = [];
    };

    link.setAttribute('aria-pressed', 'false');
    link.addEventListener('click', (event) => {
      event.preventDefault();
      on = !on;
      link.setAttribute('aria-pressed', String(on));
      link.textContent = on ? label.replace('.ogg', '.ogg (on)') : label;
      if (on) start(); else stop();
    });
  });
})();
