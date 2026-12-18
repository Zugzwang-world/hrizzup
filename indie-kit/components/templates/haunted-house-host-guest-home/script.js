(() => {
  'use strict';
  const P = 'ik-haunted-house-host-guest-home';
  const KEY = 'ik:haunted-house-host-guest-home';

  document.querySelectorAll('.' + P).forEach((root) => {
    const form = root.querySelector('[data-form]');
    const list = root.querySelector('[data-entries]');
    if (!form || !list) return;

    const add = (name, text, top) => {
      const li = document.createElement('li');
      const b = document.createElement('b');
      b.textContent = name;
      li.append(b, document.createTextNode(text));
      if (top) list.insertBefore(li, list.firstChild); else list.appendChild(li);
    };

    // Earlier signatures from this browser come back, oldest at the bottom.
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (Array.isArray(saved)) saved.forEach((e) => add(String(e.n), String(e.t), false));
    } catch (err) { /* private mode: the book simply starts empty */ }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('input').value.trim();
      const msg = form.querySelector('textarea').value.trim();
      if (!name || !msg) { (name ? form.querySelector('textarea') : form.querySelector('input')).focus(); return; }
      add(name, msg, true);
      try {
        const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
        saved.unshift({ n: name, t: msg });
        localStorage.setItem(KEY, JSON.stringify(saved.slice(0, 20)));
      } catch (err) { /* not saved, still shown */ }
      form.reset();
      form.querySelector('input').focus();
    });
  });
})();
