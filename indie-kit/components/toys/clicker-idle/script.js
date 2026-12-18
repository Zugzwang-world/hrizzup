(() => {
  'use strict';
  const KEY = 'ik:clicker-idle';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const UPGRADES = [
    { id: 'trowel', name: 'Tiny Trowel', desc: '+1 spore per tap', base: 15, grow: 1.35, click: 1, rate: 0 },
    { id: 'sprinkler', name: 'Spore Sprinkler', desc: '+1 spore per second', base: 30, grow: 1.15, click: 0, rate: 1 },
    { id: 'gloves', name: 'Glowing Gloves', desc: '+5 spores per tap', base: 250, grow: 1.4, click: 5, rate: 0 },
    { id: 'lamp', name: 'Grow Lamp', desc: '+8 spores per second', base: 220, grow: 1.15, click: 0, rate: 8 },
    { id: 'cart', name: 'Moon Cart', desc: '+47 spores per second', base: 1800, grow: 1.16, click: 0, rate: 47 },
    { id: 'web', name: 'Mycelium Web', desc: '+260 spores per second', base: 12000, grow: 1.17, click: 0, rate: 260 },
  ];
  const TIPS = ['Mushrooms grow better with encouragement.', 'The moon approves.', 'Spores are basically glitter.', 'Your sprinklers are working hard.', 'Do not tell the mushroom about soup.'];

  const fmt = (n) => {
    if (n < 1000) return String(Math.floor(n));
    const units = ['K', 'M', 'B', 'T'];
    let u = -1;
    let v = n;
    while (v >= 1000 && u < units.length - 1) { v /= 1000; u += 1; }
    return `${v.toFixed(v < 10 ? 2 : v < 100 ? 1 : 0)}${units[u]}`;
  };

  document.querySelectorAll('.ik-clicker-idle').forEach((root) => {
    const sporesEl = root.querySelector('.ik-clicker-idle__spores');
    const perSecEl = root.querySelector('.ik-clicker-idle__per-sec');
    const perClickEl = root.querySelector('.ik-clicker-idle__per-click');
    const shroom = root.querySelector('.ik-clicker-idle__shroom');
    const floaters = root.querySelector('.ik-clicker-idle__floaters');
    const field = root.querySelector('.ik-clicker-idle__field');
    const list = root.querySelector('.ik-clicker-idle__list');
    const tip = root.querySelector('.ik-clicker-idle__tip');
    let spores = 0;
    let owned = {};
    UPGRADES.forEach((u) => { owned[u.id] = 0; });
    let lastSave = Date.now();
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && typeof s.spores === 'number') {
        spores = s.spores;
        owned = Object.assign(owned, s.owned);
        const away = Math.min(3600, Math.max(0, (Date.now() - (s.t || Date.now())) / 1000));
        let rate = 0;
        UPGRADES.forEach((u) => { rate += u.rate * (owned[u.id] || 0); });
        if (away > 30 && rate > 0) spores += rate * away * 0.5;
      }
    } catch (err) { /* ignore */ }

    const cost = (u) => Math.ceil(u.base * (u.grow ** owned[u.id]));
    const perClick = () => 1 + UPGRADES.reduce((a, u) => a + u.click * owned[u.id], 0);
    const perSec = () => UPGRADES.reduce((a, u) => a + u.rate * owned[u.id], 0);
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ spores, owned, t: Date.now() })); } catch (err) { /* ignore */ } };

    const buttons = UPGRADES.map((u) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ik-clicker-idle__buy';
      b.dataset.id = u.id;
      b.innerHTML = '<b></b><span class="ik-clicker-idle__cost"></span><small></small>';
      b.querySelector('small').textContent = u.desc;
      li.appendChild(b);
      list.appendChild(li);
      return b;
    });
    const render = () => {
      sporesEl.textContent = fmt(spores);
      perSecEl.textContent = fmt(perSec());
      perClickEl.textContent = fmt(perClick());
      UPGRADES.forEach((u, i) => {
        const b = buttons[i];
        const c = cost(u);
        b.querySelector('b').textContent = `${u.name} (${owned[u.id]})`;
        b.querySelector('.ik-clicker-idle__cost').textContent = fmt(c);
        b.disabled = spores < c;
      });
    };
    const floatText = (txt, x, y) => {
      if (reduce) return;
      const f = document.createElement('span');
      f.className = 'ik-clicker-idle__float';
      f.textContent = txt;
      f.style.left = `${x}px`;
      f.style.top = `${y}px`;
      floaters.appendChild(f);
      setTimeout(() => f.remove(), 950);
      while (floaters.children.length > 14) floaters.firstChild.remove();
    };

    shroom.addEventListener('click', (ev) => {
      const n = perClick();
      spores += n;
      const r = field.getBoundingClientRect();
      const kb = ev.detail === 0;
      const sr = shroom.getBoundingClientRect();
      floatText(`+${fmt(n)}`, (kb ? sr.left + sr.width / 2 : ev.clientX) - r.left - 14, (kb ? sr.top + 30 : ev.clientY) - r.top - 20);
      if (!reduce) { shroom.classList.remove('is-tapped'); void shroom.offsetWidth; shroom.classList.add('is-tapped'); }
      render();
    });
    list.addEventListener('click', (ev) => {
      const b = ev.target.closest('.ik-clicker-idle__buy');
      if (!b) return;
      const u = UPGRADES.find((x) => x.id === b.dataset.id);
      const c = cost(u);
      if (spores < c) return;
      spores -= c;
      owned[u.id] += 1;
      tip.textContent = `Bought ${u.name}. ${TIPS[Math.floor(Math.random() * TIPS.length)]}`;
      save();
      render();
    });
    root.querySelector('.ik-clicker-idle__reset').addEventListener('click', () => {
      spores = 0;
      UPGRADES.forEach((u) => { owned[u.id] = 0; });
      tip.textContent = 'A fresh patch of moon dirt. Tap away!';
      save();
      render();
    });

    // idle income: ten small steps a second, paused when the tab is hidden
    setInterval(() => {
      if (document.hidden) return;
      const r = perSec();
      if (r > 0) spores += r / 10;
      if (Date.now() - lastSave > 5000) { lastSave = Date.now(); save(); }
      render();
    }, 100);
    render();
  });
})();
