(() => {
  'use strict';

  document.querySelectorAll('.ik-bonus-page-decoy-link').forEach((root) => {
    const link = root.querySelector('.ik-bonus-page-decoy-link__bonus');
    const win = root.querySelector('.ik-bonus-page-decoy-link__window');
    const back = root.querySelector('.ik-bonus-page-decoy-link__back');
    if (!link || !win) return;

    const show = (view) => {
      root.dataset.ikView = view;
      win.hidden = view !== 'bonus';
      (view === 'bonus' ? back : link).focus();
    };

    link.addEventListener('click', (e) => { e.preventDefault(); show('bonus'); });
    if (back) back.addEventListener('click', () => show('home'));
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && root.dataset.ikView === 'bonus') show('home');
    });
  });
})();
