(() => {
  'use strict';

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
    { title: 'curtains', tempo: 78, root: 261.6, wave: 'triangle', notes: [[0, 1], [4, 1], [7, 2], [4, 1], [0, 1], [-1, 2], [null, 1], [2, 1], [5, 1], [9, 2], [7, 1], [5, 1], [4, 2], [null, 2]] },
    { title: 'plastic stars', tempo: 104, root: 293.7, wave: 'square', notes: [[0, 0.5], [7, 0.5], [12, 0.5], [7, 0.5], [3, 0.5], [10, 0.5], [15, 0.5], [10, 0.5], [0, 0.5], [7, 0.5], [12, 1], [null, 1], [5, 0.5], [12, 0.5], [17, 1], [null, 1]] },
    { title: 'bus home, late', tempo: 60, root: 220, wave: 'sine', notes: [[0, 2], [3, 1], [7, 1], [5, 2], [3, 2], [0, 2], [-2, 1], [0, 1], [3, 4], [null, 2]] },
    { title: 'lamp on the floor', tempo: 70, root: 196, wave: 'sine', notes: [[7, 1.5], [5, 0.5], [3, 1], [0, 1], [3, 2], [null, 1], [10, 1], [8, 1], [7, 2], [5, 1], [3, 3]] },
    { title: 'small apology', tempo: 88, root: 246.9, wave: 'triangle', notes: [[0, 1], [2, 1], [3, 2], [7, 1], [5, 1], [3, 2], [2, 1], [0, 1], [-2, 2], [null, 2]] },
  ];
  document.querySelectorAll('.ik-microblog-scrapbook-gif-wall').forEach((root) => {
    const amp = root.querySelector('[data-webamp]');
    const wall = root.querySelector('.ik-microblog-scrapbook-gif-wall__wall');
    let lastCols = 0;
    const fillWall = () => {
      if (!wall) return;
      const cols = getComputedStyle(wall).gridTemplateColumns.split(' ').filter(Boolean).length;
      if (!cols || cols === lastCols) return;
      lastCols = cols;
      wall.querySelectorAll('[data-ik-filler]').forEach((n) => n.remove());
      let area = 0;
      wall.querySelectorAll('.ik-microblog-scrapbook-gif-wall__t').forEach((t) => {
        const c = t.classList;
        const w = c.contains('ik-microblog-scrapbook-gif-wall__t--w3') ? 3 : c.contains('ik-microblog-scrapbook-gif-wall__t--w2') ? 2 : 1;
        area += Math.min(w, cols) * (c.contains('ik-microblog-scrapbook-gif-wall__t--h2') ? 2 : 1);
      });
      const need = (cols - (area % cols)) % cols;
      for (let i = 0; i < need; i += 1) {
        const li = document.createElement('li');
        li.className = 'ik-microblog-scrapbook-gif-wall__t ik-microblog-scrapbook-gif-wall__t--pat' + ((i % 6) + 1);
        li.setAttribute('data-ik-filler', '');
        li.setAttribute('aria-hidden', 'true');
        wall.appendChild(li);
      }
    };
    fillWall();
    if (wall && 'ResizeObserver' in window) new ResizeObserver(fillWall).observe(wall);
    const synth = createSynth(TRACKS);
    const playBtn = root.querySelector('[data-w="play"]');
    const ttl = root.querySelector('[data-wtitle]'); const tm = root.querySelector('[data-wtime]');
    const trackBtns = root.querySelectorAll('[data-track]');
    let tick = null;
    const mark = () => trackBtns.forEach((b) => b.setAttribute('aria-current', String(Number(b.dataset.track) === synth.index && synth.playing)));
    const paint = () => {
      ttl.textContent = (synth.index + 1) + '. ' + synth.title() + (synth.playing ? '' : ' [stopped]');
      tm.textContent = mmss(synth.elapsed());
      mark();
    };
    const state = (on) => {
      playBtn.setAttribute('aria-pressed', String(on)); playBtn.setAttribute('aria-label', on ? 'Pause' : 'Play'); playBtn.textContent = on ? '||' : '>';
      if (on) { amp.setAttribute('data-playing', ''); tick = tick || setInterval(paint, 400); } else { amp.removeAttribute('data-playing'); clearInterval(tick); tick = null; }
      paint();
    };
    const open = () => { amp.hidden = false; playBtn.focus(); };
    root.querySelector('[data-open-player]').addEventListener('click', (e) => { e.preventDefault(); open(); });
    root.querySelector('[data-wclose]').addEventListener('click', () => { synth.pause(); state(false); amp.hidden = true; root.querySelector('[data-open-player]').focus(); });
    playBtn.addEventListener('click', () => { if (synth.playing) { synth.pause(); state(false); } else state(synth.play()); });
    root.querySelector('[data-w="stop"]').addEventListener('click', () => { synth.pause(); synth.select(synth.index); state(false); });
    root.querySelector('[data-w="prev"]').addEventListener('click', () => { synth.select(synth.index - 1); paint(); });
    root.querySelector('[data-w="next"]').addEventListener('click', () => { synth.select(synth.index + 1); paint(); });
    root.querySelector('[data-wvol]').addEventListener('input', (e) => synth.volume(e.target.value / 100));
    synth.volume(0.45);
    trackBtns.forEach((b) => b.addEventListener('click', () => {
      amp.hidden = false; synth.select(Number(b.dataset.track)); state(synth.play());
    }));
    document.addEventListener('visibilitychange', () => { if (document.hidden && synth.playing) { synth.pause(); state(false); } });
    root.querySelectorAll('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
  });
})();
