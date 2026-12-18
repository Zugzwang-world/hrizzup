(() => {
  'use strict';
  const PALETTE = {
    a: '#f896c8', b: '#7a2f57', w: '#ffffff', y: '#ffe28a', c: '#b8ecd8', r: '#e0457f', g: '#6cc08b', k: '#4b1d37',
  };
  const SPRITES = {
    heart: ['................', '..bbbb....bbbb..', '.baaaab..baaaab.', 'baaawaabbaaaaaab', 'baawaaaaaaaaaaab', 'baaaaaaaaaaaaaab', 'baaaaaaaaaaaaaab', '.baaaaaaaaaaaab.', '..baaaaaaaaaab..', '...baaaaaaaab...', '....baaaaaab....', '.....baaaab.....', '......baab......', '.......bb.......', '................', '................'],
    star: ['................', '.......bb.......', '......byyb......', '......byyb......', '.....byyyyb.....', 'bbbbbbyywyybbbbb', 'byyyyyyyyyyyyyyb', '.byyyyyyyyyyyyb.', '..byyyyyyyyyyb..', '...byyyyyyyyb...', '...byyyyyyyyb...', '..byyyybbyyyyb..', '..byyybb.byyyb..', '.byybb....bbyyb.', '.bbb........bbb.', '................'],
    cloud: ['................', '................', '.....bbbb.......', '....bwwwwb.bbb..', '...bwwwwwwbwwwb.', '.bbbwwwwwwwwwwwb', 'bwwwwwwwwwwwwwwb', 'bwwwkwwwwwkwwwwb', 'bwwwwwwwwwwwwwwb', 'bwwwwaawwaawwwwb', '.bwwwwwwwwwwwwb.', '..bbbbbbbbbbbb..', '................', '................', '................', '................'],
    candy: ['................', '.bb..........bb.', 'bacb........bcab', 'bacacbbbbbbacacb', '.bacabaaaaabacb.', '..bbbarrrraabb..', '....barwarrab...', '....baarrrrab...', '....barrrraab...', '..bbbaarrraabb..', '.bacabaaaabacb..', 'bacacbbbbbbacacb', 'bacb........bcab', '.bb..........bb.', '................', '................'],
    mascot: ['................', '..bb........bb..', '.bwwb......bwwb.', '.bwabb....bbawb.', '.bwabbbbbbbbawb.', '..bwwwwwwwwwwb..', '.bwwwwwwwwwwwwb.', '.bwwkwwwwwwkwwb.', '.bwwkwwwwwwkwwb.', '.bwwwaawwaawwwb.', '.bwwwwwbbwwwwwb.', '..bwwwwwwwwwwb..', '...bbwwwwwwbb...', '.....bbbbbb.....', '................', '................'],
    berry: ['................', '......gg........', '....ggggg.gg....', '.....gggggg.....', '...bbbbbbbbb....', '..brrrrrrrrrb...', '.brrwrrrrwrrrb..', '.brrrrrwrrrrrb..', '.brwrrrrrrrwrb..', '..brrrrwrrrrb...', '..brrwrrrrwrb...', '...brrrrrrrb....', '....bbrrrbb.....', '......bbb.......', '................', '................'],
    moon: ['................', '....bbbbb.......', '...byyyyyb......', '..byyyybbbyb....', '.byyybb....b....', '.byyyb..........', '.byyyb..........', '.byyyb..........', '.byyyyb.........', '.byyyyyb....b...', '..byyyyybbbb....', '...byyyyyyb.....', '....bbbbbb......', '................', '................', '................'],
    pet: ['................', '................', '.....bbbbbb.....', '...bbaaaaaabb...', '..baaaaaaaaaab..', '.baaaaaaaaaaaab.', '.baakaaaaaakaab.', '.baakaaaaaakaab.', '.baaaaaccaaaaab.', '.baaaaaaaaaaaab.', '..baaaaaaaaaab..', '...bbaaaaaabb...', '.....bbbbbb.....', '....bb....bb....', '................', '................'],
  };
  const NS = 'http://www.w3.org/2000/svg';

  const paint = (svg, key) => {
    const rows = SPRITES[key];
    if (!rows) return;
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x += 1) {
        const color = PALETTE[row[x]];
        if (!color) continue;
        const r = document.createElementNS(NS, 'rect');
        r.setAttribute('x', x); r.setAttribute('y', y);
        r.setAttribute('width', 1); r.setAttribute('height', 1);
        r.setAttribute('fill', color);
        svg.appendChild(r);
      }
    });
  };

  document.querySelectorAll('.ik-pink-pixel-window-stack').forEach((root) => {
    root.querySelectorAll('[data-ik-sprite]').forEach((svg) => paint(svg, svg.dataset.ikSprite));

    // window controls: _ folds, box restores, x tucks the window into the tray
    const tray = root.querySelector('[data-ik-tray]');
    const trayList = root.querySelector('[data-ik-tray-list]');
    const closed = [];
    const renderTray = () => {
      if (!tray) return;
      tray.hidden = closed.length === 0;
      trayList.textContent = closed.map((w) => w.querySelector('h1, h2').textContent).join(', ');
    };
    root.querySelectorAll('[data-ik-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const win = btn.closest('.ik-pink-pixel-window-stack__window');
        const act = btn.dataset.ikAct;
        if (act === 'min') win.setAttribute('data-ik-folded', '');
        if (act === 'restore') win.removeAttribute('data-ik-folded');
        if (act === 'close') {
          win.setAttribute('data-ik-closed', '');
          closed.push(win);
          renderTray();
          const again = tray && tray.querySelector('[data-ik-reopen]');
          if (again) again.focus();
        }
      });
    });
    const reopen = root.querySelector('[data-ik-reopen]');
    if (reopen) {
      reopen.addEventListener('click', () => {
        closed.splice(0).forEach((w) => { w.removeAttribute('data-ik-closed'); w.removeAttribute('data-ik-folded'); });
        renderTray();
      });
    }

    // pet corner
    const pet = root.querySelector('.ik-pink-pixel-window-stack__pet');
    if (!pet) return;
    const tummy = pet.querySelector('[data-ik-tummy]');
    const joy = pet.querySelector('[data-ik-joy]');
    const line = pet.querySelector('[data-ik-pet-line]');
    const egg = pet.querySelector('.ik-pink-pixel-window-stack__egg');
    const clamp = (n) => Math.max(0, Math.min(4, n));
    const show = (msg) => {
      tummy.textContent = `${tummy.value} of 4`;
      joy.textContent = `${joy.value} of 4`;
      const low = Math.min(tummy.value, joy.value);
      egg.dataset.ikMood = low <= 1 ? 'sad' : low >= 3 ? 'glad' : 'ok';
      line.textContent = msg || (low <= 1 ? 'Gumi looks a bit droopy...' : low >= 3 ? 'Gumi is happy to see you!' : 'Gumi is fine, thanks.');
    };
    pet.querySelector('[data-ik-feed]').addEventListener('click', () => {
      if (tummy.value >= 4) { show('Gumi is too full for another bite!'); return; }
      tummy.value = clamp(tummy.value + 1); show('Nom nom. Strawberry mochi!');
    });
    pet.querySelector('[data-ik-play]').addEventListener('click', () => {
      joy.value = clamp(joy.value + 1); tummy.value = clamp(tummy.value - 1); show('Boing boing! Gumi loves the game.');
    });
    const tick = () => {
      if (document.hidden) return;
      tummy.value = clamp(tummy.value - 1); joy.value = clamp(joy.value - 1); show();
    };
    setInterval(tick, 20000);
    show();
  });
})();
