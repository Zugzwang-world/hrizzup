(() => {
  'use strict';
  const KEY = 'ik:doodlez-gallery-lightbox';
  const MAX_SAVED = 4;

  document.querySelectorAll('.ik-doodlez-gallery-lightbox').forEach((root) => {
    const grid = root.querySelector('.ik-doodlez-gallery-lightbox__grid');
    const box = root.querySelector('.ik-doodlez-gallery-lightbox__lightbox');
    const big = root.querySelector('.ik-doodlez-gallery-lightbox__big');
    const cap = root.querySelector('.ik-doodlez-gallery-lightbox__fig-cap');
    const pad = root.querySelector('.ik-doodlez-gallery-lightbox__pad');
    if (!grid || !box || !pad) return;
    const ctx = pad.getContext('2d');
    let current = -1;
    let opener = null;
    let color = '#ff5ea8';
    let saved = [];

    const tiles = () => [...grid.querySelectorAll('.ik-doodlez-gallery-lightbox__tile')];

    const show = (i) => {
      const list = tiles();
      if (!list.length) return;
      current = (i + list.length) % list.length;
      const t = list[current];
      big.textContent = '';
      const media = t.querySelector('svg, img');
      big.appendChild(media.cloneNode(true));
      cap.textContent = '"' + t.dataset.name + '" by ' + t.dataset.by;
    };
    const open = (i, from) => {
      opener = from;
      box.hidden = false;
      show(i);
      box.querySelector('.ik-doodlez-gallery-lightbox__close').focus();
    };
    const close = () => {
      box.hidden = true;
      if (opener) opener.focus();
    };

    const addTile = (src, name, by) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ik-doodlez-gallery-lightbox__tile';
      b.dataset.by = by;
      b.dataset.name = name;
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      img.setAttribute('aria-hidden', 'true');
      const c = document.createElement('span');
      c.className = 'ik-doodlez-gallery-lightbox__cap';
      c.textContent = name;
      b.append(img, c);
      li.appendChild(b);
      grid.appendChild(li);
    };

    grid.addEventListener('click', (e) => {
      const t = e.target.closest('.ik-doodlez-gallery-lightbox__tile');
      if (t) open(tiles().indexOf(t), t);
    });
    box.addEventListener('click', (e) => {
      const nav = e.target.closest('[data-nav]');
      if (nav) show(current + Number(nav.dataset.nav));
      else if (e.target.closest('.ik-doodlez-gallery-lightbox__close') || e.target === box) close();
    });
    root.addEventListener('keydown', (e) => {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') show(current + 1);
      else if (e.key === 'ArrowLeft') show(current - 1);
    });

    // drawing pad
    const blank = () => { ctx.fillStyle = '#0b0b1c'; ctx.fillRect(0, 0, pad.width, pad.height); };
    blank();
    let drawing = false;
    let inked = false;
    const pos = (e) => {
      const r = pad.getBoundingClientRect();
      return [(e.clientX - r.left) * pad.width / r.width, (e.clientY - r.top) * pad.height / r.height];
    };
    pad.addEventListener('pointerdown', (e) => {
      drawing = true;
      pad.setPointerCapture(e.pointerId);
      const [x, y] = pos(e);
      ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 6.3); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x, y);
      inked = true;
    });
    pad.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const [x, y] = pos(e);
      ctx.lineTo(x, y); ctx.stroke();
    });
    const stop = () => { drawing = false; };
    pad.addEventListener('pointerup', stop);
    pad.addEventListener('pointercancel', stop);

    root.querySelectorAll('.ik-doodlez-gallery-lightbox__swatch').forEach((s) => {
      s.style.setProperty('--ik-c', s.dataset.color);
      s.addEventListener('click', () => {
        color = s.dataset.color;
        root.querySelectorAll('.ik-doodlez-gallery-lightbox__swatch').forEach((o) => o.setAttribute('aria-pressed', o === s ? 'true' : 'false'));
      });
    });
    root.querySelector('[data-act="clear"]').addEventListener('click', () => { blank(); inked = false; });
    root.querySelector('[data-act="post"]').addEventListener('click', () => {
      if (!inked) return;
      const src = pad.toDataURL('image/png');
      const name = 'Doodle no. ' + (tiles().length + 1);
      addTile(src, name, 'you');
      saved.push(src);
      saved = saved.slice(-MAX_SAVED);
      try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (err) { /* too big or private */ }
      blank(); inked = false;
    });

    try {
      const s = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (Array.isArray(s)) s.slice(-MAX_SAVED).forEach((src, i) => {
        if (typeof src === 'string' && src.startsWith('data:image/png')) { saved.push(src); addTile(src, 'Doodle no. ' + (7 + i), 'you'); }
      });
    } catch (err) { /* ignore */ }
  });
})();
