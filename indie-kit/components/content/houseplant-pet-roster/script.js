(() => {
  'use strict';
  const KEY = 'ik:houseplant-pet-roster';
  const NOTES = {
    happy: ['glowing. possibly smug.', 'sipping loudly', 'leaves up, spirits up'],
    ok: ['fine, thanks for asking', 'could go for a splash', 'doing plant things'],
    thirsty: ['drooping on purpose', 'sends dramatic sighs', 'is staring at the can']
  };

  document.querySelectorAll('.ik-houseplant-pet-roster').forEach((root) => {
    const pets = [...root.querySelectorAll('.ik-houseplant-pet-roster__pet')];
    const initial = pets.map((p) => Number(p.dataset.ikThirst) || 50);
    let levels = initial.slice();
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(saved) && saved.length === levels.length) levels = saved.map((n) => Math.max(0, Math.min(100, Number(n) || 0)));
    } catch (err) { /* ignore */ }

    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(levels)); } catch (err) { /* ignore */ } };
    const render = (i, pick) => {
      const pet = pets[i];
      const v = levels[i];
      const state = v >= 75 ? 'happy' : v >= 40 ? 'ok' : 'thirsty';
      pet.dataset.state = state;
      pet.style.setProperty('--ik-level', v + '%');
      const list = NOTES[state];
      pet.querySelector('.ik-houseplant-pet-roster__mood').textContent = list[pick % list.length];
    };
    pets.forEach((pet, i) => {
      render(i, i);
      const btn = pet.querySelector('.ik-houseplant-pet-roster__water');
      btn.addEventListener('click', () => {
        levels[i] = Math.min(100, levels[i] + 30);
        render(i, Math.floor(levels[i] / 7));
        pet.classList.remove('is-wet');
        void pet.offsetWidth;
        pet.classList.add('is-wet');
        save();
      });
    });
    const reset = root.querySelector('.ik-houseplant-pet-roster__reset');
    if (reset) reset.addEventListener('click', () => {
      levels = initial.map((n) => Math.max(5, n - 45));
      pets.forEach((_, i) => render(i, i + 1));
      save();
    });
  });
})();
