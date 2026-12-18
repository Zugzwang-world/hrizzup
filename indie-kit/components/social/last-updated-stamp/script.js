(() => {
  'use strict';
  const KEY = 'ik:last-updated-stamp';
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const parse = (s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
  };

  document.querySelectorAll('.ik-last-updated-stamp').forEach((root) => {
    const stamp = root.querySelector('.ik-last-updated-stamp__stamp');
    const dateEl = root.querySelector('.ik-last-updated-stamp__date');
    const agoEl = root.querySelector('.ik-last-updated-stamp__ago');
    const mood = root.querySelector('.ik-last-updated-stamp__mood');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const original = root.dataset.ikDate || iso(new Date());
    let current = original;
    try { current = localStorage.getItem(KEY) || original; } catch (err) { /* private mode */ }
    if (!parse(current)) current = original;

    const show = (animate) => {
      const d = parse(current);
      const today = new Date();
      const days = Math.max(0, Math.round((new Date(today.getFullYear(), today.getMonth(), today.getDate()) - d) / 86400000));
      dateEl.textContent = `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
      dateEl.setAttribute('datetime', current);
      agoEl.textContent = days === 0 ? 'today!' : days === 1 ? 'yesterday' : `${days} days ago`;
      let age = 'fresh';
      let line = 'Fresh ink. Everything on this page is still warm.';
      if (days > 7) { age = 'recent'; line = 'Not brand new, but the webmaster is clearly still alive.'; }
      if (days > 60) { age = 'old'; line = 'Getting dusty. Please send tea and encouragement.'; }
      if (days > 365) { age = 'ancient'; line = 'Cobwebs in the corners. Last seen wandering near the compost.'; }
      root.dataset.ikAge = age;
      mood.textContent = line;
      if (animate && !reduce.matches) {
        stamp.classList.remove('ik-last-updated-stamp__stamp--down');
        void stamp.offsetWidth;
        stamp.classList.add('ik-last-updated-stamp__stamp--down');
      }
    };

    root.querySelectorAll('[data-ik-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        current = btn.dataset.ikAction === 'stamp' ? iso(new Date()) : original;
        try {
          if (btn.dataset.ikAction === 'stamp') localStorage.setItem(KEY, current);
          else localStorage.removeItem(KEY);
        } catch (err) { /* ignore */ }
        show(true);
      });
    });
    show(false);
  });
})();
