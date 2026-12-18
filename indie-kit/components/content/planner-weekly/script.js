(() => {
  'use strict';
  const KEY = 'ik:planner-weekly';

  document.querySelectorAll('.ik-planner-weekly').forEach((root, inst) => {
    const days = [...root.querySelectorAll('.ik-planner-weekly__day')];
    const count = root.querySelector('.ik-planner-weekly__count');
    const form = root.querySelector('.ik-planner-weekly__add');
    const input = root.querySelector('.ik-planner-weekly__input');
    const select = root.querySelector('.ik-planner-weekly__select');
    const reset = root.querySelector('.ik-planner-weekly__reset');

    // Read the starter to-dos out of the markup once.
    const initial = {};
    days.forEach((day) => {
      initial[day.dataset.day] = [...day.querySelectorAll('li')].map((li) => ({
        t: li.textContent.trim(),
        d: li.dataset.done === '1',
      }));
    });

    let state = JSON.parse(JSON.stringify(initial));
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && typeof saved === 'object') state = saved;
    } catch (err) { /* private mode or bad data: keep the starter week */ }

    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* ignore */ }
    };

    let uid = 0;
    const render = () => {
      let total = 0;
      let done = 0;
      days.forEach((day) => {
        const list = day.querySelector('.ik-planner-weekly__list');
        list.textContent = '';
        (state[day.dataset.day] || []).forEach((task, i) => {
          uid += 1;
          const li = document.createElement('li');
          li.className = 'ik-planner-weekly__item';
          const box = document.createElement('input');
          box.type = 'checkbox';
          box.id = `ik-pw-task-${inst}-${uid}`;
          box.checked = !!task.d;
          const label = document.createElement('label');
          label.htmlFor = box.id;
          const text = document.createElement('span');
          text.textContent = task.t;
          label.appendChild(text);
          box.addEventListener('change', () => {
            state[day.dataset.day][i].d = box.checked;
            save();
            render();
          });
          li.append(box, label);
          list.appendChild(li);
          total += 1;
          if (task.d) done += 1;
        });
      });
      count.textContent = `${done} of ${total} done`;
    };

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      const key = select.value;
      (state[key] = state[key] || []).push({ t: text, d: false });
      input.value = '';
      save();
      render();
      input.focus();
    });

    reset.addEventListener('click', () => {
      state = JSON.parse(JSON.stringify(initial));
      try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
      render();
    });

    render();
  });
})();
