(() => {
  'use strict';

  const ROOT = '.ik-aero-tropic-centered-column';
  const WIGGLE = 'ik-aero-tropic-centered-column--wiggle';
  const reduceMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

  // A sunny little loop in semitones above the base note; null is a rest.
  const TUNE = [0, 4, 7, 12, 9, 7, 4, null, 2, 5, 9, 14, 12, 9, 7, null];
  const BASS = [-12, null, null, null, -7, null, null, null, -10, null, null, null, -5, null, null, null];
  const BASE_HZ = 392;

  const LINES = [
    'this is dumpling. it doesn\'t do much. go on, poke it.',
    'blep.',
    'dumpling would like you to know the pond is open.',
    'it has been poked. it is thinking about lunch.',
    'blep again. this one was on purpose.',
    'dumpling has filed a complaint with the tide.'
  ];

  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

  document.querySelectorAll(ROOT).forEach((root) => {
    /* ---------- background tune (only ever after a click) ---------- */
    const bgm = root.querySelector(ROOT + '__bgm');
    const tempo = clamp(parseInt(root.getAttribute('data-ik-tempo'), 10) || 330, 160, 900);
    const volume = clamp(parseFloat(root.getAttribute('data-ik-volume')) || 0.12, 0.01, 0.4);
    let ctx = null;
    let timer = 0;
    let step = 0;

    const pluck = (semi, type, level, length) => {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = BASE_HZ * Math.pow(2, semi / 12);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(level, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + length + 0.05);
    };

    const tick = () => {
      const i = step % TUNE.length;
      step += 1;
      if (TUNE[i] !== null) pluck(TUNE[i], 'triangle', volume, 0.55);
      if (BASS[i] !== null) pluck(BASS[i], 'sine', volume * 0.8, 1.1);
    };

    const stop = () => {
      if (timer) window.clearInterval(timer);
      timer = 0;
      if (bgm) bgm.setAttribute('aria-pressed', 'false');
    };

    const start = () => {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      try {
        if (!ctx) ctx = new AudioCtx();
        if (ctx.state === 'suspended') ctx.resume();
      } catch (err) {
        return;
      }
      step = 0;
      tick();
      timer = window.setInterval(tick, tempo);
      bgm.setAttribute('aria-pressed', 'true');
    };

    if (bgm) {
      bgm.addEventListener('click', () => {
        if (timer) stop();
        else start();
      });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && timer) stop();
      });
    }

    /* ---------- mascot: poke for a blep ---------- */
    const pet = root.querySelector(ROOT + '__mascot-btn');
    const say = root.querySelector(ROOT + '__mascot-say');
    let line = 0;

    if (pet && say) {
      pet.addEventListener('click', () => {
        const out = pet.getAttribute('aria-pressed') !== 'true';
        pet.setAttribute('aria-pressed', String(out));
        line = (line % (LINES.length - 1)) + 1;
        say.textContent = LINES[line];
        if (!reduceMotion.matches) {
          pet.classList.remove(WIGGLE);
          void pet.offsetWidth;
          pet.classList.add(WIGGLE);
        }
      });
      pet.addEventListener('animationend', () => pet.classList.remove(WIGGLE));
    }
  });
})();
