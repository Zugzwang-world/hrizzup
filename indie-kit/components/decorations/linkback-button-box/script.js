(() => {
  'use strict';
  const P = 'ik-linkback-button-box';
  const KEY = 'ik:linkback-button-box';

  document.querySelectorAll('.' + P).forEach((root) => {
    const $ = (s) => root.querySelector('.' + P + '__' + s);
    const zooms = [...root.querySelectorAll('[data-zoom]')];
    const code = $('code');
    const msg = $('msg');
    const pause = $('pause');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const fit = () => {
      // Never let the scaled button spill past the box on narrow screens.
      const room = $('stage').clientWidth - 16;
      return Math.max(1, Math.min(Number(root.dataset.zoom) || 3, Math.floor(room / 88) || 1));
    };
    const setZoom = (z) => {
      root.dataset.zoom = String(z);
      root.style.setProperty('--ik-zoom', String(fit()));
      zooms.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.zoom) === z)));
      $('zoomtext').textContent = `${fit()}x`;
    };
    const setFrozen = (on) => {
      root.classList.toggle('is-frozen', on);
      pause.setAttribute('aria-pressed', String(on));
      try { localStorage.setItem(KEY + ':frozen', on ? '1' : '0'); } catch (e) { /* ignore */ }
    };

    zooms.forEach((b) => b.addEventListener('click', () => setZoom(Number(b.dataset.zoom))));
    pause.addEventListener('click', () => setFrozen(!root.classList.contains('is-frozen')));
    window.addEventListener('resize', () => setZoom(Number(root.dataset.zoom) || 3));

    $('copy').addEventListener('click', () => {
      const text = code.value;
      const done = (ok) => { msg.textContent = ok ? 'copied! thank you :)' : 'press Ctrl+C to copy the selected code'; };
      code.focus();
      code.select();
      try {
        navigator.clipboard.writeText(text).then(() => done(true), () => done(false));
      } catch (e) { done(false); }
    });
    code.addEventListener('focus', () => code.select());

    let frozen = reduce;
    try { if (localStorage.getItem(KEY + ':frozen') === '1') frozen = true; } catch (e) { /* ignore */ }
    setFrozen(frozen);
    setZoom(Number(root.dataset.zoom) || 3);
  });
})();
