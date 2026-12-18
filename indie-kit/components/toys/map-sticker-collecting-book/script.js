(() => {
  'use strict';
  const ICONS = ['🦆', '🪁', '🏮', '⛵', '🌲', '🌙'];
  const KEY = 'ik:map-sticker-collecting-book';
  document.querySelectorAll('.ik-map-sticker-collecting-book').forEach((root) => {
    const pins = root.querySelectorAll('.ik-map-sticker-collecting-book__pin');
    const list = root.querySelector('.ik-map-sticker-collecting-book__slots');
    const count = root.querySelector('.ik-map-sticker-collecting-book__count');
    const finishBtns = root.querySelectorAll('[data-finish]');
    let state = { got: ICONS.map(() => ''), finish: root.dataset.ikFinish || 'glossy' };
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.got) && s.got.length === ICONS.length) state = s; } catch (e) { /* ignore */ }
    pins.forEach((p) => { p.style.setProperty('--ik-x', p.dataset.x); p.style.setProperty('--ik-y', p.dataset.y); });
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } };
    const draw = () => {
      list.textContent = '';
      state.got.forEach((f, i) => {
        const li = document.createElement('li');
        if (f) { li.dataset.got = '1'; li.dataset.finish = f; li.textContent = ICONS[i]; li.setAttribute('aria-label', pins[i].textContent + ' sticker, ' + f); } else { li.setAttribute('aria-label', 'empty slot'); }
        list.appendChild(li);
        pins[i].dataset.got = f ? '1' : '0';
      });
      const n = state.got.filter(Boolean).length;
      count.textContent = n === ICONS.length ? 'Book full! Great trip.' : n + ' of ' + ICONS.length + ' stickers';
      finishBtns.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.finish === state.finish)));
    };
    pins.forEach((p, i) => p.addEventListener('click', () => { if (!state.got[i]) { state.got[i] = state.finish; save(); draw(); } }));
    finishBtns.forEach((b) => b.addEventListener('click', () => { state.finish = b.dataset.finish; save(); draw(); }));
    root.querySelector('.ik-map-sticker-collecting-book__reset').addEventListener('click', () => { state.got = ICONS.map(() => ''); save(); draw(); });
    draw();
  });
})();
