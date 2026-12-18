(() => {
  'use strict';
  const KEY = 'ik:theme-page-card-grid';
  const SNIPPETS = {
    wavy: 'a { text-decoration: underline wavy; }',
    drop: 'p:first-of-type::first-letter { float: left; font-size: 3.4em; }',
    none: '/* nothing switched on */',
  };
  const ATTR = { skin: 'data-ik-skin', icons: 'data-ik-icons', layout: 'data-ik-layout', snippet: 'data-ik-snippet' };

  document.querySelectorAll('.ik-theme-page-card-grid').forEach((root) => {
    const site = root.querySelector('[data-ik-view="site"]');
    const themes = root.querySelector('[data-ik-view="themes"]');
    const cards = Array.from(root.querySelectorAll('[data-ik-card]'));
    const drawers = Array.from(root.querySelectorAll('[data-ik-drawer]'));
    const buttons = Array.from(root.querySelectorAll('[data-ik-set]'));
    const code = root.querySelector('[data-ik-code]');

    function save() {
      try {
        const o = {};
        Object.keys(ATTR).forEach((k) => { o[k] = root.getAttribute(ATTR[k]); });
        localStorage.setItem(KEY, JSON.stringify(o));
      } catch (err) { /* private mode: skip */ }
    }
    function refresh() {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(root.getAttribute(ATTR[b.dataset.ikSet]) === b.dataset.ikValue)));
      code.textContent = SNIPPETS[root.getAttribute(ATTR.snippet)] || SNIPPETS.none;
    }
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved) Object.keys(ATTR).forEach((k) => { if (typeof saved[k] === 'string') root.setAttribute(ATTR[k], saved[k]); });
    } catch (err) { /* ignore */ }

    function view(name) {
      site.hidden = name !== 'site';
      themes.hidden = name !== 'themes';
    }
    function openCard(name) {
      cards.forEach((c) => c.classList.toggle('is-open', c.dataset.ikCard === name));
      drawers.forEach((d) => { d.hidden = d.dataset.ikDrawer !== name; });
    }
    root.querySelector('[data-ik-open]').addEventListener('click', (e) => { e.preventDefault(); view('themes'); openCard('skins'); });
    root.querySelector('[data-ik-close]').addEventListener('click', (e) => { e.preventDefault(); view('site'); root.querySelector('[data-ik-open]').focus(); });
    cards.forEach((c) => c.addEventListener('click', (e) => { e.preventDefault(); openCard(c.dataset.ikCard); }));
    buttons.forEach((b) => b.addEventListener('click', () => { root.setAttribute(ATTR[b.dataset.ikSet], b.dataset.ikValue); refresh(); save(); }));
    root.querySelectorAll('a[href="#"]').forEach((a) => { if (!a.hasAttribute('data-ik-open') && !a.hasAttribute('data-ik-close') && !a.hasAttribute('data-ik-card')) a.addEventListener('click', (e) => e.preventDefault()); });
    refresh();
  });
})();
