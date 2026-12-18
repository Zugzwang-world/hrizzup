(() => {
  'use strict';
  const KEY = 'ik:midnight-indigo-toy-hub';
  const NAMES = ['midnight', 'ember', 'moss'];

  document.querySelectorAll('.ik-midnight-indigo-toy-hub').forEach((root) => {
    let state = { colour: 0, sound: false, classic: false, fed: 40 };
    try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* private mode */ }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } };

    let ctx = null;
    const chime = (notes) => {
      if (!state.sound) return;
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        notes.forEach((hz, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          const t = ctx.currentTime + i * 0.11;
          o.type = 'triangle';
          o.frequency.value = hz;
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
          o.connect(g).connect(ctx.destination);
          o.start(t);
          o.stop(t + 0.4);
        });
      } catch (e) { /* no audio */ }
    };

    const btn = (n) => root.querySelector('[data-ik-toggle="' + n + '"]');
    const label = (sel, v) => { const el = root.querySelector(sel); if (el) el.textContent = v; };
    const meter = root.querySelector('[data-ik-meter]');
    const mood = root.querySelector('[data-ik-mood]');
    const critter = root.querySelector('[data-ik-pet]');
    const mouth = root.querySelector('[data-ik-mouth]');

    const paint = () => {
      root.dataset.ikColour = String(state.colour);
      root.classList.toggle('is-classic', state.classic);
      label('[data-ik-colour-name]', NAMES[state.colour]);
      label('[data-ik-sound-name]', state.sound ? 'on' : 'off');
      label('[data-ik-classic-name]', state.classic ? 'on' : 'off');
      btn('colour').setAttribute('aria-pressed', String(state.colour !== 0));
      btn('sound').setAttribute('aria-pressed', String(state.sound));
      btn('classic').setAttribute('aria-pressed', String(state.classic));
      meter.style.width = state.fed + '%';
      mood.textContent = state.fed >= 90 ? 'Mochi is thoroughly stuffed. a happy wobble.'
        : state.fed >= 60 ? 'Mochi is content and humming.' : state.fed >= 30 ? 'Mochi is a little peckish.' : 'Mochi is making a very small sad noise.';
      mouth.setAttribute('d', state.fed >= 60 ? 'M38 56q10 12 20 0' : state.fed >= 30 ? 'M40 58q8 6 16 0' : 'M40 62q8-7 16 0');
    };

    btn('colour').addEventListener('click', () => { state.colour = (state.colour + 1) % NAMES.length; paint(); save(); chime([523, 659]); });
    btn('sound').addEventListener('click', () => { state.sound = !state.sound; paint(); save(); chime([392, 523, 784]); });
    btn('classic').addEventListener('click', () => { state.classic = !state.classic; paint(); save(); chime([330]); });

    root.querySelector('[data-ik-feed]').addEventListener('click', () => {
      state.fed = Math.min(100, state.fed + 20);
      critter.classList.add('is-happy');
      setTimeout(() => critter.classList.remove('is-happy'), 900);
      paint(); save(); chime([660, 880]);
    });
    // Mochi gets hungry slowly while the page is open.
    setInterval(() => { if (!document.hidden && state.fed > 5) { state.fed -= 5; paint(); save(); } }, 20000);

    const enter = root.querySelector('[data-ik-enter]');
    enter.addEventListener('click', (e) => {
      e.preventDefault();
      chime([523, 659, 784, 1046]);
      const nav = root.querySelector('.ik-midnight-indigo-toy-hub__nav');
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      nav.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
      const first = nav.querySelector('a');
      if (first) first.focus({ preventScroll: true });
    });

    paint();
  });
})();
