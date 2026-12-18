(() => {
  'use strict';

  const B = 'ik-help-file-accordion';

  document.querySelectorAll('.' + B).forEach((root) => {
    const toggles = Array.from(root.querySelectorAll('.' + B + '__toggle'));
    const empty = root.querySelector('.' + B + '__empty');
    const input = root.querySelector('.' + B + '__input');

    const setOpen = (btn, open) => {
      const panel = root.querySelector('#' + btn.getAttribute('aria-controls'));
      if (!panel) return;
      btn.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
    };

    toggles.forEach((btn) => {
      btn.addEventListener('click', () => {
        setOpen(btn, btn.getAttribute('aria-expanded') !== 'true');
      });
    });

    root.querySelectorAll('[data-ik-action]').forEach((tool) => {
      tool.addEventListener('click', () => {
        const open = tool.getAttribute('data-ik-action') === 'open';
        toggles.forEach((btn) => {
          if (!btn.closest('.' + B + '__topic').hidden) setOpen(btn, open);
        });
      });
    });

    if (input) {
      input.addEventListener('input', () => {
        const word = input.value.trim().toLowerCase();
        let shown = 0;
        toggles.forEach((btn) => {
          const topic = btn.closest('.' + B + '__topic');
          const match = !word || topic.textContent.toLowerCase().includes(word);
          topic.hidden = !match;
          if (match) shown += 1;
        });
        if (empty) empty.hidden = shown > 0;
      });
    }
  });
})();
