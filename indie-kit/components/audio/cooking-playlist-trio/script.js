(() => {
  'use strict';
  const B = 'ik-cooking-playlist-trio';
  const SCALES = { maj: [0, 2, 4, 7, 9], min: [0, 3, 5, 7, 10] };
  const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const rng = (seed) => {
    let s = (seed >>> 0) || 1;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  };
  const makeTrack = (el, title, steps) => {
    const seed = parseInt(el.dataset.seed, 10) || 1;
    const sc = SCALES[el.dataset.mode === 'min' ? 'min' : 'maj'];
    const r = rng(seed);
    const mk = () => Array.from({ length: 16 }, () => (r() < 0.25 ? null : sc[Math.floor(r() * 5)] + (r() < 0.3 ? 12 : 0)));
    const bpm = parseInt(el.dataset.bpm, 10) || 110;
    const t = {
      title,
      root: parseInt(el.dataset.root, 10) || 0,
      sc,
      a: mk(),
      b: mk(),
      dt: 60 / bpm / 2,
      wave: el.dataset.wave || 'square',
      steps
    };
    t.dur = t.dt * steps;
    return t;
  };

  // One shared engine: only one player talks at a time.
  const E = {
    ctx: null, master: null, noise: null, timer: null, ui: null,
    owner: null, track: null, state: 'stopped', startAt: 0, nextT: 0, step: 0, vol: 0.6
  };
  const ensure = () => {
    if (E.ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    E.ctx = new AC();
    E.master = E.ctx.createGain();
    E.master.gain.value = E.vol * 0.8;
    E.master.connect(E.ctx.destination);
    E.noise = E.ctx.createBuffer(1, E.ctx.sampleRate, E.ctx.sampleRate);
    const d = E.noise.getChannelData(0);
    for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
    return true;
  };
  const hz = (rt, semi) => 440 * Math.pow(2, (rt + semi - 9) / 12);
  const voice = (f, t, dur, type, v, lp, f2) => {
    const c = E.ctx;
    const o = c.createOscillator();
    const g = c.createGain();
    const fl = c.createBiquadFilter();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    fl.type = 'lowpass';
    fl.frequency.value = lp;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(fl);
    fl.connect(g);
    g.connect(E.master);
    o.start(t);
    o.stop(t + dur + 0.03);
  };
  const tick = (t, v) => {
    const c = E.ctx;
    const s = c.createBufferSource();
    const g = c.createGain();
    const fl = c.createBiquadFilter();
    s.buffer = E.noise;
    fl.type = 'highpass';
    fl.frequency.value = 6500;
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
    s.connect(fl);
    fl.connect(g);
    g.connect(E.master);
    s.start(t);
    s.stop(t + 0.05);
  };
  const playStep = (tr, n, t) => {
    const pat = Math.floor(n / 32) % 4 === 2 ? tr.b : tr.a;
    const note = pat[n % 16];
    if (note !== null) voice(hz(tr.root + 12, note), t, tr.dt * 1.5, tr.wave, 0.07, 2600);
    if (n % 4 === 0) voice(hz(tr.root, tr.sc[(n >> 2) % 3]), t, tr.dt * 3, 'triangle', 0.16, 600);
    if (n % 2 === 1) tick(t, 0.05);
    if (n % 8 === 0) voice(68, t, 0.13, 'sine', 0.2, 200);
  };
  const clearTimers = () => {
    if (E.timer) { clearInterval(E.timer); E.timer = null; }
    if (E.ui) { clearInterval(E.ui); E.ui = null; }
  };
  const elapsed = () => (E.ctx && E.track ? Math.max(0, Math.min(E.track.dur, E.ctx.currentTime - E.startAt)) : 0);
  const stopAll = () => {
    clearTimers();
    if (E.ctx && E.ctx.state === 'suspended') E.ctx.resume();
    const o = E.owner;
    E.owner = null;
    E.state = 'stopped';
    E.track = null;
    if (o) o.onStop();
  };
  const finish = () => {
    clearTimers();
    const o = E.owner;
    E.state = 'stopped';
    if (o) o.onEnd();
  };
  const sched = () => {
    const tr = E.track;
    while (E.nextT < E.ctx.currentTime + 0.2) {
      if (E.step >= tr.steps) {
        // a tiny ding to say it is done
        voice(1318, E.nextT, 0.6, 'sine', 0.12, 6000);
        finish();
        return;
      }
      playStep(tr, E.step, E.nextT);
      E.nextT += tr.dt;
      E.step += 1;
    }
  };
  const begin = (track, owner) => {
    if (!ensure()) return false;
    const prev = E.owner;
    clearTimers();
    if (prev && prev !== owner) prev.onStop();
    E.owner = owner;
    E.track = track;
    E.ctx.resume();
    E.startAt = E.ctx.currentTime + 0.05;
    E.nextT = E.startAt;
    E.step = 0;
    E.state = 'playing';
    E.timer = setInterval(sched, 40);
    E.ui = setInterval(() => { if (E.owner) E.owner.onTick(elapsed(), E.track.dur); }, 200);
    owner.onStart(track);
    return true;
  };
  const toggle = () => {
    if (!E.ctx || !E.owner) return;
    if (E.state === 'playing') { E.ctx.suspend(); E.state = 'paused'; E.owner.onPause(); }
    else if (E.state === 'paused') { E.ctx.resume(); E.state = 'playing'; E.owner.onResume(); }
  };
  const setVol = (v) => {
    E.vol = Math.min(1, Math.max(0, v));
    if (E.master) E.master.gain.value = E.vol * 0.8;
  };
  window.addEventListener('pagehide', clearTimers);

  document.querySelectorAll('.' + B).forEach((root) => {
    // ---------- Recipe card ----------
    if (root.classList.contains(B + '--card')) {
      const steps = [...root.querySelectorAll('.' + B + '__step')];
      const tracks = steps.map((s) => makeTrack(s, s.textContent, 128));
      const nowText = root.querySelector('.' + B + '__nowtext');
      const bar = root.querySelector('.' + B + '__bar span');
      const time = root.querySelector('.' + B + '__time');
      const playBtn = root.querySelector('[data-act="play"]');
      const vol = root.querySelector('.' + B + '__vol input');
      let cur = -1;
      steps.forEach((s, i) => {
        s.tabIndex = 0;
        s.setAttribute('role', 'button');
        s.setAttribute('aria-label', 'Play step ' + (i + 1) + ': ' + tracks[i].title);
      });
      const mark = (i) => steps.forEach((s, k) => s.classList.toggle(B + '__step--on', k === i));
      const owner = {
        onStart: () => { mark(cur); if (nowText) nowText.textContent = 'Step ' + (cur + 1) + ': ' + tracks[cur].title; if (playBtn) playBtn.innerHTML = '&#10074;&#10074;'; },
        onPause: () => { if (playBtn) playBtn.innerHTML = '&#9654;'; },
        onResume: () => { if (playBtn) playBtn.innerHTML = '&#10074;&#10074;'; },
        onStop: () => { mark(-1); if (playBtn) playBtn.innerHTML = '&#9654;'; if (bar) bar.style.setProperty('width', '0'); if (time) time.textContent = '0:00'; },
        onEnd: () => { if (cur + 1 < tracks.length) go(cur + 1); else { stopAll(); if (nowText) nowText.textContent = 'Dinner is served. Bon appetit!'; } },
        onTick: (el, dur) => { if (bar) bar.style.setProperty('width', (el / dur * 100) + '%'); if (time) time.textContent = fmt(el) + ' / ' + fmt(dur); }
      };
      const go = (i) => { cur = (i + tracks.length) % tracks.length; begin(tracks[cur], owner); };
      steps.forEach((s, i) => {
        s.addEventListener('click', () => go(i));
        s.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(i); } });
      });
      root.querySelectorAll('[data-act]').forEach((b) => {
        b.addEventListener('click', () => {
          const a = b.dataset.act;
          if (a === 'play') { if (E.owner === owner) toggle(); else go(cur < 0 ? 0 : cur); }
          else if (a === 'next') go(cur + 1);
          else if (a === 'prev') go(cur < 0 ? 0 : cur - 1);
        });
      });
      if (vol) vol.addEventListener('input', () => setVol(Number(vol.value) / 100));
    }

    // ---------- Toaster ----------
    if (root.classList.contains(B + '--toaster')) {
      const lever = root.querySelector('.' + B + '__lever');
      const readout = root.querySelector('.' + B + '__readout');
      const chips = [...root.querySelectorAll('.' + B + '__chip')];
      const tracks = chips.map((c) => makeTrack(c, c.textContent, 128));
      let sel = 0;
      let popTimer = null;
      const say = (t) => { if (readout) readout.textContent = t; };
      const owner = {
        onStart: () => { root.classList.remove(B + '--pop'); root.classList.add(B + '--up'); lever.setAttribute('aria-pressed', 'true'); say('Toasting "' + tracks[sel].title + '"...'); },
        onPause: () => { say('Paused. The toast is thinking.'); },
        onResume: () => { say('Toasting "' + tracks[sel].title + '"...'); },
        onStop: () => { root.classList.remove(B + '--up', B + '--pop'); root.style.removeProperty('--ik-rise'); lever.setAttribute('aria-pressed', 'false'); say('Lever up. Choose a slice, push the lever.'); },
        onEnd: () => {
          lever.setAttribute('aria-pressed', 'false');
          root.classList.add(B + '--pop');
          say('Ding! Perfectly golden.');
          E.owner = null;
          clearTimeout(popTimer);
          popTimer = setTimeout(() => { root.classList.remove(B + '--up', B + '--pop'); root.style.removeProperty('--ik-rise'); }, 2400);
        },
        onTick: (el, dur) => { root.style.setProperty('--ik-rise', (32 - (el / dur) * 38) + 'px'); }
      };
      lever.addEventListener('click', () => {
        if (E.owner === owner) stopAll();
        else begin(tracks[sel], owner);
      });
      chips.forEach((c, i) => {
        c.addEventListener('click', () => {
          sel = i;
          chips.forEach((o, k) => {
            o.classList.toggle(B + '__chip--on', k === i);
            o.setAttribute('aria-pressed', String(k === i));
          });
          if (E.owner === owner) begin(tracks[sel], owner);
          else say('Slice chosen: ' + tracks[sel].title + '. Push the lever.');
        });
      });
    }

    // ---------- Mini widget ----------
    if (root.classList.contains(B + '--mini')) {
      const btn = root.querySelector('.' + B + '__mbtn');
      const icon = root.querySelector('.' + B + '__icon');
      const track = makeTrack(root, root.dataset.ikName || 'Jingle', 48);
      const owner = {
        onStart: () => { btn.setAttribute('aria-pressed', 'true'); icon.innerHTML = '&#10074;&#10074;'; },
        onPause: () => { icon.innerHTML = '&#9654;'; },
        onResume: () => { icon.innerHTML = '&#10074;&#10074;'; },
        onStop: () => { btn.setAttribute('aria-pressed', 'false'); icon.innerHTML = '&#9654;'; root.style.setProperty('--ik-p', '0'); },
        onEnd: () => { E.owner = null; btn.setAttribute('aria-pressed', 'false'); icon.innerHTML = '&#9654;'; root.style.setProperty('--ik-p', '0'); },
        onTick: (el, dur) => { root.style.setProperty('--ik-p', String(el / dur * 100)); }
      };
      track.dur = track.dt * track.steps;
      btn.addEventListener('click', () => {
        if (E.owner === owner) toggle();
        else begin(track, owner);
      });
    }
  });
})();
