(() => {
  'use strict';

  document.querySelectorAll('.ik-home-arrow-subnav').forEach((root) => {
    const tabs = [...root.querySelectorAll('[data-ik-tab]')];
    const panels = [...root.querySelectorAll('[data-ik-panel]')];
    const here = root.querySelector('[data-ik-here]');

    const show = (name) => {
      tabs.forEach((t) => {
        if (t.dataset.ikTab === name) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
      });
      panels.forEach((p) => { p.hidden = p.dataset.ikPanel !== name; });
      if (here) here.textContent = name;
    };

    tabs.forEach((t) => {
      t.addEventListener('click', (e) => { e.preventDefault(); show(t.dataset.ikTab); });
      t.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const i = tabs.indexOf(t) + (e.key === 'ArrowRight' ? 1 : -1);
        const next = tabs[(i + tabs.length) % tabs.length];
        next.focus();
        show(next.dataset.ikTab);
        e.preventDefault();
      });
    });
  });
})();
