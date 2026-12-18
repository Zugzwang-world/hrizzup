(() => {
  'use strict';
  const KEY = 'ik:snake-game';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };

  document.querySelectorAll('.ik-snake-game').forEach((root) => {
    const canvas = root.querySelector('.ik-snake-game__canvas');
    const overlay = root.querySelector('.ik-snake-game__overlay');
    const msg = root.querySelector('.ik-snake-game__msg');
    const startBtn = root.querySelector('.ik-snake-game__start');
    const scoreEl = root.querySelector('.ik-snake-game__score');
    const bestEl = root.querySelector('.ik-snake-game__best');
    const hint = root.querySelector('.ik-snake-game__hint');
    const screen = root.querySelector('.ik-snake-game__screen');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cols = Math.max(8, parseInt(root.dataset.ikCols, 10) || 22);
    const rows = Math.max(8, parseInt(root.dataset.ikRows, 10) || 15);
    const baseSpeed = Math.max(50, parseInt(root.dataset.ikSpeed, 10) || 115);
    const cell = Math.floor(Math.min(canvas.width / cols, canvas.height / rows));
    const cs = getComputedStyle(root);
    const col = (n, d) => cs.getPropertyValue(n).trim() || d;

    let snake;
    let dir;
    let queue;
    let food;
    let score;
    let best = 0;
    let timer = 0;
    let running = false;
    try { best = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { best = 0; }
    const pad = (n) => String(n).padStart(3, '0');
    bestEl.textContent = pad(best);

    const placeFood = () => {
      do {
        food = { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows) };
      } while (snake.some((s) => s.x === food.x && s.y === food.y));
    };
    const draw = (t) => {
      ctx.fillStyle = col('--ik-board', '#05040f');
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = col('--ik-grid', '#14102e');
      for (let x = 0; x < cols; x += 1) for (let y = 0; y < rows; y += 1) if ((x + y) % 2 === 0) ctx.fillRect(x * cell, y * cell, cell, cell);
      const pulse = reduce ? 0 : Math.sin((t || 0) / 160) * 2;
      ctx.shadowColor = col('--ik-food', '#ff3fa4');
      ctx.shadowBlur = 12;
      ctx.fillStyle = col('--ik-food', '#ff3fa4');
      ctx.beginPath();
      ctx.arc(food.x * cell + cell / 2, food.y * cell + cell / 2, cell / 3 + pulse * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = col('--ik-snake', '#3dffa8');
      snake.forEach((s, i) => {
        ctx.fillStyle = i === 0 ? col('--ik-snake-head', '#eaffd0') : col('--ik-snake', '#3dffa8');
        ctx.globalAlpha = i === 0 ? 1 : Math.max(0.45, 1 - i * 0.02);
        ctx.fillRect(s.x * cell + 2, s.y * cell + 2, cell - 4, cell - 4);
      });
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      const h = snake[0];
      ctx.fillStyle = '#05040f';
      ctx.fillRect(h.x * cell + cell * 0.3, h.y * cell + cell * 0.3, 3, 3);
      ctx.fillRect(h.x * cell + cell * 0.6, h.y * cell + cell * 0.3, 3, 3);
    };

    const reset = () => {
      const sx = Math.floor(cols / 3);
      const sy = Math.floor(rows / 2);
      snake = [{ x: sx, y: sy }, { x: sx - 1, y: sy }, { x: sx - 2, y: sy }];
      dir = 'right';
      queue = [];
      score = 0;
      scoreEl.textContent = pad(0);
      placeFood();
      draw(0);
    };
    const stop = () => { clearInterval(timer); timer = 0; running = false; };
    const over = () => {
      stop();
      if (score > best) {
        best = score;
        bestEl.textContent = pad(best);
        try { localStorage.setItem(KEY, String(best)); } catch (err) { /* ignore */ }
      }
      msg.textContent = 'GAME OVER';
      startBtn.textContent = 'Again';
      overlay.hidden = false;
      hint.textContent = `You scored ${score}. Press Again to retry.`;
      startBtn.focus();
    };
    const step = () => {
      if (queue.length) {
        const nd = queue.shift();
        const [dx, dy] = DIRS[nd];
        const [cx, cy] = DIRS[dir];
        if (dx + cx !== 0 || dy + cy !== 0) dir = nd;
      }
      const [dx, dy] = DIRS[dir];
      const head = { x: snake[0].x + dx, y: snake[0].y + dy };
      const ate = head.x === food.x && head.y === food.y;
      const body = ate ? snake : snake.slice(0, -1);
      if (head.x < 0 || head.y < 0 || head.x >= cols || head.y >= rows || body.some((s) => s.x === head.x && s.y === head.y)) { draw(performance.now()); over(); return; }
      snake.unshift(head);
      if (ate) {
        score += 10;
        scoreEl.textContent = pad(score);
        placeFood();
        clearInterval(timer);
        timer = setInterval(step, Math.max(55, baseSpeed - Math.floor(score / 30) * 8));
      } else snake.pop();
      draw(performance.now());
    };
    const start = () => {
      reset();
      overlay.hidden = true;
      hint.textContent = 'Go go go!';
      running = true;
      clearInterval(timer);
      timer = setInterval(step, baseSpeed);
      screen.focus({ preventScroll: true });
    };
    const turn = (d) => {
      if (!running) return;
      if (queue.length < 2) queue.push(d);
    };

    startBtn.addEventListener('click', start);
    document.addEventListener('keydown', (ev) => {
      const d = KEYS[ev.key];
      if (!d) return;
      if (running) { ev.preventDefault(); turn(d); }
    });
    root.querySelectorAll('[data-dir]').forEach((b) => b.addEventListener('click', () => turn(b.dataset.dir)));
    let sx = 0;
    let sy = 0;
    screen.addEventListener('touchstart', (ev) => { sx = ev.touches[0].clientX; sy = ev.touches[0].clientY; }, { passive: true });
    screen.addEventListener('touchend', (ev) => {
      const dx = ev.changedTouches[0].clientX - sx;
      const dy = ev.changedTouches[0].clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    }, { passive: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden && running) { stop(); msg.textContent = 'PAUSED'; startBtn.textContent = 'Restart'; overlay.hidden = false; } });

    reset();
  });
})();
