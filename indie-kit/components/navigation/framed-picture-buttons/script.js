(() => {
  'use strict';
  document.querySelectorAll('.ik-framed-picture-buttons').forEach((root) => {
    const frames = [...root.querySelectorAll('.ik-framed-picture-buttons__frame')];
    const plaque = root.querySelector('.ik-framed-picture-buttons__plaque b');
    frames.forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        frames.forEach((x) => x.removeAttribute('aria-current'));
        a.setAttribute('aria-current', 'page');
        const cap = a.parentElement.querySelector('.ik-framed-picture-buttons__caption');
        if (plaque && cap) plaque.textContent = cap.textContent;
      });
    });
  });
})();
