(() => {
  'use strict';
  const roots = [...document.querySelectorAll('.ik-tooltip-set')];

  // Keep a tip inside the viewport by nudging it sideways (the arrow follows).
  const fit = (root) => {
    const tip = root.querySelector('.ik-tooltip-set__tip');
    if (!tip) return;
    root.style.setProperty('--ik-shift', '0px');
    const r = tip.getBoundingClientRect();
    const pad = 8;
    let shift = 0;
    if (r.left < pad) shift = pad - r.left;
    else if (r.right > window.innerWidth - pad) shift = window.innerWidth - pad - r.right;
    root.style.setProperty('--ik-shift', `${Math.round(shift)}px`);
  };

  const closeOpen = () => roots.forEach((r) => r.classList.remove('is-open'));

  roots.forEach((root) => {
    const trigger = root.querySelector('.ik-tooltip-set__trigger');
    if (!trigger) return;
    ['mouseenter', 'focusin'].forEach((t) => root.addEventListener(t, () => { root.classList.remove('is-dismissed'); fit(root); }));
    // Touch has no hover: a tap toggles the tip.
    trigger.addEventListener('click', () => {
      const showing = root.classList.toggle('is-open');
      root.classList.toggle('is-dismissed', !showing);
      if (showing) fit(root);
    });
    root.addEventListener('mouseleave', () => root.classList.remove('is-open'));
    if (root.hasAttribute('data-ik-open')) { root.classList.add('is-open'); fit(root); }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    closeOpen();
    roots.forEach((r) => r.classList.add('is-dismissed'));
  });
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.ik-tooltip-set')) closeOpen();
  });
  window.addEventListener('resize', () => roots.forEach((r) => { if (r.classList.contains('is-open')) fit(r); }));
})();
