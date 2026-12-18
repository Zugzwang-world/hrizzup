(() => {
  'use strict';
  const AC = window.AudioContext || window.webkitAudioContext;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STEPS = 32;
  const TEETH = 10;
  const STEPS_PER_TURN = 8;
  // Teeth are a C major pentatonic across two octaves, from C5.
  const SEMI = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
  const TUNE = [
    [4, 0], [], [2], [3], [4], [], [3], [2], [1, 0], [], [2], [], [4, 1], [], [], [],
    [5, 2], [], [4], [3], [2], [], [3], [4], [3, 1], [], [2], [1], [0], [], [], [],
  ];

  document.querySelectorAll('.ik-music-box-crank').forEach((root) => {
    const q = (s) => root.querySelector('.ik-music-box-crank__' + s);
    const canvas = q('canvas');
    if (!canvas || !AC) return;
    const g = canvas.getContext('2d');
    const wheel = q('wheel');
    const auto = q('auto');
    const slider = q('slider');
    const readout = q('readout');
    const css = getComputedStyle(root);
    const col = (n, d) => css.getPropertyValue(n).trim() || d;
    let ctx = null, master = null;
    let pos = 0, turn = 0, raf = 0, autoOn = false, last = 0;
    const vib = new Array(TEETH).fill(0);

    function ensure() {
      if (!ctx) { ctx = new AC(); master = ctx.createGain(); master.gain.value = slider.value / 100; master.connect(ctx.destination); }
      if (ctx.state === 'suspended') ctx.resume();
    }
    function pluck(tooth) {
      ensure();
      const t = ctx.currentTime;
      const f = 523.25 * Math.pow(2, SEMI[tooth] / 12);
      [[1, 0.32, 1.9], [2.76, 0.1, 0.7], [5.4, 0.04, 0.3]].forEach(([m, v, d]) => {
        const o = ctx.createOscillator(); const e = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f * m;
        e.gain.setValueAtTime(v, t);
        e.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(e); e.connect(master); o.start(t); o.stop(t + d + 0.05);
      });
      vib[tooth] = 1;
    }

    function draw() {
      const w = canvas.width, h = canvas.height;
      const edge = 150;
      const colW = 38;
      const rowH = h / (TEETH + 1);
      g.clearRect(0, 0, w, h);
      // brass cylinder
      const grad = g.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, col('--ik-brass-dark', '#8a6a1c'));
      grad.addColorStop(0.25, col('--ik-brass', '#e0b04a'));
      grad.addColorStop(0.5, '#fff0b0');
      grad.addColorStop(0.75, col('--ik-brass', '#e0b04a'));
      grad.addColorStop(1, col('--ik-brass-dark', '#8a6a1c'));
      g.fillStyle = grad;
      g.fillRect(edge, 0, w - edge, h);
      // faint ring lines that glide with the barrel
      g.strokeStyle = 'rgba(80, 50, 5, 0.25)';
      g.lineWidth = 2;
      for (let c = -1; c < 20; c += 1) {
        const x = edge + (c - (pos % 1) + 0.5) * colW;
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
      }
      // pins
      g.fillStyle = col('--ik-pin', '#5a3d0c');
      const base = Math.floor(pos);
      for (let c = 0; c < 20; c += 1) {
        const stepIdx = (base + c) % STEPS;
        const x = edge + (base + c - pos) * colW + colW / 2;
        TUNE[stepIdx].forEach((tooth) => {
          const y = (tooth + 1) * rowH;
          g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#fff3c0'; g.beginPath(); g.arc(x - 2, y - 2, 2.2, 0, Math.PI * 2); g.fill();
          g.fillStyle = col('--ik-pin', '#5a3d0c');
        });
      }
      // comb of teeth
      g.fillStyle = '#2a1608';
      g.fillRect(0, 0, edge - 30, h);
      for (let i = 0; i < TEETH; i += 1) {
        const y = (i + 1) * rowH + Math.sin(performance.now() / 18 + i) * vib[i] * 3;
        const len = edge + 4 - (TEETH - i) * 7;
        const sg = g.createLinearGradient(0, y - 5, 0, y + 5);
        sg.addColorStop(0, '#fff'); sg.addColorStop(0.5, col('--ik-steel', '#cfd6df')); sg.addColorStop(1, '#5d6570');
        g.fillStyle = sg;
        g.fillRect(24, y - 5, len, 10);
        g.fillStyle = '#111';
        g.fillRect(12, y - 9, 14, 18);
      }
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.fillRect(edge - 4, 0, 6, h);
    }
    function paintWheel() {
      wheel.style.setProperty('--ik-turn', turn + 'deg');
      const inBar = Math.floor(pos % STEPS);
      wheel.setAttribute('aria-valuenow', String(inBar));
      wheel.setAttribute('aria-valuetext', 'step ' + (inBar + 1) + ' of ' + STEPS);
      readout.textContent = 'bar ' + (Math.floor((pos % (STEPS * 2)) / 16) + 1) + ' of 2';
    }
    function loop(now) {
      if (autoOn) {
        const dt = Math.min(0.1, (now - (last || now)) / 1000);
        advance(dt * 3.2);
      }
      last = now;
      let alive = autoOn;
      for (let i = 0; i < TEETH; i += 1) { if (vib[i] > 0.01) { vib[i] *= 0.9; alive = true; } else vib[i] = 0; }
      draw();
      raf = alive ? requestAnimationFrame(loop) : 0;
      if (!alive) last = 0;
    }
    function kick() { if (!raf && !document.hidden) raf = requestAnimationFrame(loop); }

    function advance(steps) {
      // steps may be negative: the barrel turns back silently, like a real one.
      const before = Math.floor(pos);
      pos = Math.max(0, pos + steps);
      turn += (steps / STEPS_PER_TURN) * 360;
      const after = Math.floor(pos);
      for (let s = before + 1; s <= after; s += 1) TUNE[s % STEPS].forEach(pluck);
      paintWheel();
      if (reduce) draw();
    }

    let dragging = false, lastAng = 0;
    const angleAt = (e) => {
      const r = wheel.getBoundingClientRect();
      return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
    };
    wheel.addEventListener('pointerdown', (e) => {
      dragging = true; lastAng = angleAt(e); wheel.setPointerCapture(e.pointerId); wheel.focus();
      if (autoOn) toggleAuto(false);
    });
    wheel.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const a = angleAt(e);
      let d = a - lastAng;
      if (d > 180) d -= 360;
      if (d < -180) d += 360;
      lastAng = a;
      advance((d / 360) * STEPS_PER_TURN);
      kick();
    });
    const end = () => { dragging = false; };
    wheel.addEventListener('pointerup', end);
    wheel.addEventListener('pointercancel', end);
    wheel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === ' ') { e.preventDefault(); advance(1); kick(); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); advance(-1); kick(); }
    });

    function toggleAuto(v) {
      autoOn = v;
      auto.setAttribute('aria-pressed', String(v));
      auto.textContent = v ? 'Let it rest' : 'Wind it up for me';
      if (v) { ensure(); kick(); }
    }
    auto.addEventListener('click', () => toggleAuto(!autoOn));
    q('rewind').addEventListener('click', () => { toggleAuto(false); pos = 0; turn = 0; paintWheel(); draw(); });
    slider.addEventListener('input', () => { if (master) master.gain.value = slider.value / 100; });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; if (autoOn) toggleAuto(false); } });
    paintWheel();
    draw();
  });
})();
