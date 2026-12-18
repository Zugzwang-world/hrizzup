(() => {
  'use strict';
  const KEY = 'ik:sticker-diary-footer-link-nav';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-sticker-diary-footer-link-nav').forEach((root) => {
    // stickers wiggle when pressed
    root.querySelectorAll('.ik-sticker-diary-footer-link-nav__stickers button').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (reduced.matches) return;
        btn.classList.remove('is-wiggling');
        void btn.offsetWidth;
        btn.classList.add('is-wiggling');
      });
    });

    // pet banner: feeding stays on the page
    const banner = root.querySelector('[data-ik-feed]');
    const meals = root.querySelector('[data-ik-meals]');
    let treats = 0;
    try { treats = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { treats = 0; }
    const showTreats = () => {
      if (meals) meals.textContent = `biscuit has had ${treats} treat${treats === 1 ? '' : 's'} today`;
    };
    showTreats();
    if (banner) {
      banner.addEventListener('click', (e) => {
        e.preventDefault();
        treats += 1;
        showTreats();
        try { localStorage.setItem(KEY, String(treats)); } catch (err) { /* ignore */ }
        if (reduced.matches) return;
        banner.classList.remove('is-munching');
        void banner.offsetWidth;
        banner.classList.add('is-munching');
      });
    }

    // media log filter
    const buttons = root.querySelectorAll('[data-ik-filter]');
    const rows = root.querySelectorAll('[data-ik-kind]');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const kind = btn.dataset.ikFilter;
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        rows.forEach((r) => { r.hidden = kind !== 'all' && r.dataset.ikKind !== kind; });
      });
    });
  });
})();
