(() => {
  'use strict';
  const KEY = 'ik:achievement-window-hall';
  const SVG = 'http://www.w3.org/2000/svg';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const SKIN = ['#f5cfa0', '#e0a878', '#b57a4d', '#8a5a36'];
  const HAIR = ['#231a2e', '#7a3b1d', '#e63e6d', '#3a6df0', '#f2c230', '#2fa86a'];
  const SHIRT = ['#ff5d8f', '#3a6df0', '#2fa86a', '#ffa24d'];

  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  // an 8 by 8 face: mirrored hair, eyes, mouth, shirt
  function avatar(seed) {
    const r = rng(seed * 977);
    const pick = (a) => a[Math.floor(r() * a.length)];
    const skin = pick(SKIN); const hair = pick(HAIR); const shirt = pick(SHIRT);
    const fringe = r() < 0.5; const tall = r() < 0.5; const glasses = r() < 0.4;
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 8 8');
    svg.setAttribute('shape-rendering', 'crispEdges');
    const px = (x, y, c) => {
      const el = document.createElementNS(SVG, 'rect');
      el.setAttribute('x', x); el.setAttribute('y', y); el.setAttribute('width', 1); el.setAttribute('height', 1); el.setAttribute('fill', c);
      svg.appendChild(el);
    };
    for (let y = 1; y <= 5; y++) for (let x = 2; x <= 5; x++) px(x, y, skin);
    for (let x = 1; x <= 6; x++) { px(x, tall ? 0 : 1, hair); if (tall) px(x, 1, hair); }
    px(1, 2, hair); px(6, 2, hair);
    if (fringe) { px(2, 2, hair); px(3, 2, hair); }
    px(2, 3, glasses ? '#ffffff' : '#231a2e'); px(5, 3, glasses ? '#ffffff' : '#231a2e');
    if (glasses) { px(3, 3, '#231a2e'); px(4, 3, '#231a2e'); }
    px(3, 5, '#a8324a'); px(4, 5, '#a8324a');
    for (let x = 1; x <= 6; x++) { px(x, 6, shirt); px(x, 7, shirt); }
    return svg;
  }

  document.querySelectorAll('.ik-achievement-window-hall').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const items = Array.from(root.querySelectorAll('.ik-achievement-window-hall__item'));
    const tabs = Array.from(root.querySelectorAll('[data-ik-cat]'));
    const champs = Array.from(root.querySelectorAll('.ik-achievement-window-hall__champ'));
    const count = q('[data-ik-count]');
    const meter = q('[data-ik-meter]');
    const toast = q('.ik-achievement-window-hall__toast');
    const title = q('.ik-achievement-window-hall__title');
    const launch = q('.ik-achievement-window-hall__launch');
    const secretName = q('[data-ik-secret]');
    const secretHint = q('[data-ik-hint]');
    let done = {};
    let seenCats = {};
    let waved = {};
    let presses = 0;
    let toastTimer = null;

    try { done = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (err) { done = {}; }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (err) { /* skip */ } };

    function render() {
      let n = 0;
      items.forEach((li) => { const on = !!done[li.dataset.id]; li.classList.toggle('is-unlocked', on); if (on) n += 1; });
      count.textContent = n + ' / ' + items.length;
      meter.style.width = (n / items.length * 100) + '%';
      if (done.triple) { secretName.textContent = 'Title Presser'; secretHint.textContent = 'Press the window title three times.'; }
    }
    function unlock(id) {
      if (done[id]) return;
      done[id] = true; save(); render();
      const li = items.find((x) => x.dataset.id === id);
      toast.textContent = '\u2605 Unlocked: ' + (li ? li.querySelector('b').textContent : id);
      toast.classList.add('is-on');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2200);
    }
    function category(cat) {
      tabs.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.ikCat === cat)));
      items.forEach((li) => { li.hidden = li.dataset.cat !== cat; });
      seenCats[cat] = true;
      if (Object.keys(seenCats).length >= tabs.length) unlock('tabs');
    }
    function setOpen(on) {
      root.dataset.ikOpen = String(on);
      if (on) { unlock('opened'); q('.ik-achievement-window-hall__close').focus({ preventScroll: true }); }
      else launch.focus({ preventScroll: true });
    }

    champs.forEach((c) => {
      c.querySelector('.ik-achievement-window-hall__avatar').appendChild(avatar(parseInt(c.dataset.seed, 10) || 1));
      c.querySelector('.ik-achievement-window-hall__wave').addEventListener('click', () => {
        c.classList.remove('is-waved'); void c.offsetWidth; c.classList.add('is-waved');
        waved[c.dataset.seed] = true;
        unlock('hall'); if (c.dataset.seed === '42') unlock('pins');
        if (Object.keys(waved).length >= champs.length) unlock('crowd');
      });
    });
    tabs.forEach((t) => t.addEventListener('click', () => category(t.dataset.ikCat)));
    title.addEventListener('click', () => { presses += 1; if (presses >= 3) unlock('triple'); });
    q('.ik-achievement-window-hall__close').addEventListener('click', () => setOpen(false));
    launch.addEventListener('click', () => setOpen(true));
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.dataset.ikOpen !== 'false') setOpen(false); });
    q('.ik-achievement-window-hall__reset').addEventListener('click', () => {
      done = {}; seenCats = {}; waved = {}; presses = 0; save(); render();
      champs.forEach((c) => c.classList.remove('is-waved'));
      category('explore'); unlock('reset'); unlock('opened');
    });

    // the gold star in the title bar is the collectible: a pinned champion row needs a wave first, so stars is its own step
    const star = document.createElement('button');
    star.type = 'button'; star.className = 'ik-achievement-window-hall__close'; star.textContent = '\u2605'; star.setAttribute('aria-label', 'Collect the gold star');
    q('.ik-achievement-window-hall__titlebar').insertBefore(star, q('.ik-achievement-window-hall__close'));
    star.addEventListener('click', () => { unlock('stars'); star.hidden = true; });
    if (done.stars) star.hidden = true;

    render();
    category('explore');
    if (root.dataset.ikOpen !== 'false') unlock('opened');
    void reduce;
  });
})();
