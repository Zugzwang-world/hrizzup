(() => {
  'use strict';

  document.querySelectorAll('.ik-poem-novel-passage-lamp').forEach((root) => {
    const lamp = root.querySelector('[data-act="lamp"]');
    const smaller = root.querySelector('[data-act="smaller"]');
    const larger = root.querySelector('[data-act="larger"]');
    let size = parseFloat(root.dataset.ikSize) || 1;

    const apply = () => {
      size = Math.min(1.5, Math.max(0.8, size));
      root.style.setProperty('--ik-size', size.toFixed(2));
    };

    if (lamp) {
      lamp.addEventListener('click', () => {
        const on = !root.classList.contains('ik-poem-novel-passage-lamp--lit');
        root.classList.toggle('ik-poem-novel-passage-lamp--lit', on);
        lamp.setAttribute('aria-pressed', on ? 'true' : 'false');
        lamp.textContent = on ? 'lamp: on' : 'lamp: off';
      });
    }
    if (smaller) smaller.addEventListener('click', () => { size -= 0.1; apply(); });
    if (larger) larger.addEventListener('click', () => { size += 0.1; apply(); });
    apply();
  });
})();
