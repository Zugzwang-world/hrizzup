(() => {
  'use strict';

  document.querySelectorAll('.ik-captains-log-updates').forEach((root) => {
    const list = root.querySelector('.ik-captains-log-updates__list');
    const flip = root.querySelector('.ik-captains-log-updates__flip');
    if (!list || !flip) return;
    flip.addEventListener('click', () => {
      const reversed = flip.getAttribute('aria-pressed') !== 'true';
      [...list.children].reverse().forEach((li) => list.appendChild(li));
      flip.setAttribute('aria-pressed', String(reversed));
      flip.textContent = reversed ? 'newest first' : 'oldest first';
    });
  });
})();
