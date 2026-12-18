(() => {
  'use strict';
  const KEY = 'ik:comments-thread';
  const P = 'ik-comments-thread';

  document.querySelectorAll('.' + P).forEach((root) => {
    const rootList = root.querySelector('[data-ik-root]');
    const mainForm = root.querySelector('.' + P + '__form');
    if (!rootList || !mainForm) return;
    const maxDepth = parseInt(root.dataset.ikDepth, 10) || 4;
    let saved = [];
    try {
      saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (!Array.isArray(saved)) saved = [];
    } catch (err) { saved = []; }

    const depthOf = (li) => {
      let d = 0;
      for (let n = li; n && n !== rootList; n = n.parentElement) if (n.tagName === 'LI') d += 1;
      return d;
    };
    const el = (tag, cls, text) => {
      const e = document.createElement(tag);
      if (cls) e.className = P + '__' + cls;
      if (text) e.textContent = text;
      return e;
    };
    const build = (c) => {
      const li = el('li', 'item');
      li.dataset.ikId = c.id;
      const art = el('article', 'comment');
      const head = el('p', 'head');
      head.appendChild(el('strong', 'name', c.name));
      head.appendChild(document.createTextNode(' '));
      head.appendChild(el('span', 'ago', 'just now'));
      art.appendChild(head);
      art.appendChild(el('p', 'body', c.text));
      const btn = el('button', 'reply', 'reply');
      btn.type = 'button';
      art.appendChild(btn);
      li.appendChild(art);
      return li;
    };
    const childList = (li) => {
      let ul = li.querySelector(':scope > .' + P + '__list');
      if (!ul) {
        ul = el('ul', 'list');
        li.appendChild(ul);
      }
      return ul;
    };
    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify(saved.slice(-60))); } catch (err) { /* storage off */ }
    };
    const place = (c) => {
      const li = build(c);
      const parent = c.parent ? root.querySelector('[data-ik-id="' + c.parent + '"]') : null;
      if (parent) childList(parent).appendChild(li);
      else rootList.appendChild(li);
      return li;
    };

    saved.forEach(place);

    // Hide the reply button where the thread is deep enough.
    const trim = () => {
      root.querySelectorAll('.' + P + '__item').forEach((li) => {
        const b = li.querySelector(':scope > .' + P + '__comment > .' + P + '__reply');
        if (b) b.hidden = depthOf(li) >= maxDepth;
      });
    };
    trim();

    const add = (parentId, name, text) => {
      const c = { id: 'u' + Date.now().toString(36) + Math.floor(Math.random() * 99), parent: parentId, name: name.slice(0, 24), text: text.slice(0, 300) };
      saved.push(c);
      save();
      place(c);
      trim();
    };

    mainForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const name = mainForm.elements.namedItem('name').value.trim();
      const text = mainForm.elements.namedItem('text').value.trim();
      if (!name || !text) return;
      add('', name, text);
      mainForm.reset();
    });

    root.addEventListener('click', (ev) => {
      const btn = ev.target.closest('.' + P + '__reply');
      if (!btn || !root.contains(btn)) return;
      const li = btn.closest('.' + P + '__item');
      const open = li.querySelector(':scope > .' + P + '__comment > .' + P + '__form--reply');
      if (open) { open.remove(); return; }
      const form = el('form', 'form');
      form.classList.add(P + '__form--reply');
      form.autocomplete = 'off';
      const nameIn = el('input', 'input');
      nameIn.maxLength = 24;
      nameIn.required = true;
      nameIn.placeholder = 'name';
      nameIn.setAttribute('aria-label', 'Your name');
      const textIn = el('textarea', 'input');
      textIn.rows = 2;
      textIn.maxLength = 300;
      textIn.required = true;
      textIn.setAttribute('aria-label', 'Your reply');
      const send = el('button', 'send', 'post reply');
      send.type = 'submit';
      form.append(nameIn, textIn, send);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const n = nameIn.value.trim();
        const t = textIn.value.trim();
        if (!n || !t) return;
        add(li.dataset.ikId, n, t);
        form.remove();
      });
      btn.parentElement.appendChild(form);
      nameIn.focus();
    });
  });
})();
