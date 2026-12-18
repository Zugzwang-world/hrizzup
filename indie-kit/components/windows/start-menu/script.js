(() => {
  'use strict';
  const P = 'ik-start-menu';

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const startBtn = root.querySelector(`.${P}__start`);
    const menu = root.querySelector(`.${P}__menu`);
    const note = root.querySelector(`.${P}__note`);
    const off = root.querySelector(`.${P}__off`);
    const wake = root.querySelector(`.${P}__wake`);
    const clock = root.querySelector(`.${P}__clock`);
    if (!startBtn || !menu) return;

    const OPEN = `${P}__li--open`;
    const itemsOf = (ul) => [...ul.children]
      .filter((li) => li.classList.contains(`${P}__li`))
      .map((li) => li.querySelector(`:scope > .${P}__item`));

    const closeSubs = (from) => {
      menu.querySelectorAll(`.${P}__li--open`).forEach((li) => {
        if (!from || !li.contains(from)) {
          li.classList.remove(OPEN);
          const b = li.querySelector(`:scope > .${P}__item`);
          if (b) b.setAttribute('aria-expanded', 'false');
        }
      });
    };
    const openSub = (li, focusFirst) => {
      const btn = li.querySelector(`:scope > .${P}__item`);
      const sub = li.querySelector(`:scope > .${P}__sub`);
      if (!sub) return;
      closeSubs(li);
      li.classList.add(OPEN);
      btn.setAttribute('aria-expanded', 'true');
      if (focusFirst) itemsOf(sub)[0].focus();
    };
    const openMenu = () => {
      menu.hidden = false;
      startBtn.setAttribute('aria-expanded', 'true');
      itemsOf(menu.querySelector(`.${P}__list`))[0].focus();
    };
    const closeMenu = (toStart) => {
      closeSubs(null);
      menu.hidden = true;
      startBtn.setAttribute('aria-expanded', 'false');
      if (toStart) startBtn.focus();
    };

    startBtn.addEventListener('click', () => { if (menu.hidden) openMenu(); else closeMenu(false); });

    menu.addEventListener('pointerover', (ev) => {
      const li = ev.target.closest(`.${P}__li`);
      if (!li || !menu.contains(li)) return;
      const parentUl = li.parentElement;
      // Close any open sibling branches, then open this one if it has a submenu.
      [...parentUl.children].forEach((sib) => {
        if (sib !== li && sib.classList.contains(OPEN)) {
          sib.classList.remove(OPEN);
          const b = sib.querySelector(`:scope > .${P}__item`);
          if (b) b.setAttribute('aria-expanded', 'false');
          sib.querySelectorAll(`.${P}__li--open`).forEach((x) => x.classList.remove(OPEN));
        }
      });
      if (li.querySelector(`:scope > .${P}__sub`)) openSub(li, false);
    });

    menu.addEventListener('click', (ev) => {
      const btn = ev.target.closest(`.${P}__item`);
      if (!btn) return;
      const li = btn.parentElement;
      if (li.querySelector(`:scope > .${P}__sub`)) { openSub(li, false); return; }
      if (btn.hasAttribute('data-ik-shutdown')) {
        closeMenu(false);
        if (off) { off.hidden = false; if (wake) wake.focus(); }
        return;
      }
      const name = btn.dataset.ikLaunch || btn.textContent.trim();
      if (note) note.textContent = `Launching ${name}... (just kidding, it is a demo)`;
      closeMenu(true);
    });

    menu.addEventListener('keydown', (ev) => {
      const btn = ev.target.closest(`.${P}__item`);
      if (!btn) return;
      const li = btn.parentElement;
      const ul = li.parentElement;
      const list = itemsOf(ul);
      const i = list.indexOf(btn);
      const isTop = ul.classList.contains(`${P}__list`);
      let handled = true;
      if (ev.key === 'ArrowDown') list[(i + 1) % list.length].focus();
      else if (ev.key === 'ArrowUp') list[(i - 1 + list.length) % list.length].focus();
      else if (ev.key === 'ArrowRight') {
        if (li.querySelector(`:scope > .${P}__sub`)) openSub(li, true);
      } else if (ev.key === 'ArrowLeft') {
        if (!isTop) {
          const parentLi = ul.parentElement;
          parentLi.classList.remove(OPEN);
          const pb = parentLi.querySelector(`:scope > .${P}__item`);
          pb.setAttribute('aria-expanded', 'false');
          pb.focus();
        }
      } else if (ev.key === 'Escape') {
        if (isTop) closeMenu(true);
        else {
          const parentLi = ul.parentElement;
          parentLi.classList.remove(OPEN);
          const pb = parentLi.querySelector(`:scope > .${P}__item`);
          pb.setAttribute('aria-expanded', 'false');
          pb.focus();
        }
      } else if (ev.key === 'Home') list[0].focus();
      else if (ev.key === 'End') list[list.length - 1].focus();
      else if (ev.key === 'Tab') closeMenu(false);
      else handled = false;
      if (handled && ev.key !== 'Tab') ev.preventDefault();
    });

    document.addEventListener('pointerdown', (ev) => {
      if (!menu.hidden && !menu.contains(ev.target) && !startBtn.contains(ev.target)) closeMenu(false);
    });

    if (wake && off) {
      wake.addEventListener('click', () => { off.hidden = true; startBtn.focus(); if (note) note.textContent = 'Welcome back.'; });
    }

    const tick = () => {
      if (!clock) return;
      const d = new Date();
      clock.textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    };
    tick();
    const timer = setInterval(() => {
      if (!document.body.contains(root)) { clearInterval(timer); return; }
      tick();
    }, 20000);
  });
})();
