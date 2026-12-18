(() => {
  'use strict';

  document.querySelectorAll('.ik-contact-bold-link-row').forEach((root) => {
    const note = root.querySelector('.ik-contact-bold-link-row__note');
    const original = note ? note.textContent : '';
    let timer = 0;

    root.querySelectorAll('[data-ik-address]').forEach((btn) => {
      const hint = btn.querySelector('.ik-contact-bold-link-row__hint');
      const address = btn.dataset.ikAddress;
      btn.addEventListener('click', () => {
        const done = () => {
          if (hint) hint.textContent = 'copied!';
          if (note) note.textContent = `Copied ${address}. Say hi!`;
          clearTimeout(timer);
          timer = setTimeout(() => {
            if (hint) hint.textContent = 'click to copy';
            if (note) note.textContent = original;
          }, 2200);
        };
        const fallback = () => {
          // clipboard unavailable: show the address so it can be copied by hand
          if (hint) hint.textContent = address;
          if (note) note.textContent = `Copy it by hand: ${address}`;
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(address).then(done, fallback);
        } else {
          fallback();
        }
      });
    });
  });
})();
