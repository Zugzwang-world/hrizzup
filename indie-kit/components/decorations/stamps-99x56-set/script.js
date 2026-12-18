(() => {
  'use strict';

  document.querySelectorAll('.ik-stamps-99x56-set').forEach((stamp) => {
    // Click (or Enter/Space) cancels the stamp with a postmark; again washes it off.
    stamp.addEventListener('click', () => {
      stamp.setAttribute('aria-pressed', String(stamp.getAttribute('aria-pressed') !== 'true'));
    });
  });
})();
