(() => {
  'use strict';
  const AC = window.AudioContext || window.webkitAudioContext;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Each sound is a little recipe: [key, glyph, name, function(ctx, out, t)]
  function osc(ctx, out, type, f0, f1, t, dur, vol) {
    const o = ctx.createOscillator();
    const e = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    e.gain.setValueAtTime(vol, t);
    e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(e);
    e.connect(out);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  function noise(ctx, out, t, dur, vol, freq) {
    const len = Math.floor(ctx.sampleRate * dur);
    const b = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < len; i += 1) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    const e = ctx.createGain();
    s.buffer = b;
    f.type = 'lowpass';
    f.frequency.setValueAtTime(freq, t);
    f.frequency.exponentialRampToValueAtTime(100, t + dur);
    e.gain.setValueAtTime(vol, t);
    e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(e);
    e.connect(out);
    s.start(t);
  }
  const SOUNDS = [
    ['1', '\u2B06', 'HOP', (c, o, t) => osc(c, o, 'square', 260, 700, t, 0.16, 0.3)],
    ['2', '\u25CF', 'COIN', (c, o, t) => { osc(c, o, 'square', 988, 988, t, 0.07, 0.25); osc(c, o, 'square', 1319, 1319, t + 0.07, 0.3, 0.25); }],
    ['3', '\u26A1', 'ZAP', (c, o, t) => osc(c, o, 'sawtooth', 1800, 90, t, 0.28, 0.25)],
    ['4', '\u2739', 'BOOM', (c, o, t) => { noise(c, o, t, 0.7, 0.9, 2500); osc(c, o, 'sine', 120, 30, t, 0.5, 0.8); }],
    ['q', '\u266A', 'DING', (c, o, t) => { osc(c, o, 'sine', 1568, 1568, t, 0.8, 0.4); osc(c, o, 'sine', 2349, 2349, t, 0.5, 0.15); }],
    ['w', '\u2665', 'HEAL', (c, o, t) => [523, 659, 784, 1047].forEach((f, i) => osc(c, o, 'triangle', f, f, t + i * 0.07, 0.18, 0.3))],
    ['e', '\u2620', 'OOPS', (c, o, t) => { osc(c, o, 'square', 400, 380, t, 0.14, 0.25); osc(c, o, 'square', 300, 100, t + 0.15, 0.4, 0.25); }],
    ['r', '\u2605', 'LEVEL UP', (c, o, t) => [392, 494, 587, 784].forEach((f, i) => osc(c, o, 'square', f, f, t + i * 0.09, 0.14, 0.2))],
    ['a', '\u2248', 'WOBBLE', (c, o, t) => { const l = c.createOscillator(); const lg = c.createGain(); const m = c.createOscillator(); const e = c.createGain(); l.frequency.value = 9; lg.gain.value = 90; m.type = 'sawtooth'; m.frequency.value = 150; l.connect(lg); lg.connect(m.frequency); e.gain.setValueAtTime(0.3, t); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.7); m.connect(e); e.connect(o); l.start(t); m.start(t); l.stop(t + 0.72); m.stop(t + 0.72); }],
    ['s', '\u2022', 'BLOOP', (c, o, t) => osc(c, o, 'sine', 180, 900, t, 0.12, 0.6)],
    ['d', '\u2736', 'SPARKLE', (c, o, t) => { for (let i = 0; i < 7; i += 1) osc(c, o, 'sine', 2000 + Math.random() * 2500, 1500, t + i * 0.05, 0.12, 0.15); }],
    ['f', '\u2744', 'SWOOSH', (c, o, t) => noise(c, o, t, 0.45, 0.5, 6000)],
  ];

  document.querySelectorAll('.ik-soundboard-buttons').forEach((root) => {
    const q = (s) => root.querySelector('.ik-soundboard-buttons__' + s);
    const grid = q('grid');
    const lcd = q('lcd');
    const slider = q('slider');
    let ctx = null, master = null;
    const pads = new Map();

    function ensure() {
      if (!AC) return false;
      if (!ctx) {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = slider.value / 100;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    function play(i) {
      if (!ensure()) return;
      SOUNDS[i][3](ctx, master, ctx.currentTime + 0.01);
      lcd.textContent = 'PLAYED: ' + SOUNDS[i][2];
      const pad = pads.get(i);
      if (pad && !reduce) {
        pad.classList.add('ik-soundboard-buttons__pad--hit');
        setTimeout(() => pad.classList.remove('ik-soundboard-buttons__pad--hit'), 130);
      }
    }

    SOUNDS.forEach((s, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ik-soundboard-buttons__pad';
      b.innerHTML = '<span class="ik-soundboard-buttons__key"></span><span class="ik-soundboard-buttons__glyph"></span><span class="ik-soundboard-buttons__name"></span>';
      b.children[0].textContent = s[0].toUpperCase();
      b.children[1].textContent = s[1];
      b.children[2].textContent = s[2];
      b.setAttribute('aria-label', s[2] + ' (key ' + s[0].toUpperCase() + ')');
      b.addEventListener('click', () => play(i));
      grid.appendChild(b);
      pads.set(i, b);
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const tag = (ev.target && ev.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const i = SOUNDS.findIndex((s) => s[0] === ev.key.toLowerCase());
      if (i >= 0) { ev.preventDefault(); play(i); }
    });
    slider.addEventListener('input', () => { if (master) master.gain.value = slider.value / 100; });
    q('reset').addEventListener('click', () => {
      if (ctx) { ctx.close(); ctx = null; master = null; }
      lcd.textContent = 'ALL QUIET. READY.';
    });
  });
})();
