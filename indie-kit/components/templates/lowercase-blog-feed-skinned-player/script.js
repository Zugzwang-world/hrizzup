(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const LINES = [
    'welcome, friend of the small hours',
    'now with 40% more kettle',
    'please wipe your feet on the scroll bar',
    'est. when the caps lock died',
    'everything here was made on a train',
  ];
  const SCALES = {
    minor: [0, 2, 3, 5, 7, 8, 10], major: [0, 2, 4, 5, 7, 9, 11],
    dorian: [0, 2, 3, 5, 7, 9, 10], pent: [0, 2, 4, 7, 9], hijaz: [0, 1, 4, 5, 7, 8, 10],
  };
  const TRACKS = [
    ['rainy bus window', 84, 57, 'minor', 3, 'triangle'], ['lamp walk', 100, 60, 'pent', 11, 'square'],
    ['kettle counts to two', 72, 52, 'dorian', 5, 'triangle'], ['soup weather', 66, 55, 'major', 8, 'sine'],
    ['fourth stair', 108, 62, 'pent', 21, 'square'], ['grey of 3am', 60, 50, 'minor', 2, 'sine'],
    ['rice cooker waltz', 90, 57, 'major', 14, 'triangle'], ['back button blues', 78, 53, 'dorian', 17, 'square'],
    ['bench (nothing happens)', 70, 59, 'pent', 30, 'sine'], ['tree i did not know', 96, 55, 'hijaz', 6, 'triangle'],
    ['guestbook says nice', 112, 64, 'major', 9, 'square'], ['old (backup)', 76, 48, 'minor', 40, 'triangle'],
    ['goodnight, desk', 58, 52, 'dorian', 13, 'sine'],
  ];
  const STEPS = 64;
  const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const rng = (seed) => () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // Rotating header lines.
  document.querySelectorAll('.ik-lowercase-blog-feed-skinned-player').forEach((root) => {
    const P = 'ik-lowercase-blog-feed-skinned-player';
    const q = (s) => root.querySelector('.' + P + s);
    const line = q('__line');
    const nextBtn = q('__next');
    let li = 0;
    const swap = () => {
      li = (li + 1) % LINES.length;
      if (reduce.matches) { line.textContent = LINES[li]; return; }
      line.classList.add(P + '__line--out');
      setTimeout(() => { line.textContent = LINES[li]; line.classList.remove(P + '__line--out'); }, 500);
    };
    if (nextBtn) nextBtn.addEventListener('click', swap);
    if (!reduce.matches) setInterval(() => { if (!document.hidden) swap(); }, 5000);

    // Player.
    const player = q('__player');
    if (!player) return;
    const list = q('__playlist');
    const timeEl = q('__time');
    const nowEl = q('__now');
    const canvas = q('__viz');
    const g2 = canvas.getContext('2d');
    const vol = player.querySelector('input[type="range"]');
    const playBtn = q('__play');
    const pauseBtn = q('__pause');
    let ctx = null, master = null, analyser = null, noiseBuf = null;
    let cur = 0, step = 0, nextT = 0, started = 0, timer = null, raf = 0, playing = false, melody = null;

    const buttons = TRACKS.map((t, i) => {
      const li2 = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = t[0];
      b.addEventListener('click', () => { load(i); play(); });
      li2.appendChild(b);
      list.appendChild(li2);
      return b;
    });

    const build = (i) => {
      const [, bpm, root0, scale, seed] = TRACKS[i];
      const r = rng(seed * 97 + 5);
      const sc = SCALES[scale];
      let deg = 2;
      const mel = [];
      for (let s = 0; s < STEPS; s++) {
        if (r() < 0.3 && s % 4 !== 0) { mel.push(null); continue; }
        deg = Math.max(0, Math.min(sc.length * 2 - 1, deg + Math.round((r() - 0.5) * 4)));
        const oct = Math.floor(deg / sc.length) * 12;
        mel.push(root0 + 12 + sc[deg % sc.length] + oct);
      }
      return { mel, step: 60 / bpm / 2, root: root0 - 12, sc };
    };
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

    const tone = (freq, t, dur, type, level) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(level, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(master);
      o.start(t); o.stop(t + dur + 0.02);
    };
    const tick = (t) => {
      const s = ctx.createBufferSource();
      const g = ctx.createGain();
      const f = ctx.createBiquadFilter();
      s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = 6000;
      g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      s.connect(f).connect(g).connect(master);
      s.start(t); s.stop(t + 0.05);
    };

    const schedule = () => {
      while (nextT < ctx.currentTime + 0.2) {
        const type = TRACKS[cur][5];
        const n = melody.mel[step];
        if (n !== null) tone(hz(n), nextT, melody.step * 1.6, type, 0.14);
        if (step % 8 === 0) tone(hz(melody.root), nextT, melody.step * 6, 'sine', 0.2);
        if (step % 8 === 4) tone(hz(melody.root + melody.sc[4 % melody.sc.length]), nextT, melody.step * 3, 'sine', 0.12);
        if (step % 2 === 1) tick(nextT);
        nextT += melody.step;
        step += 1;
        if (step >= STEPS) { clearInterval(timer); timer = null; setTimeout(() => { playing = false; load((cur + 1) % TRACKS.length); play(); }, Math.max(0, (nextT - ctx.currentTime) * 1000)); return; }
      }
    };

    const total = () => STEPS * melody.step;
    const mark = () => buttons.forEach((b, i) => { if (i === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    function load(i) {
      cur = i; melody = build(i); step = 0;
      if (timer) { clearInterval(timer); timer = null; }
      nowEl.textContent = `${i + 1}. ${TRACKS[i][0]} (${mmss(total())})`;
      timeEl.textContent = '00:00';
      mark();
    }
    function ensureCtx() {
      if (ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = parseFloat(vol.value);
      analyser = ctx.createAnalyser(); analyser.fftSize = 64;
      master.connect(analyser); analyser.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1;
    }
    function draw() {
      raf = 0;
      if (!playing) return;
      const elapsed = Math.max(0, ctx.currentTime - started);
      timeEl.textContent = mmss(Math.min(elapsed, total()));
      if (!reduce.matches) {
        const data = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(data);
        g2.clearRect(0, 0, 72, 28);
        g2.fillStyle = '#9be564';
        for (let b = 0; b < 12; b++) {
          const v = Math.round((data[b] / 255) * 14) * 2;
          g2.fillRect(b * 6, 28 - v, 4, v);
        }
      }
      raf = requestAnimationFrame(draw);
    }
    function play() {
      ensureCtx();
      if (!playing) {
        ctx.resume();
        playing = true;
        if (!timer) {
          if (step === 0) { started = ctx.currentTime; nextT = ctx.currentTime + 0.05; }
          timer = setInterval(schedule, 40);
        }
        if (!raf) raf = requestAnimationFrame(draw);
        playBtn.setAttribute('aria-pressed', 'true');
        pauseBtn.setAttribute('aria-pressed', 'false');
      }
    }
    function pause() {
      if (!playing) return;
      playing = false;
      ctx.suspend();
      playBtn.setAttribute('aria-pressed', 'false');
      pauseBtn.setAttribute('aria-pressed', 'true');
    }
    function stop() {
      playing = false;
      if (timer) { clearInterval(timer); timer = null; }
      if (ctx) { ctx.close(); ctx = null; }
      step = 0;
      timeEl.textContent = '00:00';
      g2.clearRect(0, 0, 72, 28);
      playBtn.setAttribute('aria-pressed', 'false');
      pauseBtn.setAttribute('aria-pressed', 'false');
    }
    const go = (i) => { const was = playing; stop(); load(i); if (was) play(); };
    playBtn.addEventListener('click', play);
    pauseBtn.addEventListener('click', pause);
    q('__stop').addEventListener('click', stop);
    q('__prev').addEventListener('click', () => go((cur + TRACKS.length - 1) % TRACKS.length));
    q('__nexttrack').addEventListener('click', () => go((cur + 1) % TRACKS.length));
    vol.addEventListener('input', () => { if (master) master.gain.value = parseFloat(vol.value); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; } else if (!document.hidden && playing && !raf) raf = requestAnimationFrame(draw); });
    load(0);
  });
})();
