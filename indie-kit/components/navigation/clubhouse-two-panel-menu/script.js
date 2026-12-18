(() => {
  'use strict';
  const P = 'ik-clubhouse-two-panel-menu';

  document.querySelectorAll('.ik-clubhouse-two-panel-menu').forEach((root) => {
    const groups = [...root.querySelectorAll(`.${P}__group`)];
    const sitemapBtn = root.querySelector(`.${P}__sitemap-btn`);
    const sitemap = root.querySelector(`.${P}__sitemap`);
    const sitemapList = root.querySelector(`.${P}__sitemap-list`);
    const foldAll = root.querySelector(`.${P}__all`);

    const setOpen = (group, open) => {
      const btn = group.querySelector(`.${P}__toggle`);
      const list = group.querySelector(`.${P}__list`);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      list.hidden = !open;
    };

    groups.forEach((g) => {
      setOpen(g, true);
      g.querySelector(`.${P}__toggle`).addEventListener('click', (ev) => {
        setOpen(g, ev.currentTarget.getAttribute('aria-expanded') !== 'true');
        syncFold();
      });
    });

    const syncFold = () => {
      if (!foldAll) return;
      const anyOpen = groups.some((g) => g.querySelector(`.${P}__toggle`).getAttribute('aria-expanded') === 'true');
      foldAll.textContent = anyOpen ? 'Fold all doors' : 'Open all doors';
    };
    if (foldAll) {
      foldAll.addEventListener('click', () => {
        const anyOpen = groups.some((g) => g.querySelector(`.${P}__toggle`).getAttribute('aria-expanded') === 'true');
        groups.forEach((g) => setOpen(g, !anyOpen));
        syncFold();
      });
    }

    // The sitemap is the same links, flattened and sorted A to Z.
    if (sitemapList) {
      const seen = new Set();
      [...root.querySelectorAll(`.${P}__list a`)]
        .map((a) => a.textContent.trim())
        .sort((x, y) => x.localeCompare(y))
        .forEach((text) => {
          if (seen.has(text)) return;
          seen.add(text);
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.href = '#';
          a.textContent = text;
          li.appendChild(a);
          sitemapList.appendChild(li);
        });
    }
    if (sitemapBtn && sitemap) {
      sitemapBtn.addEventListener('click', () => {
        const open = sitemapBtn.getAttribute('aria-expanded') !== 'true';
        sitemapBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        sitemap.hidden = !open;
      });
    }
  });
})();
