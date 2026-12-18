(() => {
  'use strict';
  const KEY = 'ik:classic-fan-archive-portal';

  document.querySelectorAll('.ik-classic-fan-archive-portal').forEach((root) => {
    const form = root.querySelector('.ik-classic-fan-archive-portal__gbform');
    const list = root.querySelector('.ik-classic-fan-archive-portal__gbentries');
    const jump = root.querySelector('.ik-classic-fan-archive-portal__guestbook-jump');
    const book = root.querySelector('.ik-classic-fan-archive-portal__guestbook');
    if (!form || !list) return;

    const add = (name, msg) => {
      const li = document.createElement('li');
      const b = document.createElement('b');
      b.textContent = name;
      li.append(b, ` \u2014 ${msg}`);
      list.prepend(li);
    };

    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(KEY)) || []; } catch (err) { saved = []; }
    saved.slice().reverse().forEach((e) => add(e.name, e.msg));

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const name = form.elements.name.value.trim();
      const msg = form.elements.msg.value.trim();
      if (!name || !msg) return;
      add(name, msg);
      saved.push({ name, msg });
      try { localStorage.setItem(KEY, JSON.stringify(saved.slice(-20))); } catch (err) { /* private mode */ }
      form.reset();
    });

    if (jump && book) {
      jump.addEventListener('click', (ev) => {
        ev.preventDefault();
        book.scrollIntoView({ block: 'nearest' });
        form.elements.name.focus();
      });
    }
  });
})();
