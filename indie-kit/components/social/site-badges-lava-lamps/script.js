(() => {
  'use strict';
  const KEY = 'ik:site-badges-lava-lamps';
  const NAMES = ['Pink', 'Lime', 'Blue', 'Amber'];

  document.querySelectorAll('.ik-site-badges-lava-lamps').forEach((root) => {
    const lamps = [...root.querySelectorAll('.ik-site-badges-lava-lamps__lamp')];
    const all = root.querySelector('.ik-site-badges-lava-lamps__btn--all');
    const allText = root.querySelector('.ik-site-badges-lava-lamps__all-text');

    function set(lamp, on) {
      lamp.setAttribute('aria-pressed', String(on));
      const i = lamps.indexOf(lamp);
      lamp.setAttribute('aria-label', `${NAMES[i] || 'Lava'} lava lamp, ${on ? 'on' : 'off'}. Toggle.`);
    }
    function refresh() {
      const anyOn = lamps.some((l) => l.getAttribute('aria-pressed') === 'true');
      all.setAttribute('aria-pressed', String(!anyOn));
      allText.textContent = anyOn ? 'all off' : 'all on';
      try { localStorage.setItem(KEY, JSON.stringify(lamps.map((l) => l.getAttribute('aria-pressed') === 'true'))); } catch (err) { /* private mode */ }
    }

    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(saved)) lamps.forEach((l, i) => set(l, saved[i] !== false));
    } catch (err) { /* ignore */ }

    lamps.forEach((l) => l.addEventListener('click', () => {
      set(l, l.getAttribute('aria-pressed') !== 'true');
      refresh();
    }));
    all.addEventListener('click', () => {
      const anyOn = lamps.some((l) => l.getAttribute('aria-pressed') === 'true');
      lamps.forEach((l) => set(l, !anyOn));
      refresh();
    });
    refresh();
  });
})();
