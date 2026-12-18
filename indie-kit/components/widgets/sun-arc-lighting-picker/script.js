(() => {
  'use strict';
  const KEY = 'ik:sun-arc-lighting-picker';
  const LABELS = { sunrise: 'sunrise', day: 'daytime', sunset: 'sunset', night: 'night' };

  const fromClock = (hour) => {
    if (hour >= 5 && hour < 8) return 'sunrise';
    if (hour >= 8 && hour < 17) return 'day';
    if (hour >= 17 && hour < 20) return 'sunset';
    return 'night';
  };

  document.querySelectorAll('.ik-sun-arc-lighting-picker').forEach((root) => {
    const buttons = [...root.querySelectorAll('[data-ik-pick]')];
    const status = root.querySelector('.ik-sun-arc-lighting-picker__status-text');
    let choice = root.dataset.ikDefault || 'now';
    try {
      const saved = localStorage.getItem(KEY);
      if (saved && buttons.some((b) => b.dataset.ikPick === saved)) choice = saved;
    } catch (err) { /* storage unavailable: carry on */ }

    const apply = () => {
      const time = choice === 'now' ? fromClock(new Date().getHours()) : choice;
      root.dataset.ikTime = time;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikPick === choice)));
      if (status) status.textContent = `Lighting: ${LABELS[time]}${choice === 'now' ? ' (from your clock)' : ''}`;
    };

    buttons.forEach((b) => b.addEventListener('click', () => {
      choice = b.dataset.ikPick;
      try { localStorage.setItem(KEY, choice); } catch (err) { /* ignore */ }
      apply();
    }));

    apply();
    // "Now" follows the clock while the page stays open.
    setInterval(() => { if (choice === 'now' && !document.hidden) apply(); }, 60000);
  });
})();
