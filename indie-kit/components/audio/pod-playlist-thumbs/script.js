(() => {
  'use strict';
  const B = 'ik-pod-playlist-thumbs';
  const SCALES = { maj: [0, 2, 4, 7, 9], min: [0, 3, 5, 7, 10] };
  const STEPS = 128;
  const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const rng = (seed) => {
    let s = (seed >>> 0) || 1;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  };

  document.querySelectorAll('.' + B).forEach((root) => {
    const rows = [...root.querySelectorAll('.' + B + '__row')];
    const q = (n) => root.querySelector('.' + B + '__' + n);
    const lcdTitle = q('title');
    const lcdArtist = q('artist');
    const lcdCount = q('count');
    const prog = q('prog');
    const progFill = prog ? prog.firstElementChild : null;
    const now = q('now');
    const len = q('len');
    const volFill = root.querySelector('.' + B + '__vol span');
    const hub = root.querySelector('.' + B + '__hub');

    // Build the tracks and decorate the rows.
    const tracks = rows.map((row, i) => {
      const seed = parseInt(row.dataset.seed, 10) || i + 1;
      const mode = row.dataset.mode === 'min' ? 'min' : 'maj';
      const sc = SCALES[mode];
      const r = rng(seed);
      const mk = () => Array.from({ length: 16 }, () => (r() < 0.26 ? null : sc[Math.floor(r() * 5)] + (r() < 0.3 ? 12 : 0)));
      const bpm = parseInt(row.dataset.bpm, 10) || 110;
      const track = {
        title: row.querySelector('.' + B + '__t').textContent,
        artist: row.querySelector('.' + B + '__a').textContent,
        root: parseInt(row.dataset.root, 10) || 0,
        sc,
        a: mk(),
        b: mk(),
        dt: 60 / bpm / 2,
        wave: i % 3 === 0 ? 'square' : (i % 3 === 1 ? 'sawtooth' : 'triangle')
      };
      track.dur = track.dt * STEPS;

      const thumb = document.createElement('span');
      thumb.className = B + '__thumb';
      thumb.dataset.p = String(i % 6);
      thumb.style.setProperty('--ik-hue', String((i * 47 + 20) % 360));
      const meta = document.createElement('span');
      meta.className = B + '__meta';
      while (row.firstChild) meta.appendChild(row.firstChild);
      const dur = document.createElement('span');
      dur.className = B + '__dur';
      dur.textContent = fmt(track.dur);
      const listen = document.createElement('button');
      listen.type = 'button';
      listen.className = B + '__listen';
      listen.textContent = 'Listen';
      listen.setAttribute('aria-label', 'Listen to ' + track.title);
      const watch = document.createElement('a');
      watch.className = B + '__watch';
      watch.href = '#';
      watch.textContent = 'watch';
      watch.title = 'Opens the video for ' + track.title + ' (a real page would link out)';
      watch.setAttribute('aria-label', 'Watch the video for ' + track.title);
      watch.addEventListener('click', (e) => e.preventDefault());
      row.append(thumb, meta, dur, listen, watch);
      track.listen = listen;
      track.row = row;
      return track;
    });

    // Audio engine
    let ctx = null;
    let master = null;
    let noise = null;
    let volume = 0.6;
    let timer = null;
    let cur = -1;
    let paused = false;
    let startAt = 0;
    let nextT = 0;
    let step = 0;
    let ui = null;

    const ensure = () => {
      if (ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = volume * 0.8;
      master.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
      return true;
    };
    const hz = (root, semi) => 440 * Math.pow(2, (root + semi - 9) / 12);
    const voice = (f, t, dur, type, vol, lp) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const fl = ctx.createBiquadFilter();
      o.type = type;
      o.frequency.value = f;
      fl.type = 'lowpass';
      fl.frequency.value = lp;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(fl);
      fl.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + dur + 0.03);
    };
    const tick = (t, vol) => {
      const s = ctx.createBufferSource();
      const g = ctx.createGain();
      const fl = ctx.createBiquadFilter();
      s.buffer = noise;
      fl.type = 'highpass';
      fl.frequency.value = 6000;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      s.connect(fl);
      fl.connect(g);
      g.connect(master);
      s.start(t);
      s.stop(t + 0.06);
    };
    const playStep = (tr, n, t) => {
      const sect = Math.floor(n / 32) % 4;
      const pat = sect === 2 ? tr.b : tr.a;
      const note = pat[n % 16];
      if (note !== null) voice(hz(tr.root + 12, note), t, tr.dt * 1.6, tr.wave, 0.07, 2400);
      if (n % 4 === 0) voice(hz(tr.root, tr.sc[(n >> 2) % 3 * 1]), t, tr.dt * 3.2, 'triangle', 0.16, 600);
      if (n % 2 === 1) tick(t, 0.05);
      if (n % 8 === 0) voice(70, t, 0.14, 'sine', 0.2, 200);
    };
    const sched = () => {
      const tr = tracks[cur];
      while (nextT < ctx.currentTime + 0.2) {
        if (step >= STEPS) {
          stopTimer();
          go(cur + 1 < tracks.length ? cur + 1 : 0, true);
          return;
        }
        playStep(tr, step, nextT);
        nextT += tr.dt;
        step += 1;
      }
    };
    const stopTimer = () => {
      if (timer) { clearInterval(timer); timer = null; }
      if (ui) { clearInterval(ui); ui = null; }
    };

    const render = () => {
      rows.forEach((r, i) => r.classList.toggle(B + '__row--on', i === cur));
      tracks.forEach((t, i) => {
        const playing = i === cur && !paused && timer;
        t.listen.textContent = playing ? 'Pause' : 'Listen';
      });
      if (hub) hub.setAttribute('aria-pressed', String(!!timer && !paused));
    };
    const tickUi = () => {
      if (cur < 0 || !ctx) return;
      const tr = tracks[cur];
      const el = Math.max(0, Math.min(tr.dur, ctx.currentTime - startAt));
      const pct = (el / tr.dur) * 100;
      if (progFill) progFill.style.setProperty('width', pct + '%');
      if (prog) prog.setAttribute('aria-valuenow', String(Math.round(pct)));
      if (now) now.textContent = fmt(el);
    };
    const show = () => {
      const tr = tracks[cur];
      if (lcdTitle) lcdTitle.textContent = tr.title;
      if (lcdArtist) lcdArtist.textContent = tr.artist;
      if (lcdCount) lcdCount.textContent = 'Song ' + (cur + 1) + ' of ' + tracks.length;
      if (len) len.textContent = fmt(tr.dur);
    };
    const go = (i, auto) => {
      if (!ensure()) return;
      stopTimer();
      cur = (i + tracks.length) % tracks.length;
      paused = false;
      ctx.resume();
      startAt = ctx.currentTime + 0.05;
      nextT = startAt;
      step = 0;
      timer = setInterval(sched, 40);
      ui = setInterval(tickUi, 250);
      show();
      render();
      if (!auto) tracks[cur].row.scrollIntoView({ block: 'nearest' });
    };
    const toggle = () => {
      if (cur < 0) { go(0); return; }
      if (!ctx) return;
      if (paused) { ctx.resume(); paused = false; } else { ctx.suspend(); paused = true; }
      render();
    };
    const setVol = (v) => {
      volume = Math.min(1, Math.max(0, v));
      if (master) master.gain.value = volume * 0.8;
      if (volFill) volFill.style.setProperty('width', volume * 100 + '%');
    };

    tracks.forEach((t, i) => {
      t.listen.addEventListener('click', () => {
        if (i === cur && timer) toggle(); else go(i);
      });
    });
    root.querySelectorAll('[data-act]').forEach((b) => {
      b.addEventListener('click', () => {
        const a = b.dataset.act;
        if (a === 'toggle') toggle();
        else if (a === 'next') go(cur < 0 ? 0 : cur + 1);
        else if (a === 'prev') go(cur < 0 ? 0 : cur - 1);
        else if (a === 'volup') setVol(volume + 0.1);
        else if (a === 'voldown') setVol(volume - 0.1);
      });
    });
    window.addEventListener('pagehide', stopTimer);
    setVol(volume);
    if (tracks[0] && len) len.textContent = fmt(tracks[0].dur);
  });
})();
