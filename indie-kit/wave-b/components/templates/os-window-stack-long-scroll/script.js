(() => {
  'use strict';

  const B = 'ik-os-window-stack-long-scroll';
  let audioCtx = null;

  function playTune(lcd) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) {
        lcd.textContent = 'Sound is not available here.';
        return;
      }
      audioCtx = audioCtx || new AC();
      const notes = [523.25, 659.25, 783.99, 659.25, 880, 783.99];
      const start = audioCtx.currentTime + 0.05;
      notes.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const t = start + i * 0.18;
        osc.type = 'square';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.06, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.17);
      });
      lcd.textContent = 'Playing: "Low Tide Boot"';
      window.setTimeout(() => { lcd.textContent = 'Done. Play again?'; }, notes.length * 180 + 200);
    } catch (e) {
      lcd.textContent = 'Sound is not available here.';
    }
  }

  document.querySelectorAll('.' + B).forEach((root) => {
    root.querySelectorAll('.' + B + '__toggle').forEach((btn) => {
      const panel = root.querySelector('#' + btn.getAttribute('aria-controls'));
      if (!panel) return;
      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!open));
        panel.hidden = open;
      });
    });

    root.querySelectorAll('.' + B + '__switcher').forEach((sw) => {
      const screen = sw.querySelector('.' + B + '__screen b');
      const apps = Array.from(sw.querySelectorAll('.' + B + '__dock button'));
      const next = sw.querySelector('.' + B + '__next');
      let current = 0;
      const pick = (i) => {
        current = (i + apps.length) % apps.length;
        apps.forEach((b, j) => b.setAttribute('aria-pressed', String(j === current)));
        if (screen) screen.textContent = apps[current].textContent;
      };
      apps.forEach((b, i) => b.addEventListener('click', () => pick(i)));
      if (next) next.addEventListener('click', () => pick(current + 1));
    });

    root.querySelectorAll('.' + B + '__facade').forEach((facade) => {
      const load = facade.querySelector('.' + B + '__load');
      const player = facade.querySelector('.' + B + '__player');
      const play = facade.querySelector('.' + B + '__play');
      const lcd = facade.querySelector('.' + B + '__lcd');
      if (!load || !player || !play || !lcd) return;
      load.addEventListener('click', () => {
        load.hidden = true;
        player.hidden = false;
        play.focus();
      });
      play.addEventListener('click', () => playTune(lcd));
    });
  });
})();
