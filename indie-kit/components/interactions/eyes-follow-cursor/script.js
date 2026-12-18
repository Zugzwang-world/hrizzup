(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-eyes-follow-cursor').forEach((root) => {
    const pairs = [...root.querySelectorAll('.ik-eyes-follow-cursor__pair')];
    const eyes = [...root.querySelectorAll('.ik-eyes-follow-cursor__eye')];
    const boo = root.querySelector('.ik-eyes-follow-cursor__boo');
    let target = null; // { x, y } in viewport coordinates
    let pending = 0;

    const look = () => {
      pending = 0;
      eyes.forEach((eye) => {
        const pupil = eye.firstElementChild;
        const r = eye.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        // With no pointer yet, they all stare at the middle of the closet.
        const rr = root.getBoundingClientRect();
        const t = target || { x: rr.left + rr.width * 0.5, y: rr.top + rr.height * 0.6 };
        const dx = t.x - cx;
        const dy = t.y - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const room = r.width * 0.22; // how far the pupil can travel
        const travel = Math.min(room, dist * 0.25);
        pupil.style.transform = `translate(${((dx / dist) * travel).toFixed(2)}px, ${((dy / dist) * travel).toFixed(2)}px)`;
      });
    };
    const queue = () => { if (!pending) pending = requestAnimationFrame(look); };

    window.addEventListener('pointermove', (ev) => { target = { x: ev.clientX, y: ev.clientY }; queue(); }, { passive: true });
    window.addEventListener('pointerdown', (ev) => { target = { x: ev.clientX, y: ev.clientY }; queue(); }, { passive: true });
    // Keyboard users: the eyes look at whatever has focus.
    document.addEventListener('focusin', (ev) => {
      const el = ev.target;
      if (!(el instanceof Element) || el === document.body) return;
      const r = el.getBoundingClientRect();
      target = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      queue();
    });
    window.addEventListener('resize', queue);
    window.addEventListener('scroll', queue, { passive: true });

    // Blinking, at a calm and irregular pace.
    const blink = (pair) => {
      if (!reduced.matches && !document.hidden) {
        pair.classList.add('is-blink');
        setTimeout(() => pair.classList.remove('is-blink'), 130);
      }
      setTimeout(() => blink(pair), 2200 + Math.random() * 4200);
    };
    pairs.forEach((pair) => setTimeout(() => blink(pair), 800 + Math.random() * 3000));

    if (boo) {
      boo.addEventListener('click', () => {
        pairs.forEach((p) => p.classList.add('is-startled'));
        boo.textContent = 'Eep!';
        setTimeout(() => {
          pairs.forEach((p) => p.classList.remove('is-startled'));
          boo.textContent = 'Boo!';
        }, 1100);
      });
    }

    queue();
  });
})();
