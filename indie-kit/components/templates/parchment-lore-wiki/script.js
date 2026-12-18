(() => {
  'use strict';
  const KEY = 'ik:parchment-lore-wiki';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const parse = (text) => (text || '').split('|').map((entry) => {
    const bits = entry.split('::');
    return { name: bits[0].trim(), note: (bits[1] || '').trim() };
  }).filter((item) => item.name);

  document.querySelectorAll('.ik-parchment-lore-wiki').forEach((root) => {
    const pools = { characters: parse(root.dataset.ikCharacters), worlds: parse(root.dataset.ikWorlds) };
    const result = root.querySelector('.ik-parchment-lore-wiki__result');
    const last = { characters: -1, worlds: -1 };

    // Random character / random world
    root.querySelectorAll('[data-ik-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const kind = btn.dataset.ikPick;
        const pool = pools[kind];
        if (!pool || !pool.length || !result) return;
        let i = Math.floor(Math.random() * pool.length);
        if (pool.length > 1 && i === last[kind]) i = (i + 1) % pool.length;
        last[kind] = i;
        const item = pool[i];
        result.textContent = '';
        const strong = document.createElement('strong');
        strong.textContent = item.name;
        result.append(strong, document.createTextNode(item.note ? ' \u2014 ' + item.note : ''));
      });
    });

    // Character of the week
    const weeks = [...root.querySelectorAll('[data-ik-week]')];
    let week = 0;
    try { week = Math.min(weeks.length - 1, Math.max(0, parseInt(localStorage.getItem(KEY + ':week'), 10) || 0)); } catch (err) { week = 0; }
    const showWeek = () => {
      weeks.forEach((fig, n) => { fig.hidden = n !== week; });
      try { localStorage.setItem(KEY + ':week', String(week)); } catch (err) { /* private mode */ }
    };
    root.querySelectorAll('[data-ik-week-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        week = (week + Number(btn.dataset.ikWeekStep) + weeks.length) % weeks.length;
        showWeek();
      });
    });
    if (weeks.length) showWeek();

    // Updates / To-Do tabs
    const tabs = [...root.querySelectorAll('[data-ik-tab]')];
    const panels = [...root.querySelectorAll('[data-ik-panel]')];
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => {
          const on = t === tab;
          t.classList.toggle('is-on', on);
          t.setAttribute('aria-selected', String(on));
        });
        panels.forEach((p) => { p.hidden = p.dataset.ikPanel !== tab.dataset.ikTab; });
      });
    });

    // Sprite corner
    const stage = root.querySelector('[data-ik-sprites]');
    const toggle = root.querySelector('[data-ik-sprite-toggle]');
    if (stage && toggle) {
      const set = (paused) => {
        stage.classList.toggle('is-paused', paused);
        toggle.setAttribute('aria-pressed', String(paused));
        toggle.textContent = paused ? 'let them run' : 'pause the critters';
      };
      toggle.addEventListener('click', () => set(!stage.classList.contains('is-paused')));
      if (reduce.matches) set(true);
    }
  });
})();
