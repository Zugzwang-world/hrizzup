(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-tabs-loading-infobox').forEach((root) => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const loader = root.querySelector('.ik-tabs-loading-infobox__loader');
    const delay = parseInt(root.dataset.ikDelay, 10) || 900;
    root.style.setProperty('--ik-load-time', `${delay}ms`);
    let timer = 0;

    const panelOf = (tab) => root.querySelector(`#${tab.getAttribute('aria-controls')}`);

    const show = (tab, focus) => {
      window.clearTimeout(timer);
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        panelOf(t).hidden = true;
      });
      if (focus) tab.focus();
      loader.hidden = false;
      const wait = reduce.matches ? Math.min(delay, 250) : delay;
      timer = window.setTimeout(() => {
        loader.hidden = true;
        panelOf(tab).hidden = false;
      }, wait);
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => {
        if (tab.getAttribute('aria-selected') !== 'true') show(tab, false);
      });
      tab.addEventListener('keydown', (e) => {
        let next = -1;
        if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        if (next >= 0) { e.preventDefault(); show(tabs[next], true); }
      });
    });
  });
})();
