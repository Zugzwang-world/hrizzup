(() => {
  'use strict';
  document.querySelectorAll('.ik-featured-game-flipper').forEach((root) => {
    const slides = [...root.querySelectorAll('.ik-featured-game-flipper__slide')];
    const count = root.querySelector('.ik-featured-game-flipper__count');
    let i = 0;
    const show = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => { s.hidden = k !== i; });
      if (count) count.textContent = `${i + 1} / ${slides.length}`;
    };
    root.querySelectorAll('.ik-featured-game-flipper__arrow').forEach((b) => {
      b.addEventListener('click', () => show(i + Number(b.dataset.dir)));
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(i - 1);
      if (e.key === 'ArrowRight') show(i + 1);
    });
    show(0);
  });
})();
