(() => {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-warp-star-link-sidebar').forEach((root) => {
    const links = [...root.querySelectorAll('.ik-warp-star-link-sidebar__link')];
    const where = root.querySelector('.ik-warp-star-link-sidebar__where');
    const warpMs = Number(root.dataset.ikWarpMs) || 1200;
    let timer = 0;
    const mark = (page) => {
      links.forEach((a) => {
        if (a.dataset.ikPage === page) {
          a.setAttribute('aria-current', 'page');
          if (where) where.textContent = a.textContent;
        } else a.removeAttribute('aria-current');
      });
    };
    const warp = () => {
      if (reduce.matches) return;
      root.classList.add('ik-warp-star-link-sidebar--warping');
      clearTimeout(timer);
      timer = setTimeout(() => root.classList.remove('ik-warp-star-link-sidebar--warping'), warpMs);
    };
    mark(root.dataset.ikCurrent || 'home');
    // Demo only: links are "#", so clicking warps the star and moves the current-page marker.
    root.addEventListener('click', (e) => {
      const a = e.target.closest('.ik-warp-star-link-sidebar__link');
      if (!a) return;
      e.preventDefault();
      warp();
      mark(a.dataset.ikPage);
    });
  });
})();
