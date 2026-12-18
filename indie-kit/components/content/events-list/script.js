(() => {
  'use strict';
  const KEY = 'ik:events-list';

  document.querySelectorAll('.ik-events-list').forEach((root) => {
    const items = [...root.querySelectorAll('.ik-events-list__item')];
    const chips = [...root.querySelectorAll('.ik-events-list__chip')];
    const count = root.querySelector('.ik-events-list__count');
    const today = new Date().toISOString().slice(0, 10);
    let going = [];

    try { going = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (err) { going = []; }
    if (!Array.isArray(going)) going = [];

    items.forEach((li) => {
      const past = li.dataset.ikDate < today;
      li.classList.toggle('is-past', past);
      li.dataset.state = past ? 'past' : 'upcoming';
      const btn = li.querySelector('.ik-events-list__going');
      if (!past) {
        btn.disabled = false;
        const on = going.includes(li.dataset.id);
        btn.setAttribute('aria-pressed', String(on));
        btn.innerHTML = on ? '&#9829; going!' : '&#9825; going';
        btn.addEventListener('click', () => {
          const next = btn.getAttribute('aria-pressed') !== 'true';
          btn.setAttribute('aria-pressed', String(next));
          btn.innerHTML = next ? '&#9829; going!' : '&#9825; going';
          going = going.filter((id) => id !== li.dataset.id);
          if (next) going.push(li.dataset.id);
          try { localStorage.setItem(KEY, JSON.stringify(going)); } catch (err) { /* ignore */ }
        });
      } else {
        btn.disabled = true;
        btn.innerHTML = '&#10003; was fun';
      }
    });

    const apply = (name) => {
      let shown = 0;
      items.forEach((li) => {
        const show = name === 'all' || li.dataset.state === name;
        li.hidden = !show;
        if (show) shown += 1;
      });
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.filter === name)));
      count.textContent = `${shown} event${shown === 1 ? '' : 's'}`;
    };

    chips.forEach((c) => c.addEventListener('click', () => apply(c.dataset.filter)));
    apply('all');
  });
})();
