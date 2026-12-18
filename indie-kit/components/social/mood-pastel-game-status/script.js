(() => {
  'use strict';
  const KEY = 'ik:mood-pastel-game-status';
  const MOODS = ['happy', 'sleepy', 'grumpy', 'starry'];
  const STATES = [
    { cls: '', state: 'online', game: 'Moss Hollow', note: 'in game for' },
    { cls: 'busy', state: 'in a match', game: 'Lantern Duel', note: 'in game for' },
    { cls: 'away', state: 'away', game: 'Moss Hollow', note: 'last seen' },
  ];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-mood-pastel-game-status').forEach((root) => {
    const q = (s) => root.querySelector('.ik-mood-pastel-game-status__' + s);
    const word = q('word');
    const date = q('date');
    const stateEl = q('badge-state');
    const gameEl = q('badge-game');
    const timeEl = q('badge-time');
    const picks = root.querySelectorAll('.ik-mood-pastel-game-status__pick');
    if (!word || !stateEl) return;

    const setMood = (m) => {
      MOODS.forEach((x) => root.classList.toggle('ik-mood-pastel-game-status--' + x, x === m));
      word.textContent = m;
      picks.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikMood === m)));
      if (date) date.textContent = 'updated just now';
    };

    let start = 'sleepy';
    try {
      const saved = localStorage.getItem(KEY);
      if (MOODS.includes(saved)) start = saved;
    } catch (err) { /* private mode */ }
    setMood(start);

    picks.forEach((b) => b.addEventListener('click', () => {
      setMood(b.dataset.ikMood);
      try { localStorage.setItem(KEY, b.dataset.ikMood); } catch (err) { /* private mode */ }
    }));

    // Pretend live status: a real page would swap in a status image or an API reply.
    let idx = 0;
    let minutes = 12;
    const paint = () => {
      const s = STATES[idx];
      STATES.forEach((x) => { if (x.cls) root.classList.toggle('ik-mood-pastel-game-status--' + x.cls, x === s); });
      stateEl.textContent = s.state;
      gameEl.textContent = s.game;
      timeEl.textContent = s.note + ' ' + Math.floor(minutes / 60) + 'h ' + (minutes % 60) + 'm';
    };
    paint();
    const every = Math.max(3, parseInt(root.dataset.ikCycle, 10) || 7) * 1000;
    const timer = setInterval(() => {
      if (document.hidden || reduce.matches) return;
      idx = (idx + 1) % STATES.length;
      minutes += 7;
      paint();
    }, every);
    window.addEventListener('pagehide', () => clearInterval(timer));
  });
})();
