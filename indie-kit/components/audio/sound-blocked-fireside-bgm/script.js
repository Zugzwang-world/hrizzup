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

  const P = 'ik-sound-blocked-fireside-bgm';
  // Long notes become a soft pad (two detuned saws through a low-pass); short ones become glassy bells.
  const voice = (ctx, out, f, when, d, nodes) => {
    const g = ctx.createGain();
    if (d >= 2) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 650;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(0.07, when + d * 0.35);
      g.gain.linearRampToValueAtTime(0.0001, when + d + 0.2);
      g.connect(lp);
      lp.connect(out);
      [-6, 6].forEach((c) => {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = f;
        o.detune.value = c;
        o.connect(g);
        o.start(when);
        o.stop(when + d + 0.3);
        nodes.push(o);
      });
    } else {
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(0.12, when + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0005, when + d * 2.4);
      g.connect(out);
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      o.connect(g);
      o.start(when);
      o.stop(when + d * 2.4 + 0.1);
      nodes.push(o);
    }
  };

  document.querySelectorAll('.' + P).forEach((root) => {
    const beat = parseFloat(root.dataset.ikBeat) || 1.2;
    const song = merge(
      parse('A3:4 F3:4 C3:4 G3:4', beat),
      parse('C4:4 A3:4 E3:4 B3:4', beat),
      parse('E4:4 C4:4 G3:4 D4:4', beat),
      parse('E5:1 D5:1 C5:2 -:2 A4:1 C5:1 D5:2 E5:1 G5:1 E5:2 -:2', beat),
    );
    const eng = engine(song, voice, true);
    const allow = root.querySelector('.' + P + '__allow');
    const toggle = root.querySelector('.' + P + '__toggle');
    const vol = root.querySelector('.' + P + '__vol input');
    const notice = root.querySelector('.' + P + '__notice-text');
    let timer = null;
    let noise = null;

    const crackle = () => {
      const ctx = eng.ctx;
      if (!ctx) return;
      if (!noise) {
        noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.05), ctx.sampleRate);
        const d = noise.getChannelData(0);
        for (let i = 0; i < d.length; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      }
      const src = ctx.createBufferSource();
      const hp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      src.buffer = noise;
      hp.type = 'highpass';
      hp.frequency.value = 1500 + Math.random() * 3000;
      g.gain.value = 0.05 + Math.random() * 0.12;
      src.connect(hp);
      hp.connect(g);
      g.connect(eng.out);
      src.start(ctx.currentTime + Math.random() * 0.3);
    };
    const loop = () => {
      eng.refill();
      if (Math.random() < 0.7) crackle();
    };
    const setPlaying = (on) => {
      root.classList.toggle('is-playing', on);
      toggle.textContent = on ? 'mute' : 'play';
      toggle.setAttribute('aria-pressed', String(on));
    };
    const begin = () => {
      eng.volume(vol.value / 100);
      eng.start();
      setPlaying(true);
      clearInterval(timer);
      timer = setInterval(loop, matchMedia('(prefers-reduced-motion: reduce)').matches ? 700 : 450);
    };

    if (!eng.supported) {
      notice.textContent = 'This browser cannot play the fireside music. The fire is still pretty.';
      allow.hidden = true;
      return;
    }
    allow.addEventListener('click', () => {
      root.classList.add('is-allowed');
      toggle.disabled = false;
      begin();
      toggle.focus();
    });
    toggle.addEventListener('click', () => {
      if (eng.on) { eng.stop(); clearInterval(timer); setPlaying(false); } else begin();
    });
    vol.addEventListener('input', () => eng.volume(vol.value / 100));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && eng.on) { eng.stop(); clearInterval(timer); setPlaying(false); }
    });
  });
})();
