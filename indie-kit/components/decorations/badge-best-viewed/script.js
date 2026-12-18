(() => {
  'use strict';

  document.querySelectorAll('.ik-badge-best-viewed--live').forEach((root) => {
    const size = root.querySelector('.ik-badge-best-viewed__size');
    const verdict = root.querySelector('.ik-badge-best-viewed__verdict');
    const parts = (root.dataset.ikTarget || '800x600').split('x');
    const tw = parseInt(parts[0], 10) || 800;
    const th = parseInt(parts[1], 10) || 600;
    let pending = false;

    const update = () => {
      pending = false;
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (size) size.textContent = w + ' x ' + h;
      if (!verdict) return;
      let text;
      if (Math.abs(w - tw) < 40 && Math.abs(h - th) < 40) text = 'spot on. a person of taste.';
      else if (w < tw * 0.6) text = 'tiny! squint and enjoy.';
      else if (w > tw * 1.6) text = 'huge. my pixels are lost out there.';
      else text = 'close enough, come on in.';
      verdict.textContent = text;
      verdict.classList.toggle('is-good', Math.abs(w - tw) < 40 && Math.abs(h - th) < 40);
    };

    // Resize fires a lot; one update per frame is plenty.
    window.addEventListener('resize', () => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(update);
    });
    update();
  });
})();
