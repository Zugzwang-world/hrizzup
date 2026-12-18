(() => {
  'use strict';

  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  // eight compass headings, clockwise from north
  const DIRS = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];

  const mulberry = (seed) => {
    let a = seed | 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  document.querySelectorAll('.ik-circuit-lines').forEach((root) => {
    const canvas = root.querySelector('.ik-circuit-lines__canvas');
    const ctx = canvas && canvas.getContext('2d');
    if (!ctx) return;
    const base = document.createElement('canvas');
    const bctx = base.getContext('2d');
    const cell = Math.max(14, parseInt(root.dataset.ikCell, 10) || 28);
    const seed = parseInt(root.dataset.ikSeed, 10) || 11;

    let w = 0;
    let h = 0;
    let traces = [];
    let color = {};
    let running = false;
    let raf = 0;
    let last = 0;

    const readColors = () => {
      const cs = getComputedStyle(root);
      const get = (name, fallback) => cs.getPropertyValue(name).trim() || fallback;
      color = {
        grid: get('--ik-grid', '#1d4a38'),
        trace: get('--ik-trace', '#1f8a5c'),
        chip: get('--ik-chip', '#0a2419'),
        pulse: get('--ik-pulse', '#a6ffd4'),
        pad: get('--ik-pad', '#3fd08a'),
        bg: get('--ik-bg', '#04110c'),
        font: get('--ik-font', 'monospace')
      };
    };

    const build = () => {
      w = root.clientWidth;
      h = root.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      [canvas, base].forEach((c) => {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      readColors();

      const rnd = mulberry(seed + w * 3 + h);
      const cols = Math.ceil(w / cell) + 1;
      const rows = Math.ceil(h / cell) + 1;
      const occ = new Uint8Array(cols * rows);
      const free = (x, y) => x >= 1 && y >= 1 && x < cols - 1 && y < rows - 1 && !occ[y * cols + x];
      const mark = (x, y, v) => { occ[y * cols + x] = v; };

      // 1. chips, each with pin rows that start traces
      const chips = [];
      const starts = [];
      const chipCount = w < 600 ? 1 : 3;
      for (let i = 0; i < chipCount; i += 1) {
        for (let tries = 0; tries < 40; tries += 1) {
          const cw = 4 + Math.floor(rnd() * 3);
          const ch = 3 + Math.floor(rnd() * 2);
          const cx = 3 + Math.floor(rnd() * Math.max(1, cols - cw - 6));
          const cy = 3 + Math.floor(rnd() * Math.max(1, rows - ch - 6));
          let ok = cx + cw + 2 < cols && cy + ch + 2 < rows;
          for (let y = cy - 2; ok && y < cy + ch + 2; y += 1) {
            for (let x = cx - 2; x < cx + cw + 2; x += 1) {
              if (!free(x, y)) { ok = false; break; }
            }
          }
          if (!ok) continue;
          for (let y = cy; y < cy + ch; y += 1) {
            for (let x = cx; x < cx + cw; x += 1) mark(x, y, 1);
          }
          chips.push({ cx, cy, cw, ch });
          for (let r = 0; r < ch; r += 1) {
            starts.push([cx - 1, cy + r, 6, true]);
            starts.push([cx + cw, cy + r, 2, true]);
          }
          break;
        }
      }

      // 2. grow traces on the 45 degree grid
      const grow = (sx, sy, dir, pin) => {
        if (!free(sx, sy)) return null;
        const cells = [[sx, sy]];
        mark(sx, sy, 1);
        const pts = [[sx, sy]];
        let x = sx;
        let y = sy;
        let d = dir;
        const segs = 3 + Math.floor(rnd() * 5);
        for (let s = 0; s < segs; s += 1) {
          const want = 2 + Math.floor(rnd() * 5);
          let n = 0;
          while (n < want) {
            const nx = x + DIRS[d][0];
            const ny = y + DIRS[d][1];
            if (!free(nx, ny)) break;
            x = nx;
            y = ny;
            mark(x, y, 1);
            cells.push([x, y]);
            n += 1;
          }
          if (n === 0) break;
          pts.push([x, y]);
          const turn = rnd() < 0.8 ? (rnd() < 0.5 ? 1 : 7) : (rnd() < 0.5 ? 2 : 6);
          d = (d + turn) % 8;
        }
        if (pts.length < 3) {
          cells.forEach(([cx, cy]) => mark(cx, cy, 0));
          return null;
        }
        const px = pts.map(([gx, gy]) => [gx * cell, gy * cell]);
        const cum = [0];
        for (let i = 1; i < px.length; i += 1) {
          cum.push(cum[i - 1] + Math.hypot(px[i][0] - px[i - 1][0], px[i][1] - px[i - 1][1]));
        }
        return { px, cum, len: cum[cum.length - 1], pin, d: 0, speed: 0, flash: 0, hit: false };
      };

      traces = [];
      const wanted = Math.max(8, Math.round((cols * rows) / 15));
      starts.forEach(([sx, sy, dir, pin]) => {
        const t = grow(sx, sy, dir, pin);
        if (t) traces.push(t);
      });
      for (let tries = 0; tries < wanted * 8 && traces.length < wanted; tries += 1) {
        const t = grow(1 + Math.floor(rnd() * (cols - 2)), 1 + Math.floor(rnd() * (rows - 2)), Math.floor(rnd() * 8), false);
        if (t) traces.push(t);
      }
      traces.forEach((t) => {
        t.speed = 110 + rnd() * 150;
        t.d = -rnd() * t.len * 2;
      });

      // 3. paint the still board once
      bctx.clearRect(0, 0, w, h);
      bctx.fillStyle = color.grid;
      bctx.globalAlpha = 0.5;
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < cols; x += 1) bctx.fillRect(x * cell - 0.5, y * cell - 0.5, 1.5, 1.5);
      }
      bctx.globalAlpha = 1;

      chips.forEach((c, i) => {
        const x0 = (c.cx - 0.35) * cell;
        const y0 = (c.cy - 0.5) * cell;
        const cwid = (c.cw - 1 + 0.7) * cell;
        const chei = (c.ch - 1 + 1) * cell;
        bctx.fillStyle = color.chip;
        bctx.strokeStyle = color.trace;
        bctx.lineWidth = 2;
        bctx.fillRect(x0, y0, cwid, chei);
        bctx.strokeRect(x0, y0, cwid, chei);
        bctx.beginPath();
        bctx.arc(x0 + cwid / 2, y0, 6, 0, Math.PI);
        bctx.stroke();
        bctx.fillStyle = color.trace;
        bctx.font = '11px ' + color.font;
        bctx.textAlign = 'center';
        bctx.textBaseline = 'middle';
        bctx.fillText('IC' + (i + 1), x0 + cwid / 2, y0 + chei / 2 - 5);
        bctx.fillText('MZ-' + (555 + i * 111), x0 + cwid / 2, y0 + chei / 2 + 9);
      });

      bctx.lineCap = 'round';
      bctx.lineJoin = 'round';
      traces.forEach((t) => {
        bctx.strokeStyle = color.trace;
        bctx.lineWidth = 2;
        bctx.beginPath();
        t.px.forEach(([x, y], i) => (i ? bctx.lineTo(x, y) : bctx.moveTo(x, y)));
        bctx.stroke();
        const [sx, sy] = t.px[0];
        bctx.fillStyle = color.trace;
        if (t.pin) {
          bctx.fillRect(sx - 3, sy - 3, 6, 6);
        } else {
          bctx.beginPath();
          bctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
          bctx.fill();
        }
        const [ex, ey] = t.px[t.px.length - 1];
        bctx.fillStyle = color.bg;
        bctx.strokeStyle = color.pad;
        bctx.beginPath();
        bctx.arc(ex, ey, 5, 0, Math.PI * 2);
        bctx.fill();
        bctx.stroke();
      });
    };

    const pointAt = (t, d) => {
      const i = t.cum.findIndex((c, k) => k > 0 && c >= d);
      const k = i < 1 ? 1 : i;
      const span = t.cum[k] - t.cum[k - 1] || 1;
      const f = (d - t.cum[k - 1]) / span;
      return [
        t.px[k - 1][0] + (t.px[k][0] - t.px[k - 1][0]) * f,
        t.px[k - 1][1] + (t.px[k][1] - t.px[k - 1][1]) * f
      ];
    };

    const strokeRange = (t, a, b) => {
      const from = Math.max(0, a);
      const to = Math.min(t.len, b);
      if (to <= from) return;
      const p0 = pointAt(t, from);
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      for (let i = 1; i < t.cum.length; i += 1) {
        if (t.cum[i] > from && t.cum[i] < to) ctx.lineTo(t.px[i][0], t.px[i][1]);
      }
      const p1 = pointAt(t, to);
      ctx.lineTo(p1[0], p1[1]);
      ctx.stroke();
    };

    const TRAIL = 90;

    const paintPulses = (animate, dt) => {
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(base, 0, 0, w, h);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      traces.forEach((t) => {
        if (animate) {
          t.d += t.speed * dt;
          if (t.d >= t.len && !t.hit) { t.hit = true; t.flash = 1; }
          if (t.d - TRAIL > t.len) {
            t.d = -(60 + Math.random() * t.len * 1.6);
            t.hit = false;
          }
          t.flash = Math.max(0, t.flash - dt * 1.4);
        }
        if (t.flash > 0.02) {
          const [ex, ey] = t.px[t.px.length - 1];
          ctx.globalAlpha = t.flash;
          ctx.strokeStyle = color.pulse;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ex, ey, 5 + (1 - t.flash) * 9, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = color.pad;
          ctx.beginPath();
          ctx.arc(ex, ey, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        if (t.d <= 0) return;
        const head = Math.min(t.d, t.len);
        ctx.strokeStyle = color.pulse;
        const steps = [[1, 0.6, 0.18, 2], [0.6, 0.25, 0.5, 2.5], [0.25, 0, 1, 3]];
        steps.forEach(([a, b, alpha, width]) => {
          ctx.globalAlpha = alpha;
          ctx.lineWidth = width;
          strokeRange(t, head - TRAIL * a, head - TRAIL * b);
        });
        ctx.globalAlpha = 1;
        if (t.d < t.len) {
          const [hx, hy] = pointAt(t, head);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(hx, hy, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    };

    const frame = (now) => {
      raf = 0;
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      paintPulses(true, dt);
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || reduceQuery.matches || document.hidden || !traces.length) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const setup = () => {
      stop();
      build();
      if (!traces.length) return;
      // a still frame: every pulse parked mid-trace, so the board still looks alive
      traces.forEach((t) => { t.d = t.len * 0.45; });
      paintPulses(false, 0);
      if (!reduceQuery.matches) {
        traces.forEach((t) => { t.d = -Math.random() * t.len; });
        start();
      }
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
    const onMotion = () => setup();
    if (reduceQuery.addEventListener) reduceQuery.addEventListener('change', onMotion);
    setup();
  });
})();
