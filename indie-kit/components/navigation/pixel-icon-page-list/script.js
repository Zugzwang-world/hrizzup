(() => {
  'use strict';
  const SVG = 'http://www.w3.org/2000/svg';
  const P = 'ik-pixel-icon-page-list';

  // 8x8 bitmaps. o = outline, w = white, a / b = the icon's own two colours.
  const ART = {
    home: ['...oo...', '..oaao..', '.oaaaao.', 'oaaaaaao', '.obbbbo.', '.obwwbo.', '.obwwbo.', '.oooooo.'],
    sofa: ['........', '.oooooo.', '.oaaaao.', 'oaaaaaao', 'oabbbbao', 'oabbbbao', '.oooooo.', '.o....o.'],
    pencil: ['......oo', '.....oao', '....oaoo', '...oaao.', '..oaao..', '.obao...', 'oowo....', 'oo......'],
    shirt: ['oo....oo', 'oaooooao', 'oaabbaao', '.oabbao.', '.oaaaao.', '.oaaaao.', '.oaaaao.', '..oooo..'],
    moon: ['..ooo...', '.oaao...', 'oaao....', 'oaao....', 'oaao....', 'oaaao..o', '.oaaaooo', '..oooo..'],
    note: ['...oooo.', '...oaao.', '...oao..', '...oa...', '.oooa...', 'oaaoa...', 'oaaoo...', '.oo.....'],
    tree: ['..oooo..', '..oaao..', '..oooo..', '...oo...', 'oooooooo', 'o..oo..o', 'ooo..ooo', 'obo..obo'],
    ball: ['..oooo..', '.owaaao.', 'oawaaaao', 'oaaaaaao', 'oaaaaaao', '.oaaaao.', '..oooo..', '.obbbbo.'],
    book: ['.oooooo.', 'oaabbbao', 'oaabwbao', 'oaabbbao', 'oaabwbao', 'oaabbbao', 'oaaaaaao', '.oooooo.'],
    paw: ['.oo..oo.', 'oaaooaao', '.oo..oo.', '..oooo..', '.oaaaao.', 'oaaaaaao', 'oaaooaao', '.oo..oo.'],
    frame: ['oooooooo', 'oaaaaaao', 'oabbwbao', 'oabbbbao', 'oabobbao', 'oaooobao', 'oaaaaaao', 'oooooooo'],
    heart: ['.oo..oo.', 'oaaooaao', 'oawaaaao', 'oaaaaaao', '.oaaaao.', '..oaao..', '...oo...', '........'],
    pad: ['........', '.oooooo.', 'oaaaaaao', 'oawaabao', 'owwwaabo', 'oawaaaao', '.oooooo.', '........'],
    cup: ['..o..o..', '.o..o...', 'oooooo..', 'oaaaaoo.', 'oaaaaooo', 'oaaaaoo.', '.oaaao..', '..oooo..'],
    face: ['..oooo..', '.oaaaao.', 'oaoaaoao', 'oaaaaaao', 'oaoaaoao', 'oaaooaao', '.oaaaao.', '..oooo..'],
    mail: ['........', 'oooooooo', 'oaoaaoao', 'oaaooaao', 'oaaaaaao', 'oaaaaaao', 'oooooooo', '........'],
  };
  const COLOURS = {
    home: ['#e0457b', '#ffe3a8'], sofa: ['#e0457b', '#ffb3c8'], pencil: ['#f2b632', '#f5d8c0'],
    shirt: ['#4ba3a0', '#bfe9e5'], moon: ['#6a5fc1', '#d8d2ff'], note: ['#2f8f5b', '#bfe9e5'],
    tree: ['#e0457b', '#b8e3a0'], ball: ['#8a63d2', '#e6d6ff'], book: ['#d9604a', '#ffe3a8'],
    paw: ['#a46a3c', '#ffd0df'], frame: ['#c98a2b', '#a7d8f0'], heart: ['#e0457b', '#ffd0df'],
    pad: ['#5a73d6', '#ffd0df'], cup: ['#d9604a', '#ffe3a8'], face: ['#f2b632', '#ffd0df'], mail: ['#4ba3a0', '#ffe3a8'],
  };

  function drawIcon(name) {
    const rows = ART[name];
    if (!rows) return null;
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 8 8');
    svg.setAttribute('class', `${P}__icon`);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('shape-rendering', 'crispEdges');
    const c = COLOURS[name] || ['#e0457b', '#ffd0df'];
    svg.style.setProperty('--ik-ic-a', c[0]);
    svg.style.setProperty('--ik-ic-b', c[1]);
    rows.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (ch === '.') return;
        const r = document.createElementNS(SVG, 'rect');
        r.setAttribute('x', String(x));
        r.setAttribute('y', String(y));
        r.setAttribute('width', '1');
        r.setAttribute('height', '1');
        r.setAttribute('class', `${P}__px-${ch}`);
        svg.appendChild(r);
      });
    });
    return svg;
  }

  document.querySelectorAll('.ik-pixel-icon-page-list').forEach((root) => {
    const links = [...root.querySelectorAll(`.${P}__list a`)];
    const here = root.querySelector(`.${P}__here`);
    const blurb = root.querySelector(`.${P}__blurb`);
    const big = root.querySelector(`.${P}__big`);
    const showBig = (name) => {
      if (!big) return;
      const svg = drawIcon(name);
      big.replaceChildren();
      if (svg) { svg.setAttribute('class', `${P}__big-icon`); big.appendChild(svg); }
    };
    const current = links.find((a) => a.getAttribute('aria-current') === 'page') || links[0];
    if (current) showBig(current.dataset.ikIcon);

    links.forEach((a) => {
      const icon = drawIcon(a.dataset.ikIcon);
      if (icon) a.insertBefore(icon, a.firstChild);
      a.addEventListener('click', (ev) => {
        ev.preventDefault();
        links.forEach((o) => o.removeAttribute('aria-current'));
        a.setAttribute('aria-current', 'page');
        if (here) here.textContent = a.textContent;
        if (blurb) blurb.textContent = a.dataset.ikBlurb || '';
        showBig(a.dataset.ikIcon);
      });
    });
  });
})();
