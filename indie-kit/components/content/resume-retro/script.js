(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-resume-retro').forEach((root) => {
    const btn = root.querySelector('.ik-resume-retro__print');
    const lines = [...root.querySelectorAll('.ik-resume-retro__job, .ik-resume-retro__skills li, .ik-resume-retro__edu, .ik-resume-retro__sec h2')];
    const speed = parseInt(getComputedStyle(root).getPropertyValue('--ik-type-speed'), 10) || 120;
    let timer = null;

    const finish = () => {
      lines.forEach((l) => l.classList.remove('is-hidden-line', 'is-printing-line'));
      btn.disabled = false;
      timer = null;
    };

    btn.addEventListener('click', () => {
      if (timer || reduce.matches) { finish(); return; }
      btn.disabled = true;
      lines.forEach((l) => l.classList.add('is-hidden-line'));
      let i = 0;
      timer = window.setInterval(() => {
        if (i > 0) lines[i - 1].classList.remove('is-printing-line');
        if (i >= lines.length) { window.clearInterval(timer); finish(); return; }
        lines[i].classList.remove('is-hidden-line');
        lines[i].classList.add('is-printing-line');
        i += 1;
      }, speed);
    });

    // Stop printing if the tab is hidden, leaving the page fully visible.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && timer) { window.clearInterval(timer); finish(); }
    });
  });
})();
