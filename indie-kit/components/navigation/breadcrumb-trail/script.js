(() => {
  'use strict';

  // The demo site map. A real site renders its own trail on the server and drops this.
  const SITE = {
    home: { title: 'Home', text: 'Welcome to the lookout. Three paths lead away from the porch: the coast, a drawer of postcards, and the garden shed.', kids: ['coast', 'postcards', 'shed'] },
    coast: { title: 'Coast', text: 'Salt, gulls and a path that disappears at high tide. Check the tables before you set off.', kids: ['lighthouse', 'tides'] },
    lighthouse: { title: 'Lighthouse', text: 'Forty-one steps, one cat, and a lamp that has not been lit since before I was born.', kids: ['lamp', 'stairs'] },
    lamp: { title: 'Lamp room', text: 'A great glass eye the size of a wardrobe. Please do not lick the lens.', kids: [] },
    stairs: { title: 'Spiral stairs', text: 'Forty-one steps. I counted twice and got forty and forty-two.', kids: [] },
    tides: { title: 'Tide tables', text: 'High at 6:12, low at 12:30, and a mystery wave at tea time.', kids: [] },
    postcards: { title: 'Postcards', text: 'Cards from friends who went somewhere warmer, sorted by year.', kids: ['p98', 'p99'] },
    p98: { title: '1998', text: 'Nine cards. One is just a drawing of a sandwich.', kids: [] },
    p99: { title: '1999', text: 'Fourteen cards, mostly about the end of the world being very dull.', kids: [] },
    shed: { title: 'Garden shed', text: 'Rakes, jars of screws, and a deckchair I am not allowed to sell.', kids: [] }
  };

  // Little text-art postcards for each room (decorative, hidden from screen readers).
  const ART = {"home": ["    /\\    ", "   /  \\   ", "  /____\\  ", "  | [] |  ", "  |_[]_|~~"], "coast": ["  ~   ~   ", "~~~~~~~~~~", " ~  ~~  ~ ", "   _/\\_   ", "__/    \\__"], "lighthouse": ["   _/\\_   ", "  [====]  ", "   |##|   ", "   |  |   ", "  /____\\  "], "lamp": ["  \\ | /   ", " -- O --  ", "  / | \\   ", "  [===]   ", "  |___|   "], "stairs": ["  __      ", "    |__   ", "       |__", "  41 ?     ", "  40 ? 42 "], "tides": ["  6:12 ^  ", "  ~~~~~~  ", "  12:30 v ", "  ......  ", "  ?? tea  "], "postcards": [" +------+ ", " | wish | ", " | you  | ", " | were | ", " +------+ "], "p98": [" +------+ ", " | (==) | ", " | sand | ", " | wich | ", " +--98--+ "], "p99": [" +------+ ", " | the  | ", " | end? | ", " | meh. | ", " +--99--+ "], "shed": ["   ____   ", "  /    \\  ", " |  []  | ", " | ;  [ | ", " |______| "]};

  document.querySelectorAll('.ik-breadcrumb-trail').forEach((root) => {
    const list = root.querySelector('.ik-breadcrumb-trail__list');
    const room = root.querySelector('.ik-breadcrumb-trail__room');
    const heading = root.querySelector('.ik-breadcrumb-trail__heading');
    const text = root.querySelector('.ik-breadcrumb-trail__text');
    const doors = root.querySelector('.ik-breadcrumb-trail__doors');
    const pic = root.querySelector('.ik-breadcrumb-trail__art');
    const where = root.querySelector('.ik-breadcrumb-trail__where');
    if (!list || !room) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let path = (root.dataset.ikStart || 'home').split('/').filter((k) => SITE[k]);
    if (!path.length) path = ['home'];

    const render = () => {
      const here = path[path.length - 1];
      list.textContent = '';
      path.forEach((key, i) => {
        const li = document.createElement('li');
        li.className = 'ik-breadcrumb-trail__item';
        const a = document.createElement('a');
        a.className = 'ik-breadcrumb-trail__crumb';
        a.href = '#';
        a.textContent = SITE[key].title;
        if (i === path.length - 1) a.setAttribute('aria-current', 'page');
        a.addEventListener('click', (e) => {
          e.preventDefault();
          path = path.slice(0, i + 1);
          render();
          a.focus();
        });
        li.appendChild(a);
        list.appendChild(li);
      });
      heading.textContent = SITE[here].title;
      text.textContent = SITE[here].text;
      if (pic) pic.textContent = (ART[here] || []).join('\n');
      if (where) where.textContent = '/' + path.join('/') + '/  ·  ' + path.length + (path.length === 1 ? ' step' : ' steps') + ' from the porch';
      doors.textContent = '';
      if (!SITE[here].kids.length) {
        const li = document.createElement('li');
        li.className = 'ik-breadcrumb-trail__empty';
        li.textContent = 'Dead end. Use the trail above to go back.';
        doors.appendChild(li);
      }
      SITE[here].kids.forEach((kid) => {
        const li = document.createElement('li');
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ik-breadcrumb-trail__door';
        b.textContent = SITE[kid].title;
        b.addEventListener('click', () => {
          path = path.concat(kid);
          render();
          const current = list.querySelector('[aria-current]');
          if (current) current.focus();
        });
        li.appendChild(b);
        doors.appendChild(li);
      });
      if (!reduce) {
        room.classList.remove('is-fresh');
        void room.offsetWidth;
        room.classList.add('is-fresh');
      }
    };
    render();
  });
})();
