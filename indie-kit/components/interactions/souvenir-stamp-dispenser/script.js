(() => {
  'use strict';
  const KEY = 'ik:souvenir-stamp-dispenser';
  const NAMES = [
    'Pocket Comet', 'Lost Postcard', 'Tiny Lighthouse', 'Jar of Good Weather', 'Brass Moth',
    'Bus Ticket to Nowhere Nice', 'Second-Hand Wish', 'Pressed Clover', 'Lucky Washer', 'Cloud Receipt',
    'Sticker of a Sticker', 'Left Mitten'
  ];
  const NS = 'http://www.w3.org/2000/svg';

  document.querySelectorAll('.ik-souvenir-stamp-dispenser').forEach((root) => {
    const button = root.querySelector('.ik-souvenir-stamp-dispenser__button');
    const list = root.querySelector('.ik-souvenir-stamp-dispenser__cards');
    const count = root.querySelector('.ik-souvenir-stamp-dispenser__count');
    const reset = root.querySelector('.ik-souvenir-stamp-dispenser__reset');
    if (!button || !list) return;
    const max = Math.max(1, parseInt(root.dataset.ikMax, 10) || 8);
    let items = [];
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (Array.isArray(saved)) items = saved.slice(-max);
    } catch (err) { items = []; }

    let fresh = items.length === 0;
    try { if (localStorage.getItem(KEY) !== null) fresh = false; } catch (err) { /* ignore */ }
    if (fresh) items = [{ n: 0, tilt: -3, no: 1 }, { n: 3, tilt: 2.5, no: 2 }, { n: 6, tilt: -1.5, no: 3 }];

    const save = () => {
      try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (err) { /* private mode */ }
    };

    const makeCard = (item, fresh) => {
      const li = document.createElement('li');
      li.className = 'ik-souvenir-stamp-dispenser__card' + (fresh ? ' ik-souvenir-stamp-dispenser__card--fresh' : '');
      li.style.setProperty('--ik-tilt', item.tilt + 'deg');
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 100 100');
      svg.setAttribute('aria-hidden', 'true');
      const use = document.createElementNS(NS, 'use');
      use.setAttribute('href', '#ik-ssd-star');
      svg.appendChild(use);
      const name = document.createElement('p');
      name.className = 'ik-souvenir-stamp-dispenser__card-name';
      name.textContent = NAMES[item.n % NAMES.length];
      const no = document.createElement('p');
      no.className = 'ik-souvenir-stamp-dispenser__card-no';
      no.textContent = 'No. ' + String(item.no).padStart(3, '0');
      li.append(svg, name, no);
      return li;
    };

    const render = () => {
      list.textContent = '';
      items.forEach((it) => list.appendChild(makeCard(it, false)));
      if (count) count.textContent = String(items.length);
    };

    button.addEventListener('click', () => {
      const last = items.length ? items[items.length - 1].no : 0;
      const item = {
        n: Math.floor(Math.random() * NAMES.length),
        tilt: Math.round((Math.random() * 10 - 5) * 10) / 10,
        no: last + 1
      };
      items.push(item);
      if (items.length > max) items.shift();
      save();
      list.appendChild(makeCard(item, true));
      while (list.children.length > max) list.removeChild(list.firstChild);
      if (count) count.textContent = String(items.length);
    });

    if (reset) reset.addEventListener('click', () => { items = []; save(); render(); });
    render();
  });
})();
