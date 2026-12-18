(() => {
  'use strict';
  const KEY = 'ik:maximalist-fandom-games-diary-log:mood';
  document.querySelectorAll('.ik-maximalist-fandom-games-diary-log').forEach((root) => {
    const btn = root.querySelector('.ik-maximalist-fandom-games-diary-log__reveal');
    const spoiler = root.querySelector('.ik-maximalist-fandom-games-diary-log__spoiler');
    if (btn && spoiler) {
      btn.addEventListener('click', () => {
        const open = spoiler.classList.toggle('is-open');
        btn.setAttribute('aria-pressed', String(open));
        btn.textContent = open ? 'hide spoilers' : 'reveal spoilers';
      });
    }
    const select = root.querySelector('.ik-maximalist-fandom-games-diary-log__mood');
    const text = root.querySelector('.ik-maximalist-fandom-games-diary-log__mood-text');
    if (select && text) {
      try {
        const saved = localStorage.getItem(KEY);
        if (saved && Array.from(select.options).some((o) => o.value === saved)) select.value = saved;
      } catch (err) { /* storage unavailable */ }
      text.textContent = select.value;
      select.addEventListener('change', () => {
        text.textContent = select.value;
        try { localStorage.setItem(KEY, select.value); } catch (err) { /* ignore */ }
      });
    }
  });
})();
