(() => {
  'use strict';
  const AC = window.AudioContext || window.webkitAudioContext;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const IS_BLACK = [false, true, false, true, false, false, true, false, true, false, true, false];
  // 25 semitones from the root note (C to C two octaves up). Computer keys by semitone offset:
  const KEYMAP = 'awsedftgyhujkolp;\'' ;
  const DEMO = [[0, 1], [4, 1], [7, 1], [12, 2], [11, 1], [7, 1], [9, 1], [7, 2], [5, 1], [4, 1], [2, 1], [4, 1], [0, 3]];

  document.querySelectorAll('.ik-piano-keys-playable').forEach((root) => {
    const q = (s) => root.querySelector('.ik-piano-keys-playable__' + s);
    if (!AC) return;
    const keysEl = q('keys');
    const note = q('note');
    const octNum = q('octnum');
    const slider = q('slider');
    let ctx = null, master = null, octave = 4, voice = 'piano';
    const down = new Map(); // pointerId -> semitone
    const voices = new Map(); // semitone -> {stop}
    const buttons = [];

    const total = 25;
    let whites = 0;
    for (let s = 0; s < total; s += 1) if (!IS_BLACK[s % 12]) whites += 1;
    keysEl.style.setProperty('--ik-whites', String(whites));

    let wi = 0;
    for (let s = 0; s < total; s += 1) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.semi = String(s);
      const label = NAMES[s % 12] + (4 + Math.floor(s / 12));
      b.setAttribute('aria-label', label);
      const k = KEYMAP[s];
      b.textContent = k ? k.toUpperCase() : '';
      if (IS_BLACK[s % 12]) {
        b.className = 'ik-piano-keys-playable__black';
        b.style.left = (wi / whites * 100) + '%';
        keysEl.appendChild(b);
      } else {
        b.className = 'ik-piano-keys-playable__white';
        keysEl.appendChild(b);
        wi += 1;
      }
      b.tabIndex = IS_BLACK[s % 12] ? -1 : 0;
      buttons.push(b);
    }

    function ensure() {
      if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.gain.value = slider.value / 100; master.connect(ctx.destination); }
      if (ctx.state === 'suspended') ctx.resume();
    }
    const freq = (s) => 261.63 * Math.pow(2, ((octave - 4) * 12 + s) / 12);

    function on(s) {
      if (voices.has(s)) return;
      ensure();
      const t = ctx.currentTime;
      const f = freq(s);
      const g = ctx.createGain();
      const parts = [];
      const add = (type, mult, vol) => {
        const o = ctx.createOscillator(); const og = ctx.createGain();
        o.type = type; o.frequency.value = f * mult; og.gain.value = vol;
        o.connect(og); og.connect(g); o.start(t); parts.push(o);
      };
      let sustain = 0.0001, decay = 1.6, release = 0.3;
      if (voice === 'piano') { add('triangle', 1, 0.7); add('sine', 2, 0.25); add('sine', 3, 0.1); sustain = 0.12; decay = 1.8; release = 0.25; }
      else if (voice === 'organ') { add('sine', 1, 0.5); add('sine', 2, 0.3); add('sine', 4, 0.15); sustain = 0.7; decay = 0.1; release = 0.08; }
      else { add('sine', 1, 0.5); add('sine', 3.01, 0.3); add('sine', 5.4, 0.12); sustain = 0.0002; decay = 2.4; release = 0.4; }
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.5, t + 0.012);
      g.gain.exponentialRampToValueAtTime(Math.max(sustain, 0.0002) * 0.5, t + decay);
      g.connect(master);
      voices.set(s, { g, parts, release });
      mark(s, true);
      note.textContent = NAMES[s % 12] + (octave + Math.floor(s / 12)) + ' (' + Math.round(f) + ' Hz)';
    }
    function off(s) {
      const v = voices.get(s);
      if (!v) return;
      voices.delete(s);
      const t = ctx.currentTime;
      v.g.gain.cancelScheduledValues(t);
      v.g.gain.setValueAtTime(Math.max(v.g.gain.value, 0.0002), t);
      v.g.gain.exponentialRampToValueAtTime(0.0001, t + v.release);
      v.parts.forEach((o) => o.stop(t + v.release + 0.05));
      mark(s, false);
    }
    function mark(s, d) {
      const b = buttons[s];
      b.classList.toggle(b.className.indexOf('black') > -1 ? 'ik-piano-keys-playable__black--down' : 'ik-piano-keys-playable__white--down', d);
    }

    keysEl.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('[data-semi]');
      if (!b) return;
      e.preventDefault();
      const s = Number(b.dataset.semi);
      down.set(e.pointerId, s);
      on(s);
      if (keysEl.setPointerCapture) { try { keysEl.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } }
    });
    keysEl.addEventListener('pointermove', (e) => {
      if (!down.has(e.pointerId)) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const b = el && el.closest && el.closest('[data-semi]');
      if (!b) return;
      const s = Number(b.dataset.semi);
      const prev = down.get(e.pointerId);
      if (s !== prev) { off(prev); down.set(e.pointerId, s); on(s); }
    });
    const release = (e) => { if (down.has(e.pointerId)) { off(down.get(e.pointerId)); down.delete(e.pointerId); } };
    keysEl.addEventListener('pointerup', release);
    keysEl.addEventListener('pointercancel', release);
    keysEl.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && e.target.dataset.semi) { e.preventDefault(); on(Number(e.target.dataset.semi)); }
    });
    keysEl.addEventListener('keyup', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.semi) off(Number(e.target.dataset.semi));
    });

    document.addEventListener('keydown', (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'BUTTON') return;
      const s = KEYMAP.indexOf(e.key.toLowerCase());
      if (s >= 0) { e.preventDefault(); on(s); }
    });
    document.addEventListener('keyup', (e) => { const s = KEYMAP.indexOf(e.key.toLowerCase()); if (s >= 0) off(s); });
    window.addEventListener('blur', () => [...voices.keys()].forEach(off));

    root.querySelectorAll('[data-voice]').forEach((b) => b.addEventListener('click', () => {
      voice = b.dataset.voice;
      root.querySelectorAll('[data-voice]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    }));
    root.querySelectorAll('[data-dir]').forEach((b) => b.addEventListener('click', () => {
      octave = Math.max(2, Math.min(6, octave + Number(b.dataset.dir)));
      octNum.textContent = 'C' + octave;
    }));
    slider.addEventListener('input', () => { if (master) master.gain.value = slider.value / 100; });

    let demoOn = false;
    q('demo').addEventListener('click', () => {
      if (demoOn) return;
      demoOn = true;
      let at = 0;
      DEMO.forEach(([s, beats]) => {
        setTimeout(() => on(s), at);
        setTimeout(() => off(s), at + beats * 300 - 40);
        at += beats * 300;
      });
      setTimeout(() => { demoOn = false; }, at);
    });
    // Key presses are shown instantly; there is no motion beyond a 2px press, removed in CSS for reduced motion.
    if (reduce) root.dataset.ikReduce = 'true';
  });
})();
