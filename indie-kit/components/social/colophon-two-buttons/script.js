(() => {
  'use strict';
  const KEY = 'ik:colophon-two-buttons';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const MISSPELLINGS = [
    ['definitely', 'definately'], ['separate', 'seperate'], ['webmaster', 'webmastre'],
    ['guestbook', 'guestbok'], ['tomorrow', 'tommorow'], ['colour', 'colur'], ['teh', 'the'],
    ['neighbour', 'nieghbour'], ['accommodate', 'acommodate'],
  ];
  const STEPS = [
    ['reading 42 text files', 12], ['squashing 9 images', 31], ['linking the webring', 6],
    ['writing 42 pages', 18], ['done. 0 errors, 1 mood', 3],
  ];

  document.querySelectorAll('.ik-colophon-two-buttons').forEach((root) => {
    const log = root.querySelector('.ik-colophon-two-buttons__log');
    const count = root.querySelector('[data-ik-count]');
    const oops = root.querySelector('[data-ik-oops]');
    const buildBtn = root.querySelector('[data-ik-action="build"]');
    const typoBtn = root.querySelector('[data-ik-action="typo"]');
    let typos = parseInt(root.dataset.ikTypos, 10) || 0;
    let busy = false;

    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved)) typos = saved;
    } catch (err) { /* private mode: start from the data attribute */ }
    if (count) count.textContent = String(typos);

    if (typoBtn) {
      typoBtn.addEventListener('click', () => {
        typos += 1;
        const [right, wrong] = MISSPELLINGS[typos % MISSPELLINGS.length];
        count.textContent = String(typos);
        oops.textContent = '';
        const bad = document.createElement('s');
        bad.textContent = wrong;
        oops.append('found one: ', bad, ' (meant "' + right + '"). leaving it in.');
        try { localStorage.setItem(KEY, String(typos)); } catch (err) { /* ignore */ }
      });
    }

    if (buildBtn && log) {
      buildBtn.addEventListener('click', () => {
        if (busy) return;
        busy = true;
        buildBtn.disabled = true;
        log.textContent = '$ pebble build';
        let i = 0;
        const next = () => {
          const [text, ms] = STEPS[i];
          log.textContent += '\n  ' + text + (i < STEPS.length - 1 ? '... ' + ms + 'ms' : '');
          log.scrollTop = log.scrollHeight;
          i += 1;
          if (i < STEPS.length) {
            setTimeout(next, reduce.matches ? 0 : 420);
          } else {
            busy = false;
            buildBtn.disabled = false;
          }
        };
        next();
      });
    }
  });
})();
