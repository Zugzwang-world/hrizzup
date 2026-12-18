(() => {
  'use strict';
  const KEY = 'ik:cozy-splash-gate-stacked-sections';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  const load = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (err) { return {}; }
  };
  const save = (data) => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (err) { /* private mode */ }
  };

  document.querySelectorAll('.ik-cozy-splash-gate-stacked-sections').forEach((root) => {
    const state = Object.assign({ mood: 'feeling crunchy', fed: 2, drawer: [] }, load());
    const petName = (root.dataset.ikPet || 'the pet').toLowerCase();

    // mood tracker
    const moodText = root.querySelector('[data-ik-mood-text]');
    const moodButtons = root.querySelectorAll('[data-ik-mood]');
    const showMood = () => {
      if (moodText) moodText.textContent = state.mood;
      moodButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikMood === state.mood)));
    };
    moodButtons.forEach((b) => b.addEventListener('click', () => { state.mood = b.dataset.ikMood; showMood(); save(state); }));
    showMood();

    // pet
    const blob = root.querySelector('[data-ik-feed]');
    const meter = root.querySelector('.ik-cozy-splash-gate-stacked-sections__meter');
    const says = root.querySelector('[data-ik-says]');
    const mouth = root.querySelector('[data-ik-mouth]');
    const hearts = root.querySelector('.ik-cozy-splash-gate-stacked-sections__hearts');
    const lines = [
      `${petName} is starving (dramatically).`,
      `${petName} wants a snack.`,
      `${petName} is peckish.`,
      `${petName} is content.`,
      `${petName} is round and happy.`,
      `${petName} is full. please stop. (thank you.)`
    ];
    const paint = () => {
      state.fed = Math.max(0, Math.min(5, state.fed));
      if (meter) {
        meter.setAttribute('aria-valuenow', String(state.fed));
        [...meter.children].forEach((c, i) => c.classList.toggle('is-full', i < state.fed));
      }
      if (says) says.textContent = lines[state.fed];
      if (mouth) mouth.setAttribute('d', state.fed >= 3 ? 'M40 56q10 12 20 0' : state.fed === 0 ? 'M40 64q10-8 20 0' : 'M40 60q10 4 20 0');
    };
    if (blob) {
      blob.addEventListener('click', () => {
        state.fed += 1;
        paint();
        save(state);
        if (reduced.matches) return;
        blob.classList.remove('is-munching');
        void blob.offsetWidth;
        blob.classList.add('is-munching');
        const heart = document.createElement('b');
        heart.textContent = '\u2665';
        heart.style.left = `${25 + Math.random() * 50}%`;
        hearts.appendChild(heart);
        setTimeout(() => heart.remove(), 1300);
      });
    }
    paint();
    // hunger creeps back slowly, only while the tab is visible
    setInterval(() => {
      if (document.hidden || state.fed <= 0) return;
      state.fed -= 1;
      paint();
      save(state);
    }, 25000);

    // link exchange
    const add = root.querySelector('.ik-cozy-splash-gate-stacked-sections__add');
    const panel = root.querySelector('.ik-cozy-splash-gate-stacked-sections__panel');
    if (add && panel) {
      add.addEventListener('click', () => {
        const open = panel.hidden;
        panel.hidden = !open;
        add.setAttribute('aria-expanded', String(open));
      });
    }
    const copy = root.querySelector('[data-ik-copy]');
    const code = root.querySelector('#ik-cozy-code');
    if (copy && code) {
      copy.addEventListener('click', () => {
        code.focus();
        code.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        copy.textContent = ok ? 'copied!' : 'press ctrl+c';
        setTimeout(() => { copy.textContent = 'copy'; }, 1800);
      });
    }
    const list = root.querySelector('.ik-cozy-splash-gate-stacked-sections__neighbours');
    const form = root.querySelector('.ik-cozy-splash-gate-stacked-sections__form');
    const addNeighbour = (name) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = '#';
      a.textContent = name;
      li.appendChild(a);
      list.appendChild(li);
    };
    state.drawer.forEach(addNeighbour);
    if (form && list) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.elements.name;
        const name = input.value.trim().slice(0, 24);
        if (!name) return;
        addNeighbour(name);
        state.drawer.push(name);
        save(state);
        input.value = '';
      });
    }
  });
})();
