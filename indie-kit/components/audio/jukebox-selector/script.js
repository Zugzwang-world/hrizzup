(() => {
  'use strict';
  const AC = window.AudioContext || window.webkitAudioContext;
  const LETTERS = ['A', 'B', 'C'];
  const NUMBERS = ['1', '2', '3', '4'];
  const SCALES = {
    major: [0, 2, 4, 7, 9, 12, 14],
    minor: [0, 3, 5, 7, 10, 12, 15],
    blues: [0, 3, 5, 6, 7, 10, 12],
  };
  // title, root semitone from A2, scale, beats per minute, wave, seed
  const TRACKS = [
    ['Milkshake Moon', 3, 'major', 118, 'triangle', 11],
    ['Tail Fins & Trouble', 0, 'blues', 132, 'square', 23],
    ['Booth Seven Blues', 5, 'blues', 84, 'sawtooth', 37],
    ['Pie Before Midnight', 7, 'major', 104, 'triangle', 41],
    ['Lonesome Neon', 2, 'minor', 92, 'sine', 53],
    ['Chrome Heart Shuffle', 0, 'major', 140, 'square', 67],
    ['Last Dance, Aisle 4', 9, 'minor', 76, 'triangle', 71],
    ['Rocket Soda Pop', 5, 'major', 150, 'square', 83],
    ['Sunday Gravy Waltz', 10, 'major', 96, 'sine', 97],
    ['Dust on the Dial', 3, 'minor', 100, 'sawtooth', 101],
    ['Mister Moonbeam', 7, 'blues', 112, 'triangle', 113],
    ['Closing Time Bell', 0, 'minor', 68, 'sine', 127],
  ];

  document.querySelectorAll('.ik-jukebox-selector').forEach((root) => {
    const q = (s) => root.querySelector('.ik-jukebox-selector__' + s);
    if (!AC) return;
    const list = q('list');
    const now = q('now');
    const code = q('code');
    const creditEl = q('credits');
    const slider = q('slider');
    let ctx = null, master = null, timer = 0, nextTime = 0, step = 0, melody = null, track = null;
    let letter = null, credits = 3, idx = -1;
    const keys = {};
    const slips = [];

    function melodyFor(t) {
      let s = t[5];
      const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
      const sc = SCALES[t[2]];
      const out = [];
      let at = 2;
      for (let i = 0; i < 16; i += 1) {
        if (rnd() < 0.2) { out.push(null); continue; }
        at = Math.max(0, Math.min(sc.length - 1, at + Math.round(rnd() * 4 - 2)));
        out.push(sc[at]);
      }
      out[0] = sc[0];
      return out;
    }

    function note(f, t, d, v, type) {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.03);
    }
    function schedule() {
      const beat = 60 / track[3] / 2;
      while (nextTime < ctx.currentTime + 0.3) {
        const n = melody[step % 16];
        const root = 110 * Math.pow(2, track[1] / 12);
        if (n !== null) note(root * 2 * Math.pow(2, n / 12), nextTime, beat * 1.7, 0.25, track[4]);
        if (step % 4 === 0) note(root, nextTime, beat * 3, 0.38, 'sine');
        if (step % 2 === 0) note(6000, nextTime, 0.03, 0.04, 'square');
        nextTime += beat;
        step += 1;
      }
    }
    function updateCredits() { creditEl.textContent = 'CREDIT ' + credits; }

    function play(i) {
      if (credits < 1) { now.textContent = 'Insert a coin, friend.'; return false; }
      credits -= 1;
      updateCredits();
      if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination); }
      if (ctx.state === 'suspended') ctx.resume();
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.value = slider.value / 100;
      idx = i; track = TRACKS[i]; melody = melodyFor(track);
      step = 0; nextTime = ctx.currentTime + 0.1;
      clearInterval(timer);
      timer = setInterval(schedule, 70);
      schedule();
      root.classList.add('ik-jukebox-selector--playing');
      now.textContent = 'NOW PLAYING: ' + LETTERS[Math.floor(i / 4)] + NUMBERS[i % 4] + ' - ' + track[0];
      slips.forEach((s, n) => s.classList.toggle('ik-jukebox-selector__slip--on', n === i));
      return true;
    }
    function stop() {
      clearInterval(timer);
      if (master) master.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      root.classList.remove('ik-jukebox-selector--playing');
      slips.forEach((s) => s.classList.remove('ik-jukebox-selector__slip--on'));
      now.textContent = 'Stopped. Pick another?';
      idx = -1;
    }
    function pickLetter(l) {
      letter = l;
      code.textContent = l + '_';
      Object.values(keys).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.key === l)));
    }
    function pickNumber(n) {
      if (!letter) { code.textContent = '?_'; now.textContent = 'Pick a letter first.'; return; }
      const i = LETTERS.indexOf(letter) * 4 + NUMBERS.indexOf(n);
      code.textContent = letter + n;
      play(i);
      letter = null;
      Object.values(keys).forEach((b) => b.setAttribute('aria-pressed', 'false'));
    }

    TRACKS.forEach((t, i) => {
      const li = document.createElement('li');
      li.className = 'ik-jukebox-selector__slip';
      const b = document.createElement('b'); b.textContent = LETTERS[Math.floor(i / 4)] + NUMBERS[i % 4];
      const s = document.createElement('span'); s.textContent = t[0];
      li.append(b, s);
      list.appendChild(li);
      slips.push(li);
    });
    function makeKey(row, label, fn) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'ik-jukebox-selector__key'; b.textContent = label;
      b.dataset.key = label; b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', (isNaN(label) ? 'Letter ' : 'Number ') + label);
      b.addEventListener('click', () => fn(label));
      row.appendChild(b); keys[label] = b;
    }
    LETTERS.forEach((l) => makeKey(q('row--letters'), l, pickLetter));
    NUMBERS.forEach((n) => makeKey(q('row--numbers'), n, pickNumber));
    q('coin').addEventListener('click', () => { credits = Math.min(9, credits + 1); updateCredits(); now.textContent = 'Clink! Thank you kindly.'; });
    q('stop').addEventListener('click', stop);
    slider.addEventListener('input', () => { if (master && idx >= 0) master.gain.value = slider.value / 100; });
    document.addEventListener('visibilitychange', () => { if (document.hidden && idx >= 0) stop(); });
    updateCredits();
  });
})();
