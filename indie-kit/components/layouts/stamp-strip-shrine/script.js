(() => {
  'use strict';
  const P = '.ik-stamp-strip-shrine';
  const KEY = 'ik:stamp-strip-shrine';

  document.querySelectorAll(P).forEach((root) => {
    const form = root.querySelector(P + '__form');
    const list = root.querySelector(P + '__entries');
    const links = [...root.querySelectorAll(P + '__navlink')];
    if (!form || !list) return;

    function addEntry(name, msg) {
      const li = document.createElement('li');
      const b = document.createElement('b');
      b.textContent = name;
      li.append(b, ': ' + msg);
      list.prepend(li);
    }

    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (err) { saved = []; }
    if (!Array.isArray(saved)) saved = [];
    saved.slice().reverse().forEach((e) => addEntry(String(e.name), String(e.msg)));

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const name = String(data.get('name') || form.elements[0].value).trim().slice(0, 24);
      const msg = String(form.elements[1].value).trim().slice(0, 80);
      if (!name || !msg) return;
      addEntry(name, msg);
      saved.push({ name, msg });
      try { localStorage.setItem(KEY, JSON.stringify(saved.slice(-20))); } catch (err) { /* private mode */ }
      form.reset();
      form.elements[0].focus();
    });

    links.forEach((link) => link.addEventListener('click', (event) => {
      event.preventDefault();
      links.forEach((l) => l.removeAttribute('aria-current'));
      link.setAttribute('aria-current', 'page');
    }));
  });
})();
