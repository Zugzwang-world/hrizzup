(() => {
  'use strict';
  const KEY = 'ik:shrine-subsite-nav';

  document.querySelectorAll('.ik-shrine-subsite-nav').forEach((root) => {
    const picks = Array.from(root.querySelectorAll('.ik-shrine-subsite-nav__pick'));
    const glyph = root.querySelector('.ik-shrine-subsite-nav__glyph-big');
    const name = root.querySelector('.ik-shrine-subsite-nav__name');
    const blurb = root.querySelector('.ik-shrine-subsite-nav__blurb');
    const rooms = root.querySelector('.ik-shrine-subsite-nav__rooms');
    const tended = root.querySelector('.ik-shrine-subsite-nav__tended');
    if (!picks.length || !name || !blurb) return;

    const show = (btn, save) => {
      picks.forEach((p) => {
        if (p === btn) p.setAttribute('aria-current', 'true');
        else p.removeAttribute('aria-current');
      });
      root.style.setProperty('--ik-hue', btn.dataset.ikHue);
      if (glyph) glyph.textContent = btn.dataset.ikGlyph;
      name.textContent = btn.dataset.ikName;
      blurb.textContent = btn.dataset.ikBlurb;
      if (rooms && btn.dataset.ikRooms) {
        rooms.replaceChildren(...btn.dataset.ikRooms.split('|').map((label) => {
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.className = 'ik-shrine-subsite-nav__room';
          a.href = '#';
          a.textContent = label;
          li.append(a);
          return li;
        }));
      }
      if (tended && btn.dataset.ikTended) tended.textContent = btn.dataset.ikTended;
      if (save) {
        try { localStorage.setItem(KEY, btn.dataset.ikName); } catch (err) { /* ignore */ }
      }
    };

    picks.forEach((p) => p.addEventListener('click', () => show(p, true)));

    let start = picks[0];
    try {
      const saved = localStorage.getItem(KEY);
      const found = picks.find((p) => p.dataset.ikName === saved);
      if (found) start = found;
    } catch (err) { /* ignore */ }
    show(start, false);
  });
})();
