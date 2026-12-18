(() => {
  'use strict';
  const KEY = 'ik:traffic-light-settings-icons';
  const NOTES = [261.6, 329.6, 392, 523.3, 392, 329.6, 293.7, 349.2, 440, 349.2];

  document.querySelectorAll('.ik-traffic-light-settings-icons').forEach((root) => {
    const tools = [...root.querySelectorAll('[data-tool]')];
    const status = root.querySelector('[data-field="status"]');
    const state = { color: true, sound: false, classic: false };
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s) { state.color = s.color !== false; state.classic = !!s.classic; }
    } catch (err) { /* ignore */ }

    let ctx = null;
    let timer = 0;
    let step = 0;
    const blip = (freq, dur, type, vol) => {
      if (!ctx) return;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = freq;
      const t = ctx.currentTime;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.05);
    };
    const stopTune = () => { clearInterval(timer); timer = 0; };
    const startTune = () => {
      if (timer || !ctx) return;
      timer = setInterval(() => {
        if (document.hidden) return;
        blip(NOTES[step % NOTES.length], 0.5, 'triangle', 0.07);
        step += 1;
      }, 420);
    };
    document.addEventListener('visibilitychange', () => { if (!document.hidden && state.sound) startTune(); });

    const render = () => {
      root.classList.toggle('ik-traffic-light-settings-icons--color', state.color);
      root.classList.toggle('ik-traffic-light-settings-icons--mono', !state.color);
      root.classList.toggle('ik-traffic-light-settings-icons--classic', state.classic);
      root.classList.toggle('ik-traffic-light-settings-icons--sound', state.sound);
      tools.forEach((b) => {
        const k = b.dataset.tool;
        const labels = { color: 'Colour', sound: 'Sound', classic: 'Classic version' };
        b.setAttribute('aria-pressed', String(state[k]));
        b.setAttribute('aria-label', labels[k] + ': ' + (state[k] ? 'on' : 'off'));
      });
      status.textContent = 'Colour ' + (state.color ? 'on' : 'off') + '. Sound ' + (state.sound ? 'on' : 'off') + '. ' + (state.classic ? 'Classic version.' : 'Fancy version.');
    };

    tools.forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.tool;
      if (k === 'sound') {
        if (!state.sound) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) { status.textContent = 'This browser has no sound support.'; return; }
          if (!ctx) ctx = new AC();
          if (ctx.state === 'suspended') ctx.resume();
          state.sound = true;
          blip(660, 0.15, 'square', 0.05);
          startTune();
        } else {
          state.sound = false;
          stopTune();
        }
      } else {
        state[k] = !state[k];
        blip(state[k] ? 520 : 390, 0.1, 'square', 0.04);
      }
      render();
      try { localStorage.setItem(KEY, JSON.stringify({ color: state.color, classic: state.classic })); } catch (err) { /* ignore */ }
    }));
    render();
  });
})();
