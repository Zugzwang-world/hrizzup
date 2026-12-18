(() => {
  'use strict';
  const KEY = 'ik:dusk-handheld-fan-column:shouts';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const createSynth = (tracks) => {
    let ctx = null, master = null, timer = null, idx = 0, step = 0, nextTime = 0, startedAt = 0, playing = false, vol = 0.5;
    const total = (i) => tracks[i].notes.reduce((s, n) => s + n[1], 0) * 60 / tracks[i].tempo;
    const tone = (f, t, len, type, peak) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + len + 0.05);
    };
    const pump = () => {
      const tr = tracks[idx]; const beat = 60 / tr.tempo;
      while (nextTime < ctx.currentTime + 0.35) {
        const n = tr.notes[step % tr.notes.length];
        if (n[0] !== null) {
          const f = tr.root * Math.pow(2, n[0] / 12);
          tone(f, nextTime, n[1] * beat * 0.95, tr.wave, 0.22);
          if (step % 2 === 0) tone(f / 2, nextTime, n[1] * beat * 1.4, 'triangle', 0.16);
        }
        nextTime += n[1] * beat; step += 1;
      }
    };
    const api = {
      get playing() { return playing; },
      get index() { return idx; },
      get length() { return tracks.length; },
      title: (i) => tracks[i === undefined ? idx : i].title,
      duration: (i) => total(i === undefined ? idx : i),
      elapsed: () => (ctx ? Math.max(0, ctx.currentTime - startedAt) % total(idx) : 0),
      volume: (v) => { vol = v; if (master) master.gain.value = v; },
      play: () => {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.gain.value = vol; master.connect(ctx.destination); nextTime = ctx.currentTime + 0.05; startedAt = ctx.currentTime; }
        ctx.resume(); playing = true;
        if (!timer) timer = setInterval(pump, 120);
        return true;
      },
      pause: () => { playing = false; if (ctx) ctx.suspend(); },
      select: (i) => {
        idx = (i + tracks.length) % tracks.length; step = 0;
        if (ctx) { nextTime = ctx.currentTime + 0.05; startedAt = ctx.currentTime; }
      },
    };
    return api;
  };
  const mmss = (s) => { s = Math.floor(s); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

  const TRACKS = [
    { title: 'Low Tide Lullaby (loop)', tempo: 66, root: 220, wave: 'sine',
      notes: [[12, 1], [10, 1], [7, 2], [3, 1], [7, 1], [10, 2], [null, 1], [8, 1], [7, 1], [5, 1], [3, 2], [0, 2], [null, 2], [3, 1], [5, 1], [7, 3], [null, 1]] },
    { title: 'Station at 4 a.m.', tempo: 84, root: 196, wave: 'triangle',
      notes: [[0, 1], [3, 1], [7, 1], [3, 1], [0, 1], [3, 1], [8, 2], [7, 1], [5, 1], [3, 1], [5, 1], [7, 2], [null, 2], [10, 1], [8, 1], [7, 2]] },
    { title: 'The Keeper Leaves (slow)', tempo: 54, root: 174.6, wave: 'sine',
      notes: [[7, 2], [5, 1], [3, 1], [0, 3], [null, 1], [3, 2], [5, 1], [7, 1], [10, 3], [null, 1], [8, 2], [7, 1], [5, 1], [3, 4]] },
  ];

  document.querySelectorAll('.ik-dusk-handheld-fan-column').forEach((root) => {
    const synth = createSynth(TRACKS);
    const playBtn = root.querySelector('[data-act="play"]');
    const timeEl = root.querySelector('[data-time]');
    const titleEl = root.querySelector('[data-title]');
    let tick = null;
    const paint = () => {
      timeEl.textContent = mmss(synth.elapsed()) + ' / ' + mmss(synth.duration());
      titleEl.textContent = (synth.index + 1) + '. ' + synth.title() + (synth.playing ? '' : ' (paused)');
    };
    const setPlaying = (on) => {
      playBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      playBtn.setAttribute('aria-label', on ? 'Pause' : 'Play');
      if (on) { tick = tick || setInterval(paint, 500); } else { clearInterval(tick); tick = null; }
      paint();
    };
    root.querySelector('[data-act="play"]').addEventListener('click', () => {
      if (synth.playing) { synth.pause(); setPlaying(false); } else { setPlaying(synth.play()); }
    });
    root.querySelector('[data-act="prev"]').addEventListener('click', () => { synth.select(synth.index - 1); paint(); });
    root.querySelector('[data-act="next"]').addEventListener('click', () => { synth.select(synth.index + 1); paint(); });
    root.querySelector('.ik-dusk-handheld-fan-column__vol input').addEventListener('input', (e) => synth.volume(e.target.value / 100));
    synth.volume(0.45);
    document.addEventListener('visibilitychange', () => { if (document.hidden && synth.playing) { synth.pause(); setPlaying(false); } });

    // copy code
    const copyBtn = root.querySelector('[data-copy]');
    const code = root.querySelector('.ik-dusk-handheld-fan-column__code');
    const copied = root.querySelector('[data-copied]');
    copyBtn.addEventListener('click', () => {
      const done = () => { copied.textContent = 'copied!'; setTimeout(() => { copied.textContent = ''; }, 2000); };
      code.select();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code.value).then(done, () => { document.execCommand('copy'); done(); });
      } else { document.execCommand('copy'); done(); }
    });

    // shoutbox
    const list = root.querySelector('[data-shouts]');
    const seed = [['moth', 'the rain video made me cry in a good way'], ['kettle_ghost', 'linked you! the lamp button is perfect'], ['A.', 'is the keeper really gone?? no spoilers']];
    let shouts = seed;
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(s)) shouts = seed.concat(s); } catch (err) { /* ignore */ }
    const draw = () => {
      list.textContent = '';
      shouts.slice(-30).forEach(([who, msg]) => {
        const li = document.createElement('li'); const b = document.createElement('b');
        b.textContent = who + ': '; li.appendChild(b); li.appendChild(document.createTextNode(msg)); list.appendChild(li);
      });
      list.scrollTop = list.scrollHeight;
    };
    draw();
    root.querySelector('[data-shoutform]').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target; const who = f.who.value.trim(); const msg = f.msg.value.trim();
      if (!who || !msg) return;
      shouts.push([who, msg]); draw(); f.msg.value = '';
      try { localStorage.setItem(KEY, JSON.stringify(shouts.slice(seed.length).slice(-20))); } catch (err) { /* ignore */ }
    });

    // handheld
    const slides = root.querySelectorAll('.ik-dusk-handheld-fan-column__slide');
    const dots = root.querySelector('[data-dots]');
    const screen = root.querySelector('[data-screen]');
    const dev = root.querySelector('[data-console]');
    slides.forEach(() => dots.appendChild(document.createElement('i')));
    let cur = 0;
    const show = (n) => {
      cur = (n + slides.length) % slides.length;
      slides.forEach((s, i) => { if (i === cur) s.setAttribute('data-current', 'true'); else s.removeAttribute('data-current'); });
      dots.querySelectorAll('i').forEach((d, i) => { if (i === cur) d.setAttribute('data-on', ''); else d.removeAttribute('data-on'); });
    };
    show(0);
    root.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => show(cur + Number(b.dataset.go))));
    dev.addEventListener('keydown', (e) => {
      if (e.target !== dev) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1); }
    });
    const still = root.querySelector('[data-still]');
    still.addEventListener('click', () => {
      const on = still.getAttribute('aria-pressed') !== 'true';
      still.setAttribute('aria-pressed', on ? 'true' : 'false');
      still.textContent = on ? 'resume picture' : 'pause picture';
      if (on) screen.setAttribute('data-still', ''); else screen.removeAttribute('data-still');
    });
    if (reduce) screen.setAttribute('data-still', '');
  });
})();
