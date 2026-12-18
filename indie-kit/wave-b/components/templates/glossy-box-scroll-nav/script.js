(() => {
  'use strict';

  const P = 'ik-glossy-box-scroll-nav';
  const STORE = 'ik:glossy-box-scroll-nav:todo';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let audio = null;

  document.querySelectorAll('.' + P).forEach((root) => {
    const q = (part) => root.querySelector('.' + P + '__' + part);
    const qa = (part) => root.querySelectorAll('.' + P + '__' + part);

    // Scrolling page bar: arrows scroll it and dim at either end.
    const list = q('nav-list');
    const arrows = qa('nav-arrow');
    if (list && arrows.length) {
      const sync = () => {
        const max = list.scrollWidth - list.clientWidth - 2;
        arrows.forEach((btn) => {
          const atEnd = Number(btn.dataset.ikDir) < 0 ? list.scrollLeft <= 2 : list.scrollLeft >= max;
          btn.setAttribute('aria-disabled', atEnd ? 'true' : 'false');
        });
      };
      arrows.forEach((btn) => {
        btn.addEventListener('click', () => {
          const step = Math.max(120, list.clientWidth * 0.6) * Number(btn.dataset.ikDir || 1);
          list.scrollBy({ left: step, behavior: reduce.matches ? 'auto' : 'smooth' });
        });
      });
      list.addEventListener('scroll', sync, { passive: true });
      window.addEventListener('resize', sync);
      sync();
    }

    // Song of the week: a short synthesized tune, only after a click.
    const play = q('play');
    const screen = q('screen');
    if (play && screen) {
      const notes = (root.dataset.ikTune || '659 784 988 784 659 587 523 587')
        .split(/\s+/).map(Number).filter((n) => n > 0);
      let timer = 0;
      let step = 0;
      const stop = () => {
        clearInterval(timer);
        timer = 0;
        screen.dataset.ikPlaying = 'false';
        play.setAttribute('aria-pressed', 'false');
        play.setAttribute('aria-label', 'Play the song of the week');
        play.textContent = '\u25B6';
      };
      const blip = (freq) => {
        const t = audio.currentTime;
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
        osc.connect(gain);
        gain.connect(audio.destination);
        osc.start(t);
        osc.stop(t + 0.3);
      };
      play.addEventListener('click', () => {
        if (timer) { stop(); return; }
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC || !notes.length) return;
        if (!audio) audio = new AC();
        if (audio.state === 'suspended') audio.resume();
        screen.dataset.ikPlaying = 'true';
        play.setAttribute('aria-pressed', 'true');
        play.setAttribute('aria-label', 'Stop the song of the week');
        play.textContent = '\u275A\u275A';
        step = 0;
        const tick = () => {
          blip(notes[step % notes.length]);
          step += 1;
          if (step >= notes.length * 3) stop();
        };
        tick();
        timer = setInterval(tick, 280);
      });
    }

    // To-do list, remembered on this device.
    const checks = qa('todo-check');
    const count = q('todo-count');
    if (checks.length) {
      let saved = {};
      try { saved = JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (e) { saved = {}; }
      const update = () => {
        const done = Array.from(checks).filter((c) => c.checked).length;
        if (count) count.textContent = done + ' of ' + checks.length + ' done' + (done === checks.length ? ' - wow, really?!' : '');
      };
      checks.forEach((c) => {
        if (saved[c.value]) c.checked = true;
        c.addEventListener('change', () => {
          saved[c.value] = c.checked;
          try { localStorage.setItem(STORE, JSON.stringify(saved)); } catch (e) { /* storage unavailable */ }
          update();
        });
      });
      update();
    }

    // Webring "random member" picker.
    const randomBtn = q('ring-random');
    const out = q('ring-out');
    const members = (root.dataset.ikRingMembers || '').split('|').map((s) => s.trim()).filter(Boolean);
    if (randomBtn && out && members.length) {
      let last = -1;
      randomBtn.addEventListener('click', () => {
        let i = Math.floor(Math.random() * members.length);
        if (members.length > 1 && i === last) i = (i + 1) % members.length;
        last = i;
        out.textContent = 'the ring spins... next stop: ' + members[i] + '!';
      });
    }
  });
})();
