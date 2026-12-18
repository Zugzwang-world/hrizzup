(() => {
  'use strict';
  const KEY = 'ik:currently-widget';
  const P = 'ik-currently-widget';

  document.querySelectorAll('.' + P).forEach((root) => {
    const rows = root.querySelectorAll('.' + P + '__row');
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
    } catch (err) { saved = {}; }
    const persist = () => {
      try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (err) { /* storage off */ }
    };

    rows.forEach((row) => {
      const key = row.dataset.ikKey;
      const btn = row.querySelector('.' + P + '__value');
      if (!key || !btn) return;
      if (typeof saved[key] === 'string' && saved[key]) btn.textContent = saved[key];

      btn.addEventListener('click', () => {
        const input = document.createElement('input');
        input.className = P + '__edit';
        input.maxLength = 60;
        input.value = btn.textContent;
        input.setAttribute('aria-label', 'Change ' + key);
        let done = false;
        const finish = (keep) => {
          if (done) return;
          done = true;
          const v = input.value.trim();
          if (keep && v) {
            btn.textContent = v;
            saved[key] = v;
            persist();
            btn.classList.remove(P + '__value--saved');
            void btn.offsetWidth;
            btn.classList.add(P + '__value--saved');
          }
          input.replaceWith(btn);
          btn.focus();
        };
        input.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter') { ev.preventDefault(); finish(true); }
          else if (ev.key === 'Escape') { finish(false); }
        });
        input.addEventListener('blur', () => finish(true));
        btn.replaceWith(input);
        input.focus();
        input.select();
      });
    });
  });
})();
