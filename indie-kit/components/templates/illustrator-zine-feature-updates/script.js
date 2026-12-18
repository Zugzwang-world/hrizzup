(() => {
  'use strict';
  const features = [
    { title: 'Worm Post #3', blurb: 'A 16-page zine about worms, rot and the joy of turning old peels into soil. Risograph, two colours.', zine: 'WORM POST', link: 'get it on my shop page' },
    { title: 'The Lantern Moth (comic)', blurb: 'A 24-page comic about a moth who is scared of the dark. Updated every other Sunday.', zine: 'LANTERN MOTH', link: 'start reading' },
    { title: 'Sketchbook Sundays', blurb: 'Loose pages from my pocket sketchbook: bus passengers, pigeons and too many teapots.', zine: 'SKETCH BOOK', link: 'flip through' }
  ];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.ik-illustrator-zine-feature-updates').forEach((root) => {
    const p = '.ik-illustrator-zine-feature-updates__';
    const slide = root.querySelector(p + 'slide');
    const count = root.querySelector(p + 'count');
    if (!slide || !count) return;
    let i = 0;
    const show = (n) => {
      i = (n + features.length) % features.length;
      const f = features[i];
      slide.querySelector(p + 'slide-title').textContent = f.title;
      slide.querySelector(p + 'slide-blurb').textContent = f.blurb;
      slide.querySelector(p + 'slide-link').textContent = f.link + ' \u2192';
      const z = slide.querySelector(p + 'zine span');
      z.textContent = '';
      f.zine.split(' ').forEach((w, k) => { if (k) z.appendChild(document.createElement('br')); z.appendChild(document.createTextNode(w)); });
      slide.querySelector(p + 'zine').dataset.ikTone = String(i);
      count.textContent = (i + 1) + ' / ' + features.length;
      if (!reduce) { slide.classList.remove('is-in'); void slide.offsetWidth; slide.classList.add('is-in'); }
    };
    root.querySelectorAll('[data-ik-step]').forEach((b) => {
      b.addEventListener('click', () => show(i + Number(b.dataset.ikStep)));
    });
  });
})();
