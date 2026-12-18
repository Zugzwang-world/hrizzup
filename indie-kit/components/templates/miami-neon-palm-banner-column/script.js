(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-miami-neon-palm-banner-column').forEach((root) => {
    const P = 'ik-miami-neon-palm-banner-column';
    const total = Math.max(2, parseInt(root.dataset.ikFrames, 10) || 6);
    const beam = root.querySelector('.' + P + '__beam');
    const rays = root.querySelectorAll('.' + P + '__rays line');
    const spread = root.querySelector('.' + P + '__spread');
    const label = root.querySelector('.' + P + '__frame');
    const play = root.querySelector('.' + P + '__play');
    const step = root.querySelector('.' + P + '__step');
    const power = root.querySelector('.' + P + '__power');
    let frame = 0;
    let timer = null;

    // Beam half-height at the far edge grows frame by frame, like a lamp being focused open.
    const draw = () => {
      const half = 6 + (frame / (total - 1)) * 54; // 6..60 px at x=392
      const deg = Math.round((Math.atan(half / 284) * 2) * 180 / Math.PI);
      if (beam) beam.setAttribute('points', `108,${90 - 6},392,${90 - half},392,${90 + half},108,${90 + 6}`);
      if (rays[0]) { rays[0].setAttribute('y2', String(90 - half * 0.9)); }
      if (rays[1]) { rays[1].setAttribute('y2', String(90 + half * 0.9)); }
      if (spread) spread.textContent = String(deg);
      if (label) label.textContent = `frame ${frame + 1} / ${total}`;
    };
    const next = () => { frame = (frame + 1) % total; draw(); };
    const stop = () => {
      if (timer) { clearInterval(timer); timer = null; }
      if (play) { play.setAttribute('aria-pressed', 'false'); play.textContent = 'Play'; }
    };
    const start = () => {
      if (timer) return;
      timer = setInterval(next, 600);
      if (play) { play.setAttribute('aria-pressed', 'true'); play.textContent = 'Pause'; }
    };
    if (play) play.addEventListener('click', () => (timer ? stop() : start()));
    if (step) step.addEventListener('click', () => { stop(); next(); });
    draw();
    if (!reduce.matches) start();
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });

    if (power) power.addEventListener('click', () => {
      const on = power.getAttribute('aria-pressed') !== 'true';
      power.setAttribute('aria-pressed', String(on));
      power.textContent = on ? 'Sign: on' : 'Sign: off';
      root.classList.toggle(P + '--off', !on);
    });
  });
})();
