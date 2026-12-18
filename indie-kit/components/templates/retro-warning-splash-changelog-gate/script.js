(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.ik-retro-warning-splash-changelog-gate').forEach((root) => {
    const logo = root.querySelector('.ik-retro-warning-splash-changelog-gate__logo');
    const msg = root.querySelector('.ik-retro-warning-splash-changelog-gate__entered');
    const sound = root.querySelector('[data-ik-sound]');
    const led = root.querySelector('[data-ik-led]');
    const dateEl = root.querySelector('[data-ik-date]');
    const KEY = 'ik:retro-warning-splash-changelog-gate:visits';
    let n = parseInt(root.getAttribute('data-ik-start'), 10) || 0;
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (saved > n) n = saved;
      n += 1;
      localStorage.setItem(KEY, String(n));
    } catch (e) { n += 1; }
    led.textContent = String(n).padStart(6, '0');
    led.setAttribute('aria-label', String(n));
    const d = new Date();
    dateEl.textContent = d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

    const beep = () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      [440, 554, 659, 880].forEach((f, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        const t = ctx.currentTime + i * 0.12;
        o.type = 'square';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.08, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(t);
        o.stop(t + 0.12);
      });
      setTimeout(() => ctx.close(), 900);
    };

    logo.addEventListener('click', () => {
      root.classList.add('ik-retro-warning-splash-changelog-gate--open');
      msg.textContent = reduce.matches ? '*the door opens* (this is a demo: the real link would go to your home page)' : '*flap flap* the door opens! (demo: link your home page here)';
      if (sound.checked) beep();
    });
  });
})();
