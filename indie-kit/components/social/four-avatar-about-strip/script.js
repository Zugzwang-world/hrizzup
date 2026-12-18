(() => {
  'use strict';

  document.querySelectorAll('.ik-four-avatar-about-strip').forEach((root) => {
    const link = root.querySelector('.ik-four-avatar-about-strip__pic--link');
    const bubble = root.querySelector('.ik-four-avatar-about-strip__bubble');
    if (!link || !bubble) return;
    // On a real site the first avatar is a normal link to your profile page.
    // The demo opens a speech bubble instead.
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const open = bubble.hidden;
      bubble.hidden = !open;
      link.setAttribute('aria-expanded', String(open));
    });
  });
})();
