(() => {
  'use strict';

  document.querySelectorAll('.ik-keyboard-shortcut-nav').forEach((root) => {
    const keys = [...root.querySelectorAll('.ik-keyboard-shortcut-nav__key')];
    const panels = [...root.querySelectorAll('.ik-keyboard-shortcut-nav__panel')];
    const toast = root.querySelector('.ik-keyboard-shortcut-nav__toast');
    if (!keys.length || !panels.length) return;

    let toastTimer = 0;
    const say = (text) => {
      if (!toast) return;
      toast.textContent = text;
      toast.classList.add('ik-keyboard-shortcut-nav__toast--on');
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toast.classList.remove('ik-keyboard-shortcut-nav__toast--on'), 1400);
    };

    const go = (key) => {
      const target = key.dataset.ikTarget;
      panels.forEach((p) => { p.hidden = p.dataset.ikPanel !== target; });
      keys.forEach((k) => k.setAttribute('aria-pressed', String(k === key)));
    };

    const flash = (key) => {
      key.classList.add('ik-keyboard-shortcut-nav__key--down');
      window.setTimeout(() => key.classList.remove('ik-keyboard-shortcut-nav__key--down'), 160);
    };

    keys.forEach((key) => {
      key.addEventListener('click', () => go(key));
    });

    // Typing in a form field must never trigger shortcuts.
    const typing = (el) => !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || typing(e.target)) return;
      if (e.key === '?') {
        const quiet = root.classList.toggle('ik-keyboard-shortcut-nav--quiet');
        say(quiet ? 'help hidden' : 'help shown');
        return;
      }
      const hit = keys.find((k) => k.dataset.ikKey === e.key.toLowerCase());
      if (hit) {
        go(hit);
        flash(hit);
        say(hit.querySelector('span').textContent + ' ->');
      }
    });
  });
})();
