(() => {
  'use strict';

  // A short original ukulele-ish tune: [semitones above A3, beats], null = rest.
  const TUNE = [
    [3, 1], [7, 1], [10, 1], [7, 1], [3, 1], [7, 1], [12, 2],
    [10, 1], [8, 1], [7, 1], [5, 1], [3, 2], [null, 1],
    [5, 1], [8, 1], [12, 1], [8, 1], [5, 1], [7, 1], [10, 2],
    [7, 1], [5, 1], [3, 1], [0, 1], [3, 3], [null, 1],
  ];

  document.querySelectorAll('.ik-plain-link-theme-cover').forEach((root) => {
    const link = root.querySelector('[data-ik-play]');
    const state = root.querySelector('.ik-plain-link-theme-cover__state');
    if (!link) return;
    const bpm = parseInt(root.dataset.ikBpm, 10) || 132;
    const beat = 60 / bpm;
    let ctx = null;
    let master = null;
    let timer = 0;
    let playing = false;
    const label = link.textContent;

    const pluck = (when, semis, beats) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = 220 * Math.pow(2, semis / 12);
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.exponentialRampToValueAtTime(0.5, when + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + Math.max(0.35, beats * beat));
      osc.connect(gain).connect(master);
      osc.start(when);
      osc.stop(when + beats * beat + 0.4);
    };

    const stop = (message) => {
      playing = false;
      window.clearTimeout(timer);
      link.setAttribute('aria-pressed', 'false');
      link.textContent = label;
      if (master) { master.disconnect(); master = null; }
      if (state) state.textContent = message || '';
    };

    const play = () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { if (state) state.textContent = 'Your browser cannot play this one.'; return; }
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume();
      master = ctx.createGain();
      master.gain.value = 0.35;
      master.connect(ctx.destination);
      let t = ctx.currentTime + 0.05;
      TUNE.forEach(([semis, beats]) => {
        if (semis !== null) pluck(t, semis, beats);
        t += beats * beat;
      });
      playing = true;
      link.setAttribute('aria-pressed', 'true');
      link.textContent = 'Stop: ' + label;
      if (state) state.textContent = 'Now playing (the whole cover, once).';
      timer = window.setTimeout(() => stop('Finished. Click the link again to hear it again.'), (t - ctx.currentTime) * 1000 + 300);
    };

    link.setAttribute('aria-pressed', 'false');
    link.addEventListener('click', (event) => {
      event.preventDefault();
      if (playing) stop('Stopped.'); else play();
    });
  });
})();
