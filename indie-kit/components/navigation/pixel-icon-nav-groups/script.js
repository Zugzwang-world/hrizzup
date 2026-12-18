(() => {
  'use strict';
  const KEY = 'ik:pixel-icon-nav-groups';
  const SVG = 'http://www.w3.org/2000/svg';
  const ICONS = {
    house: ['...##...', '..####..', '.######.', '########', '.######.', '.##..##.', '.##..##.', '.##..##.'],
    face: ['..####..', '.######.', '##.##.##', '########', '########', '##.##.##', '.##..##.', '..####..'],
    mail: ['########', '##....##', '###..###', '#.####.#', '#..##..#', '#......#', '#......#', '########'],
    book: ['.######.', '##.....#', '##.###.#', '##.....#', '##.###.#', '##.....#', '.######.', '..####..'],
    heart: ['.##..##.', '########', '########', '########', '.######.', '..####..', '...##...', '........'],
    star: ['...##...', '...##...', '########', '.######.', '..####..', '.##..##.', '##....##', '........'],
    flower: ['..#..#..', '.######.', '..#..#..', '.######.', '..#..#..', '...##...', '...##...', '..####..'],
    disk: ['#######.', '#.####.#', '#.####.#', '#......#', '#.####.#', '#.#..#.#', '#.####.#', '########'],
    cd: ['..####..', '.######.', '###..###', '##.##.##', '##.##.##', '###..###', '.######.', '..####..'],
    pad: ['........', '.######.', '#.#..#.#', '###..###', '#.#..#.#', '.######.', '........', '........'],
    code: ['..#..#..', '.#....#.', '#......#', '#......#', '#......#', '.#....#.', '..#..#..', '........']
  };

  const icon = (name) => {
    const rows = ICONS[name] || ICONS.star;
    let d = '';
    rows.forEach((row, y) => {
      [...row].forEach((c, x) => { if (c === '#') d += `M${x} ${y}h1v1h-1z`; });
    });
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 8 8');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('shape-rendering', 'crispEdges');
    const path = document.createElementNS(SVG, 'path');
    path.setAttribute('d', d);
    path.setAttribute('fill', 'currentColor');
    svg.appendChild(path);
    return svg;
  };

  document.querySelectorAll('.ik-pixel-icon-nav-groups').forEach((root) => {
    const toggles = [...root.querySelectorAll('.ik-pixel-icon-nav-groups__toggle')];
    const links = [...root.querySelectorAll('.ik-pixel-icon-nav-groups__link')];
    const status = root.querySelector('.ik-pixel-icon-nav-groups__status b');

    root.querySelectorAll('.ik-pixel-icon-nav-groups__icon').forEach((el) => {
      el.appendChild(icon(el.dataset.icon));
    });

    const set = (btn, open) => {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      const list = document.getElementById(btn.getAttribute('aria-controls'));
      if (list) list.hidden = !open;
    };
    const save = () => {
      try {
        localStorage.setItem(KEY, JSON.stringify(toggles.map((b) => b.getAttribute('aria-expanded') === 'true')));
      } catch (err) { /* private mode: fine */ }
    };

    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(saved)) toggles.forEach((b, i) => set(b, saved[i] === true));
    } catch (err) { /* ignore */ }

    toggles.forEach((btn) => {
      btn.addEventListener('click', () => {
        set(btn, btn.getAttribute('aria-expanded') !== 'true');
        save();
      });
    });

    root.querySelectorAll('.ik-pixel-icon-nav-groups__tool').forEach((tool) => {
      tool.addEventListener('click', () => {
        const open = tool.dataset.act === 'open';
        toggles.forEach((b) => set(b, open));
        save();
      });
    });

    links.forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        links.forEach((x) => x.removeAttribute('aria-current'));
        a.setAttribute('aria-current', 'page');
        const n = a.querySelector('.ik-pixel-icon-nav-groups__new');
        if (n) n.remove();
        if (status) status.textContent = a.textContent.trim();
      });
    });
  });
})();
