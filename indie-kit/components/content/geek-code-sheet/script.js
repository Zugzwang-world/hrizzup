(() => {
  'use strict';
  document.querySelectorAll('.ik-geek-code-sheet').forEach((root) => {
    const out = root.querySelector('[data-ik-out]');
    const toks = [...root.querySelectorAll('.ik-geek-code-sheet__tok')];
    if (!out) return;
    toks.forEach((tok) => {
      tok.setAttribute('aria-pressed', 'false');
      tok.addEventListener('click', () => {
        const wasOn = tok.getAttribute('aria-pressed') === 'true';
        toks.forEach((t) => t.setAttribute('aria-pressed', 'false'));
        if (wasOn) {
          out.textContent = '> (nothing decoded yet)';
        } else {
          tok.setAttribute('aria-pressed', 'true');
          out.textContent = '> ' + tok.textContent + ' = ' + tok.dataset.ikT;
        }
      });
    });
  });
})();
