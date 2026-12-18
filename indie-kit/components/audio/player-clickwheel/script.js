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
  document.querySelectorAll('.ik-player-clickwheel').forEach((root) => {
    const q = (n) => root.querySelector(`.ik-player-clickwheel__${n}`);
    const body = q('body'), heading = q('heading'), state = q('state'), wheel = q('wheel');
    if (!body || !wheel) return;
    const ids = (root.dataset.ikTracks || '0,1,2').split(',').map(Number).filter((n) => TUNES[n]);
    const synth = makeSynth(ids.map((n) => TUNES[n]));
    const MAIN = ['Now Playing', 'Songs', 'Shuffle Songs', 'Backlight'];
    const sel = { main: 0, songs: 0 };
    let view = 'main', vol = 0.7, volTimer = 0, np = null;
    const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = `ik-player-clickwheel__${cls}`; if (txt !== undefined) e.textContent = txt; return e; };

    const list = (items, at) => {
      const start = Math.max(0, Math.min(at - 2, items.length - 5));
      items.slice(start, start + 5).forEach((label, k) => {
        const row = el('div', `row${start + k === at ? ' ik-player-clickwheel__row--sel' : ''}`);
        row.className = `ik-player-clickwheel__row${start + k === at ? ' ik-player-clickwheel__row--sel' : ''}`;
        row.append(el('span', '', label), el('span', '', '\u25b8'));
        body.appendChild(row);
      });
    };
    const render = () => {
      body.replaceChildren();
      np = null;
      heading.textContent = { main: 'Pebble', songs: 'Songs', now: 'Now Playing' }[view];
      if (view === 'main') list(MAIN, sel.main);
      if (view === 'songs') list(synth.tunes.map((t) => t.t), sel.songs);
      if (view === 'now') {
        const tr = synth.tunes[synth.index];
        const box = el('div', 'np');
        const fill = el('div', 'fill'), track = el('div', 'track'), num = el('span', 'num', '0:00');
        track.appendChild(fill);
        const meter = el('div', 'meter');
        meter.append(track, num);
        box.append(el('span', 'art'), el('b', '', tr.t), el('i', '', tr.a), el('i', '', `${synth.index + 1} of ${synth.tunes.length}`), meter);
        body.appendChild(box);
        np = { fill, num };
      }
      paint();
    };
    function paint() {
      state.innerHTML = synth.playing ? '&#9654;' : '&#10074;&#10074;';
      if (np) {
        if (volTimer) { np.fill.style.width = `${vol * 100}%`; np.num.textContent = 'vol'; }
        else { np.fill.style.width = `${(synth.pos() / synth.dur()) * 100}%`; np.num.textContent = fmt(synth.pos()); }
      }
    }
    const scroll = (dir) => {
      if (view === 'now') {
        vol = Math.max(0, Math.min(1, vol + dir * 0.05));
        synth.volume(vol);
        clearTimeout(volTimer);
        volTimer = setTimeout(() => { volTimer = 0; paint(); }, 1500);
        paint();
        return;
      }
      const n = view === 'main' ? MAIN.length : synth.tunes.length;
      sel[view] = Math.max(0, Math.min(n - 1, sel[view] + dir));
      render();
    };
    const choose = () => {
      if (view === 'main') {
        if (sel.main === 0) view = 'now';
        else if (sel.main === 1) { view = 'songs'; sel.songs = synth.index; }
        else if (sel.main === 2) { synth.load(Math.floor(Math.random() * synth.tunes.length)); synth.play(); view = 'now'; }
        else root.classList.toggle('ik-player-clickwheel--dim');
      } else if (view === 'songs') { synth.load(sel.songs); synth.play(); view = 'now'; }
      render();
    };
    synth.watch(paint);

    // dragging round the ring turns the wheel: one step per 30 degrees
    let last = null, acc = 0, moved = false;
    const angle = (e) => { const r = wheel.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
    wheel.addEventListener('pointerdown', (e) => { last = angle(e); acc = 0; moved = false; });
    wheel.addEventListener('pointermove', (e) => {
      if (last === null) return;
      const a = angle(e);
      let d = a - last;
      if (d > 180) d -= 360;
      if (d < -180) d += 360;
      last = a; acc += d;
      if (Math.abs(acc) > 8 && !moved) { moved = true; wheel.setPointerCapture(e.pointerId); }
      while (Math.abs(acc) >= 30) { scroll(acc > 0 ? 1 : -1); acc -= acc > 0 ? 30 : -30; }
    });
    const end = () => { last = null; };
    wheel.addEventListener('pointerup', end);
    wheel.addEventListener('pointercancel', end);
    wheel.addEventListener('click', (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    wheel.addEventListener('wheel', (e) => { e.preventDefault(); scroll(e.deltaY > 0 ? 1 : -1); }, { passive: false });
    wheel.addEventListener('keydown', (e) => {
      if (e.target !== wheel) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); scroll(1); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); scroll(-1); }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); }
      if (e.key === 'Escape') { view = view === 'now' ? 'songs' : 'main'; render(); }
    });
    q('ok').addEventListener('click', choose);
    q('menu').addEventListener('click', () => { view = view === 'now' ? 'songs' : 'main'; render(); });
    q('pp').addEventListener('click', () => { synth.toggle(); paint(); });
    q('fwd').addEventListener('click', () => { synth.load(synth.index + 1); sel.songs = synth.index; render(); });
    q('back').addEventListener('click', () => { synth.load(synth.index - 1); sel.songs = synth.index; render(); });
    synth.volume(vol);
    render();
  });
})();
