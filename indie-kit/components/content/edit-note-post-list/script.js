(() => {
  'use strict';
  const KEY = 'ik:edit-note-post-list';
  const P = 'ik-edit-note-post-list';

  const stamp = () => {
    const d = new Date();
    const two = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}.${two(d.getMonth() + 1)}.${two(d.getDate())}`;
  };

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const posts = [...root.querySelectorAll(`.${P}__post`)];
    const sw = root.querySelector(`.${P}__edits-switch`);
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (err) { saved = {}; }
    const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (err) { /* private mode */ } };

    const makeEdit = (date, text) => {
      const p = document.createElement('p');
      p.className = `${P}__edit`;
      const s = document.createElement('span');
      s.className = `${P}__edit-date`;
      s.textContent = `edit ${date}`;
      p.append(s, document.createTextNode(text));
      return p;
    };

    posts.forEach((post, i) => {
      const add = post.querySelector(`.${P}__add`);
      (saved[i] || []).forEach(([d, t]) => post.querySelector(`.${P}__body`).insertBefore(makeEdit(d, t), add));
      add.addEventListener('click', () => {
        const form = document.createElement('form');
        form.className = `${P}__form`;
        const input = document.createElement('input');
        input.className = `${P}__input`;
        input.type = 'text';
        input.maxLength = 120;
        input.placeholder = 'oops, i meant...';
        input.setAttribute('aria-label', 'edit note text');
        const save = document.createElement('button');
        save.className = `${P}__save`;
        save.type = 'submit';
        save.textContent = 'append';
        form.append(input, save);
        add.hidden = true;
        add.after(form);
        input.focus();
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const text = input.value.trim();
          if (text) {
            const date = stamp();
            form.before(makeEdit(date, text));
            (saved[i] = saved[i] || []).push([date, text]);
            persist();
          }
          form.remove();
          add.hidden = false;
          add.focus();
        });
        form.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') { form.remove(); add.hidden = false; add.focus(); }
        });
      });
    });

    if (sw) {
      sw.addEventListener('change', () => root.classList.toggle(`${P}--hide-edits`, !sw.checked));
    }
  });
})();
