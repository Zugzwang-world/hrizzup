(() => {
  'use strict';

  document.querySelectorAll('.ik-bubble-wrap-pop').forEach((root) => {
    const sheet = root.querySelector('.ik-bubble-wrap-pop__sheet');
    const status = root.querySelector('.ik-bubble-wrap-pop__status');
    const soundBtn = root.querySelector('[data-ik-action="sound"]');
    const resetBtn = root.querySelector('[data-ik-action="reset"]');
    if (!sheet) return;

    const cols = Math.max(2, parseInt(root.dataset.ikCols, 10) || 9);
    const rows = Math.max(1, parseInt(root.dataset.ikRows, 10) || 5);
    root.style.setProperty('--ik-cols', String(cols));
    let bubbles = [];
    let popped = 0;
    let ctx = null;
    let soundOn = false;
    let dragging = false;
    let focusIndex = 0;

    const say = () => {
      const left = bubbles.length - popped;
      status.textContent = left === 0
        ? 'Sheet complete. You may now return to work.'
        : `Popped ${popped} of ${bubbles.length}. ${left} to go.`;
    };

    const sound = () => {
      if (!soundOn) return;
      try {
        if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();
        const t = ctx.currentTime;
        const len = Math.floor(ctx.sampleRate * 0.06);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const band = ctx.createBiquadFilter();
        band.type = 'bandpass';
        band.frequency.value = 1400 + Math.random() * 1400;
        band.Q.value = 0.9;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.6, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
        src.connect(band);
        band.connect(g);
        g.connect(ctx.destination);
        src.start(t);
        const thump = ctx.createOscillator();
        const tg = ctx.createGain();
        thump.frequency.setValueAtTime(260, t);
        thump.frequency.exponentialRampToValueAtTime(70, t + 0.06);
        tg.gain.setValueAtTime(0.25, t);
        tg.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
        thump.connect(tg);
        tg.connect(ctx.destination);
        thump.start(t);
        thump.stop(t + 0.08);
      } catch (err) {
        soundOn = false;
      }
    };

    const pop = (b) => {
      if (b.classList.contains('is-popped')) return;
      b.classList.add('is-popped');
      b.setAttribute('aria-pressed', 'true');
      b.setAttribute('aria-label', 'Bubble, popped');
      popped += 1;
      sound();
      say();
    };

    const setFocus = (i) => {
      focusIndex = Math.max(0, Math.min(bubbles.length - 1, i));
      bubbles.forEach((b, n) => b.setAttribute('tabindex', n === focusIndex ? '0' : '-1'));
    };

    const build = () => {
      sheet.textContent = '';
      bubbles = [];
      popped = 0;
      for (let i = 0; i < cols * rows; i += 1) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ik-bubble-wrap-pop__bubble';
        b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', 'Bubble, not popped');
        b.addEventListener('click', () => { setFocus(i); pop(b); });
        b.addEventListener('keydown', (ev) => {
          const k = ev.key;
          let n = focusIndex;
          if (k === 'ArrowRight') n += 1;
          else if (k === 'ArrowLeft') n -= 1;
          else if (k === 'ArrowDown') n += cols;
          else if (k === 'ArrowUp') n -= cols;
          else if (k === 'Home') n = 0;
          else if (k === 'End') n = bubbles.length - 1;
          else return;
          ev.preventDefault();
          setFocus(n);
          bubbles[focusIndex].focus();
        });
        sheet.appendChild(b);
        bubbles.push(b);
      }
      setFocus(0);
      say();
    };

    // Drag a finger or mouse across the sheet to pop a whole row.
    sheet.addEventListener('pointerdown', (ev) => {
      dragging = true;
      if (ev.pointerType !== 'mouse') sheet.setPointerCapture(ev.pointerId);
    });
    sheet.addEventListener('pointermove', (ev) => {
      if (!dragging) return;
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      if (el && el.classList && el.classList.contains('ik-bubble-wrap-pop__bubble')) pop(el);
    });
    const stop = () => { dragging = false; };
    sheet.addEventListener('pointerup', stop);
    sheet.addEventListener('pointercancel', stop);
    sheet.addEventListener('pointerleave', stop);

    soundBtn.addEventListener('click', () => {
      soundOn = !soundOn;
      soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
      soundBtn.textContent = soundOn ? 'Sound: on' : 'Sound: off';
      if (soundOn) {
        try {
          if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
          ctx.resume();
        } catch (err) {
          soundOn = false;
        }
      }
    });
    resetBtn.addEventListener('click', () => { build(); bubbles[0].focus(); });

    build();
  });
})();
