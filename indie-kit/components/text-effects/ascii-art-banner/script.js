(() => {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  // A 5 x 7 bitmap font used to draw each banner out of plain characters.
  const FONT = {
    A: '.###. #...# #...# ##### #...# #...# #...#',
    B: '####. #...# #...# ####. #...# #...# ####.',
    C: '.#### #.... #.... #.... #.... #.... .####',
    D: '####. #...# #...# #...# #...# #...# ####.',
    E: '##### #.... #.... ####. #.... #.... #####',
    F: '##### #.... #.... ####. #.... #.... #....',
    G: '.#### #.... #.... #..## #...# #...# .###.',
    H: '#...# #...# #...# ##### #...# #...# #...#',
    I: '##### ..#.. ..#.. ..#.. ..#.. ..#.. #####',
    J: '..### ...#. ...#. ...#. ...#. #..#. .##..',
    K: '#...# #..#. #.#.. ##... #.#.. #..#. #...#',
    L: '#.... #.... #.... #.... #.... #.... #####',
    M: '#...# ##.## #.#.# #.#.# #...# #...# #...#',
    N: '#...# ##..# #.#.# #..## #...# #...# #...#',
    O: '.###. #...# #...# #...# #...# #...# .###.',
    P: '####. #...# #...# ####. #.... #.... #....',
    Q: '.###. #...# #...# #...# #.#.# #..#. .##.#',
    R: '####. #...# #...# ####. #.#.. #..#. #...#',
    S: '.#### #.... #.... .###. ....# ....# ####.',
    T: '##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..',
    U: '#...# #...# #...# #...# #...# #...# .###.',
    V: '#...# #...# #...# #...# #...# .#.#. ..#..',
    W: '#...# #...# #...# #.#.# #.#.# ##.## #...#',
    X: '#...# #...# .#.#. ..#.. .#.#. #...# #...#',
    Y: '#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..',
    Z: '##### ....# ...#. ..#.. .#... #.... #####',
    0: '.###. #...# #..## #.#.# ##..# #...# .###.',
    1: '..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.',
    2: '.###. #...# ....# ...#. ..#.. .#... #####',
    3: '####. ....# ....# .###. ....# ....# ####.',
    4: '...#. ..##. .#.#. #..#. ##### ...#. ...#.',
    5: '##### #.... ####. ....# ....# #...# .###.',
    6: '.###. #.... #.... ####. #...# #...# .###.',
    7: '##### ....# ...#. ..#.. .#... .#... .#...',
    8: '.###. #...# #...# .###. #...# #...# .###.',
    9: '.###. #...# #...# .#### ....# ....# .###.',
    '!': '..#.. ..#.. ..#.. ..#.. ..#.. ..... ..#..',
    '?': '.###. #...# ....# ...#. ..#.. ..... ..#..',
    '.': '..... ..... ..... ..... ..... .##.. .##..',
    ',': '..... ..... ..... ..... .##.. ..#.. .#...',
    '-': '..... ..... ..... ##### ..... ..... .....',
    ':': '..... .##.. .##.. ..... .##.. .##.. .....',
    "'": '..#.. ..#.. ..... ..... ..... ..... .....',
    '+': '..... ..#.. ..#.. ##### ..#.. ..#.. .....',
    '*': '..... #.#.# .###. ##### .###. #.#.# .....',
    ' ': '... ... ... ... ... ... ...',
  };

  // Each style: character for a lit pixel, for a shadow pixel, and for empty paper.
  const STYLES = {
    solid: { fill: '#', shade: '', back: ' ' },
    shadow: { fill: '@', shade: ':', back: ' ' },
    dots: { fill: 'o', shade: '', back: '.' },
  };

  const build = (text, styleName) => {
    const style = STYLES[styleName] || STYLES.solid;
    const glyphs = [...text.toUpperCase()].map((ch) => (FONT[ch] || FONT['?']).split(' '));
    const lines = [];
    for (let y = 0; y < 8; y += 1) {
      let line = '';
      glyphs.forEach((rows) => {
        const w = rows[0].length;
        for (let x = 0; x < w; x += 1) {
          const lit = !!rows[y] && rows[y][x] === '#';
          const above = y > 0 && rows[y - 1] && x > 0 && rows[y - 1][x - 1] === '#';
          let c = style.back;
          if (lit) c = style.fill;
          else if (style.shade && above) c = style.shade;
          line += c + c;
        }
        line += style.back + style.back;
      });
      lines.push(line);
    }
    if (!STYLES[styleName] || !style.shade) lines.pop();
    return lines.map((l) => l.replace(/\s+$/, ''));
  };

  document.querySelectorAll('.ik-ascii-art-banner').forEach((root) => {
    const banners = [...root.querySelectorAll('.ik-ascii-art-banner__art')];
    const input = root.querySelector('.ik-ascii-art-banner__input');
    const styleButtons = [...root.querySelectorAll('[data-ik-style]')];
    const printBtn = root.querySelector('.ik-ascii-art-banner__print');
    let styleName = root.dataset.ikStyle || 'solid';
    let timer = 0;

    // Scale each banner so its widest line exactly fills its box.
    const fit = (pre) => {
      const cols = parseInt(pre.dataset.cols, 10) || 1;
      const avail = pre.parentElement.clientWidth;
      const size = Math.max(3, Math.min(24, avail / (cols * 0.605)));
      pre.style.fontSize = size.toFixed(2) + 'px';
    };

    const draw = (pre, count) => {
      const lines = pre.ikLines || [];
      pre.textContent = lines.slice(0, count === undefined ? lines.length : count).join('\n');
    };

    const setText = (pre, text) => {
      pre.ikLines = build(text, styleName);
      pre.dataset.cols = String(Math.max(1, ...pre.ikLines.map((l) => l.length)));
      pre.setAttribute('aria-label', text);
      draw(pre);
      fit(pre);
    };

    banners.forEach((pre) => setText(pre, pre.dataset.ikText || pre.getAttribute('aria-label') || 'HELLO'));

    const refit = () => banners.forEach(fit);
    if ('ResizeObserver' in window) new ResizeObserver(refit).observe(root);
    else window.addEventListener('resize', refit);

    const rebuild = () => banners.forEach((pre) => setText(pre, pre.dataset.ikText));

    if (input) {
      const live = banners.find((b) => b.classList.contains('ik-ascii-art-banner__art--live'));
      input.addEventListener('input', () => {
        if (!live) return;
        live.dataset.ikText = input.value.trim() || '?';
        setText(live, live.dataset.ikText);
      });
    }

    styleButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        styleName = btn.dataset.ikStyle;
        styleButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        rebuild();
      });
    });

    // "print again": the rows arrive one at a time, like a dot-matrix head.
    if (printBtn) {
      printBtn.addEventListener('click', () => {
        if (reduce.matches) return;
        clearInterval(timer);
        const most = Math.max(...banners.map((b) => b.ikLines.length));
        let n = 0;
        banners.forEach((b) => draw(b, 0));
        timer = setInterval(() => {
          n += 1;
          banners.forEach((b) => draw(b, n));
          if (n >= most) clearInterval(timer);
        }, 90);
      });
    }
  });
})();
