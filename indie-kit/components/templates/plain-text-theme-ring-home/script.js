(() => {
  'use strict';
  const KEY = 'ik:plain-text-theme-ring-home';
  const THEMES = [['original', 'Original'], ['night', 'Night'], ['paper', 'Paper'], ['terminal', 'Terminal']];
  const RING = ['pocket gardens', 'the slow lane', 'moss & mortar', 'tin whistle notes', 'notes on bread', 'garage radio'];
  const EMAIL = 'wren@plaintext.example';

  document.querySelectorAll('.ik-plain-text-theme-ring-home').forEach((root) => {
    /* theme switcher */
    const btn = root.querySelector('.ik-plain-text-theme-ring-home__theme');
    let ti = 0;
    const applyTheme = (i) => {
      ti = i;
      root.dataset.ikTheme = THEMES[i][0];
      if (btn) {
        btn.textContent = THEMES[i][1];
        btn.setAttribute('aria-label', 'Switch colour theme, current theme ' + THEMES[i][1]);
      }
      drawEmail();
      try { localStorage.setItem(KEY, String(i)); } catch (err) { /* private mode */ }
    };

    /* email as a picture */
    const canvas = root.querySelector('.ik-plain-text-theme-ring-home__email');
    function drawEmail() {
      if (!canvas || !canvas.getContext) return;
      const cx = canvas.getContext('2d');
      const css = getComputedStyle(root);
      cx.clearRect(0, 0, canvas.width, canvas.height);
      cx.font = 'bold 16px "Courier New", Courier, monospace';
      cx.textBaseline = 'middle';
      cx.fillStyle = css.getPropertyValue('--ik-accent').trim() || '#0033cc';
      cx.fillText(EMAIL, 2, 11);
    }

    if (btn) btn.addEventListener('click', () => applyTheme((ti + 1) % THEMES.length));
    let start = 0;
    try { start = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { /* private mode */ }
    applyTheme(Math.min(Math.max(start, 0), THEMES.length - 1));

    /* webring */
    const site = root.querySelector('.ik-plain-text-theme-ring-home__ring-site');
    let ri = 2;
    const showRing = () => { if (site) site.textContent = 'site ' + (ri + 1) + ' of ' + RING.length + ': ' + RING[ri]; };
    const step = (d) => { ri = (ri + d + RING.length) % RING.length; showRing(); };
    const prev = root.querySelector('.ik-plain-text-theme-ring-home__ring-prev');
    const next = root.querySelector('.ik-plain-text-theme-ring-home__ring-next');
    if (prev) prev.addEventListener('click', (e) => { e.preventDefault(); step(-1); });
    if (next) next.addEventListener('click', (e) => { e.preventDefault(); step(1); });
    showRing();
  });
})();
