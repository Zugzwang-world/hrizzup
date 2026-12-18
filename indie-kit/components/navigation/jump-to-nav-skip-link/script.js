(() => {
  'use strict';
  const P = 'ik-jump-to-nav-skip-link';

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const page = root.querySelector(`.${P}__page`);
    const nav = root.querySelector(`.${P}__nav`);
    const landed = root.querySelector(`.${P}__landed`);
    if (!page || !nav) return;

    const jump = (e) => {
      e.preventDefault();
      // count the links the visitor did not have to tab through
      const links = [...page.querySelectorAll('a')];
      const first = nav.querySelector('a');
      const skipped = Math.max(0, links.indexOf(first) - 1);
      nav.focus({ preventScroll: true });
      const top = nav.offsetTop - page.querySelector(`.${P}__skip`).offsetHeight;
      page.scrollTo({ top, behavior: 'auto' });
      landed.textContent = `You skipped ${skipped} links and landed in the navigation.`;
      nav.classList.remove(`${P}__nav--landed`);
      void nav.offsetWidth;
      nav.classList.add(`${P}__nav--landed`);
    };

    root.querySelectorAll('a[href="#ik-jtn-nav"]').forEach((a) => a.addEventListener('click', jump));
    root.querySelectorAll('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
  });
})();
