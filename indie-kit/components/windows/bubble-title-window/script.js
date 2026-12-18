(() => {
  'use strict';

  document.querySelectorAll('.ik-bubble-title-window').forEach((root) => {
    const wins = [...root.querySelectorAll('[data-ik-win]')];
    const dock = root.querySelector('.ik-bubble-title-window__dock');

    const updateDock = () => {
      if (dock.querySelector('.ik-bubble-title-window__chip')) dock.setAttribute('data-has', '');
      else dock.removeAttribute('data-has');
    };

    wins.forEach((win) => {
      const name = win.querySelector('.ik-bubble-title-window__heading').textContent;
      const box = win.querySelector('.ik-bubble-title-window__box');
      win.querySelectorAll('[data-ik-act]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const act = btn.dataset.ikAct;
          if (act === 'min') {
            const folded = win.toggleAttribute('data-min');
            btn.setAttribute('aria-expanded', folded ? 'false' : 'true');
            box.hidden = folded;
          } else if (act === 'max') {
            const big = win.classList.toggle('ik-bubble-title-window__win--big');
            btn.setAttribute('aria-pressed', big ? 'true' : 'false');
          } else if (act === 'close') {
            win.hidden = true;
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'ik-bubble-title-window__chip';
            chip.textContent = `\u25CB ${name}`;
            chip.setAttribute('aria-label', `Reopen ${name}`);
            chip.addEventListener('click', () => {
              win.hidden = false;
              chip.remove();
              updateDock();
              btn.focus();
            });
            dock.appendChild(chip);
            updateDock();
            chip.focus();
          }
        });
      });
    });

    // The note window: type a kind word and "pop" it into a bubble.
    const form = root.querySelector('.ik-bubble-title-window__form');
    const input = root.querySelector('.ik-bubble-title-window__input');
    const says = root.querySelector('.ik-bubble-title-window__says');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) return;
        const b = document.createElement('b');
        b.textContent = text;
        says.textContent = 'last bubble: ';
        says.appendChild(b);
        input.value = '';
      });
    }
  });
})();
