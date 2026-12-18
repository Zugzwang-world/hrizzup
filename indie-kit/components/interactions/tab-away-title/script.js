(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-tab-away-title').forEach((root) => {
    const label = root.querySelector('.ik-tab-away-title__label');
    const now = root.querySelector('.ik-tab-away-title__now');
    const sim = root.querySelector('.ik-tab-away-title__sim');
    if (!label || !now || !sim) return;

    const home = document.title;
    const shown = label.textContent;
    const away = (root.dataset.ikAway || 'come back!').split('|').map((s) => s.trim()).filter(Boolean);
    const back = root.dataset.ikBack || 'welcome back!';
    const every = Math.max(800, parseInt(root.dataset.ikEvery, 10) || 1500);
    let timer = 0;
    let welcome = 0;
    let step = 0;
    let pretend = false;

    const setTitle = (text, mockText) => {
      document.title = text;
      label.textContent = mockText;
      now.textContent = mockText;
    };

    const leave = () => {
      clearInterval(timer);
      clearTimeout(welcome);
      root.classList.add('is-away');
      step = 0;
      const tick = () => {
        const msg = away[step % away.length];
        setTitle(`\u2665 ${msg}`, `\u2665 ${msg}`);
        step += 1;
      };
      tick();
      // A hidden tab runs timers slowly anyway, so this stays cheap.
      timer = setInterval(tick, reduce.matches ? every * 3 : every);
    };

    const arrive = () => {
      clearInterval(timer);
      root.classList.remove('is-away');
      setTitle(`\u263A ${back}`, `\u263A ${back}`);
      welcome = setTimeout(() => setTitle(home, shown), 2200);
    };

    document.addEventListener('visibilitychange', () => {
      if (pretend) return;
      if (document.hidden) leave(); else arrive();
    });

    sim.addEventListener('click', () => {
      pretend = !pretend;
      sim.setAttribute('aria-pressed', String(pretend));
      if (pretend) {
        sim.textContent = 'I am back!';
        leave();
      } else {
        sim.textContent = 'Pretend I wandered off';
        arrive();
      }
    });
  });
})();
