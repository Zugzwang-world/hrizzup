(() => {
  'use strict';

  document.querySelectorAll('.ik-blinkie-wall-dense').forEach((root) => {
    const calm = root.querySelector('.ik-blinkie-wall-dense__calm');
    const status = root.querySelector('.ik-blinkie-wall-dense__status');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const setCalm = (on) => {
      root.classList.toggle('ik-blinkie-wall-dense--calm', on);
      calm.setAttribute('aria-pressed', String(on));
      calm.textContent = `calm mode: ${on ? 'on' : 'off'}`;
    };
    // Visitors who ask their system for less motion start calm.
    setCalm(reduced.matches);
    calm.addEventListener('click', () => setCalm(calm.getAttribute('aria-pressed') !== 'true'));

    root.querySelectorAll('.ik-blinkie-wall-dense__b').forEach((b) => {
      b.addEventListener('click', (e) => {
        if (b.getAttribute('href') === '#') e.preventDefault();
        status.textContent = `taking you to the "${b.dataset.ikTopic}" page... (demo link)`;
      });
    });
  });
})();
