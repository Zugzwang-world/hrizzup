(() => {
  'use strict';

  document.querySelectorAll('.ik-site-of-the-month-clique-shelf').forEach((root) => {
    const entries = [...root.querySelectorAll('[data-ik-entry]')];
    const prev = root.querySelector('.ik-site-of-the-month-clique-shelf__prev');
    const next = root.querySelector('.ik-site-of-the-month-clique-shelf__next');
    const count = root.querySelector('.ik-site-of-the-month-clique-shelf__count');
    const note = root.querySelector('.ik-site-of-the-month-clique-shelf__note');
    const idle = note ? note.textContent : '';
    let index = 0;

    const show = (i) => {
      index = (i + entries.length) % entries.length;
      entries.forEach((el, n) => { el.hidden = n !== index; });
      if (count) count.textContent = `${index + 1} / ${entries.length}`;
    };
    if (prev) prev.addEventListener('click', () => show(index - 1));
    if (next) next.addEventListener('click', () => show(index + 1));

    root.querySelectorAll('[data-ik-note]').forEach((badge) => {
      const on = () => { if (note) note.textContent = badge.dataset.ikNote; };
      const off = () => { if (note) note.textContent = idle; };
      badge.addEventListener('mouseenter', on);
      badge.addEventListener('focus', on);
      badge.addEventListener('mouseleave', off);
      badge.addEventListener('blur', off);
    });
  });
})();
