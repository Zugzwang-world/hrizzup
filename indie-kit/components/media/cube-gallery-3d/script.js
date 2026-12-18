(() => {
  'use strict';
  const P = 'ik-cube-gallery-3d';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // [rotateX, rotateY] that bring each face to the front
  const FACES = { front: [0, 0], right: [0, -90], back: [0, -180], left: [0, 90], top: [-90, 0], bottom: [90, 0] };
  const NAMES = { front: 'Sunset grid', right: 'Palm, lonely', back: 'Moon rental', left: 'Pyramid scheme', top: 'Ceiling stars', bottom: 'Bathroom tiles' };

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const cube = root.querySelector(`.${P}__cube`);
    const label = root.querySelector(`.${P}__label`);
    const spinBtn = root.querySelector(`.${P}__btn--spin`);
    if (!cube) return;
    const speed = parseFloat(root.dataset.ikSpin) || 14; // degrees per second
    let rx = -20;
    let ry = 25;
    let spin = !reduce;
    let dragging = false;
    let last = 0;
    let raf = 0;
    let px = 0;
    let py = 0;

    const paint = () => {
      cube.style.setProperty('--ik-rx', `${rx}deg`);
      cube.style.setProperty('--ik-ry', `${ry}deg`);
    };
    const setLabel = (t) => { if (label) label.textContent = `Now showing: ${t}`; };
    const setSpin = (on) => {
      spin = on;
      if (spinBtn) { spinBtn.setAttribute('aria-pressed', String(on)); spinBtn.textContent = `Spin: ${on ? 'on' : 'off'}`; }
      if (on) setLabel('spinning');
      loop();
    };
    const tick = (t) => {
      raf = 0;
      if (!spin || dragging || document.hidden) { last = 0; return; }
      if (last) ry += ((t - last) / 1000) * speed;
      last = t;
      paint();
      raf = requestAnimationFrame(tick);
    };
    const loop = () => { if (!raf && spin && !reduce) { last = 0; raf = requestAnimationFrame(tick); } };

    root.querySelectorAll('[data-ik-face]').forEach((b) => {
      b.addEventListener('click', () => {
        const f = FACES[b.dataset.ikFace];
        // take the shortest way round on the spin axis
        const target = f[1] + Math.round((ry - f[1]) / 360) * 360;
        spin = false;
        if (spinBtn) { spinBtn.setAttribute('aria-pressed', 'false'); spinBtn.textContent = 'Spin: off'; }
        cube.classList.add('is-snap');
        rx = f[0];
        ry = target;
        paint();
        setLabel(NAMES[b.dataset.ikFace]);
      });
    });
    if (spinBtn) spinBtn.addEventListener('click', () => setSpin(!spin));

    cube.addEventListener('pointerdown', (e) => {
      cube.setPointerCapture(e.pointerId);
      dragging = true;
      cube.classList.remove('is-snap');
      cube.classList.add('is-drag');
      px = e.clientX;
      py = e.clientY;
    });
    cube.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      ry += (e.clientX - px) * 0.6;
      rx = Math.max(-90, Math.min(90, rx - (e.clientY - py) * 0.6));
      px = e.clientX;
      py = e.clientY;
      paint();
    });
    const drop = () => { dragging = false; cube.classList.remove('is-drag'); loop(); };
    cube.addEventListener('pointerup', drop);
    cube.addEventListener('pointercancel', drop);
    cube.addEventListener('keydown', (e) => {
      const k = { ArrowLeft: [0, -30], ArrowRight: [0, 30], ArrowUp: [-30, 0], ArrowDown: [30, 0] }[e.key];
      if (!k) return;
      e.preventDefault();
      cube.classList.add('is-snap');
      rx = Math.max(-90, Math.min(90, rx + k[0]));
      ry += k[1];
      paint();
    });
    document.addEventListener('visibilitychange', loop);

    paint();
    if (spin) setLabel('spinning'); else setLabel('Sunset grid');
    loop();
  });
})();
