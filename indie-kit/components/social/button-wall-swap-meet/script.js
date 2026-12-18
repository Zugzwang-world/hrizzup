(() => {
  'use strict';
  const KEY = 'ik:button-wall-swap-meet';
  const BLOCK = 'ik-button-wall-swap-meet';

  document.querySelectorAll('.' + BLOCK).forEach((root) => {
    const buttons = root.querySelectorAll('.' + BLOCK + '__btn');
    const status = root.querySelector('.' + BLOCK + '__status');
    const count = root.querySelector('.' + BLOCK + '__count');
    const freeze = root.querySelector('[data-act="freeze"]');
    const copy = root.querySelector('[data-act="copy"]');
    const code = root.querySelector('.' + BLOCK + '__code');
    const idle = status ? status.textContent : '';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const wall = root.querySelectorAll('.' + BLOCK + '__wall .' + BLOCK + '__btn');
    const moving = [...wall].filter((b) => b.dataset.a).length;
    if (count) count.textContent = '(' + wall.length + ' pinned, ' + moving + ' blinky)';

    buttons.forEach((b) => {
      const show = () => { if (status) status.textContent = '> ' + (b.dataset.site || ''); };
      const hide = () => { if (status) status.textContent = idle; };
      b.addEventListener('mouseenter', show);
      b.addEventListener('focus', show);
      b.addEventListener('mouseleave', hide);
      b.addEventListener('blur', hide);
      b.addEventListener('click', (e) => e.preventDefault());
    });

    const setFrozen = (on) => {
      root.classList.toggle(BLOCK + '--frozen', on);
      if (freeze) {
        freeze.setAttribute('aria-pressed', String(on));
        freeze.textContent = on ? 'Wake the blinky' : 'Freeze the blinky';
      }
    };
    let frozen = reduced;
    try {
      const saved = localStorage.getItem(KEY);
      if (saved !== null) frozen = saved === '1';
    } catch (err) { /* private mode: fine */ }
    setFrozen(frozen);

    if (freeze) {
      freeze.addEventListener('click', () => {
        frozen = !frozen;
        setFrozen(frozen);
        try { localStorage.setItem(KEY, frozen ? '1' : '0'); } catch (err) { /* ignore */ }
      });
    }

    if (copy && code) {
      copy.addEventListener('click', () => {
        code.focus();
        code.select();
        let done = false;
        try {
          if (navigator.clipboard) {
            navigator.clipboard.writeText(code.value).catch(() => {});
            done = true;
          }
        } catch (err) { /* selection stays as fallback */ }
        const old = copy.textContent;
        copy.textContent = done ? 'Copied!' : 'Selected, press Ctrl+C';
        setTimeout(() => { copy.textContent = old; }, 1600);
      });
    }
  });
})();
