(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-felt-craft-progress-news').forEach((root) => {
    const goals = [...root.querySelectorAll('.ik-felt-craft-progress-news__goal')];
    const older = [...root.querySelectorAll('.ik-felt-craft-progress-news__post--older')];
    const olderBtn = root.querySelector('.ik-felt-craft-progress-news__older-btn');
    const replay = root.querySelector('.ik-felt-craft-progress-news__replay-btn');

    const fillAll = () => {
      goals.forEach((g) => { g.querySelector('.ik-felt-craft-progress-news__fill').style.width = `${g.dataset.pct}%`; });
    };
    const empty = () => {
      goals.forEach((g) => { g.querySelector('.ik-felt-craft-progress-news__fill').style.width = '0'; });
    };

    if (reduce.matches) {
      fillAll();
    } else {
      window.requestAnimationFrame(() => window.requestAnimationFrame(fillAll));
    }

    if (replay) {
      replay.addEventListener('click', () => {
        if (reduce.matches) { fillAll(); return; }
        empty();
        window.setTimeout(fillAll, 60);
      });
    }

    if (olderBtn) {
      olderBtn.addEventListener('click', () => {
        const open = olderBtn.getAttribute('aria-expanded') === 'true';
        older.forEach((p) => { p.hidden = open; });
        olderBtn.setAttribute('aria-expanded', String(!open));
        olderBtn.textContent = open ? 'See older news \u00BB' : '\u00AB Hide older news';
      });
    }
  });
})();
