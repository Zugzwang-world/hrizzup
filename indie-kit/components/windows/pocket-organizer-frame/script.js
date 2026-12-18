(() => {
  'use strict';
  const KEY = 'ik:pocket-organizer-frame';
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const EVENTS = { 8: 'Rollerblading with Ace, 3pm. Wear the wrist guards.', 14: 'Library fine day. Pay 40 cents. Weep.', 21: "Mum's birthday!! Card is hidden in the freezer.", 27: 'Mall trip, 2pm. Do not spend it all on stickers.' };

  const read = (k, fallback) => {
    try { const v = localStorage.getItem(`${KEY}:${k}`); return v === null ? fallback : JSON.parse(v); } catch (err) { return fallback; }
  };
  const write = (k, v) => { try { localStorage.setItem(`${KEY}:${k}`, JSON.stringify(v)); } catch (err) { /* ignore */ } };

  document.querySelectorAll('.ik-pocket-organizer-frame').forEach((root, inst) => {
    const q = (s) => root.querySelector(s);
    const qa = (s) => [...root.querySelectorAll(s)];
    const year = parseInt(root.dataset.ikYear, 10) || 1997;
    const month = Number.isNaN(parseInt(root.dataset.ikMonth, 10)) ? 10 : parseInt(root.dataset.ikMonth, 10);
    const today = parseInt(root.dataset.ikToday, 10) || 1;
    const body = q('[data-ik-body]');
    const title = q('[data-ik-apptitle]');
    const clock = q('[data-ik-clock]');
    if (!body) return;

    const cls = (n) => `ik-pocket-organizer-frame__${n}`;

    // Dates
    const cal = q('[data-ik-cal]');
    const eventEl = q('[data-ik-event]');
    q('[data-ik-monthname]').textContent = `${MONTHS[month]} ${year}`;
    if (clock) clock.textContent = `${DAYS[new Date(year, month, today).getDay()]} ${today} ${MONTHS[month].slice(0, 3)}`;
    DAYS.forEach((d) => { const s = document.createElement('span'); s.className = cls('dow'); s.textContent = d[0]; s.setAttribute('aria-hidden', 'true'); cal.appendChild(s); });
    const first = new Date(year, month, 1).getDay();
    const count = new Date(year, month + 1, 0).getDate();
    for (let i = 0; i < first; i += 1) { const b = document.createElement('span'); b.className = `${cls('day')} ${cls('day--blank')}`; cal.appendChild(b); }
    const dayBtns = [];
    for (let d = 1; d <= count; d += 1) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = cls('day') + (d === today ? ` ${cls('day--today')}` : '') + (EVENTS[d] ? ` ${cls('day--event')}` : '');
      b.textContent = String(d);
      b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', `${d} ${MONTHS[month]}${EVENTS[d] ? ', has an event' : ''}`);
      b.addEventListener('click', () => {
        dayBtns.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
        eventEl.textContent = EVENTS[d] ? `${d} ${MONTHS[month].slice(0, 3)}: ${EVENTS[d]}` : `${d} ${MONTHS[month].slice(0, 3)}: nothing planned. Lovely.`;
      });
      dayBtns.push(b);
      cal.appendChild(b);
    }
    eventEl.textContent = 'Tap a day. Dots mark events.';

    // Names
    const card = q('[data-ik-card]');
    const people = qa('[data-ik-contacts] button');
    people.forEach((b) => b.addEventListener('click', () => {
      people.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      card.textContent = `${b.dataset.ikName} / tel ${b.dataset.ikTel} / ${b.dataset.ikNote}`;
    }));

    // To-do
    const todoList = q('[data-ik-todos]');
    const form = q('[data-ik-addform]');
    const input = form.querySelector('input');
    let todos = read('todos', null) || [{ t: 'Charge the organizer', d: true }, { t: 'Feed the virtual cat', d: false }, { t: 'Return library book', d: false }];
    const drawTodos = () => {
      todoList.textContent = '';
      todos.forEach((item, i) => {
        const li = document.createElement('li');
        const cb = document.createElement('input');
        cb.type = 'checkbox'; cb.id = `ik-poc-t${inst}-${i}`; cb.checked = item.d;
        const lb = document.createElement('label');
        lb.htmlFor = cb.id; lb.textContent = item.t;
        const del = document.createElement('button');
        del.type = 'button'; del.className = cls('del'); del.textContent = 'x'; del.setAttribute('aria-label', `Delete ${item.t}`);
        cb.addEventListener('change', () => { item.d = cb.checked; write('todos', todos); });
        del.addEventListener('click', () => { todos.splice(i, 1); write('todos', todos); drawTodos(); });
        li.append(cb, lb, del);
        todoList.appendChild(li);
      });
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const t = input.value.trim();
      if (!t) return;
      todos.push({ t, d: false });
      write('todos', todos);
      input.value = '';
      drawTodos();
    });

    // Memo
    const memo = q('textarea');
    memo.value = read('memo', 'Remember: the 4th floor vending machine takes dimes.');
    memo.addEventListener('input', () => write('memo', memo.value));

    // Apps
    const apps = qa('[data-ik-app]');
    const goBtns = qa('[data-ik-go]');
    const go = (name) => {
      apps.forEach((a) => { a.hidden = a.dataset.ikApp !== name; });
      goBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikGo === name)));
      if (title) title.textContent = goBtns.find((b) => b.dataset.ikGo === name).textContent.slice(1);
      body.scrollTop = 0;
    };
    goBtns.forEach((b) => b.addEventListener('click', () => go(b.dataset.ikGo)));
    qa('[data-ik-scroll]').forEach((b) => b.addEventListener('click', () => {
      body.scrollBy({ top: parseInt(b.dataset.ikScroll, 10) * body.clientHeight * 0.7 });
    }));
    q('[data-ik-reset]').addEventListener('click', () => {
      todos = [{ t: 'Charge the organizer', d: true }, { t: 'Feed the virtual cat', d: false }, { t: 'Return library book', d: false }];
      write('todos', todos);
      memo.value = 'Remember: the 4th floor vending machine takes dimes.';
      write('memo', memo.value);
      drawTodos();
      go('dates');
    });

    drawTodos();
    go('dates');
  });
})();
