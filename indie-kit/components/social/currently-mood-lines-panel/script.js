(() => {
  'use strict';
  const KEY = 'ik:currently-mood-lines-panel';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const MOODS = [
    { name: 'cosy', mouth: 'M15 29q9 9 18 0', eye: 2.5, face: '#ffd9a0' },
    { name: 'sleepy', mouth: 'M18 32h12', eye: 0.9, face: '#d9d4f2' },
    { name: 'excited', mouth: 'M14 27q10 14 20 0z', eye: 3.2, face: '#ffe27a' },
    { name: 'grumpy', mouth: 'M16 33q8-8 16 0', eye: 2.5, face: '#f6b4a4' }
  ];
  const PAGES = [
    { eating: 'toast with too much honey', drinking: 'barley tea, third cup', listening: '"Rain on a Tin Roof" - the Paper Lanterns', watching: 'a baking show with a very calm judge', playing: 'a farming game, still on day 3', reading: 'a field guide to local moths' },
    { eating: 'cold dumplings, no regrets', drinking: 'fizzy plum soda', listening: '"Slow Boat to Laundry Day" - Mildred Static', watching: 'old cartoons about a bicycle thief', playing: 'a tiny puzzle game about stacking socks', reading: 'a zine on pressing flowers' },
    { eating: 'a very serious peach', drinking: 'water, because I should', listening: '"Night Bus Lullaby" - the Moth Choir', watching: 'a documentary on lighthouses', playing: 'nothing, the console is resting', reading: 'my own old diary (cringe)' }
  ];

  document.querySelectorAll('.ik-currently-mood-lines-panel').forEach((root) => {
    const moodBtn = root.querySelector('.ik-currently-mood-lines-panel__mood');
    const moodName = root.querySelector('.ik-currently-mood-lines-panel__mood-name b');
    const mouth = root.querySelector('.ik-currently-mood-lines-panel__mouth');
    const eyes = root.querySelectorAll('[class*="__eye-"]');
    const face = root.querySelector('svg circle');
    const time = root.querySelector('.ik-currently-mood-lines-panel__time');
    const refresh = root.querySelector('.ik-currently-mood-lines-panel__refresh');
    if (!moodBtn) return;

    let mood = 0;
    let page = 0;
    let stamp = null;
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved) { mood = saved.mood % MOODS.length; page = saved.page % PAGES.length; stamp = saved.stamp; }
    } catch (err) { /* ignore */ }

    const fmt = (d) => d.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });

    const draw = () => {
      const m = MOODS[mood];
      if (mouth) mouth.setAttribute('d', m.mouth);
      eyes.forEach((e) => e.setAttribute('r', String(m.eye)));
      if (face) face.setAttribute('fill', m.face);
      if (moodName) moodName.textContent = m.name;
      moodBtn.setAttribute('aria-label', `Mood: ${m.name}. Press to change.`);
      root.querySelectorAll('[data-line]').forEach((dd) => { dd.textContent = PAGES[page][dd.dataset.line]; });
      if (stamp && time) {
        const d = new Date(stamp);
        time.dateTime = d.toISOString();
        time.textContent = fmt(d);
      }
    };
    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify({ mood, page, stamp })); } catch (err) { /* ignore */ }
    };

    moodBtn.addEventListener('click', () => { mood = (mood + 1) % MOODS.length; stamp = new Date().toISOString(); draw(); save(); });
    if (refresh) {
      refresh.addEventListener('click', () => {
        page = (page + 1) % PAGES.length;
        stamp = new Date().toISOString();
        draw();
        save();
        if (!reduce.matches) {
          root.classList.remove('is-flipping');
          void root.offsetWidth;
          root.classList.add('is-flipping');
        }
      });
    }
    draw();
  });
})();
