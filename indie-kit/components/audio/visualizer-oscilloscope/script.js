(() => {
  'use strict';
  const AC = window.AudioContext || window.webkitAudioContext;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MELODY = [0, 3, 7, 12, 10, 7, 3, 7, 0, 5, 8, 12, 15, 12, 8, 5];
  const STEP = 0.2;

  document.querySelectorAll('.ik-visualizer-oscilloscope').forEach((root) => {
    const q = (s) => root.querySelector('.ik-visualizer-oscilloscope__' + s);
    const canvas = q('screen');
    if (!canvas || !AC) return;
    const g = canvas.getContext('2d');
    const readout = q('readout');
    const power = q('power');
    const timeEl = q('time');
    const volEl = q('volume');
    const waves = [...root.querySelectorAll('[data-wave]')];
    let wave = root.dataset.ikWave || 'square';
    let ctx = null, master = null, analyser = null, buf = null;
    let on = false, raf = 0, timer = 0, nextTime = 0, step = 0, tail = 0, frame = 0;

    const css = getComputedStyle(root);
    const color = (n, d) => css.getPropertyValue(n).trim() || d;

    function tone(freq, t, dur, type, vol) {
      const o = ctx.createOscillator();
      const e = ctx.createGain();
      o.type = type;
      o.frequency.value = freq;
      e.gain.setValueAtTime(0.0001, t);
      e.gain.exponentialRampToValueAtTime(vol, t + 0.02);
      e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(e);
      e.connect(master);
      o.start(t);
      o.stop(t + dur + 0.05);
    }

    function schedule() {
      while (nextTime < ctx.currentTime + 0.3) {
        const n = MELODY[step % MELODY.length];
        tone(220 * Math.pow(2, n / 12), nextTime, STEP * 1.6, wave, 0.28);
        if (step % 4 === 0) tone(110 * Math.pow(2, MELODY[step % MELODY.length] / 12), nextTime, STEP * 3, 'sine', 0.35);
        nextTime += STEP;
        step += 1;
      }
    }

    function drawGrid(w, h) {
      g.fillStyle = color('--ik-glass', '#04140a');
      g.fillRect(0, 0, w, h);
      g.strokeStyle = color('--ik-grid', '#1d5a33');
      g.lineWidth = 1;
      g.beginPath();
      for (let i = 0; i <= 8; i += 1) { const x = Math.round((w / 8) * i) + 0.5; g.moveTo(x, 0); g.lineTo(x, h); }
      for (let j = 0; j <= 6; j += 1) { const y = Math.round((h / 6) * j) + 0.5; g.moveTo(0, y); g.lineTo(w, y); }
      g.stroke();
      g.strokeStyle = color('--ik-grid', '#1d5a33');
      g.globalAlpha = 0.7;
      g.beginPath();
      for (let i = 0; i < 40; i += 1) {
        const x = (w / 40) * i;
        g.moveTo(x, h / 2 - 4); g.lineTo(x, h / 2 + 4);
      }
      for (let j = 0; j < 30; j += 1) {
        const y = (h / 30) * j;
        g.moveTo(w / 2 - 4, y); g.lineTo(w / 2 + 4, y);
      }
      g.stroke();
      g.globalAlpha = 1;
    }

    function draw() {
      const w = canvas.width, h = canvas.height;
      drawGrid(w, h);
      const trace = color('--ik-trace', '#5dff8f');
      g.strokeStyle = trace;
      g.lineWidth = 2.5;
      g.shadowColor = trace;
      g.shadowBlur = parseFloat(color('--ik-glow', '8')) || 8;
      g.beginPath();
      if (analyser && (on || ctx.currentTime < tail)) {
        analyser.getFloatTimeDomainData(buf);
        const span = Math.min(buf.length / 2, parseInt(timeEl.value, 10) || 700);
        let start = 0;
        for (let i = 1; i < buf.length / 2; i += 1) {
          if (buf[i - 1] < 0 && buf[i] >= 0) { start = i; break; }
        }
        for (let i = 0; i < span; i += 1) {
          const x = (i / (span - 1)) * w;
          const y = h / 2 - buf[start + i] * h * 0.42;
          if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
      } else {
        g.moveTo(0, h / 2);
        g.lineTo(w, h / 2);
      }
      g.stroke();
      g.shadowBlur = 0;
    }

    function loop() {
      frame += 1;
      if (!reduce || frame % 4 === 0) draw();
      if (on || (ctx && ctx.currentTime < tail)) raf = requestAnimationFrame(loop);
      else { raf = 0; draw(); }
    }
    function kick() { if (!raf && !document.hidden) raf = requestAnimationFrame(loop); }

    function setReadout() {
      readout.textContent = on ? 'CH1 ' + wave.toUpperCase().slice(0, 3) + '  220HZ' : 'STANDBY';
    }

    function start() {
      if (!ctx) {
        ctx = new AC();
        master = ctx.createGain();
        analyser = ctx.createAnalyser();
        analyser.fftSize = 2048;
        buf = new Float32Array(analyser.fftSize);
        master.connect(analyser);
        analyser.connect(ctx.destination);
        master.gain.value = volEl.value / 100;
      }
      if (ctx.state === 'suspended') ctx.resume();
      on = true;
      nextTime = ctx.currentTime + 0.05;
      timer = setInterval(schedule, 60);
      schedule();
      root.classList.add('ik-visualizer-oscilloscope--on');
      power.setAttribute('aria-pressed', 'true');
      setReadout();
      kick();
    }
    function stop() {
      on = false;
      clearInterval(timer);
      if (ctx) {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
        tail = ctx.currentTime + 0.4;
        setTimeout(() => { if (!on && master) master.gain.value = volEl.value / 100; }, 600);
      }
      root.classList.remove('ik-visualizer-oscilloscope--on');
      power.setAttribute('aria-pressed', 'false');
      setReadout();
      kick();
    }

    power.addEventListener('click', () => (on ? stop() : start()));
    volEl.addEventListener('input', () => { if (master && on) master.gain.value = volEl.value / 100; });
    timeEl.addEventListener('input', () => { if (!on) draw(); });
    waves.forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.wave === wave));
      b.addEventListener('click', () => {
        wave = b.dataset.wave;
        waves.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
        setReadout();
      });
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (on) kick();
    });
    setReadout();
    draw();
  });
})();
