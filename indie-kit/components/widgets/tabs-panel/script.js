(() => {
  'use strict';

  document.querySelectorAll('.ik-tabs-panel').forEach((root) => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    if (!tabs.length) return;

    const select = (index, focus) => {
      tabs.forEach((tab, i) => {
        const on = i === index;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        const panel = root.querySelector('#' + tab.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tabs[index].focus();
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i, false));
      tab.addEventListener('keydown', (event) => {
        const last = tabs.length - 1;
        let next = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = i === last ? 0 : i + 1;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = i === 0 ? last : i - 1;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = last;
        if (next !== null) { event.preventDefault(); select(next, true); }
      });
    });

    const start = parseInt(root.dataset.ikStart, 10);
    const first = Number.isNaN(start) ? 0 : Math.min(Math.max(start, 0), tabs.length - 1);
    select(first, false);

    const status = root.querySelector('.ik-tabs-panel__status');
    const say = (text) => { if (status) status.textContent = text; };
    tabs.forEach((tab) => tab.addEventListener('click', () => say(`Looking at ${tab.textContent}.`)));
    root.querySelectorAll('[data-ik-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.ikAct === 'ok') {
          const current = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
          say(`${current ? current.textContent : 'Settings'} saved. Nothing changed, which is how we like it.`);
        } else {
          select(first, true);
          say('Cancelled. Back where we started, no harm done.');
        }
      });
    });
  });
})();
