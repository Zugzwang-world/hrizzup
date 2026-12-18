(() => {
  'use strict';
  const KEY = 'ik:time-of-day-theme-picker-home';
  const THEMES = ['lofi', 'garden', 'minimal', 'y2003', 'vapor', 'y1999', 'terminal'];
  const TIMES = ['now', 'sunrise', 'daytime', 'sunset', 'night'];

  const clockLight = (d) => {
    const h = d.getHours() + d.getMinutes() / 60;
    if (h >= 5 && h < 8) return 'sunrise';
    if (h >= 8 && h < 17) return 'daytime';
    if (h >= 17 && h < 20) return 'sunset';
    return 'night';
  };

  document.querySelectorAll('.ik-time-of-day-theme-picker-home').forEach((root) => {
    const themeBtns = [...root.querySelectorAll('[data-ik-pick]')];
    const timeBtns = [...root.querySelectorAll('[data-ik-when]')];
    const note = root.querySelector('[data-ik-lit-note]');

    let theme = root.dataset.ikTheme || 'garden';
    let when = root.dataset.ikTime || 'now';
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && THEMES.includes(saved.theme)) theme = saved.theme;
      if (saved && TIMES.includes(saved.when)) when = saved.when;
    } catch (err) { /* defaults */ }

    const apply = () => {
      const lit = when === 'now' ? clockLight(new Date()) : when;
      root.dataset.ikTheme = theme;
      root.dataset.ikTime = when;
      root.dataset.ikLit = lit;
      themeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikPick === theme)));
      timeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikWhen === when)));
      if (note) note.textContent = when === 'now' ? `The light follows your clock: ${lit}.` : `The light is forced to ${lit}.`;
      try { localStorage.setItem(KEY, JSON.stringify({ theme, when })); } catch (err) { /* ignore */ }
    };

    themeBtns.forEach((b) => b.addEventListener('click', () => { theme = b.dataset.ikPick; apply(); }));
    timeBtns.forEach((b) => b.addEventListener('click', () => { when = b.dataset.ikWhen; apply(); }));
    apply();

    // In "Now" mode, re-check the clock once a minute.
    setInterval(() => { if (when === 'now' && !document.hidden) apply(); }, 60000);
  });
})();
