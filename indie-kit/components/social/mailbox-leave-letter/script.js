(() => {
  'use strict';
  const KEY = 'ik:mailbox-leave-letter';

  document.querySelectorAll('.ik-mailbox-leave-letter').forEach((root) => {
    const P = 'ik-mailbox-leave-letter__';
    const form = root.querySelector('.' + P + 'form');
    const count = root.querySelector('.' + P + 'count');
    const status = root.querySelector('.' + P + 'status');
    const list = root.querySelector('.' + P + 'letters');
    const openBtn = root.querySelector('[data-ik-action="open"]');
    if (!form || !list) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    let letters = [];
    try { letters = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (err) { letters = []; }

    const paint = () => {
      const n = letters.length;
      root.classList.toggle('ik-mailbox-leave-letter--full', n > 0);
      count.textContent = n === 0 ? 'The box is empty' : `${n} letter${n === 1 ? '' : 's'} inside`;
      list.textContent = '';
      letters.forEach((l) => {
        const li = document.createElement('li');
        const who = document.createElement('b');
        who.textContent = `from ${l.from}`;
        li.append(who, l.text);
        list.appendChild(li);
      });
    };
    paint();

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const data = new FormData(form);
      const text = String(data.get('letter') || '').trim();
      const from = String(data.get('from') || '').trim() || 'a friend';
      if (!text) return;
      const finish = () => {
        letters.unshift({ text, from });
        letters = letters.slice(0, 12);
        try { localStorage.setItem(KEY, JSON.stringify(letters)); } catch (err) { /* ignore */ }
        form.reset();
        paint();
        root.classList.remove(P.replace(/__$/, '--sending'));
        status.textContent = 'Posted! The flag is up. Thank you.';
      };
      if (reduce.matches) { finish(); return; }
      root.classList.add('ik-mailbox-leave-letter--sending');
      status.textContent = 'Posting...';
      setTimeout(() => { root.classList.remove('ik-mailbox-leave-letter--sending'); finish(); }, 700);
    });

    if (openBtn) {
      openBtn.addEventListener('click', () => {
        const show = list.hidden;
        if (show && letters.length === 0) { status.textContent = 'Nothing in there but a spider. Be the first to write!'; return; }
        list.hidden = !show;
        openBtn.setAttribute('aria-expanded', String(show));
        openBtn.textContent = show ? 'Close the box' : 'Open the box';
        if (show) status.textContent = 'Here is what is in the box.';
      });
    }
  });
})();
