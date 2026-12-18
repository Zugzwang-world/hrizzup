(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const CLS = 'ik-animated-sprite-pile';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Pixel art. One letter per pixel; the letter picks the colour and any animation.
  // s stone, d shade, r roof, w window (twinkles), o door, k pole, f/g flag frames,
  // p petal, q dark petal, l leaf, t stem, n note, h heart, . empty
  const ART = {
    castle: [
      '..kff.......kff.',
      '..kgg.......kgg.',
      '.rrrr......rrrr.',
      '.rrrr..rr..rrrr.',
      '.ssds..rr..sdss.',
      '.swds.rrrr.sdws.',
      '.ssdsssssssdsss.',
      '.swdsswsswsdsws.',
      '.ssdsssssssdsss.',
      '.ssdssoooossdss.',
      '.ssdssoooossdss.',
      'dddddddddddddddd'
    ],
    rose: [
      '...pppp...',
      '..ppqqpp..',
      '.ppqppqpp.',
      '.pqqppqqp.',
      '.ppqqqqpp.',
      '..pppppp..',
      '....tt....',
      '..l.tt.l..',
      '.ll.tt.ll.',
      '....tt....',
      '....tt....'
    ],
    note: [
      '....nnnnnn..',
      '....nnnnnn..',
      '....n....n..',
      '....n....n..',
      '....n....n..',
      '....n....n..',
      '..nnn..nnn..',
      '.nnnn.nnnn..',
      '..nn...nn...'
    ],
    heart: [
      '.hh.hh.',
      'hhhhhhh',
      'hhhhhhh',
      '.hhhhh.',
      '..hhh..',
      '...h...'
    ]
  };

  function build(name) {
    const rows = ART[name];
    if (!rows) return null;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${rows[0].length} ${rows.length}`);
    svg.setAttribute('class', `${CLS}__art`);
    svg.setAttribute('shape-rendering', 'crispEdges');
    let win = 0;
    rows.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (ch === '.') return;
        const r = document.createElementNS(NS, 'rect');
        r.setAttribute('x', x);
        r.setAttribute('y', y);
        r.setAttribute('width', 1);
        r.setAttribute('height', 1);
        let cls = `${CLS}__px ${CLS}__px--${ch}`;
        if (ch === 'w') { cls += ` ${CLS}__px--w${win % 3}`; win += 1; }
        r.setAttribute('class', cls);
        svg.appendChild(r);
      });
    });
    return svg;
  }

  document.querySelectorAll(`.${CLS}`).forEach((root) => {
    root.querySelectorAll('[data-ik-sprite]').forEach((slot) => {
      const art = build(slot.dataset.ikSprite);
      if (!art) return;
      slot.appendChild(art);
      slot.style.setProperty('--ik-d', `${parseFloat(slot.dataset.ikDelay) || 0}s`);
    });

    const btn = root.querySelector(`.${CLS}__freeze`);
    const setFrozen = (f) => {
      root.classList.toggle(`${CLS}--frozen`, f);
      if (btn) {
        btn.setAttribute('aria-pressed', String(f));
        btn.textContent = f ? 'let the wiggles go' : 'freeze all the wiggles';
      }
    };
    setFrozen(reduce.matches);
    if (btn) btn.addEventListener('click', () => setFrozen(!root.classList.contains(`${CLS}--frozen`)));
  });
})();
