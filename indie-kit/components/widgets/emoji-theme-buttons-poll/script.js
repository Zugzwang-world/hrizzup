(() => {
  'use strict';
  const KEY = 'ik:emoji-theme-buttons-poll';
  const THEMES = [
    { id: 'blossom', emoji: '🌸', name: 'Blossom', seed: 23 },
    { id: 'wave', emoji: '🌊', name: 'Wave', seed: 31 },
    { id: 'lemon', emoji: '🍋', name: 'Lemon', seed: 9 },
    { id: 'moon', emoji: '🌙', name: 'Moon', seed: 38 },
    { id: 'arcade', emoji: '👾', name: 'Arcade', seed: 17 },
  ];

  document.querySelectorAll('.ik-emoji-theme-buttons-poll').forEach((root) => {
    const buttons = [...root.querySelectorAll('[data-ik-pick]')];
    const bars = root.querySelector('.ik-emoji-theme-buttons-poll__bars');
    const vote = root.querySelector('.ik-emoji-theme-buttons-poll__vote');
    const thanks = root.querySelector('.ik-emoji-theme-buttons-poll__thanks');
    const moodName = root.querySelector('.ik-emoji-theme-buttons-poll__mood-name');
    if (!bars || !vote) return;

    // A real poll counts on a server. Seeded numbers plus your own vote stand in for it.
    let saved = { theme: root.dataset.ikTheme, vote: null };
    try {
      const raw = JSON.parse(localStorage.getItem(KEY));
      if (raw && typeof raw === 'object') saved = Object.assign(saved, raw);
    } catch (err) { /* ignore */ }
    if (!THEMES.some((t) => t.id === saved.theme)) saved.theme = THEMES[0].id;
    if (!THEMES.some((t) => t.id === saved.vote)) saved.vote = null;

    const rows = THEMES.map((t) => {
      const li = document.createElement('li');
      li.className = 'ik-emoji-theme-buttons-poll__bar';
      const icon = document.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = t.emoji;
      const track = document.createElement('span');
      track.className = 'ik-emoji-theme-buttons-poll__track';
      const fill = document.createElement('span');
      fill.className = 'ik-emoji-theme-buttons-poll__fill';
      track.appendChild(fill);
      const pct = document.createElement('span');
      li.append(icon, track, pct);
      li.setAttribute('aria-label', t.name);
      bars.appendChild(li);
      return { t, li, fill, pct };
    });

    const paintPoll = () => {
      const counts = THEMES.map((t) => t.seed + (saved.vote === t.id ? 1 : 0));
      const total = counts.reduce((a, b) => a + b, 0);
      rows.forEach((r, i) => {
        const p = Math.round((counts[i] / total) * 100);
        r.fill.style.width = p + '%';
        r.pct.textContent = p + '%';
        r.li.classList.toggle('ik-emoji-theme-buttons-poll__bar--mine', saved.vote === r.t.id);
      });
    };

    const setTheme = (id, store) => {
      const t = THEMES.find((x) => x.id === id);
      if (!t) return;
      saved.theme = id;
      root.dataset.ikTheme = id;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ikPick === id)));
      if (moodName) moodName.textContent = t.name;
      vote.textContent = saved.vote === id ? 'Your vote is here' : 'Vote for ' + t.name;
      if (store) {
        try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (err) { /* ignore */ }
      }
    };

    buttons.forEach((b) => b.addEventListener('click', () => setTheme(b.dataset.ikPick, true)));
    vote.addEventListener('click', () => {
      saved.vote = saved.theme;
      const t = THEMES.find((x) => x.id === saved.theme);
      if (thanks) thanks.textContent = 'Thanks! ' + t.emoji + ' ' + t.name + ' has your vote.';
      paintPoll();
      setTheme(saved.theme, true);
    });

    setTheme(saved.theme, false);
    paintPoll();
  });
})();
