(() => {
  'use strict';

  // The block is a normal link. In a real site href points at the story page;
  // here the demo just reports where it would go.
  document.querySelectorAll('.ik-shouting-dialogue-block-link').forEach((root) => {
    const link = root.querySelector('[data-ik-story]');
    const status = root.querySelector('.ik-shouting-dialogue-block-link__status');
    if (!link || !status) return;
    let opens = 0;
    link.addEventListener('click', (event) => {
      if (link.getAttribute('href') !== '#') return;
      event.preventDefault();
      opens += 1;
      status.textContent = opens === 1
        ? 'OPENING PAGE 12... (a real link would go there now)'
        : 'STILL ON THE DEMO PAGE. OPENED ' + opens + ' TIMES.';
    });
  });
})();
