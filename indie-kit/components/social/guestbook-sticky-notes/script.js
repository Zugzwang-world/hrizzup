(() => {
  'use strict';
  const KEY = 'ik:guestbook-sticky-notes';
  const P = 'ik-guestbook-sticky-notes';

  document.querySelectorAll('.' + P).forEach((root) => {
    const form = root.querySelector('.' + P + '__form');
    const board = root.querySelector('.' + P + '__board');
    if (!form || !board) return;
    const max = parseInt(root.dataset.ikMax, 10) || 24;

    const build = (n) => {
      const li = document.createElement('li');
      li.className = P + '__note';
      li.dataset.c = String(n.c);
      li.style.setProperty('--ik-tilt', n.tilt + 'deg');
      const p = document.createElement('p');
      p.textContent = n.msg;
      const by = document.createElement('span');
      by.textContent = '- ' + n.name;
      li.appendChild(p);
      li.appendChild(by);
      return li;
    };

    let saved = [];
    try {
      saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (!Array.isArray(saved)) saved = [];
    } catch (err) { saved = []; }
    saved.forEach((n) => board.insertBefore(build(n), board.firstChild));

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const text = form.querySelector('textarea').value.trim();
      const name = form.querySelector('input[maxlength="20"]').value.trim();
      const picked = form.querySelector('input[name="colour"]:checked');
      if (!text || !name) return;
      const note = {
        msg: text.slice(0, 120),
        name: name.slice(0, 20),
        c: picked ? Number(picked.value) || 0 : 0,
        tilt: Math.round((Math.random() * 7 - 3.5) * 10) / 10
      };
      board.insertBefore(build(note), board.firstChild);
      while (board.children.length > max) board.removeChild(board.lastChild);
      board.scrollTop = 0;
      saved.push(note);
      try { localStorage.setItem(KEY, JSON.stringify(saved.slice(-max))); } catch (err) { /* storage off */ }
      form.reset();
    });
  });
})();
