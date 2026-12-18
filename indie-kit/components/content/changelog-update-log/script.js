(() => {
  'use strict';

  document.querySelectorAll('.ik-changelog-update-log').forEach((root) => {
    const boxes = [...root.querySelectorAll('.ik-changelog-update-log__tools input[data-type]')];
    const items = [...root.querySelectorAll('.ik-changelog-update-log__release li[data-type]')];
    const releases = [...root.querySelectorAll('.ik-changelog-update-log__release')];
    const status = root.querySelector('.ik-changelog-update-log__status');
    if (!boxes.length || !items.length) return;

    const apply = () => {
      const on = new Set(boxes.filter((b) => b.checked).map((b) => b.dataset.type));
      let shown = 0;
      items.forEach((li) => {
        const visible = on.has(li.dataset.type);
        li.hidden = !visible;
        if (visible) shown += 1;
      });
      releases.forEach((rel) => {
        rel.hidden = !rel.querySelector('li:not([hidden])');
      });
      if (status) status.textContent = `showing ${shown} of ${items.length} entries`;
    };

    boxes.forEach((b) => b.addEventListener('change', apply));
    apply();
  });
})();
