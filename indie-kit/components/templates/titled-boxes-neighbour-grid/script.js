(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

  document.querySelectorAll('.ik-titled-boxes-neighbour-grid').forEach((root) => {
    // video highlight boxes: a tiny pretend player with a seek bar
    root.querySelectorAll('[data-video]').forEach((v) => {
      const len = Number(v.dataset.len) || 12;
      const seek = v.querySelector('[data-seek]'); const clock = v.querySelector('[data-clock]'); const tog = v.querySelector('[data-toggle]');
      let t = 0; let timer = null;
      const paint = () => { seek.value = String(Math.round((t / len) * 120)); clock.textContent = fmt(t) + '/' + fmt(len); };
      const stop = () => { clearInterval(timer); timer = null; v.removeAttribute('data-playing'); tog.textContent = 'play'; };
      const start = () => {
        v.setAttribute('data-playing', ''); tog.textContent = 'pause';
        timer = setInterval(() => { t += 0.25; if (t >= len) { t = 0; stop(); } paint(); }, 250);
      };
      const flip = () => { if (timer) stop(); else start(); };
      v.querySelector('[data-play]').addEventListener('click', flip);
      tog.addEventListener('click', flip);
      seek.addEventListener('input', () => { t = (Number(seek.value) / 120) * len; paint(); });
      paint();
    });

    // old animation player
    const cv = root.querySelector('[data-canvas]');
    const ctx = cv.getContext('2d');
    const playBtn = root.querySelector('[data-aplay]'); const stepBtn = root.querySelector('[data-astep]');
    const speedSel = root.querySelector('[data-aspeed]'); const label = root.querySelector('[data-aframe]');
    const FR = 12; let frame = 0; let raf = 0; let last = 0; let acc = 0; let playing = false;
    const draw = (f) => {
      const ph = (f / FR) * Math.PI * 2;
      ctx.fillStyle = '#bfeceb'; ctx.fillRect(0, 0, 320, 150);
      ctx.fillStyle = '#fff1a8'; ctx.beginPath(); ctx.arc(268, 32, 18, 0, 6.3); ctx.fill();
      ctx.fillStyle = '#7fd6cf';
      for (let i = 0; i < 4; i++) { const x = ((i * 90 - f * 30) % 360 + 360) % 360 - 40; ctx.fillRect(x, 72 + (i % 2) * 8, 46, 10); }
      ctx.fillStyle = '#5aa9a1'; ctx.fillRect(0, 118, 320, 32);
      ctx.fillStyle = '#0d4f57';
      for (let i = 0; i < 9; i++) { const x = ((i * 44 - f * 44 / 2) % 396 + 396) % 396 - 30; ctx.fillRect(x, 126, 14, 3); }
      const bob = Math.abs(Math.sin(ph)) * 7;
      ctx.fillStyle = '#d9640b'; ctx.strokeStyle = '#5a2400'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(150, 92 - bob, 34, 18, 0, 0, 6.3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(188, 80 - bob, 14, 0, 6.3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(180, 68 - bob); ctx.lineTo(182, 56 - bob); ctx.lineTo(190, 66 - bob); ctx.moveTo(192, 68 - bob); ctx.lineTo(198, 58 - bob); ctx.lineTo(200, 70 - bob); ctx.stroke();
      ctx.fillStyle = '#21343a'; ctx.fillRect(190, 77 - bob, 3, 3); ctx.fillRect(197, 77 - bob, 3, 3);
      ctx.beginPath(); ctx.moveTo(118, 88 - bob); ctx.quadraticCurveTo(96, 60 + Math.sin(ph * 2) * 10 - bob, 104, 48 - bob); ctx.stroke();
      [[130, 0], [142, Math.PI], [162, Math.PI * 0.5], [172, Math.PI * 1.5]].forEach(([x, o]) => {
        const sw = Math.sin(ph + o) * 12;
        ctx.beginPath(); ctx.moveTo(x, 104 - bob); ctx.lineTo(x + sw, 120); ctx.stroke();
      });
      ctx.fillStyle = 'rgba(33,52,58,.5)'; ctx.font = '10px "Courier New", monospace'; ctx.fillText('LOOP_14.SWF-ish', 6, 12);
      label.textContent = 'frame ' + (f + 1) + ' / ' + FR;
    };
    const loop = (now) => {
      if (!playing) return;
      acc += (now - last) * Number(speedSel.value); last = now;
      while (acc > 90) { acc -= 90; frame = (frame + 1) % FR; }
      draw(frame); raf = requestAnimationFrame(loop);
    };
    const setPlay = (on) => {
      playing = on; playBtn.textContent = on ? 'pause' : 'play';
      cancelAnimationFrame(raf);
      if (on) { last = performance.now(); raf = requestAnimationFrame(loop); }
    };
    playBtn.addEventListener('click', () => setPlay(!playing));
    stepBtn.addEventListener('click', () => { setPlay(false); frame = (frame + 1) % FR; draw(frame); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && playing) setPlay(false); });
    draw(0);
    if (!reduce) setPlay(true);

    // webrings
    root.querySelectorAll('[data-ring]').forEach((ring) => {
      let members = [];
      try { members = JSON.parse(ring.dataset.members); } catch (err) { members = []; }
      const out = ring.querySelector('[data-current]'); let i = 2;
      const paint = () => { out.textContent = 'Member ' + (i + 1) + ' of ' + members.length + ': ' + members[i]; };
      ring.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
        if (b.dataset.step === 'r') { let n = i; while (n === i) n = Math.floor(Math.random() * members.length); i = n; }
        else i = (i + Number(b.dataset.step) + members.length) % members.length;
        paint();
      }));
      paint();
    });

    // redirect stub: counts down, but never leaves the page
    const count = root.querySelector('[data-count]');
    let left = 5; let ct = null;
    const run = () => {
      clearInterval(ct); left = 5; count.textContent = String(left);
      ct = setInterval(() => { left -= 1; if (left <= 0) { clearInterval(ct); count.textContent = '0 (demo: staying put)'; } else count.textContent = String(left); }, 1000);
    };
    root.querySelector('[data-recount]').addEventListener('click', run);
    run();
  });
})();
