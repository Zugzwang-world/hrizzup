(() => {
  'use strict';

  document.querySelectorAll('.ik-exe-profile-window').forEach((root) => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const panelOf = (t) => root.querySelector(`#${t.getAttribute('aria-controls')}`);
    const shared = root.querySelector('[data-ik-shared]');
    const boxes = [...root.querySelectorAll('input[type="checkbox"]')];

    const show = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        panelOf(t).hidden = !on;
      });
      if (focus) tab.focus();
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => show(tab, false));
      tab.addEventListener('keydown', (e) => {
        let n = -1;
        if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        if (n >= 0) { e.preventDefault(); show(tabs[n], true); }
      });
    });

    // Alt+letter jumps to a menu item, like the underlined letters promise.
    root.addEventListener('keydown', (e) => {
      if (!e.altKey) return;
      const hit = tabs.find((t) => t.textContent.trim().charAt(0).toLowerCase() === e.key.toLowerCase());
      if (hit) { e.preventDefault(); show(hit, true); }
    });

    const count = () => {
      if (shared) shared.textContent = String(boxes.filter((b) => b.checked).length);
    };
    boxes.forEach((b) => b.addEventListener('change', count));
    count();
  });
})();
