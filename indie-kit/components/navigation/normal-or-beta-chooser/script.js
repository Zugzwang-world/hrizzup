(() => {
  'use strict';
  const KEY = 'ik:normal-or-beta-chooser';

  document.querySelectorAll('.ik-normal-or-beta-chooser').forEach((root) => {
    const options = [...root.querySelectorAll('.ik-normal-or-beta-chooser__option')];
    const status = root.querySelector('.ik-normal-or-beta-chooser__status');
    const LAST = 'ik-normal-or-beta-chooser__option--last';

    const mark = (name) => options.forEach((o) => o.classList.toggle(LAST, o.dataset.ikName === name));

    try {
      const saved = localStorage.getItem(KEY);
      if (saved) {
        mark(saved);
        status.textContent = `Last time you used ${saved}.`;
      }
    } catch (err) { /* ignore */ }

    options.forEach((opt) => {
      const link = opt.querySelector('.ik-normal-or-beta-chooser__use');
      link.addEventListener('click', (e) => {
        // A real site would just follow the link. The demo remembers the choice instead.
        e.preventDefault();
        const name = opt.dataset.ikName;
        mark(name);
        try { localStorage.setItem(KEY, name); } catch (err) { /* ignore */ }
        status.textContent = `Taking you to ${name}... (in a real site, this link would go there).`;
      });
    });
  });
})();
