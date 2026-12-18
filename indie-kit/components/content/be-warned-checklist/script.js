(() => {
  'use strict';
  document.querySelectorAll('.ik-be-warned-checklist').forEach((root) => {
    const boxes = [...root.querySelectorAll('.ik-be-warned-checklist__box')];
    const enter = root.querySelector('.ik-be-warned-checklist__enter');
    const all = root.querySelector('.ik-be-warned-checklist__all');
    const count = root.querySelector('.ik-be-warned-checklist__count');
    const result = root.querySelector('.ik-be-warned-checklist__result');

    const update = () => {
      const n = boxes.filter((b) => b.checked).length;
      root.style.setProperty('--ik-fill', Math.round((n / boxes.length) * 100) + '%');
      count.textContent = n + ' of ' + boxes.length + ' warnings accepted';
      enter.disabled = n !== boxes.length;
      if (n !== boxes.length) result.textContent = '';
    };
    boxes.forEach((b) => b.addEventListener('change', update));
    all.addEventListener('click', () => {
      const everyOn = boxes.every((b) => b.checked);
      boxes.forEach((b) => { b.checked = !everyOn; });
      update();
    });
    enter.addEventListener('click', () => {
      result.textContent = 'welcome in. wipe your feet; the goop is friendly.';
    });
    update();
  });
})();
