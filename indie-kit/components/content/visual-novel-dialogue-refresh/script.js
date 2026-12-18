(() => {
  'use strict';
  const P = 'ik-visual-novel-dialogue-refresh';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.ik-visual-novel-dialogue-refresh').forEach((root) => {
    const data = root.querySelector(`.${P}__data`);
    const avatar = root.querySelector(`.${P}__avatar`);
    const lineEl = root.querySelector(`.${P}__line`);
    const nextBtn = root.querySelector(`.${P}__next`);
    const refreshBtn = root.querySelector(`.${P}__refresh`);
    const countEl = root.querySelector(`.${P}__count`);
    let scenes = [];
    try { scenes = JSON.parse(data.textContent); } catch (err) { scenes = []; }
    if (!scenes.length) return;

    const speed = Math.max(8, parseInt(root.dataset.ikSpeed, 10) || 28);
    let scene = 0;
    let idx = 0;
    let timer = 0;
    let typing = false;

    const stop = () => { clearInterval(timer); typing = false; };

    const finish = (text) => {
      stop();
      lineEl.textContent = text;
      nextBtn.classList.add(`${P}__next--wait`);
    };

    const say = () => {
      const [mood, text] = scenes[scene][idx];
      avatar.dataset.ikMood = mood;
      countEl.textContent = `${idx + 1} / ${scenes[scene].length}`;
      nextBtn.classList.remove(`${P}__next--wait`);
      nextBtn.textContent = idx === scenes[scene].length - 1 ? 'again \u21BB' : 'next \u25BC';
      stop();
      if (reduce) { finish(text); return; }
      lineEl.textContent = '';
      let n = 0;
      typing = true;
      timer = setInterval(() => {
        n += 1;
        lineEl.textContent = text.slice(0, n);
        if (n >= text.length) finish(text);
      }, speed);
    };

    const next = () => {
      const [, text] = scenes[scene][idx];
      if (typing) { finish(text); return; }          // first press completes the line
      idx = (idx + 1) % scenes[scene].length;        // then moves on, looping back to the start
      say();
    };

    const refresh = () => {
      let pick = Math.floor(Math.random() * scenes.length);
      if (scenes.length > 1 && pick === scene) pick = (pick + 1) % scenes.length;
      scene = pick;
      idx = 0;
      say();
    };

    nextBtn.addEventListener('click', next);
    refreshBtn.addEventListener('click', refresh);
    // Stop the typing timer when the tab is hidden, so nothing runs in the background.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && typing) finish(scenes[scene][idx][1]);
    });
    say();
  });
})();
