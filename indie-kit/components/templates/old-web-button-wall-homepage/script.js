(() => {
  'use strict';
  const KEY = 'ik:old-web-button-wall-homepage';
  const NS = 'http://www.w3.org/2000/svg';
  const COLORS = { k: '#2a2118', w: '#fffdf4', r: '#c8321a', b: '#1d5a9a', y: '#f1c84b', g: '#2f9a5a', n: '#8a5a2b', s: '#b9b3a0' };
  const ICONS = {
    disk: ['kkkkkkk.', 'kssssskk', 'ksssssk.', 'kkkkkkk.', 'kwwwwwk.', 'kwbbbwk.', 'kwwwwwk.', 'kkkkkkk.'],
    mug: ['........', '.wwwwww.', '.wnnnnw.', '.wnnnnwww', '.wnnnnw.w', '.wnnnnww.', '..wwwww.', '........'].map((r) => r.slice(0, 8)),
    radio: ['..k.....', '...k....', 'kkkkkkkk', 'kyyykwwk', 'kyyykwwk', 'kkkkkkkk', 'kwwwwwwk', 'kkkkkkkk'],
    leaf: ['......gg', '....gggg', '...ggggg', '..gggggg', '..ggggg.', '.gggg...', 'ngg.....', 'n.......'],
    heart: ['........', '.rr..rr.', 'rrrrrrrr', 'rrrrrrrr', '.rrrrrr.', '..rrrr..', '...rr...', '........'],
    mail: ['........', 'kkkkkkkk', 'kwkwwkwk', 'kwwkkwwk', 'kwwwwwwk', 'kwwwwwwk', 'kkkkkkkk', '........'],
  };

  const paint = (svg) => {
    const rows = ICONS[svg.dataset.ikIcon];
    if (!rows) return;
    rows.forEach((row, y) => {
      for (let x = 0; x < 8; x += 1) {
        const c = COLORS[row[x]];
        if (!c) continue;
        const r = document.createElementNS(NS, 'rect');
        r.setAttribute('x', x); r.setAttribute('y', y);
        r.setAttribute('width', 1); r.setAttribute('height', 1);
        r.setAttribute('fill', c);
        svg.appendChild(r);
      }
    });
    if (svg.getAttribute('aria-label')) svg.setAttribute('role', 'img');
  };

  document.querySelectorAll('.ik-old-web-button-wall-homepage').forEach((root) => {
    root.querySelectorAll('svg[data-ik-icon]').forEach(paint);

    // favourites filter
    const items = root.querySelectorAll('[data-ik-kind]');
    root.querySelectorAll('[data-ik-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const kind = btn.dataset.ikFilter;
        root.querySelectorAll('[data-ik-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        items.forEach((li) => { li.hidden = kind !== 'all' && li.dataset.ikKind !== kind; });
      });
    });

    // notepad web tool
    const pad = root.querySelector('[data-ik-pad-text]');
    const state = root.querySelector('[data-ik-pad-state]');
    if (pad) {
      try { pad.value = localStorage.getItem(KEY) || ''; } catch (err) { /* no storage */ }
      let t = 0;
      pad.addEventListener('input', () => {
        try { localStorage.setItem(KEY, pad.value); state.textContent = 'saved'; } catch (err) { state.textContent = 'not saved (private mode)'; }
        clearTimeout(t);
        t = setTimeout(() => { state.textContent = ''; }, 1500);
      });
      root.querySelector('[data-ik-pad-clear]').addEventListener('click', () => {
        pad.value = '';
        try { localStorage.removeItem(KEY); } catch (err) { /* no storage */ }
        state.textContent = 'cleared';
        pad.focus();
      });
    }
  });
})();
