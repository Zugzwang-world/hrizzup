(() => {
  'use strict';
  const B = 'ik-animation-freeze-switch';
  const KEY = 'ik:animation-freeze-switch';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.' + B).forEach((root) => {
    const play = root.querySelector('[data-act="play"]');
    const stop = root.querySelector('[data-act="stop"]');
    const label = root.querySelector('.' + B + '__state');
    const frames = [...root.querySelectorAll('.' + B + '__frame')];
    let stopped = reduced;

    try {
      const saved = localStorage.getItem(KEY);
      if (saved !== null) stopped = saved === 'stopped';
    } catch (err) { /* ignore */ }

    const clearOverrides = () => {
      frames.forEach((f) => {
        f.classList.remove(B + '__frame--run', B + '__frame--still');
      });
    };

    const render = () => {
      root.classList.toggle(B + '--stopped', stopped);
      if (play) play.setAttribute('aria-pressed', String(!stopped));
      if (stop) stop.setAttribute('aria-pressed', String(stopped));
      if (label) label.textContent = stopped ? 'frozen' : 'rolling';
    };

    const set = (value) => {
      stopped = value;
      clearOverrides();
      render();
      try { localStorage.setItem(KEY, stopped ? 'stopped' : 'playing'); } catch (err) { /* ignore */ }
    };

    if (play) play.addEventListener('click', () => set(false));
    if (stop) stop.addEventListener('click', () => set(true));

    frames.forEach((f) => {
      const shot = f.querySelector('.' + B + '__shot');
      if (!shot) return;
      shot.addEventListener('click', () => {
        if (reduced) return;
        f.classList.toggle(stopped ? B + '__frame--run' : B + '__frame--still');
      });
    });

    render();
  });
})();
