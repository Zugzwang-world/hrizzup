(() => {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-highlighter-marker').forEach((root) => {
    const marks = [...root.querySelectorAll('.ik-highlighter-marker__mark')];
    const pens = [...root.querySelectorAll('.ik-highlighter-marker__pen')];
    const clear = root.querySelector('.ik-highlighter-marker__clear');
    const stagger = parseInt(root.dataset.ikStagger, 10) || 120;
    let pen = (pens.find((p) => p.getAttribute('aria-pressed') === 'true') || {}).dataset;
    pen = pen ? pen.ikPen : 'yellow';

    const ink = (mark, colour) => {
      mark.dataset.ikInk = colour;
    };

    // Draw each starting highlight one after another.
    marks.forEach((mark, i) => {
      ink(mark, mark.dataset.ikPen || 'yellow');
      mark.style.setProperty('--ik-delay', reduce.matches ? '0s' : (i * stagger) / 1000 + 's');
    });
    requestAnimationFrame(() => {
      marks.forEach((mark) => mark.setAttribute('aria-pressed', 'true'));
      // after the intro, taps should respond at once
      setTimeout(() => marks.forEach((m) => m.style.setProperty('--ik-delay', '0s')), marks.length * stagger + 600);
    });

    pens.forEach((btn) => {
      btn.addEventListener('click', () => {
        pen = btn.dataset.ikPen;
        pens.forEach((p) => p.setAttribute('aria-pressed', String(p === btn)));
      });
    });

    // Tapping with the same pen removes a highlight; a different pen recolours it.
    // Marks are inline spans with role="button" (a real <button> cannot wrap across lines),
    // so Enter and Space are wired up here.
    marks.forEach((mark) => {
      mark.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          mark.click();
        }
      });
      mark.addEventListener('click', () => {
        mark.style.setProperty('--ik-delay', '0s');
        const on = mark.getAttribute('aria-pressed') === 'true';
        if (on && mark.dataset.ikInk === pen) {
          mark.setAttribute('aria-pressed', 'false');
        } else {
          ink(mark, pen);
          mark.setAttribute('aria-pressed', 'true');
        }
      });
    });

    if (clear) {
      clear.addEventListener('click', () => {
        marks.forEach((mark) => {
          mark.style.setProperty('--ik-delay', '0s');
          mark.setAttribute('aria-pressed', 'false');
        });
      });
    }
  });
})();
