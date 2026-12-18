(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';

  document.querySelectorAll('.ik-emote-archive-heart-digit-hub').forEach((root) => {
    const q = (s) => root.querySelector('.ik-emote-archive-heart-digit-hub__' + s);

    // heart-shaped digits for the emote count
    const hearts = q('hearts');
    const count = String(Math.max(0, parseInt(root.dataset.ikCount, 10) || 0)).padStart(4, '0');
    if (hearts) {
      [...count].forEach((ch) => {
        const wrap = document.createElement('span');
        wrap.className = 'ik-emote-archive-heart-digit-hub__heart';
        wrap.setAttribute('aria-hidden', 'true');
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '0 0 52 48');
        const path = document.createElementNS(NS, 'path');
        path.setAttribute('d', 'M26 45C8 32 2 22 2 14 2 7 8 2 15 2c5 0 9 3 11 7 2-4 6-7 11-7 7 0 13 5 13 12 0 8-6 18-24 31z');
        path.setAttribute('fill', '#ff6fa3');
        path.setAttribute('stroke', '#a02459');
        path.setAttribute('stroke-width', '2.5');
        svg.appendChild(path);
        const span = document.createElement('span');
        span.textContent = ch;
        wrap.appendChild(svg);
        wrap.appendChild(span);
        hearts.appendChild(wrap);
      });
    }

    // sticker sheet: peel and restore
    const picked = q('picked');
    root.querySelectorAll('.ik-emote-archive-heart-digit-hub__sheet button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const peeled = btn.classList.toggle('is-peeled');
        btn.setAttribute('aria-pressed', String(peeled));
        if (picked) picked.textContent = peeled ? 'Peeled "' + btn.dataset.name + '". Stick it anywhere!' : 'Put "' + btn.dataset.name + '" back on the sheet.';
      });
    });

    // dress-up doll
    const buttons = [...root.querySelectorAll('.ik-emote-archive-heart-digit-hub__wardrobe button')];
    const layers = [...root.querySelectorAll('.ik-emote-archive-heart-digit-hub__dollsvg [data-layer]')];
    const setLayer = (name, on) => {
      layers.forEach((l) => { if (l.dataset.layer === name) l.classList.toggle('is-on', on); });
      buttons.forEach((b) => { if (b.dataset.layer === name) b.setAttribute('aria-pressed', String(on)); });
    };
    buttons.forEach((b) => {
      b.addEventListener('click', () => {
        if (b.hasAttribute('data-reset')) {
          ['hat', 'bow', 'glasses', 'scarf', 'wings'].forEach((n) => setLayer(n, false));
          return;
        }
        setLayer(b.dataset.layer, b.getAttribute('aria-pressed') !== 'true');
      });
    });
    setLayer('bow', true);

    // link-me code
    const code = q('code');
    const copy = q('copy');
    if (code && copy) {
      copy.addEventListener('click', () => {
        code.focus();
        code.select();
        copy.textContent = 'selected! copy it now';
      });
    }
  });
})();
