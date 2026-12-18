(() => {
  'use strict';

  const P = 'ik-halo-grid-floating-player';
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Three tiny invented chiptunes, as MIDI note numbers.
  const TRACKS = [
    { name: '1. glow in the server room', notes: [60, 64, 67, 71, 67, 64, 62, 65] },
    { name: '2. halo battery low', notes: [57, 60, 64, 60, 55, 59, 62, 59] },
    { name: '3. lantern cove at 3am', notes: [64, 62, 60, 67, 65, 64, 62, 55] }
  ];
  const freq = (m) => 440 * Math.pow(2, (m - 69) / 12);

  document.querySelectorAll('.' + P).forEach((root) => {
    const q = (part) => root.querySelector('.' + P + '__' + part);

    // Navigate: show and hide the page list.
    const navBtn = q('nav-toggle');
    const navList = q('nav-list');
    if (navBtn && navList) {
      navBtn.addEventListener('click', () => {
        const open = navBtn.getAttribute('aria-expanded') === 'true';
        navBtn.setAttribute('aria-expanded', String(!open));
        navList.hidden = open;
      });
    }

    // Link back: copy the snippet.
    const code = q('code');
    const copyBtn = q('copy');
    const copyMsg = q('copy-msg');
    if (code && copyBtn) {
      copyBtn.addEventListener('click', () => {
        const say = (text) => { if (copyMsg) copyMsg.textContent = text; };
        code.select();
        try {
          navigator.clipboard.writeText(code.value).then(
            () => say('copied! go put me somewhere nice'),
            () => say('selected: press Ctrl+C')
          );
        } catch (err) {
          say('selected: press Ctrl+C');
        }
      });
    }

    // Who are you: borrow a random title from the word list.
    const rollBtn = q('roll');
    const rollOut = q('roll-out');
    const words = Array.from(root.querySelectorAll('.' + P + '__word')).map((w) => w.textContent.trim());
    let lastWord = -1;
    if (rollBtn && rollOut && words.length) {
      rollBtn.addEventListener('click', () => {
        let i = Math.floor(Math.random() * words.length);
        if (words.length > 1 && i === lastWord) i = (i + 1) % words.length;
        lastWord = i;
        rollOut.textContent = 'you are... ' + words[i] + '!';
      });
    }

    // Buttons go brrrr: opt-in shake, off under reduced motion.
    const brrrr = q('brrrr');
    const wall = q('wall');
    if (brrrr && wall) {
      brrrr.addEventListener('click', () => {
        if (still.matches) {
          brrrr.textContent = 'brrrr is resting (reduced motion)';
          return;
        }
        const on = wall.classList.toggle(P + '__wall--brrrr');
        brrrr.setAttribute('aria-pressed', String(on));
      });
    }

    // Player: synthesized tunes, only after a click.
    const player = q('player');
    const grip = q('grip');
    const playBtn = q('play');
    const prevBtn = q('prev');
    const nextBtn = q('next');
    const trackEl = q('track');
    const timeEl = q('time');
    if (!player || !playBtn || !trackEl || !timeEl) return;

    const tempo = Math.min(220, Math.max(60, parseInt(root.dataset.ikTempo, 10) || 132));
    const beat = 60 / tempo / 2;
    let ctx = null;
    let timer = null;
    let current = 0;
    let step = 0;

    const blip = (note, at) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = freq(note);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.05, at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + beat * 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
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
      player.classList.remove(P + '__player--playing');
      playBtn.textContent = '▶ play';
    };

    const start = () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) {
        trackEl.textContent = 'no sound in this browser, sorry!';
        return;
      }
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume();
      timer = setInterval(() => {
        const notes = TRACKS[current].notes;
        blip(notes[step % notes.length], ctx.currentTime + 0.02);
        step += 1;
        showTime();
      }, beat * 1000);
      player.classList.add(P + '__player--playing');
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
    document.addEventListener('visibilitychange', () => { if (document.hidden && timer) stop(); });

    // Drag the player by its stripy bar, kept inside the page shell.
    if (!grip) return;
    let x = 0;
    let y = 0;
    let fromX = 0;
    let fromY = 0;
    let baseX = 0;
    let baseY = 0;
    let dragging = false;

    const apply = () => {
      player.style.setProperty('--ik-x', x + 'px');
      player.style.setProperty('--ik-y', y + 'px');
    };

    const clamp = () => {
      const shell = root.getBoundingClientRect();
      const box = player.getBoundingClientRect();
      const left = box.left - x;
      const top = box.top - y;
      x = Math.min(Math.max(x, shell.left - left), shell.right - box.width - left);
      y = Math.min(Math.max(y, shell.top - top), shell.bottom - box.height - top);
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
