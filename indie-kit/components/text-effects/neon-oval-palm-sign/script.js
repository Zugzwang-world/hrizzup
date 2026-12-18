(() => {
  'use strict';
  document.querySelectorAll('.ik-neon-oval-palm-sign').forEach((root) => {
    const btn = root.querySelector('.ik-neon-oval-palm-sign__switch');
    const sign = root.querySelector('.ik-neon-oval-palm-sign__sign');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const turnOn = root.dataset.ikState === 'off';
      root.dataset.ikState = turnOn ? 'warm' : 'off';
      btn.setAttribute('aria-pressed', String(turnOn));
      btn.textContent = turnOn ? 'Sign: ON' : 'Sign: OFF';
    });
    sign.addEventListener('animationend', (e) => {
      if (e.target === sign && root.dataset.ikState === 'warm') root.dataset.ikState = 'on';
    });
    // reduced motion removes the warm-up animation, so settle straight away
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    btn.addEventListener('click', () => { if (mq.matches && root.dataset.ikState === 'warm') root.dataset.ikState = 'on'; });
  });
})();
