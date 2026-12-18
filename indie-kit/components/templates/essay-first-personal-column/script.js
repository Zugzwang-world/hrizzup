(() => {
  'use strict';
  const B = 'ik-essay-first-personal-column';
  document.querySelectorAll('.' + B).forEach((root) => {
    // Phone menu: the button shows and hides the links.
    const btn = root.querySelector('.' + B + '__burger');
    const menu = root.querySelector('.' + B + '__menu');
    if (btn && menu) {
      const setOpen = (open) => {
        btn.setAttribute('aria-expanded', String(open));
        root.classList.toggle(B + '--open', open);
      };
      btn.addEventListener('click', () => setOpen(btn.getAttribute('aria-expanded') !== 'true'));
      menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
      root.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
          setOpen(false);
          btn.focus();
        }
      });
    }

    // Guestbook: a signed note is pinned to the top of the list. Nothing is stored.
    const form = root.querySelector('.' + B + '__sign');
    const notes = root.querySelector('.' + B + '__notes');
    const status = root.querySelector('.' + B + '__status');
    if (form && notes && status) {
      const who = form.querySelector('input');
      const note = form.querySelector('textarea');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = note ? note.value.trim() : '';
        if (!text) {
          status.textContent = 'Write a few words first, then sign.';
          if (note) note.focus();
          return;
        }
        const name = (who && who.value.trim()) || 'a passing visitor';
        const li = document.createElement('li');
        const p = document.createElement('p');
        const by = document.createElement('span');
        p.textContent = text;
        by.textContent = '\u2014 ' + name + ', just now';
        li.append(p, by);
        notes.prepend(li);
        while (notes.children.length > 6) notes.lastElementChild.remove();
        form.reset();
        status.textContent = 'Thank you, ' + name + '. Your note is pinned up until you reload.';
      });
    }
  });
})();
