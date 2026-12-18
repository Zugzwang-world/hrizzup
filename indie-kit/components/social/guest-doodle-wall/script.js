(() => {
  'use strict';
  const KEY = 'ik:guest-doodle-wall';
  const MAX_SAVED = 3;

  document.querySelectorAll('.ik-guest-doodle-wall').forEach((root) => {
    const P = 'ik-guest-doodle-wall__';
    const canvas = root.querySelector('.' + P + 'canvas');
    const wall = root.querySelector('.' + P + 'wall');
    const status = root.querySelector('.' + P + 'status');
    const nameInput = root.querySelector('.' + P + 'name');
    if (!canvas || !wall) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let colour = '#d62828';
    let size = 5;
    let drawing = false;
    let last = null;
    let inked = false;
    // keyboard pen
    let pen = { x: canvas.width / 2, y: canvas.height / 2, down: false };

    const say = (t) => { if (status) status.textContent = t; };
    const blank = () => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      inked = false;
    };
    const line = (a, b) => {
      ctx.strokeStyle = colour;
      ctx.fillStyle = colour;
      ctx.lineWidth = size;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      inked = true;
    };
    const at = (ev) => {
      const r = canvas.getBoundingClientRect();
      return { x: (ev.clientX - r.left) * (canvas.width / r.width), y: (ev.clientY - r.top) * (canvas.height / r.height) };
    };
    blank();

    canvas.addEventListener('pointerdown', (ev) => {
      drawing = true;
      canvas.setPointerCapture(ev.pointerId);
      last = at(ev);
      line(last, { x: last.x + 0.01, y: last.y });
    });
    canvas.addEventListener('pointermove', (ev) => {
      if (!drawing) return;
      const p = at(ev);
      line(last, p);
      last = p;
    });
    const stop = () => { drawing = false; last = null; };
    canvas.addEventListener('pointerup', stop);
    canvas.addEventListener('pointercancel', stop);

    canvas.addEventListener('keydown', (ev) => {
      const step = ev.shiftKey ? 16 : 6;
      const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (ev.key === ' ' || ev.key === 'Enter') {
        ev.preventDefault();
        pen.down = !pen.down;
        if (pen.down) line(pen, { x: pen.x + 0.01, y: pen.y });
        say(pen.down ? 'Pen down. Arrow keys draw.' : 'Pen up. Arrow keys move without drawing.');
      } else if (moves[ev.key]) {
        ev.preventDefault();
        const to = {
          x: Math.min(canvas.width, Math.max(0, pen.x + moves[ev.key][0])),
          y: Math.min(canvas.height, Math.max(0, pen.y + moves[ev.key][1])),
        };
        if (pen.down) line(pen, to);
        pen = { x: to.x, y: to.y, down: pen.down };
      }
    });

    root.querySelectorAll('.' + P + 'swatch').forEach((sw) => {
      sw.style.setProperty('--c', sw.dataset.ikColour);
      sw.addEventListener('click', () => {
        colour = sw.dataset.ikColour;
        root.querySelectorAll('.' + P + 'swatch').forEach((o) => o.setAttribute('aria-pressed', String(o === sw)));
      });
    });
    root.querySelectorAll('.' + P + 'size').forEach((b) => {
      b.addEventListener('click', () => {
        size = Number(b.dataset.ikSize) || 5;
        root.querySelectorAll('.' + P + 'size').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      });
    });

    const addCard = (src, who, fresh) => {
      const li = document.createElement('li');
      li.className = P + 'card' + (fresh ? ' ' + P + 'card--fresh' : '');
      const img = document.createElement('img');
      img.src = src;
      img.alt = `Doodle by ${who}`;
      const cap = document.createElement('span');
      cap.textContent = who;
      li.append(img, cap);
      wall.prepend(li);
      while (wall.children.length > 6) wall.lastElementChild.remove();
    };

    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (err) { saved = []; }
    saved.slice().reverse().forEach((s) => addCard(s.src, s.who, false));

    root.querySelector('[data-ik-action="clear"]').addEventListener('click', () => { blank(); say('Wiped clean.'); });
    root.querySelector('[data-ik-action="pin"]').addEventListener('click', () => {
      if (!inked) { say('Draw something first!'); canvas.focus(); return; }
      const who = (nameInput && nameInput.value.trim()) || 'anon';
      const src = canvas.toDataURL('image/png');
      addCard(src, who, true);
      saved.unshift({ src, who });
      saved = saved.slice(0, MAX_SAVED);
      try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (err) { /* too big or private mode */ }
      blank();
      say('Pinned to the wall. Nice one!');
    });
  });
})();
