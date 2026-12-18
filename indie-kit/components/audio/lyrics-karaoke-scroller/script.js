(() => {
  'use strict';
  const AC = window.AudioContext || window.webkitAudioContext;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BPM = 104;
  const BEAT = 60 / BPM;
  const BEATS_PER_LINE = 4;
  const LINES = [
    'Toast pops up at the end of the world',
    "and I'm still in my socks, still in my socks",
    'The moon wears a hat of old bus tickets',
    'and the pigeons all know the words',
    'Sing it loud, sing it wrong, sing it twice',
    'nobody here is keeping score',
    'Sing it loud, sing it wrong, sing it twice',
    "then we'll go and do it some more",
  ];
  // Eight eighth-notes per line, as scale steps in C major pentatonic (null = rest). Phrase index per line:
  const PHRASES = [
    [0, 2, 4, 2, 5, 4, 2, null],
    [4, 4, 5, 4, 2, 0, 2, null],
    [5, 7, 5, 4, 5, 7, 9, null],
    [9, 7, 5, 4, 2, 4, 0, null],
  ];
  const LINE_PHRASE = [0, 1, 2, 3, 2, 1, 2, 3];
  const PENT = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];

  document.querySelectorAll('.ik-lyrics-karaoke-scroller').forEach((root) => {
    const q = (s) => root.querySelector('.ik-lyrics-karaoke-scroller__' + s);
    if (!AC) return;
    const listEl = q('lines');
    const playBtn = q('play');
    const slider = q('slider');
    const total = LINES.length * BEATS_PER_LINE;
    let ctx = null, master = null, timer = 0, raf = 0;
    let playing = false, startTime = 0, nextEighth = 0, posBeats = 0, shownLine = -1;
    const lineEls = [];
    const wordEls = [];

    LINES.forEach((text, i) => {
      const li = document.createElement('li');
      li.className = 'ik-lyrics-karaoke-scroller__line';
      li.tabIndex = 0;
      li.setAttribute('role', 'button');
      li.setAttribute('aria-label', 'Jump to line ' + (i + 1) + ': ' + text);
      const words = text.split(' ').map((w) => {
        const s = document.createElement('span');
        s.className = 'ik-lyrics-karaoke-scroller__word';
        s.textContent = w;
        li.appendChild(s);
        return s;
      });
      const jump = () => seek(i * BEATS_PER_LINE);
      li.addEventListener('click', jump);
      li.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jump(); } });
      listEl.appendChild(li);
      lineEls.push(li);
      wordEls.push(words);
    });

    function note(f, t, d, v, type) {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.03);
    }
    function schedule() {
      while (startTime + nextEighth * BEAT / 2 < ctx.currentTime + 0.3) {
        const t = startTime + nextEighth * BEAT / 2;
        const n = nextEighth % (total * 2);
        const line = Math.floor(n / 8);
        const k = PHRASES[LINE_PHRASE[line]][n % 8];
        if (k !== null) note(261.6 * Math.pow(2, PENT[k] / 12), t, BEAT * 0.8, 0.26, 'triangle');
        if (n % 4 === 0) note(65.4 * Math.pow(2, (line % 2 ? 7 : 0) / 12), t, BEAT * 1.9, 0.4, 'sine');
        if (n % 2 === 1) note(7000, t, 0.025, 0.03, 'square');
        nextEighth += 1;
      }
    }
    function paint(beats) {
      beats = ((beats % total) + total) % total;
      const line = Math.floor(beats / BEATS_PER_LINE) % LINES.length;
      const frac = (beats % BEATS_PER_LINE) / BEATS_PER_LINE;
      if (line !== shownLine) {
        shownLine = line;
        lineEls.forEach((el, i) => {
          el.classList.toggle('ik-lyrics-karaoke-scroller__line--now', i === line);
          el.classList.toggle('ik-lyrics-karaoke-scroller__line--done', i < line);
          if (i !== line) wordEls[i].forEach((w) => w.style.setProperty('--ik-fill', i < line ? '100%' : '0%'));
          if (i === line) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current');
        });
        const h = parseFloat(getComputedStyle(root).getPropertyValue('--ik-line-h')) || 62;
        listEl.style.setProperty('--ik-shift', (-line * h) + 'px');
      }
      const words = wordEls[line];
      words.forEach((w, i) => {
        const p = Math.max(0, Math.min(1, frac * 1.15 * words.length - i));
        w.style.setProperty('--ik-fill', (p * 100).toFixed(1) + '%');
      });
      root.style.setProperty('--ik-progress', ((beats / total) * 100).toFixed(1) + '%');
    }
    function loop() {
      posBeats = Math.max(0, (ctx.currentTime - startTime) / BEAT) % total;
      paint(posBeats);
      if (playing) raf = reduce ? setTimeout(loop, 160) : requestAnimationFrame(loop);
    }
    function begin(fromBeats) {
      if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination); }
      if (ctx.state === 'suspended') ctx.resume();
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.value = slider.value / 100;
      startTime = ctx.currentTime + 0.08 - fromBeats * BEAT;
      nextEighth = Math.ceil(fromBeats * 2);
      playing = true;
      clearInterval(timer);
      timer = setInterval(schedule, 70);
      schedule();
      playBtn.innerHTML = '&#10074;&#10074;';
      playBtn.setAttribute('aria-label', 'Pause');
      cancelAnimationFrame(raf); clearTimeout(raf);
      loop();
    }
    function pause() {
      playing = false;
      clearInterval(timer);
      cancelAnimationFrame(raf); clearTimeout(raf);
      if (master) master.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
      playBtn.innerHTML = '&#9654;';
      playBtn.setAttribute('aria-label', 'Play');
    }
    function seek(beats) {
      posBeats = beats;
      if (playing) { pause(); begin(beats); } else { shownLine = -1; paint(beats); }
    }
    playBtn.addEventListener('click', () => (playing ? pause() : begin(posBeats)));
    q('restart').addEventListener('click', () => seek(0));
    slider.addEventListener('input', () => { if (master && playing) master.gain.value = slider.value / 100; });
    document.addEventListener('visibilitychange', () => { if (document.hidden && playing) pause(); });
    paint(0);
  });
})();
