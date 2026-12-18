(() => {
  'use strict';

  document.querySelectorAll('.ik-label-maker-tape').forEach((root) => {
    const form = root.querySelector('form');
    const input = root.querySelector('.ik-label-maker-tape__input');
    const list = root.querySelector('.ik-label-maker-tape__list');
    const clearBtn = root.querySelector('[data-ik-clear]');
    if (!form || !input || !list) return;
    const max = parseInt(root.dataset.ikMax, 10) || 8;

    const peelable = (li, text) => {
      const btn = li.querySelector('button');
      if (btn) {
        btn.setAttribute('aria-label', `Peel off label: ${text}`);
        btn.addEventListener('click', () => {
          li.remove();
          input.focus();
        });
      }
    };
    list.querySelectorAll('li').forEach((li) => peelable(li, li.textContent.replace('\u00d7', '').trim()));

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const text = input.value.trim().toUpperCase().slice(0, 24);
      if (!text) { input.focus(); return; }
      const tape = (form.elements.tape && form.elements.tape.value) || 'navy';
      const li = document.createElement('li');
      li.className = `ik-label-maker-tape__label ik-label-maker-tape__label--${tape}`;
      const span = document.createElement('span');
      span.textContent = text;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = '\u00d7';
      li.append(span, btn);
      peelable(li, text);
      list.prepend(li);
      while (list.children.length > max) list.lastElementChild.remove();
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        list.replaceChildren();
        input.focus();
      });
    }
  });
})();
