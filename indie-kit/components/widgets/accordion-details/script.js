(() => {
  'use strict';

  document.querySelectorAll('.ik-accordion-details').forEach((root) => {
    const items = [...root.querySelectorAll('.ik-accordion-details__item')];
    const toggle = root.querySelector('.ik-accordion-details__single input');
    let single = root.dataset.ikSingle === 'true';
    if (toggle) {
      toggle.checked = single;
      toggle.addEventListener('change', () => { single = toggle.checked; });
    }

    // Native <details> does the opening; the script only closes the others.
    items.forEach((item) => {
      item.addEventListener('toggle', () => {
        if (!single || !item.open) return;
        items.forEach((other) => { if (other !== item) other.open = false; });
      });
    });

    root.querySelectorAll('[data-ik-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.ikAction === 'open') {
          single = false;
          if (toggle) toggle.checked = false;
          items.forEach((item) => { item.open = true; });
        } else {
          items.forEach((item) => { item.open = false; });
        }
      });
    });
  });
})();
