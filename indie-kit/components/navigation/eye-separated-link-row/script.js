(() => {
  'use strict';
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return; // eyes stay looking straight ahead

  document.querySelectorAll('.ik-eye-separated-link-row').forEach((root) => {
    const eyes = [...root.querySelectorAll('.ik-eye-separated-link-row__eye')];
    if (!eyes.length) return;
    const MAX = 5; // how far an iris may slide, in viewBox units
    let frame = 0;
    let target = null;

    const look = () => {
      frame = 0;
      if (!target) return;
      eyes.forEach((eye) => {
        const r = eye.getBoundingClientRect();
        const dx = target.x - (r.left + r.width / 2);
        const dy = target.y - (r.top + r.height / 2);
        const dist = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, dist / 160);
        eye.style.setProperty('--ik-look-x', ((dx / dist) * MAX * k).toFixed(2) + 'px');
        eye.style.setProperty('--ik-look-y', ((dy / dist) * MAX * 0.6 * k).toFixed(2) + 'px');
      });
    };
    const queue = (x, y) => {
      target = { x, y };
      if (!frame) frame = requestAnimationFrame(look);
    };

    const onMove = (e) => queue(e.clientX, e.clientY);
    document.addEventListener('pointermove', onMove, { passive: true });
    // Keyboard users: the eyes glance at whichever link has focus.
    root.addEventListener('focusin', (e) => {
      const r = e.target.getBoundingClientRect();
      queue(r.left + r.width / 2, r.top + r.height / 2);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && frame) { cancelAnimationFrame(frame); frame = 0; }
    });
  });
})();
