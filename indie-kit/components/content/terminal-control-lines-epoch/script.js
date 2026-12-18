(() => {
  'use strict';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TINTS = ['amber', 'ice', 'rose'];

  document.querySelectorAll('.ik-terminal-control-lines-epoch').forEach((root) => {
    const epoch = root.querySelector('.ik-terminal-control-lines-epoch__epoch');
    const lines = [...root.querySelectorAll('.ik-terminal-control-lines-epoch__line')];
    let timer = 0;

    const tick = () => {
      if (epoch) epoch.textContent = String(Math.floor(Date.now() / 1000)).padStart(10, '0');
    };
    // The epoch is a real clock, so it updates once a second even with reduced motion (no movement).
    const start = () => { if (!timer) { tick(); timer = setInterval(tick, 1000); } };
    const stop = () => { clearInterval(timer); timer = 0; };
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
    start();

    lines.forEach((line) => {
      line.addEventListener('click', () => {
        const v = line.querySelector('.ik-terminal-control-lines-epoch__v');
        if (line.dataset.key === 'TINT') {
          const cur = TINTS.indexOf(root.dataset.ikTint);
          const next = TINTS[(cur + 1) % TINTS.length];
          root.dataset.ikTint = next;
          v.textContent = next.toUpperCase().replace('ICE', 'ICE BLUE').replace('ROSE', 'ROSE');
          return;
        }
        const on = line.getAttribute('aria-pressed') !== 'true';
        line.setAttribute('aria-pressed', on ? 'true' : 'false');
        v.textContent = on ? line.dataset.on : line.dataset.off;
      });
    });
    void reduce;
  });
})();
