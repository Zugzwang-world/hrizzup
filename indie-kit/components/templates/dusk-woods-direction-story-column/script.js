(() => {
  'use strict';
  const NAME = 'ik-dusk-woods-direction-story-column';
  const KEY = 'ik:dusk-woods-direction-story-column';

  document.querySelectorAll('.' + NAME).forEach((root) => {
    const part = (name) => '.' + NAME + '__' + name;
    const rooms = [...root.querySelectorAll(part('room'))];
    if (!rooms.length) return;

    const has = (id) => rooms.some((room) => room.dataset.ikRoom === id);
    const start = has(root.dataset.ikStart) ? root.dataset.ikStart : rooms[0].dataset.ikRoom;
    const dirs = [...root.querySelectorAll(part('dir'))];
    const steps = root.querySelector(part('steps'));
    const count = root.querySelector(part('count'));
    const here = root.querySelector(part('here'));
    const fresh = () => ({ room: start, path: [start], taken: 0 });

    // The walk is remembered on this device only, so a visitor can pick it up tomorrow.
    let state = fresh();
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && has(saved.room) && Array.isArray(saved.path) && saved.path.every(has)) {
        state = { room: saved.room, path: saved.path.slice(-12), taken: Number(saved.taken) || 0 };
      }
    } catch (err) {
      state = fresh();
    }
    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* private mode: walk on */ }
    };

    const nameOf = (id) => {
      const room = rooms.find((r) => r.dataset.ikRoom === id);
      const place = room && room.querySelector(part('place'));
      return place ? place.textContent : id;
    };

    const show = (moveFocus) => {
      let current = rooms[0];
      rooms.forEach((room) => {
        const on = room.dataset.ikRoom === state.room;
        room.hidden = !on;
        if (on) current = room;
      });
      // The compass repeats the exits written into the room's own paragraph.
      dirs.forEach((button) => {
        const dir = button.dataset.ikDir;
        const exit = current.querySelector('[data-ik-go][data-ik-dir="' + dir + '"]');
        button.disabled = !exit;
        button.dataset.ikGo = exit ? exit.dataset.ikGo : '';
        button.setAttribute('aria-label', exit ? dir + ', to ' + nameOf(exit.dataset.ikGo) : dir + ', no way through');
      });
      if (here) here.textContent = nameOf(state.room);
      if (count) count.textContent = String(state.taken);
      if (steps) {
        steps.textContent = '';
        state.path.forEach((id) => {
          const item = document.createElement('li');
          item.textContent = nameOf(id);
          steps.appendChild(item);
        });
      }
      if (moveFocus) {
        const place = current.querySelector(part('place'));
        if (place) place.focus();
      }
    };

    root.addEventListener('click', (event) => {
      const link = event.target.closest('[data-ik-go]');
      if (!link || !root.contains(link)) return;
      event.preventDefault();
      const to = link.dataset.ikGo;
      if (to === 'restart') {
        state = fresh();
      } else if (has(to)) {
        state.room = to;
        state.taken += 1;
        state.path = state.path.concat(to).slice(-12);
      } else {
        return;
      }
      save();
      root.classList.add(NAME + '--stepped');
      show(true);
    });

    root.classList.add(NAME + '--walking');
    show(false);
  });
})();
