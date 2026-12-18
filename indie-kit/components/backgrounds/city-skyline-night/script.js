(() => {
  'use strict';

  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  const mulberry = (seed) => {
    let a = seed | 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  const makeCanvas = (cw, ch, dpr) => {
    const c = document.createElement('canvas');
    c.width = Math.round(cw * dpr);
    c.height = Math.round(ch * dpr);
    const g = c.getContext('2d');
    g.scale(dpr, dpr);
    return [c, g];
  };

  document.querySelectorAll('.ik-city-skyline-night').forEach((root) => {
    const canvas = root.querySelector('.ik-city-skyline-night__canvas');
    const ctx = canvas && canvas.getContext('2d');
    if (!ctx) return;
    const seed = parseInt(root.dataset.ikSeed, 10) || 5;
    const driftOn = root.dataset.ikDrift !== '0';

    let w = 0;
    let h = 0;
    let dpr = 1;
    let sky = null;
    let layers = [];
    let twinkles = [];
    let drift = 0;
    let px = 0;
    let pxTarget = 0;
    let flicker = 0;
    let time = 0;
    let last = 0;
    let running = false;
    let raf = 0;

    const tok = (cs, name, fallback) => cs.getPropertyValue(name).trim() || fallback;

    const makeLayer = (rnd, tw, o, s, glow) => {
      const [body, b] = makeCanvas(tw, h, dpr);
      const [lit, l] = makeCanvas(tw, h, dpr);
      const wins = [];
      const beacons = [];
      let x = 0;
      while (x < tw) {
        let bw = Math.round(o.minW + rnd() * (o.maxW - o.minW));
        if (tw - x - bw < o.minW) bw = tw - x;
        const bh = Math.round((o.minH + rnd() * (o.maxH - o.minH)) * h);
        const top = h - bh;
        b.fillStyle = o.color;
        b.fillRect(x, top, bw, bh);
        b.fillStyle = 'rgba(255, 255, 255, 0.07)';
        b.fillRect(x, top, 1, bh);
        b.fillRect(x, top, bw, 1);
        // roof furniture
        const r = rnd();
        b.fillStyle = o.color;
        if (r < 0.24) {
          const ah = Math.round((16 + rnd() * 26) * s);
          b.fillRect(x + Math.round(bw / 2), top - ah, 2, ah);
          if (o.beacons) beacons.push({ x: x + Math.round(bw / 2) + 1, y: top - ah, phase: rnd() * 6 });
        } else if (r < 0.42) {
          b.fillRect(x + bw * 0.18, top - 9 * s, bw * 0.64, 9 * s);
          b.fillRect(x + bw * 0.34, top - 15 * s, bw * 0.32, 6 * s);
        } else if (r < 0.54 && bw > 34 * s) {
          const tx = x + bw * 0.3;
          b.fillRect(tx, top - 8 * s, 2, 8 * s);
          b.fillRect(tx + 14 * s, top - 8 * s, 2, 8 * s);
          b.fillRect(tx - 2, top - 22 * s, 20 * s, 14 * s);
          b.beginPath();
          b.moveTo(tx - 4, top - 22 * s);
          b.lineTo(tx + 8 * s, top - 30 * s);
          b.lineTo(tx + 20 * s, top - 22 * s);
          b.fill();
        }
        // windows
        const cols = Math.floor((bw - 10) / (o.ww + o.gx));
        const rows = Math.floor((bh - 16) / (o.wh + o.gy));
        const ox = x + (bw - (cols * (o.ww + o.gx) - o.gx)) / 2;
        for (let ry = 0; ry < rows; ry += 1) {
          for (let cx = 0; cx < cols; cx += 1) {
            const win = {
              x: Math.round(ox + cx * (o.ww + o.gx)),
              y: Math.round(top + 10 + ry * (o.wh + o.gy)),
              w: o.ww,
              h: o.wh,
              on: rnd() < o.litP,
              color: o.lights[Math.floor(rnd() * o.lights.length)]
            };
            b.fillStyle = 'rgba(255, 255, 255, 0.05)';
            b.fillRect(win.x, win.y, win.w, win.h);
            wins.push(win);
          }
        }
        x += bw;
      }
      if (o.fog) {
        b.globalCompositeOperation = 'source-atop';
        const g = b.createLinearGradient(0, h * 0.35, 0, h);
        g.addColorStop(0, 'rgba(0, 0, 0, 0)');
        g.addColorStop(1, glow);
        b.globalAlpha = o.fog;
        b.fillStyle = g;
        b.fillRect(0, 0, tw, h);
        b.globalAlpha = 1;
        b.globalCompositeOperation = 'source-over';
      }
      const paintWin = (win) => {
        if (win.on) {
          l.globalAlpha = 0.16;
          l.fillStyle = win.color;
          l.fillRect(win.x - 1, win.y - 1, win.w + 2, win.h + 2);
          l.globalAlpha = 1;
          l.fillRect(win.x, win.y, win.w, win.h);
        } else {
          l.clearRect(win.x - 1, win.y - 1, win.w + 2, win.h + 2);
        }
      };
      wins.forEach(paintWin);
      return { body, lit, wins, beacons, tw, paintWin, speed: o.speed, shift: o.shift };
    };

    const build = () => {
      w = root.clientWidth;
      h = root.clientHeight;
      if (!w || !h) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cs = getComputedStyle(root);
      const rnd = mulberry(seed + h);
      const s = Math.max(0.7, Math.min(1.4, h / 600));
      const glow = tok(cs, '--ik-sky-glow', '#d9607a');
      const lights = [tok(cs, '--ik-light-warm', '#ffd27a'), tok(cs, '--ik-light-pale', '#fff0c4'), tok(cs, '--ik-light-cool', '#9fd8ff')];
      const tw = Math.ceil(w * 1.3);

      // sky: gradient, stars, moon (still, painted once)
      const [skyCanvas, g] = makeCanvas(w, h, dpr);
      const grad = g.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, tok(cs, '--ik-sky-top', '#070a26'));
      grad.addColorStop(0.6, tok(cs, '--ik-sky-mid', '#2c2260'));
      grad.addColorStop(1, glow);
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
      twinkles = [];
      const starCount = Math.round((w * h) / 4500);
      for (let i = 0; i < starCount; i += 1) {
        const sx = rnd() * w;
        const sy = rnd() * h * 0.62;
        const sr = rnd() < 0.15 ? 1.6 : 0.9;
        if (rnd() < 0.08) {
          twinkles.push({ x: sx, y: sy, r: sr, p: rnd() * 6 });
        } else {
          g.fillStyle = 'rgba(255, 255, 255, ' + (0.25 + rnd() * 0.6).toFixed(2) + ')';
          g.fillRect(sx, sy, sr, sr);
        }
      }
      const mr = Math.max(18, Math.min(w, h) * 0.07);
      const mx = w * 0.84;
      const my = h * 0.2;
      const halo = g.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 3.2);
      halo.addColorStop(0, 'rgba(255, 240, 200, 0.28)');
      halo.addColorStop(1, 'rgba(255, 240, 200, 0)');
      g.fillStyle = halo;
      g.fillRect(mx - mr * 3.2, my - mr * 3.2, mr * 6.4, mr * 6.4);
      const [moon, m] = makeCanvas(mr * 2, mr * 2, dpr);
      m.fillStyle = '#fff3d2';
      m.beginPath();
      m.arc(mr, mr, mr * 0.92, 0, Math.PI * 2);
      m.fill();
      m.globalCompositeOperation = 'destination-out';
      m.beginPath();
      m.arc(mr * 1.45, mr * 0.78, mr * 0.84, 0, Math.PI * 2);
      m.fill();
      g.drawImage(moon, mx - mr, my - mr, mr * 2, mr * 2);
      sky = skyCanvas;

      layers = [
        makeLayer(rnd, tw, { color: tok(cs, '--ik-far', '#2a2a63'), minW: 38 * s, maxW: 90 * s, minH: 0.22, maxH: 0.58, ww: 3, wh: 4, gx: 5, gy: 6, litP: 0.12, lights, fog: 0.5, beacons: false, speed: 5, shift: 0.25 }, s, glow),
        makeLayer(rnd, tw, { color: tok(cs, '--ik-mid', '#181a45'), minW: 44 * s, maxW: 100 * s, minH: 0.16, maxH: 0.42, ww: 4, wh: 6, gx: 6, gy: 7, litP: 0.3, lights, fog: 0.22, beacons: false, speed: 12, shift: 0.6 }, s, glow),
        makeLayer(rnd, tw, { color: tok(cs, '--ik-near', '#0a0c26'), minW: 50 * s, maxW: 120 * s, minH: 0.08, maxH: 0.3, ww: Math.round(6 * s), wh: Math.round(8 * s), gx: Math.round(8 * s), gy: Math.round(9 * s), litP: 0.45, lights, fog: 0, beacons: true, speed: 26, shift: 1 }, s, glow)
      ];
    };

    const drawLayer = (L, now) => {
      const off = drift * L.speed - px * 70 * L.shift;
      const x0 = -(((off % L.tw) + L.tw) % L.tw);
      [x0, x0 + L.tw].forEach((x) => {
        ctx.drawImage(L.body, x, 0, L.tw, h);
        ctx.drawImage(L.lit, x, 0, L.tw, h);
        L.beacons.forEach((bk) => {
          const a = reduceQuery.matches ? 0.9 : 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(now * 0.0038 + bk.phase));
          const bx = x + bk.x;
          if (bx < -8 || bx > w + 8) return;
          ctx.fillStyle = 'rgba(255, 70, 70, ' + (a * 0.25).toFixed(2) + ')';
          ctx.beginPath();
          ctx.arc(bx, bk.y, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255, 110, 100, ' + a.toFixed(2) + ')';
          ctx.beginPath();
          ctx.arc(bx, bk.y, 2, 0, Math.PI * 2);
          ctx.fill();
        });
      });
    };

    const paint = (now) => {
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(sky, 0, 0, w, h);
      twinkles.forEach((t) => {
        const a = reduceQuery.matches ? 0.7 : 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(now * 0.0011 + t.p));
        ctx.fillStyle = 'rgba(255, 255, 255, ' + a.toFixed(2) + ')';
        ctx.fillRect(t.x, t.y, t.r, t.r);
      });
      layers.forEach((L) => drawLayer(L, now));
    };

    const frame = (now) => {
      raf = 0;
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      if (driftOn) drift += dt;
      px += (pxTarget - px) * (1 - Math.exp(-dt * 4));
      flicker -= dt;
      if (flicker <= 0) {
        flicker = 0.25 + Math.random() * 0.5;
        // one window in the middle or front row switches on or off
        const L = layers[1 + Math.floor(Math.random() * 2)];
        const win = L.wins[Math.floor(Math.random() * L.wins.length)];
        if (win) {
          win.on = !win.on;
          L.paintWin(win);
        }
      }
      paint(now);
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || reduceQuery.matches || document.hidden || !sky) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    root.addEventListener('pointermove', (e) => {
      const rect = root.getBoundingClientRect();
      pxTarget = (e.clientX - rect.left) / (rect.width || 1) - 0.5;
    });

    const setup = () => {
      stop();
      build();
      if (!sky) return;
      px = 0;
      pxTarget = 0;
      paint(performance.now());
      start();
    };
    let timer = 0;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(setup, 120);
    };
    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(onResize).observe(root);
    } else {
      window.addEventListener('resize', onResize);
    }
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    if (reduceQuery.addEventListener) reduceQuery.addEventListener('change', setup);
    setup();
  });
})();
