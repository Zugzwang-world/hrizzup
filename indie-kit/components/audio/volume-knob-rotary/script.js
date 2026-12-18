(() => {
  'use strict';
  const AC = window.AudioContext || window.webkitAudioContext;
  const KEY = 'ik:volume-knob-rotary';
  const THROW = 135;
  const CHORDS = [[0, 4, 7, 11], [5, 9, 12, 16], [2, 5, 9, 12], [7, 11, 14, 17]];
  const BEAT = 0.5;

  document.querySelectorAll('.ik-volume-knob-rotary').forEach((root) => {
    const q = (s) => root.querySelector('.ik-volume-knob-rotary__' + s);
    if (!AC) return;
    const power = q('power');
    const needle = q('needle');
    const knobs = {};
    let ctx = null, master = null, filter = null, timer = 0, nextTime = 0, beat = 0, on = false;
    const vals = { volume: 4, tone: 7 };
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s) { vals.volume = s.volume; vals.tone = s.tone; }
    } catch (err) { /* ignore */ }

    root.querySelectorAll('.ik-volume-knob-rotary__ticks').forEach((ticks) => {
      for (let i = 0; i <= 10; i += 1) {
        const a = -THROW + (i / 10) * THROW * 2;
        const t = document.createElement('span');
        t.className = 'ik-volume-knob-rotary__tick ik-volume-knob-rotary__tick--major';
        t.style.setProperty('--a', a + 'deg');
        ticks.appendChild(t);
        const n = document.createElement('span');
        n.className = 'ik-volume-knob-rotary__numeral';
        n.style.setProperty('--a', a + 'deg');
        n.textContent = String(i);
        if (i % 2 === 0) ticks.appendChild(n);
      }
    });

    function apply(name) {
      const k = knobs[name];
      const v = vals[name];
      k.el.style.setProperty('--ik-angle', (-THROW + (v / 10) * THROW * 2) + 'deg');
      k.el.setAttribute('aria-valuenow', v.toFixed(1));
      k.el.setAttribute('aria-valuetext', v.toFixed(1) + ' out of 10');
      k.out.textContent = v.toFixed(1);
      k.ticks.forEach((t, i) => t.classList.toggle('ik-volume-knob-rotary__tick--lit', i <= v));
      if (name === 'volume') needle.style.setProperty('--ik-needle', (-50 + (v / 10) * 100) + 'deg');
      if (ctx) {
        if (name === 'volume') master.gain.setTargetAtTime(on ? Math.pow(v / 10, 2) * 0.9 : 0, ctx.currentTime, 0.03);
        else filter.frequency.setTargetAtTime(300 * Math.pow(2, v * 0.7), ctx.currentTime, 0.03);
      }
      try { localStorage.setItem(KEY, JSON.stringify(vals)); } catch (err) { /* ignore */ }
    }
    function set(name, v) { vals[name] = Math.max(0, Math.min(10, Math.round(v * 10) / 10)); apply(name); }

    root.querySelectorAll('[data-name]').forEach((el) => {
      const name = el.dataset.name;
      const dial = el.parentElement;
      knobs[name] = {
        el,
        out: root.querySelector('[data-for="' + name + '"]'),
        ticks: [...dial.querySelectorAll('.ik-volume-knob-rotary__tick')],
      };
      let dragging = false, lastAngle = 0;
      const angleAt = (e) => {
        const r = el.getBoundingClientRect();
        return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
      };
      el.addEventListener('pointerdown', (e) => {
        dragging = true; lastAngle = angleAt(e);
        el.setPointerCapture(e.pointerId);
        el.focus();
      });
      el.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const a = angleAt(e);
        let d = a - lastAngle;
        if (d > 180) d -= 360;
        if (d < -180) d += 360;
        lastAngle = a;
        set(name, vals[name] + (d / (THROW * 2)) * 10);
      });
      const end = () => { dragging = false; };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
      el.addEventListener('wheel', (e) => { e.preventDefault(); set(name, vals[name] + (e.deltaY < 0 ? 0.5 : -0.5)); }, { passive: false });
      el.addEventListener('keydown', (e) => {
        const step = e.shiftKey ? 2 : 0.5;
        if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); set(name, vals[name] + step); }
        else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); set(name, vals[name] - step); }
        else if (e.key === 'Home') { e.preventDefault(); set(name, 0); }
        else if (e.key === 'End') { e.preventDefault(); set(name, 10); }
      });
    });

    function note(f, t, d, v, type) {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(filter); o.start(t); o.stop(t + d + 0.03);
    }
    const hz = (s) => 220 * Math.pow(2, s / 12);
    function schedule() {
      while (nextTime < ctx.currentTime + 0.4) {
        const chord = CHORDS[Math.floor(beat / 8) % 4];
        const i = beat % 8;
        note(hz(chord[i < 4 ? i : 7 - i] + 12), nextTime, BEAT * 2, 0.22, 'sawtooth');
        if (i === 0) { note(hz(chord[0] - 12), nextTime, BEAT * 7, 0.3, 'sine'); note(hz(chord[2]), nextTime, BEAT * 7, 0.1, 'triangle'); }
        nextTime += BEAT; beat += 1;
      }
    }
    power.addEventListener('click', () => {
      on = !on;
      power.setAttribute('aria-pressed', String(on));
      if (on) {
        if (!ctx) {
          ctx = new AC();
          master = ctx.createGain();
          filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.connect(master); master.connect(ctx.destination);
        }
        if (ctx.state === 'suspended') ctx.resume();
        nextTime = ctx.currentTime + 0.05;
        timer = setInterval(schedule, 100);
        schedule();
        apply('volume'); apply('tone');
      } else {
        clearInterval(timer);
        if (master) master.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
      }
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden && on) power.click(); });
    apply('volume'); apply('tone');
    // The needle's small ease is CSS and removed under prefers-reduced-motion.
  });
})();
