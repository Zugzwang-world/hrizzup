(() => {
  'use strict';
  document.querySelectorAll('.ik-watching-eyes-title-flank').forEach((root) => {
    const eyes = [...root.querySelectorAll('.ik-watching-eyes-title-flank__eye')];
    if (!eyes.length) return;

    const look = (px, py) => {
      eyes.forEach((eye) => {
        const r = eye.getBoundingClientRect();
        const dx = px - (r.left + r.width / 2);
        const dy = py - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 160);
        eye.style.setProperty('--ik-x', ((dx / d) * k).toFixed(3));
        eye.style.setProperty('--ik-y', ((dy / d) * k).toFixed(3));
      });
    };

    let frame = 0;
    document.addEventListener('pointermove', (e) => {
      if (frame) return;
      const { clientX, clientY } = e;
      frame = requestAnimationFrame(() => { frame = 0; look(clientX, clientY); });
    });
    // Keyboard users: glance at whatever has focus.
    document.addEventListener('focusin', (e) => {
      const r = e.target.getBoundingClientRect();
      look(r.left + r.width / 2, r.top + r.height / 2);
    });
    // Touch users: look at the last tap.
    document.addEventListener('pointerdown', (e) => look(e.clientX, e.clientY));

    // Click the title to make them squint, and again to relax.
    const title = root.querySelector('.ik-watching-eyes-title-flank__title');
    if (title) {
      title.addEventListener('click', () => root.classList.toggle('ik-watching-eyes-title-flank--squint'));
    }
  });
})();
