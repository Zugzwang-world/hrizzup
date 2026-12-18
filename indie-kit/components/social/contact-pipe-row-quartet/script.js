(() => {
  'use strict';

  document.querySelectorAll('.ik-contact-pipe-row-quartet').forEach((root) => {
    const out = root.querySelector('[data-ik-readout]');
    const links = [...root.querySelectorAll('[data-ik-hint]')];
    if (!out) return;
    const rest = out.textContent;
    const say = (text) => { out.textContent = text; };

    links.forEach((link) => {
      const show = () => say(`${link.textContent}: ${link.dataset.ikHint}`);
      link.addEventListener('mouseenter', show);
      link.addEventListener('focus', show);
      link.addEventListener('mouseleave', () => say(rest));
      link.addEventListener('blur', () => say(rest));
    });
  });
})();
