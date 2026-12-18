(() => {
  'use strict';
  const FORMATS = [
    { key: 'DD.MM.YYYY', order: ['d', 'm', 'y'], sep: '.' },
    { key: 'MM/DD/YYYY', order: ['m', 'd', 'y'], sep: '/' },
    { key: 'YYYY-MM-DD', order: ['y', 'm', 'd'], sep: '-' }
  ];
  const pad = (n) => String(n).padStart(2, '0');

  document.querySelectorAll('.ik-last-updated-format-key-stamp').forEach((root) => {
    const raw = root.getAttribute('data-ik-date') || '';
    const bits = raw.split('-').map(Number);
    if (bits.length !== 3 || bits.some(Number.isNaN)) return;
    const parts = { y: String(bits[0]), m: pad(bits[1]), d: pad(bits[2]) };
    const segs = root.querySelectorAll('.ik-last-updated-format-key-stamp__seg');
    const seps = root.querySelectorAll('.ik-last-updated-format-key-stamp__sep');
    const keyEl = root.querySelector('[data-ik-key]');
    const btn = root.querySelector('[data-ik-cycle]');
    const ago = root.querySelector('[data-ik-ago]');
    const storeKey = 'ik:last-updated-format-key-stamp';
    let idx = 0;
    try { idx = Number(localStorage.getItem(storeKey)) || 0; } catch (e) { idx = 0; }
    idx = idx % FORMATS.length;

    const render = () => {
      const f = FORMATS[idx];
      f.order.forEach((p, i) => { if (segs[i]) segs[i].textContent = parts[p]; });
      seps.forEach((s) => { s.textContent = f.sep; });
      if (keyEl) keyEl.textContent = f.key;
    };

    if (ago) {
      const then = new Date(bits[0], bits[1] - 1, bits[2]);
      const days = Math.floor((Date.now() - then.getTime()) / 86400000);
      ago.textContent = days <= 0 ? 'today!' : days === 1 ? 'yesterday' : days + ' days ago';
    }

    if (btn) {
      btn.addEventListener('click', () => {
        idx = (idx + 1) % FORMATS.length;
        try { localStorage.setItem(storeKey, String(idx)); } catch (e) { /* storage off */ }
        render();
      });
    }
    render();
  });
})();
