(() => {
  'use strict';
  const KEY = 'ik:settings-toggle-console';
  const FIELDS = ['quality', 'size', 'palette', 'backdrop', 'wide', 'hints', 'hold'];

  document.querySelectorAll('.ik-settings-toggle-console').forEach((root) => {
    const form = root.querySelector('form');
    const reset = root.querySelector('.ik-settings-toggle-console__reset');
    const out = root.querySelector('.ik-settings-toggle-console__out');
    const summary = root.querySelector('.ik-settings-toggle-console__summary');
    if (!form) return;

    const defaults = {};
    FIELDS.forEach((f) => { defaults[f] = root.dataset['ik' + f[0].toUpperCase() + f.slice(1)]; });

    const read = () => {
      const state = {};
      FIELDS.forEach((f) => {
        const el = form.elements[f];
        if (!el) return;
        state[f] = el.value;
      });
      return state;
    };

    const apply = (state, save) => {
      FIELDS.forEach((f) => {
        if (state[f] == null) return;
        root.dataset['ik' + f[0].toUpperCase() + f.slice(1)] = state[f];
      });
      if (out) out.textContent = state.backdrop;
      if (summary) {
        summary.textContent = 'quality ' + state.quality + ' · size ' + state.size.toUpperCase() +
          ' · ' + state.palette + (state.wide === 'on' ? ' · widescreen' : '') +
          (state.hold === 'on' ? ' · hold-to-select' : '');
      }
      if (save) {
        try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* private mode */ }
      }
    };

    const fill = (state) => {
      FIELDS.forEach((f) => {
        const el = form.elements[f];
        if (el && state[f] != null) el.value = state[f];
      });
    };

    let start = Object.assign({}, defaults);
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && typeof saved === 'object') start = Object.assign(start, saved);
    } catch (err) { /* ignore */ }
    fill(start);
    apply(read(), false);

    form.addEventListener('input', () => apply(read(), true));
    form.addEventListener('change', () => apply(read(), true));
    if (reset) {
      reset.addEventListener('click', () => {
        fill(defaults);
        apply(read(), true);
      });
    }

    // Respect the visitor's own reduced-motion setting as the starting quality.
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.dataset.ikQuality = root.dataset.ikQuality;
    }
  });
})();
