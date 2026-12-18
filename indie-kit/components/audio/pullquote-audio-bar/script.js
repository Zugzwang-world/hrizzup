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

  const box = (ctx, out, f, when, d, nodes) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.32, when + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, when + d * 1.9 + 0.2);
    g.connect(out);
    [['triangle', 1, 1], ['sine', 2, 0.35]].forEach(([type, mul, amp]) => {
      const o = ctx.createOscillator();
      const a = ctx.createGain();
      o.type = type;
      o.frequency.value = f * mul;
      a.gain.value = amp;
      o.connect(a);
      a.connect(g);
      o.start(when);
      o.stop(when + d * 1.9 + 0.3);
      nodes.push(o);
    });
  };

  document.querySelectorAll('.ik-pullquote-audio-bar').forEach((root) => {
    const beat = parseFloat(root.dataset.ikBeat) || 0.5;
    const song = merge(
      parse('E4 G4 A4:2 G4 E4 D4:2 C4 D4 E4:2 D4:4 E4 G4 A4 C5 B4:2 A4:2 G4 A4 G4 E4 D4:2 C4:2', beat),
      parse('C3:4 C3:4 A2:4 A2:4 F2:4 F2:4 G2:4 C3:4', beat),
    );
    const eng = engine(song, box, false);
    const play = root.querySelector('.ik-pullquote-audio-bar__play');
    const scrub = root.querySelector('.ik-pullquote-audio-bar__scrub');
    const time = root.querySelector('.ik-pullquote-audio-bar__time');
    const fallback = root.querySelector('.ik-pullquote-audio-bar__fallback');
    let timer = null;
    let drag = false;
    scrub.max = String(Math.round(eng.len * 10));
    const paint = () => {
      const p = eng.pos;
      if (!drag) scrub.value = String(Math.round(p * 10));
      time.textContent = `${fmt(p)} / ${fmt(eng.len)}`;
      if (eng.on && p >= eng.len - 0.05) halt(true);
    };
    function halt(rewind) {
      if (rewind) eng.rewind(); else eng.stop();
      play.setAttribute('aria-pressed', 'false');
      play.setAttribute('aria-label', 'Play the tune');
      clearInterval(timer);
      timer = null;
      paint();
    }
    if (!eng.supported) {
      fallback.hidden = false;
      play.disabled = true;
      time.textContent = `0:00 / ${fmt(eng.len)}`;
      return;
    }
    time.textContent = `0:00 / ${fmt(eng.len)}`;
    play.addEventListener('click', () => {
      if (eng.on) { halt(false); return; }
      eng.start();
      play.setAttribute('aria-pressed', 'true');
      play.setAttribute('aria-label', 'Pause the tune');
      timer = setInterval(paint, matchMedia('(prefers-reduced-motion: reduce)').matches ? 500 : 200);
    });
    scrub.addEventListener('input', () => { drag = true; time.textContent = `${fmt(scrub.value / 10)} / ${fmt(eng.len)}`; });
    scrub.addEventListener('change', () => { drag = false; eng.seek(scrub.value / 10); paint(); });
  });
})();
