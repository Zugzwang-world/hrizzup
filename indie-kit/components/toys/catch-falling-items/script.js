(() => {
  'use strict';
  const KEY = 'ik:catch-falling-items';
  const PAL = { r: '#d8402c', g: '#3c9a3a', w: '#ffd1c4', y: '#ffd23f', o: '#f4a259', k: '#2b2233', s: '#ff7b5a', b: '#8a5a2b', d: '#5a3a18' };
  const SPR = {
    apple: ['...gg...', '..g.....', '.rrrrrr.', 'rrwrrrrr', 'rrwrrrrr', 'rrrrrrrr', '.rrrrrr.', '..rr.rr.'],
    star: ['...yy...', '...yy...', 'yyyyyyyy', '.yyoyyy.', '..yyyy..', '.yyyyyy.', '.yy..yy.', 'y......y'],
    bomb: ['....o...', '...o.s..', '..kkkk..', '.kkkkkk.', 'kkwkkkkk', 'kkkkkkkk', '.kkkkkk.', '..kkkk..'],
  };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-catch-falling-items').forEach((root) => {
    const cv = root.querySelector('.ik-catch-falling-items__canvas');
    const ctx = cv.getContext('2d');
    const q = (c) => root.querySelector('.ik-catch-falling-items__' + c);
    const scoreEl = q('score'); const bestEl = q('best'); const comboEl = q('combo'); const livesEl = q('lives');
    const msg = q('msg'); const startBtn = q('start'); const resetBtn = q('reset');
    const W = cv.width; const H = cv.height; const S = 4; const BW = 80; const BY = H - 44;
    const cs = getComputedStyle(root);
    const tok = (n) => cs.getPropertyValue(n).trim();

    let state = 'idle'; let score = 0; let lives = 3; let best = 0; let combo = 1; let streak = 0;
    let items = []; let pops = []; let spawn = 0; let last = 0; let raf = 0; let bx = W / 2; let elapsed = 0;
    const keys = { l: false, r: false };
    try { best = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { best = 0; }

    const sprite = (rows, x, y, s) => {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i += 1) {
          const c = row[i];
          if (c !== '.') { ctx.fillStyle = PAL[c]; ctx.fillRect(Math.round(x + i * s), Math.round(y + j * s), s, s); }
        }
      });
    };

    const hud = () => {
      scoreEl.textContent = score;
      bestEl.textContent = best;
      comboEl.textContent = 'x' + combo;
      livesEl.textContent = '\u2665'.repeat(lives) + '\u2661'.repeat(3 - lives);
    };
    const say = (text) => { msg.hidden = !text; if (text) msg.textContent = text; };

    const draw = () => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, tok('--ik-sky-top') || '#ff9a5a');
      g.addColorStop(1, tok('--ik-sky-bottom') || '#ffd9a0');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // far hills, hand-stepped
      ctx.fillStyle = '#e57f4a';
      for (let x = 0; x < W; x += 8) { ctx.fillRect(x, H - 90 - Math.round(Math.sin(x / 55) * 14 + 14), 8, 90); }
      ctx.fillStyle = '#fff4d6';
      [[40, 36], [250, 22], [380, 52]].forEach(([cx, cy]) => { ctx.fillRect(cx, cy, 64, 8); ctx.fillRect(cx + 12, cy - 8, 36, 8); });
      // grass
      ctx.fillStyle = tok('--ik-ground') || '#3c7a33'; ctx.fillRect(0, H - 22, W, 22);
      ctx.fillStyle = '#58a04a'; for (let x = 0; x < W; x += 12) ctx.fillRect(x, H - 22, 6, 4);
      items.forEach((it) => sprite(SPR[it.kind], it.x, it.y, S));
      // basket
      const bxp = Math.round(bx - BW / 2);
      ctx.fillStyle = PAL.d; ctx.fillRect(bxp - 4, BY, BW + 8, 8);
      ctx.fillStyle = PAL.b; ctx.fillRect(bxp, BY + 8, BW, 24);
      ctx.fillStyle = PAL.d;
      for (let i = 0; i < BW; i += 16) { ctx.fillRect(bxp + i, BY + 8, 4, 24); }
      ctx.fillRect(bxp, BY + 18, BW, 4);
      ctx.fillStyle = '#fff4d6'; ctx.font = 'bold 14px "Courier New", monospace'; ctx.textAlign = 'center';
      pops.forEach((p) => { ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color; ctx.fillText(p.text, p.x, p.y); });
      ctx.globalAlpha = 1;
    };

    const lose = () => {
      lives -= 1; combo = 1; streak = 0;
      if (lives <= 0) {
        state = 'over';
        if (score > best) { best = score; try { localStorage.setItem(KEY, String(best)); } catch (err) { /* ignore */ } }
        say('Game over! ' + score + ' points. Press Start to dash again.');
        startBtn.textContent = 'Again';
      }
      hud();
    };

    const step = (now) => {
      if (state !== 'playing') return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now; elapsed += dt;
      const slow = reduce.matches ? 0.6 : 1;
      if (keys.l) bx -= 300 * dt; if (keys.r) bx += 300 * dt;
      bx = Math.max(BW / 2, Math.min(W - BW / 2, bx));
      spawn -= dt;
      if (spawn <= 0) {
        spawn = Math.max(0.32, 0.9 - elapsed * 0.012);
        const roll = Math.random(); const bombChance = Math.min(0.32, 0.12 + elapsed * 0.004);
        const kind = roll < bombChance ? 'bomb' : (roll > 0.93 ? 'star' : 'apple');
        items.push({ kind, x: 8 + Math.random() * (W - 16 - 8 * S), y: -8 * S, v: (90 + Math.random() * 50 + elapsed * 2.2) * slow });
      }
      items = items.filter((it) => {
        it.y += it.v * dt;
        const cx = it.x + 4 * S; const cb = it.y + 8 * S;
        if (cb >= BY && it.y < BY + 10 && Math.abs(cx - bx) < BW / 2 + 6) {
          if (it.kind === 'bomb') { pops.push({ x: cx, y: BY - 6, text: 'SOOT!', color: '#2b2233', life: 1 }); lose(); }
          else {
            streak += 1; combo = Math.min(5, 1 + Math.floor(streak / 5));
            const pts = (it.kind === 'star' ? 5 : 1) * combo; score += pts;
            pops.push({ x: cx, y: BY - 6, text: '+' + pts, color: '#7a1d10', life: 1 }); hud();
          }
          return false;
        }
        if (it.y > H - 22) {
          if (it.kind === 'apple') { streak = 0; combo = 1; hud(); }
          return false;
        }
        return true;
      });
      pops.forEach((p) => { p.y -= 30 * dt; p.life -= dt * 1.2; });
      pops = pops.filter((p) => p.life > 0);
      draw();
      if (state === 'playing') raf = requestAnimationFrame(step);
    };

    const play = () => {
      if (state === 'over' || state === 'idle') { score = 0; lives = 3; combo = 1; streak = 0; items = []; pops = []; elapsed = 0; spawn = 0.4; }
      state = 'playing'; say(''); hud(); startBtn.textContent = 'Pause'; last = performance.now();
      cancelAnimationFrame(raf); raf = requestAnimationFrame(step);
    };
    const pause = () => {
      if (state !== 'playing') return;
      state = 'paused'; cancelAnimationFrame(raf); say('Paused. Press Start or Space.'); startBtn.textContent = 'Resume';
    };
    const reset = () => {
      cancelAnimationFrame(raf); state = 'idle'; score = 0; lives = 3; combo = 1; streak = 0; items = []; pops = []; bx = W / 2;
      startBtn.textContent = 'Start'; say('Catch the apples and golden stars. Dodge the soot bombs!'); hud(); draw();
    };
    const toggle = () => { if (state === 'playing') pause(); else play(); };

    startBtn.addEventListener('click', toggle);
    resetBtn.addEventListener('click', reset);
    cv.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); bx = ((e.clientX - r.left) / r.width) * W; if (state !== 'playing') draw(); });
    cv.addEventListener('pointerdown', (e) => { cv.focus(); const r = cv.getBoundingClientRect(); bx = ((e.clientX - r.left) / r.width) * W; if (state === 'idle' || state === 'over') play(); });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') { keys.l = true; e.preventDefault(); }
      else if (e.key === 'ArrowRight' || e.key === 'd') { keys.r = true; e.preventDefault(); }
      else if (e.key === ' ' && e.target === cv) { e.preventDefault(); toggle(); }
    });
    root.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keys.l = false;
      if (e.key === 'ArrowRight' || e.key === 'd') keys.r = false;
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
    hud(); draw();
  });
})();
