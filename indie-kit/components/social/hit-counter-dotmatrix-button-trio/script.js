(() => {
  'use strict';
  const PREFIX = 'ik:hit-counter-dotmatrix-button-trio';
  const FONT = {
    0: ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
    1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
    2: ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
    3: ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
    4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
    5: ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
    6: ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
    7: ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
    8: ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
    9: ['01110', '10001', '10001', '01111', '00001', '00010', '01100']
  };
  const store = {
    get(k) { try { return Number(localStorage.getItem(PREFIX + ':' + k)) || 0; } catch (e) { return 0; } },
    set(k, v) { try { localStorage.setItem(PREFIX + ':' + k, String(v)); } catch (e) { /* private mode */ } }
  };
  const draw = (screen, value) => {
    const n = Number(screen.dataset.ikDigits) || 4;
    const text = String(Math.min(value, Math.pow(10, n) - 1)).padStart(n, '0');
    screen.setAttribute('role', 'img');
    screen.setAttribute('aria-label', String(value));
    if (!screen.children.length) {
      for (let d = 0; d < n; d += 1) {
        const digit = document.createElement('span');
        digit.className = 'ik-hit-counter-dotmatrix-button-trio__digit';
        for (let i = 0; i < 35; i += 1) {
          const dot = document.createElement('span');
          dot.className = 'ik-hit-counter-dotmatrix-button-trio__dot';
          digit.appendChild(dot);
        }
        screen.appendChild(digit);
      }
    }
    Array.from(screen.children).forEach((digit, d) => {
      const rows = FONT[text[d]];
      Array.from(digit.children).forEach((dot, i) => {
        dot.classList.toggle('ik-hit-counter-dotmatrix-button-trio__dot--on', rows[Math.floor(i / 5)][i % 5] === '1');
      });
    });
  };
  document.querySelectorAll('.ik-hit-counter-dotmatrix-button-trio').forEach((root) => {
    const start = Number(root.dataset.ikStart) || 0;
    const screens = {};
    root.querySelectorAll('[data-ik-key]').forEach((s) => { screens[s.dataset.ikKey] = s; });
    const note = root.querySelector('.ik-hit-counter-dotmatrix-button-trio__note');
    const today = 17 + (new Date().getDate() * 3) % 40;
    const render = () => {
      const you = store.get('you');
      if (screens.hits) draw(screens.hits, start + you);
      if (screens.today) draw(screens.today, today + you);
      if (screens.you) draw(screens.you, you);
      if (note) note.textContent = you <= 1 ? 'first time here? the lights came on just for you.' : 'visit number ' + you + '. you know where the kettle is.';
    };
    const visit = () => { store.set('you', store.get('you') + 1); render(); };
    root.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ik-act]');
      if (!btn) return;
      if (btn.dataset.ikAct === 'visit') visit();
      if (btn.dataset.ikAct === 'reset') { store.set('you', 0); render(); if (note) note.textContent = 'forgotten! you are a stranger again.'; }
    });
    visit();
  });
})();
