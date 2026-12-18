(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-cursor-cat-splash-joke-buttons').forEach((root) => {
    const cat = root.querySelector('.ik-cursor-cat-splash-joke-buttons__cat');
    const sw = root.querySelector('.ik-cursor-cat-splash-joke-buttons__catswitch');
    const joke = root.querySelector('.ik-cursor-cat-splash-joke-buttons__joke');
    const face = root.querySelector('.ik-cursor-cat-splash-joke-buttons__face');
    const text = root.querySelector('.ik-cursor-cat-splash-joke-buttons__badge-text');
    const idle = joke ? joke.textContent : '';

    // Joke line follows hover or focus on any badge.
    root.querySelectorAll('.ik-cursor-cat-splash-joke-buttons__btn').forEach((b) => {
      const show = () => { if (joke) joke.textContent = b.getAttribute('title') || idle; };
      const hide = () => { if (joke) joke.textContent = idle; };
      b.addEventListener('mouseenter', show);
      b.addEventListener('focus', show);
      b.addEventListener('mouseleave', hide);
      b.addEventListener('blur', hide);
      b.addEventListener('click', (e) => e.preventDefault());
    });

    // Mood picker.
    const moods = root.querySelectorAll('.ik-cursor-cat-splash-joke-buttons__moods button');
    moods.forEach((m) => m.addEventListener('click', () => {
      moods.forEach((o) => o.setAttribute('aria-pressed', String(o === m)));
      if (face) face.textContent = m.dataset.face;
      if (text) text.textContent = m.dataset.text;
    }));

    root.querySelectorAll('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));

    if (!cat) return;
    let x = 60, y = 90, tx = 60, ty = 90, raf = 0, last = 0, awake = true;
    const setCat = () => {
      cat.style.setProperty('--ik-x', x.toFixed(1) + 'px');
      cat.style.setProperty('--ik-y', y.toFixed(1) + 'px');
    };
    const tick = (t) => {
      raf = 0;
      if (!awake) return;
      const dx = tx - x, dy = ty - y;
      const dist = Math.hypot(dx, dy);
      if (dist > 36) {
        const k = reduce.matches ? 1 : 0.07;
        x += dx * k; y += dy * k;
        cat.classList.toggle('ik-cursor-cat-splash-joke-buttons__cat--flip', dx < 0);
        cat.classList.remove('ik-cursor-cat-splash-joke-buttons__cat--asleep');
        setCat();
        raf = requestAnimationFrame(tick);
      } else {
        cat.classList.add('ik-cursor-cat-splash-joke-buttons__cat--asleep');
      }
      last = t;
    };
    const wake = () => { if (awake && !raf && !document.hidden) raf = requestAnimationFrame(tick); };
    const aim = (e) => { tx = e.clientX + 28; ty = e.clientY + 24; wake(); };
    window.addEventListener('pointermove', aim, { passive: true });
    window.addEventListener('pointerdown', aim, { passive: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; } else wake(); });
    setCat();
    cat.classList.add('ik-cursor-cat-splash-joke-buttons__cat--asleep');

    // Keyboard users: the cat hops to whatever has focus.
    root.addEventListener('focusin', (e) => {
      const r = e.target.getBoundingClientRect();
      tx = r.right + 24; ty = r.top + r.height / 2; wake();
    });

    if (sw) sw.addEventListener('click', () => {
      awake = sw.getAttribute('aria-pressed') !== 'true';
      sw.setAttribute('aria-pressed', String(awake));
      sw.textContent = awake ? 'send the cat to bed' : 'wake the cat';
      root.dataset.ikCat = awake ? 'on' : 'off';
      if (awake) wake();
    });
  });
})();
