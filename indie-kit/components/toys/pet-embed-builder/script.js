(() => {
  'use strict';
  const KEY = 'ik:pet-embed-builder';
  const P = 'ik-pet-embed-builder';
  const SVGNS = 'http://www.w3.org/2000/svg';

  // b body, d outline/eyes, w eye white, e element accent
  const SPRITES = {
    blob: [
      '............',
      '....dddd....',
      '..ddbbbbdd..',
      '.dbbbbbbbbd.',
      '.dbwdbbwdbd.',
      '.dbbbbbbbbd.',
      '.dbbbeebbbd.',
      '.dbbbbbbbbd.',
      '..dddddddd..',
      '............'
    ],
    cat: [
      '.d........d.',
      '.dd......dd.',
      '.dbd....dbd.',
      '.dbbddddbbd.',
      '.dbbbbbbbbd.',
      '.dbwdbbwdbd.',
      '.dbbbebbbbd.',
      '.dbbbbbbbbd.',
      '..dbbbbbbd..',
      '...dddddd...'
    ],
    bird: [
      '............',
      '.....dd.....',
      '...ddbbdd...',
      '..dbbbbbbd..',
      '..dbwdbbbdd.',
      '..dbbbbbbbed',
      '..dbbbbbbdd.',
      '...dbbbbbd..',
      '....dd.dd...',
      '............'
    ]
  };
  const ELEMENTS = {
    fire: { b: '#ff7a45', e: '#ffd23f', d: '#4a1606', w: '#fff' },
    water: { b: '#4aa8ff', e: '#c9ecff', d: '#0b2f5a', w: '#fff' },
    leaf: { b: '#6fcf5a', e: '#f6e05e', d: '#173d17', w: '#fff' },
    spark: { b: '#ffd84a', e: '#ffffff', d: '#4a3b00', w: '#fff' }
  };
  const GENDER = { girl: '\u2640', boy: '\u2642', mystery: '\u2726' };
  const DEFAULTS = {
    name: 'Pebble', gender: 'mystery', element: 'water', type: 'blob', map: 'meadow',
    bg: '#7a4fa8', table: '#fff3c4', text: '#3a1f5c'
  };
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function drawSprite(type, element) {
    const rows = SPRITES[type] || SPRITES.blob;
    const pal = ELEMENTS[element] || ELEMENTS.water;
    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${rows[0].length} ${rows.length}`);
    svg.setAttribute('aria-hidden', 'true');
    rows.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (ch === '.') return;
        const r = document.createElementNS(SVGNS, 'rect');
        r.setAttribute('x', x);
        r.setAttribute('y', y);
        r.setAttribute('width', 1);
        r.setAttribute('height', 1);
        r.setAttribute('fill', pal[ch]);
        svg.appendChild(r);
      });
    });
    return svg;
  }

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const form = root.querySelector(`.${P}__form`);
    const nameEl = root.querySelector(`.${P}__name`);
    const tagEl = root.querySelector(`.${P}__tag`);
    const scene = root.querySelector(`.${P}__scene`);
    const sprite = root.querySelector(`.${P}__sprite`);
    const stage = root.querySelector(`.${P}__stage`);
    const code = root.querySelector(`.${P}__code`);
    const status = root.querySelector(`.${P}__status`);
    const page = root.dataset.ikPage || 'pet.html';
    if (!form || !sprite) return;

    const read = () => {
      const v = {};
      Object.keys(DEFAULTS).forEach((k) => { v[k] = form.elements[k].value; });
      v.name = v.name.trim() || DEFAULTS.name;
      return v;
    };
    const write = (v) => Object.keys(DEFAULTS).forEach((k) => { form.elements[k].value = v[k]; });

    const render = () => {
      const v = read();
      nameEl.textContent = `${v.name} ${GENDER[v.gender] || ''}`;
      tagEl.textContent = `a ${v.element} ${v.type} of the ${v.map === 'roof' ? 'rooftops' : `${v.map}s`}`;
      scene.dataset.map = v.map;
      stage.style.setProperty('--ik-bg', v.bg);
      stage.style.setProperty('--ik-table', v.table);
      stage.style.setProperty('--ik-fg', v.text);
      sprite.replaceChildren(drawSprite(v.type, v.element));
      const q = Object.keys(DEFAULTS)
        .map((k) => `${k}=${encodeURIComponent(v[k])}`)
        .join('&amp;');
      code.value = `<iframe src="${page}?${q}" width="300" height="260" title="${v.name.replace(/[<>"&]/g, '')}, a virtual pet"></iframe>`;
      try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (err) { /* ignore */ }
    };

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && typeof saved === 'object') write({ ...DEFAULTS, ...saved });
    } catch (err) { /* ignore */ }

    form.addEventListener('submit', (e) => e.preventDefault());
    form.addEventListener('input', render);
    form.addEventListener('change', render);

    const say = (msg) => {
      status.textContent = msg;
      setTimeout(() => { if (status.textContent === msg) status.textContent = ''; }, 2200);
    };
    root.querySelector(`.${P}__copy`).addEventListener('click', () => {
      code.select();
      let ok = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code.value).then(() => say('Copied!'), () => say('Press Ctrl+C'));
          return;
        }
        ok = document.execCommand('copy');
      } catch (err) { ok = false; }
      say(ok ? 'Copied!' : 'Press Ctrl+C');
    });
    root.querySelector(`.${P}__random`).addEventListener('click', () => {
      const v = read();
      v.name = pick(['Moss', 'Biscuit', 'Zap', 'Nim', 'Tuft', 'Ember', 'Pip', 'Dot']);
      v.gender = pick(Object.keys(GENDER));
      v.element = pick(Object.keys(ELEMENTS));
      v.type = pick(Object.keys(SPRITES));
      v.map = pick(['meadow', 'shore', 'cave', 'roof']);
      write(v);
      render();
    });
    root.querySelector(`.${P}__reset`).addEventListener('click', () => { write(DEFAULTS); render(); say('Reset'); });

    render();
  });
})();
