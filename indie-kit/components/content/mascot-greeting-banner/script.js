(() => {
  'use strict';
  const KEY = 'ik:mascot-greeting-banner';
  const LINES = [
    'Welcome in! Wipe your feet, mind the boxes, and take a seat anywhere.',
    'Oh, a new face! The good shelves are at the back, behind the curtain.',
    'You came back! I saved your spot next to the broken arcade cabinet.',
    'Quiet today, so you get the grand tour. Mostly it is one long hallway.',
    'Psst. The guestbook is on the left. I read every page, twice.'
  ];
  const timeWord = () => {
    const h = new Date().getHours();
    if (h < 5) return 'still up?';
    if (h < 12) return 'good morning';
    if (h < 18) return 'good afternoon';
    return 'good evening';
  };

  document.querySelectorAll('.ik-mascot-greeting-banner').forEach((root) => {
    const text = root.querySelector('[data-ik-role="text"]');
    const time = root.querySelector('[data-ik-role="time"]');
    const count = root.querySelector('[data-ik-role="count"]');
    const btn = root.querySelector('[data-ik-role="next"]');
    if (!text || !btn) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    let i = 0;
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved)) i = (saved + 1) % LINES.length;
      localStorage.setItem(KEY, String(i));
    } catch (err) { /* private mode */ }

    const show = () => {
      text.textContent = LINES[i];
      if (time) time.textContent = timeWord();
      if (count) count.textContent = `${i + 1} / ${LINES.length}`;
      if (!calm.matches) {
        root.classList.remove('is-talking');
        void root.offsetWidth;
        root.classList.add('is-talking');
      }
    };
    btn.addEventListener('click', () => {
      i = (i + 1) % LINES.length;
      try { localStorage.setItem(KEY, String(i)); } catch (err) { /* ignore */ }
      show();
    });
    show();
  });
})();
