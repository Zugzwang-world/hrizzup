(() => {
  'use strict';

  document.querySelectorAll('.ik-window-aqua-glossy').forEach((root) => {
    const dockItem = root.querySelector('.ik-window-aqua-glossy__dockitem');
    const caption = root.querySelector('.ik-window-aqua-glossy__caption');
    const jars = [...root.querySelectorAll('.ik-window-aqua-glossy__jar')];
    if (!dockItem) return;

    const hide = (state) => {
      root.classList.add(`ik-window-aqua-glossy--${state}`);
      dockItem.hidden = false;
      dockItem.focus();
    };

    jars.forEach((j) => j.setAttribute('aria-pressed', 'false'));

    root.addEventListener('click', (ev) => {
      const jar = ev.target.closest('.ik-window-aqua-glossy__jar');
      if (jar && root.contains(jar)) {
        const on = jar.getAttribute('aria-pressed') !== 'true';
        jars.forEach((j) => j.setAttribute('aria-pressed', String(on && j === jar)));
        if (caption) caption.textContent = on ? (jar.dataset.ikNote || '') : 'Put it back on the shelf.';
        return;
      }
      const btn = ev.target.closest('[data-ik-act]');
      if (!btn || !root.contains(btn)) return;
      const act = btn.dataset.ikAct;
      if (act === 'close') hide('closed');
      else if (act === 'min') hide('tucked');
      else if (act === 'zoom') root.classList.toggle('ik-window-aqua-glossy--zoom');
      else if (act === 'restore') {
        root.classList.remove('ik-window-aqua-glossy--closed', 'ik-window-aqua-glossy--tucked');
        dockItem.hidden = true;
        const first = root.querySelector('.ik-window-aqua-glossy__light');
        if (first) first.focus();
      }
    });
  });
})();
