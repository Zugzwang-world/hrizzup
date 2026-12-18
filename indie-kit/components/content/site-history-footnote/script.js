(() => {
  'use strict';
  const LAYERS = [
    { t: '2004 to now: the current layout', x: 'In spring 2004 I rebuilt everything on a two-column grid with a green sidebar and a proper footer. It has been recoloured nine times, rewritten twice and nudged constantly, but the bones are the same ones you are looking at.' },
    { t: '2001: the frames era', x: 'Three frames, a scrolling marquee, a midi file that autoplayed and a hit counter that mostly counted me. I am told the site was very loud. I thought it was great.' },
    { t: '1998: the first page', x: 'One page on a free host: a photo of a cat, a list of favourite biscuits and a blinking under-construction sign that stayed up for three years. Everything else grew from there.' }
  ];

  document.querySelectorAll('.ik-site-history-footnote').forEach((root) => {
    const title = root.querySelector('[data-ik-title]');
    const text = root.querySelector('[data-ik-text]');
    const buttons = [...root.querySelectorAll('[data-ik-i]')];
    const since = parseInt(root.dataset.ikSince, 10) || 1998;
    const years = new Date().getFullYear() - since;
    root.querySelector('[data-ik-age]').textContent = years + ' year' + (years === 1 ? '' : 's');

    const show = (i) => {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.ikI) === i)));
      title.textContent = LAYERS[i].t;
      // re-trigger the dust-settling animation
      text.style.animation = 'none';
      void text.offsetWidth;
      text.style.animation = '';
      text.textContent = LAYERS[i].x;
    };
    buttons.forEach((b) => b.addEventListener('click', () => show(Number(b.dataset.ikI))));
    show(0);
  });
})();
