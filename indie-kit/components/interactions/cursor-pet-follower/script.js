(() => {
  'use strict';

  const SVG = 'http://www.w3.org/2000/svg';
  // 12 x 9 pixel art. o outline, b body, p cheek, e eye, m mouth.
  const HEAD = [
    '..oo....oo..',
    '.obbooooobbo',
    '.obbbbbbbbbo',
    '.obebbbbebbo',
    '.obebbbbebbo',
    '.obpbbbbbpbo',
    '.obbbbmmbbbo',
    '..obbbbbbbo.',
  ];
  const HEAD_SLEEP = HEAD.slice();
  HEAD_SLEEP[3] = '.obbbbbbbbbo';
  HEAD_SLEEP[4] = '.obeebbbeebo';
  const FEET = ['...oo..oo...', '..oo....oo..'];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  const build = (rows) => {
    const g = document.createElementNS(SVG, 'g');
    rows.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (ch === '.') return;
        const r = document.createElementNS(SVG, 'rect');
        r.setAttribute('x', String(x));
        r.setAttribute('y', String(y));
        r.setAttribute('width', '1');
        r.setAttribute('height', '1');
        r.setAttribute('class', `ik-cursor-pet-follower__px--${ch}`);
        g.appendChild(r);
      });
    });
    return g;
  };

  document.querySelectorAll('.ik-cursor-pet-follower').forEach((root) => {
    const pet = root.querySelector('.ik-cursor-pet-follower__pet');
    const sprite = root.querySelector('.ik-cursor-pet-follower__sprite');
    const score = root.querySelector('.ik-cursor-pet-follower__score b');
    if (!pet || !sprite) return;
    const speed = parseFloat(root.dataset.ikSpeed) || 150;
    const sleepAfter = parseInt(root.dataset.ikSleep, 10) || 4500;

    const frames = [build([...HEAD, FEET[0]]), build([...HEAD, FEET[1]]), build([...HEAD_SLEEP, FEET[0]])];
    frames.forEach((f) => { f.style.display = 'none'; sprite.appendChild(f); });
    const show = (i) => frames.forEach((f, n) => { f.style.display = n === i ? '' : 'none'; });

    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;
    let treat = null;
    let eaten = 0;
    let running = false;
    let last = 0;
    let stepClock = 0;
    let napTimer = 0;
    let asleep = false;
    let placed = false;

    const draw = () => { pet.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px)`; };
    const stand = () => { show(asleep ? 2 : 0); pet.classList.remove('is-hop'); };

    const wake = () => {
      asleep = false;
      pet.classList.remove('is-asleep');
      clearTimeout(napTimer);
      napTimer = setTimeout(() => { if (!running) { asleep = true; pet.classList.add('is-asleep'); stand(); } }, sleepAfter);
    };

    const bounds = () => ({ w: root.clientWidth, h: root.clientHeight });
    const clampTarget = () => {
      const b = bounds();
      tx = Math.max(40, Math.min(b.w - 40, tx));
      ty = Math.max(70, Math.min(b.h - 10, ty));
    };

    const heart = (x, y) => {
      const h = document.createElement('span');
      h.className = 'ik-cursor-pet-follower__heart';
      h.textContent = '\u2665';
      h.style.left = `${x}px`;
      h.style.top = `${y}px`;
      root.appendChild(h);
      setTimeout(() => h.remove(), reduced.matches ? 700 : 1000);
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const dx = tx - px;
      const dy = ty - py;
      const dist = Math.hypot(dx, dy);
      const stopAt = treat ? 6 : 34; // stays a little away from the pointer
      if (dist <= stopAt) {
        running = false;
        if (treat) {
          treat.remove();
          treat = null;
          eaten += 1;
          if (score) score.textContent = String(eaten);
          heart(px, py);
        }
        stand();
        wake();
        return;
      }
      if (reduced.matches) {
        px = tx - (dx / dist) * stopAt;
        py = ty - (dy / dist) * stopAt;
      } else {
        const step = Math.min(dist - stopAt, speed * dt * (dist > 200 ? 1.8 : 1));
        px += (dx / dist) * step;
        py += (dy / dist) * step;
        stepClock += dt;
        const frame = Math.floor(stepClock / 0.16) % 2;
        show(frame);
        pet.classList.toggle('is-hop', frame === 1);
      }
      if (Math.abs(dx) > 3) pet.classList.toggle('is-left', dx < 0);
      draw();
      requestAnimationFrame(tick);
    };

    const go = () => {
      clampTarget();
      if (!placed) { px = tx; py = ty; placed = true; }
      clearTimeout(napTimer);
      asleep = false;
      pet.classList.remove('is-asleep');
      if (running) return;
      running = true;
      last = performance.now();
      requestAnimationFrame(tick);
    };

    const local = (ev) => {
      const r = root.getBoundingClientRect();
      return { x: ev.clientX - r.left - root.clientLeft, y: ev.clientY - r.top - root.clientTop };
    };

    root.addEventListener('pointermove', (ev) => {
      if (treat) return; // a cookie beats a pointer
      const p = local(ev);
      tx = p.x;
      ty = p.y;
      go();
    });
    const drop = (x, y) => {
      if (treat) treat.remove();
      treat = document.createElement('span');
      treat.className = 'ik-cursor-pet-follower__cookie';
      treat.style.left = `${x}px`;
      treat.style.top = `${y}px`;
      root.appendChild(treat);
      tx = x;
      ty = y;
      go();
    };
    root.addEventListener('pointerdown', (ev) => {
      const p = local(ev);
      drop(p.x, p.y);
    });
    root.addEventListener('keydown', (ev) => {
      const b = bounds();
      const stepPx = 70;
      if (!placed) { tx = b.w / 2; ty = b.h / 2; }
      const base = treat ? { x: tx, y: ty } : { x: px, y: py };
      if (ev.key === 'ArrowLeft') { tx = base.x - stepPx; ty = base.y; }
      else if (ev.key === 'ArrowRight') { tx = base.x + stepPx; ty = base.y; }
      else if (ev.key === 'ArrowUp') { tx = base.x; ty = base.y - stepPx; }
      else if (ev.key === 'ArrowDown') { tx = base.x; ty = base.y + stepPx; }
      else if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        drop(Math.max(40, Math.min(b.w - 40, px + (pet.classList.contains('is-left') ? -90 : 90))), py);
        return;
      } else return;
      ev.preventDefault();
      treat = null;
      go();
    });

    // Start in the yard's middle, napping, so the demo shows something at once.
    const b = bounds();
    tx = b.w * 0.55;
    ty = b.h * 0.62;
    px = tx;
    py = ty;
    placed = true;
    draw();
    show(0);
    wake();
  });
})();
