(() => {
  'use strict';
  const KEY = 'ik:skin-chip-mini-player';

  // Four short original tunes. notes: semitones above the root, null = rest, one per step.
  const TRACKS = [
    { title: 'Porch Light Waltz - Moth Quartet', bpm: 104, wave: 'triangle', root: 196, notes: [0, 4, 7, 4, 9, 7, 4, 2, 0, 4, 7, 12, 11, 7, 4, null] },
    { title: 'Bus Stop Disco - The Lukewarm', bpm: 126, wave: 'square', root: 165, notes: [0, null, 0, 7, null, 7, 10, 7, 5, null, 5, 3, null, 3, 0, null] },
    { title: 'Slow Dial-Up Lullaby - Modem Moon', bpm: 82, wave: 'sine', root: 220, notes: [0, 3, 7, 10, 12, 10, 7, 3, 0, null, 5, 8, 12, 8, 5, null] },
    { title: 'Jam Jar Parade - Ada & Pickles', bpm: 138, wave: 'sawtooth', root: 147, notes: [0, 2, 4, 7, 9, 7, 4, 2, 0, 4, 9, 7, 4, 2, 0, null] },
  ];
  const BARS = 12;

  document.querySelectorAll('.ik-skin-chip-mini-player').forEach((root) => {
    const $ = (s) => root.querySelector(s);
    const timeEl = $('[data-ik-time]');
    const ticker = $('[data-ik-ticker]');
    const tickerWrap = ticker && ticker.parentElement;
    const info = $('[data-ik-info]');
    const eq = $('[data-ik-eq]');
    const bar = $('[data-ik-bar]');
    const fill = $('[data-ik-fill]');
    const list = $('[data-ik-list]');
    const playBtn = $('[data-ik-play]');
    const vol = $('[data-ik-vol]');
    if (!timeEl || !list || !playBtn || !eq) return;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let ctx = null;
    let master = null;
    let index = 0;
    let step = 0;
    let nextTime = 0;
    let sched = 0;
    let tick = 0;
    let loadTimer = 0;
    let startedAt = 0;
    let playing = false;
    let loading = false;

    const bars = [];
    for (let i = 0; i < BARS; i += 1) { const b = document.createElement('i'); eq.appendChild(b); bars.push(b); }

    const items = TRACKS.map((t, i) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      const name = document.createElement('span');
      name.textContent = (i + 1) + '. ' + t.title;
      const len = document.createElement('span');
      len.textContent = Math.round(t.notes.length * 60 / t.bpm * 2) + 's';
      b.append(name, len);
      b.addEventListener('click', () => select(i, true));
      li.appendChild(b);
      list.appendChild(li);
      return li;
    });

    const fmt = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');

    const setTicker = (text) => {
      ticker.textContent = text;
      tickerWrap.classList.toggle('is-scrolling', !reduced && text.length > 28);
    };

    const select = (i, autoplay) => {
      index = (i + TRACKS.length) % TRACKS.length;
      items.forEach((li, n) => li.setAttribute('aria-current', String(n === index)));
      halt();
      timeEl.textContent = '00:00';
      fill.style.width = '0%';
      bar.setAttribute('aria-valuenow', '0');
      setTicker(TRACKS[index].title);
      info.textContent = 'stereo / 22 khz / ready';
      if (autoplay) start();
    };

    const note = (when, semis, dur, t) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = t.wave;
      o.frequency.value = t.root * Math.pow(2, semis / 12);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(t.wave === 'sine' ? 0.5 : 0.22, when + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      o.connect(g).connect(master);
      o.start(when);
      o.stop(when + dur + 0.05);
    };

    const pump = () => {
      const t = TRACKS[index];
      const stepLen = 60 / t.bpm / 2;
      while (nextTime < ctx.currentTime + 0.3) {
        const n = t.notes[step % t.notes.length];
        if (n !== null) note(nextTime, n, stepLen * 1.8, t);
        if (step % 4 === 0) note(nextTime, -24 + (step % 8 === 0 ? 0 : 7), stepLen * 2, t);
        nextTime += stepLen;
        step += 1;
      }
    };

    const frame = () => {
      const t = TRACKS[index];
      const total = t.notes.length * 60 / t.bpm / 2 * 2;
      const el = ctx.currentTime - startedAt;
      timeEl.textContent = fmt(el);
      const pct = Math.min(100, (el % total) / total * 100);
      fill.style.width = pct.toFixed(1) + '%';
      bar.setAttribute('aria-valuenow', String(Math.round(pct)));
      bars.forEach((b, i) => { b.style.height = (reduced ? 30 : 10 + Math.random() * 80 * (0.5 + 0.5 * Math.sin(el * 3 + i))) + '%'; });
    };

    const begin = () => {
      loading = false;
      bar.classList.remove('is-loading');
      fill.style.width = '0%';
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { info.textContent = 'no audio in this browser'; return; }
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume();
      master = ctx.createGain();
      master.gain.value = (parseInt(vol.value, 10) || 0) / 100 * 0.6;
      master.connect(ctx.destination);
      step = 0;
      nextTime = ctx.currentTime + 0.05;
      startedAt = nextTime;
      playing = true;
      playBtn.innerHTML = '&#10074;&#10074;';
      playBtn.setAttribute('aria-label', 'Pause');
      info.textContent = 'stereo / 22 khz / playing';
      pump();
      sched = window.setInterval(pump, 100);
      tick = window.setInterval(frame, 200);
    };

    function halt() {
      window.clearInterval(sched);
      window.clearInterval(tick);
      window.clearTimeout(loadTimer);
      loading = false;
      playing = false;
      bar.classList.remove('is-loading');
      if (master) { master.gain.setTargetAtTime(0, ctx.currentTime, 0.03); const m = master; window.setTimeout(() => m.disconnect(), 300); master = null; }
      playBtn.innerHTML = '&#9654;';
      playBtn.setAttribute('aria-label', 'Play');
      bars.forEach((b) => { b.style.height = ''; });
    }

    const start = () => {
      halt();
      loading = true;
      bar.classList.add('is-loading');
      fill.style.width = '100%';
      info.textContent = 'loading song... (could be a while)';
      loadTimer = window.setTimeout(begin, reduced ? 100 : 1100);
    };

    playBtn.addEventListener('click', () => {
      if (playing || loading) { halt(); info.textContent = 'paused'; fill.style.width = '0%'; timeEl.textContent = '00:00'; } else start();
    });
    $('[data-ik-stop]').addEventListener('click', () => { halt(); timeEl.textContent = '00:00'; fill.style.width = '0%'; info.textContent = 'stereo / 22 khz / ready'; });
    $('[data-ik-next]').addEventListener('click', () => select(index + 1, playing || loading));
    $('[data-ik-prev]').addEventListener('click', () => select(index - 1, playing || loading));
    vol.addEventListener('input', () => { if (master) master.gain.value = (parseInt(vol.value, 10) || 0) / 100 * 0.6; });

    const chips = [...root.querySelectorAll('[data-ik-chip]')];
    const skin = (name) => {
      root.dataset.ikSkin = name;
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.ikChip === name)));
      try { localStorage.setItem(KEY + ':skin', name); } catch (err) { /* ignore */ }
    };
    chips.forEach((c) => c.addEventListener('click', () => skin(c.dataset.ikChip)));
    try { const s = localStorage.getItem(KEY + ':skin'); if (s && chips.some((c) => c.dataset.ikChip === s)) skin(s); } catch (err) { /* ignore */ }

    select(0, false);
    document.addEventListener('visibilitychange', () => { if (document.hidden && playing && ctx) ctx.suspend(); else if (ctx && playing) ctx.resume(); });
  });
})();
