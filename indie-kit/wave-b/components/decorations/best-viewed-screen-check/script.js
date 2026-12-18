(() => {
  'use strict';

  const SLUG = 'ik-best-viewed-screen-check';
  const MOODS = ['roomy', 'close', 'phone', 'squished'];

  const verdictFor = (w, h, tw, th) => {
    if (w < 600) return ['phone', 'phone spotted. it works, I promise.'];
    if (w >= tw && h >= th) return ['roomy', 'roomier than mine. show-off.'];
    if (w >= tw * 0.85) return ['close', 'close enough. carry on.'];
    return ['squished', 'a bit squished, but it will cope.'];
  };

  document.querySelectorAll('.' + SLUG).forEach((root) => {
    const size = root.querySelector('.' + SLUG + '__size');
    const verdict = root.querySelector('.' + SLUG + '__verdict');
    const tw = parseInt(root.getAttribute('data-ik-width'), 10) || 1366;
    const th = parseInt(root.getAttribute('data-ik-height'), 10) || 768;
    let mood = '';
    let queued = false;

    const measure = () => {
      queued = false;
      const w = Math.round(window.innerWidth);
      const h = Math.round(window.innerHeight);
      if (size) size.textContent = w + '\u00d7' + h;
      const [next, words] = verdictFor(w, h, tw, th);
      if (next !== mood) {
        mood = next;
        MOODS.forEach((m) => root.classList.toggle(SLUG + '--' + m, m === next));
        if (verdict) verdict.textContent = words;
      }
    };

    window.addEventListener('resize', () => {
      if (queued) return;
      queued = true;
      window.setTimeout(measure, 150);
    });
    measure();
  });
})();
