(() => {
  'use strict';
  const P = 'ik-directory-listing-sidebar';

  document.querySelectorAll('.ik-directory-listing-sidebar').forEach((root) => {
    const links = [...root.querySelectorAll(`.${P}__rows a`)];
    const path = root.querySelector(`.${P}__path`);
    const cmd = root.querySelector(`.${P}__cmd`);
    const out = root.querySelector(`.${P}__out`);

    const open = (a) => {
      links.forEach((o) => o.removeAttribute('aria-current'));
      a.setAttribute('aria-current', 'page');
      const kind = a.dataset.ikKind;
      if (path) path.textContent = a.dataset.ikPath || '~/';
      if (cmd) cmd.textContent = kind === 'dir' ? 'ls -l' : kind === 'file' ? 'cat' : kind === 'ext' ? 'open --elsewhere' : 'goto';
      if (out) out.textContent = a.dataset.ikText || '';
    };

    links.forEach((a, i) => {
      a.addEventListener('click', (ev) => { ev.preventDefault(); open(a); });
      a.addEventListener('keydown', (ev) => {
        const step = ev.key === 'ArrowDown' ? 1 : ev.key === 'ArrowUp' ? -1 : 0;
        if (!step) return;
        ev.preventDefault();
        const next = links[(i + step + links.length) % links.length];
        next.focus();
      });
    });
  });
})();
