(() => {
  'use strict';
  const KEY = 'ik:bulletin-board-posts';

  document.querySelectorAll('.ik-bulletin-board-posts').forEach((root) => {
    const list = root.querySelector('.ik-bulletin-board-posts__list');
    const form = root.querySelector('.ik-bulletin-board-posts__form');
    const count = root.querySelector('.ik-bulletin-board-posts__count');
    if (!list || !form) return;

    const updateCount = () => {
      const n = list.children.length;
      if (count) count.textContent = `${n} bulletin${n === 1 ? '' : 's'} on file`;
    };

    let number = 41 + list.children.length;
    const build = (by, subject, body, fresh) => {
      const li = document.createElement('li');
      li.className = 'ik-bulletin-board-posts__post' + (fresh ? ' ik-bulletin-board-posts__post--new' : '');
      const det = document.createElement('details');
      det.open = true;
      const sum = document.createElement('summary');
      const parts = [
        ['ik-bulletin-board-posts__tag', `[#${String(number).padStart(3, '0')}]`],
        ['ik-bulletin-board-posts__subject', subject],
        ['ik-bulletin-board-posts__by', `from ${by}`],
      ];
      parts.forEach(([cls, text], i) => {
        const s = document.createElement('span');
        s.className = cls;
        s.textContent = text;
        if (i) sum.appendChild(document.createTextNode(' '));
        sum.appendChild(s);
      });
      const p = document.createElement('p');
      p.className = 'ik-bulletin-board-posts__body';
      p.textContent = body;
      det.append(sum, p);
      li.appendChild(det);
      number += 1;
      return li;
    };

    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (err) { saved = []; }
    const pinned = list.querySelector('[data-pinned="true"]');
    saved.slice().reverse().forEach((p) => {
      const li = build(p.by, p.subject, p.body, false);
      if (pinned) pinned.after(li); else list.prepend(li);
    });
    updateCount();

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const data = new FormData(form);
      const by = String(data.get('by') || '').trim();
      const subject = String(data.get('subject') || '').trim();
      const body = String(data.get('body') || '').trim();
      if (!by || !subject || !body) return;
      const li = build(by, subject, body, true);
      if (pinned) pinned.after(li); else list.prepend(li);
      saved.unshift({ by, subject, body });
      saved = saved.slice(0, 20);
      try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (err) { /* ignore */ }
      form.reset();
      updateCount();
    });
  });
})();
