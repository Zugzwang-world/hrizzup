(() => {
  'use strict';
  document.querySelectorAll('.ik-symbol-menu-plain-learning-hub').forEach((root) => {
    const input = root.querySelector('.ik-symbol-menu-plain-learning-hub__filter');
    const items = Array.from(root.querySelectorAll('.ik-symbol-menu-plain-learning-hub__links li'));
    const status = root.querySelector('.ik-symbol-menu-plain-learning-hub__count');
    if (!input) return;
    const apply = () => {
      const q = input.value.trim().toLowerCase();
      let shown = 0;
      items.forEach((li) => {
        const match = !q || li.textContent.toLowerCase().includes(q);
        li.hidden = !match;
        if (match) shown += 1;
      });
      if (status) status.textContent = q ? shown + (shown === 1 ? ' page matches' : ' pages match') : '';
    };
    input.addEventListener('input', apply);
  });
})();
