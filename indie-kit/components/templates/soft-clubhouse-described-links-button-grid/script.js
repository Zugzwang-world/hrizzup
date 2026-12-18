(() => {
  'use strict';
  const NAMES = ['moss room', 'toast club', 'rain log', 'cat annex', 'pixel pie', 'mug shrine', 'static fm', 'quilt web', 'dust bunny', 'lamp post',
    'bean bag', 'old maps', 'kite day', 'sock drawer', 'neon nap', 'jam jar', 'pond life', 'tape deck', 'crayon co', 'mint tin'];
  const HUES = [340, 25, 48, 95, 160, 195, 225, 270, 305];

  document.querySelectorAll('.ik-soft-clubhouse-described-links-button-grid').forEach((root) => {
    const wall = root.querySelector('[data-ik-wall]');
    if (wall) {
      for (let i = 0; i < 60; i += 1) {
        const name = NAMES[i % NAMES.length] + (i >= NAMES.length ? ' ' + (Math.floor(i / NAMES.length) + 1) : '');
        const hue = HUES[(i * 4 + Math.floor(i / 9)) % HUES.length];
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = '#';
        a.title = name;
        const b = document.createElement('span');
        b.className = 'ik-soft-clubhouse-described-links-button-grid__btn';
        b.textContent = name;
        b.style.background = 'linear-gradient(hsl(' + hue + ',60%,38%),hsl(' + hue + ',65%,26%))';
        a.appendChild(b);
        li.appendChild(a);
        wall.appendChild(li);
      }
    }
    const btn = root.querySelector('[data-ik-copy]');
    const code = root.querySelector('textarea');
    const msg = root.querySelector('.ik-soft-clubhouse-described-links-button-grid__copied');
    if (btn && code) {
      btn.addEventListener('click', () => {
        code.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        msg.textContent = ok ? 'copied!' : 'selected - press ctrl+c';
      });
    }
  });
})();
