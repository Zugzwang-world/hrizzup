(() => {
  'use strict';
  const burst = (el) => {
    el.removeAttribute('data-ik-burst');
    void el.offsetWidth;
    el.setAttribute('data-ik-burst', '');
  };

  document.querySelectorAll('.ik-sparkle-burst-trigger').forEach((el) => {
    el.addEventListener('animationend', () => el.removeAttribute('data-ik-burst'));
    // Elements that are buttons burst when pressed themselves.
    if (el.hasAttribute('data-ik-self')) el.addEventListener('click', () => burst(el));
  });

  // Separate trigger buttons name their target with a selector.
  document.querySelectorAll('[data-ik-burst-target]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll(button.dataset.ikBurstTarget).forEach(burst);
    });
  });
})();
