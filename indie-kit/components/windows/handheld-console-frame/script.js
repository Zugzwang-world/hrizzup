(() => {
  'use strict';
  const KEY = 'ik:handheld-console-frame:palette';

  document.querySelectorAll('.ik-handheld-console-frame').forEach((root) => {
    const screen = root.querySelector('[data-ik-screen]');
    const pages = [...root.querySelectorAll('[data-ik-page]')];
    const pager = root.querySelector('[data-ik-pager]');
    const pname = root.querySelector('[data-ik-pname]');
    if (!screen || !pages.length) return;
    const palettes = 4;
    let page = 0;

    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (saved >= 0 && saved < palettes) root.dataset.ikPalette = String(saved);
    } catch (err) { /* private mode: keep the default tint */ }

    const showPage = (n) => {
      page = (n + pages.length) % pages.length;
      pages.forEach((p, i) => { p.hidden = i !== page; });
      screen.scrollTop = 0;
      if (pager) pager.textContent = `${page + 1}/${pages.length}`;
      if (pname) pname.textContent = pages[page].dataset.ikPage;
    };

    const press = (k) => {
      const step = Math.round(screen.clientHeight * 0.6);
      if (k === 'up') screen.scrollBy({ top: -step });
      else if (k === 'down') screen.scrollBy({ top: step });
      else if (k === 'right' || k === 'a') showPage(page + 1);
      else if (k === 'left' || k === 'b') showPage(page - 1);
      else if (k === 'start') showPage(0);
      else if (k === 'select') {
        const next = ((parseInt(root.dataset.ikPalette, 10) || 0) + 1) % palettes;
        root.dataset.ikPalette = String(next);
        try { localStorage.setItem(KEY, String(next)); } catch (err) { /* ignore */ }
      }
    };

    root.querySelectorAll('[data-ik-key]').forEach((b) => b.addEventListener('click', () => press(b.dataset.ikKey)));

    // Keys while the screen has focus: arrows scroll or turn pages, Z/X are A/B.
    screen.addEventListener('keydown', (e) => {
      const map = { ArrowRight: 'right', ArrowLeft: 'left', z: 'a', Z: 'a', x: 'b', X: 'b', Enter: 'start' };
      if (map[e.key]) { e.preventDefault(); press(map[e.key]); }
    });
    showPage(0);
  });
})();
