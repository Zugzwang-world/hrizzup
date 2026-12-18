(() => {
  'use strict';
  const P = 'ik-slideshow-fade';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.' + P).forEach((root) => {
    const slides = [...root.querySelectorAll('.' + P + '__slide')];
    const bar = root.querySelector('.' + P + '__bar');
    const dotsWrap = root.querySelector('.' + P + '__dots');
    const toggle = root.querySelector('.' + P + '__toggle');
    const count = root.querySelector('.' + P + '__count');
    const live = root.querySelector('.' + P + '__slides');
    if (!slides.length || !bar) return;

    const interval = parseInt(root.dataset.ikInterval, 10) || 4500;
    root.style.setProperty('--ik-interval', interval + 'ms');

    let index = 0;
    let playing = !reduce.matches; // reduced motion: start paused, user advances by hand
    let hovering = false;

    const dots = slides.map((s, i) => {
      const d = document.createElement('button');
      d.type = 'button';
      d.className = P + '__dot';
      d.setAttribute('aria-label', 'Show slide ' + (i + 1));
      d.addEventListener('click', () => go(i));
      dotsWrap.appendChild(d);
      return d;
    });

    const restartBar = () => {
      root.classList.remove(P + '--run');
      if (playing) {
        void bar.offsetWidth; // restart the animation
        root.classList.add(P + '--run');
      }
    };

    const go = (i) => {
      index = (i + slides.length) % slides.length;
      slides.forEach((s, n) => {
        s.hidden = false;
        s.classList.toggle(P + '__slide--on', n === index);
        s.setAttribute('aria-hidden', String(n !== index));
      });
      dots.forEach((d, n) => d.setAttribute('aria-current', String(n === index)));
      if (count) count.textContent = (index + 1) + ' / ' + slides.length;
      restartBar();
    };

    const hold = () => root.classList.toggle(P + '--hold', hovering || document.hidden);

    const setPlaying = (on) => {
      playing = on;
      toggle.setAttribute('aria-pressed', String(!on));
      toggle.setAttribute('aria-label', on ? 'Pause slideshow' : 'Play slideshow');
      toggle.textContent = on ? '\u275A\u275A' : '\u25B6';
      live.setAttribute('aria-live', on ? 'off' : 'polite');
      restartBar();
    };

    // The progress bar's animation ends exactly when the next slide is due.
    bar.addEventListener('animationend', () => { if (playing) go(index + 1); });
    root.querySelector('[data-act="prev"]').addEventListener('click', () => go(index - 1));
    root.querySelector('[data-act="next"]').addEventListener('click', () => go(index + 1));
    toggle.addEventListener('click', () => setPlaying(!playing));
    root.addEventListener('mouseenter', () => { hovering = true; hold(); });
    root.addEventListener('mouseleave', () => { hovering = false; hold(); });
    root.addEventListener('focusin', () => { hovering = true; hold(); });
    root.addEventListener('focusout', () => { hovering = false; hold(); });
    document.addEventListener('visibilitychange', hold);

    setPlaying(playing);
    go(0);
  });
})();
