(() => {
  'use strict';

  document.querySelectorAll('.ik-hanging-sign').forEach((root) => {
    const flip = root.querySelector('[data-ik-action="flip"]');
    const push = root.querySelector('[data-ik-action="push"]');
    const swing = root.querySelector('.ik-hanging-sign__swing');
    const open = root.querySelector('.ik-hanging-sign__face--open');
    const closed = root.querySelector('.ik-hanging-sign__face--closed');

    const syncFaces = () => {
      const isOpen = root.dataset.ikSide !== 'closed';
      if (open) open.setAttribute('aria-hidden', String(!isOpen));
      if (closed) closed.setAttribute('aria-hidden', String(isOpen));
    };

    if (flip) {
      flip.addEventListener('click', () => {
        root.dataset.ikSide = root.dataset.ikSide === 'closed' ? 'open' : 'closed';
        syncFaces();
      });
    }
    if (push && swing) {
      push.addEventListener('click', () => {
        // restart the big swing even if it is still running
        root.removeAttribute('data-ik-push');
        void swing.offsetWidth;
        root.setAttribute('data-ik-push', '');
      });
      swing.addEventListener('animationend', (event) => {
        if (event.animationName === 'ik-hanging-sign-push') root.removeAttribute('data-ik-push');
      });
    }
    syncFaces();
  });
})();
