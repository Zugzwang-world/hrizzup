(() => {
  'use strict';
  const lines = [
    'the stairs go down further than they go up.',
    'someone left the lantern on for you.',
    'the water at the bottom is only sleeping.',
    'nothing here is lost, only resting.',
    'count the stones on the way; they count you back.'
  ];
  const base = 'ik-misty-lone-enter-splash';
  document.querySelectorAll('.' + base).forEach((root) => {
    const link = root.querySelector('.' + base + '__enter a');
    const whisper = root.querySelector('.' + base + '__whisper');
    const more = root.querySelector('.' + base + '__more');
    const lamp = root.querySelector('.' + base + '__switch');
    const lampNote = root.querySelector('.' + base + '__lampnote');
    let i = 0;
    const next = () => {
      if (!whisper) return;
      i = (i + 1) % lines.length;
      whisper.textContent = lines[i];
    };
    if (link) {
      link.addEventListener('mouseenter', next);
      link.addEventListener('focus', next);
    }
    if (more) more.addEventListener('click', next);
    if (lamp) {
      lamp.addEventListener('click', () => {
        const out = lamp.getAttribute('aria-pressed') !== 'true';
        lamp.setAttribute('aria-pressed', String(out));
        lamp.textContent = out ? 'light them again' : 'put the lights out';
        root.classList.toggle(base + '--lights-out', out);
        if (lampNote) lampNote.textContent = out ? 'only the lantern now. mind the rope.' : 'the lantern keeps burning either way';
      });
    }
  });
})();
