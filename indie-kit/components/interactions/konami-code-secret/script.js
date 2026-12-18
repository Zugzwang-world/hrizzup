(() => {
  'use strict';
  const KEY = 'ik:konami-code-secret';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PIXELS = [
    '...Y..YY..Y...',
    '...YYYYYYYY...',
    '....DDDDDD....',
    '..DDXXXXXXDD..',
    '.DXXXXXXXXXXD.',
    'DXXXWWXXWWXXXD',
    'DXXXWPXXWPXXXD',
    'DXXXXXXXXXXXXD',
    'DXXXXRRRRXXXXD',
    'DXXXXXXXXXXXXD',
    '.DXXXXXXXXXXD.',
    '..DDDDDDDDDD..'
  ];
  const PALETTE = { X: '#7dff6b', D: '#2f9d3d', W: '#ffffff', P: '#15122e', Y: '#ffd23f', R: '#e0344b' };

  const drawSprite = () => {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${PIXELS[0].length} ${PIXELS.length}`);
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('class', 'ik-konami-code-secret__sprite');
    PIXELS.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (!PALETTE[ch]) return;
        const rect = document.createElementNS(SVG_NS, 'rect');
        rect.setAttribute('x', String(x));
        rect.setAttribute('y', String(y));
        rect.setAttribute('width', '1');
        rect.setAttribute('height', '1');
        rect.setAttribute('fill', PALETTE[ch]);
        svg.appendChild(rect);
      });
    });
    return svg;
  };

  document.querySelectorAll('.ik-konami-code-secret').forEach((root) => {
    const code = (root.dataset.ikCode || 'ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight b a')
      .split(/\s+/).filter(Boolean).map((k) => k.toLowerCase());
    const overlay = root.querySelector('.ik-konami-code-secret__overlay');
    const closeBtn = root.querySelector('.ik-konami-code-secret__close');
    const dotsBox = root.querySelector('.ik-konami-code-secret__dots');
    const found = root.querySelector('.ik-konami-code-secret__found');
    let step = 0;
    let returnFocus = null;

    root.querySelectorAll('[data-ik-sprite]').forEach((box) => box.appendChild(drawSprite()));

    const dots = code.map(() => {
      const d = document.createElement('span');
      d.className = 'ik-konami-code-secret__dot';
      if (dotsBox) dotsBox.appendChild(d);
      return d;
    });
    const paint = () => dots.forEach((d, i) => d.classList.toggle('ik-konami-code-secret__dot--on', i < step));

    const markFound = () => {
      root.classList.add('ik-konami-code-secret--unlocked');
      if (found) found.hidden = false;
    };

    try {
      if (localStorage.getItem(KEY) === '1') markFound();
    } catch (err) { /* ignore */ }

    const open = () => {
      markFound();
      try { localStorage.setItem(KEY, '1'); } catch (err) { /* ignore */ }
      if (!overlay) return;
      returnFocus = document.activeElement;
      overlay.hidden = false;
      if (closeBtn) closeBtn.focus();
    };

    const close = () => {
      if (!overlay || overlay.hidden) return;
      overlay.hidden = true;
      if (returnFocus && returnFocus.focus) returnFocus.focus();
    };

    const press = (raw) => {
      const key = raw.toLowerCase();
      if (!overlay || !overlay.hidden) return;
      if (key === code[step]) {
        step += 1;
      } else {
        step = key === code[0] ? 1 : 0;
      }
      paint();
      if (step === code.length) {
        step = 0;
        // let the last dot light up before the surprise
        setTimeout(() => { paint(); open(); }, 180);
      }
    };

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { close(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t && t.closest && t.closest('input, textarea, select, [contenteditable]')) return;
      press(e.key);
    });

    root.querySelectorAll('[data-ik-key]').forEach((btn) => {
      btn.addEventListener('click', () => press(btn.dataset.ikKey));
    });

    if (closeBtn) closeBtn.addEventListener('click', close);
    if (overlay) {
      overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    }
    paint();
  });
})();
