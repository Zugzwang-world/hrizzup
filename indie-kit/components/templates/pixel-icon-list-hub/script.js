(() => {
  'use strict';
  const P = 'ik-pixel-icon-list-hub';
  const KEY = 'ik:pixel-icon-list-hub:todo';
  const SVG = 'http://www.w3.org/2000/svg';

  // 8x8 pixel icons: x ink, o accent, w light, . empty. Rows are separated by "/".
  const ICONS = {
    house: '...xx.../..xxxx../.xxxxxx./xxxxxxxx/.oowwoo./.oowwoo./.oo..oo./........',
    heart: '.oo..oo./owoooooo/oooooooo/oooooooo/.oooooo./..oooo../...oo.../........',
    cup: '..w..w../...w..w./xxxxxxx./xoooooxx/xoooooxx/.xooox../..xxx.../xxxxxxxx',
    pencil: '......xx/.....xox/....xox./...xox../..xox.../.xwx..../xwx...../xx......',
    shirt: '.xx..xx./xxxooxxx/xoooooox/.xoooox./.xoooox./.xoooox./.xxxxxx./........',
    moon: '..xxxx../.xxxx.../xxxx...w/xxxx..../xxxx..w./.xxxx.../..xxxx../........',
    note: '...xxxxx/...x...x/...x...x/..xx..xx/.oxx.oxx/.oo..oo./......../........',
    frame: 'xxxxxxxx/xwwwwwwx/xwwowwwx/xwooowwx/xwwwwxwx/xwxxxxwx/xwwwwwwx/xxxxxxxx',
    pad: '......../.xxxxxx./xxoxxoxx/xoooxxxx/xxoxxoxx/xxxxxxxx/.xx..xx./........',
    book: '.xxxxxx./xoooooox/xowwwwox/xowwwwox/xowwwwox/xoooooox/xxxxxxxx/........',
    flower: '..oo.oo./..ooooo./...ww.../..oooo../.oo.oo../...xx.../.x.xx.x./..xxxx..',
    gift: '.oo..oo./..oooo../xxxxxxxx/xxxoxxxx/xxxoxxxx/xxxoxxxx/xxxoxxxx/xxxxxxxx',
    key: '..xxx.../.x...x../.x...x../..xxx.../...x..../...xx.../...x..../...xx...',
    tree: '...xx.../...xx.../xxxxxxxx/xx.xx.xx/xx.xx.xx/oo.oo.oo/oo.oo.oo/........',
    ball: '..xxxx../.xxwxxx./xxwxxxxx/xxxxxxxx/xxxxooxx/.xxxooxx/..xxxx../........',
    envelope: 'xxxxxxxx/xwxxxxwx/xxwxxwxx/xxxwwxxx/xwwwwwwx/xwwwwwwx/xxxxxxxx/........',
    star: '...oo.../...oo.../oooooooo/.oooooo./..oooo../.oo..oo./.o....o./........'
  };

  const makeIcon = (name) => {
    const rows = (ICONS[name] || ICONS.star).split('/');
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 8 8');
    svg.setAttribute('aria-hidden', 'true');
    ['x', 'o', 'w'].forEach((ch) => {
      let d = '';
      rows.forEach((row, y) => {
        [...row.padEnd(8, '.').slice(0, 8)].forEach((c, x) => {
          if (c === ch) d += `M${x} ${y}h1v1h-1z`;
        });
      });
      if (!d) return;
      const path = document.createElementNS(SVG, 'path');
      path.setAttribute('d', d);
      path.setAttribute('class', `${P}__px-${ch}`);
      svg.appendChild(path);
    });
    return svg;
  };

  document.querySelectorAll(`.${P}`).forEach((root) => {
    root.querySelectorAll('[data-ik-icon]').forEach((el) => {
      el.appendChild(makeIcon(el.dataset.ikIcon));
    });

    // to-do list: remember which items are ticked
    const boxes = [...root.querySelectorAll(`.${P}__todolist input`)];
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (err) { saved = null; }
    boxes.forEach((box, i) => {
      if (Array.isArray(saved) && typeof saved[i] === 'boolean') box.checked = saved[i];
      box.addEventListener('change', () => {
        try { localStorage.setItem(KEY, JSON.stringify(boxes.map((b) => b.checked))); } catch (err) { /* private mode */ }
      });
    });

    // neighbour spotlight: next, and an "x" that puts the owl to bed
    const items = [...root.querySelectorAll('[data-ik-neighbour]')];
    let at = 0;
    const next = root.querySelector(`.${P}__next`);
    if (next && items.length) {
      next.addEventListener('click', () => {
        items[at].hidden = true;
        at = (at + 1) % items.length;
        items[at].hidden = false;
      });
    }
    const spot = root.querySelector(`.${P}__spotlight`);
    const close = root.querySelector(`.${P}__close`);
    const wake = root.querySelector(`.${P}__wake`);
    if (spot && close && wake) {
      close.addEventListener('click', () => {
        spot.classList.add('is-closed');
        wake.hidden = false;
        wake.focus();
      });
      wake.addEventListener('click', () => {
        spot.classList.remove('is-closed');
        wake.hidden = true;
        if (next) next.focus();
      });
    }
  });
})();
