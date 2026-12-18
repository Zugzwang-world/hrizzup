(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.ik-snap-scroll-rooms').forEach((root) => {
    const scroller = root.querySelector('.ik-snap-scroll-rooms__scroller');
    const rooms = [...root.querySelectorAll('.ik-snap-scroll-rooms__room')];
    const dots = [...root.querySelectorAll('.ik-snap-scroll-rooms__dot')];
    const count = root.querySelector('.ik-snap-scroll-rooms__count');
    if (!scroller || !rooms.length || !count) return;

    const show = (i) => {
      dots.forEach((d, n) => {
        if (n === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
      count.textContent = `Room ${i + 1} of ${rooms.length} \u00B7 ${rooms[i].dataset.name || ''}`;
    };

    const go = (i) => {
      const top = rooms[i].offsetTop - rooms[0].offsetTop;
      scroller.scrollTo({ top, behavior: reduce.matches ? 'auto' : 'smooth' });
    };

    dots.forEach((dot, i) => dot.addEventListener('click', () => go(i)));

    // The room that fills most of the viewport is the current one.
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) show(rooms.indexOf(e.target));
        });
      }, { root: scroller, threshold: 0.6 });
      rooms.forEach((r) => io.observe(r));
    }

    // Left and right arrows hop rooms too, for people who think sideways.
    scroller.addEventListener('keydown', (ev) => {
      if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
      const here = Math.round(scroller.scrollTop / Math.max(1, rooms[0].offsetHeight));
      const next = Math.max(0, Math.min(rooms.length - 1, here + (ev.key === 'ArrowRight' ? 1 : -1)));
      ev.preventDefault();
      go(next);
    });

    show(0);
  });
})();
