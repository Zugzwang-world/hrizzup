(() => {
  'use strict';
  const KEY = 'ik:hand-updated-joke-counter';
  const DAY = 86400000;

  document.querySelectorAll('.ik-hand-updated-joke-counter').forEach((root) => {
    const num = root.querySelector('[data-ik-num]');
    const unit = root.querySelector('[data-ik-unit]');
    const tally = root.querySelector('[data-ik-tally]');
    const when = root.querySelector('[data-ik-when]');
    const stale = root.querySelector('[data-ik-stale]');
    const edit = root.querySelector('[data-ik-edit]');
    const form = root.querySelector('[data-ik-form]');
    const input = form.querySelector('input');
    const msg = root.querySelector('[data-ik-msg]');
    const rub = root.querySelector('[data-ik-rub]');

    let count = parseInt(root.dataset.ikStart, 10) || 0;
    let day = root.dataset.ikUpdated || '2026-03-02';

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && Number.isInteger(saved.count) && typeof saved.day === 'string') {
        count = saved.count;
        day = saved.day;
      }
    } catch (err) { /* use the written-in number */ }

    const div = (cls) => {
      const el = document.createElement('span');
      el.className = 'ik-hand-updated-joke-counter__' + cls;
      return el;
    };

    const draw = (wrote) => {
      num.textContent = String(count);
      unit.textContent = count === 1 ? 'joke' : 'jokes';
      when.textContent = day;
      when.setAttribute('datetime', day);
      const age = Math.floor((Date.now() - new Date(day + 'T12:00:00').getTime()) / DAY);
      stale.textContent = age > 30 ? '(' + age + ' days ago, so it is probably wrong)' : age >= 0 ? '(' + age + ' days ago)' : '';
      stale.className = age > 30 ? 'ik-hand-updated-joke-counter__stale' : '';
      tally.textContent = '';
      if (count === 0) {
        const p = document.createElement('p');
        p.className = 'ik-hand-updated-joke-counter__empty';
        p.textContent = '(no tally marks. the chalk is bored.)';
        tally.appendChild(p);
      }
      const shown = Math.min(count, 100);
      for (let left = shown; left > 0; left -= 5) {
        const group = div('group');
        const n = Math.min(5, left);
        for (let i = 0; i < Math.min(n, 4); i += 1) group.appendChild(div('stroke'));
        if (n === 5) group.classList.add('ik-hand-updated-joke-counter__group--five');
        tally.appendChild(group);
      }
      if (wrote) {
        num.classList.remove('ik-hand-updated-joke-counter__num--wrote');
        void num.offsetWidth;
        num.classList.add('ik-hand-updated-joke-counter__num--wrote');
      }
    };

    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify({ count, day })); } catch (err) { /* keep it in memory */ }
    };
    const today = () => {
      const d = new Date();
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    };

    edit.addEventListener('click', () => {
      const open = form.hidden;
      form.hidden = !open;
      edit.setAttribute('aria-expanded', String(open));
      if (open) { input.value = String(count); input.focus(); input.select(); }
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const next = parseInt(input.value, 10);
      if (!Number.isInteger(next) || next < 0 || next > 9999) {
        msg.textContent = 'That is not a number I can write. Try 0 to 9999.';
        return;
      }
      count = next;
      day = today();
      save();
      draw(true);
      msg.textContent = 'Written down: ' + count + (count === 1 ? ' joke' : ' jokes') + '. Nobody counted them but me.';
      form.hidden = true;
      edit.setAttribute('aria-expanded', 'false');
      edit.focus();
    });
    rub.addEventListener('click', () => {
      count = 0;
      day = today();
      try { localStorage.removeItem(KEY); } catch (err) { /* nothing to remove */ }
      input.value = '0';
      draw(true);
      msg.textContent = 'Rubbed out. Back to the written-in number.';
      count = parseInt(root.dataset.ikStart, 10) || 0;
      day = root.dataset.ikUpdated || '2026-03-02';
      draw(false);
    });

    draw(false);
  });
})();
