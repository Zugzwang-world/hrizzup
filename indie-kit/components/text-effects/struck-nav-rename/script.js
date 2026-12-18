(() => {
  'use strict';

  document.querySelectorAll('.ik-struck-nav-rename').forEach((root) => {
    const note = root.querySelector('.ik-struck-nav-rename__note');
    const toggle = root.querySelector('.ik-struck-nav-rename__toggle');
    const idle = note ? note.textContent : '';

    root.querySelectorAll('[data-ik-renamed]').forEach((link) => {
      const say = () => {
        const old = link.querySelector('.ik-struck-nav-rename__old');
        const now = link.querySelector('.ik-struck-nav-rename__new');
        if (note && old && now) note.textContent = '"' + old.textContent + '" became "' + now.textContent + '", ' + link.dataset.ikRenamed + '.';
      };
      const clear = () => { if (note) note.textContent = idle; };
      link.addEventListener('mouseenter', say);
      link.addEventListener('focus', say);
      link.addEventListener('mouseleave', clear);
      link.addEventListener('blur', clear);
    });

    root.querySelectorAll('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));

    if (toggle) {
      toggle.addEventListener('click', () => {
        const showing = toggle.getAttribute('aria-pressed') === 'true';
        toggle.setAttribute('aria-pressed', String(!showing));
        toggle.textContent = showing ? 'Show old names' : 'Hide old names';
        root.classList.toggle('ik-struck-nav-rename--hide-old', showing);
      });
      toggle.textContent = 'Hide old names';
    }
  });
})();
