(() => {
  'use strict';
  const P = 'ik-creature-thumbnail-grid';
  const NS = 'xmlns="http://www.w3.org/2000/svg"';

  // Eyes: white ball, dark pupil. They blink on a slow timer in CSS.
  const eye = (x, y, r) =>
    `<g class="${P}__eye"><circle cx="${x}" cy="${y}" r="${r}" fill="#fffdf2" stroke="#10140f" stroke-width="1.2"/>` +
    `<circle cx="${x + r * 0.2}" cy="${y + r * 0.1}" r="${r * 0.5}" fill="#10140f"/></g>`;
  const eyeRow = (cx, cy, n, gap, r) => {
    let s = '';
    for (let i = 0; i < n; i += 1) s += eye(cx + (i - (n - 1) / 2) * gap, cy, r);
    return s;
  };

  const SHAPES = {
    blob: (a, b, n) =>
      `<path d="M16 82 Q8 44 38 32 Q48 8 70 30 Q96 46 84 82 Q70 90 50 84 Q30 90 16 82Z" fill="${a}" stroke="${b}" stroke-width="3"/>` +
      `<path d="M30 84 q-3 10 0 14 M62 86 q3 8 0 12" stroke="${a}" stroke-width="6" stroke-linecap="round" fill="none"/>` +
      `<ellipse cx="38" cy="44" rx="7" ry="4" fill="#fff" opacity="0.35"/>` + eyeRow(54, 58, n, 15, n > 2 ? 6 : 8),
    spiky: (a, b, n) => {
      let pts = '';
      for (let i = 0; i < 16; i += 1) {
        const ang = (Math.PI * 2 * i) / 16;
        const r = i % 2 ? 26 : 46;
        pts += `${(50 + Math.cos(ang) * r).toFixed(1)},${(54 + Math.sin(ang) * r).toFixed(1)} `;
      }
      return `<polygon points="${pts}" fill="${a}" stroke="${b}" stroke-width="2.5" stroke-linejoin="round"/>` +
        `<path d="M38 70 Q50 80 62 70" stroke="${b}" stroke-width="3" fill="none" stroke-linecap="round"/>` + eyeRow(50, 50, n, 16, 7);
    },
    tall: (a, b, n) =>
      `<rect x="36" y="8" width="28" height="56" rx="14" fill="${a}" stroke="${b}" stroke-width="3"/>` +
      `<path d="M42 64 L30 94 M50 64 L50 96 M58 64 L70 94" stroke="${b}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M44 44 Q50 50 56 44" stroke="${b}" stroke-width="2.5" fill="none"/>` + eyeRow(50, 24, n, 13, 6),
    jelly: (a, b, n) => {
      let t = '';
      for (let i = 0; i < 5; i += 1) {
        const x = 24 + i * 13;
        t += `<path d="M${x} 56 q-6 10 0 18 t0 18" stroke="${b}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      }
      return t + `<path d="M14 58 A36 36 0 0 1 86 58 Z" fill="${a}" stroke="${b}" stroke-width="3"/>` +
        `<ellipse cx="36" cy="32" rx="8" ry="4" fill="#fff" opacity="0.4"/>` + eyeRow(50, 46, n, 14, 5.5);
    },
    eyes: (a, b, n) => {
      let e = '';
      const spots = [[50, 40], [32, 52], [68, 52], [40, 70], [60, 70], [50, 56], [26, 72], [74, 72], [50, 78]];
      for (let i = 0; i < n && i < spots.length; i += 1) e += eye(spots[i][0], spots[i][1], 7.5);
      return `<circle cx="50" cy="56" r="40" fill="${a}" stroke="${b}" stroke-width="3"/>` + e;
    },
    worm: (a, b, n) => {
      let s = '';
      for (let i = 5; i >= 0; i -= 1) {
        s += `<circle cx="${14 + i * 14}" cy="${68 - Math.sin(i * 1.1) * 14}" r="${i === 5 ? 15 : 12}" fill="${a}" stroke="${b}" stroke-width="3"/>`;
      }
      return s + eyeRow(84, 52 - Math.sin(5.5) * 14, n, 11, 5) + `<path d="M20 56 L16 46 M30 50 L28 40" stroke="${b}" stroke-width="2"/>`;
    },
    moth: (a, b, n) =>
      `<g fill="${a}" stroke="${b}" stroke-width="3"><ellipse cx="28" cy="46" rx="26" ry="18" transform="rotate(-24 28 46)"/>` +
      `<ellipse cx="72" cy="46" rx="26" ry="18" transform="rotate(24 72 46)"/>` +
      `<ellipse cx="30" cy="72" rx="16" ry="10" transform="rotate(20 30 72)"/><ellipse cx="70" cy="72" rx="16" ry="10" transform="rotate(-20 70 72)"/></g>` +
      `<circle cx="22" cy="42" r="6" fill="${b}"/><circle cx="78" cy="42" r="6" fill="${b}"/>` +
      `<ellipse cx="50" cy="58" rx="8" ry="26" fill="${b}"/><path d="M46 32 Q40 18 32 16 M54 32 Q60 18 68 16" stroke="${b}" stroke-width="2.5" fill="none"/>` +
      eyeRow(50, 42, Math.min(n, 2), 8, 3.4),
    crab: (a, b, n) =>
      `<path d="M14 62 L26 74 M10 74 L24 80 M86 62 L74 74 M90 74 L76 80" stroke="${b}" stroke-width="4" stroke-linecap="round"/>` +
      `<g fill="${a}" stroke="${b}" stroke-width="3"><circle cx="16" cy="38" r="12"/><circle cx="84" cy="38" r="12"/><ellipse cx="50" cy="62" rx="30" ry="22"/></g>` +
      `<path d="M10 28 L16 38 L22 28 M78 28 L84 38 L90 28" stroke="${b}" stroke-width="3" fill="none"/>` +
      `<path d="M38 74 Q50 82 62 74" stroke="${b}" stroke-width="3" fill="none" stroke-linecap="round"/>` + eyeRow(50, 52, n, 18, 7),
  };

  function art(spec) {
    const [kind, a, b, count] = spec.split(';');
    const draw = SHAPES[kind] || SHAPES.blob;
    const bg = `<rect width="100" height="100" fill="#0c120e"/><circle cx="50" cy="56" r="48" fill="${b}" opacity="0.28"/>`;
    return `<svg ${NS} viewBox="0 0 100 100" focusable="false">${bg}${draw(a, b, parseInt(count, 10) || 2)}</svg>`;
  }

  document.querySelectorAll('.ik-creature-thumbnail-grid').forEach((root) => {
    const tiles = [...root.querySelectorAll(`.${P}__tile`)];
    const big = root.querySelector(`.${P}__big`);
    const fName = root.querySelector(`.${P}__file-name`);
    const fTag = root.querySelector(`.${P}__file-tag`);
    const habitat = root.querySelector(`.${P}__habitat`);
    const danger = root.querySelector(`.${P}__danger`);
    const notes = root.querySelector(`.${P}__notes`);

    const open = (tile) => {
      tiles.forEach((t) => t.removeAttribute('aria-current'));
      tile.setAttribute('aria-current', 'true');
      big.innerHTML = art(tile.dataset.ikArt);
      fName.textContent = tile.querySelector(`.${P}__name`).textContent;
      fTag.textContent = tile.querySelector(`.${P}__tag`).textContent;
      habitat.textContent = tile.dataset.ikHabitat;
      danger.textContent = tile.dataset.ikDanger;
      notes.textContent = tile.dataset.ikNotes;
    };

    tiles.forEach((tile) => {
      tile.querySelector(`.${P}__art`).innerHTML = art(tile.dataset.ikArt);
      tile.addEventListener('click', (ev) => { ev.preventDefault(); open(tile); });
    });
    open(tiles.find((t) => t.getAttribute('aria-current') === 'true') || tiles[0]);
  });
})();
