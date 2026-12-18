(() => {
  'use strict';
  const KEY = 'ik:lace-butterfly-portal';

  document.querySelectorAll('.ik-lace-butterfly-portal').forEach((root) => {
    const buttons = [...root.querySelectorAll('.ik-lace-butterfly-portal__adopt')];
    const count = root.querySelector('.ik-lace-butterfly-portal__count');
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (err) { saved = []; }

    const paint = () => {
      const n = buttons.filter((b) => b.getAttribute('aria-pressed') === 'true').length;
      if (count) count.textContent = `(${buttons.length - n} of ${buttons.length} still looking for a home)`;
    };
    buttons.forEach((btn, i) => {
      const set = (on) => {
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        btn.textContent = on ? 'Adopted \u2665' : 'Adopt';
      };
      set(Array.isArray(saved) && saved.includes(i));
      btn.addEventListener('click', () => {
        set(btn.getAttribute('aria-pressed') !== 'true');
        paint();
        try {
          const now = buttons.map((b, j) => (b.getAttribute('aria-pressed') === 'true' ? j : -1)).filter((j) => j >= 0);
          localStorage.setItem(KEY, JSON.stringify(now));
        } catch (err) { /* private mode: fine */ }
      });
    });
    paint();

    const copy = root.querySelector('.ik-lace-butterfly-portal__copy');
    const code = root.querySelector('.ik-lace-butterfly-portal__code code');
    if (copy && code) {
      copy.addEventListener('click', () => {
        const text = code.textContent;
        const done = () => {
          copy.dataset.done = '1';
          copy.textContent = 'Copied!';
          setTimeout(() => { delete copy.dataset.done; copy.textContent = 'Copy code'; }, 1800);
        };
        const fallback = () => {
          const range = document.createRange();
          range.selectNodeContents(code);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          copy.textContent = 'Press Ctrl+C';
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, fallback);
        } else {
          fallback();
        }
      });
    }
  });
})();
