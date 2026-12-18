(() => {
  'use strict';

  document.querySelectorAll('.ik-credits-art-source-lines').forEach((root) => {
    const frames = [...root.querySelectorAll('.ik-credits-art-source-lines__frame')];
    const detail = root.querySelector('.ik-credits-art-source-lines__detail');
    if (!detail) return;
    const idle = detail.textContent;

    frames.forEach((f) => {
      f.addEventListener('click', () => {
        const on = f.getAttribute('aria-pressed') !== 'true';
        frames.forEach((o) => o.setAttribute('aria-pressed', 'false'));
        f.setAttribute('aria-pressed', on ? 'true' : 'false');
        detail.textContent = on ? f.dataset.extra : idle;
      });
    });
  });
})();
