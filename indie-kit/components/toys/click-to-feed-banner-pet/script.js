(() => {
  'use strict';
  const KEY = 'ik:click-to-feed-banner-pet';
  const P = 'ik-click-to-feed-banner-pet';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const LINES = {
    hungry: ['FEED ME FEED ME FEED ME', 'my tummy is making a sound like a tiny kettle', 'click me with a snack, please'],
    happy: ['yum yum yum', 'best day of my whole afternoon', 'more? you spoil me'],
    full: ['I AM A KING NOW', 'too full to wiggle, still smiling', 'all hail the mighty dumpling']
  };

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const $ = (s) => root.querySelector(s);
    const petBtn = $(`.${P}__pet`);
    const crumbs = $(`.${P}__crumbs`);
    const room = $(`.${P}__room`);
    const msgs = root.querySelectorAll(`.${P}__msg`);
    const sr = $(`.${P}__sr`);
    const meter = $(`.${P}__meter`);
    const countEl = $(`.${P}__count b`);
    const reset = $(`.${P}__reset`);
    if (!petBtn) return;

    let count = 0;
    let tummy = 30;
    let mood = 'hungry';
    let line = 0;
    let timer = null;
    let eatTimer = null;
    try { count = parseInt(localStorage.getItem(KEY), 10) || 0; } catch (err) { count = 0; }

    const stageSize = () => (count < 5 ? 0.78 : count < 15 ? 0.92 : count < 30 ? 1.06 : 1.2);

    const paint = (announce) => {
      mood = tummy >= 90 ? 'full' : tummy >= 35 ? 'happy' : 'hungry';
      root.dataset.ikMood = mood;
      const set = LINES[mood];
      const text = `\u2605 ${set[line % set.length]} \u2605`;
      msgs.forEach((m) => { m.textContent = text; });
      if (announce) sr.textContent = set[line % set.length];
      root.style.setProperty('--ik-size', String(stageSize()));
      root.classList.toggle(`${P}--king`, count >= 30);
      meter.value = tummy;
      countEl.textContent = String(count);
    };

    const feed = () => {
      tummy = Math.min(100, tummy + 14);
      count += 1;
      line += 1;
      try { localStorage.setItem(KEY, String(count)); } catch (err) { /* ignore */ }
      if (!reduce) {
        const c = document.createElement('span');
        c.className = `${P}__crumb`;
        c.style.left = `${40 + Math.random() * 20}%`;
        c.style.setProperty('--ik-drop', `${Math.max(60, room.clientHeight - 90)}px`);
        crumbs.appendChild(c);
        c.addEventListener('animationend', () => c.remove());
        petBtn.classList.remove(`${P}__pet--squish`);
        void petBtn.offsetWidth;
        petBtn.classList.add(`${P}__pet--squish`);
      }
      root.dataset.ikMood = 'eating';
      clearTimeout(eatTimer);
      eatTimer = setTimeout(() => paint(true), 420);
    };

    petBtn.addEventListener('click', feed);
    reset.addEventListener('click', () => {
      count = 0;
      tummy = 30;
      line = 0;
      try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
      paint(true);
    });

    const start = () => {
      if (timer) return;
      timer = setInterval(() => {
        if (tummy > 0) { tummy -= 2; line += 0; paint(false); }
      }, 1500);
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { clearInterval(timer); timer = null; } else { start(); }
    });
    paint(false);
    start();
  });
})();
