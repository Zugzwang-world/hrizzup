(() => {
  'use strict';
  const KEY = 'ik:guestbook-classic';
  const P = 'ik-guestbook-classic';
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  document.querySelectorAll('.' + P).forEach((root) => {
    const form = root.querySelector('.' + P + '__form');
    const list = root.querySelector('.' + P + '__list');
    const count = root.querySelector('.' + P + '__count');
    if (!form || !list) return;
    const max = parseInt(root.dataset.ikMax, 10) || 40;

    const refresh = () => {
      const n = list.children.length;
      if (count) count.textContent = n + (n === 1 ? ' signature' : ' signatures') + ' so far';
    };

    const build = (e) => {
      const li = document.createElement('li');
      li.className = P + '__entry';
      const meta = document.createElement('p');
      meta.className = P + '__meta';
      const who = document.createElement('strong');
      who.className = P + '__who';
      who.textContent = e.name;
      meta.appendChild(who);
      meta.appendChild(document.createTextNode((e.from ? ' from ' + e.from : '') + ' '));
      const when = document.createElement('span');
      when.className = P + '__when';
      when.textContent = 'on ' + e.date;
      meta.appendChild(when);
      const text = document.createElement('p');
      text.className = P + '__text';
      text.textContent = e.msg;
      li.appendChild(meta);
      li.appendChild(text);
      return li;
    };

    let saved = [];
    try {
      saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (!Array.isArray(saved)) saved = [];
    } catch (err) { saved = []; }
    saved.forEach((e) => list.insertBefore(build(e), list.firstChild));
    refresh();

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const msg = String(data.get('msg') || '').trim();
      if (!name || !msg) return;
      const d = new Date();
      const entry = {
        name: name.slice(0, 30),
        from: String(data.get('from') || '').trim().slice(0, 30),
        msg: msg.slice(0, 240),
        date: d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear()
      };
      list.insertBefore(build(entry), list.firstChild);
      while (list.children.length > max) list.removeChild(list.lastChild);
      list.scrollTop = 0;
      saved.push(entry);
      try { localStorage.setItem(KEY, JSON.stringify(saved.slice(-max))); } catch (err) { /* storage off */ }
      form.reset();
      refresh();
    });
  });
})();
