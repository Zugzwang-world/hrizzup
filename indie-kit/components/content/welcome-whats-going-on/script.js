(() => {
  'use strict';
  const P = 'ik-welcome-whats-going-on';

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const intro = root.querySelector(`.${P}__intro`);
    const choices = [...root.querySelectorAll(`.${P}__choice`)];
    if (!intro) return;

    choices.forEach((btn) => {
      btn.addEventListener('click', () => {
        choices.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
        intro.textContent = btn.dataset.answer || '';
        intro.classList.remove(`${P}__intro--swap`);
        void intro.offsetWidth;
        intro.classList.add(`${P}__intro--swap`);
      });
    });
  });
})();
