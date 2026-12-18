(() => {
  'use strict';
  const KEY = 'ik:bilingual-header-toggle';

  document.querySelectorAll('.ik-bilingual-header-toggle').forEach((root) => {
    const buttons = [...root.querySelectorAll('[data-ik-lang]')];
    if (!buttons.length) return;
    const allowed = buttons.map((b) => b.dataset.ikLang);

    const apply = (lang) => {
      root.dataset.ikCurrent = lang;
      root.setAttribute('lang', lang);
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikLang === lang)));
      try { localStorage.setItem(KEY, lang); } catch (err) { /* private mode: fine */ }
    };

    let start = root.dataset.ikDefault || allowed[0];
    try {
      const saved = localStorage.getItem(KEY);
      if (saved && allowed.includes(saved)) start = saved;
    } catch (err) { /* ignore */ }
    apply(allowed.includes(start) ? start : allowed[0]);

    buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.ikLang)));
  });
})();
