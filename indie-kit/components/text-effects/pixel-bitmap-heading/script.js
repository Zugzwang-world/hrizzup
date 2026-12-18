(() => {
  'use strict';

  // A 5 x 7 bitmap font, one string of seven rows per glyph ("#" is a lit pixel).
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
  };

  const cache = {};
  // Turn one glyph into a box-shadow list: a lit pixel each, plus a shade pixel down and right.
  const shadows = (ch) => {
    if (cache[ch]) return cache[ch];
    const rows = (FONT[ch] || FONT['?']).split(' ');
    const lit = (x, y) => rows[y] && rows[y][x] === '#';
    const main = [];
    const shade = [];
    for (let y = 0; y < 7; y += 1) {
      for (let x = 0; x < 5; x += 1) {
        if (!lit(x, y)) continue;
        main.push('calc(var(--ik-px) * ' + x + ') calc(var(--ik-px) * ' + y + ') 0 0 var(--ik-color)');
        if (!lit(x + 1, y + 1)) {
          shade.push('calc(var(--ik-px) * ' + (x + 1) + ') calc(var(--ik-px) * ' + (y + 1) + ') 0 0 var(--ik-shade)');
        }
      }
    }
    cache[ch] = main.concat(shade).join(',');
    return cache[ch];
  };

  const render = (el, text) => {
    el.textContent = '';
    const spoken = document.createElement('span');
    spoken.className = 'ik-pixel-bitmap-heading__sr';
    spoken.textContent = text;
    const visual = document.createElement('span');
    visual.className = 'ik-pixel-bitmap-heading__art';
    visual.setAttribute('aria-hidden', 'true');
    text.toUpperCase().split(/\s+/).filter(Boolean).forEach((chunk) => {
      const word = document.createElement('span');
      word.className = 'ik-pixel-bitmap-heading__word';
      [...chunk].forEach((ch) => {
        const glyph = document.createElement('span');
        glyph.className = 'ik-pixel-bitmap-heading__glyph';
        const dots = document.createElement('i');
        dots.style.boxShadow = shadows(ch);
        glyph.appendChild(dots);
        word.appendChild(glyph);
      });
      visual.appendChild(word);
    });
    el.append(spoken, visual);
  };

  document.querySelectorAll('.ik-pixel-bitmap-heading').forEach((root) => {
    root.querySelectorAll('.ik-pixel-bitmap-heading__pix').forEach((el) => {
      render(el, el.textContent.trim());
    });

    const input = root.querySelector('.ik-pixel-bitmap-heading__input');
    const live = root.querySelector('.ik-pixel-bitmap-heading__pix--live');
    if (input && live) {
      input.addEventListener('input', () => {
        render(live, input.value.trim() || 'TYPE SOMETHING');
      });
    }
  });
})();
