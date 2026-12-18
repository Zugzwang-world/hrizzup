(() => {
  'use strict';
  const KEY = 'ik:museum-placard';

  document.querySelectorAll('.ik-museum-placard').forEach((root) => {
    const more = root.querySelector('[data-action="more"]');
    const large = root.querySelector('[data-action="large"]');
    const panel = root.querySelector(`#${more.getAttribute('aria-controls')}`);

    more.addEventListener('click', () => {
      const open = more.getAttribute('aria-expanded') !== 'true';
      more.setAttribute('aria-expanded', String(open));
      more.textContent = open ? 'Read less' : 'Read more';
      panel.hidden = !open;
    });

    const setLarge = (on, remember) => {
      root.classList.toggle('ik-museum-placard--large', on);
      large.setAttribute('aria-pressed', String(on));
      if (remember) {
        try { localStorage.setItem(KEY, on ? 'large' : 'normal'); } catch (err) { /* ignore */ }
      }
    };
    large.addEventListener('click', () => setLarge(large.getAttribute('aria-pressed') !== 'true', true));

    // A visitor who asked for large print once keeps it.
    try { if (localStorage.getItem(KEY) === 'large') setLarge(true, false); } catch (err) { /* ignore */ }
  });
})();
