(() => {
  'use strict';
  const KEY = 'ik:seasonal-banner-button-table';
  const SEASONS = ['spring', 'summer', 'autumn', 'winter'];

  document.querySelectorAll('.ik-seasonal-banner-button-table').forEach((root) => {
    const buttons = Array.from(root.querySelectorAll('[data-ik-pick]'));
    let season = root.dataset.ikSeason || 'autumn';
    try {
      const saved = localStorage.getItem(KEY);
      if (SEASONS.indexOf(saved) !== -1) season = saved;
    } catch (err) { /* ignore */ }

    const apply = (s) => {
      season = s;
      root.dataset.ikSeason = s;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikPick === s)));
      try { localStorage.setItem(KEY, s); } catch (err) { /* ignore */ }
    };

    buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.ikPick)));
    apply(season);
  });
})();
