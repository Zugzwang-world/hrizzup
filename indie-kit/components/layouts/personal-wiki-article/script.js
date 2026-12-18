(() => {
  'use strict';

  document.querySelectorAll('.ik-personal-wiki-article').forEach((root) => {
    const toc = root.querySelector('.ik-personal-wiki-article__toc');
    const btn = root.querySelector('.ik-personal-wiki-article__tocbtn');
    if (toc && btn) {
      btn.addEventListener('click', () => {
        const hidden = toc.toggleAttribute('data-ik-hidden');
        btn.setAttribute('aria-expanded', String(!hidden));
        btn.textContent = hidden ? '[show]' : '[hide]';
      });
    }
    // Demo links stay as href="#": keep the page from jumping to the top.
    root.addEventListener('click', (e) => {
      const a = e.target.closest('a[href="#"]');
      if (a) e.preventDefault();
    });
  });
})();
