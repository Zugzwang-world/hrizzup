(() => {
  'use strict';

  document.querySelectorAll('.ik-warning-checklist-gate').forEach((root) => {
    const boxes = [...root.querySelectorAll('.ik-warning-checklist-gate__box')];
    const enter = root.querySelector('.ik-warning-checklist-gate__enter');
    const status = root.querySelector('.ik-warning-checklist-gate__status');
    if (!boxes.length || !enter) return;

    const update = () => {
      const done = boxes.filter((b) => b.checked).length;
      const ready = done === boxes.length;
      enter.setAttribute('aria-disabled', ready ? 'false' : 'true');
      if (status) status.textContent = ready ? 'All read. The door is open.' : `${done} of ${boxes.length} notes read`;
    };
    boxes.forEach((b) => b.addEventListener('change', update));
    // A demo link goes nowhere; a locked one must not even try.
    enter.addEventListener('click', (e) => {
      if (enter.getAttribute('aria-disabled') === 'true') e.preventDefault();
    });
    update();
  });
})();
