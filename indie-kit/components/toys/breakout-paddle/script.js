(() => {
  'use strict';
  const KEY = 'ik:breakout-paddle';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-breakout-paddle').forEach((root) => {
    const canvas = root.querySelector('.ik-breakout-paddle__canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const screen = root.querySelector('.ik-breakout-paddle__screen');
    const overlay = root.querySelector('.ik-breakout-paddle__overlay');
    const msg = root.querySelector('.ik-breakout-paddle__msg');
    const startBtn = root.querySelector('.ik-breakout-paddle__start');
    const scoreEl = root.querySelector('.ik-breakout-paddle__score');
    const livesEl = root.querySelector('.ik-breakout-paddle__lives');
    const bestEl = root.querySelector('.ik-breakout-paddle__best');
    const hint = root.querySelector('.ik-breakout-paddle__hint');
    const W = canvas.width;
    const H = canvas.height;
    const startLives = Math.max(1, parseInt(root.dataset.ikLives, 10) || 3);
    const cs = getComputedStyle(root);
    const col = (n, d) => cs.getPropertyValue(n).trim() || d;
    const COLS = 10;
    const ROWS = 6;
    const BW = W / COLS;
    const BH = 22;
    const TOP = 46;
    const PW = 96;
    const PH = 14;
    const PY = H - 30;
    const R = 7;

    let bricks;
    let px;
    let ball;
    let lives;
    let score;
    let level;
    let best = 0;
    let raf = 0;
    let last = 0;
    let state = 'idle'; // idle, serve, play, over
    let keyDir = 0;
    let sparks = [];
    try { best = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { best = 0; }
    bestEl.textContent = String(best);

    const palette = () => [col('--ik-brick-a', '#ff71ce'), col('--ik-brick-b', '#b967ff'), col('--ik-brick-c', '#05ffa1'), '#fffb96', '#01cdfe', '#ff9a8b'];
    const buildBricks = () => {
      bricks = [];
      for (let r = 0; r < ROWS; r += 1) for (let c = 0; c < COLS; c += 1) bricks.push({ x: c * BW, y: TOP + r * (BH + 2), row: r, alive: true });
    };
    const serve = () => {
      px = W / 2 - PW / 2;
      ball = { x: W / 2, y: PY - R - 1, vx: 0, vy: 0 };
      state = 'serve';
    };
    const launch = () => {
      if (state !== 'serve') return;
      const speed = 250 + level * 30;
      const ang = (Math.random() * 0.8 - 0.4);
      ball.vx = Math.sin(ang) * speed;
      ball.vy = -Math.cos(ang) * speed;
      state = 'play';
    };
    const hud = () => { scoreEl.textContent = String(score); livesEl.textContent = String(lives); };
    const showOverlay = (text, btn) => { msg.textContent = text; startBtn.textContent = btn; overlay.hidden = false; };
    const fresh = () => { score = 0; lives = startLives; level = 1; buildBricks(); serve(); hud(); };

    const update = (dt) => {
      px = Math.max(0, Math.min(W - PW, px + keyDir * 460 * dt));
      if (state === 'serve') { ball.x = px + PW / 2; ball.y = PY - R - 1; return; }
      if (state !== 'play') return;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      if (ball.x < R) { ball.x = R; ball.vx = Math.abs(ball.vx); }
      if (ball.x > W - R) { ball.x = W - R; ball.vx = -Math.abs(ball.vx); }
      if (ball.y < R) { ball.y = R; ball.vy = Math.abs(ball.vy); }
      if (ball.vy > 0 && ball.y + R >= PY && ball.y + R <= PY + PH + 6 && ball.x >= px - R && ball.x <= px + PW + R) {
        const hit = (ball.x - (px + PW / 2)) / (PW / 2);
        const speed = Math.min(520, Math.hypot(ball.vx, ball.vy) * 1.02);
        const a = hit * 1.0;
        ball.vx = Math.sin(a) * speed;
        ball.vy = -Math.cos(a) * speed;
        ball.y = PY - R;
      }
      for (const b of bricks) {
        if (!b.alive) continue;
        if (ball.x + R > b.x && ball.x - R < b.x + BW && ball.y + R > b.y && ball.y - R < b.y + BH) {
          b.alive = false;
          score += (ROWS - b.row) * 10;
          const ox = Math.min(ball.x + R - b.x, b.x + BW - (ball.x - R));
          const oy = Math.min(ball.y + R - b.y, b.y + BH - (ball.y - R));
          if (ox < oy) ball.vx *= -1; else ball.vy *= -1;
          if (!reduce) for (let i = 0; i < 6; i += 1) sparks.push({ x: b.x + BW / 2, y: b.y + BH / 2, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.7) * 120, t: 0.4, c: palette()[b.row % 6] });
          hud();
          break;
        }
      }
      if (bricks.every((b) => !b.alive)) {
        level += 1;
        buildBricks();
        serve();
        showOverlay(`Level ${level}!`, 'Go');
        hint.textContent = `Level ${level}. Faster now.`;
      } else if (ball.y > H + 20) {
        lives -= 1;
        hud();
        if (lives <= 0) {
          state = 'over';
          if (score > best) { best = score; bestEl.textContent = String(best); try { localStorage.setItem(KEY, String(best)); } catch (err) { /* ignore */ } }
          showOverlay('GAME OVER', 'Again');
          hint.textContent = `Final score ${score}.`;
        } else { serve(); hint.textContent = `${lives} ${lives === 1 ? 'life' : 'lives'} left. Press space to launch.`; }
      }
      sparks.forEach((s) => { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 300 * dt; s.t -= dt; });
      sparks = sparks.filter((s) => s.t > 0);
    };

    const draw = () => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, col('--ik-sky-top', '#1a0b45'));
      g.addColorStop(1, col('--ik-sky-bottom', '#ff71ce'));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = col('--ik-sun', '#ffd166');
      ctx.beginPath();
      ctx.arc(W / 2, H - 70, 90, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(26, 11, 69, 0.55)';
      for (let i = 0; i < 6; i += 1) ctx.fillRect(W / 2 - 92, H - 100 + i * 14, 184, 4 + i);
      ctx.strokeStyle = 'rgba(1, 205, 254, 0.35)';
      ctx.lineWidth = 1;
      for (let x = -W; x < W * 2; x += 60) { ctx.beginPath(); ctx.moveTo(W / 2 + (x - W / 2) * 0.2, H - 70); ctx.lineTo(x, H); ctx.stroke(); }
      const pal = palette();
      bricks.forEach((b) => {
        if (!b.alive) return;
        ctx.fillStyle = pal[b.row % pal.length];
        ctx.fillRect(b.x + 2, b.y, BW - 4, BH);
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(b.x + 2, b.y, BW - 4, 4);
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.fillRect(b.x + 2, b.y + BH - 4, BW - 4, 4);
      });
      sparks.forEach((s) => { ctx.fillStyle = s.c; ctx.fillRect(s.x, s.y, 4, 4); });
      ctx.fillStyle = col('--ik-paddle', '#01cdfe');
      ctx.fillRect(px, PY, PW, PH);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillRect(px + 4, PY + 2, PW - 8, 3);
      ctx.fillStyle = col('--ik-ball', '#fff');
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, R, 0, Math.PI * 2);
      ctx.fill();
    };

    const frame = (t) => {
      const dt = Math.min(0.033, (t - last) / 1000 || 0.016);
      last = t;
      update(dt);
      draw();
      raf = requestAnimationFrame(frame);
    };
    const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const halt = () => { cancelAnimationFrame(raf); raf = 0; };

    const begin = () => {
      if (state === 'over' || state === 'idle') fresh();
      overlay.hidden = true;
      hint.textContent = 'Press space, or click the field, to launch the ball.';
      screen.focus({ preventScroll: true });
      run();
    };
    startBtn.addEventListener('click', begin);
    screen.addEventListener('pointermove', (ev) => {
      const r = canvas.getBoundingClientRect();
      px = Math.max(0, Math.min(W - PW, ((ev.clientX - r.left) / r.width) * W - PW / 2));
    });
    canvas.addEventListener('pointerdown', (ev) => {
      const r = canvas.getBoundingClientRect();
      px = Math.max(0, Math.min(W - PW, ((ev.clientX - r.left) / r.width) * W - PW / 2));
      launch();
    });
    document.addEventListener('keydown', (ev) => {
      if (state === 'idle' || overlay.hidden === false) return;
      if (ev.key === 'ArrowLeft') { keyDir = -1; ev.preventDefault(); }
      else if (ev.key === 'ArrowRight') { keyDir = 1; ev.preventDefault(); }
      else if (ev.key === ' ' && document.activeElement === screen) { ev.preventDefault(); launch(); }
    });
    document.addEventListener('keyup', (ev) => { if (ev.key === 'ArrowLeft' && keyDir < 0) keyDir = 0; if (ev.key === 'ArrowRight' && keyDir > 0) keyDir = 0; });
    root.querySelectorAll('[data-move]').forEach((b) => {
      const dir = Number(b.dataset.move);
      b.addEventListener('pointerdown', () => { keyDir = dir; launch(); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((n) => b.addEventListener(n, () => { keyDir = 0; }));
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) halt(); else if (state !== 'idle') run(); });

    fresh();
    draw();
    state = 'idle';
  });
})();
