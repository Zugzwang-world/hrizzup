(() => {
  'use strict';
  const KEY = 'ik:mood-pixel-sprite-indicator';

  // 14 x 11 body, '.' empty, o outline, b body, h highlight.
  const BODY = [
    '....oooooo....',
    '..oobbbbbboo..',
    '.obbhhbbbbbbo.',
    '.obhhbbbbbbbo.',
    'obbbbbbbbbbbbo',
    'obbbbbbbbbbbbo',
    'obbbbbbbbbbbbo',
    'obbbbbbbbbbbbo',
    '.obbbbbbbbbbo.',
    '.obbbbbbbbbbo.',
    '..oooooooooo..'
  ];

  // Feature pixels per mood and frame: [x, y, colour key]. e eye, m mouth, c cheek, x extra, s shade
  const MOODS = {
    happy: {
      label: 'happy', note: 'The bread rose properly for once.', stamp: 'updated 4 min ago',
      frames: [
        [[4, 5, 'e'], [3, 6, 'e'], [5, 6, 'e'], [9, 5, 'e'], [8, 6, 'e'], [10, 6, 'e'], [5, 7, 'm'], [8, 7, 'm'], [6, 8, 'm'], [7, 8, 'm'], [2, 7, 'c'], [11, 7, 'c']],
        [[4, 5, 'e'], [3, 6, 'e'], [5, 6, 'e'], [9, 5, 'e'], [8, 6, 'e'], [10, 6, 'e'], [5, 7, 'm'], [8, 7, 'm'], [6, 8, 'm'], [7, 8, 'm'], [2, 7, 'c'], [11, 7, 'c'], [13, 2, 'x'], [14, 1, 'x'], [13, 0, 'x'], [12, 1, 'x'], [1, 3, 'x'], [0, 2, 'x']]
      ]
    },
    sleepy: {
      label: 'sleepy', note: 'Up since the foxes stopped yelling.', stamp: 'updated 1 hr ago',
      frames: [
        [[3, 6, 'e'], [4, 6, 'e'], [5, 6, 'e'], [8, 6, 'e'], [9, 6, 'e'], [10, 6, 'e'], [6, 8, 'm'], [7, 8, 'm'], [6, 9, 'm'], [7, 9, 'm'], [12, 2, 'x'], [13, 2, 'x'], [13, 3, 'x'], [12, 4, 'x'], [13, 4, 'x']],
        [[3, 6, 'e'], [4, 6, 'e'], [5, 6, 'e'], [8, 6, 'e'], [9, 6, 'e'], [10, 6, 'e'], [6, 8, 'm'], [7, 8, 'm'], [12, 0, 'x'], [13, 0, 'x'], [13, 1, 'x'], [12, 2, 'x'], [13, 2, 'x'], [14, 4, 'x']]
      ]
    },
    busy: {
      label: 'busy', note: 'Deep in a spreadsheet. Back soon-ish.', stamp: 'updated 12 min ago',
      frames: [
        [[3, 4, 'e'], [4, 4, 'e'], [5, 4, 'e'], [8, 4, 'e'], [9, 4, 'e'], [10, 4, 'e'], [4, 6, 'e'], [4, 7, 'e'], [9, 6, 'e'], [9, 7, 'e'], [6, 8, 'm'], [7, 8, 'm']],
        [[3, 4, 'e'], [4, 4, 'e'], [5, 4, 'e'], [8, 4, 'e'], [9, 4, 'e'], [10, 4, 'e'], [4, 6, 'e'], [4, 7, 'e'], [9, 6, 'e'], [9, 7, 'e'], [6, 8, 'm'], [7, 8, 'm'], [13, 3, 'x'], [13, 4, 'x'], [12, 4, 'x']]
      ]
    },
    grumpy: {
      label: 'grumpy', note: 'Someone moved my mug. I know who.', stamp: 'updated just now',
      frames: [
        [[3, 4, 'e'], [4, 5, 'e'], [5, 5, 'e'], [10, 4, 'e'], [9, 5, 'e'], [8, 5, 'e'], [4, 6, 'e'], [9, 6, 'e'], [5, 8, 'm'], [6, 7, 'm'], [7, 7, 'm'], [8, 8, 'm']],
        [[3, 4, 'e'], [4, 5, 'e'], [5, 5, 'e'], [10, 4, 'e'], [9, 5, 'e'], [8, 5, 'e'], [4, 6, 'e'], [9, 6, 'e'], [5, 8, 'm'], [6, 7, 'm'], [7, 7, 'm'], [8, 8, 'm'], [0, 1, 'x'], [1, 0, 'x'], [1, 1, 'x'], [13, 1, 'x'], [12, 0, 'x'], [12, 1, 'x']]
      ]
    }
  };

  document.querySelectorAll('.ik-mood-pixel-sprite-indicator').forEach((root) => {
    const canvas = root.querySelector('.ik-mood-pixel-sprite-indicator__canvas');
    const screen = root.querySelector('.ik-mood-pixel-sprite-indicator__screen');
    const label = root.querySelector('[data-ik-label]');
    const note = root.querySelector('[data-ik-note]');
    const stamp = root.querySelector('[data-ik-stamp]');
    const chips = [...root.querySelectorAll('[data-ik-pick]')];
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let mood = root.dataset.ikMood || 'happy';
    let frame = 0;
    let timer = 0;

    try {
      const saved = localStorage.getItem(KEY);
      if (saved && MOODS[saved]) mood = saved;
    } catch (err) { /* storage off */ }

    const draw = () => {
      const cs = getComputedStyle(root);
      const col = (name) => cs.getPropertyValue(name).trim();
      const pal = {
        o: col('--ik-out'), b: col('--ik-body'), h: col('--ik-hi'),
        e: col('--ik-out'), m: col('--ik-out'), c: col('--ik-shade'), x: col('--ik-extra'), s: col('--ik-shade')
      };
      const dy = frame ? 1 : 2;
      ctx.clearRect(0, 0, 16, 15);
      // body (frame 1 stands a touch higher on little feet)
      BODY.forEach((row, y) => [...row].forEach((ch, x) => {
        if (ch === '.') return;
        ctx.fillStyle = pal[ch];
        ctx.fillRect(x + 1, y + dy + 1, 1, 1);
      }));
      // feet
      ctx.fillStyle = pal.o;
      if (frame) { ctx.fillRect(4, 13, 2, 1); ctx.fillRect(11, 13, 2, 1); }
      // shadow strip on the right side for volume
      ctx.fillStyle = pal.s;
      for (let y = 4; y < 10; y += 1) ctx.fillRect(13, y + dy, 1, 1);
      MOODS[mood].frames[frame].forEach(([x, y, k]) => {
        ctx.fillStyle = pal[k];
        ctx.fillRect(x + 1, y + dy + 1 - (k === 'x' ? dy : 0), 1, 1);
      });
    };

    const stop = () => { window.clearInterval(timer); timer = 0; };
    const run = () => {
      stop();
      if (reduce.matches || document.hidden) return;
      timer = window.setInterval(() => { frame = 1 - frame; draw(); }, 450);
    };

    const setMood = (name) => {
      mood = name;
      root.classList.remove(...Object.keys(MOODS).map((k) => `ik-mood-pixel-sprite-indicator--${k}`));
      root.classList.add(`ik-mood-pixel-sprite-indicator--${name}`);
      const m = MOODS[name];
      if (label) label.textContent = m.label;
      if (note) note.textContent = m.note;
      if (stamp) stamp.textContent = m.stamp;
      chips.forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.ikPick === name)));
      frame = 0;
      draw();
      run();
      try { localStorage.setItem(KEY, name); } catch (err) { /* ignore */ }
    };

    chips.forEach((chip) => chip.addEventListener('click', () => setMood(chip.dataset.ikPick)));
    if (screen) {
      screen.addEventListener('click', () => {
        screen.classList.remove('ik-mood-pixel-sprite-indicator__screen--hop');
        void screen.offsetWidth;
        screen.classList.add('ik-mood-pixel-sprite-indicator__screen--hop');
      });
    }
    document.addEventListener('visibilitychange', run);
    reduce.addEventListener('change', run);
    setMood(mood);
  });
})();
