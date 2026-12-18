(() => {
  'use strict';
  // The single shared definition. Every site that embeds the nav gets this list.
  const LINKS = ['Home', 'Journal', 'Gallery', 'Shrines', 'Guestbook', 'Links'];
  const THEMES = ['basic', 'pixel', 'midnight', 'paper'];
  const KEY = 'ik:shared-nav-theme-param';

  // A real embed would read ?theme= from its own address. Here the page address can set a default too.
  let urlTheme = null;
  try {
    urlTheme = new URLSearchParams(window.location.search).get('theme');
  } catch (err) { urlTheme = null; }

  document.querySelectorAll('.ik-shared-nav-theme-param').forEach((root, index) => {
    const mount = root.querySelector('.ik-shared-nav-theme-param__mount');
    const select = root.querySelector('.ik-shared-nav-theme-param__select');
    const param = root.querySelector('[data-ik-param]');
    if (!mount) return;
    const storeKey = KEY + ':' + index;

    const render = () => {
      mount.textContent = '';
      const nav = document.createElement('nav');
      nav.setAttribute('aria-label', (root.dataset.ikSite || 'Site') + ' sections');
      const list = document.createElement('ul');
      list.className = 'ik-shared-nav-theme-param__nav';
      const brand = document.createElement('li');
      brand.className = 'ik-shared-nav-theme-param__brand';
      brand.textContent = root.dataset.ikSite || 'My site';
      list.appendChild(brand);
      LINKS.forEach((name) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.className = 'ik-shared-nav-theme-param__link';
        a.href = '#';
        a.textContent = name;
        if (name === root.dataset.ikCurrent) a.setAttribute('aria-current', 'page');
        a.addEventListener('click', (e) => {
          e.preventDefault();
          root.dataset.ikCurrent = name;
          render();
          const again = mount.querySelector('[aria-current="page"]');
          if (again) again.focus();
        });
        li.appendChild(a);
        list.appendChild(li);
      });
      nav.appendChild(list);
      mount.appendChild(nav);
    };

    const setTheme = (theme, save) => {
      if (!THEMES.includes(theme)) return;
      root.dataset.ikTheme = theme;
      if (select) select.value = theme;
      if (param) param.textContent = theme;
      if (save) {
        try { localStorage.setItem(storeKey, theme); } catch (err) { /* ignore */ }
      }
    };

    let start = root.dataset.ikTheme;
    try {
      const saved = localStorage.getItem(storeKey);
      if (saved && THEMES.includes(saved)) start = saved;
    } catch (err) { /* ignore */ }
    if (index === 0 && urlTheme && THEMES.includes(urlTheme)) start = urlTheme;
    setTheme(start, false);
    render();

    if (select) select.addEventListener('change', () => setTheme(select.value, true));
  });
})();
