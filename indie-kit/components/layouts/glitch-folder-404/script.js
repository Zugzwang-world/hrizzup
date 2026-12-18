(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';

  // Each "face page": eyes, mouth path, caption.
  const FACES = [
    { eyes: [[38, 44, 5], [62, 44, 5]], mouth: 'M38 64q12 6 24 0', cap: 'face_01: mild confusion, 12 kb' },
    { eyes: [[38, 44, 7], [62, 44, 3]], mouth: 'M36 66q14 -10 28 0', cap: 'face_02: smug about it, 9 kb' },
    { eyes: [[38, 46, 3], [62, 46, 3]], mouth: 'M42 64h16', cap: 'face_03: has seen things, 14 kb' },
    { eyes: [[36, 42, 6], [64, 42, 6]], mouth: 'M40 62q10 12 20 0z', cap: 'face_04: surprised to see you, 11 kb' },
    { eyes: [[30, 40, 4], [68, 52, 6]], mouth: 'M34 70l8-8 8 8 8-8 8 8', cap: 'face_??: could not be read. try again later.' }
  ];

  document.querySelectorAll('.ik-glitch-folder-404').forEach((root) => {
    const files = [...root.querySelectorAll('.ik-glitch-folder-404__file')];
    const eyes = root.querySelector('.ik-glitch-folder-404__eyes');
    const mouth = root.querySelector('.ik-glitch-folder-404__mouth');
    const cap = root.querySelector('.ik-glitch-folder-404__cap');

    const show = (n) => {
      const face = FACES[n];
      files.forEach((f, i) => f.setAttribute('aria-selected', String(i === n)));
      eyes.textContent = '';
      face.eyes.forEach(([x, y, r]) => {
        const c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', x);
        c.setAttribute('cy', y);
        c.setAttribute('r', r);
        c.setAttribute('fill', '#14081f');
        eyes.appendChild(c);
      });
      mouth.setAttribute('d', face.mouth);
      cap.textContent = face.cap;
    };

    files.forEach((f, i) => {
      f.addEventListener('click', () => show(i));
      f.addEventListener('keydown', (ev) => {
        const step = ev.key === 'ArrowDown' ? 1 : ev.key === 'ArrowUp' ? -1 : 0;
        if (!step) return;
        ev.preventDefault();
        const next = (i + step + files.length) % files.length;
        files[next].focus();
        show(next);
      });
    });
    root.querySelectorAll('a[href="#"]').forEach((a) => a.addEventListener('click', (ev) => ev.preventDefault()));
    show(0);
  });
})();
