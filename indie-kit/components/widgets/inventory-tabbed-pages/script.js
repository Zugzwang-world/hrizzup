(() => {
  'use strict';

  const PAGES = {
    trinkets: [
      ['🐚', 'spiral shell', 'Picked up on a ferry deck. It still smells faintly of rain.', '#e8b4a0'],
      ['🔑', 'key to nothing', 'Brass, heavy, labelled "SHED?" in my own handwriting. There is no shed.', '#d9c36a'],
      ['🧿', 'glass eye bead', 'Bought for luck, kept for staring at.', '#7fb6d9'],
      ['🪙', 'foreign coin', 'Worth about a sixth of a bus ticket in a country I cannot remember.', '#c9b07a'],
      ['🦷', 'plastic tooth', 'From a board game. The dentist piece. We lost the rest.', '#f2f0e4'],
      ['🧸', 'thumb-sized bear', 'Has survived two washing machines.', '#c28e68']
    ],
    dvds: [
      ['📀', 'Moonlight Laundromat', 'A quiet film about doing laundry at 3am. Four stars, nine socks.', '#5b6ee1'],
      ['📀', 'Captain Pickle Returns', 'The sequel nobody asked for and everybody quoted.', '#4aa86a'],
      ['📀', 'The Long Bus Home', 'Ninety minutes on a bus. Somehow tense.', '#d8803e'],
      ['📀', 'Robots Eat Lunch', 'Cartoon. Feel-good. Contains a song about gravy.', '#b84f8d'],
      ['📀', 'Snow Globe Heist', 'Two thieves, one very small town.', '#58a3b8']
    ],
    bag: [
      ['🚌', 'bus pass', 'Expires on the 30th. Probably.', '#8fa6c9'],
      ['📓', 'pocket notebook', 'Half full of bus-stop poems and one shopping list.', '#9bb87a'],
      ['🍬', 'mint tin', 'Contains one mint and a button.', '#e3a2a2']
    ],
    sill: [
      ['🌵', 'tiny cactus', 'Has not died in three years. We do not talk about it.', '#7fb06b'],
      ['🕯️', 'candle stub', 'Lavender. Strictly decorative.', '#e8d7a0'],
      ['🪨', 'pet rock, Gary', 'Gary is calm. Gary is always there.', '#a8a8a8']
    ],
    drawer: [
      ['🔋', 'mystery batteries', 'Dead or alive? Only the remote knows.', '#d7b46a'],
      ['✂️', 'left-handed scissors', 'Borrowed in 2019.', '#c5c5d9'],
      ['🧵', 'thread, one colour', 'Green. Always green.', '#78b896'],
      ['📎', 'paperclip chain', 'Made during a long phone call.', '#bdbdbd']
    ],
    lost: [
      ['🧤', 'single glove', 'Wool, blue. Fits nobody I know.', '#7694d1'],
      ['🎫', 'raffle ticket 0042', 'The prize was a ham. I think I won it.', '#e29a6b']
    ]
  };
  const LABEL = { trinkets: 'trinkets', dvds: 'dvds', bag: 'bag', sill: 'window sill', drawer: 'junk drawer', lost: 'lost & found' };

  document.querySelectorAll('.ik-inventory-tabbed-pages').forEach((root) => {
    const cap = Math.max(1, parseInt(root.dataset.ikCapacity, 10) || 8);
    const links = [...root.querySelectorAll('.ik-inventory-tabbed-pages__nav a')];
    const grid = root.querySelector('.ik-inventory-tabbed-pages__grid');
    const count = root.querySelector('.ik-inventory-tabbed-pages__count');
    const nameEl = root.querySelector('.ik-inventory-tabbed-pages__name');
    const textEl = root.querySelector('.ik-inventory-tabbed-pages__text');
    const action = root.querySelector('.ik-inventory-tabbed-pages__action');
    const reset = root.querySelector('.ik-inventory-tabbed-pages__reset');
    const defaultName = nameEl.textContent;
    const defaultText = textEl.textContent;

    let state;
    let page = 'trinkets';
    let picked = null;

    const fresh = () => {
      state = {};
      Object.keys(PAGES).forEach((k) => {
        state[k] = PAGES[k].map((it, i) => ({ glyph: it[0], name: it[1], text: it[2], hue: it[3], home: k, id: k + i }));
      });
    };

    const find = (id) => {
      for (const k of Object.keys(state)) {
        const it = state[k].find((x) => x.id === id);
        if (it) return { it, from: k };
      }
      return null;
    };

    const pickedNote = () => {
      const f = picked && find(picked);
      if (!f) {
        picked = null;
        nameEl.textContent = defaultName;
        textEl.textContent = defaultText;
        action.hidden = true;
        return;
      }
      nameEl.textContent = f.it.name;
      textEl.textContent = f.it.text;
      action.hidden = false;
      if (f.from === 'bag') {
        action.textContent = 'put back on ' + LABEL[f.it.home];
        action.disabled = false;
      } else {
        const full = state.bag.length >= cap;
        action.textContent = full ? 'bag is full' : 'stash in bag';
        action.disabled = full;
      }
    };

    const draw = () => {
      links.forEach((a) => {
        if (a.dataset.page === page) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
      grid.textContent = '';
      grid.classList.toggle('ik-inventory-tabbed-pages__grid--discs', page === 'dvds');
      const list = state[page];
      const slots = page === 'bag' ? cap : Math.max(list.length, 6);
      for (let i = 0; i < slots; i++) {
        const li = document.createElement('li');
        const it = list[i];
        if (it) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'ik-inventory-tabbed-pages__item';
          b.style.setProperty('--ik-item', it.hue);
          b.setAttribute('aria-pressed', String(picked === it.id));
          const g = document.createElement('span');
          g.className = 'ik-inventory-tabbed-pages__glyph';
          g.setAttribute('aria-hidden', 'true');
          g.textContent = it.glyph;
          const n = document.createElement('span');
          n.className = 'ik-inventory-tabbed-pages__label';
          n.textContent = it.name;
          b.append(g, n);
          b.addEventListener('click', () => { picked = it.id; draw(); });
          li.appendChild(b);
        } else {
          li.className = 'ik-inventory-tabbed-pages__empty';
          li.setAttribute('aria-hidden', 'true');
        }
        grid.appendChild(li);
      }
      count.textContent = LABEL[page] + ' - ' + list.length + (page === 'bag' ? ' / ' + cap : '') + ' things';
      pickedNote();
    };

    links.forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      page = a.dataset.page;
      draw();
    }));

    action.addEventListener('click', () => {
      const f = picked && find(picked);
      if (!f) return;
      const dest = f.from === 'bag' ? f.it.home : 'bag';
      if (dest === 'bag' && state.bag.length >= cap) return;
      state[f.from].splice(state[f.from].indexOf(f.it), 1);
      state[dest].push(f.it);
      draw();
    });

    reset.addEventListener('click', () => { fresh(); picked = null; draw(); });

    fresh();
    draw();
  });
})();
