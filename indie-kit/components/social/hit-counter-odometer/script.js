(() => {
  'use strict';
  const KEY = 'ik:hit-counter-odometer';

  document.querySelectorAll('.ik-hit-counter-odometer').forEach((root) => {
    const reel = root.querySelector('.ik-hit-counter-odometer__reel');
    const spoken = root.querySelector('.ik-hit-counter-odometer__sr');
    if (!reel) return;

    const digits = Math.max(1, parseInt(root.dataset.ikDigits, 10) || 6);
    let count = parseInt(root.dataset.ikStart, 10) || 0;

    // A real counter asks a server. The demo counts your own visits instead.
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved)) count = saved;
      count += 1;
      localStorage.setItem(KEY, String(count));
    } catch (err) {
      count += 1;
    }

    if (spoken) spoken.textContent = String(count);
    const text = String(count).padStart(digits, '0').slice(-digits);

    const strips = [...text].map((ch) => {
      const cell = document.createElement('span');
      cell.className = 'ik-hit-counter-odometer__digit';
      const strip = document.createElement('span');
      strip.className = 'ik-hit-counter-odometer__strip';
      for (let n = 0; n <= 9; n += 1) {
        const face = document.createElement('span');
        face.textContent = String(n);
        strip.appendChild(face);
      }
      cell.appendChild(strip);
      reel.appendChild(cell);
      return [strip, Number(ch)];
    });

    // Paint the zeros first, then roll, so the transition has somewhere to start.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      strips.forEach(([strip, n]) => { strip.style.transform = `translateY(${-1.25 * n}em)`; });
    }));
  });
})();
