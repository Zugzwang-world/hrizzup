(() => {
  'use strict';
  const B = 'ik-skin-swap-deck';
  const KEY = 'ik:skin-swap-deck';
  const SKINS = ['moss', 'bubblegum', 'chrome'];
  const SCALES = { maj: [0, 2, 4, 7, 9], min: [0, 3, 5, 7, 10] };
  const STEPS = 128;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const rng = (seed) => {
    let s = (seed >>> 0) || 1;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  };

  document.querySelectorAll('.' + B).forEach((root) => {
    const q = (n) => root.querySelector('.' + B + '__' + n);
    const rows = [...root.querySelectorAll('.' + B + '__row')];
    const timeEl = q('time');
    const marquee = q('marquee');
    const marqueeText = marquee ? marquee.firstElementChild : null;
    const seek = q('seek');
    const vol = q('vol');
    const pan = q('pan');
    const canvas = q('spec');
    const g2 = canvas ? canvas.getContext('2d') : null;
    const skinBtn = q('skinbtn');
    const skinName = q('skinname');
    const totalEl = q('total');
    const shufBtn = root.querySelector('[data-act="shuffle"]');
    const repBtn = root.querySelector('[data-act="repeat"]');

    // Skins
    let skinIdx = 0;
    try {
      const saved = SKINS.indexOf(localStorage.getItem(KEY));
      if (saved >= 0) skinIdx = saved;
    } catch (err) { /* ignore */ }
    let barColor = '#7dff6b';
    const applySkin = () => {
      root.dataset.ikSkin = SKINS[skinIdx];
      if (skinName) skinName.textContent = SKINS[skinIdx];
      barColor = getComputedStyle(root).getPropertyValue('--ik-lcd-fg').trim() || barColor;
      try { localStorage.setItem(KEY, SKINS[skinIdx]); } catch (err) { /* ignore */ }
      drawBars(null);
    };
    if (skinBtn) {
      skinBtn.addEventListener('click', () => {
        skinIdx = (skinIdx + 1) % SKINS.length;
        applySkin();
      });
    }

    // Tracks
    const tracks = rows.map((row, i) => {
      const seed = parseInt(row.dataset.seed, 10) || i + 1;
      const sc = SCALES[row.dataset.mode === 'min' ? 'min' : 'maj'];
      const r = rng(seed);
      const mk = () => Array.from({ length: 16 }, () => (r() < 0.25 ? null : sc[Math.floor(r() * 5)] + (r() < 0.3 ? 12 : 0)));
      const bpm = parseInt(row.dataset.bpm, 10) || 110;
      const t = {
        title: row.textContent,
        root: parseInt(row.dataset.root, 10) || 0,
        sc,
        a: mk(),
        b: mk(),
        dt: 60 / bpm / 2,
        wave: row.dataset.wave || 'square'
      };
      t.dur = t.dt * STEPS;
      row.textContent = '';
      const n = document.createElement('span');
      n.textContent = String(i + 1) + '.';
      const name = document.createElement('span');
      name.className = B + '__name';
      name.textContent = t.title;
      const d = document.createElement('span');
      d.textContent = fmt(t.dur);
      row.append(n, name, d);
      row.tabIndex = 0;
      row.setAttribute('role', 'button');
      row.setAttribute('aria-label', 'Play ' + t.title);
      t.row = row;
      return t;
    });
    if (totalEl) totalEl.textContent = tracks.length + ' tracks, ' + fmt(tracks.reduce((s, t) => s + t.dur, 0));

    // Audio
    let ctx = null;
    let master = null;
    let analyser = null;
    let panner = null;
    let noise = null;
    let timer = null;
    let ui = null;
    let raf = 0;
    let cur = 0;
    let state = 'stopped';
    let startAt = 0;
    let nextT = 0;
    let step = 0;
    let shuffle = false;
    let repeat = false;
    const freq = new Uint8Array(32);

    const ensure = () => {
      if (ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = Number(vol.value) / 100 * 0.8;
      panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.7;
      master.connect(analyser);
      if (panner) { analyser.connect(panner); panner.connect(ctx.destination); } else { analyser.connect(ctx.destination); }
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
      return true;
    };
    const hz = (rt, semi) => 440 * Math.pow(2, (rt + semi - 9) / 12);
    const voice = (f, t, dur, type, v, lp) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const fl = ctx.createBiquadFilter();
      o.type = type;
      o.frequency.value = f;
      fl.type = 'lowpass';
      fl.frequency.value = lp;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(fl);
      fl.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + dur + 0.03);
    };
    const tick = (t, v) => {
      const s = ctx.createBufferSource();
      const g = ctx.createGain();
      const fl = ctx.createBiquadFilter();
      s.buffer = noise;
      fl.type = 'highpass';
      fl.frequency.value = 6500;
      g.gain.setValueAtTime(v, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
      s.connect(fl);
      fl.connect(g);
      g.connect(master);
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
      if (timer) { clearInterval(timer); timer = null; }
      if (ui) { clearInterval(ui); ui = null; }
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    const nextIndex = () => {
      if (shuffle && tracks.length > 1) {
        let n = cur;
        while (n === cur) n = Math.floor(Math.random() * tracks.length);
        return n;
      }
      return (cur + 1) % tracks.length;
    };
    const sched = () => {
      const tr = tracks[cur];
      while (nextT < ctx.currentTime + 0.2) {
        if (step >= STEPS) {
          if (repeat) { load(cur); return; }
          if (!shuffle && cur === tracks.length - 1) { stop(); return; }
          load(nextIndex());
          return;
        }
        playStep(tr, step, nextT);
        nextT += tr.dt;
        step += 1;
      }
    };

    const drawBars = (data) => {
      if (!g2) return;
      const w = canvas.width;
      const h = canvas.height;
      g2.clearRect(0, 0, w, h);
      g2.fillStyle = barColor;
      const n = 14;
      const bw = w / n;
      for (let i = 0; i < n; i += 1) {
        const v = data ? data[i + 1] / 255 : 0.08;
        const bh = Math.max(2, Math.round(v * h / 3) * 3);
        g2.fillRect(i * bw + 1, h - bh, bw - 3, bh - 1);
      }
    };
    const frame = () => {
      raf = 0;
      if (state !== 'playing' || !analyser || document.hidden) return;
      analyser.getByteFrequencyData(freq);
      drawBars(freq);
      raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (raf || state !== 'playing') return;
      if (reduced) return;
      raf = requestAnimationFrame(frame);
    };
    document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });

    const refreshTime = () => {
      if (!ctx) return;
      const tr = tracks[cur];
      const el = Math.max(0, Math.min(tr.dur, ctx.currentTime - startAt));
      if (timeEl) timeEl.textContent = fmt(el);
      if (seek && document.activeElement !== seek) seek.value = String(Math.round(el / tr.dur * 1000));
      if (reduced && state === 'playing' && analyser) { analyser.getByteFrequencyData(freq); drawBars(freq); }
    };
    const showTrack = () => {
      const tr = tracks[cur];
      if (marqueeText) marqueeText.textContent = (cur + 1) + '. ' + tr.title;
      rows.forEach((r, i) => r.classList.toggle(B + '__row--on', i === cur));
      tr.row.scrollIntoView({ block: 'nearest' });
    };
    function load(i) {
      if (!ensure()) return;
      clearTimers();
      cur = i;
      ctx.resume();
      startAt = ctx.currentTime + 0.05;
      nextT = startAt;
      step = 0;
      state = 'playing';
      timer = setInterval(sched, 40);
      ui = setInterval(refreshTime, 200);
      showTrack();
      kick();
    }
    function stop() {
      clearTimers();
      state = 'stopped';
      if (ctx && ctx.state === 'suspended') ctx.resume();
      if (timeEl) timeEl.textContent = '0:00';
      if (seek) seek.value = '0';
      drawBars(null);
    }
    const pause = () => {
      if (state === 'playing') { ctx.suspend(); state = 'paused'; }
      else if (state === 'paused') { ctx.resume(); state = 'playing'; kick(); }
    };

    root.querySelectorAll('[data-act]').forEach((b) => {
      b.addEventListener('click', () => {
        const a = b.dataset.act;
        if (a === 'play') { if (state === 'paused') pause(); else load(cur); }
        else if (a === 'pause') pause();
        else if (a === 'stop') { if (state !== 'stopped') stop(); }
        else if (a === 'next') load(nextIndex());
        else if (a === 'prev') load((cur - 1 + tracks.length) % tracks.length);
        else if (a === 'shuffle') { shuffle = !shuffle; b.setAttribute('aria-pressed', String(shuffle)); }
        else if (a === 'repeat') { repeat = !repeat; b.setAttribute('aria-pressed', String(repeat)); }
      });
    });
    rows.forEach((row, i) => {
      row.addEventListener('click', () => load(i));
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); load(i); }
      });
    });
    if (seek) {
      seek.addEventListener('input', () => {
        if (state === 'stopped' || !ctx) return;
        const tr = tracks[cur];
        step = Math.min(STEPS - 1, Math.floor(Number(seek.value) / 1000 * STEPS));
        startAt = ctx.currentTime - step * tr.dt;
        nextT = ctx.currentTime + 0.05;
        refreshTime();
      });
    }
    if (vol) vol.addEventListener('input', () => { if (master) master.gain.value = Number(vol.value) / 100 * 0.8; });
    if (pan) pan.addEventListener('input', () => { if (panner) panner.pan.value = Number(pan.value) / 100; });
    window.addEventListener('pagehide', clearTimers);

    applySkin();
    showTrack();
  });
})();
