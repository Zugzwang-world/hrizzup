(() => {
  'use strict';
  const KEY = 'ik:save-point-snacks';
  const MAX_HP = 60;
  const MAX_MP = 30;
  const START = { hp: 38, mp: 9, eaten: 0, saves: 0 };

  document.querySelectorAll('.ik-save-point-snacks').forEach((root) => {
    const hpBar = root.querySelector('[data-ik-hp]');
    const mpBar = root.querySelector('[data-ik-mp]');
    const hpText = root.querySelector('[data-ik-hp-text]');
    const mpText = root.querySelector('[data-ik-mp-text]');
    const log = root.querySelector('.ik-save-point-snacks__log');
    const file = root.querySelector('[data-ik-file]');
    const state = { ...START };

    const read = () => {
      try {
        const raw = localStorage.getItem(KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (err) { return null; }
    };
    const write = (value) => {
      try { localStorage.setItem(KEY, JSON.stringify(value)); } catch (err) { /* private mode: play on without saving */ }
    };

    const draw = () => {
      hpBar.style.width = (state.hp / MAX_HP) * 100 + '%';
      mpBar.style.width = (state.mp / MAX_MP) * 100 + '%';
      hpText.textContent = state.hp + '/' + MAX_HP;
      mpText.textContent = state.mp + '/' + MAX_MP;
    };
    const drawFile = (saved) => {
      file.textContent = saved ? 'Slot 1: ' + saved.eaten + ' snacks, saved ' + saved.saves + 'x' : 'Slot 1: empty';
    };

    const saved = read();
    if (saved && Number.isFinite(saved.hp)) {
      Object.assign(state, START, saved);
      log.textContent = 'Save file loaded. Welcome back, traveller.';
    }
    drawFile(saved);
    draw();

    root.querySelectorAll('.ik-save-point-snacks__item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hp = parseInt(btn.dataset.ikHp, 10) || 0;
        const mp = parseInt(btn.dataset.ikMp, 10) || 0;
        const before = state.hp;
        state.hp = Math.min(MAX_HP, state.hp + hp);
        state.mp = Math.min(MAX_MP, state.mp + mp);
        state.eaten += 1;
        draw();
        const gained = state.hp - before;
        log.textContent = btn.dataset.ikName + '! ' + btn.dataset.ikLine + ' (HP +' + gained + ', MP +' + mp + ')' + (state.hp === MAX_HP ? ' You are full of determination.' : '');
        btn.classList.remove('ik-save-point-snacks__item--used');
        void btn.offsetWidth;
        btn.classList.add('ik-save-point-snacks__item--used');
      });
    });

    root.querySelector('[data-ik-save]').addEventListener('click', () => {
      state.saves += 1;
      write(state);
      drawFile(state);
      log.textContent = 'The crystal flashes. Game saved. Your progress is safe here.';
    });
    root.querySelector('[data-ik-reset]').addEventListener('click', () => {
      Object.assign(state, START);
      try { localStorage.removeItem(KEY); } catch (err) { /* nothing to remove */ }
      drawFile(null);
      draw();
      log.textContent = 'A new game begins. The crystal hums, waiting.';
    });
  });
})();
