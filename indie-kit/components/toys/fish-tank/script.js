(() => {
  'use strict';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'ik:fish-tank';
  const SPECIES = [
    { name: 'Pip', body: '#ff7a3d', fin: '#ffd23d', stripe: '#fff' },
    { name: 'Mossy', body: '#7cc44f', fin: '#2f7a2a', stripe: '#23551f' },
    { name: 'Plum', body: '#a45bd6', fin: '#e6a6ff', stripe: '#5b2b85' },
    { name: 'Biscuit', body: '#f2c14e', fin: '#c4781f', stripe: '#8a4b0e' },
    { name: 'Zip', body: '#4aa3ff', fin: '#b6e0ff', stripe: '#0c4a9e' },
    { name: 'Rosie', body: '#ff6f91', fin: '#ffc2d1', stripe: '#b02a55' },
  ];

  document.querySelectorAll('.ik-fish-tank').forEach((root) => {
    const canvas = root.querySelector('.ik-fish-tank__canvas');
    const status = root.querySelector('.ik-fish-tank__status');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;
    const floor = H - 44;
    const startCount = Math.max(1, parseInt(root.dataset.ikFish, 10) || 5);
    let fish = [];
    let food = [];
    let bubbles = [];
    let eaten = 0;
    let lightOn = true;
    let raf = 0;
    let last = 0;
    const speedK = reduce ? 0.35 : 1;

    try { eaten = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { eaten = 0; }

    const rand = (a, b) => a + Math.random() * (b - a);
    const makeFish = (i) => {
      const sp = SPECIES[i % SPECIES.length];
      const dir = Math.random() < 0.5 ? -1 : 1;
      return { sp, x: rand(60, W - 60), y: rand(50, floor - 40), vx: dir * rand(25, 45), vy: 0, size: rand(15, 24), wob: rand(0, 6), goalY: rand(50, floor - 40), turn: rand(2, 6) };
    };
    const populate = () => { fish = []; for (let i = 0; i < startCount; i += 1) fish.push(makeFish(i)); };
    const say = () => { status.textContent = `${eaten} snack${eaten === 1 ? '' : 's'} eaten. ${fish.length} fish swimming.`; };

    const dropFood = (x) => {
      for (let i = 0; i < 4; i += 1) food.push({ x: x + rand(-14, 14), y: rand(2, 16), vy: rand(16, 28) });
      if (food.length > 40) food.splice(0, food.length - 40);
    };

    const update = (dt) => {
      food.forEach((f) => { if (f.y < floor - 3) f.y += f.vy * dt * speedK; });
      fish.forEach((f) => {
        f.wob += dt * 6 * speedK;
        f.turn -= dt;
        let target = null;
        let best = 9999;
        food.forEach((p) => { const d = Math.hypot(p.x - f.x, p.y - f.y); if (d < best && d < 260) { best = d; target = p; } });
        if (target) {
          const dx = target.x - f.x;
          const dy = target.y - f.y;
          f.vx += Math.sign(dx) * 110 * dt * speedK;
          f.vy += Math.sign(dy) * 90 * dt * speedK;
          if (best < f.size + 4) { food.splice(food.indexOf(target), 1); eaten += 1; say(); try { localStorage.setItem(KEY, String(eaten)); } catch (err) { /* ignore */ } }
        } else if (f.turn <= 0) {
          f.turn = rand(2, 6);
          f.goalY = rand(40, floor - 40);
          if (Math.random() < 0.4) f.vx *= -1;
        } else {
          f.vy += Math.sign(f.goalY - f.y) * 30 * dt;
        }
        const maxV = target ? 120 : 55;
        f.vx = Math.max(-maxV, Math.min(maxV, f.vx));
        if (Math.abs(f.vx) < 18) f.vx = (f.vx < 0 ? -1 : 1) * 18;
        f.vy *= 0.94;
        f.x += f.vx * dt * speedK;
        f.y += f.vy * dt * speedK;
        if (f.x < f.size * 1.4) { f.x = f.size * 1.4; f.vx = Math.abs(f.vx); }
        if (f.x > W - f.size * 1.4) { f.x = W - f.size * 1.4; f.vx = -Math.abs(f.vx); }
        f.y = Math.max(24, Math.min(floor - 8, f.y));
      });
      if (!reduce) {
        if (Math.random() < dt * 3) bubbles.push({ x: rand(30, 90), y: floor, r: rand(2, 5), s: rand(30, 60) });
        fish.forEach((f) => { if (Math.random() < dt * 0.4) bubbles.push({ x: f.x + Math.sign(f.vx) * f.size, y: f.y - 4, r: rand(1.5, 3), s: rand(30, 50) }); });
        bubbles.forEach((b) => { b.y -= b.s * dt; b.x += Math.sin(b.y / 12) * 0.3; });
        bubbles = bubbles.filter((b) => b.y > -6);
      }
    };

    const plant = (x, h, col) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      for (let k = -1; k <= 1; k += 1) {
        ctx.beginPath();
        ctx.moveTo(x + k * 8, floor + 4);
        ctx.quadraticCurveTo(x + k * 18 + Math.sin(performance.now() / 900 + k) * (reduce ? 0 : 6), floor - h / 2, x + k * 10 + Math.sin(performance.now() / 700 + k) * (reduce ? 0 : 8), floor - h + Math.abs(k) * 14);
        ctx.stroke();
      }
    };
    const drawFish = (f) => {
      const dir = f.vx < 0 ? -1 : 1;
      const s = f.size;
      const flap = Math.sin(f.wob) * 0.35;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.scale(dir, 1);
      ctx.fillStyle = f.sp.fin;
      ctx.beginPath();
      ctx.moveTo(-s * 0.9, 0);
      ctx.lineTo(-s * 1.9, -s * (0.8 + flap));
      ctx.lineTo(-s * 1.9, s * (0.8 - flap));
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, -s * 0.7);
      ctx.lineTo(s * 0.2, -s * 1.2);
      ctx.lineTo(s * 0.5, -s * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = f.sp.body;
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 1.15, s * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = f.sp.stripe;
      ctx.fillRect(-s * 0.2, -s * 0.74, s * 0.28, s * 1.48);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.ellipse(s * 0.2, -s * 0.3, s * 0.6, s * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(s * 0.65, -s * 0.15, s * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(s * 0.7, -s * 0.15, s * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(s * 0.95, s * 0.12, s * 0.15, 0.2, 2.4);
      ctx.stroke();
      ctx.restore();
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      // light rays
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.moveTo(60 + i * 170, 0);
        ctx.lineTo(120 + i * 170, 0);
        ctx.lineTo(60 + i * 170, floor);
        ctx.lineTo(i * 170 - 40, floor);
        ctx.closePath();
        ctx.fill();
      }
      // back plants and castle
      plant(70, 150, '#2f9a4f');
      plant(560, 120, '#3fb560');
      ctx.fillStyle = '#9aa0ad';
      ctx.fillRect(400, floor - 70, 90, 74);
      ctx.fillRect(394, floor - 92, 22, 24);
      ctx.fillRect(432, floor - 92, 22, 24);
      ctx.fillRect(470, floor - 92, 22, 24);
      ctx.fillStyle = '#5d6270';
      ctx.fillRect(432, floor - 36, 26, 40);
      ctx.beginPath();
      ctx.arc(445, floor - 36, 13, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#c3c8d2';
      ctx.fillRect(400, floor - 70, 90, 6);
      // sand
      ctx.fillStyle = '#e2c27d';
      ctx.fillRect(0, floor, W, H - floor);
      ctx.fillStyle = '#c9a45e';
      for (let i = 0; i < 70; i += 1) ctx.fillRect((i * 97) % W, floor + 6 + ((i * 53) % (H - floor - 8)), 3, 3);
      ctx.fillStyle = '#f7e2a8';
      for (let i = 0; i < 40; i += 1) ctx.fillRect((i * 61 + 20) % W, floor + 4 + ((i * 29) % (H - floor - 6)), 2, 2);
      fish.forEach(drawFish);
      plant(250, 90, '#1f7a3d');
      food.forEach((p) => { ctx.fillStyle = '#c0762b'; ctx.fillRect(p.x - 2, p.y - 2, 5, 5); });
      bubbles.forEach((b) => { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke(); });
    };

    const frame = (t) => {
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      update(dt);
      draw();
      raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });

    canvas.addEventListener('pointerdown', (ev) => {
      const r = canvas.getBoundingClientRect();
      dropFood(((ev.clientX - r.left) / r.width) * W);
    });
    root.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === 'feed') dropFood(rand(60, W - 60));
      if (act === 'add') { if (fish.length < 12) fish.push(makeFish(fish.length)); say(); }
      if (act === 'light') {
        lightOn = !lightOn;
        btn.setAttribute('aria-pressed', String(lightOn));
        root.classList.toggle('ik-fish-tank--dark', !lightOn);
      }
      if (act === 'reset') { food = []; bubbles = []; eaten = 0; populate(); say(); try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ } }
    });

    populate();
    say();
    start();
  });
})();
