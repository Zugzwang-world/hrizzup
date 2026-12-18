(() => {
  'use strict';
  const KEY = 'ik:sun-moon-button-wall-sprawl';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const load = (name, fallback) => {
    try {
      const v = localStorage.getItem(KEY + ':' + name);
      return v === null ? fallback : v;
    } catch (err) {
      return fallback;
    }
  };
  const save = (name, value) => {
    try { localStorage.setItem(KEY + ':' + name, String(value)); } catch (err) { /* private mode */ }
  };

  document.querySelectorAll('.ik-sun-moon-button-wall-sprawl').forEach((root) => {
    // Theme switch: sun / moon.
    const themeBtn = root.querySelector('.ik-sun-moon-button-wall-sprawl__theme');
    const themeText = root.querySelector('.ik-sun-moon-button-wall-sprawl__theme-text');
    const setTheme = (t) => {
      root.dataset.ikTheme = t;
      if (themeBtn) themeBtn.setAttribute('aria-pressed', String(t === 'dark'));
      if (themeText) themeText.textContent = t === 'dark' ? 'moonlight' : 'daylight';
    };
    setTheme(load('theme', root.dataset.ikTheme || 'light'));
    if (themeBtn) themeBtn.addEventListener('click', () => {
      const next = root.dataset.ikTheme === 'dark' ? 'light' : 'dark';
      setTheme(next);
      save('theme', next);
    });

    // Mood select.
    const select = root.querySelector('.ik-sun-moon-button-wall-sprawl__mood-select');
    const moodText = root.querySelector('.ik-sun-moon-button-wall-sprawl__mood-text');
    const moodFace = root.querySelector('.ik-sun-moon-button-wall-sprawl__mood-face');
    const setMood = (value) => {
      const parts = value.split('|');
      if (moodText) moodText.textContent = 'feeling: ' + parts[0];
      if (moodFace) moodFace.textContent = parts[1] || ':)';
    };
    if (select) {
      const saved = load('mood', null);
      if (saved && [...select.options].some((o) => o.value === saved)) select.value = saved;
      setMood(select.value);
      select.addEventListener('change', () => { setMood(select.value); save('mood', select.value); });
    }

    // Visitor counters.
    root.querySelectorAll('[data-ik-counter]').forEach((el) => {
      const id = el.dataset.ikCounter;
      let n = parseInt(el.dataset.ikStart, 10) || 0;
      const saved = parseInt(load('count-' + id, ''), 10);
      if (!Number.isNaN(saved)) n = saved;
      n += id === 'b' ? 2 : 1;
      save('count-' + id, n);
      const digits = el.querySelector('.ik-sun-moon-button-wall-sprawl__counter-digits');
      if (digits) digits.textContent = String(n).padStart(6, '0');
      el.setAttribute('aria-label', 'visitor count ' + n);
    });

    // Pocketchis: feed on click, hunger creeps back slowly.
    const pets = [...root.querySelectorAll('[data-ik-pet]')];
    const paint = (pet, hunger) => {
      const fill = pet.querySelector('.ik-sun-moon-button-wall-sprawl__meter-fill');
      const line = pet.querySelector('.ik-sun-moon-button-wall-sprawl__pet-line');
      const state = hunger < 35 ? 'hungry' : hunger > 80 ? 'full' : 'ok';
      pet.dataset.ikState = state;
      if (fill) fill.style.width = hunger + '%';
      if (line) line.textContent = state === 'hungry' ? 'hungry!' : state === 'full' ? 'stuffed :)' : 'peckish';
    };
    const levels = pets.map((pet) => {
      const saved = parseInt(load('pet-' + pet.dataset.ikPet, ''), 10);
      const n = Number.isNaN(saved) ? parseInt(pet.dataset.ikHunger, 10) || 50 : saved;
      paint(pet, n);
      return n;
    });
    pets.forEach((pet, i) => {
      const btn = pet.querySelector('.ik-sun-moon-button-wall-sprawl__pet-btn');
      if (!btn) return;
      btn.addEventListener('click', () => {
        levels[i] = Math.min(100, levels[i] + 18);
        paint(pet, levels[i]);
        save('pet-' + pet.dataset.ikPet, levels[i]);
      });
    });
    if (!reduce) {
      setInterval(() => {
        if (document.hidden) return;
        pets.forEach((pet, i) => {
          levels[i] = Math.max(5, levels[i] - 1);
          paint(pet, levels[i]);
        });
      }, 6000);
    }
  });
})();
