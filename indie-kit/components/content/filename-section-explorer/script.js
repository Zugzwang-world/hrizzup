(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LINES = [
    '> loading snack-quest.exe ...',
    '> checking the kitchen ........ ok',
    '> found: 3 biscuits (1 is a bit soft)',
    '> found: half a lemon, sleeping',
    '> found: the good cheese (HIDDEN)',
    '> quest complete. +10 crumbs'
  ];
  document.querySelectorAll('.ik-filename-section-explorer').forEach((root) => {
    const files = [...root.querySelectorAll('.ik-filename-section-explorer__file')];
    const panels = [...root.querySelectorAll('.ik-filename-section-explorer__panel')];
    const sel = root.querySelector('.ik-filename-section-explorer__sel');
    const run = root.querySelector('.ik-filename-section-explorer__run');
    const out = root.querySelector('.ik-filename-section-explorer__out');
    let timer = 0;

    const show = (i, focus) => {
      files.forEach((f, n) => {
        f.setAttribute('aria-selected', n === i ? 'true' : 'false');
        f.tabIndex = n === i ? 0 : -1;
        panels[n].hidden = n !== i;
      });
      if (sel) sel.textContent = files[i].dataset.ikFile;
      if (focus) files[i].focus();
    };
    files.forEach((f, i) => {
      f.addEventListener('click', () => show(i));
      f.addEventListener('keydown', (e) => {
        const k = e.key;
        let n = i;
        if (k === 'ArrowDown' || k === 'ArrowRight') n = (i + 1) % files.length;
        else if (k === 'ArrowUp' || k === 'ArrowLeft') n = (i + files.length - 1) % files.length;
        else if (k === 'Home') n = 0;
        else if (k === 'End') n = files.length - 1;
        else return;
        e.preventDefault();
        show(n, true);
      });
    });
    const start = files.findIndex((f) => f.dataset.ikFile === root.dataset.ikStart);
    show(start < 0 ? 0 : start);

    if (run && out) {
      run.addEventListener('click', () => {
        clearInterval(timer);
        if (reduce) { out.textContent = LINES.join('\n'); return; }
        let n = 0;
        out.textContent = LINES[0];
        timer = setInterval(() => {
          n += 1;
          if (n >= LINES.length) { clearInterval(timer); return; }
          out.textContent += '\n' + LINES[n];
        }, 450);
      });
    }
  });
})();
