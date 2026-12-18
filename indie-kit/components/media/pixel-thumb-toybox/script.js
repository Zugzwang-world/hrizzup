(() => {
  'use strict';
  const KEY = 'ik:pixel-thumb-toybox';
  const SVG = 'http://www.w3.org/2000/svg';
  const HUES = [0, 100, 220];
  const PER_ROW = 9;

  // 8x8 bitmaps: one letter per pixel, "." is empty. Palette maps letters to colours.
  const ITEMS = [
    { names: ['spare heart', 'cursed heart', 'mint heart'], pal: { R: '#e8344e', W: '#ffffff' },
      map: ['.RR..RR.', 'RRRRRRRR', 'RRWRRRRR', 'RRRRRRRR', '.RRRRRR.', '..RRRR..', '...RR...', '........'] },
    { names: ['fallen star', 'pocket star', 'night star'], pal: { Y: '#ffd23a', W: '#fff6b0' },
      map: ['...YY...', '...YY...', 'YYYYYYYY', '.YYWWYY.', '..YYYY..', '.YYYYYY.', '.YY..YY.', 'Y......Y'] },
    { names: ['do not eat', 'definitely safe', "gran's cap"], pal: { R: '#d93a2b', W: '#ffffff', S: '#f3dfb8' },
      map: ['..RRRR..', '.RRWWRR.', 'RRWWRRRR', 'RRRRRWWR', 'RRRRRRRR', '..SSSS..', '..SWSS..', '..SSSS..'] },
    { names: ['polite ghost', 'shy ghost', 'loud ghost'], pal: { W: '#f2f2ff', K: '#1b1b2e' },
      map: ['..WWWW..', '.WWWWWW.', 'WWKWWKWW', 'WWKWWKWW', 'WWWWWWWW', 'WWWWWWWW', 'WWWWWWWW', 'WW.WW.WW'] },
    { names: ['mystery potion', 'cough syrup', 'swamp juice'], pal: { G: '#cfe9ff', P: '#8a3ffc', B: '#a0612b' },
      map: ['..BBBB..', '...BB...', '...GG...', '..GGGG..', '.GPPPPG.', '.GPPPPG.', '.GPPPPG.', '..GGGG..'] },
    { names: ['brass key', 'attic key', 'tiny key'], pal: { Y: '#e8b83a' },
      map: ['.YYY....', 'Y...Y...', 'Y...Y...', '.YYY....', '..Y.....', '..YY....', '..Y.....', '..YY....'] },
    { names: ['sky gem', 'shy gem', 'ugly gem'], pal: { C: '#37c8f0', W: '#ffffff' },
      map: ['..CCCC..', '.CWCCCC.', 'CCCCCCCC', '.CCCCCC.', '..CCCC..', '...CC...', '........', '........'] },
    { names: ['grumpy cat', 'sleepy cat', 'ninja cat'], pal: { O: '#f08a2e', E: '#2fa84f', K: '#2a1a12' },
      map: ['O.....O.', 'OO...OO.', 'OOOOOOO.', 'OEOOOEO.', 'OOOKOOO.', '.OOOOO..', '.OO.OO..', '........'] },
    { names: ['pond fish', 'ghost fish', 'party fish'], pal: { B: '#3a8fe8', K: '#111111' },
      map: ['........', '..BBBB.B', '.BBBBBBB', 'BBKBBBB.', '.BBBBBBB', '..BBBB.B', '........', '........'] },
    { names: ['tea flower', 'sad flower', 'loud flower'], pal: { P: '#ff7ab8', Y: '#ffe23a', G: '#3fa84a' },
      map: ['..PPPP..', '.PPYYPP.', '.PYYYYP.', '.PPYYPP.', '..PPPP..', '...GG...', '..GGG...', '...G....'] },
    { names: ['twin cherries', 'dark cherries', 'sour cherries'], pal: { R: '#d92b45', G: '#3fa84a' },
      map: ['.....GG.', '...GG...', '..G..G..', '.G....G.', 'RRR..RRR', 'RRR..RRR', '.R....R.', '........'] },
    { names: ['half moon', 'bedtime moon', 'cheese moon'], pal: { Y: '#fff0a0' },
      map: ['..YYYY..', '.YYY....', 'YYY.....', 'YYY.....', 'YYY.....', '.YYY....', '..YYYY..', '........'] },
    { names: ['tiny bomb', 'party bomb', 'slow bomb'], pal: { K: '#2b2b3a', W: '#9a9ab8', O: '#ff8a1e', Y: '#ffe23a' },
      map: ['......O.', '.....Y..', '..KKKK..', '.KKKKKK.', 'KKWKKKKK', 'KKKKKKKK', '.KKKKKK.', '..KKKK..'] },
    { names: ['pine tree', 'frosty tree', 'autumn tree'], pal: { G: '#2f9a45', B: '#7a4a22' },
      map: ['...GG...', '..GGGG..', '.GGGGGG.', '..GGGG..', '.GGGGGG.', 'GGGGGGGG', '...BB...', '...BB...'] },
    { names: ['jam cupcake', 'plain cupcake', 'moon cupcake'], pal: { R: '#d92b45', P: '#ff9ac8', B: '#c98a4a', C: '#a8682c' },
      map: ['...RR...', '..PPPP..', '.PPPPPP.', 'PPPPPPPP', '.BBBBBB.', '.BCBCBC.', '..BBBB..', '........'] },
  ];

  const makeSvg = (item, hue) => {
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 8 8');
    svg.setAttribute('class', 'ik-pixel-thumb-toybox__art');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.style.filter = 'hue-rotate(' + hue + 'deg)';
    item.map.forEach((row, y) => {
      for (let x = 0; x < 8; x += 1) {
        const c = item.pal[row[x]];
        if (!c) continue;
        const r = document.createElementNS(SVG, 'rect');
        r.setAttribute('x', x); r.setAttribute('y', y);
        r.setAttribute('width', 1); r.setAttribute('height', 1);
        r.setAttribute('fill', c);
        svg.append(r);
      }
    });
    return svg;
  };

  document.querySelectorAll('.ik-pixel-thumb-toybox').forEach((root) => {
    const shelves = root.querySelector('.ik-pixel-thumb-toybox__shelves');
    const gotEl = root.querySelector('.ik-pixel-thumb-toybox__got');
    const allEl = root.querySelector('.ik-pixel-thumb-toybox__all');
    const reset = root.querySelector('.ik-pixel-thumb-toybox__reset');
    if (!shelves) return;

    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (err) { saved = []; }
    if (!Array.isArray(saved)) saved = [];
    const got = new Set(saved);

    const all = [];
    ITEMS.forEach((it) => HUES.forEach((h, i) => all.push({ item: it, hue: h, name: it.names[i] })));
    // interleave so neighbours differ
    const order = [];
    for (let v = 0; v < 3; v += 1) for (let k = 0; k < ITEMS.length; k += 1) order.push(all[((k * 3 + v + k) % all.length)]);
    const seen = new Set();
    const list = order.filter((o) => (seen.has(o.name) ? false : seen.add(o.name)));
    all.forEach((o) => { if (!seen.has(o.name)) list.push(o); });

    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(Array.from(got))); } catch (err) { /* ignore */ } };
    const tally = () => { gotEl.textContent = String(got.size); };
    allEl.textContent = String(list.length);

    let row = null;
    list.forEach((o, i) => {
      if (i % PER_ROW === 0) {
        row = document.createElement('div');
        row.className = 'ik-pixel-thumb-toybox__row';
        shelves.append(row);
      }
      const a = document.createElement('a');
      a.className = 'ik-pixel-thumb-toybox__thumb';
      a.href = '#';
      a.dataset.tip = o.name;
      a.setAttribute('aria-label', o.name);
      a.classList.toggle('is-got', got.has(o.name));
      a.append(makeSvg(o.item, o.hue));
      a.addEventListener('click', (e) => {
        e.preventDefault();
        if (got.has(o.name)) got.delete(o.name); else got.add(o.name);
        a.classList.toggle('is-got', got.has(o.name));
        tally();
        save();
      });
      row.append(a);
    });
    tally();

    if (reset) {
      reset.addEventListener('click', () => {
        got.clear();
        shelves.querySelectorAll('.is-got').forEach((el) => el.classList.remove('is-got'));
        tally();
        save();
      });
    }
  });
})();
