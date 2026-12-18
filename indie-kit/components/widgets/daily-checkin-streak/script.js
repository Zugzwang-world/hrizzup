(() => {
  'use strict';
  const KEY = 'ik:daily-checkin-streak';
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DAY = 86400000;

  const pad = (n) => String(n).padStart(2, '0');
  const keyOf = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const addDays = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return x; };
  const num = (k) => { const [y, m, d] = k.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / DAY); };

  const MESSAGES = {
    1: 'First stamp! Welcome aboard.',
    3: 'Three in a row. You are officially a regular.',
    7: 'Seven days! That one is gold.',
    14: 'Two weeks. The site owner is blushing.'
  };

  document.querySelectorAll('.ik-daily-checkin-streak').forEach((root) => {
    const q = (s) => root.querySelector('.ik-daily-checkin-streak__' + s);
    const grid = q('grid'), go = q('go'), msg = q('msg');
    const weeks = Math.max(1, Math.min(8, parseInt(root.dataset.ikWeeks, 10) || 4));
    let days = null;

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (Array.isArray(saved)) days = saved.filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s));
    } catch (err) { /* ignore */ }
    if (days === null) {
      days = [];
      // First visit: a believable history so the card is not empty. Reset clears it.
      if (root.dataset.ikSeed === '1') [1, 2, 3, 4, 6, 7, 10, 11, 12, 15].forEach((n) => days.push(keyOf(addDays(new Date(), -n))));
    }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(days)); } catch (err) { /* ignore */ } };

    const stats = () => {
      const set = new Set(days);
      const nums = [...set].map(num).sort((a, b) => a - b);
      let best = 0, run = 0;
      nums.forEach((n, i) => { run = i > 0 && n === nums[i - 1] + 1 ? run + 1 : 1; if (run > best) best = run; });
      const today = new Date();
      let cur = 0;
      let d = set.has(keyOf(today)) ? today : addDays(today, -1);
      while (set.has(keyOf(d))) { cur += 1; d = addDays(d, -1); }
      return { cur, best, total: set.size, set };
    };

    const render = (newKey) => {
      const { cur, best, total, set } = stats();
      const today = new Date();
      const todayKey = keyOf(today);
      const dow = (today.getDay() + 6) % 7;                 // Monday = 0
      const start = addDays(today, -dow - 7 * (weeks - 1));
      grid.replaceChildren();
      for (let i = 0; i < weeks * 7; i += 1) {
        const d = addDays(start, i), k = keyOf(d);
        const li = document.createElement('li');
        li.className = 'ik-daily-checkin-streak__cell';
        const n = document.createElement('span');
        n.className = 'ik-daily-checkin-streak__num';
        n.textContent = d.getDate();
        const mark = document.createElement('span');
        mark.className = 'ik-daily-checkin-streak__mark';
        mark.style.setProperty('--ik-tilt', ((i * 37) % 17 - 8) + 'deg');
        mark.textContent = '\u2605';
        li.append(n, mark);
        if (k > todayKey) li.classList.add('ik-daily-checkin-streak__cell--future');
        if (k === todayKey) li.classList.add('ik-daily-checkin-streak__cell--today');
        if (set.has(k)) {
          li.classList.add('ik-daily-checkin-streak__cell--on');
          // gold when it completes a 7-day run
          let run = 0, x = d;
          while (set.has(keyOf(x))) { run += 1; x = addDays(x, -1); }
          if (run % 7 === 0) li.classList.add('ik-daily-checkin-streak__cell--gold');
          if (k === newKey && !reduce) li.classList.add('ik-daily-checkin-streak__cell--new');
        }
        li.setAttribute('aria-label', d.toDateString() + (set.has(k) ? ', stamped' : k > todayKey ? ', not yet' : ', no stamp'));
        grid.appendChild(li);
      }
      q('streak').textContent = cur;
      q('best').textContent = best;
      q('total').textContent = total;
      const done = set.has(todayKey);
      go.disabled = done;
      go.textContent = done ? 'Stamped for today' : 'Stamp today!';
      return { cur, done };
    };

    go.addEventListener('click', () => {
      const k = keyOf(new Date());
      if (days.includes(k)) return;
      days.push(k);
      save();
      const { cur } = render(k);
      msg.textContent = MESSAGES[cur] || ('Stamped! ' + cur + ' day' + (cur === 1 ? '' : 's') + ' in a row.');
    });
    q('reset').addEventListener('click', () => {
      days = [];
      save();
      render();
      msg.textContent = 'Fresh card. Nothing stamped yet.';
    });

    const first = render();
    msg.textContent = first.done ? 'Already stamped today. See you tomorrow!' : (first.cur ? 'Streak alive at ' + first.cur + '. Stamp today to keep it.' : 'No stamp yet today.');
  });
})();
