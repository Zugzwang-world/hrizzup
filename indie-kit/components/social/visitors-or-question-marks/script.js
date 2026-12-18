(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-visitors-or-question-marks').forEach((root) => {
    const count = root.querySelector('.ik-visitors-or-question-marks__count');
    const date = root.querySelector('.ik-visitors-or-question-marks__date');
    const status = root.querySelector('.ik-visitors-or-question-marks__status');
    const toggle = root.querySelector('.ik-visitors-or-question-marks__toggle');
    if (!count || !date) return;

    const PLACE_COUNT = '???';
    const PLACE_DATE = '??/??/????';
    let timer = 0;
    let tick = 0;

    // The page ships with placeholders. If anything below fails, they stay.
    const placeholders = () => {
      window.clearTimeout(timer);
      window.clearInterval(tick);
      count.textContent = PLACE_COUNT;
      date.textContent = PLACE_DATE;
      date.removeAttribute('datetime');
    };

    const fill = () => {
      const total = parseInt(root.dataset.ikVisitors, 10);
      const when = new Date(`${root.dataset.ikUpdated}T12:00:00`);
      if (Number.isNaN(total) || Number.isNaN(when.getTime())) throw new Error('bad data');
      const target = Math.round(total / 10) * 10; // "around" means rounded
      const finish = () => {
        count.textContent = target.toLocaleString('en-GB');
        date.textContent = when.toLocaleDateString('en-GB');
        date.dateTime = root.dataset.ikUpdated;
        root.classList.remove('is-loading');
        if (status) status.textContent = 'stats loaded.';
      };
      if (reduce.matches) { finish(); return; }
      let n = 0;
      tick = window.setInterval(() => {
        n += Math.ceil((target - n) / 6);
        count.textContent = n.toLocaleString('en-GB');
        if (n >= target) { window.clearInterval(tick); finish(); }
      }, 60);
    };

    const run = () => {
      placeholders();
      const fail = root.dataset.ikFail === 'true';
      root.classList.toggle('is-failed', fail);
      if (toggle) {
        toggle.setAttribute('aria-pressed', String(fail));
        toggle.textContent = fail ? 'let the script work' : 'make the script fail';
      }
      if (fail) {
        root.classList.remove('is-loading');
        if (status) status.textContent = 'script failed to load. showing placeholders.';
        return;
      }
      root.classList.add('is-loading');
      if (status) status.textContent = 'loading...';
      timer = window.setTimeout(() => {
        try { fill(); } catch (err) {
          placeholders();
          root.classList.remove('is-loading');
          root.classList.add('is-failed');
          if (status) status.textContent = 'could not read the stats. showing placeholders.';
        }
      }, reduce.matches ? 0 : 700);
    };

    if (toggle) {
      toggle.addEventListener('click', () => {
        root.dataset.ikFail = root.dataset.ikFail === 'true' ? 'false' : 'true';
        run();
      });
    }
    run();
  });
})();
