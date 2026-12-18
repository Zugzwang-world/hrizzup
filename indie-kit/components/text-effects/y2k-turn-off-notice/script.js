(() => {
  'use strict';

  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (s) => `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;

  document.querySelectorAll('.ik-y2k-turn-off-notice').forEach((root) => {
    const readout = root.querySelector('[data-ik-readout]');
    const status = root.querySelector('[data-ik-status]');
    const offBtn = root.querySelector('[data-ik-off]');
    const resetBtn = root.querySelector('[data-ik-reset]');
    const crt = root.querySelector('.ik-y2k-turn-off-notice__crt');
    if (!readout || !status) return;

    const total = Math.max(5, parseInt(root.dataset.ikSeconds, 10) || 95);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let left = total;
    let timer = 0;
    let dark = false;

    const jokes = [
      'The year is 1999. Everything is fine.',
      'Rumour says the toaster has already seen the future.',
      'Please save your homework to a floppy. Two floppies.',
      'Not worried. Just a little worried.'
    ];

    const paint = () => {
      readout.textContent = fmt(left);
      root.classList.toggle('ik-y2k-turn-off-notice--late', left <= 10);
      if (left === 0) {
        status.textContent = dark
          ? 'Midnight passed. The room is quiet. Nothing happened. You were very wise.'
          : 'Midnight passed and nothing happened... but this page will restart the demo loop.';
      } else if (left > 10) {
        status.textContent = jokes[Math.floor((total - left) / 12) % jokes.length];
      } else {
        status.textContent = 'Ten seconds! Find the power switch!';
      }
    };

    const tick = () => {
      left -= 1;
      paint();
      if (left <= 0) {
        window.clearInterval(timer);
        timer = 0;
        window.setTimeout(() => { if (!dark) restart(); }, 3500);
      }
    };

    const start = () => {
      window.clearInterval(timer);
      timer = window.setInterval(tick, 1000);
    };

    function restart() {
      left = total;
      paint();
      start();
    }

    const setDark = (on) => {
      dark = on;
      root.classList.remove('ik-y2k-turn-off-notice--off', 'ik-y2k-turn-off-notice--on');
      void root.offsetWidth;
      root.classList.add(on ? 'ik-y2k-turn-off-notice--off' : 'ik-y2k-turn-off-notice--on');
      offBtn.textContent = on ? 'Switch it back on' : 'Turn it off now';
      if (on) {
        status.textContent = 'Click. The screen shrinks to a dot. Safe.';
      } else {
        paint();
      }
    };

    offBtn.addEventListener('click', () => setDark(!dark));
    resetBtn.addEventListener('click', () => {
      if (dark) setDark(false);
      status.textContent = 'Brave. Restarting the countdown.';
      left = total;
      readout.textContent = fmt(left);
      start();
    });
    if (crt && reduce.matches) crt.setAttribute('data-ik-calm', '');

    // Pause the clock while the tab is hidden so it never runs unseen.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { window.clearInterval(timer); timer = 0; }
      else if (left > 0 && !timer) start();
    });

    paint();
    start();
  });
})();
