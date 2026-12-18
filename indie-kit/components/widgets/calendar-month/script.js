(() => {
  'use strict';
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const DOW = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const pad = (n) => String(n).padStart(2, '0');

  document.querySelectorAll('.ik-calendar-month').forEach((root) => {
    const title = root.querySelector('.ik-calendar-month__title');
    const dow = root.querySelector('.ik-calendar-month__dow');
    const body = root.querySelector('.ik-calendar-month__days');
    const note = root.querySelector('.ik-calendar-month__note');
    if (!title || !dow || !body) return;

    let marks = {};
    try { marks = JSON.parse(root.dataset.ikMarks || '{}'); } catch (e) { marks = {}; }
    const start = Number(root.dataset.ikWeekStart) === 0 ? 0 : 1;
    const now = new Date();
    let year = now.getFullYear();
    let month = now.getMonth();

    const tr = document.createElement('tr');
    for (let i = 0; i < 7; i += 1) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = DOW[(i + start) % 7];
      tr.appendChild(th);
    }
    dow.appendChild(tr);

    const render = () => {
      title.textContent = `${MONTHS[month]} ${year}`;
      body.textContent = '';
      const first = new Date(year, month, 1).getDay();
      const lead = (first - start + 7) % 7;
      const count = new Date(year, month + 1, 0).getDate();
      let day = 1 - lead;
      for (let r = 0; r < 6 && day <= count; r += 1) {
        const row = document.createElement('tr');
        for (let c = 0; c < 7; c += 1, day += 1) {
          const td = document.createElement('td');
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ik-calendar-month__day';
          if (day < 1 || day > count) {
            btn.classList.add('ik-calendar-month__day--blank');
            btn.disabled = true;
            btn.tabIndex = -1;
          } else {
            btn.textContent = String(day);
            const wd = new Date(year, month, day).getDay();
            if (wd === 0 || wd === 6) btn.classList.add('ik-calendar-month__day--weekend');
            const isToday = day === now.getDate() && month === now.getMonth() && year === now.getFullYear();
            if (isToday) { btn.classList.add('ik-calendar-month__day--today'); btn.setAttribute('aria-current', 'date'); }
            const text = marks[`${pad(month + 1)}-${pad(day)}`];
            const label = `${MONTHS[month]} ${day}`;
            btn.setAttribute('aria-label', text ? `${label}, marked: ${text}` : label);
            if (text) {
              btn.classList.add('ik-calendar-month__day--marked');
              btn.addEventListener('click', () => {
                body.querySelectorAll('.ik-calendar-month__day--picked').forEach((p) => p.classList.remove('ik-calendar-month__day--picked'));
                btn.classList.add('ik-calendar-month__day--picked');
                if (note) note.textContent = `${label}: ${text}`;
              });
            } else {
              btn.addEventListener('click', () => { if (note) note.textContent = `${label}: nothing scribbled here. A free day!`; });
            }
          }
          td.appendChild(btn);
          row.appendChild(td);
        }
        body.appendChild(row);
      }
    };

    root.querySelectorAll('.ik-calendar-month__nav').forEach((b) => {
      b.addEventListener('click', () => {
        month += Number(b.dataset.dir);
        if (month < 0) { month = 11; year -= 1; }
        if (month > 11) { month = 0; year += 1; }
        if (note) note.textContent = 'Tap a circled day to read my scribble.';
        render();
      });
    });
    const back = root.querySelector('.ik-calendar-month__today');
    if (back) back.addEventListener('click', () => { year = now.getFullYear(); month = now.getMonth(); render(); });
    render();
  });
})();
