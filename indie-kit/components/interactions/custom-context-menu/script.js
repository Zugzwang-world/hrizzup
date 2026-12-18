(() => {
  'use strict';

  document.querySelectorAll('.ik-custom-context-menu').forEach((root) => {
    const menu = root.querySelector('.ik-custom-context-menu__menu');
    const status = root.querySelector('.ik-custom-context-menu__status');
    const opener = root.querySelector('.ik-custom-context-menu__open');
    if (!menu || !status) return;
    const items = [...menu.querySelectorAll('[role="menuitem"]')];
    let lastPoint = { x: 80, y: 120 };
    let returnFocus = root;
    let pressTimer = 0;
    let flowers = 0;

    const say = (text) => { status.textContent = text; };

    const close = (restore) => {
      if (menu.hidden) return;
      menu.hidden = true;
      if (restore && returnFocus) returnFocus.focus({ preventScroll: true });
    };

    const open = (x, y, source) => {
      const box = root.getBoundingClientRect();
      lastPoint = { x: x - box.left, y: y - box.top };
      returnFocus = source || root;
      menu.hidden = false;
      const w = menu.offsetWidth;
      const h = menu.offsetHeight;
      const left = Math.max(6, Math.min(lastPoint.x, root.clientWidth - w - 6));
      const top = Math.max(6, Math.min(lastPoint.y, root.clientHeight - h - 6));
      menu.style.left = `${Math.round(left)}px`;
      menu.style.top = `${Math.round(top)}px`;
      items[0].focus();
    };

    // Right-click, and the menu key / Shift+F10, which browsers also report as "contextmenu".
    root.addEventListener('contextmenu', (ev) => {
      ev.preventDefault();
      const box = root.getBoundingClientRect();
      const fromKeyboard = ev.clientX === 0 && ev.clientY === 0;
      open(fromKeyboard ? box.left + box.width / 2 : ev.clientX, fromKeyboard ? box.top + box.height / 3 : ev.clientY, root);
    });

    // Long-press for touch screens.
    root.addEventListener('pointerdown', (ev) => {
      if (ev.pointerType !== 'touch' || menu.contains(ev.target)) return;
      clearTimeout(pressTimer);
      pressTimer = setTimeout(() => open(ev.clientX, ev.clientY, root), 550);
    });
    ['pointerup', 'pointercancel', 'pointermove'].forEach((name) => {
      root.addEventListener(name, () => clearTimeout(pressTimer));
    });

    if (opener) {
      opener.addEventListener('click', () => {
        const b = opener.getBoundingClientRect();
        open(b.left, b.bottom + 4, opener);
      });
    }

    const act = (what) => {
      if (what === 'flower') {
        flowers += 1;
        const mark = document.createElement('span');
        mark.className = 'ik-custom-context-menu__sticker';
        mark.setAttribute('aria-hidden', 'true');
        mark.textContent = ['\u273F', '\u2740', '\u2741', '\u273E'][flowers % 4];
        mark.style.left = `${Math.round(lastPoint.x)}px`;
        mark.style.top = `${Math.round(lastPoint.y)}px`;
        mark.style.setProperty('--ik-tilt', `${(flowers * 37) % 50 - 25}deg`);
        root.appendChild(mark);
        say(`Pressed flower number ${flowers}. It will be flat by Friday.`);
      } else if (what === 'lamp') {
        const dim = root.classList.toggle('is-dim');
        say(dim ? 'Lamp turned down. Cosy, if a little dark.' : 'Lamp back up. Page is lit.');
      } else if (what === 'copy') {
        say('Copied: "rhubarb likes a bucket over it in March." (pretend clipboard)');
      } else if (what === 'clear') {
        root.querySelectorAll('.ik-custom-context-menu__sticker').forEach((s) => s.remove());
        flowers = 0;
        say('All pressed flowers tucked away in the drawer.');
      }
    };

    menu.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[role="menuitem"]');
      if (!btn) return;
      act(btn.dataset.act);
      close(true);
    });

    menu.addEventListener('keydown', (ev) => {
      const at = items.indexOf(document.activeElement);
      let next = -1;
      if (ev.key === 'ArrowDown') next = (at + 1) % items.length;
      else if (ev.key === 'ArrowUp') next = (at - 1 + items.length) % items.length;
      else if (ev.key === 'Home') next = 0;
      else if (ev.key === 'End') next = items.length - 1;
      else if (ev.key === 'Escape') { ev.preventDefault(); close(true); return; }
      else if (ev.key === 'Tab') { close(true); return; }
      if (next >= 0) { ev.preventDefault(); items[next].focus(); }
    });

    document.addEventListener('pointerdown', (ev) => {
      if (!menu.hidden && !menu.contains(ev.target)) close(false);
    });
    window.addEventListener('resize', () => close(false));
    window.addEventListener('blur', () => close(false));
  });
})();
