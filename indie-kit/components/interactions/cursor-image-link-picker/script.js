(() => {
  'use strict';
  const KEY = 'ik:cursor-image-link-picker';
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const arrowRows = [
    'o...........', 'oo..........', 'ofo.........', 'offo........', 'offfo.......', 'offffo......',
    'offfffo.....', 'offffffo....', 'offfffffo...', 'offffoooo...', 'offofo......', 'ofo.ofo.....',
    'oo..ofo.....', 'o....ofo....', '.....ofo....', '......oo....'
  ];
  const arrow = () => {
    let s = '';
    arrowRows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === '.') return;
      s += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + (ch === 'o' ? '#2b1630' : '#ff9ccf') + '"/>';
    }));
    return '<g shape-rendering="crispEdges">' + s + '</g>';
  };
  const paw = () =>
    '<g fill="#ff9ccf" stroke="#2b1630" stroke-width="1.2"><ellipse cx="6.5" cy="7" rx="2.3" ry="3"/><ellipse cx="11" cy="4.5" rx="2.3" ry="3"/>' +
    '<ellipse cx="17" cy="4.5" rx="2.3" ry="3"/><ellipse cx="21.5" cy="7" rx="2.3" ry="3"/>' +
    '<path d="M14 11c5 0 8 5 8 8.5c0 3-3 3.5-5 3c-1.5-.5-2-.5-3-.5s-1.5 0-3 .5c-2 .5-5 0-5-3C6 16 9 11 14 11z"/></g>';
  const wand = () =>
    '<path d="M14 14L26 26" stroke="#2b1630" stroke-width="5" stroke-linecap="round"/><path d="M14 14L26 26" stroke="#b8793d" stroke-width="2.6" stroke-linecap="round"/>' +
    '<polygon points="9,1.500 11.200,6.800 17,7.200 12.600,11 14,16.500 9,13.500 4,16.500 5.400,11 1,7.200 6.800,6.800" fill="#ffd75e" stroke="#2b1630" stroke-width="1.200" stroke-linejoin="round"/>';
  const frog = () =>
    '<ellipse cx="14" cy="17" rx="11.500" ry="8.500" fill="#5fc16a" stroke="#2b1630" stroke-width="1.300"/>' +
    '<circle cx="8.500" cy="8.500" r="4.500" fill="#fff" stroke="#2b1630" stroke-width="1.300"/><circle cx="19.500" cy="8.500" r="4.500" fill="#fff" stroke="#2b1630" stroke-width="1.300"/>' +
    '<circle cx="9" cy="9" r="1.900" fill="#2b1630"/><circle cx="19" cy="9" r="1.900" fill="#2b1630"/><path d="M7 18q7 6 14 0" fill="none" stroke="#2b1630" stroke-width="1.500" stroke-linecap="round"/>';

  const cursors = [
    { name: 'pixel arrow', art: arrow, box: 16, size: 32, hot: [1, 1] },
    { name: 'paw print', art: paw, box: 28, size: 32, hot: [16, 16] },
    { name: 'star wand', art: wand, box: 28, size: 32, hot: [9, 9] },
    { name: 'little frog', art: frog, box: 28, size: 32, hot: [16, 16] }
  ];
  const svgFor = (c, px) =>
    '<svg xmlns="' + NS + '" width="' + px + '" height="' + px + '" viewBox="0 0 ' + c.box + ' ' + c.box + '">' + c.art() + '</svg>';

  document.querySelectorAll('.ik-cursor-image-link-picker').forEach((root) => {
    const shelf = root.querySelector('.ik-cursor-image-link-picker__shelf');
    const pics = root.querySelectorAll('.ik-cursor-image-link-picker__pic');
    const labels = root.querySelectorAll('.ik-cursor-image-link-picker__label');
    const name = root.querySelector('.ik-cursor-image-link-picker__name');
    const pad = root.querySelector('.ik-cursor-image-link-picker__pad');
    let at = parseInt(root.dataset.ikStart, 10) || 0;
    try {
      const saved = parseInt(localStorage.getItem(KEY), 10);
      if (!Number.isNaN(saved)) at = saved;
    } catch (err) { /* fine without storage */ }
    at = ((at % cursors.length) + cursors.length) % cursors.length;

    const swatches = cursors.map((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ik-cursor-image-link-picker__swatch';
      b.innerHTML = svgFor(c, 48) + '<span>' + c.name + '</span>';
      b.addEventListener('click', () => apply(i));
      if (shelf) shelf.appendChild(b);
      return b;
    });

    function apply(i) {
      at = i;
      const c = cursors[i];
      const url = 'url("data:image/svg+xml,' + encodeURIComponent(svgFor(c, c.size)) + '") ' + c.hot[0] + ' ' + c.hot[1];
      root.style.setProperty('--ik-cursor', url + ', auto');
      root.style.setProperty('--ik-cursor-link', url + ', pointer');
      pics.forEach((p) => { p.innerHTML = svgFor(c, 26); });
      labels.forEach((l) => { l.textContent = 'cursor: ' + c.name + ' (click for the next)'; });
      if (name) name.textContent = c.name;
      swatches.forEach((s, n) => s.setAttribute('aria-pressed', String(n === i)));
      try { localStorage.setItem(KEY, String(i)); } catch (err) { /* ignore */ }
    }

    root.querySelectorAll('[data-ik-cycle]').forEach((a) => {
      a.addEventListener('click', (e) => { e.preventDefault(); apply((at + 1) % cursors.length); });
    });

    if (pad) {
      const ripple = (x, y) => {
        const r = document.createElement('span');
        r.className = 'ik-cursor-image-link-picker__ripple';
        r.style.left = x + 'px';
        r.style.top = y + 'px';
        pad.appendChild(r);
        window.setTimeout(() => r.remove(), reduce.matches ? 400 : 900);
      };
      pad.addEventListener('click', (e) => {
        const b = pad.getBoundingClientRect();
        ripple(e.clientX ? e.clientX - b.left : b.width / 2, e.clientX ? e.clientY - b.top : b.height / 2);
      });
      pad.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ripple(pad.clientWidth / 2, pad.clientHeight / 2); }
      });
    }
    apply(at);
  });
})();
