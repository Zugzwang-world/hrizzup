(() => {
  'use strict';
  const KEY = 'ik:currently-clock-mood-lines';
  const MOODS = ['cosy', 'busy', 'dreamy', 'gremlin'];
  // What I'm up to, by hour block; the mood adds a second half to the sentence.
  const DOING = [
    [0, 5, 'asleep, probably, with the cat on my feet'],
    [5, 9, 'making porridge and failing to wake up'],
    [9, 13, 'tinkering with this very website'],
    [13, 17, 'wandering the shops for stickers'],
    [17, 21, 'cooking something that smells promising'],
    [21, 24, 'watching rain on the window'],
  ];
  const TAIL = {
    cosy: ', wrapped in a blanket',
    busy: ', with seventeen tabs open',
    dreamy: ', thinking about nothing',
    gremlin: ', up to no good',
  };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pad = (n) => String(n).padStart(2, '0');

  document.querySelectorAll('.ik-currently-clock-mood-lines').forEach((root) => {
    const q = (s) => root.querySelector('.ik-currently-clock-mood-lines__' + s);
    const timeEl = q('time');
    const phase = q('phase');
    const doing = q('doing');
    const orb = q('orb');
    const mugText = q('mug-text');
    const moodName = q('mood-name');
    const buttons = root.querySelectorAll('.ik-currently-clock-mood-lines__mood');
    if (!timeEl || !doing) return;

    let mood = 'cosy';
    try {
      const saved = localStorage.getItem(KEY);
      if (MOODS.includes(saved)) mood = saved;
    } catch (err) { /* private mode */ }

    const sentence = (h) => {
      const row = DOING.find((r) => h >= r[0] && h < r[1]);
      return row[2] + TAIL[mood];
    };
    const paintMood = () => {
      MOODS.forEach((m) => root.classList.toggle('ik-currently-clock-mood-lines--' + m, m === mood));
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikMood === mood)));
      if (mugText) mugText.textContent = mood;
      if (moodName) moodName.textContent = mood;
    };

    let lastSentence = '';
    const tick = () => {
      const d = new Date();
      const h = d.getHours();
      timeEl.textContent = pad(h) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
      timeEl.setAttribute('datetime', pad(h) + ':' + pad(d.getMinutes()));
      const night = h < 6 || h >= 19;
      root.classList.toggle('ik-currently-clock-mood-lines--night', night);
      if (phase) phase.textContent = night ? 'night' : (h < 12 ? 'morning' : 'afternoon');
      // the sun or moon rides an arc across the window with the hour
      if (orb) {
        const t = night ? (((h + 24 - 19) % 24) + d.getMinutes() / 60) / 11 : (h - 6 + d.getMinutes() / 60) / 13;
        const x = 55 + Math.max(0, Math.min(1, t)) * 130;
        const y = 120 - Math.sin(Math.max(0, Math.min(1, t)) * Math.PI) * 70;
        orb.setAttribute('cx', x.toFixed(1));
        orb.setAttribute('cy', y.toFixed(1));
      }
      const s = sentence(h);
      if (s !== lastSentence) { doing.textContent = s; lastSentence = s; }
    };

    buttons.forEach((b) => b.addEventListener('click', () => {
      mood = b.dataset.ikMood;
      try { localStorage.setItem(KEY, mood); } catch (err) { /* private mode */ }
      paintMood();
      lastSentence = '';
      tick();
    }));

    paintMood();
    tick();
    const timer = setInterval(() => { if (!document.hidden) tick(); }, reduce.matches ? 30000 : 1000);
    window.addEventListener('pagehide', () => clearInterval(timer));
  });
})();
