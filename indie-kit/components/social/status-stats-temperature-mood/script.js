(() => {
  'use strict';
  const KEY = 'ik:status-stats-temperature-mood';
  const MOODS = ['grim', 'meh', 'content', 'glad', 'giddy'];
  // mouth curves from a frown to a wide grin (path d strings)
  const MOUTHS = [
    'M32 74 Q50 58 68 74',
    'M34 70 L66 70',
    'M32 66 Q50 76 68 66',
    'M30 63 Q50 84 70 63',
    'M28 60 Q50 94 72 60'
  ];

  function tempWord(t) {
    if (t <= 10) return 'frosty';
    if (t <= 17) return 'chilly';
    if (t <= 23) return 'cosy';
    if (t <= 28) return 'toasty';
    return 'sauna';
  }

  document.querySelectorAll('.ik-status-stats-temperature-mood').forEach((root) => {
    const mouth = root.querySelector('.ik-status-stats-temperature-mood__mouth');
    const name = root.querySelector('.ik-status-stats-temperature-mood__mood-name b');
    const word = root.querySelector('.ik-status-stats-temperature-mood__mood-word');
    const buttons = [...root.querySelectorAll('[data-ik-pick]')];
    const range = root.querySelector('.ik-status-stats-temperature-mood__range');
    const out = root.querySelector('.ik-status-stats-temperature-mood__temp-out');
    const merc = root.querySelector('.ik-status-stats-temperature-mood__mercury');
    const min = Number(range.min);
    const max = Number(range.max);

    let mood = parseInt(root.dataset.ikMood, 10);
    if (Number.isNaN(mood)) mood = 2;
    let temp = parseInt(root.dataset.ikTemp, 10) || 21;
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && MOODS[saved.mood]) mood = saved.mood;
      if (saved && saved.temp >= min && saved.temp <= max) temp = saved.temp;
    } catch (err) { /* ignore */ }

    function paint() {
      root.dataset.ikMood = String(mood);
      mouth.setAttribute('d', MOUTHS[mood]);
      name.textContent = MOODS[mood];
      word.textContent = MOODS[mood];
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.ikPick) === mood)));
      out.textContent = `${temp}\u00b0C, ${tempWord(temp)}`;
      range.value = String(temp);
      root.style.setProperty('--ik-fill', String((temp - min) / (max - min)));
    }
    function save() {
      try { localStorage.setItem(KEY, JSON.stringify({ mood, temp })); } catch (err) { /* private mode */ }
    }

    buttons.forEach((b) => b.addEventListener('click', () => {
      mood = Number(b.dataset.ikPick);
      paint(); save();
    }));
    range.addEventListener('input', () => {
      temp = Number(range.value);
      paint(); save();
    });
    paint();
  });
})();
