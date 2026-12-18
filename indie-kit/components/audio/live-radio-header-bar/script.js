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
  const STATIONS = [
    { freq: '88.1', name: 'Kettle FM', bpm: 84, wave: 'sine', tune: parseTune('a3:1 c4:.5 e4:.5 a4:1 g4:1 e4:.5 d4:.5 c4:1 e4:1 f3:1 a3:.5 c4:.5 f4:1 e4:1 d4:2 c4:1 r:1') },
    { freq: '94.7', name: 'Moth Radio', bpm: 132, wave: 'sawtooth', tune: parseTune('e4:.5 e4:.5 b4:.5 e5:.5 d5:1 b4:1 g4:.5 g4:.5 d5:.5 g5:.5 e5:1 d5:1 a4:.5 a4:.5 e5:.5 a5:.5 g5:1 e5:1 b4:2') },
    { freq: '101.3', name: 'Late Shift', bpm: 108, wave: 'square', tune: parseTune('d3:1 f3:.5 a3:.5 d4:1 c4:1 bb2:1 d3:.5 f3:.5 bb3:1 a3:1 g2:1 bb2:.5 d3:.5 g3:1 f3:1 a2:2 r:1') },
  ];

  document.querySelectorAll('.ik-live-radio-header-bar').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const lamp = q('.ik-live-radio-header-bar__lamp');
    const lampText = q('[data-role="lamp"]');
    const now = q('[data-role="now"]');
    const tune = q('[data-role="tune"]');
    const vol = q('[data-role="vol"]');
    const play = q('.ik-live-radio-header-bar__play');
    const playLabel = q('[data-role="playlabel"]');
    const needle = q('.ik-live-radio-header-bar__needle');
    const synth = createSynth({ notes: STATIONS[0].tune, bpm: STATIONS[0].bpm, wave: STATIONS[0].wave });
    let live = false;

    const show = () => {
      const s = STATIONS[Number(tune.value)];
      needle.style.setProperty('--ik-pos', String(Number(tune.value) / 2));
      now.textContent = live ? `on air: ${s.freq} \u00b7 ${s.name}` : `tuned to ${s.freq} \u00b7 ${s.name}`;
      lamp.dataset.state = live ? 'on' : 'off';
      lampText.textContent = live ? 'LIVE' : 'OFFLINE';
      play.setAttribute('aria-pressed', String(live));
      playLabel.textContent = live ? 'sign off' : 'go live';
    };
    const pick = () => {
      const s = STATIONS[Number(tune.value)];
      synth.load(s.tune, s.bpm, s.wave);
      if (live && synth.play()) synth.hiss(260);
      show();
    };

    play.addEventListener('click', () => {
      if (!live) {
        const s = STATIONS[Number(tune.value)];
        synth.load(s.tune, s.bpm, s.wave);
        live = synth.play();
        if (live) synth.hiss(300);
      } else {
        live = false;
        synth.stop();
      }
      show();
    });
    tune.addEventListener('input', pick);
    vol.addEventListener('input', () => synth.setVolume(vol.value / 100));
    synth.setVolume(vol.value / 100);
    show();
  });
})();
