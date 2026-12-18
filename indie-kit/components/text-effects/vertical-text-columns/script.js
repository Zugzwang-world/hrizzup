(() => {
  'use strict';
  const KEY = 'ik:vertical-text-columns';

  document.querySelectorAll('.ik-vertical-text-columns').forEach((root) => {
    const flip = root.querySelector('.ik-vertical-text-columns__flip');
    if (!flip) return;

    const apply = (vertical) => {
      root.classList.toggle('ik-vertical-text-columns--horizontal', !vertical);
      flip.setAttribute('aria-pressed', String(vertical));
      flip.textContent = vertical ? 'Reading direction: top to bottom' : 'Reading direction: left to right';
      try { localStorage.setItem(KEY, vertical ? 'v' : 'h'); } catch (err) { /* ignore */ }
    };

    let vertical = true;
    try { if (localStorage.getItem(KEY) === 'h') vertical = false; } catch (err) { /* ignore */ }
    apply(vertical);
    flip.addEventListener('click', () => apply(flip.getAttribute('aria-pressed') !== 'true'));
  });
})();
