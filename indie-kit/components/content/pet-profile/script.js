(() => {
  'use strict';
  const KEY = 'ik:pet-profile';
  const clamp = (n) => Math.max(0, Math.min(10, n));

  document.querySelectorAll('.ik-pet-profile').forEach((root) => {
    const meters = {};
    root.querySelectorAll('[data-stat]').forEach((m) => { meters[m.dataset.stat] = m; });
    const bubble = root.querySelector('.ik-pet-profile__bubble');

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved) Object.keys(meters).forEach((k) => { if (typeof saved[k] === 'number') meters[k].value = clamp(saved[k]); });
    } catch (err) { /* ignore */ }

    const acts = {
      feed: { tummy: 3, joy: 1, zoom: 0, say: 'nom nom nom. 10/10 would eat again.' },
      pet: { tummy: 0, joy: 3, zoom: 0, say: 'prrrrrr. ok. a bit more. there.' },
      play: { tummy: -2, joy: 2, zoom: 4, say: 'ZOOMIES! the hallway is lava!' },
      nap: { tummy: -1, joy: 1, zoom: -4, say: 'zzz... five more minutes... zzz' },
    };

    const mood = () => {
      root.classList.toggle('is-sleepy', meters.zoom.value < 1);
      root.classList.toggle('is-sad', meters.tummy.value < 2 || meters.joy.value < 2);
    };

    root.querySelectorAll('[data-act]').forEach((b) => {
      b.addEventListener('click', () => {
        const a = acts[b.dataset.act];
        if (!a) return;
        ['tummy', 'joy', 'zoom'].forEach((k) => { meters[k].value = clamp(Number(meters[k].value) + a[k]); });
        let line = a.say;
        if (meters.tummy.value < 2) line = 'my bowl is empty. this is a crisis.';
        bubble.textContent = line;
        mood();
        root.classList.remove('is-bounce');
        void root.offsetWidth;
        root.classList.add('is-bounce');
        try {
          localStorage.setItem(KEY, JSON.stringify({ tummy: meters.tummy.value, joy: meters.joy.value, zoom: meters.zoom.value }));
        } catch (err) { /* ignore */ }
      });
    });
    mood();
  });
})();
