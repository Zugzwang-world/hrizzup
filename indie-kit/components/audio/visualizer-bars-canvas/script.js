(() => {
  'use strict';
  /* ---- tiny WebAudio melody engine: no files, starts only after a click ---- */
  const SCALES = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], pen: [0, 2, 4, 7, 9] };
  // t title, a artist, b bpm (eighth-note steps), r root midi, s scale, p 16-step pattern (digits = scale degrees),
  // c chord offsets (one per bar, 4 bars), w oscillator, g gain, d drums
  const TUNES = [
    { t: 'Lamplight on the Stairs', a: 'Moth & Maple', b: 96, r: 60, s: 'maj', p: '0.2.4.2.5.4.2.0.', c: [0, 3, 4, 0], w: 'triangle', g: 0.3 },
    { t: 'Dial-Up Lullaby', a: 'The Modem Choir', b: 124, r: 57, s: 'min', p: '0.02.47.4.2.0.2.', c: [0, 5, 3, 4], w: 'square', g: 0.1, d: 1 },
    { t: 'Seaside Arcade Rain', a: 'Pocket Tide', b: 132, r: 62, s: 'pen', p: '04.24.74.2.47.2.', c: [0, 2, 3, 1], w: 'square', g: 0.1, d: 1 },
    { t: 'Cassette Sunday', a: 'Wren Halloran', b: 84, r: 55, s: 'maj', p: '2.4.5.4.2.0...4.', c: [0, 4, 5, 3], w: 'triangle', g: 0.32 },
    { t: 'Neon Fog Procession', a: 'Ghostwriter Ltd.', b: 108, r: 52, s: 'min', p: '0.3.5.3.7.5.3.2.', c: [0, 2, 5, 4], w: 'sawtooth', g: 0.07, d: 1 },
    { t: 'Radiator Hymn', a: 'Aunt Pilot', b: 100, r: 58, s: 'maj', p: '4.2.0.2.4.4.4...', c: [0, 5, 3, 0], w: 'square', g: 0.09 },
    { t: 'Seven Minutes in Gravity', a: 'Orbit Pudding', b: 116, r: 64, s: 'pen', p: '0.2.4.7.9.7.4.2.', c: [0, 3, 1, 2], w: 'sine', g: 0.34, d: 1 },
    { t: 'Paper Boats, Slow', a: 'The Quiet Hours Club', b: 72, r: 53, s: 'min', p: '0...2...4.2.0...', c: [0, 3, 4, 2], w: 'sine', g: 0.36 }
  ];
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  const makeSynth = (list) => {
    const AC = window.AudioContext || window.webkitAudioContext;
    const me = { index: 0, playing: false, tunes: list, cache: [] };
    const watchers = [];
    let ctx = null, bus, master, an, noise, timer = 0, raf = 0, step = 0, next = 0, t0 = 0, vol = 0.7, pend = null;
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const sd = () => 60 / list[me.index].b / 2;
    const build = () => {
      const tr = list[me.index], sc = SCALES[tr.s], out = [];
      tr.c.forEach((c) => [...tr.p].forEach((ch) => {
        if (ch === '.') { out.push(0); return; }
        const i = Number(ch) + c;
        out.push(tr.r + sc[i % sc.length] + 12 * Math.floor(i / sc.length));
      }));
      me.cache = out;
    };
    const tone = (m, t, d, type, g) => {
      const o = ctx.createOscillator(), e = ctx.createGain();
      o.type = type; o.frequency.value = hz(m);
      e.gain.setValueAtTime(0.0001, t);
      e.gain.exponentialRampToValueAtTime(g, t + 0.012);
      e.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(e); e.connect(bus); o.start(t); o.stop(t + d + 0.03);
    };
    const kick = (t) => {
      const o = ctx.createOscillator(), e = ctx.createGain();
      o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
      e.gain.setValueAtTime(0.55, t); e.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
      o.connect(e); e.connect(bus); o.start(t); o.stop(t + 0.2);
    };
    const hat = (t) => {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), e = ctx.createGain();
      s.buffer = noise; f.type = 'highpass'; f.frequency.value = 7000;
      e.gain.setValueAtTime(0.1, t); e.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      s.connect(f); f.connect(e); e.connect(bus); s.start(t); s.stop(t + 0.07);
    };
    const sched = () => {
      const tr = list[me.index], sc = SCALES[tr.s], len = me.cache.length, d = sd();
      while (next < ctx.currentTime + 0.2) {
        const k = step % len, n = me.cache[k];
        if (n) tone(n, next, d * 1.7, tr.w, tr.g);
        if (k % 4 === 0) tone(tr.r - 24 + sc[tr.c[k >> 4] % sc.length], next, d * 3.6, 'triangle', 0.3);
        if (tr.d) { if (k % 4 === 0) kick(next); if (k % 2 === 1) hat(next); }
        next += d; step += 1;
      }
    };
    const frame = () => {
      watchers.forEach((fn) => fn());
      raf = me.playing ? requestAnimationFrame(frame) : 0;
    };
    const init = () => {
      if (ctx || !AC) return;
      ctx = new AC();
      bus = ctx.createGain(); master = ctx.createGain(); an = ctx.createAnalyser();
      an.fftSize = 1024; an.smoothingTimeConstant = 0.72;
      master.gain.value = vol * vol * 0.9;
      bus.connect(an); bus.connect(master); master.connect(ctx.destination);
      noise = ctx.createBuffer(1, 4410, ctx.sampleRate);
      const ch = noise.getChannelData(0);
      for (let i = 0; i < ch.length; i += 1) ch[i] = Math.random() * 2 - 1;
      next = ctx.currentTime + 0.05; t0 = next;
      if (pend !== null) { me.seek(pend); pend = null; }
    };
    me.dur = () => me.cache.length * sd();
    me.pos = () => {
      if (!ctx) return pend === null ? 0 : pend * me.dur();
      const d = me.dur();
      return Math.max(0, ctx.currentTime - t0) % d;
    };
    me.seek = (frac) => {
      if (!ctx) { pend = frac; return; }
      step = Math.round(frac * me.cache.length) % me.cache.length;
      next = ctx.currentTime + 0.05; t0 = next - frac * me.dur();
    };
    me.load = (i) => {
      me.index = (i + list.length) % list.length; pend = null; build(); step = 0;
      if (ctx) { next = ctx.currentTime + 0.05; t0 = next; }
      watchers.forEach((fn) => fn());
    };
    me.play = () => {
      if (!AC) return;
      init();
      if (ctx.state === 'suspended') ctx.resume();
      if (!me.playing) { me.playing = true; timer = setInterval(sched, 40); sched(); if (!raf) frame(); }
    };
    me.pause = () => {
      if (!me.playing) return;
      me.playing = false; clearInterval(timer);
      if (ctx) ctx.suspend();
      watchers.forEach((fn) => fn());
    };
    me.toggle = () => { if (me.playing) me.pause(); else me.play(); };
    me.volume = (v) => { vol = v; if (master) master.gain.setTargetAtTime(v * v * 0.9, ctx.currentTime, 0.02); };
    me.duck = (g) => { if (bus) bus.gain.setTargetAtTime(g, ctx.currentTime, 0.05); };
    me.audio = () => { init(); return ctx ? { ctx, out: master } : null; };
    me.watch = (fn) => { watchers.push(fn); };
    me.levels = (n) => {
      const out = new Array(n).fill(0);
      if (!an || !me.playing) return out;
      const data = new Uint8Array(an.frequencyBinCount);
      an.getByteFrequencyData(data);
      for (let b = 0; b < n; b += 1) {
        const lo = Math.floor(Math.pow(b / n, 1.7) * 70) + 1, hi = Math.max(lo + 1, Math.floor(Math.pow((b + 1) / n, 1.7) * 70) + 2);
        let s = 0;
        for (let k = lo; k < hi; k += 1) s += data[k];
        out[b] = Math.min(1, (s / (hi - lo) / 255) * 1.5);
      }
      return out;
    };
    me.load(0);
    return me;
  };
  /* ---- end engine ---- */
  const MODES = ['BARS', 'MIRROR', 'PEAKS'];

  document.querySelectorAll('.ik-visualizer-bars-canvas').forEach((root) => {
    const q = (n) => root.querySelector(`.ik-visualizer-bars-canvas__${n}`);
    const canvas = q('canvas'), play = q('play');
    if (!canvas || !play || !canvas.getContext) return;
    const g = canvas.getContext('2d');
    const ids = (root.dataset.ikTracks || '0,1,2').split(',').map(Number).filter((n) => TUNES[n]);
    const synth = makeSynth(ids.map((n) => TUNES[n]));
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const n = Math.max(8, Math.min(64, Number(root.dataset.ikBars) || 32));
    const level = new Array(n).fill(0), peak = new Array(n).fill(0);
    let mode = 0, stamp = 0, settling = 0, shown = -1, W = 0, H = 0, dpr = 1;
    const css = (name) => getComputedStyle(root).getPropertyValue(name).trim();

    const fit = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(60, Math.round(canvas.clientWidth * dpr));
      H = Math.max(40, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    };
    const colour = (t, low, mid, high) => (t < 0.55 ? low : t < 0.82 ? mid : high);

    const draw = () => {
      fit();
      const low = css('--ik-bar-low'), mid = css('--ik-bar-mid'), high = css('--ik-bar-high'), ghost = css('--ik-ghost'), cap = css('--ik-peak');
      g.clearRect(0, 0, W, H);
      const gap = Math.max(2, Math.round(2 * dpr)), bw = (W - gap * (n + 1)) / n;
      const seg = Math.max(4, Math.round(5 * dpr)), sgap = Math.max(1, Math.round(dpr));
      const top = 22 * dpr, floor = H - 6 * dpr, rows = Math.floor((floor - top) / (seg + sgap));
      const mirror = MODES[mode] === 'MIRROR', half = Math.floor(rows / 2);
      // attract mode: while silent, a frozen skyline in dim segments and a PRESS START sign
      const idle = !synth.playing && level.every((v) => v < 0.01) && peak.every((v) => v < 0.01);
      for (let b = 0; b < n; b += 1) {
        if (idle) {
          const u = b / (n - 1);
          const h = 0.12 + 0.55 * Math.exp(-Math.pow((u - 0.18) / 0.16, 2)) + 0.3 * Math.exp(-Math.pow((u - 0.62) / 0.12, 2)) + 0.06 * ((b * 7) % 5) / 4;
          const x = gap + b * (bw + gap);
          for (let r = 0; r < rows; r += 1) {
            const t = r / rows, y = floor - (r + 1) * (seg + sgap);
            g.fillStyle = r < h * rows ? colour(t, low, mid, high) : ghost;
            g.globalAlpha = r < h * rows ? 0.28 : 1;
            g.fillRect(x, y, bw, seg);
          }
          g.globalAlpha = 1;
          continue;
        }
        const x = gap + b * (bw + gap);
        for (let r = 0; r < rows; r += 1) {
          let t, lit;
          if (mirror) {
            const d = Math.abs(r - (rows - 1) / 2) / half;
            t = d; lit = d <= level[b] * 1.02;
          } else {
            t = r / rows; lit = r < level[b] * rows;
          }
          const y = mirror ? top + r * (seg + sgap) : floor - (r + 1) * (seg + sgap);
          const peaked = !mirror && Math.abs(r - Math.floor(peak[b] * rows)) < 1 && peak[b] > 0.02;
          if (MODES[mode] === 'PEAKS' && !peaked) { g.fillStyle = ghost; }
          else g.fillStyle = peaked ? cap : lit ? colour(t, low, mid, high) : ghost;
          g.fillRect(x, y, bw, seg);
        }
      }
      if (idle) {
        const fs = Math.round(Math.min(W / 11, H / 5));
        g.font = `${fs}px ${css('--ik-font') || 'sans-serif'}`;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.lineWidth = Math.max(3, fs / 7); g.strokeStyle = '#000';
        g.strokeText('PRESS START', W / 2, H * 0.48);
        g.fillStyle = cap; g.fillText('PRESS START', W / 2, H * 0.48);
        g.font = `bold ${Math.round(fs / 3.2)}px ${css('--ik-mono') || 'monospace'}`;
        g.lineWidth = Math.max(2, fs / 14);
        const sub = `1 CREDIT \u00b7 ${synth.tunes.length} TRACKS \u00b7 ${MODES.length} MODES`;
        g.strokeText(sub, W / 2, H * 0.48 + fs * 0.85);
        g.fillStyle = mid; g.fillText(sub, W / 2, H * 0.48 + fs * 0.85);
      }
    };
    const step = (lv) => {
      let alive = false;
      for (let b = 0; b < n; b += 1) {
        level[b] = Math.max(lv ? lv[b] : 0, level[b] - 0.05);
        peak[b] = Math.max(level[b], peak[b] - 0.012);
        if (level[b] > 0.01 || peak[b] > 0.01) alive = true;
      }
      return alive;
    };
    const settle = () => {
      settling = 0;
      if (synth.playing) return;
      const alive = step(null);
      draw();
      if (alive) settling = requestAnimationFrame(settle);
    };
    const paint = () => {
      if (shown !== synth.index) {
        shown = synth.index;
        q('title').textContent = `${synth.tunes[shown].t} \u2014 ${synth.tunes[shown].a}`;
        q('track').textContent = `TRACK ${shown + 1}`;
      }
      q('time').textContent = fmt(synth.pos());
      play.setAttribute('aria-pressed', String(synth.playing));
      play.firstElementChild.textContent = synth.playing ? 'PAUSE' : 'START';
      if (!synth.playing) {
        if (calm.matches) { level.fill(0); peak.fill(0); draw(); }
        else if (!settling) settling = requestAnimationFrame(settle);
        return;
      }
      const now = performance.now();
      if (calm.matches && now - stamp < 250) return;
      stamp = now;
      const lv = synth.levels(n);
      step(lv);
      draw();
    };
    synth.watch(paint);
    play.addEventListener('click', () => synth.toggle());
    q('next').addEventListener('click', () => synth.load(synth.index + 1));
    q('prev').addEventListener('click', () => synth.load(synth.index - 1));
    q('mode').addEventListener('click', (e) => {
      mode = (mode + 1) % MODES.length;
      e.currentTarget.firstElementChild.textContent = `MODE: ${MODES[mode]}`;
      draw();
    });
    q('volume').addEventListener('input', (e) => synth.volume(e.target.value / 100));
    if (window.ResizeObserver) new ResizeObserver(() => draw()).observe(canvas);
    paint();
    draw();
  });
})();
