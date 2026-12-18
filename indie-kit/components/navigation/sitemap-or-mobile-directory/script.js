(() => {
  'use strict';
  const P = '.ik-sitemap-or-mobile-directory';

  document.querySelectorAll(P).forEach((root) => {
    const tabs = [...root.querySelectorAll(P + '__tab')];
    const desktop = root.querySelector(P + '__panel--desktop');
    const mobile = root.querySelector(P + '__panel--mobile');
    const hint = root.querySelector(P + '__hint');
    if (!tabs.length || !desktop || !mobile) return;
    const breakpoint = parseInt(root.dataset.ikBreakpoint, 10) || 640;
    const small = window.innerWidth < breakpoint;
    const suggested = small ? 'mobile' : 'desktop';

    function show(view) {
      desktop.hidden = view !== 'desktop';
      mobile.hidden = view !== 'mobile';
      tabs.forEach((tab) => {
        if (tab.dataset.ikView === view) tab.setAttribute('aria-current', 'true');
        else tab.removeAttribute('aria-current');
      });
      if (hint) {
        hint.textContent = view === suggested
          ? 'Good pick for a screen your size.'
          : 'Tip: the ' + suggested + ' view suits a screen your size better.';
      }
    }

    tabs.forEach((tab) => tab.addEventListener('click', (event) => {
      event.preventDefault();
      show(tab.dataset.ikView);
    }));
    show(suggested === 'mobile' ? 'mobile' : 'desktop');
  });
})();
