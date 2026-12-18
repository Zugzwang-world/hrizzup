(() => {
  'use strict';
  const KEY = 'ik:pixel-icon-toggle-strip';
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let audio = null;

  const blip = (high) => {
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      const t = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(high ? 880 : 520, t);
      osc.frequency.setValueAtTime(high ? 1175 : 392, t + 0.07);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.08, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.18);
    } catch (err) { /* no audio available */ }
  };

  document.querySelectorAll('.ik-pixel-icon-toggle-strip').forEach((root) => {
    const buttons = [...root.querySelectorAll('[data-ik-toggle]')];
    // "on" means the value in this map; the data attribute holds it.
    const onValue = { dark: 'on', font: 'plain', calm: 'on', sound: 'on' };
    const offValue = { dark: 'off', font: 'round', calm: 'off', sound: 'off' };

    const state = {};
    buttons.forEach((b) => {
      const k = b.dataset.ikToggle;
      state[k] = root.dataset['ik' + k[0].toUpperCase() + k.slice(1)] === onValue[k];
    });
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved) Object.keys(state).forEach((k) => { if (typeof saved[k] === 'boolean') state[k] = saved[k]; });
    } catch (err) { /* ignore */ }
    // First visit: honour the visitor's operating-system choice for motion.
    if (reduced && !localStorage.getItem(KEY)) state.calm = true;

    const paint = () => {
      buttons.forEach((b) => {
        const k = b.dataset.ikToggle;
        root.dataset['ik' + k[0].toUpperCase() + k.slice(1)] = state[k] ? onValue[k] : offValue[k];
        b.setAttribute('aria-pressed', String(state[k]));
      });
    };
    paint();

    buttons.forEach((b) => {
      b.addEventListener('click', () => {
        const k = b.dataset.ikToggle;
        state[k] = !state[k];
        paint();
        try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* ignore */ }
        if (state.sound) blip(state[k]);
      });
    });

    const skip = root.querySelector('.ik-pixel-icon-toggle-strip__skip');
    const target = root.querySelector('.ik-pixel-icon-toggle-strip__content');
    if (skip && target) {
      skip.addEventListener('click', (e) => {
        e.preventDefault();
        target.focus();
      });
    }
  });
})();
