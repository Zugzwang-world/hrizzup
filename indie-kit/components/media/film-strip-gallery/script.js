(() => {
  'use strict';
  const P = 'ik-film-strip-gallery';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.' + P).forEach((root) => {
    const print = root.querySelector('.' + P + '__print');
    const cap = root.querySelector('.' + P + '__cap');
    const strip = root.querySelector('.' + P + '__strip');
    const mono = root.querySelector('.' + P + '__mono');
    const frames = [...root.querySelectorAll('.' + P + '__frame')];
    if (!print || !strip || !frames.length) return;

    const select = (btn, scroll) => {
      frames.forEach((f) => f.removeAttribute('aria-current'));
      btn.setAttribute('aria-current', 'true');
      const art = btn.querySelector('svg');
      print.textContent = '';
      const copy = art.cloneNode(true);
      print.appendChild(copy);
      cap.textContent = btn.dataset.caption || '';
      if (scroll) btn.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce.matches ? 'auto' : 'smooth' });
    };

    frames.forEach((f) => f.addEventListener('click', () => select(f, false)));

    root.querySelectorAll('.' + P + '__arrow').forEach((a) => {
      a.addEventListener('click', () => {
        strip.scrollBy({ left: Number(a.dataset.dir) * strip.clientWidth * 0.7, behavior: reduce.matches ? 'auto' : 'smooth' });
      });
    });

    root.addEventListener('keydown', (e) => {
      const i = frames.indexOf(document.activeElement);
      if (i < 0 || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
      const next = frames[Math.max(0, Math.min(frames.length - 1, i + (e.key === 'ArrowRight' ? 1 : -1)))];
      e.preventDefault();
      next.focus();
      select(next, true);
    });

    if (mono) {
      mono.addEventListener('click', () => {
        const on = mono.getAttribute('aria-pressed') !== 'true';
        mono.setAttribute('aria-pressed', String(on));
        root.classList.toggle(P + '--mono', on);
      });
    }

    select(frames[0], false);
  });
})();
