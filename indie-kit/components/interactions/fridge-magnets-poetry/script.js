(() => {
  'use strict';

  const KEY = 'ik:fridge-magnets-poetry';
  const WORDS = [
    'moon', 'soft', 'toast', 'whisper', 'the', 'a', 'and', 'of', 'my', 'your', 'is', 'are',
    'sleepy', 'river', 'borrow', 'tangle', 'dream', 'kettle', 'quietly', 'never', 'always',
    'gold', 'tiny', 'thunder', 'ing', 's', 'ed', 'ly', 'love', 'forgot', 'bicycle', 'ghost',
    'honey', 'under', 'over', 'with', 'without', 'dance', 'window', 'mango', 'slow', 'hum',
    'we', 'I', 'you', 'like', 'into', 'rain',
  ];

  document.querySelectorAll('.ik-fridge-magnets-poetry').forEach((root) => {
    const board = root.querySelector('.ik-fridge-magnets-poetry__board');
    const poem = root.querySelector('.ik-fridge-magnets-poetry__poem');
    if (!board) return;
    const tiles = [];
    let top = 1;
    let held = null; // keyboard-carried tile

    const place = (t) => {
      t.el.style.left = `${t.x.toFixed(2)}%`;
      t.el.style.top = `${t.y.toFixed(2)}%`;
      t.el.style.transform = `rotate(${t.rot}deg)`;
    };
    const clampPos = (t) => {
      const w = (t.el.offsetWidth / board.clientWidth) * 100;
      const h = (t.el.offsetHeight / board.clientHeight) * 100;
      t.x = Math.max(0, Math.min(100 - w, t.x));
      t.y = Math.max(0, Math.min(100 - h, t.y));
    };
    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify(tiles.map((t) => [t.x, t.y, t.rot]))); } catch (err) { /* ignore */ }
    };

    const scatter = () => {
      const cols = 7;
      WORDS.forEach((_, i) => {
        const t = tiles[i];
        t.x = 1 + (i % cols) * (88 / cols) + Math.random() * 4;
        t.y = 3 + Math.floor(i / cols) * 13.6 + Math.random() * 4;
        t.rot = Math.round((Math.random() * 8 - 4) * 10) / 10;
        clampPos(t);
        place(t);
      });
      save();
    };

    WORDS.forEach((word) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'ik-fridge-magnets-poetry__word';
      el.textContent = word;
      el.setAttribute('aria-pressed', 'false');
      board.appendChild(el);
      tiles.push({ el, x: 0, y: 0, rot: 0 });
    });

    let restored = false;
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (Array.isArray(saved) && saved.length === WORDS.length) {
        saved.forEach((s, i) => { tiles[i].x = +s[0] || 0; tiles[i].y = +s[1] || 0; tiles[i].rot = +s[2] || 0; place(tiles[i]); });
        restored = true;
      }
    } catch (err) { /* ignore */ }
    if (!restored) scatter();

    tiles.forEach((t) => {
      const el = t.el;
      let grab = null;
      el.addEventListener('pointerdown', (ev) => {
        el.setPointerCapture(ev.pointerId);
        const r = board.getBoundingClientRect();
        grab = { dx: ev.clientX - (r.left + (t.x / 100) * r.width), dy: ev.clientY - (r.top + (t.y / 100) * r.height) };
        top += 1;
        el.style.zIndex = String(top);
        el.classList.add('is-held');
      });
      el.addEventListener('pointermove', (ev) => {
        if (!grab) return;
        const r = board.getBoundingClientRect();
        t.x = ((ev.clientX - grab.dx - r.left) / r.width) * 100;
        t.y = ((ev.clientY - grab.dy - r.top) / r.height) * 100;
        clampPos(t);
        place(t);
      });
      const drop = () => {
        if (!grab) return;
        grab = null;
        el.classList.remove('is-held');
        save();
      };
      el.addEventListener('pointerup', drop);
      el.addEventListener('pointercancel', drop);

      // Keyboard: Space picks the magnet up, arrows slide it, Space or Escape sets it down.
      el.addEventListener('keydown', (ev) => {
        if (ev.key === ' ' || ev.key === 'Enter') {
          ev.preventDefault();
          if (held === t) { held = null; el.setAttribute('aria-pressed', 'false'); el.classList.remove('is-held'); save(); }
          else {
            held = t;
            top += 1;
            el.style.zIndex = String(top);
            el.setAttribute('aria-pressed', 'true');
            el.classList.add('is-held');
          }
          return;
        }
        if (held !== t) return;
        const step = ev.shiftKey ? 8 : 2.5;
        if (ev.key === 'ArrowLeft') t.x -= step;
        else if (ev.key === 'ArrowRight') t.x += step;
        else if (ev.key === 'ArrowUp') t.y -= step * 1.5;
        else if (ev.key === 'ArrowDown') t.y += step * 1.5;
        else if (ev.key === 'Escape') { held = null; el.setAttribute('aria-pressed', 'false'); el.classList.remove('is-held'); save(); return; }
        else return;
        ev.preventDefault();
        clampPos(t);
        place(t);
      });
      el.addEventListener('blur', () => {
        if (held === t) { held = null; el.setAttribute('aria-pressed', 'false'); el.classList.remove('is-held'); save(); }
      });
    });

    root.querySelector('[data-ik-action="shuffle"]').addEventListener('click', () => {
      scatter();
      poem.textContent = 'Fresh pile. Begin again.';
    });

    // Read the board like a page: group into lines top to bottom, words left to right.
    root.querySelector('[data-ik-action="read"]').addEventListener('click', () => {
      const sorted = tiles.slice().sort((a, b) => a.y - b.y);
      const lines = [];
      sorted.forEach((t) => {
        const line = lines[lines.length - 1];
        if (line && t.y - line.y < 7) line.items.push(t);
        else lines.push({ y: t.y, items: [t] });
      });
      // Only count words that have been moved away from the starting pile's neat grid? Keep it simple:
      const text = lines.map((l) => l.items.sort((a, b) => a.x - b.x).map((t) => t.el.textContent).join(' ')).join(' / ');
      poem.textContent = text;
    });

    window.addEventListener('resize', () => tiles.forEach((t) => { clampPos(t); place(t); }));
  });
})();
