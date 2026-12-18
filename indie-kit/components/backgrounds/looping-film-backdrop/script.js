(() => {
  'use strict';
  document.querySelectorAll('.ik-looping-film-backdrop').forEach((root) => {
    const cv = root.querySelector('.ik-looping-film-backdrop__film');
    const btn = root.querySelector('.ik-looping-film-backdrop__toggle');
    const ctx = cv.getContext && cv.getContext('2d');
    if (!ctx) return;
    const speed = parseFloat(root.dataset.ikSpeed) || 1;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const LOOP = 12; // seconds, seamless
    const stars = Array.from({ length: 70 }, (_, i) => ({ x: (i * 97 % 100) / 100, y: (i * 53 % 55) / 100, p: i % 6 }));
    let w = 0, h = 0, t = 0, last = 0, raf = 0, paused = reduce;
    const size = () => { w = cv.width = root.clientWidth; h = cv.height = root.clientHeight; draw(); };
    function draw() {
      const ph = (t % LOOP) / LOOP * Math.PI * 2;
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#050a24'); g.addColorStop(0.6, '#1f3a6e'); g.addColorStop(1, '#2d5a8e');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      stars.forEach((s) => {
        ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(ph + s.p));
        ctx.fillStyle = '#fff'; ctx.fillRect(s.x * w, s.y * h, 2, 2);
      });
      ctx.globalAlpha = 1;
      const sea = h * 0.62;
      ctx.fillStyle = '#0b1e44'; ctx.fillRect(0, sea, w, h - sea);
      for (let r = 0; r < 9; r++) {
        const y = sea + 10 + r * ((h - sea) / 9);
        ctx.strokeStyle = 'rgba(160,200,255,' + (0.12 + r * 0.02) + ')';
        ctx.beginPath();
        for (let x = 0; x <= w; x += 12) {
          const yy = y + Math.sin(x * 0.03 + ph * (1 + r % 2) * (r % 2 ? 1 : -1)) * (2 + r);
          x ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy);
        }
        ctx.stroke();
      }
      const fx = ((ph / (Math.PI * 2)) * (w + 160)) - 80;
      ctx.fillStyle = '#ffd36a'; ctx.fillRect(fx, sea - 14, 30, 8);
      ctx.fillStyle = '#10182e'; ctx.fillRect(fx - 4, sea - 8, 46, 10);
      ctx.fillStyle = 'rgba(0,0,0,.12)';
      for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
    }
    function frame(ts) {
      if (!last) last = ts;
      t += (ts - last) / 1000 * speed; last = ts;
      draw(); raf = requestAnimationFrame(frame);
    }
    function run() { if (!raf && !paused && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
    function stop() { cancelAnimationFrame(raf); raf = 0; }
    btn.addEventListener('click', () => {
      paused = !paused; btn.setAttribute('aria-pressed', String(paused));
      btn.textContent = paused ? 'Play film' : 'Pause film';
      paused ? stop() : run();
    });
    btn.setAttribute('aria-pressed', String(paused));
    if (paused) btn.textContent = 'Play film';
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : run()));
    window.addEventListener('resize', size);
    size(); run();
  });
})();
