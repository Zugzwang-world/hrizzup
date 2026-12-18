(() => {
  'use strict';

  document.querySelectorAll('.ik-departure-board-redirect-notice').forEach((root) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const start = Math.max(1, parseInt(root.dataset.ikSeconds, 10) || 10);
    const target = root.dataset.ikRedirect || '';
    const digits = root.querySelector('[data-ik-digits]');
    const status = root.querySelector('[data-ik-status]');
    const tag = root.querySelector('[data-ik-tag]');
    const hold = root.querySelector('[data-ik-hold]');
    const live = root.querySelector('[data-ik-live]');
    const cls = 'ik-departure-board-redirect-notice__cell';
    let left = start;
    let paused = false;
    let timer = 0;

    // Turn a line of text into split-flap cells, flipping only the ones that change.
    const flap = (el, text) => {
      const chars = [...text.toUpperCase()];
      while (el.children.length < chars.length) {
        const c = document.createElement('span');
        c.className = cls;
        el.appendChild(c);
      }
      while (el.children.length > chars.length) el.lastChild.remove();
      chars.forEach((ch, i) => {
        const cell = el.children[i];
        const shown = ch === ' ' ? '\u00a0' : ch;
        if (cell.textContent === shown) return;
        cell.textContent = shown;
        if (!reduce.matches) {
          cell.dataset.ikFlip = 'false';
          void cell.offsetWidth;
          cell.dataset.ikFlip = 'true';
        }
      });
    };

    root.querySelectorAll('[data-ik-flap]').forEach((el) => flap(el, el.dataset.ikFlap));

    const say = (t) => { status.textContent = t; };
    const draw = () => flap(digits, String(left).padStart(2, '0'));

    const finish = () => {
      clearInterval(timer);
      root.dataset.ikDone = 'true';
      tag.textContent = 'DEPARTED';
      if (target) { say('All aboard. Taking you there now...'); window.location.assign(target); return; }
      say('Demo: the train has left. A real page would be on the new site by now.');
      hold.textContent = 'Run it again';
      hold.dataset.ikMode = 'again';
    };
    const tick = () => {
      if (paused || document.hidden) return;
      left -= 1;
      draw();
      if (left <= 0) finish();
    };
    const run = () => {
      left = start; paused = false; root.dataset.ikDone = 'false';
      tag.textContent = 'BOARDING'; hold.textContent = 'Hold the train'; hold.dataset.ikMode = 'hold';
      say('You will be sent to the new site automatically.');
      draw(); clearInterval(timer); timer = setInterval(tick, 1000);
    };

    hold.addEventListener('click', () => {
      if (hold.dataset.ikMode === 'again') { run(); return; }
      paused = !paused;
      hold.textContent = paused ? 'Let it leave' : 'Hold the train';
      say(paused ? 'Train held. Take your time, nothing will happen.' : 'Doors closing. Countdown running again.');
    });
    if (live) live.addEventListener('click', (e) => {
      if (!target) { e.preventDefault(); say('Demo: this link would take you to the new site now.'); }
    });

    run();
  });
})();
