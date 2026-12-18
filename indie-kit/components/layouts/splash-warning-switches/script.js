(() => {
  'use strict';
  const KEY = 'ik:splash-warning-switches';

  document.querySelectorAll('.ik-splash-warning-switches').forEach((root) => {
    const boxes = [...root.querySelectorAll('.ik-splash-warning-switches__box')];
    const go = root.querySelector('.ik-splash-warning-switches__go');
    const status = root.querySelector('.ik-splash-warning-switches__status');
    if (!go || !status) return;

    // Restore earlier choices, if the browser lets us.
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved) boxes.forEach((b) => { if (b.dataset.ikKey in saved) b.checked = !!saved[b.dataset.ikKey]; });
    } catch (err) { /* ignore */ }

    go.addEventListener('click', () => {
      const prefs = {};
      boxes.forEach((b) => { prefs[b.dataset.ikKey] = b.checked; });
      try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (err) { /* ignore */ }
      const bits = [];
      bits.push(prefs.flash ? 'calm pictures' : 'full sparkle');
      bits.push(prefs.music ? 'music on' : 'music off');
      if (!prefs.region) bits.push('local note still unread');
      status.textContent = '';
      const a = document.createElement('a');
      a.href = '#';
      a.textContent = 'step into the orchard';
      status.append('saved: ' + bits.join(', ') + '. ', a);
    });
  });
})();
