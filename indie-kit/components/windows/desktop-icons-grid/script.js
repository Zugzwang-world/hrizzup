(() => {
  'use strict';
  const P = 'ik-desktop-icons-grid';

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const desk = root.querySelector(`.${P}__desk`);
    const layer = root.querySelector(`.${P}__layer`);
    const hint = root.querySelector(`.${P}__hint`);
    const tasks = root.querySelector(`.${P}__tasks`);
    const clock = root.querySelector(`.${P}__clock`);
    if (clock && root.dataset.ikClock) clock.textContent = root.dataset.ikClock;
    const icons = [...root.querySelectorAll(`.${P}__icon`)];
    if (!desk || !layer || !icons.length) return;

    const open = new Map();
    let z = 1;
    let cursor = 0;

    const select = (i, focus) => {
      cursor = (i + icons.length) % icons.length;
      icons.forEach((el, n) => {
        el.setAttribute('aria-selected', String(n === cursor));
        el.tabIndex = n === cursor ? 0 : -1;
      });
      if (focus) icons[cursor].focus();
    };
    const clear = () => icons.forEach((el) => el.setAttribute('aria-selected', 'false'));

    const raise = (win) => { z += 1; win.style.zIndex = String(z); };

    const openIcon = (icon, quiet) => {
      const key = icon.dataset.ikTitle;
      if (open.has(key)) { raise(open.get(key)); return; }
      const win = document.createElement('section');
      win.className = `${P}__win`;
      win.setAttribute('aria-label', key);
      const bar = document.createElement('div');
      bar.className = `${P}__bar`;
      const t = document.createElement('span');
      t.className = `${P}__wtitle`;
      t.textContent = key;
      const x = document.createElement('button');
      x.type = 'button';
      x.className = `${P}__x`;
      x.setAttribute('aria-label', `Close ${key}`);
      x.textContent = '\u00D7';
      const body = document.createElement('p');
      body.className = `${P}__wbody`;
      body.textContent = icon.dataset.ikText || '';
      bar.append(t, x);
      win.append(bar, body);
      const n = open.size;
      const wide = desk.clientWidth;
      win.style.left = `${Math.max(8, Math.min(Math.round(wide * 0.34) + n * 26, wide - 310))}px`;
      win.style.top = `${40 + n * 26}px`;
      raise(win);
      layer.appendChild(win);
      open.set(key, win);
      let task = null;
      if (tasks) {
        task = document.createElement('button');
        task.type = 'button';
        task.className = `${P}__task`;
        task.textContent = key;
        task.addEventListener('click', () => { raise(win); x.focus(); });
        tasks.appendChild(task);
      }
      win.addEventListener('pointerdown', () => raise(win));
      x.addEventListener('click', () => {
        win.remove();
        if (task) task.remove();
        open.delete(key);
        icon.focus();
        if (hint) hint.textContent = `Closed ${key}.`;
      });
      if (!quiet) x.focus();
      if (hint && !quiet) hint.textContent = `Opened ${key}.`;
    };

    icons.forEach((el, i) => {
      el.tabIndex = i === 0 ? 0 : -1;
      el.addEventListener('click', () => select(i, false));
      el.addEventListener('dblclick', () => openIcon(el));
      el.addEventListener('keydown', (ev) => {
        const rows = Math.max(1, Math.floor((root.querySelector(`.${P}__icons`).clientHeight - 20) / 98));
        const moves = { ArrowDown: 1, ArrowUp: -1, ArrowRight: rows, ArrowLeft: -rows };
        if (ev.key in moves) {
          ev.preventDefault();
          select(Math.min(icons.length - 1, Math.max(0, i + moves[ev.key])), true);
        } else if (ev.key === 'Enter') {
          ev.preventDefault();
          select(i, false);
          openIcon(el);
        }
      });
    });

    const first = icons.find((el) => el.dataset.ikTitle === root.dataset.ikOpen);
    if (first) openIcon(first, true);

    desk.addEventListener('pointerdown', (ev) => {
      if (!ev.target.closest(`.${P}__icon`) && !ev.target.closest(`.${P}__win`)) clear();
    });
    root.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        const last = [...open.values()].pop();
        if (last) last.querySelector(`.${P}__x`).click();
      }
    });
  });
})();
