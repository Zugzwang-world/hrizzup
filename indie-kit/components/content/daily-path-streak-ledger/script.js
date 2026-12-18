(() => {
  'use strict';
  const KEY = 'ik:daily-path-streak-ledger';

  document.querySelectorAll('.ik-daily-path-streak-ledger').forEach((root) => {
    const fresh = root.querySelector('.ik-daily-path-streak-ledger__fresh');
    const mark = root.querySelector('.ik-daily-path-streak-ledger__mark');
    const original = fresh.textContent;

    const show = (seen) => {
      fresh.textContent = seen ? 'All caught up. Nothing new since you looked.' : original;
      fresh.classList.toggle('is-seen', seen);
      mark.hidden = seen;
    };

    let seen = false;
    try { seen = localStorage.getItem(KEY) === 'seen'; } catch (e) { /* ignore */ }
    show(seen);

    mark.addEventListener('click', () => {
      try { localStorage.setItem(KEY, 'seen'); } catch (e) { /* ignore */ }
      show(true);
    });
  });
})();
