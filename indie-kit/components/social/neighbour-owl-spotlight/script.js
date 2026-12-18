(() => {
  'use strict';
  const KEY = 'ik:neighbour-owl-spotlight';
  const SITES = [
    ['Brackenwick Almanac', 'A calm little site of moon charts, seed swaps and one very long essay about hedgerows.'],
    ['Teacup Telegraph', 'Weekly letters about tea, trains and tiny disasters, typed on a real typewriter and then photographed.'],
    ['Marble Nook', 'A marble-run hobbyist shrine with build diaries and a surprisingly fierce rankings page.'],
    ['Snail Mail Society', 'Pen-pal ads, stamp swaps and a gallery of envelopes with very good handwriting.'],
  ];

  document.querySelectorAll('.ik-neighbour-owl-spotlight').forEach((root) => {
    const q = (s) => root.querySelector('.ik-neighbour-owl-spotlight__' + s);
    const box = q('box');
    const site = q('site');
    const blurb = q('blurb');
    const next = q('next');
    const close = q('close');
    const back = q('back');
    if (!box || !site || !blurb) return;

    let i = 0;
    try {
      const saved = parseInt(localStorage.getItem(KEY + ':i'), 10);
      if (Number.isInteger(saved) && saved >= 0) i = (saved + 1) % SITES.length; // new visit, new neighbour
      localStorage.setItem(KEY + ':i', String(i));
    } catch (err) { i = 0; }

    const show = () => { site.textContent = SITES[i][0]; blurb.textContent = SITES[i][1]; };
    show();

    if (next) next.addEventListener('click', () => {
      i = (i + 1) % SITES.length;
      try { localStorage.setItem(KEY + ':i', String(i)); } catch (err) { /* private mode */ }
      show();
    });
    site.addEventListener('click', (ev) => ev.preventDefault());

    const setOpen = (open) => {
      box.hidden = !open;
      if (close) close.hidden = !open;
      if (back) back.hidden = open;
      if (open && next) next.focus();
      if (!open && back) back.focus();
    };
    if (close) close.addEventListener('click', () => setOpen(false));
    if (back) back.addEventListener('click', () => setOpen(true));
  });
})();
