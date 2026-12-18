(() => {
  'use strict';

  // A slow original pentatonic tune, in semitones above A3. null = rest.
  const MELODY = [0, 4, 7, 9, 7, 4, 2, null, 0, 4, 9, 12, 9, 7, 4, null, 2, 5, 9, 7, 5, 2, 0, null];
  const BASS = [-12, -12, -5, -5, -7, -7, -12, -12];

  document.querySelectorAll('.ik-sparkle-title-bookish-single-column__player').forEach((root) => {
    const button = root.querySelector('[data-ik-play]');
    const volume = root.querySelector('[data-ik-volume]');
    const state = root.querySelector('[data-ik-state]');
    const beat = 60 / (parseInt(root.dataset.ikTempo, 10) || 92);
    let ctx = null;
    let master = null;
    let timer = null;
    let step = 0;
    let nextTime = 0;

    const freq = (semi) => 220 * Math.pow(2, semi / 12);
    const tone = (semi, when, len, type, gainPeak) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq(semi);
      env.gain.setValueAtTime(0.0001, when);
      env.gain.exponentialRampToValueAtTime(gainPeak, when + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, when + len);
      osc.connect(env);
      env.connect(master);
      osc.start(when);
      osc.stop(when + len + 0.05);
    };
    const schedule = () => {
      while (nextTime < ctx.currentTime + 0.3) {
        const note = MELODY[step % MELODY.length];
        if (note !== null) tone(note, nextTime, beat * 1.6, 'triangle', 0.35);
        if (step % 3 === 0) tone(BASS[(step / 3) % BASS.length], nextTime, beat * 2.6, 'sine', 0.3);
        nextTime += beat * 0.75;
        step += 1;
      }
    };
    const setVolume = () => { if (master) master.gain.value = (volume.value / 100) * 0.5; };

    const play = () => {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { state.textContent = 'sorry, this browser has no web audio'; return; }
        ctx = new AC();
        master = ctx.createGain();
        master.connect(ctx.destination);
      }
      setVolume();
      ctx.resume();
      nextTime = ctx.currentTime + 0.1;
      timer = setInterval(schedule, 100);
      button.setAttribute('aria-pressed', 'true');
      button.setAttribute('aria-label', 'Pause music');
      state.textContent = 'now playing (looping)';
    };
    const pause = () => {
      clearInterval(timer);
      timer = null;
      if (ctx) ctx.suspend();
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', 'Play music');
      state.textContent = 'paused';
    };

    button.addEventListener('click', () => { if (timer) pause(); else play(); });
    volume.addEventListener('input', setVolume);
    document.addEventListener('visibilitychange', () => { if (document.hidden && timer) pause(); });
  });
})();
