(() => {
  'use strict';
  const KEY = 'ik:cosy-tea-break-accessible-column';

  document.querySelectorAll('.ik-cosy-tea-break-accessible-column').forEach((root) => {
    const state = { scheme: 'light', glow: 'off', font: 'normal' };
    const ON = { scheme: 'dark', glow: 'on', font: 'easy' };
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
      Object.keys(state).forEach((k) => { if (typeof saved[k] === 'string') state[k] = saved[k]; });
    } catch (e) { /* ignore */ }
    // follow the visitor's system colour preference the first time
    if (!localStorage.getItem(KEY) && window.matchMedia('(prefers-color-scheme: dark)').matches) state.scheme = 'dark';

    const paint = () => {
      root.dataset.ikScheme = state.scheme;
      root.dataset.ikGlow = state.glow;
      root.dataset.ikFont = state.font;
      root.querySelectorAll('[data-ik-switch]').forEach((b) => {
        b.setAttribute('aria-pressed', String(state[b.dataset.ikSwitch] === ON[b.dataset.ikSwitch]));
      });
    };
    root.querySelectorAll('[data-ik-switch]').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.ikSwitch;
      const off = k === 'scheme' ? 'light' : k === 'glow' ? 'off' : 'normal';
      state[k] = state[k] === ON[k] ? off : ON[k];
      paint();
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
    }));

    // skip link moves focus, not just the scroll position
    const skip = root.querySelector('[data-ik-skip]');
    skip.addEventListener('click', (e) => {
      e.preventDefault();
      const nav = root.querySelector('.ik-cosy-tea-break-accessible-column__nav');
      const first = nav.querySelector('a');
      if (first) first.focus();
    });

    // obfuscated address: assembled only when asked
    const holder = root.querySelector('[data-ik-email]');
    root.querySelector('[data-ik-reveal]').addEventListener('click', () => {
      const addr = ['marlow', 'teabreak.example'].join('@');
      const a = document.createElement('a');
      a.href = 'mail' + 'to:' + addr;
      a.textContent = addr;
      holder.textContent = '';
      holder.appendChild(a);
      a.focus();
    });

    paint();
  });
})();
