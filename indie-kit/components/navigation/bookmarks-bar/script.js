(() => {
  'use strict';

  document.querySelectorAll('.ik-bookmarks-bar').forEach((root) => {
    const bar = root.querySelector('.ik-bookmarks-bar__bar');
    const folders = [...root.querySelectorAll('.ik-bookmarks-bar__folder')];
    const topEntries = [...root.querySelectorAll('.ik-bookmarks-bar__item > .ik-bookmarks-bar__entry')];
    const title = root.querySelector('[data-ik-title]');
    const text = root.querySelector('[data-ik-text]');
    const where = root.querySelector('[data-ik-where]');
    const url = root.querySelector('[data-ik-url]');
    const history = root.querySelector('[data-ik-history]');
    if (!bar || !topEntries.length) return;

    const menuOf = (btn) => btn.parentElement.querySelector('.ik-bookmarks-bar__menu');
    const itemsOf = (btn) => [...menuOf(btn).querySelectorAll('.ik-bookmarks-bar__menuitem')];

    const closeAll = (refocus) => {
      folders.forEach((f) => {
        if (f.getAttribute('aria-expanded') === 'true') {
          f.setAttribute('aria-expanded', 'false');
          menuOf(f).hidden = true;
          if (refocus) f.focus();
        }
      });
    };
    const open = (f, focusFirst) => {
      closeAll(false);
      f.setAttribute('aria-expanded', 'true');
      menuOf(f).hidden = false;
      if (focusFirst) itemsOf(f)[0].focus();
    };

    const visit = (a) => {
      const page = a.dataset.ikPage || a.textContent.trim();
      if (title) title.textContent = page;
      if (where) where.textContent = page;
      if (text) text.textContent = a.dataset.ikBlurb || ('Pretend this is the page called "' + page + '". On a real site, this link would simply take you there.');
      if (history) {
        history.querySelectorAll('li > span').forEach((t) => { if (t.textContent === 'just now') t.textContent = 'a moment ago'; });
        const li = document.createElement('li');
        const when = document.createElement('span');
        when.textContent = 'just now';
        li.append(page + ' ', when);
        history.prepend(li);
        while (history.children.length > 5) history.lastElementChild.remove();
      }
      if (url) url.textContent = 'favourites://' + page.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      root.querySelectorAll('[aria-current="page"]').forEach((el) => el.removeAttribute('aria-current'));
      a.setAttribute('aria-current', 'page');
      // a page inside a folder marks its folder
      const folder = a.closest('.ik-bookmarks-bar__item');
      if (folder && a.classList.contains('ik-bookmarks-bar__menuitem')) {
        folder.querySelector('.ik-bookmarks-bar__folder').setAttribute('aria-current', 'page');
      }
    };

    folders.forEach((f) => {
      f.addEventListener('click', () => {
        if (f.getAttribute('aria-expanded') === 'true') closeAll(false);
        else open(f, false);
      });
      f.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          open(f, true);
        }
      });
      // hovering across the bar moves an already-open menu with the pointer
      f.addEventListener('pointerenter', () => {
        if (folders.some((o) => o !== f && o.getAttribute('aria-expanded') === 'true')) open(f, false);
      });
    });

    root.querySelectorAll('a[data-ik-page]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        visit(a);
        const wasMenu = a.classList.contains('ik-bookmarks-bar__menuitem');
        closeAll(wasMenu);
      });
    });

    // arrow-key movement
    bar.addEventListener('keydown', (e) => {
      const el = document.activeElement;
      if (!el) return;
      if (el.classList.contains('ik-bookmarks-bar__menuitem')) {
        const btn = el.closest('.ik-bookmarks-bar__item').querySelector('.ik-bookmarks-bar__folder');
        const list = itemsOf(btn);
        const i = list.indexOf(el);
        if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1) % list.length].focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); list[(i - 1 + list.length) % list.length].focus(); }
        else if (e.key === 'Escape') { e.preventDefault(); closeAll(true); }
        else if (e.key === 'Tab') closeAll(false);
        else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          const k = topEntries.indexOf(btn);
          const to = topEntries[(k + (e.key === 'ArrowRight' ? 1 : -1) + topEntries.length) % topEntries.length];
          e.preventDefault();
          closeAll(false);
          to.focus();
          if (to.classList.contains('ik-bookmarks-bar__folder')) open(to, true);
        }
        return;
      }
      const k = topEntries.indexOf(el);
      if (k < 0) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        closeAll(false);
        topEntries[(k + (e.key === 'ArrowRight' ? 1 : -1) + topEntries.length) % topEntries.length].focus();
      } else if (e.key === 'Escape') {
        closeAll(true);
      }
    });

    document.addEventListener('click', (e) => {
      if (!bar.contains(e.target)) closeAll(false);
    });
  });
})();
