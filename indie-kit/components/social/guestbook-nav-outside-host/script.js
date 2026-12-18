(() => {
  'use strict';

  document.querySelectorAll('.ik-guestbook-nav-outside-host').forEach((root) => {
    const q = (s) => root.querySelector(`.ik-guestbook-nav-outside-host__${s}`);
    const link = q('guest');
    const dialog = q('dialog');
    const page = q('page');
    const away = q('away');
    const go = q('go');
    const stay = q('stay');
    const back = q('back');
    const nav = q('nav');

    function close() {
      dialog.hidden = true;
      link.focus();
    }
    function open() {
      dialog.hidden = false;
      go.focus();
    }

    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', (ev) => {
      ev.preventDefault();
      if (a === link) { open(); return; }
      nav.querySelectorAll('a').forEach((o) => o.removeAttribute('aria-current'));
      if (a !== link) a.setAttribute('aria-current', 'page');
      away.hidden = true;
      page.hidden = false;
    }));
    go.addEventListener('click', () => {
      dialog.hidden = true;
      page.hidden = true;
      away.hidden = false;
      back.focus();
    });
    stay.addEventListener('click', close);
    back.addEventListener('click', () => {
      away.hidden = true;
      page.hidden = false;
      link.focus();
    });
    root.addEventListener('keydown', (ev) => {
      if (dialog.hidden) return;
      if (ev.key === 'Escape') { close(); return; }
      if (ev.key === 'Tab') {
        // keep focus inside the two dialog buttons
        const first = go;
        const last = stay;
        if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
        else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
      }
    });
  });
})();
