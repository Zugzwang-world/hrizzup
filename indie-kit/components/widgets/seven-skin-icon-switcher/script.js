(() => {
  'use strict';
  const KEY = 'ik:seven-skin-icon-switcher';

  document.querySelectorAll('.ik-seven-skin-icon-switcher').forEach((root) => {
    const buttons = [...root.querySelectorAll('[data-ik-pick]')];
    const now = root.querySelector('.ik-seven-skin-icon-switcher__now');
    const known = buttons.map((b) => b.dataset.ikPick);

    const apply = (theme) => {
      root.dataset.ikTheme = theme;
      buttons.forEach((b) => {
        const on = b.dataset.ikPick === theme;
        b.setAttribute('aria-pressed', String(on));
        if (on && now) now.textContent = `Theme: ${b.dataset.ikName}`;
      });
    };

    let start = root.dataset.ikTheme || known[0];
    try {
      const saved = localStorage.getItem(KEY);
      if (saved && known.includes(saved)) start = saved;
    } catch (err) { /* storage unavailable */ }
    apply(start);

    buttons.forEach((b) => b.addEventListener('click', () => {
      apply(b.dataset.ikPick);
      try { localStorage.setItem(KEY, b.dataset.ikPick); } catch (err) { /* ignore */ }
    }));
  });
})();
