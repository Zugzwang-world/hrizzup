(() => {
  'use strict';
  const KEY = 'ik:kawaii-hub-cards';
  const THEMES = ['lavender', 'peach', 'mint', 'night'];

  document.querySelectorAll('.ik-kawaii-hub-cards').forEach((root) => {
    const read = (n) => { try { return localStorage.getItem(KEY + ':' + n); } catch (err) { return null; } };
    const write = (n, v) => { try { localStorage.setItem(KEY + ':' + n, v); } catch (err) { /* private mode */ } };

    // Theme panel and skins
    const opener = root.querySelector('[data-ik-theme-open]');
    const panel = root.querySelector('.ik-kawaii-hub-cards__themes');
    const picks = [...root.querySelectorAll('[data-ik-theme-pick]')];
    const setTheme = (name) => {
      if (!THEMES.includes(name)) return;
      root.dataset.ikTheme = name;
      picks.forEach((p) => p.setAttribute('aria-pressed', String(p.dataset.ikThemePick === name)));
      write('theme', name);
    };
    picks.forEach((p) => p.addEventListener('click', () => setTheme(p.dataset.ikThemePick)));
    if (opener && panel) {
      opener.addEventListener('click', () => {
        panel.hidden = !panel.hidden;
        opener.setAttribute('aria-expanded', String(!panel.hidden));
        if (!panel.hidden) { const first = panel.querySelector('button'); if (first) first.focus(); }
      });
    }
    const savedTheme = read('theme');
    setTheme(THEMES.includes(savedTheme) ? savedTheme : (root.dataset.ikTheme || 'lavender'));

    // Mood widget
    const chips = [...root.querySelectorAll('[data-ik-mood]')];
    const nameOut = root.querySelector('[data-ik-mood-name]');
    const orb = root.querySelector('[data-ik-orb]');
    const setMood = (chip) => {
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      if (nameOut) nameOut.textContent = chip.dataset.ikMood;
      if (orb) { orb.style.background = chip.dataset.ikOrbColor; orb.style.color = chip.dataset.ikOrbColor; }
      write('mood', chip.dataset.ikMood);
    };
    chips.forEach((c) => c.addEventListener('click', () => setMood(c)));
    const savedMood = read('mood');
    const startChip = chips.find((c) => c.dataset.ikMood === savedMood) || chips.find((c) => c.getAttribute('aria-pressed') === 'true');
    if (startChip) setMood(startChip);
  });
})();
