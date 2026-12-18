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
  const TUNES = [
    { bpm: 76, wave: 'sine', tune: parseTune('d4:1 a4:1 f4:1 a4:1 c4:1 g4:1 e4:1 g4:1 bb3:1 f4:1 d4:1 f4:1 a3:1 e4:2 r:1') },
    { bpm: 138, wave: 'square', tune: parseTune('c5:.5 e5:.5 g5:.5 e5:.5 c5:.5 e5:.5 g5:1 d5:.5 f5:.5 a5:.5 f5:.5 d5:.5 f5:.5 a5:1 e5:.5 g5:.5 c6:1 g5:1') },
    { bpm: 96, wave: 'triangle', tune: parseTune('g3:1 b3:.5 d4:.5 g4:1 f#4:1 e3:1 g3:.5 b3:.5 e4:1 d4:1 c3:1 e3:.5 g3:.5 c4:1 b3:1 d3:2 r:1') },
  ];
  let current = null;

  document.querySelectorAll('.ik-year-archive-release-list').forEach((root) => {
    const players = [...root.querySelectorAll('.ik-year-archive-release-list__rel')].map((rel, i) => {
      const t = TUNES[i % TUNES.length];
      const btn = rel.querySelector('.ik-year-archive-release-list__btn');
      const bar = rel.querySelector('.ik-year-archive-release-list__bar');
      const fill = bar.firstElementChild;
      const time = rel.querySelector('.ik-year-archive-release-list__time');
      const cover = rel.querySelector('.ik-year-archive-release-list__cover');
      const synth = createSynth({ notes: t.tune, bpm: t.bpm, wave: t.wave });
      let tick = 0;
      const paint = () => {
        const pct = Math.round(synth.progress() * 100);
        fill.style.width = `${pct}%`;
        bar.setAttribute('aria-valuenow', String(pct));
        time.textContent = fmtTime(synth.elapsed());
      };
      const player = {
        pause() {
          synth.pause();
          clearInterval(tick);
          btn.classList.remove('is-on');
          btn.innerHTML = '&#9654;&#xFE0E;';
          btn.setAttribute('aria-label', btn.getAttribute('aria-label').replace('Pause', 'Play'));
        },
      };
      btn.addEventListener('click', () => {
        if (synth.isPlaying()) {
          player.pause();
          return;
        }
        if (current && current !== player) current.pause();
        if (!synth.play()) return;
        current = player;
        btn.classList.add('is-on');
        btn.innerHTML = '&#10074;&#10074;';
        btn.setAttribute('aria-label', btn.getAttribute('aria-label').replace('Play', 'Pause'));
        tick = setInterval(paint, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1000 : 200);
      });
      cover.addEventListener('click', () => {
        cover.setAttribute('aria-pressed', String(cover.getAttribute('aria-pressed') !== 'true'));
      });
      return player;
    });
    return players;
  });
})();
