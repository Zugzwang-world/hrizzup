(() => {
  'use strict';
  const P = 'ik-illustrated-room-hotspots';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const SECTIONS = {
    door: ['the door', 'step back outside to the garden path.'],
    clock: ['the clock', 'opening hours: awake from ten, asleep by midnight, probably.'],
    note: ['the sticky note', 'my to-do list. item one: finish the to-do list.'],
    boat: ['the toy boat', 'travel diary: three ferries, one lost hat.'],
    drawer: ['the chest of drawers', 'the archive. old pages, neatly folded.'],
    pc: ['the computer', 'web toys, tiny games and things that blink.'],
    tablet: ['the drawing tablet', 'art: sketches, doodles, one very smug cat.'],
    vent: ['the air vent', "secrets. you weren't supposed to look in here."],
    piano: ['the piano', 'music i have made, mostly in the key of "oops".'],
    player: ['the music player', 'playlists for rainy trains and tidying up.']
  };

  document.querySelectorAll('.' + P).forEach((root) => {
    const views = new Map([...root.querySelectorAll('[data-ik-view]')].map((v) => [v.dataset.ikView, v]));
    const caption = root.querySelector('[data-ik-caption]');
    const soundBtn = root.querySelector('[data-ik-sound]');
    const spots = [...root.querySelectorAll('[data-ik-spot]')];
    let ctx = null;
    let master = null;
    let ambient = null;
    let soundOn = false;
    const lastHover = {};
    let oopsTimer = 0;

    // ---- tiny synth ----
    const noiseBuf = () => {
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i += 1) {
        last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
        d[i] = last * 3.5;
      }
      return buf;
    };
    let nbuf = null;
    const tone = (freq, at, dur, type, vol, to) => {
      const t = ctx.currentTime + at;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.3, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + dur + 0.05);
    };
    const hiss = (at, dur, kind, f0, f1, vol) => {
      const t = ctx.currentTime + at;
      const s = ctx.createBufferSource();
      s.buffer = nbuf;
      const f = ctx.createBiquadFilter();
      f.type = kind;
      f.frequency.setValueAtTime(f0, t);
      f.frequency.exponentialRampToValueAtTime(f1, t + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f);
      f.connect(g);
      g.connect(master);
      s.start(t);
      s.stop(t + dur + 0.05);
    };
    const SOUNDS = {
      door: () => { tone(120, 0, 0.9, 'sawtooth', 0.07, 78); tone(240, 0.05, 0.8, 'square', 0.02, 150); },
      clock: () => { tone(1700, 0, 0.05, 'square', 0.08); tone(1250, 0.45, 0.05, 'square', 0.08); },
      note: () => { hiss(0, 0.18, 'highpass', 2500, 5000, 0.5); hiss(0.2, 0.15, 'highpass', 3000, 6000, 0.4); },
      boat: () => { tone(196, 0, 1.1, 'triangle', 0.25, 180); tone(98, 0, 1.1, 'sine', 0.3, 90); },
      drawer: () => { hiss(0, 0.4, 'lowpass', 900, 200, 0.9); tone(70, 0.38, 0.15, 'sine', 0.4, 50); },
      pc: () => { tone(330, 0, 0.18, 'square', 0.06); tone(494, 0.2, 0.18, 'square', 0.06); tone(660, 0.4, 0.4, 'square', 0.06); tone(880, 0.4, 0.5, 'triangle', 0.1); },
      tablet: () => { tone(900, 0, 0.08, 'sine', 0.2, 1300); tone(1300, 0.1, 0.08, 'sine', 0.2, 900); },
      vent: () => { hiss(0, 0.9, 'bandpass', 300, 1100, 0.8); },
      piano: () => { [262, 330, 392, 523].forEach((f, i) => { tone(f, i * 0.1, 1.1, 'triangle', 0.22); tone(f * 2, i * 0.1, 0.5, 'sine', 0.05); }); },
      player: () => { tone(660, 0, 0.12, 'sine', 0.2); tone(784, 0.12, 0.12, 'sine', 0.2); tone(988, 0.24, 0.3, 'sine', 0.2); }
    };
    const play = (name) => {
      if (!soundOn || !ctx || !SOUNDS[name]) return;
      SOUNDS[name]();
    };
    const startAmbient = () => {
      if (ambient) return;
      ambient = ctx.createBufferSource();
      ambient.buffer = nbuf;
      ambient.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 240;
      const g = ctx.createGain();
      g.gain.value = 0.05;
      ambient.connect(f);
      f.connect(g);
      g.connect(master);
      ambient.start();
    };
    const stopAmbient = () => {
      if (!ambient) return;
      try { ambient.stop(); } catch (err) { /* already stopped */ }
      ambient = null;
    };
    const setSound = (on) => {
      if (on) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!ctx) {
          ctx = new AC();
          master = ctx.createGain();
          master.gain.value = 0.35;
          master.connect(ctx.destination);
          nbuf = noiseBuf();
        }
        if (ctx.state === 'suspended') ctx.resume();
        soundOn = true;
        startAmbient();
      } else {
        soundOn = false;
        stopAmbient();
      }
      if (soundBtn) {
        soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
        soundBtn.textContent = 'sound: ' + (soundOn ? 'on' : 'off');
      }
    };
    if (soundBtn) soundBtn.addEventListener('click', () => setSound(!soundOn));
    document.addEventListener('visibilitychange', () => { if (document.hidden && soundOn) setSound(false); });

    // ---- views and tipping over ----
    const oops = () => {
      root.classList.remove('is-oops');
      void root.offsetWidth;
      root.classList.add('is-oops');
      clearTimeout(oopsTimer);
      oopsTimer = setTimeout(() => root.classList.remove('is-oops'), reduce.matches ? 900 : 2800);
    };
    const show = (name, withOops) => {
      views.forEach((v, k) => { v.hidden = k !== name; });
      if (name === 'room' && withOops) oops();
    };
    root.querySelectorAll('[data-ik-go]').forEach((el) => {
      const go = (e) => { e.preventDefault(); show(el.dataset.ikGo, true); };
      el.addEventListener('click', go);
    });
    const knock = root.querySelector('[data-ik-oops]');
    if (knock) knock.addEventListener('click', () => { oops(); if (soundOn) { play('drawer'); setTimeout(() => play('piano'), 500); } });
    show(root.dataset.ikStart === 'entry' ? 'entry' : 'room', false);

    // ---- hotspots ----
    const describe = (name) => {
      const info = SECTIONS[name];
      if (!caption || !info) return;
      caption.innerHTML = '';
      const b = document.createElement('b');
      b.textContent = info[0] + ': ';
      caption.append(b, document.createTextNode(info[1]));
    };
    spots.forEach((spot) => {
      const name = spot.dataset.ikSpot;
      const hover = () => {
        describe(name);
        const now = Date.now();
        if (now - (lastHover[name] || 0) > 700) { lastHover[name] = now; play(name); }
      };
      spot.addEventListener('mouseenter', hover);
      spot.addEventListener('focus', hover);
      spot.addEventListener('click', (e) => {
        e.preventDefault();
        if (name === 'door') { play('door'); show('entry', false); return; }
        spots.forEach((s) => s.classList.toggle('is-picked', s === spot));
        describe(name);
        play(name);
      });
      spot.addEventListener('keydown', (e) => {
        if (e.key === ' ') { e.preventDefault(); spot.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); }
        if (e.key === 'Enter') { e.preventDefault(); spot.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); }
      });
    });

    // ---- clock follows real time ----
    const hands = { h: root.querySelector('[data-ik-hand="h"]'), m: root.querySelector('[data-ik-hand="m"]') };
    const tick = () => {
      const d = new Date();
      const m = d.getMinutes();
      const h = (d.getHours() % 12) + m / 60;
      if (hands.h) hands.h.setAttribute('transform', 'rotate(' + (h * 30).toFixed(1) + ' 265 95)');
      if (hands.m) hands.m.setAttribute('transform', 'rotate(' + (m * 6) + ' 265 95)');
    };
    tick();
    setInterval(() => { if (!document.hidden) tick(); }, 30000);
  });
})();
