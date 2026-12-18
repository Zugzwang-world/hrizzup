(() => {
  'use strict';
  const KEY = 'ik:simon-says';
  const FREQ = [329.6, 261.6, 220, 164.8];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-simon-says').forEach((root) => {
    const q = (c) => root.querySelector('.ik-simon-says__' + c);
    const disc = q('disc'); const pads = [...root.querySelectorAll('.ik-simon-says__pad')];
    const count = q('count'); const status = q('status'); const bestEl = q('best');
    const startBtn = q('start'); const strictBtn = q('strict'); const soundBtn = q('sound'); const resetBtn = q('reset');
    const goal = Math.max(3, parseInt(root.dataset.ikWin, 10) || 12);
    const goalEl = q('goal'); if (goalEl) goalEl.textContent = goal;

    let seq = []; let pos = 0; let locked = true; let strict = false; let sound = false; let best = 0; let ctx = null;
    let timers = [];
    try { best = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { best = 0; }
    bestEl.textContent = best;

    const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); };
    const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
    const say = (t) => { status.textContent = t; };
    const show = (n) => { count.textContent = String(n).padStart(2, '0'); };

    const tone = (i, ms, wrong) => {
      if (!sound) return;
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();
        const o = ctx.createOscillator(); const g = ctx.createGain(); const t = ctx.currentTime;
        o.type = wrong ? 'sawtooth' : 'square'; o.frequency.value = wrong ? 110 : FREQ[i];
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + ms / 1000 + 0.05);
      } catch (err) { /* sound is optional */ }
    };
    const flash = (i, ms, wrong) => {
      pads[i].classList.add('is-lit'); tone(i, ms, wrong);
      later(() => pads[i].classList.remove('is-lit'), ms);
    };
    const setLocked = (v) => { locked = v; disc.classList.toggle('is-locked', v); };

    const playback = () => {
      setLocked(true); pos = 0; say('Watch...');
      const gap = Math.max(260, 620 - seq.length * 28); const on = gap * 0.7;
      seq.forEach((p, k) => later(() => flash(p, on), 700 + k * gap));
      later(() => { setLocked(false); say('Your turn!'); }, 700 + seq.length * gap);
    };
    const next = () => {
      seq.push(Math.floor(Math.random() * 4)); show(seq.length); playback();
    };
    const lose = () => {
      setLocked(true); tone(0, 600, true);
      pads.forEach((p) => p.classList.add('is-lit')); later(() => pads.forEach((p) => p.classList.remove('is-lit')), 400);
      count.textContent = '!!';
      if (strict) { say('Wrong note! Strict mode: back to the start. Press Start.'); seq = []; startBtn.textContent = 'Start'; }
      else { say('Oops, wrong pad. Watch it again.'); later(() => { show(seq.length); playback(); }, 900); }
    };
    const win = () => {
      setLocked(true); count.textContent = '**';
      say('You did it! Gold star for round ' + goal + '. Press Start to go again.');
      pads.forEach((p, i) => later(() => flash(i, 160), i * 200));
      seq = []; startBtn.textContent = 'Start';
    };
    const press = (i) => {
      if (locked) return;
      flash(i, 220);
      if (i !== seq[pos]) { lose(); return; }
      pos += 1;
      if (pos === seq.length) {
        if (seq.length > best) { best = seq.length; bestEl.textContent = best; try { localStorage.setItem(KEY, String(best)); } catch (err) { /* ignore */ } }
        if (seq.length >= goal) { later(win, 400); return; }
        setLocked(true); say('Nice! Next round...'); later(next, 900);
      }
    };
    const start = () => { clearTimers(); seq = []; startBtn.textContent = 'Restart'; next(); };
    const reset = () => {
      clearTimers(); seq = []; pos = 0; setLocked(true); count.textContent = '--'; startBtn.textContent = 'Start';
      pads.forEach((p) => p.classList.remove('is-lit')); say('Press Start. Reach round ' + goal + ' to win a gold star.');
    };

    pads.forEach((p, i) => p.addEventListener('click', () => press(i)));
    startBtn.addEventListener('click', start);
    resetBtn.addEventListener('click', reset);
    strictBtn.addEventListener('click', () => { strict = !strict; strictBtn.setAttribute('aria-pressed', String(strict)); });
    soundBtn.addEventListener('click', () => {
      sound = !sound; soundBtn.setAttribute('aria-pressed', String(sound)); soundBtn.textContent = sound ? 'Sound on' : 'Sound off';
      if (sound) tone(0, 140);
    });
    root.addEventListener('keydown', (e) => {
      const n = '1234'.indexOf(e.key);
      if (n > -1 && !e.repeat) press(n);
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden && !locked) clearTimers(); });
    // a quiet note so reduced-motion users know the lights still play, just without glow
    if (reduce.matches) disc.setAttribute('data-ik-calm', '');
    reset();
  });
})();
