(() => {
  'use strict';
  const CLS = 'ik-fanlisting-badge-grid';

  // [name, glyph, category]
  const LISTINGS = [
    ['Toast', '\u2668', 'food'], ['Noodles', '\u2740', 'food'], ['Lemon Tea', '\u2615', 'food'], ['Dumplings', '\u25D4', 'food'],
    ['Pickles', '\u2766', 'food'], ['Cocoa', '\u2615', 'food'], ['Sourdough', '\u2668', 'food'], ['Plum Jam', '\u2665', 'food'],
    ['Moths', '\u2735', 'nature'], ['Ferns', '\u2619', 'nature'], ['Puddles', '\u2602', 'nature'], ['Moss', '\u2618', 'nature'],
    ['Owls', '\u263E', 'nature'], ['Frogs', '\u2740', 'nature'], ['Snowdrops', '\u2744', 'nature'], ['Clouds', '\u2601', 'nature'],
    ['Cassettes', '\u266B', 'sound'], ['Kettles', '\u266A', 'sound'], ['Rain Sounds', '\u2602', 'sound'], ['Music Boxes', '\u266C', 'sound'],
    ['Radio Static', '\u2301', 'sound'], ['Wind Chimes', '\u266A', 'sound'], ['Vinyl Crackle', '\u25CE', 'sound'], ['Bells', '\u266B', 'sound'],
    ['Origami', '\u2756', 'craft'], ['Embroidery', '\u2740', 'craft'], ['Stickers', '\u2605', 'craft'], ['Pen Pals', '\u2709', 'craft'],
    ['Bookbinding', '\u2759', 'craft'], ['Pixel Art', '\u25A6', 'craft'], ['Button Tins', '\u25C9', 'craft'], ['Zines', '\u270E', 'craft'],
    ['Lighthouses', '\u2693', 'places'], ['Night Trains', '\u2708', 'places'], ['Small Libraries', '\u2616', 'places'], ['Attics', '\u2302', 'places'],
    ['Bus Stops', '\u25A3', 'places'], ['Rooftops', '\u2302', 'places'], ['Seaside Pubs', '\u2693', 'places'], ['Greenhouses', '\u2618', 'places']
  ];
  const PAL = [
    ['#1a1a2e', '#ffe66d', '#e94560'], ['#f2e9d0', '#4a1f1f', '#c0392b'], ['#0b3d2e', '#b8ffcf', '#2ecc71'],
    ['#5b1a4a', '#ffd9f2', '#ff6fb5'], ['#ffe0e9', '#7a1034', '#ff6b9a'], ['#102a5c', '#ffffff', '#4aa3ff'],
    ['#fff3a8', '#2b2b00', '#e0a800'], ['#d8f0ff', '#0b2a4a', '#5aa9e6'], ['#3a2a6e', '#f0e0ff', '#a98bff'],
    ['#8a1c1c', '#fff0d0', '#ff9f43'], ['#004f4f', '#e0ffff', '#1abc9c']
  ];
  const MONTHS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];

  document.querySelectorAll(`.${CLS}`).forEach((root) => {
    const grid = root.querySelector(`.${CLS}__grid`);
    const detail = root.querySelector(`.${CLS}__detail`);
    const chips = [...root.querySelectorAll(`.${CLS}__chip`)];
    const items = [];

    LISTINGS.forEach(([name, glyph, cat], i) => {
      const [bg, fg, ac] = PAL[(i * 3 + 1) % PAL.length];
      const member = ((i * 37) % 180) + 12;
      const joined = `${MONTHS[(i * 5) % 12]}/${2019 + (i % 8)}`;
      const li = document.createElement('li');
      li.dataset.cat = cat;
      li.className = `${CLS}__cell`;
      const a = document.createElement('a');
      a.href = '#';
      a.className = `${CLS}__badge`;
      a.style.setProperty('--ik-bg', bg);
      a.style.setProperty('--ik-fg', fg);
      a.style.setProperty('--ik-ac', ac);
      a.setAttribute('aria-label', `${name} fanlisting`);
      const g = document.createElement('span');
      g.className = `${CLS}__glyph`;
      g.setAttribute('aria-hidden', 'true');
      g.textContent = glyph;
      const t = document.createElement('span');
      t.className = `${CLS}__name`;
      t.textContent = name;
      const k = document.createElement('span');
      k.className = `${CLS}__kind`;
      k.textContent = 'fanlisting';
      const txt = document.createElement('span');
      txt.className = `${CLS}__text`;
      txt.append(t, k);
      a.append(g, txt);
      a.addEventListener('click', (e) => {
        e.preventDefault();
        items.forEach((x) => x.firstChild.removeAttribute('aria-current'));
        a.setAttribute('aria-current', 'true');
        detail.textContent = `${name} fanlisting: you are member no. ${member}, joined ${joined}. Owner: a very patient stranger.`;
      });
      li.appendChild(a);
      grid.appendChild(li);
      items.push(li);
    });

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const want = chip.dataset.ikCat;
        chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
        let n = 0;
        items.forEach((li) => {
          const show = want === 'all' || li.dataset.cat === want;
          li.hidden = !show;
          if (show) n += 1;
        });
        detail.textContent = `${n} fanlisting${n === 1 ? '' : 's'} shown.`;
      });
    });
  });
})();
