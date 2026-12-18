(() => {
  'use strict';
  document.querySelectorAll('.ik-dreamy-cyber-minimal-link-row').forEach((root) => {
    const link = root.querySelector('.ik-dreamy-cyber-minimal-link-row__hum');
    if (!link) return;
    let ctx = null;
    let master = null;
    let nodes = [];
    const text = link.textContent;

    // A quiet drone: three slow sines with a drifting low-pass, built only after a click.
    const start = () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 2.5);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 600;
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.07;
      lfoGain.gain.value = 260;
      lfo.connect(lfoGain).connect(filter.frequency);
      [55, 82.4, 110.5].forEach((f, i) => {
        const o = ctx.createOscillator();
        o.type = i === 1 ? 'triangle' : 'sine';
        o.frequency.value = f;
        o.detune.value = i * 4;
        o.connect(filter);
        o.start();
        nodes.push(o);
      });
      lfo.start();
      nodes.push(lfo);
      filter.connect(master).connect(ctx.destination);
      return true;
    };
    const stop = () => {
      if (!ctx) return;
      const c = ctx;
      master.gain.cancelScheduledValues(c.currentTime);
      master.gain.setValueAtTime(master.gain.value, c.currentTime);
      master.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.8);
      setTimeout(() => { nodes.forEach((n) => { try { n.stop(); } catch (e) { /* already stopped */ } }); c.close(); }, 900);
      ctx = null; master = null; nodes = [];
    };
    const toggle = (e) => {
      e.preventDefault();
      const on = link.getAttribute('aria-pressed') !== 'true';
      if (on && !start()) return;
      if (!on) stop();
      link.setAttribute('aria-pressed', String(on));
      link.textContent = on ? '\u25A0 room-tone.ogg (playing quietly, press to stop)' : text;
    };
    link.addEventListener('click', toggle);
    link.addEventListener('keydown', (e) => { if (e.key === ' ') toggle(e); });
  });
})();
