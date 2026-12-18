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

  const P = 'ik-mixtape-zine-card';
  const SIDES = [
    [['Window Seat Radio', 'D', 0.44], ['Salt on the Dashboard', 'A', 0.5], ['Mothproof', 'E', 0.38], ['Corner Shop Hymn', 'G', 0.56]],
    [['Slow Fridays', 'C', 0.6], ['The Good Scissors', 'F', 0.4], ['Tape Hiss Lullaby', 'A', 0.66], ['Last Bus Home', 'D', 0.48]],
  ];
  const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const SCALE = [0, 2, 4, 7, 9];
  const nn = (root, step, oct) => { const n = NAMES.indexOf(root) + step; return NAMES[n % 12] + (oct + Math.floor(n / 12)); };
  const mix = (seed, root, beat) => {
    let s = seed * 7919 + 13;
    const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const mel = [];
    let total = 0;
    while (total < 24) {
      const d = rnd() < 0.35 ? 2 : 1;
      mel.push(rnd() < 0.18 ? `-:${d}` : `${nn(root, SCALE[Math.floor(rnd() * 5)], 4)}:${d}`);
      total += d;
    }
    const bass = [0, 3, 2, 4, 0, 3].map((i) => `${nn(root, SCALE[i % 5], 2)}:4`);
    return merge(parse(mel.join(' '), beat), parse(bass.join(' '), beat));
  };
  // Warbly tape voice: a sine with a slow pitch wobble through a dull filter.
  const warble = (ctx, out, f, when, d, nodes) => {
    const g = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    const lfo = ctx.createOscillator();
    const lg = ctx.createGain();
    lp.type = 'lowpass';
    lp.frequency.value = 1400;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.2, when + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, when + d * 1.5);
    lfo.frequency.value = 4.5;
    lg.gain.value = 9;
    lfo.connect(lg);
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.value = f;
    lg.connect(o.detune);
    o.connect(lp);
    lp.connect(g);
    g.connect(out);
    [o, lfo].forEach((x) => { x.start(when); x.stop(when + d * 1.6); nodes.push(x); });
  };

  document.querySelectorAll('.' + P).forEach((root) => {
    const $ = (s) => root.querySelector('.' + P + '__' + s);
    const list = $('tracks');
    const note = $('note');
    const mark = $('side-mark');
    const pages = [...root.querySelectorAll('.' + P + '__page')];
    let side = 0;
    let cur = -1;
    let eng = null;
    let timer = null;
    let pg = 0;

    const halt = () => {
      if (eng) { eng.stop(); try { eng.ctx.close(); } catch (e) { /* ignore */ } eng = null; }
      clearInterval(timer);
      root.classList.remove('is-playing');
      list.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      cur = -1;
    };
    const render = () => {
      list.textContent = '';
      SIDES[side].forEach((t, i) => {
        const li = document.createElement('li');
        const b = document.createElement('button');
        b.type = 'button';
        b.className = P + '__trk';
        b.setAttribute('aria-pressed', 'false');
        b.textContent = t[0];
        b.addEventListener('click', () => {
          if (cur === i) { halt(); note.textContent = 'tape stopped.'; return; }
          halt();
          const e = engine(mix(side * 4 + i + 1, t[1], t[2]), warble, true);
          if (!e.supported) { note.textContent = 'This browser cannot play the little preview. The tracklist still works as a poster.'; return; }
          eng = e;
          e.volume(0.5);
          e.start();
          timer = setInterval(() => e.refill(), 800);
          cur = i;
          b.setAttribute('aria-pressed', 'true');
          root.classList.add('is-playing');
          note.textContent = `side ${side ? 'B' : 'A'}, track ${i + 1}: ${t[0]} (a 12 second synth sketch, not the real song)`;
        });
        li.appendChild(b);
        list.appendChild(li);
      });
    };
    root.querySelectorAll('[data-side]').forEach((b) => b.addEventListener('click', () => {
      halt();
      side = Number(b.dataset.side);
      root.querySelectorAll('[data-side]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      mark.textContent = side ? 'B' : 'A';
      note.textContent = `side ${side ? 'B' : 'A'} loaded.`;
      render();
    }));
    $('thumb').addEventListener('click', () => {
      pg = (pg + 1) % pages.length;
      pages.forEach((p, i) => p.classList.toggle('is-on', i === pg));
      $('pg').textContent = `page ${pg + 1} of ${pages.length}`;
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) halt(); });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) root.dataset.reduced = 'true';
    render();
  });
})();
