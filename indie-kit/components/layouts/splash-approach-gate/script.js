(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  // A soft two-note bell, made only after the visitor clicks.
  const bell = () => {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      [523.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = ctx.currentTime + i * 0.25;
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.15, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 1.5);
      });
      setTimeout(() => ctx.close(), 2500);
    } catch (err) { /* sound is optional */ }
  };

  document.querySelectorAll('.ik-splash-approach-gate').forEach((root) => {
    const go = root.querySelector('.ik-splash-approach-gate__go');
    const arrived = root.querySelector('.ik-splash-approach-gate__arrived');
    if (!go || !arrived) return;
    go.addEventListener('click', () => {
      go.disabled = true;
      root.classList.add('ik-splash-approach-gate--arrived');
      bell();
      const wait = reduce.matches ? 0 : 1800;
      setTimeout(() => {
        arrived.hidden = false;
        const link = arrived.querySelector('a');
        if (link) link.focus();
      }, wait);
    });
  });
})();
