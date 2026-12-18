(() => {
  'use strict';
  const KEY = 'ik:site-settings-panel';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const NAMES = { motion: 'Animations', sound: 'Sound effects', cursor: 'Cursor sparkles' };

  document.querySelectorAll('.ik-site-settings-panel').forEach((root) => {
    const switches = [...root.querySelectorAll('[role="switch"]')];
    const pad = root.querySelector('.ik-site-settings-panel__pad');
    const status = root.querySelector('.ik-site-settings-panel__status');
    const resetBtn = root.querySelector('.ik-site-settings-panel__reset');
    const defaults = {
      motion: root.dataset.ikMotion !== 'off' && !reduce.matches,
      sound: root.dataset.ikSound === 'on',
      cursor: root.dataset.ikCursor !== 'off' && !reduce.matches,
    };
    const state = Object.assign({}, defaults);
    let ctx = null;

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && typeof saved === 'object') {
        Object.keys(state).forEach((k) => { if (typeof saved[k] === 'boolean') state[k] = saved[k]; });
      }
    } catch (err) { /* ignore */ }

    // Sound is created only after the visitor has flipped a switch (a click).
    const beep = (freq, len) => {
      if (!state.sound) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!ctx) ctx = new AC();
        if (ctx.state === 'suspended') ctx.resume();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = ctx.currentTime;
        osc.type = 'square';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.06, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + len + 0.02);
      } catch (err) { /* sound is optional */ }
    };

    const render = () => {
      root.dataset.ikMotion = state.motion ? 'on' : 'off';
      root.dataset.ikSound = state.sound ? 'on' : 'off';
      root.dataset.ikCursor = state.cursor ? 'on' : 'off';
      switches.forEach((sw) => sw.setAttribute('aria-checked', String(state[sw.dataset.ikKey])));
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* ignore */ }
    };

    switches.forEach((sw) => sw.addEventListener('click', () => {
      const k = sw.dataset.ikKey;
      state[k] = !state[k];
      render();
      beep(state[k] ? 880 : 440, 0.09);
      if (status) status.textContent = NAMES[k] + ' are ' + (state[k] ? 'on.' : 'off.');
    }));

    if (resetBtn) resetBtn.addEventListener('click', () => {
      Object.assign(state, defaults);
      render();
      beep(660, 0.12);
      if (status) status.textContent = 'Defaults restored.';
    });

    // Sparkles: pointer trail, plus a burst when a key is pressed on the focused pad.
    let last = 0;
    const spark = (x, y) => {
      const s = document.createElement('span');
      s.className = 'ik-site-settings-panel__spark' + (Math.random() < 0.4 ? ' ik-site-settings-panel__spark--hot' : '');
      s.style.left = x + (Math.random() * 14 - 7) + 'px';
      s.style.top = y + (Math.random() * 14 - 7) + 'px';
      pad.appendChild(s);
      window.setTimeout(() => s.remove(), 750);
    };
    if (pad) {
      pad.addEventListener('pointermove', (event) => {
        if (!state.cursor || event.pointerType === 'touch') return;
        const now = performance.now();
        if (now - last < 45) return;
        last = now;
        const r = pad.getBoundingClientRect();
        spark(event.clientX - r.left, event.clientY - r.top);
      });
      pad.addEventListener('pointerdown', (event) => {
        beep(520, 0.05);
        if (!state.cursor) return;
        const r = pad.getBoundingClientRect();
        for (let i = 0; i < 6; i += 1) spark(event.clientX - r.left, event.clientY - r.top);
      });
      pad.addEventListener('keydown', () => {
        beep(700, 0.05);
        if (!state.cursor) return;
        for (let i = 0; i < 6; i += 1) spark(pad.clientWidth / 2, pad.clientHeight / 2);
      });
    }
    render();
  });
})();
