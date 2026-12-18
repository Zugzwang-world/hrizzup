(() => {
  'use strict';
  const KEY = 'ik:lily-divider-plant-pets-column';
  const MOODS = ['thirsty (•ᴗ•)', 'sleepy (-_-)', 'content (◕‿◕)', 'thriving ヽ(♡‿♡)ノ'];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-lily-divider-plant-pets-column').forEach((root) => {
    const pets = [...root.querySelectorAll('.ik-lily-divider-plant-pets-column__pet')];
    const start = pets.map((p) => parseInt(p.dataset.stage, 10) || 0);
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (err) { saved = null; }

    const show = (pet, stage) => {
      pet.dataset.stage = String(stage);
      const out = pet.querySelector('output');
      const btn = pet.querySelector('button');
      if (out) out.textContent = MOODS[Math.min(MOODS.length - 1, stage + (stage === 0 ? 0 : 1))];
      if (btn) btn.textContent = stage >= 3 ? 'fully grown!' : 'water';
      if (btn) btn.disabled = stage >= 3;
    };
    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify(pets.map((p) => parseInt(p.dataset.stage, 10)))); } catch (err) { /* private mode */ }
    };

    pets.forEach((pet, i) => {
      show(pet, Array.isArray(saved) && Number.isInteger(saved[i]) ? Math.min(3, Math.max(0, saved[i])) : start[i]);
      pet.querySelector('button').addEventListener('click', () => {
        const next = Math.min(3, parseInt(pet.dataset.stage, 10) + 1);
        show(pet, next);
        if (!reduce.matches) {
          pet.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-4px)' }, { transform: 'translateY(0)' }], { duration: 300 });
        }
        save();
      });
    });

    const reset = root.querySelector('.ik-lily-divider-plant-pets-column__reset');
    if (reset) {
      reset.addEventListener('click', () => {
        pets.forEach((pet, i) => show(pet, start[i]));
        try { localStorage.removeItem(KEY); } catch (err) { /* private mode */ }
      });
    }
  });
})();
