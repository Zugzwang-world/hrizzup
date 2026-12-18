(() => {
  'use strict';
  const SAYINGS = [
    'the soup is mostly moss today.',
    'a moth landed on my hat. I am now a lamp.',
    'please do not feed the stumps.',
    'three new ferns unrolled overnight!',
    'the owl has opinions about your outfit.',
    'I counted the stars and got a different number.'
  ];
  const NOTES = [392, 440, 523.25, 587.33, 659.25, 587.33, 523.25, 440];

  document.querySelectorAll('.ik-mossy-forest-shrine-hub').forEach((root) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const enter = root.querySelector('[data-ik-enter]');
    const hub = root.querySelector('#ik-mossy-hub');
    if (enter && hub) {
      enter.addEventListener('click', () => {
        hub.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        hub.setAttribute('tabindex', '-1');
        hub.focus({ preventScroll: true });
      });
    }

    const says = root.querySelector('[data-ik-says]');
    const reroll = root.querySelector('[data-ik-reroll]');
    let sayIndex = 0;
    if (says && reroll) {
      reroll.addEventListener('click', () => {
        sayIndex = (sayIndex + 1) % SAYINGS.length;
        says.textContent = SAYINGS[sayIndex];
      });
    }

    const copy = root.querySelector('[data-ik-copy]');
    const code = root.querySelector('.ik-mossy-forest-shrine-hub__code');
    const copied = root.querySelector('[data-ik-copied]');
    if (copy && code) {
      copy.addEventListener('click', () => {
        code.focus();
        code.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        if (copied) copied.textContent = ok ? 'Copied!' : 'Selected, press Ctrl+C';
      });
    }

    // Lute: opt-in WebAudio, created only after the first press.
    const lute = root.querySelector('[data-ik-lute]');
    let ctx = null;
    let timer = null;
    let step = 0;
    const pluck = () => {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = NOTES[step % NOTES.length];
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1);
      step += 1;
    };
    const stop = () => {
      if (timer) { clearInterval(timer); timer = null; }
      if (lute) { lute.setAttribute('aria-pressed', 'false'); lute.textContent = '\u266B lute: off'; }
    };
    if (lute) {
      lute.addEventListener('click', () => {
        if (timer) { stop(); return; }
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { lute.textContent = 'no audio here'; return; }
        if (!ctx) ctx = new AC();
        if (ctx.state === 'suspended') ctx.resume();
        pluck();
        timer = setInterval(pluck, 520);
        lute.setAttribute('aria-pressed', 'true');
        lute.textContent = '\u266B lute: on';
      });
      document.addEventListener('visibilitychange', () => { if (document.hidden && timer) stop(); });
    }
  });
})();
