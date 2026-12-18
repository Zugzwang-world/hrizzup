(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const KEY = 'ik:pet-shelf-quartet';
  const PETS = {
    blob: { name: 'Pudding', blurb: 'A jelly who thinks the sofa is an ocean. Loves crumbs.', pal: { o: '#1d3a2c', b: '#7fe0b0', l: '#d8fff0', c: '#ff9ab8', e: '#1d3a2c' }, rows: ['............', '....oooo....', '..oobbbboo..', '.obbbbbbbbo.', '.oblbbbbbbo.', '.obebbbebbo.', '.obcbbbbcbo.', '.obbbooobbo.', '..oobbbboo..', '...oo..oo...'] },
    cat: { name: 'Marmalade', blurb: 'Professional sunbeam sitter. Will accept bribes in tuna.', pal: { o: '#4a2410', b: '#ffb04a', c: '#ff8f8f', e: '#2a1408', x: '#ff6b7a' }, rows: ['oo........oo', 'obo......obo', 'obboooooobbo', 'obbbbbbbbbbo', 'obebbbbbbebo', 'obbbbxxbbbbo', 'ocbbbbbbbbco', 'obbbbooobbbo', '.obbbbbbbbo.', '..oo....oo..'] },
    bird: { name: 'Pip', blurb: 'Sings one note, very proudly, at 6am.', pal: { o: '#152a4a', b: '#6ab4ff', l: '#d4ecff', x: '#ffc83a', e: '#152a4a' }, rows: ['....oooo....', '...obbbbo...', '..obbbbbbo..', '..obebbbxxx.', '..obbbbbbo..', '.obbllbbbbo.', '.obllllbbbo.', '..obbbbbbo..', '...oooooo...', '...xx..xx...'] },
    bunny: { name: 'Clover', blurb: 'Hops in threes. Allergic to Mondays.', pal: { o: '#5a1f3a', b: '#ffc4dc', c: '#ff7aa8', e: '#3a0f26', x: '#ff7aa8' }, rows: ['..oo....oo..', '..obo..obo..', '..obo..obo..', '.obbbbbbbbo.', '.obebbbbebo.', '.obbbxxbbbo.', '.obcbbbbcbo.', '..obbooobbo.', '..oobbbboo..', '...oo..oo...'] }
  };

  const draw = (rows, pal, size) => {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 12 10');
    svg.setAttribute('class', size);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('shape-rendering', 'crispEdges');
    rows.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (!pal[ch]) return;
        const r = document.createElementNS(NS, 'rect');
        r.setAttribute('x', x); r.setAttribute('y', y);
        r.setAttribute('width', 1); r.setAttribute('height', 1);
        r.setAttribute('fill', pal[ch]);
        svg.appendChild(r);
      });
    });
    return svg;
  };
  const clamp = (n) => Math.max(0, Math.min(100, n));

  document.querySelectorAll('.ik-pet-shelf-quartet').forEach((root) => {
    const q = (s) => root.querySelector(s);
    const eggs = [...root.querySelectorAll('[data-pet]')];
    const big = q('.ik-pet-shelf-quartet__big');
    const pname = q('.ik-pet-shelf-quartet__pname');
    const blurb = q('.ik-pet-shelf-quartet__blurb');
    const mood = q('.ik-pet-shelf-quartet__mood');
    const stats = q('.ik-pet-shelf-quartet__stats');
    const actions = q('.ik-pet-shelf-quartet__actions');
    const bellyBar = q('[data-stat="belly"]');
    const funBar = q('[data-stat="fun"]');

    const state = {};
    let at = Date.now();
    Object.keys(PETS).forEach((k) => { state[k] = { belly: 70, fun: 70, nap: false }; });
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && saved.state) {
        const away = Math.min(40, Math.floor((Date.now() - saved.at) / 60000) * 2);
        Object.keys(PETS).forEach((k) => { if (saved.state[k]) state[k] = { belly: clamp(saved.state[k].belly - away), fun: clamp(saved.state[k].fun - away), nap: false }; });
      }
    } catch (err) { /* ignore */ }
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), state })); } catch (err) { /* ignore */ } };

    eggs.forEach((egg) => {
      const p = PETS[egg.dataset.pet];
      egg.querySelector('.ik-pet-shelf-quartet__lcd').appendChild(draw(p.rows, p.pal, 'ik-pet-shelf-quartet__pix'));
    });

    let cur = null;
    const moodOf = (s) => {
      if (s.nap) return 'zzz... napping';
      if (s.belly < 25) return 'tummy rumbling!';
      if (s.fun < 25) return 'looks bored';
      if (s.belly > 75 && s.fun > 75) return 'delighted';
      return 'content';
    };
    const render = () => {
      eggs.forEach((e) => {
        const k = e.dataset.pet;
        const on = k === cur;
        if (on) e.setAttribute('aria-current', 'page'); else e.removeAttribute('aria-current');
        e.classList.toggle('ik-pet-shelf-quartet__egg--sad', state[k].belly < 25 || state[k].fun < 25);
        e.classList.toggle('ik-pet-shelf-quartet__egg--nap', state[k].nap);
      });
      if (!cur) return;
      const s = state[cur];
      bellyBar.style.width = s.belly + '%';
      funBar.style.width = s.fun + '%';
      mood.textContent = PETS[cur].name + ' is ' + moodOf(s) + '.';
      big.classList.toggle('ik-pet-shelf-quartet__big--nap', s.nap);
      big.classList.toggle('ik-pet-shelf-quartet__big--sad', s.belly < 25 || s.fun < 25);
    };
    const open = (k) => {
      cur = k;
      const p = PETS[k];
      big.textContent = '';
      big.appendChild(draw(p.rows, p.pal, 'ik-pet-shelf-quartet__bigpix'));
      pname.textContent = p.name;
      blurb.textContent = p.blurb;
      stats.hidden = false;
      actions.hidden = false;
      render();
    };
    eggs.forEach((e) => e.addEventListener('click', (ev) => { ev.preventDefault(); open(e.dataset.pet); }));
    actions.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-act]');
      if (!b || !cur) return;
      const s = state[cur];
      if (b.dataset.act === 'feed') { s.belly = clamp(s.belly + 25); s.nap = false; }
      if (b.dataset.act === 'play') { s.fun = clamp(s.fun + 25); s.belly = clamp(s.belly - 8); s.nap = false; }
      if (b.dataset.act === 'nap') s.nap = !s.nap;
      save();
      render();
    });

    // Gentle hunger and boredom; paused while the tab is hidden.
    setInterval(() => {
      if (document.hidden) return;
      Object.keys(state).forEach((k) => {
        const s = state[k];
        s.belly = clamp(s.belly - (s.nap ? 1 : 3));
        s.fun = clamp(s.fun - (s.nap ? 0 : 2));
      });
      at = Date.now();
      save();
      render();
    }, 4000);
    void at;
    open('blob');
  });
})();
