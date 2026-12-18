(() => {
  'use strict';
  const B = 'ik-room-object-sounds';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.' + B).forEach((root) => {
    const objs = [...root.querySelectorAll('.' + B + '__obj')];
    const power = root.querySelector('.' + B + '__power');
    const slider = root.querySelector('.' + B + '__vol input');
    const tally = root.querySelector('.' + B + '__tally');
    const dayEl = root.querySelector('.' + B + '__day');
    const found = new Set();
    const last = new Map();
    let ctx = null;
    let master = null;
    let noiseBuf = null;
    let ambient = null;
    let on = false;
    let day = 13;
    let noteIdx = 0;

    const volume = () => (slider ? Number(slider.value) / 100 : 0.6);

    const ensure = () => {
      if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = volume();
      master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
      return true;
    };

    const tone = (f, t, dur, type, vol, f2, lp) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      let out = o;
      if (lp) {
        const flt = ctx.createBiquadFilter();
        flt.type = 'lowpass';
        flt.frequency.value = lp;
        o.connect(flt);
        out = flt;
      }
      out.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + dur + 0.05);
    };

    const hiss = (t, dur, type, f1, f2, vol, attack) => {
      const s = ctx.createBufferSource();
      s.buffer = noiseBuf;
      const flt = ctx.createBiquadFilter();
      flt.type = type;
      flt.Q.value = type === 'bandpass' ? 3 : 0.7;
      flt.frequency.setValueAtTime(f1, t);
      flt.frequency.exponentialRampToValueAtTime(f2, t + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + (attack || 0.02));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(flt);
      flt.connect(g);
      g.connect(master);
      s.start(t, Math.random());
      s.stop(t + dur + 0.05);
    };

    const SOUNDS = {
      door: (t) => {
        tone(150, t, 1.1, 'sawtooth', 0.09, 62, 700);
        tone(153, t + 0.02, 1.1, 'sawtooth', 0.07, 66, 600);
        hiss(t, 1.0, 'bandpass', 500, 260, 0.05, 0.1);
      },
      piano: (t) => {
        const scale = [261.6, 293.7, 329.6, 392, 440, 523.3];
        const f = scale[noteIdx % scale.length];
        noteIdx += 2;
        tone(f, t, 1.6, 'triangle', 0.22);
        tone(f * 2, t, 0.7, 'sine', 0.06);
        tone(f * 1.5, t + 0.12, 1.2, 'triangle', 0.1);
      },
      pc: (t) => {
        [392, 523.3, 659.3, 784].forEach((f, i) => tone(f, t + i * 0.13, 0.7, 'sine', 0.14));
        hiss(t, 0.8, 'lowpass', 600, 200, 0.06, 0.05);
      },
      drawer: (t) => {
        hiss(t, 0.4, 'lowpass', 900, 180, 0.3);
        tone(95, t + 0.34, 0.2, 'sine', 0.35, 48);
      },
      calendar: (t) => {
        [0, 0.07, 0.14, 0.22].forEach((d) => hiss(t + d, 0.05, 'highpass', 3200, 2200, 0.25));
      },
      vent: (t) => {
        hiss(t, 1.6, 'bandpass', 300, 1500, 0.22, 0.5);
      }
    };

    const startAmbient = () => {
      if (!ensure() || ambient) return;
      const s = ctx.createBufferSource();
      s.buffer = noiseBuf;
      s.loop = true;
      const flt = ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.value = 240;
      const g = ctx.createGain();
      g.gain.value = 0.0001;
      g.gain.exponentialRampToValueAtTime(0.07, ctx.currentTime + 1.2);
      const hum = ctx.createOscillator();
      const hg = ctx.createGain();
      hum.frequency.value = 55;
      hg.gain.value = 0.012;
      hum.connect(hg);
      hg.connect(master);
      s.connect(flt);
      flt.connect(g);
      g.connect(master);
      s.start();
      hum.start();
      ambient = { s, hum, g };
    };

    const stopAmbient = () => {
      if (!ambient) return;
      const a = ambient;
      ambient = null;
      try {
        a.g.gain.cancelScheduledValues(ctx.currentTime);
        a.g.gain.setValueAtTime(a.g.gain.value, ctx.currentTime);
        a.g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
        a.s.stop(ctx.currentTime + 0.35);
        a.hum.stop(ctx.currentTime + 0.35);
      } catch (err) { /* already stopped */ }
    };

    const say = () => {
      if (tally) {
        tally.textContent = found.size >= objs.length
          ? 'All ' + objs.length + ' sounds found. Nice ears.'
          : (on ? 'Poke the room. ' : 'Visual only, sound is off. ') + found.size + ' of ' + objs.length + ' found.';
      }
    };

    const trigger = (o) => {
      const now = performance.now();
      if (now - (last.get(o) || 0) < 500) return;
      last.set(o, now);
      const key = o.dataset.sound;
      if (key === 'calendar' && dayEl) {
        day = day >= 31 ? 1 : day + 1;
        dayEl.textContent = String(day);
      }
      if (!reduced) {
        o.classList.remove(B + '__obj--live');
        void o.offsetWidth;
      }
      o.classList.add(B + '__obj--live');
      setTimeout(() => o.classList.remove(B + '__obj--live'), 1700);
      if (on && ctx && SOUNDS[key]) {
        if (ctx.state === 'suspended') ctx.resume();
        SOUNDS[key](ctx.currentTime + 0.02);
      }
      if (on) found.add(key);
      say();
    };

    objs.forEach((o) => {
      o.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') trigger(o); });
      o.addEventListener('focus', () => trigger(o));
      o.addEventListener('click', () => {
        last.set(o, 0);
        trigger(o);
      });
    });

    if (power) {
      power.addEventListener('click', () => {
        on = !on;
        power.setAttribute('aria-pressed', String(on));
        power.textContent = on ? 'Sound: on' : 'Sound: off';
        if (on) {
          if (!ensure()) { on = false; power.textContent = 'Sound: unavailable'; power.setAttribute('aria-pressed', 'false'); return; }
          startAmbient();
        } else {
          stopAmbient();
        }
        say();
      });
    }
    if (slider) {
      slider.addEventListener('input', () => { if (master) master.gain.value = volume(); });
    }
    say();
  });
})();
