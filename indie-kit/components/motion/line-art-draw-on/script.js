(() => {
  'use strict';
  const CLS = 'ik-line-art-draw-on';
  // Demo only: replay by taking the class off and putting it back, which restarts every stroke.
  const button = document.querySelector('[data-ik-replay]');
  if (!button) return;
  button.addEventListener('click', () => {
    const items = [...document.querySelectorAll('.' + CLS)];
    items.forEach((el) => el.classList.remove(CLS));
    void document.body.offsetWidth;
    items.forEach((el) => el.classList.add(CLS));
  });
})();
