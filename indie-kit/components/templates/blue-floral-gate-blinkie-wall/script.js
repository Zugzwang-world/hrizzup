(() => {
  'use strict';
  document.querySelectorAll('.ik-blue-floral-gate-blinkie-wall').forEach((root) => {
    const sign = root.querySelector('.ik-blue-floral-gate-blinkie-wall__sign');
    const num = root.querySelector('[data-ik-count]');
    const KEY = 'ik:blue-floral-gate-blinkie-wall:days';
    const start = parseInt(sign.getAttribute('data-ik-days'), 10) || 0;
    let n = start;
    try {
      const s = parseInt(localStorage.getItem(KEY), 10);
      if (s >= 0) n = s;
    } catch (e) { /* ignore */ }
    const show = () => {
      num.textContent = String(n);
      try { localStorage.setItem(KEY, String(n)); } catch (e) { /* ignore */ }
    };
    show();
    sign.querySelector('[data-ik-add]').addEventListener('click', () => { n += 1; show(); });
    sign.querySelector('[data-ik-reset]').addEventListener('click', () => { n = 0; show(); });

    const gate = root.querySelector('.ik-blue-floral-gate-blinkie-wall__gate');
    const reply = root.querySelector('.ik-blue-floral-gate-blinkie-wall__reply');
    const lines = ['the gate creaks. the knight nods.', 'the goose lets you pass. this time.', 'tea is waiting inside.'];
    let i = 0;
    root.querySelector('[data-ik-go]').addEventListener('click', (e) => {
      e.preventDefault();
      gate.classList.add('ik-blue-floral-gate-blinkie-wall__gate--in');
      reply.textContent = lines[i % lines.length] + ' (demo: link your home page here)';
      i += 1;
      setTimeout(() => gate.classList.remove('ik-blue-floral-gate-blinkie-wall__gate--in'), 2600);
    });
  });
})();
