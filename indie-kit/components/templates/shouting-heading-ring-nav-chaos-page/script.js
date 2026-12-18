(() => {
  'use strict';
  const KEY = 'ik:shouting-heading-ring-nav-chaos-page';

  document.querySelectorAll('.ik-shouting-heading-ring-nav-chaos-page').forEach((root) => {
    // the crumb ring
    const sites = ['Butter Basement', 'Mustard Moon', 'Pickle Parliament', 'Gravy Lab', 'Spoon Cult'];
    let at = 0;
    const name = root.querySelector('[data-ik-ring-name]');
    const count = root.querySelector('[data-ik-ring-count]');
    const show = () => {
      name.textContent = sites[at];
      count.textContent = `(${at + 1} of ${sites.length})`;
    };
    const go = (i) => { at = (i + sites.length) % sites.length; show(); };
    root.querySelector('[data-ik-ring-prev]').addEventListener('click', () => go(at - 1));
    root.querySelector('[data-ik-ring-next]').addEventListener('click', () => go(at + 1));
    root.querySelector('[data-ik-ring-random]').addEventListener('click', () => {
      let n = at;
      while (n === at) n = Math.floor(Math.random() * sites.length);
      go(n);
    });
    show();

    // guestbook, kept on this device only
    const list = root.querySelector('[data-ik-entries]');
    const form = root.querySelector('.ik-shouting-heading-ring-nav-chaos-page__form');
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(KEY)) || []; } catch (err) { saved = []; }
    const add = (who, said) => {
      const li = document.createElement('li');
      const b = document.createElement('b');
      b.textContent = `${who}: `;
      li.appendChild(b);
      li.appendChild(document.createTextNode(said));
      list.appendChild(li);
    };
    saved.forEach(([who, said]) => add(who, said));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const who = form.elements.name.value.trim().slice(0, 20);
      const said = form.elements.msg.value.trim().slice(0, 80);
      if (!who || !said) return;
      add(who, said);
      saved.push([who, said]);
      try { localStorage.setItem(KEY, JSON.stringify(saved.slice(-30))); } catch (err) { /* ignore */ }
      form.reset();
      list.scrollTop = list.scrollHeight;
    });

    // the code box selects itself so it is easy to copy
    const code = root.querySelector('textarea');
    if (code) code.addEventListener('focus', () => code.select());
  });
})();
