(() => {
  'use strict';
  const KEY = 'ik:secret-unlocked-popup';

  document.querySelectorAll('.ik-secret-unlocked-popup').forEach((root) => {
    const close = root.querySelector('.ik-secret-unlocked-popup__close');
    const win = root.querySelector('.ik-secret-unlocked-popup__window');
    const room = root.parentNode.querySelector('.ik-secret-unlocked-popup__room');
    const delay = parseInt(root.dataset.ikDelay, 10) || 0;
    let timer = 0;

    const open = () => {
      if (room) room.hidden = true;
      root.hidden = false;
      if (close) close.focus();
    };
    const dismiss = (reveal) => {
      root.hidden = true;
      if (room) room.hidden = !reveal;
      try { localStorage.setItem(KEY, reveal ? 'found' : 'closed'); } catch (err) { /* private mode */ }
    };

    if (close) {
      close.addEventListener('click', (e) => {
        e.preventDefault();
        dismiss(true);
      });
    }
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') dismiss(false);
    });
    if (win) win.setAttribute('aria-modal', 'false');

    document.querySelectorAll('[data-ik-relock]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.clearTimeout(timer);
        try { localStorage.removeItem(KEY); } catch (err) { /* private mode */ }
        open();
      });
    });

    // Demo: always show on load so the pattern can be seen; a real site would check KEY first.
    timer = window.setTimeout(open, delay);
  });
})();
