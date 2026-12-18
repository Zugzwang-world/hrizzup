(() => {
  'use strict';
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLOURS = ['#ff4d6d', '#ffd23f', '#3be8b0', '#4cc9f0', '#c77dff', '#ff9f1c'];

  document.querySelectorAll('.ik-screensaver-idle').forEach((root) => {
    const q = (s) => root.querySelector('.ik-screensaver-idle__' + s);
    const screen = q('screen');
    const cv = q('canvas');
    const countEl = q('count');
    const hitsEl = root.querySelector('.ik-screensaver-idle__hits b');
    const select = q('select');
    const radios = [...root.querySelectorAll('input[name="ik-ssi-mode"]')];
    const previewBtn = root.querySelector('[data-ik-act="preview"]');
    if (!screen || !cv || !cv.getContext) return;
    const ctx = cv.getContext('2d');

    let mode = root.dataset.ikMode || 'logo';
    let idleSecs = parseInt(root.dataset.ikIdle, 10) || 10;
    let asleep = false;
    let raf = 0;
    let idleTimer = 0;
    let lastActive = Date.now();
    let W = 300;
    let H = 225;
    let hits = 0;
    let logo; let stars; let bubbles;

    const resize = () => {
      const r = cv.getBoundingClientRect();
      if (!r.width) return;
      W = cv.width = Math.round(r.width);
      H = cv.height = Math.round(r.height);
    };
    const seed = () => {
      logo = { x: W * 0.3, y: H * 0.3, vx: Math.max(1.4, W / 190), vy: Math.max(1.1, H / 190), c: 0 };
      stars = Array.from({ length: 140 }, () => ({ x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: Math.random() }));
      bubbles = Array.from({ length: 26 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 6 + Math.random() * 22, s: 0.4 + Math.random() * 1.2, p: Math.random() * 6 }));
    };

    const drawLogo = () => {
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 0, W, H);
      const size = Math.max(16, Math.min(34, W / 11));
      ctx.font = '900 ' + size + 'px Impact, "Arial Narrow Bold", sans-serif';
      const text = 'BLEEP!';
      const w = ctx.measureText(text).width + 20;
      const h = size + 14;
      logo.x += logo.vx; logo.y += logo.vy;
      let hitX = false; let hitY = false;
      if (logo.x < 0) { logo.x = 0; logo.vx *= -1; hitX = true; }
      if (logo.x + w > W) { logo.x = W - w; logo.vx *= -1; hitX = true; }
      if (logo.y < 0) { logo.y = 0; logo.vy *= -1; hitY = true; }
      if (logo.y + h > H) { logo.y = H - h; logo.vy *= -1; hitY = true; }
      if (hitX || hitY) logo.c = (logo.c + 1) % COLOURS.length;
      if (hitX && hitY) { hits += 1; if (hitsEl) hitsEl.textContent = String(hits); }
      ctx.fillStyle = COLOURS[logo.c];
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(logo.x, logo.y, w, h, 10); else ctx.rect(logo.x, logo.y, w, h);
      ctx.fill();
      ctx.fillStyle = '#10101a';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, logo.x + 10, logo.y + h / 2 + 1);
    };
    const drawStars = () => {
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(0, 0, W, H);
      stars.forEach((s) => {
        const px = (s.x / (s.z + 0.02)) * (W / 5) + W / 2;
        const py = (s.y / (s.z + 0.02)) * (W / 5) + H / 2;
        s.z -= 0.012;
        if (s.z <= 0.02 || px < 0 || px > W || py < 0 || py > H) { s.x = (Math.random() - 0.5) * 2; s.y = (Math.random() - 0.5) * 2; s.z = 1; return; }
        const r = (1 - s.z) * 2.6 + 0.4;
        ctx.fillStyle = 'rgba(255,255,255,' + (1 - s.z * 0.8).toFixed(2) + ')';
        ctx.fillRect(px, py, r, r);
      });
    };
    const drawBubbles = () => {
      ctx.fillStyle = '#04122b'; ctx.fillRect(0, 0, W, H);
      bubbles.forEach((b) => {
        b.y -= b.s; b.p += 0.03;
        if (b.y + b.r < 0) { b.y = H + b.r; b.x = Math.random() * W; }
        const x = b.x + Math.sin(b.p) * 12;
        ctx.strokeStyle = 'rgba(160,220,255,0.8)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x, b.y, b.r, 0, 6.283); ctx.stroke();
        ctx.fillStyle = 'rgba(160,220,255,0.12)'; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(x - b.r * 0.4, b.y - b.r * 0.5, 3, 3);
      });
    };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (mode === 'stars') drawStars(); else if (mode === 'bubbles') drawBubbles(); else drawLogo();
    };
    const start = () => {
      if (asleep) return;
      asleep = true;
      root.classList.add('ik-screensaver-idle--asleep');
      resize(); seed();
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      if (reduced) {
        // One still frame instead of motion.
        for (let i = 0; i < 40; i += 1) { if (mode === 'stars') drawStars(); else if (mode === 'bubbles') drawBubbles(); else drawLogo(); }
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      asleep = false;
      cancelAnimationFrame(raf); raf = 0;
      root.classList.remove('ik-screensaver-idle--asleep');
      lastActive = Date.now();
    };
    const tick = () => {
      if (asleep) { countEl.textContent = 'Sleeping. Move to wake.'; return; }
      const left = Math.max(0, idleSecs - Math.floor((Date.now() - lastActive) / 1000));
      countEl.textContent = 'Starts in ' + left + 's if you stay still.';
      if (left <= 0) start();
    };
    idleTimer = setInterval(tick, 500);

    // Waking: pointer or keys on the screen. Anywhere in the component resets the idle clock.
    const wake = () => { if (asleep) stop(); lastActive = Date.now(); tick(); };
    screen.addEventListener('pointermove', wake);
    screen.addEventListener('pointerdown', wake);
    screen.addEventListener('keydown', wake);
    root.addEventListener('pointermove', () => { if (!asleep) lastActive = Date.now(); });
    root.addEventListener('keydown', (e) => { if (!asleep || e.target === screen) { lastActive = Date.now(); if (asleep && e.target === screen) stop(); } });
    // Cheap loops: stop drawing while the tab is hidden.
    document.addEventListener('visibilitychange', () => {
      if (!asleep || reduced) return;
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) raf = requestAnimationFrame(frame);
    });
    window.addEventListener('resize', () => { if (asleep) { resize(); seed(); } });
    window.addEventListener('pagehide', () => { clearInterval(idleTimer); cancelAnimationFrame(raf); });

    radios.forEach((r) => {
      r.checked = r.value === mode;
      r.addEventListener('change', () => { mode = r.value; if (asleep) { stop(); start(); } });
    });
    select.value = String(idleSecs);
    select.addEventListener('change', () => { idleSecs = parseInt(select.value, 10) || 10; lastActive = Date.now(); });
    previewBtn.addEventListener('click', () => { if (asleep) stop(); start(); });

    if (root.dataset.ikStartAsleep === 'true') requestAnimationFrame(start); else tick();
  });
})();
