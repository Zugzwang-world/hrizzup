(() => {
  'use strict';
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = (n) => {
    const m = /^([A-G])([#b]?)(\d)$/.exec(n);
    const s = NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    return 440 * Math.pow(2, (s + (Number(m[3]) + 1) * 12 - 69) / 12);
  };
  const parse = (str, beat) => {
    let t = 0;
    const notes = [];
    str.trim().split(/\s+/).forEach((tok) => {
      const p = tok.split(':');
      const d = parseFloat(p[1] || '1') * beat;
      if (p[0] !== '-') notes.push({ t, d, f: hz(p[0]) });
      t += d;
    });
    return { notes, len: t };
  };
  const merge = (...s) => ({ notes: s.flatMap((x) => x.notes), len: Math.max(...s.map((x) => x.len)) });
  const AC = window.AudioContext || window.webkitAudioContext;
  // A tiny scheduler: plays a list of notes, can seek, pause and loop.
  const engine = (song, voice, loop) => {
    let ctx = null;
    let out = null;
    let nodes = [];
    let t0 = 0;
    let off = 0;
    let on = false;
    let horizon = 0;
    let vol = 0.5;
    const put = (when, from) => {
      song.notes.forEach((n) => { if (n.t + 0.01 >= from) voice(ctx, out, n.f, when + n.t - from, n.d, nodes); });
    };
    const api = {
      supported: !!AC,
      get on() { return on; },
      get len() { return song.len; },
      get ctx() { return ctx; },
      get out() { return out; },
      get pos() {
        if (!on) return off;
        const p = off + ctx.currentTime - t0;
        return loop ? p % song.len : Math.min(p, song.len);
      },
      volume(v) { vol = v; if (out) out.gain.value = v; },
      start() {
        if (!AC) return false;
        if (!ctx) { ctx = new AC(); out = ctx.createGain(); out.gain.value = vol; out.connect(ctx.destination); }
        if (ctx.state === 'suspended') ctx.resume();
        if (off >= song.len - 0.05) off = 0;
        t0 = ctx.currentTime + 0.05;
        on = true;
        put(t0, off);
        horizon = t0 + (song.len - off);
        return true;
      },
      refill() {
        if (!on || !loop) return;
        while (horizon - ctx.currentTime < song.len) { put(horizon, 0); horizon += song.len; }
      },
      stop() {
        if (!on) return;
        off = api.pos;
        on = false;
        nodes.forEach((n) => { try { n.stop(); } catch (e) { /* already over */ } });
        nodes = [];
      },
      seek(t) {
        const was = on;
        if (on) api.stop();
        off = Math.max(0, Math.min(song.len - 0.05, t));
        if (was) api.start();
      },
      rewind() { api.stop(); off = 0; },
    };
    return api;
  };
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  const P = 'ik-pulled-now-playing-widget';
  const TRACKS = [
    { title: 'Static Garden', artist: 'Pale Tangerine Club', album: 'Soft Ruins', len: 221, art: 'sun', a: '#ff8a3d', b: '#7a2bd0', root: 'A', beat: 0.42 },
    { title: 'Night Bus to Nowhere Nice', artist: 'Quartz Mouth', album: 'Zone Four', len: 178, art: 'moon', a: '#2b6cff', b: '#10114a', root: 'D', beat: 0.5 },
    { title: 'Paper Moons', artist: 'The Slow Parades', album: 'Folding Chairs', len: 252, art: 'waves', a: '#ff5fa2', b: '#ffd23d', root: 'E', beat: 0.55 },
    { title: 'Tin Cathedral', artist: 'Oona and the Oscillators', album: 'Rust Choir', len: 200, art: 'grid', a: '#3bd6a1', b: '#143b4a', root: 'G', beat: 0.36 },
    { title: 'Bicycle Weather', artist: 'Hum Dept.', album: 'Small Hours', len: 167, art: 'bars', a: '#f4e04d', b: '#d9412b', root: 'C', beat: 0.46 },
  ];
  const SCALE = [0, 3, 5, 7, 10]; // minor pentatonic steps
  const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const noteName = (rootName, step, octave) => {
    const base = NAMES.indexOf(rootName);
    const n = base + step;
    return NAMES[n % 12] + (octave + Math.floor(n / 12));
  };
  // A little deterministic melody per track so every sketch is different.
  const sketch = (tr, seed) => {
    let s = seed * 9301 + 49297;
    const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const mel = [];
    let total = 0;
    while (total < 32) {
      const d = rnd() < 0.3 ? 2 : 1;
      const deg = SCALE[Math.floor(rnd() * 5)];
      mel.push(rnd() < 0.15 ? `-:${d}` : `${noteName(tr.root, deg, 4)}:${d}`);
      total += d;
    }
    const bass = [];
    for (let i = 0; i < 8; i += 1) bass.push(`${noteName(tr.root, SCALE[(i * 2) % 5], 2)}:4`);
    return merge(parse(mel.join(' '), tr.beat), parse(bass.join(' '), tr.beat));
  };
  const pluck = (ctx, out, f, when, d, nodes) => {
    const g = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2600, when);
    lp.frequency.exponentialRampToValueAtTime(400, when + d * 1.4);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.16, when + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0005, when + d * 1.6);
    const o = ctx.createOscillator();
    o.type = 'square';
    o.frequency.value = f;
    o.connect(lp);
    lp.connect(g);
    g.connect(out);
    o.start(when);
    o.stop(when + d * 1.7);
    nodes.push(o);
  };

  document.querySelectorAll('.' + P).forEach((root) => {
    const $ = (s) => root.querySelector('.' + P + '__' + s);
    const art = $('art');
    const list = $('list');
    const preview = $('preview');
    const state = $('state');
    let idx = 0;
    let pulls = 0;
    let elapsed = 0;
    let eng = null;
    let pullTimer = null;
    const history = [];
    const clock = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

    const stopSketch = () => {
      if (eng) { eng.stop(); try { eng.ctx.close(); } catch (e) { /* ignore */ } eng = null; }
      preview.setAttribute('aria-pressed', 'false');
      preview.textContent = '\u25B6 hear a 16 second sketch';
    };
    const paintTimer = () => {
      const tr = TRACKS[idx];
      const e = Math.min(elapsed, tr.len);
      $('elapsed').textContent = fmt(e);
      root.style.setProperty('--ik-progress', `${(e / tr.len) * 100}%`);
      state.textContent = e >= tr.len ? 'ended - refresh to pull again' : 'now playing';
    };
    const show = () => {
      const tr = TRACKS[idx];
      $('title').textContent = tr.title;
      $('artist').textContent = tr.artist;
      $('album').textContent = `from ${tr.album}`;
      $('total').textContent = fmt(tr.len);
      art.dataset.art = tr.art;
      art.style.setProperty('--ik-art-a', tr.a);
      art.style.setProperty('--ik-art-b', tr.b);
      $('stamp').textContent = `checked ${clock()}`;
      paintTimer();
    };
    const renderList = () => {
      list.textContent = '';
      history.slice(-3).reverse().forEach((h) => {
        const li = document.createElement('li');
        const t = document.createElement('span');
        t.textContent = h.at;
        const n = document.createElement('span');
        n.textContent = `${h.title} - ${h.artist}`;
        li.append(t, n);
        list.appendChild(li);
      });
    };
    const pull = () => {
      if (root.classList.contains('is-pulling')) return;
      root.classList.add('is-pulling');
      state.textContent = 'pulling...';
      stopSketch();
      history.push({ at: clock(), title: TRACKS[idx].title, artist: TRACKS[idx].artist });
      pullTimer = setTimeout(() => {
        pulls += 1;
        idx = (idx + 1) % TRACKS.length;
        elapsed = 12 + ((pulls * 37) % 90);
        root.classList.remove('is-pulling');
        show();
        renderList();
      }, 800);
    };

    preview.addEventListener('click', () => {
      if (eng && eng.on) { stopSketch(); return; }
      const tr = TRACKS[idx];
      eng = engine(sketch(tr, idx + 3), pluck, true);
      if (!eng.supported) { preview.disabled = true; preview.textContent = 'no audio in this browser'; return; }
      eng.volume(0.4);
      eng.start();
      preview.setAttribute('aria-pressed', 'true');
      preview.textContent = '\u275A\u275A stop the sketch';
    });
    $('refresh').addEventListener('click', pull);

    history.push({ at: '09:12', title: 'Tin Cathedral', artist: 'Oona and the Oscillators' }, { at: '08:40', title: 'Bicycle Weather', artist: 'Hum Dept.' });
    elapsed = 48;
    show();
    renderList();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    setInterval(() => {
      if (document.hidden || root.classList.contains('is-pulling')) return;
      if (eng && eng.on) eng.refill();
      if (elapsed < TRACKS[idx].len) { elapsed += 1; paintTimer(); }
    }, reduce.matches ? 1000 : 1000);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stopSketch(); });
  });
})();
