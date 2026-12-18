(() => {
  'use strict';
  const P = 'ik-sprite-pet-from-address';
  const SVGNS = 'http://www.w3.org/2000/svg';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const SPRITES = {
    blob: ['............', '....dddd....', '..ddbbbbdd..', '.dbbbbbbbbd.', '.dbwdbbwdbd.', '.dbbbbbbbbd.', '.dbbbeebbbd.', '.dbbbbbbbbd.', '..dddddddd..', '............'],
    cat: ['.d........d.', '.dd......dd.', '.dbd....dbd.', '.dbbddddbbd.', '.dbbbbbbbbd.', '.dbwdbbwdbd.', '.dbbbebbbbd.', '.dbbbbbbbbd.', '..dbbbbbbd..', '...dddddd...'],
    bird: ['............', '.....dd.....', '...ddbbdd...', '..dbbbbbbd..', '..dbwdbbbdd.', '..dbbbbbbbed', '..dbbbbbbdd.', '...dbbbbbd..', '....dd.dd...', '............']
  };
  const ELEMENTS = {
    fire: { b: '#ff7a45', e: '#ffd23f', d: '#4a1606', w: '#fff', food: '\u2668' },
    water: { b: '#4aa8ff', e: '#c9ecff', d: '#0b2f5a', w: '#fff', food: '\u2248' },
    leaf: { b: '#6fcf5a', e: '#f6e05e', d: '#173d17', w: '#fff', food: '\u2663' },
    spark: { b: '#ffd84a', e: '#ffffff', d: '#4a3b00', w: '#fff', food: '\u26A1' }
  };
  const MAPS = ['meadow', 'shore', 'cave', 'roof'];
  const GENDER = { girl: '\u2640', boy: '\u2642', mystery: '\u2726' };

  const sprite = (type, element) => {
    const rows = SPRITES[type];
    const pal = ELEMENTS[element];
    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${rows[0].length} ${rows.length}`);
    svg.setAttribute('aria-hidden', 'true');
    rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === '.') return;
      const r = document.createElementNS(SVGNS, 'rect');
      r.setAttribute('x', x);
      r.setAttribute('y', y);
      r.setAttribute('width', 1);
      r.setAttribute('height', 1);
      r.setAttribute('fill', pal[ch]);
      svg.appendChild(r);
    }));
    return svg;
  };
  const colour = (v, fallback) => {
    if (!v) return fallback;
    const s = v.charAt(0) === '#' ? v : `#${v}`;
    return /^#[0-9a-f]{6}$/i.test(s) ? s : fallback;
  };
  const clamp = (n) => Math.max(0, Math.min(100, n));

  document.querySelectorAll(`.${P}`).forEach((root) => {
    const $ = (s) => root.querySelector(s);
    const form = $(`.${P}__bar`);
    const addr = $(`.${P}__addr`);
    const nameEl = $(`.${P}__name`);
    const kind = $(`.${P}__kind`);
    const scene = $(`.${P}__scene`);
    const pet = $(`.${P}__pet`);
    const spriteBox = $(`.${P}__sprite`);
    const bubble = $(`.${P}__bubble`);
    const status = $(`.${P}__status`);
    const belly = $('[data-meter="belly"]');
    const joy = $('[data-meter="joy"]');
    const nap = $('[data-act="nap"]');
    if (!form || !pet) return;

    let cfg = null;
    let x = 40;
    let target = 40;
    let dir = 1;
    let busy = 0;
    let sleeping = false;
    let timer = null;
    let tick = 0;
    let bubbleTimer = null;

    const say = (msg) => { status.textContent = msg; };
    const bub = (txt, ms) => {
      bubble.textContent = txt;
      clearTimeout(bubbleTimer);
      if (txt) bubbleTimer = setTimeout(() => { bubble.textContent = ''; }, ms || 1400);
    };
    const hop = () => {
      pet.classList.remove(`${P}__pet--hop`);
      void pet.offsetWidth;
      pet.classList.add(`${P}__pet--hop`);
    };
    const set = (m, v) => { m.value = clamp(v); };

    const parse = (q) => {
      const p = new URLSearchParams(q.replace(/^[?#]/, ''));
      const element = ELEMENTS[p.get('element')] ? p.get('element') : 'fire';
      const type = SPRITES[p.get('type')] ? p.get('type') : 'blob';
      const map = MAPS.includes(p.get('map')) ? p.get('map') : 'meadow';
      const gender = GENDER[p.get('gender')] ? p.get('gender') : 'mystery';
      return {
        name: (p.get('name') || 'Nameless').slice(0, 12),
        element, type, map, gender,
        bg: colour(p.get('bg'), '#5c2a1e'),
        table: colour(p.get('table'), '#fff0d6'),
        text: colour(p.get('text'), '#4a1606')
      };
    };

    const apply = (q) => {
      cfg = parse(q);
      nameEl.textContent = `${cfg.name} ${GENDER[cfg.gender]}`;
      kind.textContent = `${cfg.element} ${cfg.type}, lives on the ${cfg.map === 'roof' ? 'rooftop' : cfg.map}`;
      scene.dataset.map = cfg.map;
      root.style.setProperty('--ik-page', cfg.bg);
      root.style.setProperty('--ik-table', cfg.table);
      root.style.setProperty('--ik-text', cfg.text);
      spriteBox.replaceChildren(sprite(cfg.type, cfg.element));
      set(belly, 70);
      set(joy, 55);
      sleeping = false;
      nap.setAttribute('aria-pressed', 'false');
      pet.classList.remove(`${P}__pet--nap`);
      say(`${cfg.name} has hatched. Say hello!`);
      try { history.replaceState(null, '', `#${q}`); } catch (err) { /* sandboxed */ }
    };

    const refresh = () => {
      pet.classList.toggle(`${P}__pet--sad`, belly.value <= 15 || joy.value <= 10);
    };

    const loop = () => {
      tick += 1;
      if (tick % 30 === 0) { // roughly every 4 seconds
        set(belly, belly.value - (sleeping ? 1 : 4));
        set(joy, joy.value - (sleeping ? 0 : 3));
        refresh();
        if (belly.value <= 15 && !sleeping) { bub('hungry...', 2400); say(`${cfg.name} is very hungry.`); }
      }
      if (sleeping) { if (tick % 6 === 0) bub('z', 500); return; }
      if (busy > 0) { busy -= 1; return; }
      if (reduce) return;
      if (Math.abs(target - x) < 1.5) {
        if (Math.random() < 0.12) target = 12 + Math.random() * 76;
        return;
      }
      dir = target > x ? 1 : -1;
      x += dir * 1.1;
      pet.style.setProperty('--ik-x', `${x}%`);
      pet.style.setProperty('--ik-flip', String(dir));
    };

    const start = () => { if (!timer) timer = setInterval(loop, 130); };
    const stop = () => { clearInterval(timer); timer = null; };
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });

    root.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => {
      const act = b.dataset.act;
      if (act === 'nap') {
        sleeping = !sleeping;
        nap.setAttribute('aria-pressed', sleeping ? 'true' : 'false');
        pet.classList.toggle(`${P}__pet--nap`, sleeping);
        say(sleeping ? `${cfg.name} is napping. Shh.` : `${cfg.name} woke up.`);
        if (!sleeping) bub('!', 800);
        return;
      }
      if (sleeping) { say(`${cfg.name} is asleep.`); return; }
      busy = 8;
      hop();
      if (act === 'feed') {
        set(belly, belly.value + 30);
        set(joy, joy.value + 5);
        bub(ELEMENTS[cfg.element].food, 1400);
        say(`${cfg.name} munches happily.`);
      } else {
        set(joy, joy.value + 22);
        bub('\u2665', 1400);
        say(`${cfg.name} purrs, in its own way.`);
      }
      refresh();
    }));

    pet.addEventListener('click', () => { if (!sleeping) { busy = 6; hop(); bub('\u2665', 900); } });

    form.addEventListener('submit', (e) => { e.preventDefault(); apply(addr.value); });
    root.querySelectorAll(`.${P}__preset`).forEach((b) => b.addEventListener('click', () => {
      addr.value = b.dataset.query;
      apply(addr.value);
    }));

    // The address of the page wins over the demo default, like a real embed.
    const fromUrl = (location.search || location.hash || '').replace(/^[?#]/, '');
    if (fromUrl && fromUrl.indexOf('name=') > -1) addr.value = fromUrl;
    apply(addr.value);
    start();
  });
})();
