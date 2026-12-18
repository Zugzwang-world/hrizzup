(() => {
  'use strict';
  const ROOT = 'ik-afterimage-trail';

  // Ghosts are copies of the real item, made here so the markup stays a single element.
  document.querySelectorAll('.' + ROOT).forEach((root) => {
    const item = root.querySelector('.' + ROOT + '__item');
    if (!item) return;
    const count = Math.max(0, Math.min(10, parseInt(root.dataset.ikGhosts, 10) || 4));
    for (let g = count; g >= 1; g -= 1) {
      const ghost = item.cloneNode(true);
      ghost.classList.remove(ROOT + '__item');
      ghost.classList.add(ROOT + '__ghost');
      ghost.setAttribute('aria-hidden', 'true');
      ghost.removeAttribute('id');
      ghost.removeAttribute('role');
      ghost.removeAttribute('aria-label');
      ghost.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
      ghost.querySelectorAll('a, button, input').forEach((el) => el.setAttribute('tabindex', '-1'));
      if (ghost.matches('a, button, input')) ghost.setAttribute('tabindex', '-1');
      ghost.style.setProperty('--ik-g', String(g));
      root.insertBefore(ghost, item);
    }
  });

  // Demo only: the freeze-frame switch.
  const toggle = document.querySelector('[data-ik-pause]');
  if (!toggle) return;
  toggle.addEventListener('change', () => {
    document.querySelectorAll('.' + ROOT).forEach((el) => {
      if (toggle.checked) el.setAttribute('data-ik-paused', '');
      else el.removeAttribute('data-ik-paused');
    });
  });
})();
