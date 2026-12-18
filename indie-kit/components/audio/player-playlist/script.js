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
  document.querySelectorAll('.ik-player-playlist').forEach((root) => {
    const q = (n) => root.querySelector(`.ik-player-playlist__${n}`);
    const list = q('list'), play = q('play'), time = q('time');
    if (!list || !play) return;
    const ids = (root.dataset.ikTracks || '0,1,2,3').split(',').map(Number).filter((n) => TUNES[n]);
    const synth = makeSynth(ids.map((n) => TUNES[n]));
    const items = synth.tunes.map((tr, i) => {
      const li = document.createElement('li');
      li.className = 'ik-player-playlist__item';
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ik-player-playlist__track';
      const mk = (cls, txt) => { const s = document.createElement('span'); s.className = `ik-player-playlist__${cls}`; s.textContent = txt; return s; };
      const name = mk('name', tr.t);
      name.append(' ', mk('who', `- ${tr.a}`));
      b.append(mk('num', String(i + 1)), name, mk('len', fmt(64 * 30 / tr.b)));
      b.addEventListener('click', () => { synth.load(i); synth.play(); });
      li.appendChild(b);
      list.appendChild(li);
      return li;
    });
    let last = 0, shown = -1;
    const paint = () => {
      if (shown !== synth.index) {
        shown = synth.index;
        items.forEach((li, i) => {
          li.classList.toggle('ik-player-playlist__item--on', i === shown);
          const btn = li.firstChild;
          if (i === shown) btn.setAttribute('aria-current', 'true'); else btn.removeAttribute('aria-current');
          btn.querySelector('.ik-player-playlist__num').dataset.n = '';
        });
        items.forEach((li, i) => { li.querySelector('.ik-player-playlist__num').textContent = i === shown ? '' : String(i + 1); });
      }
      const p = synth.pos();
      // the loop wrapped round: go to the next song like a real tape would
      if (synth.playing && last > synth.dur() - 0.6 && p < 0.6) { synth.load(synth.index + 1); }
      last = p;
      time.textContent = `${fmt(p)} / ${fmt(synth.dur())}`;
      play.innerHTML = synth.playing ? '&#10074;&#10074;' : '&#9654;';
      play.setAttribute('aria-label', synth.playing ? 'Pause' : 'Play');
      root.classList.toggle('ik-player-playlist--playing', synth.playing);
    };
    synth.watch(paint);
    play.addEventListener('click', () => synth.toggle());
    q('next').addEventListener('click', () => { synth.load(synth.index + 1); });
    q('prev').addEventListener('click', () => { synth.load(synth.index - 1); });
    q('volume').addEventListener('input', (e) => synth.volume(e.target.value / 100));
    paint();
  });
})();
