(() => {
  'use strict';
  const KEY = 'ik:colour-swatch-picker';
  const COLOURS = [
    ['#e0457b', 'Bubblegum Pop'], ['#c8102e', 'Fire Engine'], ['#f2711c', 'Burnt Toast'], ['#f5c400', 'Yolk'],
    ['#7bc043', 'Lawn Mower'], ['#14a37f', 'Pond Weed'], ['#1fb5d4', 'Pool Party'], ['#2a56b5', 'Denim Day'],
    ['#6a3fb5', 'Grape Soda'], ['#9b2d9b', 'Magenta Static'], ['#8a4b2a', 'Hot Cocoa'], ['#c9a66b', 'Cardboard'],
    ['#f8c8dc', 'Cotton Candy'], ['#a8e0c8', 'Mint Chip'], ['#2b2b3a', 'Night Shift'], ['#8d8d96', 'Bus Seat']
  ];

  const luma = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

  document.querySelectorAll('.ik-colour-swatch-picker').forEach((root) => {
    const grid = root.querySelector('.ik-colour-swatch-picker__grid');
    const nameEl = root.querySelector('.ik-colour-swatch-picker__name');
    const hexEl = root.querySelector('.ik-colour-swatch-picker__hex');
    let current = (root.dataset.ikDefault || COLOURS[0][0]).toLowerCase();
    try { const s = localStorage.getItem(KEY); if (/^#[0-9a-f]{6}$/.test(s || '')) current = s; } catch (err) { /* ignore */ }

    const swatches = COLOURS.map(([hex, name]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ik-colour-swatch-picker__swatch';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-label', `${name}, ${hex}`);
      b.title = name;
      b.dataset.hex = hex;
      b.style.setProperty('--ik-swatch', hex);
      b.style.setProperty('--ik-tick', luma(hex) > 0.4 ? '#000' : '#fff');
      grid.appendChild(b);
      return b;
    });

    const apply = (hex, save) => {
      current = hex;
      const found = swatches.find((s) => s.dataset.hex === hex);
      swatches.forEach((s) => {
        const on = s === found;
        s.setAttribute('aria-checked', on ? 'true' : 'false');
        s.tabIndex = on || (!found && s === swatches[0]) ? 0 : -1;
      });
      nameEl.textContent = found ? found.title : 'Custom mix';
      hexEl.value = hex;
      hexEl.removeAttribute('aria-invalid');
      const L = luma(hex);
      root.style.setProperty('--ik-accent', hex);
      root.style.setProperty('--ik-ptext', L > 0.4 ? '#000' : '#fff');
      // Link text sits on white, so darken it until it is readable.
      let link = hex;
      let guard = 0;
      while (contrast(luma(link), 1) < 4.5 && guard < 12) {
        const n = parseInt(link.slice(1), 16);
        const f = (v) => Math.max(0, Math.round(v * 0.85)).toString(16).padStart(2, '0');
        link = `#${f((n >> 16) & 255)}${f((n >> 8) & 255)}${f(n & 255)}`;
        guard += 1;
      }
      root.style.setProperty('--ik-accent-text', link);
      if (save) { try { localStorage.setItem(KEY, hex); } catch (err) { /* ignore */ } }
    };

    grid.addEventListener('click', (e) => {
      const b = e.target.closest('.ik-colour-swatch-picker__swatch');
      if (b) apply(b.dataset.hex, true);
    });
    grid.addEventListener('keydown', (e) => {
      const i = swatches.indexOf(document.activeElement);
      if (i < 0) return;
      const cols = 8;
      const moves = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols };
      if (e.key in moves) {
        e.preventDefault();
        const next = swatches[(i + moves[e.key] + swatches.length) % swatches.length];
        next.focus();
        apply(next.dataset.hex, true);
      }
    });
    hexEl.addEventListener('input', () => {
      let v = hexEl.value.trim().toLowerCase();
      if (v && v[0] !== '#') v = `#${v}`;
      if (/^#[0-9a-f]{6}$/.test(v)) apply(v, true);
      else hexEl.setAttribute('aria-invalid', 'true');
    });
    apply(current, false);
  });
})();
