(() => {
  'use strict';

  document.querySelectorAll('.ik-link-sections-icon-bullets').forEach((root) => {
    const input = root.querySelector('.ik-link-sections-icon-bullets__input');
    const status = root.querySelector('.ik-link-sections-icon-bullets__status');
    const sections = [...root.querySelectorAll('.ik-link-sections-icon-bullets__section')];
    if (!input) return;

    const filter = () => {
      const q = input.value.trim().toLowerCase();
      let shown = 0;
      sections.forEach((sec) => {
        const head = sec.querySelector('.ik-link-sections-icon-bullets__head').textContent.toLowerCase();
        let any = 0;
        sec.querySelectorAll('.ik-link-sections-icon-bullets__li').forEach((li) => {
          const on = !q || head.includes(q) || li.textContent.toLowerCase().includes(q);
          li.hidden = !on;
          if (on) any += 1;
        });
        sec.hidden = any === 0;
        shown += any;
      });
      status.textContent = q ? `${shown} path${shown === 1 ? '' : 's'} found` : '';
    };
    input.addEventListener('input', filter);
  });
})();
