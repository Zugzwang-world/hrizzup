(() => {
  'use strict';
  const KEY = 'ik:gacha-capsule-machine';
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const SHAPES = {
    star: 'M12 2l3 7 7 .6-5.3 4.6 1.7 7.2L12 17.6 5.6 21.4l1.7-7.2L2 9.6 9 9z',
    heart: 'M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.8-8 11-8 11z',
    moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z',
    gem: 'M12 2l8 8-8 12L4 10z',
    cloud: 'M7 18a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 9.5 4 4 0 0 1 17.5 18z',
    flower: 'M12 3a3 3 0 0 1 3 4 3 3 0 0 1 5 3 3 3 0 0 1-2 5 3 3 0 0 1-6 4 3 3 0 0 1-6-4 3 3 0 0 1-2-5 3 3 0 0 1 5-3 3 3 0 0 1 3-4z',
    key: 'M8 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM12 11l9 9-2 2-2-2-2 2-2-2 2-2-3-3z',
    cat: 'M4 3l5 4h6l5-4v10a8 8 0 0 1-16 0z',
    bolt: 'M13 2L4 14h6l-2 8 10-13h-6z',
    leaf: 'M4 20C4 9 10 4 20 4c0 10-5 16-16 16zM4 20l9-9'
  };
  // [name, shape, rarity, colour, blurb]
  const PRIZES = [
    ['Wobble Star', 'star', 'common', '#ffd23f', 'A tiny star with a loose wobble. It hums when nobody is looking.'],
    ['Pocket Heart', 'heart', 'common', '#ff6f91', 'Fits in a coat pocket. Warm for about an hour after.'],
    ['Nap Moon', 'moon', 'common', '#b79bff', 'Place on a pillow for slightly better dreams.'],
    ['Drizzle Cloud', 'cloud', 'common', '#8fd3ee', 'Rains one drop on request. Sorry about your desk.'],
    ['Bloop Flower', 'flower', 'common', '#ff9ec4', 'Opens when you say something kind to it.'],
    ['Sprout Leaf', 'leaf', 'common', '#7bd88f', 'Grows a millimetre a day, mostly out of spite.'],
    ['Tin Kitty', 'cat', 'rare', '#f5a35c', 'Purrs in morse code. Mostly says "snack".'],
    ['Zap Bolt', 'bolt', 'rare', '#ffe14d', 'Static electricity in a handy size.'],
    ['Lost Key', 'key', 'rare', '#d9c46a', 'Opens one door somewhere. Nobody knows which.'],
    ['Glimmer Gem', 'gem', 'super', '#5ec8e5', 'The rarest thing in the machine. Do not tell the gulls.']
  ];
  const WEIGHT = { common: 60, rare: 30, super: 10 };
  const CAPS = ['a', 'b', 'c', 'd', 'e'];

  const svgShape = (parent, shape, color) => {
    parent.replaceChildren();
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', SHAPES[shape]);
    parent.appendChild(p);
    parent.style.fill = color;
  };

  document.querySelectorAll('.ik-gacha-capsule-machine').forEach((root) => {
    const q = (s) => root.querySelector('.ik-gacha-capsule-machine__' + s);
    const pile = q('pile'), crank = q('crank'), drop = q('drop'), card = q('card'), shelf = q('shelf');
    const prizeSvg = q('prize'), rarity = q('rarity'), nameEl = q('name'), blurb = q('blurb'), tally = q('tally');
    let owned = new Array(PRIZES.length).fill(0);
    let pending = -1;
    let busy = false;

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (Array.isArray(saved) && saved.length === PRIZES.length) owned = saved.map((n) => Number(n) || 0);
    } catch (err) { /* ignore */ }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(owned)); } catch (err) { /* ignore */ } };

    // A tumble of capsules inside the dome; fixed seed so it looks the same every time.
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const caps = [];
    for (let i = 0; i < 17; i += 1) {
      const c = document.createElement('span');
      c.className = 'ik-gacha-capsule-machine__cap';
      const ang = rnd() * Math.PI * 2, rad = Math.sqrt(rnd()) * 36 + (i > 10 ? 6 : 0);
      c.style.left = (50 + Math.cos(ang) * rad).toFixed(1) + '%';
      c.style.top = (46 + Math.sin(ang) * rad + 6).toFixed(1) + '%';
      c.style.setProperty('--ik-c', 'var(--ik-cap-' + CAPS[i % CAPS.length] + ')');
      c.style.setProperty('--ik-r', Math.floor(rnd() * 360) + 'deg');
      pile.appendChild(c);
      caps.push(c);
    }

    const drawShelf = () => {
      shelf.replaceChildren();
      let have = 0;
      PRIZES.forEach((p, i) => {
        const li = document.createElement('li');
        li.className = 'ik-gacha-capsule-machine__slot' + (owned[i] ? '' : ' ik-gacha-capsule-machine__slot--empty');
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('aria-hidden', 'true');
        svgShape(svg, p[1], owned[i] ? p[3] : '');
        li.appendChild(svg);
        li.title = owned[i] ? p[0] + ' x' + owned[i] : 'not found yet';
        const sr = document.createElement('span');
        sr.className = 'ik-gacha-capsule-machine__sr';
        sr.hidden = true;
        li.appendChild(sr);
        if (owned[i] > 1) {
          const n = document.createElement('span');
          n.className = 'ik-gacha-capsule-machine__count';
          n.textContent = 'x' + owned[i];
          li.appendChild(n);
        }
        if (owned[i]) have += 1;
        shelf.appendChild(li);
      });
      tally.textContent = have + ' / ' + PRIZES.length;
      shelf.setAttribute('aria-label', 'Shelf: ' + have + ' of ' + PRIZES.length + ' prizes found');
    };

    const pick = () => {
      let total = 0;
      PRIZES.forEach((p) => { total += WEIGHT[p[2]]; });
      let r = Math.random() * total;
      for (let i = 0; i < PRIZES.length; i += 1) {
        r -= WEIGHT[PRIZES[i][2]];
        if (r < 0) return i;
      }
      return 0;
    };

    crank.addEventListener('click', () => {
      if (busy || pending >= 0) {
        if (pending >= 0) nameEl.textContent = 'Open the capsule in the tray first!';
        return;
      }
      busy = true;
      crank.classList.add('ik-gacha-capsule-machine__crank--turning');
      if (!reduce) caps.forEach((c, i) => { if (i % 2) c.classList.add('ik-gacha-capsule-machine__cap--jig'); });
      rarity.textContent = 'clunk clunk...';
      nameEl.textContent = 'Something is rolling down';
      blurb.textContent = '';
      const done = () => {
        crank.classList.remove('ik-gacha-capsule-machine__crank--turning');
        caps.forEach((c) => c.classList.remove('ik-gacha-capsule-machine__cap--jig'));
        pending = pick();
        drop.style.setProperty('--ik-c', 'var(--ik-cap-' + CAPS[Math.floor(Math.random() * CAPS.length)] + ')');
        drop.hidden = false;
        drop.style.animation = 'none';
        void drop.offsetWidth;
        drop.style.animation = '';
        busy = false;
        rarity.textContent = 'plop!';
        nameEl.textContent = 'A capsule is in the tray';
        blurb.textContent = 'Press it to crack it open.';
        drop.focus();
      };
      if (reduce) done(); else setTimeout(done, 900);
    });

    drop.addEventListener('click', () => {
      if (pending < 0) return;
      const p = PRIZES[pending];
      owned[pending] += 1;
      save();
      svgShape(prizeSvg, p[1], p[3]);
      rarity.textContent = p[2] === 'super' ? 'SUPER RARE' : p[2];
      nameEl.textContent = p[0] + (owned[pending] > 1 ? ' (again!)' : ' - new!');
      blurb.textContent = p[4];
      card.classList.remove('ik-gacha-capsule-machine__card--pop');
      void card.offsetWidth;
      if (!reduce) card.classList.add('ik-gacha-capsule-machine__card--pop');
      pending = -1;
      drop.hidden = true;
      drawShelf();
      crank.focus();
    });

    q('reset').addEventListener('click', () => {
      owned = new Array(PRIZES.length).fill(0);
      save();
      drawShelf();
      rarity.textContent = 'ready';
      nameEl.textContent = 'Shelf emptied';
      blurb.textContent = 'All the prizes went back in the machine.';
    });

    drawShelf();
  });
})();
