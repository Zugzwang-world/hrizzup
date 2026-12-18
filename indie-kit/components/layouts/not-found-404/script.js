(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const replies = [
    'Flare sent. Nobody replied. A moth did.',
    'Second flare. Faint beeping, maybe a kettle.',
    'Third flare. Mission control says: "have you tried the home page?"',
    'Fourth flare. We are now officially vibes only.'
  ];

  document.querySelectorAll('.ik-not-found-404').forEach((root) => {
    const clock = root.querySelector('.ik-not-found-404__clock');
    const send = root.querySelector('.ik-not-found-404__send');
    const reply = root.querySelector('.ik-not-found-404__reply');
    const flare = root.querySelector('.ik-not-found-404__flare');
    let seconds = 0;
    let sent = 0;
    let timer = 0;

    const paint = () => {
      const m = Math.floor(seconds / 60);
      const s = String(seconds % 60).padStart(2, '0');
      if (clock) clock.textContent = `${m}:${s}`;
    };
    const start = () => {
      if (timer || reduce.matches) return;
      timer = window.setInterval(() => { seconds += 1; paint(); }, 1000);
    };
    const stop = () => { window.clearInterval(timer); timer = 0; };

    // Count only while the tab is visible, so the loop costs nothing in the background.
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
    start();

    if (send) {
      send.addEventListener('click', () => {
        if (reply) reply.textContent = replies[sent % replies.length];
        sent += 1;
        if (flare) {
          flare.classList.remove('is-firing');
          void flare.offsetWidth;
          flare.classList.add('is-firing');
        }
      });
    }
  });
})();
