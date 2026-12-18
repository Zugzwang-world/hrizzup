(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-press-and-hold-secret').forEach((root) => {
    const seal = root.querySelector('.ik-press-and-hold-secret__seal');
    const sealed = root.querySelector('.ik-press-and-hold-secret__sealed');
    const secret = root.querySelector('.ik-press-and-hold-secret__secret');
    const bar = root.querySelector('.ik-press-and-hold-secret__bar');
    const word = root.querySelector('.ik-press-and-hold-secret__word');
    const reset = root.querySelector('.ik-press-and-hold-secret__reset');
    if (!seal || !sealed || !secret || !bar || !word || !reset) return;

    const holdMs = Math.max(400, parseInt(root.dataset.ikHold, 10) || 1800);
    let charge = 0;
    let holding = false;
    let frame = 0;
    let before = 0;

    const paint = () => {
      root.style.setProperty('--ik-charge', charge.toFixed(3));
      bar.setAttribute('aria-valuenow', String(Math.round(charge * 100)));
    };

    const open = () => {
      holding = false;
      cancelAnimationFrame(frame);
      frame = 0;
      charge = 1;
      paint();
      root.dataset.state = 'open';
      sealed.hidden = true;
      secret.hidden = false;
      word.textContent = 'broken';
      reset.hidden = false;
      reset.focus();
    };

    const step = (now) => {
      const dt = Math.min(100, now - before);
      before = now;
      // Charging takes holdMs; letting go drains about twice as fast.
      charge += (holding ? dt : -dt * 2) / holdMs;
      charge = Math.max(0, Math.min(1, charge));
      paint();
      if (charge >= 1) { open(); return; }
      if (!holding && charge <= 0) {
        frame = 0;
        if (root.dataset.state === 'holding') root.dataset.state = 'idle';
        return;
      }
      frame = requestAnimationFrame(step);
    };

    const begin = () => {
      if (root.dataset.state === 'open' || holding) return;
      holding = true;
      root.dataset.state = 'holding';
      word.textContent = 'keep holding';
      before = performance.now();
      if (!frame) frame = requestAnimationFrame(step);
    };

    const end = () => {
      if (!holding) return;
      holding = false;
      word.textContent = 'hold';
      if (!frame) { before = performance.now(); frame = requestAnimationFrame(step); }
    };

    seal.addEventListener('pointerdown', (ev) => {
      if (ev.button !== undefined && ev.button > 0) return;
      try { seal.setPointerCapture(ev.pointerId); } catch (err) { /* not supported: fine */ }
      begin();
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((name) => seal.addEventListener(name, end));
    seal.addEventListener('contextmenu', (ev) => ev.preventDefault());

    seal.addEventListener('keydown', (ev) => {
      if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); if (!ev.repeat) begin(); }
    });
    seal.addEventListener('keyup', (ev) => {
      if (ev.key === ' ' || ev.key === 'Enter') end();
    });
    seal.addEventListener('blur', end);

    reset.addEventListener('click', () => {
      charge = 0;
      paint();
      root.dataset.state = 'idle';
      sealed.hidden = false;
      secret.hidden = true;
      word.textContent = 'hold';
      reset.hidden = true;
      seal.focus();
    });

    if (reduce.matches) root.dataset.reduced = 'true';
    paint();
  });
})();
