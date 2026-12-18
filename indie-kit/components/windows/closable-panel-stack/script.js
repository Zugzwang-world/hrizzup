(() => {
  'use strict';
  const KEY = 'ik:closable-panel-stack';

  document.querySelectorAll('.ik-closable-panel-stack').forEach((root) => {
    const panels = [...root.querySelectorAll('[data-ik-panel]')];
    const tray = root.querySelector('.ik-closable-panel-stack__tray');
    const list = root.querySelector('.ik-closable-panel-stack__traylist');
    const face = root.querySelector('[data-ik-mood-face]');
    const word = root.querySelector('[data-ik-mood-word]');

    const closed = new Set();
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (Array.isArray(saved)) saved.forEach((n) => closed.add(n));
    } catch (err) { /* start with everything open */ }

    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify([...closed])); } catch (err) { /* private mode */ }
    };

    const render = () => {
      panels.forEach((p) => { p.hidden = closed.has(p.dataset.ikPanel); });
      list.textContent = '';
      closed.forEach((name) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ik-closable-panel-stack__restore';
        b.textContent = name;
        b.setAttribute('aria-label', `Bring back ${name} panel`);
        b.addEventListener('click', () => {
          closed.delete(name);
          save();
          render();
          const p = panels.find((x) => x.dataset.ikPanel === name);
          const x = p && p.querySelector('.ik-closable-panel-stack__x');
          if (x) x.focus();
        });
        list.appendChild(b);
      });
      if (closed.size) tray.setAttribute('data-has-closed', '');
      else tray.removeAttribute('data-has-closed');
    };

    panels.forEach((p) => {
      p.querySelector('.ik-closable-panel-stack__x').addEventListener('click', () => {
        closed.add(p.dataset.ikPanel);
        save();
        render();
        const first = list.querySelector('button:last-child');
        if (first) first.focus();
      });
    });

    root.querySelectorAll('.ik-closable-panel-stack__chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        if (face) face.textContent = chip.dataset.face;
        if (word) word.textContent = chip.dataset.word;
      });
    });

    render();
  });
})();
