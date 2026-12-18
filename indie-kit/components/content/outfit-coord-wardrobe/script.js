(() => {
  'use strict';
  document.querySelectorAll('.ik-outfit-coord-wardrobe').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const tabs = root.querySelectorAll('.ik-outfit-coord-wardrobe__tab');
    const sets = root.querySelectorAll('.ik-outfit-coord-wardrobe__set');
    const picks = root.querySelectorAll('.ik-outfit-coord-wardrobe__pick');
    const name = q('.ik-outfit-coord-wardrobe__name');
    const note = q('.ik-outfit-coord-wardrobe__note');
    const wear = (btn) => {
      picks.forEach((p) => p.setAttribute('aria-pressed', String(p === btn)));
      ['top', 'bottom', 'shoes', 'extra'].forEach((k) => root.style.setProperty('--ik-' + k, btn.dataset[k]));
      name.textContent = btn.dataset.name;
      note.textContent = btn.dataset.note;
      try { localStorage.setItem('ik:outfit-coord-wardrobe', btn.dataset.name); } catch (e) { /* ignore */ }
    };
    const show = (style) => {
      tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.style === style)));
      let first = null;
      sets.forEach((s) => {
        const on = s.dataset.style === style;
        s.hidden = !on;
        if (on && !first) first = s.querySelector('button');
      });
      if (first) wear(first);
    };
    tabs.forEach((t) => t.addEventListener('click', () => show(t.dataset.style)));
    picks.forEach((p) => p.addEventListener('click', () => wear(p)));
    show('meadow');
  });
})();
