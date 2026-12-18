(() => {
  'use strict';

  const P = 'ik-floating-drag-skinned-player';
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Three invented bleepy tunes, as MIDI note numbers.
  const TRACKS = [
    { name: '1. laundromat lullaby', notes: [67, 64, 60, 64, 67, 72, 71, 67] },
    { name: '2. spin cycle stomp', notes: [55, 55, 62, 55, 58, 55, 65, 62] },
    { name: '3. lint in my wings', notes: [72, 71, 69, 67, 69, 64, 65, 62] }
  ];
  const freq = (m) => 440 * Math.pow(2, (m - 69) / 12);

  document.querySelectorAll('.' + P).forEach((root) => {
    const q = (part) => root.querySelector('.' + P + '__' + part);
    const grip = q('grip');
    const shade = q('shade');
    const body = q('body');
    const playBtn = q('play');
    const prevBtn = q('prev');
    const nextBtn = q('next');
    const trackEl = q('track');
    const timeEl = q('time');
    const range = q('range');
    if (!playBtn || !trackEl || !timeEl) return;

    const tempo = Math.min(220, Math.max(60, parseInt(root.dataset.ikTempo, 10) || 140));
    const beat = 60 / tempo / 2;
    let ctx = null;
    let master = null;
    let timer = null;
    let current = 0;
    let step = 0;

    const level = () => (range ? Number(range.value) / 100 : 0.5) * 0.12;

    const blip = (note, at) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq(note);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(1, at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + beat * 0.9);
      osc.connect(gain);
      gain.connect(master);
      osc.start(at);
      osc.stop(at + beat);
    };

    const showTime = () => {
      const secs = Math.floor(step * beat);
      timeEl.textContent = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0');
    };

    const stop = () => {
      clearInterval(timer);
      timer = null;
      root.classList.remove(P + '--playing');
      playBtn.textContent = '▶ play';
    };

    const start = () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) {
        trackEl.textContent = 'no sound in this browser, sorry!';
        return;
      }
      if (!ctx) {
        ctx = new AC();
        master = ctx.createGain();
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      master.gain.value = level();
      timer = setInterval(() => {
        const notes = TRACKS[current].notes;
        blip(notes[step % notes.length], ctx.currentTime + 0.02);
        step += 1;
        showTime();
      }, beat * 1000);
      // The equaliser only bounces when motion is welcome; CSS also checks.
      if (!still.matches) root.classList.add(P + '--playing');
      playBtn.textContent = '■ stop';
    };

    const skip = (dir) => {
      current = (current + dir + TRACKS.length) % TRACKS.length;
      step = 0;
      trackEl.textContent = TRACKS[current].name;
      showTime();
    };

    playBtn.addEventListener('click', () => (timer ? stop() : start()));
    if (prevBtn) prevBtn.addEventListener('click', () => skip(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => skip(1));
    if (range) range.addEventListener('input', () => { if (master) master.gain.value = level(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && timer) stop(); });

    // Window-shade: roll the body up into the title bar.
    if (shade && body) {
      shade.addEventListener('click', () => {
        const open = shade.getAttribute('aria-expanded') === 'true';
        shade.setAttribute('aria-expanded', String(!open));
        body.hidden = open;
      });
    }

    // Drag by the stripy bar, kept inside the parent element.
    if (!grip) return;
    let x = 0;
    let y = 0;
    let fromX = 0;
    let fromY = 0;
    let baseX = 0;
    let baseY = 0;
    let dragging = false;

    const apply = () => {
      root.style.setProperty('--ik-x', x + 'px');
      root.style.setProperty('--ik-y', y + 'px');
    };

    const clamp = () => {
      const area = (root.parentElement || document.body).getBoundingClientRect();
      const box = root.getBoundingClientRect();
      const left = box.left - x;
      const top = box.top - y;
      x = Math.min(Math.max(x, area.left - left), area.right - box.width - left);
      y = Math.min(Math.max(y, area.top - top), area.bottom - box.height - top);
    };

    grip.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      dragging = true;
      fromX = e.clientX;
      fromY = e.clientY;
      baseX = x;
      baseY = y;
      grip.setPointerCapture(e.pointerId);
    });

    grip.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      x = baseX + e.clientX - fromX;
      y = baseY + e.clientY - fromY;
      clamp();
      apply();
    });

    const end = () => { dragging = false; };
    grip.addEventListener('pointerup', end);
    grip.addEventListener('pointercancel', end);

    grip.addEventListener('keydown', (e) => {
      const n = e.shiftKey ? 40 : 10;
      const moves = { ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] };
      const move = moves[e.key];
      if (!move) return;
      e.preventDefault();
      x += move[0];
      y += move[1];
      clamp();
      apply();
    });
  });
})();
