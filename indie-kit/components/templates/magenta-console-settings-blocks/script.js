(() => {
  'use strict';
  const KEY = 'ik:magenta-console-settings-blocks';
  const DEFAULTS = { quality: 'high', size: 'normal', palette: 'magenta', backdrop: 'dim', wide: 'off', input: 'pointer' };
  const HINTS = {
    pointer: 'hint: tap a block to flip it. long-press does nothing yet.',
    keys: 'hint: Tab to a block, Space or Enter to flip it.',
  };

  document.querySelectorAll('.ik-magenta-console-settings-blocks').forEach((root) => {
    let state = Object.assign({}, DEFAULTS);
    let urls = '';
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
      Object.keys(DEFAULTS).forEach((k) => { if (typeof saved[k] === 'string') state[k] = saved[k]; });
      urls = typeof saved.urls === 'string' ? saved.urls : '';
    } catch (e) { /* ignore */ }

    const stringBox = root.querySelector('[data-ik-string]');
    const urlBox = root.querySelector('[data-ik-urls]');
    const msg = root.querySelector('[data-ik-msg]');
    const say = (t) => { msg.textContent = t; };
    const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(Object.assign({}, state, { urls }))); } catch (e) { /* ignore */ } };

    const paint = () => {
      root.dataset.ikQuality = state.quality;
      root.dataset.ikSize = state.size;
      root.dataset.ikPalette = state.palette;
      root.dataset.ikBackdrop = state.backdrop;
      root.dataset.ikWide = state.wide;
      root.dataset.ikInput = state.input;
      root.querySelectorAll('[data-ik-set]').forEach((b) => {
        b.setAttribute('aria-pressed', String(state[b.dataset.ikSet] === b.dataset.ikVal));
      });
      root.querySelector('[data-ik-hint]').textContent = HINTS[state.input];
    };

    root.querySelectorAll('[data-ik-set]').forEach((b) => {
      b.addEventListener('click', () => { state[b.dataset.ikSet] = b.dataset.ikVal; paint(); persist(); say(''); });
    });

    // live epoch line
    const epoch = root.querySelector('[data-ik-epoch]');
    const tick = () => { epoch.textContent = String(Math.floor(Date.now() / 1000)); };
    tick();
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!calm) { setInterval(() => { if (!document.hidden) tick(); }, 1000); }

    // save data panel
    root.querySelector('[data-ik-export]').addEventListener('click', () => {
      const text = JSON.stringify(Object.assign({}, state, { urls }));
      try { stringBox.value = btoa(text); say('exported ' + text.length + ' bytes. copy the string somewhere safe.'); } catch (e) { say('could not export.'); }
    });
    root.querySelector('[data-ik-import]').addEventListener('click', () => {
      try {
        const data = JSON.parse(atob(stringBox.value.trim()));
        Object.keys(DEFAULTS).forEach((k) => { if (typeof data[k] === 'string') state[k] = data[k]; });
        if (typeof data.urls === 'string') { urls = data.urls; urlBox.value = urls; }
        paint(); persist(); say('import ok. settings applied.');
      } catch (e) { say('that string is not a save. nothing changed.'); }
    });
    root.querySelector('[data-ik-select]').addEventListener('click', () => { stringBox.focus(); stringBox.select(); say('selected.'); });
    root.querySelector('[data-ik-delete]').addEventListener('click', () => {
      state = Object.assign({}, DEFAULTS); urls = ''; urlBox.value = ''; stringBox.value = '';
      try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
      paint(); say('saved data deleted. back to defaults.');
    });
    root.querySelector('[data-ik-save]').addEventListener('click', () => {
      urls = urlBox.value; persist();
      say('saved ' + urls.split('\n').filter((l) => l.trim()).length + ' entries.');
    });
    urlBox.value = urls;

    paint();
  });
})();
