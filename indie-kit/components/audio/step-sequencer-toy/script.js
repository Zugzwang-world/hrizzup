(() => {
  'use strict';
  const AC = window.AudioContext || window.webkitAudioContext;
  const KEY = 'ik:step-sequencer-toy';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TRACKS = ['KICK', 'SNARE', 'HAT', 'BLEEP'];
  const BLEEP_NOTES = [0, 3, 7, 10, 12];
  const DEMO = [
    [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1],
    [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1],
    [0, 0, 1, 0, 0, 0, 3, 0, 0, 0, 2, 0, 0, 4, 0, 0],
  ];

  document.querySelectorAll('.ik-step-sequencer-toy').forEach((root) => {
    const q = (s) => root.querySelector('.ik-step-sequencer-toy__' + s);
    const board = q('board');
    const steps = Math.min(16, Math.max(4, parseInt(root.dataset.ikSteps, 10) || 16));
    let tempo = parseInt(root.dataset.ikTempo, 10) || 108;
    const playBtn = q('play');
    const tempoEl = q('tempo');
    const volEl = q('volume');
    const bpmNum = q('bpm-num');
    let ctx = null, master = null, timer = 0, ui = 0;
    let playing = false, cur = 0, nextTime = 0;
    const queue = [];
    // pattern[track][step]: 0 off, otherwise 1..5 (bleep note index + 1)
    let pattern = TRACKS.map(() => new Array(steps).fill(0));
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && saved.pattern && saved.pattern.length === 4) {
        pattern = saved.pattern.map((r) => Array.from({ length: steps }, (_, i) => r[i] || 0));
        tempo = saved.tempo || tempo;
      } else { pattern = DEMO.map((r) => r.slice(0, steps)); }
    } catch (err) { pattern = DEMO.map((r) => r.slice(0, steps)); }
    tempoEl.value = String(tempo);
    bpmNum.textContent = String(tempo);

    const cells = TRACKS.map((name, t) => {
      const row = document.createElement('div');
      row.className = 'ik-step-sequencer-toy__row';
      row.dataset.track = String(t);
      const label = document.createElement('span');
      label.className = 'ik-step-sequencer-toy__label';
      label.textContent = name;
      const wrap = document.createElement('div');
      wrap.className = 'ik-step-sequencer-toy__steps';
      wrap.style.gridTemplateColumns = 'repeat(' + steps + ', minmax(0, 1fr))';
      const list = [];
      for (let s = 0; s < steps; s += 1) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ik-step-sequencer-toy__step';
        b.setAttribute('aria-label', name + ' step ' + (s + 1));
        b.addEventListener('click', () => {
          pattern[t][s] = pattern[t][s] ? 0 : (t === 3 ? 1 + Math.floor(Math.random() * 5) : 1);
          paint();
          save();
          if (!playing) preview(t, pattern[t][s] || 1);
        });
        wrap.appendChild(b);
        list.push(b);
      }
      row.append(label, wrap);
      board.appendChild(row);
      return list;
    });

    function paint() {
      cells.forEach((list, t) => list.forEach((b, s) => b.setAttribute('aria-pressed', String(!!pattern[t][s]))));
    }
    function save() {
      try { localStorage.setItem(KEY, JSON.stringify({ pattern, tempo })); } catch (err) { /* ignore */ }
    }
    function ensure() {
      if (!ctx) {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = volEl.value / 100;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
    }

    function env(g, t, vol, dur) {
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    }
    function voice(track, v, t) {
      if (track === 0) {
        const o = ctx.createOscillator(); const g = ctx.createGain();
        o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.18);
        env(g, t, 0.9, 0.3); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.32);
      } else if (track === 1 || track === 2) {
        const dur = track === 1 ? 0.2 : 0.06;
        const len = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i += 1) d[i] = Math.random() * 2 - 1;
        const s = ctx.createBufferSource(); const f = ctx.createBiquadFilter(); const g = ctx.createGain();
        s.buffer = buf; f.type = 'highpass'; f.frequency.value = track === 1 ? 1500 : 7000;
        env(g, t, track === 1 ? 0.55 : 0.28, dur); s.connect(f); f.connect(g); g.connect(master); s.start(t);
        if (track === 1) {
          const o = ctx.createOscillator(); const og = ctx.createGain();
          o.type = 'triangle'; o.frequency.value = 190; env(og, t, 0.35, 0.12); o.connect(og); og.connect(master); o.start(t); o.stop(t + 0.14);
        }
      } else {
        const o = ctx.createOscillator(); const g = ctx.createGain();
        o.type = 'square'; o.frequency.value = 330 * Math.pow(2, BLEEP_NOTES[(v - 1) % 5] / 12);
        env(g, t, 0.2, 0.2); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.22);
      }
    }
    function preview(t, v) { ensure(); voice(t, v, ctx.currentTime + 0.01); }

    function schedule() {
      while (nextTime < ctx.currentTime + 0.15) {
        pattern.forEach((row, t) => { if (row[cur]) voice(t, row[cur], nextTime); });
        queue.push({ time: nextTime, step: cur });
        nextTime += 60 / tempo / 4;
        cur = (cur + 1) % steps;
      }
    }
    let shown = -1;
    function show() {
      if (!ctx) return;
      let hit = null;
      while (queue.length && queue[0].time <= ctx.currentTime) hit = queue.shift();
      if (hit && hit.step !== shown) {
        if (shown >= 0) cells.forEach((l) => l[shown].classList.remove('ik-step-sequencer-toy__step--now'));
        shown = hit.step;
        cells.forEach((l) => l[shown].classList.add('ik-step-sequencer-toy__step--now'));
      }
    }
    function clearMark() {
      if (shown >= 0) cells.forEach((l) => l[shown].classList.remove('ik-step-sequencer-toy__step--now'));
      shown = -1;
    }
    function start() {
      if (!AC) return;
      ensure();
      playing = true;
      cur = 0; queue.length = 0;
      nextTime = ctx.currentTime + 0.06;
      timer = setInterval(schedule, 25);
      ui = setInterval(show, reduce ? 120 : 30);
      playBtn.setAttribute('aria-pressed', 'true');
      playBtn.innerHTML = '&#9632; STOP';
    }
    function stop() {
      playing = false;
      clearInterval(timer); clearInterval(ui);
      clearMark();
      playBtn.setAttribute('aria-pressed', 'false');
      playBtn.innerHTML = '&#9654; PLAY';
    }
    playBtn.addEventListener('click', () => (playing ? stop() : start()));
    q('clear').addEventListener('click', () => { pattern = TRACKS.map(() => new Array(steps).fill(0)); paint(); save(); });
    q('demo').addEventListener('click', () => { pattern = DEMO.map((r) => r.slice(0, steps)); paint(); save(); });
    tempoEl.addEventListener('input', () => { tempo = parseInt(tempoEl.value, 10); bpmNum.textContent = String(tempo); save(); });
    volEl.addEventListener('input', () => { if (master) master.gain.value = volEl.value / 100; });
    document.addEventListener('visibilitychange', () => { if (document.hidden && playing) stop(); });
    paint();
  });
})();
