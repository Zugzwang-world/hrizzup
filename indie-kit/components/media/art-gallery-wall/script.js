(() => {
  'use strict';
  const P = 'ik-art-gallery-wall';

  document.querySelectorAll('.' + P).forEach((root) => {
    const frames = [...root.querySelectorAll('.' + P + '__frame')];
    const guide = root.querySelector('.' + P + '__guide');
    if (!frames.length || !guide) return;
    const first = guide.textContent;

    // The spotlight follows the pointer; for keyboard users it sits on the focused frame.
    const aim = (x, y) => {
      const box = root.getBoundingClientRect();
      root.style.setProperty('--ik-x', x - box.left + 'px');
      root.style.setProperty('--ik-y', y - box.top + 'px');
    };
    root.addEventListener('pointermove', (e) => aim(e.clientX, e.clientY));
    frames.forEach((f) => f.addEventListener('focus', () => {
      const r = f.getBoundingClientRect();
      aim(r.left + r.width / 2, r.top + r.height / 2);
    }));

    frames.forEach((f) => {
      f.setAttribute('aria-pressed', 'false');
      f.addEventListener('click', () => {
        const wasOn = f.getAttribute('aria-pressed') === 'true';
        frames.forEach((o) => o.setAttribute('aria-pressed', 'false'));
        if (wasOn) {
          guide.textContent = first;
          return;
        }
        f.setAttribute('aria-pressed', 'true');
        const title = f.parentElement.querySelector('.' + P + '__plate b').textContent;
        guide.textContent = '\u201C' + title + '\u201D \u2014 ' + f.dataset.note;
      });
    });
  });
})();
