(() => {
  'use strict';
  // A once-a-second text countdown is not animation, so reduced motion changes nothing here.
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-moved-house-notice').forEach((root) => {
    const countEl = root.querySelector('.ik-moved-house-notice__count');
    const timer = root.querySelector('.ik-moved-house-notice__timer');
    const stop = root.querySelector('.ik-moved-house-notice__stop');
    const link = root.querySelector('.ik-moved-house-notice__link');
    if (!countEl || !timer || !stop) return;

    let left = Math.max(1, parseInt(root.dataset.ikSeconds, 10) || 10);
    let id = 0;
    const halt = () => { window.clearInterval(id); id = 0; };

    const tick = () => {
      left -= 1;
      if (left <= 0) {
        halt();
        // A real stub would set window.location here; the demo just says so.
        timer.textContent = 'Time is up. A real stub would have moved you along by now.';
        stop.hidden = true;
        if (link && !reduce) link.focus();
        return;
      }
      countEl.textContent = String(left);
    };

    id = window.setInterval(tick, 1000);
    stop.addEventListener('click', () => {
      if (id) {
        halt();
        timer.textContent = 'Paused. Take your time; the link is above.';
        stop.textContent = 'ok, restart the countdown';
      } else {
        left = Math.max(1, parseInt(root.dataset.ikSeconds, 10) || 10);
        timer.innerHTML = 'Packing up&hellip; sending you along in <b class="ik-moved-house-notice__count"></b>s.';
        const fresh = timer.querySelector('.ik-moved-house-notice__count');
        fresh.textContent = String(left);
        stop.textContent = 'stay a moment';
        id = window.setInterval(() => {
          left -= 1;
          if (left <= 0) {
            halt();
            timer.textContent = 'Time is up. A real stub would have moved you along by now.';
            stop.hidden = true;
            return;
          }
          fresh.textContent = String(left);
        }, 1000);
      }
    });
  });
})();
