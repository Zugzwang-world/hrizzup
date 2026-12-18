(() => {
  'use strict';
  const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const pad = (n) => String(n).padStart(2, '0');

  document.querySelectorAll('.ik-footer-taskbar-start').forEach((root) => {
    const start = root.querySelector('.ik-footer-taskbar-start__start');
    const menu = root.querySelector('.ik-footer-taskbar-start__menu');
    const day = root.querySelector('.ik-footer-taskbar-start__day');
    const time = root.querySelector('.ik-footer-taskbar-start__time');
    const tasks = [...root.querySelectorAll('.ik-footer-taskbar-start__task')];
    const items = [...root.querySelectorAll('.ik-footer-taskbar-start__item')];
    if (!start || !menu) return;

    const setOpen = (open) => {
      menu.hidden = !open;
      start.setAttribute('aria-expanded', open ? 'true' : 'false');
    };

    start.addEventListener('click', () => {
      const open = menu.hidden;
      setOpen(open);
      if (open && items[0]) items[0].focus();
    });
    document.addEventListener('click', (e) => {
      if (!root.contains(e.target)) setOpen(false);
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) {
        setOpen(false);
        start.focus();
      }
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && items.includes(document.activeElement)) {
        e.preventDefault();
        const i = items.indexOf(document.activeElement);
        const next = (i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items[next].focus();
      }
    });

    // Demo only: links just move the "current" task button.
    items.forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      const name = a.textContent.trim().toLowerCase();
      tasks.forEach((t) => {
        const label = t.querySelector('span').textContent;
        if (label.indexOf(name) === 0) {
          tasks.forEach((x) => x.removeAttribute('aria-current'));
          t.setAttribute('aria-current', 'page');
        }
      });
      setOpen(false);
      start.focus();
    }));
    tasks.forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      tasks.forEach((x) => x.removeAttribute('aria-current'));
      a.setAttribute('aria-current', 'page');
    }));

    const tick = () => {
      const d = new Date();
      if (day) day.textContent = `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
      if (time) time.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };
    tick();
    // The clock only needs to move once a minute; slow it further when the tab is hidden.
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setInterval(() => { if (!document.hidden) tick(); }, calm ? 60000 : 15000);
  });
})();
