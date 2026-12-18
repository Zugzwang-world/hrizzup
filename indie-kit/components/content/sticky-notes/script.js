(() => {
  'use strict';
  const KEY = 'ik:sticky-notes';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-sticky-notes').forEach((root) => {
    const board = root.querySelector('.ik-sticky-notes__board');
    if (!board) return;
    const start = board.innerHTML;
    let top = 10;

    const NOTE_HTML = (color) => `
      <article class="ik-sticky-notes__note ik-sticky-notes__note--${color}">
        <div class="ik-sticky-notes__head">
          <button type="button" class="ik-sticky-notes__grip" aria-label="Move this note (drag, or use arrow keys)">::::</button>
          <button type="button" class="ik-sticky-notes__close" aria-label="Throw this note away">x</button>
        </div>
        <textarea class="ik-sticky-notes__text" aria-label="Note text" rows="5" placeholder="write something..."></textarea>
      </article>`;

    const place = (note, x, y) => {
      const w = board.clientWidth - note.offsetWidth;
      const h = board.clientHeight - note.offsetHeight;
      const px = Math.min(Math.max(x, 0), Math.max(w, 0));
      const py = Math.min(Math.max(y, 0), Math.max(h, 0));
      note.style.left = `${(px / board.clientWidth) * 100}%`;
      note.style.top = `${(py / board.clientHeight) * 100}%`;
    };
    const save = () => {
      try {
        const data = [...board.querySelectorAll('.ik-sticky-notes__note')].map((n) => ({
          c: /--(butter|pink|mint)/.exec(n.className)[1],
          x: parseFloat(n.style.left),
          y: parseFloat(n.style.top),
          t: n.dataset.tilt || '0',
          s: n.querySelector('textarea').value,
        }));
        localStorage.setItem(KEY, JSON.stringify(data));
      } catch (err) { /* private mode: notes just will not persist */ }
    };
    const raise = (note) => { top += 1; note.style.zIndex = String(top); };

    const setup = (note) => {
      note.style.setProperty('--ik-tilt', `${note.dataset.tilt || 0}deg`);
      const x = parseFloat(note.dataset.x);
      const y = parseFloat(note.dataset.y);
      if (!Number.isNaN(x)) { note.style.left = `${x}%`; note.style.top = `${y}%`; }
      raise(note);
    };
    const wire = () => board.querySelectorAll('.ik-sticky-notes__note').forEach(setup);

    const load = () => {
      try {
        const data = JSON.parse(localStorage.getItem(KEY));
        if (!Array.isArray(data) || !data.length) return;
        board.innerHTML = '';
        data.forEach((d) => {
          board.insertAdjacentHTML('beforeend', NOTE_HTML(d.c));
          const n = board.lastElementChild;
          n.dataset.tilt = d.t;
          n.dataset.x = d.x;
          n.dataset.y = d.y;
          n.querySelector('textarea').value = d.s;
        });
      } catch (err) { /* ignore a broken save */ }
    };

    load();
    wire();

    // Drag from the grip (pointer events cover mouse, touch and pen).
    let drag = null;
    board.addEventListener('pointerdown', (e) => {
      const grip = e.target.closest('.ik-sticky-notes__grip');
      if (!grip) return;
      const note = grip.closest('.ik-sticky-notes__note');
      const r = note.getBoundingClientRect();
      drag = { note, dx: e.clientX - r.left, dy: e.clientY - r.top };
      note.classList.add('ik-sticky-notes__note--dragging');
      raise(note);
      grip.setPointerCapture(e.pointerId);
    });
    board.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const b = board.getBoundingClientRect();
      place(drag.note, e.clientX - b.left - drag.dx, e.clientY - b.top - drag.dy);
    });
    const drop = () => {
      if (!drag) return;
      drag.note.classList.remove('ik-sticky-notes__note--dragging');
      drag = null;
      save();
    };
    board.addEventListener('pointerup', drop);
    board.addEventListener('pointercancel', drop);

    // Keyboard: arrow keys nudge a focused grip.
    board.addEventListener('keydown', (e) => {
      const grip = e.target.closest('.ik-sticky-notes__grip');
      if (!grip) return;
      const step = e.shiftKey ? 40 : 14;
      const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (!move) return;
      e.preventDefault();
      const note = grip.closest('.ik-sticky-notes__note');
      place(note, note.offsetLeft + move[0], note.offsetTop + move[1]);
      raise(note);
      save();
    });

    board.addEventListener('click', (e) => {
      if (!e.target.closest('.ik-sticky-notes__close')) return;
      e.target.closest('.ik-sticky-notes__note').remove();
      save();
    });
    board.addEventListener('input', save);
    board.addEventListener('focusin', (e) => {
      const n = e.target.closest('.ik-sticky-notes__note');
      if (n) raise(n);
    });

    root.querySelectorAll('.ik-sticky-notes__add').forEach((btn) => {
      btn.addEventListener('click', () => {
        board.insertAdjacentHTML('beforeend', NOTE_HTML(btn.dataset.color));
        const n = board.lastElementChild;
        n.dataset.tilt = String(Math.round(Math.random() * 8 - 4));
        setup(n);
        place(n, 20 + Math.random() * (board.clientWidth - n.offsetWidth - 40), 20 + Math.random() * 120);
        n.querySelector('textarea').focus({ preventScroll: reduce });
        save();
      });
    });
    const reset = root.querySelector('.ik-sticky-notes__reset');
    if (reset) {
      reset.addEventListener('click', () => {
        board.innerHTML = start;
        wire();
        try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
      });
    }
  });
})();
