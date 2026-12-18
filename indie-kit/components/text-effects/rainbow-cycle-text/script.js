(() => {
  'use strict';

  document.querySelectorAll('.ik-rainbow-cycle-text').forEach((root) => {
    const targets = root.querySelectorAll('[data-ik-rainbow]');
    const btn = root.querySelector('.ik-rainbow-cycle-text__btn');
    if (!targets.length) return;

    // Negative step makes the colour wave travel left to right.
    const step = -(parseFloat(root.dataset.ikStep) || 0.12);
    root.style.setProperty('--ik-step', step + 's');

    targets.forEach((target) => {
    const text = target.textContent;
    target.setAttribute('aria-label', text.trim());
    target.textContent = '';

    let index = 0;
    text.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) {
        target.appendChild(document.createTextNode(' '));
        return;
      }
      const word = document.createElement('span');
      word.className = 'ik-rainbow-cycle-text__word';
      word.setAttribute('aria-hidden', 'true');
      [...part].forEach((ch) => {
        const span = document.createElement('span');
        span.className = 'ik-rainbow-cycle-text__ch';
        span.style.setProperty('--i', String(index));
        span.textContent = ch;
        word.appendChild(span);
        index += 1;
      });
      target.appendChild(word);
    });
    });

    if (btn) {
      btn.addEventListener('click', () => {
        const paused = root.classList.toggle('ik-rainbow-cycle-text--paused');
        btn.setAttribute('aria-pressed', String(paused));
        btn.textContent = paused ? 'Start the colours' : 'Pause the colours';
      });
    }
  });
})();
