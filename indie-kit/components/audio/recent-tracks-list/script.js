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
  const ago = (ms) => {
    const m = Math.floor(ms / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m} min ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} hr ago`;
    const d = Math.floor(h / 24);
    return d === 1 ? 'yesterday' : `${d} days ago`;
  };

  document.querySelectorAll('.ik-recent-tracks-list').forEach((root) => {
    const q = (n) => root.querySelector(`.ik-recent-tracks-list__${n}`);
    const list = q('list'), nowText = q('nowtext'), barBox = q('bars');
    if (!list || !nowText) return;
    const ids = (root.dataset.ikTracks || '0,1,2,3').split(',').map(Number).filter((n) => TUNES[n]);
    const synth = makeSynth(ids.map((n) => TUNES[n]));
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const max = Number(root.dataset.ikMax) || 7;
    // data-ik-seed="track:minutes-ago,..." fills the history on load
    const entries = (root.dataset.ikSeed || '').split(',').map((s) => {
      const [i, m] = s.split(':').map(Number);
      return { i, at: Date.now() - m * 60000 };
    }).filter((e) => synth.tunes[e.i]);
    const bars = Array.from({ length: 5 }, () => {
      const b = document.createElement('span');
      b.className = 'ik-recent-tracks-list__bar';
      barBox.appendChild(b);
      return b;
    });
    let armed = true, lastIdx = -1, stamp = 0;

    const render = (fresh) => {
      list.replaceChildren();
      entries.slice(0, max).forEach((e, k) => {
        const tr = synth.tunes[e.i];
        const li = document.createElement('li');
        li.className = `ik-recent-tracks-list__item${fresh && k === 0 ? ' ik-recent-tracks-list__item--fresh' : ''}`;
        const thumb = document.createElement('span');
        thumb.className = `ik-recent-tracks-list__thumb ik-recent-tracks-list__thumb--${e.i % 3}`;
        thumb.style.setProperty('--h', String((e.i * 47 + 290) % 360));
        const meta = document.createElement('span');
        meta.className = 'ik-recent-tracks-list__meta';
        const t = document.createElement('span'); t.className = 'ik-recent-tracks-list__title'; t.textContent = tr.t;
        const a = document.createElement('span'); a.className = 'ik-recent-tracks-list__artist'; a.textContent = tr.a;
        meta.append(t, a);
        const when = document.createElement('time');
        when.className = 'ik-recent-tracks-list__when';
        when.dateTime = new Date(e.at).toISOString();
        when.textContent = ago(Date.now() - e.at);
        const play = document.createElement('button');
        play.type = 'button';
        play.className = 'ik-recent-tracks-list__play';
        play.textContent = '\u25b6';
        play.setAttribute('aria-label', `Play ${tr.t}`);
        play.addEventListener('click', () => {
          if (synth.playing && synth.index === e.i) { synth.pause(); return; }
          synth.load(e.i); synth.play();
        });
        li.append(thumb, meta, when, play);
        list.appendChild(li);
      });
    };
    const tick = () => {
      list.querySelectorAll('time').forEach((t, k) => { if (entries[k]) t.textContent = ago(Date.now() - entries[k].at); });
    };
    const paint = () => {
      if (synth.index !== lastIdx) { lastIdx = synth.index; armed = true; }
      const tr = synth.tunes[synth.index];
      if (synth.playing) {
        nowText.replaceChildren(document.createTextNode('now playing: '), Object.assign(document.createElement('b'), { textContent: tr.t }), document.createTextNode(` \u2014 ${tr.a}`));
        if (armed && synth.pos() >= 3) {
          armed = false;
          entries.unshift({ i: synth.index, at: Date.now() });
          render(true);
        }
      } else if (synth.pos() > 0) {
        nowText.textContent = `paused: ${tr.t}`;
      }
      const now = performance.now();
      if (calm.matches && synth.playing && now - stamp < 250) return;
      stamp = now;
      const lv = synth.levels(bars.length);
      bars.forEach((b, i) => b.style.setProperty('--lvl', lv[i].toFixed(2)));
    };
    synth.watch(paint);
    render(false);
    // the "x min ago" labels refresh twice a minute; hidden tabs skip it
    setInterval(() => { if (!document.hidden) tick(); }, 30000);
  });
})();
