(() => {
  'use strict';
  const KEY = 'ik:weekday-dated-diary-feed';
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  document.querySelectorAll('.ik-weekday-dated-diary-feed').forEach((root) => {
    const list = root.querySelector('.ik-weekday-dated-diary-feed__list');
    const filters = [...root.querySelectorAll('.ik-weekday-dated-diary-feed__filter')];
    const form = root.querySelector('form');
    const input = root.querySelector('textarea');
    const status = root.querySelector('.ik-weekday-dated-diary-feed__status');
    const reset = root.querySelector('.ik-weekday-dated-diary-feed__reset');
    let day = 'all';

    const saved = () => {
      try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (err) { return []; }
    };
    const store = (items) => {
      try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (err) { /* private mode */ }
    };

    const apply = () => {
      let shown = 0;
      list.querySelectorAll('.ik-weekday-dated-diary-feed__entry').forEach((entry) => {
        const on = day === 'all' || entry.dataset.ikDay === day;
        entry.hidden = !on;
        if (on) shown += 1;
      });
      status.textContent = shown ? '' : `No entries on a ${day}. Quiet day.`;
    };

    const build = (item, fresh) => {
      const art = document.createElement('article');
      art.className = 'ik-weekday-dated-diary-feed__entry ik-weekday-dated-diary-feed__entry--user';
      if (fresh) art.classList.add('ik-weekday-dated-diary-feed__entry--new');
      art.dataset.ikDay = item.day;
      const h = document.createElement('h3');
      h.className = 'ik-weekday-dated-diary-feed__date';
      const s = document.createElement('span');
      s.textContent = item.day;
      h.append(s, ` ${item.date}`);
      art.appendChild(h);
      item.text.split(/\n+/).filter(Boolean).forEach((para) => {
        const p = document.createElement('p');
        p.textContent = para;
        art.appendChild(p);
      });
      return art;
    };

    saved().slice().reverse().forEach((item) => list.prepend(build(item, false)));

    filters.forEach((btn) => btn.addEventListener('click', () => {
      day = btn.dataset.ikDay;
      filters.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      apply();
    }));

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const text = input.value.trim();
      if (!text) { status.textContent = 'Write something first, even one line.'; return; }
      const now = new Date();
      const item = { day: DAYS[now.getDay()], date: `${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`, text };
      list.prepend(build(item, true));
      store([item, ...saved()].slice(0, 20));
      input.value = '';
      apply();
      if (status.textContent === '') status.textContent = 'Pinned.';
    });

    reset.addEventListener('click', () => {
      list.querySelectorAll('.ik-weekday-dated-diary-feed__entry--user').forEach((e) => e.remove());
      store([]);
      status.textContent = 'Demo reset.';
    });
  });
})();
