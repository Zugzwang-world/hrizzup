(() => {
  'use strict';

  const ROOT = '.ik-pond-creature-maker';
  const HOP = 'ik-pond-creature-maker--hop';
  const KEY = 'ik:pond-creature-maker';
  const reduceMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

  const LIKES = [
    'warm puddles and cold soup',
    'being carried in a teacup',
    'the sound of rain on a tin roof',
    'collecting very small pebbles',
    'naps in the shallow end',
    'staring at ducks with great respect'
  ];

  document.querySelectorAll(ROOT).forEach((root) => {
    const form = root.querySelector(ROOT + '__controls');
    const result = root.querySelector(ROOT + '__result');
    const creature = root.querySelector(ROOT + '__creature');
    if (!form || !result) return;

    const read = (name) => {
      const el = form.querySelector('input[name="ikpcm-' + name + '"]:checked');
      return el ? el.value : '';
    };

    const apply = () => {
      root.setAttribute('data-ik-colour', read('colour') || '1');
      root.setAttribute('data-ik-head', read('head') || 'leaf');
      root.setAttribute('data-ik-face', read('face') || 'round');
    };

    // Restore the last hatched puddling, if any.
    try {
      const saved = JSON.parse(window.localStorage.getItem(KEY) || 'null');
      if (saved && typeof saved === 'object') {
        ['colour', 'head', 'face'].forEach((name) => {
          const el = form.querySelector('input[name="ikpcm-' + name + '"][value="' + String(saved[name]).replace(/[^a-z0-9]/gi, '') + '"]');
          if (el) el.checked = true;
        });
        if (typeof saved.name === 'string') form.elements['ikpcm-name'].value = saved.name.slice(0, 16);
      }
    } catch (err) {
      /* storage unavailable: start fresh */
    }
    apply();

    form.addEventListener('change', apply);

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      apply();
      const raw = (form.elements['ikpcm-name'].value || '').trim().slice(0, 16);
      const name = raw || 'little nobody';
      const like = LIKES[Math.floor(Math.random() * LIKES.length)];
      result.textContent = 'splash! ' + name + ' hatched and already loves ' + like + '.';

      try {
        window.localStorage.setItem(KEY, JSON.stringify({
          colour: read('colour'), head: read('head'), face: read('face'), name: raw
        }));
      } catch (err) {
        /* not saved; still hatched */
      }

      if (creature && !reduceMotion.matches) {
        root.classList.remove(HOP);
        void root.offsetWidth;
        root.classList.add(HOP);
      }
    });

    root.addEventListener('animationend', () => root.classList.remove(HOP));
  });
})();
