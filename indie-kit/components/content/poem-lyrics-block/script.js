(() => {
  'use strict';

  document.querySelectorAll('.ik-poem-lyrics-block').forEach((root) => {
    const lines = [...root.querySelectorAll('.ik-poem-lyrics-block__line')];
    const sing = root.querySelector('[data-action="sing"]');
    const numbers = root.querySelector('[data-action="numbers"]');
    const tempo = Math.max(500, parseInt(root.dataset.ikTempo, 10) || 1700);
    let timer = 0;
    let at = -1;

    const clear = () => lines.forEach((l) => l.classList.remove('ik-poem-lyrics-block__line--on'));
    const stop = () => {
      window.clearInterval(timer);
      timer = 0;
      at = -1;
      clear();
      sing.setAttribute('aria-pressed', 'false');
      sing.textContent = '\u25B6 Sing along';
    };

    sing.addEventListener('click', () => {
      if (timer) { stop(); return; }
      sing.setAttribute('aria-pressed', 'true');
      sing.textContent = '\u25A0 Stop';
      const step = () => {
        clear();
        at += 1;
        if (at >= lines.length) { stop(); return; }
        lines[at].classList.add('ik-poem-lyrics-block__line--on');
      };
      step();
      timer = window.setInterval(step, tempo);
    });

    numbers.addEventListener('click', () => {
      const on = root.classList.toggle('ik-poem-lyrics-block--numbers');
      numbers.setAttribute('aria-pressed', String(on));
    });

    // Stop the timer when the tab is hidden so nothing runs in the background.
    document.addEventListener('visibilitychange', () => { if (document.hidden && timer) stop(); });
  });
})();
