(() => {
  'use strict';

  const SYMBOLS = [
    { ch: '\u2605', color: '#d98a00' },
    { ch: '\u2665', color: '#c4161c' },
    { ch: '\u2663', color: '#1c7a3a' },
    { ch: '\u263E', color: '#2b4fa8' },
    { ch: '\u273F', color: '#b0309a' },
  ];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-scratch-card-reveal').forEach((root) => {
    const odds = parseFloat(root.dataset.ikWinOdds);
    const winOdds = Number.isNaN(odds) ? 0.34 : odds;
    const result = root.querySelector('.ik-scratch-card-reveal__result');
    const panels = [...root.querySelectorAll('.ik-scratch-card-reveal__panel')].map((el) => ({
      el,
      canvas: el.querySelector('canvas'),
      symbol: el.querySelector('.ik-scratch-card-reveal__symbol'),
      cleared: false,
      moves: 0,
      busy: false,
    }));

    const paintFoil = (p) => {
      const c = p.canvas;
      const dpr = window.devicePixelRatio || 1;
      const w = Math.max(10, c.clientWidth);
      const h = Math.max(10, c.clientHeight);
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      const g = c.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.globalCompositeOperation = 'source-over';
      const grad = g.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#e8e9ec');
      grad.addColorStop(0.5, '#9ea3ab');
      grad.addColorStop(1, '#dfe1e5');
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i += 1) {
        g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.55)' : 'rgba(60,66,74,0.28)';
        g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1);
      }
      g.fillStyle = '#4a4f57';
      g.font = `bold ${Math.round(w * 0.13)}px "Trebuchet MS", sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.save();
      g.translate(w / 2, h / 2);
      g.rotate(-0.35);
      g.fillText('SCRATCH', 0, -h * 0.12);
      g.fillText('HERE', 0, h * 0.12);
      g.restore();
    };

    const coverage = (p) => {
      const c = p.canvas;
      const g = c.getContext('2d');
      const data = g.getImageData(0, 0, c.width, c.height).data;
      let total = 0;
      let clear = 0;
      const stride = 6;
      for (let yy = 0; yy < c.height; yy += stride) {
        for (let xx = 0; xx < c.width; xx += stride) {
          total += 1;
          if (data[(yy * c.width + xx) * 4 + 3] < 40) clear += 1;
        }
      }
      return clear / total;
    };

    const finish = () => {
      if (!panels.every((p) => p.cleared)) return;
      const names = panels.map((p) => p.symbol.textContent);
      const won = names.every((n) => n === names[0]);
      root.classList.toggle('ik-scratch-card-reveal--won', won);
      result.textContent = won
        ? 'WINNER! One (1) high five, redeemable any time, no questions.'
        : 'So close! Three different symbols. The lobster is unimpressed.';
    };

    const clear = (p) => {
      if (p.cleared) return;
      p.cleared = true;
      p.canvas.classList.add('is-gone');
      p.symbol.removeAttribute('aria-hidden');
      p.el.removeAttribute('role');
      p.el.removeAttribute('tabindex');
      p.el.setAttribute('aria-label', `Panel shows ${p.symbol.textContent}`);
      finish();
    };

    const scratchAt = (p, from, to) => {
      const g = p.canvas.getContext('2d');
      g.globalCompositeOperation = 'destination-out';
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.lineWidth = Math.max(18, p.canvas.clientWidth * 0.2);
      g.beginPath();
      g.moveTo(from.x, from.y);
      g.lineTo(to.x, to.y);
      g.stroke();
    };

    const sweep = (p) => {
      if (p.cleared || p.busy) return;
      if (reduced.matches) { clear(p); return; }
      p.busy = true;
      const w = p.canvas.clientWidth;
      const h = p.canvas.clientHeight;
      const rows = 6;
      const total = 900;
      const start = performance.now();
      let last = { x: 0, y: h * 0.08 };
      const step = (now) => {
        const t = Math.min(1, (now - start) / total);
        const pos = t * rows;
        const row = Math.min(rows - 1, Math.floor(pos));
        const along = pos - row;
        const px = row % 2 === 0 ? along * w : (1 - along) * w;
        const to = { x: px, y: h * (0.08 + 0.84 * (row / (rows - 1))) };
        scratchAt(p, last, to);
        last = to;
        if (t < 1) requestAnimationFrame(step);
        else { p.busy = false; clear(p); }
      };
      requestAnimationFrame(step);
    };

    const pickSymbols = () => {
      const win = Math.random() < winOdds;
      const pool = SYMBOLS.slice().sort(() => Math.random() - 0.5);
      const picks = win ? [pool[0], pool[0], pool[0]] : [pool[0], pool[1], pool[Math.random() < 0.5 ? 0 : 2]];
      if (!win) picks.sort(() => Math.random() - 0.5);
      return picks;
    };

    const reset = () => {
      const picks = pickSymbols();
      root.classList.remove('ik-scratch-card-reveal--won');
      result.textContent = 'Three panels, one dream.';
      panels.forEach((p, i) => {
        p.cleared = false;
        p.busy = false;
        p.moves = 0;
        p.symbol.textContent = picks[i].ch;
        p.symbol.style.color = picks[i].color;
        p.symbol.setAttribute('aria-hidden', 'true');
        p.el.setAttribute('role', 'button');
        p.el.setAttribute('tabindex', '0');
        p.el.setAttribute('aria-label', `Scratch panel ${i + 1}. Press Enter to scratch it for you.`);
        p.canvas.classList.remove('is-gone');
        paintFoil(p);
      });
    };

    panels.forEach((p) => {
      let last = null;
      const local = (ev) => {
        const rect = p.canvas.getBoundingClientRect();
        return { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
      };
      p.canvas.addEventListener('pointerdown', (ev) => {
        if (p.cleared) return;
        p.canvas.setPointerCapture(ev.pointerId);
        last = local(ev);
        scratchAt(p, last, last);
      });
      p.canvas.addEventListener('pointermove', (ev) => {
        if (!last || p.cleared) return;
        const now = local(ev);
        scratchAt(p, last, now);
        last = now;
        p.moves += 1;
        if (p.moves % 10 === 0 && coverage(p) > 0.5) clear(p);
      });
      const up = () => {
        if (!last) return;
        last = null;
        if (!p.cleared && coverage(p) > 0.5) clear(p);
      };
      p.canvas.addEventListener('pointerup', up);
      p.canvas.addEventListener('pointercancel', up);
      p.el.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); sweep(p); }
      });
    });

    root.querySelector('[data-ik-action="auto"]').addEventListener('click', () => {
      panels.forEach((p, i) => setTimeout(() => sweep(p), reduced.matches ? 0 : i * 250));
    });
    root.querySelector('[data-ik-action="new"]').addEventListener('click', reset);

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => panels.forEach((p) => { if (!p.cleared) paintFoil(p); }), 150);
    });
    reset();
  });
})();
