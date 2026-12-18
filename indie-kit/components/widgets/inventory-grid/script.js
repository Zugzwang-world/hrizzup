(() => {
  'use strict';
  const KEY = 'ik:inventory-grid';
  const ORDER = ['legend', 'epic', 'rare', 'uncommon', 'common'];
  const WORTH = { common: 2, uncommon: 6, rare: 15, epic: 40, legend: 120 };
  const ITEMS = [
    { n: 'Brass Cog', g: '\u2699', r: 'common', q: 6, d: 'Fits nothing you own. Still, you keep it.' },
    { n: 'Glow-worm Jar', g: '\u2736', r: 'uncommon', q: 2, d: 'Warm green light. Politely asks not to be shaken.' },
    { n: 'Pocket Kettle', g: '\u2615', r: 'rare', q: 1, d: 'Boils in four seconds. Whistles a little tune.' },
    { n: 'Rusty Skeleton Key', g: '\u26BF', r: 'common', q: 1, d: 'Opens exactly one door. Nobody remembers which.' },
    { n: 'Folded Star Map', g: '\u2709', r: 'uncommon', q: 1, d: 'Sixteen creases, three hand-drawn constellations.' },
    { n: 'Tin Compass', g: '\u2638', r: 'common', q: 1, d: 'Points to snacks, not north. Reliable.' },
    { n: 'Moon Shard', g: '\u25C6', r: 'epic', q: 1, d: 'Cold to the touch and slightly humming.' },
    { n: 'Pocket Scissors', g: '\u2702', r: 'common', q: 1, d: 'Cuts string, tape and awkward silences.' },
    { n: 'Lucky Anchor', g: '\u2693', r: 'rare', q: 1, d: 'Heavy luck. Do not wear it in the bath.' },
    { n: 'Comet Seed', g: '\u2604', r: 'legend', q: 1, d: 'Plant at midnight and stand well back.' },
    { n: 'Spare Umbrella', g: '\u2602', r: 'uncommon', q: 1, d: 'Missing two ribs. Excellent in a gentle drizzle.' },
    { n: 'Chess Rook', g: '\u265C', r: 'common', q: 1, d: 'The rest of the set is somewhere in a sofa.' }
  ];
  const LABEL = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', epic: 'Epic', legend: 'Legendary' };

  document.querySelectorAll('.ik-inventory-grid').forEach((root) => {
    const cols = parseInt(root.dataset.ikCols, 10) || 6;
    const total = cols * 4;
    const slotsEl = root.querySelector('[data-ik-slots]');
    const tip = root.querySelector('[data-ik-tip]');
    const coinsEl = root.querySelector('[data-ik-coins]');
    const sellBtn = root.querySelector('[data-ik-sell]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    slotsEl.style.setProperty('--ik-cols', String(cols));

    const fresh = () => {
      const a = new Array(total).fill(null);
      [0, 1, 2, 4, 5, 7, 8, 9, 13, 14, 16, 19].forEach((slot, i) => { a[slot] = Object.assign({}, ITEMS[i]); });
      return a;
    };
    let bag = fresh();
    let coins = 0;
    let sel = -1;
    let focus = 0;

    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && Array.isArray(s.bag) && s.bag.length === total) { bag = s.bag.map((x) => (x && x.n ? x : null)); coins = Number(s.coins) || 0; }
    } catch (err) { /* fresh */ }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ bag, coins })); } catch (err) { /* ignore */ } };

    const showDetail = (i) => {
      const it = bag[i];
      root.querySelector('[data-ik-dglyph]').textContent = it ? it.g : '';
      root.querySelector('[data-ik-dname]').textContent = it ? it.n + (it.q > 1 ? ' x' + it.q : '') : 'Nothing selected';
      root.querySelector('[data-ik-drarity]').textContent = it ? LABEL[it.r] : '';
      root.querySelector('[data-ik-ddesc]').textContent = it ? it.d : 'Hover or focus a slot to peek. Click to pick it up.';
      sellBtn.disabled = !it || i !== sel;
    };
    const showTip = (btn, i) => {
      const it = bag[i];
      if (!it) { tip.hidden = true; return; }
      tip.textContent = '';
      const b = document.createElement('b');
      b.textContent = it.n;
      tip.append(b, document.createTextNode(LABEL[it.r] + ' - worth ' + WORTH[it.r] * it.q + ' scrap'));
      tip.hidden = false;
      const rr = root.getBoundingClientRect();
      const br = btn.getBoundingClientRect();
      const left = Math.max(4, Math.min(br.left - rr.left + br.width / 2 - tip.offsetWidth / 2, rr.width - tip.offsetWidth - 4));
      tip.style.left = left + 'px';
      tip.style.top = (br.top - rr.top - tip.offsetHeight - 8 < 4 ? br.bottom - rr.top + 8 : br.top - rr.top - tip.offsetHeight - 8) + 'px';
      if (!reduce.matches) { tip.classList.remove('is-in'); void tip.offsetWidth; tip.classList.add('is-in'); }
    };

    const build = () => {
      slotsEl.textContent = '';
      bag.forEach((it, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ik-inventory-grid__slot' + (it ? '' : ' ik-inventory-grid__slot--empty');
        b.setAttribute('role', 'option');
        b.setAttribute('aria-selected', String(i === sel));
        b.tabIndex = i === focus ? 0 : -1;
        if (it) {
          b.dataset.rarity = it.r;
          b.textContent = it.g;
          b.setAttribute('aria-label', it.n + (it.q > 1 ? ', quantity ' + it.q : '') + ', ' + LABEL[it.r]);
          if (it.q > 1) {
            const q = document.createElement('span');
            q.className = 'ik-inventory-grid__qty';
            q.textContent = String(it.q);
            b.appendChild(q);
          }
        } else b.setAttribute('aria-label', 'Empty slot');
        b.addEventListener('mouseenter', () => { showTip(b, i); if (sel < 0) showDetail(i); });
        b.addEventListener('mouseleave', () => { tip.hidden = true; showDetail(sel); });
        b.addEventListener('focus', () => { focus = i; showTip(b, i); if (sel < 0) showDetail(i); });
        b.addEventListener('blur', () => { tip.hidden = true; });
        b.addEventListener('click', () => { sel = bag[i] ? (sel === i ? -1 : i) : -1; focus = i; build(); slotsEl.children[i].focus(); showDetail(sel); });
        b.addEventListener('keydown', (e) => {
          const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
          if (!step) return;
          e.preventDefault();
          const n = i + step;
          if (n >= 0 && n < total) { focus = n; [...slotsEl.children].forEach((c, k) => { c.tabIndex = k === n ? 0 : -1; }); slotsEl.children[n].focus(); }
        });
        slotsEl.appendChild(b);
      });
      coinsEl.textContent = coins + ' scrap';
    };

    sellBtn.addEventListener('click', () => {
      const it = bag[sel];
      if (!it) return;
      coins += WORTH[it.r] * it.q;
      bag[sel] = null;
      sel = -1;
      save();
      build();
      showDetail(-1);
    });
    root.querySelector('[data-ik-sort]').addEventListener('click', () => {
      const items = bag.filter(Boolean).sort((a, b) => ORDER.indexOf(a.r) - ORDER.indexOf(b.r) || a.n.localeCompare(b.n));
      bag = items.concat(new Array(total - items.length).fill(null));
      sel = -1;
      save();
      build();
      showDetail(-1);
    });
    root.querySelector('[data-ik-reset]').addEventListener('click', () => { bag = fresh(); coins = 0; sel = -1; save(); build(); showDetail(-1); });

    build();
    showDetail(-1);
  });
})();
