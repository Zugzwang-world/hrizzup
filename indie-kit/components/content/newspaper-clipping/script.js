(() => {
  'use strict';

  document.querySelectorAll('.ik-newspaper-clipping').forEach((root) => {
    const range = root.querySelector('.ik-newspaper-clipping__range');
    const out = root.querySelector('.ik-newspaper-clipping__out');
    if (!range) return;

    const apply = () => {
      const age = Number(range.value);
      root.style.setProperty('--ik-age', String(age));
      out.textContent = age === 0 ? 'fresh print' : `${age} year${age === 1 ? '' : 's'}`;
    };
    range.addEventListener('input', apply);
    apply();
  });
})();
