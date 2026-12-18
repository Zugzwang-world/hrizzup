(() => {
  'use strict';
  document.querySelectorAll('.ik-room-map-navigation').forEach((root) => {
    const buttons = [...root.querySelectorAll('[data-ik-room]')];
    const name = root.querySelector('.ik-room-map-navigation__name');
    const text = root.querySelector('.ik-room-map-navigation__text');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((other) => other.removeAttribute('aria-current'));
        btn.setAttribute('aria-current', 'true');
        if (name) name.textContent = btn.dataset.ikName;
        if (text) text.textContent = btn.dataset.ikText;
      });
    });
  });
})();
