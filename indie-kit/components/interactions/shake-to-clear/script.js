(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-shake-to-clear').forEach((root) => {
    const canvas = root.querySelector('.ik-shake-to-clear__screen');
    const btn = root.querySelector('.ik-shake-to-clear__btn');
    const status = root.querySelector('.ik-shake-to-clear__status');
    const dust = root.querySelector('.ik-shake-to-clear__dust');
    const knobs = root.querySelectorAll('.ik-shake-to-clear__knob');
    if (!canvas || !btn || !status || !dust) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const need = Math.max(3, parseInt(root.dataset.ikShakes, 10) || 5);
    const W = canvas.width;
    const H = canvas.height;
    const line = getComputedStyle(root).getPropertyValue('--ik-line').trim() || '#2a2a2e';
    let drawing = false;
    let px = 0;
    let py = 0;
    let lastDx = 0;
    let swings = [];
    let erased = 0;
    let busy = false;
    let inked = false;
    let keyX = W / 2;
    let keyY = H / 2;

    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const say = (t) => { status.textContent = t; };
    const turn = (x, y) => {
      if (knobs[0]) knobs[0].style.setProperty('--ik-turn', `${Math.round(x * 2.2)}deg`);
      if (knobs[1]) knobs[1].style.setProperty('--ik-turn', `${Math.round(y * 2.2)}deg`);
    };
    const toLocal = (ev) => {
      const r = canvas.getBoundingClientRect();
      return [(ev.clientX - r.left) * (W / r.width), (ev.clientY - r.top) * (H / r.height)];
    };
    const segment = (x0, y0, x1, y1) => {
      ctx.strokeStyle = line;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      inked = true;
      turn(x1, y1);
    };

    const clear = (why) => {
      if (busy || !inked) { if (!inked) say('Nothing to clear. It is spotless already.'); return; }
      busy = true;
      swings = [];
      // Crumbs of "graphite" tumble down from where the lines were.
      if (!reduce.matches) {
        for (let i = 0; i < 26; i += 1) {
          const c = document.createElement('i');
          c.className = 'ik-shake-to-clear__crumb';
          c.style.left = `${8 + Math.random() * 84}%`;
          c.style.top = `${10 + Math.random() * 70}%`;
          c.style.animationDelay = `${(Math.random() * 0.3).toFixed(2)}s`;
          dust.appendChild(c);
          setTimeout(() => c.remove(), 1500);
        }
        root.classList.add('is-shaking');
      }
      root.classList.add('is-clearing');
      setTimeout(() => {
        ctx.clearRect(0, 0, W, H);
        inked = false;
        root.classList.remove('is-clearing');
        root.classList.remove('is-shaking');
        erased += 1;
        say(`${why} Wiped clean. Doodles erased so far: ${erased}.`);
        busy = false;
        turn(0, 0);
      }, reduce.matches ? 0 : 420);
    };

    // Drawing with a pointer; a rapid zig-zag counts as a shake.
    canvas.addEventListener('pointerdown', (ev) => {
      if (busy) return;
      drawing = true;
      canvas.setPointerCapture(ev.pointerId);
      [px, py] = toLocal(ev);
      lastDx = 0;
      swings = [];
      segment(px, py, px + 0.01, py + 0.01);
    });
    canvas.addEventListener('pointermove', (ev) => {
      if (!drawing || busy) return;
      const [x, y] = toLocal(ev);
      segment(px, py, x, y);
      const dx = x - px;
      if (Math.abs(dx) > 14) {
        const dir = dx > 0 ? 1 : -1;
        if (lastDx && dir !== lastDx) {
          const now = performance.now();
          swings.push(now);
          swings = swings.filter((t) => now - t < 800);
          if (swings.length >= need) { drawing = false; clear('That was a proper shake.'); }
        }
        lastDx = dir;
      }
      px = x;
      py = y;
    });
    ['pointerup', 'pointercancel'].forEach((n) => canvas.addEventListener(n, () => { drawing = false; swings = []; }));

    // Keyboard drawing and clearing.
    canvas.addEventListener('keydown', (ev) => {
      const step = ev.shiftKey ? 20 : 8;
      const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (moves[ev.key]) {
        ev.preventDefault();
        const nx = Math.max(2, Math.min(W - 2, keyX + moves[ev.key][0]));
        const ny = Math.max(2, Math.min(H - 2, keyY + moves[ev.key][1]));
        segment(keyX, keyY, nx, ny);
        keyX = nx;
        keyY = ny;
      } else if (ev.key === 'Delete' || ev.key === 'Backspace') {
        ev.preventDefault();
        clear('Cleared by key.');
      }
    });

    btn.addEventListener('click', () => clear('Shaken by button.'));

    // A doodle left behind by the last person, in one unbroken knob-drawn line.
    if (root.dataset.ikDoodle !== 'off') {
      const pts = [
        [40, 300], [600, 300], [600, 296], [150, 296], [150, 190], [110, 190], [200, 110], [290, 190],
        [250, 190], [250, 296], [215, 296], [215, 240], [185, 240], [185, 296], [150, 296], [150, 190],
        [250, 190], [250, 150], [270, 150], [270, 172], [250, 172], [250, 296], [380, 296], [380, 230],
        [372, 230], [372, 200], [420, 160], [468, 200], [468, 230], [404, 230], [404, 296], [436, 296],
        [436, 230], [468, 230], [468, 296], [540, 296], [540, 90], [520, 70], [540, 50], [560, 70],
        [540, 90], [540, 60], [560, 60], [540, 60], [540, 296], [600, 296]
      ];
      for (let i = 1; i < pts.length; i += 1) segment(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
      [keyX, keyY] = pts[pts.length - 1];
      turn(0, 0);
      say('Someone left a doodle of their street. Shake it off.');
    }

    // Real shaking on devices that report motion without asking.
    let jolts = [];
    window.addEventListener('devicemotion', (ev) => {
      const a = ev.accelerationIncludingGravity;
      if (!a) return;
      const g = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
      if (Math.abs(g - 9.8) < 14) return;
      const now = performance.now();
      jolts = jolts.filter((t) => now - t < 900);
      jolts.push(now);
      if (jolts.length >= 3) { jolts = []; clear('You shook the device.'); }
    });
  });
})();
