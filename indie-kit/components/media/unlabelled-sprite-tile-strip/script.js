(() => {
  'use strict';
  const KEY = 'ik:unlabelled-sprite-tile-strip';
  const NS = 'http://www.w3.org/2000/svg';

  // 8x8 bitmaps. Letters point into a palette: a, b, c are body colours, e eyes, k outline.
  const SHAPES = [
    ['..aaaa..', 'aaaaaaaa', '..bbbb..', '.bebbeb.', '..bbbb..', '.cccccc.', '.c.cc.c.', '..k..k..'],
    ['..aaaa..', '.aaaaaa.', '.aeaaea.', '.aaaaaa.', '.aaaaaa.', '.aaaaaa.', '.aaaaaa.', '.a.aa.a.'],
    ['a......a', 'aa....aa', 'aaaaaaaa', 'aeaaaaea', 'aaabbaaa', '.aaaaaa.', '.aa..aa.', '.a....a.'],
    ['...kk...', '..kaak..', '.kaeeak.', '.kaaaak.', '..kcck..', '.kc..ck.', '.kc..ck.', '.kk..kk.'],
    ['..a..a..', '.aaaaaa.', 'aabaabaa', 'aaaaaaaa', '.aeaaea.', '..aaaa..', '.a.aa.a.', '.a....a.'],
  ];
  const PALETTES = [
    { a: '#d9603b', b: '#f2c9a0', c: '#4a6fa5', e: '#2a2a1e', k: '#2a2a1e' },
    { a: '#5aa05a', b: '#e8e0a0', c: '#7a4a8a', e: '#2a2a1e', k: '#2a2a1e' },
    { a: '#4a8fc7', b: '#fff0c2', c: '#c75a7a', e: '#2a2a1e', k: '#2a2a1e' },
    { a: '#e0b23a', b: '#fff6d8', c: '#3a7a6a', e: '#2a2a1e', k: '#2a2a1e' },
  ];
  const ANIMS = ['bob', 'hop', 'sway', 'blink', 'bob', 'sway'];
  // [shape, palette] for each of the 24 tiles; a few have a label.
  const TILES = [
    [0, 0, 'ranger'], [1, 1], [2, 2], [3, 3], [4, 0], [0, 1], [1, 2, 'blobby'], [2, 3],
    [3, 0], [4, 1], [0, 2], [1, 3], [2, 0], [3, 1], [4, 2, 'moth-ish'], [0, 3],
    [1, 0], [2, 1], [3, 2], [4, 3], [0, 0], [1, 1], [2, 2], [3, 3],
  ];

  const sprite = (shape, pal) => {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 8 8');
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('aria-hidden', 'true');
    SHAPES[shape].forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (ch === '.') return;
        const r = document.createElementNS(NS, 'rect');
        r.setAttribute('x', String(x));
        r.setAttribute('y', String(y));
        r.setAttribute('width', '1');
        r.setAttribute('height', '1');
        r.setAttribute('fill', PALETTES[pal][ch] || PALETTES[pal].a);
        svg.appendChild(r);
      });
    });
    return svg;
  };

  document.querySelectorAll('.ik-unlabelled-sprite-tile-strip').forEach((root) => {
    const wall = root.querySelector('[data-ik-wall]');
    const track = root.querySelector('[data-ik-track]');
    const namer = root.querySelector('[data-ik-namer]');
    const input = namer.querySelector('input');
    const submit = namer.querySelector('button');
    const which = root.querySelector('[data-ik-which]');
    const names = {};
    let picked = -1;
    const tags = [];

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (saved && typeof saved === 'object') Object.keys(saved).forEach((k) => { if (typeof saved[k] === 'string') names[k] = saved[k].slice(0, 24); });
    } catch (err) { /* start with the built-in labels only */ }

    const word = (i) => (names[i] !== undefined ? names[i] : TILES[i][2]);
    const paintTag = (i) => {
      const w = word(i);
      tags[i].textContent = w || '';
      tags[i].hidden = !w;
    };

    TILES.forEach((t, i) => {
      const li = document.createElement('li');
      li.className = 'ik-unlabelled-sprite-tile-strip__cell ik-unlabelled-sprite-tile-strip__anim-' + ANIMS[i % ANIMS.length];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ik-unlabelled-sprite-tile-strip__pick';
      b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', 'Sprite ' + (i + 1));
      b.appendChild(sprite(t[0], t[1]));
      const tag = document.createElement('span');
      tag.className = 'ik-unlabelled-sprite-tile-strip__tag';
      tags.push(tag);
      li.append(b, tag);
      wall.appendChild(li);
      paintTag(i);
      b.addEventListener('click', () => {
        picked = i;
        wall.querySelectorAll('button').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
        input.disabled = false;
        submit.disabled = false;
        input.value = word(i) || '';
        which.textContent = 'Name sprite ' + (i + 1) + (word(i) ? '' : ' (it has no name yet)');
        input.focus();
      });
    });

    // The strip repeats the first twelve twice so the loop is seamless.
    for (let pass = 0; pass < 2; pass += 1) {
      TILES.slice(0, 12).forEach((t, i) => {
        const d = document.createElement('div');
        d.className = 'ik-unlabelled-sprite-tile-strip__tile ik-unlabelled-sprite-tile-strip__anim-' + ANIMS[(i + 2) % ANIMS.length];
        d.appendChild(sprite(t[0], (t[1] + pass + 1) % PALETTES.length));
        track.appendChild(d);
      });
    }

    namer.addEventListener('submit', (e) => {
      e.preventDefault();
      if (picked < 0) return;
      names[picked] = input.value.trim().slice(0, 24);
      paintTag(picked);
      try { localStorage.setItem(KEY, JSON.stringify(names)); } catch (err) { /* keep names for this visit only */ }
      which.textContent = names[picked] ? 'Sprite ' + (picked + 1) + ' is now called "' + names[picked] + '".' : 'Sprite ' + (picked + 1) + ' is nameless again.';
    });
  });
})();
