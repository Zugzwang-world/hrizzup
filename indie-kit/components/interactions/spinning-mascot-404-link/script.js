(() => {
  'use strict';

  document.querySelectorAll('.ik-spinning-mascot-404-link').forEach((root) => {
    const mascot = root.querySelector('.ik-spinning-mascot-404-link__mascot');
    const missing = root.querySelector('.ik-spinning-mascot-404-link__missing');
    const back = root.querySelector('.ik-spinning-mascot-404-link__back');
    if (!mascot || !missing) return;

    const show = (view) => {
      root.dataset.ikView = view;
      missing.hidden = view !== 'missing';
      (view === 'missing' ? back : mascot).focus();
    };

    mascot.addEventListener('click', (e) => { e.preventDefault(); show('missing'); });
    if (back) back.addEventListener('click', (e) => { e.preventDefault(); show('home'); });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && root.dataset.ikView === 'missing') show('home');
    });
  });
})();
