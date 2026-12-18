(() => {
  'use strict';

  document.querySelectorAll('.ik-desktop-os-home').forEach((root) => {
    const desk = root.querySelector('.ik-desktop-os-home__desk');
    const tasks = root.querySelector('.ik-desktop-os-home__tasks');
    const startBtn = root.querySelector('[data-ik-start]');
    const menu = root.querySelector('.ik-desktop-os-home__menu');
    const clock = root.querySelector('[data-ik-clock]');
    const wins = [...root.querySelectorAll('[data-ik-window]')];
    const icons = [...root.querySelectorAll('[data-ik-icon]')];
    if (!desk || !tasks) return;

    let z = 10;
    let active = null;
    const taskFor = new Map();

    const refresh = () => {
      wins.forEach((w) => {
        const isActive = w === active && !w.hidden;
        w.classList.toggle('ik-desktop-os-home__window--active', isActive);
        taskFor.get(w).setAttribute('aria-pressed', String(isActive));
      });
    };
    const focusWin = (w) => { z += 1; w.style.zIndex = String(z); active = w; refresh(); };
    const openWin = (w) => {
      w.hidden = false;
      w.dataset.ikState = 'open';
      taskFor.get(w).hidden = false;
      focusWin(w);
    };
    const hideWin = (w, state) => {
      w.hidden = true;
      w.dataset.ikState = state;
      taskFor.get(w).hidden = state === 'closed';
      if (active === w) active = null;
      refresh();
    };
    const byName = (name) => wins.find((w) => w.dataset.ikWindow === name);

    wins.forEach((w, i) => {
      w.style.left = `${parseInt(w.dataset.ikX, 10) || 20 + i * 24}px`;
      w.style.top = `${parseInt(w.dataset.ikY, 10) || 20 + i * 24}px`;

      const task = document.createElement('button');
      task.type = 'button';
      task.className = 'ik-desktop-os-home__task';
      task.textContent = w.dataset.ikTitle || 'Window';
      task.hidden = true;
      task.setAttribute('aria-pressed', 'false');
      tasks.appendChild(task);
      taskFor.set(w, task);

      task.addEventListener('click', () => {
        if (w.hidden) openWin(w);
        else if (active === w) hideWin(w, 'min');
        else focusWin(w);
      });
      w.addEventListener('pointerdown', () => focusWin(w));
      w.querySelector('[data-ik-close]').addEventListener('click', () => hideWin(w, 'closed'));
      w.querySelector('[data-ik-min]').addEventListener('click', () => hideWin(w, 'min'));

      // Drag by the title bar, kept inside the desktop.
      const bar = w.querySelector('.ik-desktop-os-home__titlebar');
      bar.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        const startX = e.clientX - w.offsetLeft;
        const startY = e.clientY - w.offsetTop;
        bar.setPointerCapture(e.pointerId);
        const move = (ev) => {
          const maxX = desk.clientWidth - 60;
          const maxY = desk.clientHeight - 30;
          w.style.left = `${Math.min(maxX, Math.max(60 - w.offsetWidth, ev.clientX - startX))}px`;
          w.style.top = `${Math.min(maxY, Math.max(0, ev.clientY - startY))}px`;
        };
        const up = () => {
          bar.removeEventListener('pointermove', move);
          bar.removeEventListener('pointerup', up);
          bar.removeEventListener('pointercancel', up);
        };
        bar.addEventListener('pointermove', move);
        bar.addEventListener('pointerup', up);
        bar.addEventListener('pointercancel', up);
      });
    });

    // Icons: click selects, a second click (or Enter) opens.
    icons.forEach((icon) => {
      icon.setAttribute('aria-pressed', 'false');
      icon.addEventListener('click', (e) => {
        const selected = icon.getAttribute('aria-pressed') === 'true';
        icons.forEach((o) => o.setAttribute('aria-pressed', String(o === icon)));
        if (selected || e.detail === 0) {
          const w = byName(icon.dataset.ikIcon);
          if (w) openWin(w);
        }
      });
    });
    desk.addEventListener('pointerdown', (e) => {
      if (e.target === desk) icons.forEach((o) => o.setAttribute('aria-pressed', 'false'));
    });

    // Start menu.
    const setMenu = (open) => {
      menu.hidden = !open;
      startBtn.setAttribute('aria-expanded', String(open));
    };
    startBtn.addEventListener('click', () => setMenu(menu.hidden));
    menu.querySelectorAll('[data-ik-launch]').forEach((b) => b.addEventListener('click', () => {
      const w = byName(b.dataset.ikLaunch);
      if (w) openWin(w);
      setMenu(false);
    }));
    document.addEventListener('pointerdown', (e) => { if (!menu.hidden && !e.target.closest('.ik-desktop-os-home__bar')) setMenu(false); });
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); startBtn.focus(); } });

    if (clock) {
      const pad = (n) => String(n).padStart(2, '0');
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const tick = () => { const d = new Date(); clock.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
      tick();
      let timer = setInterval(tick, calm ? 30000 : 15000);
      document.addEventListener('visibilitychange', () => {
        clearInterval(timer);
        if (!document.hidden) { tick(); timer = setInterval(tick, calm ? 30000 : 15000); }
      });
    }

    // Start with the welcome note and the diary open.
    ['diary', 'welcome'].forEach((n) => { const w = byName(n); if (w) openWin(w); });
  });
})();
