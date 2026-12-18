(() => {
  'use strict';
  const NOTE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  const parseTune = (str) => str.trim().split(/\s+/).map((tok) => {
    const parts = tok.split(':');
    const beats = parseFloat(parts[1]) || 1;
    const m = /^([a-g])([#b]?)(\d)$/.exec(parts[0]);
    if (!m) return [null, beats];
    const shift = m[2] === '#' ? 1 : (m[2] === 'b' ? -1 : 0);
    return [12 * (Number(m[3]) + 1) + NOTE[m[1]] + shift, beats];
  });
  const createSynth = (cfg) => {
    let ctx = null;
    let master = null;
    let analyser = null;
    let eq = [];
    let timer = 0;
    let idx = 0;
    let nextT = 0;
    let beatPos = 0;
    let playing = false;
    let vol = cfg.volume == null ? 0.7 : cfg.volume;
    let song = cfg.notes;
    let bpm = cfg.bpm || 110;
    let wave = cfg.wave || 'triangle';
    let total = song.reduce((s, n) => s + n[1], 0);
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const buildMaster = () => {
      master = ctx.createGain();
      master.gain.value = vol * 0.3;
      master.connect(eq[0]);
    };
    const ensure = () => {
      if (ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      const kinds = ['lowshelf', 'peaking', 'highshelf'];
      const freqs = [200, 1000, 3200];
      eq = kinds.map((kind, i) => {
        const f = ctx.createBiquadFilter();
        f.type = kind;
        f.frequency.value = freqs[i];
        f.gain.value = 0;
        return f;
      });
      eq[0].connect(eq[1]);
      eq[1].connect(eq[2]);
      analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      eq[2].connect(analyser);
      analyser.connect(ctx.destination);
      buildMaster();
      return true;
    };
    const tone = (m, t, dur) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = wave;
      o.frequency.value = hz(m);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.8, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.1, dur * 0.95));
      o.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + dur + 0.1);
    };
    const pump = () => {
      if (!ctx) return;
      while (nextT < ctx.currentTime + 0.3) {
        const n = song[idx];
        const d = (n[1] * 60) / bpm;
        if (n[0] !== null) tone(n[0], nextT, d);
        nextT += d;
        beatPos += n[1];
        idx += 1;
        if (idx >= song.length) {
          idx = 0;
          beatPos = 0;
          if (cfg.onLoop) cfg.onLoop();
        }
      }
    };
    const api = {
      play() {
        if (!ensure()) return false;
        ctx.resume();
        if (!playing) {
          playing = true;
          nextT = Math.max(nextT, ctx.currentTime + 0.05);
          timer = setInterval(pump, 80);
        }
        pump();
        return true;
      },
      pause() {
        playing = false;
        clearInterval(timer);
        if (ctx) ctx.suspend();
      },
      stop() {
        api.pause();
        idx = 0;
        beatPos = 0;
        if (ctx) {
          master.disconnect();
          buildMaster();
          nextT = ctx.currentTime;
        }
      },
      load(notes, newBpm, newWave) {
        api.stop();
        song = notes;
        bpm = newBpm || bpm;
        wave = newWave || wave;
        total = song.reduce((s, n) => s + n[1], 0);
      },
      setVolume(v) {
        vol = v;
        if (ctx) master.gain.setTargetAtTime(v * 0.3, ctx.currentTime, 0.02);
      },
      setEq(i, db) { if (eq[i]) eq[i].gain.value = db; },
      isPlaying() { return playing; },
      progress() { return total ? beatPos / total : 0; },
      elapsed() { return (beatPos * 60) / bpm; },
      duration() { return (total * 60) / bpm; },
      levels(n) {
        const out = new Array(n).fill(0);
        if (!ctx || !playing) return out;
        const data = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(data);
        for (let i = 0; i < n; i += 1) out[i] = data[Math.min(data.length - 1, Math.floor((i * data.length) / n) + 1)] / 255;
        return out;
      },
      hiss(ms) {
        if (!ensure()) return;
        const len = Math.floor(ctx.sampleRate * (ms / 1000));
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i += 1) d[i] = (Math.random() * 2 - 1) * 0.5;
        const src = ctx.createBufferSource();
        const g = ctx.createGain();
        src.buffer = buf;
        g.gain.setValueAtTime(0.5, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + ms / 1000);
        src.connect(g);
        g.connect(master);
        src.start();
      },
    };
    return api;
  };
  const fmtTime = (s) => {
    const m = Math.floor(s / 60);
    const r = Math.floor(s % 60);
    return `${m}:${String(r).padStart(2, '0')}`;
  };
  // The timer only drives the clock text and audio notes; nothing animates, so prefers-reduced-motion needs no change here.
  const TUNES = [
    { bpm: 132, wave: 'square', tune: parseTune('a3:.5 c4:.5 e4:.5 a4:.5 g4:.5 e4:.5 c4:.5 e4:.5 f3:.5 a3:.5 c4:.5 f4:.5 e4:.5 c4:.5 a3:.5 c4:.5 g3:.5 b3:.5 d4:.5 g4:.5 f4:.5 d4:.5 b3:.5 d4:.5 e4:2') },
    { bpm: 104, wave: 'sawtooth', tune: parseTune('d4:1 r:.5 d4:.5 f4:1 a4:1 g4:1 r:.5 g4:.5 bb4:1 d5:1 c5:1 a4:1 f4:1 e4:2 r:1') },
    { bpm: 150, wave: 'triangle', tune: parseTune('c5:1 e5:.5 g5:.5 e5:1 c5:1 d5:1 f5:.5 a5:.5 f5:1 d5:1 e5:1 g5:.5 b5:.5 g5:1 e5:1 c5:2 r:1') },
  ];
  let current = null;

  document.querySelectorAll('.ik-midi-box-controls').forEach((root) => {
    const t = TUNES[Number(root.dataset.i) % TUNES.length];
    const state = root.querySelector('.ik-midi-box-controls__state');
    const time = root.querySelector('.ik-midi-box-controls__time');
    const play = root.querySelector('.ik-midi-box-controls__btn--play');
    const pause = root.querySelector('.ik-midi-box-controls__btn--pause');
    const stop = root.querySelector('.ik-midi-box-controls__btn--stop');
    const synth = createSynth({ notes: t.tune, bpm: t.bpm, wave: t.wave, volume: 0.6 });
    let tick = 0;
    const show = (s) => {
      state.textContent = s;
      play.classList.toggle('is-on', s === 'playing');
      pause.classList.toggle('is-on', s === 'paused');
      stop.classList.toggle('is-on', s === 'stopped');
      time.textContent = fmtTime(synth.elapsed());
    };
    const me = {
      pause() {
        synth.pause();
        clearInterval(tick);
        show('paused');
      },
    };
    stop.classList.add('is-on');
    play.addEventListener('click', () => {
      if (synth.isPlaying()) return;
      if (current && current !== me) current.pause();
      if (!synth.play()) return;
      current = me;
      show('playing');
      tick = setInterval(() => { time.textContent = fmtTime(synth.elapsed()); }, 250);
    });
    pause.addEventListener('click', () => { if (synth.isPlaying()) me.pause(); });
    stop.addEventListener('click', () => {
      clearInterval(tick);
      synth.stop();
      show('stopped');
    });
  });
})();
