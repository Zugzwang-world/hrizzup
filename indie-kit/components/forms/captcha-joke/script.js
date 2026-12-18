(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Tile puzzles: each glyph is tagged with what it is "really" about.
  const PUZZLES = [
    {
      kind: 'tiles',
      prompt: 'Select every square that holds something you could drink from',
      tiles: [['\u2615', 1], ['\u2602', 0], ['\u2702', 0], ['\u2603', 0], ['\u2615', 1], ['\u2693', 0], ['\u266B', 0], ['\u2708', 0], ['\u2618', 0]],
      win: 'Correct. Two cups. Gnome 47 is impressed.',
      lose: 'Nope. A robot would count the umbrella.'
    },
    {
      kind: 'tiles',
      prompt: 'Select every square that makes a noise',
      tiles: [['\u266B', 1], ['\u2702', 0], ['\u2618', 0], ['\u2615', 0], ['\u266A', 1], ['\u2603', 0], ['\u2693', 0], ['\u266B', 1], ['\u2602', 0]],
      win: 'Three noisy squares, zero robots. Welcome.',
      lose: 'Hmm. Listen harder. The scissors are not that loud.'
    },
    {
      kind: 'choice',
      prompt: 'How many legs does a typical cat have?',
      choices: [['4', 'Four.', 0], ['sit', 'It depends on whether the cat is sitting on them.', 1], ['3', 'Three, and a mystery.', 1], ['nan', 'ERROR: CAT NOT FOUND', 0]],
      win: 'A human answer. Robots always say the number.',
      lose: 'Too accurate. Suspiciously accurate.'
    }
  ];

  document.querySelectorAll('.ik-captcha-joke').forEach((root, inst) => {
    const box = root.querySelector('.ik-captcha-joke__box');
    const panel = root.querySelector('.ik-captcha-joke__panel');
    const prompt = root.querySelector('.ik-captcha-joke__prompt');
    const tiles = root.querySelector('.ik-captcha-joke__tiles');
    const choices = root.querySelector('.ik-captcha-joke__choices');
    const msg = root.querySelector('.ik-captcha-joke__msg');
    const lab = root.querySelector('.ik-captcha-joke__lab');
    let n = -1;
    let puzzle = null;

    const say = (text, cls) => { msg.textContent = text; msg.className = `ik-captcha-joke__msg${cls ? ` ${cls}` : ''}`; };

    const load = () => {
      n = (n + 1) % PUZZLES.length;
      puzzle = PUZZLES[n];
      prompt.textContent = puzzle.prompt;
      tiles.textContent = '';
      choices.textContent = '';
      tiles.hidden = puzzle.kind !== 'tiles';
      choices.hidden = puzzle.kind !== 'choice';
      say('');
      if (puzzle.kind === 'tiles') {
        puzzle.tiles.forEach(([glyph], i) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'ik-captcha-joke__tile';
          b.textContent = glyph;
          b.setAttribute('aria-pressed', 'false');
          b.setAttribute('aria-label', `Square ${i + 1}`);
          b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'));
          tiles.appendChild(b);
        });
      } else {
        puzzle.choices.forEach(([val, label], i) => {
          const l = document.createElement('label');
          l.className = 'ik-captcha-joke__choice';
          const r = document.createElement('input');
          r.type = 'radio';
          r.name = `cj-choice-${inst}`;
          r.value = val;
          r.id = `cj-choice-${inst}-${i}`;
          l.append(r, document.createTextNode(label));
          choices.appendChild(l);
        });
      }
    };

    const pass = () => {
      box.setAttribute('aria-checked', 'true');
      lab.textContent = 'Verified human. Beep. I mean, hello!';
      panel.hidden = true;
      box.disabled = true;
    };

    box.addEventListener('click', () => {
      if (box.getAttribute('aria-checked') === 'true') return;
      panel.hidden = !panel.hidden;
      if (!panel.hidden && !puzzle) load();
    });
    if (root.hasAttribute('data-ik-open')) { panel.hidden = false; load(); }
    root.querySelector('[data-ik-new]').addEventListener('click', load);
    root.querySelector('[data-ik-verify]').addEventListener('click', () => {
      let ok;
      if (puzzle.kind === 'tiles') {
        const pressed = [...tiles.children].map((t) => t.getAttribute('aria-pressed') === 'true');
        ok = puzzle.tiles.every(([, want], i) => Boolean(want) === pressed[i]);
      } else {
        const sel = choices.querySelector('input:checked');
        const hit = sel && puzzle.choices.find((c) => c[0] === sel.value);
        ok = Boolean(hit && hit[2]);
      }
      if (ok) {
        say(puzzle.win, 'is-good');
        setTimeout(pass, reduced.matches ? 400 : 1100);
      } else {
        say(puzzle.lose, 'is-bad');
        root.classList.remove('is-shake');
        void root.offsetWidth;
        root.classList.add('is-shake');
      }
    });
  });
})();
