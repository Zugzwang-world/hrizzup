(() => {
  'use strict';

  document.querySelectorAll('.ik-guestbook-outbound-ferry-link').forEach((root) => {
    const link = root.querySelector('.ik-guestbook-outbound-ferry-link__link');
    const ticket = root.querySelector('.ik-guestbook-outbound-ferry-link__ticket');
    const go = root.querySelector('.ik-guestbook-outbound-ferry-link__go');
    const stay = root.querySelector('.ik-guestbook-outbound-ferry-link__stay');
    const stamp = root.querySelector('.ik-guestbook-outbound-ferry-link__stamp');
    if (!link || !ticket || !go || !stay || !stamp) return;

    const close = () => {
      ticket.hidden = true;
      stamp.textContent = '';
      stamp.classList.remove('is-stamped');
      root.classList.remove('is-sailing');
      link.setAttribute('aria-expanded', 'false');
    };
    // A real site would simply let the link go. The demo asks first, so the
    // "this leaves my site" warning is visible.
    link.addEventListener('click', (event) => {
      event.preventDefault();
      ticket.hidden = false;
      link.setAttribute('aria-expanded', 'true');
      go.focus();
    });
    go.addEventListener('click', () => {
      stamp.textContent = 'BON VOYAGE';
      stamp.classList.remove('is-stamped');
      void stamp.offsetWidth;
      stamp.classList.add('is-stamped');
      root.classList.add('is-sailing');
    });
    stay.addEventListener('click', () => { close(); link.focus(); });
    root.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !ticket.hidden) { close(); link.focus(); }
    });
  });
})();
