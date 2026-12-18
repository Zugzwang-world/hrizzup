(() => {
  'use strict';

  const COLORS = ['#000000', '#808080', '#800000', '#808000', '#008000', '#008080', '#000080', '#800080',
    '#ffffff', '#c0c0c0', '#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff'];

  // The starting forest, plotted by hand in code: crude and wobbly on purpose.
  const paintForest = (ctx) => {
    let seed = 11;
    const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const wob = (n) => (r() - 0.5) * n;
    const line = (pts, color, w) => {
      ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(p[0] + wob(1.5), p[1] + wob(1.5)) : ctx.moveTo(p[0], p[1])));
      ctx.stroke();
    };
    ctx.fillStyle = '#9fd8ff'; ctx.fillRect(0, 0, 320, 220);
    ctx.fillStyle = '#3aa03a'; ctx.fillRect(0, 150, 320, 70);
    // sun with rays
    ctx.fillStyle = '#ffee00'; ctx.beginPath(); ctx.arc(268, 38, 20, 0, 6.3); ctx.fill();
    for (let a = 0; a < 6.28; a += 0.52) line([[268 + Math.cos(a) * 24, 38 + Math.sin(a) * 24], [268 + Math.cos(a) * 34, 38 + Math.sin(a) * 34]], '#ff9900', 2);
    line([[260, 34], [262, 34]], '#000', 2); line([[274, 34], [276, 34]], '#000', 2); line([[262, 46], [268, 49], [275, 46]], '#000', 1);
    // clouds: scribbled loops
    [[60, 36], [150, 22]].forEach(([x, y]) => {
      ctx.fillStyle = '#fff';
      [[0, 0, 12], [14, -5, 14], [30, 0, 11], [14, 6, 12]].forEach(([dx, dy, rr]) => { ctx.beginPath(); ctx.arc(x + dx, y + dy, rr, 0, 6.3); ctx.fill(); });
      line([[x - 12, y + 12], [x + 40, y + 12]], '#7ab6e0', 1);
    });
    // pine trees
    const pine = (x, y, s) => {
      ctx.fillStyle = '#6b3e1a'; ctx.fillRect(x - 4 * s, y, 8 * s, 26 * s);
      [[0, 1], [-8, 0.8], [-16, 0.6]].forEach(([dy, k], i) => {
        const w = (22 - i * 5) * s; const top = y - 28 * s * (i + 1) * 0.55 + 22 * s;
        ctx.fillStyle = i % 2 ? '#0e7a2e' : '#0b5c22';
        ctx.beginPath(); ctx.moveTo(x - w, y + dy * 0.2 + 8 * s - i * 14 * s); ctx.lineTo(x + w, y + dy * 0.2 + 8 * s - i * 14 * s); ctx.lineTo(x + wob(2), top - 26 * s + dy * 0.1); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.stroke();
      });
    };
    pine(48, 150, 1.4); pine(130, 142, 1.0); pine(212, 152, 1.3); pine(292, 138, 0.9);
    // wobbly path
    ctx.fillStyle = '#d8b878';
    ctx.beginPath(); ctx.moveTo(150, 220); ctx.bezierCurveTo(130, 190, 190, 180, 160, 152); ctx.lineTo(176, 152); ctx.bezierCurveTo(206, 182, 150, 194, 190, 220); ctx.fill();
    line([[150, 220], [140, 196], [168, 176], [160, 152]], '#000', 1);
    // mushrooms
    [[80, 190], [236, 196]].forEach(([x, y]) => {
      ctx.fillStyle = '#f5e8c8'; ctx.fillRect(x - 3, y, 6, 10);
      ctx.fillStyle = '#e02020'; ctx.beginPath(); ctx.arc(x, y, 10, 3.14, 6.28); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(x - 5, y - 6, 3, 3); ctx.fillRect(x + 2, y - 4, 3, 3);
    });
    // a very small bird
    line([[104, 60], [110, 54], [116, 60]], '#000', 1); line([[116, 60], [122, 54], [128, 60]], '#000', 1);
    // grass ticks
    for (let i = 0; i < 40; i += 1) { const x = r() * 320; const y = 156 + r() * 60; line([[x, y], [x + wob(3), y - 5]], '#1e7a1e', 1); }
  };

  document.querySelectorAll('.ik-paint-forest-doodle').forEach((root) => {
    const canvas = root.querySelector('.ik-paint-forest-doodle__canvas');
    const palette = root.querySelector('.ik-paint-forest-doodle__palette');
    const posEl = root.querySelector('.ik-paint-forest-doodle__pos');
    const hint = root.querySelector('.ik-paint-forest-doodle__hint');
    if (!canvas || !palette) return;
    const ctx = canvas.getContext('2d');
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    let tool = 'pencil';
    let size = 1;
    let color = COLORS[0];
    let drawing = false;
    let last = null;

    paintForest(ctx);

    COLORS.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ik-paint-forest-doodle__swatch';
      b.style.background = c;
      b.setAttribute('aria-label', 'Colour ' + (i + 1));
      b.setAttribute('aria-pressed', String(i === 0));
      b.addEventListener('click', () => {
        color = c;
        palette.querySelectorAll('button').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
        if (tool === 'eraser') pick('tool', 'pencil');
      });
      palette.append(b);
    });

    const pick = (kind, value) => {
      const attr = kind === 'tool' ? 'data-ik-tool' : 'data-ik-size';
      root.querySelectorAll('[' + attr + ']').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute(attr) === String(value))));
      if (kind === 'tool') { tool = value; if (hint) hint.textContent = value + ' selected'; } else size = Number(value);
    };
    root.querySelectorAll('[data-ik-tool]').forEach((b) => b.addEventListener('click', () => pick('tool', b.dataset.ikTool)));
    root.querySelectorAll('[data-ik-size]').forEach((b) => b.addEventListener('click', () => pick('size', b.dataset.ikSize)));
    root.querySelectorAll('[data-ik-action]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.ikAction === 'revert') paintForest(ctx);
      else { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 320, 220); }
    }));

    const at = (e) => {
      const rect = canvas.getBoundingClientRect();
      return [(e.clientX - rect.left) * (canvas.width / rect.width), (e.clientY - rect.top) * (canvas.height / rect.height)];
    };
    const stroke = (from, to) => {
      const w = tool === 'brush' ? size * 1.8 + 2 : tool === 'eraser' ? size * 3 + 4 : size;
      ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
      ctx.fillStyle = ctx.strokeStyle;
      if (tool === 'spray') {
        const n = 10;
        for (let i = 0; i < n; i += 1) {
          const a = Math.random() * 6.283; const d = Math.random() * (size * 3 + 5);
          ctx.fillRect(to[0] + Math.cos(a) * d, to[1] + Math.sin(a) * d, 1, 1);
        }
        return;
      }
      ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(from[0], from[1]); ctx.lineTo(to[0] + 0.01, to[1]); ctx.stroke();
    };
    canvas.addEventListener('pointerdown', (e) => {
      drawing = true; last = at(e);
      canvas.setPointerCapture(e.pointerId);
      stroke(last, last);
    });
    canvas.addEventListener('pointermove', (e) => {
      const p = at(e);
      if (posEl) posEl.textContent = Math.round(p[0]) + ', ' + Math.round(p[1]);
      if (!drawing) return;
      stroke(last, p); last = p;
    });
    const end = () => { drawing = false; };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
  });
})();
