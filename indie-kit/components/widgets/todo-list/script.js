(() => {
  'use strict';
  const KEY = 'ik:todo-list';
  const SEED = [
    { t: 'hang the washing before 3', d: true },
    { t: 'return the library book (it is two weeks late)', d: false },
    { t: 'rename every folder on the desktop', d: false },
    { t: 'bake the lopsided cake', d: false },
    { t: 'update the links page', d: false }
  ];
  let uid = 0;

  document.querySelectorAll('.ik-todo-list').forEach((root) => {
    const list = root.querySelector('[data-ik-list]');
    const tally = root.querySelector('[data-ik-tally]');
    const empty = root.querySelector('[data-ik-empty]');
    const input = root.querySelector('[data-ik-input]');
    let items = SEED.map((s) => ({ t: s.t, d: s.d }));

    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) items = parsed.filter((x) => x && typeof x.t === 'string').map((x) => ({ t: x.t.slice(0, 60), d: !!x.d }));
      }
    } catch (err) { /* ignore */ }

    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (err) { /* ignore */ }
    };

    const render = () => {
      list.textContent = '';
      items.forEach((it, i) => {
        const id = 'ik-todo-' + (uid += 1);
        const li = document.createElement('li');
        li.className = 'ik-todo-list__item';
        const label = document.createElement('label');
        label.className = 'ik-todo-list__label';
        label.htmlFor = id;
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.id = id;
        cb.className = 'ik-todo-list__check';
        cb.checked = it.d;
        const box = document.createElement('span');
        box.className = 'ik-todo-list__box';
        box.setAttribute('aria-hidden', 'true');
        const text = document.createElement('span');
        text.className = 'ik-todo-list__text';
        text.textContent = it.t;
        label.append(cb, box, text);
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'ik-todo-list__del';
        del.textContent = '\u00d7';
        del.setAttribute('aria-label', 'Delete: ' + it.t);
        cb.addEventListener('change', () => { it.d = cb.checked; save(); count(); });
        del.addEventListener('click', () => { items.splice(i, 1); save(); render(); });
        li.append(label, del);
        list.appendChild(li);
      });
      count();
    };

    const count = () => {
      const done = items.filter((x) => x.d).length;
      tally.textContent = done + ' of ' + items.length + ' done';
      empty.hidden = items.length > 0;
    };

    root.querySelector('[data-ik-form]').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = input.value.trim();
      if (!v) return;
      items.push({ t: v, d: false });
      input.value = '';
      save();
      render();
      input.focus();
    });
    root.querySelector('[data-ik-clear]').addEventListener('click', () => {
      items = items.filter((x) => !x.d);
      save();
      render();
    });
    root.querySelector('[data-ik-reset]').addEventListener('click', () => {
      items = SEED.map((s) => ({ t: s.t, d: s.d }));
      save();
      render();
    });

    render();
  });
})();
