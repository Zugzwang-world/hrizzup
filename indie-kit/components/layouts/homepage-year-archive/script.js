(() => {
  'use strict';
  const NOTES = {
    2024: 'a paper-cut zine layout, polka dots and wonky boxes. still works, still wonky.',
    2025: 'everything went dark and green and monospaced. the sidebar lived here.',
    2026: 'rounded, bright and calm. this is what the front door looks like today.',
  };

  document.querySelectorAll('.ik-homepage-year-archive').forEach((root) => {
    const tabs = [...root.querySelectorAll('.ik-homepage-year-archive__tab')];
    const shots = [...root.querySelectorAll('.ik-homepage-year-archive__shot')];
    const url = root.querySelector('.ik-homepage-year-archive__url');
    const label = root.querySelector('.ik-homepage-year-archive__year-text');
    const desc = root.querySelector('.ik-homepage-year-archive__desc');

    const pick = (year, focus) => {
      tabs.forEach((t) => {
        const on = t.dataset.ikYear === year;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      shots.forEach((s) => { s.hidden = s.dataset.ikFor !== year; });
      if (url) url.textContent = 'index-' + year + '.html';
      if (label) label.textContent = year + ':';
      if (desc) desc.textContent = NOTES[year] || '';
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => pick(tab.dataset.ikYear, false));
      tab.addEventListener('keydown', (e) => {
        const step = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        const next = tabs[(i + step + tabs.length) % tabs.length];
        pick(next.dataset.ikYear, true);
      });
    });

    const current = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[tabs.length - 1];
    if (current) pick(current.dataset.ikYear, false);
  });
})();
