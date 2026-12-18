(() => {
  'use strict';

  const P = 'ik-lamplit-desk-splash-entry';
  const KEY = 'ik:lamplit-desk-splash-entry:lamp';

  const readLamp = () => {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  };
  const saveLamp = (v) => {
    try { localStorage.setItem(KEY, v); } catch (e) { /* storage off: fine */ }
  };

  // Soft synthesized rain: looped filtered noise, made only after a click.
  const makeRain = () => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04; // brown-ish noise
      data[i] = last * 3 + (Math.random() < 0.0008 ? white * 0.6 : 0); // the odd drip
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1400;
    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
    return { ctx, gain };
  };

  document.querySelectorAll('.' + P).forEach((root) => {
    const lampBtn = root.querySelector('[data-ik-action="lamp"]');
    const rainBtn = root.querySelector('[data-ik-action="rain"]');
    const timeEl = root.querySelector('.' + P + '__time');
    const tidiedEl = root.querySelector('.' + P + '__tidied');
    const hour = root.querySelector('.' + P + '__hand--hour');
    const minute = root.querySelector('.' + P + '__hand--minute');

    if (tidiedEl && root.dataset.ikTidied) tidiedEl.textContent = root.dataset.ikTidied;

    // lamp
    const setLamp = (on) => {
      root.classList.toggle('is-dark', !on);
      if (lampBtn) {
        lampBtn.setAttribute('aria-pressed', String(on));
        lampBtn.textContent = on ? 'lamp: on' : 'lamp: off';
      }
    };
    const stored = readLamp();
    setLamp((stored || root.dataset.ikLamp || 'on') !== 'off');
    if (lampBtn) {
      lampBtn.addEventListener('click', () => {
        const on = root.classList.contains('is-dark');
        setLamp(on);
        saveLamp(on ? 'on' : 'off');
      });
    }

    // rain sounds, only on request
    let rain = null;
    let raining = false;
    if (rainBtn) {
      rainBtn.addEventListener('click', () => {
        if (!rain) rain = makeRain();
        if (!rain) { rainBtn.textContent = 'rain sounds: not here, sorry'; return; }
        raining = !raining;
        const now = rain.ctx.currentTime;
        if (raining && rain.ctx.state === 'suspended') rain.ctx.resume();
        rain.gain.gain.cancelScheduledValues(now);
        rain.gain.gain.setTargetAtTime(raining ? 0.12 : 0.0001, now, 0.4);
        rainBtn.setAttribute('aria-pressed', String(raining));
        rainBtn.textContent = raining ? 'rain sounds: on' : 'rain sounds: off';
      });
    }

    // the wall clock and the status line follow the visitor's own time
    const tick = () => {
      const d = new Date();
      const h = d.getHours();
      const m = d.getMinutes();
      if (hour) hour.style.transform = 'rotate(' + ((h % 12) * 30 + m * 0.5) + 'deg)';
      if (minute) minute.style.transform = 'rotate(' + (m * 6) + 'deg)';
      if (timeEl) {
        const hh = ((h + 11) % 12) + 1;
        timeEl.textContent = hh + ':' + String(m).padStart(2, '0') + (h < 12 ? ' am' : ' pm');
      }
    };
    tick();
    let timer = setInterval(tick, 30000);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { clearInterval(timer); timer = null; }
      else if (!timer) { tick(); timer = setInterval(tick, 30000); }
    });
  });
})();
