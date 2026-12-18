(() => {
  'use strict';
  document.querySelectorAll('.ik-ledger-last-updated-stamp').forEach((root) => {
    const time = root.querySelector('.ik-ledger-last-updated-stamp__date');
    const ago = root.querySelector('.ik-ledger-last-updated-stamp__ago');
    const seal = root.querySelector('.ik-ledger-last-updated-stamp__seal');
    const then = Date.parse(time.getAttribute('datetime'));
    if (isNaN(then)) return;
    const days = Math.max(0, Math.floor((Date.now() - then) / 86400000));
    ago.textContent = days === 0 ? 'Updated today.' : days === 1 ? 'Updated yesterday.' : 'Updated ' + days + ' days ago.';
    if (days > 30) seal.textContent = 'DUSTY';
  });
})();
