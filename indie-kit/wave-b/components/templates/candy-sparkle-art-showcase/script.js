(() => {
  'use strict';

  const R = 'ik-candy-sparkle-art-showcase';
  const SETTINGS_KEY = 'ik:candy-sparkle-art-showcase:settings';
  const SPRINKLE_KEY = 'ik:candy-sparkle-art-showcase:sprinkles';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const LOCK_LINES = [
    'Nope! This room opens when the comet comes back around.',
    'Still locked. The key is somewhere in the gumdrop jar.',
    'Knock knock. Pomme says: not yet!',
    'Fine, one hint: it has something to do with the upside-down bakery.'
  ];

  const store = {
    get(key) {
      try { return window.localStorage.getItem(key); } catch (e) { return null; }
    },
    set(key, value) {
      try { window.localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ }
    }
  };

  const replay = (el, cls) => {
    if (!el || reduce.matches) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  };

  document.querySelectorAll('.ik-candy-sparkle-art-showcase').forEach((root) => {
    const q = (part) => root.querySelector('.' + R + '__' + part);

    /* featured piece and series strip */
    const frame = q('frame');
    const art = q('art');
    const title = q('piece-title');
    const note = q('piece-note');
    const thumbs = Array.from(root.querySelectorAll('.' + R + '__thumb'));
    let current = Math.min(thumbs.length, Math.max(1, parseInt(root.dataset.ikStart, 10) || thumbs.length)) - 1;

    const show = (index, animate) => {
      if (!frame || !thumbs.length) return;
      current = (index + thumbs.length) % thumbs.length;
      const pick = thumbs[current];
      frame.dataset.piece = pick.dataset.ikPiece || String(current + 1);
      if (title) title.textContent = pick.dataset.ikTitle || '';
      if (note) note.textContent = pick.dataset.ikNote || '';
      thumbs.forEach((b, n) => b.setAttribute('aria-pressed', n === current ? 'true' : 'false'));
      if (animate) replay(art, R + '__art--pop');
    };

    thumbs.forEach((b, n) => b.addEventListener('click', () => show(n, true)));
    root.querySelectorAll('.' + R + '__step').forEach((b) => {
      b.addEventListener('click', () => show(current + (parseInt(b.dataset.ikStep, 10) || 1), true));
    });
    if (art) art.addEventListener('animationend', () => art.classList.remove(R + '__art--pop'));
    show(current, false);

    /* locked nav item */
    const locked = q('locked');
    const lockMsg = q('locked-msg');
    let knocks = 0;
    if (locked) {
      locked.addEventListener('click', () => {
        if (lockMsg) lockMsg.textContent = LOCK_LINES[knocks % LOCK_LINES.length];
        knocks += 1;
        replay(locked, R + '__locked--shake');
      });
      locked.addEventListener('animationend', () => locked.classList.remove(R + '__locked--shake'));
    }

    /* quick settings */
    let saved = {};
    try { saved = JSON.parse(store.get(SETTINGS_KEY) || '{}') || {}; } catch (e) { saved = {}; }
    const apply = (name, on) => {
      if (name === 'sparkle') root.classList.toggle(R + '--no-sparkle', !on);
      if (name === 'night') root.classList.toggle(R + '--night', on);
    };
    root.querySelectorAll('[data-ik-setting]').forEach((input) => {
      const name = input.dataset.ikSetting;
      if (typeof saved[name] === 'boolean') input.checked = saved[name];
      apply(name, input.checked);
      input.addEventListener('change', () => {
        saved[name] = input.checked;
        apply(name, input.checked);
        store.set(SETTINGS_KEY, JSON.stringify(saved));
      });
    });

    /* sprinkle counter */
    const sprinkle = q('sprinkle');
    const count = q('count');
    let tossed = parseInt(store.get(SPRINKLE_KEY), 10) || 0;
    if (count) count.textContent = String(tossed);
    if (sprinkle) {
      sprinkle.addEventListener('click', () => {
        tossed += 1;
        if (count) count.textContent = String(tossed);
        store.set(SPRINKLE_KEY, String(tossed));
      });
    }
  });
})();
