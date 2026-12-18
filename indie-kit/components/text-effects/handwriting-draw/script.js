(() => {
  'use strict';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-handwriting-draw').forEach((root) => {
    const strokes = [...root.querySelectorAll('.ik-handwriting-draw__stroke')];
    const replay = root.querySelector('.ik-handwriting-draw__replay');
    const pen = root.querySelector('.ik-handwriting-draw__pen');
    const gap = parseFloat(root.dataset.ikGap) || 0.1;
    root.style.setProperty('--ik-gap', String(gap));
    strokes.forEach((s, i) => s.style.setProperty('--ik-i', String(i)));

    // Strokes are drawn in order: each path is one pen-down movement.
    const write = () => {
      root.classList.remove('ik-handwriting-draw--drawing');
      if (reduce) return;
      void root.offsetWidth; // restart the animations
      root.classList.add('ik-handwriting-draw--drawing');
    };

    if (replay) replay.addEventListener('click', write);
    if (pen) {
      pen.addEventListener('change', () => {
        root.classList.remove('ik-handwriting-draw--red', 'ik-handwriting-draw--green');
        if (pen.value !== 'blue') root.classList.add(`ik-handwriting-draw--${pen.value}`);
        write();
      });
    }

    // Start when the piece scrolls into view (or at once without IntersectionObserver).
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { io.disconnect(); write(); }
      }, { threshold: 0.3 });
      io.observe(root);
    } else {
      write();
    }
  });
})();
