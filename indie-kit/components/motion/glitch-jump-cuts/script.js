(() => {
  'use strict';
  const CLS = 'ik-glitch-jump-cuts';
  const items = () => [...document.querySelectorAll('.' + CLS)];

  // Demo only: rewind restarts every loop so the next glitch comes soon; the switch pauses them.
  const rewind = document.querySelector('[data-ik-replay]');
  if (rewind) {
    rewind.addEventListener('click', () => {
      const list = items();
      list.forEach((el) => el.classList.remove(CLS));
      void document.body.offsetWidth;
      list.forEach((el) => el.classList.add(CLS));
    });
  }

  const toggle = document.querySelector('[data-ik-pause]');
  if (toggle) {
    toggle.addEventListener('change', () => {
      items().forEach((el) => {
        if (toggle.checked) el.setAttribute('data-ik-paused', '');
        else el.removeAttribute('data-ik-paused');
      });
    });
  }
})();
