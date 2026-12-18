(() => {
  'use strict';
  const KEY = 'ik:pixel-club-grid';
  const NS = 'http://www.w3.org/2000/svg';
  // 8x8 sprites; letters pick palette slots (b body, e eye, a accent, . empty).
  const SPRITES = [
    ['..bbbb..', '.bbbbbb.', 'bbeebeeb', 'bbeebeeb', 'bbbbbbbb', 'bbabbabb', '.bbbbbb.', '..b..b..'],
    ['b.b..b.b', 'bbbbbbbb', 'bbbbbbbb', 'bebbbbeb', 'bbbaabbb', '.bbbbbb.', '.bb..bb.', '.b....b.'],
    ['..bbbb..', '.bbbbbb.', 'bbeebeeb', 'bbbbbbbb', 'bbbbbbbb', 'bbbbbbbb', 'bb.bb.bb', 'b..bb..b'],
    ['.a....a.', '.bbbbbb.', 'bbbbbbbb', 'bebbbbeb', 'bbbbbbbb', '.bbaabb.', '.bbbbbb.', '.b.bb.b.'],
  ];
  const PALETTES = [
    { b: '#7bd88f', e: '#101010', a: '#ff6b6b' },
    { b: '#ffb86b', e: '#101010', a: '#6bd3ff' },
    { b: '#b79bff', e: '#101010', a: '#ffe14d' },
    { b: '#ff7ad9', e: '#101010', a: '#7bffd0' },
  ];

  const draw = (sprite, hue) => {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 8 8');
    svg.setAttribute('aria-hidden', 'true');
    const n = PALETTES.length;
    const pal = PALETTES[((hue % n) + n) % n] || PALETTES[0];
    SPRITES[sprite % SPRITES.length].forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (ch === '.') return;
        const r = document.createElementNS(NS, 'rect');
        r.setAttribute('x', String(x));
        r.setAttribute('y', String(y));
        r.setAttribute('width', '1');
        r.setAttribute('height', '1');
        r.setAttribute('fill', pal[ch]);
        svg.appendChild(r);
      });
    });
    return svg;
  };

  const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

  document.querySelectorAll('.ik-pixel-club-grid').forEach((root) => {
    const list = root.querySelector('.ik-pixel-club-grid__members');
    const count = root.querySelector('.ik-pixel-club-grid__count');
    const big = root.querySelector('.ik-pixel-club-grid__big');
    const nameEl = root.querySelector('.ik-pixel-club-grid__name');
    const meta = root.querySelector('.ik-pixel-club-grid__meta');
    const form = root.querySelector('.ik-pixel-club-grid__join');
    const input = root.querySelector('.ik-pixel-club-grid__input');
    const note = root.querySelector('.ik-pixel-club-grid__note');

    const select = (btn) => {
      list.querySelectorAll('.ik-pixel-club-grid__member').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      big.textContent = '';
      big.appendChild(draw(Number(btn.dataset.sprite), Number(btn.dataset.hue)));
      nameEl.textContent = btn.dataset.name;
      meta.textContent = `${btn.dataset.rank} \u00b7 since ${btn.dataset.since}`;
    };
    const setup = (btn) => {
      btn.textContent = '';
      btn.appendChild(draw(Number(btn.dataset.sprite), Number(btn.dataset.hue)));
      btn.setAttribute('aria-label', `${btn.dataset.name}, ${btn.dataset.rank}`);
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', () => select(btn));
    };
    const total = () => { count.textContent = `${list.children.length} members online`; };

    list.querySelectorAll('.ik-pixel-club-grid__member').forEach(setup);

    const add = (name, instant) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      const h = hash(name);
      b.type = 'button';
      b.className = 'ik-pixel-club-grid__member' + (instant ? '' : ' is-new');
      b.dataset.name = name;
      b.dataset.rank = 'New';
      b.dataset.since = 'today';
      b.dataset.sprite = String(h % SPRITES.length);
      b.dataset.hue = String((h >>> 3) % PALETTES.length);
      li.appendChild(b);
      list.appendChild(li);
      setup(b);
      return b;
    };

    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (Array.isArray(saved)) saved.slice(0, 12).forEach((n) => { if (typeof n === 'string') add(n, true); });
    } catch (err) { /* ignore */ }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = input.value.trim().replace(/[^\w.\-]/g, '').slice(0, 14);
      if (!name) { note.textContent = 'Handles need letters or numbers.'; return; }
      const b = add(name, false);
      select(b);
      input.value = '';
      note.textContent = `Welcome, ${name}! Player ${list.children.length} has entered.`;
      total();
      try {
        const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
        saved.push(name);
        localStorage.setItem(KEY, JSON.stringify(saved.slice(-12)));
      } catch (err) { /* ignore */ }
    });

    total();
    select(list.querySelector('.ik-pixel-club-grid__member'));
  });
})();
