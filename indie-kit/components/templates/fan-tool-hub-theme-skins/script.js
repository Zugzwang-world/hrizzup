(() => {
  'use strict';
  const KEY = 'ik:fan-tool-hub-theme-skins';
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // invented hatch tables: egg -> [steps needed, hatchling]
  const EGGS = {
    speckled: [[0, 'a Pebblepup'], [1024, 'a Pebblepup or a Dune Skink'], [2560, 'a Dune Skink, maybe a Sandkelpie']],
    pearl: [[0, 'a Foamling'], [1536, 'a Foamling or a Glimmerfin'], [3584, 'a Glimmerfin, rarely a Moon Kelpie']],
    ribbed: [[0, 'a Tuft Mole'], [2048, 'a Tuft Mole or a Burrow Wren'], [4608, 'a Burrow Wren, rarely an Ember Hare']]
  };

  document.querySelectorAll('.ik-fan-tool-hub-theme-skins').forEach((root) => {
    // theme dropdown
    const theme = root.querySelector('.ik-fan-tool-hub-theme-skins__theme');
    const applyTheme = (name) => {
      root.dataset.theme = name;
      if (theme) theme.value = name;
    };
    try { applyTheme(localStorage.getItem(KEY + ':theme') || root.dataset.theme || 'tidal'); } catch (err) { /* no storage */ }
    if (theme) {
      theme.addEventListener('change', () => {
        applyTheme(theme.value);
        try { localStorage.setItem(KEY + ':theme', theme.value); } catch (err) { /* ignore */ }
      });
    }

    // update history
    const history = root.querySelector('.ik-fan-tool-hub-theme-skins__history');
    const old = root.querySelector('.ik-fan-tool-hub-theme-skins__log--old');
    if (history && old) {
      history.addEventListener('click', () => {
        const open = old.hasAttribute('hidden');
        if (open) old.removeAttribute('hidden'); else old.setAttribute('hidden', '');
        history.setAttribute('aria-expanded', String(open));
        history.textContent = open ? 'HIDE HISTORY' : 'UPDATE HISTORY';
        if (open && !reduced) old.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
    }

    // hatch previewer
    const egg = root.querySelector('.ik-fan-tool-hub-theme-skins__egg');
    const steps = root.querySelector('.ik-fan-tool-hub-theme-skins__steps');
    const out = root.querySelector('.ik-fan-tool-hub-theme-skins__stepout');
    const result = root.querySelector('.ik-fan-tool-hub-theme-skins__result');
    const preview = () => {
      if (!egg || !steps || !result) return;
      const n = Number(steps.value);
      const table = EGGS[egg.value] || EGGS.speckled;
      let pick = table[0][1];
      table.forEach((row) => { if (n >= row[0]) pick = row[1]; });
      if (out) out.textContent = n + ' steps';
      result.textContent = n < 256
        ? 'Too early: the egg is still just warm. Keep walking.'
        : 'After ' + n + ' steps this ' + egg.value + ' egg could hatch ' + pick + '.';
    };
    if (egg) egg.addEventListener('change', preview);
    if (steps) steps.addEventListener('input', preview);
    preview();
  });
})();
