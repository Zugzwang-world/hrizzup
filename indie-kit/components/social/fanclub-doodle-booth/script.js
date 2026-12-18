(() => {
  'use strict';
  const KEY = 'ik:fanclub-doodle-booth';
  const PAPER = '#fffaf0';

  document.querySelectorAll('.ik-fanclub-doodle-booth').forEach((root) => {
    const openBtn = root.querySelector('.ik-fanclub-doodle-booth__open');
    const booth = root.querySelector('.ik-fanclub-doodle-booth__booth');
    const canvas = root.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const wall = root.querySelector('[data-ik-wall]');
    const msg = root.querySelector('.ik-fanclub-doodle-booth__msg');
    const max = parseInt(root.dataset.ikMax, 10) || 12;
    const history = [];
    let color = '#2b2140';
    let size = 5;
    let drawing = false;
    let last = null;
    let pointer = { x: canvas.width / 2, y: canvas.height / 2 };
    let saved = [];

    const blank = () => {
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };
    const snap = () => {
      history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
      if (history.length > 20) history.shift();
    };
    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
    };

    const addNote = (src, label, isNew) => {
      const li = document.createElement('li');
      li.className = 'ik-fanclub-doodle-booth__note' + (isNew ? ' ik-fanclub-doodle-booth__note--new' : '');
      const img = document.createElement('img');
      img.src = src;
      img.alt = 'A doodle left by a visitor';
      const span = document.createElement('span');
      span.textContent = label;
      li.append(img, span);
      wall.appendChild(li);
    };

    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (Array.isArray(raw)) saved = raw.filter((s) => typeof s === 'string' && s.indexOf('data:image/png') === 0).slice(-max);
    } catch (err) { saved = []; }
    saved.forEach((src, i) => addNote(src, 'member no. ' + (i + 4), false));

    blank();

    openBtn.addEventListener('click', () => {
      const open = booth.hidden;
      booth.hidden = !open;
      openBtn.setAttribute('aria-expanded', String(open));
    });

    canvas.addEventListener('pointerdown', (e) => {
      drawing = true;
      canvas.setPointerCapture(e.pointerId);
      snap();
      last = pos(e);
      pointer = last;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(last.x, last.y, size / 2, 0, Math.PI * 2);
      ctx.fill();
    });
    canvas.addEventListener('pointermove', (e) => {
      const p = pos(e);
      pointer = p;
      if (!drawing) return;
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      last = p;
    });
    const stop = () => { drawing = false; };
    canvas.addEventListener('pointerup', stop);
    canvas.addEventListener('pointercancel', stop);

    root.querySelectorAll('[data-ik-color]').forEach((b) => b.addEventListener('click', () => {
      color = b.dataset.ikColor;
      root.querySelectorAll('[data-ik-color]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    }));
    root.querySelectorAll('[data-ik-size]').forEach((b) => b.addEventListener('click', () => {
      size = parseInt(b.dataset.ikSize, 10) || 5;
      root.querySelectorAll('[data-ik-size]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    }));

    const star = (x, y, r) => {
      ctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const rad = i % 2 ? r * 0.45 : r;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
    };
    const heart = (x, y, r) => {
      ctx.beginPath();
      ctx.moveTo(x, y + r * 0.9);
      ctx.bezierCurveTo(x - r * 1.5, y - r * 0.2, x - r * 0.6, y - r * 1.2, x, y - r * 0.4);
      ctx.bezierCurveTo(x + r * 0.6, y - r * 1.2, x + r * 1.5, y - r * 0.2, x, y + r * 0.9);
      ctx.fill();
    };
    const face = (x, y, r) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PAPER;
      ctx.beginPath();
      ctx.arc(x - r * 0.35, y - r * 0.2, r * 0.12, 0, Math.PI * 2);
      ctx.arc(x + r * 0.35, y - r * 0.2, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PAPER;
      ctx.lineWidth = Math.max(2, r * 0.1);
      ctx.beginPath();
      ctx.arc(x, y + r * 0.05, r * 0.5, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    };
    root.querySelectorAll('[data-ik-stamp]').forEach((b) => b.addEventListener('click', () => {
      snap();
      const r = 16 + size * 1.6;
      const x = Math.min(canvas.width - r, Math.max(r, pointer.x + (Math.random() - 0.5) * 30));
      const y = Math.min(canvas.height - r, Math.max(r, pointer.y + (Math.random() - 0.5) * 30));
      ctx.fillStyle = color;
      const kind = b.dataset.ikStamp;
      if (kind === 'star') star(x, y, r);
      else if (kind === 'heart') heart(x, y, r);
      else face(x, y, r);
      pointer = { x: (x + canvas.width / 2) / 2, y: (y + canvas.height / 2) / 2 };
    }));

    root.querySelector('[data-ik-undo]').addEventListener('click', () => {
      const prev = history.pop();
      if (prev) ctx.putImageData(prev, 0, 0);
    });
    root.querySelector('[data-ik-clear]').addEventListener('click', () => { snap(); blank(); });

    root.querySelector('[data-ik-pin]').addEventListener('click', () => {
      const src = canvas.toDataURL('image/png');
      saved.push(src);
      if (saved.length > max) saved.shift();
      try {
        localStorage.setItem(KEY, JSON.stringify(saved));
        msg.textContent = 'Pinned to the wall! It will stay in this browser.';
      } catch (err) {
        msg.textContent = 'Pinned for now (this browser would not remember it).';
      }
      wall.querySelectorAll('img').forEach((i) => i.closest('li').remove());
      saved.forEach((s, i) => addNote(s, 'member no. ' + (i + 4), i === saved.length - 1));
      blank();
      history.length = 0;
    });
  });
})();
