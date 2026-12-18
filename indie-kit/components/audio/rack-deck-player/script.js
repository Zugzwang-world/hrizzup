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
  const TRACKS = [
    { title: 'Laundromat After Dark', len: '1:02', bpm: 124, wave: 'square', tune: parseTune('e4:.5 g4:.5 b4:1 a4:.5 g4:.5 e4:1 d4:.5 e4:.5 g4:1 e4:1 e4:.5 g4:.5 b4:1 d5:.5 b4:.5 a4:1 g4:.5 a4:.5 b4:1 g4:1') },
    { title: 'Seven Minutes To Noon', len: '0:58', bpm: 100, wave: 'triangle', tune: parseTune('c4:1 e4:.5 g4:.5 c5:1 b4:1 a4:1 f4:.5 a4:.5 c5:1 g4:2 d4:1 f4:.5 a4:.5 d5:1 c5:1 b4:1 g4:.5 b4:.5 c5:2') },
    { title: 'Moth Parade (instrumental)', len: '1:10', bpm: 140, wave: 'sawtooth', tune: parseTune('a3:.5 c4:.5 e4:.5 a4:.5 g4:1 e4:1 f3:.5 a3:.5 c4:.5 f4:.5 e4:1 c4:1 g3:.5 b3:.5 d4:.5 g4:.5 f4:1 d4:1 e4:2 r:1') },
    { title: 'Bedsit Bossa No. 2', len: '0:49', bpm: 92, wave: 'sine', tune: parseTune('d4:1 f4:.5 a4:.5 d5:1 c5:.5 a4:.5 bb3:1 d4:.5 f4:.5 bb4:1 a4:1 g4:.5 bb4:.5 d5:1 c5:1 a4:2 r:1') },
    { title: 'Night Bus Lullaby', len: '1:05', bpm: 84, wave: 'triangle', tune: parseTune('g4:1 e4:.5 d4:.5 c4:1 e4:1 g4:.5 a4:.5 g4:1 e4:2 f4:1 a4:.5 g4:.5 f4:1 d4:1 e4:.5 d4:.5 c4:1 c4:2') },
    { title: 'Kettle Solo (Live In Kitchen)', len: '0:41', bpm: 150, wave: 'square', tune: parseTune('c5:.5 c5:.5 g4:.5 e4:.5 c5:.5 d5:.5 e5:1 d5:.5 c5:.5 a4:.5 g4:.5 a4:.5 c5:.5 g4:1 c5:.5 e5:.5 g5:1 e5:.5 c5:.5 d5:2') },
  ];

  document.querySelectorAll('.ik-rack-deck-player').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const timeEl = q('[data-role="time"]');
    const titleEl = q('[data-role="title"]');
    const stateEl = q('[data-role="state"]');
    const fill = q('[data-role="fill"]');
    const bar = q('.ik-rack-deck-player__progress');
    const canvas = q('.ik-rack-deck-player__scope');
    const list = q('.ik-rack-deck-player__list');
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const led = getComputedStyle(root).getPropertyValue('--ik-led').trim() || '#6dff8a';
    let cur = 0;
    let raf = 0;

    const synth = createSynth({ notes: TRACKS[0].tune, bpm: TRACKS[0].bpm, wave: TRACKS[0].wave, onLoop: () => setTimeout(() => go(cur + 1, true), 0) });

    const items = TRACKS.map((t, i) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = `<span>${i + 1}.</span><span>${t.title}</span><span class="ik-rack-deck-player__list-len">${t.len}</span>`;
      b.addEventListener('click', () => go(i, true));
      li.appendChild(b);
      list.appendChild(li);
      return li;
    });

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const lv = synth.levels(16);
      ctx.fillStyle = led;
      lv.forEach((v, i) => {
        const bh = Math.max(2, Math.round(v * h));
        ctx.fillRect(i * 7 + 2, h - bh, 5, bh);
      });
      timeEl.textContent = fmtTime(synth.elapsed());
      const pct = Math.round(synth.progress() * 100);
      fill.style.width = `${pct}%`;
      bar.setAttribute('aria-valuenow', String(pct));
    };
    const loop = () => {
      draw();
      if (synth.isPlaying()) raf = requestAnimationFrame(loop);
    };
    const setState = (s) => { stateEl.textContent = s; };

    function go(i, andPlay) {
      cur = (i + TRACKS.length) % TRACKS.length;
      const t = TRACKS[cur];
      synth.load(t.tune, t.bpm, t.wave);
      titleEl.textContent = `${cur + 1}. ${t.title}`;
      items.forEach((li, n) => li.classList.toggle('is-current', n === cur));
      if (andPlay) {
        synth.play();
        setState('playing');
        cancelAnimationFrame(raf);
        loop();
      } else {
        setState('stopped');
        draw();
      }
    }

    root.querySelectorAll('[data-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.act;
        if (act === 'play') {
          if (!synth.isPlaying()) {
            synth.play();
            setState('playing');
            loop();
          }
        } else if (act === 'pause') {
          synth.pause();
          setState('paused');
        } else if (act === 'stop') {
          synth.stop();
          setState('stopped');
          draw();
        } else if (act === 'prev') {
          go(cur - 1, synth.isPlaying());
        } else if (act === 'next') {
          go(cur + 1, synth.isPlaying());
        } else if (act === 'flat') {
          root.querySelectorAll('[data-eq]').forEach((r) => { r.value = 0; synth.setEq(Number(r.dataset.eq), 0); });
        }
      });
    });
    root.querySelectorAll('[data-eq]').forEach((r) => {
      r.addEventListener('input', () => synth.setEq(Number(r.dataset.eq), Number(r.value)));
    });
    q('[data-role="vol"]').addEventListener('input', (e) => synth.setVolume(e.target.value / 100));
    go(0, false);
  });
})();
