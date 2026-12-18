(() => {
  'use strict';
  const P = 'ik-sketchbook-pages';

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const canvas = root.querySelector(`.${P}__canvas`);
    const hint = root.querySelector(`.${P}__hint`);
    const spreads = [...root.querySelectorAll(`.${P}__spread`)];
    const toolBtns = [...root.querySelectorAll('[data-ik-tool]')];
    if (!canvas || !spreads.length) return;
    const ctx = canvas.getContext('2d');
    const saved = spreads.map(() => null);
    let page = 0;
    let tool = 'pencil';
    let last = null;
    let drew = false;

    const colour = () => (tool === 'red' ? '192,57,43' : '59,59,59');
    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * canvas.width, ((e.clientY - r.top) / r.height) * canvas.height];
    };
    // A pencil line is many faint grainy dots along the path, not one smooth stroke.
    const stroke = (a, b) => {
      const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const steps = Math.max(1, Math.ceil(dist / 1.5));
      for (let i = 0; i <= steps; i += 1) {
        const x = a[0] + ((b[0] - a[0]) * i) / steps;
        const y = a[1] + ((b[1] - a[1]) * i) / steps;
        if (tool === 'eraser') {
          ctx.globalCompositeOperation = 'destination-out';
          ctx.beginPath();
          ctx.arc(x, y, 9, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        ctx.globalCompositeOperation = 'source-over';
        const grains = tool === 'red' ? 7 : 5;
        for (let g = 0; g < grains; g += 1) {
          const ox = (Math.random() - 0.5) * 3.6;
          const oy = (Math.random() - 0.5) * 3.6;
          ctx.fillStyle = `rgba(${colour()},${0.18 + Math.random() * 0.35})`;
          ctx.fillRect(x + ox, y + oy, 1.4, 1.4);
        }
      }
    };
    const stash = () => { saved[page] = canvas.toDataURL(); };
    const restore = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!saved[page]) return;
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0);
      img.src = saved[page];
    };

    // a starter doodle so the page is not blank: a star and a wavy line
    const pts = [[90, 60], [110, 110], [60, 78], [120, 78], [70, 110], [90, 60]];
    for (let k = 0; k + 1 < pts.length; k += 1) stroke(pts[k], pts[k + 1]);
    for (let x = 150; x < 320; x += 6) stroke([x, 70 + Math.sin(x / 12) * 14], [x + 6, 70 + Math.sin((x + 6) / 12) * 14]);
    saved[0] = canvas.toDataURL();
    if (hint) hint.hidden = false;

    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId);
      last = pos(e);
      stroke(last, last);
      drew = true;
      if (hint) hint.hidden = true;
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!last) return;
      const p = pos(e);
      stroke(last, p);
      last = p;
    });
    const end = () => { if (last && drew) stash(); last = null; };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);

    toolBtns.forEach((b) => {
      b.addEventListener('click', () => {
        const t = b.dataset.ikTool;
        if (t === 'clear') {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          saved[page] = null;
          return;
        }
        tool = t;
        toolBtns.forEach((o) => {
          const on = o === b;
          if (o.dataset.ikTool !== 'clear') { o.classList.toggle('is-on', on); o.setAttribute('aria-pressed', String(on)); }
        });
      });
    });
    root.querySelectorAll('[data-ik-turn]').forEach((b) => {
      b.addEventListener('click', () => {
        const next = (page + Number(b.dataset.ikTurn) + spreads.length) % spreads.length;
        stash();
        spreads[page].hidden = true;
        page = next;
        spreads[page].hidden = false;
        restore();
        const nums = root.querySelectorAll(`.${P}__num`);
        if (nums[0]) nums[0].textContent = String(page * 2 + 1);
        if (nums[1]) nums[1].textContent = String(page * 2 + 2);
      });
    });
  });
})();
