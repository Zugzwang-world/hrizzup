(() => {
  'use strict';

  document.querySelectorAll('.ik-dropdown-menu-css').forEach((root) => {
    const items = [...root.querySelectorAll('.ik-dropdown-menu-css__item')];

    const setOpen = (item, open) => {
      item.classList.toggle('is-open', open);
      const btn = item.querySelector('button');
      if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    const closeAll = (except) => items.forEach((it) => { if (it !== except) setOpen(it, false); });

    items.forEach((item, i) => {
      const trigger = item.querySelector('.ik-dropdown-menu-css__trigger');
      const links = [...item.querySelectorAll('.ik-dropdown-menu-css__menu a')];
      const hasMenu = links.length > 0;

      // Esc hides the menu only until the pointer or focus comes back
      const clearDismiss = () => item.classList.remove('is-dismissed');
      item.addEventListener('pointerenter', clearDismiss);
      item.addEventListener('focusin', (e) => { if (e.target === trigger) clearDismiss(); });

      if (hasMenu) {
        // Touch and click: toggle. Hover and focus are handled by CSS.
        trigger.addEventListener('click', () => {
          const next = !item.classList.contains('is-open');
          closeAll(item);
          clearDismiss();
          setOpen(item, next);
        });
        trigger.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(item, true); links[0].focus(); }
        });
      }

      item.addEventListener('keydown', (e) => {
        const active = document.activeElement;
        const at = links.indexOf(active);
        if (e.key === 'Escape') {
          item.classList.add('is-dismissed');
          setOpen(item, false);
          if (trigger) trigger.focus();
        } else if (hasMenu && at > -1 && e.key === 'ArrowDown') {
          e.preventDefault(); links[(at + 1) % links.length].focus();
        } else if (hasMenu && at > -1 && e.key === 'ArrowUp') {
          e.preventDefault();
          if (at === 0) trigger.focus(); else links[at - 1].focus();
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          const step = e.key === 'ArrowRight' ? 1 : -1;
          const nextItem = items[(i + step + items.length) % items.length];
          const nextTrigger = nextItem.querySelector('.ik-dropdown-menu-css__trigger');
          if (nextTrigger) { e.preventDefault(); nextTrigger.focus(); }
        }
      });
    });

    document.addEventListener('click', (e) => { if (!root.contains(e.target)) closeAll(null); });
  });
})();
