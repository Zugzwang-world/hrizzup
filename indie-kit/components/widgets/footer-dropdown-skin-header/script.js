(() => {
  'use strict';
  const KEY = 'ik:footer-dropdown-skin-header';

  document.querySelectorAll('.ik-footer-dropdown-skin-header').forEach((root) => {
    const select = root.querySelector('.ik-footer-dropdown-skin-header__select');
    if (!select) return;
    const valid = [...select.options].map((o) => o.value);

    const set = (skin, save) => {
      if (!valid.includes(skin)) return;
      root.dataset.ikSkin = skin;
      select.value = skin;
      if (save) {
        try { localStorage.setItem(KEY, skin); } catch (err) { /* ignore */ }
      }
    };

    let start = root.dataset.ikSkin || valid[0];
    try {
      const saved = localStorage.getItem(KEY);
      if (saved && valid.includes(saved)) start = saved;
    } catch (err) { /* ignore */ }
    set(start, false);

    select.addEventListener('change', () => set(select.value, true));
  });
})();
