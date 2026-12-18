(() => {
  'use strict';
  const KEY = 'ik:hidden-secret-link';
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  document.querySelectorAll('.ik-hidden-secret-link').forEach((root) => {
    const secret = root.querySelector('.ik-hidden-secret-link__secret');
    const room = root.querySelector('.ik-hidden-secret-link__room');
    const closeBtn = root.querySelector('.ik-hidden-secret-link__close');
    const tally = root.querySelector('.ik-hidden-secret-link__tally');
    const resetBtn = root.querySelector('.ik-hidden-secret-link__reset');
    if (!secret || !room) return;

    const radius = Math.max(40, Number(root.dataset.ikRadius) || 170);
    let found = false;
    let returnFocus = null;

    try { found = localStorage.getItem(KEY) === '1'; } catch (err) { /* ignore */ }

    const render = () => {
      if (tally) tally.textContent = `secrets found: ${found ? 1 : 0} of 1`;
      if (resetBtn) resetBtn.hidden = !found;
    };

    // The nearer the pointer gets to the hiding place, the warmer the glow.
    root.addEventListener('pointermove', (e) => {
      const r = secret.getBoundingClientRect();
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      root.style.setProperty('--ik-near', clamp(1 - d / radius, 0, 1).toFixed(2));
    });
    root.addEventListener('pointerleave', () => root.style.setProperty('--ik-near', '0'));

    const open = () => {
      found = true;
      try { localStorage.setItem(KEY, '1'); } catch (err) { /* ignore */ }
      render();
      returnFocus = document.activeElement;
      room.hidden = false;
      if (closeBtn) closeBtn.focus();
    };

    const close = () => {
      if (room.hidden) return;
      room.hidden = true;
      if (returnFocus && returnFocus.focus) returnFocus.focus();
    };

    secret.addEventListener('click', (e) => {
      e.preventDefault();
      open();
    });
    if (closeBtn) closeBtn.addEventListener('click', close);
    room.addEventListener('click', (e) => { if (e.target === room) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        found = false;
        try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
        render();
      });
    }
    render();
  });
})();
