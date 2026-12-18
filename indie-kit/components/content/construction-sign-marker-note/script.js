(() => {
  'use strict';

  const NOTES = [
    'sorry!! the guestbook is being rebuilt. it will be done soon. (it said that last year too)',
    'pls ignore the mess. the mess is load-bearing.',
    'i started a new section and now i live here. send snacks.',
    'hard hat required. soft heart also required.',
    'nothing is broken. everything is merely unfinished.'
  ];

  document.querySelectorAll('.ik-construction-sign-marker-note').forEach((root) => {
    const note = root.querySelector('[data-ik-note]');
    const days = root.querySelector('[data-ik-days]');
    const button = root.querySelector('[data-ik-next]');

    // Days since the sign went up, from data-ik-since (YYYY-MM-DD).
    const since = Date.parse(root.dataset.ikSince || '');
    if (days && !Number.isNaN(since)) {
      days.textContent = String(Math.max(0, Math.floor((Date.now() - since) / 86400000)));
    }

    let i = 0;
    if (note && button) {
      button.addEventListener('click', () => {
        i = (i + 1) % NOTES.length;
        note.textContent = NOTES[i];
      });
    }
  });
})();
